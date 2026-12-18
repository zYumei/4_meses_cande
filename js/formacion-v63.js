/* Basgiath v63 — interior, after scene 15. */
(()=>{
'use strict';
const ID=16, A='assets/regreso/v63/', B='assets/regreso/v612/audio/';
const lines=[["despertando", "Narración", "Los primeros rayos del sol atraviesan la ventana de tu habitación. Apenas comenzás a despertar cuando una voz conocida resuena en tu mente.", ""], ["despertando", "Vaerath", "¿Cuánto tiempo más pensás permanecer ahí, humana?", ""], ["despertando", "Cande", "Buenos días para vos también.", ""], ["despertando", "Vaerath", "Llevo un buen rato despierto.", ""], ["despertando", "Cande", "Bueno, algunos necesitamos dormir.", ""], ["despertando", "Vaerath", "Hay una diferencia entre descansar y pretender que la mañana no existe.", ""], ["despertando", "Cande", "¿Vas a empezar tan temprano?", ""], ["despertando", "Vaerath", "Podría haber empezado antes. Consideralo un gesto de consideración.", ""], ["despertando", "Cande", "Qué generoso.", ""], ["despertando", "Narración", "Te levantás de la cama, te colocás el uniforme y te preparás para encontrarte con tu amiga.", ""], ["desayuno", "Narración", "El comedor está lleno de jinetes. Entre las mesas, reconocés a tu amiga, que te ha reservado un lugar frente a ella.", ""], ["desayuno", "Cadete", "¡Cande! Pensé que tendría que ir a despertarte.", ""], ["desayuno", "Cande", "No hizo falta. Vaerath se encargó de eso.", ""], ["desayuno", "Cadete", "¿El tuyo también? Caorann lleva toda la mañana quejándose de lo lento que hago las cosas.", ""], ["desayuno", "Cande", "Empiezo a pensar que todos los dragones son iguales.", ""], ["desayuno", "Vaerath", "Retirá inmediatamente esa afirmación.", ""], ["desayuno", "Cande", "¿Ves? A esto me refiero.", "mental"], ["desayuno", "Cadete", "¿Estás emocionada por la primera clase?", ""], ["desayuno", "Cande", "Muchísimo. Quiero saber cómo se siente canalizar poder.", ""], ["desayuno", "Cadete", "Imaginate que terminamos manifestando sellos completamente opuestos.", ""], ["desayuno", "Cande", "Mientras podamos seguir entrenando juntas...", ""], ["desayuno", "Cadete", "De eso no tengas ninguna duda.", ""], ["desayuno", "Cadete", "Terminemos de desayunar. No quiero descubrir qué pasa si llegamos tarde a nuestra primera clase.", ""], ["desayuno", "Narración", "Terminás tu desayuno y ambas se dirigen al aula de formación.", ""], ["clase", "Narración", "Ocupás uno de los asientos de las gradas. Frente a decenas de jinetes, la instructora espera a que todos guarden silencio.", ""], ["clase", "Instructora", "Ayer sus dragones los eligieron. Hoy comenzarán a comprender lo que realmente significa ese vínculo.", ""], ["clase", "Instructora", "La magia que podrán utilizar proviene del poder que sus dragones les permiten canalizar.", ""], ["clase", "Instructora", "Sin embargo, acceder a ese poder no significa que sean capaces de controlarlo.", ""], ["clase", "Instructora", "Cada uno manifestará su sello a su debido tiempo. No intenten forzarlo.", ""], ["clase", "Instructora", "Canalizar más poder del que su cuerpo puede soportar podría tener consecuencias fatales.", ""], ["clase", "Instructora", "Por ahora, concéntrense en percibir la presencia de sus dragones. No intenten utilizar su magia. Solo sentirla.", ""], ["clase", "Narración", "Apoyás la mano sobre tu rodilla y concentrás tu atención en el vínculo.", "sense"], ["clase", "Vaerath", "Estoy aquí, humana.", "sense"], ["clase", "Cande", "Puedo sentirte, pero hay algo más.", "sense"], ["clase", "Vaerath", "Mi poder. Apenas estás percibiendo una fracción de él.", "sense"], ["clase", "Cande", "Es una sensación extraña.", "sense"], ["clase", "Vaerath", "Te acostumbrarás.", "sense"], ["clase", "Narración", "Una sensación cálida recorre tu cuerpo durante unos instantes, antes de desvanecerse.", "sense-end"], ["clase", "Instructora", "Bien. El resto del entrenamiento lo realizarán junto a sus dragones. Recuerden: el control es más importante que la cantidad de poder.", ""], ["clase", "Vaerath", "Vení, humana. Conozco un lugar donde podremos entrenar sin interrupciones.", ""], ["clase", "Cande", "¿Adónde vamos?", "mental"], ["clase", "Vaerath", "A las montañas. Necesitarás tranquilidad para lo que vamos a hacer.", ""], ["montando", "Narración", "Sobre el lomo de Vaerath, dejás atrás las torres de Basgiath. El viento acaricia tu rostro mientras contemplás la inmensidad de las montañas.", ""], ["montando", "Cande", "Creo que podría acostumbrarme a esto.", ""], ["montando", "Vaerath", "Al menos encontraste una ventaja en estar vinculada a mí.", ""], ["montando", "Cande", "¿Una sola? También tengo el privilegio de escuchar tus quejas todo el día.", ""], ["montando", "Vaerath", "Deberías sentirte honrada, humana.", ""], ["montando", "Cande", "No sabés cuánto.", ""], ["montando", "Narración", "Sonreís mientras Vaerath extiende sus alas y planea sobre el valle.", "flight"], ["aterrizando", "Narración", "Vaerath comienza a descender hacia una explanada rocosa, rodeada de montañas y alejada del ruido de la fortaleza.", ""], ["aterrizando", "Cande", "¿Cómo conocés este lugar?", ""], ["aterrizando", "Vaerath", "Ya recorría estas montañas mucho antes de que nacieras, humana.", ""], ["aterrizando", "Cande", "Es precioso.", ""], ["aterrizando", "Vaerath", "Y lo suficientemente tranquilo para que aprendas a concentrarte.", ""], ["aterrizando", "Cande", "¿Venís acá seguido?", ""], ["aterrizando", "Vaerath", "Cuando necesito tranquilidad. Aunque hoy hice una excepción.", ""], ["aterrizando", "Cande", "Voy a fingir que eso fue algo bonito.", ""], ["aterrizando", "Vaerath", "No arruines el momento, humana.", "landing"], ["canalizando", "Narración", "Una vez en tierra, descendés de su lomo. Te sentás frente a él, acomodás las manos sobre tus rodillas y respirás profundamente.", ""], ["canalizando", "Vaerath", "Veamos cuánto aprendiste esta mañana, humana.", ""], ["canalizando", "Cande", "¿No podrías enseñarme sin ponerme nerviosa?", ""], ["canalizando", "Vaerath", "Podría. Pero perdería parte del entretenimiento.", ""], ["canalizando", "Cande", "Qué considerado.", ""], ["canalizando", "Vaerath", "Cerrá los ojos. Concentrate en nuestro vínculo.", ""], ["canalizando", "Vaerath", "No busques mi presencia con los ojos. Sentila.", "game1"], ["canalizando", "Cande", "Te encontré.", ""], ["canalizando", "Vaerath", "Nunca estuve perdido, humana. Pero bien hecho.", ""], ["canalizando", "Vaerath", "Ahora permití que una pequeña parte de mi poder fluya hacia vos.", ""], ["canalizando", "Cande", "¿Y si pierdo el control?", ""], ["canalizando", "Vaerath", "Entonces deberás aprender a detenerte. El poder es mío, humana, pero el control debe ser tuyo.", "game2"], ["canalizando", "Vaerath", "Bien. Has conseguido estabilizar el flujo.", ""], ["canalizando", "Cande", "Puedo sentirlo. Ya no parece tan abrumador.", ""], ["canalizando", "Vaerath", "Recordá esa sensación. Acceder al poder es solo el principio, humana. El verdadero dominio consiste en saber cuándo limitarlo.", ""], ["canalizando", "Vaerath", "Reducí el flujo poco a poco, sin perder el control.", "game3"], ["canalizando", "Cande", "¿Eso significa que ya puedo usar mi sello?", ""], ["canalizando", "Vaerath", "Apenas aprendiste a acceder a una pequeña fracción de mi poder, humana. No confundas canalizar magia con dominarla.", ""], ["canalizando", "Cande", "Siempre tan alentador.", ""], ["canalizando", "Vaerath", "Para ser tu primer intento, no ha sido completamente desastroso.", ""], ["canalizando", "Cande", "Voy a tomarlo como un cumplido.", ""], ["canalizando", "Vaerath", "Hacé lo que quieras.", ""], ["canalizando", "Cande", "Gracias por confiar en mí.", ""], ["canalizando", "Vaerath", "Nunca habría establecido nuestro vínculo de no hacerlo.", ""], ["canalizando", "Narración", "Permanecés unos instantes frente a Vaerath, contemplando sus ojos dorados. Por primera vez, comenzás a comprender la magnitud del poder que comparten.", ""]];
const locations={despertando:'Habitación de Cande · Amanecer',desayuno:'Comedor de Basgiath',clase:'Primera clase de canalización',montando:'Vuelo entre las montañas',aterrizando:'Descenso a la explanada',canalizando:'Entrenamiento con Vaerath'};
const section=document.createElement('section');
section.id='formacion63';section.hidden=true;section.setAttribute('aria-label','El despertar del poder');
section.innerHTML=`<div class="r63-stage" aria-hidden="true"><div class="r63-world"></div><div class="r63-vignette"></div><div class="r63-perception"></div><div class="r63-mind"><canvas class="r63-particles" aria-hidden="true"></canvas><div class="r63-orb"></div></div><div class="r63-dip"></div></div>
<header class="r63-head"><small>COLEGIO DE GUERRA DE BASGIATH</small><h1>El despertar del poder</h1><p class="r63-location"></p><div class="r63-meter" aria-hidden="true"><i></i></div></header>
<button class="r63-audio-start" type="button" hidden>Activar sonido</button>
<button class="r63-motion" type="button" aria-pressed="false">Pausar ambiente</button>
<div class="r63-bottom"><div class="r63-card" aria-live="polite"><span class="r63-speaker"></span><p class="r63-line"></p></div><button class="r63-next" type="button">Continuar ›</button><p class="r63-hint"></p></div>
<div class="r63-training" hidden><small class="r63-phase"></small><h2 class="r63-task"></h2><p class="r63-instruction"></p><div class="r63-track" role="progressbar" aria-label="Flujo de poder" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i><b></b><em></em></div><div class="r63-labels"><span>Insuficiente</span><span>Estable</span><span>Exceso</span></div><p class="r63-stability"></p><p class="r63-advice" aria-live="polite"></p><button type="button" class="r63-hold">Mantener presionado</button><p class="r63-inputhint">Mantené presionado el botón o la barra espaciadora.</p></div>`;
document.body.append(section);
UI.ACTS[ID]='Acto IV · Lo que viene después';
UI.TITLES[ID]='El despertar del poder';
const $=s=>section.querySelector(s), world=$('.r63-world'), dip=$('.r63-dip'), speaker=$('.r63-speaker'), line=$('.r63-line'), next=$('.r63-next'), hint=$('.r63-hint'), meter=$('.r63-meter i'), motion=$('.r63-motion'), unlockButton=$('.r63-audio-start'), loc=$('.r63-location');
const reduced=matchMedia('(prefers-reduced-motion: reduce)'), pictures={};
for(const key of Object.keys(locations)){
 const pic=document.createElement('picture'), src=document.createElement('source'), img=document.createElement('img');
 pic.className='r63-shot';pic.dataset.key=key;src.media='(orientation: portrait)';img.alt='';img.decoding='async';pic.append(src,img);world.append(pic);pictures[key]={pic,src,img};
}
let active=false, token=0,index=-1,shot='',locked=false,typing=0,paused=false,finished=false;
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const audio=(()=>{
 const assets={magic:'magic_lights.wav',wind:'mountain_wind.mp3',step0:'step0.mp3',step2:'step2.mp3',step4:'step4.mp3',bond:'bond_resonance.mp3',wing:'wing0.mp3',breath:'assets/private/v44/audio/breath0.ogg',forest:'assets/private/v44/audio/forest0.ogg'};
 let ctx=null,bus=null,wet=null,analyser=null,live=false,epoch=0,timer=0,ready=false,loading=false,room='despertando',mental=false,voice=false,stepAt=0,lastCue='',errors=[];
 const buffers=new Map(), loops=new Map(), ones=new Set();
 function sync(){unlockButton.hidden=!live||Aud.ctx?.state==='running'}
 function ramp(g,v){g.cancelScheduledValues(ctx.currentTime);g.setTargetAtTime(v,ctx.currentTime,.35)}
 const levels={despertando:[0,.12],desayuno:[.12,.015],clase:[.12,.015],montando:[0,.90],aterrizando:[0,.65],canalizando:[0,.35]};
 function mix(){
  if(!ctx||!bus)return;
  const v=levels[room]||levels.despertando,d=voice?.28:mental?.56:.85;
  if(loops.has('magic'))ramp(loops.get('magic').g.gain,v[0]*d);
  if(loops.has('wind'))ramp(loops.get('wind').g.gain,v[1]*d);
  if(loops.has('forest'))ramp(loops.get('forest').g.gain,(['despertando','canalizando'].includes(room)?.15:0)*d);
  if(wet)ramp(wet.gain,['desayuno','clase'].includes(room)?.18:0);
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
  if(!ready||!live||ctx.state!=='running'||document.hidden||ctx.currentTime<stepAt)return;
  if(room==='montando'||room==='aterrizando'){one('wing',.25,0,false);stepAt=ctx.currentTime+3.8+Math.random()*2}
  else if(room==='canalizando'){one('breath',.28,.05,false);stepAt=ctx.currentTime+5+Math.random()*3}
  else if(room==='desayuno'){one('step2',.04,Math.random()*.6-.3);stepAt=ctx.currentTime+5+Math.random()*4}
  else stepAt=ctx.currentTime+5;
 }
 async function load(e){
  loading=true;errors=[];
  await Promise.all(Object.entries(assets).map(async ([k,n])=>{
   try{if(!buffers.has(k)){const response=await fetch(['breath','forest'].includes(k)?n:B+n);if(!response.ok)throw Error('HTTP '+response.status);buffers.set(k,await ctx.decodeAudioData(await response.arrayBuffer()))}
    if(live&&epoch===e&&['magic','wind','forest'].includes(k))loop(k);
   }catch(err){if(live&&epoch===e)errors.push(k+': '+err.message)}
  }));
  if(epoch!==e)return;loading=false;ready=true;stepAt=ctx.currentTime+.5;
  if(errors.length)console.warn('[Basgiath v63] Audio:',errors);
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
  }catch(e){console.warn('[Basgiath v63] audio',e);sync()}
 }
 function enter(){
  live=true;epoch++;ready=loading=false;room='despertando';mental=voice=false;lastCue='';
  for(const n of ['pointerdown','keydown','click'])document.addEventListener(n,unlock,true);
  unlockButton.onclick=unlock;if(Aud.ctx?.state==='running')unlock();else sync();
 }
 function update(k,m,dragon){
  const old=room;room=k;mental=m;mix();
  if(old!==k&&ctx){stepAt=ctx.currentTime+.3;try{Aud.setMood(k==='montando'||k==='aterrizando'?'free':'tender')}catch(_){}}
  if(dragon&&lastCue!=='dragon')one('bond',.45,0,false);
  lastCue=dragon?'dragon':'other';
 }
 function closeDoor(){one('step4',.35,0,false)}
 function finish(){if(bus&&ctx)ramp(bus.gain,0);room='canalizando'}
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
 return{enter,leave,update,closeDoor,finish,status,cue(){one('bond',.32,0,false)},setVoiceActive(v){voice=!!v;mix()}};
})();
window.__basgiathFormacionAudio={status:audio.status,setVoiceActive:audio.setVoiceActive};

function pause(v){paused=v;section.classList.toggle('paused',v);motion.setAttribute('aria-pressed',String(v));motion.textContent=v?'Reanudar ambiente':'Pausar ambiente'}
motion.onclick=()=>pause(!paused);
const game=$('.r63-training'), hold=$('.r63-hold'), track=$('.r63-track'), fill=track.querySelector('i'), marker=track.querySelector('em'), particles=$('.r63-particles'), pc=particles.getContext('2d');
let phase=0,energy=0,velocity=0,focus=0,stable=0,held=false,raf=0,lastFrame=0,high=0,carry=0,lastAdvice='',gameFinish=false,pulseAt=0;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const stars=Array.from({length:65},(_,i)=>({x:Math.sin(i*19.237),y:Math.cos(i*13.95),r:.4+i%4*.4,offset:i*.68}));
function paint(t){
 if(!pc)return;
 const w=particles.clientWidth,h=particles.clientHeight,dpr=Math.min(devicePixelRatio||1,2,window.BasgiathCompat?.dpr2d||2);
 if(particles.width!==Math.round(w*dpr)||particles.height!==Math.round(h*dpr)){particles.width=Math.round(w*dpr);particles.height=Math.round(h*dpr)}
 pc.setTransform(dpr,0,0,dpr,0,0);pc.clearRect(0,0,w,h);
 const amount=phase===1?focus:energy/100;
 if(!w||!h)return;
 for(const s of stars){
  const a=s.offset+(paused||reduced.matches?0:t*.00013),rx=Math.min(w,h)*(.12+Math.abs(s.x)*.32),ry=rx*.8;
  const x=w/2+Math.cos(a)*rx,y=h*.32+Math.sin(a)*ry;
  pc.globalAlpha=(.12+amount*.65)*(.6+.4*Math.sin(a*2+s.offset)**2);
  pc.fillStyle=s.r>1.3?'#e7ce8a':'#aacd9a';pc.beginPath();pc.arc(x,y,s.r,0,Math.PI*2);pc.fill();
 }
 pc.globalAlpha=1;
}
function updateUI(){
 const val=phase===1?focus*100:energy;
 fill.style.width=val+'%';marker.style.left=val+'%';track.setAttribute('aria-valuenow',String(phase===1?Math.floor(val):Math.round(val)));
 section.style.setProperty('--power',String(val/100));
 game.classList.toggle('excess',phase===2&&energy>70);
 let text='';
 if(phase===1){text='No busques mi presencia con los ojos. Sentila.';$('.r63-stability').textContent='Concentración: '+Math.floor(val)+'%'}
 if(phase===2){
  $('.r63-stability').textContent='Estabilidad: '+stable.toFixed(1)+' / 5 s';
  text=energy<45?(held?'Despacio. No hay necesidad de apresurarse.':'No tengas miedo, humana.'):energy<=70?'Así. Mantené el control.':'¡Es suficiente! Reducí el flujo.';
 }
 if(phase===3){text=held?'Dejá que el flujo disminuya, humana.':'Reducí el flujo poco a poco, sin perder el control.';$('.r63-stability').textContent='Flujo restante: '+Math.ceil(energy)+'%'}
 if(text!==lastAdvice){lastAdvice=text;Voces68.text('formacion-v63',text,{advice:true});$('.r63-advice').textContent='Vaerath · «'+text+'»'}
}
function stopGame(){phase=0;held=false;cancelAnimationFrame(raf);game.hidden=true;section.classList.remove('training','excess');section.style.setProperty('--power','0');hold.classList.remove('held')}
function startGame(n){Voces68.stop();
 if(!active||phase)return;
 phase=n;retryUntil=0;held=false;velocity=0;high=stable=0;focus=0;energy=n===3?carry:0;lastFrame=0;lastAdvice='';gameFinish=false;pulseAt=0;
 section.classList.add('training');game.hidden=false;next.disabled=true;
 $('.r63-phase').textContent='ENTRENAMIENTO · '+n+' DE 3';
 $('.r63-task').textContent=['','Encontrar el vínculo','Canalizar el poder','Cerrar el flujo'][n];
 $('.r63-instruction').textContent=['','Mantené presionado hasta encontrar la presencia de Vaerath.','Mantené el poder entre las marcas durante 5 segundos. Presioná para aumentarlo y soltá para reducirlo.','Soltá lentamente el poder. Mantené presionado si necesitás moderar el descenso.'][n];
 $('.r63-labels').hidden=n!==2;track.classList.toggle('range',n===2);
 hold.textContent=n===3?'Regular el descenso':'Mantener presionado';
 $('.r63-inputhint').textContent=n===3?'Soltá para reducir. Presioná para ralentizar el descenso.':'Mantené presionado el botón o la barra espaciadora.';
 audio.update(shot,true,false);audio.cue();updateUI();hold.focus({preventScroll:true});
 raf=requestAnimationFrame(frame);
}
function frame(t){
 if(!active||!phase)return;
 let dt=lastFrame?Math.min(.05,(t-lastFrame)/1000):0;lastFrame=t;
 if(document.hidden){held=false;dt=0}
 if(phase===1){focus=clamp(focus+(held?.25:-.12)*dt,0,1);if(focus>=1-1e-8){focus=1;updateUI();paint(t);finishGame();return}}
 else if(phase===2){
  const desired=held?5:-3;
  velocity+=(desired-velocity)*(1-Math.exp(-dt*2.5));
  energy=clamp(energy+velocity*dt,0,100);
  stable=energy>=45&&energy<=70?Math.min(5,stable+dt):0;
  high=energy>92?high+dt:0;
  if(high>=2){held=false;energy=0;velocity=stable=high=0;lastAdvice='Otra vez. No esperaba que lo dominaras al primer intento.';Voces68.text('formacion-v63',lastAdvice);$('.r63-advice').textContent='Vaerath · «'+lastAdvice+'»';retryUntil=t+2500}
  if(stable>=5){carry=energy;finishGame();return}
 }else{
  const desired=held?-.65:-3;
  velocity+=(desired-velocity)*(1-Math.exp(-dt*2.5));
  energy=Math.max(0,energy+velocity*dt);
  if(energy<=.05){finishGame();return}
 }
 if(t>retryUntil)updateUI();
 if(!document.hidden&&t>=pulseAt){pulseAt=t+2200;try{Aud.play('heartbeat',.08+(phase===1?focus:energy/100)*.08)}catch(_){}}
 paint(t);raf=requestAnimationFrame(frame);
}
let retryUntil=0;
async function finishGame(){
 if(gameFinish)return;gameFinish=true;held=false;cancelAnimationFrame(raf);hold.classList.remove('held');
 const n=phase,e=token,completedIndex=index;locked=true;phase=0;game.hidden=true;hold.blur();audio.cue();
 if(n===3){section.classList.remove('training');section.style.setProperty('--power','0');await wait(reduced.matches?50:1000)}
 if(!active||token!==e)return;
 locked=false;await show(completedIndex+1);
}
function press(e){if(!phase)return;e.preventDefault();held=true;hold.classList.add('held');if(e.pointerId!==undefined)try{hold.setPointerCapture(e.pointerId)}catch(_){}}
function release(){held=false;hold.classList.remove('held')}
hold.addEventListener('pointerdown',press);for(const n of ['pointerup','pointercancel','lostpointercapture'])hold.addEventListener(n,release);
function keyup(e){if(e.code==='Space'||e.key==='Enter')release()}
function key(e){
 if(!active)return;
 if(phase){if(e.code==='Space'||e.key==='Enter'){e.preventDefault();if(!e.repeat)press(e)}return}
 if(e.repeat||e.target.closest('button,input,a'))return;
 if(e.key==='Enter'||e.code==='Space'){e.preventDefault();advance()}
}
async function ensure(k){
 const {src,img}=pictures[k];
 if(!img.hasAttribute('src')){src.srcset=A+k+'_mobile.webp?v=6310';img.src=A+k+'_pc.webp?v=6310'}
 try{await img.decode();return true}catch(_){return img.complete&&img.naturalWidth>0}
}
function stopTyping(){clearInterval(typing);typing=0}
function reveal(){stopTyping();if(lines[index])line.textContent=lines[index][2]}
async function show(i){
 if(!active||locked||!lines[i])return;
 const e=token,[k,who,text,flag]=lines[i],change=shot!==k;locked=true;next.disabled=true;stopTyping();
 if(change){
  if(shot&&!reduced.matches){dip.classList.add('dark');await wait(400)}
  if(!active||token!==e)return;
  if(!await ensure(k)){
   if(!active||token!==e)return;
   section.classList.remove('cinema');speaker.textContent='No se pudo cargar la imagen';line.textContent='Comprobá los recursos de la v63 y volvé a intentar.';dip.classList.remove('dark');next.textContent='Reintentar';next.onclick=()=>{next.onclick=advance;show(i)};locked=false;next.disabled=false;return;
  }
  if(!active||token!==e)return;
  shot=k;section.dataset.shot=k;for(const [key,p] of Object.entries(pictures))p.pic.classList.toggle('visible',key===k);
  pictures[k].pic.classList.remove('drift');void pictures[k].pic.offsetWidth;pictures[k].pic.classList.add('drift');
  loc.textContent=locations[k]+' · 2 de octubre';
 }
 index=i;Voces68.at("formacion-v63",i);
 const mental=who==='Vaerath'||(who==='Cande'&&(k!=='desayuno'||flag==='mental'));
 section.classList.toggle('bond',mental);section.classList.toggle('sensing',flag==='sense');
 audio.update(k,mental||flag==='sense',who==='Vaerath');
 if(flag==='sense'&&lines[i-1]?.[3]!=='sense')audio.cue();
 // Mantener la visión mental desde el primer ejercicio hasta el cierre del flujo.
 if(k==='canalizando'&&(i>lines.findIndex(x=>x[3]==='game1')&&i<=lines.findIndex(x=>x[3]==='game3'))){section.classList.add('training');section.style.setProperty('--power',String(carry/100||.2))}
 else if(!phase)section.classList.remove('training');
 speaker.textContent=who==='Vaerath'?'Vaerath · en tu mente':mental?'Cande · en tu mente':who;line.textContent='';
 meter.style.width=(100*(i+1)/lines.length)+'%';
 const nextK=lines[i+1]?.[0];
 next.textContent=i===lines.length-1?'Continuar ›':flag.startsWith('game')?['','Concentrarse ›','Canalizar ›','Cerrar el flujo ›'][+flag.slice(-1)]:nextK!==k&&nextK==='desayuno'?'Ir al comedor ›':nextK!==k&&nextK==='clase'?'Ir a clase ›':nextK!==k&&nextK==='montando'?'Ir con Vaerath ›':'Continuar ›';
 hint.textContent='Tocá para avanzar';section.classList.remove('cinema');dip.classList.remove('dark');locked=false;next.disabled=false;
 if(reduced.matches){reveal()}else{let count=0;const chars=Array.from(text);typing=setInterval(()=>{if(document.hidden||!active)return;count+=3;line.textContent=chars.slice(0,count).join('');if(count>=chars.length)reveal()},24)}
}
async function cinematic(kind){
 locked=true;stopTyping();section.classList.add('cinema');const e=token;
 audio.update(shot,false,false);
 if(kind==='landing')section.classList.add('descending');
 await wait(reduced.matches?100:kind==='flight'?800:2600);
 if(!active||e!==token)return;
 dip.classList.add('dark');if(kind==='landing')audio.closeDoor();
 await wait(reduced.matches?50:700);
 if(!active||e!==token)return;
 section.classList.remove('descending');locked=false;await show(index+1)
}
async function finish(){
 if(!active||locked||finished)return;
 locked=true;stopTyping();next.disabled=true;section.classList.add('ending');const e=token;
 await wait(1400);if(!active||e!==token)return;
 audio.finish();dip.classList.add('dark');await wait(reduced.matches?50:800);if(!active||e!==token)return;
 finished=true;
 // v64: only the completed scene 3 hands off to the next scene.
 await wait(450);if(active&&e===token&&Flow.cur()===ID)Flow.go(17,'black');
}
function advance(){
 if(!active||locked||phase||finished)return;
 if(typing){reveal();return}
 if(index===lines.length-1){finish();return}
 const flag=lines[index]?.[3]||'';
 if(flag.startsWith('game')){startGame(+flag.slice(-1));return}
 if(flag==='flight'||flag==='landing'){cinematic(flag);return}
 show(index+1);
}
next.onclick=advance;
function enter(){
 if(active)leave();active=true;token++;index=-1;shot='';carry=0;retryUntil=0;locked=finished=false;section.hidden=false;section.classList.remove('ending','bond','cinema','descending','training','sensing');dip.classList.add('dark');next.onclick=advance;next.disabled=false;stopGame();
 for(const p of Object.values(pictures))p.pic.classList.remove('visible');
 pause(reduced.matches);audio.enter();show(0);for(const k of Object.keys(pictures))ensure(k);
 window.addEventListener('keydown',key);window.addEventListener('keyup',keyup);window.addEventListener('blur',release);document.addEventListener('visibilitychange',release);
}
function leave(){token++;active=false;locked=false;stopTyping();stopGame();audio.leave();section.hidden=true;window.removeEventListener('keydown',key);window.removeEventListener('keyup',keyup);window.removeEventListener('blur',release);document.removeEventListener('visibilitychange',release)}
E.Scenes[ID]={canvas:false,enter,leave};
window.__basgiathFormacion={status:()=>({active,shot,index,phase,energy,stable,focus,held,finished,locked,audio:audio.status()})};
})();
