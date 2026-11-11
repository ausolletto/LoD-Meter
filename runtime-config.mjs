import path from 'node:path';
import crypto from 'node:crypto';

// Asset files stay beside the application. Mutable captures/configuration can
// live in a separate writable directory, including a portable desktop's Data/.
export function captureOptions(root,env=process.env){
 const port=Number(env.LOD_VIEWER_PORT??8765);
 if(!Number.isInteger(port)||port<1||port>65535)throw Error('LOD_VIEWER_PORT must be an integer from 1 to 65535');
 const sessionId=env.LOD_CAPTURE_SESSION_ID||crypto.randomUUID();
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(sessionId))throw Error('LOD_CAPTURE_SESSION_ID must be a UUID');
 const duration=env.LOD_CAPTURE_SECONDS===undefined?null:Number(env.LOD_CAPTURE_SECONDS);
 const parentPid=env.LOD_PARENT_PID===undefined?null:Number(env.LOD_PARENT_PID);
 if(parentPid!==null&&(!Number.isSafeInteger(parentPid)||parentPid<=0))throw Error('LOD_PARENT_PID must identify the owning desktop process');
 if(duration!==null&&(!Number.isInteger(duration)||duration<1||duration>3600))throw Error('LOD_CAPTURE_SECONDS must be 1..3600');
 return {
  sessionId,parentPid,durationMs:duration===null?null:duration*1000,
  dataDir:path.resolve(env.LOD_DATA_DIR||root),
  gameRoot:env.LOD_GAME_ROOT||'E:/SteamLibrary/steamapps/common/Legend of Defenders',
  port,
  isolated:env.LOD_VIEWER_PORT!==undefined
 };
}
