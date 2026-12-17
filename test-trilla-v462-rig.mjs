import fs from 'node:fs';import assert from 'node:assert/strict';import * as T from 'three';import {FBXLoader} from 'three/addons/loaders/FBXLoader.js';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {makeVaerath,createFirstPersonHand,contactCameraTarget} from './js/trilla3d.mjs';
import {initial,advance,choose,options,dialogue} from './js/trilla-state.mjs';
import {MOUNT} from './js/trilla-v45-motion.mjs';
import {ground} from './js/trilla-world-v4451.mjs';
import {makeFootDetector} from './js/trilla-polish.mjs';
import {encounter} from './js/trilla-encounter-v4458.mjs';
// Texture IO only is stubbed; actual FBX/GLB skeletons, animation tracks, vertices and solver execute in Three r170.
globalThis.window={URL,innerWidth:1200,innerHeight:650};globalThis.self=globalThis;globalThis.createImageBitmap=async()=>({width:1,height:1});T.TextureLoader.prototype.load=function(url,onLoad){const t=new T.Texture();if(onLoad)queueMicrotask(()=>onLoad(t));return t;};
const ab=p=>{const b=fs.readFileSync(p);return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);};
const rig=new FBXLoader().parse(ab('assets/private/v43/Vaerath.fbx'),'');
const glb=await new GLTFLoader().parseAsync(ab('assets/presentation3d/v41/girl.glb'),'');
glb.scene.traverse(o=>{for(const m of (Array.isArray(o.material)?o.material:[o.material]).filter(Boolean))for(const v of Object.values(m))if(v?.isTexture)v.image=null;});
const scene=new T.Scene(),dragon=makeVaerath(scene,rig),hand=createFirstPersonHand(scene,glb);const st={...initial(),phase:5,x:Number(process.argv[2]??4),z:Number(process.argv[3]??-105),visualValidation:true};const eye=new T.Vector3(st.x,ground(st.x,st.z)+1.69,st.z);console.log('INIT',dragon.initialStop,dragon.closeStandOff,dragon.clips);
const detector=makeFootDetector(),counts=[0,0,0,0];let lastRoot=null,lastPhase=0,maxFootGap=0;
let maxRelax=0,maxContactGap=0;
let minGap=Infinity,hold=null,groundMin=Infinity,maxGaze=0,seatStart=null,waitingLook=null,holdSeconds=0;
for(let i=0;i<1600&&st.phase<8&&!st.done;i++){
 advance(st,.1);const need=st.phase===6&&st.elapsed>=20&&dragon.contactPlan().advance===null;
 const planned=need?hand.update(eye,st,dragon,1):null;dragon.pose(.1,st,null,planned,need?goal=>hand.update(eye,st,dragon,1,goal):null);
 const contact=dragon.contactPlan(),palm=hand.update(eye,st,dragon,null,contact.handGoal?new T.Vector3(...contact.handGoal):null);const gap=palm?dragon.muzzlePos().distanceTo(palm):null;st.contactValid=contact.valid;st.contactReached=!!(contact.valid&&gap!==null&&gap<.045&&st.phase===6&&st.elapsed>=42);if(st.contactReached)st.contactAchieved=true;
 if(st.phase===6&&st.elapsed>=34&&!st.trust)waitingLook=contactCameraTarget(eye,dragon.encounterDirection(st),dragon.eyePositions(),dragon.muzzlePos());if(st.contactReached){holdSeconds+=.1;maxRelax=Math.max(maxRelax,hand.fingerRelax());maxContactGap=Math.max(maxContactGap,gap);}
 if(st.phase===5&&st.elapsed>32)maxGaze=Math.max(maxGaze,dragon.gazeError(st));
 const root=dragon.outer.position.clone(),move=lastRoot?Math.hypot(root.x-lastRoot.x,root.z-lastRoot.z):0;lastRoot=root;if(st.phase!==lastPhase){detector.reset();lastPhase=st.phase;}const stage=encounter(st.phase,st.elapsed,st.trust);if(st.phase!==7||st.elapsed<MOUNT.black){const gaps=dragon.pawClearances();for(const i of detector.update(gaps,st.total,(move>.006||stage.moving)&&!st.contactReached)){counts[i]++;maxFootGap=Math.max(maxFootGap,gaps[i]);assert(gaps[i]<=.035001);}}
 if(st.phase<7||st.elapsed<MOUNT.takeoff)groundMin=Math.min(groundMin,...dragon.pawClearances());
 if(palm&&st.phase===6&&st.elapsed>=42){minGap=Math.min(minGap,gap);if(!hold){
  const toward=dragon.encounterDirection(st),head=dragon.headPos(),nose=dragon.muzzlePos();
  const views=[];for(const [fov,aspect] of [[82,16/9],[104,9/16]]){const camera=new T.PerspectiveCamera(fov,aspect,.025,360);camera.position.copy(eye);camera.lookAt(waitingLook||contactCameraTarget(eye,toward,dragon.eyePositions(),nose));camera.updateMatrixWorld(true);const eyes=dragon.eyePositions().map(p=>p.project(camera).toArray());views.push({fov,aspect,eyes,palm:palm.clone().project(camera).toArray(),hand:hand.viewStats(camera)});}
  hold={gap,views,surface:dragon.muzzleSurface(),gaze:dragon.gazeError(st)};console.log('HOLD',JSON.stringify(hold));
 }}
 if(i%50===0||options(st).length)console.log(i,st.phase,st.elapsed.toFixed(2),'head',dragon.headPos().toArray().map(v=>+v.toFixed(3)),'nose',dragon.muzzlePos().toArray().map(v=>+v.toFixed(3)),'gap',gap,'paws',dragon.pawClearances().map(v=>+v.toFixed(3)),'plan',contact);
 if(options(st).length)choose(st,options(st)[0][0]);
 if(st.phase===7&&st.elapsed>=MOUNT.replyEnd){st.mountArrived=true;const seat=dragon.mountSeat(st,.1);st.seatValidated=!!seat;if(seat&&!seatStart)seatStart=seat.toArray();if(i%30===0)console.log('SEAT',dragon.seatClearance());if(st.elapsed>=MOUNT.end-.01)st.flightReady=!!seat;}
}
console.log('RESULT',st.done,dragon.contactPlan(),minGap,dragon.seatClearance(),{groundMin,maxGaze,seatStart,holdSeconds});assert(st.done);assert(dragon.contactPlan().valid);assert(minGap<.045);assert(holdSeconds>=2.0);assert(hold.views.every(v=>v.eyes.every(p=>Math.abs(p[0])<1&&Math.abs(p[1])<1)&&Math.abs(v.palm[0])<1&&Math.abs(v.palm[1])<1));assert(groundMin>-.01);assert(dragon.seatClearance().verticalClearance>=.70);assert(dragon.seatClearance().localMeshDistance>=.28);assert(counts.every(n=>n>0));assert(maxRelax>0);assert(maxContactGap<=.045);console.log('PASS finger relaxation (radians)',maxRelax,'maximum live hold gap',maxContactGap);console.log('PASS physical surface impact counts',counts,'max measured gap',maxFootGap);console.log('PASS real-rig geometric contact, support, and mounted clearance; texture IO stubbed, no WebGL.');
