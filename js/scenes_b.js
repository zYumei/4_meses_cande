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
const R=[
 {need:'block',lab:'Bloqueá el golpe',btn:'Bloquear',ok:'El primer golpe te sacude los brazos. No retrocedés.'},
 {need:'dodge',lab:'Esquivá el barrido',btn:'Esquivar',ok:'El barrido pasa a centímetros. Reaccionaste justo a tiempo.'},
 {need:'strike',lab:'Contraatacá: ¡ahora!',btn:'Golpear',ok:'Encontrás un hueco y contraatacás. Tu oponente pierde el ritmo.'}
];
let wide=new Image(),mobile=new Image(),wideReady=false,mobileReady=false;
wide.decoding='async';mobile.decoding='async';
wide.onload=()=>{wideReady=true};wide.onerror=()=>console.error('No se pudo cargar el fondo del entrenamiento.');
mobile.onload=()=>{mobileReady=true};mobile.onerror=()=>console.warn('No se pudo cargar el recorte móvil del entrenamiento; se usará el fondo horizontal.');
wide.src='assets/patio-entrenamiento-v24.webp';
mobile.src='assets/patio-entrenamiento-movil-v24.webp';
let ph='intro',pt=0,introStep=0,rd=0,tries=0,anim='',at=0,shake=0,flash=0,done=0,ambientAt=2.1,ambientIndex=0;
function enter(){
 ph='intro';pt=0;introStep=0;rd=0;tries=0;anim='';at=0;shake=0;flash=0;done=0;ambientAt=2.1;ambientIndex=0;
 cam.z=1;cam.x=960;cam.y=540;cam.shx=0;cam.shy=0;
 UI.acts(null);UI.hideNext();UI.hideSkip();
 UI.quote('El sonido de los golpes resuena bajo las bóvedas. Cada impacto hace vibrar el suelo de piedra. Nadie quiere ser el siguiente.',850);
 UI.prompt('EL ENTRENAMIENTO · LOS CADETES ESPERAN SU TURNO');
}
function beginBout(){
 if(done)return;
 ph='wait';pt=0;rd=0;tries=0;anim='';at=0;
 UI.quote('«Cande. Al centro». El ruido del patio parece alejarse mientras tu oponente levanta la guardia.',350);
 UI.prompt('TU COMBATE ESTÁ POR COMENZAR');
 UI.acts([['block','Bloquear',()=>press('block')],['dodge','Esquivar',()=>press('dodge')],['strike','Golpear',()=>press('strike')]]);
 Aud.play('bell');
}
function press(a){
 if(done||ph==='res'||ph==='hit'||ph==='intro'||ph==='call'||ph==='fin')return;
 if(ph==='wind'&&pt>.22){const need=R[rd].need,ok=a===need,late=pt>R[rd].T+.2;if(ok&&!late)succeed(a);else fail()}
}
function succeed(a){
 const current=rd;ph='res';pt=0;anim=a;at=0;tries=0;shake=a==='strike'?.65:.32;flash=.16;
 UI.quote(R[current].ok,180);UI.prompt(current===2?'EL CONTRAATAQUE CONECTA':'MANTENÉ LA GUARDIA');
 Aud.play(a==='block'?'block':a==='dodge'?'whoosh':'hit');
 setTimeout(()=>{if(ph!=='res'||rd!==current)return;rd++;if(rd>=R.length)finish();else{ph='wait';pt=0;anim='';}},1450);
}
function fail(){
 if(ph==='hit'||done)return;
 ph='hit';pt=0;anim='hit';at=0;tries++;shake=.72;flash=-.2;
 UI.quote('El golpe te alcanza. El dolor arde, pero no bajás la mirada.',160);
 UI.prompt('RECUPERÁ LA GUARDIA');Aud.play('hit',.42);Aud.play('grunt');
 setTimeout(()=>{if(ph!=='hit')return;ph='wait';pt=0;anim='';},1200);
}
function finish(){
 if(done)return;done=1;ph='fin';UI.acts(null);UI.prompt('');
 UI.quote('No sabés hasta dónde vas a llegar. Pero ya no estás esperando que el miedo desaparezca: estás aprendiendo a avanzar con él.',250);
 Aud.play('chime',1);
 setTimeout(()=>{if(ph==='fin')UI.next('Prepararme para el Gauntlet',()=>Flow.go(6,'black'))},1700);
}
function ambient(t){
 if(t<ambientAt)return;
 const fx=['clank','hit','whoosh','grunt','block'];
 const name=fx[ambientIndex++%fx.length];
 if(name==='hit')Aud.play(name,.16);else if(name==='whoosh')Aud.play(name,.12,.42);else if(name==='grunt')Aud.play(name);else if(name==='block')Aud.play(name);else Aud.play(name);
 ambientAt=t+2.7+Math.random()*2.4;
}
function update(dt,t){
 ambient(t);
 if(ph==='intro'){
  pt+=dt;
  if(introStep===0&&pt>=2.6){introStep=1;UI.quote('«¡Siguiente pareja! ¡Al centro!»',220);UI.prompt('VOZ DEL INSTRUCTOR');Aud.play('bell')}
  if(introStep===1&&pt>=5.3){introStep=2;UI.quote('«Respirá. Mirá sus hombros, no sus puños. Vas a ver venir el golpe».',220);UI.prompt('UNA CADETE A TU LADO TE HABLA EN VOZ BAJA')}
  if(introStep===2&&pt>=8.2){introStep=3;UI.quote('Tengo miedo. No voy a fingir que no. Pero crucé el Parapeto para llegar hasta acá. No necesito estar segura de ganar; necesito confiar en mí y dar el primer paso.',220);UI.prompt('PENSAMIENTO DE CANDE')}
  if(introStep===3&&pt>=11.1){introStep=4;ph='call';UI.quote('«¡Cande! ¡Te toca!»',220);UI.prompt('EL INSTRUCTOR TE LLAMA AL CÍRCULO');UI.next('Acercarme al círculo',beginBout)}
  return;
 }
 if(ph==='call'||ph==='fin')return;
 pt+=dt;at+=dt;
 if(ph==='wait'&&pt>(tries>=2?.62:1.15)){
  ph='wind';pt=0;R[rd].T=tries>=2?1.7:1.18;UI.prompt(R[rd].lab);
  document.querySelectorAll('#acts button').forEach(b=>b.classList.toggle('want',b.dataset.id===R[rd].need));
  if(tries>=2){setTimeout(()=>{if(ph==='wind')succeed(R[rd].need)},900)}
 }
 if(ph==='wind'&&pt>R[rd].T+.34)fail();
 if(ph!=='wind')document.querySelectorAll('#acts button').forEach(b=>b.classList.remove('want'));
 shake=Math.max(0,shake-dt*1.9);if(flash>0)flash=Math.max(0,flash-dt*.75);else if(flash<0)flash=Math.min(0,flash+dt*.75);
}
function drawBackground(x,W,H,t){
 const img=E.portrait&&mobileReady?mobile:(wideReady?wide:mobile);
 const ready=img&&(img===mobile?mobileReady:wideReady);
 x.fillStyle='#080a10';x.fillRect(0,0,W,H);
 if(!ready)return;
 const aspect=W/H,srcAspect=img.width/img.height;
 let sw,sh,sx,sy;
 if(srcAspect>aspect){sh=img.height;sw=sh*aspect;sx=(img.width-sw)*.5;sy=0}
 else{sw=img.width;sh=sw/aspect;sx=0;sy=(img.height-sh)*.5}
 const zoom=ph==='intro'?1.025+.018*(.5+.5*Math.sin(t*.13)):1.045+.012*Math.sin(t*.18);
 sw/=zoom;sh/=zoom;
 const drift=E.portrait?Math.sin(t*.08)*img.width*.006:Math.sin(t*.06)*img.width*.003;
 if(srcAspect>aspect)sx=clamp((img.width-sw)*.5+drift,0,img.width-sw);
 else sy=clamp((img.height-sh)*.5,0,img.height-sh);
 x.drawImage(img,sx,sy,sw,sh,0,0,W,H);
}
function draw(x,dt,t){
 const W=E.vw,H=E.vh;E.tfScreen();x.save();
 drawBackground(x,W,H,t);
 // Viñeta superior e inferior para integrar la fotografía con el HUD sin tapar la acción.
 let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(3,4,8,.58)');g.addColorStop(.17,'rgba(3,4,8,.18)');g.addColorStop(.48,'rgba(3,4,8,.02)');g.addColorStop(.76,'rgba(3,4,8,.12)');g.addColorStop(1,'rgba(3,4,8,.64)');x.fillStyle=g;x.fillRect(0,0,W,H);
 const v=x.createRadialGradient(W*.5,H*.53,Math.min(W,H)*.18,W*.5,H*.53,Math.max(W,H)*.78);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.38)');x.fillStyle=v;x.fillRect(0,0,W,H);
 // Brasas y polvo suspendido: movimiento fino, sin convertir el interior en una tormenta.
 x.save();x.globalCompositeOperation='screen';
 for(let i=0;i<24;i++){const px=(i*97+t*(8+(i%4)*3))%(W+20)-10;const py=(i*173+Math.sin(t*.7+i)*24)%(H*.82);const a=.12+.13*(.5+.5*Math.sin(t*1.4+i));x.fillStyle=`rgba(255,174,91,${a})`;x.beginPath();x.arc(px,py,1+(i%3)*.45,0,Math.PI*2);x.fill()}
 x.restore();
 // Destello de impacto muy breve y cálido/frío al resolver cada movimiento.
 if(flash!==0){x.fillStyle=flash>0?`rgba(255,215,150,${Math.min(.11,flash)})`:`rgba(150,25,28,${Math.min(.12,-flash)})`;x.fillRect(0,0,W,H)}
 // Durante la señal de reacción, una luz suave concentra la mirada en los combatientes centrales.
 if(ph==='wind'||ph==='res'||ph==='hit'){
  const cx=W*(E.portrait?.52:.53),cy=H*(E.portrait?.66:.68),r=Math.min(W,H)*.34;
  const halo=x.createRadialGradient(cx,cy,0,cx,cy,r);halo.addColorStop(0,ph==='hit'?'rgba(180,32,35,.14)':'rgba(255,190,105,.12)');halo.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=halo;x.fillRect(0,0,W,H);
 }
 x.restore();E.finish(.85,0);
}
Scenes[5]={canvas:true,enter,update,draw,kd(e){if(e.key==='1'||e.key==='a')press('block');if(e.key==='2'||e.key==='s')press('dodge');if(e.key==='3'||e.key==='d')press('strike')},leave(){UI.acts(null);UI.prompt('');UI.hideNext()}};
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
