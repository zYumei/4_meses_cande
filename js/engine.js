/* engine.js — Motor: lienzo con cámara, capas con paralaje, partículas, escenas, navegación y transiciones. */
const E=(()=>{
const {clamp,lerp,ease}=G,$=s=>document.querySelector(s);
const e={cv:null,x:null,W:1,H:1,k:1,vw:1920,vh:1080,dpr:1,portrait:false,cam:{x:960,y:540,z:1,shx:0,shy:0},T:0,t:0,dt:.016,q:1,parts:[],cur:null,Scenes:{},running:false,slow:0,frames:0};
e.init=()=>{e.cv=$('#cv');try{e.x=e.cv.getContext('2d')}catch(err){console.warn('Canvas 2D no disponible',err)}e.resize();addEventListener('resize',e.resize);e.cv.addEventListener('contextlost',ev=>{ev.preventDefault();if(e.cur?.canvas)window.BasgiathCompat?.error('Se perdió el lienzo gráfico',null,Flow.cur())});requestAnimationFrame(loop)};
e.resize=()=>{if(!e.cv)return;const dprMax=Math.min(e.q<.8?1:1.6,window.BasgiathCompat?.dpr2d||1.6);e.dpr=Math.min(devicePixelRatio||1,dprMax);e.W=Math.max(1,Math.round(innerWidth*e.dpr));e.H=Math.max(1,Math.round(innerHeight*e.dpr));if(e.cur?.canvas){if(e.cv.width!==e.W)e.cv.width=e.W;if(e.cv.height!==e.H)e.cv.height=e.H}else{e.cv.width=1;e.cv.height=1;vig=null;}e.k=e.H/e.vh;e.vw=e.W/e.k;e.portrait=innerWidth<innerHeight*.9;e.cv.style.width=innerWidth+'px';e.cv.style.height=innerHeight+'px'};
// transformaciones de cámara (mundo lógico: alto 1080)
e.tf=(px=1,py=px)=>{const{cam,k,W,H}=e,z=cam.z*k;e.x.setTransform(z,0,0,z,W/2-(cam.x*px-cam.shx)*z,H/2-(cam.y*py-cam.shy)*z)};
e.tfScreen=()=>e.x.setTransform(e.k,0,0,e.k,0,0);
e.w2s=(wx,wy,px=1,py=px)=>{const z=e.cam.z*e.k;return[((wx-e.cam.x*px+e.cam.shx)*z+e.W/2)/e.dpr,((wy-e.cam.y*py+e.cam.shy)*z+e.H/2)/e.dpr]};
e.s2w=(sx,sy)=>{const z=e.cam.z*e.k;return[(sx*e.dpr-e.W/2)/z+e.cam.x,(sy*e.dpr-e.H/2)/z+e.cam.y]};
e.visible=(x0,x1,px=1)=>{const hw=e.vw/e.cam.z/2,cx=e.cam.x*px;return x1>cx-hw-50&&x0<cx+hw+50};
e.bake=(w,h,fn,s=.6)=>{const c=G.cvs(w*s,h*s),x=c.getContext('2d');x.scale(s,s);fn(x,w,h);c.lw=w;c.lh=h;return c};
// partículas
e.spawn=(o)=>{if(e.parts.length>(e.q<.8?260:520))return;e.parts.push(Object.assign({x:0,y:0,vx:0,vy:0,ax:0,ay:0,life:1,age:0,r:2,col:[255,200,120],a:1,add:0,drag:0,type:0,rot:0,vr:0,grow:0,px:1},o))};
function stepParts(dt){const P=e.parts;for(let i=P.length-1;i>=0;i--){const p=P[i];p.age+=dt;if(p.age>=p.life){P[i]=P[P.length-1];P.pop();continue}
 p.vx+=p.ax*dt;p.vy+=p.ay*dt;if(p.drag){const d=Math.max(0,1-p.drag*dt);p.vx*=d;p.vy*=d}if(p.upd)p.upd(p,dt);p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;p.r+=p.grow*dt}}
e.drawParts=(px=1)=>{const x=e.x,P=e.parts;e.tf(px);let add=-1;for(const p of P){const u=p.age/p.life,a=p.a*(u<.12?u/.12:1-(u-.12)/.88)*(p.fade===0?1:1);if(a<=.01)continue;if(p.add!==add){x.globalCompositeOperation=p.add?'lighter':'source-over';add=p.add}
 x.fillStyle=`rgba(${p.col[0]|0},${p.col[1]|0},${p.col[2]|0},${a})`;
 if(p.type===0){x.beginPath();x.arc(p.x,p.y,Math.max(.2,p.r),0,6.283);x.fill()}
 else if(p.type===1){const l=Math.hypot(p.vx,p.vy)*.04;x.strokeStyle=x.fillStyle;x.lineWidth=p.r;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(p.x-p.vx*.04,p.y-p.vy*.04);x.stroke()}
 else if(p.type===2){x.save();x.translate(p.x,p.y);x.rotate(p.rot);x.beginPath();x.moveTo(-p.r,-p.r*.4);x.lineTo(-p.r*.2,-p.r);x.lineTo(p.r,-p.r*.5);x.lineTo(p.r*.8,p.r*.6);x.lineTo(-p.r*.4,p.r*.9);x.closePath();x.fill();x.restore()}
 else if(p.type===3){const g=x.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r);g.addColorStop(0,`rgba(${p.col[0]|0},${p.col[1]|0},${p.col[2]|0},${a})`);g.addColorStop(1,`rgba(${p.col[0]|0},${p.col[1]|0},${p.col[2]|0},0)`);x.fillStyle=g;x.fillRect(p.x-p.r,p.y-p.r,p.r*2,p.r*2)}}
 x.globalCompositeOperation='source-over'};
// viñeta + grano + corrección cromática ligera, en pantalla
let vig;e.finish=(amt=1,tintA=0,tint='#000')=>{const x=e.x,W=e.W,H=e.H;x.setTransform(1,0,0,1,0,0);
 if(!vig||vig.w!==W||vig.h!==H){vig=G.cvs(W,H);vig.w=W;vig.h=H;const v=vig.getContext('2d'),g=v.createRadialGradient(W/2,H*.5,Math.min(W,H)*.28,W/2,H*.5,Math.max(W,H)*.78);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.55)');v.fillStyle=g;v.fillRect(0,0,W,H)}
 x.globalAlpha=amt;x.drawImage(vig,0,0);x.globalAlpha=.55*amt;const gr=G.grain(),ox=Math.random()*80,oy=Math.random()*80;x.fillStyle=x.createPattern(gr,'repeat');x.save();x.translate(-ox,-oy);x.fillRect(0,0,W+80,H+80);x.restore();x.globalAlpha=1;
 if(tintA){x.fillStyle=tint;x.globalAlpha=tintA;x.fillRect(0,0,W,H);x.globalAlpha=1}};
// ---------- bucle ----------
let last=0,acc=0;
function loop(now){requestAnimationFrame(loop);if(document.hidden){last=now;return}const dt=Math.min(.05,(now-last)/1000||.016);last=now;e.dt=dt;e.T+=dt;
 // calidad adaptativa
 e.frames++;acc+=dt;if(acc>2.5){const fps=e.frames/acc;if(fps<26&&e.q>.6){e.q=.6;e.resize()}acc=0;e.frames=0}
 const s=e.cur;if(!s||!s.canvas)return;if(!e.x){window.BasgiathCompat?.error("El navegador no ofrece un lienzo 2D");return;}if(s.failed681)return;try{s.t+=dt;e.t=s.t;if(s.update)s.update(dt,s.t);stepParts(dt);
 e.x.setTransform(1,0,0,1,0,0);s.draw(e.x,dt,s.t)}catch(err){s.failed681=true;console.error('Fallo de renderizado',err);window.BasgiathCompat?.error('Error al ejecutar la escena',err,Flow.cur())}}
return e})();

/* ================= UI + Flow ================= */
const UI=(()=>{
const $=s=>document.querySelector(s);let qT,pT,sT;
const ACTS=['','Acto I · El comienzo','Acto I · El comienzo','Acto I · El comienzo','Acto II · Convertirse en jinete','Acto II · Convertirse en jinete','Acto II · Convertirse en jinete','Acto III · La elección','Acto III · La elección','Acto IV · Lo que viene después','Acto IV · Lo que viene después','Acto IV · Lo que viene después','Acto I · El comienzo','Acto III · La elección'];
const TITLES=['','El Día de Conscripción','El Parapeto','Los que lograron cruzar','El Cuadrante de Jinetes','El entrenamiento','El Gauntlet','La Trilla','El vínculo','El expediente confidencial','La carta','El cielo de Basgiath','Antes del Parapeto','La Presentación'];
const u={ACTS,TITLES,
 chapter(n){const c=$('#chap');c.classList.remove('in');void c.offsetWidth;$('#chap .act').textContent=ACTS[n];$('#chap .ttl').textContent=TITLES[n];$$('.pip').forEach((p,i)=>p.classList.toggle('on',i<n));$$('.pip').forEach((p,i)=>p.classList.toggle('cur',i==n-1));c.classList.add('in')},
 quote(t,delay=1200){const q=$('#quote');clearTimeout(qT);q.classList.remove('in');q.innerHTML=t?`<span>${t}</span>`:'';if(t)qT=setTimeout(()=>q.classList.add('in'),delay)},
 hideQuote(){$('#quote').classList.remove('in')},
 prompt(t){const p=$('#prompt');clearTimeout(pT);if(!t){p.classList.remove('in');return}p.textContent=t;p.classList.add('in')},
 next(label,fn){const b=$('#next');b.querySelector('b').textContent=label;b.classList.add('in');b.disabled=false;b.onclick=()=>{b.disabled=true;b.classList.remove('in');u.prompt('');fn()}},
 hideNext(){const b=$('#next');b.classList.remove('in');b.disabled=true},
 skipAfter(sec,fn){clearTimeout(sT);const b=$('#skip');b.classList.remove('in');sT=setTimeout(()=>{b.classList.add('in');b.onclick=()=>{b.classList.remove('in');fn()}},sec*1000)},
 hideSkip(){clearTimeout(sT);$('#skip').classList.remove('in')},
 hold(label,show){const h=$('#hold');h.querySelector('span').textContent=label||'';h.classList.toggle('in',!!show);h.style.pointerEvents=show?'auto':'none'},
 acts(list){const a=$('#acts');a.innerHTML='';a.classList.toggle('in',!!list);(list||[]).forEach(([id,txt,fn])=>{const b=document.createElement('button');b.dataset.id=id;b.textContent=txt;b.onclick=fn;a.appendChild(b)})}
};return u})();
const $$=s=>[...document.querySelectorAll(s)];

const Flow=(()=>{
const $=s=>document.querySelector(s);let cur=0,busy=0,parapetIntroConsumed=false;
const f={cur:()=>cur};
const DOMS={1:'#s1',9:'#s9',10:'#s10',12:'#s12'};
const MOOD={1:'mist',2:'danger',3:'mist',4:'hard',5:'hard',6:'hard',7:'major',8:'impact',9:'secret',10:'tender',11:'free',12:'danger',13:'major'};
const WIND={1:.2,2:.7,3:.35,4:.12,5:.18,6:.45,7:.4,8:.3,9:.05,10:.04,11:.5,12:.58,13:.18};
function show(n){const dom=DOMS[n];['#s1','#s9','#s10','#s12'].forEach(id=>$(id).classList.toggle('on',id===dom));$('#s9').classList.toggle('broke',false);$('#cv').style.visibility=(n===1||n===12||n===2)?'hidden':'visible';$('#parapetGame').classList.toggle('active',n===2);
 $('#hud').classList.toggle('off',n===1||n===10||n===12||n===2);document.body.dataset.s=n}
function report(n,err){console.error('Error en escena '+n,err);window.BasgiathCompat?.error('No se pudo iniciar la escena '+n,err,n)}
function enter(n){
 cur=n;const s=E.Scenes[n];E.cur=s||null;
 window.BasgiathCompat?.dismiss?.();window.BasgiathProgress?.save(n);
 show(n);E.parts.length=0;E.resize();
 try{Aud.setMood(MOOD[n]||'mist');Aud.setWind(Number.isFinite(WIND[n])?WIND[n]:0)}catch(err){console.warn('Audio de escena no disponible:',err)}
 UI.chapter(n);
 if(s){s.t=0;s.done=false;s.failed681=false;const result=s.enter?.();if(result?.then)result.catch(err=>{if(cur===n&&E.cur===s)report(n,err)})}
}
f.go=(n,tr='black',after)=>{
 if(busy||!E.Scenes[n])return false;
 // La introducción del Parapeto solo pertenece a la primera entrada.
 if(n===12){if(cur!==1||parapetIntroConsumed){console.warn('Se bloqueó una reapertura no solicitada de la introducción del Parapeto.',{from:cur,consumed:parapetIntroConsumed});return false;}parapetIntroConsumed=true}
 if(n===1)parapetIntroConsumed=false;
 const v=$('#veil'),dur={black:1100,fog:1500,flash:900,smoke:1400,white:1400}[tr]||1100;
 busy=1;
 let watchdog;
 const release=()=>{clearTimeout(watchdog);v.className='';busy=0};
 watchdog=setTimeout(()=>{if(busy){release();console.warn('Se liberó un fundido bloqueado')}},dur*3+1000);
 try{
  try{Voces68.stop()}catch(err){console.warn(err)}
  UI.hideNext();UI.hideSkip();UI.hold('',0);UI.acts(null);UI.prompt('');UI.hideQuote();
  v.className='';void v.offsetWidth;v.className='v-'+tr+' go';v.style.setProperty('--d',dur+'ms');
  setTimeout(()=>{
   try{
    const old=E.Scenes[cur];try{old?.leave?.()}catch(err){console.warn('Error al liberar escena anterior',err)}
    enter(n);if(after)after();
   }catch(err){report(n,err)}
   finally{setTimeout(()=>{v.className='v-'+tr+' out';setTimeout(release,dur)},60)}
  },dur*.52);
 }catch(err){release();report(cur||n,err);return false}
 return true
};
f.busy=()=>busy;
f.first=n=>{try{Voces68.stop()}catch(err){console.warn(err)};parapetIntroConsumed=n!==1;try{enter(n)}catch(err){report(n,err)}};
return f})();
