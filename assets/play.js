const publishedDemos = document.querySelector('#published-demos');
if (publishedDemos) {
  import('../dist/syntyr.copy.mjs').then(({ enhanceCopyButtons }) => {
    enhanceCopyButtons(publishedDemos);
  });
}

(()=>{
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const bind = (s,f) => $(s).addEventListener('click', f);
function theme(dark) {
 document.body.dataset.synTheme=dark?'graphite':'studio';
 $('.mode').setAttribute('aria-pressed',dark);
 $('.mode use').setAttribute('href', dark ? '#sun' : '#moon');
}
bind('.mode',()=>theme(document.body.dataset.synTheme!=='graphite'));
bind('#invite',()=>$('#add').showModal());
$('#member').onsubmit=e=>{
 e.preventDefault();
 const form=e.currentTarget, name=form.elements.namedItem('name').value.trim();
 const item=$('.access li:last-child').cloneNode(true);
 item.querySelector('.avatar').textContent=name.split(/\s+/).map(n=>n[0]).join('').slice(0,2).toUpperCase();
 item.querySelector('div').firstChild.textContent=name;
 item.querySelector('small').textContent=form.elements.email.value;
 item.querySelector('select').setAttribute('aria-label',name+' role');
 item.querySelector('select').value='Viewer';
 $('.access ul').append(item);form.reset();$('#add').close();item.querySelector('select').focus();
};
function graph(){
 const short=$('#period').selectedIndex;
 const days=short?[24,25,26,27,28,29,30]:[1,7,13,19,25,30];
 const values=short?[96,55,71,27,61,28,9]:[98,91,94,75,82,76,58,66,63,75,70,51,56,46,37,51,46,68,61,40,44,32,24,41,45,31,35,14,23,7];
 let d='M0 '+values[0];
 const step=320/(values.length-1);
 values.forEach((v,i)=>{
  if(!i) return;
  const x=i*step;
  d+=' C'+(x-step*.68)+' '+values[i-1]+' '+(x-step*.32)+' '+v+' '+x+' '+v;
 });
 $('#trend').setAttribute('d',d);$('#area').setAttribute('d',d+' V112H0Z');
 $('.figure strong').textContent=short?'$12,840':'$48,295';
 $('.figure span').textContent=short?'+7.2%':'+18.6%';
 $('.axis').replaceChildren(...days.map(day=>{const e=document.createElement('span');e.textContent='Jun '+day;return e}));
 $('.chart').setAttribute('aria-label','Sample revenue, June '+days[0]+' through '+days.at(-1)+', trending upward');
}
$('#period').onchange=graph;graph();
const samples=all('.examples article').map(node=>{
 const sample=node.cloneNode(true);
 sample.querySelectorAll('use').forEach(use=>{
  const symbol=$(use.getAttribute('href'));
  use.parentElement.setAttribute('viewBox',symbol.getAttribute('viewBox'));
  use.replaceWith(...symbol.cloneNode(true).childNodes);
 });
 return sample.outerHTML;
});
function setCode(){
 $('.code code').textContent=samples[$('#example').selectedIndex].replaceAll('><','>\n<');
}
$('#example').onchange=setCode;
function view(code){
 $('#preview').setAttribute('aria-pressed',!code);$('#source').setAttribute('aria-pressed',code);
 $('.examples').hidden=code;$('.code').hidden=!code;
 if(code)setCode();
}
bind('#preview',()=>view(false));bind('#source',()=>view(true));
all('.copy').forEach(button=>button.onclick=async()=>{
 const target=button.parentElement.closest('dialog,.code').querySelector('code');
 try{await navigator.clipboard.writeText(target.textContent);button.textContent='Copied'}
 catch{window.getSelection().selectAllChildren(target); button.textContent='Selected — copy manually'}
 setTimeout(()=>button.textContent='Copy HTML',2000);
});
$('.mode').hidden=false;$('#play').hidden=false;
})();
