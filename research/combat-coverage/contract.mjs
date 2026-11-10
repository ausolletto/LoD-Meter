import fs from 'node:fs';import crypto from 'node:crypto';
export function composeContract(base,extension){
 if(extension.baseContract!=='../phase51/native-contract.json'||crypto.createHash('sha256').update(JSON.stringify(base)).digest('hex')!==extension.baseContractCanonicalSha256)throw Error('Inherited native guard contract changed; review required');
 if(extension.productionEnabled!==false||extension.combatProvenance!==true)throw Error('Research contract disabled-default invariant');
 return {...base,...extension,hashes:base.hashes,methods:[...base.methods,...extension.methods],fields:[...base.fields,...extension.fields],guards:[...base.guards,...extension.guards],limits:{...base.limits,...extension.limits}};
}
const base=JSON.parse(fs.readFileSync(new URL('../phase51/native-contract.json',import.meta.url))),extension=JSON.parse(fs.readFileSync(new URL('native-contract.json',import.meta.url)));
export const contract=composeContract(base,extension);
