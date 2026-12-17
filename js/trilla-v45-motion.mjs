// Deterministic choreography shared by renderer and tests. Seconds in phase 7.
export const MOUNT=Object.freeze({replyEnd:61,lookEnd:63.5,walkEnd:68.5,black:69.7,reveal:70.25,revealEnd:72,takeoff:73,dialogue:74,end:115});
export const clamp01=x=>Math.max(0,Math.min(1,x));
export const ease=(a,b,t)=>{const u=clamp01((t-a)/(b-a));return u*u*(3-2*u);};
export function mountTimeline(t,answer){
 const m=MOUNT;if(!answer)return {look:0,walk:0,fade:0,mounted:false,takeoff:false};
 return {look:ease(m.replyEnd,m.lookEnd,t),walk:ease(m.lookEnd,m.walkEnd,t),fade:0,climb:ease(m.walkEnd,m.black,t),mounted:t>=m.black,takeoff:t>=m.takeoff};
}
// Cubic Bezier, parameterized by arc length. Heading = exact analytic tangent
// at the same parameter as position; no independently interpolated target.
const path=[[0,-10],[4.8,-5],[4.8,7],[10.5,28]];
const bezier=u=>[0,1].map(i=>(1-u)**3*path[0][i]+3*(1-u)**2*u*path[1][i]+3*(1-u)*u*u*path[2][i]+u**3*path[3][i]);
const tangent=u=>[0,1].map(i=>3*(1-u)**2*(path[1][i]-path[0][i])+6*(1-u)*u*(path[2][i]-path[1][i])+3*u*u*(path[3][i]-path[2][i]));
const arc=[0];for(let i=1;i<=256;i++){const a=bezier((i-1)/256),b=bezier(i/256);arc.push(arc[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]));}
const routeLength=arc[256];
export function instructorRoute(t){
 const wanted=routeLength*clamp01((t-26)/30);let i=1;while(i<256&&arc[i]<wanted)i++;
 const u=(i-1+(wanted-arc[i-1])/(arc[i]-arc[i-1]))/256,xy=bezier(u),vel=tangent(u);
 const heading=Math.atan2(-vel[0],-vel[1]),turn=Math.atan2(Math.sin(heading-Math.PI),Math.cos(heading-Math.PI));
 return {x:xy[0],z:xy[1],yaw:t<26?Math.PI+turn*ease(24.8,26,t):heading,speed:t>=26&&t<56?routeLength/30:0};
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function pathPoint(points,f){
 if(!points?.length)return null;const lengths=points.slice(1).map((b,i)=>distance(points[i],b)),total=lengths.reduce((a,b)=>a+b,0);let d=clamp01(f)*total;
 for(let i=0;i<lengths.length;i++){if(d<=lengths[i]||i===lengths.length-1){const a=points[i],b=points[i+1],u=lengths[i]>0?clamp01(d/lengths[i]):0;return{x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u};}d-=lengths[i];}return points[0];
}
// Select reachable stand point on the player-facing side of paw. Every segment
// is checked at <= 10cm spacing, including endpoints; optional two-leg detour.
export function planPawWalk(start,paw,clear){
 const dx=start.x-paw.x,dz=start.z-paw.z,len=Math.hypot(dx,dz)||1;
 const ux=dx/len,uz=dz/len;
 if(len<=1.1&&clear(start.x,start.z))return {...start,points:[start,start],clear:true};
 const safe=(a,b)=>{const n=Math.max(1,Math.ceil(distance(a,b)/.1));for(let i=1;i<=n;i++){let f=i/n;if(!clear(a.x+(b.x-a.x)*f,a.z+(b.z-a.z)*f))return false;}return true;};
 const candidates=[];
 for(let r=1.1;r<=Math.min(6.5,len-.15);r+=.2)for(const angle of [0,.15,-.15,.35,-.35,.6,-.6]){
  const c=Math.cos(angle),s=Math.sin(angle),end={x:paw.x+r*(ux*c-uz*s),z:paw.z+r*(ux*s+uz*c)};
  if(clear(end.x,end.z))candidates.push(end);
  if(safe(start,end))return {...end,points:[start,end],clear:true};
 }
 for(const end of candidates)for(const step of [1,2,3,4])for(const sign of [-1,1]){
  const mid={x:(start.x+end.x)/2+uz*step*sign,z:(start.z+end.z)/2-ux*step*sign};
  if(safe(start,mid)&&safe(mid,end))return {...end,points:[start,mid,end],clear:true};
 }
 let end={...start};for(let d=.1;d<=Math.max(0,len-1.1);d+=.1){const p={x:start.x-ux*d,z:start.z-uz*d};if(!safe(end,p))break;end=p;}return {...end,points:[start,end],clear:false};
}
// Female atlas: preserve oral/head region and small eye/skin islands along
// bottom-right. Only clothing regions are transformed. No luminance heuristic.
export const uniformPixel=(u,v)=>!(v>=.5&&u<.25)&&!(v>=.5&&u>=.75);

// v45.1: deterministic incremental movement, no actor teleports when blocked.
export function steerStep(from,goal,maxStep,clear){
 const dx=goal.x-from.x,dz=goal.z-from.z,d=Math.hypot(dx,dz);
 if(d<1e-5||maxStep<=0)return {...from,speed:0};
 const heading=Math.atan2(dx,dz),step=Math.min(maxStep,d);
 for(const fraction of [1,.5,.25])for(const offset of [0,.42,-.42,.84,-.84,1.35,-1.35,1.8,-1.8]){
  const x=from.x+Math.sin(heading+offset)*step*fraction,z=from.z+Math.cos(heading+offset)*step*fraction;
  const n=Math.max(1,Math.ceil(step*fraction/.06));let ok=true;
  for(let i=1;i<=n;i++)if(!clear(from.x+(x-from.x)*i/n,from.z+(z-from.z)*i/n)){ok=false;break;}
  if(ok)return {x,z,speed:step*fraction,yaw:Math.atan2(from.x-x,from.z-z)};
 }
 return {...from,speed:0};
}
// Runtime only: a clock is NOT proof of a successful physical transition.
// Choreography markers stay fixed; the real seconds between them change.
export const PACING=Object.freeze({
 3:[[0,0],[5,4],[9,7],[18,12],[26,16],[34,20],[40,24]],
 5:[[0,0],[8,6.5],[18,14.5],[32,22],[42,27],[50,31]],
 6:[[0,0],[13,4.2],[19,8.6],[27,12.8],[34,17.0],[37,19.0],[42,22.8],[48,26.6]],
 7:[[0,0],[6,5.8],[10,9.0],[14,11.6],[32,25.1],[36,27.5],[39,29.3],[45,35.2],[51,40.2],[61,52.2],[73,64.2],[78,69.2],[96,79.2],[106,82.2],[115,87.2]]
});
export function pacedAdvance(phase,elapsed,dt){const marks=PACING[phase];if(!marks)return elapsed+dt;let remain=dt,e=elapsed;for(let i=1;i<marks.length&&remain>1e-9;i++){const [b,rb]=marks[i],[a,ra]=marks[i-1];if(e>=b)continue;const speed=(b-a)/(rb-ra),need=(b-e)/speed;if(remain<need)return e+remain*speed;e=b;remain-=need;}return e+remain;}
export function pacedRealTime(phase,e){const marks=PACING[phase];if(!marks)return e;for(let i=1;i<marks.length;i++){const [b,rb]=marks[i],[a,ra]=marks[i-1];if(e<=b)return ra+(rb-ra)*(e-a)/(b-a);}const [b,rb]=marks.at(-1);return rb+e-b;}
export function gatedTime(s,dt){
 let e=pacedAdvance(s.phase,s.elapsed,dt);
 if(s.phase!==7||!s.bondAnswer||!s.visualValidation)return e;
 if(!s.mountArrived)e=Math.min(e,MOUNT.walkEnd);
 if(!s.seatValidated)e=Math.min(e,MOUNT.walkEnd);
 if(s.boardingRequired&&!s.boardingComplete)e=Math.min(e,MOUNT.black-.001);
 if(!s.flightReady)e=Math.min(e,MOUNT.end-.001);
 return e;
}
// A slow initial lift, then smoothly accelerated forward flight. Metres from
// launch point. Integrating the ramp avoids velocity discontinuities.
export function flightMotion(elapsed){
 const start=pacedRealTime(7,MOUNT.takeoff),duration=pacedRealTime(7,MOUNT.end)-start;
 const t=Math.max(0,pacedRealTime(7,elapsed)-start);
 const ramp=(x,d)=>x<=0?0:x>=d?x-d/2:x*x/(2*d);
 // Same endpoint as v45.1, but continuous speed in real seconds, not in the
 // compressed dialogue clock. Takeoff stays synchronized at its start.
 return {forward:112.05*ramp(t-.65,6)/ramp(duration-.65,6),lift:40.8975*ramp(t-.55,4.5)/ramp(duration-.55,4.5),released:t>=.55};
}
// Exact highest intersection of triangles with an XZ rectangle. Includes
// edges crossing the footprint even if no original vertex lies inside it.
export function clippedTop(triangles,cx,cz,radius){
 let highest=-Infinity;
 for(const tri of triangles){let poly=tri;
  for(const [axis,limit,sign] of [['x',cx-radius,1],['x',cx+radius,-1],['z',cz-radius,1],['z',cz+radius,-1]]){
   const next=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],da=(a[axis]-limit)*sign,db=(b[axis]-limit)*sign;if(da>=0)next.push(a);if((da>=0)!==(db>=0)){const t=da/(da-db);next.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t});}}poly=next;if(!poly.length)break;
  }for(const p of poly)highest=Math.max(highest,p.y);
 }return highest;
}
