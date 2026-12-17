import assert from 'node:assert/strict';
import * as T from 'three';
import {poseFilter51,openingDirection51,walkStep51,openTerrain51,terrainAxis51} from './js/trilla-v51.mjs';
import {terrainAxis} from './js/trilla-footprint-v50.mjs';
const f=poseFilter51();let prior=f({},0);for(let i=0;i<600;i++){const v=f({yaw:i%19<9?.7:-.7,pitch:.3,roll:-.4,wing:.5,look:.1},1/60);for(const k of Object.keys(v))assert(Math.abs(v[k]-prior[k])<=(k==='look'?.42:.23)/60+1e-8);prior=v;}
let d=new T.Vector3(0,0,1),want=new T.Vector3(0,0,-1);for(let i=0;i<600;i++){const next=openingDirection51(d,want,1/60);assert(next.angleTo(d)<=.010001);d=next;}assert(d.angleTo(want)<.0001);
let state={heading:0,pace:0};for(let i=0;i<180;i++){let r=walkStep51(state,Math.PI/2,1/60);assert(Math.abs(r.heading-state.heading)<=.38/60+1e-8);state={heading:r.heading,pace:r.speed};}
const raw=terrainAxis(-115,345,160,185,0),out=terrainAxis51(raw,-73,73);assert(raw.filter(x=>x>=-75&&x<=75).every(x=>out.includes(x)));assert(openTerrain51(4,120)<.02&&openTerrain51(4,-220)<.02);assert(openTerrain51(120,120)>.99);
console.log('PASS: angular velocity bounds, 180 degree camera turn, paced turning, preserved playable terrain grid and open axial horizon.');
