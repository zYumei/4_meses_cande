/* scene1.js — Llegada cinematográfica a Basgiath en 36 fotogramas de alta resolución. */
const Scene1=(()=>{
const $=s=>document.querySelector(s);
const AR=1672/941;
const frameUrl=n=>`assets/entrada_frames/frame-${String(n).padStart(2,'0')}.webp`;
const FRAME_MS={approach:110,opening:110,enter:110};
let stg,sec,frame,frameCache=new Map(),on=false,busy=false,state='approach',resizeFn,runId=0,pressedAction=null;
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function layout(animate=false){
 if(!stg)return;
 const vw=innerWidth,vh=innerHeight,portrait=vw<vh;
 if(portrait&&(state==='entering-courtyard'||state==='courtyard')){
  const target={left:'0px',top:'0px',width:vw+'px',height:vh+'px'};
  if(animate){
   stg.style.transition='left .85s cubic-bezier(.2,.7,.2,1),top .85s cubic-bezier(.2,.7,.2,1),width .85s cubic-bezier(.2,.7,.2,1),height .85s cubic-bezier(.2,.7,.2,1)';
   requestAnimationFrame(()=>Object.assign(stg.style,target));
   setTimeout(()=>{if(stg)stg.style.transition=''},900);
  }else{stg.style.transition='';Object.assign(stg.style,target)}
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
  let settled=false;const timer=setTimeout(()=>fail(),25000);
  const fail=()=>{if(settled)return;settled=true;clearTimeout(timer);im.onload=im.onerror=null;reject(new Error(`No se pudo cargar ${url}`))};
  const done=async()=>{if(settled)return;try{if(im.decode)await im.decode()}catch(_){}if(settled)return;if(!im.naturalWidth)return fail();settled=true;clearTimeout(timer);resolve(im)};
  im.onload=done;im.onerror=fail;
  im.src=url;
  if(im.complete&&im.naturalWidth)done();
 });
}
function getFrame(n){
 const key=n===36&&innerWidth<innerHeight?'36v':n;
 if(!frameCache.has(key)){
  const promise=loadImage(key==='36v'?'assets/entrada_frames/frame-36-vertical.webp':frameUrl(n));
  frameCache.set(key,promise);promise.catch(()=>{if(frameCache.get(key)===promise)frameCache.delete(key)});
 }
 return frameCache.get(key);
}
function prune(first,last){
 for(const key of frameCache.keys()){const n=key==='36v'?36:key;if(n<first||n>last)frameCache.delete(key);}
}
function preloadRange(first,last){
 const end=Math.min(last,first+(window.BasgiathCompat?.low?1:2));
 prune(first,end);return Promise.all(Array.from({length:end-first+1},(_,i)=>getFrame(first+i)));
}
async function showFrame(index,token,last){
 const im=await getFrame(index);
 if(token!==runId||!on||!im.naturalWidth)return false;
 // The previous image remains visible while the next is downloaded/decoded.
 frame.src=im.src;frame.classList.remove('frame-soft-out');frame.classList.add('frame-visible');
 const end=Math.min(last,index+(window.BasgiathCompat?.low?2:3));
 prune(index+1,end);for(let n=index+1;n<=end;n++)getFrame(n).catch(()=>{});
 return true;
}
async function playFrames(first,last,delay){
 const token=++runId;busy=true;sec.classList.add('cinematic-playing');
 try{
  for(let n=first;n<=last;n++){
   if(token!==runId)return false;
   if(!await showFrame(n,token,last))return false;
   await wait(delay);
  }
  return token===runId;
 }catch(err){console.warn('Fotograma no disponible:',err);return false;}
 finally{frameCache.clear();}
}
async function settleOnStill(){
 // Mantener el último fotograma como imagen viva de la escena.
 // No revelar fondos estáticos debajo: evita el salto de encuadre entre etapas.
 await wait(70);
 frame.classList.add('frame-visible');
}
function finishAnimation(){busy=false;sec.classList.remove('cinematic-playing')}
async function stillFallback(im){if(!im)return false;if(!im.getAttribute('src'))im.src=im.dataset.src;if(!await window.BasgiathCompat.imageReady(im)||!on)return false;frame.src=im.src;frame.classList.remove('frame-soft-out');frame.classList.add('frame-visible');return true}
function sound685(fn){try{fn()}catch(err){console.warn('El audio no pudo iniciarse',err)}}
function warmNext(first,last,expectedState,buttonText){
 // El botón permanece disponible: si la precarga sigue en curso, la acción
 // espera por ella después del toque en vez de parecer bloqueada.
 label(buttonText,true);
 preloadRange(first,last).catch(err=>console.error('Precarga cinematográfica:',err));
}
async function approach(){
 if(busy||state!=='approach')return;
 state='approach-animation';busy=true;label('Preparando la aproximación…',false);
 try{await preloadRange(1,12)}catch(err){console.warn(err)}
 label('Acercándose a Basgiath…',false);
 sound685(()=>{Aud.init();Aud.resume();Aud.play('whoosh',.32,1.1)});
 const ok=await playFrames(1,12,FRAME_MS.approach);if(!ok&&!await stillFallback(stg.querySelector('.stage-img'))){finishAnimation();state='approach';label('Reintentar aproximación',true);window.BasgiathCompat.error('No se pudo cargar la aproximación',null,1);return;}if(!on)return;
 stg.classList.remove('sequence-approach');stg.classList.add('sequence-gate');const gate=stg.querySelector('.stage-img');if(!gate.getAttribute('src'))gate.src=gate.dataset.src;
 await settleOnStill();
 state='gate';sec.classList.add('gate-mode');
 Voces68.say("s01_0004");$('#gateThought').textContent='Está tan cerca que casi puedo escuchar el ruido de las puertas. No voy a detenerme ahora.';
 $('#gateThought').classList.add('visible');
 finishAnimation();
 Aud.play('step',.18,220);Aud.play('clank',.45);
 warmNext(13,24,'gate','Abrir las puertas');
}
async function openDoors(){
 if(busy||state!=='gate')return;
 state='opening';
 busy=true;label('Preparando la apertura…',false);
 try{await preloadRange(13,24)}catch(err){console.warn(err)}
 sound685(()=>{Aud.resume();Aud.play('gate',.8)});setTimeout(()=>{if(on)Aud.play('roar',.12)},650);
 const ok=await playFrames(13,24,FRAME_MS.opening);if(!ok&&!await stillFallback(stg.querySelector('.open-shot'))){finishAnimation();state='gate';label('Reintentar apertura',true);window.BasgiathCompat.error('No se pudo cargar la apertura',null,1);return;}if(!on)return;
 stg.classList.remove('sequence-gate');stg.classList.add('sequence-opening');const open=stg.querySelector('.open-shot');if(!open.getAttribute('src'))open.src=open.dataset.src;
 sec.classList.remove('gate-mode');sec.classList.add('threshold-mode');
 await settleOnStill();
 Voces68.say("s01_0005");$('#gateThought').textContent='Del otro lado empieza todo lo que vine a buscar. Respirá, Cande.';
 $('#gateThought').classList.add('visible');
 state='threshold';finishAnimation();
 Aud.play('bell',.42);
 warmNext(25,innerWidth<innerHeight?35:36,'threshold','Entrar en Basgiath');
}
async function enterCourtyard(){
 if(busy||state!=='threshold')return;
 state='entering-courtyard';
 busy=true;label('Preparando el ingreso…',false);
 const portrait=innerWidth<innerHeight;
 // En móviles el encuadre empieza a pasar suavemente al formato vertical
 // mientras todavía se atraviesa el umbral; ya no cambia de golpe al final.
 if(portrait)layout(true);
 const lastFrame=portrait?35:36;
 try{await preloadRange(25,lastFrame)}catch(err){console.warn(err)}
 $('#gateThought').classList.remove('visible');
 Aud.play('whoosh',.25,.8);Aud.play('step',.2,240);
 const ok=await playFrames(25,lastFrame,FRAME_MS.enter);if(!ok&&!await stillFallback(stg.querySelector(portrait?'.courtyard-vertical':'.courtyard-wide'))){finishAnimation();state='threshold';layout();label('Reintentar ingreso',true);window.BasgiathCompat.error('No se pudo cargar el patio',null,1);return;}if(!on)return;
 stg.classList.remove('sequence-opening');stg.classList.add('sequence-courtyard');
 sec.classList.remove('threshold-mode');sec.classList.add('courtyard-mode');
 state='courtyard';layout();
 Voces68.say("s01_0003");const panel=$('#courtyardPanel');panel.hidden=false;
 requestAnimationFrame(()=>panel.classList.add('visible'));
 // El fondo estable es exactamente el último fotograma de cada formato.
 // Se revela con un fundido para evitar que una imagen estática salte encima
 // de la animación cuando la cámara termina de atravesar el arco.
 const still=stg.querySelector(portrait?'.courtyard-vertical':'.courtyard-wide');
 if(!still.getAttribute('src'))still.src=still.dataset.src;
 // The alternate orientation is loaded only when it is actually needed.
 try{if(!await window.BasgiathCompat.imageReady(still))throw Error('Imagen del patio no disponible');}
 catch(err){console.warn(err);finishAnimation();return;}
 frame.classList.add('frame-soft-out');
 await wait(portrait?820:520);
 frame.classList.remove('frame-visible','frame-soft-out');
 finishAnimation();
 Aud.play('bell',.48);
}
function begin(){
 if(state==='approach')return approach();
 if(state==='gate')return openDoors();
 if(state==='threshold')return enterCourtyard();
}
function advanceToParapet(){
 // Ignorar eventos residuales: solo la pantalla del patio visible puede abrir la intro.
 if(!on||Flow.cur()!==1||state!=='courtyard'||busy)return;
 busy=true;Aud.play('step',.35,180);
 const started=Flow.go(12,'fog',()=>{busy=false});if(!started)busy=false;
}
function init(){
 stg=$('#stage');sec=$('#s1');frame=$('#cinematicFrame');
 frame.draggable=false;
 resizeFn=()=>{if(on){layout();if(state==='courtyard'){
  const im=stg.querySelector(innerWidth<innerHeight?'.courtyard-vertical':'.courtyard-wide');
  if(!im.getAttribute('src')){frame.classList.add('frame-visible');im.onload=()=>{if(on&&state==='courtyard')frame.classList.remove('frame-visible')};im.src=im.dataset.src;}
 }}};addEventListener('resize',resizeFn);
 $('#begin').addEventListener('click',begin);
 $('#parapetEnter').addEventListener('click',advanceToParapet);
 // Respaldo táctil: si alguna capa decorativa intercepta un toque dentro
 // del rectángulo visible del botón, activa igualmente la acción completa.
 const activeAction=()=>{
  if(!on||Flow.cur()!==1)return null;
  if(state==='approach'||state==='gate'||state==='threshold')return $('#begin');
  if(state==='courtyard')return $('#parapetEnter');
  return null;
 };
 const inside=(el,x,y)=>{if(!el||el.disabled)return false;const r=el.getBoundingClientRect();return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom};
 document.addEventListener('pointerdown',e=>{if(!on||Flow.cur()!==1||e.pointerType!=='touch')return;const b=activeAction();pressedAction=inside(b,e.clientX,e.clientY)?{button:b,id:e.pointerId}:null;},true);
 document.addEventListener('pointerup',e=>{const hit=pressedAction;pressedAction=null;if(!on||Flow.cur()!==1||!hit||hit.id!==e.pointerId)return;const b=activeAction();if(b!==hit.button||!inside(b,e.clientX,e.clientY))return;const target=document.elementFromPoint(e.clientX,e.clientY);if(target&&!b.contains(target))b.click();},true);
 document.addEventListener('pointercancel',()=>{pressedAction=null},true);
 // Cargar por etapas: primero la aproximación, luego cada bloque mientras se lee el pensamiento.
 label('Acercarse a Basgiath',true);

}
function enter(){
 Voces68.say(["s01_0001", "s01_0002"]);on=true;busy=false;runId++;
 state='approach';
 sec.classList.remove('opening','courtyard-mode','cinematic-playing','gate-mode','threshold-mode');
 stg.className='gate-stage sequence-approach';stg.style.transform='';
 frame.classList.remove('frame-visible','frame-soft-out');
 $('#gateThought').classList.remove('visible');
 $('#courtyardThought').classList.remove('visible');
 const panel=$('#courtyardPanel');panel.classList.remove('visible');panel.hidden=true;
 label('Acercarse a Basgiath',true);
 preloadRange(1,12).catch(console.error);
 layout();
}
function leave(){on=false;runId++;busy=false;pressedAction=null;frameCache.clear();frame.classList.remove('frame-visible','frame-soft-out');for(const im of stg.querySelectorAll('img[data-src]')){im.onload=null;im.removeAttribute('src')}}
return{init,enter,leave,layout,get on(){return on}}})();
