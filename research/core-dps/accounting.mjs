// Native-independent model shared by the isolated agent and offline fixtures.
// Game HP is IEEE-754 double in the current build, not an Int64 currency amount.
export function binaryUnits(number){
  if(!Number.isFinite(number))throw Error('Nonfinite HP component');
  const buffer=new ArrayBuffer(8),view=new DataView(buffer);view.setFloat64(0,number,false);
  const hi=view.getUint32(0,false),lo=view.getUint32(4,false),exponent=(hi>>>20)&2047;
  let mantissa=(BigInt(hi&0xfffff)<<32n)|BigInt(lo);
  if(exponent)mantissa=(mantissa|(1n<<52n))<<BigInt(exponent-1);
  return hi>>>31?-mantissa:mantissa;
}
export function unitsNumber(units){
  if(units===0n)return 0;const sign=units<0n?-1:1;let value=units<0n?-units:units;
  const shift=Math.max(0,value.toString(2).length-53);let top=value>>BigInt(shift);
  if(shift){const remainder=value-(top<<BigInt(shift)),half=1n<<BigInt(shift-1);if(remainder>half||remainder===half&&(top&1n))top++;}
  // Split exponent scaling to avoid prematurely underflowing 2^-1074.
  const number=Number(top)*Math.pow(2,Math.max(-1022,shift-1074))*Math.pow(2,Math.min(0,shift-52));
  if(!Number.isFinite(number))throw Error('Observed HP loss exceeds the supported finite damage range');return sign*number;
}
const hpUnits=pair=>{
  if(!pair||!Number.isFinite(pair.main)||!Number.isFinite(pair.remainder))throw Error('Invalid HP pair');
  const units=binaryUnits(pair.main)+binaryUnits(pair.remainder);return units<0n?0n:units;
};
export function detachCoreListeners(listeners,flush){
  const errors=[];for(const listener of listeners){try{listener.detach();}catch(error){errors.push(String(error));}}
  try{flush();}catch(error){errors.push(String(error));}return errors;
}
export class CoreHitScopes {
  constructor(limit=64){this.limit=limit;this.threads=new Map();this.sequence=0;}
  enter(thread,target,lifetime,hp,ownerId=null){
    const beforeUnits=hpUnits(hp);
    for(const [other,frames] of this.threads)if(other!==thread&&frames.some(s=>s.target===target))throw Error('Concurrent cross-thread target scopes');
    if(!this.threads.has(thread)){if(this.threads.size>=256)throw Error('Thread scope limit');this.threads.set(thread,[]);}
    const stack=this.threads.get(thread);if(stack.length>=this.limit)throw Error('Nested hit scope limit');
    const scope={id:++this.sequence,thread,target,lifetime,before:{...hp},beforeUnits,childrenUnits:0n,ownerId,parent:stack.at(-1)?.id??null};stack.push(scope);return scope;
  }
  leave(scope,lifetime,hp){
    const stack=this.threads.get(scope.thread);
    if(!stack||stack.at(-1)!==scope)throw Error('Unbalanced HP terminal scope');
    stack.pop();if(!stack.length)this.threads.delete(scope.thread);
    if(scope.lifetime!==lifetime)throw Error('Enemy lifetime changed during hit');
    const afterUnits=hpUnits(hp),difference=scope.beforeUnits-afterUnits,inclusiveUnits=difference<0n?0n:difference;
    const parent=stack.findLast(s=>s.target===scope.target&&s.lifetime===scope.lifetime);
    if(parent)parent.childrenUnits+=inclusiveUnits;
    const exclusive=inclusiveUnits-scope.childrenUnits,amountUnits=exclusive<0n?0n:exclusive,amount=unitsNumber(amountUnits);
    return {...scope,after:{...hp},inclusiveUnits,amountUnits,amount,hpIncreased:difference<0n,nestedExceedsDelta:exclusive<0n,amountPrecision:binaryUnits(amount)===amountUnits?'binary64-exact':'binary64-rounded-from-exact-HP-pair-delta'};
  }
  openCount(){return [...this.threads.values()].reduce((n,s)=>n+s.length,0);}
}
