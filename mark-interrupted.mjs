import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {writeJsonAtomic} from './recording.mjs';

// The desktop supplies only the session it launched. This never signals a PID.
export function markInterrupted(file,sessionId,reason='Collector exited without a complete final manifest',forced=false){
  const state=JSON.parse(fs.readFileSync(file,'utf8'));
  if(state.schemaVersion!==2||state.sessionId!==sessionId)throw Error('Owned session manifest mismatch');
  if(!forced&&['completed','stopped_by_user','incomplete','fatal'].includes(state.status))return state;
  const next={...state,status:'incomplete',complete:false,error:reason,stoppedAt:new Date().toISOString()};
  writeJsonAtomic(file,next);
  if(state.journalFile&&path.dirname(path.resolve(state.journalFile))===path.dirname(path.resolve(file)))writeJsonAtomic(state.journalFile+'.session.json',next);
  return next;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  try{const forced=process.argv[4]==='--forced';console.log(JSON.stringify(markInterrupted(process.argv[2],process.argv[3],forced?'Desktop forcibly terminated its collector':undefined,forced)));}catch(error){console.error(error.message);process.exitCode=1;}
}
