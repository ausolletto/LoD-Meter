"""Validate current config facts, exact diff values and bounded review provenance."""
import pathlib,json,sqlite3,hashlib,re,sys
R=pathlib.Path(__file__).resolve().parents[3];P=pathlib.Path(__file__).parent
load=lambda p:json.loads(p.read_text(encoding='utf8'));sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
b=load(R/'research/game-versions/steam-26682698-98084d57903e-7aa186daa067/CURRENT_BUILD.json');old=load(R/'research/mechanics-atlas/BASELINE_BUILD.json');d=load(P/'CONFIG_DIFF.json');native=load(P/'NATIVE_REVALIDATION.json');mark=load(P/'MARKSWOMAN_REVALIDATION.json')
newdb=R/'research'/b['database_relative_to_research'];olddb=R/'research'/old['database_relative_to_research'];checks=[]
def ck(name,condition):
 assert condition,name
 checks.append(name)
ck('Current and baseline DB hashes',sha(newdb)==b['database_sha256'] and sha(olddb)==old['database_sha256'])
ck('Correct old/new build identities',old['steam_build_id']=='26540892' and b['steam_build_id']=='26682698' and d['new_build']==b['build_id'] and d['old_build']==old['build_id'])
ck('Configuration diff totals',sum(s.get('addedRows',0) for s in d['summary'])==1211 and sum(s.get('removedRows',0) for s in d['summary'])==0 and sum(s.get('changedRows',0) for s in d['summary'])==36 and sum(s.get('changedFields',0) for s in d['summary'])==61)
def key(t,r):
 if t=='CastleUpgradeContentConfig':return str(r.get('Id'))+':'+str(r.get('Level'))
 if t=='DropGroupConfig':return str(r.get('DropGroupId'))+':'+str(r.get('id'))
 if t=='BuffConfig':return str(r.get('BuffID'))+':'+str(r.get('BuffNameLocKey'))
 for f in ['Id','id','ID','HeroId','BuffID','lotteryId','AtrriId','ParamKey','唯一标识','TagName']:
  if f in r:return str(r[f])
 for f,s in [('StarUpGroupID','Star'),('LevelUpGroupID','Level')]:
  if f in r:return str(r[f])+':'+str(r.get(s))
 for f in ['Rarity','Level']:
  if f in r:return str(r[f])
 raise AssertionError(t)
def tables(db):
 c=sqlite3.connect(db.as_uri()+'?mode=ro&immutable=1',uri=True);out={}
 for t,raw in c.execute('select table_name,raw_json from config_rows'):
  r=json.loads(raw);out.setdefault(t,{}).setdefault(key(t,r),[]).append(r)
 c.close();return out
a=tables(olddb);z=tables(newdb);values=0
for x in d['changes']:
 if x['operation']=='changed':
  aa=a[x['table']][x['id']];zz=z[x['table']][x['id']];assert len(aa)==len(zz)==1
  for f in x['fields']:
   assert aa[0].get(f['field'])==f['old'] and zz[0].get(f['field'])==f['new'];values+=1
 elif x['operation']=='added':
  assert x['id'] not in a.get(x['table'],{}) and x['new'] in z[x['table']][x['id']]
ck('Exact published old/new values and additions match both databases',True)
ck('Source rows account for blank sentinel',sum(map(len,[rows for t in z.values() for rows in t.values()]))==16179 and sum(s['newRows'] for s in d['summary'])==16180)
ck('Unit base rows unchanged',not any(x['table']=='CharactorConfig' for x in d['changes']))
ck('Native review binds actual current pair',native['assembly_sha256']==b['critical_hashes']['GameAssembly.dll'] and native['metadata_sha256']==b['critical_hashes']['Legend of Defenders_Data/il2cpp_data/Metadata/global-metadata.dat'])
ck('Markswoman review binds actual current pair',mark['assemblySha256']==native['assembly_sha256'] and mark['metadataSha256']==native['metadata_sha256'])
ck('35 independently remapped identities',native['mapping_summary']['sampled_methods']==native['mapping_summary']['rvas_moved']==35)
ck('No old native claims promoted',sqlite3.connect(newdb.as_uri()+'?mode=ro&immutable=1',uri=True).execute('select count(*) from current_native_mechanics').fetchone()[0]==0)
for p in [P/'CONFIG_DIFF.json',P/'NATIVE_REVALIDATION.json',P/'MARKSWOMAN_REVALIDATION.json']:
 text=p.read_text(encoding='utf8')
 ck('No private paths/native bodies in '+p.name,not re.search(r'(?i)[A-Z]:[\\/](?:Users|LoD-Meter|SteamLibrary)[\\/]',text) and not any('"'+s+'":' in text for s in ['instructions','private_path','createdAtTicks','uid']))
print(json.dumps({'status':'PASS','checks':len(checks),'changedFieldsCrossChecked':values,'addedRowsCrossChecked':1211,'baselinePreserved':True,'details':checks},indent=2))
