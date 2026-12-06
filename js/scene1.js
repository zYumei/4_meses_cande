/* scene1.js — Llegada cinematográfica a Basgiath en 36 fotogramas de alta resolución. */
const Scene1=(()=>{
const $=s=>document.querySelector(s);
const AR=1672/941;
const frameUrl=n=>`assets/entrada_frames/frame-${String(n).padStart(2,'0')}.webp`;
const FRAME_MS={approach:110,opening:110,enter:110};
let stg,sec,frame,frameCache=new Map(),cachedRange='',pendingRange='',pendingPromise=null,on=false,busy=false,state='approach',resizeFn,runId=0;
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function layout(){
 if(!stg)return;
 const vw=innerWidth,vh=innerHeight,portrait=vw<vh;
 if(portrait&&state==='courtyard'){
  Object.assign(stg.style,{left:'0px',top:'0px',width:vw+'px',height:vh+'px'});
  return;
 }
 let w=Math.max(vw,vh*AR),h=w/AR;
 const z=portrait?Math.max(1.12,Math.min(1.72,vh/(h*.78))):1;
 w*=z;h*=z;
 const left=(vw-w)/2,top=Math.min(0,(vh-h)*.5);
 Object.assign(stg.style,{left:left+'px',top:top+'px',width:w+'px',height:h+'px'});
}
function label(t,enabled=true){
 const b=$('#begin');
 if(!b)return;
 const tx=b.querySelector('b');if(tx)tx.textContent=t;
 b.disabled=!enabled;
}
function loadImage(url){
 return new Promise((resolve,reject)=>{
  const im=new Image();im.decoding='async';im.loading='eager';
  const done=async()=>{try{if(im.decode)await im.decode()}catch(_){} resolve(im)};
  im.onload=done;im.onerror=()=>reject(new Error(`No se pudo cargar ${url}`));
  im.src=url;
  if(im.complete&&im.naturalWidth)done();
 });
}
async function preloadRange(first,last){
 const key=`${first}-${last}`;
 if(cachedRange===key&&frameCache.has(first)&&frameCache.has(last))return;
 if(pendingRange===key&&pendingPromise)return pendingPromise;
 // Mantener solo una etapa decodificada para no consumir cientos de MB en teléfonos.
 for(const im of frameCache.values()){try{im.src=''}catch(_){}}
 frameCache=new Map();cachedRange='';pendingRange=key;
 pendingPromise=(async()=>{
  const jobs=[];
  for(let n=first;n<=last;n++)jobs.push(loadImage(frameUrl(n)).then(im=>[n,im]));
  if(first<=36&&last>=36){
   const portraitUrl='assets/entrada_frames/frame-36-vertical.webp';
   jobs.push(loadImage(portraitUrl).then(im=>['36v',im]));
  }
  const loaded=await Promise.all(jobs);
  loaded.forEach(([n,im])=>frameCache.set(n,im));
  cachedRange=key;
 })();
 try{await pendingPromise}finally{pendingRange='';pendingPromise=null}
}
async function showFrame(index,token){
 if(token!==runId)return false;
 const key=(index===36&&innerWidth<innerHeight)?'36v':index;
 const im=frameCache.get(key);
 if(!im||!im.naturalWidth)return false;
 frame.src=im.src;
 frame.classList.remove('frame-soft-out');
 frame.classList.add('frame-visible');
 return true;
}
async function playFrames(first,last,delay){
 const token=++runId;
 busy=true;sec.classList.add('cinematic-playing');
 frame.classList.add('frame-visible');
 for(let n=first;n<=last;n++){
  if(token!==runId)return false;
  const ok=await showFrame(n,token);if(!ok)return false;
  await wait(delay);
 }
 return token===runId;
}
async function settleOnStill(){
 // El fotograma final de cada tramo es el mismo archivo fuente que queda debajo.
 // El breve fundido elimina la capa de animación sin provocar un salto de imagen.
 await wait(45);
 frame.classList.remove('frame-visible');
 await wait(190);
}
function finishAnimation(){busy=false;sec.classList.remove('cinematic-playing')}
function warmNext(first,last,expectedState,buttonText){
 label(buttonText,false);
 preloadRange(first,last).then(()=>{
  if(on&&state===expectedState&&!busy)label(buttonText,true);
 }).catch(err=>{
  console.error(err);
  if(on&&state===expectedState&&!busy)label('Reintentar',true);
 });
}
async function approach(){
 if(busy||state!=='approach')return;
 state='approach-animation';
 Aud.init();Aud.resume();Aud.play('whoosh',.32,1.1);
 const ok=await playFrames(1,12,FRAME_MS.approach);if(!ok)return;
 stg.classList.remove('sequence-approach');stg.classList.add('sequence-gate');
 await settleOnStill();
 state='gate';sec.classList.add('gate-mode');
 $('#gateThought').textContent='Está tan cerca que casi puedo escuchar el ruido de las puertas. No voy a detenerme ahora.';
 $('#gateThought').classList.add('visible');
 finishAnimation();
 Aud.play('step',.18,220);Aud.play('clank',.45);
 warmNext(13,24,'gate','Abrir las puertas');
}
async function openDoors(){
 if(busy||state!=='gate')return;
 state='opening';
 Aud.resume();Aud.play('gate',.8);setTimeout(()=>{if(on)Aud.play('roar',.12)},650);
 const ok=await playFrames(13,24,FRAME_MS.opening);if(!ok)return;
 stg.classList.remove('sequence-gate');stg.classList.add('sequence-opening');
 sec.classList.remove('gate-mode');sec.classList.add('threshold-mode');
 await settleOnStill();
 $('#gateThought').textContent='Del otro lado empieza todo lo que vine a buscar. Respirá, Cande.';
 $('#gateThought').classList.add('visible');
 state='threshold';finishAnimation();
 Aud.play('bell',.42);
 warmNext(25,36,'threshold','Entrar en Basgiath');
}
async function enterCourtyard(){
 if(busy||state!=='threshold')return;
 state='entering-courtyard';
 $('#gateThought').classList.remove('visible');
 Aud.play('whoosh',.25,.8);Aud.play('step',.2,240);
 const ok=await playFrames(25,36,FRAME_MS.enter);if(!ok)return;
 stg.classList.remove('sequence-opening');stg.classList.add('sequence-courtyard');
 sec.classList.remove('threshold-mode');sec.classList.add('courtyard-mode');
 state='courtyard';layout();
 const panel=$('#courtyardPanel');panel.hidden=false;
 requestAnimationFrame(()=>panel.classList.add('visible'));
 await settleOnStill();
 finishAnimation();
 Aud.play('bell',.48);
}
function begin(){
 if(state==='approach')return approach();
 if(state==='gate')return openDoors();
 if(state==='threshold')return enterCourtyard();
}
function advanceToParapet(){
 if(state!=='courtyard'||busy)return;
 busy=true;Aud.play('step',.35,180);
 Flow.go(12,'fog',()=>{busy=false});
}
function init(){
 stg=$('#stage');sec=$('#s1');frame=$('#cinematicFrame');
 frame.draggable=false;
 resizeFn=()=>{if(on)layout()};addEventListener('resize',resizeFn);
 $('#begin').addEventListener('click',begin);
 $('#parapetEnter').addEventListener('click',advanceToParapet);
 // Cargar por etapas: primero la aproximación, luego cada bloque mientras se lee el pensamiento.
 preloadRange(1,12).then(()=>{if(state==='approach'&&on)label('Acercarse a Basgiath',true)}).catch(console.error);
}
function enter(){
 on=true;busy=false;runId++;
 state='approach';
 sec.classList.remove('opening','courtyard-mode','cinematic-playing','gate-mode','threshold-mode');
 stg.className='gate-stage sequence-approach';stg.style.transform='';
 frame.classList.remove('frame-visible','frame-soft-out');
 $('#gateThought').classList.remove('visible');
 $('#courtyardThought').classList.remove('visible');
 const panel=$('#courtyardPanel');panel.classList.remove('visible');panel.hidden=true;
 label('Cargando aproximación…',false);
 preloadRange(1,12).then(()=>{if(on&&state==='approach'&&!busy)label('Acercarse a Basgiath',true)}).catch(console.error);
 layout();
}
function leave(){on=false;runId++;busy=false}
return{init,enter,leave,layout,get on(){return on}}})();
