// Offline only. Never imports Frida or changes the source recording.
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {pathToFileURL} from 'node:url';
import {replay} from '../../session.mjs';import {canonical} from '../../event-identity.mjs';
import {ResearchAdapter} from './adapter.mjs';
import {ResearchAdapter as Phase52Adapter} from '../phase52/adapter.mjs';
import {GoldLedger} from '../phase52/ledger.mjs';
export async function analyze(folder,sessionId){
 if(!/^[0-9a-f-]{36}$/i.test(sessionId))throw Error('Session UUID required');
 const raw=path.join(folder,'capture-'+sessionId+'.ndjson'),journal=path.join(folder,'journal-'+sessionId+'.ndjson'),wire=path.join(folder,'research-wire-'+sessionId+'.ndjson');
 const bytes=fs.readFileSync(raw),journalBytes=fs.readFileSync(journal),r=await replay(raw),j=await replay(journal),s=r.snapshot;
 const records=bytes.toString('utf8').trim().split('\n').filter(Boolean).map(JSON.parse),evidenceRows=records.map(e=>e.nativeEvidence).filter(Boolean),unique=new Map();
 for(const row of evidenceRows){if(unique.has(row.occurrenceId)&&canonical(unique.get(row.occurrenceId))!==canonical(row))throw Error('Conflicting recorded native occurrence');unique.set(row.occurrenceId,row);}const evidence=[...unique.values()];
 const same=bytes.equals(journalBytes)&&canonical(s)===canonical(j.snapshot),wireBytes=fs.readFileSync(wire);
 let wireReplayEquivalent=false,wireError=null;
 try{
  if(wireBytes.at(-1)!==10)throw Error('Unterminated native wire');const wireRows=new TextDecoder('utf-8',{fatal:true}).decode(wireBytes).trim().split('\n').map(JSON.parse);
  if(wireRows[0]?.type!=='research-manifest'||wireRows[0].sessionId!==sessionId)throw Error('Wire session mismatch');
  const adapter=new (wireRows[0].phase==='phase52'?Phase52Adapter:ResearchAdapter)(sessionId),ids=new Map();let sequence=0,index=0;
  for(const message of wireRows){if(message.type==='error'||message.payload?.type==='phase51-fatal')throw Error('Native wire records an agent failure');if(message.type!=='send'||message.payload?.type!=='events')continue;
   for(const event of adapter.transform(message.payload.events)){if(!ids.has(event.id))ids.set(event.id,++sequence);const normalized={...event,sourceEventId:event.id,id:sessionId+':'+event.id,sessionId,captureSequence:ids.get(event.id)};if(canonical(normalized)!==canonical(records[index++]))throw Error('Native wire replay differs from capture');}
  }
  if(index!==records.length)throw Error('Native wire replay count mismatch');wireReplayEquivalent=true;
 }catch(error){wireError=error.message;}
 const complete=same&&wireReplayEquivalent&&s.capture?.complete===true&&s.capture.cleanupConfirmed===true&&s.capture.undeliveredEvents===0&&s.quality.complete===true;
 const awards=new Map(records.filter(e=>e.kind==='reward'&&e.resource==='gold').map(e=>[e.awardId,e])),paths=new Map();
 for(const row of evidence){const terminal=row.kind==='stackable'?'stackable-return':row.kind==='deferred'?'deferred-gold-setter':null;if(!terminal)continue;const award=awards.get(sessionId+':'+terminal+':'+row.occurrenceId);if(!award)continue;const caller=row.chain?.caller??'unknown',key=terminal+'/'+caller,g=paths.get(key)||{terminal,wrapperReturn:caller,commits:0,acceptedGold:0n};g.commits++;g.acceptedGold+=BigInt(award.amount);paths.set(key,g);}
 const observed={criticalKnownHits:s.telemetry.crit.knownHits,criticalHits:s.telemetry.crit.rows.reduce((n,x)=>n+x.critHits,0),goldAcceptedExact:s.telemetry.gold.observedExact,goldSources:s.telemetry.gold.sources,goldRecipients:s.telemetry.gold.heroes,duplicateNativeDeliveries:evidenceRows.length-evidence.length,cowHandled:evidence.filter(e=>e.kind==='cow'&&e.handled).length,cowFallback:evidence.filter(e=>e.kind==='cow'&&!e.handled).length,pendingCallbacks:evidence.filter(e=>e.kind==='pending').length,rejectedStackable:evidence.filter(e=>e.kind==='stackable'&&e.item==='1'&&e.accepted==='0').length};
 const ledger=new GoldLedger(sessionId);let ledgerRows=0;for(const e of records)if(e.metric==='phase52_gold_ledger'){ledger.ingest({...e,id:e.sourceEventId??e.id});ledgerRows++;}
 return {sessionId,status:complete?'capture-complete; semantic coverage still partial':'incomplete',complete,rawJournalByteIdentical:bytes.equals(journalBytes),replayEquivalent:canonical(s)===canonical(j.snapshot),wireReplayEquivalent,wireError,events:r.events,rawSha256:r.sha256,wireSha256:crypto.createHash('sha256').update(wireBytes).digest('hex'),damage:s.totalDamage,dps:s.dps,kills:s.totalKills,observed,acceptedGoldByPath:[...paths.values()].map(p=>({...p,acceptedGold:p.acceptedGold.toString()})),...(ledgerRows?{researchGold:ledger.snapshot()}:{}),unavailable:['crit routes other than the pinned normal call site','complete Gold income rates','per-hero Gold ownership','Cow stage-to-final-commit identity','deferred generation-time/source partitions'],productionEnabled:false,gameAttached:false};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){try{const [folder,sessionId,output]=process.argv.slice(2);if(!folder||!output)throw Error('Usage: analyze.mjs FOLDER SESSION_UUID NEW_REPORT_JSON');if(fs.existsSync(output))throw Error('Report exists; use a NEW output path');const result=await analyze(folder,sessionId);fs.writeFileSync(output,JSON.stringify(result,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify(result,null,2));if(!result.complete)process.exitCode=1;}catch(error){console.error(error.stack||error.message);process.exitCode=1;}}
