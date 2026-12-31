import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
const source = readFileSync(new URL("../assets/localized-search.js", import.meta.url), "utf8");
function fixture() {
  const handlers = {};
  const input = {value:"", addEventListener: (name, fn) => {handlers[name] = fn;}};
  const controls = {hidden:true};
  const status = {dataset:{count:"Páginas encontradas",empty:"Nenhuma página encontrada."}};
  const entries = [
    {textContent:"Form builder", dataset:{keywords:"formulário campos formulario"}},
    {textContent:"Animation", dataset:{keywords:"animação movimento animación"}},
  ];
  const ids = {"site-search-input":input,"site-search-controls":controls,"site-search-status":status};
  runInNewContext(source, {document:{getElementById:id => ids[id],querySelectorAll:() => entries}});
  return {handlers,input,controls,status,entries};
}
test("accentless, decomposed and Spanish queries match translated aliases", () => {
  const {handlers,input,entries,status} = fixture();
  for (const query of ["FORMULARIO","formula\u0301rio","formulario campos"]) {
    input.value=query;
    handlers.input({isComposing:false});
    assert.equal(entries[0].hidden,false);
    assert.equal(entries[1].hidden,true);
    assert.equal(status.textContent,"Páginas encontradas: 1");
  }
});
test("IME composition preserves results until completion; empty search resets", () => {
  const {handlers,input,controls,entries,status} = fixture();
  assert.equal(controls.hidden,false);
  input.value="animacion";
  handlers.input({isComposing:true});
  assert.equal(entries[0].hidden,false);
  handlers.compositionend();
  assert.equal(entries[0].hidden,true);
  assert.equal(entries[1].hidden,false);
  input.value="unmatched";
  handlers.search();
  assert.equal(status.textContent,"Nenhuma página encontrada.");
  input.value="";
  handlers.search();
  assert.ok(entries.every(entry=>!entry.hidden));
});
