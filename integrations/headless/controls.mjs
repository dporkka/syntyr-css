/* MIT. Optional local DOM enhancements. Import is inert; the host explicitly mounts
 * and disposes each controller. Native form controls are the submitted state. */
const states = new WeakMap();
function controller(root, key, install) {
  if (!root?.ownerDocument || !root.closest('.syn-root')) throw new TypeError('Expected a Syntyr-scoped element');
  const current = states.get(root);
  if (current) { if (current.key === key) return current.api; throw new Error('Element already enhanced'); }
  const document = root.ownerDocument;
  const abort = new document.defaultView.AbortController();
  const cleanups = [];
  const on = (el, event, fn, options = {}) => el.addEventListener(event, fn, {...options,signal:abort.signal});
  const remember = (el, attr) => {
    const before = el.getAttribute(attr);
    cleanups.push(()=>before===null ? el.removeAttribute(attr) : el.setAttribute(attr,before));
  };
  const insert = (el, before) => { before.before(el); cleanups.push(()=>el.remove()); return el; };
  let disposed=false;
  const restore = () => { if(disposed)return;disposed=true;abort.abort(); for(const fn of cleanups.reverse()) fn(); states.delete(root); };
  try {
    const api = install({document,on,remember,insert,cleanups}) || {};
    api.destroy = restore; states.set(root,{key,api}); return api;
  } catch(error) { restore(); throw error; }
}
function node(document,tag,attrs={},text='') {
  const el=document.createElement(tag);
  for(const [key,value] of Object.entries(attrs)) el.setAttribute(key,value);
  el.textContent=text; return el;
}
function button(document,label,text=label) {return node(document,'button',{type:'button',class:'syn-button','aria-label':label},text);}
function emit(el) {const Event=el.ownerDocument.defaultView.Event; for(const type of ['input','change']) el.dispatchEvent(new Event(type,{bubbles:true}));}
function enabledOption(option) { return !option.disabled && !option.hidden && !option.closest('optgroup[disabled],optgroup[hidden]'); }
function fieldName(select) {
  const refs=(select.getAttribute('aria-labelledby')||'').trim().split(/\s+/);
  const referenced=refs.map(id=>select.ownerDocument.getElementById(id)?.textContent.trim()).filter(Boolean).join(' ');
  return referenced || select.getAttribute('aria-label')?.trim() || [...select.labels || []].map(label=>label.textContent.trim()).filter(Boolean).join(' ');
}
function resetLater(el,on,fn) {if(el.form) on(el.form,'reset',()=>el.ownerDocument.defaultView.setTimeout(fn,0));}
function uniqueId(document,base) {let id=base,n=0;while(document.getElementById(id))id=base+'-'+(++n);return id;}

export function enhanceCombobox(select,{search=null,minChars=1,debounceMs=150}={}) {
  if((search!==null&&typeof search!=='function')||!Number.isSafeInteger(minChars)||minChars<0||
     !Number.isSafeInteger(debounceMs)||debounceMs<0||debounceMs>10000)
    throw new TypeError('Expected a search callback and valid search options');
  if (!select?.matches('select:not([multiple])') || select.size>1 || !fieldName(select) || select.matches(':disabled'))
    throw new TypeError('Expected an enabled labeled single select');
  return controller(select,'combo',({document,on,remember,insert,cleanups})=>{
    const name=fieldName(select);
    const container=insert(node(document,'div',{class:'syn-combobox'}),select);
    const input=node(document,'input',{class:'syn-input',type:'text',role:'combobox','aria-label':name,'aria-autocomplete':'list','aria-expanded':'false',autocomplete:'off'});
    const popup=node(document,'ul',{class:'syn-combobox-popover syn-combobox-listbox',role:'listbox','aria-label':name,id:uniqueId(document,'syn-options'),hidden:''});
    input.setAttribute('aria-controls',popup.id);
    const status=search?node(document,'p',{role:'status',class:'syn-caption'}):null;
    container.append(input,popup);
    if(status)container.append(status);
    if(select.hasAttribute('form'))input.setAttribute('form',select.getAttribute('form'));
    remember(select,'hidden');select.hidden=true;
    // Preserve real label activation when it targeted the native select.
    for(const label of select.labels || []) on(label,'click',event=>{if(!container.contains(event.target)){event.preventDefault();input.focus();}});
    let matches=[],active=-1,composing=false,dead=false;
    const win=document.defaultView;
    let request=null,timer=0,generation=0;
    const ownedOptions=new Set();
    function prune(){for(const option of ownedOptions){if(!option.selected||!select.contains(option)){ownedOptions.delete(option);if(select.contains(option))option.remove();}}}
    function cancel(){
      generation++;win.clearTimeout(timer);request?.abort();request=null;
      input.removeAttribute('aria-busy');
    }
    cleanups.push(()=>{dead=true;cancel();});
    function close(){cancel();if(status)status.textContent='';popup.hidden=true;input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');active=-1;}
    const committed=()=>select.selectedOptions[0]?.textContent.trim() || '';
    const dirty=()=>input.value!==committed();
    function validate(){
      input.disabled=select.matches(':disabled');
      input.setAttribute('aria-label',fieldName(select)||name);
      for(const attr of ['aria-labelledby','aria-describedby','aria-errormessage','aria-invalid']){
        const value=select.getAttribute(attr);if(value===null)input.removeAttribute(attr);else input.setAttribute(attr,value);
      }
      input.setAttribute('aria-required',String(select.required));
      const invalid=dirty()||!select.validity.valid;
      if(invalid)input.setAttribute('aria-invalid','true');
      input.setCustomValidity(dirty()?'Choose an option from the list.':select.validationMessage);
    }
    function sync(){if(dead)return;close();prune();input.value=committed();validate();}
    function showOptions(options){
      matches=options;popup.replaceChildren();active=-1;input.removeAttribute('aria-activedescendant');
      matches.forEach((o,i)=>popup.append(node(document,'li',{id:popup.id+'-'+i,role:'option',class:'syn-combobox-option','aria-selected':String(o.option?.selected||false),'data-index':String(i)},o.label)));
      popup.hidden=!matches.length;input.setAttribute('aria-expanded',String(matches.length>0));
    }
    function render(query){
      if(select.matches(':disabled')){sync();return;}
      validate();
      if(!search){
        showOptions([...select.options].filter(o=>enabledOption(o)&&o.textContent.toLocaleLowerCase().includes(query.toLocaleLowerCase())).map(option=>({option,label:option.textContent.trim()})));
        return;
      }
      cancel();showOptions([]);
      if([...query.trim()].length<minChars){status.textContent='Enter more characters to search.';return;}
      const version=generation;
      input.setAttribute('aria-busy','true');status.textContent='Searching…';
      timer=win.setTimeout(async()=>{
        if(dead||version!==generation)return;
        if(!select.isConnected||select.matches(':disabled')){sync();return;}
        const abort=new win.AbortController();request=abort;
        try{
          const rows=await search(query,{signal:abort.signal});
          if(dead||version!==generation||abort.signal.aborted)return;
          if(!select.isConnected||select.matches(':disabled')){sync();return;}
          if(!Array.isArray(rows)||rows.length>100)throw new TypeError('Invalid search results');
          const seen=new Set(), options=[];
          for(const row of rows){
            if(!row||typeof row.value!=='string'||!row.value.trim()||row.value.length>512||
               typeof row.label!=='string'||!row.label.trim()||row.label.length>512||seen.has(row.value))
              throw new TypeError('Invalid search option');
            seen.add(row.value);
            const existing=[...select.options].find(o=>o.value===row.value);
            if(existing&&!enabledOption(existing))continue;
            options.push({option:existing,value:row.value,label:existing?existing.textContent.trim():row.label.trim()});
          }
          showOptions(options);
          status.textContent=options.length?options.length+' results.':'No results.';
        }catch{
          if(!dead&&version===generation&&!abort.signal.aborted){
            showOptions([]);status.textContent='Search unavailable. Try again.';
          }
        }finally{
          if(!dead&&version===generation){request=null;input.removeAttribute('aria-busy');}
        }
      },debounceMs);
    }
    function activate(i){
      if(!matches.length)return;active=(i+matches.length)%matches.length;
      [...popup.children].forEach((el,j)=>el.toggleAttribute('data-focused',j===active));
      const el=popup.children[active];input.setAttribute('aria-activedescendant',el.id);el.scrollIntoView({block:'nearest'});
    }
    function choose(i){
      const item=matches[i];if(!item||select.matches(':disabled'))return sync();
      let option=item.option;
      if(!option&&search){
        option=[...select.options].find(o=>o.value===item.value);
        if(!option){option=node(document,'option',{value:item.value},item.label);ownedOptions.add(option);select.append(option);}
      }
      if(!option||!select.contains(option)||!enabledOption(option))return sync();
      select.selectedIndex=option.index;emit(select);sync();input.focus();
    }
    on(input,'compositionstart',()=>{composing=true;close();validate();});
    on(input,'compositionend',()=>{composing=false;render(input.value);});
    on(input,'input',()=>{if(!composing)render(input.value);else validate();});
    on(input,'keydown',e=>{
      if(e.isComposing||composing||e.altKey||e.ctrlKey||e.metaKey)return;
      if(e.key==='Escape'){if(!popup.hidden||input.value!==select.selectedOptions[0]?.textContent.trim()){e.preventDefault();e.stopPropagation();sync();}return;}
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){
        e.preventDefault();if(popup.hidden&&(!search||input.getAttribute('aria-busy')!=='true'))render(search?input.value:'');activate(active<0?(e.key==='ArrowDown'?0:matches.length-1):active+(e.key==='ArrowDown'?1:-1));
      } else if(e.key==='Enter'&&(!popup.hidden||dirty())){e.preventDefault();if(!popup.hidden&&active>=0)choose(active);else {close();validate();}}
    });
    on(popup,'pointerdown',e=>{if(e.target.closest('[role=option]'))e.preventDefault();});
    on(popup,'click',e=>{const item=e.target.closest('[data-index]');if(item&&popup.contains(item))choose(Number(item.dataset.index));});
    on(input,'blur',()=>{close();validate();});
    on(select,'invalid',e=>{e.preventDefault();validate();input.focus();});
    on(select,'change',sync);resetLater(select,on,sync);
    const observer=new document.defaultView.MutationObserver(sync);
    observer.observe(select,{attributes:true,childList:true,subtree:true,characterData:true});
    for(let parent=select.parentElement;parent;parent=parent.parentElement)
      if(parent.matches('fieldset'))observer.observe(parent,{attributes:true,attributeFilter:['disabled']});
    cleanups.push(()=>observer.disconnect());
    sync();return {refresh:sync};
  });
}

export function enhanceMultiselect(select) {
  if(!select?.matches('select[multiple]')||!fieldName(select)) throw new TypeError('Expected a labeled multiple select');
  return controller(select,'multi',({document,on,insert,cleanups})=>{
    // Keep the original select visible, focusable and responsible for validation.
    const name=fieldName(select), panel=insert(node(document,'div',{class:'syn-stack'}),select);
    const id=uniqueId(document,'syn-filter'),label=node(document,'label',{class:'syn-label',for:id},'Filter '+name.toLocaleLowerCase());
    const search=node(document,'input',{class:'syn-input',id,type:'search'});
    const results=node(document,'div',{class:'syn-inline',role:'group','aria-label':'Available choices'});
    const tags=node(document,'div',{class:'syn-inline',role:'group','aria-label':'Selected choices'});
    panel.append(label,search,results,tags);
    let dead=false;cleanups.push(()=>{dead=true;});
    function render(){
      if(dead)return;
      results.replaceChildren();tags.replaceChildren();
      search.disabled=select.matches(':disabled');
      [...select.options].forEach(o=>{
        if(o.selected){
          const b=button(document,'Remove '+o.textContent.trim(),o.textContent.trim()+' ×');
          b.disabled=select.matches(':disabled')||!enabledOption(o);
          b.addEventListener('click',()=>{if(!select.contains(o)||!enabledOption(o)||select.matches(':disabled'))return;o.selected=false;emit(select);search.focus();});tags.append(b);
        }else if(enabledOption(o)&&o.textContent.toLocaleLowerCase().includes(search.value.toLocaleLowerCase())){
          const b=button(document,'Add '+o.textContent.trim(),'+ '+o.textContent.trim());
          b.disabled=select.matches(':disabled');
          b.addEventListener('click',()=>{if(!select.contains(o)||!enabledOption(o)||select.matches(':disabled'))return;o.selected=true;emit(select);search.focus();});results.append(b);
        }
      });
    }
    on(search,'input',render);on(select,'change',render);resetLater(select,on,render);
    const observer=new document.defaultView.MutationObserver(render);
    observer.observe(select,{attributes:true,childList:true,subtree:true,characterData:true});cleanups.push(()=>observer.disconnect());
    render();return{refresh:render};
  });
}

export function enhanceTabs(root) {
  const nav=root?.querySelector(':scope > nav'), list=nav?.querySelector(':scope > ul');
  const tabs=[...list?.querySelectorAll(':scope > li > a[href^="#"]') || []];
  const panels=tabs.map(a=>[...root.children].find(p=>p.id===a.getAttribute('href').slice(1)));
  if(!tabs.length||panels.some(p=>!p)||new Set(panels).size!==tabs.length||tabs.some(a=>!a.id))throw new TypeError('Tabs need unique labeled local panels');
  return controller(root,'tabs',({document,on,remember})=>{
    remember(list,'role');remember(list,'aria-label');list.setAttribute('role','tablist');
    list.setAttribute('aria-label',nav.getAttribute('aria-label')||'Sections');
    tabs.forEach((a,i)=>{
      for(const attr of ['role','aria-selected','aria-controls','tabindex'])remember(a,attr);
      remember(a.parentElement,'role');a.parentElement.setAttribute('role','presentation');
      a.setAttribute('role','tab');a.setAttribute('aria-controls',panels[i].id);
      for(const attr of ['role','aria-labelledby','hidden','tabindex'])remember(panels[i],attr);
      panels[i].setAttribute('role','tabpanel');panels[i].setAttribute('aria-labelledby',a.id);panels[i].tabIndex=0;
    });
    function select(i,focus=false){tabs.forEach((a,j)=>{a.setAttribute('aria-selected',String(i===j));a.tabIndex=i===j?0:-1;panels[j].hidden=i!==j;});if(focus)tabs[i].focus();}
    tabs.forEach((a,i)=>{
      on(a,'click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();select(i,true);});
      on(a,'keydown',e=>{
        const rtl=document.defaultView.getComputedStyle(list).direction==='rtl';let next;
        if(e.key==='ArrowRight')next=i+(rtl?-1:1);
        else if(e.key==='ArrowLeft')next=i+(rtl?1:-1);
        else if(e.key==='Home')next=0;else if(e.key==='End')next=tabs.length-1;
        else if(e.key===' '||e.key==='Enter')next=i;else return;
        e.preventDefault();select((next+tabs.length)%tabs.length,true);
      });
    });select(Math.max(0,panels.findIndex(p=>'#'+p.id===document.defaultView.location.hash)));
  });
}

export function enhanceTooltip(trigger,help) {
  if(!trigger?.matches('button,a[href]')||!help?.id||help.parentElement!==trigger.parentElement||
    !trigger.getAttribute('aria-describedby')?.split(/\s+/).includes(help.id)||help.querySelector('a,button,input,select,textarea,[tabindex]'))throw new TypeError('Tooltip needs adjacent noninteractive described help');
  return controller(trigger,'tooltip',({document,on,remember})=>{
    remember(help,'role');remember(help,'hidden');help.setAttribute('role','tooltip');help.hidden=true;
    let dismissed=false,hover=false;
    const show=()=>{if(!dismissed)help.hidden=false;};
    const hide=()=>{help.hidden=true;};
    const group=trigger.parentElement;
    on(group,'pointerenter',e=>{if(e.pointerType!=='touch'){hover=true;dismissed=false;show();}});
    on(group,'pointerleave',()=>{hover=false;if(document.activeElement!==trigger){hide();dismissed=false;}});
    on(trigger,'focus',()=>{dismissed=false;show();});
    on(trigger,'blur',()=>{if(!hover){hide();dismissed=false;}});
    on(trigger,'click',()=>{dismissed=false;show();});
    on(document,'keydown',e=>{if(e.key==='Escape'&&!help.hidden){hide();dismissed=true;}});
    on(document,'pointerdown',e=>{if(!group.contains(e.target)){hide();dismissed=false;}});
  });
}

export function enhancePassword(input) {
  if(!input?.matches('input[type=password]'))throw new TypeError('Expected password input');
  return controller(input,'password',({document,on,cleanups})=>{
    const toggle=button(document,'Show password');input.after(toggle);let dead=false;cleanups.push(()=>{dead=true;toggle.remove();input.type='password';});
    const set=visible=>{if(dead)return;input.type=visible?'text':'password';toggle.textContent=visible?'Hide password':'Show password';toggle.setAttribute('aria-label',toggle.textContent);toggle.disabled=input.matches(':disabled');};
    on(toggle,'click',()=>{if(!input.matches(':disabled'))set(input.type==='password');});
    resetLater(input,on,()=>set(false));set(false);
    const observer=new document.defaultView.MutationObserver(()=>{toggle.disabled=input.matches(':disabled');if(toggle.disabled)set(false);});
    observer.observe(input,{attributes:true,attributeFilter:['disabled']});cleanups.push(()=>observer.disconnect());
  });
}

export function enhanceNumber(input) {
  if(!input?.matches('input[type=number]')||input.step==='any')throw new TypeError('Expected a stepped number input');
  return controller(input,'number',({document,on,cleanups})=>{
    const group=node(document,'div',{class:'syn-inline'});
    const minus=button(document,'Decrease quantity','−'),plus=button(document,'Increase quantity','+');group.append(minus,plus);
    input.after(group);cleanups.push(()=>group.remove());
    const sync=()=>{minus.disabled=plus.disabled=input.matches(':disabled')||input.readOnly||input.step==='any';};
    for(const [b,method] of [[minus,'stepDown'],[plus,'stepUp']])on(b,'click',()=>{
      if(input.matches(':disabled')||input.readOnly||input.step==='any')return;
      const before=input.value;input[method]();if(before!==input.value)emit(input);sync();
    });
    const observer=new document.defaultView.MutationObserver(sync);observer.observe(input,{attributes:true,attributeFilter:['disabled','readonly','step']});cleanups.push(()=>observer.disconnect());sync();
  });
}

export function createToastRegion(root) {
  return controller(root,'toast',({document,on,cleanups})=>{
    const region=node(document,'div',{class:'syn-toast-region','data-syn-toast-inline':''});
    const status=node(document,'p',{role:'status',class:'syn-caption','aria-atomic':'true','data-syn-toast-announcer':''});
    root.append(status,region);cleanups.push(()=>{status.remove();region.remove();});
    const entries=new Set();let serial=0,dead=false;
    const win=document.defaultView;
    cleanups.push(()=>{dead=true;for(const entry of entries)win.clearTimeout(entry.timer);entries.clear();});
    on(document,'visibilitychange',()=>{for(const entry of entries)entry.schedule();});
    function notify(message,{tone='info',duration=0}={}){
      if(dead)throw new Error('Toast region disposed');
      if(typeof message!=='string'||!message.trim()||!['info','success','error'].includes(tone)||!Number.isFinite(duration)||duration<0)throw new TypeError('Invalid notification');
      const item=node(document,'div',{class:'syn-toast','data-tone':tone});
      const text=node(document,'p',{class:'syn-toast-description'},message);
      const close=button(document,'Dismiss '+message,'Dismiss');
      item.append(text,close);region.append(item);
      status.textContent=message+' ('+(++serial)+')';
      const entry={timer:0};entries.add(entry);const previous=document.activeElement;
      let hover=false,focused=false;
      function clear(){win.clearTimeout(entry.timer);}
      function dismiss(){if(!entries.delete(entry))return;clear();const restore=item.contains(document.activeElement);item.remove();if(restore&&previous?.isConnected)previous.focus();}
      function schedule(){clear();if(duration>=5000&&tone!=='error'&&!hover&&!focused&&!document.hidden&&entries.has(entry))entry.timer=win.setTimeout(dismiss,duration);}
      close.addEventListener('click',dismiss);
      item.addEventListener('pointerenter',()=>{hover=true;clear();});
      item.addEventListener('pointerleave',()=>{hover=false;schedule();});
      item.addEventListener('focusin',()=>{focused=true;clear();});
      item.addEventListener('focusout',e=>{if(!item.contains(e.relatedTarget)){focused=false;schedule();}});
      entry.schedule=schedule;schedule();return dismiss;
    }
    return{notify};
  });
}

// Free-form tags are a comma-separated native text field, not a second submitted model.
export function enhanceTagInput(input,{maxTags=20,maxTagLength=80}={}) {
  if(!input?.matches('input[type=text],input:not([type])')||!fieldName(input)||!input.name||
     input.validity.customError||!Number.isSafeInteger(maxTags)||maxTags<1||
     !Number.isSafeInteger(maxTagLength)||maxTagLength<1)
    throw new TypeError('Expected a labeled named text field and positive tag limits');
  return controller(input,'tags',({document,on,cleanups})=>{
    const name=fieldName(input);
    const panel=node(document,'div',{class:'syn-inline',role:'group','aria-label':name+' — selected tags'});
    (input.closest('label')||input).after(panel);
    let dead=false,ownedError='',lastView=null;
    cleanups.push(()=>{dead=true;panel.remove();if(input.validity.customError&&input.validationMessage===ownedError)input.setCustomValidity('');});
    const tokens=()=>input.value.trim()===''?[]:input.value.split(',').map(x=>x.trim());
    function render(){
      if(dead)return;
      const values=tokens();
      const message=input.required&&values.length===0&&input.value!==''?'Enter at least one tag.':
        values.some(x=>!x)?'Enter non-empty tags separated by commas.':
        values.length>maxTags?'Enter at most '+maxTags+' tags.':
        values.some(x=>[...x].length>maxTagLength)?'Each tag must be at most '+maxTagLength+' characters.':
        new Set(values).size!==values.length?'Enter each tag only once.':'';
      // Do not erase a custom error installed by a host after mount.
      if(!input.validity.customError||input.validationMessage===ownedError){
        input.setCustomValidity(message);ownedError=message;
      }
      const disabled=input.matches(':disabled')||input.readOnly;
      const view=JSON.stringify([values,disabled]);
      if(view===lastView)return;
      lastView=view;
      panel.replaceChildren();
      for(const value of new Set(values.filter(Boolean))){
        const remove=button(document,'Remove '+value,value+' ×');
        remove.disabled=input.matches(':disabled')||input.readOnly;
        remove.addEventListener('click',()=>{
          if(input.matches(':disabled')||input.readOnly)return;
          input.value=tokens().filter(x=>x!==value).join(', ');
          emit(input);render();input.focus();
        });
        panel.append(remove);
      }
    }
    on(input,'input',render);on(input,'change',render);resetLater(input,on,render);
    const observer=new document.defaultView.MutationObserver(render);
    observer.observe(input,{attributes:true,attributeFilter:['disabled','readonly','required']});
    for(let parent=input.parentElement;parent;parent=parent.parentElement)
      if(parent.matches('fieldset'))observer.observe(parent,{attributes:true,attributeFilter:['disabled']});
    cleanups.push(()=>observer.disconnect());
    render();return {refresh:render};
  });
}

// Static, text-only nested list. Host owns persistence and application selection.
export function enhanceTreeview(root) {
  if(!root?.matches('ul[aria-label],ul[aria-labelledby]')||!fieldName(root))
    throw new TypeError('Expected a labeled nested list');
  const records=[];
  function inspect(list,parent=null) {
    const children=[...list.children];
    if(!children.length||children.some(el=>!el.matches('li')||el.hidden))
      throw new TypeError('Tree requires nonempty visible list items');
    for(const item of children){
      const parts=[...item.children],label=parts[0],group=parts[1];
      if(!label?.matches('span')||!label.textContent.trim()||label.children.length||
         parts.length>2||(group&&!group.matches('ul'))||
         [...item.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))
        throw new TypeError('Each item needs a plain span and optional nested list');
      const record={item,label,group,parent,expanded:false};
      records.push(record);
      if(group)inspect(group,record);
    }
  }
  inspect(root);
  return controller(root,'tree',({document,on,remember})=>{
    remember(root,'role');root.setAttribute('role','tree');
    const byItem=new Map(records.map(r=>[r.item,r]));
    for(const {item,label,group} of records){
      for(const attr of ['role','tabindex','aria-labelledby','aria-expanded','aria-selected'])remember(item,attr);
      remember(label,'id');label.id=uniqueId(document,'syn-tree-label');
      item.setAttribute('role','treeitem');item.setAttribute('aria-labelledby',label.id);
      item.setAttribute('aria-selected','false');item.tabIndex=-1;
      if(group){
        remember(group,'role');remember(group,'hidden');
        group.setAttribute('role','group');group.hidden=true;item.setAttribute('aria-expanded','false');
      }else item.removeAttribute('aria-expanded');
    }
    const visible=()=>records.filter(r=>{for(let p=r.parent;p;p=p.parent)if(!p.expanded)return false;return true;});
    let active=records[0],selected=null;
    function focus(r,move=true){if(!r)return;active.item.tabIndex=-1;active=r;r.item.tabIndex=0;if(move)r.item.focus();}
    function expand(r,value){if(!r.group)return;r.expanded=value;r.group.hidden=!value;r.item.setAttribute('aria-expanded',String(value));if(!visible().includes(active))focus(r);}
    function select(r){if(selected===r)return;if(selected)selected.item.setAttribute('aria-selected','false');selected=r;r.item.setAttribute('aria-selected','true');root.dispatchEvent(new document.defaultView.CustomEvent('syntyr:tree-select',{bubbles:true,detail:{item:r.label}}));}
    focus(active,false);
    on(root,'focusin',e=>{const r=byItem.get(e.target);if(r&&visible().includes(r))focus(r,false);});
    on(root,'click',e=>{const r=byItem.get(e.target.closest('li'));if(!r||!visible().includes(r))return;focus(r);if(r.group)expand(r,!r.expanded);select(r);});
    let search='',lastTime=0;
    on(root,'keydown',e=>{
      const r=byItem.get(e.target);if(!r||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;
      const list=visible(),i=list.indexOf(r);let next;
      switch(e.key){
        case 'ArrowDown':next=list[i+1];break;
        case 'ArrowUp':next=list[i-1];break;
        case 'Home':next=list[0];break;
        case 'End':next=list.at(-1);break;
        case 'ArrowRight':if(r.group){if(!r.expanded)expand(r,true);else next=records.find(x=>x.parent===r);}break;
        case 'ArrowLeft':if(r.expanded)expand(r,false);else next=r.parent;break;
        case 'Enter':case ' ':select(r);break;
        default:{
          if(e.key.length!==1)return;
          const now=Date.now();search=(now-lastTime>700?'':search)+e.key.toLocaleLowerCase();lastTime=now;
          const ordered=[...list.slice(i+1),...list.slice(0,i+1)];
          next=ordered.find(x=>x.label.textContent.trim().toLocaleLowerCase().startsWith(search));
          if(!next&&search.length>1&&[...search].every(c=>c===search[0])){search=search[0];next=ordered.find(x=>x.label.textContent.trim().toLocaleLowerCase().startsWith(search));}
        }
      }
      e.preventDefault();if(next)focus(next);
    });
    return {get selected(){return selected?.label||null;}};
  });
}

const normalizedCommand = (value) => value.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();

/** All query words must occur in the destination's visible label or keywords. */
export function matchCommand(labelAndKeywords, query) {
  const haystack = normalizedCommand(labelAndKeywords);
  return normalizedCommand(query).trim().split(/\s+/u).every((part) => haystack.includes(part));
}

export function enhanceCommandPalette(dialog,{trigger,shortcut=false}={}) {
  const input = dialog?.querySelector("[data-command-query]");
  const status = dialog?.querySelector("[data-command-status]");
  const empty = dialog?.querySelector("[data-command-empty]");
  const close = dialog?.querySelector("[data-command-close]");
  const links = Array.from(dialog?.querySelectorAll("[data-command-item]") || []);

  if(!dialog?.matches("dialog")||dialog.open||!fieldName(dialog)||!trigger?.matches("button")||trigger.type!=="button"||trigger.ownerDocument!==dialog.ownerDocument||!trigger.closest(".syn-root")||!input||!status||!empty||!close||!links.length||links.some(link=>!link.matches("a[href]")||!link.closest("li"))) {
    // Repeated mount of an open controller is handled below.
    const existing=states.get(dialog);if(existing?.key==="palette")return existing.api;
    throw new TypeError("Expected a labeled closed dialog, trigger and local navigation links");
  }
  return controller(dialog,"palette",({document,on,remember,cleanups})=>{
    remember(trigger,"hidden");remember(trigger,"class");remember(empty,"hidden");
    for(const link of links)remember(link.closest("li"),"hidden");
    const originalQuery=input.value,originalStatus=status.textContent;
    cleanups.push(()=>{input.value=originalQuery;status.textContent=originalStatus;});
    let previousFocus = null,dead=false;
    cleanups.push(()=>{dead=true;if(dialog.open)dialog.close();if(previousFocus?.isConnected)previousFocus.focus();previousFocus=null;});

    function updateResults() {
      let count = 0;
      for (const link of links) {
        const item = link.closest("li");
        const matching = matchCommand(
          `${link.textContent} ${link.dataset.commandKeywords || ""}`, input.value,
        );
        if (item) item.hidden = !matching;
        if (matching) count += 1;
      }
      empty.hidden = count !== 0;
      status.textContent = `${count} ${count === 1 ? "destination" : "destinations"}`;
    }

    function openMenu() {
      if (dead || dialog.open) return;
      previousFocus = document.activeElement;
      input.value = "";
      updateResults();
      dialog.showModal();
      input.focus();
    }

    // Do not apply an author-level display rule until enhancement is ready.
    // Otherwise .syn-button can override the user-agent [hidden] styling.
    trigger.classList.add("syn-button", "syn-button--primary");
    trigger.hidden = false;
    on(trigger,"click", openMenu);
    on(close,"click", () => dialog.close());
    on(input,"input", updateResults);
    // Some browsers consume Escape to clear type=search before canceling dialog.
    on(input,"keydown", (event) => {
      if (event.key === "Escape" && !event.isComposing) {
        event.preventDefault();
        event.stopPropagation();
        dialog.close();
      }
    });
    // Real links retain native activation and focus. No fake listbox roles.
    on(dialog,"keydown", (event) => {
      if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const visible = links.filter(link => !link.closest("li")?.hidden && !link.hidden);
      const index = visible.indexOf(document.activeElement);
      let next = null;
      if (document.activeElement === input) {
        if (event.key === "ArrowDown") next = visible[0];
        if (event.key === "ArrowUp") next = visible.at(-1);
      } else if (index >= 0) {
        if (event.key === "ArrowDown") next = visible[index + 1] || input;
        if (event.key === "ArrowUp") next = visible[index - 1] || input;
        if (event.key === "Home") next = visible[0];
        if (event.key === "End") next = visible.at(-1);
      }
      if (next) { event.preventDefault(); next.focus(); }
    });
    on(dialog,"close", () => {
      if(dialog.open)return;
      if (previousFocus?.isConnected && typeof previousFocus.focus === "function") {
        previousFocus.focus();
      }
      previousFocus = null;
    });
    if(shortcut)on(document,"keydown", (event) => {
      if (event.defaultPrevented || event.isComposing || event.repeat || event.altKey || event.shiftKey ||
          !(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      if (dialog.open) dialog.close();
      else openMenu();
    });
    for (const link of links) on(link,"click", () => dialog.close());
    return {open:openMenu,close:()=>{if(!dead&&dialog.open)dialog.close();}};
  });
}

export function enhanceResizableWorkspace(workspace) {
  const panes = workspace.querySelector(".syn-resizable-workspace__panes");
  const separator = workspace.querySelector(".syn-resizable-workspace__separator");
  if(!panes||!separator||separator.parentElement!==panes)throw new TypeError("Expected workspace panes and separator");
  return controller(workspace,"resize",({document,on,remember,cleanups})=>{
  const minimum = Number(separator.getAttribute("aria-valuemin"));
  const maximum = Number(separator.getAttribute("aria-valuemax"));
  let percentage = Number(separator.getAttribute("aria-valuenow"));
  if(![minimum,maximum,percentage].every(Number.isFinite)||minimum<0||maximum>100||minimum>=maximum||percentage<minimum||percentage>maximum||["aria-valuemin","aria-valuemax","aria-valuenow"].some(a=>!separator.hasAttribute(a)))throw new TypeError("Invalid separator bounds");
  remember(workspace,"data-syn-interactive");remember(panes,"style");
  for(const attr of ["hidden","tabindex","aria-valuenow","aria-valuetext"])remember(separator,attr);
  const getComputedStyle=el=>document.defaultView.getComputedStyle(el);
  let pointer = null;
  cleanups.push(()=>{if(pointer!==null&&separator.hasPointerCapture(pointer))separator.releasePointerCapture(pointer);pointer=null;});
  let grabOffset = 0;

  function update(value) {
    if (!Number.isFinite(value)) return;
    percentage = Math.min(maximum, Math.max(minimum, Math.round(value)));
    panes.style.setProperty("--syn-workspace-leading", percentage + "%");
    separator.setAttribute("aria-valuenow", String(percentage));
    separator.setAttribute("aria-valuetext", percentage + " percent");
  }
  function fromPointer(clientX) {
    const rect = panes.getBoundingClientRect();
    if (rect.width <= 0) return;
    const direction = getComputedStyle(panes).direction;
    // The grab offset measures from the separator edge adjacent to the
    // leading pane, so pressing its centre never moves the split.
    const leadingPixels = direction === "rtl"
      ? rect.right - clientX - grabOffset
      : clientX - rect.left - grabOffset;
    update(leadingPixels / rect.width * 100);
  }

  separator.hidden = false;
  separator.tabIndex = 0;
  workspace.setAttribute("data-syn-interactive", "");
  update(percentage);

  on(separator,"pointerdown", event => {
    if (pointer !== null || event.button !== 0) return;
    // Only moves resize the panel; a stationary pointerdown is a no-op.
    const handle = separator.getBoundingClientRect();
    const direction = getComputedStyle(panes).direction;
    grabOffset = direction === "rtl"
      ? handle.right - event.clientX
      : event.clientX - handle.left;
    pointer = event.pointerId;
    separator.setPointerCapture(pointer);
    event.preventDefault();
  });
  on(separator,"pointermove", event => {
    if (pointer === event.pointerId) fromPointer(event.clientX);
  });
  function finish(event) {
    if (pointer !== event.pointerId) return;
    pointer = null;
    if (separator.hasPointerCapture(event.pointerId)) {
      separator.releasePointerCapture(event.pointerId);
    }
  }
  on(separator,"pointerup", finish);
  on(separator,"pointercancel", finish);
  on(separator,"lostpointercapture", event => {
    if (event.pointerId === pointer) pointer = null;
  });

  on(separator,"keydown", event => {
    const direction = getComputedStyle(panes).direction;
    const step = event.shiftKey ? 10 : 2;
    let next;
    if (event.key === "ArrowRight") next = percentage + (direction === "rtl" ? -step : step);
    else if (event.key === "ArrowLeft") next = percentage + (direction === "rtl" ? step : -step);
    else if (event.key === "Home") next = minimum;
    else if (event.key === "End") next = maximum;
    else return;
    event.preventDefault();
    update(next);
  });
  return {};
  });
}

/* Native date input remains visible and owns submitted value and constraints. */
export function enhanceCalendar(input) {
  if(!input?.matches('input[type=date]')||!fieldName(input)||!input.name)
    throw new TypeError('Expected a labeled named date input');
  return controller(input,'calendar',({document,on,cleanups})=>{
    const parse=value=>/^\d{4}-\d{2}-\d{2}$/.test(value||'')&&Number.isFinite(Date.parse(value+'T00:00:00Z'))?new Date(value+'T00:00:00Z'):null;
    const iso=date=>date.toISOString().slice(0,10);
    const first=date=>{const copy=new Date(date);copy.setUTCDate(1);return copy;};
    const shift=(date,amount)=>{const copy=first(date);copy.setUTCMonth(copy.getUTCMonth()+amount);return copy;};
    const today=()=>{const now=new Date();return parse([String(now.getFullYear()).padStart(4,'0'),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-'));};
    let month=first(parse(input.value)||parse(input.min)||today()),dead=false;
    const panel=node(document,'section',{class:'syn-calendar','aria-label':fieldName(input)+' calendar'});
    const bar=node(document,'div',{class:'syn-inline'});
    const previous=button(document,'Previous month','Previous'),next=button(document,'Next month','Next');
    const title=node(document,'p',{role:'status','aria-live':'polite'});
    bar.append(previous,title,next);
    const days=node(document,'div',{class:'syn-calendar-days',role:'group','aria-label':'Days of month'});
    panel.append(bar,days);(input.closest('label')||input).after(panel);
    cleanups.push(()=>{dead=true;panel.remove();});
    const format=new Intl.DateTimeFormat(document.documentElement.lang||undefined,{month:'long',year:'numeric',timeZone:'UTC'});
    function available(date){
      const min=parse(input.min),max=parse(input.max),end=shift(date,1);
      return date.getUTCFullYear()>=1&&date.getUTCFullYear()<=9999&&(!min||end>min)&&(!max||date<=max);
    }
    function render(focusValue=null){
      if(dead)return;
      const locked=input.matches(':disabled')||input.readOnly;
      previous.disabled=locked||!available(shift(month,-1));
      next.disabled=locked||!available(shift(month,1));
      title.textContent=format.format(month);
      days.replaceChildren();
      const probe=input.cloneNode(false);probe.removeAttribute('id');probe.removeAttribute('name');
      const end=shift(month,1);
      for(let date=new Date(month);date<end;date.setUTCDate(date.getUTCDate()+1)){
        const value=iso(date),day=button(document,value,String(date.getUTCDate()));
        probe.value=value;day.disabled=locked||!probe.validity.valid;
        day.setAttribute('aria-pressed',String(input.value===value));
        day.dataset.date=value;
        if(date.getUTCDate()===1)day.style.gridColumnStart=String(date.getUTCDay()+1);
        days.append(day);
      }
      if(focusValue)days.querySelector('[data-date="'+focusValue+'"]')?.focus();
    }
    function sync(){const value=parse(input.value);if(value)month=first(value);render();}
    on(previous,'click',()=>{if(!previous.disabled){month=shift(month,-1);render();}});
    on(next,'click',()=>{if(!next.disabled){month=shift(month,1);render();}});
    on(days,'click',e=>{const day=e.target.closest('button[data-date]');if(!day||day.disabled||input.matches(':disabled')||input.readOnly)return;input.value=day.dataset.date;emit(input);render(day.dataset.date);});
    on(input,'change',sync);on(input,'input',sync);resetLater(input,on,sync);
    const observer=new document.defaultView.MutationObserver(sync);
    observer.observe(input,{attributes:true,attributeFilter:['min','max','step','disabled','readonly']});
    for(let p=input.parentElement;p;p=p.parentElement)if(p.matches('fieldset'))observer.observe(p,{attributes:true,attributeFilter:['disabled']});
    cleanups.push(()=>observer.disconnect());
    render();return {refresh:sync};
  });
}

/* Two native sliders, one ordered interval. No custom slider roles or hidden inputs. */
export function enhanceDualRange(root) {
  const inputs=[...root?.querySelectorAll('input[type=range]')||[]], [low,high]=inputs;
  if(!root?.matches('fieldset')||inputs.length!==2||!low.name||!high.name||low.name===high.name||
     !fieldName(low)||!fieldName(high)||low.form!==high.form||
     ['min','max','step'].some(a=>low.getAttribute(a)!==high.getAttribute(a))||
     low.valueAsNumber>high.valueAsNumber)
    throw new TypeError('Expected two labeled ordered range inputs with identical bounds and steps');
  return controller(root,'dual-range',({document,on,cleanups})=>{
    const output=node(document,'output',{class:'syn-caption','aria-live':'polite'});
    root.append(output);let dead=false;
    cleanups.push(()=>{dead=true;output.remove();});
    function render(changed=low){
      if(dead)return;
      if(low.valueAsNumber>high.valueAsNumber){
        if(changed===high)high.value=low.value;else low.value=high.value;
      }
      output.textContent=low.value+' – '+high.value;
    }
    for(const el of inputs){on(el,'input',()=>render(el));on(el,'change',()=>render(el));}
    resetLater(low,on,()=>render());render();return {refresh:()=>render()};
  });
}

/* Native radio semantics, with a visible numeric selection summary. */
export function enhanceRating(root) {
  const radios=[...root?.querySelectorAll('input[type=radio]')||[]],first=radios[0];
  if(!root?.matches('fieldset')||!root.querySelector('legend')?.textContent.trim()||!first?.name||
     radios.some((r,i)=>r.name!==first.name||r.form!==first.form||r.value!==String(i+1)||!fieldName(r)))
    throw new TypeError('Expected labeled radio ratings numbered from one');
  return controller(root,'rating',({document,on,cleanups})=>{
    const output=node(document,'output',{class:'syn-caption','aria-live':'polite'});
    root.append(output);let dead=false;
    cleanups.push(()=>{dead=true;output.remove();});
    function render(){if(!dead)output.textContent=(radios.find(r=>r.checked)?.value||'Not rated')+' / '+radios.length;}
    for(const radio of radios)on(radio,'change',render);
    resetLater(first,on,render);render();return {refresh:render};
  });
}
