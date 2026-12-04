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
    if (event.defaultPrevented || event.isComposing || event.repeat || event.altKey || event.shiftKey ||
        !(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "k" ||
        event.target?.closest?.("input,textarea,select,[contenteditable]:not([contenteditable=false]),[role=textbox],dialog[open]")) return;
    event.preventDefault();
    link.click();
  });
})();
