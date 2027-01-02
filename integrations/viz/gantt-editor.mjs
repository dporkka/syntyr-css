// Optional DOM controls: the host owns data, revision, authorization and persistence.
import { proposeGanttEdit } from './gantt-edit.mjs';
const DAY = 86400000;
const day = value => {
  if (typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new TypeError('Invalid UTC date');
  const ms=Date.parse(value+'T00:00:00Z');
  if(!Number.isFinite(ms)||new Date(ms).toISOString().slice(0,10)!==value) throw new TypeError('Invalid UTC date');
  return ms/DAY;
};
const iso = value => new Date(value*DAY).toISOString().slice(0,10);
const clamp = (value,range) => Math.max(range.min,Math.min(range.max,value));

export function ganttControlRange(task,bounds,kind) {
  const start=day(task.start),end=day(task.end),min=day(bounds.min),max=day(bounds.max);
  if(start<min||end>max||start>end) throw new TypeError('Invalid task range');
  if(kind==='move') return {min:min-start,max:max-end};
  if(start===end) throw new TypeError('Cannot resize milestone');
  if(kind==='resize-start') return {min:min-start,max:end-start-1};
  if(kind==='resize-end') return {min:start-end+1,max:max-end};
  throw new TypeError('Unknown control');
}
export function ganttPointerDays(dx,width,span,range) {
  if(!Number.isFinite(dx)||!Number.isFinite(width)||width<=0||!Number.isFinite(span)||span<0)
    throw new TypeError('Invalid pointer geometry');
  const raw=dx/width*span;
  return clamp(Math.sign(raw)*Math.round(Math.abs(raw))||0,range);
}
export function ganttKeyboardDays(key,range) {
  const keys={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,PageDown:-7,PageUp:7,Home:range.min,End:range.max};
  return Object.hasOwn(keys,key)?clamp(keys[key],range):null;
}

function snapshot({spec,bounds,revision}) {
  if(typeof revision!=='string'||!revision.trim()) throw new TypeError('Expected host revision');
  const first=spec?.data?.find(task=>typeof task?.id==='string');
  if(!first) throw new TypeError('At least one editable task ID required');
  const frozenBounds=Object.freeze({min:bounds?.min,max:bounds?.max});
  const validated=proposeGanttEdit(spec,{id:first.id,kind:'move',days:0},frozenBounds);
  return Object.freeze({spec:validated.spec,bounds:frozenBounds,revision});
}

export function mountGanttEditor(root,options) {
  if(!root?.ownerDocument||typeof options?.onProposal!=='function')
    throw new TypeError('Expected editor container and proposal callback');
  let state=snapshot(options),selected=state.spec.data.find(task=>task.id!==undefined).id;
  let generation=0,receipt=0,destroyed=false;
  const doc=root.ownerDocument,onProposal=options.onProposal;
  const make=(tag,attrs={},label='')=>{
    const element=doc.createElement(tag);
    for(const [key,value] of Object.entries(attrs)) element.setAttribute(key,value);
    if(label) element.textContent=label;
    return element;
  };
  const editor=make('section',{'aria-label':'Gantt schedule editor'});
  const controls=make('div');
  const status=make('p',{role:'status','aria-live':'polite','aria-atomic':'true'});
  editor.append(controls,status);
  const label=(caption,field)=>{
    const el=make('label',{},caption+' ');
    Object.assign(el.style,{maxWidth:'100%',minWidth:'0',overflowWrap:'anywhere'});
    field.style.maxWidth='100%';el.append(field);return el;
  };
  const focusKey=(key,el)=>{el.dataset.ganttFocus=key;return el;};
  const activeTask=()=>state.spec.data.find(task=>task.id===selected);
  function dispatch(edit,version) {
    if(destroyed||version!==generation) return;
    let proposal;
    try {proposal=proposeGanttEdit(state.spec,edit,state.bounds);}
    catch(error) {status.textContent=error.message;return;}
    if(proposal.before.start===proposal.after.start&&proposal.before.end===proposal.after.end) return;
    status.textContent='Proposed '+proposal.after.start+' to '+proposal.after.end+'. '+
      (proposal.conflicts.length?proposal.conflicts.length+' dependency overlap(s). ':'')+'Awaiting host acceptance.';
    const attempt=++receipt;
    const rejected=()=>{if(!destroyed&&version===generation&&attempt===receipt)status.textContent='Host did not accept the proposal.';};
    try {Promise.resolve(onProposal(Object.freeze({revision:state.revision,proposal}))).catch(rejected);}
    catch {rejected();}
  }
  function render() {
    const version=++generation;
    const previous=controls.contains(doc.activeElement)?doc.activeElement.dataset.ganttFocus:null;
    const task=activeTask();
    const select=focusKey('task',make('select',{'aria-label':'Task'}));
    for(const item of state.spec.data.filter(item=>item.id!==undefined)) {
      const option=make('option',{value:item.id},item.label);select.append(option);
    }
    select.value=selected;
    select.addEventListener('change',()=>{
      if(version!==generation)return;
      selected=select.value;status.textContent='';render();
    });
    const start=focusKey('start', make('input',{type:'date',min:state.bounds.min,max:state.bounds.max,'aria-label':'Start date'}));
    const end=focusKey('end', make('input',{type:'date',min:state.bounds.min,max:state.bounds.max,'aria-label':'End date'}));
    start.value=task.start;end.value=task.end;
    const milestone=task.start===task.end;
    if(milestone){end.disabled=true;start.addEventListener('input',()=>{end.value=start.value;});}
    const propose=focusKey('propose',make('button',{type:'button'},'Propose dates'));
    propose.addEventListener('click',()=>{
      dispatch({id:task.id,kind:'set-dates',start:start.value,end:end.value},version);
      if(version===generation){start.value=task.start;end.value=task.end;}
    });
    const fields=make('div');
    Object.assign(fields.style,{display:'flex',flexWrap:'wrap',gap:'0.75rem',alignItems:'end'});
    fields.append(label('Task',select),label('Start date',start),label('End date',end),propose);
    const dateSummary=make('p',{},task.label+': '+task.start+' – '+task.end+(milestone?' (milestone)':''));
    dateSummary.style.overflowWrap='anywhere';
    const instructions=make('p',{},'Drag a timeline handle or focus it and use arrow keys (one day), Page Up/Down (seven days), or Home/End. Date controls provide a non-drag alternative.');
    const span=day(state.bounds.max)-day(state.bounds.min),minimum=day(state.bounds.min);
    const kinds=milestone?['move']:['move','resize-start','resize-end'];
    const lanes=kinds.map(kind=>{
      const range=ganttControlRange(task,state.bounds,kind);
      const origin=day(kind==='resize-end'?task.end:task.start)-minimum;
      const caption=({move:'Move task','resize-start':'Resize start','resize-end':'Resize end'})[kind];
      const lane=make('div');
      lane.append(make('p',{},caption));
      const track=make('div',{dir:'ltr'});
      Object.assign(track.style,{position:'relative',height:'44px',marginInline:'22px',borderBottom:'1px solid currentColor'});
      const band=make('div',{'aria-hidden':'true'});
      const fraction=offset=>span?100*offset/span:50;
      const taskStart=day(task.start)-minimum,taskEnd=day(task.end)-minimum;
      Object.assign(band.style,{position:'absolute',top:'17px',height:'10px',border:'1px solid currentColor',
        background:'var(--syn-accent, Highlight)'});
      const displayBand=days=>{
        const from=taskStart+(kind==='resize-end'?0:days), to=taskEnd+(kind==='resize-start'?0:days);
        band.style.left=fraction(from)+'%';band.style.width=(span?100*(to-from)/span:0)+'%';
      };
      displayBand(0);
      const handle=focusKey(kind,make('div',{role:'slider',tabindex:'0','aria-label':caption,
        'aria-orientation':'horizontal','aria-valuemin':String(origin+range.min),
        'aria-valuemax':String(origin+range.max),'aria-valuenow':String(origin),'aria-valuetext':iso(minimum+origin)}));
      const symbol=make('span',{'aria-hidden':'true'},kind==='move'?'↔':kind==='resize-start'?'◀':'▶');
      handle.append(symbol);
      if(!range.min&&!range.max)handle.setAttribute('aria-disabled','true');
      Object.assign(handle.style,{position:'absolute',left:fraction(origin)+'%',top:'0',width:'44px',height:'44px',
        transform:'translateX(-50%)',display:'grid',placeItems:'center',boxSizing:'border-box',
        border:'2px solid currentColor',borderRadius:'4px',background:'var(--syn-surface, Canvas)',color:'var(--syn-text, CanvasText)',
        touchAction:'none',cursor:'ew-resize',userSelect:'none'});
      // Visible focus without reliance on color or hover.
      handle.addEventListener('focus',()=>{handle.style.outline='3px solid currentColor';handle.style.outlineOffset='2px';});
      handle.addEventListener('blur',()=>{handle.style.outline='';});
      let drag=null;
      const restore=()=>{displayBand(0);handle.style.left=fraction(origin)+'%';handle.setAttribute('aria-valuenow',String(origin));handle.setAttribute('aria-valuetext',iso(minimum+origin));};
      const clear=()=>{
        const prior=drag;drag=null;restore();
        if(prior&&handle.hasPointerCapture(prior.id))handle.releasePointerCapture(prior.id);
      };
      handle.addEventListener('keydown',event=>{
        if(event.key==='Escape'&&drag){event.preventDefault();clear();return;}
        const days=ganttKeyboardDays(event.key,range);
        if(days===null)return;
        event.preventDefault();
        if(!drag&&days)dispatch({id:task.id,kind,days},version);
      });
      handle.addEventListener('pointerdown',event=>{
        if(version!==generation||!event.isPrimary||event.button!==0||drag)return;
        const width=track.getBoundingClientRect().width;
        if(width<=0||!span)return;
        event.preventDefault();handle.focus();
        try {handle.setPointerCapture(event.pointerId);}
        catch{return;}
        drag={id:event.pointerId,x:event.clientX,width};
      });
      handle.addEventListener('pointermove',event=>{
        if(!drag||drag.id!==event.pointerId||version!==generation)return;
        const days=ganttPointerDays(event.clientX-drag.x,drag.width,span,range);
        displayBand(days);handle.style.left=fraction(origin+days)+'%';
        handle.setAttribute('aria-valuenow',String(origin+days));handle.setAttribute('aria-valuetext',iso(minimum+origin+days));
      });
      handle.addEventListener('pointerup',event=>{
        if(!drag||drag.id!==event.pointerId)return;
        const days=ganttPointerDays(event.clientX-drag.x,drag.width,span,range);
        clear();
        if(days)dispatch({id:task.id,kind,days},version);
      });
      for(const eventName of ['pointercancel','lostpointercapture'])handle.addEventListener(eventName,event=>{
        if(drag?.id===event.pointerId)clear();
      });
      track.append(band,handle);lane.append(track);return lane;
    });
    controls.replaceChildren(fields,dateSummary,instructions,...lanes);
    if(previous) {
      const target=[...controls.querySelectorAll('[data-gantt-focus]')].find(el=>el.dataset.ganttFocus===previous&&!el.disabled);
      (target??select).focus({preventScroll:true});
    }
  }
  root.replaceChildren(editor);render();
  return Object.freeze({
    update(next) {
      if(destroyed)throw new TypeError('Editor destroyed');
      const nextState=snapshot(next);state=nextState;
      if(!state.spec.data.some(task=>task.id===selected))selected=state.spec.data.find(task=>task.id!==undefined).id;
      status.textContent='Schedule updated by host.';render();
    },
    destroy() {
      if(!destroyed){destroyed=true;generation++;editor.remove();}
    }
  });
}
