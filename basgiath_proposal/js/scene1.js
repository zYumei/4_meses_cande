/* scene1.js — PANTALLA 1 · El Día de Conscripción. Fortaleza fotográfica + capa viva: nubes, banderas ondeando, antorchas, ventanas,
   aspirantes en la entrada y Cande en primer plano. La cámara se acerca y las puertas se abren hacia el Parapeto. */
const Scene1=(()=>{
const $=s=>document.querySelector(s),{clamp,lerp,ease}=G;
const AR=1672/941,REDUCED=matchMedia('(prefers-reduced-motion: reduce)').matches;
let stg,fx,x,img,LL,LR,itr,dorEl,sw=1,sh=1,dpr=1,on=false,busy=0,t0=0,raf=0,clouds,mist,openT=-1,lastT=0,start=0;
const dark=(L,k)=>Object.assign({},L,{top:G.mix([0,0,0],L.top,k),trim:G.mix([0,0,0],L.trim,k),pants:G.mix([0,0,0],L.pants,k),boots:G.mix([0,0,0],L.boots,k),hair:G.mix([0,0,0],L.hair,k),skin:G.mix([0,0,0],L.skin,k*1.05),cloak:L.cloak?G.mix([0,0,0],L.cloak,k):null,belt:L.belt?G.mix([0,0,0],L.belt,k):null});
let ASP=[],CAN;
const WIN=[[.489,.343],[.503,.343],[.554,.336],[.563,.383],[.742,.403],[.79,.433],[.84,.419],[.455,.352],[.517,.399],[.585,.36],[.708,.436],[.776,.45],[.43,.38],[.69,.48]];
const FLAME=[[.111,.603,.8],[.872,.643,.8],[.291,.7,.5],[.35,.69,.45],[.605,.69,.45],[.708,.7,.5]];
const BAN=[[.333,.405,.034,.23],[.639,.405,.034,.23]];
function layout(){const vw=innerWidth,vh=innerHeight,port=vw<vh;let w=Math.max(vw,vh*AR),h=w/AR;const z=clamp((port?.46:.2)/(.1005*w/vw),1,2.6);w*=z;h*=z;let left=(vw-w)/2,top=(vh-h)*.54;if(z>1)top=vh*(port?.62:.58)-h*.67;top=clamp(top,vh-h,0);left=clamp(left,vw-w,0);
 Object.assign(stg.style,{left:left+'px',top:top+'px',width:w+'px',height:h+'px',transformOrigin:w*.4975+'px '+h*.6705+'px'});stg.style.setProperty('--dw',w*.1005+'px');stg.style.setProperty('--persp',w*.1005*3.2+'px');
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
function draw(now){raf=requestAnimationFrame(draw);if(!on||document.hidden)return;const t=(now-start)/1000;if(now-lastT<(E.q<.8?33:16))return;lastT=now;
 x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,sw,sh);
 // nubes y neblina en movimiento
 x.save();x.globalCompositeOperation='screen';x.globalAlpha=.16;const cw=sw*1.6,ch=sh*.4;for(let k=0;k<2;k++){const off=((t*(8+k*5)+k*sw*.7)%(cw))-cw;x.drawImage(clouds,off,sh*(.0+k*.06),cw,ch);x.drawImage(clouds,off+cw,sh*(.0+k*.06),cw,ch)}
 x.globalAlpha=.1;const mo=((t*14)%(cw))-cw;x.drawImage(mist,mo,sh*.66,cw,sh*.22);x.drawImage(mist,mo+cw,sh*.66,cw,sh*.22);x.restore();
 // ventanas
 x.globalCompositeOperation='lighter';WIN.forEach((w,i)=>{const f=.5+.5*Math.sin(t*(1.6+(i*37%7)*.33)+i*2.1),r=sh*.011;G.glow(x,w[0]*sw,w[1]*sh,r*2.4,[255,170,80],.1+.34*f*f)});x.globalCompositeOperation='source-over';
 // banderas
 BAN.forEach((b,i)=>banner(b,t,i*2));
 // multitud y Cande
 ASP.forEach(a=>aspirant(a,t));cande(t);
 // antorchas
 FLAME.forEach((f,i)=>flame(f[0]*sw,f[1]*sh,f[2],t,i*1.9));
 // luz cálida sobre las figuras
 x.globalCompositeOperation='lighter';G.glow(x,.5*sw,.9*sh,sh*.5,[255,150,70],.07+.03*Math.sin(t*3));x.globalCompositeOperation='source-over';
 if(Math.random()<.18&&E.parts.length<30)emberDOM(FLAME[(Math.random()*2)|0])}
const embers=[];function emberDOM(f){embers.push({x:f[0]*sw,y:f[1]*sh-sh*.03,vx:(Math.random()-.3)*14,vy:-(20+Math.random()*30),l:0,m:1.5+Math.random()*1.5})}
function emberStep(dt){x.globalCompositeOperation='lighter';for(let i=embers.length-1;i>=0;i--){const e=embers[i];e.l+=dt;if(e.l>e.m){embers.splice(i,1);continue}e.x+=(e.vx+Math.sin(e.l*3)*8)*dt*(sh/600);e.y+=e.vy*dt*(sh/600);const a=1-e.l/e.m;x.fillStyle=`rgba(255,${150+Math.random()*80|0},60,${a})`;x.beginPath();x.arc(e.x,e.y,Math.max(.6,sh*.0016),0,6.28);x.fill()}x.globalCompositeOperation='source-over'}
// ---- puertas (apertura real de las dos hojas, CSS 3D) ----
function openDoors(){if(busy||stg.classList.contains('sequence-approach'))return;busy=1;const sec=$('#s1');sec.classList.add('opening');Aud.resume();let fin=0;const dW=parseFloat(stg.style.getPropertyValue('--dw'))||150,zEnd=Math.max(3.6,(innerWidth/dW)*1.35),SP=1.28;
 const finish=()=>{if(fin)return;fin=1;stg.classList.add('sequence-courtyard');setTimeout(()=>Flow.go(2,'fog',()=>{sec.classList.remove('opening');busy=0;stg.classList.remove('sequence-courtyard')}),1450)};
 Aud.play('gate');setTimeout(()=>Aud.play('roar',.14),500);
 if(REDUCED){LL.style.transform='rotateY(100deg)';LR.style.transform='rotateY(-100deg)';itr.style.opacity=1;stg.style.setProperty('--lt',1);setTimeout(finish,900);return}
 const T0=performance.now();let lastDust=0;
 (function f(now){try{const tt=(now-T0)/1000*SP;let ang=0;if(tt>1.8){if(tt<4.6)ang=52*Math.pow((tt-1.8)/2.8,2.2);else ang=52+48*(1-Math.pow(1-clamp((tt-4.6)/2,0,1),3))}
  const lt=Math.pow(clamp((tt-2.1)/4.6,0,1),1.25),shk=tt>1.8&&tt<5.4?1:0,jx=shk?(Math.sin(tt*61)*.35+Math.sin(tt*37)*.25):0,br=1-.5*ang/100;
  LL.style.transform=`translateX(${jx}px) rotateY(${ang}deg)`;LR.style.transform=`translateX(${-jx}px) rotateY(${-ang}deg)`;LL.firstChild.style.filter=LR.firstChild.style.filter=`brightness(${br})`;
  stg.style.setProperty('--lt',lt);itr.style.opacity=tt>1.7?1:0;
  let cam=1+.045*ease(clamp(tt/1.8,0,1));if(tt>6.6){const p=ease(clamp((tt-6.6)/1.9,0,1));cam=1.045+(zEnd-1.045)*Math.pow(p,1.6);itr.style.setProperty('--iz',1+.5*p)}
  stg.style.transform=`scale(${cam})`;
  if(tt>7.4)finish();if(tt<9.8)requestAnimationFrame(f)}catch(e){finish()}})(T0);
 setTimeout(finish,10500)}
function init(){stg=$('#stage');img=$('.stage-img');LL=$('#leafL');LR=$('#leafR');itr=$('#interior');dorEl=$('#door');fx=$('#s1fx');stg.insertBefore(fx,$('#gate'));x=fx.getContext('2d');
 mkFigs();bakeSky();layout();addEventListener('resize',()=>{if(!busy)layout()});
 let tickT=0;(function loopE(now){requestAnimationFrame(loopE);if(on&&embers.length){x.setTransform(dpr,0,0,dpr,0,0);emberStep(Math.min(.05,(now-tickT)/1000||.016))}tickT=now})(0);
 $('#gate').onclick=openDoors;$('#begin').onclick=openDoors;
 $$('.hot').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();const r=b.getBoundingClientRect(),X=r.left+r.width/2,Y=r.top+r.height/2;if(b.classList.contains('torch')){Aud.play('flare');Main.spark(X,Y,'255,170,60',26)}else{Aud.play('chime',3);Main.spark(X,Y,'230,220,255',16)}Main.whisper(b.dataset.w,X,Y)}))}
function enter(){on=true;busy=0;$('#s1').classList.remove('opening');stg.classList.remove('sequence-courtyard');stg.classList.add('sequence-approach');setTimeout(()=>stg.classList.remove('sequence-approach'),4300);LL.style.transform='';LR.style.transform='';LL.firstChild.style.filter=LR.firstChild.style.filter='';itr.style.opacity=0;itr.style.setProperty('--iz',1);stg.style.transform='';stg.style.setProperty('--lt',0);start=performance.now();layout();if(!raf)raf=requestAnimationFrame(draw)}
function leave(){on=false}
return{init,enter,leave,layout,get on(){return on}}})();
