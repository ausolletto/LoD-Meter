// Short observational smoke capture, isolated from an already-running viewer.
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import frida from 'frida';
import {Meter} from './engine.mjs';
const root=path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/,'$1'));
const catalog=JSON.parse(fs.readFileSync(new URL('./runtime-catalog.json',import.meta.url)));
const gameRoot=process.env.LOD_GAME_ROOT||'E:/SteamLibrary/steamapps/common/Legend of Defenders';
for(const [file,expected]of Object.entries(catalog.hashes))if(crypto.createHash('sha256').update(fs.readFileSync(path.join(gameRoot,file))).digest('hex')!==expected)throw Error('Game build changed: '+file);
const file=new URL('./benchmarks/live-smoke-'+Date.now()+'.ndjson',import.meta.url),meter=new Meter();let events=0,errors=[],script,status;
const session=await frida.attach('Legend of Defenders.exe');
try{
 script=await session.createScript(fs.readFileSync(new URL('./attribution-hooks.js',import.meta.url),'utf8')+'\n'+fs.readFileSync(new URL('./live-agent.js',import.meta.url),'utf8'));
 script.message.connect(m=>{if(m.type==='error'){errors.push(m.stack||m.description);return;}if(m.type!=='send'||m.payload.type!=='events')return;for(const e of m.payload.events){meter.ingest(e);events++;}fs.appendFileSync(file,m.payload.events.map(e=>JSON.stringify(e)).join('\n')+'\n');});
 await script.load();status=await script.exports.start();await new Promise(resolve=>setTimeout(resolve,5000));await script.exports.stop();
}finally{if(script)await script.unload();await session.detach();}
const report={status,events,errors,file:file.pathname,snapshot:meter.snapshot()};fs.writeFileSync(new URL('./benchmarks/live-smoke.json',import.meta.url),JSON.stringify(report,null,2));
console.log(JSON.stringify({status,events,errors,damage:report.snapshot.totalDamage,lost:report.snapshot.lostEvents,unattributed:report.snapshot.unattributedDamage},null,2));if(errors.length)process.exitCode=1;
