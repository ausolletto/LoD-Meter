import frida from 'frida';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
for(const file of ['capture.mjs','capture-lifecycle.mjs','target-guard.mjs','event-identity.mjs','journal.mjs','recover.mjs','mark-interrupted.mjs','runtime-config.mjs','live-agent.js','attribution-hooks.js','defense-agent.js','recovery-hooks.js','reporting.mjs','farming.mjs','runtime-catalog.json','engine.mjs']){
 if(!fs.existsSync(new URL(file,import.meta.url)))throw Error('Missing asset: '+file);
}
const cancellation=new frida.Cancellable();cancellation.cancel();
console.log(JSON.stringify({node:process.version,architecture:process.arch,frida:typeof frida.attach==='function',cancellableConstructed:true,assetRoot:fileURLToPath(new URL('.',import.meta.url)),gameAttached:false}));
