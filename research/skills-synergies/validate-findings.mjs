import fs from 'node:fs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
const dir='research/skills-synergies/',cache=new Map();
const read=p=>{if(!cache.has(p))cache.set(p,JSON.parse(fs.readFileSync(p)));return cache.get(p);};
const matrix=read(dir+'SYNERGY_MATRIX.json'),heroes=read(dir+'HERO_SKILL_COMPATIBILITY.json'),gear=read(dir+'ORANGE_GEAR_INTERACTIONS.json'),config=read('research/config-tables.json').tables;
const schema=read(dir+'SCHEMA.json'),statuses=new Set(schema.statusEnum);
const checks=[];let pointers=0,ranges=0,nativeBytes=0;
function check(name,test){test();checks.push({name,passed:true});}
const ptr=(file,pointer)=>pointer.split('/').slice(1).reduce((v,k)=>v?.[k.replace(/~1/g,'/').replace(/~0/g,'~')],read(file));
const seenRefs=new Set(),functions=new Map();
function inspect(v){if(!v||typeof v!=='object')return;if(v.file&&v.jsonPointer){const key=v.file+'#'+v.jsonPointer+JSON.stringify(v.rangeRva||[]);if(!seenRefs.has(key)){seenRefs.add(key);const target=ptr(v.file,v.jsonPointer);assert.notEqual(target,undefined,key);pointers++;if(v.kind==='configuration'){assert(config[v.table]);if(v.rowId!==null)assert.equal(Number(target.Id??target.HeroId??target.BuffID),v.rowId,key);if(v.rowKey)for(const [k,val]of Object.entries(v.rowKey))assert.equal(target[k],val,key);}if(v.kind==='native-disassembly'){assert.equal(target.rva,v.functionRva,key);assert(target.instructions.some(i=>i.rva===v.rangeRva[0]),key+' start');assert(target.instructions.some(i=>i.rva===v.rangeRva[1]),key+' end');assert(parseInt(v.rangeRva[0])<=parseInt(v.rangeRva[1]),key);ranges++;functions.set(v.functionRva,target);}}}for(const val of Object.values(v))if(val&&typeof val==='object'){if(Array.isArray(val))val.forEach(inspect);else inspect(val);}}
check('All requested JSON documents parse; source pointers and native range endpoints resolve',()=>{[matrix,heroes,gear].forEach(inspect);});
check('Finding IDs are unique, statuses valid, and required evidence fields present',()=>{assert.equal(new Set(matrix.findings.map(f=>f.id)).size,matrix.findings.length);for(const f of matrix.findings){for(const k of schema.requiredFindingFields)assert(k in f,`${f.id}.${k}`);assert(statuses.has(f.status),f.id);assert(f.nativeFunctions.length>0,f.id);assert(f.sourceReferences.length>0,f.id);assert(f.activationRequirements.length>0,f.id);assert.equal(f.optimizer.dpsRank,null);}});
check('All nonblank character rows covered exactly once',()=>assert.deepEqual(heroes.heroes.map(h=>h.heroId).sort((a,b)=>a-b),config.CharactorConfig.filter(h=>/^\d+$/.test(h.HeroId)).map(h=>+h.HeroId).sort((a,b)=>a-b)));
check('Every skill maximum matches configuration, raw levels match source, and star operations are exact',()=>{for(const h of heroes.heroes)for(const s of h.skills){const rows=config.SkillConfig.filter(r=>r.GroupId===s.groupId);if(rows.length){assert.equal(s.maxConfiguredLevel,Math.max(...rows.map(r=>r.SkillLevel)));assert(rows.some(r=>+r.Id===s.maxConfiguredRowId));}for(const level of s.levels)assert.deepEqual(level.raw,ptr(level.sourceReferences[0].file,level.sourceReferences[0].jsonPointer));for(const op of s.upgradeOperations)assert.equal(ptr(op.sourceReferences[0].file,op.sourceReferences[0].jsonPointer).Star,op.star);}});
check('All linked special-effect groups and category/pool joins are represented',()=>{const expected=[...new Set(config.EquipAttributeConfig.filter(a=>!a.AttributeEffect).map(a=>+a.AttributeValueRange).filter(g=>config.OtherSkillConfig.some(r=>r.GroupId===g)))].sort((a,b)=>a-b);assert.deepEqual(gear.effects.map(e=>e.groupId),expected);for(const e of gear.effects)for(const item of e.equipmentCandidates){const row=config.EquipConfig.find(r=>+r.Id===item.equipmentId);assert(row);assert.equal(row.Type,item.category);assert(item.specialSkillPoolGroups.some(g=>e.attributeRows.some(a=>a.poolGroupId===g)));}});
check('Every mapped main/substat attribute belongs to its equipment pool',()=>{for(const h of heroes.heroes)for(const eq of h.equipmentStatPools.equipmentCandidates){const row=config.EquipConfig.find(r=>+r.Id===eq.equipmentId);for(const [ids,key]of [[eq.mainAttributeIds,'Attribute'],[eq.substatAttributeIds,'EntryPool']])for(const id of ids){const a=config.EquipAttributeConfig.find(a=>+a.Id===id);assert(a&&String(row[key]).split(',').map(Number).includes(a.GroupID));}}});
check('Combination references resolve; no numerical DPS rank emitted',()=>{for(const c of matrix.combinations){assert(statuses.has(c.status));for(const id of c.findingIds)assert(matrix.findings.some(f=>f.id===id));assert.equal(c.predictedDps,null);assert.equal(c.priorityIsNotDpsRanking,true);}});
check('Numerical IDs resolve in their declared namespaces',()=>{const sets={runtimeBuffIds:new Set([10180101,10180102,10180103]),summonIds:new Set(config.SummonerConfig.map(r=>+r.Id)),heroIds:new Set(config.CharactorConfig.map(r=>+r.HeroId)),skillGroups:new Set(config.SkillConfig.map(r=>r.GroupId)),otherSkillGroups:new Set(config.OtherSkillConfig.map(r=>r.GroupId)),buffIds:new Set(config.BuffConfig.map(r=>+r.BuffID)),equipAttributeIds:new Set(config.EquipAttributeConfig.map(r=>+r.Id)),talentNodeIds:new Set(config.TalentNodeConfig.map(r=>+r.Id))};for(const f of matrix.findings)for(const [key,ids]of Object.entries(f.gameIds)){assert(sets[key],key);for(const id of ids)assert(Number.isInteger(id)&&sets[key].has(id),f.id+' '+key+':'+id);}});
check('Every referenced native instruction still matches the same on-disk build',()=>{const b=fs.readFileSync(read(dir+'native-offline.json').binaryPath);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),matrix.build.hashes['GameAssembly.dll']);const pe=b.readUInt32LE(60),ss=pe+24+b.readUInt16LE(pe+20),sections=[];for(let j=0;j<b.readUInt16LE(pe+6);j++){const p=ss+j*40;sections.push({r:b.readUInt32LE(p+12),o:b.readUInt32LE(p+20),n:b.readUInt32LE(p+16)});}for(const f of functions.values())for(const i of f.instructions){const r=parseInt(i.rva),s=sections.find(s=>r>=s.r&&r<s.r+s.n);assert(s,i.rva);const p=s.o+r-s.r;assert(b.subarray(p,p+i.bytes.length).equals(Buffer.from(i.bytes)),i.rva+' byte mismatch');nativeBytes+=i.bytes.length;}});
check('Scoped metadata tokens resolve to the recorded native function pointers',()=>{
 const symbols=read(dir+'targeted-symbols.json'),binary=fs.readFileSync(symbols.binaryPath),metadata=fs.readFileSync(symbols.metadataPath);
 assert.equal(crypto.createHash('sha256').update(metadata).digest('hex'),symbols.metadataSha256);
 const pe=binary.readUInt32LE(60),imageBase=binary.readBigUInt64LE(pe+24+24);
 for(const c of symbols.classes)for(const m of c.methods){
  assert.equal(metadata.readUInt32LE(m.metadataDefinitionFileOffset+symbols.layout.methodTokenOffset),Number(m.metadataToken));
  assert.equal(Number(binary.readBigUInt64LE(m.nativePointerFileOffset)-imageBase),Number(m.rva));
 }
 for(const f of functions.values())if(f.symbolReference)assert.equal(ptr(f.symbolReference.file,f.symbolReference.jsonPointer).rva,f.rva);
 const grant=functions.get('0xa1c7f0');
 for(const id of [10180101,10180102,10180103])assert(grant.instructions.some(i=>i.constant?.text===String(id)),'runtime buff ID literal '+id);
});
check('Catalog finding joins and native references match the finalized matrix',()=>{
 for(const e of gear.effects){
  const related=matrix.findings.filter(f=>f.gameIds.otherSkillGroups?.includes(e.groupId));
  assert.deepEqual(e.findingIds,related.map(f=>f.id));
  assert.deepEqual(e.nativeFunctions,related.flatMap(f=>f.nativeFunctions));
  for(const conflict of related.flatMap(f=>f.knownConflicts))assert(e.knownConflicts.includes(conflict));
 }
 for(const h of heroes.heroes)for(const s of h.skills){
  const related=matrix.findings.filter(f=>f.gameIds.skillGroups?.includes(s.groupId));
  assert.deepEqual(s.activationRequirements.nativeRequirementsFindingIds,related.map(f=>f.id));
  assert.deepEqual(s.nativeFunctions,related.flatMap(f=>f.nativeFunctions));
 }
});
const result={schemaVersion:1,status:'Confirmed',scope:'Artifact consistency and source/binary identity; not live behavioral validation.',checks,summary:{checks:checks.length,sourcePointers:pointers,nativeRanges:ranges,uniqueNativeFunctions:functions.size,nativeBytesCompared:nativeBytes,heroes:heroes.heroes.length,skillEntries:heroes.heroes.reduce((n,h)=>n+h.skills.length,0),gearEffects:gear.effects.length,findings:matrix.findings.length,combinations:matrix.combinations.length},liveExperimentsExecuted:0};
fs.writeFileSync(dir+'validation.json',JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result.summary));
