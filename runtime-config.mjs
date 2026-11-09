import path from 'node:path';

// Asset files stay beside the application. Mutable captures/configuration can
// live in a separate writable directory, including a portable desktop's Data/.
export function captureOptions(root,env=process.env){
 const port=Number(env.LOD_VIEWER_PORT??8765);
 if(!Number.isInteger(port)||port<1||port>65535)throw Error('LOD_VIEWER_PORT must be an integer from 1 to 65535');
 return {
  dataDir:path.resolve(env.LOD_DATA_DIR||root),
  gameRoot:env.LOD_GAME_ROOT||'E:/SteamLibrary/steamapps/common/Legend of Defenders',
  port,
  isolated:env.LOD_VIEWER_PORT!==undefined
 };
}
