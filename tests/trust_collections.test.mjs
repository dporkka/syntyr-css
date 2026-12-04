import {test} from 'node:test';
import assert from 'node:assert/strict';
import {assets} from '../assets/trust/editor-data.mjs';
import {localizedLabel, collectionEntries, renderSprite, renderSection, serializeCollection, parseCollection} from '../docs/trust-collections.mjs';
import {createTrustZip,createStoredZip} from '../docs/page-builder-zip.mjs';
const selection={ids:['money-back','secure-checkout'],locale:'pt-BR',theme:'dark',shape:'shield',layout:'checkout'};
test('all 36 labels have four non-English presets',()=>{
 for(const lang of ['pt-BR','es','fr','de']) for(const a of assets) {assert.equal(typeof localizedLabel(a.id,lang),"string");assert.notEqual(localizedLabel(a.id,lang),a.label);}
 assert.equal(localizedLabel('money-back','pt-BR'),'Garantia de reembolso');
 assert.throws(()=>localizedLabel('money-back','xx'));
 assert.equal(localizedLabel('verified-purchase','pt-BR'),'Compra verificada');
 assert.equal(localizedLabel('data-export','de'),'Datenexport');
});
test('collection serializes and validates instead of accepting arbitrary SVG or paths',()=>{
 assert.deepEqual(parseCollection(serializeCollection(selection)),selection);
 assert.throws(()=>parseCollection(JSON.stringify({...selection,ids:['../x']})));
 assert.throws(()=>parseCollection(JSON.stringify({...selection,ids:['money-back','money-back']})));
 assert.throws(()=>parseCollection(JSON.stringify({...selection,svg:'<script/>'})));
});
test('localized exports are self-contained and refer only to selected assets',()=>{
 const entries=collectionEntries(selection);
 assert.equal(entries.length,6);
 const map=new Map(entries.map(e=>[e.name,e.content]));
 assert.match(map.get('assets/money-back.svg'),/Garantia de reembolso/);
 assert.match(map.get('index.html'),/assets\/money-back.svg/);
 assert.match(map.get('index.html'),/lang="pt-BR"/);
 assert.match(map.get('sprite.svg'),/id="syn-trust-money-back"/);
 assert.doesNotMatch(map.get('sprite.svg'),/<script|onload=|https?:\/\/(?!www.w3.org)/);
 assert.match(map.get('README.txt'),/conditions/i);
 const zip=createTrustZip(entries);
 assert.equal(new DataView(zip.buffer).getUint32(0,true),0x04034b50);
 assert.throws(()=>createTrustZip([{name:'../x',content:'x'}]));
 assert.throws(()=>createStoredZip([{name:'assets/money-back.svg',content:'x'}]));
});
test('layouts and sprite maintain selection and reject invalid ids',()=>{
 for(const layout of ['checkout','pricing','footer']) assert.match(renderSection({...selection,layout}),/assets\/secure-checkout.svg/);
 assert.match(renderSprite(selection),/viewBox="0 0 200 200"/);
 assert.throws(()=>renderSection({...selection,layout:'bad'}));
 assert.throws(()=>renderSprite({...selection,ids:[]}));
});
