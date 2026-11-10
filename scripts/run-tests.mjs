import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
const dir=new URL('../tests/',import.meta.url);
const files=fs.readdirSync(dir).filter(name=>name.endsWith('.test.mjs')).sort().map(name=>fileURLToPath(new URL(name,dir)));
if(!files.length)throw Error('No application tests found');
const result=spawnSync(process.execPath,['--test',...files],{stdio:'inherit'});
if(result.error)throw result.error;
process.exitCode=result.status??1;
