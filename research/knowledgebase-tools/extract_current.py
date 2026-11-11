"""Extract configuration from preserved current-install files, without executing them."""
import argparse, base64, hashlib, json, pathlib, re, sys
from snapshot import sha, write_json, utc

def decode_armory(wiki):
    embedded=wiki.get('armory','')
    if not isinstance(embedded,str):return None
    if not embedded.lstrip().startswith('<'):
        embedded=base64.b64decode(embedded,validate=True).decode('utf-8')
    match=re.search(r'(?:(?:const|let|var)\s+|window\.)(?:ARMORY_DATA|DATA)\s*=\s*',embedded)
    return json.JSONDecoder().raw_decode(embedded[match.end():])[0] if match else None

def extract(root, vendor):
    sys.path.insert(0,str(vendor)); import UnityPy
    manifest=json.loads((root/'build-manifest.json').read_text(encoding='utf-8'))
    idx=json.loads((root/'private/source-index.json').read_text(encoding='utf-8'))
    byname={r['logical_path']:r for r in idx}
    out=root/'extracted';out.mkdir(exist_ok=False);(out/'raw-text').mkdir()
    tables={};table_sources={};assets=[];conflicts=[]
    targets=[r for r in idx if r['kind']=='installed-game' and (r['logical_path'].endswith('/data.unity3d') or '/defaultlocalgroup_' in r['logical_path'])]
    for src in targets:
        env=UnityPy.load(str(root/src['object_path']))
        for obj in env.objects:
            if obj.type.name!='TextAsset':continue
            item=obj.read();name=item.m_Name
            if not (name.endswith('Config') or name in ['RepeatBouns','EquipFumo','EquipXilian']):continue
            raw=item.m_Script.encode('utf-8','surrogateescape');digest=hashlib.sha256(raw).hexdigest()
            target=out/'raw-text'/f'{digest}.json'
            if not target.exists():target.write_bytes(raw)
            entry=dict(name=name,path_id=str(obj.path_id),asset_sha256=digest,source_sha256=src['sha256'],source=src['logical_path'],raw_file=target.relative_to(root).as_posix())
            try:
                data=json.loads(raw)
                if not isinstance(data,list):raise ValueError('not a row list')
                if name in tables and tables[name]!=data:conflicts.append(dict(table=name,previous=table_sources[name],incoming=entry));continue
                tables[name]=data;table_sources[name]=entry;entry['row_count']=len(data)
            except (ValueError,UnicodeError) as ex:entry['parse_error']=str(ex)
            assets.append(entry)
        print(json.dumps({'extracted_from':src['logical_path'],'tables':len(tables)}),flush=True)
    if conflicts:raise RuntimeError('Conflicting current configuration tables require reconciliation')
    wiki_source=byname['installed/Legend of Defenders_Data/StreamingAssets/CastleWiki/Content/index.html']
    html=(root/wiki_source['object_path']).read_text(encoding='utf-8')
    match=re.search(r'const\s+DATA\s*=\s*',html)
    wiki,_=json.JSONDecoder().raw_decode(html[match.end():])
    write_json(out/'wiki-data.json',wiki)
    armory=decode_armory(wiki)
    if armory is not None:write_json(out/'armory-data.json',armory)
    write_json(out/'config-tables.json',dict(build_id=manifest['build_id'],extracted_utc=utc(),tool='UnityPy '+UnityPy.__version__,tables=tables,sources=table_sources))
    write_json(out/'extraction-manifest.json',dict(build_id=manifest['build_id'],assets=assets,table_count=len(tables),row_count=sum(map(len,tables.values())),wiki_source_sha256=wiki_source['sha256'],armory_extracted=armory is not None,conflicts=conflicts))
    print(json.dumps({'tables':len(tables),'rows':sum(map(len,tables.values())),'armory':list(armory) if isinstance(armory,dict) else None}),flush=True)

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--snapshot',type=pathlib.Path,required=True);p.add_argument('--unitypy-vendor',type=pathlib.Path);p.add_argument('--armory-only',action='store_true');a=p.parse_args()
    if a.armory_only:
        armory=decode_armory(json.loads((a.snapshot/'extracted/wiki-data.json').read_text(encoding='utf-8')))
        if armory is None:raise RuntimeError('Embedded armory JSON not found')
        write_json(a.snapshot/'extracted/armory-data.json',armory)
        m=a.snapshot/'extracted/extraction-manifest.json';d=json.loads(m.read_text());d['armory_extracted']=True;m.write_text(json.dumps(d,indent=2)+'\n',encoding='utf-8')
        print(json.dumps({'armory_keys':list(armory)}))
    else:extract(a.snapshot,a.unitypy_vendor)
