import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {fileURLToPath} from 'node:url';
export const repoRoot=fileURLToPath(new URL('../',import.meta.url));export const projectRoot=path.resolve(process.env.LOD_HR02_ARCHIVE_ROOT||path.resolve(repoRoot,'../..'));
export const manifest=JSON.parse(fs.readFileSync(path.join(repoRoot,'evidence/source-manifest.json')));
export const sha=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
export function verifyInputs(){return manifest.inputs.map(r=>{const actual=sha(path.join(projectRoot,r.file));if(actual!==r.sha256)throw Error('Pinned upstream file changed: '+r.file);return {file:r.file,sha256:actual};});}
export function verifySnapshots(){return manifest.snapshots.map(r=>{if(sha(path.join(repoRoot,r.file))!==r.sha256)throw Error('Snapshot changed: '+r.file);return r;});}
export function readNdjson(file){return fs.readFileSync(path.join(projectRoot,file),'utf8').trim().split(/\r?\n/).filter(Boolean).map(JSON.parse);}
export function readArchive(){verifyInputs();verifySnapshots();return {pairs:readNdjson('research/hr02-evidence/pairs.ndjson'),failures:readNdjson('research/hr02-evidence/mismatches.ndjson'),unpaired:readNdjson('research/hr02-evidence/unpaired-damage.ndjson')};}
