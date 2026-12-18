/* finale.js — PANTALLA 11 · El cielo de Basgiath. Vaerath despliega las alas, Cande monta, despegan y la cámara se aleja mientras seis dragones más
   vuelan por planos de profundidad distintos. Cada dragón usa su propia ilustración, con alas separadas que aletean con ritmo propio. */
const Finale=(()=>{
const {clamp,lerp,ease}=G,{cam}=E,$=s=>document.querySelector(s);
let bg=new Image(),bgOK=false,T=0,V,fl=[],cs={x:0,y:0},sad=[800,700],txt=[0,0,0],againOn=0,mounted=false,lastFlap=0;
const LEDGE_Y=900,PX=700,VS=.62,AX=768,AY=935;
// [ilustración, plano d, escala, rumbo, velocidad, altura, amplitud, aparece(s), ondulación, fase]. La dorada (Andarna) es la más pequeña.
const CFG=[['negro',.86,.44,-1,64,380,70,2.0,5.2,.9],['dorado',.62,.2,1,52,230,60,3.4,6.1,.4],['rojo',.66,.34,-1,44,330,90,4.6,5.7,1.7],['azul',.42,.26,1,76,150,50,6.0,7.3,2.6],['naranja',.46,.28,-1,38,260,80,7.2,6.6,3.2],['marron',.34,.22,1,58,110,45,8.4,8.0,4.1]];
function init(){bg.onload=()=>bgOK=true;E.Scenes[11]={canvas:true,enter,update,draw,leave(){}}}
function enter(){if(!bg.getAttribute('src'))bg.src='assets/fin-bg.webp';SD.load();T=0;V=SD.flightState('verde',3);
 fl=CFG.map(([id,d,s,dir,v,y0,A,at,w,ph],i)=>({id,d,s,dir,v,y0,A,at,w,ph,f:SD.flightState(id,i+2),x:0,y:0,ang:0,vis:0}));
 mounted=false;txt=[0,0,0];againOn=0;lastFlap=0;['.fin-t1','.fin-t2','.fin-t3'].forEach(s=>$(s).classList.remove('in'));$('#again').classList.remove('in');UI.hideNext();
 cs.x=PX+250;cs.y=LEDGE_Y;cam.x=800;cam.y=760;cam.z=1.6*(E.portrait?.62:1);Aud.play('wings')}
function update(dt,t){T+=dt;SD.flight(V,dt,T);
 // pose de Vaerath: desplegando alas, aleteo cada vez mayor, despegue
 let amp,fold=0;if(T<5.5){const u=ease(clamp((T-.8)/3.6,0,1));fold=.55*(1-u);amp=.05+.2*u+.55*clamp((T-4)/1.5,0,1)*u}else amp=Math.max(.34,V.amp);
 V.o={amp,fold};
 let vx,vy,pitch=0;
 if(T<5.5){vx=PX;vy=LEDGE_Y}else{const u=ease(clamp((T-5.5)/3.8,0,1)),fx=900+130*Math.sin(T*.17),fy=640+36*Math.sin(T*.29+1)+16*Math.sin(T*.7);vx=lerp(PX,fx,u);vy=lerp(LEDGE_Y,fy,u);pitch=-.1*Math.sin(u*Math.PI)+.04*Math.cos(T*.29+1)}
 V.x=vx;V.y=vy;V.ang=pitch;
 // Cande: de pie junto a Vaerath → salta a la silla → vuela montada
 if(T<3.8){cs.x=PX+250;cs.y=LEDGE_Y}else if(T<4.7){const u=(T-3.8)/.9;cs.x=lerp(PX+250,sad[0],ease(u));cs.y=lerp(LEDGE_Y,sad[1],ease(u))-Math.sin(u*Math.PI)*120}else mounted=true;
 const s=Math.sin(V.ph);if(lastFlap>=0&&s<0&&T>3){Aud.play('wing',.2+.12*amp);if(T>5.5&&Math.random()<.5)E.spawn({x:vx-100,y:vy+120,vx:-40,vy:30,life:1.4,r:8,col:[220,190,170],a:.18,grow:20})}lastFlap=s;
 if(T>5&&T<5.2)Aud.play('roar',.4);
 fl.forEach(f=>{SD.flight(f.f,dt,T);const tt=T-f.at;f.vis=clamp(tt/2.2,0,1);const span=2700,x0=f.dir>0?-450:2370;let X=x0+f.dir*f.v*Math.max(0,tt);if(tt>0){const cyc=(X-x0)*f.dir;if(cyc>span)X=x0+f.dir*(cyc%span)}f.x=X;
  f.y=f.y0+f.A*Math.sin(f.w*.1*T+f.ph)+f.A*.35*Math.sin(f.w*.23*T+f.ph*2);const vy2=f.A*f.w*.1*Math.cos(f.w*.1*T+f.ph);f.ang=Math.atan2(vy2,f.v)*.35;f.bank=Math.sin(f.w*.1*T+f.ph+1.2)});
 const u=ease(clamp((T-2.2)/14,0,1)),zb=E.portrait?.62:1;cam.z=lerp(1.6,1.0,u)*zb;const tx=lerp(820,960,u),ty=lerp(770,520,u);cam.x+=(tx-cam.x)*Math.min(1,dt*1.5);cam.y+=(ty-cam.y)*Math.min(1,dt*1.5);cam.shx=cam.shy=0;
 [[13,'.fin-t1'],[19.5,'.fin-t2'],[26.5,'.fin-t3']].forEach(([a,sel],i)=>{if(T>a&&!txt[i]){txt[i]=1;$(sel).classList.add('in')}});
 if(T>38&&!againOn){againOn=1;$('#again').classList.add('in')}
 if(Math.random()<.4)E.spawn({x:cam.x-E.vw/cam.z/2,y:cam.y+(Math.random()-.5)*600,vx:80+Math.random()*90,vy:(Math.random()-.5)*20,life:4,r:1.3,col:[255,220,170],a:.28});
 Aud.setWind(.3+.3*clamp(T/12,0,1),700)}
function drawFl(x,f,t){if(f.vis<=.01)return;E.tf(f.d,1);if(!E.visible(f.x-f.s*900,f.x+f.s*900,f.d))return;SD.draw(x,f.id,{px:f.x,py:f.y+f.s*500,s:f.s,dir:f.dir,ph:f.f.ph,amp:f.f.amp,t,pitch:f.ang,bank:f.bank,alpha:f.vis,breath:0,fold:0})}
function draw(x,dt,t){
 x.setTransform(1,0,0,1,0,0);const W=E.W,H=E.H;x.fillStyle='#1a1216';x.fillRect(0,0,W,H);
 if(bgOK){const iw=bg.naturalWidth,ih=bg.naturalHeight,u=ease(clamp((T-2)/14,0,1)),zoom=lerp(1.28,1.04,u);let sw=iw/zoom,sh=sw*H/W;if(sh>ih*.9){sh=ih*.9;sw=sh*W/H}
  const cxs=iw*(E.portrait?.62:.55),cys=ih*lerp(.5,.42,u);const sx=clamp(cxs-sw/2,0,iw-sw),sy=clamp(cys-sh/2,0,ih-sh);x.drawImage(bg,sx,sy,sw,sh,0,0,W,H)}
 x.globalCompositeOperation='lighter';{const g=x.createRadialGradient(W*.25,H*.62,0,W*.25,H*.62,H*.7);g.addColorStop(0,'rgba(255,170,96,.25)');g.addColorStop(1,'rgba(255,120,60,0)');x.fillStyle=g;x.fillRect(0,0,W,H)}x.globalCompositeOperation='source-over';
 Sc.initTex();Sc.clouds(x,Sc.tex.warm,{y:.06,h:.35,speed:4,alpha:.35,cam:.02,t,blend:'screen'});
 const order=fl.slice().sort((a,b)=>a.d-b.d);
 order.forEach(f=>{if(f.d<.5)drawFl(x,f,t)});
 x.setTransform(1,0,0,1,0,0);Sc.clouds(x,Sc.tex.cloud,{y:.3,h:.34,speed:9,alpha:.22,cam:.05,t,tilew:2});
 order.forEach(f=>{if(f.d>=.5&&f.d<.8)drawFl(x,f,t)});
 const ledgeA=1-ease(clamp((T-6)/3,0,1));
 E.tf(1,1);if(ledgeA>.01){x.save();x.globalAlpha=ledgeA;const g=x.createLinearGradient(0,LEDGE_Y,0,1500);g.addColorStop(0,'#2a2228');g.addColorStop(1,'#0c0a0e');x.fillStyle=g;x.beginPath();x.moveTo(-900,1500);x.lineTo(-900,LEDGE_Y-40);x.lineTo(-200,LEDGE_Y-10);x.lineTo(300,LEDGE_Y-30);x.lineTo(700,LEDGE_Y+0);x.lineTo(1100,LEDGE_Y-20);x.lineTo(1500,LEDGE_Y+60);x.lineTo(1900,1500);x.closePath();x.fill();x.strokeStyle='rgba(255,196,130,.4)';x.lineWidth=3;x.beginPath();x.moveTo(-900,LEDGE_Y-40);x.lineTo(-200,LEDGE_Y-10);x.lineTo(300,LEDGE_Y-30);x.lineTo(700,LEDGE_Y);x.lineTo(1100,LEDGE_Y-20);x.lineTo(1500,LEDGE_Y+60);x.stroke();x.restore()}
 // Vaerath (ilustración propia) con Cande en la silla
 const o=V.o||{amp:.05,fold:.55},bob=Math.sin(V.ph)*-10*o.amp;
 const info=SD.draw(x,'verde',{px:V.x,py:V.y,s:VS,dir:1,ph:V.ph,amp:o.amp,fold:o.fold,t,pitch:V.ang,bob,rider:mounted?(cx_)=>{const Hh=330;cx_.translate(0,.46*Hh);cx_.scale(Hh,Hh);const R=Human.pose('sit',t);R.lean=.2;R.na=[.95,.5];R.fa=[.85,.6];R.head=-.16;Human.draw(cx_,'candeRider',R,{t,wind:.9,ground:false,dir:-1,rim:[255,190,120],capeLen:.9})}:null});
 if(info){const f=-1,sd=info.saddle,ca=Math.cos(V.ang),sa=Math.sin(V.ang),lx=f*VS*(sd[0]-AX),ly=VS*(sd[1]-AY)+bob;sad=[V.x+lx*ca-ly*sa,V.y+lx*sa+ly*ca-30]}
 if(!mounted){let Pc;const jmp=T>=3.8;if(jmp){Pc=Human.pose('up',t);Pc.na=[1.6,.4];Pc.fa=[1.4,.4];Pc.nl=[.8,1.1];Pc.fl=[.4,1];Pc.lean=.1}else{Pc=Human.pose('idle',t);Pc.head=-.18;Pc.lean=.04}
  x.save();x.translate(cs.x,cs.y);x.scale(206,206);Human.draw(x,'candeRider',Pc,{t,wind:.55,ground:!jmp,dir:-1,rim:[255,190,120],capeLen:.7});x.restore()}
 order.forEach(f=>{if(f.d>=.8)drawFl(x,f,t)});
 E.drawParts(1);E.tf(1.2,1);x.save();Sc.fogBand(x,Sc.tex.warm,-800,1100,4000,300,t,-12,.16*ledgeA);x.restore();E.finish(.9,0)}
return{init}})();
