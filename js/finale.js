/* finale.js — PANTALLA 11 · El cielo de Basgiath. Secuencia cinematográfica: Vaerath despliega las alas, Cande monta, despegan y la cámara se aleja
   mientras seis dragones de diseño propio vuelan por planos de profundidad distintos. Cada dragón tiene su propio modelo y su propio ciclo de aleteo. */
const Finale=(()=>{
const {clamp,lerp,ease,rng,mix}=G,{cam}=E,$=s=>document.querySelector(s);
let bg=new Image(),bgOK=false,T=0,V,fl=[],cs={x:0,y:0},sad=[800,700],flapS=1,txt=[0,0,0],againOn=0,mounted=false,landed=0,lastFlap=0,started=false;
const LEDGE_Y=900,PX=700;
// planos de profundidad: d = escala/paralaje. Rutas, alturas, rumbos y cadencias distintos.
const CFG=[['escarlata',.86,280,-1,64,380,70,2.0,5.2,.9],['dorado',.62,220,1,52,230,60,3.4,6.1,.4],['plata',.66,225,-1,44,330,90,4.6,5.7,1.7],['aguja',.42,190,1,76,150,50,6.0,7.3,2.6],['umbra',.46,215,-1,38,260,80,7.2,6.6,3.2],['terra',.34,175,1,58,110,45,8.4,8.0,4.1]];
function init(){bg.onload=()=>bgOK=true;bg.src='assets/fin-bg.webp';
 E.Scenes[11]={canvas:true,enter,update,draw,leave(){started=false}}}
function enter(){T=0;started=true;V=Dragons.flightState('vaerath',3);Dragons.D.vaerath.seed=3;
 fl=CFG.map(([id,d,s,dir,v,y0,A,at,w,ph],i)=>{Dragons.D[id].seed=i+1;return{id,d,s,dir,v,y0,A,at,w,ph,f:Dragons.flightState(id,i+2),P:null,x:0,y:0,ang:0,vis:0}});
 mounted=false;landed=0;txt=[0,0,0];againOn=0;lastFlap=0;
 ['.fin-t1','.fin-t2','.fin-t3'].forEach(s=>$(s).classList.remove('in'));$('#again').classList.remove('in');UI.hideNext();
 cs.x=PX-140;cs.y=LEDGE_Y;cam.x=800;cam.y=760;cam.z=1.7*(E.portrait?.62:1);Aud.play('wings')}
function vaerathPose(dt){const P=Dragons.flight(V,dt,T);
 if(T<5.5){const u=ease(clamp((T-.8)/3.6,0,1));P.fold=1.15*(1-u);P.wingBias=-.62*(1-u);P.amp=.05+.25*u+.5*clamp((T-4)/1.5,0,1)*u;P.tuck=0;P.neckK=1;P.headPitch=-.1+.05*Math.sin(T);P.bob=Math.sin(T*.9)*.005;P.sw=.5;P.mouth=T>1&&T<2.4?.5*Math.sin((T-1)/1.4*Math.PI):0}
 else if(T<9){const u=clamp((T-5.5)/3.5,0,1);P.tuck=ease(u);P.amp=1;P.neckK=1-.15*u}
 return P}
function update(dt,t){T+=dt;const P=V.P=vaerathPose(dt);
 // trayectoria de Vaerath
 let vx,vy,pitch=0;
 if(T<5.5){vx=PX+(T>4.6?(T-4.6)*20:0);vy=LEDGE_Y-0}else{const u=ease(clamp((T-5.5)/3.8,0,1));const fx=900+130*Math.sin(T*.17),fy=600+36*Math.sin(T*.29+1)+16*Math.sin(T*.7);
  vx=lerp(PX+18,fx,u);vy=lerp(LEDGE_Y,fy,u);pitch=-.16*Math.sin(u*Math.PI)+.05*Math.cos(T*.29+1)}
 V.x=vx;V.y=vy;V.ang=pitch;
 // Cande: de pie junto a Vaerath → salta a la silla → vuela montada
 if(T<3.8){cs.x=PX-150;cs.y=LEDGE_Y}else if(T<4.7){const u=(T-3.8)/.9;cs.x=lerp(PX-150,sad[0],ease(u));cs.y=lerp(LEDGE_Y,sad[1],ease(u))-Math.sin(u*Math.PI)*120}else mounted=true;
 // sonidos de alas, ligados al aleteo real
 const s=Math.sin(V.ph);if(lastFlap>=0&&s<0&&T>3){Aud.play('wing',.2+.12*(P.amp));if(T>5.5&&Math.random()<.5)E.spawn({x:vx-100,y:vy+200,vx:-40,vy:30,life:1.4,r:8,col:[220,190,170],a:.18,grow:20})}lastFlap=s;
 if(T>5&&T<5.2)Aud.play('roar',.4);
 // otros dragones: cada uno con su ritmo
 fl.forEach(f=>{Dragons.flight(f.f,0,T);f.P=Dragons.flight(f.f,dt,T);const tt=T-f.at;f.vis=clamp(tt/2.2,0,1);const span=2700;const x0=f.dir>0?-450:2370;let X=x0+f.dir*f.v*Math.max(0,tt);if(tt>0){const cyc=(X-x0)*f.dir;if(cyc>span)X=x0+f.dir*(cyc%span)}f.x=X;
  f.y=f.y0+f.A*Math.sin(f.w*.1*T+f.ph)+f.A*.35*Math.sin(f.w*.23*T+f.ph*2);const vy=f.A*f.w*.1*Math.cos(f.w*.1*T+f.ph);f.ang=Math.atan2(vy,f.v)*f.dir*.45;f.P.bank=.3*Math.sin(f.w*.1*T+f.ph+1.2)});
 // cámara: se aleja y revela
 const u=ease(clamp((T-2.2)/14,0,1)),zb=E.portrait?.62:1;cam.z=lerp(1.7,1.0,u)*zb*(E.portrait?1:1);const tx=lerp(820,960,u),ty=lerp(770,520,u);cam.x+=(tx-cam.x)*Math.min(1,dt*1.5);cam.y+=(ty-cam.y)*Math.min(1,dt*1.5);cam.shx=cam.shy=0;
 // frases con pausas largas; luego unos segundos de contemplación
 [[13,'.fin-t1'],[19.5,'.fin-t2'],[26.5,'.fin-t3']].forEach(([a,sel],i)=>{if(T>a&&!txt[i]){txt[i]=1;$(sel).classList.add('in')}});
 if(T>38&&!againOn){againOn=1;$('#again').classList.add('in')}
 if(Math.random()<.4)E.spawn({x:cam.x-E.vw/cam.z/2,y:cam.y+(Math.random()-.5)*600,vx:80+Math.random()*90,vy:(Math.random()-.5)*20,life:4,r:1.3,col:[255,220,170],a:.28});
 Aud.setWind(.3+.3*clamp(T/12,0,1),700)}
function drawFl(x,f,t){if(f.vis<=.01)return;E.tf(f.d,1);const px=f.x,py=f.y;if(!E.visible(px-f.s*2,px+f.s*2,f.d))return;
 x.save();x.globalAlpha=f.vis;x.translate(px,py);x.rotate(f.ang);x.scale(f.dir*f.s,f.s);Dragons.draw(x,Dragons.D[f.id],f.P);x.restore();x.globalAlpha=1}
function draw(x,dt,t){
 // fondo fotográfico de la fortaleza + capas de atmósfera
 x.setTransform(1,0,0,1,0,0);const W=E.W,H=E.H;
 x.fillStyle='#1a1216';x.fillRect(0,0,W,H);
 if(bgOK){const iw=bg.naturalWidth,ih=bg.naturalHeight,u=ease(clamp((T-2)/14,0,1)),zoom=lerp(1.28,1.04,u);let sw=iw/zoom,sh=sw*H/W;if(sh>ih*.9){sh=ih*.9;sw=sh*W/H}
  const cxs=iw*(E.portrait?.62:.55),cys=ih*lerp(.5,.42,u);let sx=clamp(cxs-sw/2,0,iw-sw),sy=clamp(cys-sh/2,0,ih-sh);x.drawImage(bg,sx,sy,sw,sh,0,0,W,H)}
 // resplandor del ocaso y nubes en planos
 x.globalCompositeOperation='lighter';{const g=x.createRadialGradient(W*.25,H*.62,0,W*.25,H*.62,H*.7);g.addColorStop(0,'rgba(255,170,96,.25)');g.addColorStop(1,'rgba(255,120,60,0)');x.fillStyle=g;x.fillRect(0,0,W,H)}x.globalCompositeOperation='source-over';
 Sc.initTex();Sc.clouds(x,Sc.tex.warm,{y:.06,h:.35,speed:4,alpha:.35,cam:.02,t,blend:'screen'});
 // dragones lejanos → cercanos
 fl.slice().sort((a,b)=>a.d-b.d).forEach(f=>{if(f.d<.5)drawFl(x,f,t)});
 x.setTransform(1,0,0,1,0,0);Sc.clouds(x,Sc.tex.cloud,{y:.3,h:.34,speed:9,alpha:.22,cam:.05,t,tilew:2});
 fl.slice().sort((a,b)=>a.d-b.d).forEach(f=>{if(f.d>=.5&&f.d<.8)drawFl(x,f,t)});
 // risco de piedra (primer plano) mientras Vaerath aún está posado
 const ledgeA=1-ease(clamp((T-6)/3,0,1));
 // Vaerath con Cande
 E.tf(1,1);if(ledgeA>.01){x.save();x.globalAlpha=ledgeA;const g=x.createLinearGradient(0,LEDGE_Y,0,1500);g.addColorStop(0,'#2a2228');g.addColorStop(1,'#0c0a0e');x.fillStyle=g;x.beginPath();x.moveTo(-900,1500);x.lineTo(-900,LEDGE_Y-40);x.lineTo(-200,LEDGE_Y-10);x.lineTo(300,LEDGE_Y-30);x.lineTo(700,LEDGE_Y+0);x.lineTo(1100,LEDGE_Y-20);x.lineTo(1500,LEDGE_Y+60);x.lineTo(1900,1500);x.closePath();x.fill();x.strokeStyle='rgba(255,196,130,.4)';x.lineWidth=3;x.beginPath();x.moveTo(-900,LEDGE_Y-40);x.lineTo(-200,LEDGE_Y-10);x.lineTo(300,LEDGE_Y-30);x.lineTo(700,LEDGE_Y);x.lineTo(1100,LEDGE_Y-20);x.lineTo(1500,LEDGE_Y+60);x.stroke();x.restore()}
 const d=Dragons.D.vaerath,S=330,P=V.P,ground=T<5.5;
 x.save();x.translate(V.x,V.y-(ground?Dragons.footOff(d)*S:0));x.rotate(V.ang);x.scale(S,S);
 const info=Dragons.draw(x,d,P,(cx_,inf)=>{if(!mounted)return;cx_.save();const sx=inf.saddle[0],sy=inf.saddle[1];cx_.translate(sx,sy+.2);cx_.rotate(inf.sa*.5);cx_.scale(.52,.52);const R=Human.pose('sit',t);R.lean=.22;R.na=[.95,.5];R.fa=[.85,.6];R.head=-.18;Human.draw(cx_,'candeRider',R,{t,wind:.95,ground:false,rim:[255,190,120],capeLen:.9});cx_.restore()});
 x.restore();
 // posición de la silla en el mundo (para el salto de Cande)
 if(info){const ca=Math.cos(V.ang),sa=Math.sin(V.ang),lx=info.saddle[0]*S,ly=info.saddle[1]*S;sad=[V.x+lx*ca-ly*sa,V.y-(ground?Dragons.footOff(d)*S:0)+lx*sa+ly*ca-20]}
 // Cande en tierra, junto a Vaerath, o saltando
 if(!mounted){let Pc;const jmp=T>=3.8;if(jmp){Pc=Human.pose('up',t);Pc.na=[1.6,.4];Pc.fa=[1.4,.4];Pc.nl=[.8,1.1];Pc.fl=[.4,1];Pc.lean=.1}else{Pc=Human.pose('idle',t);Pc.head=-.18;Pc.lean=.04}
  x.save();x.translate(cs.x,cs.y);x.scale(206,206);Human.draw(x,'candeRider',Pc,{t,wind:.55,ground:!jmp,rim:[255,190,120],capeLen:.7});x.restore()}
 fl.slice().sort((a,b)=>a.d-b.d).forEach(f=>{if(f.d>=.8)drawFl(x,f,t)});
 E.drawParts(1);
 E.tf(1.2,1);x.save();Sc.fogBand(x,Sc.tex.warm,-800,1100,4000,300,t,-12,.16*ledgeA);x.restore();
 E.finish(.9,0)}
return{init}})();
