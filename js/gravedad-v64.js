/* Basgiath v64 — escena 4, El despertar de la gravedad. */
(()=>{
'use strict';
const ID=17,A='assets/regreso/v64/',B='assets/regreso/v612/audio/';
const lines=[["1", "Narración", "15 de octubre. Las semanas posteriores a la Trilla se convierten en una sucesión de clases, entrenamiento y disciplina.", ""], ["1", "Narración", "Tu vínculo con Vaerath se fortalece, y tu capacidad de canalización mejora día tras día.", ""], ["2", "Narración", "8 de noviembre. Aprendés a resistir el cansancio, a moverte con precisión y a reaccionar antes de pensar.", ""], ["2", "Narración", "Basgiath no da tregua. Cada día exige más que el anterior.", ""], ["3", "Narración", "12 de diciembre. Volar con Vaerath ya no se siente imposible. Cada ascenso, cada giro y cada descenso dejan de ser una prueba para convertirse en parte de vos.", ""], ["4", "Narración", "20 de enero. Ya dominás la magia menor con mucha más naturalidad. Podés encender luces mágicas, escribir sin necesidad de recurrir a tinta y hasta hacer tierra con mayor precisión.", ""], ["4", "Narración", "Cada avance confirma que te has vuelto más fuerte. Pero hay algo que sigue sin llegar.", ""], ["4.5", "Narración", "2 de marzo. Han pasado casi cinco meses desde tu primer entrenamiento con Vaerath, y la incertidumbre comienza a pesar.", ""], ["4.5", "Cadete", "Estás demasiado pendiente de eso, Cande.", ""], ["4.5", "Cande", "Es difícil no estarlo cuando todos parecen avanzar menos yo.", ""], ["4.5", "Cadete", "Hace cinco meses apenas sabíamos cómo canalizar. Mirá todo lo que aprendiste desde entonces.", ""], ["4.5", "Cande", "¿Y si no es suficiente?", ""], ["4.5", "Cadete", "Cuando llegue el momento, vas a estar preparada.", ""], ["4.5", "Vaerath", "Tu impaciencia comienza a resultar agotadora, humana.", ""], ["4.5", "Cande", "¿No te preocupa que todavía no haya manifestado mi sello?", "mental"], ["4.5", "Vaerath", "Me preocuparía más que intentaras convertirte en alguien que no sos.", ""], ["4.5", "Cande", "¿Qué se supone que significa eso?", "mental"], ["4.5", "Vaerath", "Que tu poder responderá a tu naturaleza, no a tus expectativas.", ""], ["5A", "Narración", "Más tarde, durante un ejercicio de desplazamiento y resistencia en las montañas cercanas a Basgiath, avanzás junto a tu amiga por un sendero angosto y rocoso.", ""], ["5A", "Cadete", "¿Seguís dándole vueltas a lo del sello?", ""], ["5A", "Cande", "Un poco.", ""], ["5A", "Cadete", "Entonces intentá no pensar en eso por cinco minutos.", ""], ["5A", "Cande", "Cinco minutos suena demasiado ambicioso.", "accident"], ["5B", "Narración", "Un crujido seco interrumpe el sonido de sus pasos.", ""], ["5B", "Cande", "¡Cuidado!", ""], ["6", "Cadete", "¡Cande!", ""], ["6", "Cande", "¡Agarrate de mí!", ""], ["6", "Narración", "Intentás levantarla, pero las grietas comienzan a extenderse bajo tus propios pies.", ""], ["6", "Vaerath", "¡Alejate del borde, humana!", ""], ["6", "Cande", "¡No puedo dejarla!", "fall"], ["7", "Cande", "¡No te sueltes!", ""], ["7", "Cande", "Tengo que hacer algo.", "thought"], ["7", "Cande", "No hay nada de donde agarrarnos.", "thought"], ["7", "Cande", "Tenemos que dejar de caer.", "thought"], ["7", "Cande", "Por favor...", "thought"], ["7", "Narración", "Una presión desconocida recorre tu cuerpo. Esperás el impacto... pero nunca llega.", "manifest"], ["8", "Narración", "La caída se desacelera hasta detenerse por completo.", ""], ["8", "Narración", "Al abrir los ojos, descubrís que vos, tu amiga y los fragmentos de roca a su alrededor permanecen suspendidos en el aire.", ""], ["8", "Cadete", "Cande... estamos flotando.", ""], ["8", "Cande", "¿Qué está pasando?", ""], ["8", "Vaerath", "Tu poder respondió. Ahora controlalo.", ""], ["8", "Cande", "¡No sé cómo hacerlo!", "mental"], ["8", "Vaerath", "Dejá de intentar sostenerlo todo, humana.", ""], ["8", "Cande", "¿Qué hago?", "mental"], ["8", "Vaerath", "Olvidate de las rocas. Solo importan ustedes dos.", ""], ["8", "Cande", "No sé si puedo.", "mental"], ["8", "Vaerath", "Ya detuviste la caída. Eso es suficiente. Ahora reducí el alcance.", ""], ["8", "Vaerath", "Concentrate solo en vos y en tu compañera. Dejá que el resto caiga.", "release"], ["8", "Vaerath", "Mucho mejor.", ""], ["8", "Vaerath", "Ahora dejá que la gravedad vuelva a actuar sobre ustedes. Despacio.", "descend"], ["9", "Narración", "El aterrizaje es brusco. El impacto te deja sin aire durante un instante y una presión intensa te late en la cabeza.", ""], ["9", "Cande", "¿Estás bien?", ""], ["9", "Cadete", "Creo que sí... ¿Y vos?", ""], ["9", "Cande", "Estoy bien.", ""], ["9", "Cadete", "Acabás de salvarnos.", ""], ["9", "Cande", "Ni siquiera sé cómo lo hice.", ""], ["9", "Cadete", "Bueno... parece que ya no tenés que preocuparte por tu sello.", ""], ["9", "Narración", "Una risa nerviosa, corta y agotada, se escapa entre ambas mientras intentan recuperarse del susto.", ""], ["10", "Vaerath", "Necesito que salgan de ahí. El terreno sigue siendo inestable.", ""], ["10", "Cande", "¿Por dónde?", "mental"], ["10", "Vaerath", "Sigan el barranco hasta encontrar una abertura entre las rocas. Hay una pendiente que conduce hacia el valle.", ""], ["10", "Cande", "¿Vas a estar ahí?", "mental"], ["10", "Vaerath", "Por supuesto, humana.", ""], ["10", "Narración", "Con esfuerzo, avanzan por el fondo del barranco, ayudándose mutuamente hasta alcanzar la salida.", ""], ["11", "Narración", "Al salir del barranco, encontrás a Vaerath y a Caorann esperándolas en una explanada.", ""], ["11", "Cande", "Entonces... ¿qué acaba de pasar?", "mental"], ["11", "Vaerath", "Manifestaste tu sello. Has alterado la gravedad.", ""], ["11", "Cande", "Solo quería evitar que cayéramos.", "mental"], ["11", "Vaerath", "Precisamente.", ""], ["11", "Cande", "¿Por eso manifesté este poder?", "mental"], ["11", "Vaerath", "Cuando todo se derrumbaba a tu alrededor, lo único que deseabas era impedir que alguien más cayera.", ""], ["11", "Cande", "No podía perderla.", "mental"], ["11", "Vaerath", "Y tu poder respondió a esa necesidad.", ""]];
const rocks={"pc":[{"file":"rock_pc_0.webp","x":0.09868421052631579,"y":0.021253985122210415,"w":0.026913875598086126,"h":0.052072263549415514},{"file":"rock_pc_1.webp","x":0.17882775119617225,"y":0.0,"w":0.05861244019138756,"h":0.0924548352816153},{"file":"rock_pc_7.webp","x":0.8014354066985646,"y":0.0,"w":0.14413875598086123,"h":0.29543039319872477},{"file":"rock_pc_2.webp","x":0.07476076555023924,"y":0.16684378320935175,"w":0.019736842105263157,"h":0.03719447396386823},{"file":"rock_pc_11.webp","x":0.9605263157894737,"y":0.361317747077577,"w":0.038875598086124404,"h":0.07545164718384698},{"file":"rock_pc_12.webp","x":0.9677033492822966,"y":0.461211477151966,"w":0.019736842105263157,"h":0.03294367693942614},{"file":"rock_pc_17.webp","x":0.1680622009569378,"y":0.8820403825717322,"w":0.05741626794258373,"h":0.09564293304994687},{"file":"rock_pc_18.webp","x":0.2607655502392344,"y":0.953241232731137,"w":0.01854066985645933,"h":0.03506907545164718},{"file":"rock_pc_5.webp","x":0.7200956937799043,"y":0.12433581296493093,"w":0.037679425837320576,"h":0.07120085015940489},{"file":"rock_pc_3.webp","x":0.028708133971291867,"y":0.2603613177470776,"w":0.08133971291866028,"h":0.15090329436769395},{"file":"rock_pc_14.webp","x":0.9120813397129187,"y":0.4952178533475027,"w":0.016148325358851676,"h":0.031880977683315624},{"file":"rock_pc_19.webp","x":0.40251196172248804,"y":0.9553666312433581,"w":0.01854066985645933,"h":0.03719447396386823},{"file":"rock_pc_10.webp","x":0.8881578947368421,"y":0.4038257173219979,"w":0.03289473684210526,"h":0.06057385759829968},{"file":"rock_pc_9.webp","x":0.8534688995215312,"y":0.35069075451647186,"w":0.02332535885167464,"h":0.03719447396386823},{"file":"rock_pc_21.webp","x":0.5454545454545454,"y":0.8119022316684378,"w":0.18720095693779903,"h":0.18809776833156217},{"file":"rock_pc_6.webp","x":0.6309808612440191,"y":0.1944739638682253,"w":0.04485645933014354,"h":0.07332624867162593},{"file":"rock_pc_20.webp","x":0.42404306220095694,"y":0.8331562167906482,"w":0.06578947368421052,"h":0.09564293304994687},{"file":"rock_pc_4.webp","x":0.14294258373205743,"y":0.4250797024442083,"w":0.028110047846889953,"h":0.0563230605738576},{"file":"rock_pc_16.webp","x":0.30980861244019137,"y":0.7863974495217854,"w":0.03588516746411483,"h":0.05844845908607864},{"file":"rock_pc_13.webp","x":0.7583732057416268,"y":0.4527098831030818,"w":0.06220095693779904,"h":0.08289054197662062},{"file":"rock_pc_8.webp","x":0.7033492822966507,"y":0.33581296493092455,"w":0.030502392344497607,"h":0.04994686503719448},{"file":"rock_pc_15.webp","x":0.659688995215311,"y":0.35069075451647186,"w":0.016148325358851676,"h":0.028692879914984058}],"mobile":[{"file":"rock_movil_0.webp","x":0.11370882040382571,"y":0.0035885167464114833,"w":0.06269925611052073,"h":0.031698564593301434},{"file":"rock_movil_5.webp","x":0.8055260361317748,"y":0.028708133971291867,"w":0.1944739638682253,"h":0.16686602870813397},{"file":"rock_movil_1.webp","x":0.11583421891604676,"y":0.034688995215311005,"w":0.039319872476089264,"h":0.02452153110047847},{"file":"rock_movil_15.webp","x":0.8055260361317748,"y":0.8989234449760766,"w":0.1126461211477152,"h":0.050239234449760764},{"file":"rock_movil_7.webp","x":0.9319872476089267,"y":0.33672248803827753,"w":0.05419766206163656,"h":0.030502392344497607},{"file":"rock_movil_2.webp","x":0.20297555791710944,"y":0.05980861244019139,"w":0.10626992561105207,"h":0.050239234449760764},{"file":"rock_movil_4.webp","x":0.06588735387885228,"y":0.24162679425837322,"w":0.04250797024442083,"h":0.025717703349282296},{"file":"rock_movil_9.webp","x":0.9086078639744952,"y":0.4557416267942584,"w":0.04994686503719448,"h":0.035287081339712915},{"file":"rock_movil_18.webp","x":0.2879914984059511,"y":0.9533492822966507,"w":0.03400637619553666,"h":0.019736842105263157},{"file":"rock_movil_3.webp","x":0.15196599362380447,"y":0.16088516746411483,"w":0.07970244420828905,"h":0.04784688995215311},{"file":"rock_movil_6.webp","x":0.8034006376195537,"y":0.24760765550239233,"w":0.0669500531349628,"h":0.04844497607655503},{"file":"rock_movil_17.webp","x":0.3018065887353879,"y":0.9228468899521531,"w":0.03719447396386823,"h":0.0215311004784689},{"file":"rock_movil_16.webp","x":0.5536663124335813,"y":0.9366028708133971,"w":0.04357066950053135,"h":0.02452153110047847},{"file":"rock_movil_8.webp","x":0.7863974495217854,"y":0.40370813397129185,"w":0.07545164718384698,"h":0.035287081339712915},{"file":"rock_movil_12.webp","x":0.6046758767268863,"y":0.6854066985645934,"w":0.3177470775770457,"h":0.1507177033492823},{"file":"rock_movil_14.webp","x":0.46971307120085015,"y":0.8462918660287081,"w":0.08926673751328375,"h":0.05562200956937799},{"file":"rock_movil_13.webp","x":0.5154091392136025,"y":0.7978468899521531,"w":0.039319872476089264,"h":0.025119617224880382},{"file":"rock_movil_11.webp","x":0.38257173219978746,"y":0.7057416267942583,"w":0.08820403825717323,"h":0.04366028708133971},{"file":"rock_movil_10.webp","x":0.5281615302869288,"y":0.617822966507177,"w":0.04144527098831031,"h":0.025717703349282296}]};
const locations={'1':'15 de octubre · Canalización','2':'8 de noviembre · Combate','3':'12 de diciembre · Vuelo','4':'20 de enero · Magia menor','4.5':'2 de marzo · Patio de Basgiath','5A':'2 de marzo · Montañas','5B':'2 de marzo · Montañas','6':'2 de marzo · Precipicio','7':'2 de marzo · La caída','8':'2 de marzo · La manifestación','9':'2 de marzo · Fondo del barranco','10':'2 de marzo · El barranco','11':'2 de marzo · El reencuentro'};
const section=document.createElement('section');
section.id='gravedad64';section.hidden=true;section.setAttribute('aria-label','El despertar de la gravedad');
section.innerHTML=`<div class="g64-stage" aria-hidden="true"><div class="g64-world"></div><canvas class="g64-rocks"></canvas><div class="g64-vignette"></div><div class="g64-dip"></div></div>
<header class="g64-head"><small>COLEGIO DE GUERRA DE BASGIATH</small><h1>El despertar de la gravedad</h1><p class="g64-location"></p><div class="g64-meter"><i></i></div></header>
<button class="g64-audio-start" type="button" hidden>Activar sonido</button><button class="g64-motion" type="button" aria-pressed="false">Pausar ambiente</button>
<div class="g64-bottom"><div class="g64-card" aria-live="polite"><span class="g64-speaker"></span><p class="g64-line"></p></div><button class="g64-next" type="button">Continuar ›</button><p class="g64-hint">Tocá para avanzar</p></div>
<div class="g64-game" hidden><small class="g64-phase"></small><h2 class="g64-task"></h2><p class="g64-instruction"></p><div class="g64-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div><p class="g64-value"></p><button class="g64-hold" type="button"></button><p class="g64-help"></p></div>`;
document.body.append(section);
UI.ACTS[ID]='Acto IV · Lo que viene después';UI.TITLES[ID]='El despertar de la gravedad';
const $=s=>section.querySelector(s),world=$('.g64-world'),dip=$('.g64-dip'),speaker=$('.g64-speaker'),line=$('.g64-line'),next=$('.g64-next'),meter=$('.g64-meter i'),loc=$('.g64-location'),motion=$('.g64-motion'),unlockButton=$('.g64-audio-start'),bottom=$('.g64-bottom'),game=$('.g64-game'),hold=$('.g64-hold'),track=$('.g64-track'),canvas=$('.g64-rocks'),cx=canvas.getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),portrait=matchMedia('(orientation: portrait)'),wait=ms=>new Promise(r=>setTimeout(r,ms)),clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const pictures={};
for(const k of Object.keys(locations)){
 const pic=document.createElement('picture'),src=document.createElement('source'),img=document.createElement('img');
 pic.className='g64-shot';pic.dataset.key=k;src.media='(orientation: portrait)';img.alt='';img.decoding='async';pic.append(src,img);world.append(pic);pictures[k]={pic,src,img};
}
let active=false,locked=false,finished=false,token=0,index=-1,shot='',typing=0,paused=false,phase=0,held=false,raf=0,last=0,progress=0,descent=0,speed=0,releaseCount=0,releaseTime=[],impact=false,layered=false,elapsed=0,loaded={};
const audio=(()=>{
 const assets={rockfall:A+'audio/lordsonny-small-rock-break-194553.mp3?v=64.3',magic:'magic_lights.wav',wind:'mountain_wind.mp3',step0:'step0.mp3',step2:'step2.mp3',step4:'step4.mp3',wing:'wing0.mp3',breath:'assets/private/v44/audio/breath0.ogg',forest:'assets/private/v44/audio/forest0.ogg',heavy:'assets/private/v44/audio/heavy0.ogg'};
 let ctx=null,bus=null,filter=null,wet=null,analyser=null,live=false,epoch=0,timer=0,ready=false,loading=false,room='1',mental=false,voice=false,stepAt=0,lastCue='',errors=[],pendingRockfall=false;
 const buffers=new Map(), loops=new Map(), ones=new Set();
 function sync(){unlockButton.hidden=!live||Aud.ctx?.state==='running'}
 function ramp(g,v){g.cancelScheduledValues(ctx.currentTime);g.setTargetAtTime(v,ctx.currentTime,.35)}
 const levels={'1':[.10,.12],'2':[0,.02],'3':[0,.9],'4':[.10,.02],'4.5':[0,.16],'5A':[0,.37],'5B':[0,.5],'6':[0,.65],'7':[0,.95],'8':[0,.045],'9':[0,.17],'10':[0,.24],'11':[0,.23]};
 function mix(){
  if(!ctx||!bus)return;
  const v=levels[room]||levels['1'],d=voice?.28:mental?.56:.85;
  if(loops.has('magic'))ramp(loops.get('magic').g.gain,v[0]*d);
  if(loops.has('wind'))ramp(loops.get('wind').g.gain,v[1]*d);
  if(loops.has('forest'))ramp(loops.get('forest').g.gain,(['1','4.5','5A','9','10','11'].includes(room)?.16:0)*d);
  if(filter)filter.frequency.setTargetAtTime(room==='8'?480:16000,ctx.currentTime,.28);
  if(wet)ramp(wet.gain,['2','4'].includes(room)?.14:0);
 }
 function loop(k){
  if(!live||!bus||loops.has(k)||!buffers.has(k))return;
  const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buffers.get(k);s.loop=true;g.gain.value=0;s.connect(g);g.connect(bus);s.start();loops.set(k,{s,g});mix();
 }
 function one(k,v,pan=0,reverb=true,rate=1){
  if(!live||!bus||ctx.state!=='running'||document.hidden||!buffers.has(k))return;
  const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buffers.get(k);s.playbackRate.value=rate;g.gain.value=v;s.connect(g);
  let p=null;if(ctx.createStereoPanner){p=ctx.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(bus);if(reverb&&wet)p.connect(wet)}else{g.connect(bus);if(reverb&&wet)g.connect(wet)}
  const obj={s,g,p};ones.add(obj);s.onended=()=>{ones.delete(obj);try{s.disconnect();g.disconnect();p?.disconnect()}catch(_){}};s.start();
 }
 function tick(){
  if(!ready||!live||ctx.state!=='running'||document.hidden||ctx.currentTime<stepAt)return;
  if(room==='3'){one('wing',.25,0,false);stepAt=ctx.currentTime+3.8+Math.random()*2}
  else if(room==='11'){one('breath',.28,.05,false);stepAt=ctx.currentTime+5+Math.random()*3}
  else if(room==='10'){one('step2',.12,Math.random()*.6-.3);stepAt=ctx.currentTime+1.4+Math.random()*.7}
  else if(['6','7','8'].includes(room)){try{Aud.play('heartbeat',room==='8'?.12:.22)}catch(_){}stepAt=ctx.currentTime+1.5}
  else stepAt=ctx.currentTime+5;
 }
 async function load(e){
  loading=true;errors=[];
  await Promise.all(Object.entries(assets).map(async ([k,n])=>{
   try{if(!buffers.has(k)){const response=await fetch(['breath','forest','heavy','rockfall'].includes(k)?n:B+n);if(!response.ok)throw Error('HTTP '+response.status);buffers.set(k,await ctx.decodeAudioData(await response.arrayBuffer()))}
    if(live&&epoch===e&&['magic','wind','forest'].includes(k))loop(k);
    if(k==='rockfall'&&live&&epoch===e&&pendingRockfall){const cue=pendingRockfall;pendingRockfall=false;if(cue==='second'&&['6','7'].includes(room))one('rockfall',1.025,0,false,.92);else if(cue==='first'&&room==='5B')one('rockfall',.82,0,false)}
   }catch(err){if(live&&epoch===e)errors.push(k+': '+err.message)}
  }));
  if(epoch!==e)return;loading=false;ready=true;stepAt=ctx.currentTime+.5;
  if(errors.length)console.warn('[Basgiath v64] Audio:',errors);
 }
 function unlock(){
  if(!live)return;
  try{
   if(!Aud.ctx)Aud.init();if(!Aud.ctx)return;
   ctx=Aud.ctx;if(ctx.state!=='running')ctx.resume().then(sync).catch(sync);
   if(!bus){
    bus=ctx.createGain();bus.gain.value=1;analyser=ctx.createAnalyser();analyser.fftSize=512;filter=ctx.createBiquadFilter();filter.type="lowpass";filter.frequency.value=16000;bus.connect(filter);filter.connect(analyser);analyser.connect(Aud.sfxBus);
    wet=ctx.createGain();wet.gain.value=.24;
    const conv=ctx.createConvolver(),length=Math.floor(ctx.sampleRate*1.1),ir=ctx.createBuffer(2,length,ctx.sampleRate);
    for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/length,3)*.15}
    conv.buffer=ir;wet.connect(conv);conv.connect(bus);
    Aud.setWind(0);Aud.setMood('tender');Aud.setTrillaMix(null,null);
    ctx.addEventListener('statechange',sync);load(epoch);timer=setInterval(tick,700);
   }
   sync();
  }catch(e){console.warn('[Basgiath v64] audio',e);sync()}
 }
 function enter(){
  live=true;epoch++;ready=loading=false;room='1';mental=voice=false;lastCue='';pendingRockfall=false;
  for(const n of ['pointerdown','keydown','click'])document.addEventListener(n,unlock,true);
  unlockButton.onclick=unlock;if(Aud.ctx?.state==='running')unlock();else sync();
 }
 function update(k,m,dragon){
  const old=room;room=k;mental=m;mix();
  if(old!==k&&ctx){stepAt=ctx.currentTime+.3;try{Aud.setTrillaMix(k==='8'?.06:null,null);Aud.setMood(k==='3'?'free':['5B','6','7'].includes(k)?'danger':k==='8'?'mist':'tender')}catch(_){}}
  // no audible magic cue; mental dialogue is indicated only by typography
  lastCue=dragon?'dragon':'other';
 }
 function closeDoor(){one('step4',.35,0,false)}
 function finish(){if(bus&&ctx)ramp(bus.gain,0);try{Aud.setTrillaMix(0,null)}catch(_){}room='11'}
 function leave(){
  live=false;epoch++;clearInterval(timer);ready=loading=false;pendingRockfall=false;
  for(const n of ['pointerdown','keydown','click'])document.removeEventListener(n,unlock,true);
  if(ctx)ctx.removeEventListener('statechange',sync);
  for(const x of [...loops.values(),...ones]){try{x.s.stop()}catch(_){}try{x.s.disconnect();x.g.disconnect();x.p?.disconnect()}catch(_){}}
  loops.clear();ones.clear();try{wet?.disconnect();bus?.disconnect();filter?.disconnect();analyser?.disconnect()}catch(_){}
  wet=bus=filter=analyser=null;unlockButton.hidden=true;try{Aud.setTrillaMix(null,null)}catch(_){}
 }
 function status(){
  let rms=0;if(analyser){const d=new Float32Array(analyser.fftSize);analyser.getFloatTimeDomainData(d);rms=Math.sqrt(d.reduce((a,b)=>a+b*b,0)/d.length)}
  return {active:live,ready,context:Aud.ctx?.state||'not-initialized',room,loops:[...loops.keys()],loaded:[...buffers.keys()],errors,rms};
 }
 return{enter,leave,update,closeDoor,finish,status,cue(){},rockfall(){if(buffers.has('rockfall'))one('rockfall',.82,0,false);else pendingRockfall='first'},secondRockfall(){if(buffers.has('rockfall'))one('rockfall',1.025,0,false,.92);else pendingRockfall='second'},impact(){one('heavy',.42,0,false)},step(){one('step0',.12,0,false)},setVoiceActive(v){voice=!!v;mix()}};
})();

window.__basgiathGravedadAudio={status:audio.status,setVoiceActive:audio.setVoiceActive};
function sfx(k,...a){try{Aud.play(k,...a)}catch(_){}}
function pause(v){paused=v;section.classList.toggle('paused',v);motion.setAttribute('aria-pressed',String(v));motion.textContent=v?'Reanudar ambiente':'Pausar ambiente'}
motion.onclick=()=>pause(!paused);
async function ensure(k){return window.BasgiathCompat.picture(pictures[k],A+k+'_pc.webp?v=64',A+k+'_mobile.webp?v=64')}
const loadImg=n=>window.BasgiathCompat.loadImage(A+n);
async function loadLayer(mode){
 if(!loaded[mode]){
  loaded[mode]=Promise.all([loadImg('8_clean_'+mode+'.webp'),...rocks[mode].map(r=>loadImg(r.file))]).then(([base,...ims])=>({base,ims})).catch(e=>{delete loaded[mode];throw e});
 }
 return loaded[mode];
}
let renderMode='',layerData=null,layerRequest=0,layerLoading=false;
function currentMode(){return portrait.matches?'mobile':'pc'}
async function setLayer(){
 const mode=currentMode(),e=token,r=++layerRequest;layerLoading=true;
 try{
  const data=await loadLayer(mode);
  if(e!==token||r!==layerRequest||!active||shot!=='8')return false;
  renderMode=mode;layerData=data;layered=true;layerLoading=false;canvas.classList.add('visible');paint();return true;
 }catch(err){if(e===token&&r===layerRequest){layerLoading=false;console.error('[Basgiath v64] Recursos de gravedad',err)}return false}
}
function hideLayer(){layerRequest++;layered=false;layerLoading=false;layerData=null;renderMode='';canvas.classList.remove('visible');cx?.clearRect(0,0,canvas.width,canvas.height)}
function paint(){
 if(!layered||!layerData||!cx)return;
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
 const d=Math.min(devicePixelRatio||1,2,window.BasgiathCompat?.dpr2d||2);
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
 cx.setTransform(d,0,0,d,0,0);cx.clearRect(0,0,w,h);
 const {base,ims}=layerData, r=rocks[renderMode],scale=Math.max(w/base.width,h/base.height),bw=base.width*scale,bh=base.height*scale;
 const zoom=1+descent*.045,ww=bw*zoom,hh=bh*zoom,x=(w-ww)/2,y=(h-hh)/2-descent*hh*.015;
 cx.drawImage(base,x,y,ww,hh);
 // Count is computed from proportion: portrait and PC can have different numbers of rocks.
 const n=Math.floor(progress*r.length+1e-6);
 for(let j=0;j<r.length;j++){
  const o=r[j],released=j<n;
  if(released&&releaseTime[j]===undefined)releaseTime[j]=elapsed;
  let dy=0,alpha=1,ang=0;
  if(released){
   const t=Math.max(0,elapsed-releaseTime[j]);dy=(.13*t+.85*t*t)*h;alpha=clamp(1-Math.max(0,t-1.0)*1.4,0,1);ang=t*(j%2?.38:-.29);
   if(reduced.matches||paused||dy>h*1.7||alpha<=0)continue;
  }
  const rw=o.w*ww,rh=o.h*hh,rx=x+o.x*ww,ry=y+o.y*hh+dy;
  cx.save();cx.globalAlpha=alpha;cx.translate(rx+rw/2,ry+rh/2);cx.rotate(ang);cx.drawImage(ims[j],-rw/2,-rh/2,rw,rh);cx.restore();
 }
}
function stopTyping(){clearInterval(typing);typing=0}
function reveal(){stopTyping();if(lines[index])line.textContent=lines[index][2]}
function setVisible(k){
 for(const [key,p] of Object.entries(pictures))p.pic.classList.toggle('visible',key===k);
 shot=k;section.dataset.shot=k;loc.textContent=locations[k];
 if(k!=='8')hideLayer();
}
function syncAudio(k,who,flag){audio.update(k,who==='Vaerath'||flag==='mental'||flag==='thought',who==='Vaerath')}
async function show(i,transition='normal'){
 if(!active||locked||!lines[i])return;
 const e=token,[k,who,text,flag]=lines[i],change=shot!==k,prev=shot;
 locked=true;next.disabled=true;stopTyping();
 if(change){
  const direct=transition==='direct'||['5B','6','7','8','9'].includes(k);
  if(prev&&!direct){section.classList.add('cinema');dip.classList.add('dark');await wait(reduced.matches?20:620)}
  if(!active||e!==token)return;
  if(!await ensure(k)){
   if(!active||e!==token)return;
   section.classList.remove('cinema');dip.classList.remove('dark');
   speaker.textContent='Imagen no disponible';line.textContent='Comprobá los recursos de la v64 y reintentá.';
   next.textContent='Reintentar';next.onclick=()=>{next.onclick=advance;show(i,transition)};locked=false;next.disabled=false;return;
  }
  if(!active||e!==token)return;
  setVisible(k);
  if(k==='5B'){audio.rockfall()}
  if(k==='6')sfx('stone',.18);
  if(k==='7'){sfx('whoosh',.34,1)}
  if(k==='8'){section.classList.add('still');world.style.removeProperty('--fall')}
  else section.classList.remove('still');
 }
 index=i;Voces68.at("gravedad-v64",i);
 const mental=who==='Vaerath'||flag==='mental',thought=flag==='thought';
 section.classList.toggle('mental',mental);section.classList.toggle('thought',thought);
 syncAudio(k,who,flag);
 speaker.textContent=who==='Vaerath'?'Vaerath · en tu mente':thought?'Cande · pensamiento':mental?'Cande · en tu mente':who;
 line.textContent='';meter.style.width=(100*(i+1)/lines.length)+'%';
 next.textContent=flag==='release'?'Reducir el alcance ›':flag==='descend'?'Regular el descenso ›':i===lines.length-1?'Continuar ›':lines[i+1]?.[0]==='5A'&&k==='4.5'?'Ir al entrenamiento ›':lines[i+1]?.[0]==='10'&&k==='9'?'Buscar la salida ›':'Continuar ›';
 section.classList.remove('cinema','decelerating','landing');dip.classList.remove('dark');
 locked=false;next.disabled=false;
 if(reduced.matches)reveal();else{
  let count=0;const chars=Array.from(text);
  typing=setInterval(()=>{if(!active||document.hidden)return;count+=3;line.textContent=chars.slice(0,count).join('');if(count>=chars.length)reveal()},24);
 }
}
function press(e){if(!phase||locked)return;e?.preventDefault();held=true;hold.classList.add('held');if(e?.pointerId!==undefined)try{hold.setPointerCapture(e.pointerId)}catch(_){}}
function release(){held=false;hold.classList.remove('held')}
hold.addEventListener('pointerdown',press);['pointerup','pointercancel','lostpointercapture'].forEach(n=>hold.addEventListener(n,release));
hold.addEventListener('contextmenu',e=>e.preventDefault());
function key(e){
 if(!active)return;
 if(phase){if(e.code==='Space'||e.key==='Enter'){e.preventDefault();if(!e.repeat)press(e)}return}
 if(e.repeat||e.target.closest('button,input,a'))return;
 if(e.code==='Space'||e.key==='Enter'){e.preventDefault();advance()}
}
function keyup(e){if(e.code==='Space'||e.key==='Enter')release()}
function changeOrientation(){
 if(active&&shot==='8'&&layered){releaseTime=[];for(let j=0;j<Math.floor(progress*rocks[currentMode()].length+1e-6);j++)releaseTime[j]=-3;setLayer()}
}
portrait.addEventListener('change',changeOrientation);
function resize(){paint()}
function updateGame(){
 const v=phase===1?progress:descent;track.querySelector('i').style.width=(v*100)+'%';track.setAttribute('aria-valuenow',String(Math.round(v*100)));
 if(phase===1){const n=rocks[renderMode||currentMode()].length,remain=n-Math.floor(progress*n+1e-6);$('.g64-value').textContent=remain+' fragmentos por liberar · '+Math.round(progress*100)+'%'}
 else $('.g64-value').textContent='Descenso: '+Math.round(descent*100)+'% · '+(held?'Controlando la velocidad':'Descendiendo');
}
async function startGame(n){
 if(!active||locked||phase)return;
 locked=true;next.disabled=true;stopTyping();const e=token;
 if(!layered&&!await setLayer()){
  if(active&&e===token){locked=false;next.disabled=false;line.textContent='No se pudieron cargar las capas de roca. Comprobá los archivos y reintentá.'}
  return;
 }
 if(!active||e!==token)return;
 phase=n;held=false;last=0;speed=0;game.hidden=false;section.classList.add('playing');
 if(n===1){progress=0;elapsed=0;releaseCount=0;releaseTime=[]}
 $('.g64-phase').textContent='CONTROL GRAVITATORIO · '+n+' DE 2';
 $('.g64-task').textContent=n===1?'Reducir el alcance':'Descender con cuidado';
 $('.g64-instruction').textContent=n===1?'Concentrate solo en ustedes dos. Liberá las rocas de manera gradual.':'Dejá que la gravedad actúe. Moderá la velocidad para acercarte al suelo.';
 hold.textContent=n===1?'Mantener para liberar':'Mantener para frenar';
 $('.g64-help').textContent=n===1?'Mantené presionado o usá Espacio. Soltá para hacer una pausa.':'Soltá para descender. Mantené presionado o usá Espacio para frenar.';
 track.setAttribute('aria-label',n===1?'Rocas liberadas':'Descenso');
 locked=false;updateGame();hold.focus({preventScroll:true});raf=requestAnimationFrame(frame);
}
function frame(t){try{frame685(t)}catch(err){cancelAnimationFrame(raf);window.BasgiathCompat.error('Error gráfico en la escena',err,17)}}
function frame685(t){
 if(!active||!phase)return;
 let dt=last?Math.min(.05,(t-last)/1000):0;last=t;
 if(document.hidden||layerLoading){release();dt=0}
 elapsed+=dt;
 if(phase===1){
  if(held)progress=clamp(progress+dt/8,0,1);
  const n=Math.floor(progress*rocks[renderMode||currentMode()].length+1e-6);
  if(n>releaseCount){releaseCount=n;sfx('stone',.035)}
  updateGame();paint();
  if(progress>=1){completeGame(1);return}
 }else{
  const goal=held?.075:.23;
  speed+=(goal-speed)*(1-Math.exp(-dt*2));
  descent=clamp(descent+speed*dt,0,1);updateGame();paint();
  if(descent>=1){completeGame(2);return}
 }
 raf=requestAnimationFrame(frame);
}
async function completeGame(n){
 if(!phase||locked)return;
 locked=true;phase=0;release();cancelAnimationFrame(raf);hold.blur();game.hidden=true;section.classList.remove('playing');section.classList.add('cinema');const e=token;
 if(n===1){
  const start=performance.now(),initial=elapsed;
  await new Promise(resolve=>{
   const end=t=>{if(!active||e!==token){resolve();return}elapsed=initial+(t-start)/1000;paint();if(t-start>=1250||reduced.matches||paused)resolve();else raf=requestAnimationFrame(end)};
   raf=requestAnimationFrame(end);
  });
 }else{
  section.classList.add('landing');dip.classList.add('dark');await wait(reduced.matches?30:470);
  if(!active||e!==token)return;
  sfx('hit',.40);audio.impact();if(!reduced.matches&&navigator.vibrate)navigator.vibrate(90);
  await wait(reduced.matches?30:650);
 }
 if(!active||e!==token)return;
 locked=false;await show(index+1,'direct');
}
async function cinematic(flag){
 const e=token;locked=true;stopTyping();section.classList.add('cinema');
 if(flag==='accident'){
  // No black fade: same angle, directly to the fracture.
  await wait(reduced.matches?30:160);
 }else if(flag==='fall'){
  // Fracture begins before the cut, using the original rock MP3 only.
  audio.secondRockfall();await wait(reduced.matches?30:240);
 }else if(flag==='manifest'){
  section.classList.add('decelerating');audio.update('8',false,false);
  sfx('heartbeat',.24);await wait(reduced.matches?30:850);
 }
 if(!active||e!==token)return;
 locked=false;await show(index+1,'direct');
}
async function finish(){
 if(!active||locked||finished)return;
 locked=true;stopTyping();section.classList.add('ending');next.disabled=true;const e=token;
 await wait(1200);if(!active||e!==token)return;
 audio.finish();dip.classList.add('dark');await wait(reduced.matches?30:1100);
 if(!active||e!==token)return;finished=true;
 // v65: conectar exclusivamente el cierre ya aprobado con la nueva escena.
 await wait(450);if(active&&e===token&&Flow.cur()===ID)Flow.go(18,'black');
}
function advance(){
 if(!active||locked||phase||finished)return;
 if(typing){reveal();return}
 if(index===lines.length-1){finish();return}
 const flag=lines[index][3];
 if(flag==='release'||flag==='descend'){startGame(flag==='release'?1:2);return}
 if(['accident','fall','manifest'].includes(flag)){cinematic(flag);return}
 show(index+1);
}
next.onclick=advance;
function enter(){
 if(active)leave();
 active=true;token++;index=-1;shot='';phase=0;progress=descent=elapsed=0;releaseTime=[];locked=finished=false;
 section.hidden=false;section.className='';section.removeAttribute('data-shot');game.hidden=true;dip.classList.add('dark');
 next.onclick=advance;next.disabled=false;for(const p of Object.values(pictures))p.pic.classList.remove('visible');
 pause(reduced.matches);audio.enter();show(0);
 // Prefetch the visual sequence; especially 5B and 7/8 for direct cuts.
 if(!window.BasgiathCompat?.low)for(const k of Object.keys(pictures))ensure(k);
 loadLayer(currentMode()).catch(()=>{});
 window.addEventListener('keydown',key);window.addEventListener('keyup',keyup);window.addEventListener('blur',release);window.addEventListener('resize',resize);document.addEventListener('visibilitychange',release);
}
function leave(){
 token++;active=false;locked=false;phase=0;release();cancelAnimationFrame(raf);stopTyping();hideLayer();for(const k of Object.keys(loaded))delete loaded[k];canvas.width=1;canvas.height=1;audio.leave();section.hidden=true;window.BasgiathCompat.releasePictures(pictures);
 window.removeEventListener('keydown',key);window.removeEventListener('keyup',keyup);window.removeEventListener('blur',release);window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',release);
}
E.Scenes[ID]={canvas:false,enter,leave};
window.__basgiathGravedad={status:()=>({active,shot,index,phase,progress,descent,held,finished,locked,layered,renderMode,releaseCount,audio:audio.status()})};
})();
