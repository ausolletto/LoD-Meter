// Offline Windows package self-test child. Never imports Frida or capture.mjs.
import fs from 'node:fs';import path from 'node:path';
import {createManifest} from './recording.mjs';import {openJournal} from './journal.mjs';
if(process.argv[2]==='unrelated'){
  process.stdin.on('data',()=>process.exit(0));process.stdin.resume();console.log('fixture-ready');
}else if(process.argv[2]==='owned'){
  const sessionId=process.env.LOD_CAPTURE_SESSION_ID,dir=process.env.LOD_DATA_DIR;
  if(!sessionId||!dir)throw Error('Self-test session configuration missing');
  const file=path.join(dir,'capture-'+sessionId+'.ndjson'),manifest=createManifest(file,{sessionId}),writer=openJournal(file);
  writer.append([{kind:'damage',id:sessionId+':1',sessionId,captureSequence:1,t:0,actual:true,amount:100,basis:'synthetic desktop lifecycle test'}]);
  manifest.update({status:'recording',complete:false});console.log('fixture-ready');
  const timer=setInterval(()=>{
    if(!fs.existsSync(path.join(dir,'capture-stop-'+sessionId+'.request')))return;
    clearInterval(timer);writer.append([{kind:'capability',id:sessionId+':2',sessionId,captureSequence:2,t:10,metric:'capture',available:false}]);writer.close();
    manifest.update({status:'stopped_by_user',complete:true,capturedEvents:2,undeliveredEvents:0,cleanupConfirmed:true});
  },20);
}else throw Error('Only explicit package self-test modes are supported');
