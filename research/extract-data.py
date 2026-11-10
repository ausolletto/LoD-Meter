import sys, pathlib, json, hashlib
sys.path.insert(0,str(pathlib.Path(__file__).parent/'vendor'))
import UnityPy
root=pathlib.Path('E:/SteamLibrary/steamapps/common/Legend of Defenders/Legend of Defenders_Data/StreamingAssets/aa/StandaloneWindows64')
out=pathlib.Path('research/config');out.mkdir(exist_ok=True)
manifest=[]
for bundle in [root.parents[2]/'data.unity3d']:
 env=UnityPy.load(str(bundle))
 for obj in env.objects:
  if obj.type.name=='TextAsset':
   data=obj.read(); name=data.m_Name
   if not (name.endswith('Config') or name in ['RepeatBouns','EquipFumo','EquipXilian']): continue
   raw=data.m_Script.encode('utf-8','surrogateescape')
   target=out/('data-'+str(obj.path_id)+'.txt');target.write_bytes(raw)
   manifest.append(dict(bundle=str(bundle),bundleSha256=hashlib.sha256(bundle.read_bytes()).hexdigest(),pathId=obj.path_id,name=name,file=str(target),sha256=hashlib.sha256(raw).hexdigest(),length=len(raw)))
pathlib.Path('research/data-config-manifest.json').write_text(json.dumps(manifest,indent=2),encoding='utf8')
print(json.dumps([dict(name=m['name'],length=m['length']) for m in manifest],ensure_ascii=True))
