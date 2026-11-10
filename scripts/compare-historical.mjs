// Read-only regression comparison. No native binding is imported.
// Usage: node --expose-gc scripts/compare-historical.mjs BASELINE-APP/engine.mjs RECORDING1 RECORDING2
import fs from 'node:fs';import path from 'node:path';import readline from 'node:readline';import crypto from 'node:crypto';import assert from 'node:assert/strict';import {pathToFileURL} from 'node:url';
import {Meter as Current} from '../engine.mjs';import {replay} from '../session.mjs';
const [baseline,...files]=process.argv.slice(2);if(!baseline||files.length!==2)throw Error('Supply the installed baseline engine and both preserved recordings');
const {Meter:Installed}=await import(pathToFileURL(path.resolve(baseline)).href);
const expected=new Map([['7849bc26cd37d1ce179eaef79e39171a7f6534fbe396e4225d80987ff61565b3',1226639],['4e3d90c53cf7fa0654fc91db391c4c85353bc9a1dbdf063f497e3adb28a8ff25',1373708]]);
const keys=['totalDamage','duration','dps','totalKills','unattributedKills','killsPerMinute','unattributedDamage','unknownOwnershipDamage','roundingResidualDamage','units','mechanics','damageBreakdown','procReports','controlReports','hpRestored','mpRestored','quality'];
async function compare(file){
 const current=new Current(),installed=new Installed(),hash=crypto.createHash('sha256'),input=fs.createReadStream(file);input.on('data',chunk=>hash.update(chunk));let events=0;
 for await(const line of readline.createInterface({input,crlfDelay:Infinity})){if(!line.trim())continue;const e=JSON.parse(line);events++;assert.equal(current.ingest(e),installed.ingest(e),'Acceptance mismatch at '+events);}
 const a=current.snapshot(),b=installed.snapshot();for(const key of keys)assert.deepEqual(a[key],b[key],key);
 const sha256=hash.digest('hex');assert.equal(expected.get(sha256),events,'Historical input changed');
 return {file:path.basename(file),sha256,events,comparedFields:keys,totalDamage:a.totalDamage,duration:a.duration,dps:a.dps,kills:a.totalKills,fields:Object.fromEntries(keys.map(k=>[k,a[k]]))};
}
const results=[];
for(const file of files){
 const r=await compare(file);global.gc?.();const replayed=await replay(file);for(const key of keys)assert.deepEqual(replayed.snapshot[key],r.fields[key],'File replay '+key);assert.equal(replayed.events,r.events);delete r.fields;r.installedBaselineEqual=true;r.fileReplayEqual=true;results.push(r);global.gc?.();
}
assert.equal(results.reduce((n,r)=>n+r.events,0),2600347);
console.log(JSON.stringify({events:2600347,recordings:results,gameAttached:false},null,2));
