import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {dataDirectory} from './app-paths.mjs';
// Explicit, copy-only migration. Never imports tokens, stop requests or build-specific catalogs.
export function migrateData(source,destination=dataDirectory()) {
  const archive=path.join(destination,'imports',new Date().toISOString().replace(/[:.]/g,'-'));
  fs.mkdirSync(archive,{recursive:true,mode:0o700});
  let copied=0;
  for(const entry of fs.readdirSync(source,{withFileTypes:true})) {
    if(!entry.isFile()||!(/^(events\.ndjson|capture-.*\.ndjson|.*\.log|saved-history\.json)$/.test(entry.name)))continue;
    fs.copyFileSync(path.join(source,entry.name),path.join(archive,entry.name),fs.constants.COPYFILE_EXCL);copied++;
  }
  const history=path.join(source,'saved-history.json'),target=path.join(destination,'saved-history.json');
  if(fs.existsSync(history)&&!fs.existsSync(target)) {
    const report=JSON.parse(fs.readFileSync(history,'utf8'));
    if(!Array.isArray(report.battles))throw Error('Invalid saved history; original files unchanged');
    fs.copyFileSync(history,target,fs.constants.COPYFILE_EXCL);
  }
  return {archive,copied};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){if(!process.argv[2])throw Error('Usage: node migrate-data.mjs <old LoD-Meter directory or captures directory>');console.log(JSON.stringify(migrateData(path.resolve(process.argv[2]))));}
