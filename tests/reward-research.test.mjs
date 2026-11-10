import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import {summarizeRewardResearch} from '../research/analyze-reward-terminals.mjs';
import {verifyRewardInspectionBuild,requiredBuildFiles,inspectRewardCommits,inspectionOutputPath} from '../research/inspect-reward-commits.mjs';
test('offline reward analysis separates caller evidence, metadata aliases and missing terminal bodies',()=>{
 const catalog={classes:[{name:'UnknownOwner',methods:[{rva:'0x7297e0',name:'Candidate',parameters:[{type:'System.Int32'}],returns:'System.Int32'},{rva:'0x7297e0',name:'SharedAlias',parameters:[],returns:'System.Void'}]}]};
 const caller={rva:'0x100',class:'Caller',name:'GrantDiamond',instructions:[{rva:'0x101',asm:'call 0x7297e0',target:'0x7297e0'},{rva:'0x106',asm:'jmp 0x729e60',target:'0x729e60'}]};
 const report=summarizeRewardResearch(catalog,[caller,caller]);
 assert.equal(report.targets[0].metadataMatches.length,2);assert.equal(report.targets[0].bodyAvailable,false);assert.equal(report.targets[0].callers.length,1);
 assert.equal(report.targets[1].callers[0].operation,'jmp');assert.equal(report.nativeRewardCaptureEnabled,false);assert.ok(report.targets.every(x=>!x.canEnableIncome));
 const withBody=summarizeRewardResearch(catalog,[caller,{rva:'0x7297e0',instructions:[{rva:'0x7297e0',asm:'ret'}]}]);assert.equal(withBody.targets[0].bodyAvailable,true);assert.equal(withBody.targets[0].canEnableIncome,false);
});
test('committed reward excerpts distinguish resource keys and match pinned source hash',()=>{
 const evidence=JSON.parse(fs.readFileSync(new URL('../research/reward-terminal-excerpts.json',import.meta.url)));
 const analysis=JSON.parse(fs.readFileSync(new URL('../research/reward-terminal-analysis.json',import.meta.url)));
 assert.equal(evidence.sourceSha256,analysis.sources.find(x=>x.file===evidence.sourceFile).sha256);
 const instructions=evidence.excerpts.flatMap(x=>x.instructions);
 assert.equal(instructions.find(x=>x.rva==='0x541dae').constant.text,'1');assert.equal(instructions.find(x=>x.rva==='0x542527').constant.text,'1');assert.equal(instructions.find(x=>x.rva==='0x5eeee2').constant.text,'2');
 assert.ok(analysis.targets.every(x=>!x.bodyAvailable&&!x.canEnableIncome));
});
test('optional diagnostic verifies both hashes and rejects missing/changed builds before attachment',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lod-reward-build-'));try{
  const expected={};for(const [i,name] of requiredBuildFiles.entries()){const file=path.join(dir,name);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,'synthetic-build-'+i);expected[name]=crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');}
  assert.deepEqual(verifyRewardInspectionBuild(dir,expected),expected);
  assert.throws(()=>verifyRewardInspectionBuild(dir,{}),/Missing expected/);
  fs.appendFileSync(path.join(dir,requiredBuildFiles[1]),'changed');assert.throws(()=>verifyRewardInspectionBuild(dir,expected),/before attach/);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('optional diagnostic cannot run implicitly and never enables production rewards',async()=>{
 await assert.rejects(inspectRewardCommits([]),/Windows x64 only|Usage/);
 const analysis=JSON.parse(fs.readFileSync(new URL('../research/reward-terminal-analysis.json',import.meta.url)));
 assert.equal(analysis.nativeRewardCaptureEnabled,false);
});

test('diagnostic output cannot be placed in the game, including through a directory junction',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lod-reward-output-'));try{
  const game=path.join(dir,'game');fs.mkdirSync(game);
  assert.throws(()=>inspectionOutputPath(game,game),/outside/);
  assert.throws(()=>inspectionOutputPath(game,path.join(game,'diagnostics')),/outside/);
  const alias=path.join(dir,'game-link');fs.symlinkSync(game,alias,process.platform==='win32'?'junction':'dir');
  assert.throws(()=>inspectionOutputPath(game,path.join(alias,'diagnostics')),/outside/);
  assert.equal(inspectionOutputPath(game,path.join(dir,'research','new')),path.join(fs.realpathSync(dir),'research','new'));
  assert.deepEqual(fs.readdirSync(game),[]);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
