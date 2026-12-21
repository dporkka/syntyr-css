// Optional real-browser regression for the opt-in ARIA menu adapter.
const assert = require("node:assert/strict");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { chromium, firefox, webkit } = require("playwright");
const ROOT = path.resolve(__dirname, "..");

function serve() {
  const server = http.createServer((req, res) => {
    const relative = new URL(req.url, "http://localhost").pathname;
    const full = path.resolve(ROOT, "." + relative);
    if (!full.startsWith(ROOT + path.sep) || !fs.existsSync(full) || !fs.statSync(full).isFile()) {
      res.writeHead(404); res.end(); return;
    }
    const ext = path.extname(full);
    res.setHeader("Content-Type", ext === ".mjs" || ext === ".js" ? "text/javascript" :
      ext === ".css" ? "text/css" : "text/html");
    fs.createReadStream(full).pipe(res);
  });
  return new Promise(resolve => server.listen(0, "127.0.0.1", () => resolve(server)));
}
async function run(engine, name, url) {
  const env = process.env["SYNTYR_TEST_" + name.toUpperCase() + "_EXECUTABLE"];
  const browser = await engine.launch({ headless: true, ...(env ? { executablePath: env } : {}) });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 800 } });
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.goto(url + "/examples/dropdowns.html");
    const outcome = await page.evaluate(async () => {
      const { enhanceMenu } = await import("/integrations/dropdown/menu.mjs");
      // aria-current=false or empty must not activate current-item styling.
      const currentPanel = document.createElement("div");
      currentPanel.className = "syn-popover syn-dropdown";
      const ordinary = document.createElement("a");
      ordinary.className = "syn-dropdown__item";
      ordinary.setAttribute("aria-current", "false");
      const empty = document.createElement("a");
      empty.className = "syn-dropdown__item";
      empty.setAttribute("aria-current", "");
      const current = document.createElement("a");
      current.className = "syn-dropdown__item";
      current.setAttribute("aria-current", "page");
      currentPanel.append(ordinary, empty, current);
      document.querySelector("main").append(currentPanel);
      const background = element => getComputedStyle(element).backgroundColor;
      const selectionCorrect = background(ordinary) === background(empty) &&
        background(current) !== background(ordinary);
      currentPanel.remove();
      const manual = document.createElement("div");
      manual.setAttribute("popover", "manual");
      manual.dataset.synMenu = "";
      document.body.append(manual);
      let manualRejected = false;
      try { enhanceMenu(manual); } catch (e) { manualRejected = e instanceof TypeError; }
      const manualRole = manual.getAttribute("role");
      manual.remove();
      const trigger = document.createElement("button");
      trigger.textContent = "Inline menu";
      trigger.setAttribute("popovertarget", "enhanced-panel");
      const menu = document.createElement("div");
      menu.id = "enhanced-panel";
      menu.setAttribute("popover", "");
      menu.setAttribute("data-syn-menu", "");
      menu.innerHTML = '<button data-syn-menu-item>Rename</button>' +
        '<div inert><button data-syn-menu-item>Duplicate</button></div>' +
        '<button data-syn-menu-item>Delete</button>' +
        '<a data-syn-menu-item aria-disabled="true" href="#should-not-navigate">Unavailable</a>';
      document.querySelector("main").append(trigger, menu);
      const dispose = enhanceMenu(menu);
      let disabledActions = 0;
      const disabled = menu.querySelector("[aria-disabled]");
      disabled.addEventListener("click", () => disabledActions++);
      disabled.click();
      const suppressed = !window.location.hash && disabledActions === 0;
      window.__menu = menu;
      window.__disposeMenu = dispose;
      const host = document.createElement("section");
      host.id = "shadow-menu-host";
      document.body.append(host);
      const shadow = host.attachShadow({ mode: "open" });
      shadow.innerHTML = '<button popovertarget="shadow-panel" id="shadow-trigger">Shadow actions</button>' +
        '<div popover data-syn-menu id="shadow-panel">' +
        '<button data-syn-menu-item>First</button><button data-syn-menu-item>Second</button></div>';
      const shadowMenu = shadow.getElementById("shadow-panel");
      const disposeShadow = enhanceMenu(shadowMenu);
      window.__shadow = shadow;
      window.__shadowMenu = shadowMenu;
      window.__disposeShadow = disposeShadow;
      const alreadyOpen = document.createElement("div");
      alreadyOpen.id = "already-open";
      alreadyOpen.setAttribute("popover", "auto");
      alreadyOpen.setAttribute("data-syn-menu", "");
      alreadyOpen.innerHTML = '<button data-syn-menu-item>Open menu action</button>';
      document.querySelector("main").append(alreadyOpen);
      alreadyOpen.showPopover();
      const disposeAlreadyOpen = enhanceMenu(alreadyOpen);
      const opensWithFocus = document.activeElement === alreadyOpen.querySelector("button");
      disposeAlreadyOpen();
      alreadyOpen.hidePopover();
      alreadyOpen.remove();
      return { manualRejected, manualRole, suppressed, selectionCorrect, opensWithFocus };
    });
    assert.equal(outcome.manualRejected, true);
    assert.equal(outcome.manualRole, null);
    assert.equal(outcome.suppressed, true);
    assert.equal(outcome.selectionCorrect, true);
    assert.equal(outcome.opensWithFocus, true, "enhancing an already-open popover focuses first item");

    await page.evaluate(() => window.__shadowMenu.showPopover());
    await page.waitForFunction(() =>
      document.querySelector("#shadow-menu-host").shadowRoot.activeElement?.textContent === "First");
    await page.keyboard.press("ArrowDown");
    assert.equal(await page.evaluate(() => window.__shadow.activeElement.textContent), "Second");
    await page.keyboard.press("Escape");
    assert.equal(await page.evaluate(() => window.__shadowMenu.matches(":popover-open")), false);
    await page.evaluate(() => window.__disposeShadow());

    await page.evaluate(() => window.__menu.showPopover());
    await page.waitForFunction(() => document.activeElement?.textContent === "Rename");
    await page.keyboard.press("ArrowDown");
    assert.equal(await page.evaluate(() => document.activeElement?.textContent), "Delete",
      "inert descendants must be skipped by arrow navigation");
    await page.evaluate(() => window.__disposeMenu());
    assert.equal(await page.evaluate(() => window.__menu.getAttribute("role")), null);

    const lifecycle = await page.evaluate(async () => {
      const { enhanceMenu } = await import("/integrations/dropdown/menu.mjs");
      const panel = document.createElement("div");
      panel.setAttribute("popover", "auto");
      panel.dataset.synMenu = "";
      const initial = document.createElement("button");
      initial.dataset.synMenuItem = "";
      panel.append(initial);
      document.body.append(panel);
      const first = enhanceMenu(panel);
      const second = enhanceMenu(panel);
      const added = document.createElement("button");
      added.dataset.synMenuItem = "";
      added.setAttribute("tabindex", "2");
      panel.append(added);
      await new Promise(resolve => queueMicrotask(resolve));
      const enhanced = added.getAttribute("role") === "menuitem" && added.tabIndex === -1;
      initial.remove();
      await new Promise(resolve => queueMicrotask(resolve));
      const removedRestored = initial.getAttribute("role") === null && initial.getAttribute("tabindex") === null;
      first();
      second();
      const disposed = panel.getAttribute("role") === null && added.getAttribute("role") === null && added.tabIndex === 2;
      panel.remove();
      return { enhanced, removedRestored, disposed };
    });
    assert.deepEqual(lifecycle, { enhanced: true, removedRestored: true, disposed: true },
      "dynamic SSR items and repeat initialization must preserve original semantics");

    const nested = await browser.newPage({viewport:{width:640,height:600}});
    try {
      await nested.goto(url+"/examples/dropdowns.html");
      await nested.evaluate(async()=>{
        const {enhanceMenu}=await import("/integrations/dropdown/menu.mjs");
        const parent=document.querySelector("#nested-parent"),child=document.querySelector("#nested-child");
        const disposeParent=enhanceMenu(parent),disposeChild=enhanceMenu(child);
        window.disposeNested=()=>{disposeChild();disposeParent();};
      });
      const parent=nested.locator("#nested-parent"),child=nested.locator("#nested-child"),opener=nested.locator("#nested-open");
      const isOpen=l=>l.evaluate(el=>el.matches(":popover-open"));
      for(const dir of ["ltr","rtl"]){
        await nested.locator("html").evaluate((e,d)=>e.dir=d,dir);
        await nested.locator("#nested-trigger").click();
        await opener.focus();
        await nested.keyboard.press(dir==="ltr"?"ArrowRight":"ArrowLeft");
        assert.equal(await isOpen(child),true,"logical forward arrow opens child");
        assert.equal(await isOpen(parent),true,"parent remains open");
        await nested.waitForFunction(()=>document.activeElement.id==="nested-settings");
        assert.equal(await opener.getAttribute("aria-haspopup"),"menu");
        await nested.waitForFunction(()=>document.querySelector("#nested-open").getAttribute("aria-expanded")==="true");
        assert.match(await child.ariaSnapshot(), /menu "Manage workspace"/);
        assert.match(await child.ariaSnapshot(), /menuitem "Settings"/);

        await nested.keyboard.press("ArrowDown");
        assert.equal(await nested.evaluate(()=>document.activeElement.id),"nested-members","child owns arrow navigation");
        await nested.keyboard.press(dir==="ltr"?"ArrowLeft":"ArrowRight");
        assert.equal(await isOpen(child),false);
        assert.equal(await isOpen(parent),true);
        assert.equal(await nested.evaluate(()=>document.activeElement.id),"nested-open");
        await opener.click();
        assert.equal(await isOpen(child),true,"native pointer invoker opens child");
        assert.equal(await isOpen(parent),true,"pointer opening keeps parent");
        await nested.waitForFunction(()=>document.activeElement.id==="nested-settings");
        await nested.keyboard.press("Escape");
        assert.equal(await isOpen(child),false);
        assert.equal(await isOpen(parent),true);
        assert.equal(await nested.evaluate(()=>document.activeElement.id),"nested-open");
        await opener.click();
        await nested.locator("#nested-members").click();
        assert.equal(await isOpen(child),false);
        assert.equal(await isOpen(parent),false,"leaf closes entire menu hierarchy");
      }
      await nested.evaluate(()=>window.disposeNested());
      assert.equal(await opener.getAttribute("role"),null);
      assert.equal(await opener.getAttribute("aria-haspopup"),null);
      assert.equal(await child.getAttribute("role"),"group");
      assert.equal(await parent.getAttribute("role"),"group");
      console.log(name+": nested submenu keyboard, pointer, RTL and teardown passed");
    } finally { await nested.close(); }

    const multi=await browser.newPage({viewport:{width:900,height:700}});
    try {
      await multi.goto(url+"/examples/dropdowns.html");
      await multi.evaluate(async()=>{
        const {enhanceMenu}=await import("/integrations/dropdown/menu.mjs");
        const host=document.createElement("section");
        host.innerHTML='<button id="multi-a" popovertarget="multi-menu" aria-expanded="false">First invoker</button>'+
          '<button id="multi-b" popovertarget="multi-menu">Second invoker</button>'+
          '<div id="multi-menu" popover data-syn-menu role="group" aria-label="Actions"><button data-syn-menu-item id="multi-child-open" popovertarget="multi-child">More</button>'+
          '<div id="multi-child" popover data-syn-menu role="group" aria-label="More"><button data-syn-menu-item id="multi-grand-open" popovertarget="multi-grand">Deep</button>'+
          '<div id="multi-grand" popover data-syn-menu role="group" aria-label="Deep"><button data-syn-menu-item id="multi-leaf">Leaf</button></div></div></div>';
        document.querySelector("main").prepend(host);
        const menus=["multi-menu","multi-child","multi-grand"].map(id=>document.getElementById(id));
        window.multiDisposers=menus.map(enhanceMenu);
      });
      const b=multi.locator("#multi-b");
      assert.equal(await b.getAttribute("aria-haspopup"),"menu","second invoker enhanced");
      await b.click();
      await multi.waitForFunction(()=>document.activeElement.id==="multi-child-open");
      assert.equal(await b.getAttribute("aria-expanded"),"true");
      await multi.keyboard.press("ArrowRight");
      await multi.waitForFunction(()=>document.activeElement.id==="multi-grand-open");
      await multi.keyboard.press("ArrowRight");
      await multi.waitForFunction(()=>document.activeElement.id==="multi-leaf");
      await multi.keyboard.press("Escape");
      assert.equal(await multi.evaluate(()=>document.activeElement.id),"multi-grand-open");
      await multi.keyboard.press("Escape");
      assert.equal(await multi.evaluate(()=>document.activeElement.id),"multi-child-open");
      await multi.keyboard.press("Escape");
      await multi.waitForFunction(()=>document.activeElement.id==="multi-b");
      await multi.evaluate(()=>{
        const a=document.createElement("button");a.id="multi-c";a.setAttribute("popovertarget","multi-menu");a.textContent="Dynamic invoker";document.querySelector("#multi-b").after(a);
      });
      const c=multi.locator("#multi-c");
      await multi.waitForFunction(()=>document.querySelector("#multi-c").getAttribute("aria-haspopup")==="menu");
      await c.click();
      await multi.waitForFunction(()=>document.activeElement.id==="multi-child-open");
      await multi.keyboard.press("Escape");
      await multi.waitForFunction(()=>document.activeElement.id==="multi-c");
      await multi.evaluate(()=>{
        const c=document.querySelector("#multi-c");
        c.setAttribute("popovertarget","unrelated-target");
      });
      await multi.waitForFunction(()=>document.querySelector("#multi-c").getAttribute("aria-haspopup")===null);
      await multi.evaluate(()=>{document.querySelector("#multi-c").setAttribute("popovertarget","multi-menu");});
      await multi.waitForFunction(()=>document.querySelector("#multi-c").getAttribute("aria-haspopup")==="menu");
      await multi.evaluate(()=>{const c=document.querySelector("#multi-c");window.removedInvoker=c;c.remove();});
      await multi.waitForFunction(()=>window.removedInvoker.getAttribute("aria-haspopup")===null);
      await b.click();
      await multi.waitForFunction(()=>document.activeElement.id==="multi-child-open");
      await multi.keyboard.press("ArrowRight");
      await multi.waitForFunction(()=>document.activeElement.id==="multi-grand-open");
      await multi.keyboard.press("ArrowRight");
      await multi.waitForFunction(()=>document.activeElement.id==="multi-leaf");
      await multi.locator("#multi-leaf").click();
      for(const id of ["multi-grand","multi-child","multi-menu"]) assert.equal(await multi.locator("#"+id).evaluate(e=>e.matches(":popover-open")),false);
      await multi.evaluate(()=>{
        const d=document.createElement("button");d.id="multi-d";d.setAttribute("popovertarget","multi-child");d.setAttribute("aria-controls","original");d.textContent="Retarget me";document.querySelector("#multi-b").after(d);
      });
      await multi.waitForFunction(()=>document.querySelector("#multi-d").getAttribute("aria-controls")==="multi-child");
      await multi.evaluate(()=>{document.querySelector("#multi-d").setAttribute("popovertarget","multi-menu");});
      await multi.evaluate(()=>new Promise(resolve=>setTimeout(resolve,0)));
      assert.equal(await multi.locator("#multi-d").getAttribute("aria-controls"),"multi-menu","handoff between mounted menus preserves new target");
      assert.equal(await multi.locator("#multi-d").getAttribute("aria-haspopup"),"menu");
      await multi.evaluate(()=>{window.multiDisposers.reverse().forEach(f=>f());});
      assert.equal(await multi.locator("#multi-d").getAttribute("aria-controls"),"original","handoff preserves original authored attributes");
      assert.equal(await multi.locator("#multi-d").getAttribute("aria-haspopup"),null);
      assert.equal(await b.getAttribute("aria-haspopup"),null);
      assert.equal(await multi.evaluate(()=>window.removedInvoker.getAttribute("aria-haspopup")),null);
      assert.equal(await multi.locator("#multi-a").getAttribute("aria-expanded"),"false");
      console.log(name+": three-level menu and dynamic multiple invokers passed");
    } finally {await multi.close();}

    const scale=await browser.newPage();
    try {
      await scale.goto(url+"/examples/dropdowns.html");
      const counts=await scale.evaluate(async()=>{
        const {enhanceMenu}=await import("/integrations/dropdown/menu.mjs");
        const host=document.createElement("section"),count=100;
        host.innerHTML=Array.from({length:count},(_,i)=>'<button id="scale-invoker-'+i+'" popovertarget="scale-menu-'+i+'">Open</button><div id="scale-menu-'+i+'" popover data-syn-menu><button data-syn-menu-item>Action</button></div>').join("");
        document.querySelector("main").append(host);
        const original=document.querySelectorAll.bind(document);
        let scans=0;
        document.querySelectorAll=function(selector){if(selector==="[popovertarget]")scans++;return original(selector);};
        const tick=()=>new Promise(resolve=>setTimeout(resolve,0));
        const panels=[...host.querySelectorAll("[data-syn-menu]")],disposers=panels.map(enhanceMenu);
        const mount=scans;
        scans=0;
        const unrelated=document.createElement("section");
        unrelated.innerHTML="<span>Unrelated</span>".repeat(1000);
        host.append(unrelated);
        await tick();
        const unrelatedScans=scans;
        scans=0;
        const dynamic=document.createElement("button");dynamic.setAttribute("popovertarget","scale-menu-99");dynamic.textContent="New invoker";host.append(dynamic);
        await tick();
        const relevantScans=scans;
        if(dynamic.getAttribute("aria-controls")!=="scale-menu-99")throw Error("dynamic invoker not enhanced");
        dynamic.setAttribute("popovertarget","scale-menu-0");
        await tick();
        if(dynamic.getAttribute("aria-controls")!=="scale-menu-0")throw Error("retarget not enhanced");
        disposers.reverse().forEach(f=>f());
        if(dynamic.hasAttribute("aria-controls"))throw Error("original attributes not restored");
        scans=0;
        host.append(document.createElement("span"));
        await tick();
        const disposedScans=scans;
        const shadowHost=document.createElement("div");
        host.append(shadowHost);
        const shadow=shadowHost.attachShadow({mode:"open"});
        shadow.innerHTML='<button id="shadow-invoker" popovertarget="scale-menu-0">Shadow open</button><div id="scale-menu-0" popover data-syn-menu><button data-syn-menu-item>Shadow action</button></div>';
        const panel=shadow.querySelector("[data-syn-menu]");
        const disposeShadow=enhanceMenu(panel);
        if(shadow.querySelector("#shadow-invoker").getAttribute("aria-controls")!=="scale-menu-0")throw Error("shadow root invoker missing");
        if(host.querySelector("#scale-invoker-0").hasAttribute("aria-controls"))throw Error("shadow root leaked into document");
        const late=document.createElement("button");late.setAttribute("popovertarget","scale-menu-0");late.textContent="Late shadow opener";shadow.append(late);
        late.click();
        await tick();
        if(!panel.matches(":popover-open")||late.getAttribute("aria-expanded")!=="true")throw Error("same-tick shadow invoker failed");
        panel.hidePopover();
        await tick();
        disposeShadow();
        if(late.hasAttribute("aria-controls"))throw Error("shadow disposal did not restore attributes");
        document.querySelectorAll=original;
        host.remove();
        return {mount,unrelatedScans,relevantScans,disposedScans};
      });
      console.log(name+": 100 mounted menus, 1000 unrelated nodes "+JSON.stringify(counts));
      assert.ok(counts.mount<=2,"mount scans bounded per root");
      assert.equal(counts.unrelatedScans,0,"unrelated changes do not rescan root");
      assert.ok(counts.relevantScans<=1,"relevant mutation scans root once");
      assert.equal(counts.disposedScans,0,"last disposal disconnects root observation");
    } finally {await scale.close();}

    const nativeNested=await browser.newPage({javaScriptEnabled:false,viewport:{width:390,height:800}});
    try{
      await nativeNested.goto(url+"/examples/dropdowns.html");
      await nativeNested.locator("#nested-trigger").click();
      await nativeNested.locator("#nested-open").click();
      assert.equal(await nativeNested.locator("#nested-child").evaluate(el=>el.matches(":popover-open")),true);
      assert.equal(await nativeNested.locator("#nested-parent").evaluate(el=>el.matches(":popover-open")),true);
      assert.equal(await nativeNested.locator("#nested-child").getAttribute("role"),"group");
      await nativeNested.keyboard.press("Escape");
      await nativeNested.keyboard.press("Escape");
      await nativeNested.locator("#nested-fallback summary").click();
      assert.equal(await nativeNested.locator("#nested-fallback nav a").count(),3);
      assert.equal(await nativeNested.locator("#nested-fallback nav a").last().isVisible(),true);
      await nativeNested.locator("#workspace-scope").selectOption("current");
      await nativeNested.getByRole("checkbox",{name:"Available",exact:true}).last().check();
      await nativeNested.getByRole("button",{name:"Apply example filters"}).click();
      const submitted=new URL(nativeNested.url());
      assert.equal(submitted.searchParams.get("scope"),"current");
      assert.equal(submitted.searchParams.get("availability"),"available");
      console.log(name+": no-JS nested popover, disclosure fallback and GET filter passed");
    } finally {await nativeNested.close();}


    const native = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 320, height: 360 } });
    try {
      for (const route of ["/index.html", "/docs/index.html"]) {
        await native.goto(url + route);
        const disclosure = native.locator(".site-mobile-menu").first();
        await disclosure.locator("summary").first().click();
        const geometry = await disclosure.locator("nav").evaluate(nav => {
          const rect = nav.getBoundingClientRect();
          const parent = nav.closest("header").getBoundingClientRect();
          return { inFlow: getComputedStyle(nav).position === "static",
            fullWidth: rect.width >= parent.width - 2,
            bounded: rect.height <= innerHeight,
            scrollable: ["auto", "scroll"].includes(getComputedStyle(nav).overflowY),
            horizontalFit: rect.left >= -1 && rect.right <= innerWidth + 1 };
        });
        assert.deepEqual(geometry, { inFlow: true, fullWidth: true, bounded: true,
          scrollable: true, horizontalFit: true }, route + " native mobile navigation");
        await disclosure.locator("nav a").last().scrollIntoViewIfNeeded();
        assert.equal(await disclosure.locator("nav a").last().isVisible(), true);
      }
    } finally { await native.close(); }

    const desktop = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
    try {
      await desktop.goto(url + "/index.html");
      const groups = desktop.locator(".site-nav-group");
      assert.equal(await groups.count(), 4);
      await groups.first().locator("summary").focus();
      await desktop.keyboard.press("Enter");
      assert.equal(await groups.first().locator(".site-nav-panel a").first().isVisible(), true);
      await groups.nth(1).locator("summary").click();
      assert.equal(await groups.first().locator(".site-nav-panel a").first().isVisible(), false);
      const panel = groups.nth(1).locator(".site-nav-panel");
      const rect = await panel.boundingBox();
      assert.ok(rect.x >= 0 && rect.x + rect.width <= 1441);
      assert.equal(await panel.getByText("Console Kit").isVisible(), true);
      const main = await desktop.locator("main").boundingBox();
      assert.ok(rect.y + rect.height <= main.y + 1, "open desktop navigation must not obscure page content");

    } finally { await desktop.close(); }

    const overlays = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 320, height: 360 } });
    try {
      await overlays.goto(url + "/examples/dropdowns.html");
      for (const id of ["nav-drawer", "nav-sheet"]) {
        await overlays.locator("#" + id).evaluate(el => el.showModal());
        const box = await overlays.locator("#" + id).boundingBox();
        assert.ok(Math.abs(box.x + box.width - 320) <= 2, id + " touches right edge");
        assert.ok(Math.abs(box.y + box.height - 360) <= 2, id + " touches bottom edge");
        assert.ok(box.x >= -1 && box.y >= -1 && box.width <= 321 && box.height <= 361, id + " fits viewport");
        if (id === "nav-drawer") assert.ok(box.height >= 359, "drawer fills viewport height");
        else assert.ok(box.width >= 319 && box.height < 360, "sheet fills narrow viewport width");
        await overlays.locator("#" + id + " button").click();
        assert.equal(await overlays.locator("#" + id).evaluate(el => el.open), false);
      }
      await overlays.setViewportSize({ width: 1280, height: 800 });
      for (const id of ["nav-wide", "nav-compact"]) {
        await overlays.locator("#" + id).evaluate(el => el.showPopover());
        const box = await overlays.locator("#" + id).boundingBox();
        if (id === "nav-wide") assert.ok(box.width >= 400, "wide panel has intentional width");
        else assert.ok(box.width <= 200, "compact panel has narrower width");
        await overlays.locator("#" + id).evaluate(el => el.hidePopover());
      }
      for (const dir of ["ltr", "rtl"]) {
        await overlays.locator("html").evaluate((el,dir)=>el.dir=dir,dir);
        for (const [id,align] of [["nav-wide","start"],["nav-compact","end"]]) {
          const panel=overlays.locator("#"+id);
          await panel.evaluate((el,align)=>{el.classList.add("syn-dropdown--align-"+align);el.showPopover();},align);
          const box=await panel.boundingBox();
          const left = (dir==="ltr") === (align==="start");
          assert.ok(left ? box.x<40 : box.x+box.width>1240, align+" "+dir+" logical alignment");
          await panel.evaluate(el=>el.hidePopover());
        }
      }
      const slot = await overlays.locator(".syn-dropdown__description").evaluate(el => getComputedStyle(el).display);
      assert.equal(slot, "block", "description wraps onto its own line");
    } finally { await overlays.close(); }

    const collision = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 1280, height: 800 } });
    try {
      await collision.goto(url + "/examples/dropdowns.html");
      await collision.evaluate(() => {
        const host = document.createElement("section");
        host.innerHTML = '<button type="button" id="collision-trigger" popovertarget="collision-panel" style="position:fixed;z-index:2">Open test</button>' +
          '<div id="collision-panel" popover class="syn-popover syn-popover--anchored syn-dropdown syn-dropdown--wide syn-dropdown--align-start" aria-label="Collision test">' +
          Array.from({length: 14}, (_, i) => '<button class="syn-dropdown__item" type="button">Action ' + (i+1) + '</button>').join("") + '</div>';
        document.querySelector("main").append(host);
      });
      const supported = await collision.evaluate(() => CSS.supports("position-area", "block-end"));
      const trigger = collision.locator("#collision-trigger");
      const panel = collision.locator("#collision-panel");
      for (const [width,height] of [[1280,800],[640,600],[320,360]]) {
        await collision.setViewportSize({width,height});
        for (const dir of ["ltr","rtl"]) {
          await collision.locator("html").evaluate((el,d)=>el.dir=d,dir);
          for (const align of ["start","end"]) {
            for (const corner of ["top-left","bottom-right","top-right","bottom-left"]) {
              await trigger.evaluate((el,corner)=>{
                el.style.top=corner.startsWith("top")?"8px":"auto";
                el.style.bottom=corner.startsWith("bottom")?"8px":"auto";
                el.style.left=corner.endsWith("left")?"8px":"auto";
                el.style.right=corner.endsWith("right")?"8px":"auto";
              },corner);
              await panel.evaluate((el,align)=>{
                el.classList.toggle("syn-dropdown--align-start",align==="start");
                el.classList.toggle("syn-dropdown--align-end",align==="end");
              },align);
              await trigger.click();
              assert.equal(await panel.evaluate(el=>el.matches(":popover-open")),true);
              const box=await panel.boundingBox();
              const label=name+" "+width+"x"+height+" "+dir+" "+align+" "+corner+" "+JSON.stringify(box);
              assert.ok(box.x>=-1 && box.y>=-1 && box.x+box.width<=width+1 && box.y+box.height<=height+1, label);
              if (width===1280 && supported) assert.ok(box.width>=400,label+" preserves wide size");
              await panel.locator("button").last().scrollIntoViewIfNeeded();
              assert.ok(await panel.locator("button").last().evaluate(el=>{
                const a=el.getBoundingClientRect(),p=el.parentElement.getBoundingClientRect();
                return a.bottom<=Math.min(p.bottom,innerHeight)+1 && a.top>=Math.max(p.top,0)-1;
              }),label+" last action reachable");
              await collision.keyboard.press("Escape");
              assert.equal(await panel.evaluate(el=>el.matches(":popover-open")),false);
            }
          }
        }
      }
      console.log(name+": 48 anchored collision states, anchor support="+supported);
    } finally { await collision.close(); }

    const zoom = await browser.newPage({ viewport: { width: 320, height: 800 } });
    try {
      await zoom.goto(url + "/examples/dropdowns.html");
      const viewportFit = await zoom.evaluate(() =>
        CSS.supports("position-area", "block-end") &&
        CSS.supports("position-try-fallbacks", "--syn-dropdown-viewport-fit"));
      if (viewportFit) {
        await zoom.locator("html").evaluate(el => { el.style.fontSize = "32px"; });
        await zoom.locator("#actions-trigger").click();
        const panel = zoom.locator("#actions-panel");
        const box = await panel.boundingBox();
        assert.ok(box.y >= -1 && box.y + box.height <= 801,
          "200% text: anchored dropdown must stay inside the viewport " + JSON.stringify(box));
        const last = panel.locator(".syn-dropdown__item").last();
        await last.scrollIntoViewIfNeeded();
        assert.equal(await last.isVisible(), true, "200% text: final action remains reachable");
        await zoom.keyboard.press("Escape");
        assert.equal(await panel.evaluate(el => el.matches(":popover-open")), false);
      } else {
        console.log(name + ": viewport-fit fallback unsupported; enlarged-text check skipped");
      }
    } finally { await zoom.close(); }

    assert.deepEqual(errors, []);
    await page.close();
    console.log(name + ": optional menu adapter passed");
  } finally {
    await browser.close();
  }
}
(async () => {
  const server = await serve();
  try {
    const url = "http://127.0.0.1:" + server.address().port;
    const requested = (process.env.SYNTYR_TEST_ENGINES || "chromium,firefox,webkit").split(",");
    for (const [name, engine] of [["chromium", chromium], ["firefox", firefox], ["webkit", webkit]]) {
      if (requested.includes(name)) await run(engine, name, url);
    }
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
