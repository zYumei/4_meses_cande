import {waterMask,walkableSlope,valleyClear,waterDepth,ground,boxClearance} from './trilla-world-v4451.mjs?v=5000';
// Dry margins include the entire character capsule, including stream banks.
export function dryNPC(x,z,r=.4){return valleyClear(x,z,r+.15)&&walkableSlope(x,z)&&!waterMask(x,z,r+.40)&&waterDepth(x,z)<.015;}
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function segmentClear(a,b,clear,step=.14){const n=Math.max(1,Math.ceil(distance(a,b)/step));for(let i=1;i<=n;i++){const f=i/n;if(!clear(a.x+(b.x-a.x)*f,a.z+(b.z-a.z)*f))return false;}return true;}
// Bounded A* on a local grid. Every edge is swept and final shortcuts are swept too.
export function planDryRoute(start,goal,clear,{step=.85,maxNodes=2300}={}){
 if(clear(goal.x,goal.z)&&segmentClear(start,goal,clear))return [goal];
 const key=(i,j)=>`${i},${j}`,point=(i,j)=>({x:start.x+i*step,z:start.z+j*step}),startNode={i:0,j:0,g:0,f:distance(start,goal),parent:null};
 const open=[startNode],best=new Map([['0,0',0]]);let closest=startNode,closestD=distance(start,goal),found=null,visits=0;
 const safeCache=new Map();const safe=(p,k)=>{if(!safeCache.has(k))safeCache.set(k,clear(p.x,p.z));return safeCache.get(k);};
 const directions=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
 while(open.length&&visits++<maxNodes){open.sort((a,b)=>b.f-a.f);const n=open.pop(),nk=key(n.i,n.j);if(n.g>best.get(nk)+1e-6)continue;const p=point(n.i,n.j),d=distance(p,goal);
  if(d<closestD){closest=n;closestD=d;}if(d<step*1.8&&clear(goal.x,goal.z)&&segmentClear(p,goal,clear)){found={...n,goal};break;}
  for(const [di,dj] of directions){const i=n.i+di,j=n.j+dj,k=key(i,j),q=point(i,j),g=n.g+Math.hypot(di,dj)*step;if(g>distance(start,goal)+35||g>=(best.get(k)??Infinity)||!safe(q,k)||!segmentClear(p,q,clear,.22))continue;best.set(k,g);open.push({i,j,g,f:g+distance(q,goal)*1.08,parent:n});}
 }
 // Do not walk toward a blocked lake edge: a partial route must make meaningful progress.
 let n=found||closest;if(!found&&closestD>distance(start,goal)-step*.5)return [];
 const route=found?[goal]:[];while(n&&n.parent){route.unshift(point(n.i,n.j));n=n.parent;}
 const simplified=[];let from=start;for(let i=0;i<route.length;){let j=route.length-1;while(j>i&&!segmentClear(from,route[j],clear))j--;if(!segmentClear(from,route[j],clear))break;simplified.push(route[j]);from=route[j];i=j+1;}return simplified;
}
// Dispersal destinations lie inland, away from the lake/stream and the red dragon.
export const CADET_DESTINATIONS=[{x:-9,z:-22},{x:12,z:-21},{x:-13,z:-34},{x:19,z:-31},{x:-7,z:-54},{x:22,z:-48}];
export function nextActorStep(cur,goal,maxStep,clear,dt){
 const d=distance(cur,goal);if(d<.025||maxStep<=0)return {...cur,speed:0};const yaw=Math.atan2(cur.x-goal.x,cur.z-goal.z),delta=Math.atan2(Math.sin(yaw-cur.yaw),Math.cos(yaw-cur.yaw)),nextYaw=cur.yaw+Math.max(-dt*4,Math.min(dt*4,delta));
 if(Math.abs(delta)>.38)return {...cur,yaw:nextYaw,speed:0};const travel=Math.min(d,maxStep),candidate={x:cur.x+(goal.x-cur.x)*travel/d,z:cur.z+(goal.z-cur.z)*travel/d};
 if(!segmentClear(cur,candidate,clear))return {...cur,yaw:nextYaw,speed:0};return {...candidate,yaw:nextYaw,speed:travel/Math.max(dt,.001)};
}

// Six distinct resting dragons, outside the main path and the Vaerath clearing.
// Select reachable dry points outside the actual hull; if no dragon is available
// preserve the original safe inland destination rather than cross water.
export function chooseDragonDestinations(residents,fallback,clear){
 const used=new Set(),out=[];
 for(let i=0;i<fallback.length;i++){
  const side=i%2?1:-1,start={x:side*(1.55+Math.floor(i/2)*1.55),z:-3-Math.floor(i/2)*2.1};
  const options=residents.filter(d=>Math.abs(d.px)>14&&d.pz>-82&&d.pz<26&&Math.hypot(d.px-5,d.pz+44)>17).sort((a,b)=>distance(start,{x:a.px,z:a.pz})-distance(start,{x:b.px,z:b.pz})+((Math.sign(a.px)===side?0:14)-(Math.sign(b.px)===side?0:14)));
  let picked=null;
  // Prefer distinct dragons; if there are not six reachable, share one with a different approach point.
  for(const allowShared of [false,true]){for(const d of options){if(!allowShared&&used.has(d.id))continue;
   const face={x:d.px,z:d.pz},rad=Math.hypot(d.hx,d.hz)+1.2,theta=Math.atan2(start.z-d.pz,start.x-d.px),yaw=d.outer?.rotation.y||0,candidates=[];
   for(const angle of [0,.38,-.38,.8,-.8,1.35,-1.35,2.2,-2.2,Math.PI]){const a=theta+angle;
    for(let rr=Math.max(3,Math.min(d.hx,d.hz));rr<=rad+3;rr+=.8){const p={x:d.px+Math.cos(a)*rr,z:d.pz+Math.sin(a)*rr};if(boxClearance(p.x,p.z,{x:d.px,z:d.pz,yaw,hx:d.hx,hz:d.hz},1.1)<0||Math.abs(p.x)<10||!clear(p.x,p.z,.38)||out.some(g=>distance(g,p)<2.4))continue;candidates.push(p);break;}}
   candidates.sort((a,b)=>distance(a,start)-distance(b,start));
   for(const p of candidates.slice(0,4)){const route=planDryRoute(start,p,(x,z)=>clear(x,z,.38),{maxNodes:1600});if(route.length&&distance(route.at(-1),p)<.1){picked={...p,face,dragonId:d.id};break;}}
   if(picked){used.add(d.id);break;}
  }if(picked)break;}
  out.push(picked||{...fallback[i],dragonId:null,face:null});
 }
 return out;
}
