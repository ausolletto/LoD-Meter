// Original captures stay local; only exact normalized rewards and hash provenance are published.
import fs from 'node:fs';import crypto from 'node:crypto';import assert from 'node:assert/strict';
import {Meter} from '../../engine.mjs';import {replay} from '../../session.mjs';
const base=new URL('../../../research/reward-offline-replay-20261110/',import.meta.url),out=new URL('./',import.meta.url),results=[];
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const expected={'60s':{count:1549,totals:{gold:'157283059888',diamonds:'63',exp:'28228408'}},'120s':{count:3376,totals:{gold:'297082199440',diamonds:'105',exp:'60150012'}}};
for(const label of ['60s','120s']){
 const ledger=JSON.parse(fs.readFileSync(new URL(label+'.ledger.json',base))),origin=JSON.parse(fs.readFileSync(new URL('RESULT.json',base))).sessions.find(s=>s.label===label);
 const raw=new URL(label==='60s'?'../reward-controlled-60s-20261110/observer/diagnostic-13983f1a-07b2-4e7d-b460-78f2a108c149.ndjson':'../reward-boundary-120s-20261110/observer/diagnostic-c9ef3056-832b-40fa-8fb5-ea9d2bfdf434.ndjson',base);assert.equal(hash(fs.readFileSync(raw)),origin.traceSha256);
 const events=ledger.ledger.map(e=>({kind:'reward',id:e.sessionId+':'+e.resource+':'+e.occurrenceId,t:e.t,resource:e.resource,amount:e.amount,actual:true,awardId:e.occurrenceId,sessionId:e.sessionId,rewardSource:'unknown',sourceVerified:false}));
 for(const resource of ['gold','diamonds','exp']){events.unshift({kind:'capability',t:0,id:label+':start:'+resource,metric:'reward_'+resource,available:false});events.push({kind:'capability',t:ledger.end,id:label+':end:'+resource,metric:'reward_'+resource,available:false});}
 const file=new URL('../../samples/reward-'+label+'-accepted.ndjson',out),bytes=events.map(JSON.stringify).join('\n')+'\n';fs.writeFileSync(file,bytes);
 const m=new Meter();events.forEach(e=>m.ingest(e));const r=await replay(file);assert.deepEqual(r.snapshot,m.snapshot());assert.deepEqual(r.snapshot.rewardsExact,expected[label].totals);assert.equal(ledger.ledger.length,expected[label].count);assert.equal(r.snapshot.riftProfit.available,false);for(const row of r.snapshot.farming.rows)assert.equal(row.perMinute,null);
 results.push({label,originalTraceSha256:origin.traceSha256,normalizedSha256:hash(Buffer.from(bytes)),acceptedEvents:ledger.ledger.length,exactTotals:r.snapshot.rewardsExact,directEqualsReplay:true,riftProfitAvailable:false,productionHooksEnabled:false});
}
fs.writeFileSync(new URL('replay-results.json',out),JSON.stringify(results,null,2)+'\n');console.log(JSON.stringify(results,null,2));
