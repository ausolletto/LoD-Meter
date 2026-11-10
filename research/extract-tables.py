import sys,pathlib,json,hashlib
sys.path.insert(0,str(pathlib.Path(__file__).parent/'vendor'))
import UnityPy
root=pathlib.Path('E:/SteamLibrary/steamapps/common/Legend of Defenders/Legend of Defenders_Data/StreamingAssets/aa/StandaloneWindows64')
manifest=[]
for bundle in root.glob('defaultlocalgroup*'):
 env=UnityPy.load(str(bundle)); bh=hashlib.sha256(bundle.read_bytes()).hexdigest()
 for obj in env.objects:
  if obj.type.name=='MonoBehaviour':
   try:
    d=obj.read_typetree();name=d.get('m_Name','');
    if name and ('Config' in name or any(k in d for k in ['rows','Rows'])):
     target=pathlib.Path('research/config')/(str(obj.path_id)+'.json');raw=json.dumps(d,ensure_ascii=False,indent=2).encode();target.write_bytes(raw);manifest.append(dict(name=name,pathId=obj.path_id,file=str(target),sha256=hashlib.sha256(raw).hexdigest(),bundle=str(bundle),bundleSha256=bh,keys=list(d.keys())))
   except Exception:pass
pathlib.Path('research/table-manifest.json').write_text(json.dumps(manifest,indent=2),encoding='utf8');print(json.dumps(manifest,ensure_ascii=True))
