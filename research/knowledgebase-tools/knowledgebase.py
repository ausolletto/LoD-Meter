"""Build versioned local and sanitized research SQLite databases from a frozen snapshot.

Only standard-library modules are needed after extract_current.py has run.
No game process, source save, network service, or application code is touched.
"""
import argparse, collections, csv, decimal, hashlib, json, pathlib, re, sqlite3, struct
from snapshot import sha, utc

CONFIDENCE={1:'Native-code verified',2:'Configuration verified',3:'Live-game verified',4:'Supported but incomplete',5:'Unknown or contradictory'}
def dumps(v):return json.dumps(v,ensure_ascii=False,sort_keys=True,separators=(',',':'))
def stable(v):return int(hashlib.sha256(str(v).encode()).hexdigest()[:15],16)
def load(p):return json.loads(p.read_text(encoding='utf-8-sig'))
def output(p,data):
    p.parent.mkdir(parents=True,exist_ok=True);p.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8',newline='\n')
def seq(v):return v if isinstance(v,list) else [] if v is None else [v]
def ids(v):return [int(n) for n in re.findall(r'(?<!\d)\d+(?!\d)',str(v or ''))]
def clean_text(s):
    s=re.sub(r'(?i)[a-z]:[\\/][^\s\"<>|]*','[local-source]',str(s))
    s=re.sub(r'(?i)/Users/[^\s\"<>|]*','[local-source]',s)
    return s
def sanitize(v):
    if isinstance(v,dict):return {k:sanitize(x) for k,x in v.items() if k.lower() not in {'instructions','assembly','disassembly','bytes','projectroot','private_path','privatepath','createdatticks','uid','equipmentuid'}}
    if isinstance(v,list):return [sanitize(x) for x in v]
    return clean_text(v) if isinstance(v,str) else v
def config_public(row):
    # Facts/IDs/coefficients/enumerations only. Keep game prose in local raw extraction.
    return {k:v for k,v in row.items() if not any(x in k.lower() for x in ['desc','tip','picture','icon','prefab','fxpath','sound','locpath','probabilitytext'])}
def row_key(table,r,i):
    if table in ['EquipDecomposeConfig','EquipFumo','EquipXilian']:return str(r['Rarity'])
    if table=='ForgeUpgradeConfig':return str(r['Level'])
    if table=='CastleUpgradeContentConfig':return str(r.get('Id'))+':'+str(r.get('Level'))
    if table=='DropGroupConfig':return str(r.get('DropGroupId'))+':'+str(r.get('id'))
    if table=='MainLevelConfig':return str(r.get('Id'))+':'+hashlib.sha256(dumps(r).encode()).hexdigest()[:16]
    if table=='BuffConfig':return str(r.get('BuffID'))+':'+str(r.get('BuffNameLocKey'))
    for k in ['Id','id','ID','HeroId','BuffID','lotteryId','AtrriId','ParamKey','唯一标识','TagName']:
        if k in r:return str(r[k]) if str(r[k]).strip() else '@blank:'+str(i)
    if 'StarUpGroupID' in r:return str(r['StarUpGroupID'])+':'+str(r.get('Star'))
    if 'LevelUpGroupID' in r:return str(r['LevelUpGroupID'])+':'+str(r.get('Level'))
    return '@row:'+str(i)

def representation_only(a,b):
    if isinstance(a,bool) or isinstance(b,bool):return False
    try:return decimal.Decimal(str(a))==decimal.Decimal(str(b)) and type(a)!=type(b)
    except decimal.InvalidOperation:return False

def hash_value(value):
    if isinstance(value,dict):value=value.get('sha256')
    return value.lower() if isinstance(value,str) and re.fullmatch('[0-9a-fA-F]{64}',value) else None

def build_hashes(doc,f=None):
    """Only an explicit assembly + metadata pair proves build compatibility."""
    if not isinstance(doc,dict):return None,None
    f=f if isinstance(f,dict) else {}
    candidates=[]
    for owner in [f,doc]:
        for key in ['compatibility','build']:
            nested=owner.get(key)
            if isinstance(nested,dict):
                candidates.extend([nested.get('buildHashes'),nested.get('hashes'),nested.get('critical_hashes'),nested])
        candidates.extend([owner.get('critical_hashes'),owner.get('hashes'),owner.get('buildHashes'),owner])
    for h in candidates:
        if not isinstance(h,dict):continue
        assembly=h.get('GameAssembly.dll') or h.get('GameAssembly') or h.get('binarySha256') or (h.get('sha256') if 'methods' in h else None)
        metadata=h.get('Legend of Defenders_Data/il2cpp_data/Metadata/global-metadata.dat') or h.get('global-metadata.dat') or h.get('metadata') or h.get('metadataSha256')
        assembly=hash_value(assembly);metadata=hash_value(metadata)
        if assembly:return assembly,metadata
    return None,None

def validate_extraction(extracted,manifest):
    if extracted.get('build_id')!=manifest['build_id']:raise ValueError('Extraction build does not match snapshot manifest')
    tables=extracted.get('tables');sources=extracted.get('sources')
    if not isinstance(tables,dict) or not tables or not isinstance(sources,dict):raise ValueError('Missing extraction tables/sources')
    if set(tables)!=set(sources):raise ValueError('Extraction table/source coverage differs')
    for table,rows in tables.items():
        if not isinstance(rows,list) or any(not isinstance(r,dict) for r in rows):raise ValueError('Invalid config row list: '+table)
        src=sources[table]
        if not isinstance(src,dict) or not all(k in src for k in ['source','path_id','asset_sha256']):raise ValueError('Missing config provenance: '+table)
        if not re.fullmatch('[0-9a-fA-F]{64}',str(src['asset_sha256'])):raise ValueError('Invalid config asset hash: '+table)

SCHEMA='''
PRAGMA foreign_keys=ON;
CREATE TABLE game_builds(build_id TEXT PRIMARY KEY,steam_build_id TEXT,assembly_sha256 TEXT,metadata_sha256 TEXT,verified_utc TEXT,status TEXT);
CREATE TABLE source_files(source_file_id INTEGER PRIMARY KEY,sha256 TEXT UNIQUE NOT NULL CHECK(length(sha256)=64),bytes INTEGER NOT NULL,kind TEXT NOT NULL,logical_name TEXT NOT NULL,modified_utc TEXT);
CREATE TABLE source_occurrences(occurrence_id INTEGER PRIMARY KEY,source_file_id INTEGER NOT NULL REFERENCES source_files,logical_path TEXT NOT NULL UNIQUE);
CREATE TABLE evidence(evidence_id INTEGER PRIMARY KEY,source_file_id INTEGER NOT NULL REFERENCES source_files,source_pointer TEXT,kind TEXT NOT NULL,reference_status TEXT NOT NULL,details_json TEXT NOT NULL);
CREATE TABLE config_tables(table_name TEXT PRIMARY KEY,row_count INTEGER,source_file_id INTEGER REFERENCES source_files,asset_sha256 TEXT NOT NULL);
CREATE TABLE config_rows(build_id TEXT NOT NULL REFERENCES game_builds,table_name TEXT NOT NULL REFERENCES config_tables,row_key TEXT NOT NULL,numeric_id INTEGER,raw_json TEXT NOT NULL,source_file_id INTEGER NOT NULL REFERENCES source_files,PRIMARY KEY(build_id,table_name,row_key));
CREATE TABLE units(unit_id INTEGER PRIMARY KEY,build_id TEXT NOT NULL REFERENCES game_builds,name TEXT,category TEXT,element TEXT,enabled INTEGER,base_attack REAL,attack_interval_raw REAL,crit_rate_raw REAL,crit_damage_raw REAL,weapon_types TEXT,raw_json TEXT NOT NULL,evidence_id INTEGER NOT NULL REFERENCES evidence);
CREATE TABLE unit_skills(unit_id INTEGER REFERENCES units,skill_group_id INTEGER,source_field TEXT,PRIMARY KEY(unit_id,skill_group_id,source_field));
CREATE TABLE unit_progression(unit_id INTEGER REFERENCES units,kind TEXT,row_key TEXT,raw_json TEXT,evidence_id INTEGER REFERENCES evidence,PRIMARY KEY(unit_id,kind,row_key));
CREATE TABLE config_reference_gaps(gap_id INTEGER PRIMARY KEY,unit_id INTEGER REFERENCES units,missing_skill_group_id INTEGER,unit_enabled INTEGER,evidence_id INTEGER REFERENCES evidence,note TEXT,UNIQUE(unit_id,missing_skill_group_id));
CREATE TABLE skill_levels(skill_table TEXT,row_id INTEGER,group_id INTEGER,skill_level INTEGER,name TEXT,cooldown_raw REAL,initial_cooldown_raw REAL,raw_json TEXT,evidence_id INTEGER REFERENCES evidence,PRIMARY KEY(skill_table,row_id));
CREATE TABLE skill_parameters(skill_table TEXT,row_id INTEGER,field TEXT,raw_value TEXT,unit_raw TEXT,normalized_value REAL,normalized_unit TEXT,PRIMARY KEY(skill_table,row_id,field),FOREIGN KEY(skill_table,row_id) REFERENCES skill_levels);
CREATE TABLE equipment(equipment_id INTEGER PRIMARY KEY,item_id INTEGER,name TEXT,category TEXT,rarity INTEGER,main_pool TEXT,sub_pool TEXT,orange_pools TEXT,entry_weights TEXT,raw_json TEXT,evidence_id INTEGER REFERENCES evidence);
CREATE TABLE equipment_affixes(affix_id INTEGER PRIMARY KEY,pool_id INTEGER,effect TEXT,unit_raw TEXT,min_raw REAL,max_raw REAL,upgrade_per_level REAL,enabled INTEGER,weight REAL,range_raw TEXT,raw_json TEXT,evidence_id INTEGER REFERENCES evidence);
CREATE TABLE orange_effects(group_id INTEGER PRIMARY KEY,name TEXT,raw_json TEXT,evidence_id INTEGER REFERENCES evidence);
CREATE TABLE orange_research(group_id INTEGER PRIMARY KEY REFERENCES orange_effects,status TEXT,activation_event TEXT,internal_cooldown_seconds REAL,stacking_json TEXT,carrier_eligibility_json TEXT,retrigger_policy_json TEXT,related_findings_json TEXT,evidence_id INTEGER REFERENCES evidence);
CREATE TABLE equipment_legality(equipment_id INTEGER REFERENCES equipment,kind TEXT CHECK(kind IN ('main','sub','orange')),affix_id INTEGER REFERENCES equipment_affixes,effect_group_id INTEGER,PRIMARY KEY(equipment_id,kind,affix_id));
CREATE TABLE talents(talent_id INTEGER PRIMARY KEY,group_id INTEGER,name TEXT,raw_json TEXT,evidence_id INTEGER REFERENCES evidence);
CREATE TABLE treasures(treasure_id INTEGER PRIMARY KEY,name TEXT,skill_ids TEXT,enabled INTEGER,raw_json TEXT,evidence_id INTEGER REFERENCES evidence);
CREATE TABLE enemies(enemy_id INTEGER PRIMARY KEY,name TEXT,is_boss INTEGER,base_hp REAL,hp_increment REAL,base_attack REAL,attack_increment REAL,raw_json TEXT,evidence_id INTEGER REFERENCES evidence);
CREATE TABLE buffs(buff_row_key TEXT PRIMARY KEY,buff_id INTEGER NOT NULL,name TEXT,raw_json TEXT,evidence_id INTEGER REFERENCES evidence);
CREATE TABLE summons(summon_id INTEGER PRIMARY KEY,name TEXT,raw_json TEXT,evidence_id INTEGER REFERENCES evidence);
CREATE TABLE native_methods(method_id INTEGER PRIMARY KEY,build_id TEXT REFERENCES game_builds,qualified_name TEXT,rva TEXT,signature_json TEXT,source_file_id INTEGER REFERENCES source_files,source_pointer TEXT,checked_instruction_count INTEGER,mismatched_instruction_count INTEGER,instruction_bytes_sha256 TEXT);
CREATE TABLE mechanics(mechanic_id INTEGER PRIMARY KEY,slug TEXT UNIQUE NOT NULL,name TEXT NOT NULL,source_build_id TEXT NOT NULL REFERENCES game_builds,confidence INTEGER NOT NULL CHECK(confidence BETWEEN 1 AND 5),original_status TEXT,rule TEXT,formula TEXT,conditions_json TEXT,limitations_json TEXT,game_ids_json TEXT,evidence_id INTEGER NOT NULL REFERENCES evidence,record_json TEXT NOT NULL,current_build_compatible INTEGER NOT NULL CHECK(current_build_compatible IN(0,1)));
CREATE TABLE mechanic_revisions(revision_id INTEGER PRIMARY KEY,mechanic_id INTEGER NOT NULL REFERENCES mechanics,source_file_id INTEGER NOT NULL REFERENCES source_files,source_pointer TEXT,source_build_id TEXT NOT NULL REFERENCES game_builds,original_status TEXT,record_json TEXT NOT NULL);
CREATE TABLE mechanic_evidence(mechanic_id INTEGER REFERENCES mechanics,evidence_id INTEGER REFERENCES evidence,PRIMARY KEY(mechanic_id,evidence_id));
CREATE TABLE mechanic_conditions(condition_id INTEGER PRIMARY KEY,mechanic_id INTEGER REFERENCES mechanics,condition TEXT);
CREATE TABLE mechanic_conflicts(conflict_id INTEGER PRIMARY KEY,mechanic_id INTEGER REFERENCES mechanics,description TEXT,evidence_id INTEGER REFERENCES evidence);
CREATE TABLE mechanic_synergies(synergy_id TEXT PRIMARY KEY,name TEXT,mechanic_ids_json TEXT,conditions_json TEXT,limitations_json TEXT,record_json TEXT,evidence_id INTEGER REFERENCES evidence);
CREATE TABLE open_questions(question_id INTEGER PRIMARY KEY,mechanic_id INTEGER REFERENCES mechanics,question TEXT,reason TEXT,evidence_id INTEGER REFERENCES evidence);
CREATE TABLE build_changes(change_id INTEGER PRIMARY KEY,kind TEXT,source_file_id INTEGER REFERENCES source_files,table_name TEXT,row_key TEXT,field TEXT,old_json TEXT,new_json TEXT,assessment TEXT);
CREATE TABLE research_documents(document_id INTEGER PRIMARY KEY,source_file_id INTEGER REFERENCES source_files,title TEXT,content TEXT);
CREATE VIRTUAL TABLE search_index USING fts5(kind,entity_id UNINDEXED,title,body);
CREATE INDEX config_numeric_id ON config_rows(table_name,numeric_id);
CREATE INDEX skill_groups ON skill_levels(group_id,skill_level);
CREATE INDEX affix_pool ON equipment_affixes(pool_id);
CREATE INDEX legality_effect ON equipment_legality(effect_group_id,equipment_id);
CREATE INDEX native_name ON native_methods(qualified_name);
CREATE INDEX mechanics_confidence ON mechanics(confidence,current_build_compatible);
CREATE INDEX revisions_mechanic ON mechanic_revisions(mechanic_id);
CREATE VIEW current_native_mechanics AS SELECT * FROM mechanics WHERE confidence=1 AND current_build_compatible=1;
CREATE VIEW legal_main_stats AS SELECT l.equipment_id,a.* FROM equipment_legality l JOIN equipment_affixes a USING(affix_id) WHERE l.kind='main';
CREATE VIEW legal_substats AS SELECT l.equipment_id,a.* FROM equipment_legality l JOIN equipment_affixes a USING(affix_id) WHERE l.kind='sub';
CREATE VIEW legal_orange_effects AS SELECT l.equipment_id,l.affix_id,l.effect_group_id,o.name FROM equipment_legality l LEFT JOIN orange_effects o ON o.group_id=l.effect_group_id WHERE l.kind='orange';
'''

class Compiler:
    def __init__(self,root,out,public=False):
        self.root=root;self.out=out;self.public=public;out.mkdir(parents=True,exist_ok=True)
        self.manifest=load(root/'build-manifest.json');self.build=self.manifest['build_id'];self.index=load(root/'private/source-index.json');self.sources={x['logical_path']:x for x in self.index}
        self.extracted=load(root/'extracted/config-tables.json');validate_extraction(self.extracted,self.manifest);self.tables=self.extracted['tables'];self.armory=load(root/'extracted/armory-data.json')
        self.loc={r['key']:r.get('en') for r in self.armory.get('loc',[]) if isinstance(r,dict) and 'key' in r};self.db=out/'knowledgebase.sqlite'
        if self.db.exists():raise FileExistsError(self.db)
        self.c=sqlite3.connect(self.db);self.c.executescript(SCHEMA);self.blank_rows=[];self.finding_candidates={};self.imported=0;self.missing_refs=[];self.native_source_checks=[]
        self.c.execute('INSERT INTO game_builds VALUES (?,?,?,?,?,?)',(self.build,self.manifest['steam_build_id'],self.manifest['critical_hashes']['GameAssembly.dll'],self.manifest['critical_hashes']['Legend of Defenders_Data/il2cpp_data/Metadata/global-metadata.dat'],self.manifest['extracted_utc'],'installed-files-verified'))
        self.c.execute('INSERT INTO game_builds VALUES (?,?,?,?,?,?)',('historical-build-unspecified',None,None,None,None,'source-build-not-pinned'))
        if not public:
            for s in self.index:self.source(s['logical_path'])
    def read(self,logical):return load(self.root/self.sources[logical]['object_path'])
    def source(self,logical):
        s=self.sources[logical];sid=stable(s['sha256']);label=logical
        if self.public and (s['kind']=='private-save' or logical.startswith(('preset','live-save','prior-work/backup'))):label='private-source/'+s['sha256'][:16]
        self.c.execute('INSERT OR IGNORE INTO source_files VALUES (?,?,?,?,?,?)',(sid,s['sha256'],s['bytes'],s['kind'],label,s['modified_utc']))
        self.c.execute('INSERT OR IGNORE INTO source_occurrences VALUES (?,?,?)',(stable(logical),sid,label));return sid
    def generated_source(self,path,logical,kind):
        s=dict(logical_path=logical,sha256=sha(path),bytes=path.stat().st_size,kind=kind,modified_utc=utc(path.stat().st_mtime),object_path=path.relative_to(self.root).as_posix());self.sources[logical]=s;return self.source(logical)
    def evidence(self,sid,pointer,kind,detail=None,status='resolved'):
        detail=sanitize(detail or {});key=stable(dumps([sid,pointer,kind,detail]));self.c.execute('INSERT OR IGNORE INTO evidence VALUES (?,?,?,?,?,?)',(key,sid,pointer,kind,status,dumps(detail)));return key
    def name(self,row,key='Name'):
        return self.loc.get(row.get(key+'LocKey')) or row.get(key) or ''
    def raw(self,row):return dumps(config_public(row) if self.public else row)
    def configs(self):
        eid_by_table={}
        for table,rows in self.tables.items():
            src=self.extracted['sources'][table];sid=self.source(src['source']);eid_by_table[table]=self.evidence(sid,f"TextAsset:{src['path_id']}",'configuration',dict(table=table,asset_sha256=src['asset_sha256']))
            self.c.execute('INSERT INTO config_tables VALUES (?,?,?,?)',(table,len(rows),sid,src['asset_sha256']))
            seen=set()
            for i,r in enumerate(rows):
                key=row_key(table,r,i)
                if key in seen:raise ValueError('Duplicate stable config ID '+table+':'+key)
                seen.add(key)
                if key.startswith('@blank:'):self.blank_rows.append(dict(table=table,row=i));continue
                numeric=next((r[k] for k in ['Id','id','ID','HeroId','BuffID','lotteryId','AtrriId','ParamKey','唯一标识','TagName'] if k in r and str(r[k]).isdigit()),None)
                self.c.execute('INSERT INTO config_rows VALUES (?,?,?,?,?,?)',(self.build,table,key,int(numeric) if numeric is not None else None,self.raw(r),sid))
        e=lambda t:eid_by_table[t]
        for r in self.tables['CharactorConfig']:
            if not str(r.get('HeroId','')).strip():continue
            uid=int(r['HeroId']);self.c.execute('INSERT INTO units VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)',(uid,self.build,self.name(r),r.get('Type'),r.get('Element'),int(r.get('Onoff') or 0),r.get('OriAtk'),r.get('OriAtkSpd'),r.get('CritRate'),r.get('CritDamage'),r.get('Weapon'),self.raw(r),e('CharactorConfig')))
            for sg in ids(r.get('Skill')):self.c.execute('INSERT OR IGNORE INTO unit_skills VALUES (?,?,?)',(uid,sg,'Skill'))
            for tab,group,kind in [('CharactorUpgradeConfig','StarUpGroupID','star'),('CharactorLevelUpConfig','LevelUpGroupID','level')]:
                for i,pr in enumerate(self.tables[tab]):
                    if str(pr.get(group))!=str(r.get(group)):continue
                    self.c.execute('INSERT INTO unit_progression VALUES (?,?,?,?,?)',(uid,kind,row_key(tab,pr,i),self.raw(pr),e(tab)))
                    for field in ['SkillAdd','SkillUpgrade','SkillID']:
                        for sg in ids(pr.get(field)):
                            if sg:self.c.execute('INSERT OR IGNORE INTO unit_skills VALUES (?,?,?)',(uid,sg,kind+':'+field))
        for table in ['SkillConfig','OtherSkillConfig']:
            for r in self.tables[table]:
                if not str(r.get('Id','')).isdigit():continue
                self.c.execute('INSERT INTO skill_levels VALUES (?,?,?,?,?,?,?,?,?)',(table,int(r['Id']),r['GroupId'],r['SkillLevel'],self.name(r),r.get('CD'),r.get('InitCD'),self.raw(r),e(table)))
                for field,value in r.items():
                    if not field.startswith('EffectParam') and not field.startswith('OtherEffectParam'):continue
                    unit=r.get(field.replace('Param','Type'),'');normalized=None;normalized_unit=None
                    if str(value).strip() and ',' not in str(value):
                        try:
                            factor={'千分比':(0.001,'ratio'),'百分比':(0.01,'ratio'),'毫秒':(0.001,'seconds'),'秒':(1,'seconds'),'固定':(1,'fixed')}.get(unit)
                            if factor:normalized=float(value)*factor[0];normalized_unit=factor[1]
                        except ValueError:pass
                    self.c.execute('INSERT INTO skill_parameters VALUES (?,?,?,?,?,?,?)',(table,int(r['Id']),field,str(value),unit,normalized,normalized_unit))
        items={str(r.get('Id')):r for r in self.tables['ItemConfig']}
        for r in self.tables['EquipConfig']:
            it=items.get(str(r['Id']),{});self.c.execute('INSERT INTO equipment VALUES (?,?,?,?,?,?,?,?,?,?,?)',(int(r['Id']),int(r['Id']) if it else None,self.name(r),r['Type'],it.get('Rare'),r['Attribute'],r['EntryPool'],r['Skill1GroupID'],r['EntryWeight'],self.raw(r),e('EquipConfig')))
        for r in self.tables['EquipAttributeConfig']:
            values=str(r.get('AttributeValueRange','')).split(',');lo=hi=None
            if len(values)==2:
                try:lo,hi=map(float,values)
                except ValueError:pass
            self.c.execute('INSERT INTO equipment_affixes VALUES (?,?,?,?,?,?,?,?,?,?,?,?)',(int(r['Id']),int(r['GroupID']),r['AttributeEffect'],r['IsFixed'],lo,hi,r['UpgradeNum'],r['ison'],r['Weight'],r['AttributeValueRange'],self.raw(r),e('EquipAttributeConfig')))
        orange_groups=set()
        all_orange_pools=set(p for r in self.tables['EquipConfig'] for p in ids(r['Skill1GroupID']))
        orange_groups.update(int(a['AttributeValueRange']) for a in self.tables['EquipAttributeConfig'] if a['GroupID'] in all_orange_pools and str(a['AttributeValueRange']).isdigit())
        for r in self.tables['EquipConfig']:
            for kind,field in [('main','Attribute'),('sub','EntryPool'),('orange','Skill1GroupID')]:
                pools=ids(r[field])
                for a in self.tables['EquipAttributeConfig']:
                    if a['GroupID'] not in pools or a['ison']!=1 or a['Weight']<=0:continue
                    effect=int(a['AttributeValueRange']) if kind=='orange' and str(a['AttributeValueRange']).isdigit() else None
                    if effect:orange_groups.add(effect)
                    self.c.execute('INSERT INTO equipment_legality VALUES (?,?,?,?)',(int(r['Id']),kind,int(a['Id']),effect))
        for g in sorted(orange_groups):
            rows=[r for r in self.tables['OtherSkillConfig'] if int(r['GroupId'])==g]
            self.c.execute('INSERT INTO orange_effects VALUES (?,?,?,?)',(g,self.name(rows[0]) if rows else None,dumps([config_public(r) if self.public else r for r in rows]),e('OtherSkillConfig')))
        research=self.read('workspace/MECHANICS_EVIDENCE.json');rsid=self.source('workspace/MECHANICS_EVIDENCE.json')
        for i,g in enumerate(research.get('gearSkills',[])):
            if g.get('gameId') not in orange_groups:continue
            self.c.execute('INSERT INTO orange_research VALUES (?,?,?,?,?,?,?,?,?)',(g['gameId'],g.get('status'),g.get('activationEvent'),g.get('internalCooldownSeconds'),dumps(g.get('stacking')),dumps(g.get('carrierEligibility')),dumps(g.get('retriggerPolicy')),dumps(g.get('relatedFindings',[])),self.evidence(rsid,f'/gearSkills/{i}','research-finding')))
        for r in self.tables['TalentNodeConfig']:self.c.execute('INSERT INTO talents VALUES (?,?,?,?,?)',(int(r['Id']),r.get('GroupId'),self.name(r),self.raw(r),e('TalentNodeConfig')))
        for r in self.tables['TreasureConfig']:self.c.execute('INSERT INTO treasures VALUES (?,?,?,?,?,?)',(int(r['Id']),self.name(r),r.get('SkillId'),r.get('isOn'),self.raw(r),e('TreasureConfig')))
        for r in self.tables['MonsterConfig']:self.c.execute('INSERT INTO enemies VALUES (?,?,?,?,?,?,?,?,?)',(int(r['Id']),self.name(r,'MonsterName'),r.get('isBoss'),r.get('baseHp'),r.get('IncreaseHp'),r.get('baseATK'),r.get('IncreaseATK'),self.raw(r),e('MonsterConfig')))
        for i,r in enumerate(self.tables['BuffConfig']):
            if str(r.get('BuffID','')).isdigit():self.c.execute('INSERT INTO buffs VALUES (?,?,?,?,?)',(row_key('BuffConfig',r,i),int(r['BuffID']),self.name(r,'BuffName'),self.raw(r),e('BuffConfig')))
        for r in self.tables['SummonerConfig']:self.c.execute('INSERT INTO summons VALUES (?,?,?,?)',(int(r['Id']),self.name(r,'MonsterName'),self.raw(r),e('SummonerConfig')))
        gaps=self.c.execute('SELECT DISTINCT u.unit_id,u.skill_group_id,n.enabled FROM unit_skills u JOIN units n USING(unit_id) LEFT JOIN skill_levels s ON s.group_id=u.skill_group_id WHERE s.row_id IS NULL').fetchall()
        for unit,group,enabled in gaps:
            note='The installed configuration references this skill group but supplies no SkillConfig/OtherSkillConfig rows. Preserve the reference; do not invent skill behavior.'
            self.c.execute('INSERT INTO config_reference_gaps VALUES (?,?,?,?,?,?)',(stable([unit,group]),unit,group,enabled,e('CharactorConfig'),note))
            self.c.execute('INSERT INTO open_questions VALUES (?,?,?,?,?)',(stable(['config-gap',unit,group]),None,f'Unit {unit} references missing skill group {group}',note,e('CharactorConfig')))
        print('Configuration tables normalized',flush=True)
    def build_of(self,doc,f=None):
        assembly,metadata=build_hashes(doc,f)
        current=self.manifest['critical_hashes']
        if assembly and metadata and assembly==current['GameAssembly.dll'] and metadata==current['Legend of Defenders_Data/il2cpp_data/Metadata/global-metadata.dat']:return self.build
        if not assembly:return 'historical-build-unspecified'
        bid='historical-'+str(assembly)[:12]+'-'+str(metadata or 'unknown')[:12]
        self.c.execute('INSERT OR IGNORE INTO game_builds VALUES (?,?,?,?,?,?)',(bid,None,assembly,metadata,None,'historical-source-manifest'));return bid
    def resolve(self,ref,origin):
        ref=str(ref or '').replace('\\','/');candidates=[]
        if ref in self.sources:return ref
        if ref.startswith('research/') or ref in ['MECHANICS_EVIDENCE.json','mechanics-database.json']:
            if '/research/' in origin:candidates.append(origin.split('/research/')[0]+'/'+ref)
            candidates.append('workspace/'+ref)
        candidates.extend([origin.rsplit('/',1)[0]+'/'+ref])
        for x in candidates:
            if x in self.sources:return x
        for s in self.index:
            if s['private_path'].replace('\\','/')==ref:return s['logical_path']
        if ref and not re.match(r'^[a-z]:',ref,re.I):
            matches=[x for x in self.sources if x.endswith('/'+ref)]
            if matches:return min(matches,key=len)
        return None
    def collect_findings(self):
        seen_sources=set()
        for src in sorted(self.index,key=lambda s:(len(s['logical_path']),s['logical_path'])):
            logical=src['logical_path']
            if src['sha256'] in seen_sources or not logical.endswith('.json') or src['bytes']>20_000_000:continue
            if not any(s in logical.lower() for s in ['mechanic','findings','synerg','compatibility','interactions','evidence-ledger','native-contract']):continue
            seen_sources.add(src['sha256'])
            try:doc=self.read(logical)
            except (ValueError,UnicodeError):continue
            if not isinstance(doc,dict):continue
            for field in ['findings','entries','claims']:
                values=doc.get(field,[])
                if not isinstance(values,list):continue
                for i,f in enumerate(values):
                    if not isinstance(f,dict) or not f.get('id') or not (f.get('statement') or f.get('claim') or f.get('rule')):continue
                    f=sanitize(f);slug=str(f['id']);self.finding_candidates.setdefault(slug,[]).append(dict(record=f,source=logical,pointer=f'/{field}/{i}',build=self.build_of(doc,f)))
            if logical.endswith('SYNERGY_MATRIX.json') and 'workspace/research/'==logical[:19]:
                sid=self.source(logical)
                for i,c in enumerate(doc.get('combinations',[])):
                    evid=self.evidence(sid,f'/combinations/{i}','research-finding');c=sanitize(c)
                    self.c.execute('INSERT OR IGNORE INTO mechanic_synergies VALUES (?,?,?,?,?,?,?)',(c['id'],c.get('label'),dumps(c.get('findingIds',[])),dumps(c.get('activationRequirements',[])+c.get('compatibilityRequirements',[])),dumps(c.get('knownConflicts',[])),dumps(c),evid))
        for slug,variants in self.finding_candidates.items():
            def priority(v):
                p=v['source'];return (v['build']==self.build,p.startswith('workspace/research/') or p=='workspace/MECHANICS_EVIDENCE.json',not any(x in p for x in ['backup','history','archive','prior-evidence']),self.sources[p]['modified_utc'],len(dumps(v['record'])))
            winner=max(variants,key=priority);f=winner['record'];sid=self.source(winner['source']);mid=stable(slug);eid=self.evidence(sid,winner['pointer'],'research-finding',{'original_status':f.get('status')})
            refs=seq(f.get('evidence'))+seq(f.get('sourceReferences'))+seq(f.get('nativeFunctions'));eids=[];kinds=[];native_reference_builds=[]
            for ref in refs:
                if not isinstance(ref,dict):continue
                requested=ref.get('file') or ref.get('source');resolved=self.resolve(requested,winner['source']);rsid=self.source(resolved) if resolved else sid
                status='resolved' if resolved else 'unresolved-reference';kind=ref.get('kind','unspecified')
                reid=self.evidence(rsid,ref.get('jsonPointer') or ref.get('pointer'),kind,ref,status);eids.append(reid)
                if resolved:
                    kinds.append(kind.lower())
                    if 'native' in kind.lower():
                        try:native_reference_builds.append(self.build_of(self.read(resolved)))
                        except (ValueError,UnicodeError,TypeError):native_reference_builds.append('historical-build-unspecified')
                elif requested:self.missing_refs.append({'mechanic':slug,'reference':clean_text(requested)})
            status=str(f.get('status','unverified')).lower();confidence=5
            if status=='confirmed':
                if any('native' in k for k in kinds):confidence=1
                elif any('config' in k for k in kinds):confidence=2
                elif any('live' in k or 'controlled' in k for k in kinds):confidence=3
                else:confidence=4
            elif status in ['inferred','supported']:confidence=4
            conditions=seq(f.get('condition'))+seq(f.get('activationRequirements'))+seq(f.get('compatibilityRequirements'))+seq(f.get('triggerConditions'))
            limits=seq(f.get('conflicts'))+seq(f.get('knownConflicts'))+seq(f.get('unknowns'))
            compatible=winner['build']==self.build
            if native_reference_builds and any(b!=self.build for b in native_reference_builds):
                compatible=False
                limits.append('One or more native evidence sources lack a matching assembly and metadata pair; historical offsets are not current mappings.')
            if not compatible:limits.append('Source build or native reference identity is not verified against the current installation.')
            if any(r['mechanic']==slug for r in self.missing_refs):
                compatible=False
                limits.append('Some source references were not resolved; inspect evidence.reference_status.')
            rule=f.get('statement') or f.get('claim') or f.get('rule');formula=f.get('formula');name=f.get('name') or f.get('title') or slug
            self.c.execute('INSERT INTO mechanics VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)',(mid,slug,name,winner['build'],confidence,f.get('status'),rule,formula if isinstance(formula,str) else dumps(formula) if formula is not None else None,dumps(conditions),dumps(limits),dumps(f.get('gameIds',[])),eid,dumps(f),int(compatible)))
            for reid in set(eids+[eid]):self.c.execute('INSERT INTO mechanic_evidence VALUES (?,?)',(mid,reid))
            for condition in conditions:self.c.execute('INSERT OR IGNORE INTO mechanic_conditions VALUES (?,?,?)',(stable([mid,condition]),mid,dumps(condition) if not isinstance(condition,str) else condition))
            for conflict in limits:self.c.execute('INSERT OR IGNORE INTO mechanic_conflicts VALUES (?,?,?,?)',(stable([mid,conflict]),mid,dumps(conflict) if not isinstance(conflict,str) else conflict,eid))
            retained=set()
            for v in variants:
                record=dumps(v['record']);rh=hashlib.sha256(record.encode()).hexdigest()
                if rh in retained:continue
                retained.add(rh);self.c.execute('INSERT OR IGNORE INTO mechanic_revisions VALUES (?,?,?,?,?,?,?)',(stable([slug,rh]),mid,self.source(v['source']),v['pointer'],v['build'],v['record'].get('status'),record))
            if confidence>=4 or limits:
                q=f.get('resolvingTest') or f.get('reproducibleTest') or '; '.join(str(x) for x in limits) or rule
                self.c.execute('INSERT INTO open_questions VALUES (?,?,?,?,?)',(stable('question:'+slug),mid,q,CONFIDENCE[confidence] if confidence>=4 else 'Scope limitation; established rule retained',eid))
        print('Mechanics imported: '+str(len(self.finding_candidates)),flush=True)
    def native(self):
        source=self.sources['installed/GameAssembly.dll'];image=(self.root/source['object_path']).read_bytes();pe=struct.unpack_from('<I',image,0x3c)[0];sections=[];n=struct.unpack_from('<H',image,pe+6)[0];opt=struct.unpack_from('<H',image,pe+20)[0]
        for i in range(n):
            at=pe+24+opt+i*40;vs,va,rs,rp=struct.unpack_from('<IIII',image,at+8);sections.append((va,max(vs,rs),rp))
        def disk(rva,count):
            for va,size,rp in sections:
                if va<=rva<va+size:return image[rp+rva-va:rp+rva-va+count]
            return b''
        for logical in ['workspace/research/native-functions.json','workspace/research/skills-synergies/native-offline.json']:
            doc=self.read(logical);methods=doc if isinstance(doc,list) else doc.get('methods',[]);sid=self.source(logical)
            source_build=self.build_of(doc);source_counts={'source':logical,'source_build_id':source_build,'current_build_compatible':source_build==self.build,'method_count':len(methods),'methods_with_mismatching_old_offsets':0,'compared_image_build_id':self.build}
            if not isinstance(methods,list):raise ValueError('Native method archive is not a list: '+logical)
            for i,m in enumerate(methods):
                count=bad=0;digest=hashlib.sha256()
                for ins in m.get('instructions',[]):
                    raw=ins.get('bytes');rva=ins.get('rva')
                    if not isinstance(raw,list) or not rva:continue
                    raw=bytes(raw);digest.update(raw);count+=1
                    if disk(int(rva,16),len(raw))!=raw:bad+=1
                source_counts['methods_with_mismatching_old_offsets']+=int(bad>0)
                name=m.get('class','')+'.'+m.get('name','');key=stable([source_build,logical,name,m.get('rva')]);sig={k:m.get(k) for k in ['parameters','returns','truncated','boundaryNextKnownRva'] if k in m}
                self.c.execute('INSERT OR IGNORE INTO native_methods VALUES (?,?,?,?,?,?,?,?,?,?)',(key,source_build,name,m.get('rva'),dumps(sig),sid,('/' if isinstance(doc,list) else '/methods/')+str(i),count,bad,digest.hexdigest()))
            self.native_source_checks.append(source_counts)
        print('Archived native bytes compared at historical offsets; not a current method remap',flush=True)
    def comparison(self):
        changes=[];comparisons=[];seen=set()
        def add(kind,sid,table,key,field,old,new,assessment):
            cid=stable(dumps([kind,sid,table,key,field,old,new]));self.c.execute('INSERT OR IGNORE INTO build_changes VALUES (?,?,?,?,?,?,?,?,?)',(cid,kind,sid,table,key,field,dumps(old),dumps(new),assessment))
        candidates=[s for s in self.index if s['logical_path'].endswith('config-tables.json')]
        for src in sorted(candidates,key=lambda x:len(x['logical_path'])):
            if src['sha256'] in seen:continue
            seen.add(src['sha256']);old=self.read(src['logical_path']);old=old.get('tables',{});sid=self.source(src['logical_path']);count=0
            for table,rows in old.items():
                now={row_key(table,r,i):r for i,r in enumerate(self.tables.get(table,[]))};prior={row_key(table,r,i):r for i,r in enumerate(rows)}
                for key in set(now)|set(prior):
                    a=prior.get(key,{});b=now.get(key,{})
                    for field in set(a)|set(b):
                        if a.get(field)!=b.get(field):
                            count+=1
                            if self.public and field not in config_public({field:None}):continue
                            add('configuration',sid,table,key,field,a.get(field),b.get(field),'Historical extraction versus current installation; export provenance does not prove a chronological patch.')
            comparisons.append({'source':src['logical_path'],'source_sha256':src['sha256'],'different_fields':count})
        # Compare bundled wiki and ARMORY facts against authoritative current config.
        wiki=load(self.root/'extracted/wiki-data.json');wsid=self.source('installed/Legend of Defenders_Data/StreamingAssets/CastleWiki/Content/index.html')
        wiki_levels=[r for v in wiki.get('skillLevels',{}).values() for r in v] if isinstance(wiki.get('skillLevels'),dict) else wiki.get('skillLevels',[])
        for label,old,t in [('wiki.heroes',wiki.get('heroes',[]),'CharactorConfig'),('wiki.skills', [r for r in wiki_levels if int(r.get('GroupId',0))<20000000],'SkillConfig'),('wiki.otherSkills',[r for r in wiki_levels if int(r.get('GroupId',0))>=20000000],'OtherSkillConfig'),('wiki.monsters',wiki.get('monsters',[]),'MonsterConfig'),('armory.equip',self.armory.get('equip',[]),'EquipConfig'),('armory.attrs',self.armory.get('attrs',[]),'EquipAttributeConfig'),('armory.skillData',self.armory.get('skillData',[]),'OtherSkillConfig')]:
            if not isinstance(old,list):continue
            now={row_key(t,r,i):r for i,r in enumerate(self.tables[t])};changed=0
            for i,r in enumerate(old):
                if not isinstance(r,dict):continue
                key=row_key(t,r,i);cur=now.get(key)
                if cur is None:continue
                for field in set(r)&set(cur):
                    if r[field]!=cur[field]:
                        changed+=1
                        if self.public and field not in config_public({field:None}):continue
                        only_type=representation_only(r[field],cur[field])
                        add('representation-only' if only_type else 'bundled-reference-conflict',wsid,t,key,field,r[field],cur[field],label+(' uses a different JSON type for the same numeric value; no numeric change.' if only_type else ' differs from current packaged config; prefer packaged config for this field.'))
            comparisons.append({'source':label,'different_shared_fields':changed})
        archived=self.read('workspace/research/archive-audit.json');asid=self.source('workspace/research/archive-audit.json')
        for r in archived.get('archives',[]):
            name=pathlib.PureWindowsPath(r['file']).name
            if name not in ['GameAssembly.dll','global-metadata.dat']:continue
            cur=self.manifest['critical_hashes']['GameAssembly.dll' if name=='GameAssembly.dll' else 'Legend of Defenders_Data/il2cpp_data/Metadata/global-metadata.dat']
            add('binary-hash',asid,None,None,name,r['sha256'],cur,'Older archive differs: its method offsets/hook signatures cannot transfer. This does not establish a formula change.')
            if name=='GameAssembly.dll':
                oldmeta=next((a['sha256'] for a in archived.get('archives',[]) if pathlib.PureWindowsPath(a['file']).name=='global-metadata.dat'),None)
                self.c.execute('INSERT OR IGNORE INTO game_builds VALUES (?,?,?,?,?,?)',('historical-'+r['sha256'][:12],None,r['sha256'],oldmeta,None,'prior-audit-reported; archive not rehashed'))
        baseline=self.read('workspace/research/CURRENT_BUILD.json') if 'workspace/research/CURRENT_BUILD.json' in self.sources else self.read('workspace/MECHANICS_EVIDENCE.json')
        old_hashes=build_hashes(baseline);current_hashes=build_hashes(self.manifest)
        matches=all(old_hashes) and old_hashes==current_hashes
        output(self.out/'comparison-summary.json',{'current_build':self.build,'comparisons':comparisons,'current_native_image_matches_latest_research':bool(matches),'method_signature_comparison':('Baseline assembly and metadata hashes match. Inspect each source-specific byte check and provenance before using a method.' if matches else 'Baseline assembly/metadata identities differ or are incomplete. Old-RVA byte comparisons are compatibility diagnostics only, not current method mappings or evidence of changed runtime behavior. Re-resolve signatures and callers before using native findings.'),'native_source_checks':self.native_source_checks,'blank_config_rows':self.blank_rows})
    def index_documents(self):
        if not self.public:
            seen=set()
            for src in self.index:
                if src['sha256'] in seen:continue
                logical=src['logical_path']
                if not logical.endswith(('.md','.txt')) or src['bytes']>2_000_000 or '.asm.' in logical or any(k in logical.lower() for k in ['disassembly','native-review','native-disk']):continue
                seen.add(src['sha256']);text=(self.root/src['object_path']).read_text(encoding='utf-8',errors='replace');sid=self.source(logical);did=stable(src['sha256'])
                self.c.execute('INSERT INTO research_documents VALUES (?,?,?,?)',(did,sid,logical,text));self.c.execute('INSERT INTO search_index VALUES (?,?,?,?)',('document',str(did),logical,text))
        for kind,sql in [('unit','SELECT unit_id,name,raw_json FROM units'),('equipment','SELECT equipment_id,name,raw_json FROM equipment'),('enemy','SELECT enemy_id,name,raw_json FROM enemies'),('mechanic','SELECT slug,name,rule || char(10) || coalesce(formula,\'\') || char(10) || conditions_json || char(10) || limitations_json FROM mechanics')]:
            for key,name,body in self.c.execute(sql).fetchall():self.c.execute('INSERT INTO search_index VALUES (?,?,?,?)',(kind,str(key),name,body))
    def finish(self):
        self.c.commit();integrity=self.c.execute('PRAGMA integrity_check').fetchone()[0];foreign=self.c.execute('PRAGMA foreign_key_check').fetchall()
        assert integrity=='ok' and not foreign,(integrity,foreign)
        counts={name:self.c.execute('SELECT count(*) FROM '+name).fetchone()[0] for name, in self.c.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'search_index_%'").fetchall()}
        native_bad=self.c.execute('SELECT count(*) FROM native_methods WHERE mismatched_instruction_count>0').fetchone()[0]
        validation={'integrity_check':integrity,'foreign_key_violations':foreign,'counts':counts,'native_methods_with_mismatching_bytes':native_bad,'unresolved_source_references':self.missing_refs,'public_sanitized':self.public,'schema_version':1}
        output(self.out/'validation.json',validation)
        for table in ['mechanics','equipment_legality','equipment_affixes','units','open_questions','build_changes']:
            cur=self.c.execute('SELECT * FROM '+table);names=[d[0] for d in cur.description];rows=[dict(zip(names,r)) for r in cur]
            output(self.out/'exports'/f'{table}.json',rows)
            if table in ['equipment_legality','equipment_affixes','units','build_changes']:
                with (self.out/'exports'/f'{table}.csv').open('w',encoding='utf-8',newline='') as f:
                    writer=csv.DictWriter(f,fieldnames=names,lineterminator='\n');writer.writeheader();writer.writerows(rows)
        self.c.execute('VACUUM');self.c.close()
        output(self.out/'database-manifest.json',dict(schema_version=1,build_id=self.build,sha256=sha(self.db),bytes=self.db.stat().st_size,created_utc=utc(),publication='sanitized facts and original research' if self.public else 'private full research',counts=counts))
        print(json.dumps({'output':str(self.out),'counts':counts,'native_mismatch_methods':native_bad,'unresolved_references':len(self.missing_refs)}),flush=True)

def main():
    p=argparse.ArgumentParser();p.add_argument('--snapshot',type=pathlib.Path,required=True);p.add_argument('--output',type=pathlib.Path,required=True);p.add_argument('--public',action='store_true');p.add_argument('--retry-incomplete',action='store_true');a=p.parse_args()
    if a.retry_incomplete:
        if (a.output/'database-manifest.json').exists():raise RuntimeError('Refusing to replace a completed database version')
        if not a.output.resolve().is_relative_to(a.snapshot.resolve()):raise RuntimeError('Incomplete retry must stay inside the snapshot')
        (a.output/'knowledgebase.sqlite').unlink(missing_ok=True)
    c=Compiler(a.snapshot,a.output,a.public);c.configs();c.collect_findings();c.native();c.comparison();c.index_documents();c.finish()
if __name__=='__main__':main()
