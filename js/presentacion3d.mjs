/* Basgiath v40: visual overhaul; 61 dragons, continuous 3D valley, cinematic light. */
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
// Low undulation follows the valley; the path is wear on the SAME surface, not a ribbon.
const ground=(x,z)=>{
 const d=Math.abs(x-center(z)),bank=smooth(1.5,9,d);
 return .085*Math.sin(z*.12)+.045*Math.sin(z*.35)+.025*Math.sin(x*1.15+z*.58)
 +bank*(.36*Math.sin(x*.25+z*.08)+.27*Math.cos(z*.19-x*.21)+.095*Math.sin(x*1.3+z*.83));
};
const loader=new GLTFLoader(),tl=new T.TextureLoader();
function map(name,r=1,s=r,srgb=true){let t=tl.load(BASE+name);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(r,s);t.anisotropy=4;if(srgb)t.colorSpace=T.SRGBColorSpace;return t;}
function std(c,tex){return new T.MeshStandardMaterial({color:c,map:tex||null,roughness:.89});}
function obj(g,m,x,y,z){let o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;return o;}
// Physical PBR materials with a noise-eroded wear mask and blended normal maps.
// All grass, leaf litter and earth share the same triangulated surface.
function addGround(scene){
 const path=map('path.jpg',1),grass=map('grass.jpg',1),leaves=map('leaves.jpg',1);
 const pn=map('path_normal.jpg',1,1,false),gn=map('grass_normal.jpg',1,1,false),ln=map('leaves_normal.jpg',1,1,false);
 const mat=new T.MeshStandardMaterial({color:0xffffff,map:path,normalMap:pn,roughness:.94,metalness:0,envMapIntensity:.48});
 mat.normalScale.set(.95,.95);
 mat.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,{gDiff:{value:grass},lDiff:{value:leaves},gNorm:{value:gn},lNorm:{value:ln}});
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vLand;')
  .replace('#include <begin_vertex>','#include <begin_vertex>\nvLand=position;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
    varying vec3 vLand;
    uniform sampler2D gDiff,lDiff,gNorm,lNorm;
    float landHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float landNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(landHash(i),landHash(i+vec2(1,0)),f.x),mix(landHash(i+vec2(0,1)),landHash(i+vec2(1,1)),f.x),f.y);}
    vec2 landMix(vec2 p){
      float c=1.1*sin(p.y*.039)+.35*sin(p.y*.091);
      float dist=abs(p.x-c);
      float n=landNoise(p*.42)*.7+landNoise(p*1.55)*.3;
      float margin=1.25+.95*n+.24*sin(p.y*.43);
      float wear=(1.-smoothstep(margin-.55,margin+1.55,dist))*(.64+.36*landNoise(p*2.1));
      float litter=smoothstep(.48,.78,landNoise(p*.30+17.)*.8+landNoise(p*1.3)*.2)*(1.-wear*.72);
      return vec2(wear,litter);
    }`)
  .replace('#include <map_fragment>',`vec2 lp=vLand.xz; vec2 lw=landMix(lp);
    vec4 gd=texture2D(gDiff,lp*.45),ld=texture2D(lDiff,lp*.54+vec2(.13,.27)),pd=texture2D(map,lp*.60);
    vec3 gcol=gd.rgb*vec3(.82,.79,.60),lcol=ld.rgb*vec3(.94,.86,.69),pcol=pd.rgb*vec3(1.,.92,.80);
    vec3 groundColor=mix(mix(gcol,lcol,lw.y),pcol,lw.x);
    groundColor*=.83+.28*landNoise(lp*.16);
    diffuseColor.rgb*=groundColor;`)
  .replace('#include <normal_fragment_maps>',`#ifdef USE_NORMALMAP_TANGENTSPACE
    vec2 np=vLand.xz; vec2 nw=landMix(np);
    vec3 gn0=texture2D(gNorm,np*.45).xyz*2.-1.;
    vec3 ln0=texture2D(lNorm,np*.54+vec2(.13,.27)).xyz*2.-1.;
    vec3 pn0=texture2D(normalMap,np*.60).xyz*2.-1.;
    vec3 blendN=normalize(mix(mix(gn0,ln0,nw.y),pn0,nw.x));
    blendN.xy*=normalScale;
    normal=normalize(tbn*blendN);
    #else
    #include <normal_fragment_maps>
    #endif`);
 };
 mat.customProgramCacheKey=()=> 'basgiath-ground-v40';
 let geo=new T.PlaneGeometry(182,260,146,208);geo.rotateX(-Math.PI/2);geo.translate(0,0,-94);
 let pos=geo.attributes.position,uv=geo.attributes.uv;
 for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i);pos.setY(i,ground(x,z));uv.setXY(i,x*.6,z*.6);}
 geo.computeVertexNormals();const earth=obj(geo,mat,0,0,0);earth.castShadow=false;scene.add(earth);
}
function hash2(x,z){let q=Math.sin(x*127.1+z*311.7)*43758.5453;return q-Math.floor(q);}
function noise2(x,z){let a=Math.floor(x),b=Math.floor(z),u=x-a,v=z-b;u=u*u*(3-2*u);v=v*v*(3-2*v);
 return T.MathUtils.lerp(T.MathUtils.lerp(hash2(a,b),hash2(a+1,b),u),T.MathUtils.lerp(hash2(a,b+1),hash2(a+1,b+1),u),v);
}
function ridges(x,z){let n=0,a=1,f=.048;for(let i=0;i<6;i++){let v=1-Math.abs(2*noise2(x*f+i*19.7,z*f-i*12.3)-1);n+=a*v*v;f*=2.17;a*=.49;}return n;}
function terrainMountain(scene){
 // Separate near and far ranges, sharper ridgelines, gullies and rock ribs.
 const tex=map('cliff-v40.jpg',1),normal=map('cliff-normal-v40.jpg',1,1,false);
 const mat=new T.MeshStandardMaterial({color:0xc5bdb1,map:tex,normalMap:normal,roughness:.96,metalness:0,envMapIntensity:.36,side:T.DoubleSide});
 mat.normalScale.set(1.5,1.5);
 function finish(g){let p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++){uv.setXY(i,p.getX(i)*.135+p.getY(i)*.105,p.getZ(i)*.13+p.getY(i)*.17);}
 g.computeVertexNormals();let m=obj(g,mat,0,0,0);m.castShadow=false;scene.add(m);}
 for(const side of [-1,1]){
  let g=new T.PlaneGeometry(118,265,105,212);g.rotateX(-Math.PI/2);let p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   let a=p.getX(i)+59,z=p.getZ(i)-94;
   let x=side*(25+a+5*Math.sin(z*.028+side)+3*Math.sin(z*.063));
   let foothill=smooth(0,12,a),peak=smooth(4,39,a)*(1-.32*smooth(58,118,a));
   let massif=35+18*Math.pow(Math.abs(Math.sin(z*.043+side*1.4)),.65)+14*Math.pow(Math.abs(Math.cos(z*.085-side)),1.5);
   let cuts=(ridges(x+side*5,z)*17-13)+3.2*Math.sin(x*.37+z*.45+2*noise2(x*.14,z*.14));
   let y=foothill*(peak*massif+cuts*peak+3.2*noise2(x*.16,z*.18));
   p.setXYZ(i,x,Math.max(.0,y),z);
  }if(side===-1){const ii=g.index;for(let k=0;k<ii.count;k+=3){const a=ii.getX(k+1);ii.setX(k+1,ii.getX(k+2));ii.setX(k+2,a);}}
  finish(g);
 }
 for(let layer=0;layer<2;layer++){
  let g=new T.PlaneGeometry(212,83,145,67);g.rotateX(-Math.PI/2);let p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   let x=p.getX(i),d=p.getZ(i)+41.5,z=-143-layer*38-d;
   let base=smooth(0,29,d),mass=43+layer*14+24*Math.pow(Math.abs(Math.sin(x*.055+layer*.8)),1.1)+11*Math.cos(x*.11-layer);
   let y=base*(mass+19*ridges(x,z)-15)+base*3.0*Math.sin(x*.5+d*.32);
   p.setXYZ(i,x,Math.max(0,y),z);
  }const ii=g.index;for(let k=0;k<ii.count;k+=3){const a=ii.getX(k+1);ii.setX(k+1,ii.getX(k+2));ii.setX(k+2,a);}finish(g);
 }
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
 for(let i=0;i<count;i++){let z=range(-132,7),x=(i%2?1:-1)*range(kind==='grass'?1.55:2.4,kind==='grass'?23:32)+center(z),s=kind==='grass'?range(.18,.65):range(.25,2.3);
 d.position.set(x,ground(x,z),z);d.scale.setScalar(s);d.rotation.set(0,range(0,6.28),0);d.updateMatrix();inst.setMatrixAt(i,d.matrix);}
 scene.add(inst);}
}
function mountainProps(scene,source){
 let b=new T.Box3().setFromObject(source),sz=b.getSize(V()),ct=b.getCenter(V()),k=1/Math.max(sz.x,sz.y,sz.z,.01);
 for(let i=0;i<(mobile()?5:7);i++){let o=source.clone(true),g=new T.Group();o.position.sub(ct);g.add(o);const s=range(18,34)*k;g.scale.setScalar(s);g.position.set((i%2?-1:1)*range(30,42),s*sz.y*.12,-10-i*21);g.rotation.y=range(0,6.28);g.traverse(o=>{if(o.isMesh){o.receiveShadow=true;o.castShadow=false;}});scene.add(g);}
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
 if(!t||!t.image)return t;const im=t.image;const cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;const c=cv.getContext('2d');c.filter='grayscale(1) brightness(1.22) contrast(1.06)';c.drawImage(im,0,0);let out=new T.CanvasTexture(cv);out.colorSpace=T.SRGBColorSpace;out.flipY=t.flipY;out.wrapS=t.wrapS;out.wrapT=t.wrapT;out.anisotropy=4;return out;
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
  n.color.set(tint);n.roughness=T.MathUtils.clamp(n.roughness||.57,.43,.72);n.metalness=Math.min(.08,n.metalness||0);n.envMapIntensity=.75;if(n.normalScale)n.normalScale.set(1.15,1.15);
  if('transmission' in n)n.transmission=0;if('clearcoat' in n){n.clearcoat=.14;n.clearcoatRoughness=.56;}
  if('emissiveIntensity'in n)n.emissiveIntensity=.015;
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
 const visible=dz>=-12&&dz<(mobile()?116:145);
 d.outer.visible=visible;if(d.contact)d.contact.visible=visible;if(!visible)return;
 const limit=mobile()?22:30,animated=d.tailUpdate?dist<40:dist<(d.animated?limit+3:limit);
 if(animated!==d.animated){d.animated=animated;d.dragon.visible=animated;d.still.visible=!animated;if(d.fan)d.fan.visible=animated;}
 const shadow=dist<(mobile()?24:33);
 if(d.shadow!==shadow){d.shadow=shadow;d.dragon.traverse(o=>{if(o.isMesh)o.castShadow=shadow});d.still.traverse(o=>{if(o.isMesh)o.castShadow=shadow});}
 if(animated){d.mix.update(dt);if(d.tailUpdate){d.outer.updateMatrixWorld(true);d.tailUpdate();}}
}
let uniformWeave;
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
 // Black, fitted uniforms with continuous tapered leather/fabric silhouettes, boots and harness.
 const weave=uniformWeave||(uniformWeave=map('cloth-normal-v40.jpg',2,3,false));
 function uniform(c,r){let m=new T.MeshStandardMaterial({color:c,roughness:r,normalMap:weave,metalness:0,envMapIntensity:.46});m.normalScale.set(.65,.65);return m;}
 const cloth=uniform([0x17181a,0x121317,0x1c1b1a][index%3],.87),
 leather=uniform(0x11100f,.66),boot=uniform(0x101113,.69),trim=uniform(0x242321,.73),
 skin=std([0x957251,0x765139,0xad8366][index%3]),hair=std([0x241a12,0x14100c,0x49301e][index%3]);
 const buckle=new T.MeshStandardMaterial({color:0x71664c,roughness:.55,metalness:.35});
 const parts=[];
 function profile(a,b,r,material,shape,stretch=1,xs=1,zs=1){
  const pts=[new T.Vector2(0,shape[0][0]),...shape.map(([y,w])=>new T.Vector2(w*r,y)),new T.Vector2(0,shape[shape.length-1][0])];
  const geo=new T.LatheGeometry(pts,16);
  const m=obj(geo,material,0,0,0);m.scale.set(xs,1,zs);parent.add(m);parts.push({a,b,m,stretch});return m;
 }
 function segment(a,b,r1,r2,material,stretch=1){
  return profile(a,b,r1,material,[[-.54,.68],[-.48,1],[-.18,1.02],[.22,(r2/r1)*1.08],[.47,r2/r1],[.54,(r2/r1)*.68]],stretch);
 }
 function ball(b,r,material,scale=[1,1,1],offset=[0,0,0]){
  let m=obj(new T.SphereGeometry(r,18,12),material,0,0,0);m.scale.set(...scale);parent.add(m);parts.push({a:b,m,offset});return m;
 }
 const torso=profile('Hips','Neck',.19,cloth,[[-.60,.67],[-.53,.90],[-.27,.80],[-.05,.85],[.19,1.10],[.34,1.16],[.48,.86],[.57,.42]],1.12,1,.68);
 // Belt, stitched back seam and shoulder harness follow the torso's bone orientation.
 const belt=new T.Mesh(new T.CylinderGeometry(.166,.169,.065,20,1,true),leather);belt.position.y=-.36;torso.add(belt);
 const seam=new T.Mesh(new T.BoxGeometry(.009,.69,.008),trim);seam.position.set(0,-.015,.188);torso.add(seam);
 for(const side of [-1,1]){
  const strap=new T.Mesh(new T.BoxGeometry(.029,.54,.023),leather);strap.position.set(side*.097,.035,.164);strap.rotation.z=-side*.21;torso.add(strap);
  const metal=new T.Mesh(new T.BoxGeometry(.035,.053,.012),buckle);metal.position.set(side*.116,-.20,.176);torso.add(metal);
 }
 ball('Hips',.159,cloth,[1.02,.73,.70]);
 ball('Neck',.073,leather,[.96,.66,1.0],[0,-.035,0]);
 ball('Head',.105,skin,[.77,1.18,.87],[0,.065,0]);
 // A full back-of-head hair silhouette rather than a floating cap.
 ball('Head',.108,hair,[.82,1.03,.90],[0,.098,.023]);
 for(let side of ['Left','Right']){
  ball(side+'Arm',.084,cloth,[1,.93,.91]);
  segment(side+'Arm',side+'ForeArm',.073,.055,cloth,1.13);
  ball(side+'ForeArm',.059,cloth,[.89,.96,.92]);
  segment(side+'ForeArm',side+'Hand',.057,.039,cloth,1.13);
  ball(side+'Hand',.042,leather,[.79,1.18,.78]);
  segment(side+'UpLeg',side+'Leg',.091,.066,cloth,1.14);
  ball(side+'Leg',.068,cloth,[.94,.90,.90]);
  segment(side+'Leg',side+'Foot',.066,.045,boot,1.14);
  ball(side+'Foot',.071,boot,[.72,.60,1.65],[0,-.020,-.054]);
 }
 const local=V(),bpos=V(),direction=V(),up=V(0,1,0);
 const windows=index===0?[[6.9,12.8],[24,29.4],[47,52.3],[67.7,70]]:index===1?[[18.4,24],[35.5,41],[57.5,62.2]]:[];
 function point(n,v){let bone=bones[n];if(!bone)return false;bone.getWorldPosition(v);parent.worldToLocal(v);return true}
 function update(dt,t){
  const z=-SPEED*t-4.0-index*2.13+.08*Math.sin(t*.7+index);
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
const SUN_DIR=V(-.24,.51,-.826).normalize();
function atmosphericSky(scene){
 const cloudTex=tl.load(BASE+'sky-v40.jpg');cloudTex.colorSpace=T.SRGBColorSpace;cloudTex.wrapS=T.RepeatWrapping;
 const material=new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,depthTest:false,toneMapped:false,
  uniforms:{clock:{value:0},sunDir:{value:SUN_DIR},cloudTex:{value:cloudTex}},
  vertexShader:`varying vec3 vDirection;
  void main(){vDirection=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader:`
   varying vec3 vDirection;uniform float clock;uniform vec3 sunDir;uniform sampler2D cloudTex;
   void main(){
    vec3 d=normalize(vDirection);
    float az=atan(d.x,-d.z);
    float u=fract((az-.278)/6.2831853+.5+clock*.000013);
    float v=.5+asin(clamp(d.y,-1.,1.))/3.14159265;
    vec3 col=texture2D(cloudTex,vec2(u,v)).rgb;
    float mu=max(dot(d,sunDir),0.);
    // Soft directional glare and a few tapered shafts in the cloud haze, not screen-wide bloom.
    vec3 side=normalize(cross(sunDir,vec3(0.,1.,0.)));
    vec3 up=cross(side,sunDir);
    float sx=dot(d,side),sy=dot(d,up);
    float a=atan(sx,-sy);
    float beam=pow(max(0.,cos(a*17.+.8)),18.)*.65+pow(max(0.,cos(a*9.-1.3)),28.)*.35;
    float reach=smoothstep(.01,.08,-sy)*(1.-smoothstep(.18,.65,-sy));
    float glow=.17*pow(mu,52.)+.12*beam*reach*pow(mu,5.);
    col+=vec3(1.,.79,.46)*glow;
    float disk=smoothstep(.99986,.99997,mu);
    col=mix(col,vec3(1.,.93,.72),disk*.95);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
 });
 const sky=new T.Mesh(new T.SphereGeometry(290,64,32),material);sky.frustumCulled=false;sky.renderOrder=-1000;scene.add(sky);return sky;
}
// Soft contact occlusion supports even distant, non-shadow-casting creatures.
// The real directional shadow map supplies detailed silhouettes in the near field.
let contactTex;
function contactTexture(){
 if(contactTex)return contactTex;
 const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d');
 const g=c.createRadialGradient(64,64,5,64,64,62);g.addColorStop(0,'rgba(0,0,0,0.82)');g.addColorStop(.36,'rgba(0,0,0,.64)');g.addColorStop(.72,'rgba(0,0,0,.19)');g.addColorStop(1,'rgba(0,0,0,0)');
 c.fillStyle=g;c.fillRect(0,0,128,128);contactTex=new T.CanvasTexture(cv);return contactTex;
}
function contact(scene,x,z,width,length,opacity){
 const g=new T.PlaneGeometry(width,length,8,8);g.rotateX(-Math.PI/2);
 const p=g.attributes.position;
 for(let i=0;i<p.count;i++){const px=p.getX(i)+x,pz=p.getZ(i)+z;p.setXYZ(i,px,ground(px,pz)+.055,pz);}
 g.computeVertexNormals();
 const m=new T.Mesh(g,new T.MeshBasicMaterial({map:contactTexture(),color:0x161410,transparent:true,opacity,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,toneMapped:false}));scene.add(m);return m;
}

export async function createPresentation(onStatus){
 poseCache.clear();materialCache.clear();contactTex=null;uniformWeave=null;
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.07;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const canvas=renderer.domElement;canvas.id='presentation3dCanvas';canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:2;pointer-events:none;display:none;';
 document.body.appendChild(canvas);
 const scene=new T.Scene();scene.background=new T.Color(0x9aaebc);scene.fog=new T.FogExp2(0x9faeb7,.0044);
 const camera=new T.PerspectiveCamera(68,1,.10,420);scene.add(camera);
 const sky=atmosphericSky(scene);
 scene.add(new T.HemisphereLight(0xc7dbf1,0x65503c,.62));
 const sun=new T.DirectionalLight(0xffe1b2,3.7);sun.position.copy(SUN_DIR).multiplyScalar(64);sun.castShadow=true;
 sun.shadow.mapSize.set(mobile()?1536:2048,mobile()?1536:2048);
 Object.assign(sun.shadow.camera,{left:-23,right:23,top:28,bottom:-28,near:1,far:135});sun.shadow.camera.updateProjectionMatrix();
 sun.shadow.normalBias=.022;sun.shadow.bias=-.00008;sun.shadow.radius=2.5;scene.add(sun,sun.target);
 const fill=new T.DirectionalLight(0xa4bddf,.22);fill.position.set(40,25,20);scene.add(fill);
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
 if(hdr){hdr.mapping=T.EquirectangularReflectionMapping;scene.environment=hdr;scene.environmentIntensity=.45;}
 if(rocks)scatter(scene,rocks.scene,132,'rock');if(grass)scatter(scene,grass.scene,1280,'grass');if(mount)mountainProps(scene,mount.scene);
 onStatus('Distribuyendo la formación de dragones…');
 const dragons=[],colors=[0xc45b43,0xa94735,0xc65c3d,0x73985b,0x467a51,0x809967,0x587cad,0x40689a,0x738eae,0xa57950,0xa28861,0x89664a,0xcf8046,0xd8a05d,0xb9723d];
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
   scene.add(d.outer);d.contact=contact(scene,x,z,d.halfWidth*2.5,6.2,.64);dragons.push(d);
  }
 }
 const gold=normalizedDragon(eu,'eu',0xe3b95b,1.92,0,-103.3,Math.PI/2,true,4.0);
 const gx=center(gold.z)-3.1-gold.halfWidth;gold.outer.position.set(gx,ground(gx,gold.z),gold.z);scene.add(gold.outer);gold.contact=contact(scene,gx,gold.z,gold.halfWidth*2.7,3.0,.52);dragons.push(gold);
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
  camera.position.set(center(z)+sway,ground(center(z),z)+1.69+bob,z);
  camera.lookAt(center(z-12)+survey,ground(center(z-12),z-12)+2.10+.012*Math.sin(phase),z-12);camera.rotation.z+=.0018*Math.sin(phase*.5);
  sky.position.copy(camera.position);sky.material.uniforms.clock.value=t;
  sun.target.position.set(center(z),0,z-7);sun.position.copy(sun.target.position).addScaledVector(SUN_DIR,64);sun.target.updateMatrixWorld();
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
 function dispose(){
  canvas.remove();const geometries=new Set(),materials=new Set(),textures=new Set();
  scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of (Array.isArray(o.material)?o.material:o.material?[o.material]:[])){materials.add(m);for(const val of Object.values(m))if(val?.isTexture)textures.add(val);if(m.uniforms)for(const u of Object.values(m.uniforms))if(u?.value?.isTexture)textures.add(u.value);}});
  if(scene.environment?.isTexture)textures.add(scene.environment);if(contactTex)textures.add(contactTex);
  for(const g of geometries)g.dispose();for(const m of materials)m.dispose();for(const tex of textures)tex.dispose();
  poseCache.clear();materialCache.clear();contactTex=null;uniformWeave=null;renderer.dispose();renderer.forceContextLoss();
 }
 return {show,update,dispose,hide(){canvas.style.display='none'},duration:DURATION};
 }catch(e){canvas.remove();renderer.dispose();throw e;}
}
