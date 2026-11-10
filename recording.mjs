import fs from 'node:fs';
import crypto from 'node:crypto';

export function createManifest(captureFile,{buildHashes,agentFiles=[]}={}){
 const file=captureFile+'.session.json';
 const state={schemaVersion:1,startedAt:new Date().toISOString(),captureFile,clock:'GetTickCount64 monotonic seconds',buildHashes,agentHashes:Object.fromEntries(agentFiles.map(p=>[p,crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex')])),status:'recording'};
 function update(fields){Object.assign(state,fields);fs.writeFileSync(file+'.tmp',JSON.stringify(state,null,2));fs.renameSync(file+'.tmp',file);}
 update({});return {file,update};
}
