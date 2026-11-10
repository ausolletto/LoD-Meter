import fs from 'node:fs';
import path from 'node:path';
const gameName='Legend of Defenders';
const required=['GameAssembly.dll','Legend of Defenders_Data/il2cpp_data/Metadata/global-metadata.dat'];
// Read-only discovery. An explicit override must be valid; never silently select another build.
export function findGameRoot({env=process.env,exists=fs.existsSync,read=fs.readFileSync}={}) {
  const valid=p=>p&&required.every(f=>exists(path.join(p,f)));
  if(env.LOD_GAME_ROOT) {
    if(!valid(env.LOD_GAME_ROOT))throw Error('LOD_GAME_ROOT must contain GameAssembly.dll and game metadata');
    return env.LOD_GAME_ROOT;
  }
  const steamRoots=[env.LOD_STEAM_ROOT,env['ProgramFiles(x86)']&&path.join(env['ProgramFiles(x86)'],'Steam'),env.ProgramFiles&&path.join(env.ProgramFiles,'Steam')].filter(Boolean);
  const libraries=[...steamRoots];
  for(const steam of steamRoots) {
    try {
      const vdf=read(path.join(steam,'steamapps','libraryfolders.vdf'),'utf8');
      // Modern library path entries and older numbered-string entries.
      for(const match of vdf.matchAll(/"(?:path|\d+)"\s*"([^"\r\n]+)"/g))libraries.push(match[1].replace(/\\\\/g,'\\'));
    } catch { /* Missing Steam configuration: try the other candidates. */ }
  }
  for(const library of libraries) {
    const candidate=path.join(library,'steamapps','common',gameName);
    if(valid(candidate))return candidate;
  }
  const legacy='E:/SteamLibrary/steamapps/common/Legend of Defenders';
  if(valid(legacy))return legacy;
  throw Error('Game installation not found. Set LOD_GAME_ROOT to the Legend of Defenders directory.');
}
