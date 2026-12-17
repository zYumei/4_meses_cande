import assert from 'node:assert/strict';
import fs from 'node:fs';
import {steerStep,gatedTime,flightMotion,clippedTop,planPawWalk,MOUNT,mountTimeline,pacedRealTime,pacedAdvance} from './js/trilla-v45-motion.mjs';
import {initial,advance,dialogue} from './js/trilla-state.mjs';
// The original shoulder expression measured the world bone AFTER moving the parent.
// Reproduce the side-effect of getWorldPosition() updating the parent matrix.
function anchor(old){let parent=[0,0,0],bone=[.24,1.37,.03],shoulder=[4.19,1.37,-104.96];const wp=()=>bone.map((n,i)=>n+parent[i]);if(old){parent=[...shoulder];parent=parent.map((n,i)=>n-wp()[i]);}else{const original=wp();parent=shoulder.map((n,i)=>n-original[i]);}return {actual:wp(),shoulder};}
const a=anchor(false),b=anchor(true);assert(a.actual.every((n,i)=>Math.abs(n-a.shoulder[i])<1e-10));assert(Math.hypot(...b.actual.map((n,i)=>n-b.shoulder[i]))>100);
const src=fs.readFileSync(new URL('./js/trilla3d.mjs',import.meta.url),'utf8');assert(src.includes('const shoulderOrigin=wp(upper)'));assert(!src.includes('copy(shoulder).sub(wp(upper))'));assert(src.includes('restoreNeck(procedural.map'));assert(src.includes('bestValid||bestWait||best'));assert(src.includes('clippedTop(nearby'));
console.log('PASS shoulder translation at actual world location: original bug reproduced, corrected order verified.');
// Swept human movement and actual travel direction, including completely blocked step.
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);let from={x:0,z:0,yaw:0},goal={x:0,z:6};const clear=(x,z)=>Math.hypot(x,z-2.3)>.95&&Math.abs(x)<4;
for(let i=0;i<200;i++){const p=steerStep(from,goal,.12,clear);assert(clear(p.x,p.z));assert(dist(from,p)<=.1200001);if(p.speed>0){const dot=(-Math.sin(p.yaw)*(p.x-from.x)-Math.cos(p.yaw)*(p.z-from.z))/p.speed;assert(dot>.99999);}from=p;if(dist(from,goal)<.06)break;}assert(dist(from,goal)<.1);
const stop=steerStep({x:0,z:0},goal,1,()=>false);assert.equal(stop.speed,0);assert.equal(stop.z,0);
console.log('PASS NPC swept steps, obstacle detour, correct heading, stop when blocked.');
// Path planner blocked case is no longer permitted to mount, already near is accepted.
const no=planPawWalk({x:0,z:0},{x:0,z:-8},()=>false);assert(!no.clear);
const near=planPawWalk({x:0,z:0},{x:0,z:-.9},()=>true);assert(near.clear);assert.equal(near.z,0);
for(const answer of ['worthy','confidence','promise']){
 const st={...initial(),phase:7,bonded:true,bondAnswer:answer,visualValidation:true,elapsed:MOUNT.walkEnd-.04};
 for(let i=0;i<50;i++)advance(st,.1);assert.equal(st.elapsed,MOUNT.walkEnd);assert(!mountTimeline(st.elapsed,answer).mounted);
 st.mountArrived=true;for(let i=0;i<50;i++)advance(st,.1);assert.equal(st.elapsed,MOUNT.walkEnd);
 st.seatValidated=true;for(let i=0;i<100;i++)advance(st,.1);assert(mountTimeline(st.elapsed,answer).mounted);
 st.elapsed=MOUNT.end-.1;for(let i=0;i<10;i++)advance(st,.1);assert(!st.done);st.flightReady=true;advance(st,.1);assert(st.done);
 for(let t=51;t<61;t+=.1){assert(dialogue({...st,elapsed:t})[1]);assert.equal(mountTimeline(t,answer).walk,0);}
}
console.log('PASS blocked route, already near paw, all 3 replies, arrival+seat+flight runtime clock gates.');
// Triangle crosses footprint without an original vertex inside; exact clipping
// must detect the surface, not just sample points.
const tri=[[{x:-2,y:2,z:-2},{x:2,y:6,z:-2},{x:0,y:4,z:3}]];
assert(Math.abs(clippedTop(tri,0,0,.5)-4.5)<1e-9);assert.equal(clippedTop(tri,10,10,.5),-Infinity);
const spike=[[{x:-.9,y:2,z:0},{x:0,y:9,z:0},{x:.9,y:2,z:0}]];assert.equal(clippedTop(spike,0,0,.3),9);
console.log('PASS exact triangle footprint clipping including spike and crossing edges.');
let previous={forward:0,lift:0},prevReal=pacedRealTime(7,MOUNT.takeoff);let maxForward=0,maxLift=0;
for(let t=MOUNT.takeoff+.01;t<=MOUNT.end;t+=.01){const m=flightMotion(t),now=pacedRealTime(7,t),dt=now-prevReal;assert(m.forward>=previous.forward-1e-9);assert(m.lift>=previous.lift-1e-9);maxForward=Math.max(maxForward,(m.forward-previous.forward)/dt);maxLift=Math.max(maxLift,(m.lift-previous.lift)/dt);previous=m;prevReal=now;}
assert(maxForward<6.1&&maxLift<2.1);assert(previous.lift>=30&&previous.forward>=45);assert.equal(flightMotion(MOUNT.takeoff+.5).lift,0);assert(Math.abs(flightMotion(MOUNT.end).forward-112.05)<1e-8);assert(Math.abs(flightMotion(MOUNT.end).lift-40.8975)<1e-8);console.log('PASS continuous flight in real time, max speeds',maxForward,maxLift);
for(const [phase,legacy,expected] of [[3,40,24],[5,50,23],[6,48,30],[7,115,91.3]]){assert(Math.abs(pacedRealTime(phase,legacy)-expected)<1e-9);assert(Math.abs(pacedAdvance(phase,0,expected)-legacy)<1e-8);}
assert(dialogue({...initial(),phase:6,elapsed:43,trust:'hand',visualValidation:true,contactAchieved:true})[0].includes('Pensamiento'));assert(!dialogue({...initial(),phase:6,elapsed:43,trust:'hand',visualValidation:true,contactAchieved:false})[0].includes('Pensamiento'));console.log('PASS pacing and thought gated by measured contact.');
