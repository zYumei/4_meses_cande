/* Basgiath v61: Regreso, escena 1. Solo se intercepta el destino posterior al certificado. */
(()=>{
'use strict';
const ID=14,A='assets/regreso/v61/',sourceGo=Flow.go;
UI.ACTS[ID]='Acto IV · Lo que viene después';
UI.TITLES[ID]='Regreso a Basgiath';
const section=document.createElement('section');
section.id='regreso61';section.hidden=true;section.setAttribute('aria-label','Regreso a Basgiath');
section.innerHTML=`
<div class="r61-stage" aria-hidden="true">
 <div class="r61-world"></div>
 <div class="r61-atmosphere"><img class="r61-fog f1" alt=""><img class="r61-fog f2" alt=""><div class="r61-glow g1"></div><div class="r61-glow g2"></div></div>
 <div class="r61-leaves"></div><div class="r61-vignette"></div><div class="r61-dip"></div>
</div>
<header class="r61-head"><small>COLEGIO DE GUERRA DE BASGIATH</small><h1>Regreso a Basgiath</h1><p class="r61-location"></p><div class="r61-meter" aria-hidden="true"><i></i></div></header>
<button class="r61-audio-start" type="button" hidden>Activar sonido</button>
<button class="r61-motion" aria-pressed="false" type="button">Pausar ambiente</button>
<div class="r61-bottom"><div class="r61-card" aria-live="polite"><span class="r61-speaker"></span><p class="r61-line"></p></div><div class="r61-choices"></div><button class="r61-next" type="button">Continuar ›</button><p class="r61-hint"></p></div>`;
document.body.append(section);
const $=s=>section.querySelector(s), world=$('.r61-world'), stage=$('.r61-stage'), dip=$('.r61-dip'),line=$('.r61-line'),speaker=$('.r61-speaker'),choices=$('.r61-choices'),next=$('.r61-next'),hint=$('.r61-hint'),meter=$('.r61-meter i'),motion=$('.r61-motion'),loc=$('.r61-location');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');

/* v61.2: ambientación exclusiva del regreso; usa los buses de audio existentes.
   Los audios se cargan solamente al entrar en esta escena. */
const rAudio=(()=>{
 const path='assets/regreso/v612/audio/';
 const files=['mountain_wind','magic_lights','bond_resonance','roar0','roar2','wing0','step0','step2','step4'];
 const loops=['mountain_wind','magic_lights'];
 let on=false,epoch=0,ctx=null,bus=null,analyser=null,interval=0,shot='panorama',talking=false,bond=false,voiceActive=false,lastRoar=0,lastStep=0,ready=false,loading=false,errors=[],cache=new Map(),playing=new Map(),ones=new Set();
 const unlockButton=section.querySelector('.r61-audio-start');
 const cfg={
  panorama:{mountain_wind:1.05,magic_lights:0},
  patio:{mountain_wind:.46,magic_lights:.30},
  companion:{mountain_wind:.46,magic_lights:.30},
  instructor:{mountain_wind:.46,magic_lights:.30}
 };
 const syncButton=()=>{unlockButton.hidden=!on||!!(Aud.ctx&&Aud.ctx.state==='running');};
 function smooth(g,v){const t=ctx.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(v,t,.55);}
 function mix(){
  if(!bus||!ctx)return;
  const m=cfg[shot]||cfg.patio,duck=voiceActive?.32:bond?.52:talking?.72:1;
  for(const [key,item] of playing)smooth(item.gain.gain,m[key]*duck);
 }
 function setScene(key,speaking,isBond){
  const changed=shot!==key;shot=key;talking=!!speaking;bond=!!isBond;
  if(changed&&ctx)try{Aud.setMood(key==='panorama'?'major':'tender')}catch(_){}
  mix();
 }
 function startLoop(key,buffer){
  if(!on||!bus||playing.has(key))return;
  const src=ctx.createBufferSource(),gain=ctx.createGain();
  src.buffer=buffer;src.loop=true;gain.gain.value=0;
  src.connect(gain);gain.connect(bus);src.start();
  playing.set(key,{src,gain});mix();
 }
 function one(key,volume,pan=0){
  if(!on||!bus||ctx.state!=='running'||document.hidden||!cache.has(key))return false;
  const src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=cache.get(key);g.gain.value=volume;
  src.connect(g);
  let stereo=null;
  if(ctx.createStereoPanner){stereo=ctx.createStereoPanner();stereo.pan.value=pan;g.connect(stereo);stereo.connect(bus);}
  else g.connect(bus);
  const item={src,g,stereo};ones.add(item);
  src.onended=()=>{ones.delete(item);try{src.disconnect();g.disconnect();stereo?.disconnect()}catch(_){}};
  src.start();return true;
 }
 function cue(name){
  if(name==='heartbeat'){if(!one('bond_resonance',.55))try{Aud.play('heartbeat',.12)}catch(_){}}
  else if(name==='step'){if(!one('step2',.16,-.1))try{Aud.play('step',.12)}catch(_){}}
  else if(name==='ding')try{Aud.play('ding')}catch(_){}
 }
 function tick(){
  if(!on||!ctx||ctx.state!=='running'||document.hidden||!ready)return;
  const t=ctx.currentTime;
  if(t>=lastRoar){one(Math.random()<.5?'roar0':'roar2',shot==='panorama'?.12:.047,Math.random()*.8-.4);
   if(shot==='panorama')one('wing0',.065,.30);
   lastRoar=t+16+Math.random()*17;}
  if(shot!=='panorama'&&t>=lastStep){
   one(['step0','step2','step4'][Math.floor(Math.random()*3)],talking?.065:.115,Math.random()*1.3-.65);
   lastStep=t+3+Math.random()*6;
  }
 }
 async function load(token){
  if(loading)return;loading=true;errors=[];
  await Promise.all(files.map(async key=>{
   try{
    if(!cache.has(key)){
     const response=await fetch(path+key+(key==='magic_lights'?'.wav?v=6140':'.mp3?v=6120'));
     if(!response.ok)throw Error('HTTP '+response.status);
     const buffer=await ctx.decodeAudioData(await response.arrayBuffer());
     cache.set(key,buffer);
    }
    if(on&&epoch===token&&loops.includes(key))startLoop(key,cache.get(key));
   }catch(e){if(on&&epoch===token)errors.push(key+': '+String(e.message||e));}
  }));
  if(epoch!==token)return;
  loading=false;ready=true;
  if(errors.length)console.warn('[Basgiath v61.2] Audio:',errors);
  if(on&&ctx){lastRoar=ctx.currentTime+3;lastStep=ctx.currentTime+2;}
 }
 function unlock(){
  if(!on)return;
  try{
   // Inicializar en el gesto real del jugador, también desde el acceso directo.
   if(!Aud.ctx)Aud.init();
   const c=Aud.ctx;if(!c)return;
   if(c.state!=='running')c.resume().then(syncButton).catch(syncButton);
   if(!bus){
    ctx=c;bus=ctx.createGain();bus.gain.value=1.25;analyser=ctx.createAnalyser();analyser.fftSize=1024;
    bus.connect(analyser);analyser.connect(Aud.sfxBus);
    Aud.setTrillaMix(null,null);Aud.setWind(0);Aud.setMood(shot==='panorama'?'major':'tender');
    ctx.addEventListener('statechange',syncButton);
    load(epoch);interval=setInterval(tick,850);
   }
   syncButton();
  }catch(e){console.warn('[Basgiath v61.2] No se pudo activar sonido',e);syncButton();}
 }
 function enter(){
  on=true;epoch++;shot='panorama';talking=bond=voiceActive=false;ready=loading=false;errors=[];
  document.addEventListener('pointerdown',unlock,true);
  document.addEventListener('keydown',unlock,true);
  document.addEventListener('click',unlock,true);
  unlockButton.onclick=unlock;
  if(Aud.ctx&&Aud.ctx.state==='running')unlock();
  else syncButton();
 }
 function leave(){
  on=false;epoch++;ready=loading=false;clearInterval(interval);
  document.removeEventListener('pointerdown',unlock,true);
  document.removeEventListener('keydown',unlock,true);
  document.removeEventListener('click',unlock,true);
  if(ctx)ctx.removeEventListener('statechange',syncButton);
  for(const item of [...playing.values(),...ones])try{item.src.stop();item.src.disconnect();item.gain?.disconnect();item.g?.disconnect();item.stereo?.disconnect()}catch(_){}
  playing.clear();ones.clear();
  try{bus?.disconnect();analyser?.disconnect()}catch(_){}
  bus=analyser=null;unlockButton.hidden=true;
 }
 // Punto de conexión para futuras voces; no genera diálogos hablados en esta versión.
 function setVoiceActive(value){voiceActive=!!value;mix();}
 function status(){
  let rms=0;if(analyser){const samples=new Float32Array(analyser.fftSize);analyser.getFloatTimeDomainData(samples);rms=Math.sqrt(samples.reduce((s,x)=>s+x*x,0)/samples.length);}
  return {active:on,context:Aud.ctx?.state||'not-initialized',ready,loaded:[...cache.keys()],loops:[...playing.keys()],levels:Object.fromEntries([...playing].map(([k,x])=>[k,x.gain.gain.value])),shot,talking,bond,voiceActive,rms,errors:[...errors],oneShots:ones.size};
 }
 return{enter,leave,setScene,cue,setVoiceActive,status};
})();
window.__basgiathRegresoAudio={status:rAudio.status,setVoiceActive:rAudio.setVoiceActive};

const shots=['panorama','patio','companion','instructor'], pictures={};
for(const key of shots){
 const pic=document.createElement('picture');pic.className='r61-shot';pic.dataset.key=key;
 const src=document.createElement('source');src.media='(orientation: portrait)';
 const img=document.createElement('img');img.alt='';img.decoding='async';
 pic.append(src,img);world.append(pic);pictures[key]={pic,src,img};
}
for(let i=0;i<14;i++){
 const im=document.createElement('img');im.alt='';im.dataset.asset=`hoja_${String(i%8+1).padStart(2,'0')}.png`;
 const rnd=k=>((Math.sin((i+1)*127.1+k*311.7)*43758.5453)%1+1)%1;
 im.style.cssText=`--x:${rnd(1)*100}%;--size:${9+rnd(2)*20}px;--dur:${11+rnd(3)*15}s;--delay:${-rnd(4)*25}s;--turn:${rnd(5)*500-250}deg;--drift:${rnd(6)*140-70}px;--opacity:${.27+rnd(7)*.38}`;
 $('.r61-leaves').append(im);
}
$('.r61-fog.f1').dataset.asset='niebla_01.png';$('.r61-fog.f2').dataset.asset='niebla_02.png';
const nodes={
 arrival:{who:'Narración',text:'Al otro lado del valle, las torres de Basgiath se alzan entre la niebla. La Trilla ha terminado. Es hora de volver.',next:'patio',shot:'panorama'},
 patio:{who:'Narración',text:'De vuelta en el patio de los jinetes, el viento arrastra hojas sobre la piedra húmeda. Los supervivientes se reúnen junto a las murallas.',next:'cande',shot:'patio'},
 cande:{who:'Cande',text:'Volví. Hace unas horas no sabía qué iba a encontrar en aquel valle... y ahora estoy vinculada a un dragón.',next:'vaerath',shot:'patio'},
 vaerath:{who:'Vaerath · en tu mente',text:'Y desde ahora tendré que escuchar cada una de tus impresiones sobre Basgiath. Procuremos que sean interesantes, humana.',next:'look',shot:'patio',bond:true},
 look:{who:'Cande',text:'El patio se siente distinto. Algunos regresaron sonriendo; otros buscan rostros que ya no volverán.',shot:'patio',options:[['Observar a quienes regresaron y pensar en los que faltan','observe'],['Compartir con Vaerath lo extraño que se siente volver siendo jinete','reply']]},
 observe:{who:'Narración',text:'Reconocés algunos de los rostros que viste esta mañana. En otros grupos, los espacios vacíos dicen más que cualquier conversación.',next:'friend',shot:'patio'},
 reply:{who:'Cande',text:'Todavía me cuesta creer que puedas estar conmigo incluso cuando no te veo.',next:'replyV',shot:'patio',bond:true},
 replyV:{who:'Vaerath · en tu mente',text:'No hace falta que me tengas delante para que te escuche. Resultará particularmente útil cuando decidas meterte en problemas.',next:'friend',shot:'patio',bond:true},
 friend:{who:'Cadete',text:'¡Cande! Estás acá. Vi llegar a tu dragón desde las murallas. ¿Cómo estás?',shot:'companion',options:[['Por un momento pensé que no iba a volver a verte.','friendA'],['¿Viste el tamaño de mi dragón? Todavía no sé cómo conseguí subirme.','friendB']]},
 friendA:{who:'Cande',text:'Por un momento pensé que no iba a volver a verte.',next:'friendEnd',shot:'companion'},
 friendB:{who:'Cande',text:'¿Viste el tamaño de mi dragón? Todavía no sé cómo conseguí subirme.',next:'friendEnd',shot:'companion'},
 friendEnd:{who:'Cadete',text:'Me alegra que hayas vuelto. Ya tendremos tiempo para contarnos todo. Por ahora, hay que descansar.',next:'instructor',shot:'companion'},
 instructor:{who:'Instructora',text:'Jinetes, escuchen. La Trilla terminó, no su formación. Quienes hayan establecido el vínculo deben presentarse mañana para recibir las nuevas instrucciones.',next:'instructor2',shot:'instructor'},
 instructor2:{who:'Instructora',text:'Esta noche, recuperen fuerzas. Y no intenten forzar la magia del vínculo. Aprenderán a canalizarla cuando estén preparados.',next:'leave',shot:'instructor'},
 leave:{who:'Vaerath · en tu mente',text:'Ve a descansar, humana. Mañana tendrás suficiente de qué preocuparte.',next:'end',shot:'patio',bond:true},
 end:{who:'Cande',text:'Esta mañana todavía era una cadete sin vínculo. Ahora regreso a Basgiath acompañada por Vaerath. Por hoy, no tengo ganas de pensar en la próxima prueba. Quiero disfrutar esto.',shot:'patio',done:true}
};

let active=false,serial=0,current='arrival',shot='',paused=false,locked=false,shown=0,typing=0,raf=0,last=0,px=0,py=0,tx=0,ty=0,loaded=false;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function sound(n,...args){rAudio.cue(n);}
function pause(p){paused=p;section.classList.toggle('paused',p);motion.setAttribute('aria-pressed',String(p));motion.textContent=p?'Reanudar ambiente':'Pausar ambiente';}
motion.onclick=()=>pause(!paused);
function stopTyping(){clearInterval(typing);typing=0;}
function finishText(){stopTyping();if(nodes[current])line.textContent=nodes[current].text;}
function enable(on){next.disabled=!on;for(const b of choices.children)b.disabled=!on;}
async function ensure(key){return window.BasgiathCompat.picture(pictures[key],A+key+'_pc.webp?v=6110',A+key+'_mobile.webp?v=6110')}
function applyShot(key){
 shot=key;section.dataset.shot=key;
 for(const k of shots)pictures[k].pic.classList.toggle('visible',k===key);
 loc.textContent=key==='panorama'?'El regreso · 1 de octubre':'El patio de los jinetes · 1 de octubre';
 // reinicia el movimiento lento solamente al cambiar de plano.
 pictures[key].pic.classList.remove('drift');void pictures[key].pic.offsetWidth;pictures[key].pic.classList.add('drift');
}
async function show(id){
 if(!active||locked||!nodes[id])return;
 const token=serial,n=nodes[id],change=shot!==n.shot;
 locked=true;enable(false);stopTyping();
 if(change){
   // No se mezclan rostros ni arquitecturas: corte bajo fundido breve.
   if(shot&&!reduced.matches){dip.classList.add('dark');await wait(310);}
   if(!active||serial!==token)return;
   const ok=await ensure(n.shot);
   if(!active||serial!==token)return;
   if(!ok){dip.classList.remove('dark');speaker.textContent='No se pudo cargar la imagen';line.textContent='Volvé a intentar. Comprobá que los recursos de la v61 estén en su carpeta.';choices.replaceChildren();next.hidden=false;next.textContent='Reintentar';next.onclick=()=>{next.onclick=advance;show(id)};hint.textContent='Error de carga';locked=false;enable(true);return;}
   applyShot(n.shot);
   if(id==='patio'){sound('step',.1);}
 }
 current=id;Voces68.at("regreso-v61",id);shown++;rAudio.setScene(n.shot,!!(n.who==='Cadete'||n.who==='Instructora'),!!n.bond);section.classList.toggle('bond',!!n.bond);speaker.textContent=n.who;line.textContent='';
 choices.replaceChildren();next.hidden=!!n.options;
 next.textContent=n.done?'Finalizar llegada ›':id==='arrival'?'Entrar a Basgiath ›':'Continuar ›';
 hint.textContent=n.options?'Elegí tu respuesta':'Tocá para avanzar';
 for(const [label,target] of n.options||[]){const btn=document.createElement('button');btn.type='button';btn.textContent=label;btn.onclick=()=>{if(!locked){finishText();show(target)}};choices.append(btn);}
 meter.style.width=Math.min(97,shown*100/15)+'%';
 if(n.bond)sound('heartbeat',.12);
 dip.classList.remove('dark');locked=false;enable(true);
 if(reduced.matches){finishText();}else{
 const chars=Array.from(n.text);let i=0;
 typing=setInterval(()=>{if(document.hidden||!active)return;i+=3;line.textContent=chars.slice(0,i).join('');if(i>=chars.length)finishText()},24);
 }
}
function complete(){
 stopTyping();Voces68.stop();current='complete';speaker.textContent='Regreso a Basgiath';
 line.textContent='El descanso te espera al otro lado de las puertas de la fortaleza.';
 choices.replaceChildren();next.hidden=false;next.textContent='Entrar a Basgiath ›';hint.textContent='Escena 1 completada';meter.style.width='100%';sound('ding');
}
function advance(){
 if(!active||locked)return;
 if(current==='complete'){Flow.go(15,'black');return;}
 if(typing){finishText();return;}
 const n=nodes[current];if(n.done)complete();else if(n.next)show(n.next);
}
next.onclick=advance;
function keyboard(e){
 if(!active||e.repeat||e.target.closest('button,input,a'))return;
 if((e.key==='Enter'||e.code==='Space')&&!choices.children.length){e.preventDefault();advance()}
 if(/^[12]$/.test(e.key)&&choices.children.length){e.preventDefault();choices.children[+e.key-1]?.click();}
}
function pointer(e){if(!active||paused||e.pointerType==='touch')return;tx=(e.clientX/innerWidth-.5)*8;ty=(e.clientY/innerHeight-.5)*5;}
function frame(t){try{frame685(t)}catch(err){cancelAnimationFrame(raf);window.BasgiathCompat.error('Error gráfico en la escena',err,14)}}
function frame685(t){
 if(!active)return;raf=requestAnimationFrame(frame);
 const dt=Math.min(.05,Math.max(0,(t-last)/1000));last=t;
 if(document.hidden||paused||reduced.matches)return;
 px+=(tx-px)*Math.min(1,dt*3);py+=(ty-py)*Math.min(1,dt*3);
 stage.style.setProperty('--px',px.toFixed(2)+'px');stage.style.setProperty('--py',py.toFixed(2)+'px');
}
function enter(){
 if(active)leave();
 serial++;active=true;locked=false;shot='';current='arrival';shown=0;section.hidden=false;section.dataset.shot='panorama';section.classList.remove('bond');
 for(const k of shots)pictures[k].pic.classList.remove('visible');
 speaker.textContent='Regreso';line.textContent='';choices.replaceChildren();next.hidden=false;next.textContent='Continuar ›';next.onclick=advance;hint.textContent='';meter.style.width='0%';loc.textContent='El regreso · 1 de octubre';dip.classList.add('dark');
 if(!loaded){for(const im of section.querySelectorAll('[data-asset]'))im.src=A+im.dataset.asset;loaded=true;}
 last=performance.now();px=py=tx=ty=0;pause(reduced.matches);
 rAudio.enter();
 show('arrival');
 // precarga únicamente al entrar a esta escena, no durante la Trilla.
 if(!window.BasgiathCompat?.low)for(const key of shots.slice(1))ensure(key);
 raf=requestAnimationFrame(frame);
 window.addEventListener('keydown',keyboard);window.addEventListener('pointermove',pointer,{passive:true});
}
function leave(){
 serial++;active=false;locked=false;stopTyping();cancelAnimationFrame(raf);rAudio.leave();section.hidden=true;window.BasgiathCompat.releasePictures(pictures);for(const im of section.querySelectorAll('[data-asset]'))im.removeAttribute('src');loaded=false;
 window.removeEventListener('keydown',keyboard);window.removeEventListener('pointermove',pointer);try{Aud.setWind(0)}catch(_){}
}
E.Scenes[ID]={canvas:false,enter,leave};
Flow.go=function(n,tr,after){
 const from=Flow.cur(),cert=document.getElementById('tCertificate'),trilla=document.getElementById('trillaUI');
 if(n===9&&(from===7||from===8)&&cert&&!cert.hidden&&trilla&&!trilla.hidden)return sourceGo.call(Flow,ID,'black',after);
 return sourceGo.call(Flow,n,tr,after);
};
})();
