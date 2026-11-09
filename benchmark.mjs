import fs from 'node:fs';
import assert from 'node:assert/strict';
import {replay} from './session.mjs';
import {Meter} from './engine.mjs';
const baseline=JSON.parse(fs.readFileSync(new URL('./benchmarks/original-capture.json',import.meta.url)));
const prefix=new Meter();let first=null;
const captureFile=process.argv[2]||baseline.file;
if(!fs.existsSync(captureFile))throw Error('Full capture is stored locally, not in GitHub. Run npm run benchmark -- "path/to/'+baseline.file+'". See captures/manifest.json.');
const result=await replay(captureFile,{onEvent(e){first??=e.t;if(e.t<=first+325.3)prefix.ingest(e);}});
assert.equal(result.sha256,baseline.sha256,'Capture bytes changed');
for(const key of ['totalDamage','duration','totalKills','unattributedKills','lostEvents'])assert.equal(result.snapshot[key],baseline.snapshot[key],key);
for(const old of baseline.snapshot.units){const unit=result.snapshot.units.find(u=>u.id===old.id);for(const k of ['damage','hits','critHits','critKnownHits','dps','kills'])assert.equal(unit[k],old[k],`${old.id}.${k}`);}
const p=prefix.snapshot();assert.ok(Math.abs(p.totalDamage/1e9-491.1)<0.05,'user benchmark total');assert.ok(Math.abs(p.unattributedDamage/1e9-18.7)<0.05,'user benchmark unknown');
for(const [id,billions]of [['1014',107.5],['1010',105.4],['1031',72],['6002',54.7],['1012',49.2]])assert.ok(Math.abs(p.units.find(u=>u.id===id).damage/1e9-billions)<0.05,'user benchmark '+id);
console.log(JSON.stringify({passed:true,sha256:result.sha256,events:result.events,accepted:result.accepted,duration:result.snapshot.duration,totalDamage:result.snapshot.totalDamage,unattributedDamage:result.snapshot.unattributedDamage,critKnownHits:result.snapshot.quality.critKnownHits,hpRestored:result.snapshot.hpRestored,mpRestored:result.snapshot.mpRestored,userBenchmark:{duration:p.duration,totalDamage:p.totalDamage,unattributedDamage:p.unattributedDamage}},null,2));
