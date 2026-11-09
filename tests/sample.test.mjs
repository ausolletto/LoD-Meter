import {test} from 'node:test';
import assert from 'node:assert/strict';
import {replay} from '../session.mjs';

test('versioned real-event excerpt preserves pinned totals and unavailable metrics',async()=>{
 const r=await replay(new URL('../samples/combat-first-200-events.ndjson',import.meta.url));
 assert.equal(r.sha256,'dace898721045910a2a669a33f3e36a80d775cb61fc32124a7d6d65c7f7e3347');
 assert.equal(r.events,200);assert.equal(r.accepted,200);
 assert.equal(r.snapshot.totalDamage,211815796);
 assert.equal(r.snapshot.units.find(u=>u.id==='1014').damage,82987508);
 assert.equal(r.snapshot.units.find(u=>u.id==='1010').damage,38839828);
 assert.equal(r.snapshot.unattributedDamage,0);
 assert.equal(r.snapshot.hpRestored,null);assert.equal(r.snapshot.mpRestored,null);
 assert.ok(r.snapshot.units.every(u=>u.critRate===null));
 // This excerpt is not a complete fight or an element-accuracy fixture.
});
