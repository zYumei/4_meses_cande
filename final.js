/* Escena final: canvas a 60 fps. Dragones diseñados con esqueleto propio (36 cuadros de aleteo con retardo en codo/muñeca/dedos) que cruzan el fondo a distintas profundidades, con aleteo en ráfagas y planeo. */
const VER='20261203c';
const Finale=(()=>{
const D={w:640,h:460,ax:314.7,ay:252.3,n:36,G:33},BW=1114,BH=1880,IM={};
let tinted=0,cv,cx,dpr=1,cw=0,ch=0,ready=0,loaded=0,run=0,t0=0,last=0,timers=[];
const $=s=>document.querySelector(s),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),sm=q=>{q=clamp(q,0,1);return q*q*(3-2*q)};
function load(){if(loaded)return;loaded=1;const L=(k,src)=>{const i=new Image();i.onload=()=>ready++;i.src=src+'?v='+VER;IM[k]=i};L('bg','assets/fin-bg.webp');for(let i=0;i<D.n;i++)L('d'+i,`assets/dr/dragon-${String(i).padStart(2,'0')}.webp`)}
function size(){cv=cv||$('#fin');cx=cx||cv.getContext('2d');dpr=Math.min(devicePixelRatio||1,2);cw=innerWidth;ch=innerHeight;cv.width=cw*dpr;cv.height=ch*dpr}
// d.dir: -1 vuela hacia la izquierda, 1 hacia la derecha, 0 alterna en cada pasada. El arte nativo mira a la derecha.
const mk=o=>Object.assign({sz:1,y0:1000,amp:60,dur:14,T:30,t0:0,dir:-1,fr:1,al:1,blur:0,phi:Math.random()*D.n,mode:'flap',tm:0,target:0,hold:0,rr:0,seed:Math.random()*6},o);
const DR=[mk({sz:.17,y0:820,amp:30,dur:34,T:40,t0:4,dir:-1,fr:1.35,al:.55}),mk({sz:.2,y0:1230,amp:35,dur:30,T:36,t0:11,dir:1,fr:1.3,al:.6}),
mk({sz:.28,y0:900,amp:50,dur:24,T:30,t0:16,dir:-1,fr:1.2,al:.78}),mk({sz:.6,y0:1130,amp:60,dur:17,T:24,t0:8,dir:1,fr:1.1,al:.92}),
mk({sz:1.1,y0:1000,amp:90,dur:11.5,T:26,t0:2,dir:0,fr:1,roar:1}),mk({sz:2.1,y0:1150,amp:110,dur:7,T:48,t0:17,dir:-1,fr:.9,blur:2.2,roar:1})];
function newFlap(d){const n=D.n,s=d.phi%n;d.phi=s;d.mode='flap';d.tm=0;d.target=s+n*(2+Math.floor(Math.random()*3))+(((D.G-s)%n)+n)%n}
DR.forEach(newFlap);
function flap(d,dt){const n=D.n;if(d.mode==='flap'){d.tm+=dt;const rem=d.target-d.phi,v=n/1.1*d.fr*Math.min(1,d.tm/.4,Math.max(.12,rem/(n*.3)));d.phi+=v*dt;if(rem<.3){d.phi=d.target;d.mode='glide';d.tm=0;d.hold=.7+Math.random()*1.1}}else{d.tm+=dt;if(d.tm>d.hold)newFlap(d)}}
function path(d,u,p){const dir=d.dir||(p%2?1:-1),span=BW+900,x=dir<0?BW+450-span*u:-450+span*u,y=d.y0+((p*37)%5-2)*30+d.amp*Math.sin(u*Math.PI*2*(d.dur/14)*.9+d.seed)+(d.seed-3)*14*(u-.5);return[x,y,dir]}
function frame(now){if(!run)return;requestAnimationFrame(frame);const t=(now-t0)/1000,dt=clamp((now-(last||now))/1000,0,.05);last=now;
if(ready<D.n+1){cx.fillStyle='#000';cx.fillRect(0,0,cv.width,cv.height);return}if(cw!==innerWidth||ch!==innerHeight)size();
const k=Math.max(cw/BW,ch/BH),z=1+.16*sm(t/45),s=k*z,dx=clamp(cw/2-BW*.57*s+Math.sin(t*.1)*cw*.03,cw-BW*s,0),dy=clamp(ch/2-BH*.5*s,ch-BH*s,0);
cx.setTransform(1,0,0,1,0,0);cx.filter='none';cx.globalAlpha=1;cx.clearRect(0,0,cv.width,cv.height);cx.setTransform(dpr*s,0,0,dpr*s,dpr*dx,dpr*dy);cx.drawImage(IM.bg,0,0);
for(const d of DR){const loc=t-d.t0;if(loc<0)continue;const p=Math.floor(loc/d.T),lc=loc-p*d.T;if(lc>d.dur){d.rr=0;continue}
const u=lc/d.dur,[x,y,dir]=path(d,u,p),[x2,y2]=path(d,Math.min(1,u+.01),p),vx=(x2-x)/(.01*d.dur),vy=(y2-y)/(.01*d.dur);flap(d,dt);
const sc=d.sz,sx=dir>0?1:-1,rot=clamp(vy/(Math.abs(vx)+40),-.6,.6)*.7*(dir>0?1:-1),ph=d.phi%D.n,i=Math.floor(ph),f=ph-i,wph=ph/D.n*6.2832,gl=d.mode==='glide';
if(d.roar&&!d.rr&&u>.12){d.rr=1;typeof play==='function'&&(play('roar',d.sz>1?.6:.4),setTimeout(()=>play('roar',.25),2600))}
const al=d.al*Math.min(1,u*14,(1-u)*14);
cx.save();cx.translate(x,y+(gl?Math.sin(t*1.6+d.seed)*5:Math.cos(wph)*8)*sc);cx.rotate(rot);cx.scale(sx*sc,sc);
if(d.blur>0)try{cx.filter=`blur(${d.blur*dpr}px)`}catch(e){}
cx.globalAlpha=al;cx.drawImage(IM['d'+i],-D.ax,-D.ay);cx.globalAlpha=al*f;cx.drawImage(IM['d'+(i+1)%D.n],-D.ax,-D.ay);cx.restore()}
cx.filter='none'}
function at(sec,fn){timers.push(setTimeout(fn,sec*1000))}
function start(){load();size();run=1;t0=performance.now();last=0;requestAnimationFrame(frame);
const L=[...$('.fin-text').children],tap=$('.fin-tap'),fl=$('.fin-flash');
at(2.4,()=>L[0].classList.add('in'));at(5.8,()=>L[1].classList.add('in'));at(9.6,()=>L[2].classList.add('in'));at(14,()=>tap.classList.add('in'));at(16,()=>$('#again').classList.add('show'));
const flash=()=>{if(!run)return;fl.classList.remove('go');void fl.offsetWidth;fl.classList.add('go');typeof play==='function'&&setTimeout(()=>play('thunder'),400);timers.push(setTimeout(flash,9000+Math.random()*6000))};at(7,flash);
$('#s4').addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;if(typeof spark==='function')spark(e.clientX,e.clientY,'255,170,60',34);const n=performance.now();if(n-(start.r||0)>3000){start.r=n;typeof play==='function'&&play('roar',.22)}})}
addEventListener('load',()=>setTimeout(load,2500));
return{start,load}})();
