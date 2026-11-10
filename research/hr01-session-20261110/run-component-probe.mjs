import fs from 'node:fs';
import crypto from 'node:crypto';
import frida from 'frida';
const dir=new URL('./',import.meta.url),read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const outputName=process.argv.find(x=>x.startsWith('--output='))?.slice(9)||'component-probe.json';if(!/^[a-z0-9-]+\.json$/.test(outputName))throw Error('Output must be a JSON basename in this session directory');
const hashes=read('runtime-catalog.json').hashes;
for(const [p,h]of Object.entries(hashes))if(crypto.createHash('sha256').update(fs.readFileSync('E:/SteamLibrary/steamapps/common/Legend of Defenders/'+p)).digest('hex')!==h)throw Error('Build mismatch');
let src=fs.readFileSync('live-agent.js','utf8');src=src.slice(0,src.indexOf("heroClass=classes.get('HeroUnit')"));
src=src.replace("'CastleBase','CastleRestoreSource'","'Component','GameObject','SummonUnit','CombatSummonController','ElementalSummonSpawnUtility','SummonerStatResolver','HeroBase','HeroStatSystem','HeroEquipStatResolver','CastleBase','CastleRestoreSource'");
src=src.replace("wanted.has(name)&&ap.namespace(c).readUtf8String()===''","wanted.has(name)&&(ap.namespace(c).readUtf8String()===''||(['Component','GameObject'].includes(name)&&ap.namespace(c).readUtf8String()==='UnityEngine'))");
const discovery=process.argv.includes('--discover');src='const PROBE_DISCOVERY='+discovery+';\n'+src;
src+='return installComponentProbe();}\nrpc.exports={start};\n'+fs.readFileSync(new URL('component-probe-agent.js',dir),'utf8');
const session=await frida.attach('Legend of Defenders.exe');let script;const errors=[];
try{script=await session.createScript(src);script.message.connect(m=>{if(m.type==='error')errors.push(m.stack||m.description);});await script.load();const setup=await script.exports.start();console.log(JSON.stringify({ready:true,setup}));if(discovery){fs.writeFileSync(new URL('unity-component-metadata.json',dir),JSON.stringify({buildHashes:hashes,...setup},null,2));}else{await new Promise(r=>setTimeout(r,20000));await script.exports.stop();const result=await script.exports.result();const output={at:new Date().toISOString(),buildHashes:hashes,setup,...result,scriptErrors:errors};fs.writeFileSync(new URL(outputName,dir),JSON.stringify(output,null,2));console.log(JSON.stringify({rows:result.rows.length,errors:result.errors,scriptErrors:errors,samples:result.rows.filter(e=>e.kind==='component-sample').map(e=>({stage:e.stage,id:e.summon.summonId,own:e.components.own.map(c=>c.type),hero:e.components.heroStatSystem,resolver:e.components.equipmentResolver,positiveControls:e.components.positiveControls}))}));}}finally{if(script)await script.unload().catch(()=>{});await session.detach();}
