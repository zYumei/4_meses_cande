import assert from 'node:assert/strict';
import fs from 'node:fs';
import {LAKE_Y,waterSurfaceY,waterDepth,ground,fallsAt,waterfallImpact,streamX,shoreWetness,lakeDist} from './js/trilla-world-v4451.mjs';
// One continuous surface with no discontinuity of water level/depth at old mesh cut.
for(let z=-48;z<-35;z+=.025){const x=streamX(z);assert(waterDepth(x,z)>.05);assert(Math.abs(waterSurfaceY(z+.001)-waterSurfaceY(z))<.0001);assert(Math.abs(waterDepth(x,z+.001)-waterDepth(x,z))<.015);}
for(let u=-.85;u<=.851;u+=.085){
 let joined=false;
 for(let i=900;i<=1000;i++){const f=i/1000,p=fallsAt(f,u);assert(p.y>=ground(p.x,p.z)+.119);if(p.y<=LAKE_Y+.012){assert(waterDepth(p.x,p.z)>0,'Waterfall crosses level outside lake');joined=true;}}
 assert(joined,'Waterfall width not submerged');
}
const impact=waterfallImpact();assert(waterDepth(impact.x,impact.z)>0);assert(lakeDist(impact.x,impact.z)<1);
assert(shoreWetness(-29,-61)>.9);assert(shoreWetness(10,-61)===0);
const src=fs.readFileSync(new URL('./js/trilla3d.mjs',import.meta.url),'utf8');
assert(src.includes('const waterMat=material(0),fallMat=material(2)'));
assert(!src.includes('streamMat=material(1)'));
assert(src.includes('contactIK(goal,handReach,direction,target)'));
assert(src.includes('pawClearances()'));
assert(src.includes('RightForeArm'));
assert(src.includes('actualPalmGap'));
assert(src.includes('retreatDistance=4.2'));
assert(!src.includes('new T.BoxGeometry(.105,.026,.16)'));
assert(!src.includes('v.addScaledVector(away,offset)')); 
assert(!src.includes('handPos.lerp(contact'));
assert(src.includes('jawClosed'));assert(src.includes('frameDistance(camera)'));
console.log('PASS v44.5.7: continuous level and depth across the former seam; submerged full waterfall strip and wet shoreline; structural checks for stationary hand and camera/jaw controls. No WebGL render asserted.');
