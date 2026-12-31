// Offline development plugin. Only add missing variables after a fresh preflight.
// Never overwrite values, rename existing nodes, detach components or publish.
const near=(a,b)=>typeof a==='number' && typeof b==='number' && Math.abs(a-b)<1e-5;
function sameValue(a,b){if(typeof b==='number')return near(a,b);return !!a && ['r','g','b','a'].every(k=>near(a[k],b[k]));}
async function inspect(spec){
  const cs=await figma.variables.getLocalVariableCollectionsAsync();
  const vs=await figma.variables.getLocalVariablesAsync();
  const matches=cs.filter(c=>c.name===spec.name);
  if(matches.length>1)throw Error('Ambiguous collection name');
  const c=matches[0];
  const byName=new Map();
  if(c){
    if(c.modes.length!==1||c.modes[0].name!==spec.mode)throw Error('Existing collection mode differs; no changes');
    for(const v of vs.filter(v=>v.variableCollectionId===c.id)){
      if(byName.has(v.name))throw Error('Duplicate existing variable name');
      byName.set(v.name,v);
    }
  }
  const missing=[];
  for(const item of spec.variables){
    const v=byName.get(item.name);
    if(!v){missing.push(item);continue;}
    const value=v.valuesByMode[c.modes[0].modeId];
    const equal=item.alias?value?.type==='VARIABLE_ALIAS'&&value.id===byName.get(item.alias)?.id:sameValue(value,item.value);
    if(v.resolvedType!==item.type||!equal||v.codeSyntax?.WEB!==item.web)throw Error('Existing variable drift: '+item.name+'; no changes');
  }
  return {c,byName,missing};
}
async function apply(spec){
  const {c,byName,missing}=await inspect(spec);
  if(!missing.length)return 0;
  let collection=c;const created=[];let ownCollection=false;
  try{
    if(!collection){collection=figma.variables.createVariableCollection(spec.name);ownCollection=true;collection.renameMode(collection.modes[0].modeId,spec.mode);}
    const mode=collection.modes[0].modeId;
    for(const item of missing){
      const v=figma.variables.createVariable(item.name,collection,item.type);created.push(v);
      v.scopes=item.scopes;v.setVariableCodeSyntax('WEB',item.web);
      if(item.type==='FLOAT')v.description='Source literal or alias; 16px root assumption.';
      const value=item.alias?figma.variables.createVariableAlias(byName.get(item.alias)):item.value;
      v.setValueForMode(mode,value);byName.set(item.name,v);
    }
    return created.length;
  }catch(err){for(const v of created.reverse())v.remove();if(ownCollection)collection.remove();throw err;}
}
figma.showUI(__html__,{width:400,height:280});
figma.ui.postMessage({type:'inventory',names:SYNTYR_SYNC_PLAN.collections.map(c=>c.name),version:SYNTYR_SYNC_PLAN.source_version});
let busy=false, approved=null;
figma.ui.onmessage=async message=>{
  if(busy)return;
  const spec=SYNTYR_SYNC_PLAN.collections.find(c=>c.name===message?.name);
  if(!spec)return;
  busy=true;
  try{
    if(message.type==='preview'){
      approved=null;const p=await inspect(spec);approved=spec.name;
      figma.ui.postMessage({type:'preview',name:spec.name,missing:p.missing.length});
    }else if(message.type==='apply'&&approved===spec.name){
      approved=null;const count=await apply(spec);figma.ui.postMessage({type:'done',count});
    }
  }catch(e){approved=null;figma.ui.postMessage({type:'error',message:String(e.message||e)});}
  finally{busy=false;}
};
