import test from 'node:test';
import assert from 'node:assert/strict';
import {parseData, buildExport, selectDiagram} from '../tools/viz-workbench-model.mjs';
test('CSV imports quoted labels, CRLF, escaped quotes and numeric x',()=>{
  assert.deepEqual(parseData('label,value,x\r\n"A, ""B""",12,5\r\nC,-2,9','csv'),[{label:'A, "B"',value:12,x:5},{label:'C',value:-2,x:9}]);
});
test('invalid numbers, blank data, bad CSV and excessive points reject',()=>{
  for(const s of ['label,value\na,','label,value\na,0x10','label,value\n"a,3','label,value\na,3,4','label,value\na,NaN','label,value\n'+Array(101).fill('a,1').join('\n')]) assert.throws(()=>parseData(s,'csv'));
  for(const s of ['{}','[]','[{"label":"a","value":"1"}]','[{"label":"a","value":1,"x":null}]']) assert.throws(()=>parseData(s,'json'));
});
test('exports use fixed rendering and escape hostile labels',()=>{
  const result=buildExport({type:'bar',title:'<script>alert(1)</script>',data:[{label:'<img src=x onerror=alert(1)>',value:5}]},'dark');
  assert.match(result.svg,/<svg/);
  assert.doesNotMatch(result.svg,/<script|<img/);
  assert.match(result.html,/<table>/);
  assert.match(result.html,/&lt;img/);
  assert.doesNotMatch(result.svg,/var\(--syn-/);
  assert.match(result.svg,/#/);
});
test('unsupported themes and templates cannot select arbitrary content',()=>{
  assert.throws(()=>selectDiagram('__proto__'));
  assert.throws(()=>buildExport({type:'bar',title:'x',data:[{label:'a',value:1}]},'url(evil)'));
  assert.match(selectDiagram('flowchart'),/^flowchart/);
});
test('JSON import projects known keys and rejects excessive bytes',()=>{
  assert.deepEqual(parseData('[{"label":"A","value":2,"extra":"ignored"}]','json'),[{label:'A',value:2}]);
  assert.throws(()=>parseData(' '.repeat(50001),'json'));
});
