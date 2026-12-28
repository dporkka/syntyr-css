/* Opt-in documentation shortcut, never installed in consumer applications. */
(() => {
  "use strict";
  const prefixes = {"en":"","pt-BR":"pt-br/","es":"es/","zh-CN":"zh-cn/","ja":"ja/","de":"de/","fr":"fr/","ar":"ar/"};
  const key = "syntyr.catalog-language";
  // Explicit clicks only. Never redirect a requested URL or change its canonical.
  document.addEventListener("click", event => {
    const language = event.target?.closest?.("[data-site-language]")?.dataset.siteLanguage;
    if (!Object.hasOwn(prefixes, language)) return;
    try { localStorage.setItem(key, language); } catch {}
  });
  const link = document.querySelector("[data-global-search]");
  if (link && document.documentElement?.lang === "en") {
    try {
      const preferred = localStorage.getItem(key);
      if (Object.hasOwn(prefixes, preferred)) link.href = "/" + prefixes[preferred] + "search/#site-search-input";
    } catch {}
  }
  if (!link) return;
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape" || event.defaultPrevented || event.isComposing) return;
    const menu = event.target?.closest?.("details.library-menu[open], details.site-nav-group[open], details.site-mobile-menu[open]");
    if (!menu) return;
    event.preventDefault();
    menu.open = false;
    menu.querySelector("summary").focus();
  });
  document.addEventListener("keydown", event => {
    if (event.defaultPrevented || event.isComposing || event.repeat || event.altKey || event.shiftKey ||
        !(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "k" ||
        event.target?.closest?.("input,textarea,select,[contenteditable]:not([contenteditable=false]),[role=textbox],dialog[open]")) return;
    event.preventDefault();
    link.click();
  });
})();

// The static search link remains usable without JavaScript, dialog or network.
(() => {
  "use strict";
  const link = document.querySelector("[data-global-search]");
  if (!link?.addEventListener || document.documentElement.lang !== "en" ||
      !link.getAttribute("href").startsWith("/search/") || !window.HTMLDialogElement) return;
  const create = (tag, text, attrs = {}) => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    return el;
  };
  link.setAttribute("aria-haspopup","dialog");
  link.append(create("kbd", /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘ K" : "Ctrl K", {"aria-hidden":"true"}));
  const dialog = create("dialog", "", {class:"library-dialog", "aria-labelledby":"library-label"});
  const heading = create("div");
  const close = create("button", "Close", {type:"button"});
  heading.append(create("label", "Search Syntyr", {id:"library-label", for:"library-query"}), close);
  const input = create("input", "", {id:"library-query", type:"search", autocomplete:"off",
    placeholder:"Components, blocks, tokens and guides", "aria-controls":"library-matches"});
  const status = create("p", "", {role:"status"});
  const list = create("ul", "", {id:"library-matches"});
  const directory = create("a", "Open full search", {href:link.href});
  dialog.append(heading, input, status, list, directory);
  document.body.append(dialog);
  const normalize = s => s.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "");
  const suggestions = [
    ["Components", "/docs/catalog.html", "Library"], ["Blocks", "/docs/blocks.html", "Library"],
    ["Installation", "/docs/#install", "Guide"], ["Themes", "/#themes", "Guide"],
  ];
  // Several tokens and classes point to the same documentation URL.
  const identity = (title, href, kind) => JSON.stringify([title, href, kind]);
  const historyKey = "syntyr.recent-library-links";
  let entries, recent = [], opener, failed = false;
  try {
    const saved = JSON.parse(sessionStorage.getItem(historyKey));
    if (Array.isArray(saved)) recent = saved.slice(0, 3);
  } catch {}
  function render() {
    const focused = document.activeElement?.dataset?.libraryEntry;
    const query = normalize(input.value.trim());
    const words = query.split(/\s+/);
    const rows = [];
    directory.href = query ? "/search/#site-search-input?q=" + encodeURIComponent(input.value.trim()) : link.href;
    if (query && !entries) {
      list.replaceChildren();
      status.textContent = failed ? "Quick search unavailable. Open full search to browse the library." : "Searching…";
      return;
    }
    if (query) {
      for (const [title, href, kind, name] of entries) {
        if (!words.every(word => name.includes(word))) continue;
        const score = name === query ? 0 : kind === "component" && name.includes(query) ? 1 : name.startsWith(query) ? 2 : name.includes(query) ? 3 : 4;
        rows.push({title, href, kind, score});
      }
      rows.sort((a,b) => a.score - b.score || Number(b.kind === "component") - Number(a.kind === "component") ||
        a.title.length - b.title.length);
    } else {
      for (const key of recent) {
        const item = entries?.find(row => identity(...row) === key);
        if (item) rows.push({title:item[0], href:item[1], kind:item[2], recent:true});
      }
      for (const [title, href, kind] of suggestions) rows.push({title, href, kind});
    }
    list.replaceChildren();
    status.textContent = !query ? "Suggested links · Use ↑ and ↓ to navigate" :
      !rows.length ? "No matches. Try a shorter name or open full search." :
      rows.length > 10 ? `Top 10 of ${rows.length} matches` : `Matches: ${rows.length}`;
    const top = rows.slice(0, 10);
    const kinds = [...new Set(top.map(item => item.kind))];
    if (query) top.sort((a,b) => kinds.indexOf(a.kind) - kinds.indexOf(b.kind));
    for (const {title, href, kind, recent:previous} of top) {
      const li = create("li");
      const a = create("a", title, {href});
      const key = identity(title, href, kind);
      a.dataset.libraryEntry = key;
      a.append(create("small", previous ? "Recent" : kind));
      a.addEventListener("click", () => {
        if (kind !== "Library" && kind !== "Guide") {
          recent = [key, ...recent.filter(id => id !== key)].slice(0,3);
          try { sessionStorage.setItem(historyKey, JSON.stringify(recent)); } catch {}
        }
        dialog.close();
      });
      li.append(a);
      list.append(li);
      if (focused === key) a.focus();
    }
  }
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => opener?.focus());
  input.addEventListener("input", e => { if (!e.isComposing) render(); });
  input.addEventListener("compositionend", render);
  dialog.addEventListener("keydown", e => {
    if (e.isComposing || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const items = [input, ...list.querySelectorAll("a")];
    const i = items.indexOf(e.target);
    if (i < 0) return;
    if (e.target === input && e.key === "Enter") {
      e.preventDefault();
      (items[1] || directory).click();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length].focus();
    }
  });
  link.addEventListener("click", async e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || dialog.open) return;
    e.preventDefault();
    opener = document.activeElement === document.body ? link : document.activeElement;
    input.value = "";
    dialog.showModal();
    input.focus();
    render();
    if (entries) return;
    failed = false;
    try {
      const response = await fetch("/assets/library-index.json");
      if (!response.ok) throw Error();
      entries = (await response.json()).map(([title, href, kind]) => [title, href, kind, normalize(title)]);
      if (dialog.open) render();
    } catch {
      failed = true;
      status.textContent = "Quick search unavailable. Open full search to browse the library.";
    }
  });
})();

(() => {
  const tools = document.querySelector(".preview-tools");
  if (!tools?.querySelector) return;
  tools.hidden = false;
  const width = tools.querySelector(".preview-width");
  width.addEventListener("click", () => width.setAttribute("aria-pressed", String(width.getAttribute("aria-pressed") !== "true")));
  const copy = (button, status, value) => {
    if (!navigator.clipboard?.writeText) { button.hidden = true; return; }
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(value());
        status.textContent = "Copied";
      } catch { status.textContent = "Select and copy the code manually."; }
    });
  };
  copy(tools.querySelector(".preview-copy"), tools.querySelector("[role=status]"),
    () => 'data-syn-theme="' + document.querySelector('input[name="preview"]:checked').value + '"');
  document.querySelectorAll(".site-quickstart-example pre, .site-preview-code").forEach(pre => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "snippet-copy";
    button.textContent = pre.matches(".site-preview-code") ? "Copy card HTML" : pre.innerText.startsWith("curl") ? "Copy command" : "Copy HTML";
    const status = document.createElement("span");
    status.setAttribute("role", "status");
    pre.after(button, status);
    copy(button, status, () => pre.innerText);
  });
})();
