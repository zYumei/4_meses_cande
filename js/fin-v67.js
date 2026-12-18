/* Basgiath v67 — cierre del primer año; módulo separado. */
(()=>{
'use strict';
const ID=21, ROOT='assets/regreso/v67/', N=window.BASGIATH67_NODES;
const mq=matchMedia('(orientation: portrait)'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
const mode=()=>mq.matches?'movil':'pc';
const el=document.createElement('section');el.id='fin67';el.hidden=true;
el.setAttribute('aria-label','Fin del primer año');
el.innerHTML=`<div class="f67-world"><img class="f67-bg" alt="" draggable="false"><img class="f67-bg" alt="" draggable="false"><div class="f67-shade"></div></div>
<header class="f67-head"><small>COLEGIO DE GUERRA DE BASGIATH</small><h1></h1><p></p><div class="f67-progress" role="progressbar" aria-label="Progreso del capítulo" aria-valuemin="0" aria-valuemax="100"><i></i></div></header>
<button class="f67-unlock" type="button" hidden>Activar sonido</button>
<div class="f67-panel"><div class="f67-card" aria-live="polite" aria-atomic="true"><small></small><p></p></div><div class="f67-actions"><button type="button" class="f67-next">Continuar ›</button></div></div>
<div class="f67-award" hidden><img src="${ROOT}insignia.png" alt="Dos estrellas plateadas de cuatro puntas"><span>Segundo año</span></div>
<div class="f67-end" hidden><div><small>COLEGIO DE GUERRA DE BASGIATH</small><img src="${ROOT}insignia.png" alt=""><h2>FIN DEL PRIMER AÑO</h2><div class="f67-rule" aria-hidden="true">✦</div></div></div>
<div class="f67-error" role="alert" hidden><p></p><button type="button">Reintentar</button></div>`;
document.body.append(el);
const $=q=>el.querySelector(q), bg=[...el.querySelectorAll('.f67-bg')], panel=$('.f67-panel'), card=$('.f67-card'), who=$('.f67-card small'), line=$('.f67-card p'), next=$('.f67-next'), unlock=$('.f67-unlock'), award=$('.f67-award'), end=$('.f67-end'), err=$('.f67-error');
const shots=[...new Set(N.map(n=>n.shot))], index=s=>shots.indexOf(s);
const chapter=s=>index(s)<=5?['Los Juegos de Guerra','Meses después · Las montañas de Basgiath']:index(s)<=8?['La ceremonia','Colegio de Guerra de Basgiath · Verano']:s==='9'?['El comienzo de una nueva etapa','Patio principal']:s==='10'?['Segundo año','Planta de dormitorios']:['Una respuesta pendiente','Habitación 204'];
let active=false,serial=0,at=0,requested=0,front=0,shot='',busy=false,finished=false,typing=0,full='',lastMode='',finishStarted=false,timers=new Set(),cache=new Map(),currentMusic=null,currentAmb=null,clips=new Set(),soundReady=false,audioStarting=false,fxPlayed=new Set(),shotFxPlayed=new Set(),lastMusic='',lastAmb='';
function later(fn,ms){const t=setTimeout(()=>{timers.delete(t);fn()},ms);timers.add(t);return t}
function wait(ms){return new Promise(r=>later(r,ms))}
function clearTimers(){for(const t of timers)clearTimeout(t);timers.clear()}
function path(s,m=mode()){return ROOT+s+'-'+m+'.webp'}
function preload(s,m=mode()){
 const url=path(s,m);if(cache.has(url))return cache.get(url);
 const promise=window.BasgiathCompat.loadImage(url).then(()=>url);promise.catch(()=>{if(cache.get(url)===promise)cache.delete(url)});
 cache.set(url,promise);return promise;
}
function prefetch(){for(const s of shots.slice(index(shot)+1,index(shot)+3))preload(s).catch(()=>{});}
function stopTyping(){if(typing)clearInterval(typing);typing=0}
function reveal(){stopTyping();line.textContent=full}
const previous='assets/regreso/';
const A={
 war:ROOT+'audio/war.mp3',graduation:ROOT+'audio/graduation.mp3',newyear:ROOT+'audio/newyear.mp3',romance:ROOT+'audio/romance.mp3',
 crowd:ROOT+'audio/crowd.mp3',room:ROOT+'audio/room.mp3',cheers:ROOT+'audio/cheers.mp3',collapse:ROOT+'audio/collapse.mp3',rocks:ROOT+'audio/rocks.mp3',writing:ROOT+'audio/writing.mp3',
 wind:'assets/private/v461/sfx/flightwind0.ogg', mountain:previous+'v612/audio/mountain_wind.mp3',wing:previous+'v612/audio/wing0.mp3',roar:previous+'v612/audio/roar2.mp3',
 step:previous+'v612/audio/step2.mp3',door:previous+'v62/door.mp3',paper:previous+'v66/foley/paper-out.wav',bond:previous+'v612/audio/bond_resonance.mp3'
};
const vol={war:.23,graduation:.22,newyear:.22,romance:.25,wind:.11,mountain:.075,crowd:.14,room:.10,cheers:.24,collapse:.43,rocks:.32,wing:.23,roar:.21,step:.15,door:.18,paper:.22,bond:.18,writing:.26};
function musicEnabled(){return !document.querySelector('#mu')?.classList.contains('off')}
function level(c,target,tc=.24){if(!c||!Aud.ctx)return;const t=Aud.ctx.currentTime;c.g.gain.cancelScheduledValues(t);c.g.gain.setTargetAtTime(target,t,tc)}
function dispose(c){if(!c)return;clips.delete(c);try{c.a.pause();c.a.removeAttribute('src');c.a.load();c.source.disconnect();c.g.disconnect()}catch(_){}}
function fade(c,ms=450){if(!c||c.fading||!clips.has(c))return;c.fading=true;level(c,0,Math.max(.04,ms/1000/4));later(()=>dispose(c),ms)}
function play(key,kind='fx',duration=0){
 if(!active||!soundReady||!A[key])return null;
 try{
  const a=new Audio();a.preload='auto';a.src=A[key];a.loop=kind!=='fx';a.playsInline=true;
  const ctx=Aud.ctx,source=ctx.createMediaElementSource(a),g=ctx.createGain();g.gain.value=0;
  source.connect(g);g.connect(kind==='music'?Aud.masterBus:Aud.sfxBus);
  const c={key,kind,a,source,g};clips.add(c);a.onended=()=>dispose(c);
  a.play().then(()=>{if(!clips.has(c)||c.fading)return;level(c,kind==='music'&&!musicEnabled()?0:vol[key]||.15,kind==='fx'?.025:.30)}).catch(()=>{const live=clips.has(c)&&!c.fading;dispose(c);if(active&&live){unlock.hidden=false;soundReady=false}});
  if(duration)later(()=>fade(c,220),duration);
  return c;
 }catch(e){console.warn('[v67 audio]',e);unlock.hidden=false;return null}
}
function switchMusic(k){if(!soundReady)return;if(currentMusic?.key===k&&clips.has(currentMusic))return;const old=currentMusic;currentMusic=play(k,'music');if(old)fade(old,1300)}
function switchAmb(k){if(!soundReady)return;if((currentAmb?.key||'')===k&&(!k||clips.has(currentAmb)))return;const old=currentAmb;currentAmb=k?play(k,'amb'):null;if(old)fade(old,800)}
function mixFor(s){
 const i=index(s);
 lastMusic=i<=5?'war':i<=8?'graduation':i<=11?'newyear':'romance';
 // no crowd noise underneath the commander's speech
 lastAmb=i<=3?'wind':s==='5A'||s==='5B'?'mountain':s==='6'?'mountain':s==='7'?'crowd':s==='8'?'':s==='9'?'crowd':s==='10'?'': 'room';
 if(s==='12'||s==='13')lastMusic='romance';
 switchMusic(lastMusic);switchAmb(lastAmb);
}
async function sound(){
 if(!active||audioStarting)return;audioStarting=true;const e=serial;
 try{if(!Aud.ctx)Aud.init();await Aud.ctx.resume();if(!active||e!==serial)return;
  if(Aud.ctx.state!=='running')throw Error('Audio no disponible');
  soundReady=true;unlock.hidden=true;Aud.setTrillaMix(0,null);Aud.setWind(0);
  mixFor(shot||N[at].shot);
  shotFX(shot||N[at].shot);if(!fxPlayed.has(at))nodeFX(N[at],at);
 }catch(_){if(active)unlock.hidden=false}finally{audioStarting=false}
}
function one(key,duration){return play(key,'fx',duration)}
function nodeFX(n,i){
 if(!soundReady||fxPlayed.has(i)||finished)return;
 fxPlayed.add(i);if(n.fx){one(n.fx,n.fx==='rocks'?4300:n.fx==='cheers'?8000:n.fx==='collapse'?9000:0);if(n.fx==='rocks')one('bond',1800)}
}
function shotFX(s){
 if(!soundReady||shotFxPlayed.has(s))return;shotFxPlayed.add(s);
 if(s==='1'||s==='2'||s==='4')one('wing',2300);
 if(s==='3'){one('wing',2500);later(()=>{if(active&&shot==='3')one('roar',2200)},470)}
 if(s==='6'||s==='10')one('step',1600);
}
function stopAudio(){
 for(const c of [...clips])dispose(c);
 currentMusic=currentAmb=null;lastMusic=lastAmb='';soundReady=false;audioStarting=false;
 try{Aud.setTrillaMix(null,null);Aud.setWind(0)}catch(_){}
}
function musicToggle(){if(!active)return;for(const c of clips)if(c.kind==='music')level(c,c===currentMusic&&musicEnabled()?vol[c.key]:0,.18)}
function visibility(){if(!active)return;for(const c of clips){if(document.hidden)c.a.pause();else if(!finished||c.kind==='music')c.a.play().catch(()=>{})}}
function renderNode(){
 const n=N[at], [title,loc]=chapter(n.shot);
 el.dataset.shot=n.shot;$('.f67-head h1').textContent=title;$('.f67-head p').textContent=loc;
 $('.f67-progress i').style.width=(100*at/(N.length-1))+'%';$('.f67-progress').setAttribute('aria-valuenow',Math.round(100*at/(N.length-1)));
 award.hidden=!n.award;err.hidden=true;stopTyping();nodeFX(n,at);
 if(n.final){beginFinal();return}
 Voces68.at("fin-v67-data",at,{dedupe:true});panel.hidden=false;who.textContent=n.who;full=n.text;line.textContent='';next.textContent=n.label? n.label+' ›':'Continuar ›';next.disabled=false;
 if(reduced.matches){reveal()}else{let j=0;const chars=Array.from(full);typing=setInterval(()=>{if(document.hidden)return;j+=3;line.textContent=chars.slice(0,j).join('');if(j>=chars.length)reveal()},18)}
}
function fail(e){if(!active)return;busy=false;err.hidden=false;err.querySelector('p').textContent='No se pudo preparar la escena. '+e.message;console.error('[v67]',e)}
async function show(i,force=false){
 if(!active||i>=N.length||i<0)return;
 const e=serial,n=N[i],m=mode(),changed=n.shot!==shot;
 requested=i;busy=true;next.disabled=true;stopTyping();
 try{
  if(changed||force||lastMode!==m){
   const url=await preload(n.shot,m);if(!active||e!==serial)return;
   const target=shot?1-front:front;const img=bg[target];
   img.classList.remove('f67-on','f67-motion');img.src=url;img.alt=n.shot==='13'?'La mano derecha de Cande termina de escribir: Para mi amor: Lo conseguí.':n.shot==='12'?'En el escritorio, la carta conservada y un pergamino vacío preparado para responder.':'';
   try{await img.decode()}catch(_){if(!img.complete||!img.naturalWidth)throw Error('Imagen no decodificable')}
   if(!active||e!==serial)return;
   void img.offsetWidth;img.classList.add('f67-on');if(!reduced.matches&&['1','2','3','4','5A','5B','7','11','13'].includes(n.shot))img.classList.add('f67-motion');
   if(target!==front)bg[front].classList.remove('f67-on','f67-motion');front=target;shot=n.shot;lastMode=m;
   if(changed){for(const c of [...clips])if(c.kind==='fx'&&!(c.key==='cheers'&&shot==='9'))fade(c,220);mixFor(shot);shotFX(shot)}prefetch();
  }
  at=i;renderNode();busy=false;if(mode()!==lastMode&&!finished&&!finishStarted)void show(at,true);
 }catch(error){if(active&&e===serial)fail(error)}
}
function advance(){if(!active||busy||finishStarted||finished)return;if(!soundReady)void sound();if(typing){reveal();return}void show(at+1)}
function key(e){if(!active||e.repeat||e.target.closest('button,input,a'))return;if(e.key==='Enter'||e.code==='Space'){e.preventDefault();advance()}}
function rotate(){if(!active||finished||mode()===lastMode||busy)return;void show(at,true)}
async function beginFinal(){
 if(finishStarted)return;finishStarted=true;panel.hidden=true;award.hidden=true;el.classList.add('f67-writing');unlock.hidden=true;
 Voces68.say(["s21_0623", "s21_0624"]);const e=serial;one('writing',reduced.matches?2000:6300);
 await wait(reduced.matches?2400:7500);if(!active||e!==serial)return;
 end.hidden=false;el.classList.add('f67-ended');document.body.classList.add('basgiath67-ended');finished=true;
 try{sessionStorage.setItem('basgiath.v67.finished','1')}catch(_){}
 window.dispatchEvent(new CustomEvent('basgiath:primer-anio-completo'));
 if(currentAmb){fade(currentAmb,1500);currentAmb=null}
 later(()=>{if(currentMusic){fade(currentMusic,4000);currentMusic=null}},reduced.matches?1800:12500);
}
async function enter(){
 if(active)leave();active=true;serial++;at=0;front=0;shot='';lastMode='';busy=false;finished=false;finishStarted=false;fxPlayed.clear();shotFxPlayed.clear();
 el.hidden=false;el.classList.remove('f67-writing','f67-ended');document.body.classList.remove('basgiath67-ended');end.hidden=true;award.hidden=true;err.hidden=true;panel.hidden=false;who.textContent='Basgiath';line.textContent='Preparando el capítulo…';next.disabled=true;
 bg.forEach(x=>x.classList.remove('f67-on','f67-motion'));unlock.hidden=Aud.ctx?.state==='running';
 window.addEventListener('keydown',key);window.addEventListener('resize',rotate);document.addEventListener('visibilitychange',visibility);document.querySelector('#mu')?.addEventListener('click',musicToggle);
 if(Aud.ctx?.state==='running')void sound();await show(0);
}
function leave(){active=false;serial++;stopTyping();clearTimers();stopAudio();el.hidden=true;cache.clear();for(const im of bg)im.removeAttribute('src');end.hidden=true;document.body.classList.remove('basgiath67-ended');window.removeEventListener('keydown',key);window.removeEventListener('resize',rotate);document.removeEventListener('visibilitychange',visibility);document.querySelector('#mu')?.removeEventListener('click',musicToggle);busy=false;finished=false;finishStarted=false}
next.onclick=advance;unlock.onclick=()=>void sound();err.querySelector('button').onclick=()=>void show(requested,true);
E.Scenes[ID]={canvas:false,enter,leave};UI.ACTS[ID]='Acto IV · Lo que viene después';UI.TITLES[ID]='Fin del primer año';
window.addEventListener('basgiath:escena7-completa',()=>{if(Flow.cur()!==19)return;const go=()=>{if(Flow.cur()===19&&!Flow.go(ID,'black'))setTimeout(go,100)};go()});
window.__basgiath67={status:()=>({active,at,total:N.length,shot,mode:mode(),busy,finished,finishStarted,soundReady,music:currentMusic?.key||null,ambient:currentAmb?.key||null,playing:[...clips].map(c=>({key:c.key,paused:c.a.paused})),fx:[...fxPlayed]}),nodes:N.map(n=>({...n}))};
})();
