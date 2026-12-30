/* Documentation-only: copy buttons and preview themes on /library/ pages. */
(() => {
  "use strict";
  const status = document.getElementById("piece-status");
  for (const button of document.querySelectorAll("[data-piece-copy]")) {
    const target = document.getElementById(button.dataset.pieceCopy);
    if (!target || !status) continue;
    const label = button.textContent;
    let reset;
    button.hidden = false;
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(target.textContent);
        button.textContent = "Copied";
        status.textContent = label.replace("Copy ", "Copied ") + ".";
        clearTimeout(reset);
        reset = setTimeout(() => { button.textContent = label; }, 2000);
      } catch {
        window.getSelection()?.selectAllChildren(target);
        target.scrollIntoView({block: "nearest"});
        status.textContent = "Text selected. Press Ctrl+C or Cmd+C to copy.";
      }
    });
  }
  const control = document.getElementById("piece-theme-control");
  const theme = document.getElementById("piece-theme");
  const preview = document.getElementById("piece-preview");
  if (!control || !theme || !preview) return;
  control.hidden = false;
  theme.addEventListener("change", () => {
    for (const root of [preview, ...preview.querySelectorAll(":scope > .syn-root")]) {
      root.dataset.synTheme = theme.value;
    }
  });
})();
