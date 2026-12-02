import { apiRequest } from "../api/client.js";
import { escapeHtml, showFeedback } from "../utils/format.js";

export async function renderDoadoresView(container) {
  let doadores = [];
  let editingId = null;
  let searchTerm = "";

  const load = async () => {
    const query = searchTerm ? `?q=${encodeURIComponent(searchTerm)}` : "";
    doadores = await apiRequest(`/doadores${query}`);
  };

  function render(feedback) {
    const editing = doadores.find((d) => d.id_doador === editingId) ?? null;

    container.innerHTML = `
      <section class="card">
        <h2>${editing ? "Editar doador" : "Novo doador"}</h2>
        <div id="feedback"></div>
        <form id="doador-form">
          <div class="form-grid">
            <div class="field">
              <label for="d-nome">Nome *</label>
              <input id="d-nome" name="nome" required maxlength="150" value="${escapeHtml(editing?.nome ?? "")}" />
            </div>
            <div class="field">
              <label for="d-email">E-mail *</label>
              <input id="d-email" name="email" type="email" required maxlength="100" value="${escapeHtml(editing?.email ?? "")}" />
            </div>
            <div class="field">
              <label for="d-tel">Telefone</label>
              <input id="d-tel" name="telefone" maxlength="20" placeholder="(11) 99999-9999" value="${escapeHtml(editing?.telefone ?? "")}" />
            </div>
          </div>
          <div class="actions">
            <button type="submit" class="primary">${editing ? "Salvar alterações" : "Cadastrar doador"}</button>
            ${editing ? `<button type="button" id="cancel-edit">Cancelar</button>` : ""}
          </div>
        </form>
      </section>

      <section class="card">
        <div class="toolbar">
          <h2 style="margin: 0">Doadores cadastrados (${doadores.length})</h2>
          <form id="search-form" class="actions">
            <input name="q" type="search" placeholder="Buscar por nome ou e-mail..." value="${escapeHtml(searchTerm)}" />
            <button type="submit">Buscar</button>
          </form>
        </div>
        ${
          doadores.length === 0
            ? `<p class="muted">Nenhum doador encontrado.</p>`
            : `<div class="table-wrap"><table>
                <thead><tr><th>Nome</th><th>E-mail</th><th>Telefone</th><th>Ações</th></tr></thead>
                <tbody>
                  ${doadores
                    .map(
                      (d) => `<tr>
                        <td>${escapeHtml(d.nome)}</td>
                        <td>${escapeHtml(d.email)}</td>
                        <td>${escapeHtml(d.telefone || "—")}</td>
                        <td class="actions">
                          <button type="button" class="small" data-edit="${d.id_doador}">Editar</button>
                          <button type="button" class="small danger" data-delete="${d.id_doador}">Excluir</button>
                        </td>
                      </tr>`,
                    )
                    .join("")}
                </tbody>
              </table></div>`
        }
      </section>
    `;

    if (feedback) showFeedback(container, feedback.type, feedback.text);

    container.querySelector("#doador-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      const body = {
        nome: form.nome.value,
        email: form.email.value,
        telefone: form.telefone.value || null,
      };
      try {
        await apiRequest(editingId ? `/doadores/${editingId}` : "/doadores", {
          method: editingId ? "PUT" : "POST",
          body,
        });
        const msg = editingId ? "Doador atualizado." : "Doador cadastrado.";
        editingId = null;
        await load();
        render({ type: "success", text: msg });
      } catch (error) {
        showFeedback(container, "error", error.message);
      }
    });

    container.querySelector("#cancel-edit")?.addEventListener("click", () => {
      editingId = null;
      render();
    });

    container.querySelector("#search-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      searchTerm = e.currentTarget.q.value.trim();
      try {
        await load();
        render();
      } catch (error) {
        showFeedback(container, "error", error.message);
      }
    });

    container.querySelector("tbody")?.addEventListener("click", async (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;

      if (btn.dataset.edit) {
        editingId = Number(btn.dataset.edit);
        render();
      } else if (btn.dataset.delete) {
        const id = Number(btn.dataset.delete);
        if (!window.confirm("Excluir este doador?")) return;
        try {
          await apiRequest(`/doadores/${id}`, { method: "DELETE" });
          if (editingId === id) editingId = null;
          await load();
          render({ type: "success", text: "Doador excluído." });
        } catch (error) {
          showFeedback(container, "error", error.message);
        }
      }
    });
  }

  try {
    await load();
    render();
  } catch (error) {
    render({ type: "error", text: error.message });
  }
}
