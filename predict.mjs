import fs from 'node:fs';
import {loadGameData,loadSave,simulate,compare} from './simulator.mjs';
import {replay} from './session.mjs';
const [saveFile,dataFile,scenarioFile,captureFile]=process.argv.slice(2);
if(!scenarioFile)throw Error('Usage: node predict.mjs save.sqlite game-data.json|wiki.html scenario.json [capture.ndjson]');
const scenario=JSON.parse(fs.readFileSync(scenarioFile,'utf8'));
const prediction=simulate({save:loadSave(saveFile),data:loadGameData(dataFile),scenario});
console.log(JSON.stringify(captureFile?compare(prediction,(await replay(captureFile)).snapshot):prediction,null,2));
