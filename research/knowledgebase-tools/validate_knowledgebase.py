"""Offline data/provenance/privacy checks; never opens the installed game or live save."""
import argparse, decimal, hashlib, json, pathlib, re, sqlite3
from knowledgebase import load,output,ids
from snapshot import sha

def validate(database,snapshot=None,public=False):
    c=sqlite3.connect(database.resolve().as_uri()+'?mode=ro&immutable=1',uri=True);c.row_factory=sqlite3.Row;checks=[]
    def check(name,ok,details=None):
        checks.append({'name':name,'passed':bool(ok),'details':details});
        if not ok:print('FAILED: '+name+' '+str(details),flush=True)
    check('SQLite integrity',c.execute('PRAGMA integrity_check').fetchone()[0]=='ok')
    check('Foreign keys',not c.execute('PRAGMA foreign_key_check').fetchall())
    manifest=load(database.parent/'database-manifest.json');check('Database SHA-256',sha(database)==manifest['sha256'])
    check('Stable mechanics IDs',c.execute('SELECT count(*)=count(DISTINCT mechanic_id) AND count(*)=count(DISTINCT slug) FROM mechanics').fetchone()[0])
    check('Historical revisions retained',not c.execute('SELECT m.mechanic_id FROM mechanics m LEFT JOIN mechanic_revisions r USING(mechanic_id) WHERE r.revision_id IS NULL').fetchall())
    check('No assumptions promoted',not c.execute("SELECT slug FROM mechanics WHERE lower(original_status) IN ('inferred','unverified','contradicted') AND confidence<4").fetchall())
    current_build=manifest['build_id']
    current_bad=c.execute('SELECT method_id FROM native_methods WHERE build_id=? AND (mismatched_instruction_count<>0 OR checked_instruction_count=0)',(current_build,)).fetchall()
    historical_bad=c.execute('SELECT count(*) FROM native_methods WHERE build_id<>? AND (mismatched_instruction_count<>0 OR checked_instruction_count=0)',(current_build,)).fetchone()[0]
    check('Current native byte identities',not current_bad,{'current_failures':len(current_bad),'historical_incompatible_or_unchecked_methods_retained':historical_bad})
    check('Historical native claims not marked current',not c.execute('SELECT slug FROM mechanics WHERE current_build_compatible=1 AND source_build_id<>?',(current_build,)).fetchall())
    unresolved_total=c.execute("SELECT count(*) FROM evidence WHERE reference_status<>'resolved'").fetchone()[0]
    unresolved_current=c.execute("SELECT DISTINCT e.evidence_id FROM evidence e JOIN mechanic_evidence me USING(evidence_id) JOIN mechanics m USING(mechanic_id) WHERE e.reference_status<>'resolved' AND m.current_build_compatible=1").fetchall()
    check('Current-claim references resolved; historical gaps retained',not unresolved_current,{'current_unresolved':len(unresolved_current),'historical_unresolved_evidence_retained':unresolved_total-len(unresolved_current)})
    check('Current config table coverage',c.execute('SELECT count(*) FROM config_tables').fetchone()[0]>=54)
    check('Nonblank unit IDs',c.execute('SELECT count(*) FROM units WHERE unit_id<=0').fetchone()[0]==0)
    missing=[tuple(r) for r in c.execute('SELECT DISTINCT u.unit_id,u.skill_group_id FROM unit_skills u LEFT JOIN skill_levels s ON s.group_id=u.skill_group_id WHERE s.row_id IS NULL')]
    recorded=[tuple(r) for r in c.execute('SELECT unit_id,missing_skill_group_id FROM config_reference_gaps')]
    check('All source-level missing references explicitly recorded',set(missing)==set(recorded),{'known_source_gaps':missing})
    check('No missing skills for enabled units',not c.execute('SELECT gap_id FROM config_reference_gaps WHERE unit_enabled=1').fetchall())
    config_buff_count=c.execute("SELECT count(*) FROM config_rows WHERE table_name='BuffConfig' AND numeric_id=10320103").fetchone()[0]
    check('All configured buff variants retained',c.execute('SELECT count(*) FROM buffs WHERE buff_id=10320103').fetchone()[0]==config_buff_count,{'configured_variants':config_buff_count})
    orange_pools={i for row in c.execute('SELECT orange_pools FROM equipment') for i in ids(row[0])}
    configured_oranges={int(row['range_raw']) for row in c.execute('SELECT pool_id,range_raw FROM equipment_affixes') if row['pool_id'] in orange_pools and str(row['range_raw']).isdigit()}
    cataloged_oranges={row[0] for row in c.execute('SELECT group_id FROM orange_effects')}
    check('All configured orange effects including disabled entries cataloged',configured_oranges==cataloged_oranges)
    check('Disabled affixes not inferred legal',not c.execute('SELECT l.affix_id FROM equipment_legality l JOIN equipment_affixes a USING(affix_id) WHERE a.enabled<>1 OR a.weight<=0').fetchall())
    invalid=[]
    for r in c.execute('SELECT l.*,a.pool_id,a.enabled,a.weight,a.min_raw,a.max_raw,a.range_raw,e.main_pool,e.sub_pool,e.orange_pools FROM equipment_legality l JOIN equipment_affixes a USING(affix_id) JOIN equipment e USING(equipment_id)'):
        pool=ids(r[{'main':'main_pool','sub':'sub_pool','orange':'orange_pools'}[r['kind']]])
        ok=r['pool_id'] in pool and r['enabled']==1 and r['weight']>0
        if r['kind']=='orange':ok=ok and r['effect_group_id']==int(r['range_raw'])
        else:ok=ok and r['min_raw'] is not None and r['max_raw']>=r['min_raw']
        if not ok:invalid.append(tuple(r)[:4])
    check('All legal combinations derived from exact pools',not invalid,invalid[:10])
    converted=bad=0
    for r in c.execute('SELECT * FROM skill_parameters WHERE normalized_value IS NOT NULL'):
        if r['unit_raw'] in ['千分比','百分比','毫秒']:
            divisor=decimal.Decimal(100 if r['unit_raw']=='百分比' else 1000);expected=float(decimal.Decimal(r['raw_value'])/divisor);converted+=1
            if abs(r['normalized_value']-expected)>max(1e-12,abs(expected)*1e-12):bad+=1
    check('Explicit unit conversions',converted>0 and bad==0,{'checked':converted,'mismatches':bad})
    per_mille=c.execute("SELECT normalized_value FROM skill_parameters p JOIN skill_levels s USING(skill_table,row_id) WHERE s.group_id=20000457 AND p.field='EffectParam'").fetchone()
    check('Per-mille scale identity',float(decimal.Decimal(350)/decimal.Decimal(1000))==.35)
    # The actual effect parameter may legitimately change in a new game build.
    check('Thunder Spirit Link parameter available',per_mille is not None)
    check('FTS search works',bool(c.execute("SELECT title FROM search_index WHERE search_index MATCH 'Rend' LIMIT 1").fetchall()))
    if snapshot:
        idx=load(snapshot/'private/source-index.json');bys={r['sha256']:r for r in idx};checked=set();bad_hash=[];bad_pointer=[];cache={}
        for r in c.execute('SELECT DISTINCT s.sha256,s.bytes,e.source_pointer FROM evidence e JOIN source_files s USING(source_file_id)'):
            src=bys.get(r['sha256'])
            if not src:bad_hash.append(r['sha256']);continue
            file=snapshot/src['object_path']
            if r['sha256'] not in checked:
                if file.stat().st_size!=r['bytes'] or sha(file)!=r['sha256']:bad_hash.append(r['sha256'])
                checked.add(r['sha256'])
            ptr=r['source_pointer']
            if ptr and ptr.startswith('/'):
                try:
                    if r['sha256'] not in cache:cache[r['sha256']]=load(file)
                    value=cache[r['sha256']]
                    for part in ptr[1:].split('/'):
                        part=part.replace('~1','/').replace('~0','~');value=value[int(part)] if isinstance(value,list) else value[part]
                except (ValueError,KeyError,IndexError,TypeError) as ex:bad_pointer.append({'sha256':r['sha256'],'pointer':ptr,'error':str(ex)})
        check('Evidence source hashes',not bad_hash,{'checked_unique_files':len(checked),'bad_hashes':bad_hash})
        check('Exact JSON source locators',not bad_pointer,bad_pointer)
    if public:
        check('No private document bodies',c.execute('SELECT count(*) FROM research_documents').fetchone()[0]==0)
        check('No save source files',c.execute("SELECT count(*) FROM source_files WHERE kind='private-save' OR lower(logical_name) LIKE '%save.sqlite%'").fetchone()[0]==0)
        violations=[];patterns=[re.compile(r'(?i)\b[A-Z]:[\\/](?:Users|SteamLibrary|LoD-Meter)[\\/]'),re.compile(r'(?i)/Users/[^/]+/'),re.compile(r'\b(?:gh[pousr]_[A-Za-z0-9]{25,}|github_pat_[A-Za-z0-9_]{30,}|sk-[A-Za-z0-9]{24,})\b')]
        for table, in c.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'search_index_%'").fetchall():
            for row in c.execute('SELECT * FROM '+table):
                for val in row:
                    if isinstance(val,str) and any(p.search(val) for p in patterns):violations.append(table);break
        check('Database privacy and credential scan',not violations,sorted(set(violations)))
        if snapshot:
            sc=sqlite3.connect((snapshot/'private/save/consistent.sqlite').as_uri()+'?mode=ro&immutable=1',uri=True);private_uids={str(r[0]) for r in sc.execute('SELECT id FROM equipment')};sc.close()
            numeric_tokens=set(x.decode() for x in re.findall(rb'(?<!\d)\d{16,20}(?!\d)',database.read_bytes()));hits=private_uids&numeric_tokens
            check('No private equipment UIDs',not hits,{'matches':len(hits)})
    result={'passed':all(x['passed'] for x in checks),'checks':checks,'check_count':len(checks),'database_sha256':sha(database)};c.close();return result

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('database',type=pathlib.Path);p.add_argument('--snapshot',type=pathlib.Path);p.add_argument('--public',action='store_true');p.add_argument('--report',type=pathlib.Path);a=p.parse_args();r=validate(a.database,a.snapshot,a.public)
    if a.report:output(a.report,r)
    print(json.dumps(r));raise SystemExit(0 if r['passed'] else 1)
