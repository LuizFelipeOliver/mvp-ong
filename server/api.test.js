import assert from "node:assert/strict";
import { once } from "node:events";
import { after, before, describe, test } from "node:test";
import { createApp } from "./app.js";
import { closePool, getPool } from "./db/pool.js";

describe("API protegida e fluxos principais", () => {
  let server;
  let baseUrl;
  let dbAvailable = false;

  const api = (path, opts) => fetch(`${baseUrl}${path}`, opts);

  before(async () => {
    server = createApp().listen(0, "127.0.0.1");
    await once(server, "listening");
    baseUrl = `http://127.0.0.1:${server.address().port}`;
    try {
      await getPool().query("SELECT 1");
      dbAvailable = true;
    } catch {
      dbAvailable = false;
    }
  });

  after(async () => {
    await new Promise((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
    await closePool();
  });

  test("rotas protegidas retornam 401 sem token ou com token inválido", async () => {
    for (const path of ["/api/doadores", "/api/doacoes", "/api/itens", "/api/auth/me"]) {
      assert.equal((await api(path)).status, 401);
      assert.equal(
        (await api(path, { headers: { Authorization: "Bearer invalido" } })).status,
        401,
      );
    }
  });

  test("rota inexistente retorna 404", async () => {
    assert.equal((await api("/api/nao-existe")).status, 404);
  });

  test("login, validações, CRUD de doadores e doações com controle de estoque", async (t) => {
    if (!dbAvailable) {
      t.skip("MySQL indisponível.");
      return;
    }

    const jsonOpts = (method, body, headers = {}) => ({
      method,
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(body),
    });

    // Login inválido e válido
    assert.equal(
      (
        await api(
          "/api/auth/login",
          jsonOpts("POST", { email: "voluntario@ong.org", senha: "errada" }),
        )
      ).status,
      401,
    );
    const loginRes = await api(
      "/api/auth/login",
      jsonOpts("POST", { email: "voluntario@ong.org", senha: "ong123456" }),
    );
    assert.equal(loginRes.status, 200);
    const { token } = await loginRes.json();
    const auth = { Authorization: `Bearer ${token}` };

    assert.equal((await api("/api/auth/me", { headers: auth })).status, 200);

    // CRUD de doador
    const email = `teste.${Date.now()}@exemplo.com`;
    const doador = await (
      await api(
        "/api/doadores",
        jsonOpts("POST", { nome: "Doador Teste", email, telefone: "(11) 90000-0000" }, auth),
      )
    ).json();
    assert.equal(doador.nome, "Doador Teste");

    const updated = await (
      await api(
        `/api/doadores/${doador.id_doador}`,
        jsonOpts("PUT", { nome: "Doador Editado", email, telefone: null }, auth),
      )
    ).json();
    assert.equal(updated.nome, "Doador Editado");

    // Data de calendário inválida retorna 400 (não 500)
    const badDate = await api(
      "/api/doacoes",
      jsonOpts(
        "POST",
        { id_doador: doador.id_doador, data_doacao: "2026-02-31", valor_financeiro: 50, itens: [] },
        auth,
      ),
    );
    assert.equal(badDate.status, 400);

    // Doação somente financeira
    const moneyRes = await api(
      "/api/doacoes",
      jsonOpts(
        "POST",
        { id_doador: doador.id_doador, data_doacao: "2026-12-01", valor_financeiro: 75, itens: [] },
        auth,
      ),
    );
    assert.equal(moneyRes.status, 201);
    const moneyDoacao = await moneyRes.json();
    assert.equal(
      (await api(`/api/doacoes/${moneyDoacao.id_doacao}`, { method: "DELETE", headers: auth }))
        .status,
      204,
    );

    // Doação com múltiplos itens + atualização/estorno de estoque
    const [itemA, itemB] = await (await api("/api/itens", { headers: auth })).json();
    const getEstoque = async (id) =>
      (await (await api("/api/itens", { headers: auth })).json()).find((i) => i.id_item === id)
        .estoque_atual;

    const doacaoRes = await api(
      "/api/doacoes",
      jsonOpts(
        "POST",
        {
          id_doador: doador.id_doador,
          data_doacao: "2026-12-01",
          status_doacao: "recebida",
          valor_financeiro: 50,
          itens: [
            { id_item: itemA.id_item, quantidade: 2 },
            { id_item: itemB.id_item, quantidade: 3 },
          ],
        },
        auth,
      ),
    );
    assert.equal(doacaoRes.status, 201);
    const doacao = await doacaoRes.json();
    assert.equal(doacao.itens.length, 2);
    assert.equal(await getEstoque(itemA.id_item), itemA.estoque_atual + 2);
    assert.equal(await getEstoque(itemB.id_item), itemB.estoque_atual + 3);

    // Cancelar estorna estoque; reativar aplica novamente
    assert.equal(
      (
        await api(
          `/api/doacoes/${doacao.id_doacao}/status`,
          jsonOpts("PATCH", { status_doacao: "cancelada" }, auth),
        )
      ).status,
      200,
    );
    assert.equal(await getEstoque(itemA.id_item), itemA.estoque_atual);

    assert.equal(
      (
        await api(
          `/api/doacoes/${doacao.id_doacao}/status`,
          jsonOpts("PATCH", { status_doacao: "recebida" }, auth),
        )
      ).status,
      200,
    );
    assert.equal(await getEstoque(itemA.id_item), itemA.estoque_atual + 2);

    // Limpeza: excluir doação (estorna) e excluir doador de teste
    assert.equal(
      (await api(`/api/doacoes/${doacao.id_doacao}`, { method: "DELETE", headers: auth })).status,
      204,
    );
    assert.equal(await getEstoque(itemA.id_item), itemA.estoque_atual);
    assert.equal(
      (await api(`/api/doadores/${doador.id_doador}`, { method: "DELETE", headers: auth })).status,
      204,
    );
  });
});
