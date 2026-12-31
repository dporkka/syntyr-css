/* Filter the static directory in place. Keep localized labels and no-JS links. */
(() => {
  "use strict";
  const controls = document.getElementById("site-search-controls");
  const input = document.getElementById("site-search-input");
  const status = document.getElementById("site-search-status");
  if (!controls || !input || !status) return;
  const normalize = text => text.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
  const entries = Array.from(document.querySelectorAll("[data-search-entry]"), element => ({
    element, title: normalize(element.querySelector?.("a")?.textContent || element.textContent),
    text: normalize(element.textContent + " " + element.dataset.keywords),
  }));
  const pages = document.getElementById("site-search-list");
  const sections = pages ? Array.from(document.querySelectorAll("[data-search-section]")) : [];
  const english = document.documentElement?.lang === "en";
  const suggested = new Set(["/docs/catalog.html", "/docs/blocks.html", "/docs/", "/tools/", "/docs/playground.html"]);
  const groups = new Map();
  for (const item of entries) {
    const list = item.element.parentElement;
    if (!groups.has(list)) groups.set(list, []);
    groups.get(list).push(item);
  }
  if (typeof location !== "undefined") input.value = new URLSearchParams(location.hash.split("?")[1]).get("q") || "";
  function update() {
    const query = normalize(input.value).trim();
    const words = query.split(/\s+/).filter(Boolean);
    let count = 0;
    const ranked = [];
    for (const [list, items] of groups) {
      const hits = [];
      for (const item of items) {
        const {element, title, text} = item;
        const matches = !query && english ? suggested.has(element.querySelector("a").getAttribute("href"))
          : words.every(word => text.includes(word));
        element.hidden = !matches;
        if (!matches) continue;
        count++;
        item.score = title === query ? 0 : element.dataset.searchKind === "component" && title.includes(query) ? 1 :
          title.startsWith(query) ? 2 : title.includes(query) ? 3 : words.every(word => title.includes(word)) ? 4 : 5;
        hits.push(item);
      }
      if (!list) continue;
      const section = list === pages ? list : list.closest("[data-search-section]");
      if (!section) continue;
      section.hidden = !hits.length;
      if (query && hits.length) {
        hits.sort((a,b) => a.score - b.score || a.title.length - b.title.length);
        list.append(...hits.map(hit => hit.element));
        ranked.push([section, hits[0].score]);
      }
    }
    if (pages && query) {
      ranked.sort(([a,x],[b,y]) => x - y || Number(a === pages) - Number(b === pages));
      controls.after(...ranked.map(([section]) => section));
    } else if (pages) controls.after(pages, ...sections);
    status.textContent = !query && english ? "Suggested destinations" :
      count ? status.dataset.count + ": " + count : status.dataset.empty;
  }
  input.addEventListener("input", event => { if (!event.isComposing) update(); });
  input.addEventListener("compositionend", update);
  input.addEventListener("search", update);
  update();
  controls.hidden = false;
  if (typeof location !== "undefined" && location.hash.split("?")[0] === "#site-search-input") input.focus();
})();
