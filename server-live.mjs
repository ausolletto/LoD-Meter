import {startMeter} from './server.mjs';
import {pathToFileURL} from 'node:url';
export {startMeter};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const {token}=startMeter();console.log('LoD Meter: http://127.0.0.1:8765');console.log('Capture token: '+token);}
