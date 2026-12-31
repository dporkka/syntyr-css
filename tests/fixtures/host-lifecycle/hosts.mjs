import {enhanceCombobox} from '/controls.mjs';
window.calls=[];
let api;
function mount(){const select=document.querySelector('#remote');if(select)api=enhanceCombobox(select,{debounceMs:0,search:(query,{signal})=>new Promise(resolve=>window.calls.push({query,signal,resolve}))});}
function dispose(){api?.destroy();api=undefined;}
if(['htmx','gohtml','templ'].includes(document.body.dataset.host)){
  document.body.addEventListener('htmx:beforeCleanupElement',e=>{if(e.detail.elt.id==='region')dispose();});
  document.body.addEventListener('htmx:afterSwap',e=>{if(e.detail.target.id==='region'||document.querySelector('#region').dataset.version==='2')mount();});
  mount();
}else{
  // The host owns morph boundaries: explicitly release before a requested
  // replacement and reattach when the new server-rendered version arrives.
  document.querySelector('#replace').addEventListener('click',dispose,{capture:true});
  new MutationObserver(()=>{if(!api&&document.querySelector('#region')?.dataset.version==='2')mount();}).observe(document.querySelector('#shell'),{subtree:true,childList:true,attributes:true,attributeFilter:['data-version']});
  mount();
}
