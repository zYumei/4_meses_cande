/* Escena final: render en canvas a 60 fps. Fondo vertical + dragones recortados con vuelo, aleteo interpolado, cámara lenta y textos en secuencia. */
const Finale=(()=>{
const D={b:{w:616,h:428,ax:308,ay:214,n:25,fps:24}},BW=1114,BH=1880,IM={};
let tinted=0,cv,cx,dpr=1,cw=0,ch=0,ready=0,loaded=0,run=0,t0=0,last=0,timers=[];
const $=s=>document.querySelector(s),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=q=>q*q*(3-2*q);
function load(){if(loaded)return;loaded=1;const L=(k,src)=>{const i=new Image();i.onload=()=>ready++;i.src=src;IM[k]=i};L('bg','assets/fin-bg.webp');for(let i=0;i<25;i++)L('b'+i,`assets/fb-${i}.webp`)}
function size(){cv=cv||$('#fin');cx=cx||cv.getContext('2d');dpr=Math.min(devicePixelRatio||1,2);cw=innerWidth;ch=innerHeight;cv.width=cw*dpr;cv.height=ch*dpr}
// trayectorias: q∈[0,1] → x,y,escala,rotación,desenfoque. Los dragones del arte miran a la izquierda.
const fade=q=>Math.min(1,q*7,(1-q)*7);
const DR=[
{k:'d',T:46,act:.8,t0:5,flip:0,al:.65,f:q=>[1350-1900*q,700+30*Math.sin(q*6),.22,.04*Math.cos(q*6),0]},
{k:'d',T:38,act:.82,t0:12,flip:1,al:.7,f:q=>[-350+1800*q,1140+45*Math.sin(q*5),.3,-.05*Math.cos(q*5),0]},
{k:'d',T:52,act:.8,t0:24,flip:0,al:.55,f:q=>[1350-1900*q,620+25*Math.sin(q*7),.17,.04*Math.cos(q*7),0]},
{k:'b',T:30,act:.8,t0:6,flip:1,al:.75,fps:21,f:q=>[-250+1650*q,1080-60*q+30*Math.sin(q*8),.34,-.06*Math.cos(q*8),0]},
{k:'b',T:27,act:.85,t0:2,flip:0,al:1,fps:23,f:q=>[1300-1700*q,930+70*Math.sin(q*9)-50*q,.7+.35*q,.07*Math.cos(q*9),0]},
{k:'b',T:34,act:.45,t0:11,flip:0,al:1,fps:30,roar:1,f:q=>{const m=Math.sin(Math.PI*q),s=1+1.9*Math.pow(m,1.2);return[1450-1750*q,1380-760*ease(q)+90*Math.sin(q*5),s,-.1-.25*q,Math.max(0,s-1.9)*1.4]}}];
function tint(){for(let i=0;i<25;i++){const c=document.createElement('canvas');c.width=IM['b'+i].width;c.height=IM['b'+i].height;const x=c.getContext('2d');x.drawImage(IM['b'+i],0,0);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(16,8,9,.88)';x.fillRect(0,0,c.width,c.height);IM['d'+i]=c}tinted=1}
function frame(now){if(!run)return;requestAnimationFrame(frame);const t=(now-t0)/1000;if(ready<26){cx.fillStyle='#000';cx.fillRect(0,0,cv.width,cv.height);return}
if(!tinted)tint();if(cw!==innerWidth||ch!==innerHeight)size();
const k=Math.max(cw/BW,ch/BH),z=1+.16*ease(clamp(t/45,0,1)),s=k*z,dx=clamp(cw/2-BW*.57*s+Math.sin(t*.1)*cw*.03,cw-BW*s,0),dy=clamp(ch/2-BH*.5*s,ch-BH*s,0);
cx.setTransform(1,0,0,1,0,0);cx.filter='none';cx.globalAlpha=1;cx.clearRect(0,0,cv.width,cv.height);
cx.setTransform(dpr*s,0,0,dpr*s,dpr*dx,dpr*dy);cx.drawImage(IM.bg,0,0);
for(const d of DR){const u=(t-d.t0)/d.T;if(u<0)continue;const p=u%1;if(p>d.act){d.on=0;continue}const q=p/d.act;if(!d.on){d.on=1;if(d.roar&&typeof play==='function'){play('roar',.55);setTimeout(()=>play('roar',.3),3200)}}
const[x,y,sc,rot,bl]=d.f(q),M=D.b,ph=(t*(d.fps||M.fps))%M.n,i=Math.floor(ph),f=ph-i;
const wph=ph/M.n*6.2832;cx.save();cx.translate(x,y+Math.sin(wph)*-12*sc);cx.rotate(d.flip?-rot:rot);cx.scale(d.flip?-sc:sc,sc);cx.scale(1,1-.1*(.5-.5*Math.cos(wph)));if(bl>.2)try{cx.filter=`blur(${bl*dpr*s*sc/2}px)`}catch(e){}
const a=d.al*fade(q);cx.globalAlpha=a;cx.drawImage(IM[d.k+i],-M.ax,-M.ay);cx.globalAlpha=a*f;cx.drawImage(IM[d.k+(i+1)%M.n],-M.ax,-M.ay);cx.restore()}
cx.filter='none'}
function at(sec,fn){timers.push(setTimeout(fn,sec*1000))}
function start(){load();size();run=1;t0=performance.now();requestAnimationFrame(frame);
const T=$('.fin-text'),[t1,t2,t3]=T.children,tap=$('.fin-tap'),fl=$('.fin-flash');
const sw=(a,b)=>{a.classList.remove('in');a.classList.add('out');b.classList.add('in')};
at(2.2,()=>t1.classList.add('in'));at(6,()=>sw(t1,t2));at(9.6,()=>sw(t2,t3));
at(13,()=>tap.classList.add('in'));at(15,()=>$('#again').classList.add('show'));
const flash=()=>{if(!run)return;fl.classList.remove('go');void fl.offsetWidth;fl.classList.add('go');typeof play==='function'&&setTimeout(()=>play('thunder'),400);timers.push(setTimeout(flash,9000+Math.random()*6000))};at(7,flash);
$('#s4').addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;if(typeof spark==='function')spark(e.clientX,e.clientY,'255,170,60',34);const n=performance.now();if(n-(start.r||0)>3000){start.r=n;typeof play==='function'&&play('roar',.22)}})}
addEventListener('load',()=>setTimeout(load,2500));
return{start,load}})();
