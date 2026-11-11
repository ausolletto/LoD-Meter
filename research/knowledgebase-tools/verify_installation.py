"""Hash installed files against the manifest. Does not start or modify the game."""
import argparse,json,pathlib
from snapshot import sha

def main():
    p=argparse.ArgumentParser();p.add_argument('--game',type=pathlib.Path,required=True);p.add_argument('--manifest',type=pathlib.Path,required=True);a=p.parse_args();m=json.loads(a.manifest.read_text(encoding='utf-8'));root=a.game.resolve();changed=[]
    for row in m['files']:
        rel=row['logical_path'].removeprefix('installed/');file=(root/rel).resolve()
        if not file.is_relative_to(root):raise RuntimeError('Manifest path escapes game directory')
        if not file.is_file() or file.stat().st_size!=row['bytes'] or sha(file)!=row['sha256']:changed.append(rel)
    print(json.dumps({'build_id':m['build_id'],'checked_files':len(m['files']),'matches':not changed,'changed_or_missing':changed}));raise SystemExit(bool(changed))
if __name__=='__main__':main()
