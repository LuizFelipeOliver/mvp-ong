import { apiRequest } from "../api/client.js";
import { session } from "../state/session.js";
import { showFeedback } from "../utils/format.js";

export function renderLoginView(container, { message = "", onSuccess }) {
  container.innerHTML = `
    <div class="login-wrapper">
      <section class="card">
        <h2>Entrar no sistema</h2>
        <p class="muted">Gestão de doadores e doações da ONG.</p>
        <div id="feedback"></div>
        <form id="login-form">
          <div class="field">
            <label for="login-email">E-mail</label>
            <input id="login-email" name="email" type="email" required autocomplete="username" placeholder="voluntario@ong.org" />
          </div>
          <div class="field">
            <label for="login-senha">Senha</label>
            <input id="login-senha" name="senha" type="password" required autocomplete="current-password" placeholder="Sua senha" />
          </div>
          <div class="actions">
            <button type="submit" class="primary">Entrar</button>
            <button type="button" id="fill-demo">Preencher demo</button>
          </div>
        </form>
        <p class="muted" style="margin: 14px 0 0">Demo: <code>voluntario@ong.org</code> / <code>ong123456</code></p>
      </section>
    </div>
  `;

  if (message) showFeedback(container, "error", message);

  const form = container.querySelector("#login-form");
  container.querySelector("#fill-demo").addEventListener("click", () => {
    form.email.value = "voluntario@ong.org";
    form.senha.value = "ong123456";
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    showFeedback(container, "", "");
    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        auth: false,
        body: { email: form.email.value, senha: form.senha.value },
      });
      session.save(data);
      onSuccess();
    } catch (error) {
      showFeedback(container, "error", error.message);
    }
  });
}
