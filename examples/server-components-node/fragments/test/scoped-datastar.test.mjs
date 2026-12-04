import test from 'node:test';
import assert from 'node:assert/strict';
import { createScopedFragmentServer } from '../server.mjs';

const rows = [
  {id:'a',tenantId:'alpha',title:'Alpha authorized',description:'first'},
  {id:'b',tenantId:'alpha',title:'Alpha restricted',description:'second'},
  {id:'c',tenantId:'beta',title:'Beta confidential',description:'third'}
];
const stream = {Accept:'text/event-stream', Authorization:'Bearer alpha'};
const signals = encodeURIComponent(JSON.stringify({q:''}));
async function withServer(fn, opts={}) {
  let allowed = true;
  const server = createScopedFragmentServer({
    resolvePrincipal: req => allowed && req.headers.authorization === 'Bearer alpha' ? {id:'operator',tenantId:'alpha'} : null,
    listResources: () => rows,
    canReadResource: (principal,row) => principal.id==='operator' && row.id !== 'b',
    ...opts,
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  try { await fn('http://127.0.0.1:'+server.address().port,()=>{allowed=false}); }
  finally { server.closeAllConnections(); await new Promise(r=>server.close(r)); }
}
test('scoped HTML and SSE expose only server-authorized tenant rows', async()=>{
  await withServer(async base=>{
    for (const [path,headers] of [['/datastar', {Authorization:'Bearer alpha'}], ['/datastar?datastar='+signals,stream]]) {
      const r=await fetch(base+path,{headers});
      assert.equal(r.status,200);
      const body=await r.text();
      assert.match(body,/Alpha authorized/);
      assert.doesNotMatch(body,/Alpha restricted|Beta confidential/);
    }
    assert.equal((await fetch(base+'/datastar?tenantId=beta',{headers:stream})).status,400);
    assert.equal((await fetch(base+'/datastar?datastar='+encodeURIComponent('{"q":"","tenantId":"beta"}'),{headers:stream})).status,400);
    assert.equal((await fetch(base+'/datastar',{headers:{}})).status,403);
  });
});
test('continuous stream reauthorizes before each event and ends on revocation',async()=>{
  await withServer(async(base,revoke)=>{
    const r=await fetch(base+'/datastar/stream?datastar='+signals,{headers:stream});
    assert.equal(r.status,200);
    const reader=r.body.getReader();
    const first=await reader.read();
    assert.match(new TextDecoder().decode(first.value),/Alpha authorized/);
    revoke();
    const rest=await reader.read();
    assert.equal(rest.done,true);
  });
});
test('continuous stream terminates after a fixed event budget',async()=>{
  await withServer(async base=>{
    const r=await fetch(base+'/datastar/stream?datastar='+signals,{headers:stream});
    const body=await r.text();
    assert.equal((body.match(/event: datastar-patch-elements/g)||[]).length,3);
    assert.doesNotMatch(body,/Beta confidential|Alpha restricted/);
  });
});
test('disconnect and invalid authority fail closed',async()=>{
  await withServer(async base=>{
    const r=await fetch(base+'/datastar/stream?datastar='+signals,{headers:stream});
    const reader=r.body.getReader();
    await reader.read();
    await reader.cancel();
    assert.equal((await fetch(base+'/datastar/stream?datastar='+signals,{headers:{Accept:'text/event-stream'}})).status,403);
  });
  await withServer(async base=>{
    const r=await fetch(base+'/datastar',{headers:{Authorization:'Bearer alpha'}});
    assert.equal(r.status,403);
  },{resolvePrincipal:async()=>({id:'operator',tenantId:'alpha'})});
});

test('resource permission changes remove the row from subsequent snapshots', async()=>{
  let allowed=true;
  await withServer(async base=>{
    const response=await fetch(base+'/datastar/stream?datastar='+signals,{headers:stream});
    const reader=response.body.getReader();
    const first=await reader.read();
    assert.match(new TextDecoder().decode(first.value),/Alpha authorized/);
    allowed=false;
    const next=await reader.read();
    assert.equal(next.done,false);
    const patch=new TextDecoder().decode(next.value);
    assert.match(patch,/No matching resources/);
    assert.doesNotMatch(patch,/Alpha authorized|Alpha restricted|Beta confidential/);
    await reader.cancel();
  },{canReadResource:(_,row)=>allowed && row.id==='a'});
});

test('invalid resource source is denied before private output',async()=>{
  for(const listResources of [()=>Array(257).fill(rows[0]),()=>[rows[0],rows[0]],async()=>rows,()=>{throw new Error('secret')}]) {
    await withServer(async base=>{
      const r=await fetch(base+'/datastar',{headers:{Authorization:'Bearer alpha'}});
      assert.equal(r.status,403);
      assert.doesNotMatch(await r.text(),/Alpha|secret|resource-workspace/);
    },{listResources});
  }
});
