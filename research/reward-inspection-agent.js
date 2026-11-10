'use strict';
// Metadata APIs and code reads only. No Interceptor, reward calls or game-field writes.
rpc.exports={
 identity(){const g=Process.getModuleByName('GameAssembly.dll');return {path:g.path,size:g.size};},
 inspect(){
  if(Process.pointerSize!==8||Process.platform!=='windows')throw Error('Windows x64 required');
  const g=Process.getModuleByName('GameAssembly.dll');
  const api=(name,result,args)=>new NativeFunction(g.getExportByName('il2cpp_'+name),result,args);
  const ap={domain:api('domain_get','pointer',[]),attach:api('thread_attach','pointer',['pointer']),assemblies:api('domain_get_assemblies','pointer',['pointer','pointer']),image:api('assembly_get_image','pointer',['pointer']),count:api('image_get_class_count','uint64',['pointer']),klass:api('image_get_class','pointer',['pointer','uint']),name:api('class_get_name','pointer',['pointer']),namespace:api('class_get_namespace','pointer',['pointer']),methods:api('class_get_methods','pointer',['pointer','pointer']),methodName:api('method_get_name','pointer',['pointer']),paramCount:api('method_get_param_count','uint',['pointer']),param:api('method_get_param','pointer',['pointer','uint']),paramName:api('method_get_param_name','pointer',['pointer','uint']),returnType:api('method_get_return_type','pointer',['pointer']),typeName:api('type_get_name','pointer',['pointer']),free:api('free','void',['pointer']),flags:api('method_get_flags','uint',['pointer','pointer']),fields:api('class_get_fields','pointer',['pointer','pointer']),fieldName:api('field_get_name','pointer',['pointer']),fieldType:api('field_get_type','pointer',['pointer']),fieldOffset:api('field_get_offset','int',['pointer'])};
  const type=t=>{const p=ap.typeName(t);try{return p.readUtf8String();}finally{ap.free(p);}};
  const inside=p=>p.compare(g.base)>=0&&p.compare(g.base.add(g.size))<0;
  const methods=[],classes=[],issues=[];let scannedClasses=0;
  const domain=ap.domain();ap.attach(domain);const length=Memory.alloc(8);length.writeU64(0);
  const assemblies=ap.assemblies(domain,length),assemblyCount=length.readU64().toNumber();
  for(let a=0;a<assemblyCount;a++){
   const image=ap.image(assemblies.add(a*8).readPointer()),count=ap.count(image).toNumber();
   for(let c=0;c<count;c++){
    const klass=ap.klass(image,c),name=ap.name(klass).readUtf8String(),namespace=ap.namespace(klass).readUtf8String();scannedClasses++;
    classes.push({klass,name,namespace});const iterator=Memory.alloc(Process.pointerSize);iterator.writePointer(ptr(0));
    for(;;){const m=ap.methods(klass,iterator);if(m.isNull())break;
     try{const address=m.readPointer();if(!inside(address))continue;const region=Process.findRangeByAddress(address);if(!region||!region.protection.includes('x'))continue;
      methods.push({m,address,rva:address.sub(g.base).toString(),class:name,namespace,name:ap.methodName(m).readUtf8String()});
     }catch(error){if(issues.length<32)issues.push('Method metadata read failed in '+name);}
    }
   }
  }
  const starts=[...new Set(methods.map(m=>m.rva))].map(x=>g.base.add(x)).sort((a,b)=>a.compare(b));
  const describe=m=>{
   const flags=ap.flags(m.m,ptr(0)),count=ap.paramCount(m.m),parameters=[];
   for(let i=0;i<count;i++)parameters.push({name:ap.paramName(m.m,i).readUtf8String(),type:type(ap.param(m.m,i))});
   return {class:m.class,namespace:m.namespace,name:m.name,rva:m.rva,static:(flags&16)!==0,flags,returns:type(ap.returnType(m.m)),parameters};
  };
  const roots=['0x7297e0','0x729e60','0x57c4c0','0x57c100','0x57cb80','0x57bfc0','0x571a70','0x5eee80','0x5f1160'];
  for(const m of methods)if(m.name==='MoveNext'&&/CoGrantRewardsDeferred|Otherverse.*Reward|Otherverse.*Diamond|SpawnOtherverseVictoryDiamond/.test(m.class)&&!roots.includes(m.rva)&&roots.length<24)roots.push(m.rva);
  const snapshots=[],dumped=new Set();let remainingInstructions=20000;
  function dump(rva){
   if(dumped.has(rva)||snapshots.length>=48||remainingInstructions<=0)return;
   dumped.add(rva);const address=g.base.add(rva);if(!inside(address))return;
   const next=starts.find(p=>p.compare(address)>0),max=address.add(16384);
   let bound=next&&next.compare(max)<0?next:max;if(bound.compare(g.base.add(g.size))>0)bound=g.base.add(g.size);let p=address;const instructions=[];
   let reason='next-known-method-or-byte-bound';
   while(p.compare(bound)<0&&remainingInstructions>0&&instructions.length<4096){
    try{const x=Instruction.parse(p);if(x.next.compare(bound)>0){reason='instruction-crosses-bound';break;}
     const record={rva:p.sub(g.base).toString(),asm:x.toString()};
     for(const operand of x.operands||[])if(operand.type==='imm'&&/^(call|j)/.test(x.mnemonic)){
      const target=ptr(operand.value);if(inside(target))record.target=target.sub(g.base).toString();
     }
     instructions.push(record);remainingInstructions--;p=x.next;
     if(x.mnemonic==='int3'){reason='padding-int3; later cold blocks not excluded';break;}
    }catch(error){reason='code-read-failed';break;}
   }
   if(remainingInstructions<=0||instructions.length>=4096)reason='instruction-budget';
   snapshots.push({rva,metadataMatches:methods.filter(m=>m.rva===rva).map(describe),instructions,boundaryReason:reason,completenessVerified:false});
  }
  for(const rva of roots)dump(rva);
  const directTargets=[...new Set(snapshots.flatMap(s=>s.instructions.filter(i=>i.target&&/^call\b/.test(i.asm)).map(i=>i.target)))];
  // One bounded follow-up layer only. Metadata matches preserve shared/ambiguous methods.
  for(const target of directTargets){if(methods.some(m=>m.rva===target))dump(target);}
  const ownerNames=new Set(methods.filter(m=>roots.includes(m.rva)).map(m=>m.class));
  const owners=classes.filter(c=>ownerNames.has(c.name)).map(c=>{
   const fields=[],iterator=Memory.alloc(Process.pointerSize);iterator.writePointer(ptr(0));
   for(;;){const f=ap.fields(c.klass,iterator);if(f.isNull())break;fields.push({name:ap.fieldName(f).readUtf8String(),type:type(ap.fieldType(f)),offset:ap.fieldOffset(f)});}
   return {name:c.name,namespace:c.namespace,fields,methods:methods.filter(m=>m.class===c.name&&m.namespace===c.namespace).map(describe)};
  });
  return {diagnosticOnly:true,nativeRewardCaptureEnabled:false,hooksInstalled:0,rewardEventsProduced:0,scannedClasses,scannedExecutableMethods:methods.length,targets:roots.map(rva=>({rva,metadataMatches:methods.filter(m=>m.rva===rva).map(describe)})),owners,snapshots,issues,
   limitations:['Snapshot, not gameplay telemetry or award proof','Native MethodInfo pointer reads follow existing discovery assumptions','Next known method/padding bounds do not prove complete native function coverage','No balances, save data, argument values or gameplay methods read/invoked']};
 }
};
