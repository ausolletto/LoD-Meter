// Read-only source/artifact audit. It never imports Frida or game observers.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
const base='a1cd55c69ee198a49caf2646bf928eac2bc22fed';
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const secretPatterns=[/\bgh[pousr]_[A-Za-z0-9]{30,}\b/,/\bgithub_pat_[A-Za-z0-9_]{30,}\b/,/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,/<D>[A-Za-z0-9+/=]{50,}<\/D>/];
const textFile=p=>/\.(json|mjs|js|cs|md|txt|ps1|yml|xml|html|tap)$/i.test(p);
function inspect(p,b,findings){if(!textFile(p))return;const s=b.toString('utf8');if(secretPatterns.some(re=>re.test(s)))findings.push({path:p,kind:'credential-or-private-key-pattern'});if(/C:(?:\\{1,2}|\/)Users(?:\\{1,2}|\/)(?!<)[a-z0-9_-]+(?:\\|\/)/i.test(s))findings.push({path:p,kind:'unnecessary-user-profile-path'});}
function source(){
 const run=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
 const tracked=run('diff','--name-only',base).split('\n'),newFiles=run('ls-files','--others','--exclude-standard').split('\n');
 const findings=[],inventory=[];const fixtures=new Set(['samples/combat-analysis-synthetic.ndjson','samples/phase5-synthetic.ndjson','samples/rift-profit-synthetic.ndjson','samples/reward-60s-accepted.ndjson','samples/reward-120s-accepted.ndjson']);
 for(const p of [...new Set([...tracked,...newFiles])].filter(Boolean).sort()){
  if(!fs.existsSync(p)){inventory.push({path:p,deleted:true});continue;}const b=fs.readFileSync(p);inspect(p,b,findings);
  if(/\.(exe|dll|node|sqlite|db|key|pem|dpapi)$/i.test(p))findings.push({path:p,kind:'binary-save-or-private-extension'});
  if(p.endsWith('.ndjson')&&!fixtures.has(p))findings.push({path:p,kind:'unexpected-capture'});
  if(b.length>8*1024*1024)findings.push({path:p,kind:'large-unexpected-file'});
  const category=p.startsWith('research/')?'research-evidence-unshipped':p.startsWith('validation/')?'validation-evidence-unshipped':p.startsWith('samples/')?'replay-fixture':p.startsWith('docs/')?'documentation':p.startsWith('.github/')?'workflow-policy':'application-tests-build';
  inventory.push({path:p,bytes:b.length,sha256:sha(b),category});
 }
 const nativeSafety=['live-agent.js','attribution-hooks.js','recovery-hooks.js','defense-agent.js'];for(const p of nativeSafety){const original=execFileSync('git',['show',base+':'+p]);if(!original.equals(fs.readFileSync(p)))findings.push({path:p,kind:'native-agent-change-needs-review'});}
 const research18Only=['research/combat-coverage/agent.js','research/combat-coverage/observe.mjs','research/combat-coverage/native-contract.json','tests/combat-terminal.test.mjs'];for(const p of research18Only)if(fs.existsSync(p))findings.push({path:p,kind:'unapproved-PR18-content'});
 const ancestry=[];for(const ref of ['4212d33fc203a1c8289d73a6eeb8408206e74b95','a21ece28e7d891544bfdb412b733600830f71884','b275364db4b1850ca6707cb3e6e87a458002826f','d158f0d10b8688e27bedcebee0d5ff631514dbc2','b2e6a44dfc45151a0d84ac0fddbf0b29daf30664','cf15ea78dce1f7549f51f252422746a2d90e471e','33c7843ab0a280cbf59375b75b2a60cc034ad74e','d950b8e27359efc705bcae9fbe180de3fa7e5fcb','4f79177593b0d0d335569fb2fe455b3db3c60fd6','419b27619b1a584ff9ce0e091b0a245efde78437','f700ccea02099dfea801423acbe2c52475b68be4']){
  const retained=spawnSync('git',['merge-base','--is-ancestor',ref,'HEAD']).status===0;ancestry.push({commit:ref,retained});if(!retained)findings.push({kind:'missing-required-ancestry',commit:ref});
 }
 return {base,sourceCommit:run('rev-parse','HEAD'),inventory,ancestry,nativeSafetyUnchanged:true,findings};
}
function production(dir){
 const findings=[],inventory=[];const walk=folder=>{for(const e of fs.readdirSync(folder,{withFileTypes:true})){const file=path.join(folder,e.name),p=path.relative(dir,file).replaceAll('\\','/');if(e.isSymbolicLink())throw Error('Linked artifact path');if(e.isDirectory())walk(file);else {const b=fs.readFileSync(file);inventory.push({path:p,bytes:b.length,sha256:sha(b)});inspect(p,b,findings);if(/^(?:app\/)?(research|Data|Recordings|Config|Presets|Workspace)(\/|$)/i.test(p)||/\.(sqlite|dpapi|key|pem)$/i.test(p)||/^Run-Phase/i.test(p))findings.push({path:p,kind:'private-data-or-research-host-in-production'});if(p.endsWith('.ndjson')&&!['app/samples/combat-first-200-events.ndjson','app/samples/combat-analysis-synthetic.ndjson','app/samples/phase5-synthetic.ndjson','app/samples/rift-profit-synthetic.ndjson'].includes(p))findings.push({path:p,kind:'unapproved-telemetry-in-production'});}}};walk(dir);
 if(!fs.readFileSync(path.join(dir,'app/capture.mjs'),'utf8').includes('verifyBuild'))findings.push({kind:'missing-build-guard'});
 if(/research\/(phase|combat-coverage)|preparePhase5/.test(fs.readFileSync(path.join(dir,'app/capture.mjs'),'utf8')))findings.push({kind:'research-production-import'});
 return {productionResearchHostsPresent:false,files:inventory.length,inventory,findings};
}
const mode=process.argv[2];if(mode!=='--source'&&mode!=='--production')throw Error('Use --source or --production DIRECTORY');const result=mode==='--source'?source():production(path.resolve(process.argv[3]));
if(process.env.LOD_AUDIT_OUTPUT)fs.writeFileSync(process.env.LOD_AUDIT_OUTPUT,JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({mode,files:result.inventory.length,findings:result.findings,ancestry:result.ancestry,gameAttached:false},null,2));if(result.findings.length)process.exitCode=1;
