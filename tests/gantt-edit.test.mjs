import test from 'node:test';
import assert from 'node:assert/strict';
import { proposeGanttEdit } from '../integrations/viz/gantt-edit.mjs';
import { renderChart } from '../integrations/viz/charts.mjs';

const spec = Object.freeze({ type:'gantt', title:'Release', data:Object.freeze([
  Object.freeze({id:'design',label:'Design',start:'2024-02-28',end:'2024-03-02',progress:50}),
  Object.freeze({id:'build',label:'Build',start:'2024-03-02',end:'2024-03-05',dependsOn:Object.freeze(['design'])}),
  Object.freeze({id:'launch',label:'Launch',start:'2024-03-05',end:'2024-03-05',dependsOn:Object.freeze(['build'])})
])});
const bounds = {min:'2024-02-01',max:'2024-04-01'};
test('move keeps duration across leap day, warns about declared dependency, and does not mutate', () => {
  const before=JSON.stringify(spec);
  const edit={id:'design',kind:'move',days:1};
  const proposal=proposeGanttEdit(spec,edit,bounds);
  assert.deepEqual(proposal.after,{start:'2024-02-29',end:'2024-03-03'});
  assert.deepEqual(proposal.before,{start:'2024-02-28',end:'2024-03-02'});
  assert.deepEqual(proposal.conflicts,[{predecessorId:'design',taskId:'build',taskIndex:1,days:1}]);
  assert.equal(JSON.stringify(spec),before);
  assert.equal(proposal.spec.data[1].start,'2024-03-02');
  assert.equal(proposal.spec.data[0].progress,50);
  assert.ok(Object.isFrozen(proposal.spec.data[1].dependsOn));
  assert.throws(()=>{proposal.spec.data[0].start='2024-01-01'},TypeError);
  assert.throws(()=>{proposal.conflicts[0].days=0},TypeError);
  assert.doesNotMatch(renderChart(proposal.spec),/NaN|Infinity/);
  assert.deepEqual(proposeGanttEdit(proposal.spec,proposal.inverse,bounds).spec,spec);
});
test('resize and explicit date proposals preserve milestones and enforce bounds', () => {
  assert.deepEqual(proposeGanttEdit(spec,{id:'build',kind:'resize-start',days:-2},bounds).after,
    {start:'2024-02-29',end:'2024-03-05'});
  assert.deepEqual(proposeGanttEdit(spec,{id:'build',kind:'resize-end',days:2},bounds).after,
    {start:'2024-03-02',end:'2024-03-07'});
  assert.deepEqual(proposeGanttEdit(spec,{id:'launch',kind:'move',days:-1},bounds).after,
    {start:'2024-03-04',end:'2024-03-04'});
  for(const edit of [
    {id:'launch',kind:'resize-end',days:2},{id:'launch',kind:'set-dates',start:'2024-03-05',end:'2024-03-06'},
    {id:'build',kind:'resize-start',days:3},{id:'design',kind:'resize-end',days:-4},
    {id:'build',kind:'move',days:40},{id:'build',kind:'move',days:0.5},
    {id:'build',kind:'move',days:Number.MAX_SAFE_INTEGER},
    {id:'build',kind:'set-dates',start:'2024-02-30',end:'2024-03-04'},
    {id:'unknown',kind:'move',days:1},{id:'build',kind:'other',days:1}
  ]) assert.throws(()=>proposeGanttEdit(spec,edit,bounds),TypeError,JSON.stringify(edit));
});
test('invalid original graph or bounds fail closed; existing overlaps are reported', () => {
  assert.throws(()=>proposeGanttEdit({...spec,data:[{...spec.data[0],dependsOn:['build']},...spec.data.slice(1)]},{id:'design',kind:'move',days:1},bounds),TypeError);
  assert.throws(()=>proposeGanttEdit(spec,{id:'design',kind:'move',days:1},{min:'2024-03-01',max:'2024-02-01'}),TypeError);
  assert.throws(()=>proposeGanttEdit(spec,{id:'design',kind:'move',days:1},{min:'2024-02-29',max:'2024-04-01'}),TypeError);
  const moved=proposeGanttEdit(spec,{id:'build',kind:'move',days:-1},bounds);
  assert.deepEqual(moved.conflicts,[{predecessorId:'design',taskId:'build',taskIndex:1,days:1}]);
  const again=proposeGanttEdit(moved.spec,{id:'launch',kind:'move',days:1},bounds);
  assert.deepEqual(again.conflicts,moved.conflicts);
});
test('bounded UTC transition model: edits are reversible and preserve unrelated dates', () => {
  for(let days=-14;days<=14;days++) {
    const p=proposeGanttEdit(spec,{id:'build',kind:'move',days},bounds);
    assert.equal((Date.parse(p.after.end)-Date.parse(p.after.start))/86400000,3);
    assert.deepEqual(p.spec.data[0],spec.data[0]);
    assert.deepEqual(p.spec.data[2],spec.data[2]);
    assert.deepEqual(proposeGanttEdit(p.spec,p.inverse,bounds).spec,spec);
  }
});
test('dependency warnings locate anonymous successors; unrelated overlaps are allowed', () => {
  const data=[
    {id:'a',label:'A',start:'2024-03-08',end:'2024-03-10'},
    {label:'Anonymous',start:'2024-03-10',end:'2024-03-11',dependsOn:['a']},
    {id:'unrelated',label:'Unrelated',start:'2024-03-08',end:'2024-03-11'}
  ];
  const p=proposeGanttEdit({type:'gantt',title:'Schedule',data},{id:'a',kind:'move',days:1},bounds);
  assert.deepEqual(p.after,{start:'2024-03-09',end:'2024-03-11'});
  assert.deepEqual(p.conflicts,[{predecessorId:'a',taskId:null,taskIndex:1,days:1}]);
  assert.throws(()=>proposeGanttEdit(p.spec,{id:'',kind:'move',days:1},bounds),TypeError);
  assert.deepEqual(p.spec.data[2],data[2]);
});
test('UTC year boundaries, no-op, and out-of-range shifts', () => {
  const spec={type:'gantt',title:'Calendar',data:[{id:'x',label:'X',start:'9999-12-29',end:'9999-12-30'}]};
  const bounds={min:'9999-12-01',max:'9999-12-31'};
  assert.deepEqual(proposeGanttEdit(spec,{id:'x',kind:'move',days:1},bounds).after,{start:'9999-12-30',end:'9999-12-31'});
  assert.throws(()=>proposeGanttEdit(spec,{id:'x',kind:'move',days:2},bounds),TypeError);
  assert.deepEqual(proposeGanttEdit(spec,{id:'x',kind:'move',days:0},bounds).spec,spec);
});
