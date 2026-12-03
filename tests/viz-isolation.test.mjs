import test from 'node:test';
import assert from 'node:assert/strict';
import { validatePreviewSource, makePreviewDocument } from '../integrations/viz/isolation.mjs';
test('bounded plain Mermaid flowchart subset rejects active directives and invalid edges',()=>{
  assert.equal(validatePreviewSource('flowchart TD\nA[Lead] --> B[Quote]'),'flowchart TD\nA[Lead] --> B[Quote]');
  for(const source of ['flowchart TD\nclick A "https://example.com"','%%{init:{}}%%\nflowchart TD','flowchart TD\nA[<img>] --> B','flowchart TD\nA --> B\nclassDef a fill:red','flowchart TD\nA --> B\n'+Array(201).fill('A --> B').join('\n'),'flowchart TD\nA --> B; click B callback','flowchart TD\nA --> B\n---','flowchart TD\nA[x] --> B[foo & bar]']) assert.throws(()=>validatePreviewSource(source));
});
test('frame contains only trusted hash-pinned scripts, no input markup and denies network',async()=>{
  const doc=await makePreviewDocument('globalThis.mermaid={};');
  assert.match(doc,/default-src 'none'/);
  assert.match(doc,/connect-src 'none'/);
  assert.match(doc,/script-src 'sha256-[A-Za-z0-9+/=]+'/);
  assert.doesNotMatch(doc,/allow-same-origin|unsafe-eval/);
  await assert.rejects(makePreviewDocument('</script><script>alert(1)</script>'));
});
