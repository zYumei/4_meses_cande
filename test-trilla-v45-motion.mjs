import assert from 'node:assert/strict';
import {MOUNT,mountTimeline,instructorRoute,planPawWalk,pathPoint,uniformPixel} from './js/trilla-v45-motion.mjs';
import {initial,dialogue,advance} from './js/trilla-state.mjs';
import {encounter} from './js/trilla-encounter-v4458.mjs';
// Direction and distance are computed from the same curve. Check every 10ms.
let minDot=1,minClear=Infinity,minSpeed=Infinity,maxSpeed=0;
for(let t=26;t<55.99;t+=.01){const a=instructorRoute(t),b=instructorRoute(t+.01),dx=b.x-a.x,dz=b.z-a.z,n=Math.hypot(dx,dz);assert(n>0);const dot=(-Math.sin(a.yaw)*dx-Math.cos(a.yaw)*dz)/n;minDot=Math.min(minDot,dot);assert(dot>.999);minClear=Math.min(minClear,Math.hypot(a.x,a.z));minSpeed=Math.min(minSpeed,n/.01);maxSpeed=Math.max(maxSpeed,n/.01);}
assert(minClear>2);assert(maxSpeed-minSpeed<.03);console.log('PASS instructor: dot',minDot.toFixed(6),'clearance',minClear.toFixed(2),'speed',minSpeed.toFixed(3),'–',maxSpeed.toFixed(3));
for(const answer of ['worthy','confidence','promise']){
 for(let t=45;t<115;t+=.01){const a=mountTimeline(t,answer),s={...initial(),phase:7,bonded:true,bondAnswer:answer,elapsed:t};
  if(t<61){assert.equal(a.walk,0);assert.equal(a.look,0);assert.equal(a.mounted,false);assert(dialogue(s)[1]);}
  if(t>=61&&t<63.5){assert.equal(a.walk,0);assert(!dialogue(s)[1]);}
  if(a.walk>0)assert.equal(a.look,1);if(t>=MOUNT.black&&t<MOUNT.reveal)assert.equal(a.fade,1);
  if(t<MOUNT.black)assert(!a.mounted);if(a.mounted)assert.equal(a.walk,1);if(a.takeoff)assert(a.mounted);
  if(t>=MOUNT.dialogue)assert(a.takeoff);
 }
 const s={...initial(),phase:7,bonded:true,bondAnswer:answer,elapsed:114.8};advance(s,.1);assert(!s.done);advance(s,.1);advance(s,.1);assert(s.done);
}
console.log('PASS all 3 final choices: full response, gaze only, walk, black, mount, takeoff, dialogue, finish.');
// Synthetic paw and obstacle geometry; ensure the selected path never crosses
// occupied surfaces and remains on player-facing side. Tests the pure planner,
// not the real FBX footprint or WebGL renderer.
const paw={x:0,z:-8},start={x:0,z:0};
for(const obstacle of [false,true]){const clear=(x,z)=>Math.hypot(x,z+8)>1.5&&(!obstacle||Math.hypot(x,z+3)>1.1);const p=planPawWalk(start,paw,clear);assert(p.clear);for(let t=0;t<=1;t+=.001){const q=pathPoint(p.points,t);assert(clear(q.x,q.z));}assert(p.z>paw.z);}
console.log('PASS paw planner: safe endpoints and sampled swept path with/without obstacle.');
for(const [u,v] of [[.1,.85],[.1,.60],[.78,.985],[.83,.98]])assert.equal(uniformPixel(u,v),false);
for(const [u,v] of [[.15,.2],[.62,.22],[.48,.75]])assert.equal(uniformPixel(u,v),true);
console.log('PASS atlas: face, oral region, eyes and skin islands untouched; clothing regions selected.');
for(const trust of ['hand','wait','gaze'])for(const key of ['approach','extend','touch','retreat','tilt'])assert.equal(encounter(6,48,trust)[key],encounter(7,0,trust)[key]);
console.log('PASS contact phase boundaries (timeline only).');
