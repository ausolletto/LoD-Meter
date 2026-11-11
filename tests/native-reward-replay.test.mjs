import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import crypto from 'node:crypto';
import {Meter} from '../engine.mjs';import {replay} from '../session.mjs';
const provenance=JSON.parse(fs.readFileSync(new URL('../research/rift-profit/replay-results.json',import.meta.url)));
for(const p of provenance)test(p.label+' accepted native rewards retain precision and do not manufacture Rift profit',async()=>{
 const file=new URL('../samples/reward-'+p.label+'-accepted.ndjson',import.meta.url),bytes=fs.readFileSync(file);assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),p.normalizedSha256);
 const events=bytes.toString().trim().split('\n').map(JSON.parse),m=new Meter();events.forEach(e=>m.ingest(e));const a=await replay(file),b=await replay(file);assert.deepEqual(a,b);assert.deepEqual(a.snapshot,m.snapshot());assert.deepEqual(a.snapshot.rewardsExact,p.exactTotals);assert.equal(events.filter(e=>e.kind==='reward').length,p.acceptedEvents);assert.equal(a.snapshot.riftProfit.available,false);
 for(const e of events.filter(e=>e.kind==='reward'))assert.equal(m.ingest({...e,id:'wrapper:'+e.id}),false);
 assert.deepEqual(m.snapshot().rewardsExact,p.exactTotals);for(const row of a.snapshot.farming.rows)assert.equal(row.perMinute,null);
});
