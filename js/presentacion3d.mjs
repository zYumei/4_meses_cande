/* Basgiath v42.4 local: natural copper and gold scale materials; original texture contrast. */
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {FBXLoader} from 'three/addons/loaders/FBXLoader.js';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
const BASE=new URL('../assets/presentation3d/',import.meta.url).href;
const PRIVATE=new URL('../assets/private/v41/',import.meta.url).href;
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
const mountainEdge=(z,side)=>61+4*Math.sin(z*.028+side)+2.5*Math.sin(z*.063);
function mountainHeight(x,z){
 const side=x<0?-1:1,a=Math.max(0,Math.abs(x)-mountainEdge(z,side));
 const f=smooth(0,14,a),p=smooth(4,38,a)*(1-.23*smooth(63,112,a));
 const mass=30+12*Math.pow(Math.abs(Math.sin(z*.043+side*1.4)),.8)+8*Math.pow(Math.abs(Math.cos(z*.085-side)),1.5);
 const ribs=ridges(x+side*5,z)*14-10+2.3*Math.sin(x*.37+z*.45+2*noise2(x*.14,z*.14));
 const lateral=f*(p*(mass+ribs)+2.5*noise2(x*.16,z*.18));
 const d=Math.max(0,-145-z),b=smooth(0,30,d);
 const back=b*(31+17*Math.pow(Math.abs(Math.sin(x*.055)),1.2)+7*Math.cos(x*.11)+15*ridges(x,z)-10+2*Math.sin(x*.5+d*.32));
 return ground(x,z)-.36+Math.max(lateral,back);
}
function terrainMountain(scene){
 const tex=map('v41/mountain-tone-v422.jpg',1),normal=map('v41/darkrock-normal.jpg',1,1,false);
 const mat=new T.MeshStandardMaterial({color:0xffffff,map:tex,normalMap:normal,roughnessMap:map('v41/darkrock-rough.jpg',1,1,false),roughness:.94,metalness:0,envMapIntensity:.60,side:T.FrontSide});
 mat.normalScale.set(.95,.95);
 const g=new T.PlaneGeometry(258,284,218,240);g.rotateX(-Math.PI/2);g.translate(0,0,-104);
 const pos=g.attributes.position,uv=g.attributes.uv;
 for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i),y=mountainHeight(x,z);pos.setY(i,y);uv.setXY(i,x*.135+y*.08,z*.13+y*.14);}
 g.computeVertexNormals();g.computeBoundingSphere();const m=obj(g,mat,0,0,0);m.castShadow=false;scene.add(m);
}
// Bake the source world transforms once, normalize each variant without changing the
// scanned geometry/material. Instancing keeps draw calls bounded.
function variant(source){
 source.updateWorldMatrix(true,true);
 const meshes=[];source.traverse(o=>{if(o.isMesh&&o.geometry?.attributes.position)meshes.push(o)});
 if(!meshes.length)return [];
 const bounds=new T.Box3().setFromObject(source,true),sz=bounds.getSize(V()),ct=bounds.getCenter(V()),k=1/Math.max(sz.x,sz.y,sz.z,.001);
 const mat=new T.Matrix4().makeScale(k,k,k).multiply(new T.Matrix4().makeTranslation(-ct.x,-bounds.min.y,-ct.z));
 return meshes.map(o=>{const g=o.geometry.clone().applyMatrix4(mat.clone().multiply(o.matrixWorld));g.computeBoundingSphere();return {g,m:o.material};});
}
function instances(scene,source,placements,cast=false,materialTransform=null){
 if(!placements.length)return;
 for(const {g,m} of variant(source)){
  const material=materialTransform?(Array.isArray(m)?m.map(materialTransform):materialTransform(m)):m;
   const inst=new T.InstancedMesh(g,material,placements.length),d=new T.Object3D();
  inst.castShadow=cast;inst.receiveShadow=true;
  placements.forEach((p,i)=>{d.position.set(p.x,p.y,p.z);d.rotation.set(p.rx||0,p.yaw||0,p.rz||0);d.scale.set(p.sx||p.s,p.sy||p.s,p.sz||p.s);d.updateMatrix();inst.setMatrixAt(i,d.matrix);});
  inst.instanceMatrix.needsUpdate=true;inst.computeBoundingSphere();scene.add(inst);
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
  const result={clip,poseTime,ct,sz,minY:box.min.y,still,headHeight};poseCache.set(key,result);return result;
}
function normalizedDragon(data,kind,tint,height,x,z,yaw,sit,headTarget=null){
 const p=poseTemplate(data,kind,sit),dragon=cleanDragon(clone(data.scene));
 dragon.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;o.frustumCulled=false;
 const alter=m=>dragonMaterial(m,o,tint);o.material=Array.isArray(o.material)?o.material.map(alter):alter(o.material);}});
 const mix=new T.AnimationMixer(dragon),clip=p.clip;
 if(clip){mix.clipAction(clip).play();mix.setTime(p.poseTime);}
 // Every leg and the root stay fixed. Only a tiny bounded head/neck rotation is allowed.
 const headBones=[];dragon.traverse(o=>{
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
 return {outer,dragon,still,mix,z,clip,headBones,halfWidth,halfDepth,height:p.sz.y*scale,headHeight:p.headHeight===null?null:p.headHeight*scale,animated:false,shadow:false,phase:range(0,6.28)};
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
const maleNames={Hips:'CC_Base_Hip',Spine:'CC_Base_Waist',Spine1:'CC_Base_Spine01',Spine2:'CC_Base_Spine02',Neck:'CC_Base_NeckTwist02',Head:'CC_Base_Head'};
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
  if(atlas&&((u<.25&&v<.50)||(u>.74&&v<.055)))continue;
  const i=(y*cv.width+x)*4,l=.2126*a[i]+.7152*a[i+1]+.0722*a[i+2];
  const val=Math.min(118,10+l*.62);a[i]=val*.96;a[i+1]=val*.98;a[i+2]=val;
 }c.putImageData(data,0,0);const out=new T.CanvasTexture(cv);out.flipY=tex.flipY;out.colorSpace=T.SRGBColorSpace;out.wrapS=tex.wrapS;out.wrapT=tex.wrapT;out.anisotropy=4;return out;
}
const clothingCache=new Map();
function cadet(scene,source,donorSource,index,talkSource,isFemale){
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
 const donor=clone(donorSource),donorRoot=new T.Group();donorRoot.rotation.y=Math.PI;donorRoot.add(donor);
 const donorBones={};donor.traverse(o=>{if(o.isBone)donorBones[o.name.replace(/^.*mixamorig:?/i,'')]=o;});
 const mix=new T.AnimationMixer(donor);const walk=donorSource.animations[0]?.clone();
 let wa=null,ta=null;if(walk){walk.tracks=walk.tracks.filter(t=>!/hips\.position$/i.test(t.name));wa=mix.clipAction(walk).play();wa.time=(index*.19)%walk.duration;wa.setEffectiveTimeScale(1+index*.012);}
 if(talkSource?.animations?.length){const talk=talkSource.animations[0].clone();talk.tracks=talk.tracks.filter(t=>/Spine|Neck|Head|Shoulder|Arm|Hand/i.test(t.name)&&/\.quaternion$/i.test(t.name)&&!/UpLeg/i.test(t.name));if(talk.tracks.length){ta=mix.clipAction(talk).play();ta.setEffectiveWeight(0);}}
 const pairs=[['Spine','Spine1'],['Spine1','Spine2'],['Spine2','Neck'],['Neck','Head']];
 for(const side of ['Left','Right'])for(const [a,b] of [['Shoulder','Arm'],['Arm','ForeArm'],['ForeArm','Hand'],['UpLeg','Leg'],['Leg','Foot'],['Foot','ToeBase']])pairs.push([side+a,side+b]);
 const va=V(),vb=V(),dir=V(),target=V(),q=new T.Quaternion(),pq=new T.Quaternion();
 const windows=index===0?[[6.9,12.8],[24,29.4],[47,52.3],[67.7,70]]:index===1?[[18.4,24],[35.5,41],[57.5,62.2]]:[];
 function update(dt,t){
  const z=-SPEED*t-4.45-index*2.13+.055*Math.sin(t*.7+index);
  const phase=t*2*Math.PI*1.75+index*.75;
  parent.position.set(center(z)+.045*Math.sin(phase*.5),ground(center(z),z)+.016*Math.cos(phase),z);
  let activity=0;for(const [a,b] of windows)activity=Math.max(activity,smooth(a,a+.7,t)*(1-smooth(b-.8,b,t)));
  if(ta)ta.setEffectiveWeight(.32*activity);mix.update(dt);donorRoot.updateMatrixWorld(true);
  for(const [b,r] of rest)b.quaternion.copy(r);parent.updateMatrixWorld(true);
  for(const [a,b] of pairs){
   const joint=bones[a],child=bones[b],dj=donorBones[a],dc=donorBones[b];if(!joint||!child||!dj||!dc)continue;
   joint.getWorldPosition(va);child.getWorldPosition(vb);dir.subVectors(vb,va).normalize();
   dj.getWorldPosition(va);dc.getWorldPosition(vb);target.subVectors(vb,va).normalize();
   if(dir.lengthSq()<.5||target.lengthSq()<.5)continue;
   q.setFromUnitVectors(dir,target);joint.parent.getWorldQuaternion(pq);q.premultiply(pq.clone().invert()).multiply(pq);joint.quaternion.premultiply(q);joint.updateWorldMatrix(false,true);
  }
  if(bones.Head){bones.Head.rotateY(.10*Math.sin(t*.95+index)+.13*activity);bones.Head.updateWorldMatrix(false,true);}
 }
 update(0,0);return {update,parent};
}
const SUN_DIR=V(-.53,.49,-.68).normalize();
function atmosphericSky(scene){
 const cloudTex=tl.load(BASE+'v41/sky-v41.jpg');cloudTex.colorSpace=T.SRGBColorSpace;cloudTex.wrapS=T.RepeatWrapping;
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
    vec3 col=texture2D(cloudTex,vec2(u,v)).rgb; col=mix(col,vec3(.14,.29,.49),.13*smoothstep(.06,.8,d.y));
    float mu=max(dot(d,sunDir),0.);
    // Soft directional glare and a few tapered shafts in the cloud haze, not screen-wide bloom.
    vec3 side=normalize(cross(sunDir,vec3(0.,1.,0.)));
    vec3 up=cross(side,sunDir);
    float sx=dot(d,side),sy=dot(d,up);
    float a=atan(sx,-sy);
    float beam=pow(max(0.,cos(a*17.+.8)),18.)*.65+pow(max(0.,cos(a*9.-1.3)),28.)*.35;
    float reach=smoothstep(.01,.08,-sy)*(1.-smoothstep(.18,.65,-sy));
    float glow=.24*pow(mu,52.)+.16*beam*reach*pow(mu,5.);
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
 poseCache.clear();materialCache.clear();cliffMaterialCache.clear();clothingCache.clear();contactTex=null;uniformWeave=null;
 const renderer=new T.WebGLRenderer({antialias:!(globalThis.BasgiathCompat?.low),alpha:false,powerPreference:globalThis.BasgiathCompat?.mobile?'default':'high-performance'});
 if(renderer.debug)renderer.debug.onShaderError=(gl,program)=>{throw new Error('No se pudo compilar un material gráfico: '+(gl.getProgramInfoLog(program)||'shader incompatible').slice(0,140))};
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.16;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const canvas=renderer.domElement;let disposed681=false;canvas.addEventListener?.('webglcontextlost',e=>{if(disposed681)return;e.preventDefault();globalThis.dispatchEvent(new CustomEvent('basgiath-3d-lost',{detail:'presentacion'}))});canvas.id='presentation3dCanvas';canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:2;pointer-events:none;display:none;';
 document.body.appendChild(canvas);
 const scene=new T.Scene();scene.background=new T.Color(0x9aaebc);scene.fog=new T.FogExp2(0xa5b8c8,.0032);
 const camera=new T.PerspectiveCamera(68,1,.10,420);scene.add(camera);
 const sky=atmosphericSky(scene);
 scene.add(new T.HemisphereLight(0xd6e6ff,0x867255,.85));
 const sun=new T.DirectionalLight(0xffe3bf,3.25);sun.position.copy(SUN_DIR).multiplyScalar(64);sun.castShadow=true;
 sun.shadow.mapSize.set(globalThis.BasgiathCompat?.low?512:mobile()?1024:2048,globalThis.BasgiathCompat?.low?512:mobile()?1024:2048);
 Object.assign(sun.shadow.camera,{left:-23,right:23,top:28,bottom:-28,near:1,far:135});sun.shadow.camera.updateProjectionMatrix();
 sun.shadow.normalBias=.022;sun.shadow.bias=-.00008;sun.shadow.radius=2.5;scene.add(sun,sun.target);
 const fill=new T.DirectionalLight(0xa4bddf,.22);fill.position.set(40,25,20);scene.add(fill);
 function dispose(){
 if(disposed681)return;disposed681=true;
  canvas.remove();const geometries=new Set(),materials=new Set(),textures=new Set();
  scene.traverse(o=>{if(o.skeleton)o.skeleton.dispose?.();if(o.geometry)geometries.add(o.geometry);for(const m of (Array.isArray(o.material)?o.material:o.material?[o.material]:[])){materials.add(m);for(const val of Object.values(m))if(val?.isTexture)textures.add(val);if(m.uniforms)for(const u of Object.values(m.uniforms))if(u?.value?.isTexture)textures.add(u.value);}});
  if(scene.environment?.isTexture)textures.add(scene.environment);if(contactTex)textures.add(contactTex);if(uniformWeave?.isTexture)textures.add(uniformWeave);for(const t of ownedTextures685)textures.add(t);ownedTextures685.clear();
  for(const g of geometries)g.dispose();for(const m of materials)m.dispose();for(const tex of textures)tex.dispose();
  poseCache.clear();materialCache.clear();cliffMaterialCache.clear();clothingCache.clear();contactTex=null;uniformWeave=null;sun.shadow.map?.dispose();sun.shadow.mapPass?.dispose();scene.clear();renderer.renderLists?.dispose();renderer.dispose();renderer.forceContextLoss();
 }
 const manager=T.DefaultLoadingManager,orig={start:manager.itemStart,end:manager.itemEnd,error:manager.itemError};
 let pending=0,completed=0,failures=[],tracking=true;
 const restore=()=>{if(tracking){tracking=false;manager.itemStart=orig.start;manager.itemEnd=orig.end;manager.itemError=orig.error;}};
 manager.itemStart=function(url){pending++;return orig.start.call(this,url)};
 manager.itemEnd=function(url){pending=Math.max(0,pending-1);completed++;onStatus('Preparando recursos · '+completed+' cargados');return orig.end.call(this,url)};
 manager.itemError=function(url){failures.push(url);return orig.error.call(this,url)};
 try{
 addGround(scene);terrainMountain(scene);let water=waterfall(scene);
 onStatus('Cargando los dragones y cadetes…');

 const rockNames=['granite','cliff','formation','spire','sharp','ledge03','ledge12','ledgeMid','cliffMid','boulder','scatter'];
 onStatus('Cargando las rocas de la versión local…');
 const scanAssets=await Promise.all(rockNames.map(async n=>[n,await loader.loadAsync(PRIVATE+n+'.glb')]));
 const [eu,bl,mountain,girl,male,hum,grass,shrubs,ferns,moss,pines,hdr,talking]=await Promise.all([
 loader.loadAsync(BASE+'european.glb'),loader.loadAsync(BASE+'black.glb'),
 loader.loadAsync(BASE+'v41/mountain.glb'),
 loader.loadAsync(BASE+'v41/girl.glb'),loader.loadAsync(BASE+'v41/male.glb'),
 new FBXLoader().loadAsync(BASE+'Walking.fbx'),
 loader.loadAsync(BASE+'v41/grass_medium_01_2k/grass_medium_01_2k.gltf'),
 loader.loadAsync(BASE+'v41/shrub_02_2k/shrub_02_2k.gltf'),
 loader.loadAsync(BASE+'v41/fern_02_2k/fern_02_2k.gltf'),
 loader.loadAsync(BASE+'v41/rock_moss_set_02_2k/rock_moss_set_02_2k.gltf'),
 loader.loadAsync(BASE+'v41/pines.glb'),
 new RGBELoader().loadAsync(BASE+'v41/valley-reconstructed-1k.hdr').catch(()=>null),
 new FBXLoader().loadAsync(BASE+'Talking.fbx').catch(()=>null)
 ]);
 if(hdr){hdr.mapping=T.EquirectangularReflectionMapping;scene.environment=hdr;scene.environmentIntensity=.72;scene.environmentRotation.y=.8;}
 onStatus('Integrando acantilados, praderas y vegetación…');
 scannedMountains(scene,scanAssets);
 scatterScans(scene,grass.scene,mobile()?1350:2050,'grass');scatterScans(scene,shrubs.scene,90,'shrub');
 scatterScans(scene,ferns.scene,55,'fern');scatterScans(scene,moss.scene,88,'moss');scannedTrees(scene,pines.scene);
 onStatus('Distribuyendo la formación de dragones…');
 const dragons=[];
 // 60 adults, ten per rank on each side (three staggered ranks).
 // Pack true footprints instead of shrinking height to an arbitrary depth cap.
 for(const side of [-1,1]){
  let priorOuter=3.4;
  for(let rank=0;rank<3;rank++){
   const group=[];
   for(let row=0;row<10;row++){
    const index=row*6+(side===1?3:0)+rank;
    const family=rank===0?['eu','eu','mountain','eu','eu'][row%5]:
      rank===1?['black','eu','mountain','black','eu'][((row+(side===1?1:0))%5)]:
      ['mountain','eu','black','mountain','eu'][((row+(side===1?2:0))%5)];
    const data={eu,black:bl,mountain}[family];
    const tint=adultColor(row,rank,side);
    const yaw=side===-1?Math.PI/2+range(-.06,.06):-Math.PI/2+range(-.06,.06);
    const height=rank===0?range(7.0,8.4):rank===1?range(8.0,9.4):range(8.7,10.0);
    const d=normalizedDragon(data,family,tint,height,0,0,yaw,row%4!==0);
    group.push(d);
   }
   const maxHalf=Math.max(...group.map(d=>d.halfWidth)),rankCenter=priorOuter+maxHalf+.65;
   priorOuter=rankCenter+maxHalf+1.1;
   const length=group.reduce((sum,d)=>sum+2*d.halfDepth,0)+1.0*(group.length-1);
   // Center the rank along the valley; extra-wide wings get their own space.
   let cursor=Math.max(-50+length*.5-rank*2.3,-137+length);
   for(const d of group){
    const z=cursor-d.halfDepth;cursor=z-d.halfDepth-1.0;
    const x=center(z)+side*rankCenter;
    d.z=z;d.outer.position.set(x,ground(x,z)-.06,z);
    scene.add(d.outer);d.contact=contact(scene,x,z,d.halfWidth*2.25,d.halfDepth*2.15,.58);dragons.push(d);
   }
  }
 }
 // Andarna: head at 3.55 m, roughly twice an adult cadet, with taller wing tips.
 const gold=normalizedDragon(eu,'eu',ANDARNA_TINT,5.4,0,-106,Math.PI/2,true,3.55);
 const gx=center(gold.z)-3.25-gold.halfWidth;gold.outer.position.set(gx,ground(gx,gold.z)-.03,gold.z);scene.add(gold.outer);gold.contact=contact(scene,gx,gold.z,gold.halfWidth*2.25,gold.halfDepth*2.2,.52);dragons.push(gold);
 // Procedural feather fan follows the actual animated tail bones.
 let end=null,prev=null;gold.dragon.traverse(o=>{if(/DEF-tail\.?016_0167/.test(o.name))end=o;if(/DEF-tail\.?014_0165/.test(o.name))prev=o;});
 if(end&&prev){const fan=new T.Group();gold.outer.add(fan);const mat=std(0xa78448),tip=std(0xd5b36c);
 for(let i=-2;i<=2;i++){const l=.26-.027*Math.abs(i),w=.046;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-w,l*.45,.018,0,l,0,w,l*.45,.018,0,l*.42,.028],3));g.setIndex([0,1,4,1,2,4,2,3,4,3,0,4]);g.computeVertexNormals();let feather=new T.Mesh(g,i===0?tip:mat);feather.material.side=T.DoubleSide;feather.rotation.z=i*.21;fan.add(feather);}
 const e=V(),b=V(),v=V(),u=V(0,1,0);gold.fan=fan;fan.visible=false;gold.tailUpdate=()=>{fan.visible=true;end.getWorldPosition(e);prev.getWorldPosition(b);gold.outer.worldToLocal(e);gold.outer.worldToLocal(b);fan.position.copy(e);fan.quaternion.setFromUnitVectors(u,v.subVectors(e,b).normalize());fan.scale.setScalar(2.3/Math.max(gold.outer.scale.x,.001));};}

 onStatus('Preparando las animaciones de los cadetes…');
 const cadets=Array.from({length:6},(_,i)=>cadet(scene,i%2?girl:male,hum,i,talking,i%2===1));
 const deadline=Date.now()+45000;while(pending>0&&Date.now()<deadline)await new Promise(r=>setTimeout(r,40));
 if(pending>0)throw new Error('La carga de texturas de la Presentación no terminó.');
 const missing=failures.filter(url=>!/(?:valley-reconstructed-1k\.hdr|Talking\.fbx)(?:\?|$)/i.test(url));
 if(missing.length)throw new Error('Recursos gráficos no disponibles: '+missing.slice(0,3).join(', '));
 restore();
 let width=0,height=0,quality=globalThis.BasgiathCompat?.initial3d||1,frames=0,total=0,t=0,goodWindows=0;
 function resize(){let w=innerWidth,h=innerHeight;if(w===width&&h===height)return;width=w;height=h;renderer.setPixelRatio(Math.min(devicePixelRatio||1,globalThis.BasgiathCompat?.dpr3d||2,mobile()?1.4:1.8)*quality);renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=mobile()?76:62;camera.updateProjectionMatrix();}
 function update(dt,time){
  t=time;resize();const z=-SPEED*t,phase=t*2*Math.PI*1.75;
  // Paso suave y continuo: dos pasos por ciclo de balance lateral, mirada estabilizada.
  const sway=.027*Math.sin(phase*.5),bob=.022*Math.sin(phase)+.005*Math.sin(phase*2);
  const survey=.20*Math.sin(t*.33)*smooth(4,9,t)*(1-smooth(63,69,t));
  camera.position.set(center(z)+sway,ground(center(z),z)+1.69+bob,z);
  camera.lookAt(center(z-12)+survey,ground(center(z-12),z-12)+2.30+.012*Math.sin(phase),z-12);camera.rotation.z+=.0018*Math.sin(phase*.5);
  sky.position.copy(camera.position);sky.material.uniforms.clock.value=t;
  sun.target.position.set(center(z),0,z-7);sun.position.copy(sun.target.position).addScaledVector(SUN_DIR,64);sun.target.updateMatrixWorld();
  for(const d of dragons)dragonDetail(d,z,dt,t);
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

 return {show,update,dispose,hide(){canvas.style.display='none'},duration:DURATION};
 }catch(e){restore();dispose();throw e;}
}
