import "./styles/main.css";
import { apiRequest, setUnauthorizedHandler } from "./api/client.js";
import { session } from "./state/session.js";
import { escapeHtml } from "./utils/format.js";
import { renderCatalogoView } from "./views/catalogo.js";
import { renderDoacoesView } from "./views/doacoes.js";
import { renderDoadoresView } from "./views/doadores.js";
import { renderLoginView } from "./views/login.js";

const VIEWS = {
  doadores: renderDoadoresView,
  doacoes: renderDoacoesView,
  catalogo: renderCatalogoView,
};

const appRoot = document.querySelector("#app");
let currentTab = "doadores";

setUnauthorizedHandler((message) => renderApp(message));

async function checkApiHealth(badge) {
  try {
    const res = await apiRequest("/health", { auth: false });
    if (res?.status !== "ok") throw new Error();
    badge.textContent = "API online";
    badge.className = "api-badge ok";
  } catch {
    badge.textContent = "API indisponível";
    badge.className = "api-badge err";
  }
}

async function openTab(tab) {
  currentTab = tab;
  appRoot.querySelectorAll("[data-tab]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tab);
  });
  const content = appRoot.querySelector("#page-content");
  content.innerHTML = `<p class="muted">Carregando...</p>`;
  await VIEWS[tab](content);
}

function renderApp(loginMessage = "") {
  if (!session.isAuthenticated()) {
    renderLoginView(appRoot, {
      message: loginMessage,
      onSuccess: () => {
        currentTab = "doadores";
        renderApp();
      },
    });
    return;
  }

  const user = session.getUser();
  appRoot.innerHTML = `
    <header class="topbar">
      <div class="topbar-inner">
        <div class="brand">
          <h1>MVP ONG</h1>
          <span id="api-badge" class="api-badge">Verificando API...</span>
        </div>
        <nav class="nav" aria-label="Navegação principal">
          <button type="button" class="nav-btn" data-tab="doadores">Doadores</button>
          <button type="button" class="nav-btn" data-tab="doacoes">Doações</button>
          <button type="button" class="nav-btn" data-tab="catalogo">Catálogo</button>
        </nav>
        <div class="user-area">
          <span>${escapeHtml(user?.nome ?? user?.email ?? "Voluntário")}</span>
          <button type="button" id="logout-btn" class="small">Sair</button>
        </div>
      </div>
    </header>
    <main class="container" id="page-content"></main>
  `;

  void checkApiHealth(appRoot.querySelector("#api-badge"));

  appRoot.querySelector("#logout-btn").addEventListener("click", () => {
    session.clear();
    renderApp();
  });

  appRoot.querySelector(".nav").addEventListener("click", (e) => {
    const tab = e.target.closest("[data-tab]")?.dataset.tab;
    if (tab && tab !== currentTab) void openTab(tab);
  });

  void openTab(currentTab);
}

renderApp();
