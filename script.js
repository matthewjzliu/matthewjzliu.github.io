const THEME_KEY = "theme";

function getStoredTheme() {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch {
    return null;
  }
}

function applyTheme(theme) {
  const root = document.documentElement;
  if (theme === "dark") {
    root.setAttribute("data-theme", "dark");
  } else {
    root.removeAttribute("data-theme");
  }
  const btn = document.getElementById("theme-toggle");
  if (!btn) return;
  const isDark = theme === "dark";
  btn.setAttribute("aria-pressed", isDark ? "true" : "false");
  btn.setAttribute("aria-label", isDark ? "Use light theme" : "Use dark theme");
  btn.title = isDark ? "Light mode" : "Dark mode";
}

function initThemeToggle() {
  let theme = getStoredTheme();
  if (theme !== "light" && theme !== "dark") {
    theme = "light";
  }
  applyTheme(theme);

  const btn = document.getElementById("theme-toggle");
  if (!btn) return;
  btn.addEventListener("click", () => {
    const next =
      document.documentElement.getAttribute("data-theme") === "dark"
        ? "light"
        : "dark";
    applyTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {}
  });
}

function inlineMd(t) {
  return t
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>");
}

function pubHtml(item) {
  let h = (item.authors || "") + ". ";
  h += (item.title || "") + ". ";
  if (item.venue && item.year) h += `${item.venue}, ${item.year}. `;
  else if (item.venue) h += item.venue + ". ";
  else if (item.year) h += item.year + ". ";
  if (item.pdf)
    h += `<a href="${item.pdf}" target="_blank" rel="noreferrer">[PDF]</a> `;
  if (item.code)
    h += `<a href="${item.code}" target="_blank" rel="noreferrer">[Code]</a>`;
  return `<li>${h}</li>`;
}

async function init() {
  initThemeToggle();
  const [bioText, newsText, pubs] = await Promise.all([
    fetch("bio.md").then((r) => r.text()),
    fetch("news.md").then((r) => r.text()),
    fetch("publications.json").then((r) => r.json()),
  ]);

  document.getElementById("bio-content").innerHTML = bioText
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${inlineMd(p)}</p>`)
    .join("");

  const newsItems = newsText
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.startsWith("- "))
    .map((l) => l.slice(2).trim())
    .filter(Boolean);
  document.getElementById("news-list").innerHTML = newsItems
    .map((item) => `<li>${inlineMd(item)}</li>`)
    .join("");

  document.getElementById("publications-list").innerHTML = pubs.map(pubHtml).join("");

  document.getElementById("last-updated-date").textContent =
    new Date(document.lastModified).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
}

init();