/* scene1.js — Llegada cinematográfica a Basgiath, umbral y patio antes del Parapeto. */
const Scene1=(()=>{
const $=s=>document.querySelector(s);
const AR=1672/941;
const FRAME_URLS=Array.from({length:12},(_,i)=>`assets/entrada_frames/frame-${String(i+1).padStart(2,'0')}.webp`);
const FRAME_MS={approach:320,opening:360,enter:270};
let stg,sec,frame,frameCache=[],on=false,busy=false,state='approach',resizeFn,runId=0;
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
function label(t){const b=$('#begin');if(b){b.querySelector('b').textContent=t;b.disabled=!t}}
function preloadFrames(){
 frameCache=FRAME_URLS.map(src=>{const im=new Image();im.decoding='async';im.src=src;return im});
}
async function showFrame(index,token,fadeIn=false){
 const im=frameCache[index];
 if(!im.complete||!im.naturalWidth){
  await new Promise(resolve=>{im.onload=resolve;im.onerror=resolve});
 }
 if(token!==runId||!im.naturalWidth)return;
 frame.src=im.src;
 if(fadeIn){frame.classList.remove('frame-soft-out');frame.classList.add('frame-visible')}
}
async function playFrames(first,last,delay){
 const token=++runId;
 busy=true;
 sec.classList.add('cinematic-playing');
 frame.classList.remove('frame-soft-out');
 for(let i=first;i<=last;i++){
  if(token!==runId)return false;
  await showFrame(i,token,i===first);
  await wait(delay);
 }
 return token===runId;
}
async function fadeFrameOut(duration=850){
 frame.classList.add('frame-soft-out');
 await wait(duration);
 frame.classList.remove('frame-visible','frame-soft-out');
}
function finishAnimation(){
 busy=false;
 sec.classList.remove('cinematic-playing');
}
async function approach(){
 if(busy||state!=='approach')return;
 state='approach-animation';
 Aud.init();Aud.resume();Aud.play('whoosh',.32,1.1);
 const ok=await playFrames(0,4,FRAME_MS.approach);
 if(!ok)return;
 state='gate';
 stg.classList.remove('sequence-approach');stg.classList.add('sequence-gate');
 sec.classList.add('gate-mode');
 $('#gateThought').textContent='Está tan cerca que casi puedo escuchar el ruido de las puertas. No voy a detenerme ahora.';
 $('#gateThought').classList.add('visible');
 label('Abrir las puertas');
 finishAnimation();
 Aud.play('step',.18,220);Aud.play('clank',.45);
}
async function openDoors(){
 if(busy||state!=='gate')return;
 state='opening';
 Aud.resume();Aud.play('gate',.8);setTimeout(()=>{if(on)Aud.play('roar',.12)},650);
 // Fotogramas 6–8: las hojas comienzan a separarse y revelan el interior.
 const ok=await playFrames(5,7,FRAME_MS.opening);
 if(!ok)return;
 state='threshold';
 stg.classList.remove('sequence-gate');stg.classList.add('sequence-opening');
 sec.classList.remove('gate-mode');sec.classList.add('threshold-mode');
 // El fotograma final se funde con el recurso abierto de alta resolución del proyecto.
 await fadeFrameOut(850);
 $('#gateThought').textContent='Del otro lado empieza todo lo que vine a buscar. Respirá, Cande.';
 $('#gateThought').classList.add('visible');
 label('Entrar en Basgiath');
 finishAnimation();
 Aud.play('bell',.42);
}
async function enterCourtyard(){
 if(busy||state!=='threshold')return;
 state='entering-courtyard';
 $('#gateThought').classList.remove('visible');
 Aud.play('whoosh',.25,.8);Aud.play('step',.2,240);
 const ok=await playFrames(8,11,FRAME_MS.enter);
 if(!ok)return;
 stg.classList.remove('sequence-opening');stg.classList.add('sequence-courtyard');
 sec.classList.remove('threshold-mode');sec.classList.add('courtyard-mode');
 state='courtyard';layout();
 // La secuencia termina sobre el patio panorámico original, sin conservar el fotograma de montaje.
 await fadeFrameOut(850);
 const panel=$('#courtyardPanel');panel.hidden=false;
 requestAnimationFrame(()=>panel.classList.add('visible'));
 label('');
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
 busy=true;
 Aud.play('step',.35,180);
 Flow.go(2,'fog',()=>{busy=false});
}
function init(){
 stg=$('#stage');sec=$('#s1');frame=$('#cinematicFrame');
 preloadFrames();
 resizeFn=()=>{if(on)layout()};addEventListener('resize',resizeFn);
 $('#begin').addEventListener('click',begin);
 $('#readConfirm').addEventListener('click',advanceToParapet);
}
function enter(){
 on=true;busy=false;runId++;
 state='approach';
 sec.classList.remove('opening','courtyard-mode','cinematic-playing','gate-mode','threshold-mode');
 stg.className='gate-stage sequence-approach';stg.style.transform='';
 frame.classList.remove('frame-visible');
 $('#gateThought').classList.remove('visible');
 $('#courtyardThought').classList.remove('visible');
 const panel=$('#courtyardPanel');panel.classList.remove('visible');panel.hidden=true;
 label('Acercarse a Basgiath');
 layout();
}
function leave(){on=false;runId++;busy=false;}
return{init,enter,leave,layout,get on(){return on}}})();
