"""Exercise the editor and its actual exported HTML/CSS in Chromium."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]

def main():
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT)))
    Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}/examples/animation-editor.html"
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            context = browser.new_context(viewport={"width": 390, "height": 844}, permissions=["clipboard-read", "clipboard-write"])
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.goto(url)
            page.locator("#editor").wait_for(state="visible")
            page.locator("#suspend-offscreen").uncheck()
            expected = page.evaluate("async () => (await import('./animation-editor-model.mjs')).presets.length + 1")
            assert page.locator("select[name=preset] option").count() == expected
            page.locator("#preset-search").fill("PCB")
            assert "10 matching" in page.locator("#preset-results").inner_text()
            page.locator("select[name=preset]").select_option("electron-comet")
            page.locator("#layout").select_option("fanout")
            assert page.locator("#preview path").count() == 8
            assert "stroke-dasharray" in page.locator("#code").input_value()
            page.locator("#preset-search").fill("page fade")
            page.locator("select[name=preset]").select_option("page-fade-in")
            assert page.locator("#preview [data-syn-animate]").evaluate("n=>getComputedStyle(n).animationName") == "syn-animate-page-fade-in"
            page.emulate_media(reduced_motion="reduce")
            page.wait_for_function("document.querySelector('#preview [data-syn-animate]') && getComputedStyle(document.querySelector('#preview [data-syn-animate]')).animationName === 'none'")
            page.emulate_media(reduced_motion="no-preference")
            page.locator("#preset-search").fill("")
            page.reload()
            page.locator("#editor").wait_for(state="visible")
            page.locator("#suspend-offscreen").uncheck()
            assert page.locator("#code").input_value(), page.locator("#editor-error").inner_text()
            page.locator("select[name=preset]").select_option("grid-trace-flow")
            assert page.locator("input[name=strokeWidth]").input_value() == "2"
            assert page.locator("input[name=trackColor]").input_value() == "#cbd5e1"
            assert page.locator("input[name=stagger]").input_value() == "80"
            assert page.locator("select[name=easing]").input_value() == "linear"
            grid = page.locator("#preview [data-syn-animate]")
            assert grid.count() == 10
            assert page.locator("#preview path").count() == 20
            assert grid.evaluate_all("nodes => nodes.map(n => getComputedStyle(n).animationDelay)")[-1] == "0.72s"
            for layout, count in [("grid-columns",7),("grid-crosshatch",6),("grid-square",10)]:
                page.locator("#layout").select_option(layout)
                assert grid.count() == count
            page.locator("input[name=strokeWidth]").fill("1.5")
            page.locator("input[name=trackColor]").fill("#334155")
            page.locator("select[name=preset]").select_option("grid-trace-reverse")
            assert page.locator("input[name=strokeWidth]").input_value() == "1.5"
            assert page.locator("input[name=trackColor]").input_value() == "#334155"
            page.locator("#grid-style").click()
            assert page.locator("input[name=strokeWidth]").input_value() == "2"
            assert page.locator("input[name=trackColor]").input_value() == "#cbd5e1"
            page.locator("input[name=duration]").fill("2000")
            page.locator("#seek").evaluate("n => { n.value = 50; n.dispatchEvent(new Event('input', {bubbles:true})); }")
            assert grid.evaluate_all("nodes => nodes.map(n=>n.getAnimations()[0].playState)") == ["paused"]*10
            page.locator("#format").select_option("svg")
            grid_svg = page.locator("#code").input_value()
            grid_export = context.new_page()
            grid_export.set_content(grid_svg)
            assert grid_export.locator("path[stroke-opacity='0']").count() == 10
            grid_export.emulate_media(reduced_motion="reduce")
            assert grid_export.locator("path[stroke-opacity='0']").first.evaluate("n=>getComputedStyle(n).strokeOpacity") == "0"
            assert grid_export.locator("path:not([stroke-opacity])").first.evaluate("n=>getComputedStyle(n).strokeOpacity") == "1"
            page.locator("select[name=trigger]").select_option("scroll")
            assert page.locator("#preview [data-syn-animate]").first.evaluate("n=>getComputedStyle(n).animationTimeline") == "--syn-animation-view"
            grid_export.set_content('<div style="height:1000px"></div>'+page.locator("#code").input_value()+'<div style="height:1000px"></div>')
            grid_export.emulate_media(reduced_motion="no-preference")
            assert grid_export.locator("path[stroke-opacity='0']").first.evaluate("n=>getComputedStyle(n).animationTimeline").startswith("--syn-embed-")
            page.emulate_media(reduced_motion="reduce")
            page.wait_for_function("getComputedStyle(document.querySelector('#preview [data-syn-animate]')).animationName === 'none'")
            assert page.locator("#preview path:not([stroke-opacity])").count() == 10
            page.emulate_media(reduced_motion="no-preference")
            page.locator("select[name=trigger]").select_option("load")
            for name, count in [("grid-asymmetric",8),("grid-broken",10),("grid-offset",7),("grid-maze",6),("grid-diagonal",7),("grid-isometric",8),("grid-hex",7),("grid-dots",5)]:
                page.locator("#layout").select_option(name)
                assert grid.count() == count, name
            page.locator("#grid-pattern").select_option("staggered")
            page.locator("#grid-density").fill("6")
            page.locator("#grid-seed").fill("42")
            page.locator("#generate-grid").click()
            generated = page.locator("textarea[name=path]").input_value()
            assert grid.count() == 12
            page.locator("#generate-grid").click()
            assert page.locator("textarea[name=path]").input_value() == generated
            page.locator("#grid-seed").fill("43")
            page.locator("#generate-grid").click()
            assert page.locator("textarea[name=path]").input_value() != generated
            page.locator("input[name=packetLength]").fill("0.09")
            page.locator("input[name=signalOpacity]").fill("0.6")
            page.locator("input[name=trackOpacity]").fill("0.4")
            page.locator("select[name=iterations]").select_option("infinite")
            page.locator("input[name=duration]").fill("3000")
            page.locator("select[name=preset]").select_option("grid-trace-flow")
            page.locator("#seek").evaluate("n => { n.value = 50; n.dispatchEvent(new Event('input', {bubbles:true})); }")
            assert grid.first.evaluate("n=>getComputedStyle(n).strokeOpacity") == "0.6"
            assert grid.first.evaluate("n=>parseFloat(getComputedStyle(n).strokeDasharray)") == .09
            page.locator("input[name=packetCount]").fill("3")
            page.locator("#seek").evaluate("n => { n.value = 50; n.dispatchEvent(new Event('input', {bubbles:true})); }")
            assert grid.first.evaluate("n=>parseFloat(getComputedStyle(n).strokeDasharray)") == .03
            page.locator("select[name=presentation]").select_option("hero")
            page.locator("input[name=backgroundColor]").fill("#0f172a")
            assert page.locator("#preview section svg").count() == 1
            assert page.locator("#preview section svg").evaluate("n=>getComputedStyle(n).pointerEvents") == "none"
            assert page.locator("#preview section").evaluate("n=>n.clientWidth") > 200
            page.locator("#format").select_option("embed")
            hero = page.locator("#code").input_value()
            grid_export.set_content(hero)
            assert grid_export.locator("section svg").evaluate("n=>getComputedStyle(n).position") == "absolute"
            assert grid_export.locator("section svg").evaluate("n=>getComputedStyle(n).pointerEvents") == "none"
            assert grid_export.locator("section svg path[stroke-opacity='0']").first.evaluate("n=>getComputedStyle(n).animationName").startswith("syn-embed-")
            grid_export.set_viewport_size({"width":1024,"height":768})
            assert grid_export.locator("section").evaluate("n=>n.clientWidth") > 900
            grid_export.set_viewport_size({"width":360,"height":800})
            assert grid_export.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
            grid_export.emulate_media(reduced_motion="reduce")
            grid_export.wait_for_function("getComputedStyle(document.querySelector('section svg path[stroke-opacity]')).animationName === 'none'")
            assert grid_export.locator("section svg").evaluate("n=>getComputedStyle(n).position") == "absolute"
            assert grid_export.locator("section svg path:not([stroke-opacity])").first.evaluate("n=>getComputedStyle(n).opacity") == "0.4"
            assert grid_export.locator("section div").inner_text() == "Your content"
            page.locator("#format").select_option("composition")
            saved = page.locator("#code").input_value()
            page.locator("select[name=presentation]").select_option("card")
            assert page.locator("#preview section").evaluate("n=>getComputedStyle(n).minHeight") == "192px"
            page.locator("select[name=presentation]").select_option("responsive")
            assert page.locator("#preview svg").evaluate("n=>n.clientWidth") > 200
            page.locator("#format").select_option("svg")
            assert page.locator("#code").input_value().startswith("<svg")
            page.get_by_text("Restore saved composition",exact=True).click()
            page.locator("#restore-json").fill(saved)
            page.locator("#restore-composition").click()
            assert page.locator("#restore-status").inner_text() == "Composition restored."
            assert page.locator("select[name=presentation]").input_value() == "hero"
            assert page.locator("input[name=packetLength]").input_value() == "0.09"
            page.locator("#format").select_option("composition")
            assert page.locator("#code").input_value() == saved
            page.locator("#restore-json").fill('{"version":1,"settings":{"preset":"grid-trace-flow","path":"<script>"}}')
            page.locator("#restore-composition").click()
            assert "Invalid SVG path" in page.locator("#restore-status").inner_text()
            assert page.locator("#code").input_value() == saved
            # Independent layer timing and geometry, edit/replace/reorder, JSON restoration.
            page.locator("#add-layer").click()
            page.locator("select[name=preset]").select_option("electron-reverse")
            page.locator("#layout").select_option("branch")
            page.locator("input[name=duration]").fill("1800")
            page.locator("input[name=delay]").fill("300")
            page.locator("input[name=color]").fill("#22c55e")
            page.locator("#add-layer").click()
            assert page.locator("#layers li").count() == 2
            assert page.locator("#layer-preview svg").count() == 2
            page.locator("#layer-format").select_option("embed")
            grid_export.emulate_media(reduced_motion="no-preference")
            grid_export.set_content(page.locator("#layer-code").input_value())
            assert grid_export.locator("section svg").count() == 2
            assert grid_export.locator("svg").nth(0).locator("path[stroke-opacity]").first.evaluate("n=>getComputedStyle(n).animationDuration") == "3s"
            assert grid_export.locator("svg").nth(1).locator("path[stroke-opacity]").first.evaluate("n=>getComputedStyle(n).animationDuration") == "1.8s"
            assert grid_export.locator("svg").nth(1).locator("path[stroke-opacity]").first.evaluate("n=>getComputedStyle(n).animationDelay") == "0.3s"
            grid_export.emulate_media(reduced_motion="reduce")
            grid_export.wait_for_function("getComputedStyle(document.querySelector('svg path[stroke-opacity]')).animationName === 'none'")
            assert grid_export.locator("section svg").count() == 2
            page.get_by_role("button",name="Edit layer 1",exact=True).click()
            assert page.locator("select[name=preset]").input_value() == "grid-trace-flow"
            page.locator("input[name=duration]").fill("2500")
            page.get_by_role("button",name="Replace layer 1",exact=True).click()
            assert "2500 ms" in page.locator("#layers li").first.inner_text()
            page.get_by_role("button",name="Move up layer 2",exact=True).click()
            assert "electron-reverse" in page.locator("#layers li").first.inner_text()
            page.locator("#layer-format").select_option("composition")
            stack = page.locator("#layer-code").input_value()
            page.get_by_role("button",name="Remove layer 2",exact=True).click()
            assert page.locator("#layers li").count() == 1
            page.get_by_text("Restore layered composition",exact=True).click()
            page.locator("#restore-layers-json").fill(stack)
            page.locator("#restore-layers").click()
            assert page.locator("#layers li").count() == 2
            assert page.locator("#layer-code").input_value() == stack
            page.locator("#copy-layers").click()
            page.wait_for_function("document.getElementById('layer-status').textContent === 'Copied layered code.'")
            assert page.evaluate("navigator.clipboard.readText()") == stack
            # Organic patterns and gallery recipes.
            page.locator("select[name=presentation]").select_option("inline")
            page.locator("select[name=preset]").select_option("grid-trace-flow")
            for name in ["voronoi","triangular","contour","organic"]:
                page.locator("#layout").select_option("grid-"+name)
                assert 1 <= page.locator("#preview [data-syn-animate]").count() <= 16
                page.locator("#grid-pattern").select_option(name)
                page.locator("#generate-grid").click()
                assert 1 <= page.locator("#preview [data-syn-animate]").count() <= 16
            for recipe in ["architect","night","paper","cellular","contour","organic","triad","signal"]:
                page.locator("#gallery-recipe").select_option(recipe)
                page.locator("#load-gallery").click()
                assert page.locator("#layer-preview svg").count() >= 1
                assert page.locator("#layer-code").input_value()
            page.locator("#layer-budget").fill("1")
            assert "budget" in page.locator("#layer-status").inner_text().lower()
            assert not page.locator("#layer-code").input_value()
            page.locator("#layer-budget").fill("64")
            assert page.locator("#layer-code").input_value()
            page.locator("#pause-layers").click()
            assert page.locator("#layer-preview").evaluate("n=>n.getAnimations({subtree:true}).every(a=>a.playState==='paused')")
            page.locator("#pause-layers").click()
            page.locator("#layer-mask").select_option("clear-center")
            page.locator("#layer-mask-strength").fill("75")
            assert "radial-gradient" in page.locator("#layer-preview section > div").first.evaluate("n=>getComputedStyle(n).maskImage")
            page.locator("#layer-format").select_option("embed")
            grid_export.set_content(page.locator("#layer-code").input_value())
            grid_export.emulate_media(reduced_motion="reduce")
            assert "radial-gradient" in grid_export.locator("section > div").first.evaluate("n=>getComputedStyle(n).maskImage")
            assert grid_export.locator("section > div").last.inner_text() == "Your content"
            # Mask on single art does not obscure text.
            page.locator("select[name=presentation]").select_option("hero")
            page.locator("select[name=mask]").select_option("fade-left")
            assert "linear-gradient" in page.locator("#preview section svg").evaluate("n=>getComputedStyle(n).maskImage")
            page.locator("select[name=presentation]").select_option("inline")
            # Draw a directed network from explicit endpoints using the accessible controls.
            page.locator("textarea[name=path]").fill("M 10 50 L 40 50\nM 40 50 L 70 50\nM 40 50 L 40 90\nM 70 50 L 40 90")
            page.locator("#visual-path-editor summary").click()
            page.locator("#load-polylines").click()
            assert page.locator("#path-canvas circle").count() == 8
            canvas=page.locator("#path-canvas")
            canvas.scroll_into_view_if_needed()
            point=canvas.locator("circle").first
            rect=point.bounding_box()
            page.mouse.move(rect["x"]+rect["width"]/2,rect["y"]+rect["height"]/2)
            page.mouse.down()
            page.mouse.move(rect["x"]+rect["width"]/2+8,rect["y"]+rect["height"]/2,steps=3)
            page.mouse.up()
            assert float(canvas.locator("circle").first.get_attribute("cx"))>10
            page.locator("#draw-path").select_option("0")
            page.locator("#draw-node").select_option("0")
            page.locator("#draw-x").fill("9")
            page.locator("#move-node").click()
            assert page.locator("#path-canvas circle").first.get_attribute("cx") == "9"
            page.locator("#draw-x").fill("10")
            page.locator("#move-node").click()
            page.locator("#apply-polylines").click()
            assert page.locator("textarea[name=path]").input_value().startswith("M 10 50 L 40 50")
            page.locator("input[name=duration]").fill("1000")
            page.locator("input[name=delay]").fill("100")
            page.locator("select[name=propagation]").select_option("network")
            paths=page.locator("#preview [data-syn-animate]")
            assert paths.evaluate_all("nodes=>nodes.map(n=>getComputedStyle(n).animationDelay)") == ["0.1s","0.4s","0.4s","0.7s"]
            assert paths.evaluate_all("nodes=>nodes.map(n=>getComputedStyle(n).animationDuration)") == ["0.3s","0.3s","0.4s","0.5s"]
            page.locator("#format").select_option("embed")
            grid_export.emulate_media(reduced_motion="no-preference")
            grid_export.set_content(page.locator("#code").input_value())
            assert grid_export.locator("path[stroke-opacity]").evaluate_all("nodes=>nodes.map(n=>getComputedStyle(n).animationDelay)") == ["0.1s","0.4s","0.4s","0.7s"]
            # A disconnected network fails closed and does not silently rewrite its geometry.
            page.locator("textarea[name=path]").fill("M 1 1 L 2 2\nM 9 9 L 10 10")
            assert "Disconnected network" in page.locator("#editor-error").inner_text()
            page.locator("select[name=propagation]").select_option("stagger")
            page.locator("textarea[name=path]").fill("M 1 2 C 3 4 5 6 7 8")
            page.locator("#load-polylines").click()
            assert "Unsupported polyline" in page.locator("#drawing-status").inner_text()
            assert page.locator("textarea[name=path]").input_value() == "M 1 2 C 3 4 5 6 7 8"
            # Explicit offscreen preview suspension.
            page.locator("#layout").select_option("grid-square")
            page.locator("select[name=iterations]").select_option("infinite")
            page.locator("#suspend-offscreen").check()
            page.locator("#preview").scroll_into_view_if_needed()
            page.wait_for_function("document.querySelector('#preview').getAnimations({subtree:true}).some(a=>a.playState==='running')")
            page.locator("#layer-preview").scroll_into_view_if_needed()
            page.wait_for_function("document.querySelector('#preview').getAnimations({subtree:true}).every(a=>a.playState==='paused')")
            page.locator("#preview").scroll_into_view_if_needed()
            page.wait_for_function("document.querySelector('#preview').getAnimations({subtree:true}).some(a=>a.playState==='running')")
            page.locator("#suspend-offscreen").uncheck()
            grid_export.close()
            page.emulate_media(reduced_motion="no-preference")
            page.reload()
            page.locator("#suspend-offscreen").uncheck()
            page.locator("#editor").wait_for(state="visible")
            for preset in page.locator("select[name=preset] option").evaluate_all("nodes => nodes.map(n => n.value)"):
                page.locator("select[name=preset]").select_option(preset)
                if preset == "custom":
                    assert page.locator("#preview .animation-sample").evaluate("n => getComputedStyle(n).animationName").startswith("syn-embed-")
                else:
                    assert page.locator("#preview [data-syn-animate]").first.evaluate("n => getComputedStyle(n).animationName") == "syn-animate-" + preset, preset
                assert page.locator("#code").input_value(), preset
            page.locator("select[name=preset]").select_option("stroke-draw")
            page.locator("input[name=stagger]").fill("0")
            page.locator("input[name=duration]").fill("2000")
            page.locator("textarea[name=path]").fill("M 10 10 L 90 90")
            page.locator("#seek").evaluate("n => { n.value = 50; n.dispatchEvent(new Event('input', {bubbles:true})); }")
            path = page.locator("#preview path")
            assert path.get_attribute("pathLength") == "1"
            assert path.evaluate("n => n.getAnimations()[0].playState") == "paused"
            assert abs(path.evaluate("n => n.getAnimations()[0].currentTime") - 1000) < 1
            assert 0 < float(path.evaluate("n => parseFloat(getComputedStyle(n).strokeDashoffset)")) < 1
            page.locator("#copy").click()
            page.wait_for_function("document.getElementById('copy-status').textContent === 'Copied to clipboard.'")
            snippet = page.locator("#code").input_value()
            assert page.evaluate("navigator.clipboard.readText()") == snippet
            standalone = context.new_page()
            standalone.set_content(snippet)
            assert standalone.locator("path").evaluate("n => getComputedStyle(n).animationName").startswith("syn-embed-")
            standalone.emulate_media(reduced_motion="reduce")
            assert standalone.locator("path").evaluate("n => getComputedStyle(n).animationName") == "none"
            assert standalone.locator("path").evaluate("n => getComputedStyle(n).strokeDasharray") == "none"
            page.locator("textarea[name=path]").fill('M0 0"><script>alert(1)</script>')
            assert page.locator("#copy").is_disabled()
            assert not page.locator("#preview path").count()
            page.locator("textarea[name=path]").fill("M 10 10 L 90 90")
            # Exercise the actual circuit workflow and multi-path preview.
            page.locator("select[name=preset]").select_option("electron-flow")
            page.locator("#layout").select_option("chip")
            page.locator("input[name=stagger]").fill("125")
            page.locator("select[name=easing]").select_option("linear")
            page.locator("select[name=iterations]").select_option("infinite")
            traces = page.locator("#preview [data-syn-animate]")
            assert traces.count() == 5
            assert page.locator("#preview path").count() == 10
            assert traces.evaluate_all("nodes => nodes.map(n => getComputedStyle(n).animationDelay)") == ["0s", "0.125s", "0.25s", "0.375s", "0.5s"]
            page.locator("#seek").evaluate("n => { n.value = 50; n.dispatchEvent(new Event('input', {bubbles:true})); }")
            assert traces.evaluate_all("nodes => nodes.map(n=>n.getAnimations()[0].playState)") == ["paused"]*5
            assert traces.evaluate_all("nodes => nodes.map(n=>n.getAnimations()[0].currentTime)") == [1250]*5
            assert float(traces.first.evaluate("n => parseFloat(getComputedStyle(n).strokeDashoffset)")) < 0
            page.locator("#format").select_option("svg")
            svg = page.locator("#code").input_value()
            assert svg.startswith("<svg") and "<style>" in svg
            standalone.set_content(svg)
            standalone.emulate_media(reduced_motion="no-preference")
            assert standalone.locator("path[stroke-opacity='0']").first.evaluate("n => getComputedStyle(n).animationName").startswith("syn-embed-")
            standalone.emulate_media(reduced_motion="reduce")
            assert standalone.locator("path[stroke-opacity='0']").first.evaluate("n => getComputedStyle(n).strokeOpacity") == "0"
            assert standalone.locator("path:not([stroke-opacity])").first.evaluate("n => getComputedStyle(n).strokeOpacity") == "1"
            # Import only geometry, retain viewBox, reject executable or transformed content.
            page.locator("#svg-import").set_input_files({"name":"safe.svg","mimeType":"image/svg+xml","buffer":b'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100"><g><path d="M 1 2 L 3 4"/><path d="M 10 20 H 90"/></g></svg>'})
            page.wait_for_function("document.getElementById('import-status').textContent === 'Imported path geometry.'")
            assert page.locator("input[name=viewBox]").input_value() == "0 0 200 100"
            assert page.locator("#preview [data-syn-animate]").count() == 2
            page.locator("#svg-import").set_input_files({"name":"unsafe.svg","mimeType":"image/svg+xml","buffer":b'<svg xmlns="http://www.w3.org/2000/svg"><path onload="alert(1)" d="M 1 2 L 3 4"/></svg>'})
            page.wait_for_function("document.getElementById('import-status').textContent.includes('Unsupported SVG attribute')")
            assert page.locator("#preview [data-syn-animate]").count() == 2
            # Custom keyframes and hover/focus export.
            page.locator("select[name=preset]").select_option("custom")
            page.locator("#add-frame").click()
            assert page.locator("#keyframes fieldset").count() == 3
            page.locator("#format").select_option("css")
            assert "50%" in page.locator("#code").input_value()
            page.locator("#format").select_option("react")
            assert "className=" in page.locator("#code").input_value()
            page.locator("select[name=trigger]").select_option("hover")
            page.locator("#format").select_option("embed")
            standalone.set_content(page.locator("#code").input_value())
            standalone.emulate_media(reduced_motion="no-preference")
            item = standalone.locator("[class*='-p0']")
            assert item.evaluate("n => getComputedStyle(n).animationName") == "none"
            standalone.locator("[tabindex='0']").focus()
            assert item.evaluate("n => getComputedStyle(n).animationName").startswith("syn-embed-")
            page.locator("select[name=trigger]").select_option("click")
            assert page.locator("#preview input[type=checkbox]").count() == 1
            assert page.locator("#preview .animation-sample").evaluate("n => getComputedStyle(n).animationName") == "none"
            page.locator("#preview input[type=checkbox]").check()
            assert page.locator("#preview .animation-sample").evaluate("n => getComputedStyle(n).animationName").startswith("syn-embed-")
            standalone.set_content(page.locator("#code").input_value())
            toggle = standalone.locator("input[type=checkbox]")
            assert standalone.locator("[class*='-p0']").evaluate("n => getComputedStyle(n).animationName") == "none"
            toggle.focus()
            toggle.press("Space")
            assert standalone.locator("[class*='-p0']").evaluate("n => getComputedStyle(n).animationName").startswith("syn-embed-")
            toggle.press("Space")
            assert standalone.locator("[class*='-p0']").evaluate("n => getComputedStyle(n).animationName") == "none"
            page.locator("select[name=preset]").select_option("electron-flow")
            page.locator("select[name=trigger]").select_option("scroll")
            assert page.locator("input[name=duration]").is_disabled()
            assert page.locator("#seek").is_disabled()
            assert page.locator("#preview [data-syn-animate]").first.evaluate("n => getComputedStyle(n).animationTimeline") == "--syn-animation-view"
            standalone.set_content('<div style="height:1000px"></div>'+page.locator("#code").input_value()+'<div style="height:1000px"></div>')
            assert standalone.locator("path[stroke-opacity='0']").first.evaluate("n => getComputedStyle(n).animationTimeline").startswith("--syn-embed-")
            animated_path = standalone.locator("path[stroke-opacity='0']").first
            standalone.evaluate("window.scrollTo(0, 300)")
            standalone.wait_for_function("document.querySelector('path[stroke-opacity]').getAnimations()[0]?.currentTime != null")
            before = animated_path.evaluate("n => n.getAnimations()[0].currentTime.value")
            standalone.evaluate("window.scrollTo(0, 600)")
            standalone.wait_for_function("(v) => document.querySelector('path[stroke-opacity]').getAnimations()[0]?.currentTime?.value !== v", arg=before)
            after = animated_path.evaluate("n => n.getAnimations()[0].currentTime.value")
            assert after > before, (before, after)
            page.locator("select[name=preset]").select_option("custom")
            page.locator("select[name=trigger]").select_option("load")
            page.locator("#keyframes button").last.click()
            assert page.locator("#keyframes fieldset").count() == 2
            page.locator("select[name=trigger]").select_option("load")
            page.locator("select[name=preset]").select_option("stroke-draw")
            page.locator("textarea[name=path]").fill("M 10 10 L 90 90")
            page.emulate_media(reduced_motion="reduce")
            page.wait_for_function("document.getElementById('seek').disabled")
            assert page.locator("#preview path").evaluate("n => getComputedStyle(n).animationName") == "none"
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
            assert not errors, errors
            browser.close()
            print("PASS: 38 presets + custom keyframes, minimalist/irregular grids, seeded generation, responsive hero/card, signal controls, JSON roundtrip, independent layers, gallery, masks, visual polylines, network timing, offscreen suspension, circuit sequencing, SVG import/export, React, hover/focus, click and scroll triggers, clipboard, reduced motion and mobile reflow")
    finally:
        server.shutdown()

if __name__ == "__main__":
    main()
