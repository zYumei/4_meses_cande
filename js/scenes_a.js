/* scenes_a.js — PANTALLA 2 (El Parapeto) y PANTALLA 3 (Los que lograron cruzar) */
(()=>{
const {clamp,lerp,ease,rng,mix,rgb}=G,{Scenes,cam}=E;
const dk=(L,k)=>Object.assign({},L,{top:mix([0,0,0],L.top,k),trim:mix([0,0,0],L.trim,k),pants:mix([0,0,0],L.pants,k),boots:mix([0,0,0],L.boots,k),hair:mix([0,0,0],L.hair,k),skin:mix([0,0,0],L.skin,k),cloak:L.cloak?mix([0,0,0],L.cloak,k):null,belt:L.belt?mix([0,0,0],L.belt,k):null});
const person=(x,look,px,py,h,P,o)=>{x.save();x.translate(px,py);x.scale(h,h);Human.draw(x,look,P,o);x.restore()};
/* ================= PANTALLA 2 · EL PARAPETO ================= */
const S2=(()=>{
const WW=3400,B0=420,B1=2980,deck=x=>650-14*Math.sin(Math.PI*clamp((x-B0)/(B1-B0),0,1));
let L={},cx,prog=0,hold=false,v=0,asp=[],flash=0,nextFlash=3,boltSeed=1,boltT=-9,lastStep=0,gustT=0,gust=0,doneT=0,seq=0,ph=0,CL;
function bake(){Sc.initTex();const H=1300;
 L.far=E.bake(WW*.15+2400,H,(x,w,h)=>{x.drawImage(G.ridge(w,h*.6,{base:.7,amp:.5,seed:3,f:1.6,top:[54,62,84],bot:[28,32,48],rim:[110,120,150],o:5}),0,h*.18,w,h*.6)},.5);
 L.mid=E.bake(WW*.35+2400,H,(x,w,h)=>{x.drawImage(G.ridge(w,h*.6,{base:.7,amp:.55,seed:8,f:1.3,top:[36,40,58],bot:[16,18,28],rim:[90,98,126],o:5}),0,h*.3,w,h*.6)},.5);
 L.spires=E.bake(WW*.6+2400,H,(x,w,h)=>{const r=rng(5);for(let i=0;i<22;i++){const X=r()*w,Hh=200+r()*420,W=60+r()*120,Y=h-Hh;const g=x.createLinearGradient(0,Y,0,h);g.addColorStop(0,rgb([34,36,48]));g.addColorStop(1,rgb([12,12,20]));x.fillStyle=g;x.beginPath();x.moveTo(X-W,h);x.lineTo(X-W*.3,Y+Hh*.25);x.lineTo(X-W*.1+(r()-.5)*20,Y);x.lineTo(X+W*.25,Y+Hh*.2);x.lineTo(X+W,h);x.closePath();x.fill();x.strokeStyle='rgba(150,160,190,.3)';x.lineWidth=2;x.beginPath();x.moveTo(X-W*.3,Y+Hh*.25);x.lineTo(X-W*.1,Y);x.stroke()}},.5);
 // acantilado izquierdo con muro exterior de Basgiath
 L.left=E.bake(B0+260,H,(x,w,h)=>{const g=x.createLinearGradient(0,600,0,h);g.addColorStop(0,'#26262e');g.addColorStop(1,'#0a0a10');x.fillStyle=g;x.beginPath();x.moveTo(0,h);x.lineTo(0,320);x.lineTo(B0-40,660);x.lineTo(B0+20,672);x.lineTo(B0+10,760);x.lineTo(B0-70,900);x.lineTo(B0-40,1040);x.lineTo(B0-150,h);x.closePath();x.fill();
  const r=rng(2);for(let i=0;i<60;i++){x.fillStyle=`rgba(${r()<.5?'0,0,0':'120,130,160'},${.05+r()*.1})`;const X=r()*B0,Y=640+r()*600;x.beginPath();x.moveTo(X,Y);x.lineTo(X+30+r()*60,Y+10+r()*30);x.lineTo(X+10,Y+60+r()*70);x.closePath();x.fill()}
  x.save();x.beginPath();x.moveTo(0,h);x.lineTo(0,320);x.lineTo(B0-40,660);x.lineTo(B0+20,672);x.lineTo(B0+10,760);x.lineTo(B0-70,900);x.lineTo(B0-40,1040);x.lineTo(B0-150,h);x.clip();Sc.wall(x,0,500,B0+20,300,{base:[66,64,74],seed:3,cren:1});x.restore();
  L.lw=Sc.tower(x,40,240,150,320,{seed:4,win:5});Sc.tower(x,250,380,100,200,{seed:6,win:3,base:[60,58,68]})},.8);
 // acantilado derecho con arco de acceso
 L.right=E.bake(WW-B1+300,H,(x,w,h)=>{x.translate(300,0);const g=x.createLinearGradient(0,600,0,h);g.addColorStop(0,'#2a2a34');g.addColorStop(1,'#0a0a10');x.fillStyle=g;x.beginPath();x.moveTo(-300,h);x.lineTo(-30,1060);x.lineTo(40,900);x.lineTo(-10,760);x.lineTo(-30,672);x.lineTo(0,660);x.lineTo(420,320);x.lineTo(420,h);x.closePath();x.fill();
  x.save();x.beginPath();x.rect(-10,300,440,h);x.clip();Sc.wall(x,-10,470,440,330,{base:[72,68,80],seed:9,cren:1});
  // arco monumental
  x.fillStyle='#07060a';x.beginPath();x.moveTo(120,660);x.lineTo(120,560);x.quadraticCurveTo(120,470,190,470);x.quadraticCurveTo(260,470,260,560);x.lineTo(260,660);x.closePath();x.fill();x.restore();
  L.rw=Sc.tower(x,280,200,130,330,{seed:7,win:5});Sc.tower(x,-6,330,100,230,{seed:12,win:3,base:[64,60,72]})},.8);
 // puente de piedra: viga estrecha, delgada en el centro
 L.bridge=E.bake(B1-B0+60,420,(x,w,h)=>{x.translate(-B0+30,-560);const top=[],bot=[];for(let X=B0;X<=B1;X+=8){const y=deck(X),u=(X-B0)/(B1-B0),th=26+Math.pow(Math.abs(u-.5)*2,2)*34;top.push([X,y]);bot.push([X,y+th])}
  x.save();x.beginPath();top.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));for(let i=bot.length-1;i>=0;i--)x.lineTo(bot[i][0],bot[i][1]);x.closePath();x.clip();G.stone(x,B0,560,B1-B0,260,{base:[88,84,92],bw:78,bh:26,seed:5,light:1});
  const g=x.createLinearGradient(0,620,0,720);g.addColorStop(0,'rgba(255,255,255,.10)');g.addColorStop(.35,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.65)');x.fillStyle=g;x.fillRect(B0,560,B1-B0,260);
  const r=rng(14);x.strokeStyle='rgba(0,0,0,.7)';x.lineWidth=2;for(let i=0;i<26;i++){const X=B0+r()*(B1-B0),Y=deck(X)+6;x.beginPath();x.moveTo(X,Y);x.lineTo(X+(r()-.5)*30,Y+14+r()*18);x.lineTo(X+(r()-.5)*40,Y+30);x.stroke()}x.restore();
  x.strokeStyle='rgba(210,215,235,.45)';x.lineWidth=3;x.beginPath();top.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke();
  // faja superior (cara de pisada)
  x.fillStyle='rgba(120,116,128,.9)';x.beginPath();top.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));for(let i=top.length-1;i>=0;i--)x.lineTo(top[i][0],top[i][1]+9);x.closePath();x.fill()},.8)}
function reset(){prog=0;hold=false;v=0;seq=0;doneT=0;flash=0;nextFlash=2.5;boltT=-9;
 const R=rng(21);asp=[];const looks=[Human.LOOK.asp,Human.LOOK.cadet,Human.LOOK.asp,Human.LOOK.asp];[260,520,780,1150].forEach((o,i)=>asp.push({x:B0+80+o,sp:46+R()*18,look:dk(looks[i%4],.7),ph:R()*6,v:1,off:i}))}
function enter(){cam.z=1;reset();cam.x=B0+180;cam.y=640;UI.quote('«Un paso en falso. Eso es todo lo que separa a un jinete de la muerte».',1800);UI.prompt('Mantené presionado el sello para que Cande avance');UI.hold('Mantené',true);UI.skipAfter(60,()=>{prog=1});
 if(!L.far)bake();E.q=E.q}
function setHold(h){hold=h;document.querySelector('#hold').classList.toggle('on',h)}
function update(dt,t){const storm=.35+.65*prog;
 if(prog<1){const want=hold?1:0;v+=(want*(112-30*storm*.4)-v)*Math.min(1,dt*(hold?2.2:5));prog=clamp(prog+v*dt/(B1-B0-640),0,1);
  if(hold&&v>20){ph+=dt*v*.052;const s=Math.sin(ph);if(s<-.9&&lastStep!==1){lastStep=1;Aud.play('step',.16,260)}else if(s>.9)lastStep=0}
  UI.prompt(prog>.02?'':'Mantené presionado el sello para que Cande avance');document.querySelector('#hold').style.setProperty('--p',prog)}
 else{doneT+=dt;v*=.9;if(doneT>.2&&!seq){seq=1;UI.hold('',0);Aud.play('chime',1);setTimeout(()=>Flow.go(3,'fog'),1800)}}
 // ráfagas
 gustT-=dt;if(gustT<=0){gustT=2.5+Math.random()*3;gust=1;Aud.play('gust',0,1.8,.28+.3*storm)}gust=Math.max(0,gust-dt*.4);
 // relámpagos
 nextFlash-=dt;if(nextFlash<=0){nextFlash=3+Math.random()*(8-4*storm);flash=1;boltT=t;boltSeed=(Math.random()*999)|0;setTimeout(()=>Aud.play('thunder'),400+Math.random()*500)}flash=Math.max(0,flash-dt*2.2);
 const cx0=B0+120+prog*(B1-B0-640);
 asp.forEach(a=>{a.x+=a.sp*dt*(.6+.4*(1-prog));if(a.x>B1+60)a.v=0});
 // cámara: sigue a Cande con ligera ventaja y temblor de tormenta
 const px=cx0+(E.portrait?60:200);cam.x+=(px-cam.x)*Math.min(1,dt*2.4);cam.y=640+Math.sin(t*.7)*4+(E.portrait?40:0);cam.shx=Math.sin(t*23)*2*storm*gust+Math.sin(t*9)*1.2*storm;cam.shy=Math.cos(t*19)*1.6*storm*gust;
 // partículas: lluvia, polvo, piedrecillas
 const dens=E.q<.8?.5:1;for(let i=0;i<4*storm*dens;i++)E.spawn({x:cam.x+(Math.random()-.2)*E.vw*1.1,y:cam.y-E.vh/2-20,vx:-420-gust*300,vy:900+Math.random()*300,life:.9,r:1.1,col:[170,190,220],a:.28,type:1});
 if(Math.random()<.5*storm*dens)E.spawn({x:cam.x-E.vw/2,y:cam.y+(Math.random()-.5)*600,vx:500+Math.random()*500+gust*400,vy:(Math.random()-.5)*60,life:2.2,r:1.5,col:[200,205,220],a:.3,type:1});
 if(hold&&Math.random()<.5*dens||gust>.5&&Math.random()<.6){const X=cx0+(Math.random()-.4)*300;E.spawn({x:X,y:deck(X)-4,vx:80+Math.random()*220,vy:-20-Math.random()*60,ay:300,life:1.2,r:2+Math.random()*2.5,col:[110,106,114],a:.8,type:2,vr:6})}
 // volumen del viento ligado a la tensión
 Aud.setWind(.3+.7*storm,300+600*storm)}
function draw(x,dt,t){const storm=.35+.65*prog;Sc.initTex();
 Sc.skyGrad(x,[[0,[14,18,28]],[.3,[40,48,68]],[.52,[96,104,130]],[.68,[70,76,98]],[1,[22,24,34]]]);
 Sc.clouds(x,Sc.tex.storm,{y:0,h:.6,speed:20+30*storm,alpha:.85,cam:.03,t});Sc.clouds(x,Sc.tex.cloud,{y:.12,h:.5,speed:36+50*storm,alpha:.4,cam:.05,t,tilew:1.8});
 // rayo
 const bt=t-boltT;if(bt<.35){E.tf(.1,1);const a=bt<.1?1:bt<.18?.2:bt<.26?.8:.1;Sc.bolt(x,cam.x*.1+(boltSeed%7-3)*180,-60,720,boltSeed,a)}
 E.tf(.12,1);x.drawImage(L.far,-1200,-80,L.far.lw,L.far.lh);
 E.tf(.3,1);x.drawImage(L.mid,-1200,-40,L.mid.lw,L.mid.lh);
 // niebla del abismo y agujas
 Sc.initTex();E.tf(.5,1);x.save();Sc.fogBand(x,Sc.tex.fog,-600,780,3200,360,t,14,.55);x.restore();
 E.tf(.62,1);x.drawImage(L.spires,-1200,40,L.spires.lw,L.spires.lh);
 E.tf(.8,1);x.save();Sc.fogBand(x,Sc.tex.fog,-400,860,3600,420,t,-22,.6);x.restore();
 E.tf(1);
 // acantilados y puente
 x.drawImage(L.left,0,0,L.left.lw,L.left.lh);x.drawImage(L.right,B1-300,0,L.right.lw,L.right.lh);x.drawImage(L.bridge,B0-30,560,L.bridge.lw,L.bridge.lh);
 // ventanas encendidas y antorchas
 Sc.litWindows(x,L.lw,t,.9);Sc.litWindows(x,L.rw.map(w=>[w[0]+B1,w[1]]),t,.9);
 Sc.brazier(x,B0-40,664,.8);Sc.flame(x,B0-40,568,.9,t,1,.3);Sc.brazier(x,B1+90,664,.8);Sc.flame(x,B1+90,568,.9,t,4,.3);
 Sc.brazier(x,B1+260,664,.8);Sc.flame(x,B1+260,568,.9,t,7,.3);
 // figuras en el puente: aspirantes por delante de Cande
 const cx0=B0+120+prog*(B1-B0-640);
 asp.forEach((a,i)=>{if(!a.v)return;const y=deck(a.x),P=Human.walk(t*3.1+a.ph,.55);P.lean=.3;P.na=[1.0,1.5];P.fa=[.9,1.5];P.head=.2;person(x,a.look,a.x,y+2,176,P,{t,wind:.7+.3*gust,rim:[150,170,230],capeLen:.55})});
 // Cande
 const cy=deck(cx0);let P;const w=.5+.5*storm+.4*gust;
 if(hold&&v>12){P=Human.walk(ph,.7);P.lean=.28+.1*storm;P.na=[1.0,1.7];P.fa=[.85,1.8];P.head=.22}else if(prog>=1){P=Human.pose('idle',t);P.lean=.12}else{P=Human.pose('brace',t);P.na=[1.0+.15*Math.sin(t*9)*gust,1.8];P.fl=[-.3,.8];P.nl=[.5,.9]}
 person(x,'cande',cx0,cy+2,196,P,{t,wind:clamp(w,0,1.4),rim:[190,205,255],capeLen:.62});
 // partículas en primer plano
 E.drawParts(1);
 // niebla frontal y oscuridad de abismo
 E.tf(1.15,1);x.save();Sc.fogBand(x,Sc.tex.fog,-800,980,4400,300,t,-40,.5);x.restore();
 // flash de relámpago
 if(flash>.01){x.setTransform(1,0,0,1,0,0);x.fillStyle=`rgba(190,205,255,${flash*.34})`;x.fillRect(0,0,E.W,E.H)}
 E.finish(1,0);}
Scenes[2]={canvas:true,enter,update,draw,leave(){setHold(false)},hold:setHold,pd(){setHold(true)},pu(){setHold(false)},kd(e){if(e.code==='Space'||e.key==='Enter')setHold(true)},ku(){setHold(false)},get prog(){return prog},setProg(p){prog=p}};
})();

/* ================= PANTALLA 3 · LOS QUE LOGRARON CRUZAR ================= */
const S3=(()=>{
const WW=3200,GY=820;let L={},crowd=[],insts=[],cande,t0=0,arrived=0,R=rng(7),fig=[];
function bake(){Sc.initTex();
 L.back=E.bake(WW*.5+2400,1200,(x,w,h)=>{x.drawImage(G.ridge(w,h*.5,{base:.7,amp:.55,seed:31,f:1.4,top:[84,60,64],bot:[30,24,34],rim:[255,170,110],o:5}),0,h*.18,w,h*.5)},.5);
 L.wall=E.bake(WW+400,1200,(x,w,h)=>{Sc.wall(x,0,520,w,360,{base:[70,66,76],seed:3,cren:1,bw:70,bh:32});
  // torres, contrafuertes y ventanas
  L.win=[];[[200,150],[780,200],[1500,120],[2800,180],[3150,230]].forEach(([X,Hh],i)=>L.win.push(...Sc.tower(x,X,520-Hh-120,130+i%2*40,Hh+130,{seed:i+10,win:4+i%2,base:[66,62,74]}).map(p=>p)));
  for(let X=120;X<w;X+=300){x.fillStyle='#07060a';x.beginPath();x.roundRect(X+60,640,60,150,[30,30,0,0]);x.fill()}
  for(let X=250;X<w;X+=420){G.stone(x,X,500,46,380,{base:[58,54,64],bw:46,bh:24,seed:X})}},.7);
 L.ground=E.bake(WW+400,300,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#4a443f');g.addColorStop(1,'#1a1618');x.fillStyle=g;x.fillRect(0,0,w,h);const r=rng(4);for(let i=0;i<260;i++){x.fillStyle=`rgba(${r()<.5?'0,0,0':'200,190,170'},${.05+r()*.07})`;const X=r()*w,Y=r()*h,Ww=30+r()*80;x.beginPath();x.ellipse(X,Y,Ww,Ww*.18,0,0,6.28);x.fill()}
  x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=2;for(let X=0;X<w;X+=90){x.beginPath();x.moveTo(X,0);x.lineTo(X-30,h);x.stroke()}for(let Y=40;Y<h;Y+=60){x.beginPath();x.moveTo(0,Y);x.lineTo(w,Y);x.stroke()}},.7);
 // portón del Cuadrante de Jinetes
 L.gate=E.bake(560,700,(x,w,h)=>{Sc.wall(x,0,60,w,640,{base:[74,70,82],seed:19,cren:1,bw:64,bh:30});x.fillStyle='#050408';x.beginPath();x.moveTo(110,700);x.lineTo(110,300);x.quadraticCurveTo(110,150,280,150);x.quadraticCurveTo(450,150,450,300);x.lineTo(450,700);x.closePath();x.fill();
  x.strokeStyle='#2c2630';x.lineWidth=14;x.beginPath();x.moveTo(104,700);x.lineTo(104,300);x.quadraticCurveTo(104,140,280,140);x.quadraticCurveTo(456,140,456,300);x.lineTo(456,700);x.stroke();x.strokeStyle='rgba(255,190,120,.18)';x.lineWidth=3;x.stroke();
  const g=x.createRadialGradient(280,540,10,280,520,260);g.addColorStop(0,'rgba(255,170,90,.75)');g.addColorStop(1,'rgba(255,120,40,0)');x.fillStyle=g;x.beginPath();x.moveTo(125,700);x.lineTo(125,300);x.quadraticCurveTo(125,165,280,165);x.quadraticCurveTo(435,165,435,300);x.lineTo(435,700);x.closePath();x.fill();
  // hojas entreabiertas
  x.fillStyle='#1c1820';x.fillRect(120,300,34,400);x.fillRect(406,300,34,400);x.strokeStyle='#0a080c';x.lineWidth=3;for(let Y=330;Y<700;Y+=60){x.beginPath();x.moveTo(120,Y);x.lineTo(154,Y);x.moveTo(406,Y);x.lineTo(440,Y);x.stroke()}
  // lema encima
  x.fillStyle='rgba(210,180,120,.6)';x.font='600 22px Cinzel,serif';x.textAlign='center';x.fillText('CUADRANTE DE JINETES',280,118)},.8)}
function mkCrowd(){const A=Human.LOOK.asp,C=Human.LOOK.cadet;fig=[];crowd=[];
 const spec=[ // [x, mode]
  [1150,'slump'],[1260,'knees'],[1330,'slump'],[1480,'talk'],[1560,'talk'],[1700,'walk'],[1790,'walk'],[1880,'lean'],[1980,'slump'],[2080,'talk'],[2150,'talk'],[2280,'walk'],[2360,'help'],[2430,'help'],[1000,'walk'],[900,'lean'],[1620,'knees']];
 spec.forEach(([x,m],i)=>{const k=.62+R()*.2;crowd.push({x,y:GY+14+R()*60,m,ph:R()*6,look:dk(i%3?A:C,k),dir:i%3==0?-1:1,s:170+R()*16,sp:30+R()*14,x0:x})});
 crowd.sort((a,b)=>a.y-b.y);
 insts=[1760,1900,2020,2150].map((x,i)=>({x,look:Human.LOOK.inst,ph:i,dir:-1}));
 cande={x:260,sp:128}}
function enter(){cam.z=1;Sc.initTex();if(!L.back)bake();mkCrowd();arrived=0;cam.x=480;cam.y=560;UI.quote('«El parapeto solo fue la primera prueba».',2200);UI.prompt('');UI.skipAfter(40,()=>{cande.x=2290})}
function update(dt,t){
 // Cande avanza lentamente, agotada; la cámara descubre el patio y el acceso
 if(!arrived){const slow=cande.x>2000?.6:1;cande.x+=cande.sp*slow*dt*(1-ease(clamp((cande.x-2150)/200,0,1))*.9);if(cande.x>=2290){arrived=1;UI.next('Seguir a Cande',()=>Flow.go(4,'black'));UI.prompt('')}}
 const tx=clamp(cande.x+(E.portrait?80:360),E.vw/2,WW-E.vw/2);cam.x+=(tx-cam.x)*Math.min(1,dt*1.6);cam.y=660;cam.shx=0;cam.shy=0;
 if(Math.random()<.35)E.spawn({x:cam.x+(Math.random()-.5)*E.vw,y:GY+Math.random()*180,vx:20+Math.random()*30,vy:-10,life:3,r:1.6,col:[210,190,160],a:.35,drag:.1});
 if(Math.random()<.12)for(const bx of [1090,2500])E.spawn({x:bx+(Math.random()-.5)*10,y:640,vx:(Math.random()-.4)*14,vy:-(30+Math.random()*40),life:1.8,r:1.6,col:[255,170,70],a:.9,add:1})}
function drawFig(x,f,t,i){const y=f.y,h=f.s;let P,dx=0;
 switch(f.m){case'slump':P=Human.pose('slump',t+f.ph);P.lean+=Math.sin(t*1.5+f.ph)*.02;break;
  case'knees':P=Human.pose('crouch',t+f.ph);P.lean=.4+Math.sin(t*1.4+f.ph)*.04;P.nl=[1.1,1.6];P.fl=[.7,1.5];break;
  case'lean':P=Human.pose('slump',t);P.lean=.12;P.na=[.35,.5];break;
  case'talk':P=Human.pose('idle',t);P.head=Math.sin(t*.8+f.ph)*.2;P.na=[.5+Math.sin(t*1.7+f.ph)*.25,1.2];break;
  case'walk':P=Human.walk(t*2.2+f.ph,.45);P.lean=.16;P.head=.15;dx=Math.sin(t*.2+f.ph)*60+(t*f.sp*.2)%400*0;break;
  case'help':P=Human.pose('reach',t);P.na=[.9,.9];break}
 person(x,f.look,f.x+dx,y,h,P,{t:t+f.ph,wind:.1,dir:f.dir,rim:[255,160,80],capeLen:.5})}
function draw(x,dt,t){
 Sc.skyGrad(x,[[0,[22,20,34]],[.3,[70,52,70]],[.55,[168,110,86]],[.75,[96,66,70]],[1,[26,20,26]]]);
 Sc.clouds(x,Sc.tex.warm,{y:.05,h:.45,speed:8,alpha:.55,cam:.04,t,blend:'screen'});Sc.clouds(x,Sc.tex.cloud,{y:0,h:.4,speed:14,alpha:.55,cam:.05,t,tilew:1.7});
 E.tf(.25,1);x.drawImage(L.back,-1200,-30,L.back.lw,L.back.lh);
 E.tf(.6,1);Sc.fogBand(x,Sc.tex.fog,-400,700,3400,260,t,10,.4);
 E.tf(1);x.drawImage(L.wall,-200,0,L.wall.lw,L.wall.lh);
 // luces y banderas del patio
 Sc.litWindows(x,L.win.map(w=>[w[0]-200,w[1]]),t,.8);
 for(const bx of [820,1900,2750])Sc.banner(x,bx,420,90,240,t,bx,[84,20,30]);
 // fin del parapeto (extremo del puente) a la izquierda
 x.fillStyle='#3a3640';x.fillRect(-300,GY-18,560,20);x.fillStyle='#1a171e';x.fillRect(-300,GY+2,560,50);x.strokeStyle='rgba(220,225,240,.35)';x.lineWidth=2;x.beginPath();x.moveTo(-300,GY-18);x.lineTo(260,GY-18);x.stroke();
 x.drawImage(L.ground,-200,GY-20,L.ground.lw,L.ground.lh);
 // portón y escalinata con instructores
 x.drawImage(L.gate,2180,100,560,700*1.0);
 x.fillStyle='#38343a';x.fillRect(1700,GY-40,540,40);x.fillRect(1740,GY-80,470,40);x.fillStyle='rgba(255,230,200,.12)';x.fillRect(1700,GY-40,540,3);x.fillRect(1740,GY-80,470,3);
 Sc.brazier(x,1100,GY-30,1);Sc.flame(x,1100,GY-130,1,t,2);Sc.brazier(x,2480,GY+10,1.1);Sc.flame(x,2480,GY-110,1.1,t,5);Sc.brazier(x,2440,GY+10,1.1);Sc.flame(x,2440,GY-110,1.1,t,9);
 // luz del portón sobre el suelo
 x.save();x.globalCompositeOperation='lighter';const gg=x.createRadialGradient(2460,GY+30,10,2460,GY+30,420);gg.addColorStop(0,'rgba(255,170,90,.4)');gg.addColorStop(1,'rgba(255,120,40,0)');x.fillStyle=gg;x.fillRect(1900,GY-200,1100,600);x.restore();
 // instructores
 insts.forEach((f,i)=>{const P=Human.pose('idle',t+i);P.na=[-.25,.25];P.fa=[-.3,.3];P.head=Math.sin(t*.4+i)*.12;person(x,f.look,f.x,GY-80,196*1.04,P,{t:t+i,wind:.15,dir:-1,rim:[255,160,80],capeLen:.75})});
 // supervivientes
 crowd.forEach((f,i)=>drawFig(x,f,t,i));
 // Cande
 const P=cande.x<2280?Human.walk(t*1.9,.5):Human.pose('slump',t);if(cande.x<2280){P.lean=.2;P.head=.12;P.na=[.15,.3]}
 person(x,'cande',cande.x,GY+60,206,P,{t,wind:.15,rim:[255,170,90],capeLen:.62});
 E.drawParts(1);
 E.tf(1.2,1);x.save();Sc.fogBand(x,Sc.tex.fog,-400,GY+120,3600,260,t,-18,.32);x.restore();
 E.finish(1,0)}
Scenes[3]={canvas:true,enter,update,draw};
})();
})();
