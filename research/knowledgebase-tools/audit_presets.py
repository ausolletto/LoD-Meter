"""Audit an isolated, stable save copy against a verified research database."""
import argparse, collections, csv, json, pathlib, sqlite3
from knowledgebase import load,output,ids,CONFIDENCE
from snapshot import sha

def readonly(p):
    c=sqlite3.connect(p.resolve().as_uri()+'?mode=ro&immutable=1',uri=True);c.row_factory=sqlite3.Row;return c

def audit(snapshot,kb,out):
    out.mkdir(parents=True,exist_ok=False);db=readonly(kb);save=snapshot/'private/save/consistent.sqlite';c=readonly(save)
    modules={r['id']:json.loads(r['json']) for r in c.execute('SELECT id,json FROM modules')};equipment={r['id']:json.loads(r['json']) for r in c.execute('SELECT id,json FROM equipment')};h=modules['heroSelect']
    tables=load(snapshot/'extracted/config-tables.json')['tables'];units={r['unit_id']:dict(r) for r in db.execute('SELECT * FROM units')};configs={r['equipment_id']:dict(r) for r in db.execute('SELECT * FROM equipment')};affixes={r['affix_id']:dict(r) for r in db.execute('SELECT * FROM equipment_affixes')};oranges={r['group_id']:r['name'] for r in db.execute('SELECT * FROM orange_effects')}
    legal={(r['equipment_id'],r['kind'],r['affix_id']) for r in db.execute('SELECT * FROM equipment_legality')};orange_legal={(r['equipment_id'],r['effect_group_id']) for r in db.execute("SELECT * FROM equipment_legality WHERE kind='orange'")}
    def alternatives(eid,groups):
        return [{'equipment_id':eid,'orange_group_id':g,'name':oranges.get(g),'configuration_legal':True} for g in groups if (eid,g) in orange_legal]
    def gear(uid,equip_slot,unit):
        if uid not in equipment:return {'uid':uid,'issues':['Missing equipment UID']}
        item=equipment[uid];eid=int(item['equipConfigId']);config=configs.get(eid);issues=[];stats=[]
        if config is None:return {'uid':uid,'issues':['Unknown equipment config ID '+str(eid)]}
        if str(item['itemId'])!=str(eid):issues.append('Item ID/config ID mismatch')
        allowed=['饰品'] if equip_slot=='equip2Uid' else str(unit.get('weapon_types','')).split(',')
        if config['category'] not in allowed:issues.append('Equipment category not legal for holder/slot')
        for kind in ['main','sub']:
            rolls=item.get(kind+'Attrs',[])
            if len({str(a['attrType']) for a in rolls})!=len(rolls):issues.append('Repeated '+kind+' affix ID')
            for roll in rolls:
                aid=int(roll['attrType']);a=affixes.get(aid)
                if a is None:issues.append('Unknown affix '+str(aid));continue
                low=a['min_raw'];high=a['max_raw'];level=int(item.get('enhanceLevel',0));step=a['upgrade_per_level'] if kind=='main' else 0
                if (eid,kind,aid) not in legal:issues.append(kind+' affix '+str(aid)+' outside enabled positive-weight pool')
                if low is None or high is None:issues.append('Uninterpretable numeric range for '+str(aid))
                else:
                    low+=level*step;high+=level*step
                    if not low-1e-5<=float(roll['value'])<=high+1e-5:issues.append(kind+' affix '+str(aid)+' out of configured enhanced bounds')
                display=float(roll['value'])/10 if a['unit_raw']=='千分比' else roll['value']
                stats.append(dict(kind=kind,affix_id=aid,effect=a['effect'],raw_value=roll['value'],unit=a['unit_raw'],display_percent_or_points=display if a['unit_raw'] in ['千分比','百分比'] else None,min_raw=low,max_raw=high,upgrade_per_level=step))
        weights=[float(x) for x in config['entry_weights'].split(',')];n=len(item.get('subAttrs',[]))
        if n>=len(weights) or weights[n]<=0:issues.append('Substat count has no positive EntryWeight')
        if len(item.get('mainAttrs',[]))!=1:issues.append('Expected one configured main stat; inspect multi-main provenance')
        for group in item.get('skillIds',[]):
            if (eid,int(group)) not in orange_legal:issues.append('Orange group '+str(group)+' not in enabled positive-weight pool')
        if len(item.get('skillIds',[]))!=len(set(item.get('skillIds',[]))):issues.append('Duplicate orange group on one item')
        level=int(item.get('enhanceLevel',0))
        if level and not any(r.get('Level')==level and r.get('Rarity')==config['rarity'] for r in tables['EquipEnhanceConfig']):issues.append('No configured enhancement level/rarity pair')
        return dict(uid=uid,equipment_id=eid,item_id=item['itemId'],slot=equip_slot,name=config['name'],category=config['category'],rarity=config['rarity'],enhancement=item.get('enhanceLevel'),orange=[{'id':int(g),'name':oranges.get(int(g))} for g in item.get('skillIds',[])],stats=stats,issues=issues)
    presets=[];findings=[]
    def finding(p,fid,kind,title,detail,evidence,options=None):
        refs=[]
        for slug in evidence:
            row=db.execute('SELECT mechanic_id,confidence,current_build_compatible,rule,formula,evidence_id FROM mechanics WHERE slug=?',(slug,)).fetchone()
            if not row:raise ValueError('Missing evidence '+slug)
            refs.append({'slug':slug,**dict(row)})
        findings.append(dict(id=fid,preset=p,classification=kind,title=title,detail=detail,evidence=refs,legal_alternatives=options or []))
    for number in [2,8]:
        team=h['teams'][number-1];formation=[];used=set();issues=[];totals=collections.defaultdict(float)
        for slot,uid in team['slotHeroMap'].items():
            unit=units[int(uid)];items=[];saved=team.get('heroWeaponMap',{}).get(str(uid),{})
            for equip_slot,gear_uid in saved.items():
                if not gear_uid:continue
                if gear_uid in used:issues.append('Duplicate equipped UID '+gear_uid)
                used.add(gear_uid);g=gear(gear_uid,equip_slot,unit);items.append(g)
                for st in g.get('stats',[]):totals[st['effect']]+=float(st['raw_value'])
            formation.append(dict(slot=slot,unit_id=int(uid),name=unit['name'],base_element=unit['element'],category=unit['category'],level=h.get('heroLevelMap',{}).get(str(uid)),stars=h.get('heroStarMap',{}).get(str(uid)),target_mode=h.get('heroTargetModeMap',{}).get(str(uid)),equipment=items))
        byid={x['unit_id']:x for x in formation};allgear=[g for u in formation for g in u['equipment']];groups=collections.Counter(o['id'] for g in allgear for o in g.get('orange',[]));illegal=[{'uid':g['uid'],'issues':g['issues']} for g in allgear if g['issues']]
        presets.append(dict(preset=number,name=team['name'],formation=formation,equipped_count=len(allgear),equipment_issues=illegal,formation_issues=issues,orange_counts=dict(groups),saved_raw_stat_totals=dict(totals),totals_scope='Saved assignments only. Not proof of current registered Castle contributions, proc frequency, or historical capture equipment.'))
        if groups[20000457]>1:finding(number,f'P{number}-LINK','confirmed-nonadditive-rule','Multiple Thunder Spirit Links do not add on one target','Multiple copies overwrite a target ratio. Extra copies may still improve target coverage; quantify overlap before removing one.',['SYN-010'])
        else:finding(number,f'P{number}-LINK','verified-compatible','No duplicate Thunder Spirit Link','Exactly one copy is assigned. Core Overload 20000461 is a different, holder-specific cooldown effect; do not confuse the two IDs.',['SYN-010','cooldown.core-overload'])
        if groups[20000510]:finding(number,f'P{number}-SPEED','verified-conflict','Triple Hammer blocks positive speed bonuses','Do not value ordinary-route positive attack speed on a holder whose blocking skill is active.',['SYN-023'])
        if groups[20000450]:finding(number,f'P{number}-CONTROL','verified-conflict','Molten Core consumes control states','Its inspected path removes Freeze/Chill before the extra fire hit; evaluate competing state-dependent skills.',['SYN-019'])
        finding(number,f'P{number}-SUSTAIN','confirmed-model-correction','Projectile count does not equal sustain event count','Critical HP and percentage MP restoration share same-volley state. Saved crit-heal and MP affixes cannot establish sustainable HP/MP per second without accepted restore events and Castle resource state.',['SYN-026','restore.crit-event','restore.basic-mana'])
        finding(number,f'P{number}-DEFENSE','confirmed-model-correction','Boss/elite mitigation takes precedence over range','General mitigation multiplies with one selected special pool. Elite/boss damage does not additionally receive ranged or melee mitigation. Saved defense sums are not runtime contributor totals. Against non-elite melee, ranged points do not replace melee points.',['mitigation.points','mitigation.categories','castle.contributor-sum'])
        finding(number,f'P{number}-HENGEN','verified-scope','Hen Gen conversion excludes Zeus','Zeus is Captain 3003 in CaptainSlot. The conversion selects content types 0, 1 and 3, excluding Captain type 2. Zeus already has Lightning as his base element, so exclusion is not an elemental mismatch here.',['SYN-031','SYN-032','SYN-034'])
        finding(number,f'P{number}-BARD','verified-scope','Time Bard support has row and recipient limits','The passive reaches at most two other occupied hero slots in the selected Bard row; the active excludes Captain slots. Radiant Combat has a separate verified Captain route for Zeus. Saved slot labels alone do not prove runtime Y-distance for Command Aura.',['SYN-004','SYN-006','SYN-035','SYN-036'])
        if number==2:
            arc=byid.get(2003)
            if arc and not arc['equipment']:
                options=[dict(equipment_id=r['equipment_id'],name=r['name'],category=r['category'],rarity=r['rarity']) for r in configs.values() if r['rarity']==4 and r['category'] in ['杖','饰品']]
                finding(2,'P2-EMPTY-ARC','confirmed-save-fact','Arc has two unassigned equipment slots','Arc 2003 is in the saved formation with no assigned gear. Legal staffs and accessories at the current equipped raw rarity 4 are listed. This is an available gearing opportunity, not a quantified DPS or Castle-contribution promise. The game uses raw rarity 4 here; do not import older assumptions that Mythic must mean numeric 6.',['castle.deployed-eligibility'],options)
            zeus=byid[3003];z=next(g for g in zeus['equipment'] if any(o['id']==20000462 for o in g['orange']))
            finding(2,'P2-DICTATORSHIP','configuration-described-tradeoff','Zeus carries Dictatorship','Current OtherSkillConfig row 49/group 20000462 describes raw per-mille 200 team penalty and 2000 holder bonus (20% and 200%). Native eligibility and realized team tradeoff remain unverified in the existing gear ledger. Do not assume this is a free team buff or claim a DPS loss without measurement. Rapid Fire is a legal same-item alternative where listed.',['SYN-021','SYN-022'],alternatives(z['equipment_id'],[20000428,20000504]))
            solar=byid[2013];s=next(g for g in solar['equipment'] if any(o['id']==20000433 for o in g['orange']))
            finding(2,'P2-POISON-MASTERY','unresolved-eligibility','Solar carries Poison Mastery on a Physical base unit','Group 20000433 is configured for a Poison holder; Solar is Physical at base and Hen Gen can supply Lightning. Existing gear research marks native carrier eligibility unverified, so this is a configuration mismatch to resolve, not a proven dead effect. Alternatives are legal candidates only; their activation on Solar still needs scoped evidence.',['SYN-034'],alternatives(s['equipment_id'],[20000485,20000513,20000514,20000419]))
            finding(2,'P2-GOLD','unresolved-coverage','Saved Gold rolls do not prove accepted income','Keep kill-Gold and basic-attack-Gold contributions separate from account balance changes. Summon, AoE, Mirror and delayed reward ownership require exact accepted-event provenance. Existing recordings do not prove the current save was used in those recordings.',['currency.acceptance','gold.deferred','transaction.identity'])
        else:
            finding(8,'P8-FRENZY','verified-synergy','Summon Frenzy on Zap Dancer can support the formation','20000513 is enumerated through the shared equipment helper; the eligible carrier need not produce the summon. Its speed parameter is movement speed. Do not move it solely because Zap Dancer is not the summon producer.',['SYN-012','SYN-037','SYN-039','SYN-041'])
            finding(8,'P8-FROST','verified-synergy','Ice Angel can retain Frost Blessing under Lightning conversion','The native waiver first checks effective element, then base element. Base Ice eligibility can survive Hen Gen conversion; a waived cast still credits Hen Gen with configured skill cost on the inspected route.',['SYN-033','SYN-043'])
            finding(8,'P8-AURA','verified-scope','Two Command Auras are not automatically redundant','The inspected helper adds qualifying equipped occurrences. Row/content-type/distance gates matter. Saturated critical probability does not erase the attack contribution or uncapped-crit use by Radiant Combat.',['SYN-002','SYN-003','SYN-007','SYN-008'])
            finding(8,'P8-CORE','verified-scope','Three Core Overloads are on separate tower holders','Mirror, Arc and Thorn each carry group 20000461. The verified cooldown helper is per eligible holder and multiplies its input by 0.7 for configured 300 per-mille. This does not prove that every copied Mirror attack inherits all wearer procs or sustain.',['cooldown.core-overload'])
    support_context={'treasure':modules.get('treasure'),'talent':modules.get('talent'),'castle_saved_attributes':{k:modules.get('castle',{}).get(k) for k in ['castleLevel','attributeLevelMap','attributeValueMap']},'interpretation':'Treasure and talent preset selectors are independent. The hero preset index does not establish a binding to either; these are current saved context, not assigned loadouts for both audited presets.'}
    result=dict(build_id=load(snapshot/'build-manifest.json')['build_id'],knowledgebase_sha256=sha(kb),save_snapshot_sha256=sha(save),save_integrity=load(snapshot/'private/save-integrity.json'),presets=presets,findings=findings,support_context=support_context,confirmed_illegal_items=sum(len(p['equipment_issues']) for p in presets),note='Private account data: do not publish this file, save, UID assignments, or full preset report. No save changes made.')
    output(out/'preset-audit.json',result)
    lines=['# Preset 2 and Preset 8 — read-only audit','',f"Build: `{result['build_id']}`. Save snapshot: `{result['save_snapshot_sha256']}`.",'','The current live save database and WAL were copied without opening the originals in SQLite. The stable copy passed integrity checks. This report describes saved presets at that snapshot time; it does not prove historical recording equipment.','',f"**Confirmed illegal equipped items: {result['confirmed_illegal_items']}.** Each item was checked against current enabled/positive-weight pools, category restrictions, enhanced main-stat bounds, substat bounds, duplicate stat IDs, configured substat counts and orange eligibility.",'','Defense sums are saved-roll inventory totals, not current registered Castle pools. No universal DPS ranking is inferred.']
    for p in presets:
        lines+=['',f"## Preset {p['preset']}: {p['name']}",'',f"{len(p['formation'])} units; {p['equipped_count']} equipped items.",'','| Slot | Unit ID / name | Item config IDs | Orange group IDs |','|---|---|---|---|']
        for u in p['formation']:lines.append(f"| {u['slot']} | {u['unit_id']} / {u['name']} | {', '.join(str(g.get('equipment_id')) for g in u['equipment']) or 'None'} | {', '.join(str(o['id']) for g in u['equipment'] for o in g.get('orange',[])) or 'None'} |")
        for f in findings:
            if f['preset']!=p['preset']:continue
            lines+=['',f"### {f['id']}: {f['title']}",'',f"Classification: **{f['classification']}**. {f['detail']}",'','Evidence: '+', '.join('`'+x['slug']+'`' for x in f['evidence'])+'.']
            if f['legal_alternatives']:lines+=['','Configuration-legal alternatives: '+json.dumps(f['legal_alternatives'],ensure_ascii=False)+'. These are candidates, not performance guarantees.']
    lines+=['','## Independent support context','',support_context['interpretation'],'','The private JSON preserves the talent and treasure preset selectors, unlocked talent nodes, treasure lists, and Castle attribute values for exact follow-up queries. Actual support-gem IDs for each hero preset are already in its formation above.','','## Outstanding mechanics','','Full Mirror copying/holder-proc inheritance, Solar Poison Mastery eligibility, exact reward ownership across delayed/summon routes, universal proc recursion, actual sustain throughput, and scenario-specific best defensive allocation remain unresolved. Existing scoped rules do not settle these questions.','','## Legal defensive substitutions','','Retrieve alternatives by the actual item ID using `legal_substats`. For a non-elite melee problem, compare legal melee-mitigation affixes against excess ranged/elite allocation; for bosses prioritize general plus elite/boss points. Preserve each item’s pool, count, bounds and enhancement rules. Do not treat raw per-mille mitigation stats as direct damage-reduction percentages.','','Full UIDs, raw rolls, per-stat ranges, legal options and evidence IDs are in the adjacent private JSON.']
    (out/'PRESET_AUDIT.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')
    print(json.dumps({'presets':[(p['preset'],p['equipped_count']) for p in presets],'illegal_items':result['confirmed_illegal_items'],'findings':len(findings)}),flush=True)

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--snapshot',type=pathlib.Path,required=True);p.add_argument('--knowledgebase',type=pathlib.Path,required=True);p.add_argument('--output',type=pathlib.Path,required=True);a=p.parse_args();audit(a.snapshot,a.knowledgebase,a.output)
