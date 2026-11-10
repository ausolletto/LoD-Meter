import fs from 'node:fs';
import {test} from 'node:test';import assert from 'node:assert/strict';import {loadMechanics,calculateVerified,helpers} from '../mechanics.mjs';
const db=loadMechanics();const run=(id,args)=>calculateVerified(db,id,args,db.build.hashes).value;
test('Castle binary32 path preserves category precedence and exposes floating-point saturation',()=>{
 assert.equal(run('mitigation.binary32-order',[100,100,100,900,900,true,true]),25);
 assert.equal(run('mitigation.binary32-order',[100,2**32,0,0,0,false,false]),0);
 assert.ok(helpers.castleIncomingDamage(100,2**32,0,0,0,false,false)>0);
 assert.throws(()=>run('mitigation.binary32-order',[100,100,100,100,100,null,false]),/flags/);
 assert.throws(()=>calculateVerified(db,'mitigation.binary32-order',[],{}),/hashes/);
});
test('Castle max-HP updates preserve damage ratio unless explicitly refilled',()=>{
 assert.deepEqual(run('castle.hp-transition-binary32',[1000,100,50,500,1000,false]),{maxHp:1650,hp:825});
 assert.deepEqual(run('castle.hp-transition-binary32',[1000,100,50,500,1000,true]),{maxHp:1650,hp:1650});
 assert.equal(run('castle.hp-transition-binary32',[1000,100,50,0,1000,false]).hp,0);
 assert.equal(run('castle.hp-transition-binary32',[1000,100,50,0,0,false]).hp,1650);
 assert.equal(run('castle.hp-transition-binary32',[1000,100,50,2000,1000,false]).hp,1650);
});
test('HR01 update preserves all unrelated findings and corrects Castle registration source',()=>{
 const before=JSON.parse(fs.readFileSync(new URL('../research/hr01-before/mechanics-database.json',import.meta.url)));for(const f of before.findings)if(f.id!=='castle.deployed-eligibility')assert.deepEqual(db.findings.find(x=>x.id===f.id),f);
 assert.match(db.findings.find(f=>f.id==='castle.deployed-eligibility').statement,/PushCastleHpBonus/);
 assert.equal(db.findings.find(f=>f.id==='mitigation.attacker-classification').status,'unverified');
});
