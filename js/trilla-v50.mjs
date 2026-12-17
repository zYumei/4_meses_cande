import * as T from 'three';
import {climbClips} from './trilla-climb-clips-v50.mjs';
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const Z=[0,0,0,0,.80];
// Explicit poses (yaw, pitch, roll, wing, camera head weight), time normalized to actual voice.
// Hold/release segments are deliberate, not periodic oscillations.
const keyframes={
 v022:[[0,...Z],[.22,.12,-.08,.06,.03,.94],[.75,.12,-.08,.06,.03,.94],[1,...Z]],
 v023:[[0,...Z],[.27,-.18,.09,-.09,.03,.97],[.70,-.18,.09,-.09,.03,.97],[1,...Z]],
 v024:[[0,...Z],[.25,.06,-.20,.02,.15,.56],[.80,.06,-.20,.02,.15,.58],[1,...Z]],
 v025:[[0,...Z],[.25,.12,.10,.09,.05,.98],[.75,.12,.10,.09,.05,.98],[1,...Z]],
 v026:[[0,...Z],[.28,-.14,-.06,-.06,.08,.90],[.72,-.14,-.06,-.06,.08,.90],[1,...Z]],
 v041:[[0,...Z],[.32,.15,.04,.08,.02,1],[.70,.15,.04,.08,.02,1],[1,...Z]],
 v042:[[0,...Z],[.08,-.08,.10,.03,.02,1],[.22,.01,-.20,.02,.17,.53],[.46,.01,-.20,.02,.17,.53],[.60,.19,-.10,-.05,.10,.64],[.75,-.15,-.16,.05,.14,.60],[.91,0,.08,0,.015,.99],[1,...Z]],
 v043:[[0,...Z],[.33,-.10,.12,-.05,.01,1],[.73,-.10,.12,-.05,.01,1],[1,...Z]],
 v045:[[0,...Z],[.20,.02,.14,-.04,.02,.98],[.73,.02,.14,-.04,.02,.98],[1,...Z]],
 v047:[[0,...Z],[.16,-.13,-.06,.06,.055,.74],[.37,-.13,-.06,.06,.055,.74],[.56,.18,.10,-.07,.02,.96],[.84,.18,.10,-.07,.02,.96],[1,...Z]],
 v050:[[0,...Z],[.31,-.13,.09,-.06,.035,.93],[.77,-.13,.09,-.06,.035,.93],[1,...Z]],
 v052:[[0,...Z],[.21,.18,.10,.09,.03,.98],[.67,.18,.10,.09,.03,.98],[1,...Z]],
 v054:[[0,...Z],[.28,-.10,.08,-.05,.02,.91],[.56,.20,.19,.04,.04,.82],[.83,.20,.19,.04,.04,.82],[1,...Z]]
};
export function gesture50(id,progress){const a=keyframes[id]||[[0,...Z],[1,...Z]],p=clamp(progress||0,0,1);let i=1;while(i<a.length-1&&a[i][0]<p)i++;const b=a[i-1],c=a[i],u=ease((p-b[0])/(c[0]-b[0]));const v=b.slice(1).map((x,j)=>x+(c[j+1]-x)*u);return {yaw:v[0],pitch:v[1],roll:v[2],wing:v[3],look:v[4]};}
export function climbStyle50(index,side,progress){const clip=climbClips[Math.abs(index)%climbClips.length],c=clip.samples[side===1?'r':'l'],u=clamp(progress,0,1)*(c.curl.length-1),i=Math.floor(u),f=u-i;const sample=k=>c[k][i]*(1-f)+c[k][Math.min(i+1,c[k].length-1)]*f;return {curl:clamp(sample('curl')*.24,.10,.46),bend:sample('bend'),swing:sample('swing'),reach:sample('reach'),duration:clip.duration};}
function heading(route,eye){const near=route.nearest(eye);const h=near.point?near.point.clone().sub(eye):new T.Vector3(0,0,-1);h.y=0;if(h.lengthSq()<.001)h.set(0,0,-1);return h.normalize();}
function shoulder(route,eye,side){const h=heading(route,eye),r=h.clone().cross(new T.Vector3(0,1,0));return eye.clone().addScaledVector(r,.19*side).addScaledVector(h,-.04).add(new T.Vector3(0,-.32,0));}
// Choose anchors in advance on the same stable posed triangle mesh. No chasing nearest vertex every frame.
// A primary hand stays at one world-space point for the entire pull interval.
export function gripPlan50(route,reach){const step=.19,count=Math.ceil(route.distance/step),segments=[];
 for(let k=0;k<count;k++){const a=k/count*route.distance,b=(k+1)/count*route.distance,side=k%2===0?1:-1,mid=route.sample((a+b)*.5),h=heading(route,mid),right=h.clone().cross(new T.Vector3(0,1,0));let best=null;
  const shoulders=[a,(a+b)*.5,b].map(d=>shoulder(route,route.sample(d),side));
  // Include forward, lateral and height offsets from clip-derived reach range.
  for(const x of [-.16,0,.16])for(const y of [-.42,-.22,-.02,.14])for(const z of [-.08,.10,.24]){const probe=mid.clone().addScaledVector(right,side*.18+x).addScaledVector(h,z).add(new T.Vector3(0,y,0));const hit=route.nearest(probe);if(!hit.point||!hit.normal||hit.distance<.045)continue;const goal=hit.point.clone().addScaledVector(hit.normal,.014);const max=Math.max(...shoulders.map(s=>s.distanceTo(goal)));if(max>reach+.025)continue;if(shoulders.some(s=>s.clone().sub(goal).dot(hit.normal)<.025))continue;const score=max+Math.abs(y+.12)*.12+Math.abs(x)*.08;if(!best||score<best.score)best={goal,normal:hit.normal,score,max};}
  // If the alternate hand cannot reach, keep the preceding support while still reachable.
  if(!best&&segments.length){const prev=segments.at(-1);if(prev.anchor){const ss=[a,b].map(d=>shoulder(route,route.sample(d),prev.side));if(ss.every(s=>s.distanceTo(prev.anchor.goal)<reach-.025&&s.clone().sub(prev.anchor.goal).dot(prev.anchor.normal)>.015)){segments.push({a,b,side:prev.side,anchor:prev.anchor,index:k});continue;}}}
  segments.push({a,b,side,anchor:best,index:k});
 }
 return {segments,distance:route.distance,coverage:segments.filter(s=>s.anchor).reduce((x,s)=>x+s.b-s.a,0)/route.distance,reach};
}
export function gripSample50(plan,d){const a=plan.segments,k=clamp(Math.floor(d/plan.distance*a.length),0,a.length-1),s=a[k],p=clamp((d-s.a)/(s.b-s.a),0,1),other=s.side===1?-1:1;let prev=null,next=null;for(let i=k-1;i>=Math.max(0,k-4);i--)if(a[i].side===other&&a[i].anchor){prev=a[i];break;}for(let i=k+1;i<=Math.min(a.length-1,k+4);i++)if(a[i].side===other&&a[i].anchor){next=a[i];break;}
 const primary=s.anchor?{...s.anchor,side:s.side,weight:1,style:climbStyle50(k,s.side,p),locked:true}:null;
 let secondary=null;if(prev&&next){const u=ease(p),style=climbStyle50(k,other,p),goal=prev.anchor.goal.clone().lerp(next.anchor.goal,u),normal=prev.anchor.normal.clone().lerp(next.anchor.normal,u).normalize();goal.addScaledVector(normal,Math.sin(Math.PI*u)*(.07+.08*style.swing));secondary={goal,normal,side:other,weight:1,style,locked:false};}
 else if(prev||next){const v=(prev||next).anchor;secondary={...v,side:other,weight:1,style:climbStyle50(k,other,p),locked:false};}
 return {primary,secondary,progress:p,index:k};}

// A rejected planned grip may be replaced only by another real surface point.
// The caller must still validate the posed arm against the same collision mesh.
export function surfaceGrip53(route,eye,h,side,reach,index=0,progress=0){
 const right=h.clone().cross(new T.Vector3(0,1,0)).normalize(),origin=eye.clone().addScaledVector(right,.19*side).addScaledVector(h,-.04).add(new T.Vector3(0,-.32,0));
 let best=null;for(const lateral of [side*.20,side*.08,0])for(const vertical of [-.16,-.30,.02])for(const forward of [.12,.26,.40]){
  const probe=eye.clone().addScaledVector(right,lateral).addScaledVector(h,forward).add(new T.Vector3(0,vertical,0)),hit=route.nearest(probe);
  if(!hit.point||!hit.normal||hit.distance>.28)continue;const goal=hit.point.clone().addScaledVector(hit.normal,.016),d=goal.distanceTo(origin);
  if(d>reach-.02||d<.12||origin.clone().sub(goal).dot(hit.normal)<.02)continue;
  const score=Math.abs(d-reach*.76)+hit.distance*.45+Math.abs(lateral-side*.19)*.3;if(!best||score<best.score)best={goal,normal:hit.normal,score,side,locked:false,style:climbStyle50(index,side,progress)};
 }return best;
}
