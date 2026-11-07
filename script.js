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
  const lastUpdated = document.getElementById("last-updated-date");
  if (lastUpdated) {
    lastUpdated.textContent = new Date(document.lastModified).toLocaleDateString(
      undefined,
      { year: "numeric", month: "short", day: "numeric" }
    );
  }

  const bioEl = document.getElementById("bio-content");
  const newsList = document.getElementById("news-list");
  const publicationsList = document.getElementById("publications-list");

  if (bioEl) {
    fetch("bio.md")
      .then((r) => r.text())
      .then((bioText) => {
        bioEl.innerHTML = bioText
          .split(/\n\s*\n/)
          .map((p) => p.trim())
          .filter(Boolean)
          .map((p) => `<p>${inlineMd(p)}</p>`)
          .join("");
      });
  }

  if (newsList) {
    fetch("news.md")
      .then((r) => r.text())
      .then((newsText) => {
        const newsItems = newsText
          .split("\n")
          .map((l) => l.trim())
          .filter((l) => l.startsWith("- "))
          .map((l) => l.slice(2).trim())
          .filter(Boolean);
        newsList.innerHTML = newsItems
          .map((item) => {
            const m = item.match(/^(\d{2}\/\d{2})\s+(.*)$/);
            return m
              ? `<li><span class="news-date">${m[1]}</span>${inlineMd(m[2])}</li>`
              : `<li>${inlineMd(item)}</li>`;
          })
          .join("");
      });
  }

  if (publicationsList) {
    fetch("publications.json")
      .then((r) => r.json())
      .then((pubs) => {
        publicationsList.innerHTML = pubs.map(pubHtml).join("");
      });
  }
}

init();