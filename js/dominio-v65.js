/* Basgiath v65.5 — escena 5. Módulo aislado, física de objetos y composición estable. */
(()=>{
'use strict';
const ID=18,A='assets/regreso/v65/',D=window.BASGIATH65,lines=D.events,keys=D.keys;
const section=document.createElement('section');section.id='dominio65';section.hidden=true;section.setAttribute('aria-label','El dominio de la gravedad');
section.innerHTML=`<div class="d65-world"><picture><source media="(orientation: portrait)"><img alt="" draggable="false"></picture><canvas class="d65-layer" hidden></canvas><canvas class="d65-particles"></canvas><div class="d65-targets"></div><div class="d65-vignette"></div></div><div class="d65-dip"></div>
<header class="d65-head"><small>COLEGIO DE GUERRA DE BASGIATH</small><h1>El dominio de la gravedad</h1><p class="d65-date"></p><div class="d65-progress" role="progressbar" aria-label="Progreso narrativo" aria-valuemin="0" aria-valuemax="100"><i></i></div></header>
<button class="d65-motion" type="button" aria-pressed="false">Pausar ambiente</button><button class="d65-unlock" type="button" hidden>Activar sonido</button>
<div class="d65-dialog"><div class="d65-card" aria-live="polite"><span class="d65-speaker"></span><p class="d65-line"></p></div><button class="d65-next" type="button">Continuar ›</button></div>
<div class="d65-combat-voices" aria-live="polite" aria-atomic="false"></div><div class="d65-game" hidden><small class="d65-phase"></small><h2></h2><p class="d65-instruction"></p><p class="d65-feedback" role="status"></p><div class="d65-controls"></div></div>`;
document.body.append(section);UI.ACTS[ID]='Acto IV · Lo que viene después';UI.TITLES[ID]='El dominio de la gravedad';
const $=s=>section.querySelector(s),world=$('.d65-world'),pic=$('picture'),source=$('source'),img=$('picture img'),layer=$('.d65-layer'),cx=layer.getContext('2d'),fx=$('.d65-particles'),fxc=fx.getContext('2d'),targets=$('.d65-targets'),dip=$('.d65-dip'),dialog=$('.d65-dialog'),speaker=$('.d65-speaker'),line=$('.d65-line'),next=$('.d65-next'),game=$('.d65-game'),controls=$('.d65-controls'),feedback=$('.d65-feedback'),motion=$('.d65-motion'),unlock=$('.d65-unlock');
const mq=matchMedia('(orientation: portrait)'),reduce=matchMedia('(prefers-reduced-motion: reduce)'),mode=()=>mq.matches?'movil':'pc',clamp=(v,a,b)=>Math.max(a,Math.min(v,b)),wait=ms=>new Promise(r=>setTimeout(r,ms));
let active=false,finished=false,locked=false,token=0,index=-1,shot='',typing=0,paused=false,raf=0,last=0,stage=null,gameType='',gameStep=0,selected=-1,lifted=new Set(),round=0,gravity=100,offsets=[],goals=[],particles=[],shake=0,dropAt=0,dropY=0,dropWindow=false,fieldGround=[],phaseBusy=false,loadSerial=0,pressTimer=0,collapseStart=0,falling=null;
let permanentSink=0,damageLevel=0,compressionBaseline=0,collapseAssets=null,renderedDamage=0,combatSpeaking=false,precisionLower=false;
let objectGravity=[100,100],impactState=null,fieldActivated=false,dust=[],collapseReleased=false,collapseDebris=[],velocities=[],collapseApproach=null,releaseFrame=null;
const G651={cover(w,h,iw,ih,py=.5){const s=Math.max(w/iw,h/ih),bw=iw*s,bh=ih*s;return {x:(w-bw)/2,y:(h-bh)*py,w:bw,h:bh}},gravity(g,maxLift,maxSink){return g<=100?-maxLift*(100-g)/100:maxSink*(g-100)/150},ground(o){return o.ground===undefined?0:o.ground-o.y},lift(j,m){return j===4?(m==='movil'?-.046:-.064):j===1?(m==='movil'?-.082:-.13):(m==='movil'?-.095:-.14)}};
let audioTimer=0,bus=null,windLoop=null,forestLoop=null,audioEpoch=0,ones=new Set(),buffers=new Map(),audioLoading=null;
const audioFiles={wind:'assets/regreso/v612/audio/mountain_wind.mp3',forest:'assets/private/v44/audio/forest0.ogg',stone:'assets/regreso/v64/audio/lordsonny-small-rock-break-194553.mp3',fall:'assets/regreso/v64/audio/desprendimiento_v64_1.wav',step:'assets/regreso/v612/audio/step2.mp3',breath:'assets/private/v44/audio/breath0.ogg',heavy:'assets/private/v44/audio/heavy0.ogg'};
function safeMood(m){try{Aud.setMood(m);Aud.setWind(0)}catch(_){}}
async function audioStart(){
 if(!active)return;try{if(!Aud.ctx)Aud.init();await Aud.ctx.resume();if(!active)return;unlock.hidden=true;if(bus)return;
 const ctx=Aud.ctx,e=audioEpoch;bus=ctx.createGain();bus.gain.value=1;bus.connect(Aud.sfxBus);
 audioLoading=Promise.all(Object.entries(audioFiles).map(async([k,v])=>{try{if(!buffers.has(k)){const r=await fetch(v);if(!r.ok)throw Error(r.status);buffers.set(k,await ctx.decodeAudioData(await r.arrayBuffer()));}}catch(err){console.warn('[v65 audio]',k,err)}}));
 await audioLoading;if(!active||e!==audioEpoch||!bus)return;
 for(const k of ['wind','forest'])if(buffers.has(k)){const n=ctx.createBufferSource(),g=ctx.createGain();n.buffer=buffers.get(k);n.loop=true;g.gain.value=0;n.connect(g);g.connect(bus);n.start();if(k==='wind')windLoop={n,g};else forestLoop={n,g}}
 audioMix();
 }catch(err){if(active)unlock.hidden=false;console.warn('[v65] Audio no disponible',err)}
}
function cue(k,v=.35,rate=1){
 if(!bus||!buffers.has(k)||document.hidden)return;try{const ctx=Aud.ctx,n=ctx.createBufferSource(),g=ctx.createGain();n.buffer=buffers.get(k);n.playbackRate.value=rate;g.gain.value=v;n.connect(g);g.connect(bus);const o={n,g};ones.add(o);n.onended=()=>{ones.delete(o);try{n.disconnect();g.disconnect()}catch(_){}};n.start()}catch(_){}
}
function audioMix(){const ctx=Aud.ctx;if(!ctx||!bus)return;const indoors=shot.startsWith('6')||shot==='1',mental=lines[index]?.who?.startsWith('Vaerath')||lines[index]?.who?.includes('En tu mente'),d=mental?.6:1;windLoop?.g.gain.setTargetAtTime((indoors?.015:shot==='8A'?.32:.16)*d,ctx.currentTime,.45);forestLoop?.g.gain.setTargetAtTime((indoors?0:.11)*d,ctx.currentTime,.45)}
function audioStop(){audioEpoch++;clearInterval(audioTimer);for(const o of [windLoop,forestLoop,...ones])if(o){try{o.n.stop();o.n.disconnect();o.g.disconnect()}catch(_){}}ones.clear();try{bus?.disconnect()}catch(_){}bus=windLoop=forestLoop=null}
unlock.onclick=audioStart;
section.addEventListener('pointerdown',()=>{if(active&&(!bus||Aud.ctx?.state!=='running'))audioStart()},{passive:true});
function pause(v){paused=v;motion.textContent=v?'Reanudar ambiente':'Pausar ambiente';motion.setAttribute('aria-pressed',String(v));section.classList.toggle('paused',v);if(v)world.style.transform=''}
motion.onclick=()=>pause(!paused);
motion.hidden=true;
const imageCache=new Map(),layerCache=new Map();
const versioned=url=>url.startsWith(A)&&!url.includes('?')?url+'?v=65.5':url;
function loadImage(url){url=versioned(url);if(!imageCache.has(url)){const p=window.BasgiathCompat.loadImage(url);imageCache.set(url,p);p.catch(()=>{if(imageCache.get(url)===p)imageCache.delete(url)})}return imageCache.get(url)}
function warmShot(k){return Promise.all(['pc','movil'].map(m=>loadImage(imageURL(k,m))))}
function imageURL(k,m=mode()){return A+k+'-'+m+'.webp'}
async function ensure(k){await loadImage(imageURL(k))}
function prefetch(k){if(!k)return;loadImage(imageURL(k)).catch(()=>{});if(['4','5A','7'].includes(k))getLayer(k,mode()).catch(()=>{});if(k==='5A')warmShot('5B').catch(()=>{});if(k==='7'||k==='8A'){warmShot('8B').catch(()=>{});for(const m of ['pc','movil'])loadImage(A+D.layers['8A'][m].base).catch(()=>{})}}
function date(k){return k==='1'?'5 de marzo · Patio de sellos':k==='2'||k==='3'?'12 de marzo · Montañas':k==='4'||k.startsWith('5')?'19 de marzo · Montañas':k.startsWith('6')?'26 de marzo · Salón de combate':'2 de abril · Montañas'}

async function setShot(k,transition=false){
 const e=token;if(!active)return false;
 if(shot!==k){
  const changingDynamic=['4','5A','7'].includes(k);
   const approach=k==='8A'&&shot==='7'&&stage?.k==='7'&&fieldActivated;
   const impactCut=(shot==='5A'&&k==='5B')||(shot==='8A'&&k==='8B');
   if((transition&&shot&&!approach&&!impactCut)||changingDynamic){dip.classList.add('dark');await wait(reduce.matches?20:340)}
   if(!active||e!==token)return false;
   try{if(k!=='8A')await ensure(k);if(changingDynamic)await getLayer(k,mode());if(k==='8A'){await Promise.all(['pc','movil'].map(m=>loadImage(A+D.layers['8A'][m].base)));if(collapseAssets?.m!==mode())await prepareCollapse(mode())}}
  catch(err){if(active&&e===token){dip.classList.remove('dark');speaker.textContent='Recurso no disponible';line.textContent=err.message;next.textContent='Reintentar';next.disabled=false}throw err}
   if(!active||e!==token)return false;
   // Cut while the rocks are still converging, not after they have stopped.
   if(approach&&!reduce.matches){
     collapseApproach={start:performance.now(),duration:1120};jitter(.24);
     await wait(920);if(!active||e!==token)return false;
     // If the player rotated while approaching, the next plate must match.
     if(collapseAssets?.m!==mode())await prepareCollapse(mode());
     if(!active||e!==token)return false;
     collapseApproach=null;
   }
   if(stage&&stage.k!==k)clearLayer();
   source.srcset=versioned(k==='8A'?A+D.layers['8A'].movil.base:imageURL(k,'movil'));img.src=versioned(k==='8A'?A+D.layers['8A'].pc.base:imageURL(k,'pc'));shot=k;section.dataset.shot=k;$('.d65-date').textContent=date(k);
   if(impactCut){releaseFrame=null;fxc.clearRect(0,0,fx.width,fx.height);game.hidden=true}

  // Preparar el estado ANTES del primer fotograma visible: no mostrar la levitación precocinada.
  if(k==='4'){
    objectGravity=[50,100];permanentSink=0;damageLevel=0;renderedDamage=0;compressionBaseline=0;
    await setupLayer('4');setGravity(0,50,true);setGravity(1,100,true);paint(0);
  }else if(k==='5A'){
    impactState=null;await setupLayer('5A');offsets[0]=goals[0]=groundOffset(0);paint(0);
  }else if(k==='7'){
    fieldActivated=false;section.classList.remove('d65-field-active');await setupLayer('7');offsets=fieldGround.slice();goals=fieldGround.slice();paint(0);
  }
  if(!active||e!==token)return false;
  if(k!=='7')section.classList.remove('d65-field-active');
  if(k==='8A'){releaseFrame=null;collapseReleased=false;collapseStart=performance.now();seedParticles();
   if(!collapseAssets||collapseAssets.m!==mode())await prepareCollapse(mode());if(!active||e!==token)return false;collapseStart=performance.now();seedCollapseDebris();safeMood('danger')}
  else if(k==='8B'){particles=[];collapseDebris=[];seedParticles();safeMood('mist')}
  else if(k.startsWith('6'))safeMood('hard');else safeMood(k==='9'?'tender':k==='7'?'major':'mist');
  audioMix();
 }
 dip.classList.remove('dark');return true;
}
function stopTyping(){clearInterval(typing);typing=0}
function reveal(){stopTyping();if(lines[index])line.textContent=lines[index].text}
const labels={evalLift:'Elegir una piedra ›',evalLower:'Devolver la piedra ›',precision:'Comenzar precisión ›',demoSink:'Aumentar la gravedad ›',intensity:'Entrenar intensidad ›',impact:'Practicar impacto ›',combat:'Comenzar combate ›',combatLast:'Continuar combate ›',restoreCombat:'Restablecer gravedad ›',field:'Extender el campo ›',collapse:'Recuperar el control ›'};
async function show(i){
 if(!active||locked||!lines[i])return;const e=token,ev=lines[i],old=shot;locked=true;next.disabled=true;stopTyping();
 try{if(!await setShot(ev.shot,old&&date(old)!==date(ev.shot)||ev.shot==='9'))return}
 catch(err){if(active&&e===token){locked=false;next.onclick=()=>{next.onclick=advance;show(i)}}return}
 if(!active||e!==token)return;
 index=i;dialog.hidden=false;game.hidden=true;gameType='';delete section.dataset.game;targets.replaceChildren();section.classList.remove('playing');
 speaker.textContent=ev.who==='Vaerath'?'Vaerath · En tu mente':ev.who;
 section.classList.toggle('mental',ev.who.startsWith('Vaerath')||ev.who.includes('En tu mente'));
 line.textContent='';let progress=Math.round((i+1)/lines.length*100);$('.d65-progress i').style.width=progress+'%';$('.d65-progress').setAttribute('aria-valuenow',progress);
 next.textContent=ev.game?labels[ev.game]:i===lines.length-1?'Continuar ›':ev.shot==='1'&&lines[i+1]?.shot==='2'?'Entrenar con Vaerath ›':'Continuar ›';
 locked=false;next.disabled=false;audioMix();prefetch(lines[i+1]?.shot);
  if(ev.shot==='6G'&&ev.who==='Rival'&&ev.game==='restoreCombat'){
    dialog.hidden=true;combatDialogue(ev.text,e);startGame(ev.game);return;
  }
  Voces68.at("dominio-v65-data",i);if(reduce.matches||paused)reveal();else{let n=0;const chars=Array.from(ev.text);typing=setInterval(()=>{if(!active||document.hidden)return;n+=4;line.textContent=chars.slice(0,n).join('');if(n>=chars.length)reveal()},22)}
}

function clearLayer(){loadSerial++;stage=null;layer.hidden=true;targets.replaceChildren();offsets=[];goals=[];velocities=[];fieldGround=[]}
function getLayer(k,m){
 const info=D.layers[k]?.[m];if(!info)return Promise.reject(Error('Capas no disponibles'));
 const cacheKey=k+m;
 if(!layerCache.has(cacheKey)){
  const p=Promise.all([loadImage(A+info.base),loadImage(info.rest?A+info.rest:imageURL(k,m)),Promise.all(info.rocks.map(o=>loadImage(A+o.file))),Promise.all(info.rocks.map(o=>o.patch?loadImage(A+o.patch.file):Promise.resolve(null))),info.compression?loadImage(A+info.compression.file):Promise.resolve(null),info.foreground?loadImage(A+info.foreground.file):Promise.resolve(null)]);
  layerCache.set(cacheKey,p);p.catch(()=>layerCache.delete(cacheKey))
 }return layerCache.get(cacheKey)
}
async function setupLayer(k,initial=null,preserve=false){
 const e=token,m=mode(),serial=++loadSerial,info=D.layers[k]?.[m];if(!info)throw Error('Capas no disponibles');
 const old=stage,oldOffsets=offsets.slice(),oldGoals=goals.slice();
 const [base,original,sprites,patches,compression,foreground]=await getLayer(k,m);
 if(!active||e!==token||serial!==loadSerial)return false;
 if(mode()!==m)return setupLayer(k,initial,preserve);
 stage={k,m,info,base,original,sprites,patches,compression,foreground};
 offsets=info.rocks.map((o,j)=>preserve&&old?.k===k?oldOffsets[j]??0:initial?.[j]??0);
 goals=info.rocks.map((o,j)=>preserve&&old?.k===k?oldGoals[j]??0:offsets[j]);
 velocities=info.rocks.map(()=>0);fieldGround=k==='7'?info.rocks.map(o=>o.gy-o.y):[];
 layer.hidden=false;layoutTargets();return true;
}
function verticalAnchor(){return mode()==='pc'?(shot==='7'?.38:shot==='1'?.55:shot==='3'?.80:shot==='4'?.98:shot==='5A'?.85:.5):.5}
function area(){const w=world.clientWidth,h=world.clientHeight;if(!stage)return{x:0,y:0,w,h};return G651.cover(w,h,stage.base.width,stage.base.height,verticalAnchor())}
function groundOffset(j){const o=stage.info.rocks[j];return o.gy!==undefined?o.gy-o.y:G651.ground(o)}
function setGravity(j,g,instant=false){
 g=clamp(g,0,250);objectGravity[j]=g;
 const o=stage.info.rocks[j];
 const maxLift=stage.m==='movil'?(j===0?.145:.11):(j===0?.19:.16);
 const maxSink=o.h*(j===1?.38:.20);
 if(stage.k==='4'&&j===1){
   // Permanent terrain deformation is independent of the current gravity value.
   if(g>100){permanentSink=Math.max(permanentSink,Math.min(.30,compressionBaseline+(g-100)/150*.30));damageLevel=Math.max(damageLevel,clamp(permanentSink/.30,0,1))}
   const rise=g<100?G651.gravity(g,maxLift,maxSink):0;
   goals[j]=groundOffset(j)+o.h*permanentSink+rise;
 }else goals[j]=groundOffset(j)+G651.gravity(g,maxLift,maxSink);
 if(instant){offsets[j]=goals[j];velocities[j]=0;}
}
function settled(tol=.0015){return goals.every((v,j)=>Math.abs(v-offsets[j])<=tol)}
async function settle(e=token,timeout=1500){
 const until=performance.now()+timeout;
 while(active&&token===e&&!settled()&&performance.now()<until)await wait(25);
 if(!active||token!==e)return false;
 offsets=goals.slice();velocities=goals.map(()=>0);paint(0);return true;
}
function canvasSize(c,ctx){const w=world.clientWidth,h=world.clientHeight,d=Math.min(devicePixelRatio||1,1.5,window.BasgiathCompat?.dpr2d||1.5);if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}ctx.setTransform(d,0,0,d,0,0);return[w,h]}

function rockPosition(j,a){
 const o=stage.info.rocks[j];let x=o.x,y=o.y+offsets[j],scale=1,angle=0;
 if(o.gy!==undefined){const dist=o.gy-o.y,t=dist?clamp(offsets[j]/dist,0,1):0;x=o.x+(o.gx-o.x)*t;scale=1+(o.gs-1)*t;angle=(o.groundAngle||0)*t}
 if(stage.k==='7'&&collapseApproach){
  const t=clamp((performance.now()-collapseApproach.start)/collapseApproach.duration,0,1),u=t*t*(3-2*t);
  const cx0=x+o.w*scale/2,cy0=y+o.h*scale/2;
  const mass=D.layers['8A'][stage.m].mass;
  const tx=mass.x+mass.w/2+Math.cos(j*2.399)*.038,ty=mass.y+mass.h/2+Math.sin(j*2.399)*.05;
  scale*=1-.15*u;x=cx0+(tx-cx0)*u-o.w*scale/2;y=cy0+(ty-cy0)*u-o.h*scale/2;
 }
 return{x:a.x+x*a.w,y:a.y+y*a.h,w:o.w*a.w*scale,h:o.h*a.h*scale,angle};
}
function shadow(j,p,a){
 const o=stage.info.rocks[j],ground=groundOffset(j),height=Math.max(0,ground-offsets[j]),gs=o.gs??1;
 const gx=a.x+(o.groundContactX??((o.gx??o.x)+o.w*gs*(o.contactX??.5)))*a.w;
 const gy=a.y+(o.groundContactY??(o.y+ground+o.h*gs*(o.contactY??.98)))*a.h;
 const rx=Math.max(5,o.w*a.w*gs*(.48+Math.min(.30,height*.6))),ry=Math.max(2,o.h*a.h*gs*(.085+height*.15));
 const shift=o.w*a.w*gs*.16+height*a.h*.16;
 function ellipse(x,y,r1,r2,alpha){
  cx.save();cx.translate(x,y);cx.scale(r1,r2);
  const gr=cx.createRadialGradient(0,0,0,0,0,1);
  gr.addColorStop(0,`rgba(15,12,9,${alpha})`);gr.addColorStop(.45,`rgba(18,14,10,${alpha*.75})`);gr.addColorStop(.8,`rgba(20,16,12,${alpha*.25})`);gr.addColorStop(1,'rgba(20,16,12,0)');
  cx.fillStyle=gr;cx.beginPath();cx.arc(0,0,1,0,Math.PI*2);cx.fill();cx.restore();
 }
 ellipse(gx-shift,gy+ry*.06,rx,ry,clamp(.73-height*.52,.20,.73));
 if(height<.012)ellipse(gx,gy-.5,rx*.60,Math.max(2,ry*.45),.82*(1-height/.012));
}
function cracks(p,a,j,amount){
 if(amount<=0)return;const o=stage.info.rocks[j],gx=a.x+(o.x+o.w*.5)*a.w,gy=a.y+(o.y+groundOffset(j)+o.h*.99)*a.h;
 const strength=clamp(amount/.045,0,1);
 cx.save();cx.globalAlpha=.65*strength;cx.lineJoin='round';cx.lineCap='round';
 for(let i=0;i<7;i++){const ang=i*2.399+0.2,rx=p.w*(.42+.2*(i%3)/2),ry=p.h*.13;
  let x=gx+Math.cos(ang)*rx*.65,y=gy+Math.sin(ang)*ry*.35;
  const pts=[[x,y]];for(let q=1;q<=4;q++){x+=Math.cos(ang+Math.sin(q*3+i)*.45)*rx*.19*strength;y+=Math.sin(ang+Math.cos(q+i)*.45)*ry*.42*strength;pts.push([x,y])}
  cx.strokeStyle='#211811';cx.lineWidth=Math.max(.65,1.6*strength);cx.beginPath();pts.forEach(([xx,yy],k)=>k?cx.lineTo(xx,yy):cx.moveTo(xx,yy));cx.stroke();
 }cx.restore();
}
function paint(dt){
 if(!stage||layer.hidden)return;const [w,h]=canvasSize(layer,cx),a=area(),staticPlate=stage.k==='1'||stage.k==='3';cx.clearRect(0,0,w,h);
 // The original is untouched for resting stones; patch ONLY the stone that actually moved.
 cx.drawImage(staticPlate?stage.original:stage.base,a.x,a.y,a.w,a.h);
 const animate=stage.info.rocks.map((o,j)=>{
  if(!(impactState?.falling&&j===0)){
   if(reduce.matches){offsets[j]=goals[j];velocities[j]=0}
   else if(dt>0){
    const n=Math.max(1,Math.ceil(dt/(1/60))),h=dt/n;
    // critically damped motion: starts gently, accelerates, settles without overshoot.
    for(let q=0;q<n;q++){let err=goals[j]-offsets[j];velocities[j]=(velocities[j]||0)+(110*err-21*(velocities[j]||0))*h;offsets[j]+=velocities[j]*h}
   }
   if(Math.abs(goals[j]-offsets[j])<.00035&&Math.abs(velocities[j]||0)<.004){offsets[j]=goals[j];velocities[j]=0}
  }
  return !staticPlate||Math.abs(offsets[j])>.0003||Math.abs(goals[j])>.0003;
 });
 if(staticPlate)stage.info.rocks.forEach((o,j)=>{if(animate[j]&&o.patch&&stage.patches[j]){const q=o.patch;cx.drawImage(stage.patches[j],a.x+q.x*a.w,a.y+q.y*a.h,q.w*a.w,q.h*a.h)}});
 // The soil keeps the physical damage even if the rock is no longer under extra gravity.
 if(stage.k==='4'&&stage.compression&&damageLevel>0){
   const q=stage.info.compression;
   renderedDamage=reduce.matches?damageLevel:Math.min(damageLevel,renderedDamage+dt*2.8);
   cx.save();cx.globalAlpha=renderedDamage;
   cx.drawImage(stage.compression,a.x+q.x*a.w,a.y+q.y*a.h,q.w*a.w,q.h*a.h);cx.restore();
 }
 // Paint all ground shadows before the sprites, then paint far-to-near.
 const objects=stage.info.rocks.map((o,j)=>({j,p:rockPosition(j,a),ground:groundOffset(j),o})).filter(v=>animate[v.j]);
 objects.forEach(({j,p,ground})=>{if(stage.k==='4'&&j===1&&offsets[j]>ground+.002)return;if(!staticPlate||Math.abs(offsets[j]-ground)>.001)shadow(j,p,a)});
 objects.sort((u,v)=>(u.o.y+u.ground+u.o.h)-(v.o.y+v.ground+v.o.h));
 for(const {j,p,ground,o} of objects){
  const sink=offsets[j]-ground;
   cx.save();
   if(stage.k==='4'&&j===1&&sink>0&&damageLevel>0&&stage.info.occlusion?.length){
    // Occlusion is geometric, never a transparent foreground blend.
    // Follow the actual irregular lip. Interpolate its height, not its opacity.
    const path=stage.info.occlusion,depth=clamp(sink/(o.h*.30),0,1);
    const start=o.y+ground+o.h+.012;
    const edge=y=>a.y+(start+(y-start)*depth)*a.h;
    cx.beginPath();cx.moveTo(-2,-2);cx.lineTo(w+2,-2);
    cx.lineTo(w+2,edge(path[path.length-1][1]));
    for(let n=path.length-1;n>=0;n--)cx.lineTo(a.x+path[n][0]*a.w,edge(path[n][1]));
    cx.lineTo(-2,edge(path[0][1]));cx.closePath();cx.clip();
   }
   if(stage.k==='4'&&sink>0&&j===1){
    // Shadow follows the descending silhouette inside the crater, before the foreground occludes it.
   cx.save();cx.filter=`brightness(0) blur(${Math.max(1,p.w*.018)}px)`;cx.globalAlpha=.36;
   cx.drawImage(stage.sprites[j],p.x-p.w*.025,p.y+p.h*.025,p.w,p.h);cx.restore();
  }
  // Gentle angular response while suspended; the hit target stays on the same moving sprite.
  const airborne=Math.max(0,ground-offsets[j]);
  const sway=(!reduce.matches&&airborne>.008&&!impactState?.falling)?Math.sin(performance.now()*.00135+j*1.9)*Math.min(.034,airborne*.17):0;
  const ang=(p.angle||0)+sway;
  if(Math.abs(ang)>.0001){cx.translate(p.x+p.w/2,p.y+p.h/2);cx.rotate(ang);cx.drawImage(stage.sprites[j],-p.w/2,-p.h/2,p.w,p.h)}
  else cx.drawImage(stage.sprites[j],p.x,p.y,p.w,p.h);
  cx.restore();
   // The clipped-out pixels reveal the already painted, opaque soil. No second translucent layer.
 }
 positionTargets();
}
function layoutTargets(){
 targets.replaceChildren();if(!stage||!['evalLift','evalLower','precision'].includes(gameType))return;
 stage.info.rocks.forEach((o,j)=>{const b=document.createElement('button');b.type='button';b.className='d65-rock';b.dataset.n=j;b.setAttribute('aria-label','Piedra '+(j+1));if(gameType==='precision')b.innerHTML='<span>'+(j+1)+'</span>';b.onclick=()=>rockClick(j);targets.append(b)});positionTargets();
}

function positionTargets(){
 if(!stage)return;const a=area(),w=world.clientWidth,h=world.clientHeight;
 for(const b of targets.children){const j=+b.dataset.n,p=rockPosition(j,a),x1=clamp(p.x,0,w),x2=clamp(p.x+p.w,0,w),y1=clamp(p.y,0,h),y2=clamp(p.y+p.h,0,h);
  b.style.left=clamp((x1+x2)/2,22,w-22)+'px';b.style.top=clamp((y1+y2)/2,22,h-22)+'px';
  b.style.width=Math.max(44,x2-x1)+'px';b.style.height=Math.max(44,y2-y1)+'px';
  b.classList.toggle('raised',lifted.has(j));b.disabled=phaseBusy;
 }
}
function setPanel(title,instruction,phase='ENTRENAMIENTO',msg=''){game.hidden=false;$('.d65-phase').textContent=phase;game.querySelector('h2').textContent=title;$('.d65-instruction').textContent=instruction;feedback.textContent=msg;for(const t of [instruction,msg])if(String(t).startsWith('Vaerath: '))Voces68.text('dominio-v65',t.slice(9));controls.replaceChildren()}
function btn(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;controls.append(b);return b}
function note(t){feedback.textContent=t;const m=String(t).match(/Vaerath:\s*(.*)$/);if(m)Voces68.text('dominio-v65',m[1],{advice:true});}
function jitter(n=.5){if(!paused&&!reduce.matches){shake=Math.max(shake,n);try{navigator.vibrate?.(Math.round(n*100))}catch(_){}}}

function seedParticles(){particles=[];if(shot!=='8A'&&shot!=='8B')return;for(let j=0;j<(shot==='8A'?150:24);j++){const p=newParticle();if(shot==='8A')p.t=Math.random();particles.push(p)}}
function newParticle(){const ground=Math.random()<.74,kind=Math.random();return {x:Math.random(),y:ground?.62+Math.random()*.34:Math.random()*.7,t:0,s:.17+Math.random()*.31,size:.6+Math.random()*2.3,seed:kind,curve:(Math.random()-.5)*.34,life:1}}
function attractionPoint(p,t,tx,ty){const u=t*t*(3-2*t),bow=Math.sin(Math.PI*t)*p.curve;return {x:p.x+(tx-p.x)*u+bow,y:p.y+(ty-p.y)*u-bow*.35}}
async function prepareCollapse(m){
 const d=D.layers['8A'][m],loaded=await Promise.all([loadImage(A+d.release),loadImage(A+d.mass.file),loadImage(A+d.base),...d.rocks.map(o=>loadImage(A+o.file))]);
 collapseAssets={m,d,base:loaded[0],mass:loaded[1],attraction:loaded[2],pieces:loaded.slice(3)};
}
function seedCollapseDebris(){
 collapseDebris=[];if(!collapseAssets)return;
 const {d,pieces}=collapseAssets;
 collapseDebris=d.rocks.map((o,i)=>({im:pieces[i],x:o.x+o.w/2,y:o.y+o.h/2,size:o.w,start:i*.38,duration:3.4+i*.21,spin:(i%2?1:-1)*.25}));
}
function burstDust(j,power=.7){
 if(!stage)return;const o=stage.info.rocks[j],g=groundOffset(j),gx=(o.gx??o.x)+o.w*(o.gs??1)*.50,gy=o.y+g+o.h*(o.gs??1)*(o.contactY??.98);
 for(let i=0;i<22;i++){const a=Math.random()*Math.PI*2;dust.push({x:gx+(Math.random()-.5)*o.w*.5,y:gy,vx:Math.cos(a)*(.015+Math.random()*.04)*power,vy:-(.012+Math.random()*.05)*power,life:.4+Math.random()*.7,size:1+Math.random()*3})}
}

function drawRelease(w,h){
 const r=releaseFrame;if(!r)return false;
 const a=G651.cover(w,h,r.base.width,r.base.height,.5),o=r.info;
 const elapsed=r.elapsed,blend=clamp(elapsed/r.dissolve,0,1),t=clamp((elapsed-r.dissolve)/r.duration,0,1),u=t*t;
 fxc.save();fxc.drawImage(r.base,a.x,a.y,a.w,a.h);
 const cx0=a.x+(o.x+o.w/2)*a.w,cy0=a.y+(o.y+o.h/2+u*r.distance)*a.h;
 fxc.translate(cx0,cy0);fxc.rotate(.012*u);fxc.drawImage(r.mass,-o.w*a.w/2,-o.h*a.h/2,o.w*a.w,o.h*a.h);fxc.restore();
 // At t=0 the exact attraction plate is visible. The dissolve happens before the mass moves.
 if(blend<1){fxc.save();fxc.globalAlpha=1-blend;fxc.drawImage(r.attraction,a.x,a.y,a.w,a.h);fxc.restore()}
 // Only fragments shed from the mass, never the previously absorbed peripheral rocks reappearing at their old positions.
 for(const p of r.fragments){
   const q=clamp((t-p.delay)/(1-p.delay),0,1);if(t<p.delay||t<=0)continue;
   const sz=p.size*a.w,fade=Math.min(1,q*12);
   fxc.save();fxc.globalAlpha=fade;fxc.translate(a.x+(p.x+p.vx*q)*a.w,a.y+(p.y+p.dy*q*q)*a.h);fxc.rotate(q*p.spin);
   fxc.drawImage(p.im,-sz/2,-sz*p.im.height/p.im.width/2,sz,sz*p.im.height/p.im.width);fxc.restore();
 }
 if(r.hit){
  const q=clamp(r.after/.6,0,1),gx=a.x+a.w*(o.x+o.w/2),gy=a.y+a.h*(o.y+o.h+r.distance);
  for(const p of r.cloud){const x=gx+p.vx*q*a.w,y=gy-p.vy*Math.sin(q*1.3)*a.h,rx=a.w*(p.size+.035*q),ry=rx*.38;
   fxc.save();fxc.translate(x,y);fxc.scale(rx,ry);const gr=fxc.createRadialGradient(0,0,0,0,0,1);gr.addColorStop(0,`rgba(150,119,83,${.27*(1-q*.25)})`);gr.addColorStop(1,'rgba(150,119,83,0)');fxc.fillStyle=gr;fxc.beginPath();fxc.arc(0,0,1,0,7);fxc.fill();fxc.restore()}
 }
 return true;
}
function tickRelease(dt){
 const r=releaseFrame;if(!r||r.done)return;
 r.elapsed+=dt;
 if(!r.hit&&r.elapsed>=r.dissolve+r.duration){
  r.hit=true;r.after=0;cue('fall',.66);cue('stone',.52,.75);jitter(.68);
  r.done=true;r.resolve(); // same contact frame; 8B already contains impact dust
 }
}
function drawFX(dt){
 const [w,h]=canvasSize(fx,fxc);fxc.clearRect(0,0,w,h);if(document.hidden)return;
 const orig=stage?area():shot==='8A'&&collapseAssets?G651.cover(w,h,collapseAssets.base.width,collapseAssets.base.height,.5):G651.cover(w,h,img.naturalWidth|| (mode()==='movil'?941:1672),img.naturalHeight|| (mode()==='movil'?1672:941),verticalAnchor());
 if(shot==='8A'&&releaseFrame){drawRelease(w,h)}
 else if(shot==='8A'){
  if(paused||reduce.matches)return;
  const mass=collapseAssets?.d.mass,tx0=mass?mass.x+mass.w/2:(mode()==='movil'?.69:.66),ty0=mass?mass.y+mass.h/2:(mode()==='movil'?.30:.31);
  const tx=orig.x+orig.w*tx0,ty=orig.y+orig.h*ty0;
  const elapsed=(performance.now()-collapseStart)/1000;
  const strength=gameType==='collapse'?[1,.65,.32][gameStep]:1;
  particles.forEach((p,i)=>{
    p.t+=dt*p.s*strength;
    if(p.t>=1){Object.assign(p,newParticle());p.t=0}
    const pos=attractionPoint(p,p.t,tx0,ty0),prev=attractionPoint(p,Math.max(0,p.t-.025),tx0,ty0);
    if(mass&&Math.pow((pos.x-tx0)/(mass.w*.46),2)+Math.pow((pos.y-ty0)/(mass.h*.46),2)<1)return;
    const x=orig.x+pos.x*orig.w,y=orig.y+pos.y*orig.h,px=orig.x+prev.x*orig.w,py=orig.y+prev.y*orig.h;
    const alpha=Math.sin(p.t*Math.PI)*(.28+.34*p.seed)*strength,sz=p.size*Math.min(1.45,orig.w/850);
    if(i%9===0){
      const radius=Math.max(3,orig.w*(.008+.014*(1-p.t))),g=fxc.createRadialGradient(x,y,0,x,y,radius);
      g.addColorStop(0,`rgba(178,136,85,${alpha*.22})`);g.addColorStop(1,'rgba(178,136,85,0)');
      fxc.fillStyle=g;fxc.beginPath();fxc.arc(x,y,radius,0,7);fxc.fill();
    }
    if(p.seed<.2){fxc.fillStyle=`rgba(78,57,38,${alpha})`;fxc.beginPath();fxc.arc(x,y,sz*.65,0,7);fxc.fill()}
    else {fxc.strokeStyle=`rgba(209,163,103,${alpha})`;fxc.lineWidth=Math.max(.55,sz*.65);fxc.lineCap='round';fxc.beginPath();fxc.moveTo(px,py);fxc.lineTo(x,y);fxc.stroke()}
  });
  for(const p of collapseDebris){
    const t=clamp((elapsed-p.start)/p.duration,0,1);if(t>=1)continue;
    const u=t*t,sz=p.size*orig.w*(1-.24*u);
    // Fade precisely on entering the integrated mass, preventing a visible overlay at the center.
    fxc.save();fxc.globalAlpha=1-clamp((t-.77)/.23,0,1);
    fxc.translate(orig.x+p.x*orig.w+(tx-(orig.x+p.x*orig.w))*u,orig.y+p.y*orig.h+(ty-(orig.y+p.y*orig.h))*u);fxc.rotate(t*p.spin);
    fxc.drawImage(p.im,-sz/2,-sz*p.im.height/p.im.width/2,sz,sz*p.im.height/p.im.width);fxc.restore();
  }
  if(gameType==='collapse'&&!collapseReleased)shake=Math.max(shake,.09+gameStep*.035);
 }else if(paused||reduce.matches){return}
 else if(shot==='8B'){
  for(const p of particles){p.x+=dt*.006;p.y-=dt*.003;p.life-=dt*.12;if(p.life<=0)continue;fxc.fillStyle=`rgba(151,119,84,${p.life*.19})`;fxc.beginPath();fxc.arc(p.x*w,p.y*h,p.size*1.4,0,7);fxc.fill()}
 }
 dust=dust.filter(p=>p.life>0);for(const p of dust){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=dt*.025;fxc.fillStyle=`rgba(139,111,76,${clamp(p.life,0,.6)*.72})`;fxc.beginPath();fxc.arc(orig.x+p.x*orig.w,orig.y+p.y*orig.h,p.size,0,Math.PI*2);fxc.fill()}
 if(shake>.008){world.style.transform=`translate(${Math.sin(performance.now()*.059)*shake*3}px,${Math.cos(performance.now()*.043)*shake*2}px) scale(1.012)`;shake*=Math.exp(-dt*5)}else world.style.transform='';
}

function frame(t){try{frame685(t)}catch(err){cancelAnimationFrame(raf);window.BasgiathCompat.error('Error gráfico en la escena',err,18)}}
function frame685(t){
 if(!active)return;const dt=last?Math.min(.05,(t-last)/1000):0;last=t;
 if(impactState?.falling&&gameType==='impact'&&stage&&!document.hidden){
   const q=impactState;q.elapsed+=dt;
   q.velocity+=dt*(q.boost?.82:.15);q.position+=q.velocity*dt;
   const span=q.ground-q.start,progress=clamp((q.position-q.start)/span,0,1);
   offsets[0]=Math.min(q.ground,q.position);goals[0]=offsets[0];
   dropWindow=progress>=.46&&progress<=.93&&!q.boost;
   const b=controls.querySelector('button');
   if(b){b.textContent=q.boost?'Gravedad aumentada':dropWindow?'Aumentar gravedad · AHORA':'Aumentar gravedad';b.disabled=q.boost;b.classList.toggle('d65-now',dropWindow)}
   if(progress>=1){q.falling=false;dropAt=0;dropWindow=false;goals[0]=offsets[0]=q.ground;burstDust(0,q.boost?1:.35);cue('fall',q.boost?.7:.24);cue('stone',q.boost?.5:.16);jitter(q.boost?.65:.15);
    if(q.boost){phaseBusy=true;const e=token;game.hidden=true;
       (async()=>{try{if(!await setShot('5B')||!active||e!==token)return;phaseBusy=false;await complete(true)}catch(err){if(active&&e===token){phaseBusy=false;setPanel('Reintentar carga',err.message);btn('Reintentar',async()=>{await setShot('5B');complete(true)})}}})();
     }
    else{phaseBusy=false;setPanel('Impacto gravitacional','La roca tocó el suelo sin el aumento necesario.','DEMOSTRACIÓN','Vaerath: Probá otra vez, humana.');btn('Reintentar',()=>retryImpact())}
   }
 }
 if(!document.hidden)tickRelease(dt);paint(dt);drawFX(dt);raf=requestAnimationFrame(frame);
}

async function complete(immediate=false){if(phaseBusy)return;phaseBusy=true;targets.replaceChildren();game.hidden=true;const e=token;
 if(!immediate){if(stage)await settle(e);await wait(reduce.matches?30:250)}
 if(!active||e!==token)return;gameType='';delete section.dataset.game;section.classList.remove('playing');phaseBusy=false;show(index+1)}

function rockClick(j){
 if(phaseBusy||!stage||!['evalLift','evalLower','precision'].includes(gameType)||!stage.info.rocks[j])return;
 if(gameType==='evalLift'){selected=j;lifted=new Set([j]);goals[j]=mode()==='movil'?-.105:-.15;note('La piedra se separa de la mesa.');complete();return}
 if(gameType==='evalLower'){if(j!==selected){note('Devolvé la misma piedra.');return}goals[j]=0;lifted.clear();const e=token;phaseBusy=true;settle(e).then(ok=>{if(ok&&active&&e===token){cue('stone',.16,1.15);phaseBusy=false;complete()}});return}
  const want=[[2],[1,4],[1]][round];
  if(round===0&&precisionLower){
   if(j!==2){note('Vaerath: Devolvé únicamente la piedra 3 al suelo.');return}
   goals[j]=0;lifted.delete(j);phaseBusy=true;const e=token;
   note('Restablecés la gravedad de la piedra 3.');
   settle(e).then(ok=>{if(ok&&active&&e===token){cue('stone',.13,1.1);round=1;precisionLower=false;phaseBusy=false;precisionPanel()}});
   return;
  }
  if(round===2){
  if(j!==4){note('Vaerath: Hacé descender solo la piedra 5, humana.');return}
  goals[j]=0;lifted.delete(j);note('Bien. La piedra 2 sigue suspendida.');const e=token;phaseBusy=true;settle(e).then(ok=>{if(ok&&active&&e===token){cue('stone',.16,1.15);phaseBusy=false;complete()}});return;
 }
 if(!want.includes(j)){note('Vaerath: Estás extendiendo tu poder más de lo necesario, humana.');return}
 if(lifted.has(j))return;lifted.add(j);goals[j]=G651.lift(j,stage.m);
 note(`${lifted.size}/${want.length} piedras · Vaerath: Bien.`);
 if(want.every(n=>lifted.has(n))){
  phaseBusy=true;const e=token;(async()=>{if(!await settle(e))return;await wait(reduce.matches?30:250);
   if(!active||e!==token)return;
    if(round===0)precisionLower=true;
    else round=2;
   phaseBusy=false;precisionPanel();
  })();
 }
}
function precisionPanel(){
  const instructions=[precisionLower?'Hacé descender únicamente la piedra 3.':'Levantá únicamente la piedra 3.','Levantá únicamente las piedras 2 y 5.','Hacé descender la piedra 5 sin afectar la piedra 2.'];
 setPanel('Precisión gravitatoria','Vaerath: '+instructions[round],`RONDA ${round+1} DE 3`,'Tocá las piedras directamente sobre el escenario.');layoutTargets()
}
function intensityPanel(){
 const desc=['Reducí aún más la gravedad de la piedra amarilla hasta elevarla por completo.','Aumentá gradualmente hasta devolverla al suelo.','Aumentá la gravedad de la roca del primer plano hasta hundirla ligeramente.','Restablecé la gravedad normal sin alterar las otras rocas. El terreno seguirá hundido.'];
 const j=gameStep<=1?0:1;gravity=objectGravity[j];
 setPanel('Control de intensidad',desc[gameStep],`EJERCICIO ${gameStep+1} DE 4`,`${gravity}% de gravedad normal · ${gravity<100?'levitación':gravity===100?'peso normal':'compresión'}`);
 const change=async(delta,restore=false)=>{
  if(phaseBusy||!stage)return;const prev=objectGravity[j];gravity=restore?100:clamp(prev+delta,j===0?0:100,j===0?100:250);
  if(gravity===prev)return;
  setGravity(j,gravity);
  note(`${gravity}% de gravedad normal · ${gravity<100?'levitación':gravity===100?'peso normal':'compresión'}`);
  if(j===1&&gravity>100&&gravity>prev){burstDust(j,.20+(gravity-100)/300)}
  // A lowering step can sound only after the rock has actually contacted the ground.
  if(gameStep===1&&gravity>prev&&gravity===100){/* handled after settling below */}
  const valid=(gameStep===0&&gravity===0)||(gameStep===1&&gravity===100)||(gameStep===2&&gravity>=200)||(gameStep===3&&gravity===100);
  if(!valid)return;
  phaseBusy=true;for(const b of controls.querySelectorAll('button'))b.disabled=true;
  const e=token;
  if(!await settle(e))return;
  if(gameStep===1)cue('stone',.18,1.12);
  if(gameStep===2){cue('stone',.40,.8);jitter(.30);burstDust(j,.7)}
  // 0% levitation and normalizing a buried rock are silent: neither is a collision.
  await wait(reduce.matches?30:350);if(!active||e!==token)return;
  phaseBusy=false;if(gameStep===3){complete();return}
  gameStep++;intensityPanel();
 };
 btn('Reducir gravedad',()=>change(-25));btn('Aumentar gravedad',()=>change(25));btn('Restablecer gravedad',()=>change(0,true));
}
function retryImpact(msg=''){
 impactState=null;dropAt=0;dropWindow=false;const g=groundOffset(0);goals[0]=g;
 setPanel('Impacto gravitacional','Levantá la roca, dejala caer y aumentá su gravedad justo antes del contacto.','DEMOSTRACIÓN',msg);
 btn('Reducir gravedad · elevar',async()=>{
  if(phaseBusy)return;phaseBusy=true;goals[0]=0;const e=token;
  controls.querySelector('button').disabled=true;
  if(!await settle(e))return;
  phaseBusy=false;setPanel('Impacto gravitacional','Dejá que comience a caer.','DEMOSTRACIÓN','La roca está suspendida.');
  btn('Restablecer gravedad · dejar caer',()=>{
   if(phaseBusy||impactState?.falling)return;
   impactState={falling:true,start:offsets[0],position:offsets[0],ground:g,velocity:.008,elapsed:0,boost:false};
   dropAt=performance.now();dropWindow=false;
   setPanel('Impacto gravitacional','Aumentá la gravedad cuando la roca se acerque al suelo.','DEMOSTRACIÓN','Esperá el momento adecuado.');
   btn('Aumentar gravedad',()=>{
    if(!impactState?.falling||impactState.boost)return;
    if(!dropWindow){note('Todavía no: esperá a que se acerque al terreno.');return}
    impactState.boost=true;dropWindow=false;note('Aumentaste la gravedad. La roca acelera.');cue('heavy',.2,.85);
   });
  });
 });
}
function clearCombatVoices(){
 const root=$('.d65-combat-voices');
 for(const el of root.children)clearTimeout(el.voiceTimer);
 root.replaceChildren();combatSpeaking=false;
}
function combatDialogue(text,e){
 if(!active||e!==token)return false;
 clearCombatVoices(); // A newer reaction supersedes the previous one, never stack old reactions.
 const root=$('.d65-combat-voices'),el=document.createElement('div');
 el.className='d65-combat-voice';const name=document.createElement('span'),words=document.createElement('p');
 name.textContent='Rival';words.textContent=text;if(!Voces68.text('dominio-v65',text))Voces68.text('dominio-v65-data',text);el.append(name,words);root.append(el);combatSpeaking=true;
 // Readable at a normal pace; the controls remain available throughout.
 const ms=clamp(1600+Array.from(text).length*43,2600,4600);
 el.voiceTimer=setTimeout(()=>{el.remove();combatSpeaking=root.children.length>0},ms);
 return true;
}
async function combatPanel(steps,n=0){
 if(!active)return;phaseBusy=true;const e=token,s=steps[n];
 try{await Promise.all([loadImage(imageURL(s.result)),setShot(s.shot)])}catch(err){phaseBusy=false;setPanel('Reintentar carga',err.message);btn('Reintentar',()=>combatPanel(steps,n));return}
 if(!active||e!==token)return;
 if(s.before)combatDialogue(s.before,e);
 phaseBusy=false;setPanel(s.title,s.prompt,s.phase);
 for(const [v,label] of [['reduce','Reducir gravedad'],['increase','Aumentar gravedad'],['normal','Restablecer gravedad']])btn(label,async()=>{
  if(phaseBusy)return;if(v!==s.answer){note('Vaerath: '+s.hint+' Intentá de nuevo, humana.');return}
  phaseBusy=true;cue('step',.26);if(v==='increase'){cue('heavy',.19);jitter(.45)}
  try{await setShot(s.result)}catch(err){phaseBusy=false;note(err.message);return}
  if(!active||e!==token)return;
  if(s.after)combatDialogue(s.after,e);
  phaseBusy=false;if(n+1<steps.length)combatPanel(steps,n+1);else complete()
 });
}
const combatFirst=[
 {shot:'6B',result:'6C',title:'Frenar el ataque',prompt:'La rival se lanza hacia vos. Elegí cómo frenar su avance.',phase:'COMBATE · 1 DE 3',answer:'increase',hint:'Aumentá su peso para frenar el impulso.',after:'¡Así no hay quien levante una pierna!'},
 {shot:'6C',result:'6D',title:'Recuperación',prompt:'Dejá que la rival recupere la movilidad.',phase:'COMBATE · 1 DE 3',answer:'normal',hint:'Liberá la presión sobre ella.',after:'Bien. No voy a dejar que me sorprendas otra vez. Voy a tener que moverme antes de que consigas aumentar mi peso.'},
 {shot:'6D',result:'6E',title:'Desequilibrar',prompt:'La rival vuelve a avanzar. Hacé que pierda apoyo.',phase:'COMBATE · 2 DE 3',answer:'reduce',hint:'Reducí su peso para que su propio impulso la desequilibre.',after:'¡Mierda! ¡No consigo mantener el equilibrio!'}];
const combatFinal=[{shot:'6F',result:'6G',title:'Neutralizar',prompt:'Acaba de recuperar el apoyo. Impedile levantarse sin lastimarla.',phase:'COMBATE · 3 DE 3',answer:'increase',hint:'Aumentá moderadamente su peso.',before:'Todavía no terminamos.'}];
// The existing 6G narrative line is the sixth approved phrase; do not duplicate it.
function collapsePanel(){
 const actions=['Hacer tierra','Recuperar la concentración','Interrumpir la canalización'];
 setPanel('Interrumpir el Colapso',['Anclate. Recuperá el control de tu cuerpo.','Dejá de perseguir cada roca con tu voluntad.','Cerrá el flujo de poder.'][gameStep],`CONTROL · ${gameStep+1} DE 3`,'Vaerath: '+['Hacé tierra, humana.','Recordá tu entrenamiento.','Interrumpí la canalización.'][gameStep]);
 btn(actions[gameStep],async()=>{
  if(phaseBusy)return;
  if(gameStep<2){cue('breath',.11,gameStep===0?.85:.95);gameStep++;collapsePanel();return}
  phaseBusy=true;const e=token;controls.querySelector('button').disabled=true;
  note('La atracción se interrumpe. La materia cae.');
  try{
    if(!collapseAssets||collapseAssets.m!==mode())await prepareCollapse(mode());
    if(!active||e!==token)return;
    const m=collapseAssets.m,{d,base,mass,attraction,pieces}=collapseAssets,o=d.mass;
    const ground=m==='movil'?.565:.70,dist=ground-(o.y+o.h);
    collapseReleased=true;collapseDebris=[];
    await new Promise(resolve=>{
      releaseFrame={base,mass,attraction,info:o,elapsed:0,dissolve:reduce.matches?.05:.32,duration:reduce.matches?.15:.92,distance:Math.max(.01,dist),mode:m,hit:false,after:0,done:false,resolve,
        cloud:Array.from({length:16},(_,j)=>({vx:(Math.random()-.5)*.42,vy:.03+Math.random()*.1,size:.018+Math.random()*.035})),
        fragments:pieces.map((im,j)=>{const size=d.rocks[j].w*.44,x=o.x+o.w*(.16+.68*(j/Math.max(1,pieces.length-1))),y=o.y+o.h*(.69+.08*(j%2));return {im,x,y,dy:Math.max(.01,ground-y-size*base.width/base.height*im.height/im.width*.5),vx:(j%2?1:-1)*.06,delay:.06+j*.045,spin:(j%2?1:-1)*.65,size}})};
    });
  }catch(err){if(!active||e!==token)return;phaseBusy=false;note('No se pudo preparar la caída. Reintentá.');controls.querySelector('button').disabled=false;console.warn('[v65.5]',err);return}
  if(!active||e!==token)return;await setShot('8B');releaseFrame=null;if(!active||e!==token)return;
   phaseBusy=false;await complete(true);
 });
}
async function startGame(kind){
 if(locked||phaseBusy||!active)return;locked=true;stopTyping();gameType=kind;section.dataset.game=kind;gameStep=0;round=0;dialog.hidden=true;section.classList.add('playing');const e=token;phaseBusy=true;
 try{
  if(kind==='evalLift'||kind==='evalLower'){if(kind==='evalLift'){lifted.clear();if(!stage||stage.k!=='1')await setupLayer('1')}else if(!stage){await setupLayer('1');if(selected>=0){goals[selected]=offsets[selected]=mode()==='movil'?-.105:-.15;lifted.add(selected)}}setPanel(kind==='evalLift'?'Primera demostración':'Recuperar la gravedad',kind==='evalLift'?'Tocá una de las cinco piedras para levantarla.':'Tocá la piedra suspendida para devolverla a su posición.','EVALUACIÓN DEL SELLO');layoutTargets()}
  else if(kind==='precision'){lifted.clear();precisionLower=false;await setupLayer('3');precisionPanel()}
  else if(kind==='demoSink'){if(!stage||stage.k!=='4')await setupLayer('4');setPanel('Compresión','Probá aumentar el peso de la roca del primer plano.','DEMOSTRACIÓN');btn('Aumentar gravedad',()=>{if(phaseBusy)return;setGravity(1,150);burstDust(1,.5);const e=token;phaseBusy=true;settle(e).then(ok=>{if(ok&&active&&e===token){cue('stone',.35,.8);jitter(.35);phaseBusy=false;complete()}})})}
  else if(kind==='intensity'){if(!stage||stage.k!=='4')await setupLayer('4');compressionBaseline=permanentSink;setGravity(1,100);setPanel('Control de intensidad','Restablecé la roca de primer plano antes de practicar.','PREPARACIÓN');note('La piedra amarilla sigue suspendida. El daño del terreno permanece.');await settle(e);gravity=objectGravity[0];intensityPanel()}
  else if(kind==='impact'){await warmShot('5B');if(!stage||stage.k!=='5A'){await setupLayer('5A');offsets[0]=goals[0]=groundOffset(0)}retryImpact()}
  else if(kind==='field'){if(!stage||stage.k!=='7'){await setupLayer('7');offsets=fieldGround.slice();goals=fieldGround.slice()}setPanel('Dominio del campo','Extendé tu influencia sobre la zona de entrenamiento.','DEMOSTRACIÓN');btn('Reducir gravedad en la zona',async()=>{if(phaseBusy)return;phaseBusy=true;fieldActivated=true;section.classList.add('d65-field-active');goals.fill(0);const q=token;for(let j=0;j<goals.length;j++)burstDust(j,.24);if(!await settle(q,2000))return;phaseBusy=false;complete()})}
  else if(kind==='combat'||kind==='combatLast'){locked=false;phaseBusy=false;return combatPanel(kind==='combat'?combatFirst:combatFinal)}
  else if(kind==='restoreCombat'){setPanel('Final del combate','La rival se rindió. Liberá la presión.','COMBATE · VICTORIA');btn('Restablecer gravedad',async()=>{if(phaseBusy)return;phaseBusy=true;await setShot('6H');if(!active||e!==token)return;phaseBusy=false;complete()})}
  else if(kind==='collapse'){await warmShot('8B');collapsePanel()}
 }catch(err){setPanel('No se pudo cargar el entrenamiento',err.message,'REINTENTAR');btn('Reintentar',()=>{phaseBusy=false;locked=false;startGame(kind)});console.error('[v65]',err)}
 if(!active||e!==token)return;locked=false;phaseBusy=false;
}
async function finish(){if(!active||finished||locked)return;locked=true;stopTyping();dialog.hidden=true;game.hidden=true;section.classList.add('ending');const e=token;await wait(reduce.matches?100:2600);if(!active||e!==token)return;dip.classList.add('dark');await wait(reduce.matches?50:1200);if(!active||e!==token)return;finished=true;audioStop();try{Aud.setTrillaMix(0,null)}catch(_){};try{sessionStorage.setItem('basgiath.v65.finished','1')}catch(_){};window.dispatchEvent(new CustomEvent('basgiath:escena5-completa',{detail:{capacidades:{levitacion:'Avanzado',compresion:'Avanzado',precision:'Avanzado',impacto:'Intermedio',combate:'Intermedio',campo:'Intermedio',colapso:'Experimental, sin dominio'}}}));}
function advance(){if(!active||locked||phaseBusy||gameType||finished)return;if(typing){reveal();return}if(index===lines.length-1){finish();return}if(lines[index]?.game){startGame(lines[index].game);return}show(index+1)}
next.onclick=advance;
function key(e){if(!active||finished||e.repeat||e.target.closest('button,input,a'))return;if(['evalLift','evalLower','precision'].includes(gameType)&&/^[1-6]$/.test(e.key)){rockClick(+e.key-1);return}if(!gameType&&(e.code==='Space'||e.key==='Enter')){e.preventDefault();advance()}}

async function orient(){
 if(!active)return;
 if(shot==='8A'){if(releaseFrame)return;try{await prepareCollapse(mode());seedCollapseDebris()}catch(err){console.warn(err)}return}
 if(!stage)return;const e=token,k=stage.k;
 try{
   await setupLayer(k,null,true);if(!active||e!==token)return;
   if(k==='7'){offsets=fieldActivated?goals.map(()=>0):fieldGround.slice();goals=offsets.slice()}
   else if(k==='4'){setGravity(0,objectGravity[0],true);setGravity(1,objectGravity[1],true)}
   else if(k==='5A'){impactState=null;dropAt=0;dropWindow=false;offsets[0]=goals[0]=groundOffset(0);if(gameType==='impact'){phaseBusy=false;retryImpact('El encuadre cambió. Podés repetir el ejercicio.')}}
   else if(k==='1'||k==='3'){offsets=stage.info.rocks.map((o,j)=>lifted.has(j)?(k==='1'?(mode()==='movil'?-.105:-.15):G651.lift(j,mode())):0);goals=offsets.slice()}
   velocities=goals.map(()=>0);layoutTargets();paint(0)
 }catch(err){note(err.message)}
}
function enter(){if(active)leave();active=true;clearCombatVoices();precisionLower=false;token++;index=-1;shot='';falling=null;impactState=null;objectGravity=[100,100];permanentSink=0;damageLevel=0;renderedDamage=0;compressionBaseline=0;collapseAssets=null;fieldActivated=false;collapseReleased=false;collapseApproach=null;releaseFrame=null;dust=[];collapseDebris=[];finished=locked=phaseBusy=false;gameType='';dropAt=0;selected=-1;lifted.clear();clearLayer();particles=[];section.hidden=false;section.className='';dip.classList.add('dark');dialog.hidden=false;game.hidden=true;next.onclick=advance;pause(reduce.matches);last=0;raf=requestAnimationFrame(frame);audioEpoch++;unlock.hidden=Aud.ctx?.state==='running';if(Aud.ctx?.state==='running')audioStart();safeMood('mist');audioTimer=setInterval(()=>{if(!active||document.hidden||finished)return;if(['2','3','4','7','9'].includes(shot))cue('breath',.09)},3200);window.addEventListener('keydown',key);mq.addEventListener('change',orient);show(0);}
function leave(){token++;active=false;clearCombatVoices();releaseFrame?.resolve?.();locked=false;finished=false;falling=null;releaseFrame=null;collapseApproach=null;phaseBusy=false;dropAt=0;stopTyping();cancelAnimationFrame(raf);clearLayer();imageCache.clear();layerCache.clear();collapseAssets=null;particles=[];dust=[];collapseDebris=[];source.removeAttribute('srcset');img.removeAttribute('src');layer.width=layer.height=fx.width=fx.height=1;audioStop();section.hidden=true;window.removeEventListener('keydown',key);mq.removeEventListener('change',orient);try{Aud.setTrillaMix(null,null)}catch(_){}}
E.Scenes[ID]={canvas:false,enter,leave};
window.__basgiathDominio={status:()=>({active,index,shot,finished,locked,game:gameType,step:gameStep,round,precisionLower,gravity,lifted:[...lifted],selected,layer:stage?.k,mode:mode(),dropWindow,phaseBusy,lines:lines.length,gravityByRock:[...objectGravity],permanentSink,damageLevel,offsets:[...offsets],goals:[...goals],fieldActivated,combatSpeaking,collapseImpact:releaseFrame?.hit??false,collapseElapsed:releaseFrame?.elapsed??null,renderedDamage,ground:stage?stage.info.rocks.map((_,j)=>groundOffset(j)):[],area:stage?area():null,impact:impactState?{...impactState}:null})};
})();
