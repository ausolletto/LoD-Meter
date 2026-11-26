"""Query a hash-pinned current index, or explicitly select the historical baseline."""
import argparse,json,pathlib,sqlite3
from snapshot import sha

def main():
    research_root=pathlib.Path(__file__).resolve().parents[1]
    p=argparse.ArgumentParser(description=__doc__);selection=p.add_mutually_exclusive_group()
    selection.add_argument('--current',type=pathlib.Path,help='Alternate CURRENT_BUILD-format manifest (database paths relative to its parent)')
    selection.add_argument('--baseline',action='store_true',help='Query the preserved historical atlas baseline, not the installed build')
    p.add_argument('--search');p.add_argument('--equipment',type=int);p.add_argument('--mechanic');p.add_argument('--sql');a=p.parse_args()
    manifest=(research_root/'mechanics-atlas/BASELINE_BUILD.json') if a.baseline else (a.current or research_root/'CURRENT_BUILD.json')
    current=json.loads(manifest.read_text(encoding='utf-8'));research=research_root if a.baseline else manifest.parent;database=research/current['database_relative_to_research']
    if sha(database)!=current['database_sha256']:raise RuntimeError('Database hash differs from selected manifest: '+manifest.name)
    c=sqlite3.connect(database.resolve().as_uri()+'?mode=ro&immutable=1',uri=True);c.row_factory=sqlite3.Row
    if not c.execute('SELECT 1 FROM game_builds WHERE build_id=?',(current['build_id'],)).fetchone():raise RuntimeError('Database does not contain the pinned build')
    if a.equipment is not None:
        result={table:[dict(r) for r in c.execute('SELECT * FROM '+table+' WHERE equipment_id=?',(a.equipment,))] for table in ['equipment','legal_main_stats','legal_substats','legal_orange_effects']}
    elif a.mechanic:
        result=[dict(r) for r in c.execute('SELECT m.*,s.sha256 AS source_sha256,s.logical_name,e.source_pointer FROM mechanics m JOIN evidence e USING(evidence_id) JOIN source_files s USING(source_file_id) WHERE m.slug=?',(a.mechanic,))]
    elif a.sql:result=[dict(r) for r in c.execute(a.sql)]
    else:result=[dict(r) for r in c.execute('SELECT kind,entity_id,title,snippet(search_index,3,\'[\',\']\',\'...\',24) AS excerpt FROM search_index WHERE search_index MATCH ? LIMIT 30',(a.search or 'Thunder',))]
    if a.baseline:
        result={'scope':'historical-baseline-only','build_id':current['build_id'],'database_sha256':current['database_sha256'],'notice':'Compatibility and confidence in these records describe this pinned historical build. They do not verify the installed update.','result':result}
    print(json.dumps(result,ensure_ascii=False,indent=2));c.close()
if __name__=='__main__':main()
