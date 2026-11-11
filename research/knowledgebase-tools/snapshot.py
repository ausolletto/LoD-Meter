"""Read-only local source acquisition. No game execution or source SQLite access.

All writes are confined to a new version directory below --archive-root.
Original bytes are content-addressed; paths in the private index never publish.
"""
import argparse, datetime as dt, hashlib, json, os, pathlib, re, shutil, sqlite3

def sha(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for b in iter(lambda: f.read(4 * 1024 * 1024), b''): h.update(b)
    return h.hexdigest()

def utc(t=None):
    return dt.datetime.fromtimestamp(t, dt.timezone.utc).isoformat() if t is not None else dt.datetime.now(dt.timezone.utc).isoformat()

def write_json(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open('x', encoding='utf-8', newline='\n') as f:
        json.dump(data, f, ensure_ascii=False, indent=2); f.write('\n')

def main():
    p=argparse.ArgumentParser(); p.add_argument('--game',type=pathlib.Path,required=True); p.add_argument('--steam-manifest',type=pathlib.Path,required=True)
    p.add_argument('--archive-root',type=pathlib.Path,required=True); p.add_argument('--source',action='append',default=[]); p.add_argument('--save',type=pathlib.Path,required=True)
    a=p.parse_args(); game=a.game.resolve(); stamp=utc()
    assembly=game/'GameAssembly.dll'; metadata=game/'Legend of Defenders_Data/il2cpp_data/Metadata/global-metadata.dat'
    hashes={'GameAssembly.dll':sha(assembly),'Legend of Defenders_Data/il2cpp_data/Metadata/global-metadata.dat':sha(metadata)}
    steam=a.steam_manifest.read_text(encoding='utf-8'); steam_id=re.search(r'"buildid"\s+"(\d+)"',steam).group(1)
    build_id=f"steam-{steam_id}-{hashes['GameAssembly.dll'][:12]}-{hashes['Legend of Defenders_Data/il2cpp_data/Metadata/global-metadata.dat'][:12]}"
    root=a.archive_root.resolve()/build_id
    root.mkdir(parents=True,exist_ok=False)
    objects=root/'originals/sha256';objects.mkdir(parents=True)
    sources=[]; errors=[]
    def acquire(path, logical, kind, copy=True):
        st=path.stat(); digest=sha(path); dest=objects/digest[:2]/digest
        if copy and not dest.exists():
            dest.parent.mkdir(exist_ok=True)
            with path.open('rb') as src, dest.open('xb') as dst: shutil.copyfileobj(src,dst,4*1024*1024)
            if sha(dest)!=digest: raise RuntimeError('Copy hash mismatch: '+str(path))
        end=path.stat()
        if (st.st_size,st.st_mtime_ns)!=(end.st_size,end.st_mtime_ns): raise RuntimeError('Source changed during copy: '+str(path))
        row=dict(logical_path=logical,private_path=str(path),kind=kind,sha256=digest,bytes=st.st_size,modified_utc=utc(st.st_mtime),acquired_utc=stamp,object_path=dest.relative_to(root).as_posix() if copy else None)
        sources.append(row);return row
    game_files=[]
    for f in sorted(game.rglob('*')):
        if f.is_file() and '阵容分享' not in f.parts:
            row=acquire(f,'installed/'+f.relative_to(game).as_posix(),'installed-game')
            game_files.append({k:v for k,v in row.items() if k not in ['private_path','object_path','kind']})
    acquire(a.steam_manifest,'steam/appmanifest.acf','private-steam-manifest')
    appinfo=game/'Legend of Defenders_Data/app.info'
    manifest=dict(schema_version=1,build_id=build_id,steam_app_id=4740930,steam_build_id=steam_id,extracted_utc=stamp,critical_hashes=hashes,app_info=appinfo.read_text(encoding='utf-8',errors='replace') if appinfo.exists() else None,files=game_files,excluded=['User-created lineup screenshots'],access='Direct local disk reads; no game launch, injection, or modification')
    write_json(root/'build-manifest.json',manifest)
    skipped={'.git','node_modules','vendor','dist','bin','obj','.build-cache','.transport','__pycache__','.venv','venv','ui-final','ui','screenshots'}
    extensions={'.json','.md','.txt','.csv','.tsv','.sqlite','.db','.ndjson','.mjs','.js','.py','.asm','.yaml','.yml','.sql','.html','.zip'}
    for spec in a.source:
        alias,raw=spec.split('=',1); source=pathlib.Path(raw).resolve()
        if not source.exists():errors.append({'source':alias,'reason':'not found'});continue
        for folder,dirs,files in os.walk(source,followlinks=False):
            dirs[:]=sorted(d for d in dirs if d not in skipped and not pathlib.Path(folder,d).is_symlink())
            for name in sorted(files):
                f=pathlib.Path(folder,name)
                if f.suffix.lower() not in extensions:continue
                if name in ['package-lock.json','package.json'] or name.endswith('.log'):continue
                if name.startswith('.') and name not in ['.gitignore','.gitattributes']:continue
                acquire(f,alias+'/'+f.relative_to(source).as_posix(),'historical-research')
        print(json.dumps({'indexed':alias,'files_so_far':len(sources)}),flush=True)
    # Copy DB+WAL without asking SQLite to touch the live files or create SHM.
    save_dir=root/'private/save';save_dir.mkdir(parents=True)
    live=[a.save]+([pathlib.Path(str(a.save)+'-wal')] if pathlib.Path(str(a.save)+'-wal').exists() else [])
    before=[(f,sha(f),f.stat().st_size,f.stat().st_mtime_ns) for f in live]
    for f,digest,_,_ in before:
        acquire(f,'live-save/'+f.name,'private-save')
        shutil.copyfile(f,save_dir/f.name)
        if sha(save_dir/f.name)!=digest:raise RuntimeError('Save copy mismatch')
    after=[(f,sha(f),f.stat().st_size,f.stat().st_mtime_ns) for f in live]
    if before!=after:raise RuntimeError('Live save changed while copying; no valid snapshot claimed')
    conn=sqlite3.connect((save_dir/a.save.name).as_uri()+'?mode=ro',uri=True)
    integrity=conn.execute('PRAGMA integrity_check').fetchone()[0]
    if integrity!='ok':raise RuntimeError(integrity)
    isolated=sqlite3.connect(save_dir/'consistent.sqlite');conn.backup(isolated);isolated.close();conn.close()
    write_json(root/'private/save-integrity.json',dict(captured_utc=utc(),source_unchanged=True,integrity=integrity,source_files=[dict(name=f.name,sha256=h,bytes=n,modified_utc=utc(t/1e9)) for f,h,n,t in before],consistent_sha256=sha(save_dir/'consistent.sqlite'),method='Stable byte copy of database plus WAL, then read-only copied database backup; original never opened by SQLite'))
    write_json(root/'private/source-index.json',sources)
    grouped={}
    for s in sources:grouped.setdefault(s['sha256'],[]).append(s['logical_path'])
    write_json(root/'private/duplicate-groups.json',[{'sha256':h,'sources':v} for h,v in grouped.items() if len(v)>1])
    summary=dict(build_id=build_id,root=str(root),source_files=len(sources),unique_files=len(grouped),unique_bytes=sum(next(s['bytes'] for s in sources if s['sha256']==h) for h in grouped),errors=errors,originals_preserved=True)
    write_json(root/'private/snapshot-result.json',summary);print(json.dumps(summary),flush=True)

if __name__=='__main__':main()
