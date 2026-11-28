import test from "node:test";
import assert from "node:assert/strict";
import {createDeploymentZip, createStoredZip} from "../docs/page-builder-zip.mjs";

const source = [
  {name:"index.html",content:"home"},
  {name:"about/index.html",content:"about"},
  {name:"syntyr.all.css",content:"css"},
  {name:"assets/gallery-horizon.svg",content:"<svg/>"},
  {name:"LICENSE",content:"MIT"},
  {name:"README.txt",content:"instructions"}
];
function unpack(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const decode = new TextDecoder();
  const result = new Map();
  for (let p=0;view.getUint32(p,true)===0x04034b50;) {
    const size=view.getUint32(p+18,true), len=view.getUint16(p+26,true);
    const name=decode.decode(bytes.slice(p+30,p+30+len));
    p+=30+len;
    result.set(name,decode.decode(bytes.slice(p,p+size)));
    p+=size;
  }
  return result;
}
test("all provider packages isolate reviewed static files from deployment configuration",()=>{
  const configs={heroku:"Dockerfile",koyeb:"Dockerfile",railway:"Dockerfile",netlify:"netlify.toml","cloudflare-pages":"public/404.html",render:null,vercel:"vercel.json","cloudflare-workers":"wrangler.toml",docker:"Dockerfile",coolify:"Dockerfile"};
  for(const [id,config] of Object.entries(configs)){
    const files=unpack(createDeploymentZip(source,id));
    for(const {name,content} of source.filter(x=>x.name!=="README.txt"))
      assert.equal(files.get("public/"+name),content,id);
    assert.ok(files.get("README.txt").includes(id));
    assert.ok(!files.has("public/README.txt"));
    if(config) assert.ok(files.get(config),id);
    assert.equal(files.size,source.length+Number(Boolean(config)));
  }
});
test("provider configuration is generated, never accepted from untrusted site entries",()=>{
  for(const name of ["Dockerfile","public/private/index.html","../.env","wrangler.toml","assets/evil.js"])
    assert.throws(()=>createDeploymentZip([...source,{name,content:"bad"}],"vercel"),/path/i);
  assert.throws(()=>createDeploymentZip(source,"__proto__"),/provider/i);
  assert.throws(()=>createDeploymentZip(source,"unknown"),/provider/i);
  assert.throws(()=>createStoredZip([{name:"Dockerfile",content:"bad"}]),/path/i);
  assert.throws(()=>createDeploymentZip(source,"vercel",{maxBytes:40}),/limit/i);
});

test("additional hosting targets keep provider metadata outside the public site",()=>{
  const gh=unpack(createDeploymentZip(source,"github-pages"));
  assert.equal(gh.get("public/.nojekyll"),"");
  assert.equal(gh.get("public/about/index.html"),"about");
  const fly=unpack(createDeploymentZip(source,"fly-io"));
  assert.ok(fly.get("Dockerfile").includes("COPY public/"));
  assert.ok(fly.get("fly.toml").includes("internal_port = 8080"));
  const digital=unpack(createDeploymentZip(source,"digitalocean"));
  assert.equal(digital.get("public/index.html"),"home");
  assert.ok(digital.get("README.txt").includes("App Platform"));
  assert.throws(()=>createDeploymentZip([...source,{name:"fly.toml",content:"bad"}],"fly-io"),/path/i);
  assert.throws(()=>createDeploymentZip([...source,{name:".nojekyll",content:"bad"}],"github-pages"),/path/i);
});

test("container packages use an explicit registry for Docker and Podman",()=>{
  for(const provider of ["heroku","koyeb","railway","docker","coolify","fly-io"]){
    assert.match(unpack(createDeploymentZip(source,provider)).get("Dockerfile"), /^FROM docker\.io\/library\/caddy:2-alpine\n/);
  }
});

test("Cloudflare Pages export includes an explicit non-SPA 404 document",()=>{
  const files=unpack(createDeploymentZip(source,"cloudflare-pages"));
  assert.match(files.get("public/404.html"), /Page not found/);
  assert.equal(files.get("public/about/index.html"),"about");
  assert.throws(()=>createDeploymentZip([...source,{name:"404.html",content:"untrusted"}],"cloudflare-pages"),/path/i);
});
