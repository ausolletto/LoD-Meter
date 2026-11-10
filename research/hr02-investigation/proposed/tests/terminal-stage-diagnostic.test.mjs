import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {BUILD_HASH, clampPositiveDamage, predictResolverTail, auditHpWrite, classifyArchivedPair} from '../research/terminal-stage-diagnostic.mjs';

test('native positive-only minimum preserves zero and negative values', () => {
  assert.equal(clampPositiveDamage(0),0);
  assert.equal(clampPositiveDamage(-5),-5);
  assert.equal(clampPositiveDamage(.25),1);
});
test('missing or incompatible branch inputs never silently become identity', () => {
  assert.equal(predictResolverTail({afterVulnerability:10}).status,'incomplete');
  assert.equal(predictResolverTail({buildHash:BUILD_HASH,afterVulnerability:10,deathGaze:{eligible:true},frozen:{eligible:false}}).status,'incomplete');
});
test('Death Gaze and frozen are conditional and ordered around the positive clamp', () => {
  const x={buildHash:BUILD_HASH,afterVulnerability:.25,deathGaze:{eligible:true,percentPoints:100},frozen:{eligible:true,percentPoints:20}};
  assert.equal(predictResolverTail(x).prediction,Math.fround(1.2));
  assert.equal(predictResolverTail({...x,afterVulnerability:100}).prediction,Math.fround(200*Math.fround(1.2)));
  assert.equal(predictResolverTail({...x,afterVulnerability:100,deathGaze:{eligible:false},frozen:{eligible:false}}).prediction,100);
});
test('HP-write validation distinguishes float32 subtraction from real arithmetic', () => {
  assert.equal(auditHpWrite({before:74013224,requested:267211.96875,after:73746016}).status,'matched-native-hp-write');
  assert.equal(auditHpWrite({before:10,requested:20,after:0}).delta,10);
  assert.equal(auditHpWrite({before:10,requested:2,after:7}).status,'mismatched-native-hp-write');
});

// Fixture test runs only when the existing HR02 archive is available beside the
// proposal. The add-file patch's synthetic tests remain standalone after review.
const fixture=new URL('../../../hr02-evidence/pairs.ndjson',import.meta.url);
test('all historical matches and failures retain uncertainty and provenance', {skip:!fs.existsSync(fixture)},()=>{
  const pairs=fs.readFileSync(fixture,'utf8').trim().split(/\r?\n/).map(JSON.parse);
  const rows=pairs.map(classifyArchivedPair);
  assert.equal(rows.length,12103);
  assert.equal(rows.filter(r=>r.legacyDiagnostic.matched).length,9958);
  assert.equal(rows.filter(r=>!r.legacyDiagnostic.matched).length,2145);
  assert.ok(rows.every(r=>!r.optimizerEligible&&r.terminalStageStatus==='incomplete'));
  assert.equal(rows.find(r=>r.pairId==='1794270232302:1803').prepared.element,null);
});
