import assert from 'node:assert/strict';
import fs from 'node:fs';
import {encounter,RETREAT} from './js/trilla-encounter-v4458.mjs';
import {dialogue,initial} from './js/trilla-state.mjs';
for(const trust of ['hand','wait','gaze']){
 for(const [a,b] of [[encounter(5,50,trust),encounter(6,0,trust)],[encounter(6,48,trust),encounter(7,0,trust)]]){
  for(const key of ['approach','extend','touch','advance','retreat','tilt','offset'])assert.equal(a[key],b[key],`${trust} ${key} discontinuity`);
 }
 const choice=encounter(6,34,trust);assert.equal(choice.touch,0);assert.equal(choice.advance,0);assert.equal(choice.approach,1);
 let old=encounter(7,0,trust);
 for(let i=1;i<=600;i++){
  const t=i/100,cur=encounter(7,t,trust);assert(cur.offset<=old.offset+1e-9);assert(Math.abs(cur.offset-old.offset)<.03);if(cur.offset<old.offset-1e-8)assert(cur.backward||old.backward);old=cur;
 }
 assert.equal(old.retreat,1);assert(!old.backward);assert.equal(old.extend,0);assert.equal(old.touch,0);
 assert.equal(dialogue({...initial(),phase:7,bonded:true,elapsed:6})[0],'Voz desconocida');
}
assert.equal(encounter(6,36,'hand').touch,0);assert(encounter(6,36,'hand').extend>0);
assert.equal(encounter(6,42,'hand').touch,1);assert.equal(encounter(7,.5,'hand').extend,1);
assert.equal(encounter(7,2.1,'hand').touch,0);assert.equal(RETREAT,5.3);
const src=fs.readFileSync(new URL('./js/trilla3d.mjs',import.meta.url),'utf8');
for(const token of ['noseRefs','palmSamples','plannedAdvance','contactIK(desired,reach,direction,target)','firstPersonHand.update(v,st,vaerath)','vaerath.pose(dt,st,palm,plannedPalm)','setEffectiveTimeScale(-Math.max','d.kind===\'fly\'||Math.hypot','plantOnGround(!entering&&!retreatWalk&&!contactWalk)'])assert(src.includes(token),token);
assert(!src.includes('faceGoal(state,direction,0,.24)'));assert(!src.includes('new T.BoxGeometry(.105,.026,.16)'));
console.log('PASS: continuous phase boundaries for 3 trust branches, hand/contact timing, retreat before dialogue, speed bounds, new integration signatures. No WebGL or physical contact assertion.');
