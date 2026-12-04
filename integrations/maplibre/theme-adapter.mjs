// SPDX-License-Identifier: MIT
// Optional source-only host adapter for the public Syntyr Geo CSS contract.
// No MapLibre dependency, provider URL, data request or premium code.
export const geoColorRoles=Object.freeze(['land','water','road','parcel','point','route','zone']);
const supported=Object.freeze({
 background:Object.freeze(['background-color']),
 fill:Object.freeze(['fill-color','fill-outline-color']),
 line:Object.freeze(['line-color']),
 circle:Object.freeze(['circle-color','circle-stroke-color']),
 'fill-extrusion':Object.freeze(['fill-extrusion-color'])
});
function hex(value,role){
 if(typeof value!=='string')throw Error('Missing Geo color: '+role);
 const s=value.trim().toLowerCase();
 if(/^#[0-9a-f]{3}$/.test(s))return '#'+[...s.slice(1)].map(c=>c+c).join('');
 if(!/^#[0-9a-f]{6}$/.test(s))throw Error('Expected explicit hex Geo color: '+role);
 return s;
}
// Pass getComputedStyle(shell) for an explicit public palette, or equivalent
// trusted CSS declaration object. Mixed/inherited non-hex values fail closed.
export function readGeoColors(declaration){
 return Object.freeze(Object.fromEntries(geoColorRoles.map(role=>
  [role,hex(declaration.getPropertyValue('--syn-geo-'+role),role)])));
}
// Same-schema recoloring only. The host owns the binding allowlist, style
// readiness, provider license, layer visibility, data, feature state and camera.
// Do not bind operational/data-driven paint properties unless intentionally replacing them.
export function applyGeoColors(map,colors,bindings){
 if(!Array.isArray(bindings))throw Error('Explicit Geo layer bindings required');
 const seen=new Set();
 const plan=bindings.map(({id,role,property})=>{
  if(typeof id!=='string'||!id||!geoColorRoles.includes(role)||!Object.hasOwn(colors,role))
   throw Error('Invalid Geo layer binding');
  const layer=map.getLayer(id);
  if(!layer||!Object.hasOwn(supported,layer.type)||!supported[layer.type].includes(property))
   throw Error('Unsupported or missing Geo paint layer: '+id);
  const key=JSON.stringify([id,property]);
  if(seen.has(key))throw Error('Duplicate Geo paint binding: '+id);
  seen.add(key);
  return {id,property,next:hex(colors[role],role),previous:map.getPaintProperty(id,property)};
 });
 const attempted=[];
 try{
  for(const change of plan){
   attempted.push(change);
   map.setPaintProperty(change.id,change.property,change.next);
  }
 }catch(error){
  const failures=[];
  for(const change of attempted.reverse()){
   try{map.setPaintProperty(change.id,change.property,change.previous??null);}
   catch(rollbackError){failures.push(rollbackError);}
  }
  if(failures.length)throw new AggregateError([error,...failures],'Geo paint change and rollback failed');
  throw error;
 }
}
