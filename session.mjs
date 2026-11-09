import fs from 'node:fs';
import readline from 'node:readline';
import crypto from 'node:crypto';
import {Meter,validateEvent} from './engine.mjs';

export async function replay(file,{until=Infinity,onEvent}={}) {
 const meter=new Meter(),hash=crypto.createHash('sha256');let lines=0,accepted=0,events=0;
 const input=fs.createReadStream(file);input.on('data',data=>hash.update(data));
 for await(const line of readline.createInterface({input,crlfDelay:Infinity})){
  lines++;if(!line.trim())continue;
  try {const e=JSON.parse(line);validateEvent(e);events++;if(e.t<=until){if(meter.ingest(e))accepted++;onEvent?.(e);}}
  catch(e){throw Error(`${file}:${lines}: ${e.message}`);}
 }
 return {schemaVersion:1,file,sha256:hash.digest('hex'),events,accepted,snapshot:meter.snapshot(Number.isFinite(until)?Math.min(until,meter.last??until):undefined)};
}
