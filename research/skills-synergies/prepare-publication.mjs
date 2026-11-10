// Freeze only this session's outputs and required shared evidence; never execute game tools.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const dir='research/skills-synergies/',snapshot=dir+'.publication-snapshot/';
const hash=(b,alg='sha256')=>crypto.createHash(alg).update(b).digest('hex');
const blob=b=>hash(Buffer.concat([Buffer.from(`blob ${b.length}\0`),b]),'sha1');
const own=fs.readdirSync(dir,{withFileTypes:true}).filter(e=>e.isFile()&&/\.(json|md|mjs|txt)$/.test(e.name)&&!['PUBLICATION_MANIFEST.json','PUSH_REPORT.json','PUBLICATION_VALIDATION.json'].includes(e.name)).map(e=>dir+e.name);
const shared=['RESEARCH_CHECKPOINT.md','MECHANICS_EVIDENCE.json','HIGH_REASONING_TASKS.md','RESEARCH_PROGRESS.json','MECHANICS_VERIFICATION.md','research/config-tables.json','research/native-functions.json','research/native-catalog.json','research/archive-audit.json'];
const selected=[...new Set([...own,...shared])].sort(),entries=[],issues=[];
const secretPatterns=[['private-key',/-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/],['github-token',/\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})\b/],['aws-key',/\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/],['bearer',/Bearer\s+[A-Za-z0-9._~+\/-]{24,}/],['url-password',/https?:\/\/[^\s/@:]+:[^\s/@]+@/]];
for(const file of selected){
 const before=fs.statSync(file),b=fs.readFileSync(file),after=fs.statSync(file);
 if(before.size!==after.size||before.mtimeMs!==after.mtimeMs)throw Error('Source changed while reading '+file);
 const text=new TextDecoder('utf-8',{fatal:true}).decode(b);if(b.includes(0))throw Error('Binary rejected '+file);
 if(file.endsWith('.json'))JSON.parse(text.replace(/^\uFEFF/,''));
 for(const [kind,re]of secretPatterns)if(re.test(text))issues.push({file,kind});
 const out=snapshot+file;fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,b);
 entries.push({file,bytes:b.length,sha256:hash(b),gitBlobSha:blob(b),sourceModifiedAt:after.mtime.toISOString()});
}
const matrix=JSON.parse(fs.readFileSync(dir+'SYNERGY_MATRIX.json'));
for(const src of matrix.sourceManifest.filter(s=>!path.isAbsolute(s.file)&&!/^\w:\//.test(s.file))){const entry=entries.find(f=>f.file===src.file);if(!entry||entry.sha256!==src.sha256)throw Error('Changed/missing referenced source '+src.file);}
const manifest={schemaVersion:1,preparedAt:new Date().toISOString(),repository:'ausolletto/LoD-Meter',branch:'research/skills-synergies-checkpoint-2026-11-10',parentCommit:'de95ab97f2c358474e1b8eea462088afa3abbf5e',parentTree:'628e5c79e4810c68b9e344bbe0dd2f1d80c2a72c',originalMainCommit:'43f18de710a95b23d91d51b3d72cc0eb0a05b516',scope:'Latest skill/gear findings and exact shared dependencies layered on the already published mechanics snapshot. Other session output files are never modified locally.',sourcePreservation:'These entries preserve original UTF-8 bytes, numerical IDs, addresses and source paths. Parent publication manifests describe their own historical snapshot; this manifest supersedes hashes only for entries listed here.',inheritedResearch:'Parent retains native findings, HR01/HR02, gear-conflict and telemetry reports, bounded fixtures, schemas and historical validation reports. Production files and prior history are preserved.',excluded:['Game binaries/assets','Credentials and local connection settings','Raw combat/event NDJSON streams','Personal saves, inventory and preset exports','Duplicate backups and publication transport snapshots'],reproductionLimitations:['Some archived localization references remain external and require the original local archive.','Native byte/symbol validation requires the matching locally installed game build; binaries are intentionally omitted.','Historical live validation reports are preserved results, not new live tests.'],validation:{synergy:JSON.parse(fs.readFileSync(dir+'validation.json')).summary,secretScan:{files:entries.length,issues},liveTrialsExecuted:0},files:entries};
if(issues.length)throw Error(JSON.stringify(issues));
const m=Buffer.from(JSON.stringify(manifest,null,2)+'\n');fs.writeFileSync(dir+'PUBLICATION_MANIFEST.json',m);fs.writeFileSync(snapshot+dir+'PUBLICATION_MANIFEST.json',m);
console.log(JSON.stringify({files:entries.length+1,bytes:entries.reduce((n,e)=>n+e.bytes,0)+m.length,issues,filesMetadata:[...entries,{file:dir+'PUBLICATION_MANIFEST.json',bytes:m.length,sha256:hash(m),gitBlobSha:blob(m)}]}));
