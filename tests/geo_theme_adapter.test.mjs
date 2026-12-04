import test from 'node:test';
import assert from 'node:assert/strict';
import {readGeoColors, applyGeoColors} from '../integrations/maplibre/theme-adapter.mjs';

const roles = {land:'#f1f2ed',water:'#c7dfeb',road:'#fff',parcel:'#d4dbd1',point:'#2458b5',route:'#145a48',zone:'#8b4a12'};
const get = colors => ({getPropertyValue: name => colors[name.replace('--syn-geo-','')] ?? ''});
const bindings = [{id:'water',role:'water',property:'fill-color'},{id:'roads',role:'road',property:'line-color'}];
function fixture(){
 const paints = new Map([['water','#000000'],['roads','#222222']]);
 const data = {selected:'face-2',filter:['==','status','active'],camera:{center:[-73.9,40.7],zoom:10},cluster:{radius:50},features:[{id:'face-2'}]};
 return {data,paints,map:{
  getLayer:id=>paints.has(id)?{id,type:id==='water'?'fill':'line'}:undefined,
  getPaintProperty:id=>paints.get(id),
  setPaintProperty(id,key,value){paints.set(id,value);return this;}
 }};
}
test('reads existing MIT Geo roles and normalizes short hex without mutating input',()=>{
 const colors=readGeoColors(get(roles));
 assert.equal(colors.road,'#ffffff');assert.equal(colors.point,'#2458b5');assert.equal(roles.road,'#fff');
 assert.throws(()=>readGeoColors(get({...roles,water:'url(https://example.invalid)'})),/water/);
});
test('rapid same-schema palette changes preserve camera, selection, filters and source data',()=>{
 const {map,data,paints}=fixture();const prior=structuredClone(data);
 const colors=readGeoColors(get(roles));
 applyGeoColors(map,colors,bindings);
 applyGeoColors(map,{...colors,water:'#0d1725',road:'#516172'},bindings);
 applyGeoColors(map,colors,bindings);
 assert.deepEqual([...paints.values()],['#c7dfeb','#ffffff']);assert.deepEqual(data,prior);
});
test('invalid binding fails before any paint mutation',()=>{
 const {map,paints}=fixture();const before=[...paints];const colors=readGeoColors(get(roles));
 for(const b of [[...bindings,{id:'missing',role:'land',property:'fill-color'}],[...bindings,bindings[0]],[{id:'water',role:'land',property:'line-color'}],[{id:'water',role:'__proto__',property:'fill-color'}]]) {
  assert.throws(()=>applyGeoColors(map,colors,b));assert.deepEqual([...paints],before);
 }
});
test('synchronous write failure restores original expressions and paint values',()=>{
 const {map,paints}=fixture();const expression=['case',['boolean',['feature-state','selected'],false],'#ffffff','#000000'];paints.set('water',expression);
 const write=map.setPaintProperty;map.setPaintProperty=function(id,key,value){if(id==='roads'&&value==='#ffffff')throw Error('write failed');return write.call(this,id,key,value)};
 assert.throws(()=>applyGeoColors(map,readGeoColors(get(roles)),bindings),/write failed/);
 assert.deepEqual(paints.get('water'),expression);assert.equal(paints.get('roads'),'#222222');
});
test('rejects untrusted non-hex theme values before applying',()=>{
 const {map,paints}=fixture();const before=[...paints];
 assert.throws(()=>applyGeoColors(map,{...readGeoColors(get(roles)),road:'not a color'},bindings));
 assert.deepEqual([...paints],before);
});
