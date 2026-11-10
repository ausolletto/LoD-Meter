// Optional, observational Castle stat sampling. No refresh/setter methods or
// gameplay writes are called. Rates come from the installed game's math helper.
function defenseValues(points,toRate){
 const keys=['generalPoints','bossPoints','meleePoints','rangedPoints'];
 for(const key of keys)if(!Number.isFinite(points[key]))throw Error('Non-finite Castle defense field');
 const generalRate=toRate(points.generalPoints),bossRate=toRate(points.bossPoints);
 for(const value of [generalRate,bossRate])if(!Number.isFinite(value)||value<0||value>1)throw Error('Unexpected native mitigation rate');
 return {kind:'defense',...points,generalRate,bossRate,bossCombinedRate:1-(1-generalRate)*(1-bossRate),basis:'CastleStatBonusManager._total; native PointsToMitigationRate; general × boss remaining-damage layers'};
}

function createDefenseSampler({classes,method,game,ap}){
 try{
  for(const key of ['CastleStatBonusManager','CastleBonus','CastleIncomingDamageMitigation'])if(!classes.has(key))throw Error('Missing '+key);
  const info=(cls,name)=>{const f=ap.field(classes.get(cls),Memory.allocUtf8String(name));if(f.isNull())throw Error('Missing '+cls+'.'+name);return f;};
  const valueSize=new NativeFunction(game.getExportByName('il2cpp_class_value_size'),'int',['pointer','pointer']);
  if(valueSize(classes.get('CastleBonus'),ptr(0))!==48)throw Error('CastleBonus layout changed');
  const zero=ap.offset(info('CastleBonus','hpFlat'));
  const fields={generalPoints:'dmgReducePctPoints',bossPoints:'bossDmgReducePctPoints',meleePoints:'meleeDmgReducePctPoints',rangedPoints:'rangedDmgReducePctPoints'};
  const offsets=Object.fromEntries(Object.entries(fields).map(([key,name])=>[key,ap.offset(info('CastleBonus',name))-zero]));
  for(const n of Object.values(offsets))if(n<0||n>44||n%4!==0)throw Error('Unexpected defense field offset');
  const managerOffset=ap.offset(info('CastleStatBonusManager','_total'));
  const instanceField=info('CastleStatBonusManager','<Instance>k__BackingField');
  const staticGet=new NativeFunction(game.getExportByName('il2cpp_field_static_get_value'),'void',['pointer','pointer']);
  const math=method('CastleIncomingDamageMitigation','PointsToMitigationRate',['System.Single']);
  if(!math.static)throw Error('Unexpected mitigation helper ABI');
  const rate=new NativeFunction(math.address,'float',['float','pointer']);
  const instance=Memory.alloc(Process.pointerSize);
  return {installed:true,sample(){
   ap.attach(ap.domain());staticGet(instanceField,instance);const manager=instance.readPointer();if(manager.isNull())return null;
   const data=manager.add(managerOffset),points=Object.fromEntries(Object.entries(offsets).map(([key,offset])=>[key,data.add(offset).readFloat()]));
   return defenseValues(points,value=>rate(value,math.m));
  }};
 }catch(e){return {installed:false,reason:String(e),sample(){return null;}};}
}
