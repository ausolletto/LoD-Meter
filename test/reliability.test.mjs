import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {once} from 'node:events';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {Meter} from '../engine.mjs';
import {startMeter} from '../server.mjs';
import {findGameRoot} from '../game-path.mjs';
import {connectCapture,readCaptureConfig} from '../capture-connection.mjs';
import http from 'node:http';
const root=new URL('../',import.meta.url);
const hit=(id='one',t=1)=>({id,t,kind:'damage',amount:10,actual:true,ownerId:'1001'});
async function fixture(t,io=fs) {
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lod-test-'));
  const journal=path.join(dir,'events.ndjson');
  const app=startMeter({port:0,token:'test-only',journal,journalIO:io});
  await once(app.server,'listening');
  t.after(async()=>{await new Promise(resolve=>app.server.close(resolve));fs.rmSync(dir,{recursive:true,force:true});});
  const url='http://127.0.0.1:'+app.server.address().port;
  return {...app,journal,url,state:async()=> (await fetch(url+'/api/state')).json(),post:(events,token='test-only',extra={})=>fetch(url+'/api/events',{method:'POST',headers:{Authorization:'Bearer '+token,...extra},body:JSON.stringify(events)})};
}
test('mixed and malformed batches leave state, connection and journal unchanged',async t=>{
  const f=await fixture(t);const before=await f.state();
  for(const bad of [null,[],{}, {...hit(),id:''},{...hit(),actual:false},{...hit(),amount:-1},{...hit(),crit:'yes'},{...hit(),ownerId:9},{id:'c',t:1,kind:'capability',metric:'capture',available:'yes'},{id:'p',t:1,kind:'proc',proc:'x',stage:'bad'},{id:'l',t:1,kind:'loss',count:0}]) {
    assert.equal((await f.post([hit(),bad])).status,400);
    assert.deepEqual(await f.state(),before);assert.equal(fs.existsSync(f.journal),false);
  }
  assert.equal((await f.post([hit()])).status,200);
  const bytes=fs.readFileSync(f.journal,'utf8'),state=await f.state();
  assert.equal((await f.post([hit('next',2),{kind:'bogus',id:'bad',t:3}])).status,400);
  assert.equal(fs.readFileSync(f.journal,'utf8'),bytes);assert.deepEqual(await f.state(),state);
});
test('authentication, browser writes and batch limits',async t=>{
  const f=await fixture(t);
  assert.equal((await f.post([hit()],'wrong')).status,401);
  assert.equal((await f.post([hit()],'test-only',{Origin:'http://localhost'})).status,403);
  assert.equal((await f.post(Array(501).fill(hit()))).status,400);
  assert.equal(fs.existsSync(f.journal),false);
  assert.equal((await f.post([])).status,200);
});
test('ordering across and within batches, equal times and old duplicates',async t=>{
  const f=await fixture(t);
  assert.equal((await f.post([hit('one',10),hit('two',10)])).status,200);
  assert.equal((await f.post([hit('three',12),hit('four',11)])).status,400);
  assert.equal((await f.post([hit('new',9)])).status,400);
  assert.equal((await f.post([hit('one',10),hit('five',20)])).status,200);
  assert.equal((await f.post([hit('one',10)])).status,200);
  assert.equal(f.meter.totalDamage,30);
  const replay=new Meter();for(const e of fs.readFileSync(f.journal,'utf8').trim().split('\n').map(JSON.parse))replay.ingest(e);
  assert.deepEqual(replay.snapshot(),f.meter.snapshot());
});
test('partial journal failure rolls back bytes, leaves memory unchanged and fails closed',async t=>{
  let fail=false;
  const io={...fs,writeSync(fd,bytes,offset,length,position){if(fail){fs.writeSync(fd,bytes,offset,Math.min(7,length),position);throw Error('simulated disk failure');}return fs.writeSync(fd,bytes,offset,length,position);}};
  const f=await fixture(t,io);
  assert.equal((await f.post([hit()])).status,200);const before=f.meter.snapshot(),bytes=fs.readFileSync(f.journal);
  fail=true;assert.equal((await f.post([hit('two',2)])).status,503);
  assert.deepEqual(f.meter.snapshot(),before);assert.deepEqual(fs.readFileSync(f.journal),bytes);
  fail=false;assert.equal((await f.post([hit('two',2)])).status,503);
});
test('open, fsync and rollback failures never publish staged state',async t=>{
  for(const failure of ['openSync','fsyncSync','ftruncateSync']) {
    const io={...fs};io[failure]=()=>{throw Error('simulated I/O failure');};
    if(failure==='ftruncateSync')io.writeSync=(fd,bytes,offset,length,position)=>{fs.writeSync(fd,bytes,offset,5,position);throw Error('partial');};
    const f=await fixture(t,io);const before=f.meter.snapshot();
    assert.equal((await f.post([hit()])).status,503);assert.deepEqual(f.meter.snapshot(),before);
    assert.equal((await f.post([hit()])).status,503);
  }
});
test('incomplete journal tail is preserved and ingestion stops',async t=>{
  const f=await fixture(t);fs.writeFileSync(f.journal,'{"partial":');
  assert.equal((await f.post([hit()])).status,503);
  assert.equal(fs.readFileSync(f.journal,'utf8'),'{"partial":');assert.equal(f.meter.totalDamage,0);
});
test('concurrent requests commit against latest state',async t=>{
  const f=await fixture(t);await Promise.all([f.post([hit('a')]),f.post([hit('b')])]);
  assert.equal(f.meter.totalDamage,20);assert.equal(fs.readFileSync(f.journal,'utf8').trim().split('\n').length,2);
});
test('accounting, death dedup, proc batches, recovery and rolling window',()=>{
  const m=new Meter();const add=e=>m.ingest(e);
  add({id:'cap',t:0,kind:'capability',metric:'kill_credit',available:true});add({...hit('dmg',1),crit:true});
  add({id:'buff',t:1,kind:'buff_attribution',amount:5,ownerId:'1001',buff:'burn'});
  add({id:'death',t:1,kind:'death',enemyLifeId:'life',ownerId:'1001',creditConfirmed:true});
  assert.equal(add({id:'duplicate',t:2000,kind:'death',enemyLifeId:'life'}),false);
  add({id:'unknown',t:1000,kind:'death',enemyLifeId:'other'});
  add({id:'proc',t:1000,kind:'proc',proc:'test',stage:'attempt',count:3});
  add({id:'active',t:1000,kind:'proc',proc:'test',stage:'activation',activationConfirmed:true,count:2});
  add({id:'hp',t:1000,kind:'recovery',resource:'hp',amount:7});add({id:'gold',t:1000,kind:'reward',resource:'gold',amount:10});
  const s=m.snapshot();assert.equal(s.totalDamage,10);assert.equal(s.units[0].critRate,1);assert.equal(s.units[0].sessionKillShare,.5);assert.equal(s.units[0].last15MinutesKillShare,0);assert.equal(s.unattributedKills,1);assert.equal(s.duration,1000);assert.equal(s.procs[0].attempts,3);assert.equal(s.procs[0].activations,2);assert.equal(s.hpRestored,7);assert.equal(s.rewardPerHour.gold,36);
});
test('sample replay deterministic across engine aliases and CLI; saved reports parse',async()=>{
  const sample=new URL('../samples/combat-first-200-events.ndjson',import.meta.url);
  const events=fs.readFileSync(sample,'utf8').trim().split('\n').map(JSON.parse);
  const m=new Meter();for(const e of events)m.ingest(e);
  assert.equal(events.length,200);assert.equal(m.totalDamage,211815796);
  const expected=JSON.parse(JSON.stringify(m.snapshot()));
  for(const alias of ['engine-live.mjs','engine-v02.mjs']){const {Meter:Alias}=await import(new URL(alias,root));const a=new Alias();for(const e of events)a.ingest(e);assert.deepEqual(JSON.parse(JSON.stringify(a.snapshot())),expected);}
  for(const args of [[],['--legacy-order']])assert.deepEqual(JSON.parse(execFileSync(process.execPath,[fileURLToPath(new URL('replay.mjs',root)),fileURLToPath(sample),...args],{encoding:'utf8'})),expected);
  assert.equal(JSON.parse(fs.readFileSync(new URL('saved-history.json',root))).battles.length,5);
});
test('explicit legacy replay ordering preserves historical arrival-order accounting',()=>{
  const strict=new Meter();strict.ingest(hit('a',2));assert.throws(()=>strict.ingest(hit('b',1)),/Out-of-order/);
  const legacy=new Meter({allowOutOfOrder:true});legacy.ingest(hit('a',2));legacy.ingest(hit('b',1));assert.equal(legacy.totalDamage,20);assert.equal(legacy.snapshot().duration,1);
});
test('game discovery: explicit path, invalid override, Steam libraries and legacy fallback',()=>{
  const required=p=>p.endsWith('GameAssembly.dll')||p.endsWith('global-metadata.dat');
  assert.equal(findGameRoot({env:{LOD_GAME_ROOT:'/game'},exists:p=>p.startsWith(path.join('/game',''))&&required(p)}),'/game');
  assert.throws(()=>findGameRoot({env:{LOD_GAME_ROOT:'/missing'},exists:()=>false}),/LOD_GAME_ROOT/);
  assert.equal(findGameRoot({env:{LOD_STEAM_ROOT:'/steam'},read:()=> '"libraryfolders" { "1" { "path" "/library" } }',exists:p=>p.startsWith(path.join('/library',''))&&required(p)}),path.join('/library','steamapps','common','Legend of Defenders'));
  assert.equal(findGameRoot({env:{},exists:p=>p.startsWith(path.join('E:/SteamLibrary',''))&&required(p)}),'E:/SteamLibrary/steamapps/common/Legend of Defenders');
  assert.throws(()=>findGameRoot({env:{},exists:()=>false}),/not found/);
});
test('environment token accepted without logging or persisting it',async t=>{
  const previous=process.env.LOD_METER_TOKEN;process.env.LOD_METER_TOKEN='test-env-only';
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lod-env-'));const app=startMeter({port:0,journal:path.join(dir,'journal')});
  if(previous===undefined)delete process.env.LOD_METER_TOKEN;else process.env.LOD_METER_TOKEN=previous;
  await once(app.server,'listening');t.after(async()=>{await new Promise(r=>app.server.close(r));fs.rmSync(dir,{recursive:true,force:true});});
  const response=await fetch('http://127.0.0.1:'+app.server.address().port+'/api/events',{method:'POST',headers:{Authorization:'Bearer test-env-only'},body:'[]'});assert.equal(response.status,200);assert.deepEqual(fs.readdirSync(dir),[]);
});
test('malformed retries are validated before deduplication',()=>{
  const m=new Meter();m.ingest(hit());
  assert.throws(()=>m.ingest({...hit(),amount:-1}),/Invalid amount/);
  assert.throws(()=>m.ingest(({...hit(),id:undefined})),/Invalid id/);
  assert.throws(()=>m.ingest({...hit(),t:NaN}),/monotonic/);
  assert.equal(m.totalDamage,10);
});
test('journal replay remains deterministic after retries with dynamic telemetry keys',async t=>{
  const f=await fixture(t);const e={...hit(),element:'__proto__',source:'constructor'};
  assert.equal((await f.post([e])).status,200);assert.equal((await f.post([{...e,id:'second',t:2}])).status,200);
  assert.equal(f.meter.snapshot().units[0].byElement.__proto__,20);
  const replay=new Meter();for(const event of fs.readFileSync(f.journal,'utf8').trim().split('\n').map(JSON.parse))replay.ingest(event);
  assert.deepEqual(replay.snapshot(),f.meter.snapshot());
});
test('historical server-live entry point shares the transactional service',async()=>{
  assert.equal((await import('../server-live.mjs')).startMeter,startMeter);
});

test('existing service rejects missing, blank and mismatched credentials without takeover',async t=>{
  const f=await fixture(t);const configFile=path.join(path.dirname(f.journal),'config.json');
  const before=await f.state();let starts=0;
  const startMeter=()=>{starts++;throw Error('Must not replace existing service');};
  const options={configFile,url:f.url,startMeter};
  for(const env of [{},{LOD_METER_TOKEN:''},{LOD_METER_TOKEN:'wrong'}]) {
    await assert.rejects(connectCapture({...options,env}),/configuration|authenticated/);
    assert.deepEqual(await f.state(),before);assert.equal(fs.existsSync(f.journal),false);
  }
  fs.writeFileSync(configFile,JSON.stringify({url:f.url,token:'stale'}));
  await assert.rejects(connectCapture({...options,env:{}}),/authenticated/);
  // An explicit wrong environment token never silently falls back to a valid file.
  const config=JSON.stringify({url:f.url,token:'test-only'});fs.writeFileSync(configFile,config);
  await assert.rejects(connectCapture({...options,env:{LOD_METER_TOKEN:'wrong'}}),/authenticated/);
  for(const env of [{},{LOD_METER_TOKEN:'test-only'}]) {
    const result=await connectCapture({...options,env});assert.equal(result.serverHandle,null);
    assert.equal(result.config.token,'test-only');assert.equal(fs.readFileSync(configFile,'utf8'),config);
  }
  assert.equal(starts,0);assert.deepEqual(await f.state(),before);assert.equal(fs.existsSync(f.journal),false);
});
test('unrelated listener, redirects and probe failures cannot trigger service replacement',async t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lod-auth-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  let requests=[];let redirect=false;
  const server=http.createServer((req,res)=>{requests.push(req.url);if(redirect){res.writeHead(302,{Location:'http://example.com/'});res.end();}else{res.setHeader('Content-Type','application/json');res.end(JSON.stringify({service:'unrelated',authenticated:true}));}});
  server.listen(0,'127.0.0.1');await once(server,'listening');t.after(()=>new Promise(r=>server.close(r)));
  const url='http://127.0.0.1:'+server.address().port;
  const options={url,configFile:path.join(dir,'config.json'),startMeter:()=>assert.fail('Do not take over unrelated server')};
  await assert.rejects(connectCapture({...options,env:{}}),/authenticated/);
  assert.deepEqual(requests,['/api/state']);requests=[];
  await assert.rejects(connectCapture({...options,env:{LOD_METER_TOKEN:'test-only'}}),/authenticated/);
  assert.deepEqual(requests,['/api/state','/api/auth']);
  redirect=true;await assert.rejects(connectCapture({...options,env:{LOD_METER_TOKEN:'test-only'}}),/probe failed/);
  await assert.rejects(connectCapture({...options,env:{LOD_METER_TOKEN:'test-only'},fetchImpl:async()=>{throw Error('timeout');}}),/probe failed/);
  fs.writeFileSync(options.configFile,JSON.stringify({url:'http://example.com',token:'test-only'}));
  assert.throws(()=>readCaptureConfig({configFile:options.configFile,env:{}}),/configuration/);
});
test('application data paths and copy-only history migration preserve originals',async t=>{
  const {dataDirectory}=await import('../app-paths.mjs');const {migrateData}=await import('../migrate-data.mjs');
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'lod-migrate-'));t.after(()=>fs.rmSync(temp,{recursive:true,force:true}));
  const source=path.join(temp,'old'),dest=path.join(temp,'data');fs.mkdirSync(source);
  assert.equal(dataDirectory({LOD_METER_DATA_DIR:dest}),dest);
  assert.equal(dataDirectory({LOCALAPPDATA:temp}),path.join(temp,'LoD-Meter'));
  fs.writeFileSync(path.join(source,'events.ndjson'),'preserved bytes\n');fs.writeFileSync(path.join(source,'capture-config.json'),'private-token-not-imported');
  fs.writeFileSync(path.join(source,'saved-history.json'),JSON.stringify({battles:[{displayTitle:'existing'}]}));
  const result=migrateData(source,dest);assert.equal(result.copied,2);
  assert.equal(fs.readFileSync(path.join(source,'events.ndjson'),'utf8'),'preserved bytes\n');
  assert.equal(fs.readFileSync(path.join(result.archive,'events.ndjson'),'utf8'),'preserved bytes\n');
  assert.equal(fs.existsSync(path.join(result.archive,'capture-config.json')),false);
  assert.equal(JSON.parse(fs.readFileSync(path.join(dest,'saved-history.json'))).battles[0].displayTitle,'existing');
});
