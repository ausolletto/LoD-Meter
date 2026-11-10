// Independent offline validation; sources are never modified.
import fs from 'node:fs';import path from 'node:path';import readline from 'node:readline';import {pathToFileURL} from 'node:url';
import {replay} from '../../session.mjs';import {canonical} from '../../event-identity.mjs';import {compareJournalBytes} from '../../journal.mjs';import {ResearchAdapter} from './adapter.mjs';
async function* lines(file){const stream=fs.createReadStream(file),reader=readline.createInterface({input:stream,crlfDelay:Infinity});try{for await(const line of reader){if(line.length>4*1024*1024)throw Error('Evidence line limit');if(line.trim())yield JSON.parse(line);}}finally{reader.close();stream.destroy();}}
export async function analyze(folder,sessionId){
 if(!/^[0-9a-f-]{36}$/i.test(sessionId))throw Error('Session UUID required');const raw=path.join(folder,'capture-'+sessionId+'.ndjson'),journal=path.join(folder,'journal-'+sessionId+'.ndjson'),wire=path.join(folder,'research-wire-'+sessionId+'.ndjson');
 const r=await replay(raw),j=await replay(journal),same=compareJournalBytes(raw,journal).byteIdentical;const s=r.snapshot;let wireReplayEquivalent=false,wireError=null;
 const diagnostics={hpEvents:0,terminalFlags:0,preparedRelations:{},unknownCritReasons:{},lethalReasons:{},verifiedHpEnclosures:0,uncountedDeathMappingErrors:0,naCoverage:'unavailable'};
 for await(const e of lines(raw)){if(e.metric==='combat_death_mapping_failure')diagnostics.uncountedDeathMappingErrors++;if(e.kind==='damage'){diagnostics.hpEvents++;if(e.nativeCombat)diagnostics.terminalFlags++;if(e.combatProvenance){const p=e.combatProvenance;diagnostics.preparedRelations[p.preparedAgreement]=(diagnostics.preparedRelations[p.preparedAgreement]||0)+1;if(p.reason)diagnostics.unknownCritReasons[p.reason]=(diagnostics.unknownCritReasons[p.reason]||0)+1;}}if(e.kind==='death'&&e.killDiagnostic){const d=e.killDiagnostic;diagnostics.lethalReasons[d.reason]=(diagnostics.lethalReasons[d.reason]||0)+1;if(d.enclosingHpScopeId)diagnostics.verifiedHpEnclosures++;}}
 const rawRows=lines(raw)[Symbol.asyncIterator]();
 try{
  const fd=fs.openSync(wire,'r');try{const stat=fs.fstatSync(fd),last=Buffer.alloc(1);if(!stat.size||fs.readSync(fd,last,0,1,stat.size-1)!==1||last[0]!==10)throw Error('Unterminated native wire');}finally{fs.closeSync(fd);}
  const adapter=new ResearchAdapter(sessionId),ids=new Map();let sequence=0,first=true;
  for await(const m of lines(wire)){if(first){first=false;if(m.type!=='research-manifest'||m.sessionId!==sessionId||m.phase!=='combat-terminal-v1')throw Error('Combat wire manifest mismatch');continue;}if(m.type==='error'||m.payload?.type==='phase51-fatal')throw Error('Native wire records an agent failure');if(m.type!=='send'||m.payload?.type!=='events')continue;
   for(const e of adapter.transform(m.payload.events)){if(!ids.has(e.id))ids.set(e.id,++sequence);const normalized={...e,sourceEventId:e.id,id:sessionId+':'+e.id,sessionId,captureSequence:ids.get(e.id)},next=await rawRows.next();if(next.done||canonical(next.value)!==canonical(normalized))throw Error('Native wire differs from accepted recording');}
  }
  if(first||!(await rawRows.next()).done)throw Error('Native wire event count mismatch');wireReplayEquivalent=true;
 }catch(e){wireError=e.message;}finally{await rawRows.return?.();}
 const replayEquivalent=canonical(s)===canonical(j.snapshot),complete=same&&replayEquivalent&&wireReplayEquivalent&&s.capture?.complete===true&&s.capture.cleanupConfirmed===true&&s.capture.undeliveredEvents===0&&s.quality.complete===true;
 return {sessionId,complete,rawJournalByteIdentical:same,replayEquivalent,wireReplayEquivalent,wireError,events:r.events,rawSha256:r.sha256,damage:s.totalDamage,dps:s.dps,kills:s.totalKills,unknownKills:s.unattributedKills,critical:s.combat.coverage.total,diagnostics,capture:s.capture,productionEnabled:false,gameAttached:false};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){try{const [folder,sessionId,output]=process.argv.slice(2);if(!folder||!output)throw Error('Usage: analyze.mjs FOLDER SESSION_UUID NEW_REPORT_JSON');const r=await analyze(folder,sessionId);fs.writeFileSync(output,JSON.stringify(r,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify(r,null,2));if(!r.complete)process.exitCode=1;}catch(e){console.error(e.stack||e.message);process.exitCode=1;}}
