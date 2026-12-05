/* scenes_c.js — PANTALLA 7 (La Trilla) y PANTALLA 8 (El vínculo, Dominio gravitatorio) */
(()=>{
const {clamp,lerp,ease,rng,mix,rgb}=G,{Scenes,cam}=E,TAU=Math.PI*2;
const person=(x,look,px,py,h,P,o)=>{x.save();x.translate(px,py);x.scale(h,h);const r=Human.draw(x,look,P,o);x.restore();return r};
function dragonAt(x,id,px,gy,s,dir,pose,rider){const d=Dragons.D[id];x.save();x.translate(px,gy-Dragons.footOff(d)*s*(d.bl));x.scale(dir*s,s);const r=Dragons.draw(x,d,pose,rider);x.restore();return r}
const REST=(t,ph,extra)=>Object.assign({t,ph:0,amp:.05,fold:1.15,wingBias:-.62,bob:Math.sin(t*.8+ph)*.006,tw:.7,nw:.6,sw:.45,headPitch:.04*Math.sin(t*.4+ph),mouth:0,tuck:0,gy:.95},extra||{});
/* ================= PANTALLA 7 · LA TRILLA ================= */
const S7=(()=>{
const WW=7600,GY=840,LEDGE_X=6100,LEDGE_Y=560;let L={},cx=300,hold=false,v=0,ph=0,dr=[],fl=[],prog=0,outro=0,seen=0,lastStep=0,done=0,eyeT=0;
const looks={};
function bake(){Sc.initTex();
 L.far=E.bake(WW*.18+2800,1300,(x,w,h)=>{x.drawImage(G.ridge(w,h*.55,{base:.9,amp:.42,seed:61,f:1.6,top:[150,110,122],bot:[70,52,64],rim:[255,206,150],o:6}),0,h*.1,w,h*.55)},.45);
 L.mid=E.bake(WW*.45+2800,1300,(x,w,h)=>{x.drawImage(G.ridge(w,h*.5,{base:.9,amp:.3,seed:63,f:1.8,top:[104,78,88],bot:[44,34,42],rim:[255,176,126],o:6}),0,h*.3,w,h*.5)},.5);
 // terreno del valle: suelo con rocas, desniveles y elevaciones rocosas
 L.ground=E.bake(WW+3000,420,(x,w,h)=>{const r=rng(5),nf=G.noiseFn(8),g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#6a5a4c');g.addColorStop(.5,'#3a302c');g.addColorStop(1,'#14100f');x.fillStyle=g;x.beginPath();x.moveTo(0,h);for(let X=0;X<=w;X+=8){x.lineTo(X,10+G.fbm(X/900,2,3,nf)*34)}x.lineTo(w,h);x.closePath();x.fill();
  for(let i=0;i<900;i++){x.fillStyle=`rgba(${r()<.5?'0,0,0':'210,180,140'},${.04+r()*.07})`;x.beginPath();x.ellipse(r()*w,30+r()*(h-30),6+r()*50,2+r()*9,0,0,TAU);x.fill()}
  for(let i=0;i<140;i++){const X=r()*w,Y=22+r()*50,S=8+r()*34;{const v=60+r()*34;x.fillStyle=`rgb(${v|0},${v*.86|0},${v*.8|0})`}x.beginPath();x.moveTo(X-S,Y+S*.5);x.lineTo(X-S*.5,Y-S*.5);x.lineTo(X+S*.3,Y-S*.7);x.lineTo(X+S,Y+S*.3);x.closePath();x.fill();x.fillStyle='rgba(255,200,150,.18)';x.beginPath();x.moveTo(X-S*.5,Y-S*.5);x.lineTo(X+S*.3,Y-S*.7);x.lineTo(X,Y-S*.2);x.closePath();x.fill()}},.7);
 // elevación rocosa de Vaerath
 L.ledge=E.bake(1300,700,(x,w,h)=>{const r=rng(9);const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'#2e2830');g.addColorStop(.6,'#4a3e40');g.addColorStop(1,'#2a2428');x.fillStyle=g;x.beginPath();x.moveTo(0,h);x.lineTo(30,520);x.lineTo(160,300);x.lineTo(280,190);x.lineTo(520,130);x.lineTo(820,150);x.lineTo(1050,210);x.lineTo(1180,420);x.lineTo(1300,h);x.closePath();x.fill();
  for(let i=0;i<90;i++){x.fillStyle=`rgba(${r()<.5?'0,0,0':'255,200,150'},${.05+r()*.1})`;const X=80+r()*1100,Y=170+r()*500;x.beginPath();x.moveTo(X,Y);x.lineTo(X+40+r()*80,Y+10+r()*30);x.lineTo(X+10,Y+70+r()*80);x.closePath();x.fill()}
  x.strokeStyle='rgba(255,200,150,.3)';x.lineWidth=3;x.beginPath();x.moveTo(160,300);x.lineTo(280,190);x.lineTo(520,130);x.lineTo(820,150);x.lineTo(1050,210);x.stroke()},.7)}
function mk(){const A=[ // dragones de la Trilla: cada uno con su propio diseño
 ['escarlata',1750,.9,500,-1,'watch'],['umbra',2750,.72,540,1,'walk'],['dorado',3450,.6,520,-1,'perch'],['aguja',4150,.84,450,1,'rest'],['plata',4700,.7,520,-1,'watch'],['terra',900,.58,520,1,'walk'],['brasa',5350,.9,400,-1,'rest'],['escarlata',2000,.5,420,1,'rest'],['umbra',4300,.5,430,-1,'perch'],['dorado',1200,.46,380,-1,'rest']];
 dr=A.map(([id,x,d,s,dir,m],i)=>({id,x,d,s,dir,m,ph:i*1.7,sd:i}));
 fl=[['aguja',1,.22,2600,180],['terra',2,.28,5200,150],['dorado',3,.34,1600,230],['brasa',4,.18,3900,130]].map(([id,sd,d,x0,s])=>({id,d,x0,s,sd,f:Dragons.flightState(id,sd),y:300+sd*50,sp:60+sd*14}))}
function enter(){cam.z=1;Sc.initTex();if(!L.far)bake();mk();cx=300;hold=false;v=0;prog=0;outro=0;seen=0;done=0;eyeT=0;cam.x=700;cam.y=620;
 UI.quote('«Los dragones no eligen a quienes más desean el poder. Eligen a quienes consideran dignos».',2200);UI.prompt('Mantené presionado para avanzar entre los dragones');UI.hold('Avanzar',true);UI.skipAfter(80,()=>{cx=5600;prog=1})}
function setHold(h){hold=h&&!outro;document.querySelector('#hold').classList.toggle('on',hold)}
function update(dt,t){const END=5560;
 if(!outro){const want=hold?1:0;v+=(want*96-v)*Math.min(1,dt*(hold?2:5));cx=Math.min(END,cx+v*dt);ph+=dt*v*.05;prog=(cx-300)/(END-300);document.querySelector('#hold').style.setProperty('--p',prog);
  if(hold&&v>20){const s=Math.sin(ph);if(s<-.9&&lastStep!==1){lastStep=1;Aud.play('step',.14,240)}else if(s>.9)lastStep=0}
  if(prog>.02)UI.prompt('');
  if(cx>=END-4&&!outro){outro=.001;UI.hold('',0);UI.prompt('');Aud.play('growl',.28)}}
 else{outro+=dt;if(outro>1.5&&!done){done=1;Aud.play('chime',0);setTimeout(()=>Flow.go(8,'fog'),500)}}
 seen=clamp((prog-.35)/.4,0,1);
 // cámara: sigue a Cande; en el final se concentra en Vaerath y luego vuelve a ella
 let tx=cx+(E.portrait?60:300),ty=640,tz=1;
 if(outro){const u=outro;if(u<2){tx=LEDGE_X-80;ty=LEDGE_Y-210;tz=E.portrait?1.55:1.7}else{tx=cx+60;ty=700;tz=1.3}}
 const k=Math.min(1,dt*(outro?1.8:2.2));cam.x+=(tx-cam.x)*k;cam.y+=(ty-cam.y)*k;cam.z+=(tz-cam.z)*Math.min(1,dt*1.3);cam.shx=cam.shy=0;
 // polvo, piedras bajo los pasos de los dragones
 dr.forEach(d=>{if(d.m==='walk'&&E.visible(d.x*d.d-900,d.x*d.d+900,d.d)){if(Math.random()<.12)E.spawn({x:d.x*d.d+(Math.random()-.5)*400+cam.x*(1-d.d),y:lerp(760,GY,d.d)-6,vx:(Math.random()-.5)*40,vy:-20-Math.random()*30,life:2.6,r:6+Math.random()*8,col:[170,140,110],a:.28,drag:.5,grow:5})}});
 if(Math.random()<.5)E.spawn({x:cam.x-E.vw/2,y:cam.y+(Math.random()-.2)*500,vx:90+Math.random()*80,vy:(Math.random()-.5)*20,life:3,r:1.4,col:[230,200,160],a:.3});
 eyeT+=dt;fl.forEach(f=>{f.x0+=f.sp*dt*(f.sd%2?1:-1);if(f.x0>WW+400)f.x0=-300;if(f.x0<-400)f.x0=WW+300;Dragons.flight(f.f,dt,t)})}
function draw(x,dt,t){
 Sc.skyGrad(x,[[0,[34,26,48]],[.25,[108,76,92]],[.48,[214,140,104]],[.6,[240,176,122]],[1,[40,28,32]]]);
 Sc.clouds(x,Sc.tex.warm,{y:.02,h:.5,speed:6,alpha:.7,cam:.03,t,blend:'screen'});Sc.clouds(x,Sc.tex.cloud,{y:0,h:.45,speed:10,alpha:.5,cam:.04,t,tilew:1.8});
 // sol bajo, detrás de la cresta
 x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='lighter';{const sx=E.W*(.7-(cam.x/WW)*.3),sy=E.H*.5,g=x.createRadialGradient(sx,sy,0,sx,sy,E.H*.6);g.addColorStop(0,'rgba(255,214,150,.55)');g.addColorStop(1,'rgba(255,150,80,0)');x.fillStyle=g;x.fillRect(0,0,E.W,E.H)}x.globalCompositeOperation='source-over';
 // dragones voladores lejanos
 fl.forEach(f=>{E.tf(f.d,1);const px=f.x0,py=f.y+Math.sin(t*.4+f.sd)*30;if(!E.visible(px-300,px+300,f.d))return;const dir=f.sd%2?1:-1;const P=Dragons.flight(Object.assign({},f.f),0,t);x.save();x.translate(px,py);x.rotate(.08*Math.sin(t*.5+f.sd));x.scale(dir*f.s,f.s);Dragons.draw(x,Dragons.D[f.id],P);x.restore()});
 E.tf(.16,1);x.drawImage(L.far,-1400,-120,L.far.lw,L.far.lh);
 E.tf(.38,1);x.drawImage(L.mid,-1400,-60,L.mid.lw,L.mid.lh);
 E.tf(.55,1);Sc.fogBand(x,Sc.tex.warm,-800,640,5200,300,t,8,.28);
 // dragones por planos de profundidad
 const order=dr.slice().sort((a,b)=>a.d-b.d);
 order.forEach(d=>{E.tf(d.d,1);const gy=lerp(740,GY,d.d)+Math.sin(d.sd)*0;const px=d.x;if(!E.visible(px-d.s*1.4,px+d.s*1.4,d.d))return;
  // suelo propio de ese plano
  let P;if(d.m==='walk'){P=REST(t,d.ph);P.walk=t*.22+d.ph;P.stride=.55;P.lift=.7;P.amp=.08;P.bob=Math.sin(t*.22*TAU+d.ph)*.012;d.x+=d.dir*14*dt;if(d.x>WW)d.x=0;if(d.x<0)d.x=WW}
  else if(d.m==='watch'){P=REST(t,d.ph);P.headYaw=Math.sin(t*.3+d.ph)*.18;P.headPitch=-.1+.1*Math.sin(t*.25);P.neckK=1}
  else if(d.m==='perch'){P=REST(t,d.ph);P.amp=.12;P.neckK=1.1}
  else{P=REST(t,d.ph);P.neckK=.4;P.headPitch=.5;P.mouth=0}
  const base=gy-(d.m==='perch'?160*d.d:0);if(d.m==='perch'){x.fillStyle='#3a3038';x.beginPath();x.moveTo(px-d.s*.5,gy+10);x.lineTo(px-d.s*.35,base+20);x.lineTo(px+d.s*.35,base+10);x.lineTo(px+d.s*.55,gy+10);x.closePath();x.fill()}
  dragonAt(x,d.id,px,base,d.s*d.d,d.dir,P);
  // velo atmosférico por distancia
  });
 E.tf(1,1);x.drawImage(L.ground,-1500,GY-20,L.ground.lw,L.ground.lh);
 // elevación rocosa y Vaerath
 x.drawImage(L.ledge,LEDGE_X-650,LEDGE_Y-130,1300,700);
 {const a=.28+.72*seen;x.save();x.globalAlpha=a;const P=REST(t,.4);P.neckK=1.05;P.headPitch=.12+Math.min(1,outro)*.0;
  // gira la cabeza hacia Cande: la estudia sin moverse
  P.headYaw=-.08;P.mouth=0;dragonAt(x,'vaerath',LEDGE_X+60,LEDGE_Y-70,520,-1,P);x.restore();
  // ojo que brilla cuando ya lo has descubierto
  x.save();x.globalCompositeOperation='lighter';const ex=LEDGE_X-360,ey=LEDGE_Y-470;G.glow(x,ex,ey,50+16*Math.sin(t*2),[255,200,80],seen*.7);x.restore()}
 // haz de luz sobre la elevación
 x.save();x.globalCompositeOperation='lighter';const gl=x.createLinearGradient(LEDGE_X-500,-200,LEDGE_X-100,LEDGE_Y+60);gl.addColorStop(0,`rgba(255,214,150,${.0+.22*seen})`);gl.addColorStop(1,'rgba(255,180,100,0)');x.fillStyle=gl;x.beginPath();x.moveTo(LEDGE_X-700,-300);x.lineTo(LEDGE_X-200,-300);x.lineTo(LEDGE_X+120,LEDGE_Y+60);x.lineTo(LEDGE_X-400,LEDGE_Y+60);x.closePath();x.fill();x.restore();
 // Cande
 {let P;if(outro||(!hold&&v<8)){P=Human.pose('idle',t);P.lean=.1;P.head=-.25;P.na=[.15,.3]}else{P=Human.walk(ph,.6);P.lean=.16;P.head=-.2;P.na=[.2,.35]}
  if(outro)P.head=-.3;person(x,'candeCadet',cx,GY+30,196,P,{t,wind:.35,rim:[255,190,120],capeLen:.5})}
 E.drawParts(1);
 E.tf(1.2,1);x.save();Sc.fogBand(x,Sc.tex.dust,-400,GY+100,8400,260,t,-12,.28);x.restore();
 E.finish(1,0)}
Scenes[7]={canvas:true,enter,update,draw,hold:setHold,pd(){setHold(true)},pu(){setHold(false)},kd(e){if(e.code==='Space'||e.key==='ArrowRight'||e.key==='Enter')setHold(true)},ku(){setHold(false)},leave(){setHold(false)}};
})();

/* ================= PANTALLA 8 · EL VÍNCULO ================= */
const S8=(()=>{
const GY=900,CX=760;let HAND=null,L={},tm=0,ox=0,walk=0,stepT=0,st=0,charge=0,holdB=false,flash=0,grav=0,pause=0,drop=0,ring=0,msg=0,rocks=[],done=0,pushed=0,lastBeat=0,lastShake=0;
const S=980;
function bake(){Sc.initTex();
 L.back=E.bake(5200,1300,(x,w,h)=>{x.drawImage(G.ridge(w,h*.55,{base:.9,amp:.42,seed:81,f:1.4,top:[120,88,104],bot:[48,38,50],rim:[255,196,140],o:6}),0,h*.2,w,h*.55)},.4);
 L.ground=E.bake(7200,400,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#5e5046');g.addColorStop(.4,'#2c2420');g.addColorStop(1,'#100c0c');x.fillStyle=g;x.fillRect(0,0,w,h);const r=rng(3);for(let i=0;i<900;i++){x.fillStyle=`rgba(${r()<.5?'0,0,0':'210,180,140'},${.05+r()*.08})`;x.beginPath();x.ellipse(r()*w,r()*h,8+r()*60,2+r()*10,0,0,TAU);x.fill()}
  for(let i=0;i<120;i++){const X=r()*w,Y=14+r()*80,Sz=10+r()*40;{const v=60+r()*34;x.fillStyle=`rgb(${v|0},${v*.86|0},${v*.8|0})`}x.beginPath();x.moveTo(X-Sz,Y+Sz*.5);x.lineTo(X-Sz*.5,Y-Sz*.5);x.lineTo(X+Sz*.3,Y-Sz*.7);x.lineTo(X+Sz,Y+Sz*.3);x.closePath();x.fill()}},.7);
 L.cliff=E.bake(2000,1300,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'#241e26');g.addColorStop(1,'#3a3038');x.fillStyle=g;x.beginPath();x.moveTo(0,h);x.lineTo(0,300);x.lineTo(300,140);x.lineTo(700,200);x.lineTo(1100,60);x.lineTo(1500,180);x.lineTo(w,100);x.lineTo(w,h);x.closePath();x.fill();const r=rng(2);for(let i=0;i<120;i++){x.fillStyle=`rgba(${r()<.5?'0,0,0':'255,200,150'},${.05+r()*.09})`;const X=r()*w,Y=140+r()*900;x.beginPath();x.moveTo(X,Y);x.lineTo(X+50+r()*90,Y+10+r()*40);x.lineTo(X+10,Y+80+r()*110);x.closePath();x.fill()}},.5)}
function enter(){cam.z=1;Sc.initTex();if(!L.back)bake();tm=0;ox=CX+2900;walk=0;st=0;charge=0;holdB=false;flash=0;grav=0;pause=0;drop=0;ring=0;msg=0;done=0;pushed=0;rocks=[];
 const R=rng(33);for(let i=0;i<60;i++)rocks.push({x:CX-420+R()*900,y:GY+30+R()*60,r:4+R()*13,hv:60+R()*170,sp:.4+R()*.8,ph:R()*6,rot:R()*6,vr:(R()-.5)*1.5,cx:0,cy:0});
 cam.x=CX+260;cam.y=640;UI.quote('',0);UI.prompt('');UI.skipAfter(110,()=>{st=9;sealed()});Aud.play('rumble',3,.35)}
function setHold(h){if(st===3)holdB=h;document.querySelector('#hold').classList.toggle('on',h&&st===3)}
function headTarget(){return CX+350}
function sealed(){st=9;UI.hold('',0);UI.prompt('');UI.acts(null);UI.quote('«No confundas mi elección con sumisión, pequeña jinete».',700);Aud.play('bond');setTimeout(()=>{UI.next('Hacia el expediente',()=>Flow.go(9,'flash'))},4800)}
function update(dt,t){tm+=dt;
 // 0: aproximación pesada  1: se detiene  2: baja la cabeza  3: interacción  4: pausa  5: vínculo  9: fin
 if(st===0){const target=CX+560;const sp=lerp(300,120,ease(clamp((1-(ox-target)/2900),0,1)));ox-=sp*dt;walk+=dt*sp*.0033;const sp2=Math.sin(walk*TAU);
  if(sp2<-.95&&stepT<=0){stepT=.2;shake(.55+.35*(1-(ox-target)/2900));Aud.play('clunk',.55);Aud.play('stone',.5);puff()}stepT-=dt;
  if(ox<=target){st=1;tm=0;Aud.play('roar',.22)}}
 else if(st===1){if(tm>1.1){st=2;tm=0}}
 else if(st===2){drop=Math.min(1,drop+dt*.35);if(drop>=1&&tm>3){st=3;tm=0;UI.prompt('Mantené presionado para extender la mano');UI.hold('Extender',true)}}
 if(st===3){if(holdB){charge=Math.min(1,charge+dt/3.4);const b=1-charge*.4;if(t-lastBeat>b){lastBeat=t;Aud.play('heartbeat',.35+.4*charge);shake(.15+.2*charge)}pushed=Math.min(1,pushed+dt*.4);UI.prompt('')}else{charge=Math.max(0,charge-dt*.5);pushed=Math.max(0,pushed-dt*.5);if(charge<.02)UI.prompt('Mantené presionado para extender la mano')}
  document.querySelector('#hold').style.setProperty('--p',charge);
  if(charge>=1){st=4;pause=0;UI.hold('',0);UI.prompt('');Aud.setWind(0);Aud.play('rumble',2.4,.2)}}
 if(st===4){pause+=dt;E.parts.forEach(p=>{p.vx*=.9;p.vy*=.9});if(pause>1.9){st=5;pause=0;flash=1;grav=0;ring=0;Aud.play('gravity');setTimeout(()=>sealed(),1800)}}
 if(st>=5){grav+=dt;ring+=dt;flash=Math.max(0,flash-dt*1.1)}
 // cámara
 const cl=E.portrait;let tx=st===0?lerp(CX+260,CX+330,.5):CX+300,ty=640,tz=1;if(cl)tx=CX+260;
 if(st>=3){tz=lerp(1,E.portrait?1.45:1.28,ease(pushed))*(st>=4?1.05:1);ty=620}
 if(st===0&&ox>CX+1200)tx=CX+380;
 cam.x+=(tx-cam.x)*Math.min(1,dt*1.5);cam.y+=(ty-cam.y)*Math.min(1,dt*1.5);cam.z+=(tz-cam.z)*Math.min(1,dt*1.2);
 cam.shx*=.86;cam.shy*=.86;
 // polvo ambiente
 if(Math.random()<.5)E.spawn({x:cam.x-E.vw/2,y:cam.y+(Math.random()-.1)*500,vx:50+Math.random()*60,vy:(Math.random()-.5)*14,life:3,r:1.3,col:[236,210,170],a:.3});
 // rocas y polvo del Dominio gravitatorio
 if(st>=5){const hx=CX+60,hy=GY-100;
  if(grav<.2&&Math.random()<.9)for(let i=0;i<2;i++)E.spawn({x:hx+(Math.random()-.5)*500,y:GY+20+Math.random()*50,vx:0,vy:-30,life:5,r:1.5+Math.random()*2,col:[190,185,225],a:.8,add:1,upd(p,dt){const dx=hx-p.x,dy=hy-p.y,d=Math.hypot(dx,dy)+1,a=1100/d;p.vx+=dx/d*a*dt+(-dy/d)*a*.25*dt;p.vy+=dy/d*a*dt+(dx/d)*a*.25*dt;p.vx*=.985;p.vy*=.985}});
  if(Math.random()<.5)E.spawn({x:hx,y:hy,vx:0,vy:0,life:1.6,r:6,grow:240,col:[170,160,220],a:.08,type:3,add:1})}
 if(st===4&&Math.random()<.3)E.spawn({x:cam.x-E.vw/2,y:GY-Math.random()*400,vx:70,vy:0,life:2,r:1.4,col:[236,210,170],a:.25})}
function shake(a){cam.shx+=(Math.random()-.5)*14*a;cam.shy+=(Math.random()-.5)*14*a;const t=E.t;if(t-lastShake<.05)return;lastShake=t}
function puff(){const px=ox-S*.28,qx=ox+S*.1;for(let i=0;i<16;i++)E.spawn({x:(i%2?px:qx)+(Math.random()-.5)*160,y:GY+10,vx:(Math.random()-.5)*150,vy:-30-Math.random()*60,life:2.4,r:10+Math.random()*14,col:[160,134,108],a:.4,drag:.7,grow:9});
 for(let i=0;i<7;i++)E.spawn({x:px+(Math.random()-.5)*180,y:GY,vx:(Math.random()-.5)*160,vy:-120-Math.random()*160,ay:700,life:1.2,r:4+Math.random()*7,col:[96,84,76],a:.95,type:2,vr:(Math.random()-.5)*9})}
function draw(x,dt,t){
 Sc.skyGrad(x,[[0,[28,22,44]],[.25,[96,68,88]],[.5,[212,136,102]],[.66,[232,168,120]],[1,[34,24,28]]]);
 Sc.clouds(x,Sc.tex.warm,{y:.02,h:.5,speed:5,alpha:.7,cam:.03,t,blend:'screen'});Sc.clouds(x,Sc.tex.cloud,{y:0,h:.45,speed:8,alpha:.45,cam:.04,t,tilew:1.8});
 x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='lighter';{const sx=E.W*.72,sy=E.H*.46,g=x.createRadialGradient(sx,sy,0,sx,sy,E.H*.55);g.addColorStop(0,'rgba(255,214,150,.5)');g.addColorStop(1,'rgba(255,150,80,0)');x.fillStyle=g;x.fillRect(0,0,E.W,E.H)}x.globalCompositeOperation='source-over';
 E.tf(.3,1);x.drawImage(L.back,-800,-100,L.back.lw,L.back.lh);
 E.tf(.6,1);Sc.fogBand(x,Sc.tex.warm,-600,700,4800,300,t,6,.3);
 E.tf(1,1);x.drawImage(L.ground,-1600,GY-26,L.ground.lw,L.ground.lh);
 // Vaerath: peso en cada paso (marcha diagonal), cuello y cabeza descienden hacia Cande
 {const k=ease(drop);let P=REST(t,0);P.wingBias=-.3;P.fold=.9;P.amp=.09+(st===0?.05:0);P.tw=.9;P.nw=.7;P.sw=.6;
  if(st===0){P.walk=walk;P.stride=.75;P.lift=.85;P.bob=Math.sin(walk*TAU*2)*.018;P.neckK=1.0;P.headPitch=.05;P.headYaw=0}
  else{P.walk=null;P.bob=Math.sin(t*.9)*.006*(1+0)}
  P.neckK=lerp(1,.18,k);P.headPitch=lerp(.05,.62,k)+(st>=3?.02*Math.sin(t*1.3):0);P.mouth=0;
  if(st>=5){P.mouth=.0}
  dragonAt(x,'vaerath',ox,GY+16,S,-1,P);
  // brillo de los ojos
  if(st>=3){x.save();x.globalCompositeOperation='lighter';x.restore()}}
 // Cande
 {let P=Human.pose('idle',t);P.lean=.04;P.head=-.28;let off=0;
  if(st>=1&&st<3){P.head=-.45;P.na=[.12,.3]}
  if(st===3||st===4){const u=pushed;P=Human.lerpPose(Human.pose('idle',t),Human.pose('reach',t),clamp(u*1.4,0,1));P.head=-.35;P.lean=.12+.06*u;P.fa=[.1,.4]}
  if(st>=5){P=Human.pose('reach',t);P.na=[1.5+Math.sin(t*2)*.04,.1];P.head=-.3;P.lean=.06;off=Math.min(1,grav/1.6)*26*(1+Math.sin(t*1.5)*.15)}
  x.save();x.translate(CX,GY+40-off);x.scale(214,214);const r=Human.draw(x,st>=5?'candeRider':'candeCadet',P,{t,wind:st>=5?-.3:.3,ground:off===0,rim:[255,190,120],capeLen:.6});x.restore();HAND=[CX+r.hand[0]*214,GY+40-off+r.hand[1]*214]}
 // rocas que flotan (Dominio gravitatorio)
 if(st>=5){const e=Math.min(1,grav/2.2),hx=CX+60;rocks.forEach(r=>{const hv=r.hv*e,ph=Math.sin(t*r.sp+r.ph)*8,X=r.x+Math.sin(t*.3+r.ph)*14*e,Y=r.y-hv+ph;r.rot+=r.vr*dt*.4;x.save();x.translate(X,Y);x.rotate(r.rot);x.fillStyle='#5a4e4a';x.beginPath();x.moveTo(-r.r,-r.r*.4);x.lineTo(-r.r*.2,-r.r);x.lineTo(r.r,-r.r*.5);x.lineTo(r.r*.8,r.r*.6);x.lineTo(-r.r*.4,r.r*.9);x.closePath();x.fill();x.fillStyle='rgba(255,230,200,.3)';x.beginPath();x.moveTo(-r.r*.2,-r.r);x.lineTo(r.r,-r.r*.5);x.lineTo(0,-r.r*.2);x.fill();x.restore();
  if(e>.2&&Math.random()<.02)E.spawn({x:X,y:Y+r.r,vx:0,vy:20,life:1.2,r:1.4,col:[190,185,225],a:.6,add:1})})}
 // mano: luz y ondas de presión
 const H=HAND||[CX+60,GY-100];
 if(st===3&&charge>0){x.save();x.globalCompositeOperation='lighter';G.glow(x,H[0]+30,H[1],60+80*charge,[190,176,235],.15+.4*charge);x.restore()}
 E.drawParts(1);
 E.tf(1.2,1);x.save();Sc.fogBand(x,Sc.tex.dust,-400,GY+130,6400,260,t,-10,.3);x.restore();
 E.finish(1+(st>=3?charge*.3:0),0);
 // distorsión sutil: lente de presión alrededor de la mano (sólo después del vínculo)
 if(st>=5){const[hx,hy]=E.w2s(H[0]+40,H[1]);const px=hx*E.dpr,py=hy*E.dpr,e=Math.min(1,ring/2.4),R0=(120+520*ease(Math.min(1,ring/1.6)))*E.dpr,a=Math.max(0,1-ring/3.4);
  x.setTransform(1,0,0,1,0,0);
  for(let k=0;k<3;k++){const r=R0*(1-k*.18);if(r<20)continue;x.save();x.beginPath();x.arc(px,py,r,0,TAU);x.arc(px,py,r*.9,0,TAU,true);x.clip();x.globalAlpha=.9*a;const sc=1.045;x.drawImage(E.cv,px-r*sc,py-r*sc,r*2*sc,r*2*sc,px-r,py-r,r*2,r*2);x.restore()}
  x.globalCompositeOperation='lighter';x.strokeStyle=`rgba(190,176,240,${.28*a})`;x.lineWidth=2*E.dpr;x.beginPath();x.arc(px,py,R0,0,TAU);x.stroke();x.strokeStyle=`rgba(255,230,190,${.18*a})`;x.beginPath();x.arc(px,py,R0*.7,0,TAU);x.stroke();
  // líneas de convergencia hacia el punto
  x.strokeStyle=`rgba(200,190,245,${.18*(1-Math.min(1,grav/3))})`;x.lineWidth=1.4*E.dpr;for(let i=0;i<24;i++){const an=i/24*TAU+t*.3,r1=R0*(.7+.3*Math.sin(i*3.1+t)),r2=r1*.55;x.beginPath();x.moveTo(px+Math.cos(an)*r1,py+Math.sin(an)*r1);x.lineTo(px+Math.cos(an+.12)*r2,py+Math.sin(an+.12)*r2);x.stroke()}x.globalCompositeOperation='source-over'}
 // pausa dramática: oscurece y detiene
 if(st===4){const u=Math.min(1,pause/1.4);x.setTransform(1,0,0,1,0,0);x.fillStyle=`rgba(4,2,8,${.55*u})`;x.fillRect(0,0,E.W,E.H);const[hx,hy]=E.w2s(H[0]+30,H[1]);x.globalCompositeOperation='lighter';G.glow(x,hx*E.dpr,hy*E.dpr,200*E.dpr,[200,186,245],.35*u);x.globalCompositeOperation='source-over'}
 if(flash>.01){x.setTransform(1,0,0,1,0,0);x.fillStyle=`rgba(255,238,205,${flash*.85})`;x.fillRect(0,0,E.W,E.H)}}
Scenes[8]={canvas:true,enter,update,draw,hold:setHold,pd(){setHold(true)},pu(){setHold(false)},kd(e){if(e.code==='Space'||e.key==='Enter')setHold(true)},ku(){setHold(false)},leave(){setHold(false)}};
})();
})();
