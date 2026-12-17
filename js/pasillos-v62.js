/* Basgiath v62 — interior, after scene 14. */
(()=>{
'use strict';
const ID=15, A='assets/regreso/v62/', B='assets/regreso/v612/audio/';
const lines=[["entry", "Narración", "Atravesás las grandes puertas de Basgiath junto a tu amiga. Después de todo lo ocurrido, apenas podés contener la emoción."], ["entry", "Cadete", "Todavía no puedo creer que las dos hayamos sobrevivido."], ["entry", "Cande", "¡Contame! ¿Cómo encontraste a tu dragón?"], ["entry", "Cadete", "Se llama Caorann. Es un dragón marrón de cola de espada. Lo encontré cerca de unas formaciones rocosas, apartado de los demás."], ["entry", "Cadete", "Pensé que iba a matarme. Me quedé inmóvil, sosteniéndole la mirada. Entonces escuché su voz dentro de mi cabeza. Me había elegido."], ["entry", "Cande", "¡Es increíble! Ahora no puedo dejar de pensar en qué sello voy a manifestar."], ["entry", "Cadete", "Yo tampoco. Aunque tenemos aproximadamente seis meses para manifestarlo una vez que empecemos a canalizar. Si no lo conseguimos, el poder podría acabar matándonos."], ["entry", "Cande", "Qué manera de arruinarme la emoción."], ["entry", "Cadete", "¡Alguien tiene que mantenerte con los pies en la tierra!"], ["stairs", "Narración", "Mientras subís las escaleras junto a tu amiga, una voz familiar irrumpe en tu mente."], ["stairs", "Vaerath", "Percibo demasiado entusiasmo en tus pensamientos, humana."], ["stairs", "Cande", "Tengo nombre, ¿sabés? Podrías llamarme Cande."], ["stairs", "Vaerath", "Soy perfectamente consciente de ello, humana."], ["stairs", "Cande", "Sos insoportable."], ["stairs", "Vaerath", "Y, aun así, aquí estás. Vinculada a mí."], ["stairs", "Cande", "¿Todos los dragones son tan arrogantes como vos?"], ["stairs", "Vaerath", "La arrogancia implica una percepción exagerada de las propias capacidades. En mi caso, es simplemente precisión."], ["stairs", "Cande", "Y encima humilde."], ["stairs", "Vaerath", "Me alegra que empieces a reconocer mis virtudes."], ["stairs", "Narración", "No podés evitar sonreír mientras continuás subiendo las escaleras."], ["hall", "Narración", "Los pasillos se vuelven cada vez más silenciosos. Algunos jinetes ya se han retirado a sus nuevas habitaciones."], ["hall", "Cadete", "¿Te das cuenta? Tenemos dragones, nuestras propias habitaciones y mañana empieza nuestra formación de verdad."], ["hall", "Cande", "Después de lo de hoy, solo quiero dormir."], ["hall", "Cadete", "No podría estar más de acuerdo."], ["hall", "Cadete", "Prometeme que mañana vamos a desayunar juntas."], ["hall", "Cande", "Obviamente."], ["hall", "Cadete", "Descansá, Cande. Me alegra que hayas sobrevivido."], ["hall", "Cande", "A mí también me alegra que estés acá. Buenas noches."], ["hall", "Narración", "Tu amiga se despide con una sonrisa y entra en su habitación. Unos metros más adelante, encontrás la tuya."], ["room", "Narración", "Al cerrar la puerta, el eco de los pasillos se desvanece. La cálida luz mágica ilumina tu nueva habitación, mientras las últimas luces del atardecer se esconden entre las montañas."], ["room", "Cande", "Estoy agotada. Siento que me duele todo el cuerpo."], ["room", "Vaerath", "Era de esperarse."], ["room", "Cande", "No puedo dejar de pensar en qué sello voy a manifestar."], ["room", "Vaerath", "Tu sello será una manifestación de lo que reside en lo más profundo de tu ser. De aquello que verdaderamente necesitás, incluso si todavía no sos consciente de ello."], ["room", "Cande", "¿Y si nunca llego a manifestarlo?"], ["room", "Vaerath", "No te elegí porque dudara de tus capacidades, humana."], ["room", "Cande", "¿Eso fue un cumplido?"], ["room", "Vaerath", "No te acostumbres."], ["room", "Cande", "Buenas noches, Vaerath."], ["room", "Vaerath", "Descansá, humana. Mañana tendrás mucho que aprender."], ["room", "Narración", "Te recostás sobre la cama. El cansancio termina por vencer a la emoción y, poco a poco, cerrás los ojos."]];
const locations={entry:'Entrada a la fortaleza',stairs:'Escaleras principales',hall:'Pasillo de las habitaciones',room:'Habitación de Cande'};
const section=document.createElement('section');
section.id='pasillos62';section.hidden=true;section.setAttribute('aria-label','El interior de Basgiath');
section.innerHTML=`<div class="r62-stage" aria-hidden="true"><div class="r62-world"></div><div class="r62-vignette"></div><div class="r62-dip"></div></div>
<header class="r62-head"><small>COLEGIO DE GUERRA DE BASGIATH</small><h1>El interior de Basgiath</h1><p class="r62-location"></p><div class="r62-meter" aria-hidden="true"><i></i></div></header>
<button class="r62-audio-start" type="button" hidden>Activar sonido</button>
<button class="r62-motion" type="button" aria-pressed="false">Pausar ambiente</button>
<div class="r62-bottom"><div class="r62-card" aria-live="polite"><span class="r62-speaker"></span><p class="r62-line"></p></div><button class="r62-next" type="button">Continuar ›</button><p class="r62-hint"></p></div>`;
document.body.append(section);
UI.ACTS[ID]='Acto IV · Lo que viene después';
UI.TITLES[ID]='El interior de Basgiath';
const $=s=>section.querySelector(s), world=$('.r62-world'), dip=$('.r62-dip'), speaker=$('.r62-speaker'), line=$('.r62-line'), next=$('.r62-next'), hint=$('.r62-hint'), meter=$('.r62-meter i'), motion=$('.r62-motion'), unlockButton=$('.r62-audio-start'), loc=$('.r62-location');
const reduced=matchMedia('(prefers-reduced-motion: reduce)'), pictures={};
for(const key of Object.keys(locations)){
 const pic=document.createElement('picture'), src=document.createElement('source'), img=document.createElement('img');
 pic.className='r62-shot';pic.dataset.key=key;src.media='(orientation: portrait)';img.alt='';img.decoding='async';pic.append(src,img);world.append(pic);pictures[key]={pic,src,img};
}
let active=false, token=0,index=-1,shot='',locked=false,typing=0,paused=false,finished=false;
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const audio=(()=>{
 const assets={magic:'magic_lights.wav',wind:'mountain_wind.mp3',step0:'step0.mp3',step2:'step2.mp3',step4:'step4.mp3',bond:'bond_resonance.mp3',door:'door.mp3'};
 let ctx=null,bus=null,wet=null,analyser=null,live=false,epoch=0,timer=0,ready=false,loading=false,room='entry',mental=false,voice=false,stepAt=0,lastCue='',errors=[];
 const buffers=new Map(), loops=new Map(), ones=new Set();
 function sync(){unlockButton.hidden=!live||Aud.ctx?.state==='running'}
 function ramp(g,v){g.cancelScheduledValues(ctx.currentTime);g.setTargetAtTime(v,ctx.currentTime,.35)}
 const levels={entry:[.22,.24],stairs:[.22,.025],hall:[.19,.015],room:[.115,.075]};
 function mix(){
  if(!ctx||!bus)return;
  const v=levels[room]||levels.entry,d=voice?.28:mental?.56:.85;
  if(loops.has('magic'))ramp(loops.get('magic').g.gain,v[0]*d);
  if(loops.has('wind'))ramp(loops.get('wind').g.gain,v[1]*d);
  if(wet)ramp(wet.gain,room==='room'?.08:.24);
 }
 function loop(k){
  if(!live||!bus||loops.has(k)||!buffers.has(k))return;
  const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buffers.get(k);s.loop=true;g.gain.value=0;s.connect(g);g.connect(bus);s.start();loops.set(k,{s,g});mix();
 }
 function one(k,v,pan=0,reverb=true){
  if(!live||!bus||ctx.state!=='running'||document.hidden||!buffers.has(k))return;
  const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buffers.get(k);g.gain.value=v;s.connect(g);
  let p=null;if(ctx.createStereoPanner){p=ctx.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(bus);if(reverb&&wet)p.connect(wet)}else{g.connect(bus);if(reverb&&wet)g.connect(wet)}
  const obj={s,g,p};ones.add(obj);s.onended=()=>{ones.delete(obj);try{s.disconnect();g.disconnect();p?.disconnect()}catch(_){}};s.start();
 }
 function tick(){
  if(!ready||!live||ctx.state!=='running'||document.hidden||room==='room')return;
  if(ctx.currentTime>=stepAt){one(['step0','step2','step4'][Math.floor(Math.random()*3)],room==='hall'?.07:.12,Math.random()*.6-.3);stepAt=ctx.currentTime+2.2+Math.random()*4}
 }
 async function load(e){
  loading=true;errors=[];
  await Promise.all(Object.entries(assets).map(async ([k,n])=>{
   try{if(!buffers.has(k)){const response=await fetch((k==='door'?A:B)+n);if(!response.ok)throw Error('HTTP '+response.status);buffers.set(k,await ctx.decodeAudioData(await response.arrayBuffer()))}
    if(live&&epoch===e&&['magic','wind'].includes(k))loop(k);
   }catch(err){if(live&&epoch===e)errors.push(k+': '+err.message)}
  }));
  if(epoch!==e)return;loading=false;ready=true;stepAt=ctx.currentTime+.5;
  if(errors.length)console.warn('[Basgiath v62] Audio:',errors);
 }
 function unlock(){
  if(!live)return;
  try{
   if(!Aud.ctx)Aud.init();if(!Aud.ctx)return;
   ctx=Aud.ctx;if(ctx.state!=='running')ctx.resume().then(sync).catch(sync);
   if(!bus){
    bus=ctx.createGain();bus.gain.value=1;analyser=ctx.createAnalyser();analyser.fftSize=512;bus.connect(analyser);analyser.connect(Aud.sfxBus);
    wet=ctx.createGain();wet.gain.value=.24;
    const conv=ctx.createConvolver(),length=Math.floor(ctx.sampleRate*1.1),ir=ctx.createBuffer(2,length,ctx.sampleRate);
    for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/length,3)*.15}
    conv.buffer=ir;wet.connect(conv);conv.connect(bus);
    Aud.setWind(0);Aud.setMood('tender');Aud.setTrillaMix(null,null);
    ctx.addEventListener('statechange',sync);load(epoch);timer=setInterval(tick,700);
   }
   sync();
  }catch(e){console.warn('[Basgiath v62] audio',e);sync()}
 }
 function enter(){
  live=true;epoch++;ready=loading=false;room='entry';mental=voice=false;lastCue='';
  for(const n of ['pointerdown','keydown','click'])document.addEventListener(n,unlock,true);
  unlockButton.onclick=unlock;if(Aud.ctx?.state==='running')unlock();else sync();
 }
 function update(k,m,dragon){
  const old=room;room=k;mental=m;mix();
  if(old!==k&&ctx)stepAt=ctx.currentTime+.3;
  if(dragon&&lastCue!=='dragon')one('bond',.45,0,false);
  lastCue=dragon?'dragon':'other';
 }
 function closeDoor(){one('door',.30,0,true)}
 function finish(){if(bus&&ctx)ramp(bus.gain,0);room='room'}
 function leave(){
  live=false;epoch++;clearInterval(timer);ready=loading=false;
  for(const n of ['pointerdown','keydown','click'])document.removeEventListener(n,unlock,true);
  if(ctx)ctx.removeEventListener('statechange',sync);
  for(const x of [...loops.values(),...ones]){try{x.s.stop()}catch(_){}try{x.s.disconnect();x.g.disconnect();x.p?.disconnect()}catch(_){}}
  loops.clear();ones.clear();try{wet?.disconnect();bus?.disconnect();analyser?.disconnect()}catch(_){}
  wet=bus=analyser=null;unlockButton.hidden=true;
 }
 function status(){
  let rms=0;if(analyser){const d=new Float32Array(analyser.fftSize);analyser.getFloatTimeDomainData(d);rms=Math.sqrt(d.reduce((a,b)=>a+b*b,0)/d.length)}
  return {active:live,ready,context:Aud.ctx?.state||'not-initialized',room,loops:[...loops.keys()],loaded:[...buffers.keys()],errors,rms};
 }
 return{enter,leave,update,closeDoor,finish,status,setVoiceActive(v){voice=!!v;mix()}};
})();
window.__basgiathInteriorAudio={status:audio.status,setVoiceActive:audio.setVoiceActive};
function pause(v){paused=v;section.classList.toggle('paused',v);motion.setAttribute('aria-pressed',String(v));motion.textContent=v?'Reanudar ambiente':'Pausar ambiente'}
motion.onclick=()=>pause(!paused);
async function ensure(k){
 const {src,img}=pictures[k];
 if(!img.hasAttribute('src')){src.srcset=A+k+'_mobile.webp?v=6210';img.src=A+k+'_pc.webp?v=6210'}
 try{await img.decode();return true}catch(_){return img.complete&&img.naturalWidth>0}
}
function stopTyping(){clearInterval(typing);typing=0}
function reveal(){stopTyping();if(lines[index])line.textContent=lines[index][2]}
async function show(i){
 if(!active||locked||!lines[i])return;
 const e=token,[k,who,text]=lines[i],change=shot!==k;locked=true;next.disabled=true;stopTyping();
 if(change){
  if(shot&&!reduced.matches){dip.classList.add('dark');await wait(330)}
  if(!active||token!==e)return;
  if(!await ensure(k)){
   if(!active||token!==e)return;
   speaker.textContent='No se pudo cargar la imagen';line.textContent='Comprobá los recursos de la v62 y volvé a intentar.';dip.classList.remove('dark');next.textContent='Reintentar';next.onclick=()=>{next.onclick=advance;show(i)};locked=false;next.disabled=false;return;
  }
  if(!active||token!==e)return;
  if(k==='room')audio.closeDoor();
  shot=k;section.dataset.shot=k;for(const [key,p] of Object.entries(pictures))p.pic.classList.toggle('visible',key===k);
  pictures[k].pic.classList.remove('drift');void pictures[k].pic.offsetWidth;pictures[k].pic.classList.add('drift');
  loc.textContent=locations[k]+' · 1 de octubre';
 }
 index=i;Voces68.at("pasillos-v62",i);
 const mental=who==='Vaerath'||(who==='Cande'&&(k==='stairs'||k==='room'));
 section.classList.toggle('bond',mental);audio.update(k,mental,who==='Vaerath');
 speaker.textContent=who==='Vaerath'?'Vaerath · en tu mente':mental?'Cande · en tu mente':who;line.textContent='';
 meter.style.width=(100*(i+1)/lines.length)+'%';
 next.textContent=i===lines.length-1?'Dormir ›':lines[i+1]?.[0]==='room'&&k==='hall'?'Entrar a mi habitación ›':'Continuar ›';
 hint.textContent='Tocá para avanzar';dip.classList.remove('dark');locked=false;next.disabled=false;
 if(reduced.matches){reveal()}else{let count=0;const chars=Array.from(text);typing=setInterval(()=>{if(document.hidden||!active)return;count+=3;line.textContent=chars.slice(0,count).join('');if(count>=chars.length)reveal()},24)}
}
async function finish(){
 if(!active||locked||finished)return;
 locked=true;stopTyping();next.disabled=true;
 section.classList.add('ending');
 const e=token;
 // Primero queda únicamente el dormitorio. Después comienza el fundido.
 await wait(1000);if(!active||e!==token)return;
 audio.finish();dip.classList.add('dark');
 await wait(reduced.matches?50:800);if(!active||e!==token)return;
 finished=true; // Mantener el fundido limpio antes del amanecer.
 await wait(1200);if(!active||e!==token)return;
 while(Flow.busy()){await wait(100);if(!active||e!==token)return;}
 Flow.go(16,"black");
}
function advance(){
 if(!active||locked)return;
 if(finished)return;
 if(typing){reveal();return}
 if(index===lines.length-1){finish();return}
 show(index+1);
}
next.onclick=advance;
function key(e){if(!active||e.repeat||e.target.closest('button,input,a'))return;if(e.key==='Enter'||e.code==='Space'){e.preventDefault();advance()}}
function enter(){
 if(active)leave();active=true;token++;index=-1;shot='';locked=finished=false;section.hidden=false;section.classList.remove('ending','bond');dip.classList.remove('dark');next.onclick=advance;next.disabled=false;
 for(const p of Object.values(pictures))p.pic.classList.remove('visible');
 pause(reduced.matches);audio.enter();show(0);for(const k of Object.keys(pictures))ensure(k);
 window.addEventListener('keydown',key);
}
function leave(){token++;active=false;locked=false;stopTyping();audio.leave();section.hidden=true;window.removeEventListener('keydown',key)}
E.Scenes[ID]={canvas:false,enter,leave};
})();
