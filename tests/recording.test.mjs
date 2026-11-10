import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createManifest} from '../recording.mjs';
test('recording metadata updates without overwriting raw capture',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lod-recording-'));try{const raw=path.join(dir,'capture.ndjson');fs.writeFileSync(raw,'preserved\n');const m=createManifest(raw,{buildHashes:{game:'hash'}});m.update({status:'stopped',capturedEvents:2});const s=JSON.parse(fs.readFileSync(m.file));assert.equal(s.status,'stopped');assert.equal(s.capturedEvents,2);assert.equal(s.buildHashes.game,'hash');assert.equal(fs.readFileSync(raw,'utf8'),'preserved\n');}finally{fs.rmSync(dir,{recursive:true,force:true});}
});
