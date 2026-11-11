"""Read CURRENT_BUILD.json before querying the matching SQLite database."""
import argparse,json,pathlib,sqlite3
from snapshot import sha

def main():
    p=argparse.ArgumentParser();p.add_argument('--current',type=pathlib.Path,default=pathlib.Path(__file__).resolve().parents[1]/'CURRENT_BUILD.json');p.add_argument('--search');p.add_argument('--equipment',type=int);p.add_argument('--mechanic');p.add_argument('--sql');a=p.parse_args()
    current=json.loads(a.current.read_text(encoding='utf-8'));research=a.current.parent;database=research/current['database_relative_to_research']
    if sha(database)!=current['database_sha256']:raise RuntimeError('Database hash differs from CURRENT_BUILD.json')
    c=sqlite3.connect(database.resolve().as_uri()+'?mode=ro&immutable=1',uri=True);c.row_factory=sqlite3.Row
    if not c.execute('SELECT 1 FROM game_builds WHERE build_id=?',(current['build_id'],)).fetchone():raise RuntimeError('Database does not contain the pinned build')
    if a.equipment is not None:
        result={table:[dict(r) for r in c.execute('SELECT * FROM '+table+' WHERE equipment_id=?',(a.equipment,))] for table in ['equipment','legal_main_stats','legal_substats','legal_orange_effects']}
    elif a.mechanic:
        result=[dict(r) for r in c.execute('SELECT m.*,s.sha256 AS source_sha256,s.logical_name,e.source_pointer FROM mechanics m JOIN evidence e USING(evidence_id) JOIN source_files s USING(source_file_id) WHERE m.slug=?',(a.mechanic,))]
    elif a.sql:result=[dict(r) for r in c.execute(a.sql)]
    else:result=[dict(r) for r in c.execute('SELECT kind,entity_id,title,snippet(search_index,3,\'[\',\']\',\'...\',24) AS excerpt FROM search_index WHERE search_index MATCH ? LIMIT 30',(a.search or 'Thunder',))]
    print(json.dumps(result,ensure_ascii=False,indent=2));c.close()
if __name__=='__main__':main()
