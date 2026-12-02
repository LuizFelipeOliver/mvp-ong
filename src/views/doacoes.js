import { apiRequest } from "../api/client.js";
import {
  escapeHtml,
  formatCurrency,
  formatDate,
  selectOptions,
  showFeedback,
  todayIso,
} from "../utils/format.js";

const STATUS_OPTIONS = ["pendente", "recebida", "cancelada"];

export async function renderDoacoesView(container) {
  let doacoes = [];
  let doadores = [];
  let itens = [];
  let campanhas = [];

  const loadAll = async () => {
    [doacoes, doadores, itens, campanhas] = await Promise.all([
      apiRequest("/doacoes"),
      apiRequest("/doadores"),
      apiRequest("/itens"),
      apiRequest("/campanhas"),
    ]);
  };

  const itemRowHtml = () => `
    <div class="item-row">
      <select name="id_item">
        ${selectOptions(itens, "id_item", (i) => `${i.nome} (${i.unidade_medida})`, "Selecione um item...")}
      </select>
      <input name="quantidade" type="number" min="1" step="1" value="1" placeholder="Qtd" />
      <button type="button" class="small danger" data-remove-row>Remover</button>
    </div>
  `;

  function render(feedback) {
    container.innerHTML = `
      <section class="card">
        <h2>Registrar doação</h2>
        <div id="feedback"></div>
        <form id="doacao-form">
          <div class="form-grid">
            <div class="field">
              <label for="doacao-doador">Doador *</label>
              <select id="doacao-doador" name="id_doador" required>
                ${selectOptions(doadores, "id_doador", (d) => d.nome, "Selecione...")}
              </select>
            </div>
            <div class="field">
              <label for="doacao-campanha">Campanha (opcional)</label>
              <select id="doacao-campanha" name="id_campanha">
                ${selectOptions(campanhas, "id_campanha", (c) => `${c.titulo}${c.ativa ? "" : " (encerrada)"}`, "Sem campanha")}
              </select>
            </div>
            <div class="field">
              <label for="doacao-data">Data *</label>
              <input id="doacao-data" name="data_doacao" type="date" required value="${todayIso()}" />
            </div>
            <div class="field">
              <label for="doacao-status">Status</label>
              <select id="doacao-status" name="status_doacao">
                <option value="recebida">Recebida</option>
                <option value="pendente">Pendente</option>
              </select>
            </div>
            <div class="field">
              <label for="doacao-valor">Valor financeiro (R$)</label>
              <input id="doacao-valor" name="valor_financeiro" type="number" min="0" step="0.01" value="0" />
            </div>
            <div class="field">
              <label for="doacao-obs">Observação</label>
              <input id="doacao-obs" name="observacao" maxlength="255" placeholder="Opcional" />
            </div>
          </div>

          <div class="field">
            <label>Itens doados (opcional se houver valor financeiro)</label>
            <div id="itens-list">
              ${itens.length ? itemRowHtml() : `<p class="muted">Cadastre itens no Catálogo para vincular à doação.</p>`}
            </div>
          </div>

          <div class="actions">
            ${itens.length ? `<button type="button" id="add-item-row">+ Adicionar item</button>` : ""}
            <button type="submit" class="primary">Salvar doação</button>
          </div>
        </form>
      </section>

      <section class="card">
        <h2>Doações registradas (${doacoes.length})</h2>
        ${
          doacoes.length === 0
            ? `<p class="muted">Nenhuma doação registrada.</p>`
            : `<div class="table-wrap"><table>
                <thead><tr><th>Data</th><th>Doador</th><th>Campanha</th><th>Itens</th><th>Valor</th><th>Status</th><th>Ações</th></tr></thead>
                <tbody>
                  ${doacoes
                    .map(
                      (d) => `<tr>
                        <td>${escapeHtml(formatDate(d.data_doacao))}</td>
                        <td>${escapeHtml(d.doador_nome)}${d.observacao ? `<div class="muted">${escapeHtml(d.observacao)}</div>` : ""}</td>
                        <td>${escapeHtml(d.campanha_titulo || "—")}</td>
                        <td>${
                          d.itens.length
                            ? `<ul class="items-list">${d.itens.map((i) => `<li>${escapeHtml(i.nome)}: ${i.quantidade} ${escapeHtml(i.unidade_medida)}</li>`).join("")}</ul>`
                            : "—"
                        }</td>
                        <td>${formatCurrency(d.valor_financeiro)}</td>
                        <td>
                          <select class="status-select" data-status-id="${d.id_doacao}" aria-label="Status da doação ${d.id_doacao}">
                            ${STATUS_OPTIONS.map((s) => `<option value="${s}" ${d.status_doacao === s ? "selected" : ""}>${s}</option>`).join("")}
                          </select>
                        </td>
                        <td><button type="button" class="small danger" data-delete="${d.id_doacao}">Excluir</button></td>
                      </tr>`,
                    )
                    .join("")}
                </tbody>
              </table></div>`
        }
      </section>
    `;

    if (feedback) showFeedback(container, feedback.type, feedback.text);

    const itensList = container.querySelector("#itens-list");
    itensList.addEventListener("click", (e) => {
      if (e.target.matches("[data-remove-row]")) e.target.closest(".item-row")?.remove();
    });

    container.querySelector("#add-item-row")?.addEventListener("click", () => {
      itensList.insertAdjacentHTML("beforeend", itemRowHtml());
    });

    container.querySelector("#doacao-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      const selectedItens = Array.from(itensList.querySelectorAll(".item-row"))
        .map((row) => ({
          id_item: Number(row.querySelector('[name="id_item"]').value),
          quantidade: Number(row.querySelector('[name="quantidade"]').value),
        }))
        .filter((entry) => entry.id_item > 0);

      try {
        await apiRequest("/doacoes", {
          method: "POST",
          body: {
            id_doador: Number(form.id_doador.value),
            id_campanha: form.id_campanha.value ? Number(form.id_campanha.value) : null,
            data_doacao: form.data_doacao.value,
            status_doacao: form.status_doacao.value,
            valor_financeiro: Number(form.valor_financeiro.value || 0),
            observacao: form.observacao.value || null,
            itens: selectedItens,
          },
        });
        await loadAll();
        render({ type: "success", text: "Doação registrada." });
      } catch (error) {
        showFeedback(container, "error", error.message);
      }
    });

    const tbody = container.querySelector("tbody");
    tbody?.addEventListener("change", async (e) => {
      const select = e.target.closest("[data-status-id]");
      if (!select) return;
      try {
        await apiRequest(`/doacoes/${select.dataset.statusId}/status`, {
          method: "PATCH",
          body: { status_doacao: select.value },
        });
        await loadAll();
        render({ type: "success", text: "Status atualizado." });
      } catch (error) {
        showFeedback(container, "error", error.message);
      }
    });

    tbody?.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-delete]");
      if (!btn || !window.confirm(`Excluir a doação #${btn.dataset.delete}?`)) return;
      try {
        await apiRequest(`/doacoes/${btn.dataset.delete}`, { method: "DELETE" });
        await loadAll();
        render({ type: "success", text: "Doação excluída." });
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
