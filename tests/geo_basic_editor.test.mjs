import test from 'node:test';
import assert from 'node:assert/strict';
import {exportGeoColors} from '../examples/geo-basic-editor.mjs';
test('only validated scoped geo colors are exported',()=>{
 const v={land:'#112233',water:'#445566',road:'#778899',point:'#aabbcc'};
 assert.equal(exportGeoColors(v),'.syn-root .syn-geo-shell.geo-custom, .syn-root.syn-geo-shell.geo-custom {\n  --syn-geo-land: #112233;\n  --syn-geo-water: #445566;\n  --syn-geo-road: #778899;\n  --syn-geo-point: #aabbcc;\n}');
 assert.throws(()=>exportGeoColors({...v,point:'#123; }'}));
 assert.throws(()=>exportGeoColors({...v,unexpected:'x'}));
});
