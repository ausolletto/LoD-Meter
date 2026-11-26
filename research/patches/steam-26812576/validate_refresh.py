"""Read-only validation of the published current refresh; no game or account access."""
import collections, hashlib, json, pathlib, re, sqlite3

ROOT=pathlib.Path(__file__).resolve().parents[3]
PATCH=pathlib.Path(__file__).parent
load=lambda p:json.loads(p.read_text(encoding='utf-8'))
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()

def validate():
    checks=[]
    def check(name,ok):
        if not ok:raise AssertionError(name)
        checks.append(name)
    current=load(ROOT/'research/CURRENT_BUILD.json')
    previous=load(ROOT/'research/game-versions/steam-26682698-98084d57903e-7aa186daa067/CURRENT_BUILD.json')
    diff=load(PATCH/'CONFIG_DIFF.json');findings=load(PATCH/'CURRENT_FINDINGS.json');evidence=load(PATCH/'EVIDENCE.json')
    check('Current build identity',current['steam_build_id']=='26812576')
    check('Evidence binds both current binary hashes',findings['hashes']==evidence['hashes']==current['critical_hashes'])
    databases=[ROOT/'research'/m['database_relative_to_research'] for m in (previous,current)]
    for m,db in zip((previous,current),databases):check('Pinned database '+m['steam_build_id'],sha(db)==m['database_sha256'])
    connections=[sqlite3.connect(p.resolve().as_uri()+'?mode=ro&immutable=1',uri=True) for p in databases]
    def config(c):
        tables=collections.defaultdict(list)
        for t,r in c.execute('SELECT table_name,raw_json FROM config_rows'):tables[t].append(json.loads(r))
        return tables
    old,new=map(config,connections)
    def key(t,r):
        if t=='DropGroupConfig':return str(r['DropGroupId'])+':'+str(r['id'])
        if t=='CastleUpgradeContentConfig':return str(r.get('Id'))+':'+str(r.get('Level'))
        if t=='BuffConfig':return str(r.get('BuffID'))+':'+str(r.get('BuffNameLocKey'))
        for f in ['Id','id','ID','HeroId','BuffID','lotteryId','AtrriId','ParamKey','唯一标识','TagName','Rarity','Level']:
            if f in r:return str(r[f])
        for f,s in [('StarUpGroupID','Star'),('LevelUpGroupID','Level')]:
            if f in r:return str(r[f])+':'+str(r.get(s))
        raise AssertionError('Missing stable key: '+t)
    for change in diff['changes']:
        t=change['table'];k=change['id']
        a=[r for r in old[t] if key(t,r)==k];b=[r for r in new[t] if key(t,r)==k]
        if change['operation']=='added':assert not a and change['new'] in b
        elif change['operation']=='removed':assert not b and change['old'] in a
        elif change['operation']=='changed':
            assert len(a)==len(b)==1
            for f in change['fields']:assert a[0].get(f['field'])==f['old'] and b[0].get(f['field'])==f['new']
        else:raise AssertionError('Unresolved configuration group')
    check('Every published change matches both databases',True)
    totals={k:sum(s[k] for s in diff['summary']) for k in ['oldRows','newRows','addedRows','removedRows','changedRows','changedFields','ambiguousGroups']}
    check('Diff totals reconciled',totals==dict(oldRows=16180,newRows=16294,addedRows=114,removedRows=0,changedRows=5,changedFields=12,ambiguousGroups=0))
    for summary in diff['summary']:
        t=summary['table'];sentinel=1 if t=='CharactorConfig' else 0
        assert len(old[t])+sentinel==summary['oldRows'] and len(new[t])+sentinel==summary['newRows']
        assert summary['unchangedRows']+summary['addedRows']+summary['changedRows']==summary['newRows']
    check('All 55 table row counts reconcile',len(diff['summary'])==55)
    stable_tables={'CharactorConfig','EquipConfig','EquipAttributeConfig','MonsterConfig','SkillConfig','OtherverseDungeonConfig'}
    stable_rows=[s for s in diff['summary'] if s['table'] in stable_tables]
    check('Stable base units and affixes',{s['table'] for s in stable_rows}==stable_tables and all(s['unchangedRows']==s['newRows']==s['oldRows'] for s in stable_rows))
    tower=next(r for r in new['TowerConfig'] if str(r.get('Id'))=='900')
    check('DT900 config evidence exact',tower==evidence['evidence_sources']['tower-config']['row'] and tower['Time']==30 and str(tower['TowerID'])=='6')
    c=connections[1]
    check('All bounded current findings searchable',c.execute("SELECT count(*) FROM mechanics WHERE slug LIKE 'current.%' AND current_build_compatible=1").fetchone()[0]==10)
    check('DR implementation not promoted to native proof',c.execute("SELECT confidence FROM mechanics WHERE slug='current.telemetry.dr-classification'").fetchone()[0]==4)
    check('All historical mechanics retained as historical',not c.execute("SELECT slug FROM mechanics WHERE slug NOT LIKE 'current.%' AND current_build_compatible=1").fetchall())
    check('Source recheck record matches preserved native hash',evidence['recheck']['matches_preserved'] and evidence['recheck']['sha256']==evidence['evidence_sources']['dt-native']['sha256'])
    hist=load(PATCH/'HISTORICAL_OBSERVATIONS.json')
    check('Older observations explicitly excluded from current verification',hist['current_build_compatible'] is False)
    check('No orphaned finding pointers',all(f['evidence'][0]['jsonPointer'].split('/')[-1] in evidence['evidence_sources'] for f in findings['findings']))
    for db in connections:db.close()
    return dict(passed=True,checks=checks,check_count=len(checks),totals=totals)

if __name__=='__main__':print(json.dumps(validate(),indent=2))
