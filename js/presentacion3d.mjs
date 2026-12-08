/* Basgiath v38: geometría real, recorrido continuo. */
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {FBXLoader} from 'three/addons/loaders/FBXLoader.js';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
const BASE=new URL('../assets/presentation3d/',import.meta.url).href;
const rand=(seed=>()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296})(8183);
const range=(a,b)=>a+(b-a)*rand(), V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const SPEED=1.55,DURATION=30;
const center=z=>.7*Math.sin(z*.045);
const ground=(x,z)=>{const d=Math.max(0,Math.abs(x-center(z))-2.2);return (1-Math.exp(-d*.25))*(.25*Math.sin(x*.32+z*.07)+.17*Math.cos(z*.22-x*.2))};
const loader=new GLTFLoader(),tl=new T.TextureLoader();
function map(name,r=1,s=r,srgb=true){let t=tl.load(BASE+name);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(r,s);t.anisotropy=4;if(srgb)t.colorSpace=T.SRGBColorSpace;return t;}
function std(c,tex){return new T.MeshStandardMaterial({color:c,map:tex||null,roughness:.89});}
function obj(g,m,x,y,z){let o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;return o;}
function addGround(scene){
 const grass=std(0xd2d0a4,map('grass.jpg',32,48)),path=std(0xcfc1a8,map('path.jpg',2,65)),leaf=std(0xb6a37a,map('leaves.jpg',8,40));
 for(let [mat,name,r,s] of [[grass,'grass',32,48],[path,'path',2,65],[leaf,'leaves',8,40]]){mat.normalMap=map(name+'_normal.jpg',r,s,false);mat.normalScale.set(.65,.65);mat.roughnessMap=map(name+'_rough.jpg',r,s,false);mat.roughness=1;}
 let geo=new T.PlaneGeometry(180,240,100,120);geo.rotateX(-Math.PI/2);geo.translate(0,0,-85);
 let pos=geo.attributes.position;
 for(let i=0;i<pos.count;i++)pos.setY(i,ground(pos.getX(i),pos.getZ(i)));
 geo.computeVertexNormals();const earth=obj(geo,grass,0,0,0);earth.castShadow=false;scene.add(earth);
 // Longitudinal ribbon, not a decal or image. UV follows path.
 function ribbon(width,offset,material){const points=[],uv=[],inds=[],N=160;
  for(let i=0;i<=N;i++){const z=12-i*.85,c=center(z)+offset;for(let side of [-1,1]){const x=c+side*(width/2+.08*Math.sin(i*.6));points.push(x,ground(x,z)+.018,z);uv.push((side+1)/2,i/N);}
  if(i<N){let k=i*2;inds.push(k,k+1,k+2,k+1,k+3,k+2)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(inds);g.computeVertexNormals();material.side=T.DoubleSide;let m=obj(g,material,0,0,0);m.castShadow=false;scene.add(m);}
 ribbon(1.05,-2.55,leaf);ribbon(1.05,2.55,leaf);ribbon(4.65,0,path);
}
function terrainMountain(scene){
 let tex=map('cliff.jpg',7,6),mat=std(0xa6a39a,tex);
 // A continuous jagged ridge encloses each side and rear of the valley.
 for(let side of [-1,1]){
  let g=new T.PlaneGeometry(145,230,65,100);g.rotateX(-Math.PI/2);
  let pp=g.attributes.position;
  for(let i=0;i<pp.count;i++){let a=pp.getX(i)+72.5,z=pp.getZ(i)-82,x=side*(20+a);
   const ramp=Math.sin(Math.min(1,a/65)*Math.PI*.64);
   const ridge=31+11*Math.sin(z*.064+side)+8*Math.cos(z*.105-side*2)+5*Math.sin(z*.22);
   const y=ramp*ridge + ramp*(3*Math.sin(x*.31+z*.28)+2*Math.cos(x*.58-z*.2));
   pp.setXYZ(i,x,y,z);}
  g.computeVertexNormals();mat.side=T.DoubleSide;const m=obj(g,mat,0,0,0);m.castShadow=false;scene.add(m);
 }
 let g=new T.PlaneGeometry(150,65,75,40);g.rotateX(-Math.PI/2);let pp=g.attributes.position;
 for(let i=0;i<pp.count;i++){let x=pp.getX(i),d=pp.getZ(i)+32.5,z=-115-d;
  pp.setXYZ(i,x,Math.sin(Math.min(1,d/35)*1.6)*(34+11*Math.sin(x*.073)+5*Math.cos(x*.22))+Math.sin(d*.15)*1.4,z);}
 g.computeVertexNormals();let m=obj(g,mat,0,0,0);m.castShadow=false;scene.add(m);
}
function trees(scene){
 let trunk=std(0x7c6550,map('bark.jpg',1,3)),needle=[std(0x536049),std(0x3f4f38),std(0x6c7250)];
 let dummy=new T.Object3D();const N=102;
 const stems=new T.InstancedMesh(new T.CylinderGeometry(.085,.21,1,6),trunk,N);
 let layers=needle.map(m=>new T.InstancedMesh(new T.ConeGeometry(1,1,9,2),m,N*2));
 for(let i=0;i<N;i++){const side=i%2?-1:1,x=side*range(21,39),z=range(-128,7),h=range(4,10),y=ground(x,z)-.25;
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
 for(let i=0;i<count;i++){let z=range(-109,7),x=(i%2?1:-1)*range(2.9,kind==='grass'?18:27)+center(z),s=kind==='grass'?range(.18,.65):range(.25,2.3);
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
 let fall=obj(new T.PlaneGeometry(4.6,23),mat,2,12,-137);scene.add(fall);return tex;
}
function grayTexture(t){
 if(!t||!t.image)return t;const im=t.image;const cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;const c=cv.getContext('2d');c.filter='grayscale(1)';c.drawImage(im,0,0);let out=new T.CanvasTexture(cv);out.colorSpace=T.SRGBColorSpace;out.flipY=t.flipY;out.wrapS=t.wrapS;out.wrapT=t.wrapT;out.anisotropy=4;return out;
}
function normalizedDragon(data,kind,tint,height,x,z,yaw,sit){
 let dragon=clone(data.scene);
 let trash=[];dragon.traverse(o=>{if(o.isLight||o.isCamera||(o.isMesh&&(/plane/i.test(o.name)||/plane/i.test(o.geometry?.name||'')||/^(Material)$/i.test(o.material?.name||''))))trash.push(o)});
 trash.forEach(o=>o.removeFromParent());
 dragon.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;
  const alter=m=>{const n=m.clone();if(!/teeth|eye/i.test(n.name)){
   const original=m.map;if(original){if(!original.userData.gray)original.userData.gray=grayTexture(original);n.map=original.userData.gray;}
   n.color.set(tint);n.roughness=Math.max(.62,n.roughness||0);n.metalness=Math.min(.1,n.metalness||0);
   if('transmission' in n)n.transmission=0;if('clearcoat' in n)n.clearcoat=0;if('emissiveIntensity'in n)n.emissiveIntensity=.07;
  }return n};o.material=Array.isArray(o.material)?o.material.map(alter):alter(o.material);
 }});
 const mix=new T.AnimationMixer(dragon),clip=data.animations.find(c=>c.name===(sit?'Idle Sit':'Idle Stand'))||data.animations[0];
 if(clip){let act=mix.clipAction(clip);act.play();act.time=range(0,clip.duration);act.setEffectiveTimeScale(range(.65,1.03));mix.update(0);}
 dragon.updateMatrixWorld(true);
 const box=new T.Box3().setFromObject(dragon,true),sz=box.getSize(V()),ct=box.getCenter(V());
 // Unit conversion is done at the parent so animation tracks keep original scale.
 const inner=new T.Group();inner.add(dragon);inner.position.set(-ct.x,-box.min.y,-ct.z);
 const outer=new T.Group();outer.add(inner);outer.scale.setScalar(height/Math.max(sz.y,.001));outer.rotation.y=yaw;outer.position.set(x,ground(x,z),z);
 return {outer,mix,z,clip};
}
function cadet(scene,source,index){
 const rig=clone(source);rig.traverse(o=>{if(o.isMesh)o.visible=false;});
 const bones={};rig.traverse(o=>{if(o.isBone)bones[o.name.replace(/^.*mixamorig:?/i,'')]=o;});
 const box=new T.Box3().setFromObject(rig,true),sz=box.getSize(V());let h=sz.y||180;
 // Mixamo beta skeleton has no period clothing. Use lightweight leather meshes on the real joint motion.
 const parent=new T.Group(),skeleton=new T.Group();parent.add(skeleton);skeleton.add(rig);skeleton.scale.setScalar(1.78/h);skeleton.position.y=-box.min.y*1.78/h;skeleton.rotation.y=Math.PI;scene.add(parent);
 let mix=new T.AnimationMixer(rig),clip=source.animations.slice().sort((a,b)=>b.tracks.length-a.tracks.length)[0];
 if(clip){clip=clip.clone();clip.tracks=clip.tracks.filter(t=>!/hips\.position$/i.test(t.name));let act=mix.clipAction(clip).play();act.time=(index*.19)%clip.duration;act.setEffectiveTimeScale(1.05+index*.015);mix.update(0)}
 const cloth=std([0x25272c,0x292a2b,0x2d2926][index%3]),leather=std(0x1a1918),skin=std([0xa77e5b,0x946a4e,0xbf997d][index%3]),hair=std([0x302219,0x231a15,0x69482c][index%3]),boot=std(0x161617);
 const parts=[];
 function segment(a,b,r1,r2,material,stretch=1){let m=obj(new T.CylinderGeometry(r2,r1,1,10,1),material,0,0,0);parent.add(m);parts.push({a,b,m,stretch});return m;}
 function ball(b,r,material,scale=[1,1,1],offset=[0,0,0]){let m=obj(new T.SphereGeometry(r,12,8),material,0,0,0);m.scale.set(...scale);parent.add(m);parts.push({a:b,m,offset});}
 segment('Hips','Spine2',.15,.205,cloth,1.25);
 segment('Spine2','Neck',.20,.09,cloth,1.1);
 ball('Hips',.17,leather,[1,.65,.7]);ball('Head',.108,skin,[.83,1.10,.83],[0,.08,0]);ball('Head',.113,hair,[.87,.86,.89],[0,.13,.012]);
 for(let side of ['Left','Right']){
  segment(side+'Arm',side+'ForeArm',.078,.06,cloth,1.13);segment(side+'ForeArm',side+'Hand',.06,.044,leather,1.14);ball(side+'Hand',.046,skin,[.77,1.1,.78]);
  segment(side+'UpLeg',side+'Leg',.10,.078,cloth,1.1);segment(side+'Leg',side+'Foot',.077,.057,boot,1.14);ball(side+'Foot',.074,boot,[.75,.64,1.4],[0,-.015,-.045]);
 }
 const local=V(),bpos=V(),direction=V(),up=V(0,1,0);
 function point(n,v){let bone=bones[n];if(!bone)return false;bone.getWorldPosition(v);parent.worldToLocal(v);return true}
 function update(dt,t){
  parent.position.set(center(-SPEED*t-3.0-index*2.0)+.06*Math.sin(t*1.5+index),0,-SPEED*t-3.0-index*2.0);
  mix.update(dt);parent.updateMatrixWorld(true);
  for(let part of parts){if(!point(part.a,local)){part.m.visible=false;continue;}if(part.b&&point(part.b,bpos)){
   direction.subVectors(bpos,local);part.m.position.copy(local).addScaledVector(direction,.5);part.m.scale.y=direction.length()*part.stretch;part.m.quaternion.setFromUnitVectors(up,direction.normalize());
  }else{part.m.position.copy(local);if(part.offset)part.m.position.add(V(...part.offset));}}
 }
 update(0,0);return {update,parent};
}
export async function createPresentation(onStatus){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const canvas=renderer.domElement;canvas.id='p3dCanvas';canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:2;pointer-events:none;display:none;';
 document.body.appendChild(canvas);
 const scene=new T.Scene();scene.background=new T.Color(0x9aaebc);scene.fog=new T.FogExp2(0xa9b5bb,.0085);
 const camera=new T.PerspectiveCamera(68,1,.12,240);scene.add(camera);
 const sky=new T.Mesh(new T.SphereGeometry(180,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{top:{value:new T.Color(0x718fa8)},horizon:{value:new T.Color(0xd8d6c5)}},vertexShader:'varying vec3 p; void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p; uniform vec3 top; uniform vec3 horizon; void main(){float h=smoothstep(0.,.85,normalize(p).y);gl_FragColor=vec4(mix(horizon,top,h),1.);}' }));sky.position.z=-55;scene.add(sky);
 scene.add(new T.HemisphereLight(0xe3e9f3,0x756348,2.0));
 const sun=new T.DirectionalLight(0xffe0ad,2.25);sun.position.set(-19,35,12);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-18,right:18,top:22,bottom:-22,near:1,far:90});sun.shadow.normalBias=.035;sun.shadow.bias=-.00015;scene.add(sun,sun.target);
 addGround(scene);terrainMountain(scene);trees(scene);let water=waterfall(scene);
 onStatus('Cargando los dragones y cadetes…');
 try{
 const [eu,bl,hum,rocks,grass,mount,hdr]=await Promise.all([
 loader.loadAsync(BASE+'european.glb'),loader.loadAsync(BASE+'black.glb'),
 new FBXLoader().loadAsync(BASE+'Walking.fbx'),
 loader.loadAsync(BASE+'rock_moss_set_01/rock_moss_set_01_1k.gltf').catch(()=>null),
 loader.loadAsync(BASE+'grass_medium_01/grass_medium_01_1k.gltf').catch(()=>null),
 loader.loadAsync(BASE+'mountainside/mountainside_1k.gltf').catch(()=>null),
 new RGBELoader().loadAsync(BASE+'autumn_meadow/autumn_meadow_2k.hdr').catch(()=>null)
 ]);
 if(hdr){hdr.mapping=T.EquirectangularReflectionMapping;scene.environment=hdr;scene.environmentIntensity=.56;}
 if(rocks)scatter(scene,rocks.scene,40,'rock');if(grass)scatter(scene,grass.scene,410,'grass');if(mount)mountainProps(scene,mount.scene);
 const dragons=[],colors=[0xa14432,0xb34433,0x96392e,0x526a40,0x4e7150,0x576e96,0x3e597e,0x84634c,0x9a7652,0xb26a31,0xc58246,0x997749];
 // Coordinates remain fixed for the full sequence. Foreground creatures leave view because camera passes them.
 for(let i=0;i<14;i++){let row=Math.floor(i/2),side=i%2?-1:1,z=-7-row*5.25+range(-.55,.55),x=center(z)+side*range(6.6,8.2);
  let d=normalizedDragon(i%5===4?bl:eu,i%5===4?'black':'eu',colors[Math.min(colors.length-1,Math.floor(i*colors.length/14))],range(4.2,6.7),x,z,side===-1?Math.PI/2+range(-.25,.25):-Math.PI/2+range(-.25,.25),i%3!==0);
  scene.add(d.outer);dragons.push(d);}
 const gold=normalizedDragon(eu,'eu',0xe6b952,1.95,-3.65,-43.4,Math.PI/2,true);scene.add(gold.outer);dragons.push(gold);
 // Procedural feather fan follows the actual animated tail bones.
 const end=gold.outer.getObjectByName('DEF-tail.016_0167'),prev=gold.outer.getObjectByName('DEF-tail.014_0165');
 if(end&&prev){const fan=new T.Group();gold.outer.add(fan);const mat=std(0xc8a042),tip=std(0xf1d177);
 for(let i=-2;i<=2;i++){const l=.26-.027*Math.abs(i),w=.046;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-w,l*.45,.018,0,l,0,w,l*.45,.018,0,l*.42,.028],3));g.setIndex([0,1,4,1,2,4,2,3,4,3,0,4]);g.computeVertexNormals();let feather=new T.Mesh(g,i===0?tip:mat);feather.material.side=T.DoubleSide;feather.rotation.z=i*.21;fan.add(feather);}
 const e=V(),b=V(),v=V(),u=V(0,1,0);gold.tailUpdate=()=>{end.getWorldPosition(e);prev.getWorldPosition(b);gold.outer.worldToLocal(e);gold.outer.worldToLocal(b);fan.position.copy(e);fan.quaternion.setFromUnitVectors(u,v.subVectors(e,b).normalize());fan.scale.setScalar(1/Math.max(gold.outer.scale.x,.001));};}

 const cadets=Array.from({length:5},(_,i)=>cadet(scene,hum,i));
 let width=0,height=0,quality=1,frames=0,total=0,t=0;
 function resize(){let w=innerWidth,h=innerHeight;if(w===width&&h===height)return;width=w;height=h;let mobile=w<800;renderer.setPixelRatio(Math.min(devicePixelRatio||1,mobile?1.3:1.65)*quality);renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=mobile?76:60;camera.updateProjectionMatrix();}
 function update(dt,time){
  t=time;resize();let z=-SPEED*t;camera.position.set(center(z)+.055*Math.sin(t*5.4),1.68+.038*Math.sin(t*10.8),z);
  camera.lookAt(center(z-9)+.045*Math.sin(t*2),2.05,z-9);camera.rotation.z+=.003*Math.sin(t*5.4);
  sun.position.set(-19,35,z+12);sun.target.position.set(0,0,z-6);sun.target.updateMatrixWorld();
  for(let d of dragons){let visible=d.z<z+7&&d.z>z-(innerWidth<800?46:62);d.outer.visible=visible;if(visible){d.mix.update(dt);d.outer.updateMatrixWorld(true);if(d.tailUpdate)d.tailUpdate();}}
  for(let c of cadets)c.update(dt,t);water.offset.y=-t*.34;
  renderer.render(scene,camera);
  frames++;total+=dt;if(total>3){if(frames/total<33&&quality>.68){quality*=.82;width=0;}frames=0;total=0;}
 }
 function show(){canvas.style.display='block';resize();update(0,0);}
 function dispose(){canvas.remove();renderer.dispose();renderer.forceContextLoss();}
 return {show,update,dispose,hide(){canvas.style.display='none'},duration:DURATION};
 }catch(e){canvas.remove();renderer.dispose();throw e;}
}
