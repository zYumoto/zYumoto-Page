// ============================
// app.js
// Navegação + Work layout (lista + preview + descrição)
// ============================

const menu = document.getElementById("menu");
const menuBtn = document.getElementById("menuBtn");
const menuClose = document.getElementById("menuClose");

let current = "home";

// ---------- Helpers ----------
function getScreen(name) {
  return document.querySelector(`.screen[data-screen="${name}"]`);
}

function openMenu() {
  if (!menu) return;
  menu.classList.add("open");
  menu.setAttribute("aria-hidden", "false");
  menuBtn?.setAttribute("aria-expanded", "true");
}

function closeMenu() {
  if (!menu) return;
  menu.classList.remove("open");
  menu.setAttribute("aria-hidden", "true");
  menuBtn?.setAttribute("aria-expanded", "false");
}

// ---------- Menu events ----------
menuBtn?.addEventListener("click", () => {
  if (menu?.classList.contains("open")) closeMenu();
  else openMenu();
});

menuClose?.addEventListener("click", closeMenu);

menu?.addEventListener("click", (e) => {
  if (e.target === menu) closeMenu();
});

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeMenu();
});

// ---------- Screen transition ----------
function doTransition(to) {

if (to !== "work") {
  window.BG_MODE = "normal";
}

  if (to === current) return;

  const fromEl = getScreen(current);
  const toEl = getScreen(to);

  if (!fromEl || !toEl) return;

  toEl.classList.add("is-active");
  fromEl.classList.add("is-exit-left");

  setTimeout(() => {
    fromEl.classList.remove("is-active", "is-exit-left");
    current = to;
  }, 560);

  closeMenu();
  window.history.replaceState({}, "", `#${to}`);
}

function go(to) {
  if (!to || to === current) return;

  // Efeito "entrar na bolinha" antes de ir para Work
  if (to === "work" && typeof window.bgFlyToRandomParticle === "function") {
    // zoom alto dá sensação de "entrar no núcleo"
    window.bgFlyToRandomParticle({ zoom: 2.4, duration: 980 });

    // espera um pouco (meio da animação) e troca de tela
    setTimeout(() => doTransition(to), 520);
    return;
  }

  doTransition(to);
}

// Clique em qualquer elemento com data-nav
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-nav]");
  if (!el) return;

  // só previne default se for navegação interna
  e.preventDefault();
  const target = el.getAttribute("data-nav");
  go(target);
});

// ---------- Hash inicial ----------
(function bootHash() {
  const hash = (location.hash || "#home").replace("#", "");
  if (!["home", "work", "about", "contact"].includes(hash)) return;

  document
    .querySelectorAll(".screen")
    .forEach((s) => s.classList.remove("is-active", "is-exit-left"));

  const target = getScreen(hash);
  if (target) target.classList.add("is-active");
  current = hash;
})();

// ============================
// WORK (Projetos) — estilo “lista à esquerda + preview/descrição à direita”
// ============================

// Edite aqui com seus projetos reais
const PROJECTS = [
  {
    id: "connexa",
    title: "Connexa – MVP",
    short: "Plataforma acadêmica para gestão de usuários e processos.",
    description:
      "Projeto MVP focado em organização de processos e usuários. Inclui autenticação, estrutura de rotas e persistência de dados. Objetivo: consolidar boas práticas e entrega incremental.",
    previewType: "text", // "image" | "iframe" | "text"
    previewValue: "Preview do Connexa (coloque imagem/iframe depois)",
    links: {
      repo: "https://github.com/SEU_USUARIO/connexa-mvp",
      demo: ""
    }
  },
  {
    id: "mtg",
    title: "MTG Commander Online",
    short: "Aplicação web com lobby, decks, chat e partida online.",
    description:
      "App full stack com lobby, deck builder e interação em tempo real. Foco em UX e sincronização via sockets para ações na partida.",
    previewType: "text",
    previewValue: "Preview MTG Commander (coloque um gif/img ou iframe depois)",
    links: {
      repo: "https://github.com/SEU_USUARIO/mtg-commander-online",
      demo: ""
    }
  },
  {
    id: "android",
    title: "Android Room + FirebaseUI",
    short: "App Android com autenticação e persistência local.",
    description:
      "Aplicativo Android usando Kotlin, Room para banco local e FirebaseUI para autenticação. Foco em arquitetura e organização de camadas.",
    previewType: "text",
    previewValue: "Preview Android (print do app / mock depois)",
    links: {
      repo: "https://github.com/SEU_USUARIO/android-room-firebaseui",
      demo: ""
    }
  },
  {
    id: "automacao",
    title: "Automação Excel + Power Automate",
    short: "Fluxos automatizados com integração de dados e e-mails.",
    description:
      "Automação de rotinas com Power Automate integrando Excel/SharePoint/Lists. Objetivo: reduzir tarefas manuais, padronizar dados e acelerar validações.",
    previewType: "text",
    previewValue: "Preview Automação (diagrama/print do flow depois)",
    links: {
      repo: "https://github.com/SEU_USUARIO/automacoes",
      demo: ""
    }
  }
];

// Elementos do layout Work (precisa existir no HTML)
const projectListEl = document.getElementById("projectList");
const projectPreviewEl = document.getElementById("projectPreview");
const projectTitleEl = document.getElementById("projectTitle");
const projectDescEl = document.getElementById("projectDesc");
const projectLinksEl = document.getElementById("projectLinks");

// Estado atual
let activeProjectId = PROJECTS[0]?.id || null;

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function renderProjectList() {
  if (!projectListEl) return;

  projectListEl.innerHTML = PROJECTS.map((p) => {
    const isActive = p.id === activeProjectId;
    return `
      <button
        class="project-item ${isActive ? "active" : ""}"
        data-project="${escapeHtml(p.id)}"
        type="button"
      >
        ${escapeHtml(p.title)}
      </button>
    `;
  }).join("");
}

function renderPreview(project) {
  if (!projectPreviewEl) return;

  // Limpa
  projectPreviewEl.innerHTML = "";

  if (project.previewType === "image") {
    const img = document.createElement("img");
    img.src = project.previewValue;
    img.alt = project.title;
    img.className = "preview-media";
    projectPreviewEl.appendChild(img);
    return;
  }

  if (project.previewType === "iframe") {
    const iframe = document.createElement("iframe");
    iframe.src = project.previewValue;
    iframe.title = project.title;
    iframe.loading = "lazy";
    iframe.className = "preview-media";
    iframe.referrerPolicy = "no-referrer";
    projectPreviewEl.appendChild(iframe);
    return;
  }

  // default: texto (placeholder)
  const div = document.createElement("div");
  div.className = "preview-placeholder";
  div.textContent = project.previewValue || "PREVIEW";
  projectPreviewEl.appendChild(div);
}

function renderProjectDetails() {
  const project = PROJECTS.find((p) => p.id === activeProjectId);
  if (!project) return;

  if (projectTitleEl) projectTitleEl.textContent = project.title;
  if (projectDescEl) projectDescEl.textContent = project.description;

  renderPreview(project);

  if (projectLinksEl) {
    const repo = project.links?.repo?.trim();
    const demo = project.links?.demo?.trim();

    const parts = [];

    if (repo) {
      parts.push(`<a class="work-link" href="${repo}" target="_blank" rel="noreferrer">↗ Repositório</a>`);
    }
    if (demo) {
      parts.push(`<a class="work-link" href="${demo}" target="_blank" rel="noreferrer">↗ Demo</a>`);
    }

    projectLinksEl.innerHTML = parts.length ? parts.join("") : `<span class="work-link muted">Sem links por enquanto</span>`;
  }
}

function setActiveProject(id) {
  activeProjectId = id;
  renderProjectList();
  renderProjectDetails();
}

// Clique na lista (delegação)
document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-project]");
  if (!btn) return;

  const id = btn.getAttribute("data-project");
  if (!id) return;

  setActiveProject(id);
});

// Inicializa Work
renderProjectList();
renderProjectDetails();
