import {finalizeCombat} from './combat-analysis.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {invalidateTelemetry} from './telemetry.mjs';
import {diagnostics} from './diagnostics.mjs';

export function writeJsonAtomic(file,state){
  const temporary=file+'.'+crypto.randomUUID()+'.tmp';
  const fd=fs.openSync(temporary,'wx');
  try{fs.writeFileSync(fd,JSON.stringify(state,null,2)+'\n');fs.fsyncSync(fd);}finally{fs.closeSync(fd);}
  fs.renameSync(temporary,file);
}
export function createManifest(captureFile,{buildHashes,agentFiles=[],sessionId=crypto.randomUUID(),journalFile=null}={}){
  const file=captureFile+'.session.json';
  if(fs.existsSync(file)||journalFile&&fs.existsSync(journalFile+'.session.json'))throw Error('Session manifest exists; choose a new recording');
  const state={schemaVersion:2,sessionId,collectorPid:process.pid,startedAt:new Date().toISOString(),captureFile,journalFile,clock:'GetTickCount64 monotonic seconds',buildHashes,agentHashes:Object.fromEntries(agentFiles.map(p=>[p,crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex')])),status:'starting',complete:false,error:null};
  function update(fields){Object.assign(state,fields);writeJsonAtomic(file,state);if(journalFile)writeJsonAtomic(journalFile+'.session.json',state);}
  const initial=target=>{const fd=fs.openSync(target,'wx');try{fs.writeFileSync(fd,JSON.stringify(state,null,2)+'\n');fs.fsyncSync(fd);}finally{fs.closeSync(fd);}};
  initial(file);if(journalFile)initial(journalFile+'.session.json');return {file,state,update};
}
export function recordingSnapshot(snapshot,file,explicitError=null,identity=null){
  const name=file instanceof URL?fileURLToPath(file):file;
  let manifest=null,error=explicitError;
  try{if(fs.existsSync(name+'.session.json'))manifest=JSON.parse(fs.readFileSync(name+'.session.json','utf8'));}catch{error??='Unreadable session manifest';}
  try{if(fs.existsSync(name+'.integrity.json'))error??=JSON.parse(fs.readFileSync(name+'.integrity.json','utf8')).error||'Incomplete journal';}catch{error??='Unreadable journal integrity report';}
  if(manifest&&manifest.schemaVersion<2&&(manifest.error||['error','fatal','incomplete'].includes(manifest.status)))error??=manifest.error||'Historical capture reported failure';
  if(identity?.strict&&!manifest)error??='Session manifest missing; completeness cannot be established';
  if(manifest?.schemaVersion>=2){
    if(identity&&manifest.sessionId&&identity.sessionId&&identity.sessionId!==manifest.sessionId)error??='Manifest session identity mismatch';
    if(identity&&manifest.complete===true&&(!Number.isSafeInteger(manifest.capturedEvents)||manifest.capturedEvents!==identity.lastSequence))error??='Final manifest event count mismatch';
    const complete=manifest.complete===true&&['completed','stopped_by_user'].includes(manifest.status)&&!error;
    snapshot.capture={sessionId:manifest.sessionId,status:manifest.status,complete,error:error??manifest.error??null,recovery:manifest.recovery??null,capturedEvents:manifest.capturedEvents??null,deliveredEvents:manifest.deliveredEvents??null,undeliveredEvents:manifest.undeliveredEvents??null,cleanupConfirmed:manifest.cleanupConfirmed??null};
    if(!complete)invalidateCompleteness(snapshot);
  }else if(error){snapshot.capture={status:'incomplete',complete:false,error};invalidateCompleteness(snapshot);}
  snapshot.diagnostics=diagnostics(snapshot);return finalizeCombat(snapshot);
}

function invalidateCompleteness(snapshot){
  invalidateTelemetry(snapshot);
  snapshot.quality={...snapshot.quality,complete:false};
  const invalidate=row=>{
    const copy={...row,available:false};
    for(const key of ['grossDiamonds','diamondsSpent','riftCost','otherSpending','netDiamonds','missionNetBeforeOtherSpending','netPerMinute','netPerHour','completedMissions','averageCompletionSeconds','averageNetPerMission','bossDps','castleSurvived'])if(key in copy)copy[key]=null;
    return copy;
  };
  if(snapshot.riftProfit){const p=snapshot.riftProfit;snapshot.riftProfit={...invalidate(p),bestBossId:null,rows:p.rows.map(invalidate),bosses:p.bosses.map(invalidate),formations:p.formations.map(invalidate),longTerm:{...p.longTerm,available:false,netPerMinute:null,netPerHour:null}};}
}
