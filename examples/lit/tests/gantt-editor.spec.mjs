// Uses the existing pinned three-engine Lit browser matrix; this route is
// test-only and never changes the script-disabled gallery or static server.
import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const fixture = `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Gantt editing fixture</title><link rel="stylesheet" href="/dist/syntyr.core.css">
<body class="syn-root"><main><div id="editor"></div></main>
<script type="module">
import { mountGanttEditor } from './gantt-editor.mjs';
const initial={type:'gantt',title:'Release',data:[
  {id:'a',label:'Design',start:'2024-02-28',end:'2024-03-03'},
  {id:'b',label:'Build',start:'2024-03-03',end:'2024-03-05',dependsOn:['a']},
  {id:'m',label:'Launch',start:'2024-03-05',end:'2024-03-05'}
]};
const bounds={min:'2024-02-25',max:'2024-03-10'};
window.proposals=[];
window.controller=mountGanttEditor(document.querySelector('#editor'),{
  spec:initial,bounds,revision:'r1',onProposal:entry=>window.proposals.push(entry)
});
window.accept=()=>{const latest=window.proposals.at(-1);window.controller.update({spec:latest.proposal.spec,bounds,revision:'r2'});};
window.replaceSchedule=()=>window.controller.update({spec:initial,bounds,revision:'r3'});
document.addEventListener('pointerdown',event=>window.pointerId=event.pointerId,true);
</script></body></html>`;
const modules = new Set(['gantt-editor.mjs','gantt-edit.mjs','charts.mjs']);
test.beforeEach(async ({page})=>{
  await page.route('**/gantt-fixture/*',async route=>{
    const filename=new URL(route.request().url()).pathname.split('/').at(-1);
    if(filename==='index.html')return route.fulfill({contentType:'text/html',body:fixture});
    if(!modules.has(filename))return route.fulfill({status:404});
    return route.fulfill({contentType:'text/javascript',body:await readFile(resolve(import.meta.dirname,'../../../integrations/viz',filename),'utf8')});
  });
  await page.goto('/gantt-fixture/index.html');
  await expect(page.getByRole('slider',{name:'Move task'})).toBeVisible();
});
const proposals = page => page.evaluate(()=>window.proposals);
const name = kind => page => page.getByRole('slider',{name:kind});
const move = name('Move task'), finish=name('Resize end'), startHandle=name('Resize start');

test('keyboard proposals remain uncommitted until the host updates; focus and conflict text survive',async({page})=>{
  const handle=move(page);
  await handle.focus();
  await expect(handle).toBeFocused();
  await expect(handle).toHaveAttribute('aria-valuetext','2024-02-28');
  await handle.press('ArrowRight');
  const [{revision,proposal}]=await proposals(page);
  expect(revision).toBe('r1');
  expect(proposal.after).toEqual({start:'2024-02-29',end:'2024-03-04'});
  expect(proposal.conflicts).toHaveLength(1);
  await expect(page.getByRole('status')).toContainText('1 dependency overlap');
  await expect(handle).toHaveAttribute('aria-valuetext','2024-02-28');
  await page.evaluate(()=>window.accept());
  await expect(handle).toBeFocused();
  await expect(handle).toHaveAttribute('aria-valuetext','2024-02-29');
  await finish(page).press('End');
  const next=(await proposals(page)).at(-1);
  expect(next.revision).toBe('r2');
  expect(next.proposal.after.end).toBe('2024-03-10');
  await page.getByRole('combobox',{name:'Task'}).selectOption('m');
  await expect(startHandle(page)).toHaveCount(0);
  await expect(finish(page)).toHaveCount(0);
  await expect(page.getByLabel('End date')).toBeDisabled();
  await move(page).press('ArrowLeft');
  const milestone=(await proposals(page)).at(-1).proposal;
  expect(milestone.after).toEqual({start:'2024-03-04',end:'2024-03-04'});
});

async function drag(page,handle,days,{cancel=false,stale=false}={}){
  await handle.scrollIntoViewIfNeeded();
  const box=await handle.boundingBox(),track=await handle.locator('..').boundingBox();
  const x=box.x+box.width/2,y=box.y+box.height/2,dx=days*track.width/14;
  await page.mouse.move(x,y);await page.mouse.down();
  await page.mouse.move(x+dx,y,{steps:4});
  if(cancel)await handle.evaluate(el=>el.dispatchEvent(new PointerEvent('pointercancel',{pointerId:window.pointerId,bubbles:true})));
  if(stale)await page.evaluate(()=>window.replaceSchedule());
  await page.mouse.up();
}
test('pointer moves and resizes snap to whole days, cancel safely, and discard stale gestures',async({page})=>{
  await drag(page,move(page),2);
  expect((await proposals(page)).at(-1).proposal.after).toEqual({start:'2024-03-01',end:'2024-03-05'});
  await drag(page,startHandle(page),1);
  expect((await proposals(page)).at(-1).proposal.after).toEqual({start:'2024-02-29',end:'2024-03-03'});
  await drag(page,finish(page),-1);
  expect((await proposals(page)).at(-1).proposal.after).toEqual({start:'2024-02-28',end:'2024-03-02'});
  await drag(page,move(page),2,{cancel:true});
  expect(await proposals(page)).toHaveLength(3);
  await drag(page,move(page),2,{stale:true});
  expect(await proposals(page)).toHaveLength(3);
  await move(page).press('ArrowRight');
  expect((await proposals(page)).at(-1).revision).toBe('r3');
});
test('native date alternative, 320px reflow, forced colors and reduced motion',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.emulateMedia({forcedColors:'active',reducedMotion:'reduce'});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  await expect(page.getByLabel('Start date')).toBeVisible();
  await page.getByLabel('Start date').fill('2024-02-29');
  await page.getByLabel('End date').fill('2024-03-04');
  await page.getByRole('button',{name:'Propose dates'}).click();
  expect((await proposals(page)).at(-1).proposal.after).toEqual({start:'2024-02-29',end:'2024-03-04'});
  const handle=move(page);
  await handle.focus();await expect(handle).toBeFocused();
  expect(await handle.evaluate(el=>getComputedStyle(el).outlineStyle)).not.toBe('none');
  const box=await handle.boundingBox();
  expect(box.width).toBeGreaterThanOrEqual(44);expect(box.height).toBeGreaterThanOrEqual(44);
  expect(await handle.evaluate(el=>getComputedStyle(el).animationName)).toBe('none');
  await page.getByLabel('Start date').fill('2024-03-06');
  await page.getByLabel('End date').fill('2024-03-04');
  await page.getByRole('button',{name:'Propose dates'}).click();
  expect(await proposals(page)).toHaveLength(1);
  await expect(page.getByRole('status')).toContainText('Edit exceeds bounds');
});
