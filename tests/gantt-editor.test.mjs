import test from 'node:test';
import assert from 'node:assert/strict';
import { ganttControlRange, ganttPointerDays, ganttKeyboardDays } from '../integrations/viz/gantt-editor.mjs';

const task={start:'2024-02-28',end:'2024-03-03'};
const bounds={min:'2024-02-25',max:'2024-03-10'};
test('controls expose exact legal ranges, including nonempty intervals and milestones',()=>{
  assert.deepEqual(ganttControlRange(task,bounds,'move'),{min:-3,max:7});
  assert.deepEqual(ganttControlRange(task,bounds,'resize-start'),{min:-3,max:3});
  assert.deepEqual(ganttControlRange(task,bounds,'resize-end'),{min:-3,max:7});
  const milestone={start:'2024-03-03',end:'2024-03-03'};
  assert.deepEqual(ganttControlRange(milestone,bounds,'move'),{min:-7,max:7});
  assert.throws(()=>ganttControlRange(milestone,bounds,'resize-end'),TypeError);
});
test('pointer deltas snap symmetrically to UTC days and stay bounded',()=>{
  const range={min:-3,max:7};
  assert.equal(ganttPointerDays(20,100,10,range),2);
  assert.equal(ganttPointerDays(-5,100,10,range),-1);
  assert.equal(ganttPointerDays(5,100,10,range),1);
  assert.equal(ganttPointerDays(1000,100,10,range),7);
  assert.equal(ganttPointerDays(-1000,100,10,range),-3);
  assert.equal(ganttPointerDays(0,100,10,range),0);
  for(const width of [0,-1,Infinity,NaN]) assert.throws(()=>ganttPointerDays(1,width,10,range),TypeError);
  assert.throws(()=>ganttPointerDays(NaN,100,10,range),TypeError);
});
test('keyboard controls use arrows, page steps and endpoints, and ignore other keys',()=>{
  const range={min:-3,max:7};
  for(const key of ['ArrowLeft','ArrowDown']) assert.equal(ganttKeyboardDays(key,range),-1);
  for(const key of ['ArrowRight','ArrowUp']) assert.equal(ganttKeyboardDays(key,range),1);
  assert.equal(ganttKeyboardDays('PageUp',range),7);
  assert.equal(ganttKeyboardDays('PageDown',range),-3);
  assert.equal(ganttKeyboardDays('Home',range),-3);
  assert.equal(ganttKeyboardDays('End',range),7);
  assert.equal(ganttKeyboardDays('Tab',range),null);
  assert.equal(ganttKeyboardDays('ArrowLeft',{min:0,max:0}),0);
});
