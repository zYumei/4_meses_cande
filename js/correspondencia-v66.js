/* Basgiath v66.1 — Escena 6: Correspondencia confidencial. Módulo independiente. */
(()=>{
'use strict';
const ID=19, NEXT=20, A='assets/regreso/v66/';
const scene=document.createElement('section');scene.id='correo66';scene.hidden=true;
scene.setAttribute('aria-label','Correspondencia confidencial');
scene.innerHTML=`<div class="c66-world"><canvas aria-label="Escenario de la correspondencia"></canvas><div class="c66-shade"></div></div>
<header class="c66-head"><small>COLEGIO DE GUERRA DE BASGIATH</small><h1>Correspondencia confidencial</h1><p>3 de abril · <span class="c66-loc">Pasillos de Basgiath</span></p><div class="c66-progress" role="progressbar" aria-label="Progreso" aria-valuemin="0" aria-valuemax="100"><i></i></div></header>
<button class="c66-unlock" hidden>Activar sonido</button>
<div class="c66-panel"><div class="c66-card" aria-live="polite" aria-atomic="true"><small></small><p></p></div><div class="c66-actions"></div></div><div class="c66-error" hidden role="alert"></div>`;
document.body.append(scene);
const $=s=>scene.querySelector(s),canvas=$('canvas'),ctx=canvas.getContext('2d'),card=$('.c66-card'),who=$('.c66-card small'),line=$('.c66-card p'),actions=$('.c66-actions'),err=$('.c66-error'),unlock=$('.c66-unlock');
const mq=matchMedia('(orientation: portrait)'), reduced=matchMedia('(prefers-reduced-motion: reduce)'), mode=()=>mq.matches?'movil':'pc';
const cache=new Map(), allModes=['pc','movil'];
let layout,layoutPromise,active=false,serial=0,at=0,busy=false,typing=0,full='',state='1A',anim=null,raf=0,ready=false,view={x:0,y:0,w:1,h:1},returnToLetter=false,returnAfterRead=false,letterSide=1,loop=null,audioSerial=0,ambient=null;
const N=(shot,who,text)=>({shot,who,text}), X=(shot,label,action)=>({shot,label,action});
const C='Cande',V='Vaerath · En tu mente',M='Cande · En tu mente',P='Cande · Pensamiento',S='Escriba';
const nodes=[{"shot":"1A","who":"Escriba","text":"¿Joaquina Candelaria Sanchez Marzuil?"},{"shot":"1A","who":"Cande","text":"Sí, soy yo."},{"shot":"1B","who":"Escriba","text":"Te estuve buscando."},{"shot":"1B","who":"Escriba","text":"Tengo una correspondencia de carácter reservado a tu nombre."},{"shot":"1B","who":"Cande","text":"¿Correspondencia? Los cadetes de primer año no podemos recibir cartas del exterior."},{"shot":"1B","who":"Escriba","text":"Lo sé. Pero esto no figura como correspondencia personal. Llegó por los registros internos con autorización del coronel Lewis Markham."},{"shot":"1B","who":"Cande","text":"¿Del coronel Markham?"},{"shot":"1B","who":"Escriba","text":"Así es. Las instrucciones son bastante claras. Entrega personal y apertura exclusiva por la destinataria."},{"shot":"1B","who":"Cande","text":"¿Sabés de qué se trata?"},{"shot":"1B","who":"Escriba","text":"No. No estoy autorizado a examinar su contenido. Ninguno de los escribas que lo recibió antes que yo lo estaba."},{"shot":"1C","who":"Escriba","text":"Mi responsabilidad termina cuando esté en tus manos. Te recomiendo abrirlo en privado."},{"shot":"1C","label":"Recibir el documento","action":"receive"},{"shot":"1C","who":"Cande","text":"Entendido. Gracias."},{"shot":"1C","who":"Escriba","text":"Buenas tardes, jinete."},{"shot":"1C","who":"Cande · Pensamiento","text":"¿Qué podría querer Markham de mí?"},{"shot":"1C","who":"Vaerath · En tu mente","text":"Curioso. Has enfrentado peligros mucho mayores y ahora un trozo de pergamino consigue perturbarte."},{"shot":"1C","who":"Cande · En tu mente","text":"Acabo de recibir un documento del coronel Markham. Ni siquiera sé por qué."},{"shot":"1C","who":"Vaerath · En tu mente","text":"Entonces abrilo. Dudo que encuentres las respuestas observando el exterior."},{"shot":"1C","who":"Cande · En tu mente","text":"En mi habitación. No quiero abrirlo acá."},{"shot":"2","who":"Cande","text":"Bien... Veamos de qué se trata."},{"shot":"2","who":"Vaerath · En tu mente","text":"Al fin."},{"shot":"2","who":"Cande","text":"¿Siempre tenés que ser tan impaciente?"},{"shot":"2","who":"Vaerath · En tu mente","text":"Tengo siglos de paciencia. Vos conseguís agotarla en cuestión de minutos."},{"shot":"2","label":"Acercarse al escritorio","action":"approach"},{"shot":"3A","who":"Cande · Pensamiento","text":"El sello está intacto. Nadie parece haberlo abierto."},{"shot":"3A","who":"Cande","text":"Tiene un sello oficial..."},{"shot":"3A","label":"Dar vuelta el documento","action":"flipFront"},{"shot":"3B","who":"Cande","text":"Mi nombre completo... Y está firmado por Markham."},{"shot":"3B","who":"Cande","text":"¿Tendrá algo que ver con mi sello? Quizás estén investigando lo que pasó durante el entrenamiento."},{"shot":"3B","who":"Vaerath · En tu mente","text":"Los humanos tienen una extraña fascinación por registrar aquello que no comprenden."},{"shot":"3B","who":"Cande","text":"Eso no me tranquiliza demasiado."},{"shot":"3B","label":"Volver a dar vuelta el documento","action":"flipBack"},{"shot":"3A","who":"Cande","text":"Supongo que no voy a averiguarlo hasta que lo abra."},{"shot":"3A","label":"Romper el sello de lacre","action":"breakSeal"},{"shot":"broken","label":"Abrir el documento","action":"openOfficial"},{"shot":"4","who":"Cande","text":"¿Para Cande...?"},{"shot":"4","who":"Cande","text":"Esto no es una orden del coronel."},{"shot":"4","who":"Cande","text":"La firma, el sello, los registros... Todo lo que había afuera estaba ahí para proteger esta carta."},{"shot":"4","who":"Vaerath · En tu mente","text":"Quienquiera que la haya enviado sabía muy bien lo que hacía."},{"shot":"4","label":"Extraer el sobre personal","action":"extract"},{"shot":"personal","who":"Cande","text":"Hace meses que no recibo noticias de afuera..."},{"shot":"personal","who":"Vaerath · En tu mente","text":"Tu corazón se ha acelerado."},{"shot":"personal","who":"Cande","text":"No empieces..."},{"shot":"personal","who":"Vaerath · En tu mente","text":"Tranquila, humana. Este momento es tuyo."},{"shot":"personal","label":"Abrir el sobre personal","action":"openPersonal"},{"shot":"personalOpen","label":"Extraer y desplegar la carta","action":"unfold"},{"shot":"5","who":"Cande · Pensamiento","text":"Todo esto... ¿solo para hacerme llegar una carta?"},{"shot":"5","label":"Leer la carta","action":"read"},{"shot":"5","who":"Cande","text":"Ojalá pudiera responderle. Seguramente todavía se pregunta si la carta llegó."},{"shot":"5","who":"Vaerath · En tu mente","text":"¿Acaso te ha entristecido, Cande?"},{"shot":"5","who":"Cande · En tu mente","text":"No. Todo lo contrario. Es que, después de tantos meses, por fin tengo algo de él entre mis manos y ni siquiera puedo decirle que estoy bien."},{"shot":"5","who":"Vaerath · En tu mente","text":"Por lo visto, ese humano no entiende demasiado bien las prohibiciones de Basgiath."},{"shot":"5","who":"Cande · En tu mente","text":"Las entiende perfectamente. Por eso se tomó tanto trabajo."},{"shot":"5","who":"Vaerath · En tu mente","text":"Entonces conservá esa carta. Cuando finalmente puedas responderle, tendrás mucho que contarle."},{"shot":"5","who":"Cande · En tu mente","text":"Eso pienso hacer."},{"shot":"5","who":"Cande · En voz baja","text":"Te extraño, amor. Te amo."},{"shot":"5","label":"Guardar la carta","action":"saveLetter"},{"shot":"saved","label":"Continuar","action":"finish"}];
const readAt=nodes.findIndex(n=>n.action==='read'),postStart=readAt+1;
const LETTER={"saludo":"Para mi amada garritas","parrafos":["Felices cuatro meses, mi amor.","No sé si te imaginás todo lo que tuve que hacer para conseguir que esta carta llegue hasta tus manos. Como bien sabés, durante el primer año en el Cuadrante de Jinetes no está permitido mantener comunicación con quienes están fuera de Basgiath. Así que tuve que recurrir a unos cuantos favores y encontrar una manera de hacerla llegar sin levantar sospechas. Decidí hacerla pasar por una comunicación oficial del coronel Lewis Markham. Espero que no me delates por semejante atrevimiento.","Hoy cumplimos cuatro meses, y no puedo evitar pensar en todo lo que vivimos desde que empezó esta historia nuestra. Fueron meses llenos de cosas nuevas y de recuerdos que me gustaría guardar para siempre.","Nos egresamos. Vivimos juntos algo único en el tan amado 4 de diciembre. Y hoy vamos a poder pasar mi cumpleaños juntos. Cuando miro todo lo que pasó durante estos meses, y también lo que vivimos antes de llegar hasta acá, me doy cuenta de que no podría desear una vida distinta a la que tengo si puedo seguir compartiéndola con vos.","No importa qué tan lejos estés, ni cuántas montañas o murallas haya entre nosotros. Sos el amor de mi vida. Sos todo lo que necesito y, mientras te tenga a mi lado, siento que todo está bien. No hay fortaleza, cuadrante ni dragón que pueda cambiar lo que siento por vos.","Te amo demasiado, mi violencia. Muchísimo más de lo que podría explicarte en una carta.","Espero que puedas superar este primer año en Basgiath y que Vaerath te acompañe en cada paso. Sé que no debe ser fácil, pero quiero que llegues al otro lado de todo esto. Y, cuando finalmente estés en segundo año, espero que podamos volver a escribirnos sin tener que recurrir a favores, secretos ni intermediarios.","Hasta entonces, voy a tener que conformarme con hacerte llegar estas palabras y esperar que, cuando las leas, puedas sentir aunque sea un poquito de todo el amor que te tengo.","Felices cuatro meses, mi amor."],"firma":"— E","caras":[{"saludo":"Para mi amada garritas","parrafos":["Felices cuatro meses, mi amor.","No sé si te imaginás todo lo que tuve que hacer para conseguir que esta carta llegue hasta tus manos. Como bien sabés, durante el primer año en el Cuadrante de Jinetes no está permitido mantener comunicación con quienes están fuera de Basgiath. Así que tuve que recurrir a unos cuantos favores y encontrar una manera de hacerla llegar sin levantar sospechas. Decidí hacerla pasar por una comunicación oficial del coronel Lewis Markham. Espero que no me delates por semejante atrevimiento.","Hoy cumplimos cuatro meses, y no puedo evitar pensar en todo lo que vivimos desde que empezó esta historia nuestra. Fueron meses llenos de cosas nuevas y de recuerdos que me gustaría guardar para siempre.","Nos egresamos. Vivimos juntos algo único en el tan amado 4 de diciembre. Y hoy vamos a poder pasar mi cumpleaños juntos. Cuando miro todo lo que pasó durante estos meses, y también lo que vivimos antes de llegar hasta acá, me doy cuenta de que no podría desear una vida distinta a la que tengo si puedo seguir compartiéndola con vos."]},{"parrafos":["No importa qué tan lejos estés, ni cuántas montañas o murallas haya entre nosotros. Sos el amor de mi vida. Sos todo lo que necesito y, mientras te tenga a mi lado, siento que todo está bien. No hay fortaleza, cuadrante ni dragón que pueda cambiar lo que siento por vos.","Te amo demasiado, mi violencia. Muchísimo más de lo que podría explicarte en una carta.","Espero que puedas superar este primer año en Basgiath y que Vaerath te acompañe en cada paso. Sé que no debe ser fácil, pero quiero que llegues al otro lado de todo esto. Y, cuando finalmente estés en segundo año, espero que podamos volver a escribirnos sin tener que recurrir a favores, secretos ni intermediarios.","Hasta entonces, voy a tener que conformarme con hacerte llegar estas palabras y esperar que, cuando las leas, puedas sentir aunque sea un poquito de todo el amor que te tengo.","Felices cuatro meses, mi amor."],"firma":"— E"}]};
const foleyNames=['receive','place','turn','wax-crack','wax-pieces','official-open','extract','personal-open','paper-out','paper-fold','store'];
const foleyRaw=new Map(),foleyBuffers=new Map(),foleyPlaying=new Set();
let foleyLoad,foleyDecode;
function preloadFoley(){
 if(!foleyLoad)foleyLoad=Promise.all(foleyNames.map(async name=>{const r=await fetch(A+'foley/'+name+'.wav');if(!r.ok)throw Error('Falta audio '+name);foleyRaw.set(name,await r.arrayBuffer())})).catch(e=>{foleyLoad=null;console.warn('[v66.1] audio',e)});
 return foleyLoad;
}
function decodeFoley(){
 if(!Aud.ctx)return Promise.resolve();
 if(!foleyDecode)foleyDecode=preloadFoley().then(()=>Promise.all([...foleyRaw].filter(([k])=>!foleyBuffers.has(k)).map(async ([k,raw])=>{try{foleyBuffers.set(k,await Aud.ctx.decodeAudioData(raw.slice(0)))}catch(e){console.warn('[v66.1] audio '+k,e)}}))).finally(()=>{foleyDecode=null});
 return foleyDecode;
}
function foley(name,gain=.72){
 try{const buffer=foleyBuffers.get(name);if(!buffer||!Aud.ctx||Aud.ctx.state!=='running')return;
 const src=Aud.ctx.createBufferSource(),g=Aud.ctx.createGain();src.buffer=buffer;g.gain.value=gain;src.connect(g);g.connect(Aud.sfxBus);foleyPlaying.add(src);
 src.onended=()=>{foleyPlaying.delete(src);try{src.disconnect();g.disconnect()}catch(_){}};src.start();
 }catch(_){}
}
function stopFoley(){for(const src of foleyPlaying){try{src.stop()}catch(_){}}foleyPlaying.clear()}
const cues={
 receive:[[.07,'receive',.62]],approach:[],flipFront:[[.035,'turn',.67]],flipBack:[[.035,'turn',.67]],
 breakSeal:[[.10,'wax-crack',.66],[.92,'wax-pieces',.52]],openOfficial:[[.08,'official-open',.72]],
 extract:[[.02,'extract',.67]],openPersonal:[[.10,'personal-open',.69]],
 unfold:[[.02,'paper-out',.62],[.51,'paper-fold',.65],[.76,'paper-fold',.58]],
 saveLetter:[[.04,'paper-fold',.62],[.23,'paper-fold',.62],[.55,'store',.68],[.85,'personal-open',.48]]
};

const stills=['1A','1B','1C','2','3A','3B','4','5','10','desk'];
const parts=['back','front','unsealed','seal','flap','open','pocket','empty','left5','right5','paper5','frags5'];
function load(name){
 if(cache.has(name))return cache.get(name);
 const p=window.BasgiathCompat.loadImage(A+name);
 cache.set(name,p);p.catch(()=>{if(cache.get(name)===p)cache.delete(name)});return p;
}
const images=new Map();
function fetchImage(name){const e=serial;return load(name).then(im=>{if(active&&serial===e)images.set(name,im);return im})}
const get=name=>images.get(name), im=(key,m=mode())=>get(key+'-'+m+'.webp');
function getLayout(){return layoutPromise||(layoutPromise=fetch(A+'layout.json').then(r=>{if(!r.ok)throw Error('Faltan coordenadas');return r.json()}).then(d=>layout=d).catch(e=>{layoutPromise=null;throw e}))}
async function all(){
 const names=[...allModes.flatMap(m=>[...stills,...parts].map(k=>k+'-'+m+'.webp')),
 ...allModes.flatMap(m=>[1,2].map(i=>'paper5-written-'+i+'-'+m+'.webp')),
 'letter-side-1.webp','letter-side-2.webp','seal.webp','personal-closed.webp','personal-open.webp','paper.webp','personal-flap-closed.webp','personal-flap-open.webp','personal-body.webp','personal-pocket.webp','8_solapa_cerrada.png','8_solapa_abierta.png',...Array.from({length:6},(_,i)=>`7_fragmento_0${i+1}.png`)];
 const start=serial, preferred=mode();names.sort((a,b)=>Number(b.includes('-'+preferred+'.'))-Number(a.includes('-'+preferred+'.')));
 await Promise.all([getLayout(),preloadFoley()]);
 const batch=window.BasgiathCompat?.mobile?2:5;
 for(let i=0;i<names.length;i+=batch){if(!active||start!==serial)return;await Promise.all(names.slice(i,i+batch).map(fetchImage));}
}
const lerp=(a,b,t)=>a+(b-a)*t, ease=t=>t*t*(3-2*t), mix=(a,b,t)=>a.map((x,i)=>lerp(x,b[i],t));
function draw(im,b,alpha=1,rot=0){
 if(!im||!b||b[2]<=0||b[3]<=0||alpha<=0)return;
 ctx.save();ctx.globalAlpha=alpha;ctx.translate(b[0]+b[2]/2,b[1]+b[3]/2);ctx.rotate(rot);ctx.drawImage(im,-b[2]/2,-b[3]/2,b[2],b[3]);ctx.restore();
}
function shadow(b,a=.32){
 ctx.save();ctx.translate(b[0]+b[2]/2,b[1]+b[3]*.91);ctx.scale(1,.26);
 const g=ctx.createRadialGradient(0,0,0,0,0,b[2]*.55);g.addColorStop(0,`rgba(13,5,0,${a})`);g.addColorStop(1,'rgba(13,5,0,0)');ctx.fillStyle=g;ctx.fillRect(-b[2]*.6,-b[2]*.6,b[2]*1.2,b[2]*1.2);ctx.restore();
}
function envBox(m){return layout[m].back}
function openMap(m,b){
 const d=layout[m], ob=d.openbody, e=d.back, sx=e[2]/ob[2],sy=e[3]/ob[3],X=e[0]-ob[0]*sx,Y=e[1]-ob[1]*sy;
 return [X+b[0]*sx,Y+b[1]*sy,b[2]*sx,b[3]*sy];
}
function frontBox(m){const b=envBox(m);return b.slice()}
function personalStart(m){return openMap(m,layout[m].innerbox)}
function personalEnd(m){const d=layout[m], b=d.back, q=personalStart(m);return [b[0]+b[2]*.15,b[1]-b[3]*.05,b[2]*.7,b[2]*.7*get('personal-closed.webp').height/get('personal-closed.webp').width]}
function officialSide(m){return layout[m].left5}
function personalSide(m){return layout[m].right5}
function openBodyBox(m,b){const p=get('personal-open.webp'),body=get('personal-body.webp'),h=b[3]*p.height/body.height;return [b[0],b[1]+b[3]-h,b[2],h]}
function drawPart(k,m,b,alpha=1,rot=0){draw(im(k,m),b||layout[m][k],alpha,rot)}
function drawFinal(m,opacity=1){
 const d=layout[m];
 // actual approved paper and envelopes, while preserving the original 3A background
 for(const k of ['left5','right5','frags5']){if(k==='right5')shadow(d[k],.23*opacity);drawPart(k,m,d[k],opacity);}
 draw(im('paper5-written-'+letterSide,m),d.paper5,opacity);
}
function sideBody(m){const d=layout[m],q=d.right5,ob=get('personal-open.webp'),body=get('personal-body.webp');const h=q[3]*body.height/ob.height;return [q[0],q[1]+q[3]-h,q[2],h]}
function drawSaved(m){const d=layout[m];drawPart('left5',m,d.left5);drawPart('frags5',m,d.frags5);const b=sideBody(m);shadow(b,.23);draw(get('personal-closed.webp'),b,1,m==='pc'?.13:.08)}
function drawBroken(m,t=1){
 const d=layout[m],b=d.back;shadow(b);drawPart('unsealed',m);
 const s=d.seal;const target=[
 [s[0]-s[2]*.05,s[1]+s[3]*.04,s[2]*.57,s[3]*.92],
 [s[0]+s[2]*.47,s[1]+s[3]*.09,s[2]*.48,s[3]*.8],
 [s[0]-s[2]*.37,s[1]+s[3]*1.36,s[2]*.15,s[3]*.16],
 [s[0]+s[2]*.16,s[1]+s[3]*1.44,s[2]*.31,s[3]*.27],
 [s[0]-s[2]*.2,s[1]+s[3]*1.58,s[2]*.09,s[3]*.1],
 [s[0]+s[2]*.56,s[1]+s[3]*1.55,s[2]*.10,s[3]*.11]];
 if(t<.13)drawPart('seal',m,s,1-t/.13);
 target.forEach((b,i)=>{const start=[s[0]+s[2]*(i===1?.45:.12),s[1]+s[3]*.35,b[2],b[3]],q=mix(start,b,ease(t));q[1]-=Math.sin(Math.PI*t)*s[3]*(i<2?.10:.3);draw(get(`7_fragmento_0${i+1}.png`),q,Math.min(1,t*8),Math.sin(Math.PI*t)*(i%2?.17:-.12))});
}
function deskState(m,s){
 const d=layout[m],b=d.back;
 if(s==='3A'){draw(im('3A',m),[0,0,...d.size]);return}
 if(s==='3B'){shadow(b);drawPart('front',m,frontBox(m));return}
 if(s==='broken'){drawBroken(m);return}
 if(s==='4'){shadow(b);drawPart('open',m,openMap(m,d.open));return}
 if(s==='personal'||s==='personalOpen'){
  drawPart('left5',m,officialSide(m));drawPart('frags5',m,d.frags5);
  const q=personalEnd(m);shadow(q,.24);draw(get(s==='personal'?'personal-closed.webp':'personal-open.webp'),s==='personal'?q:openBodyBox(m,q));return;
 }
 if(s==='5'){drawFinal(m);return}
 if(s==='saved'){drawSaved(m);return}
}
function foldedSheet(m,box,open,side=1){
 const face=im('paper5-written-'+side,m),reverse=im('paper5-written-'+(3-side),m);
 const [x,y,w,h]=box, cuts=m==='pc'?[0,.37,.635,1]:[0,.29,.60,1];
 const r=Math.max(0,Math.min(1,open));
 function strip(idx,y0,hh,back=false){
  if(Math.abs(hh)<.5)return;
  const src=back?reverse:face,s0=cuts[idx],s1=cuts[idx+1],sh=(s1-s0)*src.height;
  ctx.save();
  if(hh<0){ctx.translate(x,y0);ctx.scale(1,-1);ctx.drawImage(src,0,s0*src.height,src.width,sh,0,0,w,-hh)}
  else ctx.drawImage(src,0,s0*src.height,src.width,sh,x,y0,w,hh);
  ctx.restore();
 }
 const h0=h*cuts[1],h1=h*(cuts[2]-cuts[1]),h2=h*(1-cuts[2]);
 strip(0,y,h0);
 if(r<.5){
  const v=Math.cos(Math.PI*(1-ease(r*2))),hh=h1*v;
  strip(1,y+h0,hh,hh<0);
  // The lower third is still folded against the middle section.
  strip(2,y+h0+hh,-hh*.36,hh>0);
 }else{
  strip(1,y+h0,h1);
  const v=Math.cos(Math.PI*(1-ease((r-.5)*2))),hh=h2*v;
  strip(2,y+h0+h1,hh,hh<0);
 }
}
function deskAnim(m,a,u){
 const d=layout[m],b=d.back,p=ease(u),k=a.kind;
 if(k==='flipFront'||k==='flipBack'){
  const f=k==='flipFront',src=u<.5?(f?'back':'front'):(f?'front':'back');
  const angle=Math.PI*p, w=b[2]*Math.max(.012,Math.abs(Math.cos(angle))),q=[b[0]+(b[2]-w)/2,b[1]-Math.sin(Math.PI*p)*b[3]*.22,w,b[3]*(1-.08*Math.sin(Math.PI*p))];
  shadow(b,.25-.14*Math.sin(Math.PI*p));drawPart(src,m,q);return;
 }
 if(k==='breakSeal'){drawBroken(m,p);return}
 if(k==='openOfficial'){
  // flap rotates about its hinge; compressed silhouette passes through edge-on.
  const ob=openMap(m,d.open),fl=d.flap,hinge=b[1],h=hinge-ob[1];
  shadow(b);
  if(u<.075){drawBroken(m,1);return}
  // Keep the body and the wax fragments stationary. Only the flap changes height.
  ctx.save();ctx.beginPath();ctx.rect(ob[0]-3,hinge,ob[2]+6,ob[1]+ob[3]-hinge+4);ctx.clip();drawPart('open',m,ob);ctx.restore();
  if(u<.5){
   const r=ease((u-.075)/.425);
   drawPart('flap',m,[fl[0],hinge,fl[2],Math.max(1,fl[3]*(1-r))]);
  }else{
   const r=ease((u-.5)*2);
   // Use the original open flap pixels above its hinge, compressed vertically during rotation.
   const op=im('open',m),sourceHeight=d.open[3]*h/ob[3];
   if(r>0){ctx.save();ctx.drawImage(op,0,0,op.width,sourceHeight,ob[0],hinge-h*r,ob[2],Math.max(1,h*r));ctx.restore();}
  }return;
 }
 if(k==='extract'){
  const ob=openMap(m,d.open), st=personalStart(m), end=personalEnd(m);
  if(u<.58){
   const r=ease(u/.58);drawPart('empty',m,ob);const q=mix(st,[st[0],st[1]-b[3]*.72,st[2],st[3]],r);
   draw(get('personal-closed.webp'),q);drawPart('pocket',m,openMap(m,d.pocket));
  }else{
   const r=ease((u-.58)/.42), left=mix(ob,officialSide(m),r);drawPart('empty',m,left,1-r);drawPart('left5',m,officialSide(m),r);drawPart('frags5',m,d.frags5,r);
   draw(get('personal-closed.webp'),mix([st[0],st[1]-b[3]*.72,st[2],st[3]],end,r));
  }return;
 }
 if(k==='openPersonal'){
  drawPart('left5',m,officialSide(m));drawPart('frags5',m,d.frags5);
  const q=personalEnd(m),o=openBodyBox(m,q);
  if(u<.10){draw(get('personal-closed.webp'),q);return}
  draw(get('personal-body.webp'),q);
  if(u<.5){const f=1-ease((u-.10)/.40);draw(get('personal-flap-closed.webp'),[q[0],q[1],q[2],Math.max(1,q[3]*f)]);}
  else{const f=ease((u-.5)*2),h=(q[1]-o[1])*f;draw(get('personal-flap-open.webp'),[q[0],q[1]-h,q[2],Math.max(1,h)]);}
  return;
 }
 if(k==='unfold'){
  drawPart('left5',m,officialSide(m));drawPart('frags5',m,d.frags5);
  const body=personalEnd(m),st=openBodyBox(m,body),en=personalSide(m),b=d.paper5;
  const folded=[body[0]+body[2]*.12,body[1]+body[3]*.08,body[2]*.76,body[3]*.52];
  if(u<.34){
   const r=ease(u/.34);draw(get('personal-open.webp'),st);
   const q=folded.slice();q[1]-=r*body[3]*.93;
   // show one third of the actual sheet while the lower pocket occludes it.
   const paper=get('letter-side-1.webp');ctx.save();ctx.drawImage(paper,0,0,paper.width,paper.height/3,q[0],q[1],q[2],q[3]);ctx.restore();
   draw(get('personal-pocket.webp'),body);return;
  }
  const r=ease((u-.34)/.66),move=mix(st,en,r);shadow(move,.19);if(r<.88)draw(get('personal-open.webp'),move,1,.14*r);else drawPart('right5',m,move);
  const from=folded.slice();from[1]-=body[3]*.93;
  const foldedFull=[from[0],from[1],from[2],from[3]*3];
  const travel=ease(Math.min(1,r/.27)),opening=Math.max(0,(r-.27)/.73);
  const q=mix(foldedFull,b,travel);
  foldedSheet(m,q,opening,1);
  if(r>.97)draw(im('paper5-written-1',m),b,(r-.97)/.03);
  return;
 }
 if(k==='saveLetter'){
  drawPart('left5',m,d.left5);drawPart('frags5',m,d.frags5);
  const body=sideBody(m),ob=d.right5,paper=get('letter-side-'+letterSide+'.webp'),pb=d.paper5;
  if(u<.49){
   drawPart('right5',m,ob);
   const r=Math.min(1,u/.49);
   foldedSheet(m,pb,1-r,letterSide);
  }else if(u<.83){
   drawPart('right5',m,ob);
   const r=ease((u-.49)/.34),q=mix([pb[0],pb[1],pb[2],pb[3]/3],[body[0]+body[2]*.10,body[1]+body[3]*.20,body[2]*.80,body[3]*.54],r);
   ctx.save();ctx.drawImage(paper,0,0,paper.width,paper.height/3,q[0],q[1],q[2],q[3]);ctx.restore();
   draw(get('personal-pocket.webp'),body);
  }else{
   const r=ease((u-.83)/.17);draw(get('personal-body.webp'),body);
   if(r<.5){const h=(body[1]-ob[1])*(1-r*2);draw(get('personal-flap-open.webp'),[body[0],body[1]-h,body[2],Math.max(1,h)])}
   else draw(get('personal-flap-closed.webp'),[body[0],body[1],body[2],Math.max(1,body[3]*(r*2-1))]);
   if(r>.90)draw(get('personal-closed.webp'),body,(r-.90)/.10,(m==='pc'?.13:.08)*r);
  }return;
 }
}
function cover(W,H,iw,ih){const s=Math.max(W/iw,H/ih);return [(W-iw*s)/2,(H-ih*s)/2,iw*s,ih*s]}
function render(){
 if(!active||!ready)return;const m=mode(),d=layout[m],W=canvas.width,H=canvas.height,[iw,ih]=d.size;
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H);
 const isDesk=!['1A','1B','1C','2'].includes(state);
 const bg=isDesk?im('desk',m):im(state,m);if(!bg)return;
 const c=cover(W,H,iw,ih);
 // Fill unusual aspect ratios with the same scene, keeping the full interactive paper visible.
 const sc=Math.max(W/iw,H/ih);
 // Desk composition always uses the entire viewport. On tall/narrow phones
 // a modest aspect adjustment keeps the complete envelope in the touch area.
 const sx=isDesk?W/iw:sc,sy=isDesk?H/ih:sc;
 const vw=iw*sx,vh=ih*sy;view={x:(W-vw)/2,y:(H-vh)/2,w:vw,h:vh};
 ctx.save();ctx.translate(view.x,view.y);ctx.scale(sx,sy);ctx.beginPath();ctx.rect(0,0,iw,ih);ctx.clip();
 if(!isDesk){
  draw(bg,[0,0,iw,ih]);if(anim&&anim.kind==='cross'){let u=anim.u;draw(im(anim.to,m),[0,0,iw,ih],ease(u))}
  if(anim?.kind==='receive'){const q=1+Math.sin(anim.u*Math.PI)*.018;ctx.translate(iw/2,ih/2);ctx.scale(q,q);ctx.translate(-iw/2,-ih/2);draw(bg,[0,0,iw,ih]);}
  if(anim?.kind==='approach'){draw(im('3A',m),[0,0,iw,ih],ease(anim.u))}
 }else{
  draw(bg,[0,0,iw,ih]);if(anim)deskAnim(m,anim,anim.u);else deskState(m,state);
 }
 ctx.restore();
}
function resize(){const r=Math.min(devicePixelRatio||1,1.7,window.BasgiathCompat?.dpr2d||1.7);canvas.width=Math.round(scene.clientWidth*r);canvas.height=Math.round(scene.clientHeight*r);render();}
function frame(t){try{frame685(t)}catch(err){cancelAnimationFrame(raf);window.BasgiathCompat.error('Error gráfico en la escena',err,19)}}
function frame685(t){if(!active)return;raf=requestAnimationFrame(frame);if(anim){anim.u=Math.min(1,(t-anim.start)/anim.duration);for(const [threshold,name,gain] of (cues[anim.kind]||[])){if(anim.u>=threshold&&!anim.fired.has(name+threshold)){anim.fired.add(name+threshold);foley(name,gain)}}render();if(anim.u>=1){const a=anim;anim=null;a.resolve(true)}}}
function animate(kind,duration,to){return new Promise(res=>{anim={kind,to,u:0,start:performance.now(),duration:reduced.matches?90:duration,resolve:res,fired:new Set()};render()})}
function sound(name,...args){try{Aud.play(name,...args)}catch(_){}}
function mood(name){try{Aud.setMood(name);Aud.setWind(state.startsWith('1')?.025:.045)}catch(_){}}
let audioLoading=false;async function audio(){if(audioLoading)return;audioLoading=true;try{if(!Aud.ctx)Aud.init();await Aud.ctx.resume();void decodeFoley();if(!active)return;unlock.hidden=true;mood(['4','personal','personalOpen','5','saved'].includes(nodes[at]?.shot)?'tender':'secret');if(!ambient){const e=++audioSerial;const r=await fetch('assets/regreso/v612/audio/mountain_wind.mp3');const b=await Aud.ctx.decodeAudioData(await r.arrayBuffer());if(!active||e!==audioSerial)return;const n=Aud.ctx.createBufferSource(),g=Aud.ctx.createGain();n.buffer=b;n.loop=true;g.gain.value=state.startsWith('1')?.035:.08;n.connect(g);g.connect(Aud.sfxBus);n.start();ambient={n,g}}}catch(_){if(active)unlock.hidden=false}finally{audioLoading=false}}
function audioStop(){stopFoley();audioSerial++;if(ambient){try{ambient.n.stop();ambient.n.disconnect();ambient.g.disconnect()}catch(_){}ambient=null}try{Aud.setWind(0)}catch(_){}}
function stopTyping(){clearInterval(typing);typing=0}
function reveal(){stopTyping();line.textContent=full}
function button(text,cb){const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=cb;actions.append(b);return b}
function fail(e){busy=false;err.hidden=false;err.textContent='No se pudo preparar la escena. '+e.message;actions.replaceChildren();button('Reintentar',()=>enter());console.error('[v66]',e)}
function applyNode(){
 const n=nodes[at];scene.dataset.shot=state;scene.dataset.action=n.action||'';
 $('.c66-loc').textContent=state.startsWith('1')?'Pasillos de Basgiath':'Habitación de Cande';
 $('.c66-head h1').textContent=at>=postStart?'La carta':'Correspondencia confidencial';
 $('.c66-progress i').style.width=(at/(nodes.length-1)*100)+'%';$('.c66-progress').setAttribute('aria-valuenow',Math.round(at/(nodes.length-1)*100));
 actions.replaceChildren();stopTyping();card.hidden=!!n.action;err.hidden=true;
 if(n.action){Voces68.stop();button(n.label,advance);if(n.action==='flipBack')button('Examinar de cerca',inspect);return}
 Voces68.at("correspondencia-v66",at);who.textContent=n.who;full=n.text;line.textContent='';
 button('Continuar ›',advance);
 if(reduced.matches)reveal();else{let i=0;typing=setInterval(()=>{if(!active||document.hidden)return;i+=3;line.textContent=Array.from(full).slice(0,i).join('');if(i>=Array.from(full).length)reveal()},20)}
}
function inspect(){const box=document.createElement('div');box.className='c66-inspect';box.innerHTML='<div role="dialog" aria-modal="true" aria-label="Documento oficial"><img alt="Correspondencia confidencial a Joaquina Candelaria Sanchez Marzuil, firmada por Lewis Markham"><button type="button">Cerrar</button></div>';box.querySelector('img').src=A+'front-'+mode()+'.webp';const prev=document.activeElement;const close=()=>{box.remove();prev?.focus()};box.querySelector('button').onclick=close;box.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close()}});scene.append(box);box.querySelector('button').focus()}
async function show(i,transition=true){
 if(!active||i>=nodes.length)return;const e=serial;busy=true;stopTyping();actions.replaceChildren();const n=nodes[i];at=i;
 if(n.shot!==state){
  if(transition&&['1A','1B','1C','2'].includes(state)&&['1A','1B','1C','2'].includes(n.shot)){
   card.hidden=true;if(n.shot==='1B')sound('step',.15);if(n.shot==='2')sound('step',.12);await animate('cross',n.shot==='2'?620:320,n.shot);if(n.shot==='2')foley('place',.50);
  }
  if(!active||e!==serial)return;state=n.shot;
 }
 if(ambient)ambient.g.gain.setTargetAtTime(state.startsWith('1')?.035:.08,Aud.ctx.currentTime,.5);
 if(nodes[at]?.shot==='4')mood('tender');render();applyNode();busy=false;
}
async function action(n){
 const e=serial;busy=true;actions.replaceChildren();card.hidden=true;audio();
 if(n.action==='read'){if(!Flow.go(NEXT,'black')){busy=false;applyNode()}return}
 if(n.action==='finish'){try{sessionStorage.setItem('basgiath.v66.finished','1');sessionStorage.setItem('basgiath.v661.letterSaved','1')}catch(_){}
  window.dispatchEvent(new CustomEvent('basgiath:escena7-completa'));
  if(E.Scenes[21]){busy=false;return}
  // The cinematic finale is intentionally not implemented in this update.
  const final=document.createElement('div');final.className='c66-end';final.innerHTML='<div><small>COLEGIO DE GUERRA DE BASGIATH</small><h2>Continuará</h2><button type="button">Volver a leer la carta</button></div>';scene.append(final);
  final.querySelector('button').onclick=()=>{if(Flow.go(NEXT,'black'))final.remove()};busy=false;return}
 const table={receive:[400,'1C'],approach:[670,'3A'],flipFront:[680,'3B'],flipBack:[680,'3A'],breakSeal:[540,'broken'],openOfficial:[710,'4'],extract:[900,'personal'],openPersonal:[630,'personalOpen'],unfold:[1180,'5'],saveLetter:[1550,'saved']};
 const [duration,to]=table[n.action];
 if(n.action==='approach')sound('step',.12);
 try{if(!Aud.ctx)Aud.init();await Aud.ctx.resume();await decodeFoley()}catch(_){}
 if(!active||serial!==e)return;
 if(n.action==='unfold')letterSide=1;
 await animate(n.action,duration,to);if(!active||serial!==e)return;state=to;render();if(n.action==='openOfficial')mood('tender');await show(at+1,false);
}
function advance(){if(!active||busy||!ready)return;if(!Aud.ctx||Aud.ctx.state!=='running')audio();const n=nodes[at];if(typing){reveal();return}if(n.action){action(n).catch(fail);return}show(at+1).catch(fail)}
function key(e){if(!active||e.repeat||e.target.closest('button,input,a')||$('.c66-inspect'))return;if(e.code==='Space'||e.key==='Enter'){e.preventDefault();advance()}}
function hit(e){
 const n=nodes[at];if(!active||busy||!n?.action||!ready||n.action==='finish')return;
 const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*canvas.width/r.width,y=(e.clientY-r.top)*canvas.height/r.height;
 if(n.action==='receive'||n.action==='approach'){advance();return}
 const m=mode(),d=layout[m],p=[(x-view.x)/view.w*d.size[0],(y-view.y)/view.h*d.size[1]];
 const b=n.action==='breakSeal'?d.seal:n.action==='extract'?openMap(m,d.open):['openPersonal','unfold'].includes(n.action)?openBodyBox(m,personalEnd(m)):['saveLetter','read'].includes(n.action)?d.paper5:d.back;
 if(p[0]>=b[0]-18&&p[0]<=b[0]+b[2]+18&&p[1]>=b[1]-18&&p[1]<=b[1]+b[3]+18)advance();
}
unlock.onclick=audio;canvas.addEventListener('click',hit);
async function enter(){
 if(active)leave();const e=++serial;active=true;ready=false;busy=true;at=0;state='1A';scene.hidden=false;err.hidden=true;card.hidden=false;who.textContent='Correspondencia confidencial';line.textContent='Preparando la escena…';actions.replaceChildren();unlock.hidden=Aud.ctx?.state==='running';resize();window.addEventListener('resize',resize);window.addEventListener('keydown',key);raf=requestAnimationFrame(frame);if(Aud.ctx?.state==='running')audio();
 try{await all();if(!active||e!==serial)return;ready=true;resize();const returning=returnToLetter,post=returnAfterRead;returnToLetter=false;returnAfterRead=false;if(returning||post){state='5';await show(post?postStart:readAt,false);mood('tender')}else{letterSide=1;await show(0,false)}}catch(e2){if(active&&e===serial)fail(e2)}
}
function leave(){serial++;active=false;ready=false;busy=false;stopTyping();if(anim){anim.resolve(false);anim=null}cancelAnimationFrame(raf);audioStop();cache.clear();images.clear();canvas.width=canvas.height=1;scene.hidden=true;$('.c66-inspect')?.remove();$('.c66-end')?.remove();window.removeEventListener('resize',resize);window.removeEventListener('keydown',key)}
E.Scenes[ID]={canvas:false,enter,leave};
UI.ACTS[ID]='Acto IV · Lo que viene después';UI.TITLES[ID]='Correspondencia confidencial';
// Only new scene hook; the entire v65.5 training is byte-for-byte unchanged.
window.addEventListener('basgiath:escena5-completa',()=>{if(Flow.cur()!==18)return;const go=()=>{if(Flow.cur()===18&&!Flow.go(ID,'black'))setTimeout(go,100)};go()});
window.__basgiathCorreo66={status:()=>({active,ready,busy,at,state,action:nodes[at]?.action||null,mode:mode(),total:nodes.length,animation:anim?.kind||null}),nodes:nodes.map(n=>({...n}))};
// Scene 7: two sides of the same folded sheet, raster-composed with the exact approved letter.
const reader=document.createElement('section');reader.id='carta66';reader.hidden=true;reader.setAttribute('aria-label','La carta');
reader.innerHTML=`<div class="c66-reader-bg"></div><header><small>COLEGIO DE GUERRA DE BASGIATH</small><h1>La carta</h1></header><div class="c66-reader-scroll" tabindex="0" aria-label="Pergamino"><article class="c66-letter-art"><img draggable="false" alt=""><div class="c66-letter-accessible"></div></article></div><div class="c66-reader-actions"><button data-r="back" type="button">Volver al escritorio</button><button data-r="prev" type="button" hidden>‹ Anverso</button><span class="c66-side" aria-live="polite"></span><button data-r="zoom" type="button" aria-pressed="false">Ampliar</button><button data-r="next" type="button">Dar vuelta la carta ›</button></div>`;
document.body.append(reader);
const rs=reader.querySelector('.c66-reader-scroll'),art=reader.querySelector('.c66-letter-art'),ri=art.querySelector('img'),rt=art.querySelector('.c66-letter-accessible'),rb=k=>reader.querySelector('[data-r="'+k+'"]');
let readerSide=1,readerBusy=false,readerZoom=false;
function page(side){
 readerSide=side;letterSide=side;ri.src=A+'letter-side-'+side+'.webp';
 ri.alt=side===1?'Anverso de la carta manuscrita':'Reverso de la carta manuscrita';
 const data=LETTER.caras[side-1];rt.replaceChildren();Voces68.say(side===1?["s20_0574", "s20_0575", "s20_0576", "s20_0577", "s20_0578"]:["s20_0579", "s20_0580", "s20_0581", "s20_0582", "s20_0583"]);
 if(data.saludo){const h=document.createElement('h2');h.textContent=data.saludo;rt.append(h)}
 for(const text of data.parrafos){const p=document.createElement('p');p.textContent=text;rt.append(p)}
 if(data.firma){const p=document.createElement('p');p.textContent=data.firma;rt.append(p)}
 reader.querySelector('.c66-side').textContent=side+' / 2';rb('prev').hidden=side===1;rb('next').textContent=side===1?'Dar vuelta la carta ›':'Terminé de leer ›';
 rs.scrollTop=0;rs.scrollLeft=0;
}
async function readerTurn(side){
 if(readerBusy)return;readerBusy=true;try{if(!Aud.ctx)Aud.init();await Aud.ctx.resume();await decodeFoley()}catch(_){}if(reader.hidden){readerBusy=false;return}
 foley('turn',.66);art.classList.add('c66-page-turn');await new Promise(r=>setTimeout(r,reduced.matches?20:155));if(!reader.hidden)page(side);art.classList.remove('c66-page-turn');readerBusy=false;
}
rb('prev').onclick=()=>readerTurn(1);
rb('next').onclick=()=>{if(readerBusy)return;if(readerSide===1){readerTurn(2);return}returnAfterRead=true;returnToLetter=false;if(!Flow.go(ID,'black'))returnAfterRead=false};
rb('back').onclick=()=>{if(readerBusy)return;returnToLetter=true;returnAfterRead=false;if(!Flow.go(ID,'black'))returnToLetter=false};
rb('zoom').onclick=()=>{readerZoom=!readerZoom;art.classList.toggle('c66-zoomed',readerZoom);rb('zoom').textContent=readerZoom?'Reducir':'Ampliar';rb('zoom').setAttribute('aria-pressed',String(readerZoom))};
function readerEnter(){reader.hidden=false;readerBusy=false;readerZoom=false;art.classList.remove('c66-zoomed','c66-page-turn');rb('zoom').textContent='Ampliar';rb('zoom').setAttribute('aria-pressed','false');page(1);void preloadFoley();try{Aud.setMood('tender');Aud.setWind(.03);if(Aud.ctx)void decodeFoley()}catch(_){}}
E.Scenes[NEXT]={canvas:false,enter:readerEnter,leave(){reader.hidden=true;stopFoley();ri.removeAttribute('src');art.classList.remove('c66-page-turn')}};UI.ACTS[NEXT]='Acto IV · Lo que viene después';UI.TITLES[NEXT]='La carta';
})();
