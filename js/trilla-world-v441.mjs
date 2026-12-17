
export const LAKE_Y=-.42;
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const smooth=(a,b,v)=>{let t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
export const lakeDist=(x,z)=>Math.hypot((x+29)/17,(z+61)/21)+.055*Math.sin(x*.7+z*.28);
export const streamX=z=>-29+3*Math.sin((z+40)*.11);
export const streamWidth=z=>1.65+.25*Math.sin(z*.24)+.14*Math.cos(z*.63);
export const streamY=z=>LAKE_Y-.0035*(z+43);
export const streamDist=(x,z)=>Math.abs(x-streamX(z))/streamWidth(z);
export function waterMask(x,z,pad=0){return lakeDist(x,z)<1+pad/17||(z>=-49&&z<48&&Math.abs(x-streamX(z))<streamWidth(z)+pad);}
export function ground(x,z){
 const base=.48*Math.sin(x*.15+z*.09)+.36*Math.cos(z*.14-x*.17)+.13*Math.sin(x*.6+z*.48);
 // The elevation at the exact shoreline equals the water surface. No overlapping rectangles.
 const ld=lakeDist(x,z),sd=streamDist(x,z);
 const land=Math.max(.02,base);
 const lake=ld<=1?LAKE_Y-1.8*(1-ld*ld):mix(LAKE_Y,land,smooth(1,1.20,ld));
 const bed=sd<=1?streamY(z)-.62*(1-sd*sd):mix(streamY(z),land,smooth(1,1.75,sd));
 const valley=z>=-49&&z<48?Math.min(lake,bed):lake;
 const ridge=17*(1-smooth(4,16,Math.abs(x+34)))*smooth(-115,-98,z)*(1-smooth(-91,-81,z));
 return valley+ridge;
}
// Spatially separate habitats. Ground dragons have reserved spaces including wings and tails.
// 8 walkers (2 crossing small gaps), 13 resting, 8 flyers, one scripted red.
export const WALK_SITES=[[-53,12,5],[35,16,5],[42,-19,5],[-63,-29,5],[42,-57,5],[-63,-84,5],[43,-94,5],[-35,-126,5]];
export const REST_SITES=[[-77,32],[-47,37],[12,40],[62,36],[76,8],[72,-24],[73,-54],[76,-87],[67,-122],[-78,-56],[-82,-114],[-64,-145],[28,-150]];
export const DANGER_SITE=[5,-44];
export const habitats=[...WALK_SITES.map(([x,z,r])=>({x,z,r:17+r})),...REST_SITES.map(([x,z])=>({x,z,r:14})),{x:5,z:-44,r:15}];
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
