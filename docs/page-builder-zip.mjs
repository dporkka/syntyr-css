/* Editor-only ZIP packaging; published sites contain zero JavaScript. */
const encoder = new TextEncoder();
const PERMITTED = /^(?:index\.html|[a-z][a-z0-9-]{0,39}\/index\.html|syntyr\.all\.css|LICENSE|README\.txt|assets\/(?:(?:gallery-[a-z0-9-]+|syntyr-mark)\.svg|custom-[a-f0-9]{64}\.(?:png|jpg|webp)))$/;
const LIMIT = 32 * 1024 * 1024;
export const SITE_ZIP_MAX_ENTRIES = 256;
function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}
export function createStoredZip(entries, options) {
  return encodeZip(entries, options, name => PERMITTED.test(name));
}
function encodeZip(entries, {maxBytes = LIMIT, maxEntries = 128} = {}, permitted) {
  if (!Number.isInteger(maxEntries) || maxEntries < 1 || maxEntries > SITE_ZIP_MAX_ENTRIES ||
      !Array.isArray(entries) || !entries.length || entries.length > maxEntries)
    throw new Error("Invalid ZIP file count");
  if (!Number.isSafeInteger(maxBytes) || maxBytes < 1 || maxBytes > 0xffffffff)
    throw new Error("Invalid ZIP size limit");
  const names = new Set();
  const items = [];
  let total = 22;
  for (const entry of entries) {
    if (!entry || typeof entry.name !== "string" || !permitted(entry.name))
      throw new Error("Invalid static site file path");
    if (names.has(entry.name)) throw new Error("Duplicate ZIP file name");
    names.add(entry.name);
    const name = encoder.encode(entry.name);
    const data = typeof entry.content === "string" ? encoder.encode(entry.content) :
      entry.content instanceof Uint8Array ? entry.content : null;
    if (!data) throw new Error("Invalid ZIP file content");
    if (data.byteLength > 0xffffffff) throw new Error("ZIP file too large");
    total += 76 + 2 * name.length + data.length;
    if (total > maxBytes) throw new Error("Static site ZIP exceeds size limit");
    items.push({name, data, crc: crc32(data)});
  }
  const output = new Uint8Array(total);
  const view = new DataView(output.buffer);
  let offset = 0;
  const central = [];
  for (const item of items) {
    const start = offset;
    view.setUint32(offset, 0x04034b50, true);
    view.setUint16(offset + 4, 20, true);
    view.setUint16(offset + 6, 0x0800, true);
    view.setUint16(offset + 14, item.crc & 0xffff, true);
    view.setUint16(offset + 16, item.crc >>> 16, true);
    view.setUint32(offset + 18, item.data.length, true);
    view.setUint32(offset + 22, item.data.length, true);
    view.setUint16(offset + 26, item.name.length, true);
    output.set(item.name, offset + 30);
    output.set(item.data, offset + 30 + item.name.length);
    offset += 30 + item.name.length + item.data.length;
    central.push({start, ...item});
  }
  const directoryStart = offset;
  for (const item of central) {
    view.setUint32(offset, 0x02014b50, true);
    view.setUint16(offset + 4, 20, true);
    view.setUint16(offset + 6, 20, true);
    view.setUint16(offset + 8, 0x0800, true);
    view.setUint32(offset + 16, item.crc, true);
    view.setUint32(offset + 20, item.data.length, true);
    view.setUint32(offset + 24, item.data.length, true);
    view.setUint16(offset + 28, item.name.length, true);
    view.setUint32(offset + 42, item.start, true);
    output.set(item.name, offset + 46);
    offset += 46 + item.name.length;
  }
  const directoryLength = offset - directoryStart;
  view.setUint32(offset, 0x06054b50, true);
  view.setUint16(offset + 8, items.length, true);
  view.setUint16(offset + 10, items.length, true);
  view.setUint32(offset + 12, directoryLength, true);
  view.setUint32(offset + 16, directoryStart, true);
  return output;
}

const CONTAINER = 'FROM docker.io/library/caddy:2-alpine\nWORKDIR /srv\nCOPY public/ /srv/\nUSER 65532:65532\nENV XDG_CONFIG_HOME=/tmp XDG_DATA_HOME=/tmp\nEXPOSE 8080\nCMD ["sh", "-c", "exec caddy file-server --root /srv --listen :${PORT:-8080}"]\n';
const DEPLOY = new Map([
  ["heroku", ["Dockerfile", CONTAINER]],
  ["koyeb", ["Dockerfile", CONTAINER]],
  ["netlify", ["netlify.toml", '[build]\n  publish = "public"\n']],
  ["cloudflare-pages", ["public/404.html", '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Page not found</title></head><body><main><h1>Page not found</h1><p>The requested page could not be found.</p><p><a href="/">Return home</a></p></main></body></html>\n']],
  ["railway", ["Dockerfile", CONTAINER]],
  ["render", null],
  ["vercel", ["vercel.json", JSON.stringify({framework:null,buildCommand:"",installCommand:"",outputDirectory:"public"},null,2)+"\n"]],
  ["cloudflare-workers", ["wrangler.toml", 'name = "my-syntyr-site"\ncompatibility_date = "2026-11-28"\n[assets]\ndirectory = "./public"\nhtml_handling = "auto-trailing-slash"\nnot_found_handling = "none"\n']],
  ["docker", ["Dockerfile", CONTAINER]],
  ["coolify", ["Dockerfile", CONTAINER]],
  ["github-pages", [["public/.nojekyll", ""]]],
  ["fly-io", [["Dockerfile", CONTAINER], ["fly.toml", 'app = "replace-with-your-app-name"\n[http_service]\n  internal_port = 8080\n  force_https = true\n']]],
  ["digitalocean", null]
]);

// Only fixed, reviewed configuration is written outside public/. Imported
// projects cannot supply filenames or executable deployment configuration.
export function createDeploymentZip(entries, provider, options) {
  if (!DEPLOY.has(provider)) throw new Error("Unsupported deployment provider");
  if (!Array.isArray(entries) || entries.some(entry => !entry ||
      typeof entry.name !== "string" || !PERMITTED.test(entry.name)))
    throw new Error("Invalid static site file path");
  if (!entries.some(entry => entry.name === "index.html"))
    throw new Error("Static site must contain index.html");
  const readme = entries.find(entry => entry.name === "README.txt");
  const guidance = provider === "github-pages"
    ? "Publish the contents of public/ to the root of a dedicated publishing branch, including .nojekyll. Check base paths for project sites.\n"
    : provider === "fly-io"
      ? "Replace the example app name in fly.toml; create an app before running fly deploy.\n"
      : provider === "digitalocean"
        ? "In DigitalOcean App Platform, create a Static Site component with output directory public and no build command.\n"
        : "";
  const files = entries.map(entry => entry.name === "README.txt"
    ? {name:"README.txt",content:"Provider: "+provider+"\nPublish only public/; configuration belongs at the repository root.\nReview account settings and sample names before publishing.\n"+guidance+readme.content}
    : {name:"public/"+entry.name,content:entry.content});
  const config = DEPLOY.get(provider);
  const configs = !config ? [] : Array.isArray(config[0]) ? config : [config];
  for (const [name,content] of configs) files.push({name,content});
  return encodeZip(files, options, name => name === "README.txt" ||
    configs.some(([path]) => name === path) ||
    (name.startsWith("public/") && PERMITTED.test(name.slice(7))));
}
