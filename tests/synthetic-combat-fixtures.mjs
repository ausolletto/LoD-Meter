// Synthetic, test-only cases. No recorded combat, player state or process addresses.
const basis='Synthetic unit-test input; not a game measurement';
const hit=(id,amount,extra={})=>({id,t:1,kind:'damage',actual:true,ownerId:null,amount,basis,...extra});
function nativeCase(id,total=100,delta=-(2**-23),verified=true){const rawTotal=Math.fround(2+delta),credit=Math.fround(Math.fround(1/rawTotal)*total),credits=[{ownerId:'1',receiver:'synthetic-receiver',amount:credit,caller:'0xa104c0',rawTotal,actualReturn:total}],shares=[{ownerId:'1',contribution:1,ownerless:false},{ownerId:null,contribution:1,ownerless:true,verifiedMist:verified,runtime:'synthetic-runtime',heroPointer:'0x0',summonPointer:'0x0'}];return {id,t:1,amount:total,known:credit,allocations:[{ownerId:'1',amount:credit}],credits,shares,result:null,overage:credit*2-total,reasons:verified?['computed shares exceed measured HP loss']:['incomplete ownerless provenance']};}
export function syntheticEvents(name){
 if(name==='captain')return [1,2,3].map(i=>hit('synthetic-captain-'+i,100,{ownerId:'123',baselineOwnerId:null,source:'captain-fixed-skill',ownerBasis:'Synthetic CaptainController.ownerHero contract'}));
 if(name==='poison-credits')return [1,2,3].map(i=>hit('synthetic-credit-'+i,100,{source:'100007',element:'毒',poisonCredit:{validated:true},allocations:[{ownerId:'1',amount:30},{ownerId:'2',amount:50}]}));
 if(name==='ownerless')return [1,2,3].map(i=>({id:'synthetic-ownerless-'+i,t:1,receiver:'synthetic-receiver',hits:[hit('synthetic-ownerless-hit-'+i,100,{source:'100007',element:'毒'})],credits:[{ownerId:'1',receiver:'synthetic-receiver',amount:60}],shares:[{ownerId:null,heroPointer:'0x0',summonPointer:'0x0',contribution:40}]}));
 if(name==='mechanics')return [hit('synthetic-reflection',100,{source:'lightning-barrier-reflect',mechanicAllocations:[{mechanicId:'lightning-barrier',amount:100,verified:true,basis}]}),hit('synthetic-poison',100,{source:'100007',element:'毒',poisonCredit:{validated:true},allocations:[{ownerId:'1',amount:30}],mechanicAllocations:[{mechanicId:'poison-mist-defense',amount:50,verified:true,basis}]})];
 if(name==='denominator')return [nativeCase('synthetic-regrouping',100,2**-22),nativeCase('synthetic-excess')];
 if(name==='correction'){const r=nativeCase('synthetic-correction',100,2**-22);return [hit(r.id,r.amount,{source:'100007',element:'毒',previousMechanic:null,poisonCredit:{validated:true},allocations:r.allocations,mechanicAllocations:[{mechanicId:'poison-mist-defense',amount:r.known,verified:true,basis}]})];}
 if(name==='limit')return [nativeCase('synthetic-excess-one'),nativeCase('synthetic-excess-two',200)];
 if(name==='classification'){const under=nativeCase('synthetic-underfill',100,2**-22);under.result={amount:under.known};under.reasons=[];return [nativeCase('synthetic-overfill'),under,nativeCase('synthetic-unproven',100,0,false)];}
 throw Error('Unknown synthetic case '+name);
}

