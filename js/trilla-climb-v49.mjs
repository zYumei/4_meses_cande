import * as T from 'three';
// 3-D exterior path. Grid nodes are tested against the actual skinned triangles;
// every edge is independently sampled, so no diagonal can cut through a wing.
class Heap{constructor(){this.a=[];}push(x){let i=this.a.length;this.a.push(x);while(i){const p=(i-1)>>1;if(this.a[p].f<=x.f)break;this.a[i]=this.a[p];i=p;}this.a[i]=x;}pop(){const a=this.a,out=a[0],x=a.pop();if(a.length){let i=0;while(i*2+1<a.length){let c=i*2+1;if(c+1<a.length&&a[c+1].f<a[c].f)c++;if(a[c].f>=x.f)break;a[i]=a[c];i=c;}a[i]=x;}return out;}get length(){return this.a.length;}}
export function planClimb(start,end,triangles,ground,{radius=.30,step=.34,margin=6,height=2.0,gripReach=0}={}){
 const min=new T.Vector3(Math.min(start.x,end.x)-margin,Math.min(start.y,end.y)-.4,Math.min(start.z,end.z)-margin),max=new T.Vector3(Math.max(start.x,end.x)+margin,Math.max(start.y,end.y)+height,Math.max(start.z,end.z)+margin);
 const W=Math.ceil((max.x-min.x)/step)+1,H=Math.ceil((max.y-min.y)/step)+1,D=Math.ceil((max.z-min.z)/step)+1,N=W*H*D;
 const id=(x,y,z)=>(z*H+y)*W+x,coords=k=>[k%W,Math.floor(k/W)%H,Math.floor(k/(W*H))],world=k=>{const [x,y,z]=coords(k);return new T.Vector3(min.x+x*step,min.y+y*step,min.z+z*step);};
 const inside=(x,y,z)=>x>=0&&y>=0&&z>=0&&x<W&&y<H&&z<D,cell=p=>[Math.round((p.x-min.x)/step),Math.round((p.y-min.y)/step),Math.round((p.z-min.z)/step)];
 // Coarser bins bound all triangles within a metre of a query. Exact closest
 // point distances follow; nothing is inferred from an inflated hitbox.
 const bin=1.1,bins=new Map(),tri=new T.Triangle(),q=new T.Vector3();const key=(x,y,z)=>x+','+y+','+z;
 const kcoord=(p)=>[Math.floor(p.x/bin),Math.floor(p.y/bin),Math.floor(p.z/bin)];
 for(const pts of triangles){const a=new T.Vector3().copy(pts[0]).min(pts[1]).min(pts[2]),b=new T.Vector3().copy(pts[0]).max(pts[1]).max(pts[2]);if(b.x<min.x-1||a.x>max.x+1||b.y<min.y-1||a.y>max.y+1||b.z<min.z-1||a.z>max.z+1)continue;
 const lo=kcoord(a.addScalar(-1.05)),hi=kcoord(b.addScalar(1.05));for(let z=lo[2];z<=hi[2];z++)for(let y=lo[1];y<=hi[1];y++)for(let x=lo[0];x<=hi[0];x++){const k=key(x,y,z);if(!bins.has(k))bins.set(k,[]);bins.get(k).push(pts);}}
 function nearest(p){const list=bins.get(key(...kcoord(p)))||[];let best=Infinity,point=null,normal=null;for(const pts of list){tri.set(...pts).closestPointToPoint(p,q);const d=q.distanceToSquared(p);if(d<best){best=d;point=q.clone();normal=tri.getNormal(new T.Vector3());}}if(normal&&normal.dot(p.clone().sub(point))<0)normal.negate();return {distance:Math.sqrt(best),point,normal};}
 const safe=p=>p.y>=ground(p.x,p.z)+.60&&nearest(p).distance>=radius;
 const segmentSafe=(a,b)=>{const n=Math.max(1,Math.ceil(a.distanceTo(b)/.075));for(let i=0;i<=n;i++)if(!safe(a.clone().lerp(b,i/n)))return false;return true;};
 const flags=new Int8Array(N),clearance=new Float32Array(N),support=new Float32Array(N).fill(-1),cost=new Float64Array(N).fill(Infinity),parent=new Int32Array(N).fill(-1),heap=new Heap();
 function valid(k){if(flags[k])return flags[k]===1;const p=world(k),d=nearest(p).distance;clearance[k]=d;flags[k]=p.y>=ground(p.x,p.z)+.60&&d>=radius+.04?1:-1;return flags[k]===1;}
 function node(p){let best=Infinity,chosen=-1;const [a,b,c]=cell(p);for(let x=a-2;x<=a+2;x++)for(let y=b-2;y<=b+2;y++)for(let z=c-2;z<=c+2;z++){if(!inside(x,y,z))continue;const k=id(x,y,z),v=world(k),d=v.distanceToSquared(p);if(d<best&&valid(k)&&segmentSafe(p,v)){best=d;chosen=k;}}return chosen;}
 // A climb route must favor reachable skin from the shoulder, not just clear space around the eyes.
 function supportCost(k,p){if(!gripReach)return 0;if(support[k]>=0)return support[k];const near=nearest(p),h=near.point?near.point.clone().sub(p):new T.Vector3(0,0,-1);h.y=0;if(h.lengthSq()<.0001)h.set(0,0,-1);h.normalize();const r=h.clone().cross(new T.Vector3(0,1,0));let best=Infinity;
 for(const side of [-1,1]){const shoulder=p.clone().addScaledVector(r,.19*side).addScaledVector(h,-.04).add(new T.Vector3(0,-.32,0)),hit=nearest(shoulder);if(hit.point&&hit.distance>.045)best=Math.min(best,hit.distance);}
 const endApproach=p.distanceTo(end)<.8||p.distanceTo(start)<.55;const excess=Math.max(0,Math.min(2,best)-gripReach+.06);return support[k]=(endApproach?.4:1)*(excess*20+Math.max(0,near.distance-.56)*8);}
 const a=node(start),b=node(end);if(a<0||b<0)return null;
 const moves=[];for(let z=-1;z<=1;z++)for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){const l=Math.hypot(x,y,z);if(l>0)moves.push([x,y,z,l]);}
 const heuristic=k=>world(k).distanceTo(end);cost[a]=0;heap.push({k:a,f:heuristic(a)});let found=false,visits=0;
 while(heap.length){const {k,f}=heap.pop();if(f>cost[k]+heuristic(k)+1e-6)continue;if(k===b){found=true;break;}if(++visits>45000)break;const [x,y,z]=coords(k),p=world(k);
 for(const [dx,dy,dz,l] of moves){const xx=x+dx,yy=y+dy,zz=z+dz;if(!inside(xx,yy,zz))continue;const n=id(xx,yy,zz);if(!valid(n))continue;const v=world(n),d=clearance[n];const floating=v.y>start.y+.7?(d>1.05?1.8:d>.76?.45:d<.38?.12:0):0;const high=Math.max(0,v.y-end.y)*.25;
 const g=cost[k]+step*l*(1+floating+high+supportCost(n,v)+(dy<0?.25:0));if(g>=cost[n]||!segmentSafe(p,v))continue;cost[n]=g;parent[n]=k;heap.push({k:n,f:g+heuristic(n)});}}
 if(!found)return null;
 const raw=[end.clone()];for(let k=b;k>=0;k=parent[k]){raw.push(world(k));if(k===a)break;}raw.push(start.clone());raw.reverse();
 const points=[raw[0]];for(let i=0;i<raw.length-1;){let j=Math.min(raw.length-1,i+2);while(j>i+1&&!segmentSafe(raw[i],raw[j]))j--;points.push(raw[j]);i=j;}
 let distance=0,minClearance=Infinity;const lengths=[0];for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i];if(!segmentSafe(a,b))return null;const d=a.distanceTo(b);distance+=d;lengths.push(distance);for(let k=0,n=Math.max(1,Math.ceil(d/.05));k<=n;k++)minClearance=Math.min(minClearance,nearest(a.clone().lerp(b,k/n)).distance);}
 function sample(d){d=Math.max(0,Math.min(distance,d));let i=1;while(i<lengths.length-1&&lengths[i]<d)i++;return points[i-1].clone().lerp(points[i],(d-lengths[i-1])/Math.max(1e-8,lengths[i]-lengths[i-1]));}
 return {points,distance,minClearance,sample,nearest,visits};
}
