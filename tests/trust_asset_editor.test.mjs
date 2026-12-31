import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderBadge, rasterSize, renderTrustBar} from '../docs/trust-asset-model.mjs';
test('renders every shape and appearance without dependencies',()=>{
 for(const shape of ['bar','circle','shield','ribbon']) for(const theme of ['light','dark','mono']){
  const x=renderBadge({shape,theme,label:'Money-back guarantee'});
  assert.match(x,/<svg /); assert.match(x,/Money-back guarantee/);
  assert.match(x,/<title>/); assert.doesNotMatch(x,/<script|href=|onload=/);
 }
});
test('escapes arbitrary text and rejects unsafe colors and unsupported options',()=>{
 const s=renderBadge({label:'<x onload="x">&',accent:'url(https://x)'});
 assert.ok(s.includes('&lt;x onload=&quot;x&quot;&gt;&amp;'));
 assert.doesNotMatch(s,/url\(/);
 assert.throws(()=>renderBadge({shape:'evil'}));
 assert.throws(()=>renderBadge({label:'a'.repeat(81)}));
});
test('bounds raster allocations and supports aspect preservation',()=>{
 assert.deepEqual(rasterSize(264,48,2),[528,96]);
 assert.throws(()=>rasterSize(264,48,1000));
});
test('trust bar only embeds known relative assets and escapes labels',()=>{
 const x=renderTrustBar(['credit-card','secure-checkout'], 'dark');
 assert.match(x,/credit-card-badge-dark.svg/); assert.match(x,/flex-wrap:wrap/);
 assert.throws(()=>renderTrustBar(['../../x'],'light'));
 assert.throws(()=>renderTrustBar(['credit-card'],'evil'));
});
