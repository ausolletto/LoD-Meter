// Exact decimal arithmetic for native Int64 and historical fractional recordings.
const limit=(1n<<63n)-1n;
export function int64(v){if(typeof v!=='string'||! /^(0|-?[1-9][0-9]*)$/.test(v))throw Error('Expected decimal Int64 string');const n=BigInt(v);if(n<-(1n<<63n)||n>limit)throw Error('Int64 overflow');return n;}
function parts(v){
 const s=String(v),m=/^(-?)(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i.exec(s);if(!m)throw Error('Invalid exact amount');
 let scale=(m[3]||'').length-Number(m[4]||0),n=BigInt((m[1]||'')+m[2]+(m[3]||''));if(scale<0){n*=10n**BigInt(-scale);scale=0;}return {n,scale};
}
function format(n,scale){const negative=n<0n;n=negative?-n:n;let s=n.toString().padStart(scale+1,'0');if(scale)s=(s.slice(0,-scale)+'.'+s.slice(-scale)).replace(/\.?0+$/,'');return (negative&&n?'-':'')+s;}
export function add(a,b){const x=parts(a),y=parts(b),s=Math.max(x.scale,y.scale);return format(x.n*10n**BigInt(s-x.scale)+y.n*10n**BigInt(s-y.scale),s);}
export const sum=values=>values.reduce(add,'0');
export function safeNumber(v){const n=Number(v);return Number.isFinite(n)&&Math.abs(n)<=Number.MAX_SAFE_INTEGER&&add(v,-n)==='0'?n:null;}
export function rate(amount,seconds,multiplier=60){if(!(seconds>0))return null;const a=parts(amount),t=parts(seconds);const numerator=a.n*BigInt(multiplier)*10n**BigInt(t.scale),denominator=t.n*10n**BigInt(a.scale);return {numerator:numerator.toString(),denominator:denominator.toString(),decimal:format(numerator*1000000n/denominator,6)};}
export function validateAmount(v){if(typeof v==='string'){if(int64(v)<0n)throw Error('Negative reward');}else if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>Number.MAX_SAFE_INTEGER)throw Error('Unsafe reward number');}
