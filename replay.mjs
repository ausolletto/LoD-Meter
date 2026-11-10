import {replay} from './session.mjs';
if(!process.argv[2])throw Error('Usage: node replay.mjs events.ndjson');
const {snapshot,...recording}=await replay(process.argv[2]);
console.log(JSON.stringify({...snapshot,recording},null,2));
