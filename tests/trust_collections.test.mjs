import {test} from 'node:test';
import assert from 'node:assert/strict';
import {assets} from '../assets/trust/editor-data.mjs';
import {localizedLabel, collectionEntries, renderSprite, renderSection, serializeCollection, parseCollection, renderReactCollection, rasterCollectionEntries} from '../docs/trust-collections.mjs';
import {createTrustZip,createStoredZip,createTrustRasterZip} from '../docs/page-builder-zip.mjs';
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

test('React and TSX source preserves localized order without raw HTML injection',()=>{
 for(const typescript of [false,true]){
  const source=renderReactCollection(selection,{typescript});
  assert.match(source,/export default function TrustCollection/);
  assert.match(source,/data:image\/svg\+xml/);
  assert.match(source,/Garantia de reembolso/);
  assert.ok(source.indexOf('Garantia de reembolso')<source.indexOf('Pagamento seguro'));
  assert.doesNotMatch(source,/dangerouslySetInnerHTML|<script/);
  assert.equal(source.includes('className?: string'),typescript);
 }
 assert.throws(()=>renderReactCollection({...selection,ids:['../x']}));
});
test('batch raster files have validated names, signatures and bounded settings',async()=>{
 const png=Uint8Array.of(137,80,78,71,13,10,26,10,0);
 const calls=[];
 const entries=await rasterCollectionEntries(selection,'png',2,async(svg,format,w,h)=>{calls.push([format,w,h]);assert.match(svg,/<svg/);return png;});
 assert.deepEqual(calls,[['png',400,400],['png',400,400]]);
 assert.deepEqual(entries.slice(0,2).map(e=>e.name),['assets/money-back.png','assets/secure-checkout.png']);
 assert.equal(new DataView(createTrustRasterZip(entries).buffer).getUint32(0,true),0x04034b50);
 await assert.rejects(()=>rasterCollectionEntries(selection,'jpg',2,async()=>png));
 await assert.rejects(()=>rasterCollectionEntries(selection,'png',4,async()=>png));
 await assert.rejects(()=>rasterCollectionEntries(selection,'webp',1,async()=>png));
 assert.throws(()=>createTrustRasterZip([{name:'../x.png',content:png}]));
 assert.throws(()=>createTrustZip([{name:'assets/money-back.png',content:png}]));
});
