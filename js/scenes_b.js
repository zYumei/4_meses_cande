/* scenes_b.js — PANTALLA 4 (Cuadrante de Jinetes), 5 (El entrenamiento), 6 (El Gauntlet) */
(()=>{
const {clamp,lerp,ease,rng,mix,rgb}=G,{Scenes,cam}=E;
const dk=(L,k)=>Object.assign({},L,{top:mix([0,0,0],L.top,k),trim:mix([0,0,0],L.trim,k),pants:mix([0,0,0],L.pants,k),boots:mix([0,0,0],L.boots,k),hair:mix([0,0,0],L.hair,k),skin:mix([0,0,0],L.skin,k),cloak:L.cloak?mix([0,0,0],L.cloak,k):null,belt:L.belt?mix([0,0,0],L.belt,k):null});
const person=(x,look,px,py,h,P,o)=>{x.save();x.translate(px,py);x.scale(h,h);const r=Human.draw(x,look,P,o);x.restore();return r};
const ALLY=Object.assign({},Human.LOOK.cadet,{hair:[120,70,40],style:'braid',skin:[214,170,138],trim:[96,170,116]}),RIVAL=Object.assign({},Human.LOOK.cadet,{hair:[200,190,170],style:'short',skin:[230,190,160],trim:[190,60,60],h:1.06});
function pointerWorld(e){return E.s2w(e.clientX,e.clientY)}

/* ================= PANTALLA 4 · EL CUADRANTE DE JINETES ================= */
const S4=(()=>{
const WW=3600,GY=860;let L={},cs,ally,rival,cad=[],done=0,hots=[];
function bake(){Sc.initTex();
 L.back=E.bake(WW+400,1200,(x,w,h)=>{
  // muro interior de tres niveles con arcadas, galería y ventanas iluminadas
  G.stone(x,0,230,w,720,{base:[60,57,66],bw:70,bh:34,seed:2,light:.95});
  const g=x.createLinearGradient(0,230,0,950);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(.4,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.4)');x.fillStyle=g;x.fillRect(0,230,w,720);
  L.win=[];L.doors=[];
  // planta baja: arcos con puertas pesadas (dormitorios)
  for(let X=140;X<w-100;X+=330){x.fillStyle='#050408';x.beginPath();x.moveTo(X,GY);x.lineTo(X,720);x.quadraticCurveTo(X,640,X+60,640);x.quadraticCurveTo(X+120,640,X+120,720);x.lineTo(X+120,GY);x.closePath();x.fill();x.strokeStyle='#2a2630';x.lineWidth=10;x.stroke();
   x.fillStyle='#1b1620';x.fillRect(X+8,722,104,GY-722);x.strokeStyle='#0a080c';x.lineWidth=2;for(let Y=750;Y<GY;Y+=44){x.beginPath();x.moveTo(X+8,Y);x.lineTo(X+112,Y);x.stroke()}x.fillStyle='#8a6a3a';x.fillRect(X+84,800,8,26)}
  // galería superior con barandilla y puertas de aula
  G.stone(x,0,470,w,46,{base:[78,74,84],bw:90,bh:22,seed:5});x.fillStyle='#16121a';x.fillRect(0,420,w,50);for(let X=0;X<w;X+=44){x.fillRect(X,400,8,72)}x.fillRect(0,396,w,10);
  const cls=[['HISTORIA',560],['ESTRATEGIA',1560],['DRAGONES',2560]];
  for(let X=140;X<w-100;X+=330){const cl=cls.find(c=>Math.abs(c[1]-X)<200);x.fillStyle='#050408';x.beginPath();x.moveTo(X+10,470);x.lineTo(X+10,300);x.quadraticCurveTo(X+10,260,X+60,260);x.quadraticCurveTo(X+110,260,X+110,300);x.lineTo(X+110,470);x.closePath();x.fill();
   x.fillStyle='rgba(255,170,80,.55)';x.beginPath();x.moveTo(X+18,470);x.lineTo(X+18,304);x.quadraticCurveTo(X+18,270,X+60,270);x.quadraticCurveTo(X+102,270,X+102,304);x.lineTo(X+102,470);x.closePath();x.fill();L.win.push([X+60,380]);}
  cls.forEach(([n,X0])=>{const X=140+Math.round((X0-140)/330)*330;x.fillStyle='#2a1c14';x.fillRect(X+12,230,96,26);x.strokeStyle='#b18b4b';x.lineWidth=2;x.strokeRect(X+12,230,96,26);x.fillStyle='#e0c58a';x.font='600 14px Cinzel,serif';x.textAlign='center';x.fillText(n,X+60,248);L.doors.push({x:X+60,y:360,n})});
  // contrafuertes
  for(let X=60;X<w;X+=660){G.stone(x,X,230,40,720,{base:[52,49,58],bw:40,bh:26,seed:X})}
  // alero / tejado y cielo recortado
  x.fillStyle='#17131a';x.fillRect(0,196,w,40);x.strokeStyle='rgba(255,190,120,.16)';x.lineWidth=2;x.beginPath();x.moveTo(0,236);x.lineTo(w,236);x.stroke()},.7);
 L.ground=E.bake(WW+400,260,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#4c4540');g.addColorStop(1,'#181417');x.fillStyle=g;x.fillRect(0,0,w,h);const r=rng(9);x.strokeStyle='rgba(0,0,0,.4)';x.lineWidth=2;for(let Y=36;Y<h;Y+=52){x.beginPath();x.moveTo(0,Y);x.lineTo(w,Y);x.stroke()}for(let i=0;i<500;i++){x.fillStyle=`rgba(${r()<.5?'0,0,0':'210,195,170'},${.04+r()*.07})`;x.beginPath();x.ellipse(r()*w,r()*h,20+r()*60,6+r()*10,0,0,6.28);x.fill()}},.7)}
function mk(){const R=rng(4),A=Human.LOOK.cadet,looks=[A,Human.LOOK.asp];cad=[];
 const spec=[[700,'dummy'],[900,'talk'],[960,'talk'],[1280,'walk'],[1450,'read'],[2150,'spar'],[2250,'spar'],[2700,'walk'],[2900,'talk'],[2960,'talk'],[3250,'dummy'],[420,'walk'],[1900,'walk']];
 spec.forEach(([x,m],i)=>cad.push({x,y:GY+10+R()*60,m,ph:R()*6,look:dk(looks[i%2],.8),dir:i%2?1:-1,s:176+R()*16}));
 cad.sort((a,b)=>a.y-b.y);cs={x:140};ally={x:2250,state:0};rival={x:2820}}
function enter(){cam.z=1;Sc.initTex();if(!L.back)bake();mk();done=0;cam.x=700;cam.y=700;UI.quote('«No estás aquí para domesticar a un dragón. Estás aquí para demostrar que merecés que uno te elija».',2600);UI.prompt('Tocá a los cadetes y las puertas del patio');UI.skipAfter(45,()=>{cs.x=1900})}
function update(dt,t){const tgt=1880;if(cs.x<tgt)cs.x+=Math.min(150,60+(tgt-cs.x)*.3)*dt*.7+30*dt;
 if(cs.x>1600&&ally.x>2020)ally.x-=70*dt;
 const tx=clamp(Math.min(cs.x+(E.portrait?60:300),2400),E.vw/2,WW-E.vw/2);cam.x+=(tx-cam.x)*Math.min(1,dt*1.3);cam.y=700;
 if(!done&&cs.x>=tgt-4&&ally.x<=2030){done=1;UI.next('Al patio de entrenamiento',()=>Flow.go(5,'black'))}
 if(Math.random()<.2)for(const bx of [100,1400,2700])E.spawn({x:bx+Math.random()*100,y:430,vx:(Math.random()-.4)*10,vy:-(20+Math.random()*30),life:2,r:1.5,col:[255,170,70],a:.8,add:1})}
function fig(x,f,t){let P,dx=0,look=f.look;switch(f.m){
 case'dummy':{const k=Math.max(0,Math.sin(t*3.4+f.ph));P=G.lerp?Human.lerpPose(Human.pose('stance',t),Human.pose('punch',t),k):Human.pose('stance',t);x.fillStyle='#5a4426';x.fillRect(f.x+90,f.y-150,10,150);x.fillStyle='#7a6038';x.beginPath();x.ellipse(f.x+95,f.y-150,24,44,0,0,6.28);x.fill();x.fillRect(f.x+60,f.y-132,70,10);x.fillStyle='#b69a62';x.beginPath();x.arc(f.x+95,f.y-206,15,0,6.28);x.fill();break}
 case'talk':P=Human.pose('idle',t);P.head=Math.sin(t*.8+f.ph)*.2;P.na=[.5+Math.sin(t*1.7+f.ph)*.25,1.2];break;
 case'read':P=Human.pose('slump',t);P.lean=.15;P.na=[.9,1.7];P.fa=[.8,1.7];P.head=.5;break;
 case'spar':{const k=(Math.sin(t*2.2+f.ph)+1)/2;P=Human.lerpPose(Human.pose('stance',t),Human.pose(f.dir>0?'punch':'block',t),k>.6?1:0);break}
 case'walk':P=Human.walk(t*2.1+f.ph,.5);dx=Math.sin(t*.3+f.ph)*90;f.dir=Math.cos(t*.3+f.ph)>0?1:-1;break;default:P=Human.pose('idle',t)}
 person(x,look,f.x+dx,f.y,f.s,P,{t:t+f.ph,wind:.05,dir:f.dir,rim:[255,170,90],capeLen:.5})}
function draw(x,dt,t){
 Sc.skyGrad(x,[[0,[20,18,34]],[.2,[74,52,70]],[.4,[176,112,84]],[1,[26,20,26]]]);Sc.clouds(x,Sc.tex.warm,{y:0,h:.4,speed:6,alpha:.6,cam:.03,t,blend:'screen'});
 E.tf(1,1);x.drawImage(L.back,-200,0,L.back.lw,L.back.lh);Sc.litWindows(x,L.win.map(w=>[w[0]-200,w[1]]),t,.7);
 // estandartes y antorchas
 for(const bx of [260,900,1500,2160,2760,3320])Sc.banner(x,bx,250,92,260,t,bx,[80,18,30]);
 for(const bx of [460,1220,1860,2480,3080]){Sc.brazier(x,bx,GY-6,.95);Sc.flame(x,bx,GY-104,.95,t,bx)}
 x.drawImage(L.ground,-200,GY-14,L.ground.lw,L.ground.lh);
 // escalera, estantes de armas
 x.fillStyle='#403a42';for(let i=0;i<6;i++)x.fillRect(1000+i*40,GY-14-i*0,180-i*0,14);
 [[1760],[3000]].forEach(([wx])=>{x.fillStyle='#3a2a1c';x.fillRect(wx,GY-100,170,8);x.fillRect(wx,GY-100,8,100);x.fillRect(wx+162,GY-100,8,100);x.strokeStyle='#9a9aa6';x.lineWidth=5;for(let i=0;i<5;i++){x.beginPath();x.moveTo(wx+18+i*30,GY-96);x.lineTo(wx+10+i*30+i*4,GY-170-i*4);x.stroke()}});
 cad.forEach(f=>fig(x,f,t));
 // compañera aliada y cadete rival
 {const near=cs.x>1600&&ally.x<2100;let P=near?Human.pose('salute',t):Human.walk(t*2,.45);if(near){P=Human.pose('idle',t);P.na=[.9,.5+Math.sin(t*3)*.2];P.head=-.1}else if(ally.x>2030){P=Human.pose('idle',t)}
  person(x,ALLY,ally.x,GY+50,184,P,{t,wind:.05,dir:-1,rim:[255,170,90],capeLen:.5});
  const Pr=Human.pose('idle',t);Pr.na=[.55,2.3];Pr.fa=[.5,2.3];Pr.lean=-.04;Pr.head=Math.sin(t*.5)*.05;person(x,RIVAL,rival.x,GY+70,196,Pr,{t,wind:.05,dir:-1,rim:[255,170,90]})}
 // Cande (cadete)
 {const moving=cs.x<1876;const P=moving?Human.walk(t*2.0,.6):Human.pose('idle',t);if(!moving)P.head=.08;person(x,'candeCadet',cs.x,GY+40,196,P,{t,wind:.05,rim:[255,170,90]})}
 // marcas sobre ally/rival
 x.save();x.globalCompositeOperation='lighter';[[ally.x,GY-190,[130,220,150]],[rival.x,GY-190,[230,90,90]]].forEach(([px,py,c])=>{G.glow(x,px,py,34,c,.22+.12*Math.sin(t*3))});x.restore();
 E.drawParts(1);E.tf(1.2,1);x.save();Sc.fogBand(x,Sc.tex.dust,-400,GY+130,4400,240,t,-14,.2);x.restore();E.finish(1,0)}
function pd(e){const[wx,wy]=pointerWorld(e);const[sx,sy]=[e.clientX,e.clientY];
 const hit=(px,py,r)=>Math.hypot(wx-px,wy-py)<r;
 if(hit(ally.x,GY-90,120)){Aud.play('chime',2);Main.whisper('Una compañera que se convierte en su aliada.',sx,sy);Main.spark(sx,sy,'150,230,170',14);return}
 if(hit(rival.x,GY-90,120)){Aud.play('clank');Main.whisper('Un cadete competitivo que la considera una rival.',sx,sy);Main.spark(sx,sy,'230,110,110',14);return}
 for(const d of L.doors)if(hit(d.x-200,d.y,90)){Aud.play('bell');Main.whisper({HISTORIA:'Clase de historia.',ESTRATEGIA:'Clase de estrategia.',DRAGONES:'Clase de conocimiento de dragones.'}[d.n],sx,sy);Main.spark(sx,sy,'255,200,120',12);return}}
Scenes[4]={canvas:true,enter,update,draw,pd};
})();

/* ================= PANTALLA 5 · EL ENTRENAMIENTO ================= */
const S5=(()=>{
const WW=2600,GY=800,CX=1160,OX=1420;let L={},R=[{need:'block',lab:'Bloqueá el golpe',btn:'Bloquear'},{need:'dodge',lab:'Esquivá el barrido',btn:'Esquivar'},{need:'strike',lab:'Contraatacá: ¡ahora!',btn:'Golpear'}];
let rd=0,ph='wait',pt=0,tries=0,anim='',at=0,cdx=0,odx=0,shake=0,zoomK=0,done=0,okPress=false,rows=[],spars=[];
function bake(){Sc.initTex();
 L.back=E.bake(WW+600,1200,(x,w,h)=>{x.drawImage(G.ridge(w,h*.4,{base:.8,amp:.5,seed:77,f:1.5,top:[96,66,70],bot:[40,30,40],rim:[255,176,120],o:5}),0,h*.18,w,h*.4);
  Sc.wall(x,0,500,w,300,{base:[68,64,74],seed:6,cren:1,bw:70,bh:32});for(let X=140;X<w;X+=420)Sc.tower(x,X,360,110,170,{seed:X,win:2,base:[62,58,70]});
  for(let X=60;X<w;X+=240){x.fillStyle='#07060a';x.beginPath();x.roundRect(X,650,58,150,[29,29,0,0]);x.fill()}
  // valla de madera
  x.fillStyle='#3a2a1c';x.fillRect(0,GY-120,w,10);for(let X=0;X<w;X+=130){x.fillRect(X,GY-160,12,160)}x.fillRect(0,GY-60,w,8)},.7);
 L.ground=E.bake(WW+600,320,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#6a5640');g.addColorStop(1,'#241a14');x.fillStyle=g;x.fillRect(0,0,w,h);const r=rng(12);for(let i=0;i<900;i++){x.fillStyle=`rgba(${r()<.5?'0,0,0':'200,170,120'},${.04+r()*.07})`;x.beginPath();x.ellipse(r()*w,r()*h,6+r()*40,2+r()*8,0,0,6.28);x.fill()}},.7)}
function enter(){cam.z=E.portrait?1.2:1;Sc.initTex();if(!L.back)bake();rd=0;ph='wait';pt=0;tries=0;anim='';cdx=0;odx=0;done=0;shake=0;zoomK=0;
 const Rr=rng(8);spars=[0,1,2,3].map(i=>({x:240+i*480+Rr()*60,ph:Rr()*6,s:140}));
 UI.quote('«La fuerza puede ganar una pelea. La voluntad puede hacerte sobrevivir a una guerra».',1800);UI.prompt('');
 UI.acts([['block','Bloquear',()=>press('block')],['dodge','Esquivar',()=>press('dodge')],['strike','Golpear',()=>press('strike')]]);UI.skipAfter(70,()=>{done=1;finish()});cam.x=CX+130}
function press(a){if(done||ph==='res'||ph==='hit')return;if(ph==='wind'&&pt>.25){const need=R[rd].need,ok=a===need,late=pt>R[rd].T+.22;if(ok&&!late)succeed(a);else fail()}else if(ph==='wait'||ph==='wind'){/* demasiado pronto: nada */}}
function succeed(a){ph='res';pt=0;anim=a;at=0;tries=0;Aud.play(a==='block'?'block':a==='dodge'?'whoosh':'hit');if(a==='strike'){shake=.6}else shake=.25;zoomK=1;
 setTimeout(()=>{rd++;if(rd>=3){done=1;finish()}else{ph='wait';pt=0;anim=''}},1500)}
function fail(){ph='hit';pt=0;anim='hit';at=0;tries++;Aud.play('hit',.45);Aud.play('grunt');shake=.6;setTimeout(()=>{ph='wait';pt=0;anim='';if(tries>=2){/* se asiste: la lección se aprende */tries=0}},1300)}
function finish(){ph='fin';UI.acts(null);UI.prompt('');setTimeout(()=>UI.next('Hacia el Gauntlet',()=>Flow.go(6,'black')),1500)}
function update(dt,t){pt+=dt;at+=dt;
 if(ph==='wait'&&pt>(tries>=2?.6:1.1)&&!done){ph='wind';pt=0;R[rd].T=tries>=2?1.6:1.05;UI.prompt(R[rd].lab);document.querySelectorAll('#acts button').forEach(b=>b.classList.toggle('want',b.dataset.id===R[rd].need));
  if(tries>=2){/* asistencia: la reacción llega sola, tarde pero llega */setTimeout(()=>{if(ph==='wind')succeed(R[rd].need)},900)}}
 if(ph==='wind'&&pt>R[rd].T+.3){fail()}
 if(ph!=='wind'){document.querySelectorAll('#acts button').forEach(b=>b.classList.remove('want'))}
 shake=Math.max(0,shake-dt*1.6);zoomK=Math.max(0,zoomK-dt*.9);
 cam.z=lerp(E.portrait?1.22:1,E.portrait?1.34:1.07,ease(zoomK));cam.x+=((CX+OX)/2-cam.x)*Math.min(1,dt*3);cam.y=700-(E.portrait?20:0);cam.shx=Math.sin(t*60)*7*shake;cam.shy=Math.cos(t*47)*5*shake;
 // polvo al moverse
 if(ph==='res'||ph==='hit'){if(Math.random()<.8)E.spawn({x:CX+120+(Math.random()-.5)*160,y:GY+80,vx:(Math.random()-.5)*90,vy:-30-Math.random()*40,life:1.4,r:4+Math.random()*5,col:[196,170,130],a:.45,drag:.8,grow:5})}
 if(Math.random()<.4)E.spawn({x:cam.x-E.vw/2,y:GY+Math.random()*200,vx:30,vy:-6,life:4,r:1.6,col:[230,200,150],a:.3})}
function draw(x,dt,t){
 Sc.skyGrad(x,[[0,[28,22,44]],[.25,[110,70,80]],[.5,[220,140,96]],[1,[40,26,30]]]);Sc.clouds(x,Sc.tex.warm,{y:.02,h:.45,speed:5,alpha:.6,cam:.03,t,blend:'screen'});
 E.tf(.7,1);x.drawImage(L.back,-300,0,L.back.lw,L.back.lh);
 E.tf(1,1);x.drawImage(L.ground,-300,GY-30,L.ground.lw,L.ground.lh);
 // cadetes entrenando al fondo
 spars.forEach((s,i)=>{const k=Math.sin(t*(1.8+i*.3)+s.ph),Pa=Human.lerpPose(Human.pose('stance',t),Human.pose(k>.5?'punch':k<-.5?'block':'stance',t),.9);person(x,dk(Human.LOOK.cadet,.7),s.x,GY-30,s.s,Pa,{t,dir:1,rim:[255,180,110]});const Pb=Human.pose(k>.5?'hit':'stance',t);if(k>.5)Pb.lean=-.2;person(x,dk(Human.LOOK.asp,.7),s.x+105,GY-30,s.s,Pb,{t,dir:-1,rim:[255,180,110]})});
 // muñecos y armas
 [[300],[2260]].forEach(([wx])=>{x.fillStyle='#5a4426';x.fillRect(wx,GY-150,12,170);x.fillStyle='#7a6038';x.beginPath();x.ellipse(wx+6,GY-130,26,46,0,0,6.28);x.fill();x.fillRect(wx-30,GY-142,72,10);x.fillStyle='#b69a62';x.beginPath();x.arc(wx+6,GY-188,16,0,6.28);x.fill()});
 // luchadores
 const y=GY+90;let Pc=Human.pose('stance',t),Po=Human.pose('stance',t);let cx=CX,ox=OX;
 if(ph==='wind'){const u=clamp(pt/R[rd].T,0,1);const need=R[rd].need;Po=Human.lerpPose(Human.pose('stance',t),Human.P_('punch'),0);Po.na=[lerp(.9,-1.1,ease(Math.min(1,u*1.2))),1.4];Po.lean=lerp(.1,-.25,u);if(need==='dodge'){Po.nl=[.9,.5];Po.fl=[-.5,.4];Po.na=[lerp(.2,-.6,u),.5];Po.lean=lerp(.2,.5,u)}if(need==='strike'){Po=Human.pose('slump',t);Po.lean=-.1;Po.na=[1.6,.2];ox=OX+lerp(0,90,ease(u))}
  if(need==='block')ox=OX+lerp(0,-40,u*u)}
 if(ph==='res'){const u=clamp(at/.5,0,1);
  if(anim==='block'){Pc=Human.pose('block',t);Po=Human.lerpPose(Human.P_('stance'),Human.P_('punch'),1);Po.lean=.35;ox=OX-70;cx=CX-10*(1-u);at<.2&&Math.random()<.5&&E.spawn({x:CX+90,y:GY-60,vx:(Math.random()-.5)*400,vy:-Math.random()*300,ay:900,life:.5,r:2.4,col:[255,230,150],a:1,add:1})}
  if(anim==='dodge'){Pc=Human.pose('dodge',t);cx=CX-60*ease(u);Po=Human.pose('punch',t);Po.lean=.6;Po.na=[1.2,.4];ox=OX-130*ease(u)}
  if(anim==='strike'){const k=at<.25?at/.25:1;Pc=Human.lerpPose(Human.pose('stance',t),Human.pose('punch',t),k);cx=CX+80*ease(Math.min(1,at/.25));Po=Human.pose('hit',t);if(at>.2)ox=OX+40*Math.min(1,(at-.2)*3)}}
 if(ph==='hit'){Pc=Human.pose('hit',t);cx=CX-50*ease(clamp(at/.4,0,1));Po=Human.pose('punch',t);ox=OX-90}
 if(ph==='fin'||done){Pc=Human.pose('slump',t);Pc.lean=.4;Po=Human.pose('idle',t);Po.na=[.5,2]}
 const wob=Math.sin(t*3)*.01;Pc.lean+=wob;
 person(x,dk(Human.LOOK.cadet,.95),ox,y+10,200*1.08,Po,{t,wind:.05,dir:-1,rim:[255,190,120]});
 person(x,'candeCadet',cx,y,200,Pc,{t,wind:.05,rim:[255,190,120]});
 // aviso de ataque
 if(ph==='wind'){const u=clamp(pt/R[rd].T,0,1);x.save();x.globalCompositeOperation='lighter';const px=ox,py=y-230;G.glow(x,px,py,60+40*u,[255,160,70],.35*u);x.strokeStyle=`rgba(255,220,150,${.4+.5*u})`;x.lineWidth=4;x.beginPath();x.arc(px,py,30*(1.6-u*.9),0,6.28);x.stroke();x.fillStyle='rgba(255,230,170,.95)';x.font='700 34px Cinzel,serif';x.textAlign='center';x.fillText('!',px,py+12);x.restore()}
 E.drawParts(1);E.tf(1.2,1);x.save();Sc.fogBand(x,Sc.tex.dust,-400,GY+160,3600,220,t,-10,.25);x.restore();E.finish(1,0)}
Scenes[5]={canvas:true,enter,update,draw,kd(e){if(e.key==='1'||e.key==='a')press('block');if(e.key==='2'||e.key==='s')press('dodge');if(e.key==='3'||e.key==='d')press('strike')},leave(){UI.acts(null)}};
})();

/* ================= PANTALLA 6 · EL GAUNTLET ================= */
const S6=(()=>{
const WW=4200;let L={},st=0,cx=120,cy=760,hold=false,wob=0,gust=0,gustT=0,gustWarn=0,climb=0,ring=0,ringOn=false,jumpT=-1,fall=0,t6=0,done=0,fatigue=0,helpT=0,lastTap=0,ph=0,hang=0,slipT=0,comp={x:1900,y:430};
const BEAM0=560,BEAM1=1520,WALLX=1760,WALLTOP=430,GAP0=2080,GAP1=2560,END=3000;
function bake(){Sc.initTex();
 L.back=E.bake(WW+800,1500,(x,w,h)=>{x.drawImage(G.ridge(w,h*.4,{base:.8,amp:.5,seed:41,f:1.4,top:[70,70,96],bot:[26,26,40],rim:[200,170,200],o:5}),0,h*.3,w,h*.4);
  Sc.wall(x,0,520,w,380,{base:[62,60,72],seed:2,cren:1,bw:76,bh:34});for(let X=100;X<w;X+=520)Sc.tower(x,X,300,120,230,{seed:X,win:3,base:[58,56,68]})},.5);
 L.struct=E.bake(WW,1500,(x,w,h)=>{
  const wood='#3e2c1c',woodL='#5a4028';const post=(X,Y0,Y1,wd=26)=>{const g=x.createLinearGradient(X,0,X+wd,0);g.addColorStop(0,'#2a1c12');g.addColorStop(.5,woodL);g.addColorStop(1,'#241810');x.fillStyle=g;x.fillRect(X,Y0,wd,Y1-Y0);x.strokeStyle='rgba(0,0,0,.4)';x.lineWidth=2;for(let Y=Y0+30;Y<Y1;Y+=44){x.beginPath();x.moveTo(X,Y);x.lineTo(X+wd,Y+8);x.stroke()}};
  // pilares de piedra y madera hacia el vacío
  const stonePillar=(X,Y,W)=>{G.stone(x,X,Y,W,1500-Y,{base:[68,64,74],bw:58,bh:30,seed:X})};
  stonePillar(0,780,BEAM0);post(BEAM0-10,740,1500,26);post(BEAM1-10,740,1500,26);post(1000,740,1500,20);
  stonePillar(BEAM1,780,WALLX-BEAM1+40);G.stone(x,WALLX,WALLTOP+14,240,1500-WALLTOP,{base:[74,70,82],bw:60,bh:30,seed:3});
  // asideros en el muro
  for(let i=0;i<14;i++){x.fillStyle='#2a1c12';x.fillRect(WALLX+30+(i%2)*90+(i*13%30),WALLTOP+50+i*23,34,9)}
  post(GAP0+80,WALLTOP+14,1500,26);stonePillar(END-60,WALLTOP+14,500);post(GAP1+20,WALLTOP+14,1500,26);
  // plataformas
  x.fillStyle=woodL;x.fillRect(0,756,BEAM0,24);x.fillRect(BEAM1,756,WALLX-BEAM1+60,24);x.fillRect(WALLX,WALLTOP,GAP0-WALLX+10,24);x.fillRect(GAP1,WALLTOP,END+300-GAP1,24);
  x.fillStyle='rgba(255,220,170,.18)';x.fillRect(0,756,BEAM0,3);x.fillRect(BEAM1,756,WALLX-BEAM1+60,3);x.fillRect(WALLX,WALLTOP,GAP0-WALLX+10,3);x.fillRect(GAP1,WALLTOP,END+300-GAP1,3);
  x.strokeStyle=wood;x.lineWidth=14;[[BEAM0-10,760,BEAM0+120,900],[BEAM1+10,760,BEAM1-120,900],[GAP1+20,440,GAP1+160,580]].forEach(a=>{x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(a[2],a[3]);x.stroke()});
  // cuerdas colgantes y redes
  x.strokeStyle='rgba(180,150,100,.7)';x.lineWidth=3;for(let i=0;i<5;i++){x.beginPath();x.moveTo(1980+i*20,WALLTOP);x.lineTo(1990+i*20,WALLTOP+130+i*8);x.stroke()}},.5)}
function reset(){st=0;cx=120;cy=760;hold=false;wob=0;gust=0;gustT=3.5;gustWarn=0;climb=0;ringOn=false;jumpT=-1;fall=0;done=0;fatigue=0;helpT=0;hang=0;slipT=0;comp={x:1960,y:WALLTOP}}
function enter(){cam.z=1;Sc.initTex();if(!L.back)bake();reset();cam.x=500;cam.y=620;UI.quote('«No llegaste hasta acá para detenerte ahora».',1600);UI.prompt('');UI.skipAfter(80,()=>{st=7;cx=END+60;cy=WALLTOP;finish()})}
function setHold(h){hold=h&&st===1;document.querySelector('#hold').classList.toggle('on',hold)}
function tapClimb(){if(st!==3)return;climb=Math.min(1,climb+.115);fatigue=Math.min(1,fatigue+.04);ph+=1;Aud.play('step',.2,200);Aud.play('scratch');for(let i=0;i<3;i++)E.spawn({x:WALLX+20+Math.random()*30,y:cy-100+Math.random()*60,vx:(Math.random()-.2)*50,vy:20+Math.random()*70,ay:300,life:.9,r:2+Math.random()*2.4,col:[170,160,150],a:.7,type:2,vr:5});if(climb>=1){st=4;UI.acts(null);UI.prompt('');helpT=0;Aud.play('chime',1)}}
function tapJump(){if(st!==5||!ringOn)return;const u=ring;ringOn=false;UI.acts(null);const good=u<.62&&u>.0;if(good||fall>=2){st=6;jumpT=0;UI.prompt('');Aud.play('whoosh',.3);}else{fall++;st=55;jumpT=0;Aud.play('slip');}}
function finish(){if(done)return;done=1;UI.hold('',0);UI.acts(null);UI.prompt('');Aud.play('chime',2);setTimeout(()=>Flow.go(7,'fog'),2200)}
function update(dt,t){t6=t;
 // ráfagas de viento sobre la viga
 if(st===1){gustT-=dt;if(gustT<=0&&gustWarn<=0&&gust<=0){gustWarn=.9}if(gustWarn>0){gustWarn-=dt;if(gustWarn<=0){gust=1;Aud.play('gust',0,1.6,.5)}}if(gust>0){gust=Math.max(0,gust-dt*1.25);if(hold&&gust>.05){wob=Math.min(1.2,wob+dt*2.6)}if(gust<=0)gustT=2.2+Math.random()*2}
  if(wob>1&&slipT<=0){slipT=1.2;cx=Math.max(BEAM0+20,cx-70);wob=.2;gustT=2.5;Aud.play('slip');Aud.play('grunt');UI.prompt('Soltá para recuperar el equilibrio')}
  wob=Math.max(0,wob-dt*(hold?.4:1.2));slipT-=dt;
  if(hold&&slipT<=0&&gustWarn<=0){cx+=(gust>.05?20:86)*dt;ph+=dt*4.4;if(Math.sin(ph*2.2)<-.95)Aud.play('step',.1,300)}
  if(gustWarn>0)UI.prompt('¡Ráfaga! Soltá el sello');else if(gust>.05)UI.prompt('Agachate y esperá a que pase');else if(slipT<=0)UI.prompt('Mantené el sello para avanzar sobre la viga');
  if(cx>=BEAM1+30){st=2;UI.hold('',0);UI.prompt('')}}
 if(st===0){cx+=96*dt;ph+=dt*4;if(cx>=BEAM0-20){st=1;UI.hold('Mantené',true);UI.prompt('Mantené el sello para avanzar sobre la viga')}}
 if(st===2){cx+=96*dt;ph+=dt*4;cy=760;if(cx>=WALLX-26){st=3;cx=WALLX-26;climb=0;fatigue=0;UI.acts([['climb','Trepar',tapClimb]]);UI.prompt('Tocá una y otra vez para trepar el muro')}}
 if(st===3){climb=Math.max(0,climb-dt*.16);cy=lerp(760,WALLTOP,ease(clamp(climb,0,1)));if(climb<.02&&fatigue>.3)UI.prompt('Tocá una y otra vez para trepar el muro')}
 if(st===4){helpT+=dt;cy=WALLTOP;if(helpT<1.4)cx=lerp(WALLX-26,WALLX+80,ease(clamp(helpT/1.4,0,1)));else{cx+=90*dt;ph+=dt*4}if(cx>=GAP0-40){cx=GAP0-40;st=5;ring=1;ringOn=true;UI.acts([['jump','Saltar',tapJump]]);UI.prompt('Tocá "Saltar" cuando el aro se cierre')}}
 if(st===5){ring-=dt*.55;if(ring<.0){ring=1}}
 if(st===55){jumpT+=dt;const u=jumpT/1.4;cx=GAP0-40+Math.min(u,.5)*160;cy=WALLTOP+Math.min(u*u*900,720);if(jumpT>.9){cy=WALLTOP+14;cx=GAP0-40;st=56;hang=0}}
 if(st===56){hang+=dt;cy=WALLTOP+30-Math.min(1,hang)*30;if(hang>1.3){st=5;ring=1;ringOn=true;UI.acts([['jump','Saltar',tapJump]]);UI.prompt('Tocá "Saltar" cuando el aro se cierre')}}
 if(st===6){jumpT+=dt;const u=clamp(jumpT/1.1,0,1);cx=lerp(GAP0-40,GAP1+40,u);cy=WALLTOP-Math.sin(u*Math.PI)*190;if(u>=1){st=7;cy=WALLTOP}}
 if(st===7){if(cx<END){cx+=100*dt;ph+=dt*4}else if(!done){finish()}}
 // la compañera, en otro sector, ayuda
 comp.x=st>=4?lerp(comp.x,WALLX+160,Math.min(1,dt*1.5)):1960+Math.sin(t*.5)*10;
 // cámara
 const tx=cx+(E.portrait?60:260),ty=clamp(cy-130,380,640);cam.x+=(tx-cam.x)*Math.min(1,dt*2.6);cam.y+=(ty-cam.y)*Math.min(1,dt*2);
 const tens=st===1&&gust>0?1:st===3?fatigue*.6:0;cam.shx=Math.sin(t*38)*3*tens;cam.shy=Math.cos(t*31)*3*tens;
 if(Math.random()<.5)E.spawn({x:cam.x+(Math.random()-.5)*E.vw,y:cam.y+(Math.random()-.5)*600,vx:60+Math.random()*60,vy:(Math.random()-.5)*20,life:3,r:1.5,col:[200,205,220],a:.28});
 Aud.setWind(.4+.3*(st>=1?1:0)+gust*.4,500)}
function draw(x,dt,t){
 Sc.skyGrad(x,[[0,[16,18,32]],[.3,[56,52,84]],[.55,[150,112,126]],[.72,[96,76,96]],[1,[18,16,26]]]);Sc.clouds(x,Sc.tex.warm,{y:.05,h:.4,speed:7,alpha:.4,cam:.03,t,blend:'screen'});Sc.clouds(x,Sc.tex.cloud,{y:.0,h:.45,speed:12,alpha:.5,cam:.04,t,tilew:1.8});
 E.tf(.35,1);x.drawImage(L.back,-300,-60,L.back.lw,L.back.lh);
 E.tf(.55,1);x.save();Sc.fogBand(x,Sc.tex.fog,-600,860,3600,420,t,12,.55);x.restore();
 E.tf(1,1);x.drawImage(L.struct,0,0,L.struct.lw,L.struct.lh);
 // viga con vaivén y la zona del tramo
 {const sw=wob*5+Math.sin(t*2)*wob*3;x.save();x.translate((BEAM0+BEAM1)/2,760);x.rotate(sw*.006);x.fillStyle='#5a4028';x.fillRect(-(BEAM1-BEAM0)/2,-6,BEAM1-BEAM0,14);x.fillStyle='rgba(255,220,170,.25)';x.fillRect(-(BEAM1-BEAM0)/2,-6,BEAM1-BEAM0,2);x.restore()}
 // antorchas y estandartes
 Sc.brazier(x,60,760,.9);Sc.flame(x,60,670,.9,t,3,.3);Sc.brazier(x,END+110,WALLTOP,.9);Sc.flame(x,END+110,WALLTOP-92,.9,t,6,.3);
 Sc.banner(x,END+10,WALLTOP-330,86,250,t,3,[80,18,30]);Sc.banner(x,640,380,86,240,t,9,[80,18,30]);
 // compañera
 {const P=st>=4&&st<7?Human.pose('reach',t):Human.pose('idle',t);if(st<4){P.na=[2.4,.3];P.head=-.3}person(x,ALLY,comp.x,WALLTOP+2,176,P,{t,wind:.2,dir:-1,rim:[255,190,120]})}
 // Cande
 let P;const L_='candeCadet';
 if(st===1){if(wob>.05||gustWarn>0){P=Human.pose('crouch',t);P.lean=.35+wob*.3;P.na=[1.6,.6];P.fa=[-.6,1.1];P.nl=[.9,1.4];P.fl=[.3,1.3];if(wob>.05){P.na[0]+=Math.sin(t*14)*.3}}else if(hold&&slipT<=0){P=Human.walk(ph,.55);P.lean=.2;P.na=[1.5,.3];P.fa=[-1.2,.4]}else{P=Human.pose('stance',t);P.nl=[.2,.1];P.fl=[-.2,.1];P.na=[1.4,.4];P.fa=[-1.3,.4]}}
 else if(st===3){P=Human.pose('up',t);const k=Math.sin(ph*1.6);P.na=[2.5+k*.35,.2+(k>0?.3:0)];P.fa=[2.5-k*.35,.2];P.nl=[.6+k*.3,1.1];P.fl=[.6-k*.3,1.1];P.lean=.08}
 else if(st===55||st===56){P=Human.pose('up',t);P.na=[2.9,.2];P.fa=[2.7,.2];P.nl=[.3,.2];P.fl=[.2,.2]}
 else if(st===6){const u=clamp(jumpT/1.1,0,1);P=Human.pose('reach',t);P.lean=lerp(.35,-.1,u);P.na=[2.2,.5];P.fa=[1.9,.7];P.nl=[lerp(1.2,.2,u),lerp(1,.2,u)];P.fl=[lerp(-.6,.5,u),lerp(1,.2,u)]}
 else if(st===5){P=Human.pose('stance',t);P.lean=.15;P.na=[.5,.8];P.fa=[.5,.8]}
 else if(st===4&&helpT<1.4){P=Human.pose('up',t);P.na=[2.5,.2];P.fa=[2.3,.2];P.lean=.1}
 else if(done){P=Human.pose('slump',t);P.lean=.28}
 else{P=Human.walk(ph,.7);P.lean=.18}
 const grounded=!(st===3||st===55||st===56||st===6||(st===4&&helpT<1.4));const off=(st===3||st===55||st===56||st===4&&helpT<1.4)?95:0;
 if(grounded&&st!==6)person(x,L_,cx,cy+2,196,P,{t,wind:.2,rim:[255,190,120],capeLen:.5});else{x.save();x.translate(cx,cy+(st===6?70:off));x.scale(196,196);Human.draw(x,L_,P,{t,wind:.25,ground:false,rim:[255,190,120]});x.restore()}
 // aro de salto
 if(ringOn&&st===5){const px=cx+30,py=cy-250,r=120*ring+36;x.save();x.globalCompositeOperation='lighter';x.strokeStyle='rgba(255,220,150,.9)';x.lineWidth=5;x.beginPath();x.arc(px,py,36,0,6.28);x.stroke();x.strokeStyle=ring<.62?'rgba(150,255,170,.95)':'rgba(255,160,110,.8)';x.lineWidth=7;x.beginPath();x.arc(px,py,r,0,6.28);x.stroke();x.restore()}
 // indicador de ráfaga
 if(st===1&&(gustWarn>0||gust>.05)){x.save();x.globalCompositeOperation='lighter';x.fillStyle=`rgba(190,210,255,${gustWarn>0?.5+.4*Math.sin(t*20):.3*gust})`;for(let i=0;i<6;i++){x.fillRect(cx-160-i*40+(t*500)%200,cy-180+i*28,90+i*20,3)}x.restore()}
 E.drawParts(1);
 E.tf(1.1,1);x.save();Sc.fogBand(x,Sc.tex.fog,-800,1000,5200,360,t,-26,.45);x.restore();E.finish(1,0)}
Scenes[6]={canvas:true,enter,update,draw,hold:setHold,pd(){if(st===1)setHold(true)},pu(){setHold(false)},kd(e){if(e.code==='Space'||e.key==='Enter'){if(st===1)setHold(true);else if(st===3)tapClimb();else if(st===5)tapJump()}},ku(){setHold(false)},leave(){setHold(false);UI.acts(null)}};
})();
})();
