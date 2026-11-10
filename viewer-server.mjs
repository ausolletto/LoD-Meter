// Compatibility entry point for the same service and writable data paths.
import {pathToFileURL} from 'node:url';
import {startMeter} from './server.mjs';
export {startMeter};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){startMeter();console.log('LoD Meter: http://127.0.0.1:8765');}
