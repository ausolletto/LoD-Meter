// Offline generation only. Inputs: hash-matched disk-only evidence directory.
import fs from 'node:fs';import crypto from 'node:crypto';
const dir=process.argv[2];if(!dir)throw Error('Disk-only evidence directory required');
const read=f=>JSON.parse(fs.readFileSync(dir+'/'+f));
const base=JSON.parse(fs.readFileSync(new URL('../phase51/native-contract.json',import.meta.url))),symbols=read('symbols-cow.json'),binary=fs.readFileSync(symbols.binaryPath);
if(crypto.createHash('sha256').update(binary).digest('hex')!==base.hashes['GameAssembly.dll'])throw Error('DLL hash mismatch');
if(crypto.createHash('sha256').update(fs.readFileSync(symbols.metadataPath)).digest('hex')!==base.hashes['Legend of Defenders_Data/il2cpp_data/Metadata/global-metadata.dat'])throw Error('Metadata hash mismatch');
const pe=binary.readUInt32LE(60),start=pe+24+binary.readUInt16LE(pe+20),sections=[];
for(let j=0;j<binary.readUInt16LE(pe+6);j++){const p=start+j*40;sections.push({r:binary.readUInt32LE(p+12),o:binary.readUInt32LE(p+20),n:binary.readUInt32LE(p+16)});}
const bytes=(rva,n)=>{const r=Number(rva),s=sections.find(s=>r>=s.r&&r+n<=s.r+s.n);if(!s)throw Error('Unmapped RVA');return [...binary.subarray(s.o+r-s.r,s.o+r-s.r+n)];};
const specs=[
 ['AutoGainManager','AddToWarehouse','0x672860',true,'System.Int64',['System.String','System.Int64']],
 ['TowerAutoGoldRunner','GrantOnUnifiedCycle','0x71a130',false,'System.Boolean',[]],
 ['DemoDiamondLimit','AllowedGain','0x67bbe0',true,'System.Int64',['System.String','System.Int64','System.Int64']],
 ['HeroStatSystem','ApplyNormalAttackDamageFromProjectile','0x540560',false,'System.Void',['Projectile2D','IDamageable','System.Single','HeroUnit']],
 ['HeroEquipStatResolver','CollectOnHitRestorePieces','0x5319b0',false,'System.Collections.Generic.List<HeroEquipStatResolver.OnHitRestorePiece>',[]],
 ['WeaponSkillSimpleStatRuntime','TryGetEquippedAtSlot','0x9abcb0',true,'System.Boolean',['HeroUnit','System.Int32','EquipmentInstanceData&']],
 ['WaveSpawner','RecordCowStageIncome','0x5f2130',false,'System.Int32',['System.String','System.Int32']],
 ['CowStageData','TryBeginRewardRun','0x5fbf80',false,'System.Boolean',[]],
 ['CowStageData','TryRecordCredited','0x5fc080',false,'System.Boolean',['System.String','System.Int64']],
 ['CowStageData','CommitRewardRun','0x5fbe50',false,'System.Void',[]],
 ['CowStageData','TryRollbackCreditedRewards','0x5fc170',false,'System.Boolean',['WarehouseData']]
];
const methods=specs.map(([className,name,rva,isStatic,returns,parameters])=>({className,name,rva,isStatic,returns,parameters,prefix:bytes(rva,16)}));
const rawHooks=[['@setBalance','0x1d63090'],['@removeBalance','0x1d1d8b0'],['@getBalance','0x1d62ee0'],['@pieceAdd','0x4430']].map(([name,rva])=>({name,rva,prefix:bytes(rva,32),signature:name==='@pieceAdd'?'void(List<OnHitRestorePiece>*, OnHitRestorePiece*, MethodInfo*)':name==='@setBalance'?'void(Dictionary<String,Int64>*, String*, Int64, MethodInfo*)':name==='@getBalance'?'Int64(Dictionary<String,Int64>*, String*, MethodInfo*)':'Boolean(Dictionary<String,Int64>*, String*, MethodInfo*)',scope:'Only pinned return sites and active synchronous research frames; never global balance monitoring'}));
const pinned=new Map();const add=(rva,b)=>b.forEach((v,i)=>{const a=Number(rva)+i;if(pinned.has(a)&&pinned.get(a)!==v)throw Error('Conflicting guard');if(bytes(a,1)[0]!==v)throw Error('Evidence byte mismatch');pinned.set(a,v);});
for(const g of base.guards)add(g.rva,g.bytes);
for(const f of ['native-disk.json','clamp-disk.json','cow-disk.json','cow-data-disk.json'])for(const m of read(f).methods)if(methods.some(s=>s.rva===m.rva))for(const i of m.instructions)add(i.rva,i.bytes);
for(const h of rawHooks)add(h.rva,h.prefix);
const guards=[];for(const [a,b] of [...pinned].sort(([a],[b])=>a-b)){const last=guards.at(-1);if(last&&Number(last.rva)+last.bytes.length===a&&last.bytes.length<64)last.bytes.push(b);else guards.push({rva:'0x'+a.toString(16),bytes:[b]});}
const contract={...base,schema:2,phase52:true,productionEnabled:false,methods:[...base.methods,...methods],rawHooks,guards,fields:[...base.fields,{className:'HeroStatSystem',name:'_hu',offset:112,type:'HeroUnit'},{className:'HeroStatSystem',name:'_equipResolver',offset:136,type:'HeroEquipStatResolver'},{className:'HeroEquipStatResolver',name:'_hu',offset:48,type:'HeroUnit'},{className:'CowStageData',name:'rewardRunActive',offset:40,type:'System.Boolean'}],coverage:'All source coverage remains partial until separate live validation; no production observers'};
fs.writeFileSync(new URL('native-contract.json',import.meta.url),JSON.stringify(contract,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({methods:contract.methods.length,rawHooks:rawHooks.length,guardRanges:guards.length,attachment:false}));
