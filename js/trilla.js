
/* Basgiath v44 — scene 7 and 8 in one continuous forest. */
(()=>{
'use strict';
const $=id=>document.getElementById(id),root=$('trillaUI'),status=$('tStatus'),choices=$('tChoices'),joy=$('tJoy'),thumb=$('tThumb'),look=$('tLook'),run=$('tRun'),retry=$('tRetry'),end=$('tEnd'),interact=$('tInteract');
let loadingWatch=0,active=false,token=0,world=null,api=null,state=null,last=0,mode='load',finalAge=0,lastProfile=null,keys=new Set(),stick={x:0,y:0},lookDelta={x:0,y:0},lookId=null,lookLast=null,joyId=null,running=false,step=0,ambient=0,lastPhase=0,lastLine='',lastOptions='',sent=false;
const cap=(x,a,b)=>Math.max(a,Math.min(b,x));
function audio(n,...a){try{Aud.play(n,...a)}catch(_){}}
function resetInput(){keys.clear();stick.x=stick.y=0;lookDelta.x=lookDelta.y=0;lookId=null;joyId=null;running=false;thumb.style.transform='translate(-50%,-50%)';}
function lookMode(){return moveMode()||(mode==='play'&&state?.phase===7&&state?.seatValidated&&state.elapsed>=73);}
function moveMode(){return mode==='play'&&(state?.phase===2||state?.phase===4);}
function setMode(m,msg=''){mode=m;root.dataset.mode=m;if(m==='error'||m==='load'){const fade=$('tSceneFade');if(fade)fade.style.opacity='0';root.dataset.contact='false';root.dataset.choosing='false';}status.textContent=msg;retry.hidden=m!=='error';end.hidden=m!=='end';root.querySelector('.tDialogue').hidden=m==='load';}
function hud(){
 const opts=api.options(state),d=api.dialogue(state),k=d.join('|'),o=opts.map(x=>x[0]).join(',');
 if(lastLine!==k&&!world?.voiceTiming?.()?.busy){lastLine=k;world?.voice?.(d[0],d[1]);$('tSpeaker').textContent=d[0];$('tLine').textContent=d[1]?'«'+d[1]+'»':'';root.querySelector('.tDialogue').hidden=!d[1];}
 if(lastLine===k&&d[1]){const display=world?.subtitle?.(d[0],d[1])||d[1],txt='«'+display+'»';if($('tLine').textContent!==txt)$('tLine').textContent=txt;}
 if(o!==lastOptions){lastOptions=o;choices.replaceChildren();for(const [id,txt] of opts){let b=document.createElement('button');b.textContent=txt;b.onclick=()=>{if(!world?.voiceTiming?.()?.busy&&api.choose(state,id)){audio('ding');hud();}};choices.appendChild(b);}}
 choices.hidden=!opts.length;root.dataset.choosing=String(!!opts.length);for(const b of choices.children)b.disabled=!!world?.voiceTiming?.()?.busy;
 root.dataset.explore=String(moveMode());root.dataset.flight=String(state.phase===7&&state.seatValidated&&state.elapsed>=73);
 root.dataset.contact=String(state.trust==='hand'&&((state.phase===6&&state.elapsed>=34&&state.elapsed<48)||(state.phase===7&&state.elapsed<2)));
 interact.hidden=!(api.canInspect(state)&&mode==='play');interact.disabled=!!world?.voiceTiming?.()?.busy;interact.textContent='Examinar huellas';
 $('tPhase').textContent=api.PHASES[state.phase];$('tProgress').style.width=((state.phase-1)/7*100+Math.min(1,state.elapsed/[1,33,75,40,75,50,48,115][state.phase])*100/7)+'%';
 $('tHint').textContent=moveMode()?api.hint(state):'';
 $('tBondFlash').classList.toggle('pulse',state.phase===7&&state.elapsed>5.8&&state.elapsed<8.5);
}
async function load(){
 const mark=++token;clearTimeout(loadingWatch);const arm=()=>{clearTimeout(loadingWatch);loadingWatch=setTimeout(()=>{if(active&&mark===token){++token;const loader=$('tLoad49');if(loader)loader.hidden=true;const err=new Error('No llegaron recursos nuevos en 90 segundos.');setMode('error','La carga del valle se interrumpió.');window.BasgiathCompat?.error('La Trilla no terminó de cargar',err,7)}},90000)};arm();resetInput();const loader=$('tLoad49'),loadText=$('tLoad49Text'),loadBar=$('tLoad49Progress');if(loader){loader.hidden=false;loader.classList.remove('reveal');loadText.textContent='Preparando el valle…';loadBar.removeAttribute('value');}const cert=$('tCertificate');if(cert)cert.hidden=true;finalAge=0;lastProfile=null;$('tFinalFade52').style.opacity='0';setMode('load','Preparando el valle de la Trilla…');lastOptions=lastLine='';choices.replaceChildren();choices.hidden=true;
 try{
  api=await import('./trilla-state.mjs?v=6860');const renderer=await import('./trilla3d.mjs?v=6860');
  if(renderer.BASGIATH_BUILD59!=='59-dark-rock-02')throw new Error('Se cargó un renderer anterior. Abrí el servidor de v59.1 en el puerto 8061.');console.info('[Basgiath v59.1] build 59-dark-rock-02');
  const instance=await renderer.createTrilla((msg,p)=>{if(active&&mark===token){arm();status.textContent=msg;if(loadText)loadText.textContent=msg+(p?.total?` · ${Math.floor(100*p.done/p.total)} % · ${p.done}/${p.total} recursos`: '');if(loadBar&&p?.total){loadBar.max=p.total;loadBar.value=p.done;}}});
  if(!active||mark!==token){instance.dispose();return;}clearTimeout(loadingWatch);
  world=instance;state=api.initial();if(typeof location!=='undefined'&&/test-trilla-v(?:44|56|57|58|59)\.html$/.test(location.pathname)&&new URLSearchParams(location.search).has('debug445'))globalThis.__basgiath59=globalThis.__basgiath57=globalThis.__basgiath56=globalThis.__basgiath55=globalThis.__basgiath54=globalThis.__basgiath53=globalThis.__basgiath52=globalThis.__basgiath51=globalThis.__basgiath50=globalThis.__basgiath49=globalThis.__basgiath48=globalThis.__basgiath47=globalThis.__basgiath462=globalThis.__basgiath461=globalThis.__basgiath46={snapshot:()=>({state:{...state},...world?.debugSnapshot?.()}),diagnostics:world.diagnostics,performance52:()=>world?.performance52?.()||lastProfile,performance53:()=>world?.performance53?.()||lastProfile,performance54:()=>world?.performance53?.()||lastProfile,performance55:()=>world?.performance53?.()||lastProfile,performance56:()=>world?.performance53?.()||lastProfile,downloadPerformance55:()=>{const data=world?.performance53?.()||lastProfile;if(!data)throw new Error('Todavía no hay mediciones.');const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='rendimiento_v59.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}, ...(new URLSearchParams(location.search).has('manual46')?{step:(dt=.1,render=false)=>{if(mode!=='play')return state.elapsed;api.advance(state,dt,{},world.moveAllowed);world.update(dt,state,render);hud();return state.elapsed;},choose:id=>api.choose(state,id),options:()=>api.options(state),render:()=>world.update(0,state,true)}:{})};if(globalThis.__basgiath55){globalThis.__basgiath59.downloadPerformance59=globalThis.__basgiath57.downloadPerformance57=globalThis.__basgiath56.downloadPerformance56=globalThis.__basgiath55.downloadPerformance53=globalThis.__basgiath55.downloadPerformance54=globalThis.__basgiath55.downloadPerformance55;}if(typeof location!=='undefined'&&/test-trilla-v(?:44|56|57|58|59)\.html$/.test(location.pathname)&&new URLSearchParams(location.search).has('encounter'))Object.assign(state,{phase:5,x:4,z:-105,yaw:0,elapsed:0,total:0});lastPhase=0;step=0;ambient=0;sent=false;world.show();world.update(0,state);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));if(!active||mark!==token)return;
  if(loader){loader.classList.add('reveal');await new Promise(r=>setTimeout(r,650));if(!active||mark!==token)return;loader.hidden=true;}
  // Only now the first subtitle and voice may start, after the visible reveal.
  last=performance.now();setMode('play');hud();
 }catch(e){console.error('[Basgiath v56][LOAD]',e);if(loader)loader.hidden=true;if(active&&mark===token){if(world){try{world.dispose()}catch(_){}world=null;}setMode('error','Error 3D: '+String(e?.message||e).slice(0,350));$('tSpeaker').textContent='La Trilla';$('tLine').textContent='No se pudo cargar el valle.';window.BasgiathCompat?.error('No se pudo cargar la Trilla',e,7);}}finally{if(mark===token)clearTimeout(loadingWatch)}
}
function enter(){active=true;root.hidden=false;UI.hideNext();UI.hideSkip();UI.hideQuote();UI.prompt('');UI.hold('',false);UI.acts(null);load();}
function leave(){active=false;token++;clearTimeout(loadingWatch);root.hidden=true;resetInput();if(document.pointerLockElement===look)document.exitPointerLock();if(world){world.dispose();world=null;}}
function phaseEvent(p){
 resetInput();lastPhase=p;if(p!==2&&p!==4&&document.pointerLockElement===look)document.exitPointerLock();
 try{Aud.setWind(.015,320);Aud.setMood(p===3?'danger':p>=5?'impact':'major')}catch(_){}
 if(p===3)audio('heartbeat',.27);
}
function update(){
 if(active&&mode==='finalFade'){
  const now=performance.now(),dt=Math.max(0,Math.min(.1,(now-last)/1000));last=now;if(document.hidden||Flow.busy())return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,duration=reduced?.2:3;
  const flightDt=Math.max(0,Math.min(dt,duration-finalAge));
  // Advance both clocks until the blackout is complete.
  if(world&&flightDt>0){state.total+=flightDt;state.elapsed+=flightDt;state.timelineRate=1;try{world.update(flightDt,state);}catch(err){console.error('[Basgiath v56][FINAL]',err);finalAge=duration;}}
  finalAge+=dt;$('tFinalFade52').style.opacity=String(Math.min(1,finalAge/duration));
  if(world&&finalAge>=duration){$('tFinalFade52').style.opacity='1';lastProfile=world.performance53?.();try{world.dispose();}catch(err){console.error(err);}world=null;}
  if(finalAge>=duration+.4){const cert=$('tCertificate');setMode('end','');cert.hidden=false;audio('chime');}
  return;
 }
 if(typeof location!=='undefined'&&/test-trilla-v(?:44|56|57|58|59)\.html$/.test(location.pathname)&&new URLSearchParams(location.search).has('manual46'))return;
 if(!active||!world||mode!=='play')return;
 const now=performance.now(),dt=Math.min(.10,Math.max(0,(now-last)/1000));last=now;if(document.hidden||Flow.busy())return;
 const moving=moveMode();
 let forward=(keys.has('w')||keys.has('arrowup')?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0)-stick.y;
 let right=(keys.has('d')?1:0)-(keys.has('a')?1:0)+stick.x;
 const turn=(keys.has('arrowright')?1:0)-(keys.has('arrowleft')?1:0);
 api.advanceVoiced(state,dt,{forward,right,run:running||keys.has('shift'),lookX:moving?(lookDelta.x+turn*dt*1.1):0,lookY:moving?lookDelta.y:0},world.moveAllowed,world.voiceTiming?.());
 if(!moving&&lookMode()){state.flightYaw=cap((state.flightYaw||0)*Math.exp(-dt*.38)+lookDelta.x+turn*dt*.6,-.48,.48);state.flightPitch=cap((state.flightPitch||0)*Math.exp(-dt*.38)+lookDelta.y,-.28,.23);}
 lookDelta.x=lookDelta.y=0;
 if(state.phase!==lastPhase)phaseEvent(state.phase);
 if(state.phase===3&&state.total>=ambient){ambient=state.total+5.5;audio('heartbeat',.27);}
 if(state.contactReached&&!state.contactHeartbeat){state.contactHeartbeat=true;} // contact heartbeat belongs to the ducked valley bus
 if(state.events.includes('bond')){try{Aud.setMood('tender')}catch(_){}}
 try{world.update(dt,state);}catch(err){console.error(err);setMode('error','Error de renderizado: '+String(err?.message||err));window.BasgiathCompat?.error('Error gráfico en la Trilla',err,7);return;}
 hud();
 if(state.done){world.voice?.('','');root.dataset.explore='false';root.dataset.flight='false';root.dataset.contact='false';root.dataset.choosing='false';interact.hidden=true;choices.hidden=true;finalAge=0;setMode('finalFade');$('tProgress').style.width='100%';if(document.pointerLockElement===look)document.exitPointerLock();}
}
function draw(x){x.setTransform(1,0,0,1,0,0);x.fillStyle='#161c16';x.fillRect(0,0,E.W,E.H);}
function kd(e){if(!active)return;const k=e.key.toLowerCase();if(['w','a','s','d','shift','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){if(lookMode())e.preventDefault();keys.add(k);}if(k==='e'&&api&&state&&mode==='play'){if(!world?.voiceTiming?.()?.busy&&api.observe(state)){audio('step',.12,500);hud();}else {const o=api.options(state);if(o.length)choices.querySelector('button')?.focus();}}if(/^[123]$/.test(k)&&api&&state&&mode==='play'){const o=api.options(state)[Number(k)-1];if(o&&!world?.voiceTiming?.()?.busy)api.choose(state,o[0]);}}
function ku(e){keys.delete(e.key.toLowerCase())}
function moveJoy(e){const r=joy.getBoundingClientRect(),dx=(e.clientX-r.left-r.width/2)/(r.width*.42),dy=(e.clientY-r.top-r.height/2)/(r.height*.42),l=Math.max(1,Math.hypot(dx,dy));stick.x=dx/l;stick.y=dy/l;thumb.style.transform=`translate(calc(-50% + ${stick.x*r.width*.31}px),calc(-50% + ${stick.y*r.height*.31}px))`;}
joy.addEventListener('pointerdown',e=>{if(!moveMode())return;e.preventDefault();joyId=e.pointerId;joy.setPointerCapture(e.pointerId);moveJoy(e);});
joy.addEventListener('pointermove',e=>{if(joyId===e.pointerId)moveJoy(e)});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])joy.addEventListener(ev,e=>{if(e.pointerId===joyId){joyId=null;stick.x=stick.y=0;thumb.style.transform='translate(-50%,-50%)'}});
look.addEventListener('pointerdown',e=>{if(!lookMode())return;if(e.pointerType==='mouse'&&look.requestPointerLock){try{const p=look.requestPointerLock();p?.catch?.(()=>{});}catch(_){}}
 lookId=e.pointerId;lookLast=[e.clientX,e.clientY];try{look.setPointerCapture(e.pointerId)}catch(_){};});
look.addEventListener('pointermove',e=>{if(!lookMode()||document.pointerLockElement===look||lookId!==e.pointerId||!lookLast)return;lookDelta.x+=(e.clientX-lookLast[0])*.004;lookDelta.y-=(e.clientY-lookLast[1])*.0035;lookLast=[e.clientX,e.clientY]});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])look.addEventListener(ev,()=>{lookId=null;lookLast=null});
document.addEventListener('mousemove',e=>{if(lookMode()&&document.pointerLockElement===look){lookDelta.x+=e.movementX*.0024;lookDelta.y-=e.movementY*.0024;}});
run.addEventListener('pointerdown',e=>{running=true;run.setPointerCapture(e.pointerId)});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])run.addEventListener(ev,()=>{running=false});
interact.onclick=()=>{if(api&&state&&!world?.voiceTiming?.()?.busy&&api.observe(state)){audio('step',.12,500);hud();}};
addEventListener('basgiath-3d-lost',e=>{if(active&&e.detail==='trilla'){setMode('error','Se perdió el contexto gráfico. Reintentá en modo compatible.');window.BasgiathCompat?.error('Se perdió el contexto 3D',null,7);}});
retry.onclick=()=>window.BasgiathCompat?.retry(false);
end.onclick=()=>{if(!sent){sent=Flow.go(9,'flash');}};
addEventListener('blur',resetInput);document.addEventListener('visibilitychange',()=>{last=performance.now();if(document.hidden)resetInput();});
E.Scenes[7]={canvas:true,enter,leave,draw,update,kd,ku};
// Scene 8 is fulfilled inside the continuous 3D sequence; direct access starts the same route.
E.Scenes[8]=E.Scenes[7];
})();
