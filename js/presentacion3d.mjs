/* Basgiath v39: formación de 61 dragones, cielo atmosférico y recorrido cinematográfico. */
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {FBXLoader} from 'three/addons/loaders/FBXLoader.js';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
const BASE=new URL('../assets/presentation3d/',import.meta.url).href;
const rand=(seed=>()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296})(8183);
const range=(a,b)=>a+(b-a)*rand(), V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const SPEED=1.55,DURATION=70;
const mobile=()=>innerWidth<800||matchMedia("(pointer:coarse)").matches;
const smooth=(a,b,v)=>{let q=T.MathUtils.clamp((v-a)/(b-a),0,1);return q*q*(3-2*q)};
const center=z=>1.1*Math.sin(z*.039)+.35*Math.sin(z*.091);
const ground=(x,z)=>{const d=Math.max(0,Math.abs(x-center(z))-2.2);return (1-Math.exp(-d*.25))*(.25*Math.sin(x*.32+z*.07)+.17*Math.cos(z*.22-x*.2))};
const loader=new GLTFLoader(),tl=new T.TextureLoader();
function map(name,r=1,s=r,srgb=true){let t=tl.load(BASE+name);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(r,s);t.anisotropy=4;if(srgb)t.colorSpace=T.SRGBColorSpace;return t;}
function std(c,tex){return new T.MeshStandardMaterial({color:c,map:tex||null,roughness:.89});}
function obj(g,m,x,y,z){let o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;return o;}
function addGround(scene){
 const grass=std(0xd2d0a4,map('grass.jpg',40,60)),path=std(0xcfc1a8,map('path.jpg',2,86)),leaf=std(0xb6a37a,map('leaves.jpg',8,60));
 for(let [mat,name,r,s] of [[grass,'grass',40,60],[path,'path',2,86],[leaf,'leaves',8,60]]){mat.normalMap=map(name+'_normal.jpg',r,s,false);mat.normalScale.set(.65,.65);mat.roughnessMap=map(name+'_rough.jpg',r,s,false);mat.roughness=1;}
 let geo=new T.PlaneGeometry(210,280,110,144);geo.rotateX(-Math.PI/2);geo.translate(0,0,-100);
 let pos=geo.attributes.position;
 for(let i=0;i<pos.count;i++)pos.setY(i,ground(pos.getX(i),pos.getZ(i)));
 geo.computeVertexNormals();const earth=obj(geo,grass,0,0,0);earth.castShadow=false;scene.add(earth);
 // Longitudinal ribbon, not a decal or image. UV follows path.
 function ribbon(width,offset,material){const points=[],uv=[],inds=[],N=198;
  for(let i=0;i<=N;i++){const z=12-i*.85,c=center(z)+offset;for(let side of [-1,1]){const x=c+side*(width/2+.08*Math.sin(i*.6));points.push(x,ground(x,z)+.018,z);uv.push((side+1)/2,i/N);}
  if(i<N){let k=i*2;inds.push(k,k+1,k+2,k+1,k+3,k+2)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(inds);g.computeVertexNormals();material.side=T.DoubleSide;let m=obj(g,material,0,0,0);m.castShadow=false;scene.add(m);}
 ribbon(1.05,-2.55,leaf);ribbon(1.05,2.55,leaf);ribbon(4.65,0,path);
}
function terrainMountain(scene){
 let tex=map('cliff.jpg',7,6),mat=std(0xa6a39a,tex);
 // A continuous jagged ridge encloses each side and rear of the valley.
 for(let side of [-1,1]){
  let g=new T.PlaneGeometry(145,270,90,135);g.rotateX(-Math.PI/2);
  let pp=g.attributes.position;
  for(let i=0;i<pp.count;i++){let a=pp.getX(i)+72.5,z=pp.getZ(i)-95,x=side*(28+a);
   const ramp=Math.sin(Math.min(1,a/65)*Math.PI*.64);
   const ridge=42+12*Math.sin(z*.052+side)+11*Math.cos(z*.103-side*2)+7*Math.sin(z*.19);
   const crag=3.8*Math.sin(x*.31+z*.28)+2.8*Math.cos(x*.58-z*.2)+1.3*Math.sin(x*1.08+z*.63)+.65*Math.cos(x*2.0-z*1.3);
   const y=ramp*ridge+ramp*crag;
   pp.setXYZ(i,x,y,z);}
  g.computeVertexNormals();mat.side=T.DoubleSide;const m=obj(g,mat,0,0,0);m.castShadow=false;scene.add(m);
 }
 let g=new T.PlaneGeometry(150,65,75,40);g.rotateX(-Math.PI/2);let pp=g.attributes.position;
 for(let i=0;i<pp.count;i++){let x=pp.getX(i),d=pp.getZ(i)+32.5,z=-145-d;
  pp.setXYZ(i,x,Math.sin(Math.min(1,d/35)*1.6)*(43+13*Math.sin(x*.073)+8*Math.cos(x*.22)+3*Math.sin(x*.52+d*.35))+Math.sin(d*.15)*1.4,z);}
 g.computeVertexNormals();let m=obj(g,mat,0,0,0);m.castShadow=false;scene.add(m);
}
function trees(scene){
 let trunk=std(0x7c6550,map('bark.jpg',1,3)),needle=[std(0x536049),std(0x3f4f38),std(0x6c7250)];
 let dummy=new T.Object3D();const N=152;
 const stems=new T.InstancedMesh(new T.CylinderGeometry(.085,.21,1,6),trunk,N);
 let layers=needle.map(m=>new T.InstancedMesh(new T.ConeGeometry(1,1,9,2),m,N*2));
 for(let i=0;i<N;i++){const side=i%2?-1:1,x=side*range(28,47),z=range(-145,7),h=range(4,10),y=ground(x,z)-.25;
 dummy.position.set(x,y+h*.45,z);dummy.scale.set(h*.43,h*.9,h*.43);dummy.rotation.set(0,range(0,6.28),0);dummy.updateMatrix();stems.setMatrixAt(i,dummy.matrix);
 for(let j=0;j<6;j++){let rr=h*(.23-j*.026);dummy.position.set(x+range(-.08,.08),y+h*(.34+j*.105),z);dummy.scale.set(rr,h*.37,rr);dummy.rotation.set(0,range(0,6.28),range(-.07,.07));dummy.updateMatrix();layers[j%3].setMatrixAt(i*2+Math.floor(j/3),dummy.matrix);}}
 scene.add(stems,...layers);
}
function scatter(scene,source,n,kind){
 source.updateMatrixWorld(true);let src=[];source.traverse(o=>{if(o.isMesh)src.push(o)});
 const choices=kind==='grass'?src.filter(o=>(o.geometry.index?.count||o.geometry.attributes.position.count)/3<900).slice(0,5):src.slice(0,5);if(!choices.length)return;
 const d=new T.Object3D(),mat=new T.Matrix4();
 for(let k=0;k<choices.length;k++){let orig=choices[k],count=Math.floor(n/choices.length);let geometry=orig.geometry.clone();geometry.applyMatrix4(orig.matrixWorld);
 let b=new T.Box3().setFromBufferAttribute(geometry.attributes.position);let sz=b.getSize(V()),c=b.getCenter(V());geometry.translate(-c.x,-b.min.y,-c.z);let scale=1/Math.max(sz.x,sz.y,sz.z,.01);geometry.scale(scale,scale,scale);
 const inst=new T.InstancedMesh(geometry,orig.material,count);inst.receiveShadow=true;
 for(let i=0;i<count;i++){let z=range(-132,7),x=(i%2?1:-1)*range(2.9,kind==='grass'?23:32)+center(z),s=kind==='grass'?range(.18,.65):range(.25,2.3);
 d.position.set(x,ground(x,z),z);d.scale.setScalar(s);d.rotation.set(0,range(0,6.28),0);d.updateMatrix();inst.setMatrixAt(i,d.matrix);}
 scene.add(inst);}
}
function mountainProps(scene,source){
 let b=new T.Box3().setFromObject(source),sz=b.getSize(V()),ct=b.getCenter(V()),k=1/Math.max(sz.x,sz.y,sz.z,.01);
 for(let i=0;i<3;i++){let o=source.clone(true),g=new T.Group();o.position.sub(ct);g.add(o);const s=range(11,23)*k;g.scale.setScalar(s);g.position.set((i%2?-1:1)*range(31,45),s*sz.y*.18,-22-i*30);g.rotation.y=range(0,6.28);scene.add(g);}
}
function waterfall(scene){
 const cv=document.createElement('canvas');cv.width=64;cv.height=256;let ctx=cv.getContext('2d');
 let grad=ctx.createLinearGradient(0,0,64,0);grad.addColorStop(0,'rgba(200,225,228,0)');grad.addColorStop(.25,'rgba(226,238,237,.68)');grad.addColorStop(.5,'rgba(246,248,244,.92)');grad.addColorStop(.8,'rgba(189,212,218,.5)');grad.addColorStop(1,'rgba(200,225,228,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,64,256);
 for(let i=0;i<350;i++){ctx.fillStyle=`rgba(255,255,255,${range(.05,.4)})`;ctx.fillRect(range(0,64),range(0,256),range(.5,2),range(5,45));}
 let tex=new T.CanvasTexture(cv);tex.wrapT=T.RepeatWrapping;tex.repeat.y=2;
 let mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:.84});
 let fall=obj(new T.PlaneGeometry(3.4,29),mat,2,15,-162);scene.add(fall);return tex;
}
function grayTexture(t){
 if(!t||!t.image)return t;const im=t.image;const cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;const c=cv.getContext('2d');c.filter='grayscale(1)';c.drawImage(im,0,0);let out=new T.CanvasTexture(cv);out.colorSpace=T.SRGBColorSpace;out.flipY=t.flipY;out.wrapS=t.wrapS;out.wrapT=t.wrapT;out.anisotropy=4;return out;
}
// Los dos GLB se cargan una sola vez. Los clones comparten geometría y texturas.
const poseCache=new Map(), materialCache=new Map();
function dragonMaterial(m,mesh,tint){
 const key=m.uuid+':'+tint+':'+mesh.name;
 if(materialCache.has(key))return materialCache.get(key);
 const n=m.clone(), name=(mesh.name+' '+m.name+' '+mesh.geometry?.name).toLowerCase();
 // El modelo europeo separa dientes y ojos en Material.001/.002/.003.
 if(!/teeth|eye|material\.00[123]/i.test(name)){
  const original=m.map;
  if(original){if(!original.userData.gray)original.userData.gray=grayTexture(original);n.map=original.userData.gray;}
  n.color.set(tint);n.roughness=Math.max(.62,n.roughness||0);n.metalness=Math.min(.1,n.metalness||0);
  if('transmission' in n)n.transmission=0;if('clearcoat' in n)n.clearcoat=0;
  if('emissiveIntensity'in n)n.emissiveIntensity=.045;
 }
 materialCache.set(key,n);return n;
}
function cleanDragon(dragon){
 let trash=[];dragon.traverse(o=>{if(o.isLight||o.isCamera||(o.isMesh&&(/plane/i.test(o.name)||/plane/i.test(o.geometry?.name||'')||/^(Material)$/i.test(o.material?.name||''))))trash.push(o)});
 trash.forEach(o=>o.removeFromParent());return dragon;
}
// Simplifica SOLO las mallas inmóviles lejanas, conserva los UV y el material.
function distantGeometry(geo){
 const p=geo.attributes.position, uv=geo.attributes.uv, idx=geo.index;
 if(p.count<4000||!uv||!idx)return geo;
 geo.computeBoundingBox();const sz=geo.boundingBox.getSize(V()),min=geo.boundingBox.min;
 const cell=Math.max(sz.x,sz.y,sz.z)*.028;
 if(cell<1e-6)return geo;
 const cells=new Map(),points=[],tex=[],counts=[],remap=new Uint32Array(p.count);
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i),u=uv.getX(i),v=uv.getY(i);
  const k=[Math.floor((x-min.x)/cell),Math.floor((y-min.y)/cell),Math.floor((z-min.z)/cell),Math.floor(u*20),Math.floor(v*20)].join(',');
  let id=cells.get(k);if(id===undefined){id=counts.length;cells.set(k,id);points.push(0,0,0);tex.push(0,0);counts.push(0);}
  remap[i]=id;points[id*3]+=x;points[id*3+1]+=y;points[id*3+2]+=z;tex[id*2]+=u;tex[id*2+1]+=v;counts[id]++;
 }
 const tris=[],seen=new Set();
 for(let i=0;i<idx.count;i+=3){let a=remap[idx.getX(i)],b=remap[idx.getX(i+1)],c=remap[idx.getX(i+2)];if(a===b||b===c||c===a)continue;
  const k=[a,b,c].sort((a,b)=>a-b).join(',');if(seen.has(k))continue;seen.add(k);tris.push(a,b,c);}
 if(tris.length<30||tris.length>idx.count*.87)return geo;
 for(let i=0;i<counts.length;i++){for(let j=0;j<3;j++)points[i*3+j]/=counts[i];for(let j=0;j<2;j++)tex[i*2+j]/=counts[i];}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('uv',new T.Float32BufferAttribute(tex,2));g.setIndex(tris);g.computeVertexNormals();g.computeBoundingSphere();return g;
}
function poseTemplate(data,kind,sit){
 const key=kind+':'+sit;if(poseCache.has(key))return poseCache.get(key);
 const dragon=cleanDragon(clone(data.scene));
 const clip=data.animations.find(c=>c.name===(sit?'Idle Sit':'Idle Stand'))||data.animations[0];
 const mixer=new T.AnimationMixer(dragon);
 if(clip){mixer.clipAction(clip).play();mixer.setTime(clip.duration*.17);}
 dragon.updateMatrixWorld(true);
 dragon.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.update()});
 const box=new T.Box3().setFromObject(dragon,true),ct=box.getCenter(V()),sz=box.getSize(V());
 const still=new T.Group(),vv=V();
 dragon.traverse(o=>{if(!o.isMesh)return;
  let geo=o.geometry.clone();
  if(o.isSkinnedMesh){
   const p=geo.attributes.position;
   for(let i=0;i<p.count;i++){o.getVertexPosition(i,vv);p.setXYZ(i,vv.x,vv.y,vv.z);}
   geo.deleteAttribute('skinIndex');geo.deleteAttribute('skinWeight');geo.deleteAttribute('tangent');geo.morphAttributes={};geo.computeVertexNormals();geo.computeBoundingSphere();
  }
  let simplified=distantGeometry(geo);if(simplified!==geo)geo.dispose();
  const m=new T.Mesh(simplified,o.material);m.name=o.name;m.matrix.copy(o.matrixWorld);m.matrixAutoUpdate=false;m.receiveShadow=true;m.castShadow=false;still.add(m);
 });
 const result={clip,ct,sz,minY:box.min.y,still};poseCache.set(key,result);return result;
}
function normalizedDragon(data,kind,tint,height,x,z,yaw,sit,maxDepth=7.0){
 const p=poseTemplate(data,kind,sit),dragon=cleanDragon(clone(data.scene));
 dragon.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;o.frustumCulled=false;
 const alter=m=>dragonMaterial(m,o,tint);o.material=Array.isArray(o.material)?o.material.map(alter):alter(o.material);}});
 const mix=new T.AnimationMixer(dragon),clip=p.clip;let phase=0;
 if(clip){let act=mix.clipAction(clip);act.play();phase=range(0,clip.duration);act.time=phase;act.setEffectiveTimeScale(range(.78,1.07));mix.update(0);}
 const still=p.still.clone(true);
 still.traverse(o=>{if(o.isMesh){const alter=m=>dragonMaterial(m,o,tint);o.material=Array.isArray(o.material)?o.material.map(alter):alter(o.material);}});
 const inner=new T.Group();inner.add(dragon,still);inner.position.set(-p.ct.x,-p.minY,-p.ct.z);
 const outer=new T.Group();outer.add(inner);
 const depth=Math.abs(Math.sin(yaw))*p.sz.x+Math.abs(Math.cos(yaw))*p.sz.z;
 const scale=Math.min(height/Math.max(p.sz.y,.001),maxDepth/Math.max(depth,.001));
 outer.scale.setScalar(scale);outer.rotation.y=yaw;
 const halfWidth=(Math.abs(Math.cos(yaw))*p.sz.x+Math.abs(Math.sin(yaw))*p.sz.z)*scale*.5;
 outer.position.set(x,ground(x,z),z);still.visible=true;dragon.visible=false;
 return {outer,dragon,still,mix,z,clip,halfWidth,animated:false,shadow:false,phase};
}
function dragonDetail(d,camZ,dt){
 const dz=camZ-d.z,dx=d.outer.position.x-center(camZ),dist=Math.hypot(dx,dz);
 // Objetos detrás de cámara no consumen animaciones. La formación permanece fija.
 const visible=dz>=-10&&dz<(mobile()?104:139);
 d.outer.visible=visible;if(!visible)return;
 const limit=mobile()?22:30,animated=d.tailUpdate?dist<40:dist<(d.animated?limit+3:limit);
 if(animated!==d.animated){d.animated=animated;d.dragon.visible=animated;d.still.visible=!animated;if(d.fan)d.fan.visible=animated;}
 const shadow=animated&&dist<(mobile()?15:21);
 if(d.shadow!==shadow){d.shadow=shadow;d.dragon.traverse(o=>{if(o.isMesh)o.castShadow=shadow});}
 if(animated){d.mix.update(dt);if(d.tailUpdate){d.outer.updateMatrixWorld(true);d.tailUpdate();}}
}
function cadet(scene,source,index,talkSource){
 const rig=clone(source);rig.traverse(o=>{if(o.isMesh)o.visible=false;});
 const bones={};rig.traverse(o=>{if(o.isBone)bones[o.name.replace(/^.*mixamorig:?/i,'')]=o;});
 const box=new T.Box3().setFromObject(rig,true),sz=box.getSize(V());let h=sz.y||180;
 // Mixamo beta skeleton has no period clothing. Use lightweight leather meshes on the real joint motion.
 const parent=new T.Group(),skeleton=new T.Group();parent.add(skeleton);skeleton.add(rig);skeleton.scale.setScalar(1.78/h);skeleton.position.y=-box.min.y*1.78/h;skeleton.rotation.y=Math.PI;scene.add(parent);
 let mix=new T.AnimationMixer(rig),clip=source.animations.slice().sort((a,b)=>b.tracks.length-a.tracks.length)[0],walkAction=null,talkAction=null;
 if(clip){clip=clip.clone();clip.tracks=clip.tracks.filter(t=>!/hips\.position$/i.test(t.name));walkAction=mix.clipAction(clip).play();walkAction.time=(index*.17)%clip.duration;walkAction.setEffectiveTimeScale(1.0+index*.007);mix.update(0)}
 // Mezcla de la parte superior de la animación Talking de Mixamo: las piernas siguen caminando.
 if(talkSource?.animations?.length){
  let talk=talkSource.animations[0].clone();
  talk.tracks=talk.tracks.filter(t=>/Spine|Neck|Head|Shoulder|Arm|Hand|Finger/i.test(t.name)&&/\.quaternion$/i.test(t.name)&&!/UpLeg/i.test(t.name));
  if(talk.tracks.length){talkAction=mix.clipAction(talk).play();talkAction.setEffectiveWeight(0);talkAction.time=(index*.47)%talk.duration;}
 }
 const cloth=std([0x25272c,0x292a2b,0x2d2926][index%3]),leather=std(0x1a1918),skin=std([0xa77e5b,0x946a4e,0xbf997d][index%3]),hair=std([0x302219,0x231a15,0x69482c][index%3]),boot=std(0x161617);
 const parts=[];
 function segment(a,b,r1,r2,material,stretch=1){let m=obj(new T.CylinderGeometry(r2,r1,1,10,1),material,0,0,0);parent.add(m);parts.push({a,b,m,stretch});return m;}
 function ball(b,r,material,scale=[1,1,1],offset=[0,0,0]){let m=obj(new T.SphereGeometry(r,12,8),material,0,0,0);m.scale.set(...scale);parent.add(m);parts.push({a:b,m,offset});}
 segment('Hips','Spine2',.155,.195,cloth,1.25);
 segment('Spine2','Neck',.19,.085,cloth,1.1);
 ball('Hips',.17,leather,[1,.65,.7]);ball('Head',.108,skin,[.83,1.10,.83],[0,.08,0]);ball('Head',.113,hair,[.87,.86,.89],[0,.13,.012]);
 for(let side of ['Left','Right']){
  segment(side+'Arm',side+'ForeArm',.078,.06,cloth,1.13);segment(side+'ForeArm',side+'Hand',.06,.044,leather,1.14);ball(side+'Hand',.046,skin,[.77,1.1,.78]);
  segment(side+'UpLeg',side+'Leg',.10,.078,cloth,1.1);segment(side+'Leg',side+'Foot',.077,.057,boot,1.14);ball(side+'Foot',.074,boot,[.75,.64,1.4],[0,-.015,-.045]);
 }
 const local=V(),bpos=V(),direction=V(),up=V(0,1,0);
 const windows=index===0?[[6.9,12.8],[24,29.4],[47,52.3],[67.7,70]]:index===1?[[18.4,24],[35.5,41],[57.5,62.2]]:[];
 function point(n,v){let bone=bones[n];if(!bone)return false;bone.getWorldPosition(v);parent.worldToLocal(v);return true}
 function update(dt,t){
  const z=-SPEED*t-2.7-index*2.13+.08*Math.sin(t*.7+index);
  parent.position.set(center(z)+.045*Math.sin(t*1.6+index),ground(center(z),z),z);
  let activity=0;for(const [a,b] of windows)activity=Math.max(activity,smooth(a,a+.7,t)*(1-smooth(b-.8,b,t)));
  if(talkAction)talkAction.setEffectiveWeight(.40*activity);
  mix.update(dt);parent.updateMatrixWorld(true);
  for(let part of parts){if(!point(part.a,local)){part.m.visible=false;continue;}if(part.b&&point(part.b,bpos)){
   direction.subVectors(bpos,local);part.m.position.copy(local).addScaledVector(direction,.5);part.m.scale.y=direction.length()*part.stretch;part.m.quaternion.setFromUnitVectors(up,direction.normalize());
  }else{part.m.position.copy(local);if(part.offset)part.m.position.add(V(...part.offset));}}
 }
 update(0,0);return {update,parent};
}
function atmosphericSky(scene){
 const material=new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,depthTest:false,
  uniforms:{clock:{value:0},sunDir:{value:V(-.63,.69,-.35).normalize()}},
  vertexShader:`varying vec3 vDirection;
  void main(){vDirection=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader:`
   varying vec3 vDirection;uniform float clock;uniform vec3 sunDir;
   float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}
   float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
   float fbm(vec2 p){float v=0.,a=.51;mat2 r=mat2(.82,-.57,.57,.82);for(int i=0;i<6;i++){v+=a*noise(p);p=r*p*2.06+vec2(19.1,7.7);a*=.50;}return v;}
   void main(){
    vec3 d=normalize(vDirection);float h=max(d.y,0.);
    float sun=max(dot(d,sunDir),0.);
    vec3 horizon=vec3(.61,.67,.72),zenith=vec3(.12,.29,.49);
    vec3 col=mix(horizon,zenith,pow(h,.55));
    col+=vec3(.30,.19,.075)*pow(sun,8.)*(1.-.32*h);
    // Two cloud layers projected on a sky plane; broad cumulus and finer high wisps.
    vec2 p=d.xz/(max(d.y,.02)+.25)*2.35+vec2(7.4,2.9)+vec2(clock*.0015,0.);
    float mask=smoothstep(.46,.70,fbm(p+vec2(2.0*fbm(p*.56),1.1*fbm(p*.77))));
    float light=smoothstep(.32,.67,fbm(p-vec2(.18,.12)));
    vec3 shade=mix(vec3(.25,.29,.34),vec3(.97,.94,.87),light);
    shade+=vec3(.23,.12,.04)*pow(sun,4.);
    float horizonFade=smoothstep(.015,.22,h);
    col=mix(col,shade,mask*.96*horizonFade);
    float wisps=smoothstep(.57,.80,fbm(p*1.85+vec2(-11.,6.)));
    col=mix(col,vec3(.83,.86,.88),wisps*.18*horizonFade);
    float disk=smoothstep(.99945,.99991,sun)*(1.-mask*.85);
    col+=vec3(3.6,2.9,1.85)*disk;
    col+=vec3(.18,.12,.055)*pow(sun,70.)*(1.-mask*.7);
    col=mix(vec3(.61,.67,.72),col,smoothstep(-.06,.035,d.y));
    gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 });
 const sky=new T.Mesh(new T.SphereGeometry(215,48,24),material);sky.frustumCulled=false;sky.renderOrder=-1000;scene.add(sky);return sky;
}
export async function createPresentation(onStatus){
 poseCache.clear();materialCache.clear();
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.03;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const canvas=renderer.domElement;canvas.id='p3dCanvas';canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:2;pointer-events:none;display:none;';
 document.body.appendChild(canvas);
 const scene=new T.Scene();scene.background=new T.Color(0x9aaebc);scene.fog=new T.FogExp2(0xa6b1b9,.0056);
 const camera=new T.PerspectiveCamera(68,1,.12,320);scene.add(camera);
 const sky=atmosphericSky(scene);
 scene.add(new T.HemisphereLight(0xd4e3f5,0x716049,1.35));
 const sun=new T.DirectionalLight(0xffdfac,2.65);sun.position.set(-31.5,34.5,-17.5);sun.castShadow=true;sun.shadow.mapSize.set(mobile()?1024:2048,mobile()?1024:2048);Object.assign(sun.shadow.camera,{left:-19,right:19,top:24,bottom:-24,near:1,far:105});sun.shadow.normalBias=.035;sun.shadow.bias=-.00015;scene.add(sun,sun.target);
 addGround(scene);terrainMountain(scene);trees(scene);let water=waterfall(scene);
 onStatus('Cargando los dragones y cadetes…');
 try{
 const [eu,bl,hum,rocks,grass,mount,hdr,talking]=await Promise.all([
 loader.loadAsync(BASE+'european.glb'),loader.loadAsync(BASE+'black.glb'),
 new FBXLoader().loadAsync(BASE+'Walking.fbx'),
 loader.loadAsync(BASE+'rock_moss_set_01/rock_moss_set_01_1k.gltf').catch(()=>null),
 loader.loadAsync(BASE+'grass_medium_01/grass_medium_01_1k.gltf').catch(()=>null),
 loader.loadAsync(BASE+'mountainside/mountainside_1k.gltf').catch(()=>null),
 new RGBELoader().loadAsync(BASE+'autumn_meadow/autumn_meadow_2k.hdr').catch(()=>null),
 new FBXLoader().loadAsync(BASE+'Talking.fbx').catch(()=>null)
 ]);
 if(hdr){hdr.mapping=T.EquirectangularReflectionMapping;scene.environment=hdr;scene.environmentIntensity=.65;}
 if(rocks)scatter(scene,rocks.scene,76,'rock');if(grass)scatter(scene,grass.scene,760,'grass');if(mount)mountainProps(scene,mount.scene);
 onStatus('Distribuyendo la formación de dragones…');
 const dragons=[],colors=[0x9c3e2f,0x84342b,0xb34a33,0x5a7446,0x365c43,0x627c54,0x425b83,0x324e76,0x6f819a,0x7d563b,0x886747,0x684632,0xaa6231,0xc58b46,0x9f5933];
 // 15 longitudinal rows x 4 creatures: two ranks on each side, staggered. First rows red; no silver or Tairn.
 for(let row=0;row<15;row++)for(const side of [-1,1]){
  let nearWidth=0;
  for(let rank=0;rank<2;rank++){
   const index=row*4+(side===1?2:0)+rank;
   const z=-5.5-row*6.68-rank*3.25+range(-.21,.21);
   const tint=colors[Math.min(colors.length-1,Math.floor(row/3)*3+(index%3))];
   const darkMesh=index%4===3||index%9===5;
   const yaw=side===-1?Math.PI/2+range(-.15,.15):-Math.PI/2+range(-.15,.15);
   let d=normalizedDragon(darkMesh?bl:eu,darkMesh?'black':'eu',tint,range(4.0,6.0),0,z,yaw,index%4!==0,6.0);
   const offset=rank===0?3.25+d.halfWidth:3.25+nearWidth*2+d.halfWidth+1.6;
   if(rank===0)nearWidth=d.halfWidth;
   const x=center(z)+side*offset;
   d.outer.position.set(x,ground(x,z),z);
   scene.add(d.outer);dragons.push(d);
  }
 }
 const gold=normalizedDragon(eu,'eu',0xe3b95b,1.92,0,-103.3,Math.PI/2,true,4.0);
 const gx=center(gold.z)-3.1-gold.halfWidth;gold.outer.position.set(gx,ground(gx,gold.z),gold.z);scene.add(gold.outer);dragons.push(gold);
 // Procedural feather fan follows the actual animated tail bones.
 const end=gold.outer.getObjectByName('DEF-tail.016_0167'),prev=gold.outer.getObjectByName('DEF-tail.014_0165');
 if(end&&prev){const fan=new T.Group();gold.outer.add(fan);const mat=std(0xc8a042),tip=std(0xf1d177);
 for(let i=-2;i<=2;i++){const l=.26-.027*Math.abs(i),w=.046;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-w,l*.45,.018,0,l,0,w,l*.45,.018,0,l*.42,.028],3));g.setIndex([0,1,4,1,2,4,2,3,4,3,0,4]);g.computeVertexNormals();let feather=new T.Mesh(g,i===0?tip:mat);feather.material.side=T.DoubleSide;feather.rotation.z=i*.21;fan.add(feather);}
 const e=V(),b=V(),v=V(),u=V(0,1,0);gold.fan=fan;fan.visible=false;gold.tailUpdate=()=>{fan.visible=true;end.getWorldPosition(e);prev.getWorldPosition(b);gold.outer.worldToLocal(e);gold.outer.worldToLocal(b);fan.position.copy(e);fan.quaternion.setFromUnitVectors(u,v.subVectors(e,b).normalize());fan.scale.setScalar(1/Math.max(gold.outer.scale.x,.001));};}

 onStatus('Preparando las animaciones de los cadetes…');
 const cadets=Array.from({length:6},(_,i)=>cadet(scene,hum,i,talking));
 let width=0,height=0,quality=1,frames=0,total=0,t=0,goodWindows=0;
 function resize(){let w=innerWidth,h=innerHeight;if(w===width&&h===height)return;width=w;height=h;renderer.setPixelRatio(Math.min(devicePixelRatio||1,mobile()?1.25:1.65)*quality);renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=mobile()?76:62;camera.updateProjectionMatrix();}
 function update(dt,time){
  t=time;resize();const z=-SPEED*t,phase=t*2*Math.PI*1.75;
  // Paso suave y continuo: dos pasos por ciclo de balance lateral, mirada estabilizada.
  const sway=.027*Math.sin(phase*.5),bob=.022*Math.sin(phase)+.005*Math.sin(phase*2);
  const survey=.20*Math.sin(t*.33)*smooth(4,9,t)*(1-smooth(63,69,t));
  camera.position.set(center(z)+sway,1.69+bob,z);
  camera.lookAt(center(z-12)+survey,1.93+.012*Math.sin(phase),z-12);camera.rotation.z+=.0018*Math.sin(phase*.5);
  sky.position.copy(camera.position);sky.material.uniforms.clock.value=t;
  sun.target.position.set(center(z),0,z-5);sun.position.copy(sun.target.position).add(V(-31.5,34.5,-17.5));sun.target.updateMatrixWorld();
  for(const d of dragons)dragonDetail(d,z,dt);
  for(const c of cadets)c.update(dt,t);water.offset.y=-t*.22;
  renderer.render(scene,camera);
  if(dt>0){frames++;total+=dt;}
  if(total>3){
   const fps=frames/total;
   if(fps<42&&quality>.61){quality=Math.max(.60,quality*.85);width=0;goodWindows=0;}
   else if(fps>56&&quality<.98&&++goodWindows>=3){quality=Math.min(1,quality*1.08);width=0;goodWindows=0;}
   else if(fps<=56)goodWindows=0;
   frames=0;total=0;
  }
 }
 function show(){canvas.style.display='block';resize();update(0,0);}
 function dispose(){canvas.remove();renderer.dispose();renderer.forceContextLoss();}
 return {show,update,dispose,hide(){canvas.style.display='none'},duration:DURATION};
 }catch(e){canvas.remove();renderer.dispose();throw e;}
}
