/* scene1.js — Entrada a Basgiath: aproximación, portón cerrado, apertura física y patio interior. */
const Scene1=(()=>{
const $=s=>document.querySelector(s),{clamp,lerp,ease}=G;
const AR=1672/941,REDUCED=matchMedia('(prefers-reduced-motion: reduce)').matches;
let stg,fx,x,LL,LR,sw=1,sh=1,dpr=1,on=false,busy=0,gateReady=false,raf=0,lastT=0,start=0;
const dark=(L,k)=>Object.assign({},L,{top:G.mix([0,0,0],L.top,k),trim:G.mix([0,0,0],L.trim,k),pants:G.mix([0,0,0],L.pants,k),boots:G.mix([0,0,0],L.boots,k),hair:G.mix([0,0,0],L.hair,k),skin:G.mix([0,0,0],L.skin,k*1.05),cloak:L.cloak?G.mix([0,0,0],L.cloak,k):null,belt:L.belt?G.mix([0,0,0],L.belt,k):null});
let ASP=[],CAN;
const WIN=[[.489,.343],[.503,.343],[.554,.336],[.563,.383],[.742,.403],[.79,.433],[.84,.419],[.455,.352],[.517,.399],[.585,.36],[.708,.436],[.776,.45],[.43,.38],[.69,.48]];
const FLAME=[[.19,.68,.8],[.78,.68,.8],[.37,.68,.5],[.63,.68,.5]];
const BAN=[[.325,.205,.065,.32],[.61,.205,.065,.32]];
function layout(){const vw=innerWidth,vh=innerHeight,port=vw<vh;let w=Math.max(vw,vh*AR),h=w/AR;const z=clamp((port?.46:.2)/(.1005*w/vw),1,2.6);w*=z;h*=z;let left=(vw-w)/2,top=(vh-h)*.54;if(z>1)top=vh*(port?.62:.58)-h*.67;top=clamp(top,vh-h,0);left=clamp(left,vw-w,0);
 Object.assign(stg.style,{left:left+'px',top:top+'px',width:w+'px',height:h+'px',transformOrigin:w*.4975+'px '+h*.6705+'px'});stg.style.setProperty('--dw',w*.0555+'px');stg.style.setProperty('--persp',w*.0555*3.8+'px');
 sw=w;sh=h;dpr=Math.min(devicePixelRatio||1,1.5)*(E.q<.8?.7:1);fx.width=Math.round(w*dpr);fx.height=Math.round(h*dpr);fx.style.width=w+'px';fx.style.height=h+'px'}
function mkFigs(){const R=G.rng(11);ASP=[];const L=Human.LOOK.asp,L2=Human.LOOK.cadet;
 // multitud de aspirantes ante las puertas (ordenados por profundidad)
 const spots=[[.395,.775,.074],[.412,.79,.08],[.432,.775,.075],[.455,.8,.084],[.486,.772,.07],[.512,.79,.078],[.535,.775,.072],[.558,.795,.082],[.579,.78,.075],[.604,.8,.086],[.628,.786,.082],[.372,.8,.088],[.35,.79,.084],[.655,.8,.09],[.682,.795,.088],[.33,.805,.092],[.705,.805,.092]];
 spots.forEach((s,i)=>{const lk=dark(i%3==0?L2:L,.5+R()*.18);lk.h=1;ASP.push({x:s[0],y:s[1],h:s[2],look:lk,dir:i%4==3?-1:1,ph:R()*6,mode:i%5==1?'walk':i%5==3?'look':'idle',sp:.04+R()*.03,x0:s[0],t:R()*10})});
 ASP.sort((a,b)=>a.y-b.y);
 CAN={x:innerWidth<innerHeight?.436:.402,y:.852,h:.12,look:dark(Human.LOOK.cande,.78)}}
function bakeSky(){clouds=G.cloudTex(512,128,{seed:9,sx:3.2,sy:1.4,cover:.62,soft:.3,tint:[190,184,206],dark:[60,56,78]});mist=G.cloudTex(512,64,{seed:21,sx:4,sy:1.1,cover:.55,soft:.35,tint:[150,140,150],dark:[80,72,86]})}
function flame(cx,cy,sz,t,seed){const h=sh*.045*sz,w=sh*.018*sz;x.globalCompositeOperation='lighter';
 const fl=.8+.2*Math.sin(t*14+seed)+.1*Math.sin(t*23+seed*2);G.glow(x,cx,cy-h*.3,h*5*fl,[255,150,60],.34*fl);
 for(let k=0;k<3;k++){const s=1-k*.28,wob=Math.sin(t*9+seed+k*1.7)*w*.25;const g=x.createRadialGradient(cx+wob*.5,cy-h*.35*s,0,cx+wob*.5,cy-h*.35*s,h*.75*s);g.addColorStop(0,k==2?'rgba(255,248,210,.95)':k==1?'rgba(255,200,90,.8)':'rgba(255,110,30,.55)');g.addColorStop(1,'rgba(255,80,10,0)');x.fillStyle=g;
  x.beginPath();x.moveTo(cx-w*s,cy);x.quadraticCurveTo(cx-w*1.1*s+wob,cy-h*.5*s,cx+wob*1.4,cy-h*s*(1+.12*Math.sin(t*17+seed)));x.quadraticCurveTo(cx+w*1.1*s+wob,cy-h*.5*s,cx+w*s,cy);x.closePath();x.fill()}
 x.globalCompositeOperation='source-over'}
function banner(b,t,seed){const[bx,by,bw,bh]=b,X=bx*sw,Y=by*sh,Wd=bw*sw,Ht=bh*sh,iw=img.naturalWidth,ih=img.naturalHeight,sx=bx*iw,sy=by*ih,sW=bw*iw,sH=bh*ih,strips=22;
 for(let i=0;i<strips;i++){const u=i/strips,off=Math.sin(t*1.9+u*3.2+seed)*Wd*.055*u+Math.sin(t*3.1+u*6+seed)*Wd*.02*u;
  x.drawImage(img,sx,sy+sH*u,sW,sH/strips+1,X+off,Y+Ht*u,Wd,Ht/strips+1);}
 // brillo de tela
 x.fillStyle=`rgba(255,160,90,${.04+.03*Math.sin(t*2+seed)})`;x.fillRect(X,Y,Wd,Ht)}
function aspirant(a,t){const hp=a.h*sh;x.save();x.translate(a.x*sw,a.y*sh);x.scale(hp,hp);
 let P,ax=0;if(a.mode==='walk'){const ph=t*2.2+a.ph;P=Human.walk(ph,.45);ax=Math.sin(t*a.sp*3+a.t)*.0}else if(a.mode==='look'){P=Human.pose('idle',t+a.ph);P.head=Math.sin(t*.5+a.ph)*.25}else P=Human.pose('idle',t*.8+a.ph);
 if(a.mode==='walk')x.translate(Math.sin(t*.35+a.t)*.9,0);
 Human.draw(x,a.look,P,{t:t+a.ph,wind:.18,dir:a.dir,rim:[255,150,70],capeLen:.5});x.restore()}
function cande(t){const hp=CAN.h*sh;x.save();x.translate(CAN.x*sw,CAN.y*sh);x.scale(hp,hp);const P=Human.pose('idle',t);P.lean=.05;P.head=-.12+Math.sin(t*.4)*.04;P.na=[.12,.3];
 Human.draw(x,CAN.look,P,{t,wind:.35+.15*Math.sin(t*.9),dir:1,rim:[255,160,80],capeLen:.62});x.restore()}
function draw(now){
 raf=requestAnimationFrame(draw);if(!on||document.hidden)return;
 if(now-lastT<(E.q<.8?33:16))return;
 const dt=Math.min(.05,(now-lastT)/1000||.016);lastT=now;
 x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,sw,sh);
 const gateScene=stg.classList.contains('sequence-gate')||stg.classList.contains('sequence-opening');
 if(gateScene&&Math.random()<.19&&embers.length<26)emberDOM(FLAME[(Math.random()*FLAME.length)|0]);
 emberStep(dt);
}
const embers=[];function emberDOM(f){embers.push({x:f[0]*sw,y:f[1]*sh-sh*.03,vx:(Math.random()-.3)*14,vy:-(20+Math.random()*30),l:0,m:1.5+Math.random()*1.5})}
function emberStep(dt){x.globalCompositeOperation='lighter';for(let i=embers.length-1;i>=0;i--){const e=embers[i];e.l+=dt;if(e.l>e.m){embers.splice(i,1);continue}e.x+=(e.vx+Math.sin(e.l*3)*8)*dt*(sh/600);e.y+=e.vy*dt*(sh/600);const a=1-e.l/e.m;x.fillStyle=`rgba(255,${150+Math.random()*80|0},60,${a})`;x.beginPath();x.arc(e.x,e.y,Math.max(.6,sh*.0016),0,6.28);x.fill()}x.globalCompositeOperation='source-over'}
// ---- puertas (apertura real de las dos hojas, CSS 3D) ----
function showGate(){
 if(busy||gateReady)return;
 gateReady=true;
 stg.classList.remove('sequence-approach','sequence-opening','sequence-courtyard','doors-open');
 stg.classList.add('sequence-gate');
 $('#begin').querySelector('b').textContent='Abrir las puertas';
 Aud.play('clank');
}
function openDoors(){
 if(busy)return;
 if(!gateReady){showGate();return;}
 busy=1;const sec=$('#s1');sec.classList.add('opening');stg.classList.add('sequence-opening');
 Aud.resume();Aud.play('gate');setTimeout(()=>Aud.play('roar',.14),500);
 const duration=REDUCED?450:3500,T0=performance.now();let finished=false;
 const finish=()=>{
  if(finished)return;finished=true;
  stg.classList.add('doors-open');
  stg.style.transform='scale(1)';
  stg.style.setProperty('--lt',0);
  setTimeout(()=>{
   // El patio pasa a ocupar todo el encuadre; se elimina cualquier escala
   // acumulada en la cámara antes de mostrar esta imagen.
   stg.style.transform='scale(1)';
   stg.classList.remove('sequence-opening','doors-open');
   stg.classList.add('sequence-courtyard');
   setTimeout(()=>Flow.go(2,'fog',()=>{sec.classList.remove('opening');busy=0;gateReady=false;}),2800);
  },520);
 };
 if(REDUCED){LL.style.transform='rotateY(100deg)';LR.style.transform='rotateY(-100deg)';stg.style.setProperty('--lt',1);finish();return;}
 (function frame(now){
  const tt=(now-T0)/1000,p=ease(clamp(tt/2.9,0,1));
  const angle=101*p;
  const jitter=tt<2.3?(Math.sin(tt*48)*.16):0;
  LL.style.transform=`translateX(${jitter}px) rotateY(${angle}deg)`;
  LR.style.transform=`translateX(${-jitter}px) rotateY(${-angle}deg)`;
  const light=Math.pow(clamp((tt-.35)/2.75,0,1),1.15);
  stg.style.setProperty('--lt',light);
  if(tt<duration/1000)requestAnimationFrame(frame);else finish();
 })(T0);
}
function init(){
 stg=$('#stage');LL=$('#leafL');LR=$('#leafR');fx=$('#s1fx');stg.insertBefore(fx,$('#gate'));x=fx.getContext('2d');
 layout();addEventListener('resize',()=>{if(!busy)layout()});
 let tickT=0;(function loopE(now){requestAnimationFrame(loopE);if(on&&embers.length){x.setTransform(dpr,0,0,dpr,0,0);emberStep(Math.min(.05,(now-tickT)/1000||.016))}tickT=now})(0);
 $('#gate').onclick=openDoors;
 $('#begin').onclick=()=>gateReady?openDoors():showGate();
 $$('.hot').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();const r=b.getBoundingClientRect(),X=r.left+r.width/2,Y=r.top+r.height/2;if(b.classList.contains('torch')){Aud.play('flare');Main.spark(X,Y,'255,170,60',26)}else{Aud.play('chime',3);Main.spark(X,Y,'230,220,255',16)}Main.whisper(b.dataset.w,X,Y)}));
}
function enter(){
 on=true;busy=0;gateReady=false;embers.length=0;
 const sec=$('#s1');sec.classList.remove('opening');
 stg.className='gate-stage sequence-approach';
 stg.style.transform='';stg.style.setProperty('--lt',0);
 LL.style.transform='';LR.style.transform='';
 $('#begin').querySelector('b').textContent='Comenzar el recorrido';
 start=performance.now();lastT=0;layout();
 if(!raf)raf=requestAnimationFrame(draw);
}
function leave(){on=false}
return{init,enter,leave,layout,get on(){return on}}})();
