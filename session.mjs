import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {Meter} from './engine.mjs';
import {scanJournal} from './journal.mjs';
import {recordingSnapshot} from './recording.mjs';
import {rememberIdentity} from './event-identity.mjs';

export async function replay(file,{until=Infinity,onEvent}={}) {
  const partial=Number.isFinite(until)?new Meter():null;let accepted=0;
  const scan=scanJournal(file,{allowFinalRecord:true,onRecord:event=>{
    if(!event)return;
    if(event.t<=until){if(partial&&partial.ingest(event))accepted++;onEvent?.(event);}
    else if(partial)rememberIdentity(event,partial.identity);
  }});
  const meter=partial??scan.meter,name=file instanceof URL?fileURLToPath(file):file;
  const missing=scan.meter.identity.strict&&!fs.existsSync(name+'.session.json')?'Session manifest missing; completeness cannot be established':null;
  const snapshot=recordingSnapshot(meter.snapshot(Number.isFinite(until)?Math.min(until,meter.last??until):undefined),file,missing,scan.meter.identity);
  return {schemaVersion:1,file,sha256:scan.sha256,events:scan.events,accepted:partial?accepted:scan.accepted,snapshot};
}
