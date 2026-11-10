import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
export function validateApproval(document,{version,channel,commit}) {
 if(!/^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)(-beta\.(0|[1-9][0-9]*))?$/.test(version)||!['stable','beta'].includes(channel)||version.includes('-beta.')!==(channel==='beta')||! /^[a-f0-9]{40}$/.test(commit))throw Error('Invalid release identity');
 if(document.schema!==1||!Array.isArray(document.releases)||document.releases.filter(r=>r.version===version&&r.channel===channel&&r.commit===commit).length!==1)throw Error('No unique reviewed release approval for this exact version/channel/commit');
}
if(process.argv[1]?.endsWith('assert-release-approved.mjs')) {
 const [file,version,channel,commit,baselineFile='releases/baseline.json']=process.argv.slice(2);validateApproval(JSON.parse(fs.readFileSync(file)),{version,channel,commit});
 const baseline=JSON.parse(fs.readFileSync(baselineFile));if(baseline.schema!==1||baseline.officialBranch!=='main'||! /^[a-f0-9]{40}$/.test(baseline.reviewCandidateAncestor))throw Error('Invalid reviewed release baseline');
 execFileSync('git',['merge-base','--is-ancestor',baseline.reviewCandidateAncestor,commit],{stdio:'pipe'});
 execFileSync('git',['merge-base','--is-ancestor',commit,'origin/main'],{stdio:'pipe'});
 const actual=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();if(actual!==commit)throw Error('Build checkout differs from reviewed release identity');
}
