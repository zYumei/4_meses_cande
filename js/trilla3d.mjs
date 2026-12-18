/* v43: isolated forest renderer, shared algorithms copied from approved v42.4. */
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {FBXLoader} from 'three/addons/loaders/FBXLoader.js';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {planClimb} from './trilla-climb-v49.mjs';
import {terrainAxis,terrainCell,footprintRelief} from './trilla-footprint-v50.mjs';
import {gesture50,gripPlan50,gripSample50,climbStyle50,surfaceGrip53} from './trilla-v50.mjs?v=5601';
import {cameraFilter53,openingRole53,profileCollector53} from './trilla-cinematics-v53.mjs?v=5601';
import {poseFilter51,restClip51,openingDirection51,walkStep51,openTerrain51,terrainAxis51} from './trilla-v51.mjs';
import {LAKE_Y,lakeDist,streamX,streamWidth,streamY,waterMask,ground,habitatClear,populationSpec,boxClearance,blocksStep,gridClearance,blocksGrid,blocksCircle,valleyClear,walkableSlope,fallsAt,ridgeHeight,mountainEdge,ridgeCenter,APPROACH,approachClear,waterfallImpact,waterSurfaceY,waterDepth,shoreWetness} from './trilla-world-v4451.mjs?v=5100';
import {LOC,thought} from './trilla-state.mjs?v=6860';
import {createValleyAudio} from './trilla-audio.mjs?v=6860';
import {encounter,RETREAT,CONTACT_ADVANCE} from './trilla-encounter-v4458.mjs?v=5300';
import {MOUNT,mountTimeline,instructorRoute,planPawWalk,pathPoint,uniformPixel,steerStep,flightMotion,clippedTop} from './trilla-v45-motion.mjs?v=5300';
import {openingActor,solitudeReady,walkMotion,dialogueGesture,flightCurve,boardingLift} from './trilla-v48-polish.mjs';
import {makeFootDetector,makeWingDetector,breathIntensity} from './trilla-polish.mjs?v=5300';
import {dryNPC,planDryRoute,nextActorStep,CADET_DESTINATIONS,chooseDragonDestinations} from './trilla-npc-v461.mjs?v=5000';
export const BASGIATH_BUILD59='59-dark-rock-02';
const B44=new URL('../assets/private/v44/',import.meta.url).href;
const BASE=new URL('../assets/presentation3d/',import.meta.url).href;
const PRIVATE=new URL('../assets/private/v41/',import.meta.url).href;
const rand=(seed=>()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296})(8183);
const range=(a,b)=>a+(b-a)*rand(), V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const SPEED=1.55,DURATION=70;
const mobile=()=>innerWidth<800||matchMedia("(pointer:coarse)").matches;
const smooth=(a,b,v)=>{let q=T.MathUtils.clamp((v-a)/(b-a),0,1);return q*q*(3-2*q)};
const center=z=>3.4*Math.sin(-z*.045)+1.4*Math.sin(-z*.101);
// Low undulation follows the valley; the path is wear on the SAME surface, not a ribbon.
const loader=new GLTFLoader(),tl=new T.TextureLoader();
const ownedTextures685=new Set(),loadTexture685=tl.load.bind(tl);
tl.load=(...args)=>{const t=loadTexture685(...args);ownedTextures685.add(t);return t;};
function map(name,r=1,s=r,srgb=true){let t=tl.load(BASE+name);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(r,s);t.anisotropy=4;if(srgb)t.colorSpace=T.SRGBColorSpace;return t;}
function std(c,tex){return new T.MeshStandardMaterial({color:c,map:tex||null,roughness:.89});}
function obj(g,m,x,y,z){let o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;return o;}
// Physical PBR materials with a noise-eroded wear mask and blended normal maps.
// All grass, leaf litter and earth share the same triangulated surface.
function addGround(scene){
 const path=map('v41/dirt-color.jpg',1),grass=map('v41/drygrass-color.jpg',1),leaves=map('v41/forest-color.jpg',1);
 const pn=map('v41/dirt-normal.jpg',1,1,false),gn=map('v41/drygrass-normal.jpg',1,1,false),ln=map('v41/forest-normal.jpg',1,1,false);
 const gravel=map('path.jpg',1),gravelN=map('path_normal.jpg',1,1,false),rock=map('v41/rock-color.jpg',1);
 const pr=map('v41/dirt-rough.jpg',1,1,false),gr=map('v41/drygrass-rough.jpg',1,1,false),lr=map('v41/forest-rough.jpg',1,1,false);
 const mat=new T.MeshStandardMaterial({color:0xffffff,map:path,normalMap:pn,roughnessMap:pr,roughness:1,metalness:0,envMapIntensity:.65});
 mat.normalScale.set(.95,.95);
 mat.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,{gDiff:{value:grass},lDiff:{value:leaves},gNorm:{value:gn},lNorm:{value:ln},gravel:{value:gravel},gravelN:{value:gravelN},rockDiff:{value:rock},gRough:{value:gr},lRough:{value:lr}});
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vLand;')
  .replace('#include <begin_vertex>','#include <begin_vertex>\nvLand=position;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
    varying vec3 vLand;
    uniform sampler2D gDiff,lDiff,gNorm,lNorm,gravel,gravelN,rockDiff,gRough,lRough;
    float landHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float landNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(landHash(i),landHash(i+vec2(1,0)),f.x),mix(landHash(i+vec2(0,1)),landHash(i+vec2(1,1)),f.x),f.y);}
    vec2 landMix(vec2 p){
      float c=1.1*sin(p.y*.039)+.35*sin(p.y*.091);
      float dist=abs(p.x-c);
      float n=landNoise(p*.42)*.7+landNoise(p*1.55)*.3;
      float margin=.75+1.55*n+.45*sin(p.y*.43);
      float wear=(1.-smoothstep(margin-.55,margin+1.55,dist))*(.45+.55*landNoise(p*1.2));
      float litter=smoothstep(.48,.78,landNoise(p*.30+17.)*.8+landNoise(p*1.3)*.2)*(1.-wear*.72);
      return vec2(wear,litter);
    }`)
  .replace('#include <map_fragment>',`vec2 lp=vLand.xz; vec2 lw=landMix(lp);
    vec4 gd=texture2D(gDiff,lp*.45),ld=texture2D(lDiff,lp*.54+vec2(.13,.27)),pd=texture2D(map,lp*.60);
    vec3 gcol=gd.rgb*vec3(.96,.98,.79),lcol=ld.rgb*vec3(.94,.90,.80),pcol=pd.rgb;
    float pebbles=smoothstep(.68,.91,landNoise(lp*.9+23.));
    pcol=mix(pcol,texture2D(gravel,lp*.66).rgb,pebbles*.64);
    gcol=mix(gcol,texture2D(rockDiff,lp*.35).rgb,smoothstep(.79,.96,landNoise(lp*.25))*0.45);
    vec3 groundColor=mix(mix(gcol,lcol,lw.y),pcol,lw.x);
    groundColor*=.83+.28*landNoise(lp*.16);
    diffuseColor.rgb*=groundColor;`)
  .replace('#include <roughnessmap_fragment>',`float roughnessFactor=roughness;
    vec2 rp=vLand.xz;vec2 rw=landMix(rp);
    roughnessFactor*=clamp(mix(mix(texture2D(gRough,rp*.45).g,texture2D(lRough,rp*.54+vec2(.13,.27)).g,rw.y),texture2D(roughnessMap,rp*.60).g,rw.x),.55,1.);`)
  .replace('#include <normal_fragment_maps>',`#ifdef USE_NORMALMAP_TANGENTSPACE
    vec2 np=vLand.xz; vec2 nw=landMix(np);
    vec3 gn0=texture2D(gNorm,np*.45).xyz*2.-1.;
    vec3 ln0=texture2D(lNorm,np*.54+vec2(.13,.27)).xyz*2.-1.;
    vec3 pn0=texture2D(normalMap,np*.60).xyz*2.-1.;
    pn0=mix(pn0,texture2D(gravelN,np*.66).xyz*2.-1.,smoothstep(.68,.91,landNoise(np*.9+23.))*.64);
    vec3 blendN=normalize(mix(mix(gn0,ln0,nw.y),pn0,nw.x));
    blendN.xy*=normalScale;
    normal=normalize(tbn*blendN);
    #else
    #include <normal_fragment_maps>
    #endif`);
 };
 mat.customProgramCacheKey=()=> 'basgiath-ground-v41';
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
// One continuous, upward-facing mountain surface. The valley floor remains the
// approved v41 surface; the mountain mesh is buried below it within the meadow.
function mountainHeight(x,z){
 const side=x<0?-1:1,a=Math.max(0,Math.abs(x)-mountainEdge(z,side));
 const f=smooth(0,23,a),p=smooth(8,55,a)*(1-.23*smooth(63,112,a));
 const mass=30+12*Math.pow(Math.abs(Math.sin(z*.043+side*1.4)),.8)+8*Math.pow(Math.abs(Math.cos(z*.085-side)),1.5);
 const ribs=(ridges(x+side*5,z)*.65+ridges(x*.72+side*7,z*.72)*.35)*11-8+1.5*Math.sin(x*.26+z*.31+2*noise2(x*.11,z*.11));
 const lateral=f*(p*(mass+ribs)+2.5*noise2(x*.16,z*.18));
 const d=Math.max(0,-145-z),b=smooth(0,30,d);
 const back=b*(31+17*Math.pow(Math.abs(Math.sin(x*.055)),1.2)+7*Math.cos(x*.11)+15*ridges(x,z)-10+2*Math.sin(x*.5+d*.32));
 const front=smooth(0,28,Math.max(0,z-30))*(29+12*ridges(x,z)+8*Math.sin(x*.06)**2);return ground(x,z)-1.20+Math.max(lateral,back,front);
}
export function terrainMountain(scene){
 const tex=map('v41/darkrock-color.jpg',1),normal=map('v41/darkrock-normal.jpg',1,1,false);
 const mat=new T.MeshStandardMaterial({color:0x99978b,map:tex,roughness:.94,metalness:0,envMapIntensity:.38,side:T.FrontSide});
 mat.normalScale.set(.95,.95);
 // Local-space triplanar albedo keeps steep slopes from smearing the rock texture.
 const rough=map('v41/darkrock-rough.jpg',1,1,false);
 const rock=map('v41/darkrock-color.jpg',1),vegetation=map('v41/drygrass-color.jpg',1);
 mat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{rockMap462:{value:rock},grassMap462:{value:vegetation}, ridgeNormal48:{value:normal},ridgeRough48:{value:rough}});
 sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 ridgeP; varying vec3 ridgeN;').replace('#include <begin_vertex>','#include <begin_vertex>\nridgeP=position; ridgeN=normal;');
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
 varying vec3 ridgeP; varying vec3 ridgeN; uniform sampler2D rockMap462,grassMap462,ridgeNormal48,ridgeRough48;
 vec3 rock462(sampler2D t,vec3 p,vec3 w){return texture2D(t,p.yz).rgb*w.x+texture2D(t,p.xz).rgb*w.y+texture2D(t,p.xy).rgb*w.z;}
 float ridgeNoise462(vec2 p){return .5+.25*sin(p.x*.77+sin(p.y*.48))+.25*sin(p.y*.63+sin(p.x*.37));}`)
 .replace('#include <map_fragment>',`vec3 ridgeW48=pow(abs(normalize(ridgeN)),vec3(4.)); ridgeW48/=max(.0001,ridgeW48.x+ridgeW48.y+ridgeW48.z);
 vec3 baseRock=rock462(map,ridgeP*.10,ridgeW48);vec3 detailRock=rock462(rockMap462,ridgeP*.23,ridgeW48);
 float ridgePatch48=ridgeNoise462(ridgeP.xz*.33);float plants=smoothstep(.56,.86,normalize(ridgeN).y)*smoothstep(.48,.82,ridgePatch48)*(1.-smoothstep(13.,34.,ridgeP.y));
 vec3 ridgeColor462=mix(baseRock,detailRock,.30+.23*ridgePatch48);ridgeColor462=mix(ridgeColor462,rock462(grassMap462,ridgeP*.18,ridgeW48)*vec3(.66,.67,.52),plants*.52);diffuseColor.rgb*=ridgeColor462*(.86+.14*ridgePatch48);`)
 .replace('#include <roughnessmap_fragment>',`float roughnessFactor=clamp(roughness*rock462(ridgeRough48,ridgeP*.23,ridgeW48).g,.55,1.);`)
 .replace('#include <normal_fragment_maps>',`vec3 nn=normalize(ridgeN);vec3 nx=texture2D(ridgeNormal48,ridgeP.yz*.23).xyz*2.-1.;vec3 ny=texture2D(ridgeNormal48,ridgeP.xz*.23).xyz*2.-1.;vec3 nz=texture2D(ridgeNormal48,ridgeP.xy*.23).xyz*2.-1.;vec3 perturb=vec3(0.,nx.x,nx.y)*ridgeW48.x+vec3(ny.x,0.,ny.y)*ridgeW48.y+vec3(nz.x,nz.y,0.)*ridgeW48.z;normal=normalize(mat3(viewMatrix)*normalize(nn+.38*(perturb-nn*dot(nn,perturb))));`);
 };mat.customProgramCacheKey=()=> 'ridge-triplanar48';mat.userData.ownedTextures48=[normal,rough,rock,vegetation];
 const g=new T.PlaneGeometry(280,300,270,290);g.rotateX(-Math.PI/2);g.translate(0,0,-64);
 const pos=g.attributes.position,uv=g.attributes.uv;
 for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i),y=mountainHeight(x,z);pos.setY(i,y);uv.setXY(i,x*.135+y*.08,z*.13+y*.14);}
 g.computeVertexNormals();g.computeBoundingSphere();const m=obj(g,mat,0,0,0);m.castShadow=false;scene.add(m);
}
// Bake the source world transforms once, normalize each variant without changing the
// scanned geometry/material. Instancing keeps draw calls bounded.
const variantCache=new WeakMap();
function variant(source){
 if(variantCache.has(source))return variantCache.get(source);
 source.updateWorldMatrix(true,true);
 const meshes=[];source.traverse(o=>{if(o.isMesh&&o.geometry?.attributes.position)meshes.push(o)});
 if(!meshes.length)return [];
 const bounds=new T.Box3().setFromObject(source,true),sz=bounds.getSize(V()),ct=bounds.getCenter(V()),k=1/Math.max(sz.x,sz.y,sz.z,.001);
 const mat=new T.Matrix4().makeScale(k,k,k).multiply(new T.Matrix4().makeTranslation(-ct.x,-bounds.min.y,-ct.z));
 const result=meshes.map(o=>{const g=o.geometry.clone().applyMatrix4(mat.clone().multiply(o.matrixWorld));g.computeBoundingSphere();return {g,m:o.material};});variantCache.set(source,result);return result;
}
function instances(scene,source,placements,cast=false,materialTransform=null){
 if(!placements.length)return;
 // Large batches remain in spatial cells; the existing detail/forest callers already cell-batch.
 const spread=Math.max(...placements.map(p=>p.x))-Math.min(...placements.map(p=>p.x))+Math.max(...placements.map(p=>p.z))-Math.min(...placements.map(p=>p.z));
 if(placements.length>3&&spread>65){const cells=new Map();for(const p of placements){const key=Math.floor(p.x/24)+':'+Math.floor(p.z/24);if(!cells.has(key))cells.set(key,[]);cells.get(key).push(p);}for(const list of cells.values())instances(scene,source,list,cast,materialTransform);return;}
 for(const {g,m} of variant(source)){
  const material=materialTransform?(Array.isArray(m)?m.map(materialTransform):materialTransform(m)):m;
   const inst=new T.InstancedMesh(g,material,placements.length),d=new T.Object3D();
  inst.castShadow=cast;inst.receiveShadow=true;
  placements.forEach((p,i)=>{d.position.set(p.x,p.y,p.z);d.rotation.set(p.rx||0,p.yaw||0,p.rz||0);d.scale.set(p.sx||p.s,p.sy||p.s,p.sz||p.s);d.updateMatrix();inst.setMatrixAt(i,d.matrix);});
  inst.instanceMatrix.needsUpdate=true;inst.computeBoundingSphere();inst.userData.cell53={x:placements.reduce((a,p)=>a+p.x,0)/placements.length,z:placements.reduce((a,p)=>a+p.z,0)/placements.length,cast,triangles:(g.index?.count||g.attributes.position.count)/3};scene.add(inst);
 }
}
function groundPlacements(source,placements,burial=.12,kind='generic'){
 const parts=variant(source),points=[];
 // Select actual lower vertices, not bounding box corners; avoid floating from shifted origins.
 for(const {g} of parts){const a=g.attributes.position;for(let i=0;i<a.count;i+=Math.max(1,Math.floor(a.count/1800))){points.push(V(a.getX(i),a.getY(i),a.getZ(i)));}}
 if(!points.length)return;
 const box=new T.Box3().setFromPoints(points),d=new T.Object3D(),p=V();
 for(const item of placements){
  if(kind==='log'){
   // Flatten the principal long axis onto the ground rather than balancing on a twig.
   const size=box.getSize(V());if(size.y>size.x&&size.y>size.z)item.rz=Math.PI*.5;
   // A slight tilt follows the actual ground; the mesh is buried into the leaf litter.
  }
  d.position.set(item.x,0,item.z);d.rotation.set(item.rx||0,item.yaw||0,item.rz||0);d.scale.set(item.sx||item.s,item.sy||item.s,item.sz||item.s);d.updateMatrix();
  let ymin=Infinity;for(const q of points){p.copy(q).applyMatrix4(d.matrix);ymin=Math.min(ymin,p.y);}
  let offset=Infinity;for(const q of points){p.copy(q).applyMatrix4(d.matrix);if(p.y<=ymin+Math.max(.12,item.s*(kind==='log'?.24:.06)))offset=Math.min(offset,ground(p.x,p.z)-p.y);}
  item.y=offset-Math.max(burial,item.s*(kind==='log'?.20:kind==='tree'?.055:.04));
 }
}
function scatterScans(scene,source,count,kind){
 const root=source.children.filter(o=>o.isMesh||o.children.length);
 const variants=(root.length?root:[source]).slice(0,kind==='grass'?12:7);
 for(let j=0;j<variants.length;j++){
  const placements=[];for(let i=j;i<count;i+=variants.length){
   const z=range(-134,7),side=i%2?1:-1;
   const x=center(z)+side*range(kind==='grass'?1.35:3.5,kind==='grass'?24:32);
   // patchiness rather than evenly distributed lawn; do not block the procession.
   if(kind==='grass'&&noise2(x*.33,z*.25)<.30)continue;
   const size=kind==='grass'?range(.24,.68):kind==='moss'?range(.35,1.6):range(.45,1.25);
   placements.push({x,z,y:ground(x,z)-.025,s:size,yaw:range(0,6.28)});
  }instances(scene,variants[j],placements,false);
 }
}

// Match the median of the scans to the same warm slate as the continuous massif.
// The source images are not overwritten; local runtime material copies retain relief.
const cliffMaterialCache=new Map();
function textureCanvasCopy(t,cv){
 const out=new T.CanvasTexture(cv);
 out.colorSpace=t.colorSpace;out.flipY=t.flipY;out.mapping=t.mapping;
 out.wrapS=t.wrapS;out.wrapT=t.wrapT;out.channel=t.channel;
 out.repeat.copy(t.repeat);out.offset.copy(t.offset);out.center.copy(t.center);out.rotation=t.rotation;
 out.anisotropy=t.anisotropy;out.magFilter=t.magFilter;out.minFilter=t.minFilter;
 out.needsUpdate=true;return out;
}
function cliffMaterial(m){
 if(cliffMaterialCache.has(m.uuid))return cliffMaterialCache.get(m.uuid);
 const n=m.clone();n.color.set(0xffffff);n.metalness=0;n.roughness=.94;n.envMapIntensity=.60;
 n.aoMapIntensity=.55;
 if(n.normalScale)n.normalScale.set(.95,.95);
 const t=m.map,im=t?.image;
 if(im&&im.width&&im.height){
   const cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;
   const ctx=cv.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0);
   const img=ctx.getImageData(0,0,cv.width,cv.height),p=img.data,hist=new Uint32Array(256);
   let count=0;
   for(let i=0;i<p.length;i+=4){const y=Math.round(.2126*p[i]+.7152*p[i+1]+.0722*p[i+2]);if(y>5){hist[y]++;count++;}}
   let median=99,sum=0;
   if(count)for(let i=0;i<256;i++){sum+=hist[i];if(sum>=count*.5){median=i;break;}}
   const target=[99,94,87];
   for(let i=0;i<p.length;i+=4){
     const y=.2126*p[i]+.7152*p[i+1]+.0722*p[i+2];
     for(let c=0;c<3;c++)p[i+c]=T.MathUtils.clamp(target[c]+(y-median)*1.05+(p[i+c]-y)*.14,22,190);
   }
   ctx.putImageData(img,0,0);n.map=textureCanvasCopy(t,cv);
 }
 cliffMaterialCache.set(m.uuid,n);return n;
}

function scannedMountains(scene,assets){
 // Anchor each scan using its normalized footprint. Sample the ground beneath
 // the whole lower perimeter, then bury the base so open scan undersides are invisible.
 function anchored(source,placements,burial,harmonize=false){
  const parts=variant(source),bounds=new T.Box3();
  for(const {g} of parts){g.computeBoundingBox();bounds.union(g.boundingBox);g.dispose();}
  if(bounds.isEmpty())return;
  const d=new T.Object3D(),pt=V();
  for(const p of placements){
   d.position.set(p.x,0,p.z);d.rotation.set(0,p.yaw||0,0);d.scale.set(p.sx||p.s,p.sy||p.s,p.sz||p.s);d.updateMatrix();
   let low=Infinity;
   for(let ix=0;ix<=4;ix++)for(let iz=0;iz<=4;iz++){
    pt.set(T.MathUtils.lerp(bounds.min.x,bounds.max.x,ix/4),0,T.MathUtils.lerp(bounds.min.z,bounds.max.z,iz/4)).applyMatrix4(d.matrix);
    low=Math.min(low,Math.max(ground(pt.x,pt.z),mountainHeight(pt.x,pt.z)));
   }
   p.y=low-burial(p); // no random altitude or unsupported tilted base
  }
  instances(scene,source,placements,false,harmonize?cliffMaterial:null);
 }
 for(let k=0;k<assets.length;k++){
  const name=assets[k][0],source=assets[k][1].scene,placements=[];
  if(k<4){
   // Massive cliffs at the mountain FOOT, never pasted at arbitrary heights.
   // The back of each scan overlaps the continuous massif.
   for(let i=0;i<4;i++){
    const side=i%2?-1:1,z=-16-k*8-Math.floor(i/2)*66+range(-3,3),x=side*(mountainEdge(z,side)+range(1.5,6));
    const size=range(24,33);placements.push({x,z,s:size,sy:size*range(1.03,1.18),yaw:side===1?-Math.PI/2:Math.PI/2});
   }
   // Rear cliffs are grounded before the rising rear wall.
   const size=range(23,31);placements.push({x:-33+k*22,z:-151-range(0,4),s:size,yaw:range(-.5,.5)});
   anchored(source,placements,p=>Math.max(2.0,p.s*.15),true);
  }else if(k<9){
   for(let i=0;i<4;i++){const z=-10-i*34+range(-5,5),side=i%2?-1:1,x=side*(mountainEdge(z,side)-range(1,7)),size=range(7,13);placements.push({x,z,s:size,yaw:range(0,6.28)});}
   anchored(source,placements,p=>Math.max(.6,p.s*.19),true);
  }else{
   for(let i=0;i<(mobile()?12:20);i++){const z=range(-132,6),x=center(z)+(i%2?-1:1)*range(17,35);placements.push({x,z,s:range(.3,2.0),yaw:range(0,6.28)});}
   anchored(source,placements,p=>Math.max(.08,p.s*.16));
  }
 }
}
function scannedTrees(scene,source){
 const candidates=[];source.traverse(o=>{if(/_LOD1$/.test(o.name)&&!o.isMesh)candidates.push(o)});
 for(let j=0;j<Math.min(candidates.length,9);j++){
  const placements=[];for(let i=0;i<8;i++){const x=(i%2?-1:1)*range(24,36),z=range(-151,5);placements.push({x,z,y:ground(x,z)-.15,s:range(3.8,8.5),yaw:range(0,6.28)});}
  instances(scene,candidates[j],placements,false);
 }
}
function waterfall(scene){
 const cv=document.createElement('canvas');cv.width=64;cv.height=256;let ctx=cv.getContext('2d');
 let grad=ctx.createLinearGradient(0,0,64,0);grad.addColorStop(0,'rgba(200,225,228,0)');grad.addColorStop(.25,'rgba(226,238,237,.68)');grad.addColorStop(.5,'rgba(246,248,244,.92)');grad.addColorStop(.8,'rgba(189,212,218,.5)');grad.addColorStop(1,'rgba(200,225,228,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,64,256);
 for(let i=0;i<350;i++){ctx.fillStyle=`rgba(255,255,255,${range(.05,.4)})`;ctx.fillRect(range(0,64),range(0,256),range(.5,2),range(5,45));}
 let tex=new T.CanvasTexture(cv);tex.wrapT=T.RepeatWrapping;tex.repeat.y=2;
 let mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:.84});
 const x=2,zTop=-174,zBottom=-146,top=mountainHeight(x,zTop)+.15,bottom=ground(x,zBottom)+.2;
 let geo=new T.PlaneGeometry(3.2,1,4,40),p=geo.attributes.position;
 for(let i=0;i<p.count;i++){const u=p.getX(i),t=p.getY(i)+.5,z=T.MathUtils.lerp(zBottom,zTop,t),y=Math.max(T.MathUtils.lerp(bottom,top,t),mountainHeight(x+u,z)+.20);p.setXYZ(i,x+u,y,z+.6);}
 geo.computeVertexNormals();const fall=new T.Mesh(geo,mat);scene.add(fall);return tex;
}
// Preserve the original scale/wing luminance range; never lift black to a
// fixed gray floor. A smooth shoulder brightens Andarna without washing out
// the shadows, and copper receives only a modest exposure lift.
function dragonValue(lum,mode){
 const l=Math.max(0,Math.min(1,lum/255));
 if(mode==='gold')return Math.round(255*(1-Math.pow(1-l,2.0)));
 if(mode==='copper')return Math.round(255*(1-Math.pow(1-l,1.28)));
 return Math.round(Math.max(0,Math.min(255,(lum*1.22-128)*1.06+128)));
}
function dragonPixel(r,g,b,mode){
 const lum=.2126*r+.7152*g+.0722*b,v=dragonValue(lum,mode);
 const l=lum/255;
 // Retain a little of the original chromatic detail. Dark crevices are
 // cooler; highlights become warmer, not uniformly painted.
 const sat=mode==='gold'?.16:.20;
 const clamp=x=>Math.round(Math.max(0,Math.min(255,x)));
 return [clamp(v*(.91+.09*l)+sat*(r-lum)),
         clamp(v*(.95+.05*l)+sat*(g-lum)),
         clamp(v+sat*(b-lum))];
}
function grayTexture(t,mode='neutral'){
 if(!t||!t.image)return t;const im=t.image;
 const cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;
 const c=cv.getContext('2d');
 if(mode==='neutral'){c.filter='grayscale(1) brightness(1.22) contrast(1.06)';c.drawImage(im,0,0);}
 else{
  c.drawImage(im,0,0);const image=c.getImageData(0,0,cv.width,cv.height),p=image.data;
  for(let i=0;i<p.length;i+=4){const rgb=dragonPixel(p[i],p[i+1],p[i+2],mode);p[i]=rgb[0];p[i+1]=rgb[1];p[i+2]=rgb[2];}
  c.putImageData(image,0,0);
 }
 return textureCanvasCopy(t,cv);
}
// Los dos GLB se cargan una sola vez. Los clones comparten geometría y texturas.
const poseCache=new Map(), materialCache=new Map();
const BROWN_TINTS=[0x795039,0x916d50,0x654837];
const ORANGE_TINTS=[0xc67a43,0xc98552,0xbc703c];
const ANDARNA_TINT=0xe4bd70;
const copperTints=new Set(ORANGE_TINTS);
const ADULT_PALETTES=[
 [0xc45b43,0xa94735,0xc65c3d], // red
 [0x73985b,0x467a51,0x809967], // green
 [0x587cad,0x40689a,0x738eae], // blue
 BROWN_TINTS,ORANGE_TINTS
];
// Each rank has exactly two of each adult color. Across both sides every
// longitudinal row includes all five colors, without repeating blocks.
function adultColor(row,rank,side){
 const rowOrder=[0,2,4,1,3,1,4,0,3,2];
 const rankOffset=side===-1?[0,2,4]:[1,3,0];
 const group=(rowOrder[row]+rankOffset[rank])%5;
 const variant=(row+rank*2+(side===1?1:0))%3;
 return ADULT_PALETTES[group][variant];
}
function dragonMaterial(m,mesh,tint){
 const key=m.uuid+':'+tint+':'+mesh.name;
 if(materialCache.has(key))return materialCache.get(key);
 const n=m.clone(), name=(mesh.name+' '+m.name+' '+mesh.geometry?.name).toLowerCase();
 // El modelo europeo separa dientes y ojos en Material.001/.002/.003.
 if(!/teeth|eye|material\.00[123]/i.test(name)){
  const original=m.map;
  const mode=tint===ANDARNA_TINT?'gold':copperTints.has(tint)?'copper':'neutral';
  if(original){const key='dragonValue424_'+mode;if(!original.userData[key])original.userData[key]=grayTexture(original,mode);n.map=original.userData[key];}
  n.color.set(tint);n.roughness=T.MathUtils.clamp(n.roughness||.57,.43,.72);n.metalness=Math.min(.08,n.metalness||0);n.envMapIntensity=.75;if(n.normalScale)n.normalScale.set(1.15,1.15);
  if(mode==='gold'){n.roughness=.60;n.metalness=.04;n.envMapIntensity=.72;}
  if(mode==='copper'){n.roughness=.66;n.metalness=0;n.envMapIntensity=.65;}
  if('transmission' in n)n.transmission=0;if('clearcoat' in n){n.clearcoat=mode==='neutral'?.14:.06;n.clearcoatRoughness=.56;}
  if('emissiveIntensity'in n)n.emissiveIntensity=mode==='neutral'?.015:0;
 }
 materialCache.set(key,n);return n;
}
function cleanDragon(dragon){
 let trash=[];dragon.traverse(o=>{if(o.isLight||o.isCamera||(o.isMesh&&(/plane/i.test(o.name)||/plane/i.test(o.geometry?.name||''))))trash.push(o)});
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
 // The exact same stationary sample is used for the baked mesh and the live skeleton.
 // Mountain's montage is never played; sample a quadrupedal resting pose at 8 s.
 let clip=kind==='eu'?data.animations.find(c=>c.name===(sit?'Idle Sit':'Idle Stand')):data.animations[0];
 const poseTime=clip?Math.max(0,Math.min(clip.duration-.001,kind==='mountain'?8:clip.duration*.17)):0;
 const mixer=new T.AnimationMixer(dragon);
 if(clip){mixer.clipAction(clip).play();mixer.setTime(poseTime);}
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
  // Preserve the wing membranes and avoid holes from vertex clustering.
   const simplified=geo;
  const m=new T.Mesh(simplified,o.material);m.name=o.name;m.matrix.copy(o.matrixWorld);m.matrixAutoUpdate=false;m.receiveShadow=true;m.castShadow=false;still.add(m);
 });
 let head=null;dragon.traverse(o=>{if(o.isBone&&(/DEF-neck\.?004_|^head_022$|MountainDragon.*Head_010/.test(o.name)))head=o;});
  const headHeight=head?head.getWorldPosition(V()).y-box.min.y:null;
  const headDir=head?head.getWorldPosition(V()).sub(ct):V(0,0,1);const result={clip,poseTime,ct,sz,minY:box.min.y,still,headHeight,forwardYaw:-Math.atan2(headDir.x,headDir.z)};poseCache.set(key,result);return result;
}
function normalizedDragon(data,kind,tint,height,x,z,yaw,sit,headTarget=null){
 const p=poseTemplate(data,kind,sit),dragon=cleanDragon(clone(data.scene));
 dragon.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;o.frustumCulled=false;
 const alter=m=>dragonMaterial(m,o,tint);o.material=Array.isArray(o.material)?o.material.map(alter):alter(o.material);}});
 const mix=new T.AnimationMixer(dragon),clip=p.clip;
 if(clip){mix.clipAction(clip).play();mix.setTime(p.poseTime);}
 const basePose=new Map(),baseTransforms=new Map();dragon.traverse(o=>{baseTransforms.set(o,{p:o.position.clone(),q:o.quaternion.clone(),s:o.scale.clone()});if(o.isBone)basePose.set(o.name,o.quaternion.clone());});
 mix.stopAllAction();for(const [o,a] of baseTransforms){o.position.copy(a.p);o.quaternion.copy(a.q);o.scale.copy(a.s);}
 const loops=kind==='mountain'?[restClip51(clip,71,77,basePose,'Mountain idle'),restClip51(clip,68,70,basePose,'Mountain observe')]:[restClip51(clip,0,clip.duration,basePose,'European idle')];
 const actions=loops.filter(Boolean).map(c=>mix.clipAction(c));let restAction=actions[0];if(restAction){restAction.play();restAction.setEffectiveTimeScale(.68);restAction.time=restAction.getClip().duration*((Math.abs(x*.37+z*.13))%1)*.75;}
 function animateRest(dt,time,phase){if(!restAction)return;const next=actions.length>1&&phase!==1&&Math.sin(time*.12+phaseOffset)>.82?actions[1]:actions[0];if(next!==restAction){next.reset().play();next.setEffectiveTimeScale(.68);restAction.crossFadeTo(next,.9,false);restAction=next;}mix.update(dt);}
 const phaseOffset=Math.abs(x*.37+z*.13);
 // Every leg and the root stay fixed. Only a tiny bounded head/neck rotation is allowed.
 const headBones=[],wingBones=[],restBones=[],eyeBones=[];dragon.traverse(o=>{
   if(o.isBone&&/(tail|spine|chest|neck|wing_base)/i.test(o.name))restBones.push({bone:o,base:o.quaternion.clone(),tail:/tail/i.test(o.name),wing:/wing_base/i.test(o.name),side:/[._]L[._]/i.test(o.name)?1:-1});
   if(o.isBone&&/DEF-eye\.[LR]_/i.test(o.name))eyeBones.push({bone:o,base:o.quaternion.clone()});
   if(o.isBone&&/DEF-Wing_Base\.[LR]_/.test(o.name))wingBones.push({bone:o,base:o.quaternion.clone(),side:o.name.includes(".L_")?1:-1});
   if(o.isBone&&(/DEF-neck\.?003_|DEF-neck\.?004_|^head_022$|MountainDragon.*(?:Neck3_09|Head_010)/.test(o.name)))headBones.push({bone:o,base:o.quaternion.clone()});
 });
 const still=p.still.clone(true);
 still.traverse(o=>{if(o.isMesh){const alter=m=>dragonMaterial(m,o,tint);o.material=Array.isArray(o.material)?o.material.map(alter):alter(o.material);}});
 const inner=new T.Group();inner.add(dragon,still);inner.position.set(-p.ct.x,-p.minY,-p.ct.z);
 const outer=new T.Group();outer.add(inner);
 const scale=(headTarget&&p.headHeight>0)?headTarget/p.headHeight:height/Math.max(p.sz.y,.001);
 outer.scale.setScalar(scale);outer.rotation.y=yaw;
 const halfWidth=(Math.abs(Math.cos(yaw))*p.sz.x+Math.abs(Math.sin(yaw))*p.sz.z)*scale*.5;
 const halfDepth=(Math.abs(Math.sin(yaw))*p.sz.x+Math.abs(Math.cos(yaw))*p.sz.z)*scale*.5;
 outer.position.set(x,ground(x,z),z);still.visible=true;dragon.visible=false;
 return {outer,dragon,still,mix,z,clip,animateRest,restClips:loops.filter(Boolean).map(c=>({name:c.name,duration:c.duration,tracks:c.tracks.length})),headBones,wingBones,restBones,eyeBones,halfWidth,halfDepth,height:p.sz.y*scale,headHeight:p.headHeight===null?null:p.headHeight*scale,animated:false,shadow:false,phase:range(0,6.28)};
}
const neckAxis=V(1,0,0),neckQ=new T.Quaternion();
function dragonDetail(d,camZ,dt,time){
 const dz=camZ-d.z,dx=d.outer.position.x-center(camZ),dist=Math.hypot(dx,dz);
 const visible=dz>=-Math.max(14,d.halfDepth+6)&&dz<(mobile()?126:150);
 d.outer.visible=visible;if(d.contact)d.contact.visible=visible;if(!visible)return;
 const limit=mobile()?25:35,animated=!!d.clip&&(d.tailUpdate?dist<55:dist<(d.animated?limit+3:limit));
 if(animated!==d.animated){d.animated=animated;d.dragon.visible=animated;d.still.visible=!animated;if(d.fan)d.fan.visible=animated;}
 const shadow=dist<(mobile()?27:37);
 if(d.shadow!==shadow){d.shadow=shadow;d.dragon.traverse(o=>{if(o.isMesh)o.castShadow=shadow});d.still.traverse(o=>{if(o.isMesh)o.castShadow=shadow});}
 if(animated){
  // A slow, smooth nod of at most ~2 degrees; nothing translates or walks.
  const envelope=1-smooth(limit-8,limit,dist),angle=-.035*(.5+.5*Math.sin(time*.48+d.phase))*envelope;
  for(const b of d.headBones)b.bone.quaternion.copy(b.base).multiply(neckQ.setFromAxisAngle(neckAxis,angle/Math.max(1,d.headBones.length)));
  if(d.tailUpdate){d.outer.updateMatrixWorld(true);d.tailUpdate();}
 }
}

// Cadets use actual textured skinned meshes. Motion is retargeted by world-space
// bone directions, avoiding direct quaternion copying between unrelated rigs.
let uniformWeave;
const femaleNames={Hips:'Hips',Spine:'Spine',Spine1:'Spine1',Spine2:'Spine2',Neck:'Neck',Head:'Head'};
const maleNames={NeckBase:'CC_Base_NeckTwist01',Hips:'CC_Base_Hip',Spine:'CC_Base_Waist',Spine1:'CC_Base_Spine01',Spine2:'CC_Base_Spine02',Neck:'CC_Base_NeckTwist02',Head:'CC_Base_Head'};
for(const [side,short] of [['Left','L'],['Right','R']]){
 for(const [a,b] of Object.entries({Shoulder:'Clavicle',Arm:'Upperarm',ForeArm:'Forearm',Hand:'Hand',UpLeg:'Thigh',Leg:'Calf',Foot:'Foot',ToeBase:'ToeBase'})){
  femaleNames[side+a]=side+a;maleNames[side+a]='CC_Base_'+short+'_'+b;
 }
}
function boneMap(root,names){
 const map={};root.traverse(o=>{if(!o.isBone)return;const n=o.name.replace(/_\d+$/,'').replace(/^.*mixamorig:?/i,'');
 for(const [k,v] of Object.entries(names))if(n.toLowerCase()===v.toLowerCase())map[k]=o;});
 return map;
}
function blackUniform(tex,atlas=false){
 if(!tex?.image)return tex;const im=tex.image,cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;const c=cv.getContext('2d');c.drawImage(im,0,0);
 const data=c.getImageData(0,0,cv.width,cv.height),a=data.data;
 for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++){
  const u=x/cv.width,v=y/cv.height;
  const i=(y*cv.width+x)*4,l=.2126*a[i]+.7152*a[i+1]+.0722*a[i+2];
  if(atlas&&!uniformPixel(u,v))continue;
  const val=Math.min(118,10+l*.62);a[i]=val*.96;a[i+1]=val*.98;a[i+2]=val;
 }c.putImageData(data,0,0);const out=new T.CanvasTexture(cv);out.flipY=tex.flipY;out.colorSpace=T.SRGBColorSpace;out.wrapS=tex.wrapS;out.wrapT=tex.wrapT;out.anisotropy=4;return out;
}
const clothingCache=new Map();
function cadet(scene,source,donorSource,index,talkSource,isFemale,idleSource=null){
 const rig=clone(source.scene),parent=new T.Group(),model=new T.Group();parent.add(model);model.add(rig);scene.add(parent);
 rig.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;
 const change=m=>{
  if(clothingCache.has(m.uuid))return clothingCache.get(m.uuid);
  const n=m.clone(),cloth=isFemale||/outfit|footwear|armor/i.test(m.name);
  if(cloth&&n.map)n.map=blackUniform(n.map,isFemale);
  n.roughness=cloth?.78:.65;n.metalness=0;n.envMapIntensity=.60;clothingCache.set(m.uuid,n);return n;};
 o.material=Array.isArray(o.material)?o.material.map(change):change(o.material);}});
 rig.updateMatrixWorld(true);rig.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.update()});
 const box=new T.Box3().setFromObject(rig,true),size=box.getSize(V());
 const targetHeight=(isFemale?1.69:1.82)+[.02,-.03,.05,0,-.02,.04][index];
 const k=targetHeight/Math.max(size.y,.01);model.scale.setScalar(k);model.position.set(-box.getCenter(V()).x*k,-box.min.y*k,0);model.rotation.y=Math.PI;
 const bones=boneMap(rig,isFemale?femaleNames:maleNames);
 const rest=new Map();for(const o of Object.values(bones))rest.set(o,o.quaternion.clone());
 // Bind-pose world head orientation relative to the actor root. Stabilize the head independently of inherited neck rotation.
 parent.updateMatrixWorld(true);const headRest=bones.Head?.getWorldQuaternion(new T.Quaternion()),headUp=V(0,1,0),eyeBones=[];
 rig.traverse(o=>{if(o.isBone&&/^(LeftEye|RightEye|CC_Base_[LR]_Eye)_\d+$/i.test(o.name))eyeBones.push(o);});
 const eyes=()=>eyeBones.length?eyeBones.reduce((v,b)=>v.add(b.getWorldPosition(V())),V()).multiplyScalar(1/eyeBones.length):bones.Head?.getWorldPosition(V()).add(V(0,.10,0))||parent.position.clone().add(V(0,1.62,0));
 const headForwardLocal=headRest?eyes().sub(bones.Head.getWorldPosition(V())).setY(0).normalize().applyQuaternion(headRest.clone().invert()):V(0,0,1);
 if(headForwardLocal.lengthSq()<.5)headForwardLocal.set(0,0,1);
 const donor=clone(donorSource),donorRoot=new T.Group();donorRoot.rotation.y=Math.PI;donorRoot.add(donor);
 const donorBones={};donor.traverse(o=>{if(o.isBone)donorBones[o.name.replace(/^.*mixamorig:?/i,'')]=o;});
 const mix=new T.AnimationMixer(donor);const walk=donorSource.animations[0]?.clone();
 let wa=null,ta=null,ia=null;if(walk){walk.tracks=walk.tracks.filter(t=>!/hips\.position$/i.test(t.name));wa=mix.clipAction(walk).play();wa.time=(index*.19)%walk.duration;wa.setEffectiveTimeScale(1+index*.012);}
 if(talkSource?.animations?.length){const talk=talkSource.animations[0].clone();talk.tracks=talk.tracks.filter(t=>/Spine|Neck|Head|Shoulder|Arm|Hand/i.test(t.name)&&/\.quaternion$/i.test(t.name)&&!/UpLeg/i.test(t.name));if(talk.tracks.length){ta=mix.clipAction(talk).play();ta.setEffectiveWeight(0);}}
 if(idleSource?.animations?.length){const id=idleSource.animations[0].clone();id.tracks=id.tracks.filter(t=>!/hips\.position$/i.test(t.name));ia=mix.clipAction(id).play();ia.setEffectiveWeight(0);}
 const pairs=[['Spine','Spine1'],['Spine1','Spine2'],...(bones.NeckBase?[['Spine2','NeckBase'],['NeckBase','Neck']]:[['Spine2','Neck']]),['Neck','Head']];
 for(const side of ['Left','Right'])for(const [a,b] of [['Shoulder','Arm'],['Arm','ForeArm'],['ForeArm','Hand'],['UpLeg','Leg'],['Leg','Foot'],['Foot','ToeBase']])pairs.push([side+a,side+b]);
 const va=V(),vb=V(),dir=V(),target=V(),q=new T.Quaternion(),pq=new T.Quaternion();
 const windows=index===0?[[6.9,12.8],[24,29.4],[47,52.3],[67.7,70]]:index===1?[[18.4,24],[35.5,41],[57.5,62.2]]:[];
 let walkBlend=0,talkBlend=0,wasTalking=false;
 function update(dt,t,walking=true,talking=false,route=null){
  const blend=1-Math.exp(-Math.max(0,dt)*9);walkBlend+=(Number(walking)-walkBlend)*blend;talkBlend+=(Number(talking)-talkBlend)*blend;wa?.setEffectiveWeight(walkBlend);ia?.setEffectiveWeight(1-walkBlend);
  if(route&&wa)wa.setEffectiveTimeScale(Math.max(.1,route.speed/1.28));
  const z=-SPEED*t-4.45-index*2.13+.055*Math.sin(t*.7+index);
  const phase=t*2*Math.PI*1.75+index*.75;
  if(route){parent.position.set(route.x,renderedGround(route.x,route.z),route.z);parent.rotation.y=route.yaw;}
  else parent.position.set(center(z)+.045*Math.sin(phase*.5),ground(center(z),z)+.016*Math.cos(phase),z);
  let activity=0;for(const [a,b] of windows)activity=Math.max(activity,smooth(a,a+.7,t)*(1-smooth(b-.8,b,t)));
  if(ta){if(talking&&!wasTalking){ta.time=(index*.67+(route?.talkOffset||0))%ta.getClip().duration;}ta.setEffectiveWeight(talkBlend*.94);}wasTalking=talking;mix.update(dt);donorRoot.rotation.y=Math.PI+parent.rotation.y;donorRoot.updateMatrixWorld(true);
  for(const [b,r] of rest)b.quaternion.copy(r);parent.updateMatrixWorld(true);
  for(const [a,b] of pairs){
   const joint=bones[a],child=bones[b],dj=donorBones[a],dc=donorBones[b];if(!joint||!child)continue;
   joint.getWorldPosition(va);child.getWorldPosition(vb);dir.subVectors(vb,va).normalize();
   if(dj&&dc){dj.getWorldPosition(va);dc.getWorldPosition(vb);target.subVectors(vb,va).normalize();}else if(a==='NeckBase'||a==='Spine2')target.set(0,1,0);else continue;
   if(dir.lengthSq()<.5||target.lengthSq()<.5)continue;
   if(/^(Spine|Spine1|Spine2|NeckBase|Neck)$/.test(a)){const vertical=V(0,1,0);target.lerp(vertical, a==='Neck'?.97:.94).normalize();}
   q.setFromUnitVectors(dir,target);joint.parent.getWorldQuaternion(pq);q.premultiply(pq.clone().invert()).multiply(pq);joint.quaternion.premultiply(q);joint.updateWorldMatrix(false,true);
  }
  if(bones.Head&&headRest){const desired=new T.Quaternion().setFromAxisAngle(headUp,parent.rotation.y).multiply(headRest);const front=headForwardLocal.clone().applyQuaternion(desired).normalize();if(route?.eyeTarget&&!walking){const want=route.eyeTarget.clone().sub(eyes()).normalize();if(want.lengthSq()>.5){const turn=new T.Quaternion().setFromUnitVectors(front,want);const angle=turn.angleTo(new T.Quaternion());if(angle>.75)turn.slerp(new T.Quaternion(),1-.75/angle);desired.premultiply(turn);}}bones.Head.quaternion.copy(bones.Head.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(desired));bones.Head.updateWorldMatrix(false,true);}
 }
 function posture(){const head=bones.Head,spine=bones.Spine,neck=bones.NeckBase||bones.Neck;const q=head?.getWorldQuaternion(new T.Quaternion()),front=q?headForwardLocal.clone().applyQuaternion(q):V(0,0,1),torso=spine&&neck?neck.getWorldPosition(V()).sub(spine.getWorldPosition(V())).normalize():V(0,1,0);return {headPitch:T.MathUtils.radToDeg(Math.asin(T.MathUtils.clamp(front.y,-1,1))),torsoTilt:T.MathUtils.radToDeg(Math.acos(T.MathUtils.clamp(torso.y,-1,1)))};}
 update(0,0);return {update,parent,posture,eyes};
}
const SUN_DIR=V(-.53,.49,-.68).normalize();
export function atmosphericSky(scene){
 const cloudTex=tl.load(BASE+'sky-v40.jpg');cloudTex.colorSpace=T.SRGBColorSpace;cloudTex.wrapS=T.RepeatWrapping;cloudTex.wrapT=T.ClampToEdgeWrapping;
 const material=new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,depthTest:false,toneMapped:false,
  uniforms:{clock:{value:0},sunDir:{value:SUN_DIR},cloudTex:{value:cloudTex},hdrSky:{value:cloudTex},hasHDR:{value:0}},
  vertexShader:`varying vec3 vDirection;
  void main(){vDirection=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader:`
   varying vec3 vDirection;uniform float clock;uniform vec3 sunDir;uniform sampler2D cloudTex;uniform sampler2D hdrSky;uniform float hasHDR;
   void main(){
    vec3 d=normalize(vDirection);
    float az=atan(d.x,-d.z);
    float u=fract((az-.278)/6.2831853+.5+clock*.000013);
    float v=.5+asin(clamp(d.y,-1.,1.))/3.14159265;
    float seamWidth=.012; vec3 col=texture2D(cloudTex,vec2(u,v)).rgb; float edge=min(u,1.-u); vec3 seam=mix(texture2D(cloudTex,vec2(seamWidth,v)).rgb,texture2D(cloudTex,vec2(1.-seamWidth,v)).rgb,.5); col=mix(seam,col,smoothstep(0.,seamWidth,edge));
    // Blend the stretched horizon into a direction-continuous aerial haze, also soften polar pinch.
    col=mix(col,vec3(.49,.57,.58),.30*smoothstep(.93,1.,d.y));
    vec3 haze=mix(vec3(.49,.57,.58),vec3(.64,.67,.65),.22*max(0.,dot(d,sunDir)));
    col=mix(col,haze,.58*(1.-smoothstep(-.12,.075,d.y))); col=mix(col,vec3(.22,.34,.50),.035*smoothstep(.10,.85,d.y));
    float mu=max(dot(d,sunDir),0.);
    // Soft directional glare and a few tapered shafts in the cloud haze, not screen-wide bloom.
    vec3 side=normalize(cross(sunDir,vec3(0.,1.,0.)));
    vec3 up=cross(side,sunDir);
    float sx=dot(d,side),sy=dot(d,up);
    float a=atan(sx,-sy);
    float beam=pow(max(0.,cos(a*17.+.8)),18.)*.65+pow(max(0.,cos(a*9.-1.3)),28.)*.35;
    float reach=smoothstep(.01,.08,-sy)*(1.-smoothstep(.18,.65,-sy));
    float glow=.24*pow(mu,52.)+.16*beam*reach*pow(mu,5.);
    col+=vec3(1.,.79,.46)*glow*.28;
    vec3 hdr=texture2D(hdrSky,vec2(fract(atan(d.z,d.x)/6.2831853+.5),v)).rgb;hdr=hdr/(hdr+vec3(1.15));col=mix(col,hdr,0.0);
    float disk=smoothstep(.99986,.99997,mu);
    col=mix(col,vec3(1.,.93,.72),disk*.12);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
 });
 const sky=new T.Mesh(new T.SphereGeometry(400,64,32),material);sky.frustumCulled=false;sky.renderOrder=-1000;scene.add(sky);return sky;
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


const A=new URL('../assets/private/v43/',import.meta.url).href;
const manager=new T.LoadingManager();
manager.setURLModifier(url=>{
 const n=url.split(/[\\/]/).pop();
 if(/^M_(Body|Details|Head|Wings)_(BaseColor|Normal|Roughness|Metallic)\.png$/i.test(n))return A+n.replace(/\.png$/i,'.jpg');
 if(/^M_.*_Emission\.png$/i.test(n))return A+'black.png';
 return url;
});
const fbx=new FBXLoader(manager), textures=new T.TextureLoader();
const ftex=(n,srgb=true)=>{const t=textures.load(A+n);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=4;return t;};
function assetTex(name,srgb=true){const t=tl.load(B44+name);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;}
function clearingDetails462(scene,crowd=null){
 // Separate deterministic stream: never changes placement of existing residents or trees.
 let seed=462;const rnd=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);const dummy=new T.Object3D();
 const leaf=new T.PlaneGeometry(1,1);leaf.rotateX(-Math.PI/2);
 const twig=new T.CylinderGeometry(.045,.07,1,5);twig.rotateZ(Math.PI/2);
 const defs=[[leaf,0xa46b32,850,.09,.21],[new T.IcosahedronGeometry(1,0),0x8b8270,260,.04,.13],[twig,0x5b3d28,85,.18,.65]];
 for(const [geo,col,n,lo,hi] of defs){const m=new T.InstancedMesh(geo,new T.MeshStandardMaterial({color:col,roughness:1,side:T.DoubleSide}),n);let count=0;for(let a=0;a<n*6&&count<n;a++){const x=-25+rnd()*58,z=-139+rnd()*53;if(!valleyClear(x,z,.6)||waterMask(x,z,.35)||ridgeHeight(x,z)>1.2||!vegetationSafe49(crowd,x,z,.55)||(approachClear(x,z,1)&&Math.abs(x-4)<4.0))continue;const size=lo+(hi-lo)*rnd();dummy.position.set(x,renderedGround(x,z)+(geo===leaf?.012:geo===twig?.018:size*.18),z);dummy.rotation.set(0,rnd()*Math.PI*2,0);dummy.scale.set(size,geo===leaf?1:geo===twig?size*.40:size*.45,size*(geo===leaf?.55:1));dummy.updateMatrix();m.setMatrixAt(count,dummy.matrix);m.setColorAt(count,new T.Color().setScalar(.65+rnd()*.45));count++;}m.count=count;m.receiveShadow=true;m.castShadow=false;m.computeBoundingSphere();scene.add(m);}
}
// v48: one physical terrain mesh, with coherent albedo / tangent normal / roughness masks.
// Each RGBA normal texture also stores roughness in alpha, conserving GPU samplers.
// v57: project the actual normalized tree crown into the same XZ coordinates as its instance.
export function crownShape57(source){
 let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity;
 const parts=variant(source);
 for(const {g,m} of parts){
  const a=g.attributes.position;
  const mats=Array.isArray(m)?m:[m];
  const leafy=mats.some(q=>q?.alphaTest>0.2);
  for(let i=0;i<a.count;i++){
   if(!leafy&&a.getY(i)<.34)continue;
   minX=Math.min(minX,a.getX(i));maxX=Math.max(maxX,a.getX(i));
   minZ=Math.min(minZ,a.getZ(i));maxZ=Math.max(maxZ,a.getZ(i));
  }
 }
 if(!Number.isFinite(minX))return {cx:0,cz:0,rx:.23,rz:.23};
 return {cx:(minX+maxX)*.5,cz:(minZ+maxZ)*.5,rx:Math.max(.08,(maxX-minX)*.5),rz:Math.max(.08,(maxZ-minZ)*.5)};
}
export function crownCoverage57(treePoints){
 const grid=new Map(),step=16;
 for(const tr of treePoints){
  if(tr.kind!=='tree'&&!tr.crown57)continue;
  const c=tr.crown57||{x:tr.x,z:tr.z,rx:3.8,rz:3.8,yaw:0};
  const reach=Math.max(c.rx,c.rz)*1.35+2.2;
  for(let ix=Math.floor((c.x-reach)/step);ix<=Math.floor((c.x+reach)/step);ix++)
   for(let iz=Math.floor((c.z-reach)/step);iz<=Math.floor((c.z+reach)/step);iz++){
    const k=ix+','+iz;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(c);
   }
 }
 return (x,z)=>{
  let uncovered=1;
  const edge=.84+.30*noise2(x*.63+17,z*.63-9);
  for(const c of grid.get(Math.floor(x/step)+','+Math.floor(z/step))||[]){
   const dx=x-c.x,dz=z-c.z,cs=Math.cos(c.yaw),sn=Math.sin(c.yaw);
   const q=Math.hypot((cs*dx-sn*dz)/Math.max(1,c.rx),(sn*dx+cs*dz)/Math.max(1,c.rz));
   const leaf=(1-smooth(.72,1.30,q/edge))*.97;
   uncovered*=1-leaf;
  }
  return 1-uncovered;
 };
}
export function forestGround(scene,treePoints){
 const packed=name=>{const t=tl.load(new URL(`../assets/private/v48/${name}-normal-rough.png`,import.meta.url).href);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.NoColorSpace;t.anisotropy=4;return t;};
 const a=ftex('floor-BaseColor.jpg'),n=packed('leaf');a.wrapS=a.wrapT=T.RepeatWrapping;
 const mat=new T.MeshStandardMaterial({map:a,normalMap:n,roughness:.98,metalness:0,color:0xffffff,vertexColors:true});mat.normalScale.set(.92,.92);
 // Single indexed landscape: no overlapping near-mountain sheet or distant ring.
 const xs=terrainAxis51(terrainAxis(-115,345,160,185,0),-73,73),zs=terrainAxis51(terrainAxis(-207,432,175,221,0),-148,35),W=xs.length,H=zs.length;
 const positions=new Float32Array(W*H*3),uvs=new Float32Array(W*H*2),indices=new Uint32Array((W-1)*(H-1)*6);let ix=0;
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i;positions[k*3]=xs[i];positions[k*3+2]=zs[j];if(i<W-1&&j<H-1){indices.set([k,k+W,k+1,k+W,k+W+1,k+1],ix);ix+=6;}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(positions,3));g.setAttribute('uv',new T.BufferAttribute(uvs,2));g.setIndex(new T.BufferAttribute(indices,1));
 g.userData.v50Unified=true;
 const p=g.attributes.position,uv=g.attributes.uv,colors=new Float32Array(p.count*3),land=new Float32Array(p.count*4),grassMask=new Float32Array(p.count),rockMossMask=new Float32Array(p.count),mountainMask58=new Float32Array(p.count),col=new T.Color();
 const canopy57=crownCoverage57(treePoints);
 const atlas54=(name,srgb)=>{const t=tl.load(new URL(`../assets/private/v54/${name}-${mobile()?'mobile':'desktop'}.${srgb?'jpg':'png'}?v=5601`,import.meta.url).href);t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=4;return t;};
 const atlasRock55=(name,srgb)=>{const t=tl.load(new URL(`../assets/private/v55/${name}-${mobile()?'mobile':'desktop'}.${srgb?'jpg':'png'}?v=5601`,import.meta.url).href);t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=4;return t;};
 const darkRock59=(name,srgb)=>{const t=tl.load(new URL(`../assets/private/v59/${name}-${mobile()?'mobile':'desktop'}.${srgb?'jpg':'png'}?v=5900`,import.meta.url).href);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=4;return t;};
 const darkColor59=darkRock59('dark-color',true),darkNormal59=darkRock59('dark-normal-rough',false);
 const materials={dirt:map('v41/dirt-color.jpg'),grass:atlas54('grass-color',true),mud:assetTex('mud_forest-color.jpg'),gravel:assetTex('river_small_rocks-color.jpg'),rock:atlasRock55('rock-color',true)};
 const normals=Object.fromEntries(Object.keys(materials).map(k=>[k,k==='grass'?atlas54('grass-normal-rough',false):k==='rock'?atlasRock55('rock-normal-rough',false):packed(k)]));
 mat.onBeforeCompile=sh=>{
  for(const k of Object.keys(materials)){sh.uniforms['landC_'+k]={value:materials[k]};sh.uniforms['landN_'+k]={value:normals[k]};}
  sh.uniforms.landC_dark59={value:darkColor59};sh.uniforms.landN_dark59={value:darkNormal59};
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 landCover48; attribute float grassCover48; attribute float rockMoss55; attribute float mountainDetail58; varying vec4 vLandCover48; varying float vGrassCover48,vRockMoss55,vMountain58; varying vec3 landP50,landN50;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLandCover48=landCover48; vGrassCover48=grassCover48; vRockMoss55=rockMoss55; vMountain58=mountainDetail58; landP50=position; landN50=normal;');
  const blend=`vec3 rockWeights50(){vec3 w=pow(abs(normalize(landN50)),vec3(5.));return w/max(.001,w.x+w.y+w.z);}
    float terrainHash57(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float terrainNoise57(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(terrainHash57(i),terrainHash57(i+vec2(1.,0.)),f.x),mix(terrainHash57(i+vec2(0.,1.)),terrainHash57(i+vec2(1.,1.)),f.x),f.y);}
    float terrainFbm57(vec2 p){return .56*terrainNoise57(p)+.29*terrainNoise57(p*2.03+vec2(19.,-7.))+.15*terrainNoise57(p*4.11+vec2(-5.,13.));}
    vec4 grassAtlas54(sampler2D tex,vec2 uv,float slot){
      vec2 scale=vec2(.4921875,.984375),offset=vec2(.00390625+slot*.5,.0078125);
      return textureGrad(tex,offset+fract(uv)*scale,dFdx(uv)*scale,dFdy(uv)*scale);
    }
    // Mossy rock shares the existing rock atlas; keep moss in the low/middle slopes.
    float rockMix55(){
      float variation=terrainFbm57(landP50.xz*.16+vec2(7.,-4.));
      return clamp(vRockMoss55*mix(.72,1.,smoothstep(.20,.82,variation)),0.,1.);
    }
    // v58: stochastic, continuous triangle-grid sampling of the same rock atlas.
    // Anchor transforms are shared by adjacent cells and by color, normals and roughness.
    vec4 rockAtlasTap58(sampler2D tex,vec2 uv,vec2 dx,vec2 dy,float moss){
      vec2 scale=vec2(.4921875,.984375),off=vec2(.00390625,.0078125);
      vec2 at=off+fract(uv)*scale;
      return mix(textureGrad(tex,at,dx*scale,dy*scale),textureGrad(tex,at+vec2(.5,0.),dx*scale,dy*scale),moss);
    }
    // v59.1: the mountain rock material is exclusively Dark Rock.
    // The old atlas is retained only for non-mountain ground (e.g. lake bed).
    vec4 rockAnchor58(sampler2D darkTex,vec2 uv,vec2 dx,vec2 dy,vec2 cell,bool normalPass){
      float angle=6.2831853*terrainHash57(cell+vec2(19.2,71.4));
      float scale=mix(.74,1.53,terrainHash57(cell+vec2(-41.7,8.3)));
      float c=cos(angle),sn=sin(angle);
      mat2 rot=mat2(c,sn,-sn,c);
      vec2 shift=vec2(terrainHash57(cell+vec2(23.1,-11.7)),terrainHash57(cell+vec2(-9.2,53.8)));
      vec2 q=rot*(uv-cell/.78)*scale+shift;
      vec2 ddx=rot*dx*scale,ddy=rot*dy*scale;
      // The new scan is sampled at the same randomized anchor for every PBR channel.
      vec4 v=textureGrad(darkTex,q*.88,ddx*.88,ddy*.88);
      // Undo the UV rotation on tangent-space normals, not on roughness.
      if(normalPass){
        vec3 n=v.xyz*2.-1.;
        n.xy=transpose(rot)*n.xy;
        v.xyz=n*.5+.5;
      }
      return v;
    }
    vec4 rockSample58(sampler2D tex,sampler2D darkTex,vec2 uv,bool normalPass){
      vec2 dx=dFdx(uv),dy=dFdy(uv);
      float detail=clamp(vMountain58,0.,1.),moss=rockMix55();
      if(detail<=.0001)return rockAtlasTap58(tex,uv,dx,dy,moss);
      vec2 cell=floor(uv*.78),f=fract(uv*.78),a,b,c;
      vec3 w;
      if(f.x+f.y<=1.){
        a=cell;b=cell+vec2(1.,0.);c=cell+vec2(0.,1.);
        w=vec3(1.-f.x-f.y,f.x,f.y);
      }else{
        a=cell+vec2(1.,1.);b=cell+vec2(0.,1.);c=cell+vec2(1.,0.);
        w=vec3(f.x+f.y-1.,1.-f.x,1.-f.y);
      }
      w=w*w*(3.-2.*w);w/=max(.0001,w.x+w.y+w.z);
      vec4 v=rockAnchor58(darkTex,uv,dx,dy,a,normalPass)*w.x
            +rockAnchor58(darkTex,uv,dx,dy,b,normalPass)*w.y
            +rockAnchor58(darkTex,uv,dx,dy,c,normalPass)*w.z;
      if(detail<.9999)v=mix(rockAtlasTap58(tex,uv,dx,dy,moss),v,detail);
      return v;
    }
    vec3 rockNX58,rockNY58,rockNZ58;
    vec4 rockTri50(sampler2D tex,sampler2D darkTex,bool normalPass){
      vec3 p=landP50*.19,w=rockWeights50();
      vec4 sx=rockSample58(tex,darkTex,p.yz,normalPass),sy=rockSample58(tex,darkTex,p.xz,normalPass),sz=rockSample58(tex,darkTex,p.xy,normalPass);
      if(normalPass){rockNX58=sx.xyz;rockNY58=sy.xyz;rockNZ58=sz.xyz;}
      vec4 v=sx*w.x+sy*w.y+sz*w.z;
      if(!normalPass){
        // Slow rock strata and irregular weathering; no tint on the valley floor.
        float large=terrainFbm57(landP50.xz*.044+landP50.y*vec2(.029,-.037)+vec2(21.,-13.));
        float small=terrainFbm57(landP50.xz*.17+landP50.y*vec2(-.12,.09)+vec2(-6.,14.));
        float tone=mix(.76,1.12,smoothstep(.16,.84,.69*large+.31*small));
        v.rgb*=mix(1.,tone,clamp(vMountain58,0.,1.));
      }
      return v;
    }
    float leafCover57(){
      float edge=terrainFbm57(landP50.xz*.68+vec2(4.,17.));
      float l=clamp(vLandCover48.x,0.,1.);
      return clamp(l+(edge-.5)*.62*4.*l*(1.-l),0.,1.);
    }
    float greenCover55(){
      float macro=terrainFbm57(landP50.xz*.11+vec2(23.,-17.));
      float detail=terrainFbm57(landP50.xz*.49+vec2(-8.,13.));
      float openMix=smoothstep(.25,.76,.72*macro+.28*detail);
      return clamp(vGrassCover48*mix(.18,.94,openMix),0.,1.);
    }
    vec4 blendLand48(sampler2D leafT,sampler2D dirtT,sampler2D grassT,sampler2D mudT,sampler2D gravelT,sampler2D rockT,sampler2D darkT,vec2 uv,bool colorPass){
      float leaf=leafCover57(),green=greenCover55();
      float grain=terrainFbm57(landP50.xz*.35+vec2(31.,9.));
      // The two independent source tiles use different scales and offsets; their weights vary spatially.
      vec4 grass=mix(grassAtlas54(grassT,uv*.93+vec2(.31,.71),0.),grassAtlas54(grassT,uv*1.37+vec2(.67,.19),1.),mix(.28,.83,smoothstep(.25,.75,grain)));
      vec4 dirt=texture2D(dirtT,uv*.84);
      vec4 litter=texture2D(leafT,uv);
      if(colorPass){
        float lum=dot(grass.rgb,vec3(.2126,.7152,.0722));
        grass.rgb=mix(grass.rgb,vec3(lum),.18)*mix(.64,.89,grain)*vec3(1.02,.96,.88);
        dirt.rgb*=mix(.82,1.02,grain);
      }
      vec4 v=mix(dirt,grass,green);
      // Leaves take priority over grass wherever the physical tree crowns cover the ground.
      v=mix(v,litter,leaf);
      v=mix(v,texture2D(mudT,uv*.87),vLandCover48.y);
      v=mix(v,texture2D(gravelT,uv*.94),vLandCover48.z);
      v=mix(v,rockTri50(rockT,darkT,!colorPass),vLandCover48.w);
      return v;}`;
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
   varying vec4 vLandCover48; varying float vGrassCover48,vRockMoss55,vMountain58; varying vec3 landP50,landN50;
   uniform sampler2D landC_dirt,landC_grass,landC_mud,landC_gravel,landC_rock;
   uniform sampler2D landN_dirt,landN_grass,landN_mud,landN_gravel,landN_rock;
   uniform sampler2D landC_dark59,landN_dark59;
   ${blend}`)
   .replace('#include <map_fragment>',`vec4 surface48=blendLand48(map,landC_dirt,landC_grass,landC_mud,landC_gravel,landC_rock,landC_dark59,vMapUv,true);diffuseColor.rgb*=surface48.rgb;`)
   .replace('#include <roughnessmap_fragment>',`vec4 normalRough48=blendLand48(normalMap,landN_dirt,landN_grass,landN_mud,landN_gravel,landN_rock,landN_dark59,vNormalMapUv,false);float roughnessFactor=clamp(roughness*normalRough48.a,0.36,1.0);`)
   .replace('#include <normal_fragment_maps>',T.ShaderChunk.normal_fragment_maps.replace('texture2D( normalMap, vNormalMapUv ).xyz','normalRough48.xyz')+`\nvec3 wn50=normalize(landN50),rw50=rockWeights50();vec3 nx50=rockNX58*2.-1.,ny50=rockNY58*2.-1.,nz50=rockNZ58*2.-1.;vec3 d50=vec3(0.,nx50.x,nx50.y)*rw50.x+vec3(ny50.x,0.,ny50.y)*rw50.y+vec3(nz50.x,nz50.y,0.)*rw50.z;vec3 n50=normalize(mat3(viewMatrix)*normalize(wn50+.45*(d50-wn50*dot(wn50,d50))));normal=normalize(mix(normal,n50,vLandCover48.w));`);
 };mat.customProgramCacheKey=()=> 'trilla-terrain-mix59-dark-rock02';mat.userData.ownedTextures48=[...Object.values(materials),...Object.values(normals),darkColor59,darkNormal59];
 for(let i=0;i<p.count;i++){let x=p.getX(i),z=p.getZ(i),floor=ground(x,z);
  const outside=Math.max(Math.abs(x)-mountainEdge(z,x<0?-1:1),-145-z,z-30),r=Math.hypot(x,z+63),ang=Math.atan2(x,z+63);
  // Near terrain merges into a single silhouette; distant ridges have smooth overlapping height fields, not separate meshes.
  const local=Math.max(0,mountainHeight(x,z)-floor),far=smooth(125,170,r),peakA=65+35*noise2(ang*8+19,4)+19*ridges(x*.66,z*.66),peakB=105+38*noise2(ang*11+31,7)+24*ridges(x*.55,z*.55);
  const farHeight=peakA*Math.exp(-((r-168-14*Math.sin(ang*7))**2)/1600)+peakB*Math.exp(-((r-260-18*Math.cos(ang*6))**2)/2700);
  const mountain=openTerrain51(x,z)*smooth(0,18,outside)*T.MathUtils.lerp(local*.78,Math.max(local*.42,farHeight*.80),far),h=floor+mountain;
  p.setY(i,h);uv.setXY(i,x*.51,z*.51);
 }
 // Read the rendered mesh normals, not the base ground height, for mountain material placement.
 g.computeVertexNormals();
 const surfaceNormals=g.attributes.normal;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),h=p.getY(i),floor=ground(x,z),mountain=Math.max(0,h-floor);
  const outside=Math.max(Math.abs(x)-mountainEdge(z,x<0?-1:1),-145-z,z-30);
  const wet=outside>8?0:shoreWetness(x,z),submerged=outside<=0&&waterDepth(x,z)>.025;
  const up=Math.max(0,surfaceNormals.getY(i)),slope=Math.sqrt(Math.max(0,1-up*up))/Math.max(.08,up);
  const variation=noise2(x*.21,z*.21),macro=.65*noise2(x*.086+7,z*.086-3)+.35*noise2(x*.31-2,z*.31+13);
  const fallF=(z+143)/64,fall=fallF>=0&&fallF<=1?fallsAt(fallF):null;
  const wetStone=fall?1-smooth(fall.width*.75,fall.width+3.8,Math.abs(x-fall.x)):0;
  // No path, clue or opening wear strip. The existing tree-free space itself guides the player.
  const leaf=canopy57(x,z)*(1-smooth(.72,1.45,slope))*(1-.68*wet)*(submerged?0:1);
  const mud=T.MathUtils.clamp(wet*(submerged?.35:.82)+.10*smooth(.67,.95,macro)*(1-smooth(.3,.9,slope)),0,1);
  const gravel=T.MathUtils.clamp((submerged?.90:wet*.63)*(.74+.26*variation),0,1);
  const edge=smooth(-2.5,15,outside+3.2*(macro-.5)),steep=smooth(.35,1.20,slope+.25*(macro-.5));
  const high=smooth(4,23,mountain);
  const rock=T.MathUtils.clamp(Math.max(edge*.75,steep*.88,high,smooth(1,7,ridgeHeight(x,z))*.63,wetStone)*(1-.78*gravel),0,1);
  const grassCover=(1-smooth(.78,1.55,slope))*(1-smooth(13,35,mountain))*(1-.64*wet);
  grassMask[i]=submerged?0:T.MathUtils.clamp(grassCover,0,1);
  // Mossy Aerial Rocks is the predominant rock material on lower/middle slopes, fading uphill.
  const moss=(1-smooth(19,52,mountain))*(.83+.17*macro)*(1-.65*smooth(25,80,outside));
  rockMossMask[i]=submerged?0:T.MathUtils.clamp(Math.max(moss,wetStone*.88)*(1-.35*wet),0,1);
  // Dark Rock begins before the mountain foot, so every exposed mountain face
  // (including its lower slope) uses the new scan only. Preserve the valley's
  // existing rock contribution and submerged ground, not its mountain blend.
  const side591=smooth(-3.0,-0.5,outside);
  const rise591=smooth(.005,.06,mountain);
  const ridge591=smooth(.025,.25,ridgeHeight(x,z));
  const fall591=wetStone*smooth(.18,.45,slope);
  mountainMask58[i]=submerged?0:T.MathUtils.clamp(Math.max(side591,rise591,ridge591,fall591),0,1);
  land.set([leaf*(1-wetStone),mud*(1-wetStone),gravel,rock],i*4);
  const shade=(.85+.12*noise2(x*.17,z*.17)+.03*noise2(x*.82,z*.81))*(1-.20*wet);
  col.setRGB(shade,shade,shade);colors.set([col.r,col.g,col.b],i*3);
 }
 g.setAttribute('color',new T.BufferAttribute(colors,3));g.setAttribute('landCover48',new T.BufferAttribute(land,4));g.setAttribute('grassCover48',new T.BufferAttribute(grassMask,1));g.setAttribute('rockMoss55',new T.BufferAttribute(rockMossMask,1));g.setAttribute('mountainDetail58',new T.BufferAttribute(mountainMask58,1));terrainSampler55=makeTerrainSampler55(xs.map(Math.fround),zs.map(Math.fround),positions);const mesh=new T.Mesh(g,mat);mesh.receiveShadow=true;scene.add(mesh);return mesh;
}
export function createForestTrees(scene,trees,aspen,collision){
 const trunk=new T.MeshStandardMaterial({map:ftex('T_Trees60_Trunk.jpg'),normalMap:ftex('T_Trees60_Trunk_normal.jpg',false),roughness:.93,color:0xc4b7a1});
 const leafMats=[0,1,2].map(i=>new T.MeshStandardMaterial({map:ftex('leaf-'+i+'.png'),alphaTest:.48,side:T.DoubleSide,roughness:.85,metalness:0,color:0xffffff,envMapIntensity:.5}));
 const foliageClock={value:0};
 for(const mat of leafMats){
  mat.onBeforeCompile=sh=>{sh.uniforms.foliageClock=foliageClock;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float foliageClock;').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.x+=sin(foliageClock*1.3+position.y*7.+position.x*9.)*.005*smoothstep(.15,.8,position.y);');};
  mat.customProgramCacheKey=()=> 'trilla-foliage';
 }
 trees.forEach((tree,i)=>tree.traverse(o=>{if(o.isMesh){const change=m=>/leaf/i.test(m.name)?leafMats[i%3]:trunk;o.material=Array.isArray(o.material)?o.material.map(change):change(o.material);}}));
 const crowns57=trees.map(crownShape57);
 const cells=new Map();
 // Full 360° coverage including behind the start; no longitudinal corridor.
 for(let iz=0;iz<40;iz++)for(let ix=0;ix<27;ix++){
  const x=-68+ix*5.1+range(-1.6,1.6),z=-154+iz*5.0+range(-1.5,1.5);
  if(!valleyClear(x,z,5.0)||ridgeHeight(x,z)>1.2||waterMask(x,z,2)||lakeDist(x,z)<1.11||habitatClear(x,z,1.8)||Math.hypot(x,z+3)<12||approachClear(x,z,4)||Math.hypot(x-4,z+81)<4)continue;
  if(Math.abs(x)>57&&rand()<.22)continue;
  if(Math.hypot(x-(center(-88)+3),z+88)<2.5)continue;
   const h=range(10,22),i=Math.floor(rand()*trees.length),p={x,z,y:ground(x,z)-.3,s:h,yaw:range(0,6.28)};
  const crown=crowns57[i],cs=Math.cos(p.yaw),sn=Math.sin(p.yaw);
  collision.push({x,z,r:Math.max(.29,h*.027),kind:'tree',crown57:{x:x+h*(cs*crown.cx+sn*crown.cz),z:z+h*(-sn*crown.cx+cs*crown.cz),rx:h*crown.rx,rz:h*crown.rz,yaw:p.yaw}});
  const k=i+':'+Math.floor(x/27)+':'+Math.floor(z/27);if(!cells.has(k))cells.set(k,{i,p:[]});cells.get(k).p.push(p);
 }
 for(const {i,p} of cells.values()){const before=scene.children.length;groundPlacements(trees[i],p,.35,'tree');instances(scene,trees[i],p,true);for(const m of scene.children.slice(before)){m.userData.forestCell={x:p.reduce((a,b)=>a+b.x,0)/p.length,z:p.reduce((a,b)=>a+b.z,0)/p.length};}}
 return foliageClock;
}
// Project solid rocks into a ground-relative occupied grid, using actual transformed vertices.
function rockFootprint(source,p){
 const step=.30,cells=new Set(),d=new T.Object3D(),v=V();
 d.position.set(0,p.y-ground(p.x,p.z),0);d.rotation.set(p.rx||0,p.yaw||0,p.rz||0);d.scale.set(p.sx||p.s,p.sy||p.s,p.sz||p.s);d.updateMatrix();
 const rows=new Map();
 for(const {g} of variant(source)){
  const a=g.attributes.position;
  for(let i=0;i<a.count;i++){
   v.fromBufferAttribute(a,i).applyMatrix4(d.matrix);
   const h=v.y+ground(p.x,p.z)-ground(p.x+v.x,p.z+v.z);
   if(h<.06||h>2.35)continue;
   const ix=Math.floor(v.x/step),iz=Math.floor(v.z/step),r=rows.get(iz)||[ix,ix];r[0]=Math.min(r[0],ix);r[1]=Math.max(r[1],ix);rows.set(iz,r);
  }
 }
 for(const [iz,[lo,hi]] of rows)for(let i=lo;i<=hi;i++)cells.add(i+','+iz);
 return {step,cells};
}
function addRockCollision(collision,source,p){
 const grid=rockFootprint(source,p);if(grid.cells.size)collision.push({x:p.x,z:p.z,r:p.s*.75,kind:'rock',yaw:0,grid});
}
function freeProp(collision,x,z,r){
 return !collision.some(o=>Math.hypot(x-o.x,z-o.z)<r+o.r+.15);
}
function vegetationSafe49(crowd,x,z,pad){return !crowd?.residents.some(d=>d.placed&&d.kind!=='fly'&&(d.kind==='walk'?Math.hypot(x-d.x,z-d.z)<Math.hypot(d.hx,d.hz)+d.radius+pad:boxClearance(x,z,{x:d.px,z:d.pz,yaw:d.outer.rotation.y,hx:d.hx,hz:d.hz},pad)<0));}
// v55: no untextured procedural grass geometry. Keep a non-rendering placeholder for deterministic scatter RNG.
function grassClump53(){return new T.Group();}
function forestScatter(scene,assets,collision,crowd=null){
 for(let k=0;k<assets.length;k++){
  const [kind,source]=assets[k],a=[];
  for(let i=0;i<(kind==='rock'?155:kind==='grass'?580:165);i++){
   const z=range(-153,37),x=range(-58,58);if(!valleyClear(x,z,2)||ridgeHeight(x,z)>1.4||waterMask(x,z,1)||Math.hypot(x,z+4)<7||habitatClear(x,z,1.7))continue;
   if(approachClear(x,z,kind==='rock'?3:0)||!vegetationSafe49(crowd,x,z,1.2))continue;
    if(kind==='rock'&&Math.hypot(x-(center(-88)+3),z+88)<4)continue;
   if(z<-33&&z>-57&&x>0&&x<15)continue;
   const sz=kind==='rock'?range(.4,2.5):kind==='grass'?range(.25,.65):range(.5,1.3);
   if(kind==='rock'&&(!freeProp(collision,x,z,sz*.75)||a.some(q=>Math.hypot(q.x-x,q.z-z)<(q.s+sz)*.55)))continue;
   a.push({x,z,y:ground(x,z)-sz*.09,s:sz,yaw:range(0,6.28)});
  }if(kind!=='rock')for(let j=a.length-1;j>=0;j--){const p=a[j];if(Array.from({length:6},(_,i)=>{const z=-64-i*4.3,x=center(z)+(i%2?2:-2);return Math.hypot((p.x-x)/1.8,(p.z-z)/2.0)<1.1;}).some(Boolean))a.splice(j,1);}if(kind==='grass')continue;groundPlacements(source,a,.07);if(kind==='rock')for(const p of a)addRockCollision(collision,source,p);instances(scene,source,a,kind==='rock');
 }
}
// v48: clustered vegetation with an independent seed, not a different NPC/dragon layout.
// All additional instances are small non-blocking surface detail; existing large rocks,
// roots and logs retain their validated collision footprints.
function valleyDetail48(scene,assets,collision,crowd){
 let seed=48019;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),r=(a,b)=>a+(b-a)*rnd();
 const groups=new Map(),report={grass:0,fern:0,shrub:0,pebble:0};
 function place(kind,source,x,z,size,yaw){if(kind==='grass')return;if(!valleyClear(x,z,.4)||ridgeHeight(x,z)>1.4||!walkableSlope(x,z)||waterMask(x,z,.10)||Math.hypot(x,z+4)<3.3)return;
  if(!vegetationSafe49(crowd,x,z,size+.85)||Math.hypot(x-5,z+44)<12+size)return;
  const protectedCore=z<-89&&z>-146&&Math.abs(x-4)<18+size; if(protectedCore&&!(kind==='pebble'||kind==='grass'&&size<1.05))return;
   // v54: the texture supplies the continuous grass; avoid tall artificial clumps in the encounter.
   if(kind==='grass'&&approachClear(x,z,2)){
    const density54=noise2(x*.41+19,z*.43-11);
    if(Math.hypot(x-LOC.clearing.x,z-LOC.clearing.z)<12||Math.abs(x-4)<5.0||density54<.68)return;
    size=Math.min(size,.27);
   }
  // Keep actual footprints/marks readable; never bury the protected hand/paw route.
  if(z<-62&&z>-91&&Math.abs(x-center(z))<3.6)return;
  if(collision.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+size*.22))return;
  const k=kind+':'+Math.floor(x/32)+':'+Math.floor(z/32);if(!groups.has(k))groups.set(k,{kind,source,list:[]});groups.get(k).list.push({x,z,s:size,yaw});report[kind]++;
 }
 for(const [kind,source] of assets){const attempts=kind==='grass'?(mobile()?6700:14000):kind==='fern'?2100:kind==='shrub'?1350:1650;
  for(let i=0;i<attempts;i++){const x=r(-59,59),z=r(-143,29),wet=shoreWetness(x,z),patch=noise2(x*.22+3,z*.20);if(kind==='pebble'&&wet<.1&&patch<.72)continue;if(kind!=='pebble'&&patch<.35&&wet<.2)continue;
   const size=kind==='grass'?(z<-89&&z>-146&&Math.abs(x-4)<18?r(.30,.70):r(.55,1.1)):kind==='fern'?r(.85,1.55):kind==='shrub'?r(.75,1.40):r(.10,.38);
   place(kind,source,x,z,size,r(0,Math.PI*2));
  }
 }
 // Plant in patches, not uniform individual dots. Reserved dragon volumes remain unchanged.
 for(const [kind,source] of assets.filter(a=>a[0]!=='pebble')){for(let j=0;j<(mobile()?110:230);j++){const zz=r(-142,26),xx=r(-56,56),radius=r(1.4,3.8);if(noise2(xx*.17,zz*.17)<.38)continue;for(let k=0;k<(kind==='grass'?9:3);k++){const a=r(0,6.283),d=r(.2,radius);place(kind,source,xx+Math.cos(a)*d,zz+Math.sin(a)*d,kind==='grass'?r(.7,1.3):r(.6,1.35),r(0,6.283));}}}
 // Irregular bank clusters from the real water-mask boundary, not a straight decorative strip.
 const [grass,pebble]=[assets.find(a=>a[0]==='grass')[1],assets.find(a=>a[0]==='pebble')[1]];
 for(let i=0;i<(mobile()?350:650);i++){const z=r(-83,27),x=r(-50,-7);if(shoreWetness(x,z)<.10||waterMask(x,z,.15))continue;place('pebble',pebble,x,z,r(.10,.34),r(0,6.28));if(rnd()<.65)place('grass',grass,x+r(-.5,.5),z+r(-.5,.5),r(.28,.56),r(0,6.28));}
 const bank=[];for(let i=0;i<(mobile()?550:1100);i++){const z=r(-83,27),x=r(-50,-7),dep=waterDepth(x,z);if(dep<.03||dep>.20||!valleyClear(x,z,.4)||!vegetationSafe49(crowd,x,z,.5)||approachClear(x,z,.5))continue;const size=r(.18,.52);bank.push({x,z,y:renderedGround(x,z)-size*.12,s:size,yaw:r(0,6.28)});}instances(scene,pebble,bank,false,m=>{const wet=m.clone();wet.color.multiplyScalar(.72);wet.roughness=.74;return wet;});report.shallowPebbles=bank.length;
 // Explicit border clusters around the approach, leaving its animated core and path open.
 for(const [kind,source] of assets.filter(a=>a[0]!=='pebble'))for(let j=0;j<(mobile()?220:420);j++){const zz=r(-140,-89),xx=4+(j%2?1:-1)*r(19,35);place(kind,source,xx,zz,kind==='grass'?r(.95,1.65):r(.85,1.4),r(0,6.28));}
 for(const {kind,source,list} of groups.values()){if(kind==='grass'){report.grass=0;continue;}if(kind==='pebble')groundPlacements(source,list,.035);else for(const p of list){p.y=renderedGround(p.x,p.z)-.012;p.sy=p.s*(kind==='grass'?1.55:1.18);}const before=scene.children.length;instances(scene,source,list,false,m=>{const n=m.clone();if(kind==='grass'||kind==='fern'){n.side=T.DoubleSide;if(n.transparent||n.alphaMap||n.alphaTest>0){n.alphaTest=Math.max(.32,n.alphaTest||0);n.transparent=false;n.depthWrite=true;}}return n;});for(const obj of scene.children.slice(before)){obj.userData.detail48={x:list.reduce((v,p)=>v+p.x,0)/list.length,z:list.reduce((v,p)=>v+p.z,0)/list.length,kind};}}
 return report;
}
// Low-poly distant relief, behind the existing physical mountains. No impact on traversable terrain.
export function distantRidges48(scene){
 for(const [layer,radius,height,tint] of [[0,153,72,0x69776c],[1,235,107,0x89938d]]){const positions=[],indices=[],n=240,rows=7;for(let j=0;j<=n;j++){const a=j/n*Math.PI*2;const ridge=.62+.18*Math.sin(a*7+layer*1.8)+.12*Math.sin(a*17+layer*.8)+.05*Math.cos(a*29)+.035*Math.sin(a*53);const peak=height*ridge;for(let k=0;k<rows;k++){const radial=radius+[-35,-24,-10,0,12,26,44][k],y=[-4,peak*.23,peak*.68,peak,peak*.74,peak*.38,-5][k]+Math.sin(a*11+k)*2;positions.push(Math.sin(a)*radial,y,-63+Math.cos(a)*radial);}}
  for(let j=0;j<n;j++)for(let k=0;k<rows-1;k++){const a=j*rows+k,b=a+rows;indices.push(a,b,a+1,a+1,b,b+1);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({color:new T.Color(tint).multiplyScalar(.54),roughness:1,side:T.DoubleSide,envMapIntensity:.08}));m.castShadow=false;m.receiveShadow=false;scene.add(m);}
}
// Existing scans, entirely outside the playable valley. Sink the lower perimeter into the mountain.
function ridgeScans48(scene,sources){
 const stone=new T.MeshStandardMaterial({map:map('v41/darkrock-color.jpg',1),normalMap:map('v41/darkrock-normal.jpg',1,1,false),roughnessMap:map('v41/darkrock-rough.jpg',1,1,false),color:0x99978b,roughness:.94,envMapIntensity:.22});
 // Seat the base on the lowest actual height across the footprint, rather than a single center point.
 for(const [i,source] of sources.entries()){if(!source)continue;const list=[];for(const side of [-1,1]){const z=-27-i*39,x=side*(mountainEdge(z,side)+18+i*2),size=9+i*2;
 let low=Infinity;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)low=Math.min(low,mountainHeight(x+a*size*.48,z+b*size*.48));list.push({x,z,y:low-size*.20,s:size,yaw:side*Math.PI*.5});}instances(scene,source.scene,list,false,()=>stone);}
}
function makeMist(scene){
 const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d');
 const g=c.createRadialGradient(64,64,3,64,64,64);g.addColorStop(0,'rgba(223,226,213,.47)');g.addColorStop(.5,'rgba(215,222,210,.23)');g.addColorStop(1,'rgba(214,220,213,0)');c.fillStyle=g;c.fillRect(0,0,128,128);
 const tex=new T.CanvasTexture(cv),items=[];
 for(let i=0;i<(mobile()?17:28);i++){const mat=new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false,opacity:.32,color:0xbfc6b0});const a=new T.Sprite(mat);
 const x=range(-23,23),z=range(-143,-88);a.position.set(x,ground(x,z)+range(.30,i%3===0?1.0:2.7),z);a.scale.set(range(11,25),i%3===0?range(.8,2.0):range(2.0,5.2),1);scene.add(a);items.push({a,x,z,p:range(0,6.28),low:i%3===0});}
 return items;
}
function makeShafts(scene){
 const cv=document.createElement('canvas');cv.width=64;cv.height=256;const c=cv.getContext('2d');
 const g=c.createLinearGradient(0,0,64,0);g.addColorStop(0,'rgba(255,235,183,0)');g.addColorStop(.5,'rgba(255,235,183,.14)');g.addColorStop(1,'rgba(255,235,183,0)');c.fillStyle=g;c.fillRect(0,0,64,256);
 c.globalCompositeOperation='destination-in';const v=c.createLinearGradient(0,0,0,256);v.addColorStop(0,'rgba(255,255,255,0)');v.addColorStop(.23,'white');v.addColorStop(.8,'white');v.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=v;c.fillRect(0,0,64,256);
 const tex=new T.CanvasTexture(cv),items=[];
 for(let i=0;i<8;i++){const m=new T.Mesh(new T.PlaneGeometry(range(2,5),range(13,21)),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,opacity:.45}));let z=-13-i*14; m.position.set(center(z)+range(-7,7),8,z);scene.add(m);items.push(m);}
 return items;
}
function makeLeaves(scene){
 const n=mobile()?110:210,positions=new Float32Array(n*3),vel=[];
 for(let i=0;i<n;i++){positions[i*3]=range(-20,20);positions[i*3+1]=range(.8,13);positions[i*3+2]=range(-138,9);vel.push(range(.2,.8));}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(positions,3));
 const cv=document.createElement('canvas');cv.width=cv.height=32;const c=cv.getContext('2d');c.fillStyle='#c38b37';c.beginPath();c.moveTo(16,1);c.quadraticCurveTo(36,17,16,30);c.quadraticCurveTo(-3,15,16,1);c.fill();
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;const m=new T.PointsMaterial({map:tex,transparent:true,alphaTest:.35,size:.13,depthWrite:false,color:0xe5bc76});
 const o=new T.Points(g,m);o.frustumCulled=false;scene.add(o);
 return dt=>{for(let i=0;i<n;i++){positions[3*i]+=.28*dt;positions[3*i+1]-=vel[i]*dt;if(positions[3*i+1]<.2){positions[3*i+1]=range(8,13);positions[3*i]=range(-20,20);}if(positions[3*i]>22)positions[3*i]=-22;}g.attributes.position.needsUpdate=true;};
}
// Exact same positions/indices used by forestGround, including the v51 variable grid.
let terrainSampler55=null;
export function makeTerrainSampler55(xs,zs,positions){
 const W=xs.length;
 function locate(axis,v){let lo=0,hi=axis.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(axis[m]<=v)lo=m;else hi=m;}return lo;}
 return (x,z)=>{
  if(x<xs[0]||x>xs.at(-1)||z<zs[0]||z>zs.at(-1))return ground(x,z);
  const i=locate(xs,x),j=locate(zs,z),k=j*W+i;
  const u=(x-xs[i])/(xs[i+1]-xs[i]),v=(z-zs[j])/(zs[j+1]-zs[j]);
  const a=positions[k*3+1],b=positions[(k+W)*3+1],c=positions[(k+W+1)*3+1],d=positions[(k+1)*3+1];
  return u+v<=1?a+(d-a)*u+(b-a)*v:c+(b-c)*(1-u)+(d-c)*(1-v);
 };
}
export function renderedGround(x,z){
 if(terrainSampler55)return terrainSampler55(x,z);
 const [x0,sx]=terrainCell(x,-115,160,185),[z0,sz]=terrainCell(z,-207,175,221);
 const u=(x-x0)/sx,v=(z-z0)/sz,a=ground(x0,z0),b=ground(x0,z0+sz),c=ground(x0+sx,z0+sz),d=ground(x0+sx,z0);
 return u+v<=1?a+(d-a)*u+(b-a)*v:c+(b-c)*(1-u)+(d-c)*(1-v);
}
function signs(scene){
 // Projection of the actual left forepaw of Sakura: FBX skin weights hand_l/fingers_l,
 // 1229 lower-paw polygons. Mirrored for alternating right steps.
 const tex=tl.load(new URL('../assets/private/v49/footprint-color.png',import.meta.url).href);
 const normal=tl.load(new URL('../assets/private/v49/footprint-normal.png',import.meta.url).href);normal.colorSpace=T.NoColorSpace;
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const mat=new T.MeshStandardMaterial({map:tex,normalMap:normal,normalScale:new T.Vector2(1.25,1.25),transparent:true,depthWrite:false,alphaTest:.025,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,roughness:.96,metalness:0,color:0xffffff,opacity:.83});
 for(let i=0;i<6;i++){
  const z=-64-i*4.3,x=center(z)+(i%2?2:-2),yaw=(i%2?.12:-.12);
  const g=new T.PlaneGeometry(3.35,3.9,30,34);g.rotateX(-Math.PI/2);
  const p=g.attributes.position,uv=g.attributes.uv,c=Math.cos(yaw),d=Math.sin(yaw);
  for(let j=0;j<p.count;j++){const u=p.getX(j),v=p.getZ(j),xx=x+u*c+v*d,zz=z-u*d+v*c;
   p.setXYZ(j,xx,renderedGround(xx,zz)+.012,zz);if(i%2===0)uv.setX(j,1-uv.getX(j));}
  p.needsUpdate=true;g.computeVertexNormals();const mesh=new T.Mesh(g,mat);mesh.receiveShadow=true;mesh.renderOrder=2;scene.add(mesh);
  const lg=new T.PlaneGeometry(.12,.065);lg.rotateX(-Math.PI/2);const pile=new T.InstancedMesh(lg,new T.MeshStandardMaterial({color:0x9e713c,roughness:1,side:T.DoubleSide}),90);const q=new T.Object3D();let cnt=0;for(let j=0;j<800&&cnt<90;j++){const a=(hash2(i+9,j+51)-.5)*3.6,b=(hash2(j+4,i+71)-.5)*4.1,xx=x+a*c+b*d,zz=z-a*d+b*c;if(footprintRelief(xx,zz)<.012)continue;q.position.set(xx,renderedGround(xx,zz)+.025,zz);q.rotation.set(0,hash2(j,i)*6.283,0);q.scale.setScalar(.8+hash2(j+13,i)*.8);q.updateMatrix();pile.setMatrixAt(cnt,q.matrix);pile.setColorAt(cnt,new T.Color().setScalar(.75+hash2(i,j+3)*.35));cnt++;}pile.count=cnt;pile.receiveShadow=true;pile.computeBoundingSphere();scene.add(pile);
 }
}
function forestClues(scene,rock,collision){
 const wood=new T.MeshStandardMaterial({color:0x61432a,roughness:.95,map:map('bark.jpg',2)});
 const fresh=new T.MeshStandardMaterial({color:0xbca16c,roughness:.92});
 function branch(a,b,r){const delta=b.clone().sub(a),m=new T.Mesh(new T.CylinderGeometry(r*.60,r,delta.length(),9),wood);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());m.castShadow=true;m.receiveShadow=true;scene.add(m);
  const tip=new T.Mesh(new T.CircleGeometry(r*.65,9),fresh);tip.position.copy(b);tip.quaternion.setFromUnitVectors(V(0,0,1),delta);scene.add(tip);}
 // Actual scanned logs are placed separately in v44.
 // three shallow, dark parallel marks aligned on a small rock surface near the route.
 const z=-88,x=center(z)+3.0,y=ground(x,z);const g=new T.DodecahedronGeometry(1.15,1);g.scale(1.18,.85,.85);g.computeVertexNormals();
 const mat=new T.MeshStandardMaterial({map:map('v41/rock-color.jpg',1),normalMap:map('v41/rock-normal.jpg',1,1,false),color:0x777b72,roughness:.96});
 const stone=new T.Mesh(g,mat);stone.position.set(x,y+.57,z);stone.castShadow=true;stone.receiveShadow=true;scene.add(stone);collision.push({x,z,r:1.25,kind:'rock'});
 const mark=new T.MeshStandardMaterial({color:0x302e27,roughness:1});
 for(let j=0;j<3;j++){const a=V(x-.87+j*.25,y+.96,z+.57),b=V(x-.68+j*.25,y+.47,z+.81);const d=b.clone().sub(a);const m=new T.Mesh(new T.CylinderGeometry(.026,.047,d.length(),5),mark);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());scene.add(m);}
}

export function makeVaerath(scene,rig){
 // FBX file contains both geometry and 17 takes. Do not play ARKit pose library or attack clips.
 const bones={};rig.traverse(o=>{if(o.isBone)bones[o.name.replace(/^.*:/,'')]=o;});
 if(!bones.head||!bones.tail_09)throw new Error('Sakura: faltan los huesos head o tail_09.');
 const matCache={};
 function material(m){
  const match=String(m.name).match(/M_(Body|Details|Head|Wings)/i);if(!match)return new T.MeshStandardMaterial({color:0x294636,roughness:.77});
  const key=match[1][0].toUpperCase()+match[1].slice(1).toLowerCase();if(matCache[key])return matCache[key];
  const root='M_'+key+'_';
  return matCache[key]=new T.MeshStandardMaterial({name:'Vaerath_'+key,map:ftex(root+'BaseColor.jpg'),normalMap:ftex(root+'Normal.jpg',false),roughnessMap:ftex(root+'Roughness.jpg',false),metalness:0,roughness:1,side:key==='Wings'?T.DoubleSide:T.FrontSide,envMapIntensity:.09});
 }
 rig.traverse(o=>{if(o.isMesh){o.material=Array.isArray(o.material)?o.material.map(material):material(o.material);o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;const id=(o.name+' '+(Array.isArray(o.material)?o.material.map(m=>m?.name||'').join(' '):(o.material?.name||''))).toLowerCase();if(/teeth|tooth|fang|tusk|tongue|gum|mouthinner|mouth_inner|oral|mouth_inside|mouthinside|inside_mouth|mouthcavity|cavity|throat|saliva/i.test(id))o.visible=false;}});
 const mix=new T.AnimationMixer(rig),clips={};
 // Use the source closed-flight pose, not Idle's open jaw and not an extra
 // guessed rotation. Freeze every jaw channel, including alternate jaw bones.
 const jawBones=Object.values(bones).filter(b=>/(?:jaw|mandible|mouth|lip)/i.test(b.name));
 const flySource=rig.animations.find(c=>c.name.split('|').pop().toLowerCase()==='fly_forward');
 const jawClosed=new Map(jawBones.map(b=>{const q=b.quaternion.clone();const tr=flySource?.tracks.find(t=>t.name.endsWith(b.name+'.quaternion'));if(tr)q.fromArray(tr.createInterpolant().evaluate(0));
  const seal=/lip/i.test(b.name)?T.MathUtils.degToRad(8):T.MathUtils.degToRad(24);
  q.multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),seal));return [b,q];}));
 // Force a true closed-mouth rest pose: the flight clip is the base and we add
 // an experimental additional rotation so the teeth never remain exposed in idle.
 for(const name of ['Idle','Walk','Roar','Takeoff','Fly_Forward','Land']){
  const raw=rig.animations.find(c=>c.name.split('|').pop().toLowerCase()===name.toLowerCase());
  if(!raw)continue;const clip=raw.clone();
  // Remove root translation so movement follows the choreographed path, not FBX locomotion drift.
  clip.tracks=clip.tracks.filter(t=>!/(^|[|:])(?:Armature|root)\.position$/i.test(t.name)&&!/(?:jaw|mandible|mouth|lip)[^.]*\.(?:position|quaternion|scale)$/i.test(t.name));
  if(name==='Idle')for(const track of clip.tracks){
   const size=track.getValueSize(),values=track.values;
   if(track.name.endsWith('.quaternion')&&size===4){
    const reference=new T.Quaternion().fromArray(values,0),sample=new T.Quaternion();
    for(let i=0;i<values.length;i+=4)sample.fromArray(values,i).slerp(reference,.90).toArray(values,i);
   }else if(track.name.endsWith('.position')&&size===3){
    const reference=Array.from(values.slice(0,3));for(let i=0;i<values.length;i++)values[i]=reference[i%3]+.10*(values[i]-reference[i%3]);
   }
  }
  clips[name]=mix.clipAction(clip);
 }
 if(!clips.Idle||!clips.Walk||!clips.Roar||!clips.Takeoff||!clips.Fly_Forward)throw new Error('Sakura: faltan animaciones requeridas (Idle, Walk, Roar, Takeoff, Fly_Forward).');
 clips.Idle.play();mix.update(.15);for(const [b,q] of jawClosed)b.quaternion.copy(q);rig.updateMatrixWorld(true);rig.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.update()});
 const box=new T.Box3().setFromObject(rig,true),ct=box.getCenter(V());
 const head=bones.head.getWorldPosition(V()),tail=bones.tail_09.getWorldPosition(V());
 const shoulderCenter=bones.upperarm_l.getWorldPosition(V()).add(bones.upperarm_r.getWorldPosition(V())).multiplyScalar(.5);
 const hipCenter=bones.thigh_l.getWorldPosition(V()).add(bones.thigh_r.getWorldPosition(V())).multiplyScalar(.5);
 const d=shoulderCenter.clone().sub(hipCenter);d.y=0;if(d.lengthSq()<.001){d.copy(head).sub(tail);d.y=0;}
 const headHeight=head.y-box.min.y;
 const scale=9.7/Math.max(headHeight,box.getSize(V()).y*.55,.001);
 const outer=new T.Group(),pivot=new T.Group();outer.add(pivot);pivot.add(rig);
 rig.position.sub(ct);rig.position.y+=ct.y-box.min.y;
 pivot.scale.setScalar(scale);outer.rotation.y=-Math.atan2(d.x,d.z); // head faces +Z, towards the entering cadet.
 scene.add(outer);
 const baseYaw=outer.rotation.y;
 outer.updateMatrixWorld(true);rig.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.update();});
 const neutralBounds=new T.Box3().setFromObject(outer,true),frontReach=Math.max(neutralBounds.max.z,4);
 const broadStandOff=Math.max(17.5,frontReach+6.2);
 const startZ=Math.max(APPROACH.z,-142-neutralBounds.min.z);
 let closeStandOff=Math.max(12,frontReach+1.8);
 // The head has a calibrated forward axis in its OWN coordinates, not the line to an eye.
 const headQ=bones.head.getWorldQuaternion(new T.Quaternion());
 const faceForward=V(0,0,1).applyQuaternion(headQ.clone().invert());
 const faceUp=V(0,1,0).applyQuaternion(headQ.clone().invert());
 const headOrigin=bones.head.getWorldPosition(V()),eyeBones=[bones.eye_l,bones.eye_r].filter(Boolean);
 const eyeOrigin=eyeBones.length?eyeBones.reduce((v,b)=>v.add(b.getWorldPosition(V())),V()).multiplyScalar(1/eyeBones.length):headOrigin.clone();
 const snoutLength=T.MathUtils.clamp(frontReach-headOrigin.z,.5,4.2);
 let snoutLocal=V(0,-.12,snoutLength).applyQuaternion(headQ.clone().invert());
 const muzzleSamples=[],noseRefs=[];rig.traverse(o=>{
  if(!o.isSkinnedMesh)return;const a=o.geometry.attributes.position,si=o.geometry.attributes.skinIndex,sw=o.geometry.attributes.skinWeight;if(!si||!sw)return;
  const index=o.skeleton.bones.indexOf(bones.head);if(index<0)return;
  const p=V();for(let i=0;i<a.count;i++){let weight=0;for(let j=0;j<4;j++)if(si.array[i*si.itemSize+j]===index)weight+=sw.array[i*sw.itemSize+j];
   if(weight<.75)continue;o.getVertexPosition(i,p);p.applyMatrix4(o.matrixWorld);
   if(Math.abs(p.x-headOrigin.x)<1.15&&p.y>headOrigin.y-.15&&p.y<eyeOrigin.y+1.1&&p.z>headOrigin.z+.4)muzzleSamples.push({p:p.clone(),mesh:o,i});
  }
 });
 if(muzzleSamples.length>8){muzzleSamples.sort((a,b)=>b.p.z-a.p.z);
  const front=muzzleSamples[0].p.z;const nose=muzzleSamples.filter(r=>r.p.z>=front-.55).sort((a,b)=>b.p.y-a.p.y);const top=nose.slice(0,Math.max(3,Math.ceil(nose.length*.20)));const point=top.reduce((v,r)=>v.add(r.p),V()).multiplyScalar(1/top.length);
  // Use the actual skin vertices nearest the anatomical upper-nose anchor.
  top.sort((a,b)=>a.p.distanceToSquared(point)-b.p.distanceToSquared(point));noseRefs.push(top[0]);
  snoutLocal=point.sub(headOrigin).applyQuaternion(headQ.clone().invert());
 }
 // Calibrate the anatomical forward direction from the eyes toward the upper
 // nose, rather than assuming the idle head's world orientation is neutral.
 const anatomicalForward=headOrigin.clone().add(snoutLocal.clone().applyQuaternion(headQ)).sub(eyeOrigin);
 if(anatomicalForward.lengthSq()>.16&&anatomicalForward.z>.15){anatomicalForward.x=0;anatomicalForward.y=0;anatomicalForward.normalize();faceForward.copy(anatomicalForward).applyQuaternion(headQ.clone().invert());faceUp.copy(V(0,1,0).addScaledVector(anatomicalForward,-anatomicalForward.y).normalize()).applyQuaternion(headQ.clone().invert());}
 // Dorsal plates are anchored to the actual skin surface in the idle pose.
 // Only add a plate when a ray intersects the body near its supporting bone.
 const bodyMeshes=[];rig.traverse(o=>{if(o.isMesh)bodyMeshes.push(o)});
 const ray=new T.Raycaster(),plateMat=new T.MeshStandardMaterial({color:0x354b35,roughness:.77,metalness:.03});
 const plateGeo=new T.BufferGeometry();plateGeo.setAttribute('position',new T.Float32BufferAttribute([
  -.18,-.14,-.48,.18,-.14,-.48, .16,-.10,.48,-.16,-.10,.48, 0,.80,-.24,0,.31,.36
 ],3));plateGeo.setIndex([0,1,4,1,2,4,2,5,4,2,3,5,3,0,4,3,4,5,0,3,2,0,2,1]);plateGeo.computeVertexNormals();
 const plates=[];
 for(const name of ['spine_01','spine_02','spine_03','tail_01','tail_02','tail_03']){
  const b=bones[name];if(!b)continue;const bp=b.getWorldPosition(V());ray.set(V(bp.x,bp.y+4,bp.z),V(0,-1,0));
  const hit=ray.intersectObjects(bodyMeshes,false).find(h=>h.point.y>bp.y+.08&&h.point.y<bp.y+2.6&&/Vaerath_Body/.test((Array.isArray(h.object.material)?h.object.material[h.face?.materialIndex||0]:h.object.material)?.name||''));
  if(!hit)continue;const m=new T.Mesh(plateGeo,plateMat);m.position.copy(hit.point);m.position.y-=.11;m.scale.setScalar(name.startsWith('tail')?.62:1);m.castShadow=true;m.receiveShadow=true;scene.add(m);b.attach(m);plates.push(m);
 }
 // Tail mace: follows tail tip in world space, no unrigged object left behind.
 const club=new T.Group();outer.add(club);
 const clubMat=new T.MeshStandardMaterial({color:0x263e2d,roughness:.79,metalness:.02,normalMap:matCache.Body?.normalMap||null});
 const hornMat=new T.MeshStandardMaterial({color:0x3b4932,roughness:.75});
 club.add(new T.Mesh(new T.IcosahedronGeometry(.83,2),clubMat));
 for(let i=0;i<10;i++){const v=V(Math.cos(i*2.399)*Math.sqrt(1-(i*.18-.81)**2),i*.18-.81,Math.sin(i*2.399)*Math.sqrt(1-(i*.18-.81)**2));const p=new T.Mesh(new T.ConeGeometry(.20,.65,7),hornMat);p.position.copy(v.clone().multiplyScalar(.91));p.quaternion.setFromUnitVectors(V(0,1,0),v);club.add(p);}
 club.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
 let current='Idle';const baseHead=V();const nodBones=['neck_01','neck_02','neck_03','head'].map(n=>bones[n]).filter(Boolean);const q=new T.Quaternion(),parentQ=new T.Quaternion();const wingBones=[bones.wing_upper_l,bones.wing_upper_r];
 const pawSets=[],pawChains=[];
 for(const side of ['l','r'])for(const names of [[`hand_${side}`,`fingers_${side}`],[`foot_${side}`,`toes_${side}`]]){
  const samples=[];rig.traverse(mesh=>{
   if(!mesh.isSkinnedMesh)return;const {position,skinIndex,skinWeight}=mesh.geometry.attributes;if(!skinIndex||!skinWeight)return;
   const ids=new Set(names.map(n=>mesh.skeleton.bones.indexOf(bones[n])).filter(i=>i>=0));if(!ids.size)return;
   const p=V();for(let i=0;i<position.count;i++){let w=0;for(let j=0;j<4;j++)if(ids.has(skinIndex.array[i*4+j]))w+=skinWeight.array[i*4+j];if(w<.60)continue;mesh.getVertexPosition(i,p);p.applyMatrix4(mesh.matrixWorld);samples.push({mesh,i,y:p.y});}
  });
  samples.sort((a,b)=>a.y-b.y);if(samples.length){pawSets.push(samples.slice(0,Math.min(96,samples.length)));const front=names[0].startsWith('hand');pawChains.push((front?[`upperarm_${side}`,`lowerarm_${side}`,`hand_${side}`]:[`thigh_${side}`,`calf_${side}`,`foot_${side}`]).map(n=>bones[n]));}
 }
 if(pawSets.length!==4)throw new Error('Vaerath: no se encontraron las cuatro superficies de apoyo');
 function pawClearances(){outer.updateMatrixWorld(true);rig.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.update()});const p=V();return pawSets.map(set=>{let min=Infinity;for(const {mesh,i} of set){mesh.getVertexPosition(i,p);p.applyMatrix4(mesh.matrixWorld);min=Math.min(min,p.y-renderedGround(p.x,p.z));}return min;});}
 // Preserve the animation base each frame; no accumulation of procedural rotation.
 let saved=new Map();const controlled=[...new Set([...nodBones,...wingBones,...jawBones,...pawChains.flat()].filter(Boolean))];
 function play(name){if(!clips[name]||current===name)return;const a=clips[name];a.reset();a.enabled=true;a.setEffectiveWeight(1);a.setEffectiveTimeScale(name==='Walk'?.85:1);a.setLoop(T.LoopRepeat,Infinity);a.play();clips[current]?.crossFadeTo(a,.65,false);current=name;}
 function aim(b,from,to,strength,maxAngle){const v=from.clone().normalize(),w=to.clone().normalize();if(v.lengthSq()<.5||w.lengthSq()<.5)return;q.setFromUnitVectors(v,w);const angle=2*Math.acos(T.MathUtils.clamp(q.w,-1,1));q.slerp(new T.Quaternion(),1-Math.min(strength,maxAngle/Math.max(angle,.001)));b.parent.getWorldQuaternion(parentQ);q.premultiply(parentQ.clone().invert()).multiply(parentQ);b.quaternion.premultiply(q);b.updateWorldMatrix(false,true);}
 // Three separate neck segments extend in a continuous forward arc. Each world
 // direction is interpolated from the current animated pose, not folded back by CCD.
 function lowerNeck(amount,direction,target,lateral=0){
  const headBone=bones.head,chain=nodBones.slice(0,-1);
  const origins=chain.map((bone,i)=>{
   const next=nodBones[i+1],v=next.getWorldPosition(V()).sub(bone.getWorldPosition(V()));
   return Math.atan2(v.y,Math.max(.001,v.dot(direction)));
  });
  const pitches=[-34,-62,-76].map(a=>T.MathUtils.degToRad(a));
  for(let i=0;i<chain.length;i++){
   const bone=chain[i],next=nodBones[i+1],v=next.getWorldPosition(V()).sub(bone.getWorldPosition(V()));
   const pitch=T.MathUtils.lerp(origins[i],pitches[i],amount);
   const aimDir=direction.clone().multiplyScalar(Math.cos(pitch)).add(V(0,Math.sin(pitch),0));
   aim(bone,v,aimDir,1,[2.18,1.44,1.08][i]||.90);
  }
  const eye=headPos(),desired=target.clone().sub(eye).normalize();
  let pitch=T.MathUtils.clamp(Math.atan2(desired.y,Math.hypot(desired.x,desired.z)),-1.02,.18);
  const horizontal=V(desired.x,0,desired.z);if(horizontal.lengthSq()<.0001||horizontal.dot(direction)<.05)horizontal.copy(direction);horizontal.normalize().applyAxisAngle(V(0,1,0),lateral);
  const look=horizontal.multiplyScalar(Math.cos(pitch)).add(V(0,Math.sin(pitch),0));
  const worldUp=V(0,1,0).addScaledVector(look,-look.y).normalize();
  const faceRight=faceUp.clone().cross(faceForward).normalize(), worldRight=worldUp.clone().cross(look).normalize();
  const basis=new T.Matrix4().makeBasis(worldRight,worldUp,look);
  const localBasis=new T.Matrix4().makeBasis(faceRight,faceUp,faceForward).invert();
  const worldRot=new T.Quaternion().setFromRotationMatrix(basis.multiply(localBasis));
  headBone.parent.getWorldQuaternion(parentQ);headBone.quaternion.copy(parentQ.invert().multiply(worldRot));
  headBone.updateWorldMatrix(false,true);
  outer.updateMatrixWorld(true);
 }
 // Measure the lowered pose on the imported rig once. The final body stop is based
 // on the actual muzzle and eye reach, not the model origin or a magic distance.
 const calibration=new Map(controlled.map(b=>[b,b.quaternion.clone()]));
 lowerNeck(1,V(0,0,1),V(0,1.69,broadStandOff));
 const calibratedMuzzle=muzzlePos(),calibratedEye=headPos();
 const torsoFront=Math.max(...['spine_01','spine_02','spine_03','neck_01'].map(n=>bones[n]?.getWorldPosition(V()).z??0));
 closeStandOff=Math.max(frontReach+.9,calibratedMuzzle.z+2.35,calibratedEye.z+3.0,torsoFront+4.6);
 for(const [bone,rot] of calibration)bone.quaternion.copy(rot);outer.updateMatrixWorld(true);
 lowerNeck(1,V(0,0,1),V(0,1.69,closeStandOff));
 closeStandOff=Math.max(closeStandOff,muzzlePos().z+2.35,headPos().z+3.0);
 for(const [bone,rot] of calibration)bone.quaternion.copy(rot);outer.updateMatrixWorld(true);
 const initialStop=Math.max(broadStandOff,closeStandOff+2.6);
 const jawShellMat=new T.MeshStandardMaterial({color:0x4f6d56,roughness:.92,metalness:0});
 const upperLip=new T.Mesh(new T.SphereGeometry(.54,22,16),jawShellMat);
 upperLip.scale.set(1.24,.27,.58);
 upperLip.position.copy(snoutLocal.clone().multiplyScalar(.72)).add(V(0,-.19,.10));
 upperLip.castShadow=true; upperLip.receiveShadow=true;
 const lowerLip=new T.Mesh(new T.SphereGeometry(.50,22,16),jawShellMat);
 lowerLip.scale.set(1.14,.22,.62);
 lowerLip.position.copy(snoutLocal.clone().multiplyScalar(.70)).add(V(0,-.42,.04));
 lowerLip.castShadow=true; lowerLip.receiveShadow=true;
 const noseBridge=new T.Mesh(new T.SphereGeometry(.28,18,14),jawShellMat);
 noseBridge.scale.set(.92,.18,.42);
 noseBridge.position.copy(snoutLocal.clone().multiplyScalar(.82)).add(V(0,-.28,.16));
 noseBridge.castShadow=true; noseBridge.receiveShadow=true;
 bones.head.add(upperLip);bones.head.add(lowerLip);bones.head.add(noseBridge);
 const wideCenter=neutralBounds.getCenter(V());const wideSize=neutralBounds.getSize(V());
 function encounterDirection(state){const d=V(APPROACH.x-state.x,0,Math.min(startZ,state.z-8)-state.z);return d.normalize();}
 function eyeGoal(state){return V(state.x,ground(state.x,state.z)+1.69,state.z);}
 function faceGoal(state,direction){return eyeGoal(state).add(V(0,.12,0)).addScaledVector(direction,-2.15);}
 function palmGoal(state,direction){return eyeGoal(state).add(V(0,-.10,0)).addScaledVector(direction,-.58).addScaledVector(V(direction.z,0,-direction.x),.15);}
 // Solve the neck against the fixed upper-nose contact point. Keep torso and
 // legs untouched. Iterations are bounded and use only the three neck joints.
 function orientHead(target,direction){
  const hb=bones.head;
  for(let iteration=0;iteration<2;iteration++){const delta=target.clone().sub(headPos());
  const pitch=T.MathUtils.clamp(Math.atan2(delta.y,Math.hypot(delta.x,delta.z)),-1.02,.18);
  const horizontal=V(delta.x,0,delta.z);if(horizontal.dot(direction)<.1)horizontal.copy(direction);horizontal.normalize();
  const look=horizontal.multiplyScalar(Math.cos(pitch)).add(V(0,Math.sin(pitch),0));
  const up=V(0,1,0).addScaledVector(look,-look.y).normalize(),right=up.clone().cross(look).normalize();
  const src=new T.Matrix4().makeBasis(faceUp.clone().cross(faceForward).normalize(),faceUp,faceForward).invert();
  const wq=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(right,up,look).multiply(src));
  hb.quaternion.copy(hb.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(wq));hb.updateWorldMatrix(false,true);}
 }
 outer.traverse(o=>{if(o.isMesh)for(const m of Array.isArray(o.material)?o.material:[o.material]){if(m){m.opacity=1;m.transparent=false;m.alphaHash=false;m.depthWrite=true;m.needsUpdate=true;}}});
 const tempBox=new T.Box3();
 // Support solver for the visible entrance. A minimum over all paws alone can leave
 // both front paws airborne. Match stance independently for front/hind pairs.
 function stance55(stationary){
  outer.updateMatrixWorld(true);
  let gaps=pawClearances();
  if(!gaps.every(Number.isFinite))return;
  // Determine stance from the authored lift of each pair. Stationary: all four.
  const targets=stationary?[0,1,2,3]:[gaps[0]<=gaps[2]?0:2,gaps[1]<=gaps[3]?1:3];
  // Give the extended limbs enough reach, preserving the original animation of swing paws.
  const support=Math.min(...gaps);
  outer.position.y-=support;
  outer.updateMatrixWorld(true);
  for(let pass=0;pass<3;pass++){
   gaps=pawClearances();
   for(const i of targets){
    const chain=pawChains[i],paw=chain[2];
    if(!paw||Math.abs(gaps[i])<.012)continue;
    const target=paw.getWorldPosition(V()).add(V(0,-gaps[i],0));
    legTarget(chain,target,paw.getWorldQuaternion(new T.Quaternion()));
   }
   outer.updateMatrixWorld(true);
   gaps=pawClearances();
   const maxGap=Math.max(...targets.map(i=>gaps[i]));
   if(maxGap<=.018&&Math.min(...gaps)>=-.008)break;
   if(maxGap>.035&&pass<2){
    outer.position.y-=Math.min(.18,maxGap*.65);
    outer.updateMatrixWorld(true);
   }
  }
  // Avoid penetration, including the lifted feet during walking.
  const floor=Math.min(...pawClearances());
  if(Number.isFinite(floor)&&floor<-.008)outer.position.y-=floor;
  outer.updateMatrixWorld(true);
 }
 function plantOnGround(stationary){
  const clearances=pawClearances(),support=Math.min(...clearances);if(Number.isFinite(support))outer.position.y-=support;outer.updateMatrixWorld(true);
  // While stopped, use the actual paw surfaces to correct the other limbs. While
  // walking, keep the original lifted swing feet rather than pinning all four.
  if(stationary){for(let pass=0;pass<5;pass++){
   const gaps=pawClearances();for(let i=0;i<pawChains.length;i++){
    const [upper,lower,paw]=pawChains[i];if(!upper||!lower||!paw||!Number.isFinite(gaps[i])||Math.abs(gaps[i])<.025)continue;
    const target=paw.getWorldPosition(V()).add(V(0,-T.MathUtils.clamp(gaps[i],-.40,.40),0));
    const orientation=paw.getWorldQuaternion(new T.Quaternion());
    for(const b of [lower,upper]){const origin=b.getWorldPosition(V());aim(b,paw.getWorldPosition(V()).sub(origin),target.clone().sub(origin),.8,.18);}
    paw.quaternion.copy(paw.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(orientation));paw.updateWorldMatrix(false,true);
   }
  }
  const floor=Math.min(...pawClearances());if(Number.isFinite(floor))outer.position.y-=floor;outer.updateMatrixWorld(true);}
 }
 let plannedAdvance=null,planError=null,contactCache=null,launchY=null,boardingPose=null,boardingY=null,planning=null;
 const rigBones=Object.values(bones),overrideBase=new Map();
 const snapshot=()=>rigBones.map(b=>({q:b.quaternion.clone(),p:b.position.clone(),s:b.scale.clone()}));
 const restoreRig=(pose,w=1)=>{rigBones.forEach((b,i)=>{const a=pose[i];b.quaternion.slerp(a.q,w);b.position.lerp(a.p,w);b.scale.lerp(a.s,w);});outer.updateMatrixWorld(true);};
 const recordOverride=()=>rigBones.forEach(b=>{if(!overrideBase.has(b))overrideBase.set(b,{q:b.quaternion.clone(),p:b.position.clone(),s:b.scale.clone()});});
 // A single sagittal bow with a supporting foreleg crouch. No bone translations or scales.
 const bowRest=snapshot(),bowSpines=['spine_01','spine_02','spine_03'].map(n=>bones[n]);
 const rad=T.MathUtils.degToRad;
 function legTarget(chain,target,orientation){
  const [upper,lower,paw]=chain;if(!upper||!lower||!paw)return;
  const a=upper.getWorldPosition(V()),b=lower.getWorldPosition(V()),c=paw.getWorldPosition(V());
  const l1=a.distanceTo(b),l2=b.distanceTo(c),axis=target.clone().sub(a),d=T.MathUtils.clamp(axis.length(),Math.abs(l1-l2)+.005,l1+l2-.005);axis.normalize();
  const pole=b.clone().sub(a);pole.addScaledVector(axis,-pole.dot(axis));if(pole.lengthSq()<1e-7)pole.set(0,0,-1);pole.normalize();
  const along=(l1*l1+d*d-l2*l2)/(2*d),height=Math.sqrt(Math.max(0,l1*l1-along*along));
  const elbow=a.clone().addScaledVector(axis,along).addScaledVector(pole,height),end=a.clone().addScaledVector(axis,d);
  aim(upper,b.clone().sub(a),elbow.sub(a),1,Math.PI);const joint=lower.getWorldPosition(V());aim(lower,paw.getWorldPosition(V()).sub(joint),end.sub(joint),1,Math.PI);
  paw.quaternion.copy(paw.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(orientation));paw.updateWorldMatrix(false,true);
 }
 function bowShape(direction,eye,lean,drop){
  restoreRig(bowRest);outer.updateMatrixWorld(true);plantOnGround(true);
  const paws=pawChains.map(chain=>({p:chain[2].getWorldPosition(V()),q:chain[2].getWorldQuaternion(new T.Quaternion())}));
  const right=V(direction.z,0,-direction.x);
  for(const bone of bowSpines){const axis=right.clone().applyQuaternion(bone.parent.getWorldQuaternion(new T.Quaternion()).invert());bone.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(axis,rad(lean)));bone.updateWorldMatrix(false,true);}
  for(const i of [0,2])legTarget(pawChains[i],paws[i].p,paws[i].q);
  outer.updateMatrixWorld(true);
  const pitches=[-5-drop,-30-drop,-55-drop];
  for(let i=0;i<3;i++){const bone=nodBones[i],origin=bone.getWorldPosition(V()),next=nodBones[i+1].getWorldPosition(V()),p=rad(pitches[i]);aim(bone,next.sub(origin),direction.clone().multiplyScalar(Math.cos(p)).add(V(0,Math.sin(p),0)),1,rad(110));}
  orientHead(eye,direction);outer.updateMatrixWorld(true);
  const floor=Math.min(...pawClearances());if(Number.isFinite(floor))outer.position.y-=floor;outer.updateMatrixWorld(true);
 }
 function planBow(state,direction,close,plannedPalm,planHand){
  const original=snapshot(),origin=outer.position.clone(),eye=eyeGoal(state),right=V(direction.z,0,-direction.x);
  const handGoal=eye.clone().addScaledVector(direction,-.60).addScaledVector(right,.19).add(V(0,-.12,0));
  const goal=planHand?.(handGoal)||plannedPalm;if(!goal)return null;
  let best=null;
  function trial(lean,drop){
   outer.position.copy(close);outer.position.y=ground(close.x,close.z);outer.updateMatrixWorld(true);
   bowShape(direction,eye,lean,drop);
   for(let i=0;i<5;i++){const delta=goal.clone().sub(muzzlePos());delta.y=0;outer.position.add(delta);outer.updateMatrixWorld(true);orientHead(eye,direction);}
   const floor=Math.min(...pawClearances());if(Number.isFinite(floor))outer.position.y-=floor;outer.updateMatrixWorld(true);orientHead(eye,direction);
   const nose=muzzlePos(),error=nose.distanceTo(goal),paws=pawClearances();
   let footDistance=Infinity;for(const set of pawSets)for(const {mesh,i} of set){const p=mesh.getVertexPosition(i,V()).applyMatrix4(mesh.matrixWorld);footDistance=Math.min(footDistance,Math.hypot(p.x-state.x,p.z-state.z));}
   const root=outer.position.clone(),depth=eye.clone().sub(nose).dot(direction),headDepth=eye.clone().sub(headPos()).dot(direction);
   const valid=footDistance>1.15&&depth>.25&&headDepth>.65&&Math.max(...paws)<.25;
   const score=error+Math.max(0,.25-Math.min(depth,headDepth))*4+Math.max(0,1.15-footDistance)*4+Math.max(0,Math.max(...paws)-.12)*.5+Math.abs(lean-11)*.001+Math.abs(drop-7)*.001;
   const candidate={score,error,root,pose:snapshot(),handGoal:handGoal.toArray(),valid,lean,drop,footDistance,depth,paws};
   if(!best||(candidate.valid&&!best.valid)||(candidate.valid===best.valid&&score<best.score))best=candidate;
  }
  // Known good seed poses are tested first; search wider only when necessary.
  for(const [lean,drop] of [[9.5,14.25],[13,7.75],[9.5,12.75]])trial(lean,drop);
  if(!best.valid||best.error>.033){
   for(const lean of [7,10,13,16,19])for(const drop of [-6,0,6,12,18,24])trial(lean,drop);
   const seed=best;for(const lean of [seed.lean-2,seed.lean,seed.lean+2])for(const drop of [seed.drop-3,seed.drop-1.5,seed.drop,seed.drop+1.5,seed.drop+3])trial(lean,drop);
   const seed2=best;for(const lean of [seed2.lean-.5,seed2.lean,seed2.lean+.5])for(const drop of [seed2.drop-.75,seed2.drop-.25,seed2.drop+.25,seed2.drop+.75])trial(lean,drop);
  }
  // Fine alignment: measure the palm of the actual rig, not its nominal target.
  // Approach from outside the skin (5 mm), avoiding visible interpenetration.
  if(best?.valid&&planHand){
   restoreRig(best.pose);outer.position.copy(best.root);outer.updateMatrixWorld(true);
   const nose=muzzlePos(),surface=muzzleSurface(),n=surface?V(...surface.normal):direction.clone();
   if(n.dot(direction)<0)n.negate();const desired=nose.clone().addScaledVector(n,.005);
   let trialGoal=V(...best.handGoal),actual=planHand(trialGoal),bestGap=actual?actual.distanceTo(nose):Infinity;
   for(let i=0;i<5&&actual;i++){
    const diff=desired.clone().sub(actual);if(diff.length()<.001)break;
    trialGoal.add(diff.clampLength(0,.035));if(trialGoal.distanceTo(V(...best.handGoal))>.09)break;
    actual=planHand(trialGoal);if(!actual)break;const gap=actual.distanceTo(nose);
    if(gap<bestGap&&actual.clone().sub(nose).dot(n)>=-.002){bestGap=gap;best.handGoal=trialGoal.toArray();best.error=gap;}
   }
  }
  restoreRig(original);outer.position.copy(origin);outer.updateMatrixWorld(true);
  if(!best||!best.valid)return null;
  const waitRoot=best.root.clone().addScaledVector(direction,-.68);
  return {...best,waitRoot,valid:best.error<=.045};
 }
 let flightBend48=null;
 const gestureFilter51=poseFilter51();
 function pose(dt,state,palmTarget=null,plannedPalm=null,planHand=null){
  const {phase,elapsed:e}=state;if(phase<5){plannedAdvance=null;planError=null;contactCache=null;launchY=null;boardingPose=null;boardingY=null;planning=null;}
  for(const [b,a] of overrideBase){b.quaternion.copy(a.q);b.position.copy(a.p);b.scale.copy(a.s);}overrideBase.clear();
  for(const [b,r] of saved)b.quaternion.copy(r);saved.clear();
  const player=V(state.x,0,state.z),from=V(APPROACH.x,0,Math.min(startZ,state.z-8));
  const direction=encounterDirection(state).negate();
  const firstDistance=Math.max(0,from.distanceTo(player)-initialStop);
  // Never walk backwards because of a close entry; wait for the neck motion.
  const stand=player.clone().addScaledVector(direction,-Math.min(initialStop,from.distanceTo(player)));
  const close=player.clone().addScaledVector(direction,-Math.min(closeStandOff,stand.distanceTo(player)));
  const arrival=3+T.MathUtils.clamp(firstDistance/.78,6,27);
  const finalDistance=Math.max(0,stand.distanceTo(close)+(plannedAdvance??0));
  const entering=(phase===5&&firstDistance>.15&&e>=3&&e<arrival)||(phase===6&&finalDistance>.15&&e>=27&&e<34);
  const stage=encounter(phase,e,state.trust);
  const retreatWalk=stage.backward;
  const contactWalk=false; // controlled foot placement during the final 0.68 m approach
  const mounted=phase===7&&!!state.bondAnswer&&e>=MOUNT.black&&(!state.visualValidation||state.seatValidated);
  const airborne=mounted&&e>=MOUNT.takeoff, takeoffDuration=clips.Takeoff?.getClip().duration||2.5;
  const takingOff=airborne&&e<MOUNT.takeoff+takeoffDuration;
  const flying=airborne&&!takingOff;
  if(takingOff&&clips.Takeoff){play('Takeoff');clips.Takeoff.setLoop(T.LoopOnce,1);clips.Takeoff.clampWhenFinished=true;}
  else if(airborne&&clips.Fly_Forward)play('Fly_Forward');
  else play((entering||retreatWalk||contactWalk)?'Walk':'Idle');
  if(flying&&clips.Fly_Forward)clips.Fly_Forward.setEffectiveTimeScale(.74);
  // Freeze the idle base during the dialogue/hand exchange; cached neck poses
  // are not repeatedly applied on top of a varying base.
  // Crossfades must finish even while the visible contact pose is held.
  for(const a of Object.values(clips))a.paused=false;
  if(entering||retreatWalk||contactWalk){
   if(retreatWalk){
    const dur=clips.Walk.getClip().duration||1;
    if(clips.Walk.time<.02)clips.Walk.time=dur-.02;
    const u=T.MathUtils.clamp((stage.t-52)/5.5,0,1);clips.Walk.setEffectiveTimeScale(-Math.max(.06,RETREAT*6*u*(1-u)/5.5/1.35*(state.timelineRate??1)));
   }else if(contactWalk){const u=T.MathUtils.clamp((e-37)/5,0,1);clips.Walk.setEffectiveTimeScale(Math.max(.06,(plannedAdvance??CONTACT_ADVANCE)*6*u*(1-u)/5/1.35));
   }else{
    const second=phase===6,a=second?27:3,b=second?34:arrival,d=second?finalDistance:firstDistance;
    const p=T.MathUtils.clamp((e-a)/(b-a),0,1),speed=d*6*p*(1-p)/(b-a);
    clips.Walk.setEffectiveTimeScale(T.MathUtils.clamp(speed/1.35*(state.timelineRate??1),.03,1.8));
   }
  }
  mix.update(dt);
  if(retreatWalk&&clips.Walk.time<.02)clips.Walk.time=(clips.Walk.getClip().duration||1)-.02;
  for(const b of controlled)saved.set(b,b.quaternion.clone());
  const progress=phase<5?0:phase===5?smooth(3,arrival,e):1;
  const finalStep=phase<=5?0:phase===6?smooth(27,34,e):1;
  const pos=from.clone().lerp(stand,progress).lerp(close,finalStep);
  const visible=phase>=5;
  outer.visible=visible;
  outer.rotation.y=baseYaw+Math.atan2(direction.x,direction.z);
  const flight=flightMotion(airborne?e:MOUNT.takeoff);
  const flightForward=flight.forward,flightLift=flight.lift;
  pos.addScaledVector(direction,(plannedAdvance??0)*stage.approach-RETREAT*stage.retreat);
  if(contactCache){const offset=contactCache.waitRoot.clone().sub(close);offset.y=0;offset.addScaledVector(direction,-(plannedAdvance??0));pos.addScaledVector(offset,stage.approach);if(state.trust==='hand')pos.addScaledVector(direction,.68*stage.advance);}
  const launchGround=ground(pos.x,pos.z),right=V(direction.z,0,-direction.x),base=pos.clone();
  // Prefer a shallow curve on the side with more actual terrain clearance.
  // Compute once per launch; original straight route is the fallback.
  if(!airborne)flightBend48=null;
  if(airborne&&flightBend48===null){const safe=bend=>{for(let e2=MOUNT.takeoff;e2<=MOUNT.end+.01;e2+=.5){const f=flightMotion(e2);if(f.forward<20)continue;const curve=flightCurve(f.forward,bend),p=base.clone().addScaledVector(direction,f.forward).addScaledVector(right,curve.lateral);for(const offset of [-12,0,12]){const q=p.clone().addScaledVector(right,offset);if(mountainHeight(q.x,q.z)>((launchY??launchGround)+f.lift-4.0))return false;}}return true;};flightBend48=safe(1)?1:safe(-1)?-1:0;}
  const curve=flightCurve(flightForward,flightBend48??0);outer.rotation.y+=curve.turn;
  pos.addScaledVector(direction,flightForward).addScaledVector(right,curve.lateral);outer.position.set(pos.x,(airborne?(launchY??launchGround):launchGround)+flightLift,pos.z);
  for(const [b,rot] of jawClosed)b.quaternion.copy(rot);
  rig.traverse(o=>{if(o.morphTargetDictionary&&o.morphTargetInfluences)for(const [name,i] of Object.entries(o.morphTargetDictionary))if(/jaw|mouth|cheek|noseSneer/i.test(name))o.morphTargetInfluences[i]=0;});
  outer.updateMatrixWorld(true);
  if(visible){
   if(!airborne||!flight.released){
     if(phase===5||(phase===6&&e<19))stance55(!entering&&!retreatWalk&&!contactWalk&&!airborne);
     else plantOnGround(!entering&&!retreatWalk&&!contactWalk&&!airborne);
    }
   if(mounted&&!flight.released)launchY=outer.position.y;
   const target=eyeGoal(state);
   if(!mounted){
    // One pose owner: blend the full planted bow into the animated rig.
    if(phase===6&&e>=20&&plannedAdvance===null&&plannedPalm){
     contactCache=planBow(state,direction,close,plannedPalm,planHand);plannedAdvance=contactCache?contactCache.waitRoot.clone().sub(close).dot(direction):0;planError=contactCache?.error??null;
     if(!contactCache?.valid)console.warn('[Basgiath v59][CONTACT] No valid bow/contact plan',planError);
    }
    const bowWeight=contactCache?stage.approach*(1-stage.retreat):0;
    if(bowWeight>0){
     recordOverride();restoreRig(contactCache.pose,bowWeight);
     if(!airborne)outer.position.y=T.MathUtils.lerp(outer.position.y,contactCache.root.y+ground(outer.position.x,outer.position.z)-ground(contactCache.root.x,contactCache.root.z),bowWeight);
     outer.updateMatrixWorld(true);
     if(bowWeight<.999)orientHead(target,direction);
     const touch=state.trust==='hand'?stage.advance:0;
     if(bowWeight>.999&&touch>0&&touch<1&&stage.retreat===0){
      const f=touch;for(let i=0;i<pawChains.length;i++){const chain=pawChains[i],u=T.MathUtils.clamp(f*2-(i===0||i===3?0:1),0,1),p=chain[2].getWorldPosition(V());
       p.addScaledVector(direction,.68*(u-f));p.y+=.12*Math.sin(Math.PI*u);legTarget(chain,p,chain[2].getWorldQuaternion(new T.Quaternion()));}
     }
    }else orientHead(target,direction);
    // Keep the boarding footprint stable once the answer is over. Capture the
    // exact pose, not an arbitrary idle frame, and blend into Takeoff.
    if(phase===7&&state.bondAnswer&&e>=MOUNT.replyEnd&&!boardingPose){boardingPose=snapshot();boardingY=outer.position.y;}
   const wing=phase===6&&state.answer==='respect'?.10*smooth(19,25,e)*(1-smooth(25,33,e)):phase===7?.10*smooth(68,80,e):0;
   wingBones.forEach((b,i)=>b?.rotateZ(wing*(i?1:-1)));
   }
  }
  if(boardingPose&&phase===7&&e>=MOUNT.replyEnd){
   const w=1-smooth(MOUNT.takeoff,MOUNT.takeoff+.7,e);if(w>0){recordOverride();restoreRig(boardingPose,w);if(!flight.released&&boardingY!==null)outer.position.y=T.MathUtils.lerp(outer.position.y,boardingY,w);}
  }
  // Secondary breathing uses wing joints only, outside the calibrated bow and boarding.
  // Restore originals before next mixer update, never accumulate offsets or modify neck/hand.
  const restLife=visible&&!mounted&&!entering&&!retreatWalk&&((phase===5&&e>=arrival)||(phase===6&&e<19)||(phase===7&&e>=9.5&&e<MOUNT.replyEnd-1));
  const gesture51=gestureFilter51(gesture50(state.voiceId,state.voiceProgress),dt);state.gesture51=gesture51;
  const tt=state.total||0,blinkClock=(tt+1.1)%5.9,blink=Math.max(0,1-Math.abs(blinkClock-.13)/.13);
  // Use the rig's real eyelid morphs. No facial or skeletal change during the bow/contact/boarding.
  rig.traverse(o=>{if(o.morphTargetDictionary&&o.morphTargetInfluences)for(const [name,i] of Object.entries(o.morphTargetDictionary))if(/^eyeBlink/i.test(name))o.morphTargetInfluences[i]=restLife?blink*.94:0;});
  if(restLife){
   const fade=phase===5?smooth(arrival,arrival+1,e)*(1-smooth(48,50,e)):phase===6?smooth(0,1.2,e)*(1-smooth(16,19,e)):smooth(9.5,11.5,e)*(1-smooth(MOUNT.replyEnd-3,MOUNT.replyEnd-1,e));
   const deep=.6+.4*Math.sin(tt*.19),wave=Number.isFinite(state.breathPose)?state.breathPose:Math.sin(tt*1.19),gesture=gesture51,amount=(.045*wave*deep+gesture.wing)*fade;
   recordOverride();for(let i=0;i<wingBones.length;i++)wingBones[i]?.rotateZ(amount*(i?1:-1));
   bones.head?.rotateY((.018*Math.sin(tt*.61)+gesture.yaw)*fade);bones.head?.rotateX((.015*wave+gesture.pitch)*fade);bones.head?.rotateZ(gesture.roll*fade);
   for(const b of [bones.eye_l,bones.eye_r])b?.rotateY(.065*Math.sin(tt*.81)*fade);
   // Very small torso weight transfer, with front-paw positions held by existing IK.
   const paws=pawChains.map(c=>({p:c[2].getWorldPosition(V()),q:c[2].getWorldQuaternion(new T.Quaternion())}));
   if(bones.spine_02){bones.spine_02.rotateZ(.0035*Math.sin(tt*.47)*fade);bones.spine_02.rotateX(.003*wave*deep*fade);outer.updateMatrixWorld(true);for(const i of [0,2])legTarget(pawChains[i],paws[i].p,paws[i].q);}
  }
  if(visible&&(!airborne||!flight.released)){const floor=Math.min(...pawClearances());if(Number.isFinite(floor))outer.position.y-=floor;}
  for(const [b,rot] of jawClosed)b.quaternion.copy(rot);
  outer.updateMatrixWorld(true);bones.tail_09.getWorldPosition(baseHead);outer.worldToLocal(baseHead);club.position.copy(baseHead);
  if(bones.tail_08){let v=bones.tail_08.getWorldPosition(V());outer.worldToLocal(v);club.quaternion.setFromUnitVectors(V(0,1,0),baseHead.clone().sub(v).normalize());}
 }
 function eyePositions(){return [bones.eye_l,bones.eye_r].filter(Boolean).map(b=>b.getWorldPosition(V()));}
 function headPos(){const eyes=[bones.eye_l,bones.eye_r].filter(Boolean);return eyes.length?eyes.reduce((v,b)=>v.add(b.getWorldPosition(V())),V()).multiplyScalar(1/eyes.length):bones.head.getWorldPosition(V());}
 function muzzlePos(){
  if(noseRefs.length){const sum=V(),p=V();for(const {mesh,i} of noseRefs){mesh.getVertexPosition(i,p);sum.add(p.applyMatrix4(mesh.matrixWorld));}return sum.multiplyScalar(1/noseRefs.length);}
  return bones.head.getWorldPosition(V()).add(snoutLocal.clone().applyQuaternion(bones.head.getWorldQuaternion(new T.Quaternion())));
 }
 function muzzleSurface(){
  const ref=noseRefs[0];if(!ref)return null;
  const {mesh,i}=ref,g=mesh.geometry,idx=g.index;let ids;
  if(idx){for(let j=0;j<idx.count;j+=3){const a=idx.getX(j),b=idx.getX(j+1),c=idx.getX(j+2);if(a===i||b===i||c===i){ids=[a,b,c];break;}}}
  else {const j=Math.floor(i/3)*3;ids=[j,j+1,j+2];}
  if(!ids)return null;const [a,b,c]=ids.map(j=>mesh.getVertexPosition(j,V()).applyMatrix4(mesh.matrixWorld));
  const n=b.clone().sub(a).cross(c.clone().sub(a)).normalize();return {point:muzzlePos().toArray(),normal:n.toArray()};
 }
 function gazeError(state){const look=faceForward.clone().applyQuaternion(bones.head.getWorldQuaternion(new T.Quaternion())).normalize();const aim=eyeGoal(state).sub(headPos()).normalize();return T.MathUtils.radToDeg(look.angleTo(aim));}
 function wideLook(){return outer.position.clone().add(wideCenter.clone().applyAxisAngle(V(0,1,0),outer.rotation.y-baseYaw));}
 function frameDistance(camera){const vertical=Math.tan(T.MathUtils.degToRad(camera.fov/2)),horizontal=vertical*camera.aspect;return Math.max(wideSize.y/(1.35*vertical),wideSize.x/(1.52*horizontal))+Math.max(0,neutralBounds.max.z-wideCenter.z);}
 function forepawPos(side='r'){const paw=bones['hand_'+side]||bones.hand_r||bones.hand_l||bones.neck_01;return paw.getWorldPosition(V());}
 // Raycast the deformed mesh, then track the actual hit triangle (not an
 // internal bone or a fixed world-height guess) through all flight poses.
 let seatAnchor=null,seatNeighbours=[],seatTopology=null,seatMeasured=null,lastSeatY=null;const morphBounds53=new Map();
 const seatMeshes=[...bodyMeshes,...plates].filter(o=>o.visible&&o.geometry?.attributes.position);
 function vertexWorld(mesh,i){return mesh.getVertexPosition(i,V()).applyMatrix4(mesh.matrixWorld);}
 function anchorPoint(a){const v=V();a.ids.forEach((id,i)=>v.addScaledVector(vertexWorld(a.mesh,id),a.weights[i]));return v;}
 // Partition triangles by the bones that actually influence them. The union of
 // transformed bone-local AABBs bounds their convex weighted skinning, so a
 // narrow set of probes need not skin the entire dragon every frame.
 function prepareSeatTopology(){
  if(seatTopology)return;seatTopology=[];
  for(const mesh of seatMeshes){
   const g=mesh.geometry,idx=g.index,n=g.attributes.position.count,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,skinned=mesh.isSkinnedMesh&&si&&sw;
   const base=g.attributes.position,targets=g.morphAttributes.position||[];morphBounds53.set(mesh,targets.map(attr=>{const out=[0,0,0];for(let i=0;i<attr.count;i++){out[0]=Math.max(out[0],Math.abs(attr.getX(i)-(g.morphTargetsRelative?0:base.getX(i))));out[1]=Math.max(out[1],Math.abs(attr.getY(i)-(g.morphTargetsRelative?0:base.getY(i))));out[2]=Math.max(out[2],Math.abs(attr.getZ(i)-(g.morphTargetsRelative?0:base.getZ(i))));}return out;}));
   const torso=new Set(skinned?mesh.skeleton.bones.map((b,i)=>/^(?:.*:)?spine_0[123]$/i.test(b.name)?i:-1).filter(i=>i>=0):[]);
   const groups=g.groups.length?g.groups:[{start:0,count:idx?idx.count:n,materialIndex:0}];
   g.computeBoundingBox();const localSize=g.boundingBox.getSize(V()),cell53=Math.max(localSize.x,localSize.y,localSize.z)/28||1;const buckets=new Map(),vertexInfluences=new Map();
   function influences(i){if(vertexInfluences.has(i))return vertexInfluences.get(i);const list=[];if(skinned)for(let j=0;j<4;j++){const w=sw.array[i*sw.itemSize+j];if(w>0)list.push([si.array[i*si.itemSize+j],w]);}vertexInfluences.set(i,list);return list;}
   for(const group of groups){const mat=Array.isArray(mesh.material)?mesh.material[group.materialIndex]:mesh.material;const body=/Vaerath_Body/.test(mat?.name||'');
    for(let k=group.start;k+2<group.start+group.count;k+=3){const ids=[0,1,2].map(j=>idx?idx.getX(k+j):k+j),weights=ids.map(i=>influences(i).filter(([id])=>torso.has(id)).reduce((sum,[,w])=>sum+w,0));
     const dorsal=body&&weights.filter(w=>w>=.40).length>=2;
     const influencesUsed=[...new Set(ids.flatMap(i=>influences(i).map(([id])=>id)))].sort((a,b)=>a-b);
     const pos=g.attributes.position;const cell=[0,1,2].map(axis=>Math.floor(ids.reduce((sum,i)=>sum+pos.array[i*pos.itemSize+axis],0)/3/cell53)).join(',');const key=influencesUsed.join(',')+'|'+Number(dorsal)+'|'+cell;let bucket=buckets.get(key);if(!bucket){bucket={mesh,skinned,dorsal,triangles:[],verts:new Set(),boxes:new Map()};buckets.set(key,bucket);}
     bucket.triangles.push(ids);ids.forEach(i=>bucket.verts.add(i));
    }
   }
   for(const bucket of buckets.values()){
    for(const i of bucket.verts){const pos=V().fromBufferAttribute(g.attributes.position,i);
     if(skinned){const bind=pos.clone().applyMatrix4(mesh.bindMatrix);for(const [id] of influences(i)){if(!bucket.boxes.has(id))bucket.boxes.set(id,new T.Box3());bucket.boxes.get(id).expandByPoint(bind.clone().applyMatrix4(mesh.skeleton.boneInverses[id]));}}
     else{if(!bucket.boxes.has(-1))bucket.boxes.set(-1,new T.Box3());bucket.boxes.get(-1).expandByPoint(pos);}
    }
    seatTopology.push(bucket);
   }
  }
 }
 function dorsalHits(probes,nearby=null){
  prepareSeatTopology();outer.updateMatrixWorld(true);
  const results=probes.map(()=>({body:null,top:null})),minX=Math.min(...probes.map(p=>p.x)),maxX=Math.max(...probes.map(p=>p.x)),minZ=Math.min(...probes.map(p=>p.z)),maxZ=Math.max(...probes.map(p=>p.z));
  // Per mesh, cache exact composed bone transforms for this pose. The broad
  // phase uses transformed AABB centres/extents (same enclosing box as its 8 corners).
  // No probes or clearance tests are skipped. Morphing meshes retain the exact loader path.
  const matrices=new Map();
  function transforms(mesh,skinned){let data=matrices.get(mesh);if(data)return data;const prefix=new T.Matrix4().multiplyMatrices(mesh.matrixWorld,mesh.bindMatrixInverse||new T.Matrix4());
   const boxes=skinned?mesh.skeleton.bones.map(b=>new T.Matrix4().multiplyMatrices(prefix,b.matrixWorld).elements):[mesh.matrixWorld.elements];
   const morph=mesh.morphTargetInfluences?.some(w=>Math.abs(w)>1e-8),verts=new Map();
   const composed=skinned?boxes.map((m,i)=>new T.Matrix4().fromArray(m).multiply(mesh.skeleton.boneInverses[i]).multiply(mesh.bindMatrix).elements):null;
   // An active facial morph used to disable culling for the ENTIRE FBX mesh.
   // Expand the bind-pose broad phase by the maximum possible morph displacement.
   // The weighted skin transform is a convex combination of bone transforms;
   // max(abs(linear transform)*delta) over its bones safely bounds that displacement.
   let padX=0,padZ=0;if(morph){const delta=[0,0,0],bounds=morphBounds53.get(mesh)||[];for(let i=0;i<bounds.length;i++){const w=Math.abs(mesh.morphTargetInfluences[i]||0);for(let k=0;k<3;k++)delta[k]+=w*bounds[i][k];}for(const m of composed||boxes){padX=Math.max(padX,Math.abs(m[0])*delta[0]+Math.abs(m[4])*delta[1]+Math.abs(m[8])*delta[2]);padZ=Math.max(padZ,Math.abs(m[2])*delta[0]+Math.abs(m[6])*delta[1]+Math.abs(m[10])*delta[2]);}}

   const g=mesh.geometry,position=g.attributes.position,si=g.attributes.skinIndex,sw=g.attributes.skinWeight;
   const point=i=>{let v=verts.get(i);if(v)return v;v=V();if(composed&&!morph){const x=position.getX(i),y=position.getY(i),z=position.getZ(i);let a=0,b=0,c=0;for(let k=0;k<4;k++){const w=sw.array[i*sw.itemSize+k];if(!w)continue;const m=composed[si.array[i*si.itemSize+k]];a+=w*(m[0]*x+m[4]*y+m[8]*z+m[12]);b+=w*(m[1]*x+m[5]*y+m[9]*z+m[13]);c+=w*(m[2]*x+m[6]*y+m[10]*z+m[14]);}v.set(a,b,c);}else v=vertexWorld(mesh,i);verts.set(i,v);return v;};
   data={boxes,morph,point,padX,padZ};matrices.set(mesh,data);return data;
  }
  for(const bucket of seatTopology){const {mesh,skinned,dorsal}=bucket;if(!mesh.visible)continue;
   const {boxes,morph,point,padX,padZ}=transforms(mesh,skinned);let loX=Infinity,hiX=-Infinity,loZ=Infinity,hiZ=-Infinity;
   {for(const [id,b] of bucket.boxes){const m=boxes[skinned?id:0],x=(b.min.x+b.max.x)*.5,y=(b.min.y+b.max.y)*.5,z=(b.min.z+b.max.z)*.5,dx=(b.max.x-b.min.x)*.5,dy=(b.max.y-b.min.y)*.5,dz=(b.max.z-b.min.z)*.5;
    const cx=m[0]*x+m[4]*y+m[8]*z+m[12],cz=m[2]*x+m[6]*y+m[10]*z+m[14],rx=Math.abs(m[0])*dx+Math.abs(m[4])*dy+Math.abs(m[8])*dz,rz=Math.abs(m[2])*dx+Math.abs(m[6])*dy+Math.abs(m[10])*dz;
    loX=Math.min(loX,cx-rx);hiX=Math.max(hiX,cx+rx);loZ=Math.min(loZ,cz-rz);hiZ=Math.max(hiZ,cz+rz);}
    if(hiX+padX<minX-.1||loX-padX>maxX+.1||hiZ+padZ<minZ-.1||loZ-padZ>maxZ+.1)continue;}
   for(const ids of bucket.triangles){const a=point(ids[0]),b=point(ids[1]),c=point(ids[2]),ax=Math.min(a.x,b.x,c.x),bx=Math.max(a.x,b.x,c.x),az=Math.min(a.z,b.z,c.z),bz=Math.max(a.z,b.z,c.z);
    if(bx<minX-.1||ax>maxX+.1||bz<minZ-.1||az>maxZ+.1)continue;
    if(nearby)nearby.push([a,b,c]);
    const d=(b.z-c.z)*(a.x-c.x)+(c.x-b.x)*(a.z-c.z);if(Math.abs(d)<1e-9)continue;
    for(let i=0;i<probes.length;i++){const p=probes[i];if(p.x<ax||p.x>bx||p.z<az||p.z>bz)continue;
     const u=((b.z-c.z)*(p.x-c.x)+(c.x-b.x)*(p.z-c.z))/d,w=((c.z-a.z)*(p.x-c.x)+(a.x-c.x)*(p.z-c.z))/d,q=1-u-w;
     if(Math.min(u,w,q)<-1e-5)continue;const y=u*a.y+w*b.y+q*c.y,hit={mesh,ids,weights:[u,w,q],point:V(p.x,y,p.z)};
     if(!results[i].top||y>results[i].top.point.y)results[i].top=hit;
     if(dorsal&&(!results[i].body||y>results[i].body.point.y))results[i].body=hit;
    }
   }
  }return results;
 }
 function initSeat(state){
  const forward=encounterDirection(state).negate(),right=V(forward.z,0,-forward.x),neck=bones.neck_01.getWorldPosition(V()),probes=[],meta=[];
  for(const name of ['spine_03','spine_02','spine_01']){const bone=bones[name];if(!bone)continue;const p=bone.getWorldPosition(V());
   for(const back of [0,.55,1.10,1.65,2.2,2.75])for(const side of [0,.20,-.20,.40,-.40]){
    const c=p.clone().addScaledVector(forward,-back).addScaledVector(right,side),behind=neck.clone().sub(c).dot(forward);if(behind<.15||behind>8.5)continue;
    const i=probes.length;probes.push(c);for(const [u,w] of [[.28,0],[-.28,0],[0,.28],[0,-.28],[0,.70],[.25,.70],[-.25,.70]])probes.push(c.clone().addScaledVector(right,u).addScaledVector(forward,w));meta.push({i,p,side,behind});
   }
  }
  const hits=dorsalHits(probes),candidates=[];
  for(const {i,p,side,behind} of meta){const h=hits[i]?.body;if(!h||h.point.y<p.y-.20)continue;
   const neighbours=hits.slice(i,i+8).map(x=>x.top).filter(Boolean);if(neighbours.length<3)continue;
   const highest=Math.max(...neighbours.map(a=>a.point.y)),rise=highest-h.point.y;
   // Strictly torso-weighted anchors only. Avoid places with tall spikes or
   // wing surfaces directly over them. Keep rider near the centerline.
   const score=rise*.65+Math.abs(side)*4.0+Math.abs(behind-5.4)*1.3;
   candidates.push({h,neighbours,score});
  }
  if(!candidates.length){
   const spine=['spine_01','spine_02','spine_03'].map(n=>bones[n]?.getWorldPosition(V())).filter(Boolean),fallback=[];
   for(const bucket of seatTopology.filter(b=>b.dorsal))for(const ids of bucket.triangles){
    const [a,b,c]=ids.map(i=>vertexWorld(bucket.mesh,i)),p=a.clone().add(b).add(c).multiplyScalar(1/3),behind=neck.clone().sub(p).dot(forward);
    if(behind<.15||behind>8.5)continue;const nearest=spine.reduce((best,q)=>p.distanceToSquared(q)<p.distanceToSquared(best)?q:best,spine[0]);
    if(!nearest||p.y<nearest.y+.05||Math.abs(p.clone().sub(nearest).dot(right))>1.3)continue;
    const normal=b.clone().sub(a).cross(c.clone().sub(a)).normalize();if(normal.y<.25)continue;
    fallback.push({p,score:Math.abs(behind-5.4)*1.3+Math.abs(p.clone().sub(nearest).dot(right))*4});
   }
   fallback.sort((a,b)=>a.score-b.score);const samples=fallback.slice(0,32),check=dorsalHits(samples.map(s=>s.p));
   samples.forEach((s,i)=>{const h=check[i]?.body;if(h&&h.point.y>=s.p.y-.2)candidates.push({h,neighbours:[check[i].top||h],score:s.score+Math.max(0,(check[i].top?.point.y??h.point.y)-h.point.y)*2});});
  }
  candidates.sort((a,b)=>a.score-b.score);
  if(!candidates.length)return false;
  seatAnchor=candidates[0].h;seatNeighbours=candidates[0].neighbours;return true;
 }
 function mountSeat(state,dt=0){
  if(!seatAnchor&&!initSeat(state))return null;
  const p=anchorPoint(seatAnchor),f=encounterDirection(state).negate().applyAxisAngle(V(0,1,0),flightCurve(flightMotion(state.elapsed).forward,flightBend48??0).turn),r=V(f.z,0,-f.x);
  // Every rendered frame: probe an envelope around the eye and near plane,
  // including the forward sightline. Skin only clusters overlapping it.
  const offsets=[[0,0],[.45,0],[-.45,0],[0,.45],[0,-.45],[.45,.45],[-.45,.45],[.45,-.45],[-.45,-.45],[0,.95],[.45,.95],[-.45,.95]],nearby=[];
  const hits=dorsalHits(offsets.map(([u,w])=>p.clone().addScaledVector(r,u).addScaledVector(f,w)),nearby);
  const localTop=Math.max(p.y,clippedTop(nearby,p.x,p.z,.34),...hits.slice(0,9).map(h=>h.top?.point.y??p.y));
  const ahead=p.clone().addScaledVector(f,.65),forwardTop=Math.max(p.y,clippedTop(nearby,ahead.x,ahead.z,.28),...hits.slice(9).map(h=>h.top?.point.y??p.y));
  // Natural seated eye height above the real skin, with extra clearance only
  // where the current spike/wing geometry requires it. Never smooth downward
  // through a surface; only release excess clearance slowly.
  const airborneLift=.10*smooth(MOUNT.takeoff,MOUNT.takeoff+3,state.elapsed);const desired=Math.max(p.y+1.80+airborneLift,localTop+.88,forwardTop+.66);
  let extra=desired-p.y;
  if(lastSeatY!==null)extra=Math.max(extra,lastSeatY*Math.exp(-Math.max(0,dt)*2.5)+extra*(1-Math.exp(-Math.max(0,dt)*2.5)));
  const tri=new T.Triangle(),closest=V(),eye=p.clone().add(V(0,extra,0));let nearest=Infinity;
  for(const [a,b,c] of nearby){tri.set(a,b,c);tri.closestPointToPoint(eye,closest);nearest=Math.min(nearest,eye.distanceTo(closest));}
  lastSeatY=extra;seatMeasured={skinOffset:extra,verticalClearance:p.y+extra-localTop,forwardClearance:p.y+extra-forwardTop,localMeshDistance:Number.isFinite(nearest)?nearest:null,anchor:p.toArray(),probeCount:hits.length,nearbyTriangles:nearby.length};
  p.y+=extra;return p;
 }
 function mountLook(state,seat){const forward=encounterDirection(state).negate(),head=headPos(),flight=flightMotion(state.elapsed),curve=flightCurve(flight.forward,flightBend48??0),air=state.elapsed>=MOUNT.takeoff;
  const reveal=air?smooth(4,30,flight.lift):0,side=reveal*(.23+.19*Math.sin(curve.u*Math.PI))*(1-.70*smooth(.63,1,curve.u));const yaw=curve.turn+side+(state.flightYaw||0);forward.applyAxisAngle(V(0,1,0),yaw);
  const pitch=air?(-.025-.08*reveal+(state.flightPitch||0)):Math.atan2(T.MathUtils.clamp((head.y-seat.y)*.20-.55,-1.2,.55),14);
  return seat.clone().addScaledVector(forward,18).add(V(0,18*Math.tan(T.MathUtils.clamp(pitch,-.38,.28)),0));}
 function boardingRoute(start,seat){
  const triangles=[];const probes=[V(Math.min(start.x,seat.x)-8,0,Math.min(start.z,seat.z)-8),V(Math.max(start.x,seat.x)+8,0,Math.max(start.z,seat.z)+8)];dorsalHits(probes,triangles);
  return planClimb(start,seat,triangles,renderedGround,{radius:.30,step:.27,margin:5,height:2,gripReach:.50})||planClimb(start,seat,triangles,renderedGround,{radius:.30,step:.40,margin:6,height:5});
 }
 let muzzlePatch49=null,muzzlePatchAt=-Infinity;
 function contactPatch(eye,time){
  if(!muzzlePatch49||time-muzzlePatchAt>.35){const nose=muzzlePos(),triangles=[];dorsalHits([nose.clone().add(V(-.48,0,-.48)),nose.clone().add(V(.48,0,.48))],triangles);muzzlePatch49=triangles.filter(tr=>tr.some(p=>p.distanceTo(nose)<.62));muzzlePatchAt=time;}
  const tri=new T.Triangle(),q=V();return p=>{let best=Infinity,point=null,normal=null;for(const pts of muzzlePatch49){tri.set(...pts).closestPointToPoint(p,q);const d=q.distanceToSquared(p);if(d<best){best=d;point=q.clone();normal=tri.getNormal(V());}}if(normal&&normal.dot(eye.clone().sub(point))<0)normal.negate();return {distance:Math.sqrt(best),point,normal};};
 }
 function mountFootprint(){const grid=buildBodyGrid(rig,outer);return {x:outer.position.x,z:outer.position.z,yaw:outer.rotation.y,grid};}
 return {outer,pose,headPos,eyePositions,muzzlePos,muzzleSurface,gazeError,wideLook,frameDistance,palmGoal,pawClearances,
 pawPositions:()=>pawSets.map(set=>{let gap=Infinity,best=V();for(const {mesh,i} of set){const p=mesh.getVertexPosition(i,V()).applyMatrix4(mesh.matrixWorld),g=p.y-renderedGround(p.x,p.z);if(g<gap){gap=g;best=p;}}return best;}),
 wingPositions:()=>['l','r'].map(side=>(bones['wing_lower_'+side]||bones['wing_upper_'+side])?.getWorldPosition(V())||outer.position.clone()),
 wingHeight:()=>{const wingTips=['l','r'].map(side=>bones['wing_lower_'+side]||bones['wing_upper_'+side]?.children.find(b=>b.isBone)||bones['wing_upper_'+side]).filter(Boolean);return wingTips.length?wingTips.reduce((sum,b)=>sum+b.getWorldPosition(V()).y,0)/wingTips.length-outer.position.y:0;},forepawPos,mountSeat,mountLook,mountFootprint,boardingRoute,contactPatch,encounterDirection,contactPlan:()=>({advance:plannedAdvance,error:planError,valid:!!contactCache?.valid,handGoal:contactCache?.valid?contactCache.handGoal:null,bow:contactCache?{lean:contactCache.lean,drop:contactCache.drop,footDistance:contactCache.footDistance}:null}),seatClearance:()=>seatMeasured,startZ,initialStop,closeStandOff,clips:Object.keys(clips),scale};
}

export function createFirstPersonHand(scene,source,side='Right'){
 const rig=clone(source.scene),group=new T.Group();group.visible=false;group.add(rig);scene.add(group);
 rig.updateMatrixWorld(true);rig.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.update()});
 const bounds=new T.Box3().setFromObject(rig,true),k=1.69/Math.max(.01,bounds.getSize(V()).y);group.scale.setScalar(k);
 const bones=boneMap(rig,femaleNames),upper=bones[side+'Arm'],fore=bones[side+'ForeArm'],hand=bones[side+'Hand'];
 let thumb,middle;rig.traverse(o=>{if(o.isBone&&new RegExp(side+'HandThumb1(?:_|$)','i').test(o.name))thumb=o;if(o.isBone&&new RegExp(side+'HandMiddle1(?:_|$)','i').test(o.name))middle=o;});
 if(!upper||!fore||!hand||!thumb||!middle)throw new Error('Faltan huesos del brazo derecho de Cande');
 group.updateMatrixWorld(true);const wp=b=>b.getWorldPosition(V());
 const w=wp(hand),f=wp(middle).sub(w).normalize(),t=wp(thumb).sub(w);t.addScaledVector(f,-t.dot(f)).normalize();
 const handed=side==='Left'?-1:1; t.multiplyScalar(handed);const n=t.clone().cross(f).normalize(),sourceQ=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(t,f,n));
 const handBasis=hand.getWorldQuaternion(new T.Quaternion()).invert().multiply(sourceQ);
 const l1=wp(upper).distanceTo(wp(fore)),l2=wp(fore).distanceTo(w),palmLength=wp(middle).distanceTo(w)*.56;
 const palmRef=w.clone().addScaledVector(f,palmLength),samples=[];let count=0;const visibleMeshes=[];
 rig.traverse(o=>{
  if(!o.isSkinnedMesh){if(o.isMesh)o.visible=false;return;}
  const g=o.geometry,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,idx=g.index;
  if(!si||!sw){o.visible=false;return;}
  const accepted=new Set(o.skeleton.bones.map((b,i)=>new RegExp(side+'(?:Arm|ForeArm|Hand)','i').test(b.name)?i:-1).filter(i=>i>=0));
  const strength=i=>{let w=0;for(let j=0;j<4;j++)if(accepted.has(si.array[4*i+j]))w+=sw.array[4*i+j];return w;};
  const indices=[];for(let i=0;i+2<(idx?idx.count:g.attributes.position.count);i+=3){const tri=[0,1,2].map(j=>idx?idx.getX(i+j):i+j);if(tri.reduce((a,j)=>a+strength(j),0)/3>.55&&tri.every(j=>strength(j)>.08))indices.push(...tri);}
  if(!indices.length){o.visible=false;return;}
  const geo=g.clone();geo.clearGroups();geo.setIndex(indices);o.geometry=geo;count+=indices.length/3;
  const material=m=>{const m2=m.clone();if(m2.map)m2.map=blackUniform(m2.map,true);m2.side=T.DoubleSide;m2.roughness=.8;m2.metalness=0;m2.fog=false;return m2;};o.material=Array.isArray(o.material)?material(o.material[0]):material(o.material);o.visible=true;o.frustumCulled=false;o.castShadow=false;o.receiveShadow=false;visibleMeshes.push(o);
  const p=V();for(const i of new Set(indices)){o.getVertexPosition(i,p);p.applyMatrix4(o.matrixWorld);const delta=p.clone().sub(palmRef);if(Math.abs(delta.dot(f))<.025&&Math.abs(delta.dot(t))<.035)samples.push({mesh:o,i,depth:delta.dot(n)});}
 });
 if(!count)throw new Error('No se pudo extraer la malla real del brazo derecho');
 samples.sort((a,b)=>b.depth-a.depth);const palmSamples=samples.slice(0,Math.min(12,samples.length));
 const fingerJoints=[],digits=new Map();rig.traverse(b=>{const match=b.name.match(new RegExp(side+'Hand(Index|Middle|Ring|Pinky|Thumb)([123])(?:_|$)','i'));if(b.isBone&&match){const name=match[1].toLowerCase();if(!digits.has(name))digits.set(name,[]);digits.get(name).push({bone:b,num:+match[2]});if(+match[2]>=2||name==='thumb'&&+match[2]===1)fingerJoints.push(b);}});
 // Real skin samples on the finger pads, not just the terminal bone position.
 const pads=[];for(const [name,joints] of digits){joints.sort((a,b)=>a.num-b.num);const last=joints.at(-1)?.bone;if(!last)continue;const candidates=[];for(const mesh of visibleMeshes){const si=mesh.geometry.attributes.skinIndex,sw=mesh.geometry.attributes.skinWeight,idx=mesh.skeleton.bones.indexOf(last);if(idx<0)continue;for(const i of new Set(mesh.geometry.index.array)){let weight=0;for(let j=0;j<4;j++)if(si.array[4*i+j]===idx)weight+=sw.array[4*i+j];if(weight<.20)continue;const pos=mesh.getVertexPosition(i,V()).applyMatrix4(mesh.matrixWorld),delta=pos.clone().sub(wp(last));candidates.push({mesh,i,score:delta.dot(n)});}}candidates.sort((a,b)=>b.score-a.score);if(candidates.length)pads.push({name,joints:joints.map(x=>x.bone),samples:candidates.slice(0,5)});}

 const base=new Map([upper,fore,hand,...new Set([...digits.values()].flat().map(x=>x.bone))].map(b=>[b,b.quaternion.clone()])),actualPalm=V();let fingerRelax=0,padFit=null,padAngles=null,padFitAt=-Infinity;
 function measurePalm(){visibleMeshes.forEach(o=>o.skeleton.update());const result=V(),p=V();for(const {mesh,i} of palmSamples){mesh.getVertexPosition(i,p);result.add(p.applyMatrix4(mesh.matrixWorld));}return palmSamples.length?result.multiplyScalar(1/palmSamples.length):null;}
 function aimBone(b,end,target){const origin=wp(b),from=wp(end).sub(origin).normalize(),to=target.clone().sub(origin).normalize();if(from.lengthSq()<.5||to.lengthSq()<.5)return;const delta=new T.Quaternion().setFromUnitVectors(from,to),parent=b.parent.getWorldQuaternion(new T.Quaternion());b.quaternion.premultiply(parent.clone().invert().multiply(delta).multiply(parent));b.updateWorldMatrix(false,true);}
 function update(eye,st,dragon,overrideWeight=null,goalOverride=null,grip=null){
  const weight=overrideWeight??encounter(st.phase,st.elapsed,st.trust).extend;fingerRelax=0;
  group.visible=st.phase>=6&&weight>.01;if(!group.visible)return null;
  for(const [b,q] of base)b.quaternion.copy(q);group.position.set(0,0,0);group.updateMatrixWorld(true);
  const toward=grip?.toward?.clone()||dragon.encounterDirection(st),right=toward.clone().cross(V(0,1,0)).normalize(),up=V(0,1,0);
  const shoulder=eye.clone().addScaledVector(right,side==='Right'?.19:-.19).addScaledVector(up,-.32).addScaledVector(toward,-.04);
  const shoulderOrigin=wp(upper); // measure BEFORE mutating the parent
  group.position.copy(shoulder).sub(shoulderOrigin);group.updateMatrixWorld(true);
  const goal=(goalOverride||dragon.palmGoal(st,toward.clone().negate())).clone(),rest=shoulder.clone().addScaledVector(up,-.37).addScaledVector(toward,.16);const age=st.phase===7?48+st.elapsed:st.elapsed;
  // First separate along the outward muzzle normal, then lower the arm.
  if(!grip&&overrideWeight===null&&st.trust==='hand'&&age>=48.6&&age<52){const out=eye.clone().sub(dragon.muzzlePos()).normalize();goal.addScaledVector(out,.20*smooth(48.6,50,age));}
  const palm=rest.lerp(goal,weight);
  if(overrideWeight===null&&st.phase===6&&st.elapsed>34&&st.elapsed<37&&weight<.97)palm.addScaledVector(right,.006*Math.sin(st.total*11)*Math.sin(Math.PI*(st.elapsed-34)/3));
  let fingers=up.clone().addScaledVector(toward,.72).normalize(),thumbDir=right.clone().multiplyScalar(-1),normal=thumbDir.clone().cross(fingers).normalize();
  if(grip?.normal){normal=grip.normal.clone().negate().normalize();fingers=up.clone().addScaledVector(normal,-up.dot(normal));if(fingers.lengthSq()<.10)fingers=toward.clone().addScaledVector(normal,-toward.dot(normal));fingers.normalize();thumbDir=fingers.clone().cross(normal).normalize();}
  if(!grip&&overrideWeight===null&&st.trust==='hand'&&age>=42&&age<50){const hit=dragon.contactPatch(eye,st.total)(palm);if(hit?.normal&&hit.distance<.10){const desired=hit.normal.clone().negate().normalize();if(normal.dot(desired)>.20){normal.lerp(desired,.62*smooth(42,44,age)).normalize();fingers.addScaledVector(normal,-fingers.dot(normal)).normalize();thumbDir=fingers.clone().cross(normal).normalize();}}}
  const wrist=palm.clone().addScaledVector(fingers,-palmLength),axis=wrist.clone().sub(shoulder),dist=T.MathUtils.clamp(axis.length(),Math.abs(l1-l2)+.001,l1+l2-.012);axis.normalize();
  const along=(l1*l1+dist*dist-l2*l2)/(2*dist),h=Math.sqrt(Math.max(0,l1*l1-along*along)),pole=right.clone().multiplyScalar((side==='Right'?1:-1)*(grip?.style? .42+.22*grip.style.bend:.65)).add(V(0,-1,0));if(grip?.normal)pole.addScaledVector(grip.normal,.65);pole.addScaledVector(axis,-pole.dot(axis)).normalize();
  const elbow=shoulder.clone().addScaledVector(axis,along).addScaledVector(pole,h),wristReach=shoulder.clone().addScaledVector(axis,dist);
  aimBone(upper,fore,elbow);aimBone(fore,hand,wristReach);
  const worldQ=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(thumbDir,fingers,normal)).multiply(handBasis.clone().invert());
  hand.quaternion.copy(hand.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(worldQ));group.updateMatrixWorld(true);
  let originalPalm=measurePalm();
  // Align the actual skin centroid, not merely the wrist target, to the muzzle.
  if(originalPalm&&!grip&&overrideWeight===null&&st.trust==='hand'&&age>=42&&age<48.6&&weight>.97){
   const nearest=dragon.contactPatch(eye,st.total),hit=nearest(dragon.muzzlePos());
   if(hit.point&&hit.normal&&originalPalm.distanceTo(hit.point)<.11){const desired=hit.point.clone().addScaledVector(hit.normal,.006);let best=originalPalm.distanceTo(desired),saved=[upper,fore,hand].map(b=>b.quaternion.clone());
    for(let iteration=0;iteration<2;iteration++){const delta=desired.clone().sub(originalPalm).multiplyScalar(.82*smooth(42,44,age));if(delta.length()<.001)break;if(delta.length()>.065)delta.setLength(.065);const w=wp(hand).add(delta);if(w.distanceTo(shoulder)>l1+l2-.006)break;const ax=w.clone().sub(shoulder),d=ax.length();ax.normalize();const a=(l1*l1+d*d-l2*l2)/(2*d),hh=Math.sqrt(Math.max(0,l1*l1-a*a)),po=right.clone().multiplyScalar(.65).add(V(0,-1,0));po.addScaledVector(ax,-po.dot(ax)).normalize();aimBone(upper,fore,shoulder.clone().addScaledVector(ax,a).addScaledVector(po,hh));aimBone(fore,hand,w);hand.quaternion.copy(hand.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(worldQ));group.updateMatrixWorld(true);const trial=measurePalm();if(!trial||trial.distanceTo(desired)>best){[upper,fore,hand].forEach((b,i)=>b.quaternion.copy(saved[i]));group.updateMatrixWorld(true);break;}originalPalm=trial;best=trial.distanceTo(desired);saved=[upper,fore,hand].map(b=>b.quaternion.clone());}
   }
  }
  if(!grip&&overrideWeight===null&&st.trust==='hand'){
   const age=st.phase===7?48+st.elapsed:st.elapsed,relax=smooth(34,37,age)*(1-smooth(50,52,age));
   for(const [name,joints] of digits){const curve={index:.11,middle:.14,ring:.18,pinky:.20,thumb:.075}[name]||.12;
    for(const {bone:b,num} of joints){const child=b.children.find(c=>c.isBone);if(!child)continue;const axis=wp(child).sub(wp(b)).normalize().cross(normal).normalize().applyQuaternion(b.parent.getWorldQuaternion(new T.Quaternion()).invert());const a=curve*(num===1?.65:num===2?1:.55)*relax;if(axis.lengthSq()>.5){b.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(axis,a));b.updateWorldMatrix(false,true);fingerRelax=Math.max(fingerRelax,a);}}
   }group.updateMatrixWorld(true);padFit=null;
  }
  if(grip){ // Light, individually alternating flexion on reaching the actual skin.
   for(const b of fingerJoints){const child=b.children.find(c=>c.isBone);if(!child)continue;const ax=wp(child).sub(wp(b)).normalize().cross(normal).normalize().applyQuaternion(b.parent.getWorldQuaternion(new T.Quaternion()).invert());b.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(ax,grip.style?.curl??.12));b.updateWorldMatrix(false,true);}group.updateMatrixWorld(true);
  }
  if(!grip&&overrideWeight===null&&st.trust==='hand'&&age>=42&&age<52){
   const nearest=dragon.contactPatch(eye,st.total),points=[...palmSamples,...pads.flatMap(p=>p.samples.slice(0,2))];let push=0,out=null;
   visibleMeshes.forEach(o=>o.skeleton.update());for(const {mesh,i} of points){const p=mesh.getVertexPosition(i,V()).applyMatrix4(mesh.matrixWorld),h=nearest(p);if(h?.point&&h.normal&&h.distance<.18){const signed=p.clone().sub(h.point).dot(h.normal);if(.004-signed>push){push=.004-signed;out=h.normal;}}}
   if(out&&push>.001){const w=wp(hand).addScaledVector(out,Math.min(.15,push)),ax=w.clone().sub(shoulder),d=T.MathUtils.clamp(ax.length(),Math.abs(l1-l2)+.001,l1+l2-.012);ax.normalize();const a=(l1*l1+d*d-l2*l2)/(2*d),hh=Math.sqrt(Math.max(0,l1*l1-a*a)),po=right.clone().multiplyScalar(.65).add(V(0,-1,0));po.addScaledVector(ax,-po.dot(ax)).normalize();aimBone(upper,fore,shoulder.clone().addScaledVector(ax,a).addScaledVector(po,hh));aimBone(fore,hand,shoulder.clone().addScaledVector(ax,d));hand.quaternion.copy(hand.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(worldQ));group.updateMatrixWorld(true);}
  }
  const measured=measurePalm();if(measured)actualPalm.copy(measured);else actualPalm.copy(wp(hand)).addScaledVector(fingers,palmLength).addScaledVector(normal,.012);
  return actualPalm.clone();
 }
 function viewStats(camera){
  if(!group.visible)return null;let total=0,inside=0,behind=0;const p=V(),view=V(),min=V(Infinity,Infinity,Infinity),max=V(-Infinity,-Infinity,-Infinity);
  for(const mesh of visibleMeshes){const idx=mesh.geometry.index;for(const i of new Set(idx.array)){mesh.getVertexPosition(i,p).applyMatrix4(mesh.matrixWorld);view.copy(p).applyMatrix4(camera.matrixWorldInverse);total++;if(view.z>=-camera.near){behind++;continue;}p.project(camera);min.min(p);max.max(p);if(Math.abs(p.x)<=1&&Math.abs(p.y)<=1&&Math.abs(p.z)<=1)inside++;}}
  return {total,inside,behind,min:min.toArray(),max:max.toArray(),palm:actualPalm.toArray(),fingerRelax,padFit};
 }
 function armClearance(route,eye){const points=[eye,wp(upper),wp(fore),wp(hand)],minRadius=[.035,.027,.023];let clearance=Infinity;for(let i=0;i<points.length-1;i++){const a=points[i],b=points[i+1],n=Math.max(1,Math.ceil(a.distanceTo(b)/.035));for(let j=0;j<=n;j++){if(i===2&&j===n)continue;const hit=route.nearest(a.clone().lerp(b,j/n));clearance=Math.min(clearance,hit.distance-minRadius[i]);}}return clearance;}
 return {update,armClearance,reach:l1+l2,hide:()=>{group.visible=false;},triangles:count,fingerRelax:()=>fingerRelax,palmPosition:()=>group.visible?actualPalm.clone():null,visible:()=>group.visible,viewStats};
}

function waterWorld(scene,boulder,ledge,reflectionHDR,renderer,collision){
 const clock={value:0},W=new URL('../assets/private/v443/',import.meta.url).href,impact=waterfallImpact();
 const loadWater=(name)=>{const t=tl.load(W+name);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;};
 const normalLake=loadWater('lake-normal.jpg'),normalFall=loadWater('fall-normal.jpg'),normalCalm=loadWater('calm-normal.jpg'),foamMap=loadWater('foam-opacity.jpg'),foamNormal=loadWater('foam-normalgl.jpg');
 const skyMap=reflectionHDR||tl.load(BASE+'v41/sky-v41.jpg');if(!reflectionHDR)skyMap.colorSpace=T.SRGBColorSpace;
 const rt=new T.WebGLRenderTarget(globalThis.BasgiathCompat?.low?256:mobile()?384:640,globalThis.BasgiathCompat?.low?192:mobile()?256:384,{type:renderer.extensions.has("EXT_color_buffer_float")?T.HalfFloatType:T.UnsignedByteType,depthBuffer:true});
 const reflectionMatrix=new T.Matrix4(),reflectionReady={value:0},waterObjects=[];
 const bedMap=assetTex('river_small_rocks-color.jpg');
 const uniforms={clock,lakeLevel:{value:LAKE_Y},impactXZ:{value:new T.Vector2(impact.x,impact.z)},impactWidth:{value:impact.width},skyMap:{value:skyMap},normalLake:{value:normalLake},normalFall:{value:normalFall},normalCalm:{value:normalCalm},foamMap:{value:foamMap},foamNormal:{value:foamNormal},bedMap:{value:bedMap},reflectMap:{value:rt.texture},reflectMatrix:{value:reflectionMatrix},reflectReady:reflectionReady,fogColor:{value:scene.fog.color},fogDensity:{value:scene.fog.density},kind:{value:0}};
 const vertexShader=`attribute float waterDepth; varying vec3 wp; varying vec3 wn; varying vec2 wuv; varying float dep;
 void main(){wp=(modelMatrix*vec4(position,1.)).xyz;wn=normalize(mat3(modelMatrix)*normal);wuv=uv;dep=waterDepth;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`;
 const fragmentShader=`varying vec3 wp;varying vec3 wn;varying vec2 wuv;varying float dep;uniform float clock,kind,fogDensity,reflectReady,lakeLevel,impactWidth;uniform vec2 impactXZ;
 uniform sampler2D skyMap,normalLake,normalFall,normalCalm,foamMap,foamNormal,bedMap,reflectMap;uniform mat4 reflectMatrix;uniform vec3 fogColor;
 void main(){
  if(dep<.002&&kind<1.5)discard;
  float fall=step(1.5,kind),stream=(1.-fall)*smoothstep(-43.,-35.,wp.z);
   float above=wp.y-lakeLevel;
   if(fall>.5&&above<.008)discard;
   float flow=fall*smoothstep(.06,1.8,above);
   vec3 N=normalize(mix(wn,vec3(0.,1.,0.),fall*(1.-flow))),eye=normalize(cameraPosition-wp);if(dot(N,eye)<0.)N=-N;
  vec3 tangent=normalize(vec3(1.,0.,0.)-N*N.x),bitangent=normalize(cross(N,tangent));
  vec2 p=wp.xz;float t=clock;
  vec2 uv=mix(p*.22,vec2(wp.x*.22,wp.z*.22-wp.y*.25),flow);
  vec2 drift=vec2(.018,.013+stream*.14+flow*.60)*t;
  vec3 n1=mix(texture2D(normalLake,uv+drift).xyz,texture2D(normalFall,uv-drift).xyz,flow)*2.-1.;
  vec3 n2=texture2D(normalCalm,uv*1.83-drift*.67).xyz*2.-1.;
  vec3 ripple=normalize(vec3(n1.xy*.66+n2.xy*.34,1.));
  float strength=.19+stream*.19+flow*.49;
  vec3 n=normalize(N+tangent*ripple.x*strength+bitangent*ripple.y*strength);
  vec3 r=reflect(-eye,n);vec2 env=vec2(fract(atan(r.z,r.x)/6.2831853+.5),.5+asin(clamp(r.y,-1.,1.))/3.14159265);
  vec3 refl=min(texture2D(skyMap,env).rgb,vec3(6.));
  vec4 proj=reflectMatrix*vec4(wp,1.);vec2 puv=proj.xy/max(proj.w,.001)+ripple.xy*.010;
  if(flow<.98&&reflectReady>.5&&proj.w>0.&&all(greaterThan(puv,vec2(.01)))&&all(lessThan(puv,vec2(.99))))refl=mix(refl,texture2D(reflectMap,puv).rgb,.82*(1.-flow));
  float fres=.035+.86*pow(1.-max(dot(n,eye),0.),5.);
  float deep=1.-exp(-dep*.95);
  vec3 bed=texture2D(bedMap,p*.36+ripple.xy*.025).rgb;
  vec3 base=mix(bed*vec3(.48,.51,.44),vec3(.035,.062,.066),deep);
  vec3 col=mix(base,refl,fres*(1.-fall*.76));col=mix(col,vec3(.19,.25,.24),fall*.22);
  float glint=pow(max(dot(reflect(-normalize(vec3(-.48,.70,-.50)),n),eye),0.),115.);
  col+=vec3(.85,.78,.61)*glint*.42;
  float f=texture2D(foamMap,uv*2.3-drift*1.7).r;
  float shore=(1.-smoothstep(.02,.17,dep))*.38;
  float drop=smoothstep(.24,.78,1.-abs(wn.y));float turbulence=flow*(.035+.24*drop*smoothstep(.24,.78,f)) + stream*.12*smoothstep(.6,.85,f);
   // Same world-space foam on both surfaces. Expanding turbulence from the impact,
   // irregular edge, moving broken rings. No rectangular patch.
   vec2 delta=p-impactXZ;float dist=length(delta/vec2(impactWidth*1.45,3.8));
   float ef=texture2D(foamMap,p*.62+vec2(.04,-.09)*t).r;
   float broad=(1.-smoothstep(.30,2.0,dist+.27*(ef-.5)))*smoothstep(.12,.70,ef);
   float rings=(.5+.5*sin(dist*20.-t*3.5+ef*4.))*smoothstep(.24,.64,ef)*(1.-smoothstep(.8,2.4,dist));
   float splash=clamp(.65*broad+.35*rings+(1.-smoothstep(.08,.56,dist))*.72,0.,1.);
   turbulence=max(turbulence,splash*(1.-flow*.65));
  float foam=clamp(turbulence+shore*smoothstep(.38,.78,f),0.,.94);
  float detail=texture2D(foamNormal,uv*2.3-drift*1.7).z;
  col=mix(col,vec3(.86,.91,.88)*(.82+.18*detail),foam);
  float fog=1.-exp(-pow(length(cameraPosition-wp)*fogDensity,2.));col=mix(col,fogColor,fog);
  float alpha=fall>0.?smoothstep(0.,.055,wuv.x)*(1.-smoothstep(.945,1.,wuv.x))*smoothstep(.008,.06,above):1.;
  gl_FragColor=vec4(col,alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`;
 function material(kind){return new T.ShaderMaterial({side:T.DoubleSide,transparent:kind===2,depthWrite:kind!==2,uniforms:{...uniforms,kind:{value:kind}},vertexShader,fragmentShader});}
 const waterMat=material(0),fallMat=material(2);
 // One mesh spans lake + stream. Signed depth is interpolated continuously and
 // the shader clips the land; there are no overlapping lake/stream rectangles.
 const waterGeo=new T.PlaneGeometry(46,137,138,411);waterGeo.rotateX(-Math.PI/2);waterGeo.translate(-29,0,-20.5);
 const pos=waterGeo.attributes.position,depth=new Float32Array(pos.count);
 for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i),y=waterSurfaceY(z);pos.setY(i,y);depth[i]=waterDepth(x,z);}
 waterGeo.setAttribute('waterDepth',new T.BufferAttribute(depth,1));waterGeo.computeVertexNormals();
 const continuous=new T.Mesh(waterGeo,waterMat);scene.add(continuous);waterObjects.push(continuous);
 // Water descends from the high rear hillside, following its continuous terrain.
 // Rocky flanks use the closed boulder scan; no floating open ledge geometry.
 const wet=m=>{const n=m.clone();n.color.multiplyScalar(.84);n.roughness=.78;n.metalness=0;return n;};
 const flank=[];
 for(let i=0;i<30;i++){const f=.05+i/30*.86,a=fallsAt(f),side=i%2?1:-1,x=a.x+side*(a.width+range(2.5,5.0)),z=a.z;
  if(ridgeHeight(x,z)<1.1||approachClear(x,z,3.5))continue;const size=range(2.8,6.8);if(!freeProp(collision,x,z,size*.75)||flank.some(q=>Math.hypot(x-q.x,z-q.z)<(size+q.s)*.48))continue;flank.push({x,z,s:size,yaw:range(0,6.28)});}
 groundPlacements(boulder,flank,.95);for(const p of flank)addRockCollision(collision,boulder,p);instances(scene,boulder,flank,true,wet);
 const ledgeProps=[];for(let i=0;i<12;i++){const f=.12+i*.061,a=fallsAt(f),side=i%2?1:-1,size=2.5+(i%3)*.55,x=a.x+side*(a.width+size*.75),z=a.z;if(approachClear(x,z,size*.5)||!freeProp(collision,x,z,size*.45))continue;ledgeProps.push({x,z,s:size,yaw:side*Math.PI/2+i*.31});}
 groundPlacements(ledge,ledgeProps,.34);instances(scene,ledge,ledgeProps,true,wet);for(const p of ledgeProps)addRockCollision(collision,ledge,p);
 const fp=[],fu=[],fi=[];const N=190,M=24;
 for(let i=0;i<=N;i++){const f=i/N;
  for(let j=0;j<=M;j++){const u=j/M,a=fallsAt(f,u*2-1);fp.push(a.x,a.y+.008*Math.sin(u*19+f*12),a.z);fu.push(u,f);}
  if(i<N)for(let j=0;j<M;j++){const a=i*(M+1)+j;fi.push(a,a+M+1,a+1,a+1,a+M+1,a+M+2);}}
 const fg=new T.BufferGeometry();fg.setAttribute('position',new T.Float32BufferAttribute(fp,3));fg.setAttribute('uv',new T.Float32BufferAttribute(fu,2));fg.setIndex(fi);fg.computeVertexNormals();
 const fd=new Float32Array(fp.length/3);for(let i=0;i<fd.length;i++){
 const x=fp[i*3],y=fp[i*3+1],z=fp[i*3+2];fd[i]=T.MathUtils.lerp(Math.max(.02,LAKE_Y-ground(x,z)),.55,smooth(LAKE_Y+.08,LAKE_Y+1.8,y));
 }fg.setAttribute('waterDepth',new T.Float32BufferAttribute(fd,1));
 const falling=new T.Mesh(fg,fallMat);falling.name='v51 rocky waterfall course';scene.add(falling);waterObjects.push(falling);
 const cv=document.createElement('canvas');cv.width=cv.height=64;const ctx=cv.getContext('2d'),grad=ctx.createRadialGradient(32,32,0,32,32,32);grad.addColorStop(0,'rgba(235,245,240,.70)');grad.addColorStop(.48,'rgba(235,245,240,.26)');grad.addColorStop(1,'rgba(235,245,240,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,64,64);
 const foam=tl.load(W+'spray.png'),sprays=[];for(let i=0;i<(mobile()?36:64);i++){const a=new T.Sprite(new T.SpriteMaterial({map:foam,transparent:true,depthWrite:false,opacity:.4}));scene.add(a);sprays.push(a);}
 let lastReflect=-99;
 const mirror=new T.PerspectiveCamera(),look=V(),refUp=V(),clip=new T.Plane(V(0,1,0),-LAKE_Y);
 const bias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
 function update(t){clock.value=t;uniforms.fogDensity.value=scene.fog.density;
  for(let i=0;i<sprays.length;i++){const f=(t*.54+i*.071)%1;sprays[i].position.set(impact.x+Math.sin(i*7.2)*f*impact.width*2.3,LAKE_Y+.10+Math.sin(f*Math.PI)*.88,impact.z+Math.cos(i*1.7)*f*3.4);sprays[i].scale.setScalar(.25+f*1.8);sprays[i].material.opacity=(1-f)*.49;}
 }
 function reflect(camera,t){
  if(t-lastReflect<(mobile()?.32:.15)||camera.position.distanceTo(V(-29,LAKE_Y,-61))>65||camera.position.y<LAKE_Y+.12)return;
  lastReflect=t;mirror.copy(camera);mirror.position.copy(camera.position);mirror.position.y=2*LAKE_Y-camera.position.y;
  camera.getWorldDirection(look);look.y=-look.y;refUp.set(0,1,0).applyQuaternion(camera.quaternion);refUp.y=-refUp.y;mirror.up.copy(refUp);mirror.lookAt(mirror.position.clone().add(look));mirror.updateMatrixWorld(true);
  reflectionMatrix.copy(bias).multiply(mirror.projectionMatrix).multiply(mirror.matrixWorldInverse);
  const oldRT=renderer.getRenderTarget(),oldClip=renderer.clippingPlanes,oldShadow=renderer.shadowMap.autoUpdate;
  const hidden=[...waterObjects,...sprays].map(o=>[o,o.visible]);hidden.forEach(([o])=>o.visible=false);
  try{renderer.shadowMap.autoUpdate=false;renderer.clippingPlanes=[clip];renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene,mirror);reflectionReady.value=1;}
  finally{renderer.setRenderTarget(oldRT);renderer.clippingPlanes=oldClip;renderer.shadowMap.autoUpdate=oldShadow;hidden.forEach(([o,v])=>o.visible=v);}
 }
 return {update,reflect,dispose:()=>rt.dispose()};

}

// Tight ground-level footprint, sampled from the rendered/skinned geometry.
// A wing high above the character no longer blocks her with an empty rectangle.
function buildBodyGrid(root,outer){
 const step=.50,cells=new Set(),v=V(),inv=new T.Matrix4().copy(outer.matrixWorld).invert(),tmp=new T.Matrix4(),k=outer.scale.x;
 const record=(x,z)=>cells.add(Math.floor(x/step)+','+Math.floor(z/step));
 root.updateWorldMatrix(true,true);outer.updateWorldMatrix(true,true);inv.copy(outer.matrixWorld).invert();
 root.traverse(o=>{
  if(!o.isMesh||!o.geometry?.attributes.position)return;
  if(o.isSkinnedMesh)o.skeleton.update();
  tmp.multiplyMatrices(inv,o.matrixWorld);
  const a=o.geometry.attributes.position,pts=new Float32Array(a.count*3);
  for(let i=0;i<a.count;i++){o.getVertexPosition(i,v);v.applyMatrix4(tmp).multiplyScalar(k);pts.set([v.x,v.y,v.z],i*3);if(v.y>=-.3&&v.y<=2.22)record(v.x,v.z);}
  // Sample edges intersecting the player's vertical band; closes sparse mesh gaps.
  const idx=o.geometry.index,nn=idx?idx.count:a.count;
  for(let i=0;i+2<nn;i+=3){
   const ids=[idx?idx.getX(i):i,idx?idx.getX(i+1):i+1,idx?idx.getX(i+2):i+2].map(j=>j*3);
   if(ids.every(j=>pts[j+1]>2.22)||ids.every(j=>pts[j+1]<-.3))continue;
   for(let m=0;m<3;m++){
    const a=ids[m],b=ids[(m+1)%3],dx=pts[b]-pts[a],dy=pts[b+1]-pts[a+1],dz=pts[b+2]-pts[a+2];
    const count=Math.min(30,Math.max(1,Math.ceil(Math.hypot(dx,dy,dz)/.28)));
    for(let q=0;q<=count;q++){let t=q/count,y=pts[a+1]+t*dy;if(y>=-.3&&y<=2.22)record(pts[a]+t*dx,pts[a+2]+t*dz);}
   }
  }
 });return {step,cells};
}
const motionClip=(clip)=>{if(!clip)return null;const c=clip.clone();
 c.tracks=c.tracks.filter(t=>!/(^|[|:])(?:Armature|root)\.position$/i.test(t.name));
 // Keep the hips in place horizontally. Preserve the small vertical oscillation.
 for(const track of c.tracks){if(!/DEF-Spine_02\.position$/i.test(track.name))continue;const a=track.values;for(let i=0;i<a.length;i+=3){a[i]=a[0];a[i+2]=a[2];}}
 return c;
};
const wrapAngle=a=>Math.atan2(Math.sin(a),Math.cos(a));
function insideValleyBox(x,z,yaw,hx,hz,extra=.8){
 const c=Math.cos(yaw),s=Math.sin(yaw);
 for(const u of [-hx,0,hx])for(const v of [-hz,0,hz]){
  const xx=x+c*u+s*v,zz=z-s*u+c*v;
  if(!valleyClear(xx,zz,extra)||ridgeHeight(xx,zz)>1.15)return false;
 }return true;
}

export function population(scene,eu,mountain,obstacles){
 const residents=[],palette=ADULT_PALETTES,flyClip=eu.animations.find(c=>c.name==='Fly'),walkClip=eu.animations.find(c=>c.name==='Walk'),idleClip=eu.animations.find(c=>c.name==='Idle Stand');
 const walkBounds=(()=>{const p=poseTemplate(eu,'eu',false),r=cleanDragon(clone(eu.scene)),m=new T.AnimationMixer(r),bounds=new T.Box3();
 if(walkClip){const c=motionClip(walkClip);m.clipAction(c).play();
 for(let i=0;i<8;i++){m.setTime(c.duration*i/8);r.updateMatrixWorld(true);r.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.update()});bounds.union(new T.Box3().setFromObject(r,true));}}
 m.stopAllAction();return bounds.isEmpty()?{x:p.sz.x*.5,z:p.sz.z*.5}:{x:Math.max(Math.abs(bounds.min.x-p.ct.x),Math.abs(bounds.max.x-p.ct.x),p.sz.x*.5),z:Math.max(Math.abs(bounds.min.z-p.ct.z),Math.abs(bounds.max.z-p.ct.z),p.sz.z*.5)};})();

 function animated(tint,height,clip){
  const r=cleanDragon(clone(eu.scene)),p=poseTemplate(eu,'eu',false),outer=new T.Group(),inner=new T.Group();outer.add(inner);inner.add(r);inner.position.set(-p.ct.x,-p.minY,-p.ct.z);const k=height/p.sz.y;outer.scale.setScalar(k);
  r.traverse(o=>{if(o.isMesh){o.material=Array.isArray(o.material)?o.material.map(m=>dragonMaterial(m,o,tint)):dragonMaterial(o.material,o,tint);o.receiveShadow=true;o.castShadow=false;o.frustumCulled=false;}});
  const mixer=new T.AnimationMixer(r);let action=null,idleAction=null;
  if(clip){let c=motionClip(clip);action=mixer.clipAction(c).play();action.time=range(0,c.duration);action.setEffectiveTimeScale(clip===walkClip?.74:.85);}
  if(clip===walkClip&&idleClip){idleAction=mixer.clipAction(motionClip(idleClip)).play();idleAction.setEffectiveWeight(0);}
  scene.add(outer);mixer.update(0);outer.updateMatrixWorld(true);r.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.update()});
   // Use the actual animation's floor, not the idle pose floor (different in Sakura/European clips).
   const box=new T.Box3().setFromObject(outer,true);
   if(clip===walkClip)inner.position.y-=box.min.y/k;
   else if(clip===flyClip){inner.position.y-=box.getCenter(V()).y/k;}
   return {outer,rig:r,mixer,action,idleAction,forwardYaw:p.forwardYaw,hx:Math.max(p.sz.x*.5,clip===walkClip?walkBounds.x:0)*k+.25,hz:Math.max(p.sz.z*.5,clip===walkClip?walkBounds.z:0)*k+.25};
 }
 function footprint(d,x=d.px,z=d.pz,yaw=d.outer.rotation.y){return {x,z,yaw,hx:d.hx,hz:d.hz,grid:d.grid};}
 function spawnSafe(d,sx,sz){
  const points=[[sx,sz]];for(let r=3;r<=18;r+=3)for(let i=0;i<16;i++){const a=i*Math.PI/8;points.push([sx+r*Math.cos(a),sz+r*Math.sin(a)]);}
  for(const [x,z] of points)for(let i=0;i<8;i++){
   const yaw=d.kind==='walk'?d.forwardYaw+d.seed+i*Math.PI/4:d.outer.rotation.y+i*Math.PI/4;
   if(!insideValleyBox(x,z,yaw,d.hx,d.hz)||waterMask(x,z,1.8)||Math.hypot(x,z)<13||approachClear(x,z,Math.max(d.hx,d.hz))||Math.hypot(x-5,z+44)<12)continue;
   const b=footprint(d,x,z,yaw);
   if(obstacles.some(o=>boxClearance(o.x,o.z,b,o.r+.28)<0))continue;
   if(residents.some(o=>o.kind!=='fly'&&o.placed&&Math.hypot(x-o.px,z-o.pz)<Math.min(12,Math.max(d.hx,d.hz)+Math.max(o.hx,o.hz))))continue;
   d.x=d.wx=d.px=x;d.z=d.wz=d.pz=z;d.outer.rotation.y=yaw;d.heading=yaw-(d.forwardYaw||0);d.outer.position.set(x,ground(x,z),z);d.placed=true;return true;
  }return false;
 }
 for(const [i,spec] of populationSpec.entries()){
  const kind=spec.kind,tint=palette[spec.color][Math.floor(i/5)%3],h=range(5.5,7.3),site=spec.site||[0,-60,0],x=site[0],z=site[1],seed=range(0,6.28);
  if(kind==='rest'){
   const useMountain=i%2===0,src=useMountain?mountain:eu,knd=useMountain?'mountain':'eu',sit=useMountain||i%3!==0,p=poseTemplate(src,knd,sit);
   const d=normalizedDragon(src,knd,tint,h,x,z,range(0,6.28),sit);scene.add(d.outer);
   residents.push({kind,d,outer:d.outer,x,z,h,seed,next:range(2,14),px:x,pz:z,hx:p.sz.x*d.outer.scale.x*.5+.9,hz:p.sz.z*d.outer.scale.x*.5+.9});
  }else{
   const d=animated(tint,h,kind==='fly'?flyClip:walkClip);
   residents.push({...d,kind,x,z,h,seed,next:range(2,14),step:0,wx:x,wz:z,px:x,pz:z,heading:seed,walkWeight:0,radius:site[2]||5});
  }
 }
 // Validate all ground residents against the real mountain and vegetation. Prefer
 // reserved habitats, then search other free regions instead of spawning in rock.
 for(const d of residents)if(d.kind!=='fly'){
  let ok=spawnSafe(d,d.x,d.z);
  if(!ok)for(const [x,z] of [[39,-38],[-39,15],[15,6],[35,-117],[-18,-15],[20,-65],[42,-92],[0,-72],[-47,-22],[-9,-123]]){if(spawnSafe(d,x,z)){ok=true;break;}}
  d.placed=ok;d.outer.visible=ok;if(!ok)continue;
  d.outer.updateMatrixWorld(true);d.grid=buildBodyGrid(d.kind==='rest'?d.d.still:d.rig,d.outer);d.gridAt=0;
 }
 // Conservative hull used for creature route planning, not player collision.
 function safe(d,x,z,yaw,st){
  const b=footprint(d,x,z,yaw),r=Math.hypot(b.hx,b.hz);
  if(Math.hypot(x-d.x,z-d.z)>d.radius+.5||!insideValleyBox(x,z,yaw,d.hx,d.hz)||waterMask(x,z,1.6)||Math.hypot(x-5,z+44)<12+r*.3||approachClear(x,z,r))return false;
  if(gridClearance(st.x,st.z,b,.65)<0||boxClearance(st.x,st.z,b,.30)<0)return false;
  if((st.npcCapsules||[]).some(n=>boxClearance(n.x,n.z,b,n.r+.30)<0))return false;
  if(obstacles.some(o=>Math.hypot(x-o.x,z-o.z)<r+o.r&&boxClearance(o.x,o.z,b,o.r+1.1)<0))return false;
  return !residents.some(o=>o!==d&&o.kind!=='fly'&&o.placed&&Math.hypot(x-o.px,z-o.pz)<Math.min(15,Math.max(d.hx,d.hz)+Math.max(o.hx,o.hz)));
 }
 function update(dt,st,sound){const t=st.total,air53=st.phase===7&&st.seatValidated&&st.elapsed>=MOUNT.takeoff;
  for(const [i,d] of residents.entries()){
   if(d.kind!=='fly'&&!d.placed){d.outer.visible=false;d.live=false;continue;}
    let x=d.x,z=d.z,y=0,yaw=d.outer.rotation.y,active=true;const a=t*(.033+i*.0013)+d.seed;
   if(d.kind==='fly'){
    const rx=35+(i%4)*6,rz=57+(i%3)*9;x=Math.sin(a)*rx;z=-61+Math.cos(a)*rz;y=55+(i%4)*9+3*Math.sin(a*1.4);yaw=Math.atan2(Math.cos(a)*rx,-Math.sin(a)*rz)+(d.forwardYaw||0);
   }else if(d.kind==='walk'){
    const goalX=d.x+d.radius*Math.sin(t*.105+d.seed),goalZ=d.z+d.radius*Math.cos(t*.105+d.seed);
    const desired=Math.atan2(goalX-d.wx,goalZ-d.wz),motion=walkStep51(d,desired,dt);
    const candidate=motion.heading,nx=d.wx+Math.sin(candidate)*motion.speed*dt,nz=d.wz+Math.cos(candidate)*motion.speed*dt;
    const moved=dt>0&&safe(d,nx,nz,candidate+d.forwardYaw,st);
    let turning=false;if(moved){d.wx=nx;d.wz=nz;d.heading=candidate;d.pace=motion.speed;}else{d.pace=Math.max(0,(d.pace||0)-dt*1.8);if(dt>0&&Math.abs(wrapAngle(candidate-d.heading))>.001&&safe(d,d.wx,d.wz,candidate+d.forwardYaw,st)){d.heading=candidate;turning=true;}}
    x=d.wx;z=d.wz;yaw=d.heading+d.forwardYaw;
    d.walkWeight=T.MathUtils.lerp(d.walkWeight,moved?Math.min(1,motion.speed/.48):turning?.35:0,1-Math.exp(-dt*3));
    d.action?.setEffectiveWeight(d.walkWeight);d.action?.setEffectiveTimeScale(Math.max(turning?.36:.15,(d.pace||0)/.84*.74));d.idleAction?.setEffectiveWeight(1-d.walkWeight);
   }
   if(d.kind!=='fly')y=ground(x,z)-.10;
   const distance=Math.hypot(st.x-x,st.z-z);active=distance<(d.kind==='fly'?135:mobile()?50:78);
   if(st.phase>=5&&((d.kind==='fly'&&!(st.phase===7&&st.seatValidated&&st.elapsed>=MOUNT.takeoff))||(d.kind!=='fly'&&Math.hypot(x-4,z+109)<38)))active=false;
   if(d.kind==='fly'&&st.phase===7&&st.elapsed>=MOUNT.takeoff){y+=21+(i%3)*6; if(distance<40)active=false;}
   d.outer.position.set(x,y,z);d.outer.rotation.y=yaw;
   if(d.kind==='rest'){
     const animate=active&&!air53&&distance<(mobile()?34:51);
     d.d.still.visible=!animate;d.d.dragon.visible=animate;
     if(animate)d.d.animateRest(dt,t,st.phase);

    }
   else if(active){d.animDebt53=(d.animDebt53||0)+dt;const interval=air53&&d.kind!=='fly'?.15:distance>45?.07:0;if(d.animDebt53>=interval){d.mixer.update(Math.min(.25,d.animDebt53));d.animDebt53=0;}}
   d.outer.visible=active;d.px=x;d.pz=z;d.live=active;
   if(!air53&&active&&d.kind==='rest'&&distance<12&&d.d.dragon.visible&&t>=d.gridAt){d.gridAt=t+.65;d.outer.updateMatrixWorld(true);d.grid=buildBodyGrid(d.d.dragon,d.outer);}
   if(!air53&&active&&d.kind==='walk'&&distance<20&&t>=d.gridAt){d.gridAt=t+.22;d.outer.updateMatrixWorld(true);d.grid=buildBodyGrid(d.rig,d.outer);}
   if(active&&st.phase<=4&&t>=d.next){d.next=t+range(12,27);if(distance<55){sound.play(d.kind==='fly'?'wing':distance<15?'breath':'roar',{x,y:y+d.h*.6,z},d.kind==='fly'?.18:.31,.9+rand()*.2);if(d.kind==='fly')thought(st,'fly','Desde acá puedo apreciar mucho mejor su tamaño. En las ilustraciones de las aulas no parecía tan enorme.');}}
   if(active&&d.kind==='walk'&&d.walkWeight>.5&&distance<20&&t>=d.step){d.step=t+1.4;sound.play('heavy',{x,y,z},.24,1.1);if(distance<13)thought(st,'cross','No parece haberme visto. Voy a procurar que siga siendo así.');}
  }
 }
 function blocked(x,z,px,pz){return residents.some(d=>d.kind!=='fly'&&d.placed&&d.live&&d.outer.visible&&Math.hypot(x-d.px,z-d.pz)<Math.hypot(d.hx,d.hz)+3&&blocksGrid(x,z,px,pz,footprint(d),.43));}
 return {update,blocked,residents,occupiedAll:(x,z,r=.4)=>residents.some(d=>d.kind!=='fly'&&d.placed&&Math.hypot(x-d.px,z-d.pz)<Math.hypot(d.hx,d.hz)+3&&gridClearance(x,z,footprint(d),r)<0),occupied:(x,z,r=.4)=>residents.some(d=>d.kind!=='fly'&&d.placed&&d.outer.visible&&Math.hypot(x-d.px,z-d.pz)<Math.hypot(d.hx,d.hz)+3&&gridClearance(x,z,footprint(d),r)<0)};
}

// Camera stays at human eye height. Fit actual eyes and muzzle by turning gently,
// never by changing the lens on the hand choice. Shared with the real-rig test.
export function contactCameraTarget(eye,toward,eyes,muzzle){
 const right=toward.clone().cross(V(0,1,0)).normalize(),points=[...eyes,muzzle];
 const az=points.map(p=>{const d=p.clone().sub(eye);return Math.atan2(d.dot(right),Math.max(.12,d.dot(toward)));});
 const yaw=T.MathUtils.clamp((Math.min(...az)+Math.max(...az))*.5,-.32,.32);
 const dir=toward.clone().multiplyScalar(Math.cos(yaw)).addScaledVector(right,Math.sin(yaw));
 const el=points.map(p=>{const d=p.clone().sub(eye);return Math.atan2(d.y,Math.max(.12,d.dot(dir)));});
 const pitch=T.MathUtils.clamp((Math.min(...el)+Math.max(...el))*.5,-.32,.48);
 return eye.clone().addScaledVector(dir,4).add(V(0,4*Math.tan(pitch),0));
}

export async function createTrilla(onStatus){
 // Count actual loader items (including textures discovered by GLTF/FBX).
 // Audio has its own decoded-buffer completion barrier below.
 const tracker={started:0,finished:0,stage:'Preparando el valle',failures:[]};
 const managers=[T.DefaultLoadingManager,manager],restores=[];
 for(const m of managers){const start=m.itemStart,end=m.itemEnd,error=m.itemError,pending=new Map();m.itemStart=function(url){tracker.started++;pending.set(url,(pending.get(url)||0)+1);return start.call(m,url);};m.itemEnd=function(url){const n=pending.get(url)||0;if(n){pending.set(url,n-1);tracker.finished++;onStatus(tracker.stage,{done:tracker.finished,total:tracker.started});}return end.call(m,url);};m.itemError=function(url){if(pending.get(url))tracker.failures.push(url);return error.call(m,url);};restores.push(()=>{m.itemStart=start;m.itemEnd=end;m.itemError=error;});}
 let tracking=true;const stopTracking=()=>{if(tracking){tracking=false;restores.forEach(f=>f());}};
 const stageStatus=msg=>{tracker.stage=msg;onStatus(msg,{done:tracker.finished,total:tracker.started});};

 let renderer;try{renderer=new T.WebGLRenderer({antialias:!(globalThis.BasgiathCompat?.low),powerPreference:globalThis.BasgiathCompat?.mobile?'default':'high-performance'});}catch(err){stopTracking();throw err;}
 if(renderer.debug)renderer.debug.onShaderError=(gl,program)=>{throw new Error('No se pudo compilar un material gráfico: '+(gl.getProgramInfoLog(program)||'shader incompatible').slice(0,140))};
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const canvas=renderer.domElement;let disposed681=false;canvas.addEventListener?.('webglcontextlost',e=>{if(disposed681)return;e.preventDefault();globalThis.dispatchEvent(new CustomEvent('basgiath-3d-lost',{detail:'trilla'}))});canvas.id='trilla3dCanvas';canvas.style.cssText='position:fixed;inset:0;z-index:2;width:100%;height:100%;pointer-events:none;display:none';document.body.appendChild(canvas);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(67,1,.045,420);scene.add(camera);
 scene.background=new T.Color(0xa6b1ad);scene.fog=new T.FogExp2(0xa6b1a3,.015);
 const sky=atmosphericSky(scene),sunDir=V(-.48,.70,-.50).normalize();
 const hemi=new T.HemisphereLight(0xdce6e8,0x806143,1.02);scene.add(hemi);
 const sun=new T.DirectionalLight(0xffe0ad,3.20);sun.castShadow=true;sun.shadow.mapSize.set(globalThis.BasgiathCompat?.low?512:mobile()?1024:2048,globalThis.BasgiathCompat?.low?512:mobile()?1024:2048);
 Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:1,far:125});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.035;sun.shadow.bias=-.00012;scene.add(sun,sun.target);
 const rim=new T.DirectionalLight(0xc0dce6,.48);rim.position.set(15,10,18);scene.add(rim);
 const collision=[];let valleySound=null,waterSystem=null;
 const sceneFade=document.getElementById('tSceneFade');
 function dispose(){
 if(disposed681)return;disposed681=true;
 if(sceneFade)sceneFade.style.opacity='0';
 try{valleySound?.dispose()}catch(err){console.warn(err)}try{waterSystem?.dispose()}catch(err){console.warn(err)}canvas.remove();const geos=new Set(),mats=new Set(),texs=new Set();
 scene.traverse(o=>{if(o.skeleton)o.skeleton.dispose?.();if(o.geometry)geos.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){mats.add(m);for(const v of Object.values(m))if(v?.isTexture)texs.add(v);for(const t of m.userData?.ownedTextures48||[])texs.add(t);if(m.uniforms)for(const u of Object.values(m.uniforms))if(u?.value?.isTexture)texs.add(u.value);}});
 if(scene.environment)texs.add(scene.environment);if(contactTex)texs.add(contactTex);if(uniformWeave?.isTexture)texs.add(uniformWeave);for(const t of ownedTextures685)texs.add(t);ownedTextures685.clear();for(const g of geos)g.dispose();for(const m of mats)m.dispose();for(const t of texs)t.dispose();sun.shadow.map?.dispose();sun.shadow.mapPass?.dispose();scene.clear();renderer.renderLists?.dispose();renderer.dispose();renderer.forceContextLoss();poseCache.clear();materialCache.clear();clothingCache.clear();cliffMaterialCache.clear();contactTex=null;uniformWeave=null;
 }
 try{
 stageStatus('Cargando los árboles y el suelo otoñal…');
 const treeIds=[1,2,4,6,8,10];
 const trees=await Promise.all(treeIds.map(i=>fbx.loadAsync(A+'SM_Trees60_'+i+'.fbx')));
 const waterHDRBase=new URL('../assets/private/v443/',import.meta.url).href;
  const [forestHDR,lakeHDR]=await Promise.all(['forest.hdr','lakeside.hdr'].map(n=>new RGBELoader().loadAsync(waterHDRBase+n).catch(()=>null)));
  const foliageClock=createForestTrees(scene,trees,null,collision);
 const terrain51=forestGround(scene,collision);
 stageStatus('Preparando las criaturas, los cadetes y las rocas…');
 const [boulder,ledge,grass,shrubs,ferns,eu,girl,male,walk,talk,hdr,idle,roots,stump,logs,mountain,instructorTalk]=await Promise.all([
 loader.loadAsync(PRIVATE+'boulder.glb'),loader.loadAsync(B44+'rock_wall_scan_in_a_waterfall_environment.glb'),
 Promise.resolve(null),loader.loadAsync(BASE+'v41/shrub_02_2k/shrub_02_2k.gltf'),
 loader.loadAsync(BASE+'v41/fern_02_2k/fern_02_2k.gltf'),loader.loadAsync(BASE+'european.glb'),loader.loadAsync(BASE+'v41/girl.glb'),loader.loadAsync(BASE+'v41/male.glb'),
 new FBXLoader().loadAsync(BASE+'Walking.fbx'),new FBXLoader().loadAsync(BASE+'Talking.fbx').catch(()=>null),
 new RGBELoader().loadAsync(BASE+'v41/valley-reconstructed-1k.hdr').catch(()=>null),new FBXLoader().loadAsync(BASE+'Idle.fbx'),...['root_cluster_02','tree_stump_01','dead_tree_trunk_02'].map(k=>loader.loadAsync(B44+k+'/'+k+'_2k.gltf')),loader.loadAsync(BASE+'v41/mountain.glb'),new FBXLoader().loadAsync(BASE+'Talking_Instructor_v49.fbx')]);
 if(hdr){sky.material.uniforms.hdrSky.value=hdr;sky.material.uniforms.hasHDR.value=1;}
 const environment=forestHDR||hdr;if(environment){environment.mapping=T.EquirectangularReflectionMapping;scene.environment=environment;scene.environmentIntensity=.44;}// HDR is retained as the visible sky; disposed with scene.
 forestScatter(scene,[['rock',boulder.scene]],collision);
 const clearingRocks=[];for(let j=0;j<16;j++){let side=j%2?1:-1,z=-103-Math.floor(j/2)*4.2,x=4+side*range(29,34),sz=range(3.0,6.5);if(!valleyClear(x,z,sz*.55)||ridgeHeight(x,z)>1.5||approachClear(x,z,sz*.7))continue;if(!freeProp(collision,x,z,sz*.75)||clearingRocks.some(q=>Math.hypot(q.x-x,q.z-z)<(q.s+sz)*.55))continue;clearingRocks.push({x,z,s:sz,yaw:range(0,6.28)});}
 groundPlacements(boulder.scene,clearingRocks,.38);for(const p of clearingRocks)addRockCollision(collision,boulder.scene,p);instances(scene,boulder.scene,clearingRocks,true,cliffMaterial);
 const danger=normalizedDragon(eu,'eu',0xa94735,8.2,5,-44, poseTemplate(eu,'eu',false).forwardYaw,false);
 const dx=5;danger.outer.position.set(dx,ground(dx,-44)-.02,-44);danger.z=-44;scene.add(danger.outer);danger.contact=contact(scene,dx,-44,danger.halfWidth*2.2,danger.halfDepth*2.2,.56);
 for(const [source,count,size] of [[roots.scene,15,3],[stump.scene,18,2],[logs.scene,13,5]]){let pp=[];for(let i=0;i<count;i++){let x=range(-48,48),z=range(-133,19);if(i<3&&source===logs.scene){x=3+(i%2?5:-5);z=-72-i*7;}if(!valleyClear(x,z,3)||ridgeHeight(x,z)>1.4||waterMask(x,z,1)||habitatClear(x,z,1)||Math.hypot(x,z)<12||approachClear(x,z,5))continue;let ss=range(size*.65,size*1.4);if(!freeProp(collision,x,z,ss*.5))continue;pp.push({x,z,s:ss,yaw:range(0,6.28)});collision.push({x,z,r:ss*(source===logs.scene?.14:.22),kind:'wood'});}groundPlacements(source,pp,.15,source===logs.scene?'log':'generic');instances(scene,source,pp,true);}
 // Low root fragments at the edge of the clearing; no new gameplay obstacle.
 const rootFragments=[];for(let i=0;i<24;i++){const x=4+(i%2?1:-1)*(13+(i%5)*2.0),z=-92-i*1.65;if(!valleyClear(x,z,.3)||waterMask(x,z,.6)||ridgeHeight(x,z)>1.2)continue;rootFragments.push({x,z,s:.35+(i%3)*.10,yaw:i*2.399});}groundPlacements(roots.scene,rootFragments,.10);instances(scene,roots.scene,rootFragments,false);
 const water=waterSystem=waterWorld(scene,boulder.scene,ledge.scene,lakeHDR,renderer,collision),crowd=population(scene,eu,mountain,collision);
 const cadets=Array.from({length:6},(_,i)=>{const spec=openingActor(i),actor=cadet(scene,spec.male?male:girl,walk,i,talk,!spec.male,idle);return Object.assign(actor,{opening:spec,role:spec.role});});
 const roles=new Map(cadets.filter(c=>c.role).map(c=>[c.role,c]));
 const instructor=cadet(scene,male,walk,0,instructorTalk,false,idle);instructor.parent.rotation.y=Math.PI;
 valleySound=createValleyAudio(typeof Aud!=='undefined'?Aud:null);
 stageStatus('Preparando voces y sonidos locales…');await valleySound.ready;
 stageStatus('Preparando el encuentro del claro…');
 const sakura=await fbx.loadAsync(A+'Vaerath.fbx'),vaerath=makeVaerath(scene,sakura);
 const firstPersonHand=createFirstPersonHand(scene,girl),climbLeft=createFirstPersonHand(scene,girl,'Left');
 const mist=makeMist(scene),shafts=makeShafts(scene),leaves=makeLeaves(scene);signs(scene);forestClues(scene,boulder.scene,collision);
 // Dedicated forest edge: trunks outside the complete approved approach reservation; no new geometry in the boarding corridor.
 const edgeGroups=new Map();for(let i=0;i<42;i++){const side=i%2?1:-1,z=-91-Math.floor(i/2)*2.45,x=4+side*(29.5+3.3*Math.sin(i*2.399));if(approachClear(x,z,3.0)||!valleyClear(x,z,2)||ridgeHeight(x,z)>1.3||waterMask(x,z,.8)||!vegetationSafe49(crowd,x,z,3.3)||!freeProp(collision,x,z,2.1))continue;const idx=i%trees.length;if(!edgeGroups.has(idx))edgeGroups.set(idx,[]);const h=10+(i%6)*1.6;edgeGroups.get(idx).push({x,z,s:h,yaw:i*2.399});collision.push({x,z,r:Math.max(.29,h*.027),kind:'tree'});}for(let i=0;i<100;i++){const side=i%2?1:-1,z=-83-Math.floor(i/2)%3*2.2,x=4+side*(9+Math.floor(i/6)*1.48);if(approachClear(x,z,1.2)||!valleyClear(x,z,1.5)||ridgeHeight(x,z)>1.3||waterMask(x,z,.8)||!vegetationSafe49(crowd,x,z,1.8)||!freeProp(collision,x,z,1.6)||Math.abs(x-center(z))<6)continue;const idx=i%trees.length;if(!edgeGroups.has(idx))edgeGroups.set(idx,[]);const h=6+(i%5)*.8;edgeGroups.get(idx).push({x,z,s:h,yaw:i*2.399});collision.push({x,z,r:Math.max(.29,h*.027),kind:'tree'});}for(const [idx,ps] of edgeGroups){groundPlacements(trees[idx],ps,.3,'tree');instances(scene,trees[idx],ps,true);}
 clearingDetails462(scene,crowd);const grass53=new T.Group();forestScatter(scene,[['grass',grass53],['shrub',shrubs.scene],['fern',ferns.scene]],collision,crowd);
 const detailStats=valleyDetail48(scene,[['grass',grass53],['shrub',shrubs.scene],['fern',ferns.scene],['pebble',boulder.scene]],collision,crowd);
 // v50: former ridge scans and rings removed from the mountain surface; one continuous mesh avoids overlapping slopes.
 stageStatus('Finalizando texturas y recursos…');
 // All asynchronous texture loads must settle before the narrative clock begins.
 const deadline=Date.now()+45000;while(tracker.finished<tracker.started&&Date.now()<deadline)await new Promise(r=>setTimeout(r,40));
 if(tracker.finished<tracker.started)throw new Error('La carga de texturas no terminó. Revisá la carpeta local.');
 const failedRequired=tracker.failures.filter(url=>!/(?:forest|lakeside|valley-reconstructed-1k)\.hdr(?:\?|$)|(?:^|\/)Talking\.fbx(?:\?|$)/i.test(url));
 if(failedRequired.length)throw new Error('Recursos gráficos no disponibles: '+failedRequired.slice(0,3).join(', '));
 const soundStatus=valleySound.status();if(soundStatus.available&&soundStatus.loadedVoice+(soundStatus.pending686||0)!==64)throw new Error('No se pudieron preparar las voces locales disponibles.');
 stopTracking();onStatus('Escenario preparado',{done:tracker.started,total:tracker.started,ready:true});
 const forestCells=scene.children.filter(o=>o.userData.forestCell),detailCells=scene.children.filter(o=>o.userData.detail48),propCells53=scene.children.filter(o=>o.userData.cell53&&!o.userData.forestCell&&!o.userData.detail48);
 let lastW=0,lastH=0,quality=globalThis.BasgiathCompat?.initial3d||1,frames=0,total=0,lastX=0,lastZ=0,lastStep=0,lastEvent=0,lastPhase=0,prevChoice=null,lastDebug=-10;
 const debug445=new URLSearchParams(location.search).has('debug445');
 const v=V(),target=V(),camTarget=V(),openingFocus=V(0,1.7,-5.6);let walk48={phase:0,amplitude:0},lastPlayer=null,previousMountEye=null,mountStride=0;let mountPlan=null,climb49=null,lastWing=-Infinity,lastState=null,handLook=null;let openingExit=null,openingRole='Superior',redYaw=null,redAim=0,encounterLook=null;
 const footDetector=makeFootDetector(),wingDetector=makeWingDetector();let footShake=0,wingMotion={offset:0,pitch:0},lastRoot=null,footCount=0,wingCount=0;const footEvents=[];
 const dustN=64,dustPos=new Float32Array(dustN*3),dustLife=new Float32Array(dustN),dustVel=new Float32Array(dustN*3);
 const dustGeo=new T.BufferGeometry();dustGeo.setAttribute('position',new T.BufferAttribute(dustPos,3));const dustColor=new Float32Array(dustN*3);dustGeo.setAttribute('color',new T.BufferAttribute(dustColor,3));dustPos.fill(-999);const dust=new T.Points(dustGeo,new T.PointsMaterial({vertexColors:true,size:.12,transparent:true,opacity:.25,depthWrite:false,sizeAttenuation:true}));dust.frustumCulled=false;scene.add(dust);let dustCursor=0;
 function emitDust(pos,front=true,strength=1){for(let j=0;j<(front?11:7);j++){const i=dustCursor++%dustN,k=i*3,a=Math.random()*Math.PI*2,rad=.15+Math.random()*.55;dustPos[k]=pos.x+Math.sin(a)*rad;dustPos[k+1]=renderedGround(dustPos[k],pos.z+Math.cos(a)*rad)+.07;dustPos[k+2]=pos.z+Math.cos(a)*rad;dustLife[i]=.45+Math.random()*.4;const c=new T.Color(j<2?0xaf682b:0xb99b72);dustColor[k]=c.r;dustColor[k+1]=c.g;dustColor[k+2]=c.b;dustGeo.attributes.color.needsUpdate=true;dustVel[k]=Math.sin(a)*(.3+Math.random()*.4);dustVel[k+1]=(.28+Math.random()*.43)*strength;dustVel[k+2]=Math.cos(a)*(.3+Math.random()*.4);}}
 function tickDust(dt){for(let i=0;i<dustN;i++){const k=i*3;if(dustLife[i]<=0)continue;dustLife[i]-=dt;if(dustLife[i]<=0){dustPos[k+1]=-999;continue;}dustPos[k]+=dustVel[k]*dt;dustPos[k+1]+=dustVel[k+1]*dt;dustPos[k+2]+=dustVel[k+2]*dt;dustVel[k+1]-=.48*dt;}dustGeo.attributes.position.needsUpdate=true;}
 const npcMotion=new Map();const npcs=[instructor,...cadets];
 const npcRadius=c=>c===instructor?.48:.38;
 function npcBlocks(x,z,px,pz,skip=null,pad=.31){return npcs.some(c=>c!==skip&&c.parent.visible&&npcMotion.has(c)&&blocksCircle(x,z,px,pz,{x:c.parent.position.x,z:c.parent.position.z,r:npcRadius(c)},pad));}
 function sceneryBlocks(x,z,px,pz,pad=.35){return collision.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+1.5&&(o.grid?blocksGrid(x,z,px,pz,o,pad):blocksCircle(x,z,px,pz,o,pad)));}
 // Strict capsule checks, including dry shore margins, plus persistent routes.
 const npcRoutes=new Map();let npcReplans=0,npcBlocked=0,npcClock=0;
 const dryScenery=(xx,zz,r=.38)=>dryNPC(xx,zz,r)&&!collision.some(o=>Math.hypot(xx-o.x,zz-o.z)<o.r+r+.16&&(o.grid?gridClearance(xx,zz,o,r+.16)<0:true))&&!crowd.occupiedAll(xx,zz,r+.16)&&Math.hypot(xx-dx,zz+44)>13;
 const riderDestinations=chooseDragonDestinations(crowd.residents.map((d,id)=>({...d,id})).filter(d=>d.kind==='rest'&&d.placed),CADET_DESTINATIONS,dryScenery);
 function stepActor(c,wanted,dt,t,st,talking=false){
  const r=npcRadius(c),spacing=.16;
  const staticClear=(xx,zz)=>dryNPC(xx,zz,r)&&!collision.some(o=>Math.hypot(xx-o.x,zz-o.z)<o.r+r+spacing&&(o.grid?gridClearance(xx,zz,o,r+spacing)<0:true))&&!crowd.occupiedAll(xx,zz,r+.16)&&!(danger.outer.visible&&dangerGrid&&gridClearance(xx,zz,{x:dx,z:-44,yaw:danger.outer.rotation.y,grid:dangerGrid},r+.2)<0);
  const actorsClear=(xx,zz)=>Math.hypot(xx-st.x,zz-st.z)>=r+.72+spacing&&!npcs.some(n=>n!==c&&n.parent.visible&&npcMotion.has(n)&&Math.hypot(xx-npcMotion.get(n).x,zz-npcMotion.get(n).z)<r+npcRadius(n)+spacing);
  const clear=(xx,zz)=>staticClear(xx,zz)&&actorsClear(xx,zz);
  let cur=npcMotion.get(c);if(!cur){
   let spawn=null;for(let d=0;d<=5&&!spawn;d+=.30)for(let j=0;j<16&&!spawn;j++){const a=j*Math.PI/8,xx=wanted.x+Math.cos(a)*d,zz=wanted.z+Math.sin(a)*d;if(clear(xx,zz))spawn={x:xx,z:zz};}
   if(!spawn){c.parent.visible=false;return null;}
   cur={...spawn,yaw:wanted.yaw,speed:0};npcMotion.set(c,cur);
  }
  const goal=wanted.goal||wanted;let nav=npcRoutes.get(c)||{points:[],goal:null,nextAt:0};
  // Never walk toward a moving target that keeps advancing while blocked.
  let speed=0;if(wanted.speed>0&&dt>0){
   if(!nav.goal||Math.hypot(nav.goal.x-goal.x,nav.goal.z-goal.z)>.65){nav={points:[],goal:{x:goal.x,z:goal.z},nextAt:0};}
   if(Math.hypot(cur.x-goal.x,cur.z-goal.z)<=.28){nav.points=[];if(wanted.face){const aim=Math.atan2(cur.x-wanted.face.x,cur.z-wanted.face.z),delta=Math.atan2(Math.sin(aim-cur.yaw),Math.cos(aim-cur.yaw));cur.yaw+=T.MathUtils.clamp(delta,-dt*2,dt*2);}nav.arrived=true;}else if(!nav.points.length&&t>=nav.nextAt){nav.points=planDryRoute(cur,goal,clear);nav.nextAt=t+(nav.points.length?1.5:4);npcReplans++;}
   while(nav.points.length&&Math.hypot(nav.points[0].x-cur.x,nav.points[0].z-cur.z)<.075)nav.points.shift();
   if(nav.points.length){const pace=T.MathUtils.lerp(cur.pace||.12,wanted.speed,1-Math.exp(-dt*3.2)),next=nextActorStep(cur,nav.points[0],dt*pace,clear,dt);next.pace=pace;speed=next.speed;const turned=Math.abs(next.yaw-cur.yaw)>.0001;cur=next;
    if(speed===0&&!turned){npcBlocked++;if(t>=nav.nextAt){nav.points=[];nav.nextAt=t+.25;}}}
  }else {const yaw=wanted.lookAt?Math.atan2(cur.x-wanted.lookAt.x,cur.z-wanted.lookAt.z):wanted.yaw,delta=Math.atan2(Math.sin(yaw-cur.yaw),Math.cos(yaw-cur.yaw));cur.yaw+=T.MathUtils.clamp(delta,-dt*2.7,dt*2.7);}
  if(!staticClear(cur.x,cur.z)&&!dryNPC(cur.x,cur.z,r)){
   // Defensive recovery: never keep an actor animated under water. Search dry land
   // only when an invalid legacy spawn has to be recovered; no visible teleport.
   c.parent.visible=false;npcMotion.delete(c);npcRoutes.delete(c);return null;
  }
  cur.speed=speed;cur.talkOffset=wanted.talkOffset||0;if(!wanted.speed)cur.pace=0;npcMotion.set(c,cur);npcRoutes.set(c,nav);cur.eyeTarget=wanted.eyeTarget||null;c.update(dt,t,speed>.015,talking,cur);return cur;
 }
 function resize(){const a=innerWidth,b=innerHeight;if(a===lastW&&b===lastH)return;lastW=a;lastH=b;renderer.setPixelRatio(Math.min(devicePixelRatio||1,globalThis.BasgiathCompat?.dpr3d||2,mobile()?1.25:1.7)*quality);renderer.setSize(a,b,false);camera.aspect=a/b;camera.fov=phaseNow>=5?(a<b?104:82):(a<b?83:64);camera.updateProjectionMatrix();}
 let dangerGrid=null,dangerGridAt=-1,phaseNow=1;
 function moveAllowed(x,z){
  if(!valleyClear(x,z,.35)||(!walkableSlope(x,z)&&Math.abs(ground(x,z)-ground(lastX,lastZ))>.08))return false;
  if(lakeDist(x,z)<1&&LAKE_Y-ground(x,z)>.55)return false;
  if(npcBlocks(x,z,lastX,lastZ))return false;
  if(danger.outer.visible&&phaseNow<=4&&dangerGrid&&blocksGrid(x,z,lastX,lastZ,{x:dx,z:-44,yaw:danger.outer.rotation.y,grid:dangerGrid},.33))return false;
  return !collision.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+1&&(o.grid?blocksGrid(x,z,lastX,lastZ,o,.24):blocksCircle(x,z,lastX,lastZ,o,.23)))&&!crowd.blocked(x,z,lastX,lastZ);
 }
 const camera53=cameraFilter53();const profile53=profileCollector53();let lastProfileAt52=-Infinity,previousFrame53=null,lastCpu53=null;
 function update(dt,st,render=true){
  const perfStart=performance.now();const frameIntervalMs=previousFrame53===null?null:perfStart-previousFrame53;previousFrame53=perfStart;let perfCrowd=0,perfPose=0,perfHand=0,perfReflection=0,perfRender=0,perfSeat=0,perfRoute=0,perfClimb=0,perfCamera=0,perfDetail=0,perfNPC=0;resize();const t=st.total,phase=st.phase,e=st.elapsed,phaseChanged=phase!==lastPhase;phaseNow=phase;lastState=st;st.visualValidation=true;
  const voice=valleySound.voiceTiming?.()||{};st.voiceId=voice.busy?voice.id:null;st.voiceProgress=voice.busy&&voice.duration?voice.elapsed/voice.duration:0;
  foliageClock.value=t;leaves(dt);lastX=st.x;lastZ=st.z;const crowdStart52=performance.now();crowd.update(dt,{...(phase===7&&e>=MOUNT.black&&st.seatValidated?{...st,x:camera.position.x,z:camera.position.z}:st),npcCapsules:[...npcMotion].filter(([c])=>c.parent.visible).map(([c,p])=>({x:p.x,z:p.z,r:npcRadius(c)}))},valleySound);perfCrowd=performance.now()-crowdStart52;
  // Terrain and camera use the exact same height function.
  const z=st.z,x=st.x;const distanceMoved=lastPlayer&&!phaseChanged&&st.moving?Math.hypot(x-lastPlayer.x,z-lastPlayer.z):0;lastPlayer={x,z};const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;walk48=walkMotion(walk48,distanceMoved,dt,reduced);for(const m of forestCells){let d=Math.hypot(m.userData.forestCell.x-x,m.userData.forestCell.z-z);m.visible=d<(mobile()?100:145);m.castShadow=d<(mobile()?31:42);}
  const bob=phase===2||phase===4?walk48.bob:0,sway=phase===2||phase===4?walk48.sway:0;
  v.set(x+Math.cos(st.yaw)*sway,renderedGround(x,z)+1.69+bob,z+Math.sin(st.yaw)*sway);
  target.set(x+Math.sin(st.yaw)*Math.cos(st.pitch)*10,v.y+Math.sin(st.pitch)*10,z-Math.cos(st.yaw)*Math.cos(st.pitch)*10);
  if(phase===4&&st.inspectVisualUntil>t&&!st.moving){const clue=V(LOC.clues.x,ground(LOC.clues.x,LOC.clues.z)+.06,LOC.clues.z),a=Math.min(1,Math.max(0,(st.inspectVisualUntil-t)*1.2));target.lerp(clue,a*.7);}
  const needsPlan=phase===6&&e>=20&&vaerath.contactPlan().advance===null;
  const handStart52=performance.now();const plannedPalm=needsPlan?firstPersonHand.update(v,st,vaerath,1):null;perfHand+=performance.now()-handStart52;const poseStart52=performance.now();
  vaerath.pose(dt,st,null,plannedPalm,needsPlan?goal=>firstPersonHand.update(v,st,vaerath,1,goal):null);
  perfPose=performance.now()-poseStart52;climbLeft.hide();
  const handStartFinal52=performance.now();const contact=vaerath.contactPlan(),palm=firstPersonHand.update(v,st,vaerath,null,contact.handGoal?V(...contact.handGoal):null);
  perfHand+=performance.now()-handStartFinal52;st.contactValid=contact.valid;
  const contactStage=encounter(phase,e,st.trust);
  st.liveContactGap=palm?vaerath.muzzlePos().distanceTo(palm):null;
  st.contactReached=!!(contact.valid&&palm&&contactStage.contactHold&&st.liveContactGap<=.045);
  if(st.contactReached){st.contactAchieved=true;st.contactHoldSeconds=(st.contactHoldSeconds||0)+dt;}
  danger.outer.visible=phase<=4&&Math.hypot(x-dx,z+44)<62;if(danger.outer.visible)dragonDetail(danger,z,dt,t); if(danger.contact)danger.contact.visible=danger.outer.visible;
  if(danger.outer.visible&&Math.hypot(x-dx,z+44)<27&&t>=dangerGridAt){dangerGridAt=t+.3;danger.outer.updateMatrixWorld(true);dangerGrid=buildBodyGrid(danger.animated?danger.dragon:danger.still,danger.outer);}
  if(phase===1){openingRole=openingRole53(openingRole,voice.busy?voice.key?.split('|')[0]:null,e);const actor=roles.get(openingRole)||instructor;const focus=npcMotion.has(actor)?actor.eyes():V(0,ground(0,-6.2)+1.65,-6.2);const current=openingFocus.clone().sub(v).normalize(),next=focus.clone().sub(v).normalize();const dir=openingDirection51(current,next,dt*1.8);openingFocus.copy(v).addScaledVector(dir,6);target.copy(openingFocus);openingExit=dir.clone();}
  // Transfer the rendered orientation once. No auto-turn during free exploration.
  if((phase===2||phase===4)&&phaseChanged&&lastPhase!==0){const dir=camera.getWorldDirection(V());st.yaw=Math.atan2(dir.x,-dir.z);st.pitch=T.MathUtils.clamp(Math.asin(T.MathUtils.clamp(dir.y,-1,1)),-.9,.85);target.copy(v).addScaledVector(V(Math.sin(st.yaw)*Math.cos(st.pitch),Math.sin(st.pitch),-Math.cos(st.yaw)*Math.cos(st.pitch)),10);openingExit=null;}
  if(phase!==3)for(const b of danger.wingBones)b.bone.quaternion.copy(b.base);
  if(phase===3){const angle=Math.atan2(x-dx,z+44);if(redYaw===null)redYaw=danger.outer.rotation.y;danger.outer.rotation.y=redYaw;danger.outer.updateMatrixWorld(true);const head=danger.headBones.at(-1)?.bone;const look=head?head.getWorldPosition(V()):V(dx,4.8,-44);target.lerp(look,smooth(0,4,e)*(1-smooth(31,39,e)));const response=smooth(9,16,e)*(1-smooth(24,33,e));if(st.choice==='back'){const a=V(x-dx,0,z+44).normalize();v.addScaledVector(a,1.2*response);}
   if(danger.animated){for(const b of danger.eyeBones||[]){b.bone.quaternion.copy(b.base);const eye=b.bone.getWorldPosition(V()),q=v.clone().sub(eye).normalize(),baseQ=b.bone.getWorldQuaternion(new T.Quaternion()),local=q.applyQuaternion(baseQ.invert());b.bone.rotateY(T.MathUtils.clamp(local.x*.14,-.12,.12)*(1-smooth(24,34,e)));}}
   if(danger.animated){const a=(st.choice==='near'?.20:st.choice==='back'?-.09:.14)*response;const wanted=T.MathUtils.clamp(wrapAngle(angle+poseTemplate(eu,'eu',false).forwardYaw-redYaw),-1.18,1.18)*smooth(0,3,e)*(1-smooth(24,34,e));redAim+=(wanted-redAim)*(1-Math.exp(-dt*1.8));for(const b of danger.headBones){b.bone.quaternion.copy(b.base).multiply(neckQ.setFromAxisAngle(neckAxis,(a+.10*smooth(0,5,e))/Math.max(1,danger.headBones.length)));const localY=V(0,1,0).applyQuaternion(b.bone.parent.getWorldQuaternion(new T.Quaternion()).invert());b.bone.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(localY,redAim/Math.max(1,danger.headBones.length)));b.bone.updateWorldMatrix(false,true);}for(const b of danger.wingBones)b.bone.quaternion.copy(b.base).multiply(neckQ.setFromAxisAngle(V(0,0,1),st.choice==='near'?.30*b.side*response:0)); danger.outer.rotation.y=redYaw;}
   if(st.choice==='still'){danger.outer.updateMatrixWorld(true);const feet=[];danger.dragon.traverse(o=>{if(o.isBone&&/^DEF-palm.*_0(?:59|80)$/i.test(o.name))feet.push(o.getWorldPosition(V()));});
    const paw=feet.length?feet.reduce((a,b)=>a.add(b),V()).multiplyScalar(1/feet.length):V(dx,ground(dx,-44),-44);const dir=paw.clone().sub(v);dir.y=0;const distance=Math.max(.2,dir.length());dir.normalize();
    const upper=Math.max(...(feet.length?feet:[paw]).map(p=>Math.atan2(p.y+.72-v.y,Math.max(.2,p.clone().sub(v).dot(dir)))));
    const pitch=T.MathUtils.clamp(upper-T.MathUtils.degToRad(camera.fov)*.5+.12,-1.48,.15);const down=v.clone().addScaledVector(dir,Math.max(4,distance));down.y+=Math.tan(pitch)*Math.max(4,distance);
    target.lerp(down,smooth(9,13,e)*(1-smooth(24,30,e)));}
  }
  let scriptedFade=0;
  if(phase>=5){
   const stage=encounter(phase,e,st.trust),head=vaerath.headPos(),wide=vaerath.wideLook(),muzzle=vaerath.muzzlePos();
   const waitingClose=phase===6&&e>=34&&!st.trust;
   const contactView=(phase===6&&e>=32)||(phase===7&&e<5.8);
   const handView=contactView&&st.trust==='hand'&&stage.extend>.015;
   const toward=vaerath.encounterDirection(st);
   const focus=wide.clone().lerp(head,.42+.58*stage.approach);
   if(phase===5||phase===6||phase===7&&e>8&&e<MOUNT.replyEnd-1){const g=st.gesture51||gesture50(st.voiceId,st.voiceProgress);const gaze=wide.clone().lerp(head,g.look);if(st.voiceId==='v054')gaze.lerp(vaerath.forepawPos('r'),.72*smooth(.46,.82,st.voiceProgress));focus.copy(gaze);}
   if(contactView){
    const contactFocus=contactCameraTarget(v,toward,vaerath.eyePositions(),muzzle);
    if(phase===6&&e>=34&&(!handLook||!st.trust))handLook=contactFocus.clone();
    if(handView&&handLook){const age=phase===6?e:48+e;const gaze=contactFocus.clone().lerp(head,.12+.65*smooth(42,47,age));handLook.lerp(gaze,1-Math.exp(-dt*1.25));}
    focus.lerp(handView&&handLook?handLook:contactFocus,phase===6?smooth(32,34,e):1-smooth(1.0,5.8,e));
   }
   if(phase===5&&phaseChanged)camTarget.copy(target);
   if(phase===5)camTarget.lerp(target.clone().lerp(focus,smooth(0,5,e)),1-Math.exp(-dt*2.5));
   else if(!Number.isFinite(camTarget.x+camTarget.y+camTarget.z)||camTarget.lengthSq()<.0001)camTarget.copy(focus);
   else camTarget.lerp(focus,1-Math.exp(-dt*1.55));
   const delta=camTarget.clone().sub(v),depth=delta.dot(toward);
   if(depth<1.3)camTarget.addScaledVector(toward,1.3-depth);
   target.copy(camTarget);
   // Fixed encounter lens, independent of the hand action.
   const portrait=innerWidth<innerHeight;const desiredFov=contactView?(portrait?110:91):phase===7&&e>=MOUNT.takeoff?(portrait?110:91):(portrait?104:82);
   const fov=T.MathUtils.lerp(camera.fov,desiredFov,1-Math.exp(-dt*2.5));
   if(Math.abs(camera.fov-fov)>.03){camera.fov=fov;camera.updateProjectionMatrix();}
   if(phase===7&&st.bondAnswer&&e>=MOUNT.replyEnd){
    const mt=mountTimeline(e,st.bondAnswer);
    const makePlan=(start,look)=>{
     const footprint=vaerath.mountFootprint(),clear=(xx,zz)=>gridClearance(xx,zz,footprint,.55)>=0&&valleyClear(xx,zz,.35)&&walkableSlope(xx,zz)&&!(lakeDist(xx,zz)<1&&LAKE_Y-ground(xx,zz)>.35)&&!collision.some(o=>Math.hypot(xx-o.x,zz-o.z)<o.r+1.5&&(o.grid?gridClearance(xx,zz,o,.35)<0:Math.hypot(xx-o.x,zz-o.z)<o.r+.35))&&!crowd.blocked(xx,zz,start.x,start.z)&&!npcBlocks(xx,zz,start.x,start.z);
     const options=['r','l'].map(side=>{const paw=vaerath.forepawPos(side),end=planPawWalk(start,paw,clear);return {start,end,paw,look:look.clone(),footprint,clear,side};});
     return options.find(p=>p.end.clear)||null;
    };
    if(!mountPlan){mountPlan=makePlan({x:v.x,z:v.z},target);if(!mountPlan)throw new Error('No se encontró un camino seguro hacia las patas de Vaerath. Reintentá la Trilla.');mountPlan.current={...mountPlan.start};mountPlan.waypoint=1;}
    const lookLeg=mountPlan.paw.clone().add(V(0,.55,0));
    target.copy(mountPlan.look).lerp(lookLeg,mt.look);
    if(e>=MOUNT.lookEnd&&!mt.mounted){
     let plan=mountPlan,from=plan.current;const points=plan.end.points;
     while(plan.waypoint<points.length-1&&Math.hypot(points[plan.waypoint].x-from.x,points[plan.waypoint].z-from.z)<.07)plan.waypoint++;
     const point=points[plan.waypoint]||plan.end,routeLength=points.slice(1).reduce((sum,b,i)=>sum+Math.hypot(b.x-points[i].x,b.z-points[i].z),0);
     // Follow the planned path at finite speed and check the swept step again.
     // No fade until the final point is reached safely, even if time is paused.
     if(Math.hypot(point.x-from.x,point.z-from.z)>.005){
      const next=steerStep(from,point,Math.max(0,dt)*T.MathUtils.clamp(routeLength/(MOUNT.walkEnd-MOUNT.lookEnd)*1.07,.8,2.45),plan.clear);plan.current={x:next.x,z:next.z};
      if(next.speed<.001&&dt>0){plan.blockedFor=(plan.blockedFor||0)+dt;}else plan.blockedFor=0;
      if(plan.blockedFor>1.0){const replanned=makePlan(plan.current,lookLeg);if(!replanned)throw new Error('La ruta a la pata se bloqueó. Reintentá la Trilla.');replanned.current={...plan.current};replanned.waypoint=1;mountPlan=replanned;plan=replanned;climb49=null;}
     }
     v.set(plan.current.x,ground(plan.current.x,plan.current.z)+1.69+.022*Math.sin((t-MOUNT.lookEnd)*9.5)*(mt.walk<1?Math.sin(Math.PI*mt.walk):0),plan.current.z);target.copy(plan.paw).add(V(0,.55,0));
     st.mountArrived=Math.hypot(plan.end.x-plan.current.x,plan.end.z-plan.current.z)<.08&&plan.clear(plan.current.x,plan.current.z);
     if(!climb49&&e>=MOUNT.lookEnd&&Math.hypot(plan.end.x-plan.current.x,plan.end.z-plan.current.z)<1.8){const seatStart53=performance.now();const seat=vaerath.mountSeat(st,dt);perfSeat+=performance.now()-seatStart53;if(!seat)throw new Error('No se encontró una superficie dorsal segura. Reintentá la Trilla.');
      const routeStart53=performance.now();const startEye=V(plan.end.x,ground(plan.end.x,plan.end.z)+1.69,plan.end.z);const route=vaerath.boardingRoute(startEye,seat);if(!route)throw new Error('No se encontró una trayectoria continua segura para montar a Vaerath.');climb49={route,distance:0,look:target.clone(),start:startEye.clone(),seat:seat.clone(),sampleCount:0,lockedCount:0,minArmClearance:Infinity,grips:gripPlan50(route,Math.min(firstPersonHand.reach,climbLeft.reach))};perfRoute+=performance.now()-routeStart53;console.info('[Basgiath v59][CLIMB]',{distance:route.distance,minClearance:route.minClearance,gripCoverage:climb49.grips.coverage,reach:climb49.grips.reach,points:route.points.map(p=>p.toArray())});}
     if(st.mountArrived&&climb49){st.seatValidated=true;st.boardingRequired=true;const climbStart53=performance.now();const c=climb49,r=c.route,old=gripSample50(c.grips,c.distance),pull=.52+.48*Math.sin(Math.PI*old.progress)**2;
      c.distance=Math.min(r.distance,c.distance+dt*(.57+.38*Math.sin(Math.PI*c.distance/Math.max(.01,r.distance)))*pull);v.copy(r.sample(c.distance));const near=r.nearest(v),progress=c.distance/r.distance,grips=gripSample50(c.grips,c.distance);
      const look=near.point&&near.distance<1.2?near.point.clone().add(V(0,.20,0)):r.sample(Math.min(r.distance,c.distance+1.1)).add(V(0,.15,0));
      // The camera follows the approved world-space route; only its look direction changes.
      // Prefer a clear view of the actual anchored hands, not of the next bare point on the wall.
      const anchor=grips.primary?.goal||grips.secondary?.goal;if(anchor&&anchor.distanceTo(v)>.07&&progress<.94){const gripDir=anchor.clone().sub(v).normalize(),surfaceDir=look.clone().sub(v).normalize();const focus=surfaceDir.lerp(gripDir,.75).normalize();look.copy(v).addScaledVector(focus,1.2);}
      if(progress>.87)look.lerp(vaerath.mountLook(st,v),smooth(.87,1,progress));const wanted=look.clone().sub(v).normalize();if(!c.lookDirection)c.lookDirection=c.look.clone().sub(v).normalize();c.lookDirection=openingDirection51(c.lookDirection,wanted,Math.min(.1,dt)*2.6);c.look.copy(v).addScaledVector(c.lookDirection,2);target.copy(c.look);st.boardingComplete=c.distance>=r.distance-.0001;
      if(progress<.985){let locked=false;c.sampleCount++;const heading=near.point?near.point.clone().sub(v):target.clone().sub(v);heading.y=0;if(heading.lengthSq()<.01)heading.copy(vaerath.encounterDirection(st));heading.normalize();const side=heading.clone().cross(V(0,1,0)).normalize();for(const [hand,sgn] of [[firstPersonHand,1],[climbLeft,-1]]){const g=[grips.primary,grips.secondary].find(a=>a?.side===sgn);let palm=null;if(g){palm=hand.update(v,st,vaerath,1,g.goal,{toward:heading,normal:g.normal,style:g.style});if(palm){const gap=palm.distanceTo(g.goal),clearance=hand.armClearance(r,v);const vd=target.clone().sub(v).normalize(),vr=vd.clone().cross(V(0,1,0)).normalize(),vu=vr.clone().cross(vd),delta=palm.clone().sub(v),depth=delta.dot(vd),half=Math.tan(T.MathUtils.degToRad(camera.fov*.5));const inView=depth>.07&&Math.abs(delta.dot(vr))<depth*half*camera.aspect*.92&&Math.abs(delta.dot(vu))<depth*half*.91;if(gap>.075||clearance<0)palm=null;else{if(!inView)c.offscreenGrips53=(c.offscreenGrips53||0)+1;c.minArmClearance=Math.min(c.minArmClearance,clearance);if(g.locked)locked=true;}}}
       if(!palm){ // Recover only on the collision mesh; never create a camera-space fake grip.
        const key=grips.index+':'+sgn;if(!c.recovery)c.recovery=new Map();let alt=c.recovery.get(key);if(alt===undefined){alt=surfaceGrip53(r,v,heading,sgn,hand.reach,grips.index,grips.progress);c.recovery.set(key,alt||null);}
        if(alt){const actual=hand.update(v,st,vaerath,1,alt.goal,{toward:heading,normal:alt.normal,style:alt.style}),clearance=actual?hand.armClearance(r,v):-Infinity;if(actual&&actual.distanceTo(alt.goal)<=.075&&clearance>=0){palm=actual;c.minArmClearance=Math.min(c.minArmClearance,clearance);c.recoveredGrips53=(c.recoveredGrips53||0)+1;}}
        if(!palm)hand.hide();
       }

      }if(locked)c.lockedCount++;}perfClimb+=performance.now()-climbStart53;
     }
    }
    scriptedFade=0;
    if(mt.mounted&&st.mountArrived&&st.seatValidated&&st.boardingComplete){const seatStart53=performance.now();const seat=vaerath.mountSeat(st,dt);perfSeat+=performance.now()-seatStart53;if(!seat)throw new Error('Montura sin superficie válida');v.copy(seat);target.copy(vaerath.mountLook(st,v));
     const motion=flightMotion(e);st.flightReady=e>=MOUNT.takeoff+3&&motion.lift>=30&&motion.forward>=45&&vaerath.seatClearance()?.verticalClearance>=.70&&(vaerath.seatClearance()?.localMeshDistance??0)>=.28;
     if(e>=MOUNT.end-.002&&!st.flightReady)throw new Error('No se pudo validar el final del vuelo. Reintentá la Trilla.');
     
    }
   }
  }
  // Measure the final animated paws, never edit their positions for sound.
  const mountedNow=phase===7&&st.seatValidated&&e>=MOUNT.black,airNow=mountedNow&&e>=MOUNT.takeoff;
  const rootNow=vaerath.outer.position.clone(),horizontalMove=lastRoot?Math.hypot(rootNow.x-lastRoot.x,rootNow.z-lastRoot.z):0;lastRoot=rootNow;
  const stepping=phase>=5&&!airNow&&(horizontalMove>.006||contactStage.moving)&&!st.contactReached;
  if(phaseChanged)footDetector.reset();
  if(phase>=5&&!mountedNow){const gaps=vaerath.pawClearances(),positions=vaerath.pawPositions();for(const i of footDetector.update(gaps,t,stepping)){const p=positions[i],front=i%2===0;p.y=renderedGround(p.x,p.z)+.025;const distance=p.distanceTo(v),strength=front?1:.76;valleySound.play('heavy',p,.64*strength,(front?.85:1.02)+Math.random()*.10,front?1+i:4+(i===3?1:0));valleySound.play('claw',p,front?.28:.19,.92+Math.random()*.14);emitDust(p,front,strength);footCount++;footEvents.push({t,phase,elapsed:e,foot:['front_l','rear_l','front_r','rear_r'][i],gap:gaps[i],position:p.toArray()});if(footEvents.length>48)footEvents.shift();footShake=Math.max(footShake,.018*strength/(1+distance*.11));}}
  else footDetector.reset();tickDust(dt);footShake*=Math.exp(-dt*13);
  if(airNow){wingMotion=wingDetector.update(vaerath.wingHeight(),dt,t);if(wingMotion.strike){wingCount++;vaerath.wingPositions().forEach((p,i)=>valleySound.playWing?.(i,p,.46,.91+Math.random()*.08));}const offset=wingMotion.offset;v.y+=offset;target.y+=offset+Math.tan(wingMotion.pitch)*Math.max(1,target.distanceTo(v));}
  else{wingDetector.reset();wingMotion={offset:0,pitch:0};if(stepping&&phase===5){const offset=footShake*Math.sin(t*35);v.y+=offset;target.y+=offset;}}
  const near=phase>=5&&!(phase===7&&e>=MOUNT.black)?.025:.045;if(camera.near!==near){camera.near=near;camera.updateProjectionMatrix();}
  const cameraStart53=performance.now();camera.position.copy(v);camera.lookAt(target);camera53(camera.quaternion,dt,phase!==2&&phase!==4,phase===7&&st.boardingRequired&&!st.boardingComplete?3.5:airNow?2.0:2.2);camera.updateMatrixWorld(true);perfCamera=performance.now()-cameraStart53;
  if(debug445&&phase===7&&st.bondAnswer&&e>=MOUNT.replyEnd&&t-lastDebug>=5)console.debug('[Basgiath v59][MOUNT]',{elapsed:e,plan:mountPlan?.end,fade:scriptedFade,mounted:e>=MOUNT.black,eyeY:v.y,seat:vaerath.seatClearance(),arrived:st.mountArrived,validated:st.seatValidated,flightReady:st.flightReady});
  if(sceneFade)sceneFade.style.opacity=String(scriptedFade);
  if(debug445&&phase>=5&&t-lastDebug>=5){lastDebug=t;const nose=vaerath.muzzlePos(),away=V(x-vaerath.outer.position.x,0,z-vaerath.outer.position.z).normalize(),palm=vaerath.palmGoal(st,away);console.debug('[Basgiath v59][CONTACT]',{phase,elapsed:+e.toFixed(2),cameraToNose:+camera.position.distanceTo(nose).toFixed(3),contactPlan:vaerath.contactPlan(),pawClearances:vaerath.pawClearances().map(n=>+n.toFixed(3)),noseToPalm:+nose.distanceTo(palm).toFixed(3),actualPalmGap:firstPersonHand.palmPosition()?+nose.distanceTo(firstPersonHand.palmPosition()).toFixed(3):null,handVisible:firstPersonHand.visible(),handVisible53:firstPersonHand.visible(),handNDC:firstPersonHand.palmPosition()?.project(camera).toArray(),cameraPitch:+T.MathUtils.radToDeg(Math.atan2(target.y-v.y,Math.hypot(target.x-v.x,target.z-v.z))).toFixed(1)});}

  if(phase===7&&e>=MOUNT.black)for(const m of forestCells){const d=Math.hypot(m.userData.forestCell.x-v.x,m.userData.forestCell.z-v.z);m.visible=d<(mobile()?100:145);m.castShadow=d<(mobile()?31:42);}
  sky.position.copy(camera.position);sky.material.uniforms.clock.value=t;
  sun.target.position.set(v.x,0,v.z-6);sun.position.copy(sun.target.position).addScaledVector(sunDir,60);sun.target.updateMatrixWorld();
  scene.fog.density=phase<4?.0068:phase===4?T.MathUtils.lerp(.007,.019,smooth(-57,-95,z)):phase===5?T.MathUtils.lerp(.075,.0065,smooth(1,24,e)):airNow?T.MathUtils.lerp(.008,.0027,smooth(MOUNT.takeoff,MOUNT.takeoff+18,e)):.008;
  const bondLight=phase===7?smooth(4.8,6.5,e)*(1-smooth(10,16,e)):0;rim.intensity=.28+.32*bondLight;hemi.intensity=.94-.13*bondLight;sun.intensity=1.92+.30*bondLight;water.update(t);
  for(const m of mist){m.a.position.x=m.x+Math.sin(t*.22+m.p)*2;m.a.material.opacity=airNow?0:phase<4?.08:phase===5?(m.low?.44:.47)*(1-(m.low?.50:.95)*smooth(2,25,e)):(m.low?.26:.13);m.a.visible=!airNow&&(quality>.72||m.low);m.a.position.z=m.z+Math.sin(t*.16+m.p)*1.2;}
  for(const m of shafts){m.visible=!(phase===7&&e>=MOUNT.takeoff);m.rotation.y=camera.rotation.y;m.rotation.z=-.47;}
  const npcStart53=performance.now();npcClock=phase===1?e:npcClock+dt;
  const role=voice.busy?voice.key?.split('|')[0]:null,previous=npcMotion.get(instructor),exit=instructorRoute(56),left=previous&&Math.hypot(previous.x-exit.x,previous.z-exit.z)<.35&&Math.hypot(previous.x-st.x,previous.z-st.z)>8;
  instructor.parent.visible=phase<5&&!left;
  if(instructor.parent.visible){const route={x:0,z:-5.6,yaw:Math.PI,speed:npcClock>=26.4&&role!=='Superior'?1.28:0,goal:{x:exit.x,z:exit.z},lookAt:{x:st.x,z:st.z},eyeTarget:V(st.x,renderedGround(st.x,st.z)+1.69,st.z),talkOffset:({v001:0,v002:2.4,v003:4.5,v004:7.2}[st.voiceId]||0)};stepActor(instructor,route,dt,t,st,phase===1&&(role==='Superior'||(!voice.busy&&e>=2&&e<24.8)));}
  const speakingActor=roles.get(role);
  cadets.forEach((c,i)=>{
   const spec=c.opening,destination=riderDestinations[i],instructorPos=npcMotion.get(instructor)||{x:0,z:-6.2};
   const hold=spec.role&&npcClock<31.2||c===speakingActor;
   const face=phase===1&&e>=24.5&&spec.role?{x:st.x,z:st.z}:speakingActor&&speakingActor!==c?npcMotion.get(speakingActor)||instructorPos:instructorPos;
   const wanted={x:spec.x,z:spec.z,yaw:0,speed:npcClock>=spec.depart&&!hold?1.0:0,goal:destination,face:destination.face,lookAt:face,eyeTarget:phase===1?(e>=24.5&&spec.role?V(st.x,renderedGround(st.x,st.z)+1.69,st.z):instructor.eyes()):null};
   const previous=npcMotion.get(c);c.parent.visible=phase<5||!!previous;if(c.parent.visible)stepActor(c,wanted,dt,t,st,c===speakingActor);
  });
  perfNPC=performance.now()-npcStart53;st.solitudeReady=solitudeReady([...npcMotion].map(([actor,pos])=>({...pos,visible:actor.parent.visible})),st,5);
  const detailStart53=performance.now();for(const obj of detailCells){const p=obj.userData.detail48,d=Math.hypot(p.x-v.x,p.z-v.z);obj.visible=d<(airNow?mobile()?28:45:mobile()?quality>.72?43:29:quality>.72?70:48);}
  for(const obj of propCells53){const p=obj.userData.cell53,d=Math.hypot(p.x-v.x,p.z-v.z);const expensive=p.triangles>20000;obj.visible=!expensive||d<(airNow?54:95);obj.castShadow=p.cast&&d<(airNow?22:45);}perfDetail=performance.now()-detailStart53;
  valleySound.update(camera,st,{muzzle:phase>=5?vaerath.muzzlePos():null,flight:airNow,wings:airNow?vaerath.wingPositions():null,flightSpeed:airNow&&dt>0?horizontalMove/dt:0,breathGain:phase>=5?breathIntensity(camera.position.distanceTo(vaerath.muzzlePos()),st.contactReached):0,stepping});
  if((phase===2||phase===4)&&walk48.step)valleySound.play('step',null,.25,.94+rand()*.12);
  if(phase===7&&st.bondAnswer&&e>MOUNT.lookEnd&&!st.mountArrived){if(previousMountEye)mountStride+=Math.hypot(v.x-previousMountEye.x,v.z-previousMountEye.z);previousMountEye=v.clone();if(mountStride>.64){mountStride%=.64;valleySound.play('step',null,.25,.94+rand()*.12);}}else{previousMountEye=null;mountStride=0;}
  if(phase!==lastPhase){lastPhase=phase;lastEvent=t;prevChoice=null;if(phase===3)valleySound.play('roar',{x:dx,y:5,z:-44},.65,.88);}
  if(t>=lastEvent){lastEvent=t+(phase===5?3.7:phase===6?5:9);if(phase===4)valleySound.play('roar',{x:4,y:5,z:-131},.55,.70);}
  if(phase===6&&st.answer==='resolve'&&st.answer!==prevChoice&&e>=19){prevChoice=st.answer;valleySound.play('roar',vaerath.headPos(),.38,.69);}
   if(phase===3&&st.choice&&st.choice!==prevChoice){prevChoice=st.choice;valleySound.play(st.choice==='near'?'roar':'breath',{x:dx,y:5,z:-44},.55,.86);}
  if(render){const reflectionStart52=performance.now();if(!airNow)water.reflect(camera,t);perfReflection=performance.now()-reflectionStart52;const renderStart52=performance.now();renderer.render(scene,camera);perfRender=performance.now()-renderStart52;const ms=performance.now()-perfStart,sample={phase,elapsed:e,ms,frameIntervalMs,crowdMs:perfCrowd,poseMs:perfPose,handMs:perfHand,seatMs:perfSeat,routeMs:perfRoute,climbMs:perfClimb,cameraMs:perfCamera,npcMs:perfNPC,detailMs:perfDetail,reflectionMs:perfReflection,renderMs:perfRender,otherMs:Math.max(0,ms-perfCrowd-perfPose-perfHand-perfSeat-perfRoute-perfClimb-perfCamera-perfNPC-perfDetail-perfReflection-perfRender),drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles};profile53.add(sample);if(debug445&&t-lastProfileAt52>=5){lastProfileAt52=t;console.debug('[Basgiath v59][PERFORMANCE]',JSON.stringify(sample));}}
  lastCpu53={phase,elapsed:e,seatMs:perfSeat,routeMs:perfRoute,climbMs:perfClimb,ms:performance.now()-perfStart};
  if(dt>0){frames++;total+=dt;}if(total>3){if(frames/total<34&&quality>.65){quality=Math.max(.65,quality*.85);lastW=0;}frames=0;total=0;}
 }
 return {performance52:()=>profile53.export(),performance53:()=>profile53.export(),cpuSample53:()=>lastCpu53,show(){canvas.style.display='block';resize()},update,moveAllowed,dispose,voice:(speaker,line)=>{const actor=speaker==='Superior'?instructor:roles.get(speaker)||null;valleySound.voice(speaker,line,actor?()=>actor.parent.position.clone().add(V(0,1.55,0)):null);},subtitle:(speaker,line)=>valleySound.subtitle?.(speaker,line)||line,audioStatus:()=>valleySound.status(),voiceTiming:()=>valleySound.voiceTiming?.(),debugSnapshot:()=>({camera:camera.position.toArray(),cameraDirection:camera.getWorldDirection(V()).toArray(),redFraming:lastState?.phase===3?(()=>{const paws=[];danger.dragon.traverse(o=>{if(o.isBone&&/^DEF-palm.*_0(?:59|80)$/i.test(o.name))paws.push(o.getWorldPosition(V()).project(camera).toArray());});return {paws,head:danger.headBones.at(-1)?.bone.getWorldPosition(V()).project(camera).toArray()};})():null,fov:camera.fov,polish:{footCount,footEvents,wingCount,wingMotion,npcReplans,npcBlocked,riderDestinations,actors:[...npcMotion].map(([c,p])=>({type:c===instructor?'instructor':'cadet',...p,arrived:!!npcRoutes.get(c)?.arrived,pose:c.posture(),visible:c.parent.visible,dry:dryNPC(p.x,p.z,npcRadius(c))})),audio:valleySound.status()},pawClearances:vaerath.pawClearances(),root:vaerath.outer.position.toArray(),rootYaw:vaerath.outer.rotation.y,gazeError:lastState?vaerath.gazeError(lastState):null,muzzleSurface:vaerath.muzzleSurface(),head:vaerath.headPos().toArray(),muzzle:vaerath.muzzlePos().toArray(),palm:firstPersonHand.palmPosition()?.toArray(),leftPalm:climbLeft.palmPosition()?.toArray(),contact:vaerath.contactPlan(),hand:firstPersonHand.viewStats(camera),leftHand:climbLeft.viewStats(camera),redRootYaw:danger.outer.rotation.y,seat:vaerath.seatClearance(),mount:mountPlan?{side:mountPlan.side,current:mountPlan.current,end:mountPlan.end,climb:climb49?{distance:climb49.route.distance,progress:climb49.distance,minClearance:climb49.route.minClearance,gripCoverage:climb49.grips.coverage,lockedCount:climb49.lockedCount,sampleCount:climb49.sampleCount,offscreenGrips53:climb49.offscreenGrips53||0,recoveredGrips53:climb49.recoveredGrips53||0,minArmClearance:climb49.minArmClearance}:null}:null}),diagnostics:{sakuraClips:vaerath.clips,scale:vaerath.scale,trees:treeIds.length,residents:crowd.residents.length+1,instructorTalkSeconds:instructorTalk.animations[0]?.duration,detail48:detailStats,terrainTriangles:terrain51.geometry.index.count/3,edgeTrees:[...edgeGroups.values()].reduce((a,b)=>a+b.length,0),restClips:crowd.residents.filter(d=>d.kind==='rest').map(d=>d.d.restClips),ridgeScans:0,unifiedTerrain:true}};
 }catch(err){stopTracking();dispose();throw err;}
}
