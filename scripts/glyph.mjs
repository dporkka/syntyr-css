#!/usr/bin/env node
// Source-checkout authoring CLI: no new consumer runtime or dependencies.
import {parseArgs} from 'node:util';
import {readFileSync} from 'node:fs';
import {generateGlyphFrames,buildGlyphExport} from '../examples/glyph-editor-model.mjs';
import {buildGlyphSheet,buildGlyphTSX,buildGlyphSVG,buildBrailleGIF} from '../examples/glyph-visual-model.mjs';
try{
 const {values:v}=parseArgs({options:Object.fromEntries(['family','pattern','columns','rows','count','seed','format','duration','label'].map(k=>[k,{type:'string'}]))});
 const opts=Object.fromEntries(Object.entries(v).filter(([k])=>['family','pattern','columns','rows','count','seed'].includes(k)).map(([k,x])=>[k,['columns','rows','count','seed'].includes(k)?Number(x):x]));
 const frames=generateGlyphFrames(opts);
 const input={frames,duration:v.duration===undefined?(frames.length===8?4000:2400):Number(v.duration),mode:v.label===undefined?'decorative':'status',label:v.label??''};
 const css=readFileSync(new URL('../dist/syntyr.ascii.css',import.meta.url),'utf8');
 const out=buildGlyphExport(input,css);
 const format=v.format??'json';
 if(format==='gif'){process.stdout.write(Buffer.from(buildBrailleGIF(input)));}
 else{
 const value=({json:()=>out.composition,html:()=>out.html,embed:()=>out.embed,css:()=>out.css,jsx:()=>out.react,tsx:()=>buildGlyphTSX(out),sheet:()=>buildGlyphSheet(input),svg:()=>buildGlyphSVG(input)})[format];
 if(!Object.hasOwn({json:1,html:1,embed:1,css:1,jsx:1,tsx:1,sheet:1,svg:1},format))throw new TypeError('Invalid format');
 process.stdout.write(value()+'\n');
 }
}catch(e){process.stderr.write('glyph: '+e.message+'\n');process.exitCode=1;}
