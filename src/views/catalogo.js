import { apiRequest } from "../api/client.js";
import {
  escapeHtml,
  formatCurrency,
  formatDate,
  selectOptions,
  showFeedback,
  todayIso,
} from "../utils/format.js";

export async function renderCatalogoView(container) {
  let categorias = [];
  let itens = [];
  let campanhas = [];

  const loadAll = async () => {
    [categorias, itens, campanhas] = await Promise.all([
      apiRequest("/categorias"),
      apiRequest("/itens"),
      apiRequest("/campanhas"),
    ]);
  };

  function render(feedback) {
    container.innerHTML = `
      <div id="feedback"></div>
      <div class="split-grid">
        <section class="card">
          <h2>Novo item</h2>
          <form id="item-form">
            <div class="field">
              <label for="item-cat">Categoria *</label>
              <select id="item-cat" name="id_categoria" required>
                ${selectOptions(categorias, "id_categoria", (c) => c.nome, "Selecione...")}
              </select>
            </div>
            <div class="field">
              <label for="item-nome">Nome do item *</label>
              <input id="item-nome" name="nome" required maxlength="120" />
            </div>
            <div class="form-grid">
              <div class="field">
                <label for="item-un">Unidade</label>
                <input id="item-un" name="unidade_medida" value="un" maxlength="20" />
              </div>
              <div class="field">
                <label for="item-val">Valor estimado (R$)</label>
                <input id="item-val" name="valor_estimado" type="number" min="0" step="0.01" value="0" />
              </div>
            </div>
            <button type="submit" class="primary">Adicionar item</button>
          </form>
        </section>

        <section class="card">
          <h2>Nova campanha</h2>
          <form id="campanha-form">
            <div class="field">
              <label for="camp-titulo">Título *</label>
              <input id="camp-titulo" name="titulo" required maxlength="150" />
            </div>
            <div class="field">
              <label for="camp-desc">Descrição *</label>
              <input id="camp-desc" name="descricao" required maxlength="500" />
            </div>
            <div class="form-grid">
              <div class="field">
                <label for="camp-meta">Meta (R$)</label>
                <input id="camp-meta" name="meta_financeira" type="number" min="0" step="0.01" value="0" />
              </div>
              <div class="field">
                <label for="camp-inicio">Início *</label>
                <input id="camp-inicio" name="data_inicio" type="date" required value="${todayIso()}" />
              </div>
              <div class="field">
                <label for="camp-fim">Fim</label>
                <input id="camp-fim" name="data_fim" type="date" />
              </div>
            </div>
            <button type="submit" class="primary">Criar campanha</button>
          </form>
        </section>
      </div>

      <section class="card">
        <h2>Itens e estoque (${itens.length})</h2>
        <div class="table-wrap"><table>
          <thead><tr><th>Item</th><th>Categoria</th><th>Unidade</th><th>Valor estimado</th><th>Estoque</th></tr></thead>
          <tbody>
            ${itens
              .map(
                (i) => `<tr>
                  <td>${escapeHtml(i.nome)}</td>
                  <td>${escapeHtml(i.categoria_nome)}</td>
                  <td>${escapeHtml(i.unidade_medida)}</td>
                  <td>${formatCurrency(i.valor_estimado)}</td>
                  <td><strong>${i.estoque_atual}</strong></td>
                </tr>`,
              )
              .join("")}
          </tbody>
        </table></div>
      </section>

      <section class="card">
        <h2>Campanhas (${campanhas.length})</h2>
        <div class="table-wrap"><table>
          <thead><tr><th>Título</th><th>Período</th><th>Meta</th><th>Situação</th></tr></thead>
          <tbody>
            ${campanhas
              .map(
                (c) => `<tr>
                  <td><strong>${escapeHtml(c.titulo)}</strong><div class="muted">${escapeHtml(c.descricao)}</div></td>
                  <td>${formatDate(c.data_inicio)} até ${formatDate(c.data_fim)}</td>
                  <td>${formatCurrency(c.meta_financeira)}</td>
                  <td>${c.ativa ? "Ativa" : "Encerrada"}</td>
                </tr>`,
              )
              .join("")}
          </tbody>
        </table></div>
      </section>
    `;

    if (feedback) showFeedback(container, feedback.type, feedback.text);

    container.querySelector("#item-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = e.currentTarget;
      try {
        await apiRequest("/itens", {
          method: "POST",
          body: {
            id_categoria: Number(f.id_categoria.value),
            nome: f.nome.value,
            unidade_medida: f.unidade_medida.value || "un",
            valor_estimado: Number(f.valor_estimado.value || 0),
          },
        });
        await loadAll();
        render({ type: "success", text: "Item adicionado." });
      } catch (error) {
        showFeedback(container, "error", error.message);
      }
    });

    container.querySelector("#campanha-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = e.currentTarget;
      try {
        await apiRequest("/campanhas", {
          method: "POST",
          body: {
            titulo: f.titulo.value,
            descricao: f.descricao.value,
            meta_financeira: Number(f.meta_financeira.value || 0),
            data_inicio: f.data_inicio.value,
            data_fim: f.data_fim.value || null,
            ativa: true,
          },
        });
        await loadAll();
        render({ type: "success", text: "Campanha criada." });
      } catch (error) {
        showFeedback(container, "error", error.message);
      }
    });
  }

  try {
    await loadAll();
    render();
  } catch (error) {
    render({ type: "error", text: error.message });
  }
}
