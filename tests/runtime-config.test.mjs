import {test} from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import {captureOptions} from '../runtime-config.mjs';

test('CLI defaults preserve existing capture paths and viewer port',()=>{
 const root=path.resolve('project');const o=captureOptions(root,{});
 assert.equal(o.dataDir,root);assert.equal(o.port,8765);assert.equal(o.isolated,false);
});
test('desktop capture separates writable data and selects an isolated endpoint',()=>{
 const o=captureOptions(path.resolve('app'),{LOD_DATA_DIR:path.resolve('Data'),LOD_GAME_ROOT:'D:/Steam/LoD',LOD_VIEWER_PORT:'49152'});
 assert.equal(o.dataDir,path.resolve('Data'));assert.equal(o.gameRoot,'D:/Steam/LoD');assert.equal(o.port,49152);assert.equal(o.isolated,true);
 for(const port of ['0','-1','65536','12.5','no'])assert.throws(()=>captureOptions('.',{LOD_VIEWER_PORT:port}));
});
