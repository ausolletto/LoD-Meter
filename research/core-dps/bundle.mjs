import fs from 'node:fs';
import crypto from 'node:crypto';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

export function buildCoreBundle(contract){
  if(contract?.schemaVersion!==1||contract?.productionEnabled!==false||!contract?.methods?.length||!contract?.fields?.length)throw Error('Unreviewed core DPS contract');
  const agentFiles=['accounting.mjs','agent.js'].map(name=>fileURLToPath(new URL(name,import.meta.url)));
  const accounting=fs.readFileSync(agentFiles[0],'utf8').replace(/^export /gm,'');
  const source='const CORE_DPS_CONTRACT = '+JSON.stringify(contract)+';\n'+accounting+'\n'+fs.readFileSync(agentFiles[1],'utf8');
  new vm.Script(source,{filename:'core-dps-research.js'});
  return {source,agentFiles,sha256:crypto.createHash('sha256').update(source).digest('hex')};
}
