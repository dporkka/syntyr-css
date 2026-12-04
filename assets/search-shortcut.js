/* Opt-in documentation shortcut, never installed in consumer applications. */
(() => {
  "use strict";
  const link = document.querySelector("[data-global-search]");
  if (!link) return;
  document.addEventListener("keydown", event => {
    if (event.defaultPrevented || event.isComposing || event.repeat || event.altKey || event.shiftKey ||
        !(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "k" ||
        event.target?.closest?.("input,textarea,select,[contenteditable]:not([contenteditable=false]),[role=textbox],dialog[open]")) return;
    event.preventDefault();
    link.click();
  });
})();
