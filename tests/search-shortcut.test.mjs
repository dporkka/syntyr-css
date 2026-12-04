import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
const source = readFileSync(new URL("../assets/search-shortcut.js", import.meta.url), "utf8");
function fixture() {
  let callback, clicks = 0, prevented = 0;
  const link = {click: () => clicks++};
  runInNewContext(source, {document:{
    querySelector: () => link,
    addEventListener: (name, fn) => { if (name === "keydown") callback = fn; },
  }});
  return {
    fire(overrides={}) {
      callback({key:"k",ctrlKey:true,target:{closest:()=>null},preventDefault:()=>prevented++,...overrides});
    },
    counts: () => [clicks,prevented],
  };
}
test("Control+K and Meta+K invoke the link exactly once", () => {
  const f=fixture();
  f.fire();
  f.fire({ctrlKey:false,metaKey:true,key:"K"});
  assert.deepEqual(f.counts(),[2,2]);
});
test("typing, IME, repeats, modifiers and handled events keep native behavior", () => {
  const f=fixture();
  for (const patch of [{key:"j"},{ctrlKey:false},{repeat:true},{shiftKey:true},{altKey:true},
    {defaultPrevented:true},{isComposing:true},{target:{closest:()=>({})}}]) f.fire(patch);
  assert.deepEqual(f.counts(),[0,0]);
});
