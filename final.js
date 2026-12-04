/* Escena final: canvas a 60 fps. Siete dragones (azul, verde, marrón, naranja, rojo, negro y dorado) con el mismo esqueleto de 36 cuadros de aleteo,
   colorizados una sola vez en canvas (mapa de luminancia -> paleta propia + luz cálida de la escena). Cruzan el cielo a tres profundidades. */
const VER='20261204a';
const Finale=(()=>{
const D={w:640,h:460,ax:314.7,ay:252.3,n:36,G:33},BW=1114,BH=1880,IM={},SET={},WIN=[[888, 784], [767, 776], [825, 777], [762, 894], [723, 684], [825, 890], [731, 891], [743, 664], [1001, 688], [964, 644], [603, 1119], [894, 640], [627, 1116], [744, 628], [752, 665], [638, 1118], [1030, 636], [1012, 690], [1102, 666], [914, 631], [1049, 702], [566, 1118], [806, 630], [998, 648], [998, 661], [1012, 682]];
const PAL={azul:[[5,14,46],[26,76,176],[150,206,255]],verde:[[4,26,16],[20,122,72],[150,238,172]],marron:[[26,14,9],[112,68,34],[210,144,92]],naranja:[[64,14,0],[232,102,12],[255,204,114]],rojo:[[38,0,8],[154,10,30],[244,94,94]],negro:[[3,3,7],[38,40,54],[150,162,198]],dorado:[[78,48,8],[224,164,40],[255,242,176]]};
let cv,cx,dpr=1,cw=0,ch=0,ready=0,loaded=0,run=0,t0=0,last=0,timers=[],queue=[],building=0,GL,SG;
const $=s=>document.querySelector(s),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),sm=q=>{q=clamp(q,0,1);return q*q*(3-2*q)};
function load(){if(loaded)return;loaded=1;const L=(k,src)=>{const i=new Image();i.onload=()=>{if(++ready===D.n+1)plan()};i.src=src+'?v='+VER;IM[k]=i};L('bg','assets/fin-bg.webp');for(let i=0;i<D.n;i++)L('d'+i,`assets/dr/dragon-${String(i).padStart(2,'0')}.webp`);
GL=glow(32,[255,196,110]);SG=glow(128,[255,140,60])}
function glow(n,c){const k=document.createElement('canvas');k.width=k.height=n;const x=k.getContext('2d'),g=x.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);g.addColorStop(0,`rgba(${c},1)`);g.addColorStop(.35,`rgba(${c},.35)`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(0,0,n,n);return k}
// ---- colorización: la luminancia del dibujo original (huesos, venas, escamas, sombras) recorre la paleta de cada dragón ----
function colorize(x,w,h,pal){const id=x.getImageData(0,0,w,h),d=id.data,[a,b,c]=pal;
for(let p=0;p<d.length;p+=4){if(!d[p+3])continue;const r=d[p],g=d[p+1],bl=d[p+2];let t=((.3*r+.59*g+.11*bl)/255-.07)/.52;t=t<0?0:t>1?1:t;t=Math.pow(t,.85);let R,G,B;
if(t<.5){const k=t*2;R=a[0]+(b[0]-a[0])*k;G=a[1]+(b[1]-a[1])*k;B=a[2]+(b[2]-a[2])*k}else{const k=(t-.5)*2;R=b[0]+(c[0]-b[0])*k;G=b[1]+(c[1]-b[1])*k;B=b[2]+(c[2]-b[2])*k}
d[p]=R*.84+r*.16;d[p+1]=G*.84+g*.16;d[p+2]=B*.84+bl*.16}x.putImageData(id,0,0)}
function plan(){const T={dorado:480,rojo:480,azul:300,negro:300,marron:300,verde:190,naranja:190};for(const n of ['dorado','azul','negro','marron','rojo','verde','naranja']){SET[n]={f:[],w:T[n],done:0};for(let i=0;i<D.n;i++)queue.push([n,i])}pump()}
function pump(){if(building)return;building=1;const step=()=>{const t=performance.now();while(queue.length&&performance.now()-t<7){const[n,i]=queue.shift(),S_=SET[n],w=S_.w,h=Math.round(D.h*w/D.w),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(IM['d'+i],0,0,w,h);colorize(x,w,h,PAL[n]);S_.f[i]=c;if(S_.f.length===D.n&&S_.f.every(Boolean))S_.done=1}
if(queue.length)setTimeout(step,0);else{building=0;for(let i=0;i<D.n;i++)IM['d'+i]=null}};step()}
function size(){cv=cv||$('#fin');cx=cx||cv.getContext('2d');dpr=Math.min(devicePixelRatio||1,2);cw=innerWidth;ch=innerHeight;cv.width=cw*dpr;cv.height=ch*dpr}
// dir -1: izquierda, 1: derecha, 0: alterna en cada pasada. El dibujo nativo mira a la derecha.
const mk=o=>Object.assign({sz:1,y0:1000,amp:60,dur:14,T:30,t0:0,dir:-1,fr:1,al:1,blur:0,phi:Math.random()*D.n,mode:'flap',tm:0,target:0,hold:0,rr:0,seed:Math.random()*6},o);
const DR=[
mk({c:'verde',sz:.3,y0:1150,amp:30,dur:26,T:30,t0:6,dir:-1,fr:1.25,al:.72,blur:.8}),
mk({c:'naranja',sz:.34,y0:770,amp:35,dur:24,T:28,t0:11,dir:1,fr:1.2,al:.8,blur:.6,glow:1}),
mk({c:'negro',sz:.58,y0:930,amp:55,dur:17,T:22,t0:5,dir:-1,fr:1.1,al:.96}),
mk({c:'azul',sz:.62,y0:830,amp:45,dur:16,T:21,t0:3.5,dir:1,fr:1.05,al:.96}),
mk({c:'marron',sz:.74,y0:1250,amp:50,dur:15,T:20,t0:9,dir:-1,fr:1,al:.96}),
mk({c:'dorado',sz:1.05,y0:980,amp:80,dur:12,T:17,t0:2,dir:0,fr:1,roar:1,glow:1}),
mk({c:'rojo',sz:1.7,y0:1080,amp:100,dur:8,T:24,t0:16,dir:0,fr:.9,blur:1.5,roar:1})];
function newFlap(d){const n=D.n,s=d.phi%n;d.phi=s;d.mode='flap';d.tm=0;d.target=s+n*(2+Math.floor(Math.random()*3))+(((D.G-s)%n)+n)%n}
DR.forEach(newFlap);
function flap(d,dt){const n=D.n;if(d.mode==='flap'){d.tm+=dt;const rem=d.target-d.phi,v=n/1.1*d.fr*Math.min(1,d.tm/.4,Math.max(.12,rem/(n*.3)));d.phi+=v*dt;if(rem<.3){d.phi=d.target;d.mode='glide';d.tm=0;d.hold=.7+Math.random()*1.1}}else{d.tm+=dt;if(d.tm>d.hold)newFlap(d)}}
function path(d,u,p){const dir=d.dir||(p%2?1:-1),span=BW+900,x=dir<0?BW+450-span*u:-450+span*u,y=d.y0+((p*37)%5-2)*30+d.amp*Math.sin(u*Math.PI*2*(d.dur/14)*.9+d.seed)+(d.seed-3)*14*(u-.5);return[x,y,dir]}
function frame(now){if(!run)return;requestAnimationFrame(frame);const t=(now-t0)/1000,dt=clamp((now-(last||now))/1000,0,.05);last=now;
if(ready<D.n+1){cx.fillStyle='#000';cx.fillRect(0,0,cv.width,cv.height);return}if(cw!==innerWidth||ch!==innerHeight)size();
const k=Math.max(cw/BW,ch/BH),z=1+.16*sm(t/45),s=k*z,dx=clamp(cw/2-BW*.57*s+Math.sin(t*.1)*cw*.03,cw-BW*s,0),dy=clamp(ch/2-BH*.5*s,ch-BH*s,0);
cx.setTransform(1,0,0,1,0,0);cx.filter='none';cx.globalAlpha=1;cx.globalCompositeOperation='source-over';cx.clearRect(0,0,cv.width,cv.height);cx.setTransform(dpr*s,0,0,dpr*s,dpr*dx,dpr*dy);cx.drawImage(IM.bg,0,0);
// luz viva: respiración del atardecer y ventanas de la fortaleza
cx.globalCompositeOperation='lighter';cx.globalAlpha=.1+.06*Math.sin(t*.35);cx.drawImage(SG,-100,560,760,640);
for(let i=0;i<WIN.length;i++){const f=.5+.5*Math.sin(t*(1.6+(i*37%7)*.33)+i*2.1);cx.globalAlpha=.22+.5*f*f;cx.drawImage(GL,WIN[i][0]-11,WIN[i][1]-11,22,22)}
cx.globalCompositeOperation='source-over';
for(const d of DR){const S_=SET[d.c];if(!S_||!S_.done)continue;const loc=t-d.t0;if(loc<0)continue;const p=Math.floor(loc/d.T),lc=loc-p*d.T;if(lc>d.dur){d.rr=0;continue}
const u=lc/d.dur,[x,y,dir]=path(d,u,p),[x2,y2]=path(d,Math.min(1,u+.01),p),vx=(x2-x)/(.01*d.dur),vy=(y2-y)/(.01*d.dur);flap(d,dt);
const sc=d.sz/(S_.w/D.w),sx=dir>0?1:-1,rot=clamp(vy/(Math.abs(vx)+40),-.6,.6)*.7*(dir>0?1:-1),ph=d.phi%D.n,i=Math.floor(ph),f=ph-i,wph=ph/D.n*6.2832,gl=d.mode==='glide',fw=S_.f[i].width,fh=S_.f[i].height,ax=D.ax*fw/D.w,ay=D.ay*fh/D.h,j=(i+1)%D.n;
if(d.roar&&!d.rr&&u>.12){d.rr=1;typeof play==='function'&&(play('roar',d.sz>1.3?.62:.42),setTimeout(()=>play('roar',.25),2600))}
const al=d.al*Math.min(1,u*14,(1-u)*14);
cx.save();cx.translate(x,y+(gl?Math.sin(t*1.6+d.seed)*5:Math.cos(wph)*8)*d.sz);cx.rotate(rot);cx.scale(sx*sc,sc);
if(d.blur>0)try{cx.filter=`blur(${d.blur*dpr}px)`}catch(e){}
cx.globalAlpha=al;cx.drawImage(S_.f[i],-ax,-ay);cx.globalAlpha=al*f;cx.drawImage(S_.f[j],-ax,-ay);
if(d.glow){cx.filter='none';cx.globalCompositeOperation='lighter';cx.globalAlpha=al*.2;cx.drawImage(S_.f[i],-ax,-ay)}
cx.restore()}
cx.filter='none';cx.globalCompositeOperation='source-over'}
function at(sec,fn){timers.push(setTimeout(fn,sec*1000))}
function start(){load();size();run=1;t0=performance.now();last=0;requestAnimationFrame(frame);
const L=[...$('.fin-text').children],tap=$('.fin-tap'),fl=$('.fin-flash');
at(7,()=>L[0].classList.add('in'));at(10.6,()=>L[1].classList.add('in'));at(14.6,()=>L[2].classList.add('in'));at(19,()=>tap.classList.add('in'));at(21,()=>$('#again').classList.add('show'));
const flash=()=>{if(!run)return;fl.classList.remove('go');void fl.offsetWidth;fl.classList.add('go');typeof play==='function'&&setTimeout(()=>play('thunder'),400);timers.push(setTimeout(flash,9000+Math.random()*6000))};at(8,flash);
$('#s4').addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;if(typeof spark==='function')spark(e.clientX,e.clientY,'255,170,60',34);const n=performance.now();if(n-(start.r||0)>3000){start.r=n;typeof play==='function'&&play('roar',.22)}})}
addEventListener('load',()=>setTimeout(load,1500));
return{start,load}})();
