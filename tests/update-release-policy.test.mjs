import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {validateApproval} from '../scripts/assert-release-approved.mjs';
const commit='a'.repeat(40),entry={version:'0.7.0-beta.1',channel:'beta',commit};
test('release publication requires one reviewed exact version/channel/source approval',()=>{
 validateApproval({schema:1,releases:[entry]},entry);
 for(const policy of [{schema:1,releases:[]},{schema:1,releases:[entry,entry]},{schema:2,releases:[entry]}])assert.throws(()=>validateApproval(policy,entry));
 for(const change of [{commit:'b'.repeat(40)},{channel:'stable'},{version:'0.7.0-beta.2'},{version:'0.7.0; injected'}])assert.throws(()=>validateApproval({schema:1,releases:[entry]},{...entry,...change}));
});
test('source defaults cannot sign or publish a release and research is excluded from production packaging',()=>{
 const policy=JSON.parse(fs.readFileSync(new URL('../releases/approved.json',import.meta.url)));assert.equal(policy.schema,1);for(const entry of policy.releases)validateApproval(policy,entry);
 assert.match(fs.readFileSync(new URL('../Desktop/Updater/ReleaseTrust.cs',import.meta.url),'utf8'),/PublicKey=""/);
 const build=fs.readFileSync(new URL('../Desktop/build-desktop.ps1',import.meta.url),'utf8');assert.match(build,/if \(-not \$Production -and -not \$CoreResearch\)/);assert.match(build,/if \(\$Production -and \$CoreResearch\) \{ throw/);
 const release=fs.readFileSync(new URL('../.github/workflows/approved-release.yml',import.meta.url),'utf8');assert.match(release,/default: false/);assert.match(release,/environment: release-signing/);
});
