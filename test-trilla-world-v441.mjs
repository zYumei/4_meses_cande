import assert from 'node:assert/strict';
import {LAKE_Y,lakeDist,streamX,streamWidth,streamY,waterMask,ground,WALK_SITES,REST_SITES,habitatClear,populationSpec,boxClearance,blocksStep} from './js/trilla-world-v441.mjs';
assert.equal(populationSpec.length,29);
assert.equal(populationSpec.filter(d=>d.kind==='walk').length,8);
assert.equal(populationSpec.filter(d=>d.kind==='fly').length,8);
assert.equal(populationSpec.filter(d=>d.kind==='rest').length,13);
const counts=[1,0,0,0,0];for(const d of populationSpec)counts[d.color]++;
assert.deepEqual(counts,[6,6,6,6,6]);
for(const [x,z] of [...WALK_SITES,...REST_SITES]){assert(habitatClear(x,z));assert(!waterMask(x,z));}
for(let i=0;i<WALK_SITES.length;i++)for(let j=i+1;j<WALK_SITES.length;j++)assert(Math.hypot(WALK_SITES[i][0]-WALK_SITES[j][0],WALK_SITES[i][1]-WALK_SITES[j][1])>25);
const b={x:0,z:0,yaw:0,hx:5,hz:10};
assert(blocksStep(0,9.9,0,12,b));assert(blocksStep(5.4,0,7,0,b));assert(!blocksStep(6.2,0,7,0,b));
assert(!blocksStep(0,10.5,0,9,b)); // player can escape if initialized inside
const rotated={...b,yaw:Math.PI/2};assert(blocksStep(9,0,12,0,rotated));assert(!blocksStep(0,8,0,9,rotated));
assert(ground(-29,-61)<LAKE_Y-1);
for(let z=-35;z<=35;z+=5){assert(ground(streamX(z),z)<streamY(z)-.4);assert(ground(streamX(z)+streamWidth(z)*2,z)>streamY(z));}
assert(ground(-34,-96)>12);assert(ground(-34,-79)<0);
console.log('PASS: 30 total, 6 per color, 8 distinct walking habitats, rotated full-body collision, shore/depth and waterfall terrain profiles.');
