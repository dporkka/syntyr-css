/* Documentation UI only. Explicit user preference; no network or tracking. */
(() => {
  "use strict";
  const select = document.getElementById("catalog-language");
  if (!select) return;
  const packs = {
    "pt-BR": {
      labels: ["Encontrar componente","Buscar blocos","Categoria","CSS necessário","Criar","Recursos nativos do navegador","Tema da prévia","Largura do exemplo"],
      placeholders: ["Buscar botões, tabelas, alertas…","Buscar preços, configurações, telemetria…"],
      options: {"All categories":"Todas as categorias","Typography":"Tipografia","Forms":"Formulários","Layout":"Layout","Navigation":"Navegação","Data and tables":"Dados e tabelas","Media":"Mídia","Interactive":"Interativo","Marketing":"Marketing","Applications":"Aplicações","Technical":"Técnico","Services":"Serviços","Portfolio":"Portfólio","Editorial":"Editorial","Publishing":"Publicação","Commerce":"Comércio","Company":"Empresa","Any CSS module":"Qualquer módulo CSS","Core CSS only":"Somente CSS principal","Any use case":"Qualquer caso de uso","Marketing website":"Site de marketing","SaaS dashboard":"Painel SaaS","Form or onboarding workflow":"Formulário ou fluxo de onboarding","Documentation or content site":"Site de documentação ou conteúdo","Navigation experience":"Experiência de navegação","All examples":"Todos os exemplos","Fluid (container)":"Fluido (contêiner)","Compact (23rem)":"Compacto (23rem)"},
      empty:["Nenhum componente encontrado. Tente outro termo.","Nenhum bloco encontrado. Tente outra busca ou categoria."],
      items: {"catalog-buttons-title":["Botões","Use botões nativos para ações; as variantes alteram apenas a aparência."],"catalog-forms-title":["Campos com rótulos","Use rótulos reais e validação nativa; o envio do formulário pertence à aplicação."],"block-title-hero-product":["Destaque de lançamento de produto","Uma introdução concisa ao produto com chamadas para ação reais."]},
      notice:"Interface parcialmente traduzida; exemplos, outros itens e mensagens podem estar em inglês."
    },
    es: {
      labels: ["Encontrar un componente","Buscar bloques","Categoría","CSS necesario","Crear","Funciones nativas del navegador","Tema de vista previa","Ancho del ejemplo"],
      placeholders: ["Buscar botones, tablas, alertas…","Buscar precios, ajustes, telemetría…"],
      options: {"All categories":"Todas las categorías","Typography":"Tipografía","Forms":"Formularios","Layout":"Diseño","Navigation":"Navegación","Data and tables":"Datos y tablas","Media":"Multimedia","Interactive":"Interactivo","Marketing":"Marketing","Applications":"Aplicaciones","Technical":"Técnico","Services":"Servicios","Portfolio":"Portafolio","Editorial":"Editorial","Publishing":"Publicación","Commerce":"Comercio","Company":"Empresa","Any CSS module":"Cualquier módulo CSS","Core CSS only":"Solo CSS principal","Any use case":"Cualquier caso de uso","Marketing website":"Sitio de marketing","SaaS dashboard":"Panel SaaS","Form or onboarding workflow":"Formulario o flujo de incorporación","Documentation or content site":"Sitio de documentación o contenido","Navigation experience":"Experiencia de navegación","All examples":"Todos los ejemplos","Fluid (container)":"Fluido (contenedor)","Compact (23rem)":"Compacto (23rem)"},
      empty:["No se encontraron componentes. Prueba otro término.","No se encontraron bloques. Prueba otra búsqueda o categoría."],
      items: {"catalog-buttons-title":["Botones","Usa botones nativos para las acciones; las variantes solo cambian la apariencia."],"catalog-forms-title":["Campos con etiquetas","Usa etiquetas reales y validación nativa; el envío del formulario corresponde a la aplicación."],"block-title-hero-product":["Portada de lanzamiento de producto","Una introducción concisa al producto con llamadas a la acción reales."]},
      notice:"Interfaz parcialmente traducida; los ejemplos, otros elementos y mensajes pueden estar en inglés."
    }
  };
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
    if (label) {label.textContent=pack.labels[i];label.lang=language;}
  }));
  for (const [i,id] of ["catalog-search","blocks-search"].entries()) {
    const input=document.getElementById(id);
    if(input){input.placeholder=pack.placeholders[i];input.lang=language;}
  }
  for (const option of document.querySelectorAll("#catalog-controls option,#blocks-controls option")) {
    const key=option.textContent.trim();
    const translated=Object.hasOwn(pack.options,key) ? pack.options[key] : null;
    if(translated){option.textContent=translated;option.lang=language;}
  }
  for (const [i,id] of ["catalog-empty","blocks-empty"].entries()) {
    const item=document.getElementById(id);
    if(item){item.textContent=pack.empty[i];item.lang=language;}
  }
  for(const [id,[title,description]] of Object.entries(pack.items)){
    const heading=document.getElementById(id);
    const card=heading?.closest("article");
    if(!card) continue;
    // The original text remains searchable; preview markup and source stay untouched.
    const key=card.hasAttribute("data-block-id")?"blockKeywords":"catalogKeywords";
    card.dataset[key]=(card.dataset[key]||"")+" "+heading.textContent+" "+title+" "+description;
    heading.textContent=title; heading.lang=language;
    const desc=card.querySelector(".syn-muted");
    if(desc){desc.textContent=description;desc.lang=language;}
  }
  const notice=document.getElementById("catalog-language-note");
  if(notice){notice.textContent=pack.notice;notice.lang=language;}
})();
