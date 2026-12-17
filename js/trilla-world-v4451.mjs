import {footprintRelief} from './trilla-footprint-v50.mjs';

export const LAKE_Y=-.42;
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const smooth=(a,b,v)=>{let t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
export const lakeDist=(x,z)=>Math.hypot((x+29)/17,(z+61)/21)+.055*Math.sin(x*.7+z*.28);
export const streamX=z=>-29+3*Math.sin((z+40)*.11);
export const streamWidth=z=>1.65+.25*Math.sin(z*.24)+.14*Math.cos(z*.63);
export const streamY=z=>LAKE_Y-.0035*(z+43);
export const waterSurfaceY=z=>LAKE_Y+(streamY(z)-LAKE_Y)*smooth(-43,-35,z);
export function waterDepth(x,z){const shore=Math.max(1-lakeDist(x,z),z>=-49&&z<=48?(1-streamDist(x,z))*.22:-1);return Math.min(waterSurfaceY(z)-ground(x,z),shore*5);}
export function shoreWetness(x,z){const lake=1-smooth(1,1.13,lakeDist(x,z));const stream=z>=-49&&z<=48?1-smooth(1,1.85,streamDist(x,z)):0;return Math.max(lake,stream);}
export const streamDist=(x,z)=>Math.abs(x-streamX(z))/streamWidth(z);
export function waterMask(x,z,pad=0){return lakeDist(x,z)<1+pad/17||(z>=-49&&z<48&&Math.abs(x-streamX(z))<streamWidth(z)+pad);}
// The upper basin joins the rear mountain, rather than standing alone as a boulder.
export const ridgeCenter=z=>-34+1.6*Math.sin((z+110)*.075);
export function ridgeHeight(x,z){
 const h=5*(1-smooth(-94,-81,z))+8*(1-smooth(-113,-98,z))+19*(1-smooth(-128,-114,z))+7*(1-smooth(-146,-135,z));
 const width=15+12*(1-smooth(-146,-105,z));
 const d=Math.abs(x-ridgeCenter(z));return h*(1-smooth(4.5,width,d));
}
export const mountainEdge=(z,side)=>61+4*Math.sin(z*.028+side)+2.5*Math.sin(z*.063);
export function valleyClear(x,z,pad=0){
 return Math.abs(x)+pad<mountainEdge(z,x<0?-1:1)-1.0 && z-pad>-144 && z+pad<30;
}
export function walkableSlope(x,z){
 const d=.6,y=ground(x,z);
 return Math.max(Math.abs(ground(x+d,z)-y),Math.abs(ground(x-d,z)-y),Math.abs(ground(x,z+d)-y),Math.abs(ground(x,z-d)-y))/d<.72;
}
function fallCross(f){const z=-143+f*64,x=ridgeCenter(z)+.42*Math.sin(f*14)+.22*Math.sin(f*34),width=.80+.92*smooth(.34,.93,f)+.18*Math.sin(f*19);return {x,z,width};}
export function fallsAt(f,u=0){
 const {x,z,width}=fallCross(f),xx=x+u*width;
 // Finish on a common, level lake surface; extend beneath it, without a strip of dry ground.
 const high=ground(x,z)+.13;
 const outlet=mix(high,LAKE_Y-.045,smooth(.92,.985,f));
 const joinFloor=LAKE_Y+.12-.165*smooth(1.015,.94,lakeDist(xx,z));
 return {x:xx,z,y:Math.max(joinFloor,outlet,ground(xx,z)+.12),width};
}
function rawGround(x,z){
 const base=.48*Math.sin(x*.15+z*.09)+.36*Math.cos(z*.14-x*.17)+.13*Math.sin(x*.6+z*.48);
 // The elevation at the exact shoreline equals the water surface. No overlapping rectangles.
 const ld=lakeDist(x,z),sd=streamDist(x,z);
 const land=Math.max(.02,base);
 const lake=ld<=1?LAKE_Y-1.8*(1-ld*ld):mix(LAKE_Y,land,smooth(1,1.20,ld));
 const bed=sd<=1?waterSurfaceY(z)-.62*(1-sd*sd):mix(waterSurfaceY(z),land,smooth(1,1.75,sd));
 const valley=z>=-49&&z<48?Math.min(lake,bed):lake;
 return valley+ridgeHeight(x,z);
}
// Carve the waterfall bed across its entire width, including the transition
// down to the lake, so the visible surface cannot intersect an uncut hill.
export function ground(x,z){
 const base=rawGround(x,z),f=(z+143)/64;if(f<0||f>1)return base+footprintRelief(x,z);
 const c=fallCross(f),distance=Math.abs(x-c.x)/c.width;
 const channelDepth=.55+.24*(.5+.5*Math.sin(f*46))+.18*(1-smooth(.77,.95,f));
 const bed=mix(rawGround(c.x,z)-channelDepth,LAKE_Y-.40,smooth(.92,.985,f));
 return mix(base,Math.min(base,bed),1-smooth(1.05,1.75,distance))+footprintRelief(x,z);
}
// Spatially separate habitats. Ground dragons have reserved spaces including wings and tails.
// 8 walkers (2 crossing small gaps), 13 resting, 8 flyers, one scripted red.
// Unmarked natural glade reserved for the entire Sakura approach, not a path.
export const APPROACH={x:4,z:-134,halfWidth:25,near:-91,far:-145};
export function approachClear(x,z,pad=0){
 return Math.abs(x-APPROACH.x)<APPROACH.halfWidth+pad && z>APPROACH.far-pad && z<APPROACH.near+pad;
}
export function waterfallImpact(){
 // Find the first continuous intersection of the falling surface and lake level.
 for(let i=0;i<=1000;i++){const p=fallsAt(i/1000);if(p.y<=LAKE_Y+.015&&lakeDist(p.x,p.z)<1)return p;}
 return fallsAt(1);
}
export const WALK_SITES=[[-40,4,3.8],[36,9,3.8],[36,-22,3.8],[-38,-24,3.8],[38,-57,3.8],[19,-77,3.8],[36,-99,3.8],[-12,-26,3.8]];
export const REST_SITES=[[-48,18],[-16,18],[15,20],[47,17],[48,-8],[48,-40],[48,-74],[45,-121],[27,-131],[-10,-133],[-49,-91],[-49,-37],[-5,-66]];
export const DANGER_SITE=[5,-44];
export const habitats=[...WALK_SITES.map(([x,z,r])=>({x,z,r:10+r})),...REST_SITES.map(([x,z])=>({x,z,r:9})),{x:5,z:-44,r:12}];
export const habitatClear=(x,z,pad=0)=>habitats.some(h=>Math.hypot(x-h.x,z-h.z)<h.r+pad);
export const populationSpec=Array.from({length:29},(_,i)=>({kind:i<8?'fly':i<16?'walk':'rest',color:(i+1)%5,site:i<8?null:i<16?WALK_SITES[i-8]:REST_SITES[i-16]}));
// Signed clearance to a rotated rectangle (conservative full-body footprint).
export function boxClearance(x,z,b,pad=0){
 const dx=x-b.x,dz=z-b.z,c=Math.cos(b.yaw),s=Math.sin(b.yaw);
 const u=c*dx-s*dz-(b.cx||0),v=s*dx+c*dz-(b.cz||0);
 const a=Math.abs(u)-b.hx-pad,d=Math.abs(v)-b.hz-pad;
 return Math.hypot(Math.max(0,a),Math.max(0,d))+Math.min(0,Math.max(a,d));
}
export function blocksStep(x,z,px,pz,b,pad=.65){
 const next=boxClearance(x,z,b,pad),old=boxClearance(px,pz,b,pad);
 return next<0&&(old>=0||next<=old+.00001);
}

// Geometry-projected occupied cells. A rectangular envelope is used only as a
// broad phase for planning, never as an invisible wall for the player.
export function gridClearance(x,z,b,pad=.3){
 const dx=x-b.x,dz=z-b.z,c=Math.cos(b.yaw),s=Math.sin(b.yaw);
 const u=c*dx-s*dz,v=s*dx+c*dz;
 const g=b.grid;if(!g||!g.cells.size)return Infinity;
 const ix=Math.floor(u/g.step),iz=Math.floor(v/g.step),n=Math.ceil((pad+g.step)/g.step);
 let d=Infinity;
 for(let a=ix-n;a<=ix+n;a++)for(let k=iz-n;k<=iz+n;k++){
  if(!g.cells.has(a+','+k))continue;
  const ex=Math.max(0,Math.abs(u-(a+.5)*g.step)-g.step*.5);
  const ez=Math.max(0,Math.abs(v-(k+.5)*g.step)-g.step*.5);
  d=Math.min(d,Math.hypot(ex,ez)-pad);
 }
 return d;
}
export function blocksGrid(x,z,px,pz,b,pad=.32){
 const next=gridClearance(x,z,b,pad),old=gridClearance(px,pz,b,pad);
 return next<0&&(old>=0||next<old-1e-5);
}
export function blocksCircle(x,z,px,pz,o,pad=.26){
 const n=Math.hypot(x-o.x,z-o.z),d=Math.hypot(px-o.x,pz-o.z),r=o.r+pad;
 return n<r&&(d>=r||n<d-1e-5);
}
