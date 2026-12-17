import assert from 'node:assert/strict';
import {LAKE_Y,lakeDist,streamX,streamWidth,streamY,waterMask,ground,WALK_SITES,REST_SITES,habitatClear,populationSpec,boxClearance,blocksStep,valleyClear,walkableSlope,fallsAt,ridgeHeight,gridClearance,blocksGrid,blocksCircle} from './js/trilla-world-v442.mjs';
assert.equal(populationSpec.length,29);
assert.equal(populationSpec.filter(d=>d.kind==='walk').length,8);
assert.equal(populationSpec.filter(d=>d.kind==='fly').length,8);
assert.equal(populationSpec.filter(d=>d.kind==='rest').length,13);
const counts=[1,0,0,0,0];for(const d of populationSpec)counts[d.color]++;
assert.deepEqual(counts,[6,6,6,6,6]);
for(const [x,z] of [...WALK_SITES,...REST_SITES]){assert(habitatClear(x,z));assert(valleyClear(x,z));}
assert(!valleyClear(70,-30));assert(!valleyClear(0,-150));assert(!valleyClear(0,36));
assert(ground(-29,-61)<LAKE_Y-1);
for(let z=-35;z<=35;z+=5){assert(ground(streamX(z),z)<streamY(z)-.4);assert(ground(streamX(z)+streamWidth(z)*2,z)>streamY(z));}
const top=fallsAt(0),bottom=fallsAt(1);assert(top.y>30);assert(bottom.y<1);assert(top.z<bottom.z);assert(top.y-bottom.y>30);
for(let i=0;i<=100;i++){let q=fallsAt(i/100);assert(q.y>=ground(q.x,q.z));assert(Number.isFinite(q.y));}
const grid={step:.5,cells:new Set(['0,0','1,0'])};
const b={x:0,z:0,yaw:0,grid};
assert(gridClearance(.25,.25,b)<0);assert(gridClearance(0,3,b)>0);
assert(blocksGrid(.25,.25,-1,.25,b));assert(!blocksGrid(0,3,-1,3,b));
assert(!blocksGrid(2,0,.25,.25,b));
assert(!blocksGrid(.4,.25,.25,.25,b)); // can recover from preexisting overlap
assert(blocksCircle(.5,0,1.5,0,{x:0,z:0,r:.5}));
assert(!blocksCircle(1.5,0,.5,0,{x:0,z:0,r:.5}));
console.log('PASS: 30 nominal secondary dragons, habitat center limits, water/ground profiles, elevated waterfall, geometry-cell collision and overlap recovery.');

import {APPROACH,approachClear,waterfallImpact} from './js/trilla-world-v442.mjs';
const impact=waterfallImpact();
assert(impact.y<=LAKE_Y+.015);
assert(lakeDist(impact.x,impact.z)<1);
assert(fallsAt(1).y<LAKE_Y);
assert(fallsAt(.9).y>LAKE_Y);
for(let u=-1;u<=1;u+=.1)assert(fallsAt(1,u).y<LAKE_Y);
for(let x=-4;x<=12;x+=2)for(let z=-134;z<=-95;z+=2)assert(approachClear(x,z,0));
assert(!approachClear(-40,-105,3));
console.log('PASS v44.4: water ends submerged across its full width; impact lies inside lake; approach corridor reserved.');
