/* Optional, local-only search over the static public directory. */
(() => {
  "use strict";
  const controls = document.getElementById("site-search-controls");
  const input = document.getElementById("site-search-input");
  const status = document.getElementById("site-search-status");
  if (!controls || !input || !status) return;
  const normalize = text => text.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
  const entries = Array.from(document.querySelectorAll("[data-search-entry]"), element => ({
    element, text: normalize(element.textContent + " " + element.dataset.keywords),
  }));
  function update() {
    const words = normalize(input.value).trim().split(/\s+/).filter(Boolean);
    let count = 0;
    for (const {element, text} of entries) {
      const matches = words.every(word => text.includes(word));
      element.hidden = !matches;
      if (matches) count++;
    }
    status.textContent = count ? status.dataset.count + ": " + count : status.dataset.empty;
  }
  input.addEventListener("input", event => { if (!event.isComposing) update(); });
  input.addEventListener("compositionend", update);
  input.addEventListener("search", update);
  update();
  controls.hidden = false;
  if (typeof location !== "undefined" && location.hash === "#site-search-input") input.focus();
})();
