import fs from 'node:fs';import crypto from 'node:crypto';import frida from 'frida';
const db=JSON.parse(fs.readFileSync('research/native-catalog.json'));const dll='E:/SteamLibrary/steamapps/common/Legend of Defenders/GameAssembly.dll';
if(crypto.createHash('sha256').update(fs.readFileSync(dll)).digest('hex')!==db.hashes['GameAssembly.dll'])throw Error('Build mismatch');
const specs=[
 ['CastleIncomingDamageMitigation','PointsToMitigationRate',[[-20],[0],[50],[100],[200],[1000]]],
 ['CastleBase','CalculateManaRegenPerSecond',[[1000,0,0],[1000,50,1],[1000,-200,20],[1000,0,20]]],
 ['HeroStatSystem','ApplyCooldownReducePercentPoints',[[10,0],[10,50],[10,80],[10,150],[10,-20],[0,50]]],
 ['HeroStatSystem','CalculateDefenseDamageMultiplier',[[-100],[0],[1000],[3000]]],
 ['HeroStatSystem','CalculateCombinedDamageMultiplier',[[1000,0.5,0.1],[0,2,0],[0,-0.5,0],[1000,0.5,2]]],
 ['SummonTreasureDamageRuntime','ComputeAttackTimerProgress',[[1,0],[1,100],[1,-200],[-1,100]]],
 ['SummonTreasureDamageRuntime','ComputeCriticalDamage',[[100,1.5,20],[100,0.5,-200],[-100,2,0]]]
].map(([cls,name,cases])=>({cls,name,cases,rva:db.classes.find(c=>c.name===cls).methods.find(m=>m.name===name).rva}));
const session=await frida.attach('Legend of Defenders.exe');try{const s=await session.createScript(`rpc.exports.run=function(specs){const g=Process.getModuleByName('GameAssembly.dll');return specs.map(s=>{const f=new NativeFunction(g.base.add(s.rva),'float',[...s.cases[0].map(()=> 'float'),'pointer']);return {...s,results:s.cases.map(args=>f(...args,ptr(0)))};});}`);await s.load();const rows=await s.exports.run(specs);fs.writeFileSync('research/native-math-samples.json',JSON.stringify({buildHashes:db.hashes,mode:'stateless native math helper calls; no hooks or gameplay object arguments',rows},null,2));console.log(rows.map(r=>({name:r.name,results:r.results})));}finally{await session.detach();}
