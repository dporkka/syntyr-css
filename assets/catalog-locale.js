/* Documentation UI only. Explicit user preference; no network or tracking. */
(() => {
  "use strict";
  const select = document.getElementById("catalog-language");
  if (!select) return;
  const packs = /* BUILD_CATALOG_LOCALES */ {};
  const supported = value => value === "en" || Object.hasOwn(packs, value);
  const url = new URL(location.href);
  const requested = url.searchParams.get("lang");
  let saved;
  try { saved = localStorage.getItem("syntyr.catalog-language"); } catch {}
  const language = supported(requested) ? requested : supported(saved) ? saved : "en";
  if (supported(requested)) { try {localStorage.setItem("syntyr.catalog-language", requested);} catch {} }
  select.value = language;
  document.getElementById("catalog-language-control").hidden = false;
  document.getElementById("catalog-language-note").hidden = false;
  select.addEventListener("change", () => {
    if (!supported(select.value)) return;
    url.searchParams.set("lang", select.value);
    location.assign(url.href);
  });
  const pack = packs[language];
  if (!pack) return;
  const ids = [["catalog-search"],["blocks-search"],["catalog-category","blocks-category"],["catalog-module-filter"],["catalog-use-case-filter"],["catalog-browser-filter"],["catalog-theme","blocks-theme"],["catalog-preview-size"]];
  ids.forEach((group,i)=>group.forEach(id=>{
    const label = document.querySelector('label[for="' + id + '"]');
    if (label) {label.textContent=pack.labels[i];label.lang=language;label.dir="auto";}
  }));
  for (const [i,id] of ["catalog-search","blocks-search"].entries()) {
    const input=document.getElementById(id);
    if(input){input.placeholder=pack.placeholders[i];input.lang=language;input.dir="auto";}
  }
  for (const option of document.querySelectorAll("#catalog-controls option,#blocks-controls option")) {
    const key=option.textContent.trim();
    const translated=Object.hasOwn(pack.options,key) ? pack.options[key] : null;
    if(translated){option.textContent=translated;option.lang=language;}
  }
  for (const [i,id] of ["catalog-empty","blocks-empty"].entries()) {
    const container = document.getElementById(id);
    const item = container?.querySelector("[data-empty-message]") || container;
    if(item){item.textContent=pack.empty[i];item.lang=language;item.dir="auto";}
  }
  for(const [id,[title,description]] of Object.entries(pack.items)){
    const heading=document.getElementById(id);
    const card=heading?.closest("article");
    if(!card) continue;
    // The original text remains searchable; preview markup and source stay untouched.
    const key=card.hasAttribute("data-block-id")?"blockKeywords":"catalogKeywords";
    card.dataset[key]=(card.dataset[key]||"")+" "+heading.textContent+" "+title+" "+description;
    heading.textContent=title; heading.lang=language;heading.dir="auto";
    const desc=card.querySelector(".syn-muted");
    if(desc){desc.textContent=description;desc.lang=language;desc.dir="auto";}
  }
  const notice=document.getElementById("catalog-language-note");
  if(notice){notice.textContent=pack.notice;notice.lang=language;notice.dir="auto";}
})();
