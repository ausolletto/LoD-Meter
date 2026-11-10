import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
export const appRoot=path.dirname(fileURLToPath(import.meta.url));
export function dataDirectory(env=process.env) {
  const dir=env.LOD_METER_DATA_DIR||path.join(env.LOCALAPPDATA||env.XDG_DATA_HOME||path.join(os.homedir(),'.local','share'),'LoD-Meter');
  return path.resolve(dir);
}
export function dataPath(name) {
  const dir=dataDirectory();fs.mkdirSync(dir,{recursive:true,mode:0o700});return path.join(dir,name);
}
export function catalogPath(){const current=path.join(dataDirectory(),'runtime-catalog.json');return fs.existsSync(current)?current:path.join(appRoot,'runtime-catalog.json');}
export function historyPath(){const current=path.join(dataDirectory(),'saved-history.json');return fs.existsSync(current)?current:path.join(appRoot,'saved-history.json');}
