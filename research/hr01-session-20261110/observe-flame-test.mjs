import fs from 'node:fs';
import crypto from 'node:crypto';
import frida from 'frida';
const dir=new URL('./',import.meta.url),stateFile=new URL('flame-observer-status.json',dir);
if(fs.existsSync(stateFile)){const old=JSON.parse(fs.readFileSync(stateFile));if(old.status==='running'){try{process.kill(old.pid,0);throw Error('This session already has a flame observer');}catch(e){if(e.code!=='ESRCH')throw e;}}}
const hashes=JSON.parse(fs.readFileSync('runtime-catalog.json')).hashes;
for(const[p,h]of Object.entries(hashes))if(crypto.createHash('sha256').update(fs.readFileSync('E:/SteamLibrary/steamapps/common/Legend of Defenders/'+p)).digest('hex')!==h)throw Error('Build mismatch');
let src=fs.readFileSync('live-agent.js','utf8');src=src.slice(0,src.indexOf("heroClass=classes.get('HeroUnit')"));
src=src.replace("'CastleBase','CastleRestoreSource'","'TreasureManager','WaveSpawner','TreasureSkillFireGem30000031','Component','GameObject','SummonUnit','CombatSummonController','ElementalSummonSpawnUtility','SummonerStatResolver','HeroBase','HeroStatSystem','HeroEquipStatResolver','CastleBase','CastleRestoreSource'");
src=src.replace("wanted.has(name)&&ap.namespace(c).readUtf8String()===''","wanted.has(name)&&(ap.namespace(c).readUtf8String()===''||(['Component','GameObject'].includes(name)&&ap.namespace(c).readUtf8String()==='UnityEngine'))");
src='const PROBE_DISCOVERY=false;\n'+src+'return installComponentProbe();}\nrpc.exports={start};\n'+fs.readFileSync(new URL('component-probe-agent.js',dir),'utf8');
const startedAt=new Date().toISOString(),captureName='flame-test-'+startedAt.replace(/[:.]/g,'-')+'.ndjson';
const state={taskId:'HR01',status:'starting',pid:process.pid,startedAt,autoStopAt:new Date(Date.now()+20*60*1000).toISOString(),captureFile:'research/hr01-session-20261110/'+captureName,sourceSha256:crypto.createHash('sha256').update(src).digest('hex'),buildHashes:hashes,events:0,errors:[]};
const save=()=>fs.writeFileSync(stateFile,JSON.stringify(state,null,2));save();
const stopFile=new URL('flame-observer-'+process.pid+'.stop',dir);
const session=await frida.attach('Legend of Defenders.exe');let script,stop=false;
process.once('SIGTERM',()=>{stop=true;});process.once('SIGINT',()=>{stop=true;});session.detached.connect(()=>{stop=true;});
async function drain(){const r=await script.exports.drain();state.errors=[...new Set([...state.errors,...r.errors])];if(r.rows.length){fs.appendFileSync(new URL(captureName,dir),r.rows.map(e=>JSON.stringify(e)).join('\n')+'\n');state.events+=r.rows.length;state.lastEventAt=r.rows.at(-1).at;}save();}
try{script=await session.createScript(src);script.message.connect(m=>{if(m.type==='error'){state.errors.push(m.stack||m.description);save();}});await script.load();state.setup=await script.exports.start();state.status='running';state.stopFile=stopFile.pathname;save();console.log(JSON.stringify({ready:true,pid:process.pid,captureFile:state.captureFile}));const deadline=Date.now()+20*60*1000;while(!stop&&Date.now()<deadline&&!fs.existsSync(stopFile)){await new Promise(r=>setTimeout(r,750));await drain();}await script.exports.stop();await drain();state.status='stopped';state.stoppedAt=new Date().toISOString();save();}catch(e){state.status='error';state.errors.push(String(e));save();throw e;}finally{if(script)await script.unload().catch(()=>{});await session.detach().catch(()=>{});}
