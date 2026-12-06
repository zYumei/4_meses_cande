/* Parapeto 3D en primera persona. Depende de Three.js cargado desde jsDelivr. */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const $ = (s) => document.querySelector(s);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);

let renderer, scene, camera, clock, active = false, raf = 0, built = false, mobileDevice = false;
let rain, rainArray, rainCount = 520, clouds = [], torchLights = [], lightning;
let player = { x: 0, z: 9, y: 1.68, vx: 0 };
let checkpointZ = 9, checkpointProgress = 0, falls = 0, progress = 0;
let state = 'ready', fallTime = 0, fallStart = null, respawnTimer = 0;
let gustPower = 0, gustDir = 1, gustTimer = 2.5, gustLife = 0;
let walkTime = 0, lastFootstep = -1, lightningTimer = 7, flash = 0, helpOpen = false;
const input = { forward: false, left: false, right: false, back: false };
let swipe = { active: false, id: null, x: 0, axis: 0 };
const startZ = 9, endZ = -124, totalDistance = startZ - endZ;
let world = {};

function stoneTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const x = c.getContext('2d'); x.fillStyle = '#555159'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 18000; i++) {
    const v = Math.floor(rand(24, 135)); x.fillStyle = `rgba(${v},${v},${v},${rand(.025,.17)})`;
    const w = rand(1, 5); x.fillRect(rand(0,512), rand(0,512), w, rand(1,4));
  }
  x.strokeStyle = 'rgba(9,8,12,.28)'; x.lineWidth = 2;
  for (let i=0;i<35;i++) { const px=rand(0,512), py=rand(0,512); x.beginPath(); x.moveTo(px,py); x.lineTo(px+rand(-20,20),py+rand(4,25)); x.lineTo(px+rand(-26,26),py+rand(18,55)); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=4; return t;
}
function cloudTexture() {
  const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
  for(let i=0;i<28;i++){const px=rand(35,220),py=rand(45,210),r=rand(18,75),g=x.createRadialGradient(px,py,1,px,py,r);g.addColorStop(0,`rgba(220,225,235,${rand(.06,.18)})`);g.addColorStop(1,'rgba(160,170,190,0)');x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2)}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
function makeMat(map, color, rough=.9, extra={}) { return new THREE.MeshStandardMaterial({map,color,roughness:rough,metalness:.04,...extra}); }
function addMesh(geo, mat, pos, parent=scene, rot=null) {
  const m=new THREE.Mesh(geo,mat);m.position.set(...pos);if(rot)m.rotation.set(...rot);m.castShadow=!mobileDevice;m.receiveShadow=!mobileDevice;parent.add(m);return m;
}
function addTower(x,z,h,w,stone,windowMat) {
  const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
  addMesh(new THREE.CylinderGeometry(w*.66,w*.84,1.5,8),stone,[0,.75,0],g);
  addMesh(new THREE.CylinderGeometry(w*.43,w*.55,h,8),stone,[0,1.5+h/2,0],g);
  addMesh(new THREE.CylinderGeometry(w*.58,w*.62,.8,8),stone,[0,h+1.85,0],g);
  const roof=addMesh(new THREE.ConeGeometry(w*.65,h*.25,8),stone,[0,h+2.4,0],g);roof.rotation.y=Math.PI/8;
  for(let k=0;k<4;k++){
    const a=k*Math.PI/2, bx=Math.cos(a)*w*.48,bz=Math.sin(a)*w*.48;
    addMesh(new THREE.BoxGeometry(.42,1.1,.42),stone,[bx,h+2.65,bz],g);
  }
  for(let y=4;y<h-1;y+=Math.max(7,h/3)){
    for(const side of [-1,1]){
      const win=addMesh(new THREE.BoxGeometry(.16,1.1,.42),windowMat,[side*w*.44,y,0],g);
      win.rotation.y=side<0?Math.PI/2:-Math.PI/2;
    }
  }
  return g;
}
function addBanner(x,z,y=16) {
  const clothMat=new THREE.MeshStandardMaterial({color:0x171015,roughness:.95,side:THREE.DoubleSide});
  addMesh(new THREE.BoxGeometry(.12,4.4,.12),world.stone,[x,y+2.2,z]);
  const cloth=addMesh(new THREE.PlaneGeometry(2.2,3.6,8,12),clothMat,[x,y,z]);
  cloth.rotation.y=Math.PI;
  const emblem=addMesh(new THREE.PlaneGeometry(.75,1.35),new THREE.MeshBasicMaterial({color:0xb08b54,transparent:true,opacity:.75,side:THREE.DoubleSide}),[x,y+.1,z-.075]);
  emblem.rotation.y=Math.PI;
}
function buildCastle() {
  const stone=world.stone,win=world.window;
  // Fortaleza de salida, detrás del punto de inicio.
  addTower(-8,18,19,3.3,stone,win); addTower(8,18,22,3.5,stone,win);
  addMesh(new THREE.BoxGeometry(20,13,4),stone,[0,8,24]);
  addBanner(-5,21,15);addBanner(5,21,15);
  // Fortaleza de llegada, visible sobre el puente durante todo el recorrido.
  addMesh(new THREE.BoxGeometry(42,17,5),stone,[0,9,-132]);
  addMesh(new THREE.BoxGeometry(10,10,5.2),new THREE.MeshStandardMaterial({color:0x07070c,roughness:1}),[0,4,-129.2]);
  addMesh(new THREE.BoxGeometry(14,5,5),stone,[0,16.5,-132]);
  addTower(-17,-132,27,4.6,stone,win); addTower(17,-132,27,4.6,stone,win);
  addTower(-8,-138,19,3.2,stone,win); addTower(8,-138,19,3.2,stone,win);
  addTower(0,-143,31,4.4,stone,win);
  for(let i=-2;i<=2;i++){
    addBanner(i*6,-129,14);
  }
  // Murallas laterales y agujas de roca suspendidas en la niebla.
  for(let side of [-1,1]){
    for(let i=0;i<13;i++){
      const z=rand(-118,8),x=side*rand(7,24),h=rand(10,34);
      const rock=addMesh(new THREE.ConeGeometry(rand(2,5),h,6),world.cliff,[x,-10-h*.35,z]);
      rock.rotation.z=side*rand(-.18,.18);rock.rotation.x=rand(-.1,.1);
      if(i===2||i===9)addTower(side*rand(9,17),z,h*.75,rand(1.8,2.8),stone,win);
    }
  }
}
function createClouds() {
  const tex=cloudTexture();
  for(let i=0;i<16;i++){
    const mat=new THREE.SpriteMaterial({map:tex,color:0x9ba3b3,transparent:true,opacity:rand(.10,.27),depthWrite:false});
    const s=new THREE.Sprite(mat);s.position.set(rand(-48,48),rand(-24,-9),rand(-140,18));s.scale.set(rand(22,65),rand(7,18),1);scene.add(s);clouds.push(s);
  }
  const lower= new THREE.SpriteMaterial({map:tex,color:0xb2b8c6,transparent:true,opacity:.25,depthWrite:false});
  for(let i=0;i<5;i++){const s=new THREE.Sprite(lower.clone());s.position.set(rand(-26,26),rand(-17,-10),rand(-130,10));s.scale.set(rand(24,46),rand(7,13),1);scene.add(s);clouds.push(s)}
}
function createRain() {
  const positions=new Float32Array(rainCount*6);
  for(let i=0;i<rainCount;i++){
    const x=rand(-28,28),y=rand(-1,28),z=rand(-138,20),j=i*6;
    positions[j]=x;positions[j+1]=y;positions[j+2]=z;positions[j+3]=x-.22;positions[j+4]=y-.9;positions[j+5]=z;
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(positions,3));
  const mat=new THREE.LineBasicMaterial({color:0xaeb9ca,transparent:true,opacity:.27});rain=new THREE.LineSegments(geo,mat);scene.add(rain);rainArray=positions;
}
function createWorld() {
  scene=new THREE.Scene();scene.background=new THREE.Color(0x58606e);scene.fog=new THREE.FogExp2(0x717b8a,.009);
  camera=new THREE.PerspectiveCamera(76,innerWidth/innerHeight,.08,360);camera.rotation.order='YXZ';
  renderer=new THREE.WebGLRenderer({canvas:$('#p3dCanvas'),antialias:true,alpha:false,powerPreference:'high-performance'});
  const mobile=innerWidth<700;mobileDevice=mobile;renderer.setPixelRatio(Math.min(devicePixelRatio||1,mobile?1.25:1.7));renderer.setSize(innerWidth,innerHeight,false);renderer.shadowMap.enabled=!mobile;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
  const hemi=new THREE.HemisphereLight(0x9aa7bd,0x17151b,1.18);scene.add(hemi);
  const moon=new THREE.DirectionalLight(0xc2cde0,1.65);moon.position.set(-24,38,22);moon.castShadow=!mobile;moon.shadow.mapSize.set(mobile?768:1536,mobile?768:1536);moon.shadow.camera.left=-26;moon.shadow.camera.right=26;moon.shadow.camera.top=38;moon.shadow.camera.bottom=-38;moon.shadow.camera.far=160;scene.add(moon);
  const fill=new THREE.DirectionalLight(0x65738b,.5);fill.position.set(18,10,-85);scene.add(fill);
  lightning=new THREE.DirectionalLight(0xc4d5ff,0);lightning.position.set(-5,30,-40);scene.add(lightning);
  const tex=stoneTexture();world.stone=makeMat(tex,0xaaa5a0,.94,{bumpMap:tex,bumpScale:.12});world.tile=makeMat(tex,0x928c88,.92,{bumpMap:tex,bumpScale:.09});world.cliff=new THREE.MeshStandardMaterial({color:0x282a33,roughness:1});world.window=new THREE.MeshStandardMaterial({color:0xffb45a,emissive:0xff8a28,emissiveIntensity:2.6,roughness:.4});
  // Fondo y sima: una sucesión de capas profundas para que el vacío tenga escala.
  addMesh(new THREE.PlaneGeometry(320,220),new THREE.MeshBasicMaterial({color:0x121722}),[0,-72,-70],scene,[-Math.PI/2,0,0]);
  for(let i=0;i<5;i++){
    const m=new THREE.Mesh(new THREE.PlaneGeometry(250,90),new THREE.MeshBasicMaterial({color:0x9299a7,transparent:true,opacity:.055+i*.012,depthWrite:false,side:THREE.DoubleSide}));m.position.set(0,-18-i*7,-65+i*9);m.rotation.x=-Math.PI/2+rand(-.05,.05);scene.add(m);
  }
  // Puente angosto, sin barandas: los bordes quedan expuestos al abismo.
  addMesh(new THREE.BoxGeometry(3.05,.8,137),world.cliff,[0,-.58,-57.5]);
  addMesh(new THREE.BoxGeometry(2.82,.18,136),world.stone,[0,-.04,-57.5]);
  for(let i=0;i<47;i++){
    const z=8-i*2.9,w=rand(2.62,2.82),l=rand(2.72,2.86);
    const tile=addMesh(new THREE.BoxGeometry(w,.16,l),world.tile,[rand(-.035,.035),.04,z]);tile.rotation.y=rand(-.025,.025);
    if(i%4===0){
      const crackMat=new THREE.LineBasicMaterial({color:0x15151a,transparent:true,opacity:.6});
      const pts=[new THREE.Vector3(rand(-1.1,-.2),.125,z+rand(-.8,.7)),new THREE.Vector3(rand(-.15,.15),.125,z+rand(-.2,.9)),new THREE.Vector3(rand(.25,1.1),.125,z+rand(.1,1.1))];
      const cg=new THREE.BufferGeometry().setFromPoints(pts);scene.add(new THREE.Line(cg,crackMat));
    }
  }
  // Plataformas de origen y llegada.
  addMesh(new THREE.BoxGeometry(10,.8,13),world.stone,[0,-.48,12]);
  addMesh(new THREE.BoxGeometry(13,.85,15),world.stone,[0,-.48,-132]);
  buildCastle();createClouds();createRain();
  // Braseros: pequeños puntos cálidos que ayudan a leer la escala del puente.
  for(const z of [13,-128])for(const x of [-4.2,4.2]){
    addMesh(new THREE.CylinderGeometry(.34,.48,.75,10),world.stone,[x,.38,z]);
    const flameMat=new THREE.MeshStandardMaterial({color:0xff9c38,emissive:0xff6b1b,emissiveIntensity:3.2});
    addMesh(new THREE.IcosahedronGeometry(.2,1),flameMat,[x,.95,z]);
    const pl=new THREE.PointLight(0xff9c48,5,13,2);pl.position.set(x,1.3,z);scene.add(pl);torchLights.push(pl);
  }
  addMesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({color:0x0c0b10,side:THREE.DoubleSide}),[0,-.9,0]);
  camera.position.set(0,1.72,startZ);camera.lookAt(0,1.72,-20);
}
function resize() {
  if(!renderer||!camera)return;
  camera.aspect=innerWidth/innerHeight;camera.fov=innerWidth<700?82:74;camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,innerWidth<700?1.25:1.7));renderer.setSize(innerWidth,innerHeight,false);
}
function progressUI() {
  const p=clamp(progress,0,1);$('#p3dProgress').style.width=(p*100)+'%';$('#p3dProgressPct').textContent=Math.round(p*100)+'%';
  const balance=clamp((player.x+1.3)/2.6,0,1);$('#p3dBalanceNeedle').style.left=(balance*100)+'%';
  const risk=Math.abs(player.x);$('#p3dBalance').classList.toggle('danger',risk>.78);
  $('#p3dStatus').textContent=state==='falling'?'PERDIENDO EL EQUILIBRIO':gustPower>.35?'RÁFAGA DE VIENTO':'MANTENÉ EL EQUILIBRIO';
}
function setInput(name,val){input[name]=val;}
function bindControls() {
  document.querySelectorAll('[data-p3d-input]').forEach(btn=>{
    const name=btn.dataset.p3dInput;
    const down=e=>{e.preventDefault();btn.setPointerCapture?.(e.pointerId);setInput(name,true);btn.classList.add('pressed')};
    const up=e=>{if(e)e.preventDefault();setInput(name,false);btn.classList.remove('pressed')};
    btn.addEventListener('pointerdown',down);['pointerup','pointercancel','lostpointercapture'].forEach(ev=>btn.addEventListener(ev,up));btn.addEventListener('contextmenu',e=>e.preventDefault());
  });
  const canvas=$('#p3dCanvas');
  canvas.addEventListener('pointerdown',e=>{if(!active||state!=='playing')return;swipe={active:true,id:e.pointerId,x:e.clientX,axis:0};try{canvas.setPointerCapture(e.pointerId)}catch(_){}});
  canvas.addEventListener('pointermove',e=>{if(!swipe.active||swipe.id!==e.pointerId)return;const dx=e.clientX-swipe.x;swipe.x=e.clientX;swipe.axis=clamp(dx/36,-1,1);});
  ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>canvas.addEventListener(ev,()=>{swipe.active=false;swipe.axis=0}));
  window.addEventListener('keydown',e=>{if(!active||state!=='playing')return;const k=e.key.toLowerCase();if(['w','a','s','d',' '].includes(k))e.preventDefault();if(k==='w'||k===' ')input.forward=true;if(k==='s')input.back=true;if(k==='a')input.left=true;if(k==='d')input.right=true;});
  window.addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(k==='w'||k===' ')input.forward=false;if(k==='s')input.back=false;if(k==='a')input.left=false;if(k==='d')input.right=false;});
  $('#p3dHelpContinue').addEventListener('click',()=>{helpOpen=false;$('#p3dOverlay').hidden=true;$('#p3dFade').classList.remove('visible');state='playing'});
  $('#p3dContinue').addEventListener('click',()=>{state='won';$('#p3dOverlay').hidden=true;window.ParapetGoNext?.()});
  $('#p3dRetry').addEventListener('click',()=>resetRun());
  window.addEventListener('resize',resize);
  window.addEventListener('blur',()=>{input.forward=input.left=input.right=input.back=false;swipe.active=false;swipe.axis=0});
}
function showOverlay(kind,title,body,button='') {
  const panel=$('#p3dOverlay');panel.hidden=false;panel.dataset.kind=kind;
  $('#p3dOverlayTitle').textContent=title;$('#p3dOverlayText').textContent=body;
  $('#p3dHelpContinue').hidden=kind!=='help';$('#p3dContinue').hidden=kind!=='won';$('#p3dRetry').hidden=kind!=='error';
  if(button)$('#p3dHelpContinue').textContent=button;
}
function resetRun() {
  player={x:0,z:startZ,y:1.72,vx:0};checkpointZ=startZ;checkpointProgress=0;falls=0;progress=0;walkTime=0;lastFootstep=-1;gustPower=0;gustTimer=2.5;state='playing';fallTime=0;respawnTimer=0;helpOpen=false;
  $('#p3dOverlay').hidden=true;$('#p3dFade').classList.remove('visible');$('#p3dFallLabel').classList.remove('visible');input.forward=input.left=input.right=input.back=false;
}
function beginFall() {
  if(state!=='playing')return;
  state='falling';fallTime=0;fallStart={x:player.x,z:player.z,y:camera.position.y,roll:camera.rotation.z,dir:Math.sign(player.x)||gustDir};
  input.forward=input.left=input.right=input.back=false;$('#p3dFallLabel').classList.add('visible');
  try{window.ParapetSound?.('slip',.55);window.ParapetSound?.('whoosh',.45,1.1);window.ParapetSound?.('thunder')}catch(_){}
}
function respawn() {
  falls++;player.x=0;player.vx=0;player.z=checkpointZ;player.y=1.72;progress=checkpointProgress;state='respawning';respawnTimer=1.2;
  $('#p3dFallLabel').classList.remove('visible');$('#p3dFade').classList.add('visible');
  camera.position.set(0,1.72,checkpointZ);camera.rotation.set(0,0,0,'YXZ');
  if(falls>=3){helpOpen=true;showOverlay('help','El viento vuelve a intentarlo','Mantené el avance solo cuando puedas controlar el cuerpo. Cuando una ráfaga te empuje, corregí hacia el lado contrario; los bordes no perdonan.','Entendido');}
  try{window.ParapetSound?.('heartbeat',.35)}catch(_){}
}
function updateRain(dt) {
  for(let i=0;i<rainCount;i++){
    const j=i*6;rainArray[j]-=(3.2+gustPower*4)*dt;rainArray[j+1]-=(18+gustPower*7)*dt;rainArray[j+2]+=2.5*dt;
    if(rainArray[j+1]<-24||rainArray[j+2]>24){rainArray[j]=rand(-24,24);rainArray[j+1]=rand(5,30);rainArray[j+2]=rand(-140,18);rainArray[j+3]=rainArray[j]-.2;rainArray[j+4]=rainArray[j+1]-.9;rainArray[j+5]=rainArray[j+2]}
  }
  rain.geometry.attributes.position.needsUpdate=true;
}
function update(dt,t) {
  if(!active||!renderer)return;
  if(state==='playing'){
    gustTimer-=dt;
    if(gustTimer<=0){gustTimer=Math.max(2.1,rand(3.5,6.2)-progress*1.35);const difficulty=.78+progress*.82;gustPower=rand(.48,.72)*difficulty;gustDir=Math.random()<.5?-1:1;gustLife=rand(1.55,2.45)+progress*.4;try{window.ParapetSound?.('gust',.15,2,.3+gustPower*.28)}catch(_){}}
    gustLife-=dt;if(gustLife<=0)gustPower=Math.max(0,gustPower-dt*.52);
    const steer=(input.right?1:0)-(input.left?1:0)+swipe.axis;
    const windForce=gustDir*gustPower*(2.3+progress*1.55);
    player.vx+=(steer*5.6+windForce)*dt;player.vx*=Math.exp(-2.35*dt);player.x+=player.vx*dt;
    const forward=(input.forward?1:0)-(input.back?1:0);
    if(forward>0){player.z-=4.35*dt;walkTime+=dt*8.8;const step=Math.floor(walkTime/1.05);if(step!==lastFootstep){lastFootstep=step;window.ParapetSound?.('step',.12,260)}} else if(forward<0){player.z+=1.6*dt;walkTime+=dt*4;}
    progress=clamp((startZ-player.z)/totalDistance,0,1);
    if(progress>checkpointProgress+.32 && progress<.99){checkpointProgress=Math.min(.66,checkpointProgress+.33);checkpointZ=player.z;$('#p3dCheckpoint').classList.add('visible');setTimeout(()=>$('#p3dCheckpoint').classList.remove('visible'),1700);try{window.ParapetSound?.('chime',1)}catch(_){}}
    const bob=forward?Math.sin(walkTime)*.045:Math.sin(t*1.1)*.012;
    camera.position.set(player.x,player.y+bob,player.z);
    const sway=Math.sin(t*2.1)*.014 + gustDir*gustPower*.035;
    camera.rotation.set(-.018+gustPower*.018,player.vx*.065,sway+player.vx*.21,'YXZ');
    if(Math.abs(player.x)>1.08)beginFall();
    if(player.z<=endZ){state='won';input.forward=false;camera.position.z=endZ;showOverlay('won','Has llegado al otro lado','El puente quedó atrás. Cande alcanzó la fortaleza. El siguiente desafío la espera al otro lado de estas puertas.');}
  } else if(state==='falling'){
    fallTime+=dt;const u=fallTime,dir=fallStart.dir;
    camera.position.x=fallStart.x+dir*(.7+u*1.8);
    camera.position.y=fallStart.y-2.4*u-4.9*u*u;
    camera.position.z=fallStart.z+u*2.8;
    camera.rotation.set(-.22-u*.42,dir*.13,dir*(.2+u*.65),'YXZ');
    if(fallTime>2.35)$('#p3dFade').classList.add('visible');
    if(fallTime>2.95)respawn();
  } else if(state==='respawning'){
    if(!helpOpen){respawnTimer-=dt;if(respawnTimer<=0){state='playing';$('#p3dFade').classList.remove('visible')}}
  }
  // Movimiento de nubes y destellos atmosféricos.
  clouds.forEach((c,i)=>{c.position.x+=Math.sin(t*.05+i)*dt*.12;c.position.z+=dt*(i%2?-.18:.12);if(c.position.z>28)c.position.z=-145;if(c.position.z<-150)c.position.z=22});
  updateRain(dt);
  lightningTimer-=dt;if(lightningTimer<=0){lightningTimer=rand(8,16);flash=1}
  if(flash>0){flash=Math.max(0,flash-dt*3.8);lightning.intensity=flash*4.4;scene.fog.density=.009+flash*.002}else{lightning.intensity=0;scene.fog.density=.009}
  torchLights.forEach((l,i)=>{l.intensity=4.5+Math.sin(t*5+i*2)*.65+Math.random()*.3});
  progressUI();renderer.render(scene,camera);
}
function loop(){if(!active){raf=0;return}const dt=Math.min(.045,clock.getDelta());update(dt,clock.elapsedTime);raf=requestAnimationFrame(loop);}
function enter(){
 if(!built){createWorld();built=true;bindControls();clock=new THREE.Clock()}
 resetRun();active=true;$('#parapetGame').classList.add('active');clock.start();if(!raf)raf=requestAnimationFrame(loop);
 $('#p3dOverlay').hidden=true;$('#p3dFade').classList.remove('visible');
}
function leave(){active=false;input.forward=input.left=input.right=input.back=false;swipe.active=false;$('#p3dOverlay').hidden=true;}
const api={enter,leave};window.Parapet3D=api;window.Parapet3DReady=Promise.resolve(api);window.dispatchEvent(new Event('parapet3d-ready'));
