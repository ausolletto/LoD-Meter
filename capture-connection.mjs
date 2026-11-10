import fs from 'node:fs';
import {startMeter as defaultStartMeter} from './server.mjs';

const recovery='Existing local service could not be authenticated. Supply its matching LOD_METER_TOKEN or capture-config.json, or stop it yourself before starting a new capture. No existing service was stopped or replaced.';
function localUrl(value) {
  const url=new URL(value);
  if(url.protocol!=='http:'||!['127.0.0.1','localhost','[::1]'].includes(url.hostname)||url.username||url.password||url.pathname!=='/'||url.search||url.hash)throw Error('Capture service URL must be a loopback HTTP origin');
  return url.origin;
}
export function readCaptureConfig({configFile,env=process.env,url='http://127.0.0.1:8765'}) {
  let config=null;
  try {
    config=env.LOD_METER_TOKEN!==undefined?{url,token:env.LOD_METER_TOKEN}:fs.existsSync(configFile)?JSON.parse(fs.readFileSync(configFile,'utf8')):null;
    if(config) {
      if(typeof config.token!=='string'||!config.token.trim()||/[\r\n]/.test(config.token))throw Error('Invalid token');
      config={url:localUrl(config.url),token:config.token};
    }
  } catch { throw Error('Invalid local capture configuration. Provide a matching nonempty token and loopback service URL.'); }
  return config;
}
export async function verifyCaptureService(config,{fetchImpl=fetch}={}) {
  if(!config)throw Error(recovery);
  try {
    const res=await fetchImpl(config.url+'/api/auth',{headers:{Authorization:'Bearer '+config.token},redirect:'error',signal:AbortSignal.timeout(1500)});
    if(!res.ok)throw Error('Authentication failed');
    const identity=await res.json();
    if(identity.service!=='lod-meter'||identity.authenticated!==true)throw Error('Unexpected service');
  } catch { throw Error(recovery); }
}
function refused(error) {
  return error?.code==='ECONNREFUSED'||error?.cause?.code==='ECONNREFUSED'||(error?.cause?.errors?.length&&error.cause.errors.every(refused));
}
export async function connectCapture({configFile,env=process.env,url='http://127.0.0.1:8765',fetchImpl=fetch,startMeter=defaultStartMeter}={}) {
  let config=readCaptureConfig({configFile,env,url});
  const target=config?.url||localUrl(url);
  let absent=false;
  try {
    // A reachable listener of any kind is never replaced, even on HTTP failure.
    await fetchImpl(target+'/api/state',{redirect:'error',signal:AbortSignal.timeout(1500)});
  } catch(error) {
    if(!refused(error))throw Error('Local service probe failed. No service was started or replaced. Check the listener and retry.');
    absent=true;
  }
  let serverHandle=null;
  if(absent) {
    serverHandle=startMeter({port:Number(new URL(target).port)||80,...(config?{token:config.token}:{})});
    await new Promise((resolve,reject)=>{serverHandle.server.once('listening',resolve);serverHandle.server.once('error',reject);});
    config={url:target,token:serverHandle.token};
  }
  try {
    await verifyCaptureService(config,{fetchImpl});
    if(serverHandle&&env.LOD_METER_TOKEN===undefined)fs.writeFileSync(configFile,JSON.stringify(config),{mode:0o600});
    return {config,serverHandle};
  } catch(error) {
    if(serverHandle)await new Promise(resolve=>serverHandle.server.close(resolve));
    throw error;
  }
}
