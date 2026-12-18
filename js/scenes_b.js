/* scenes_b.js — PANTALLA 4 (Cuadrante de Jinetes), 5 (El entrenamiento), 6 (El Gauntlet) */
(()=>{
const {clamp,lerp,ease,rng,mix,rgb}=G,{Scenes,cam}=E;
const person=(x,look,px,py,h,P,o)=>{x.save();x.translate(px,py);x.scale(h,h);const r=Human.draw(x,look,P,o);x.restore();return r};
const ALLY=Object.assign({},Human.LOOK.cadet,{hair:[120,70,40],style:'braid',skin:[214,170,138],trim:[96,170,116]}),RIVAL=Object.assign({},Human.LOOK.cadet,{hair:[200,190,170],style:'short',skin:[230,190,160],trim:[190,60,60],h:1.06});
/* ================= PANTALLA 4 · EL CUADRANTE DE JINETES ================= */
const S4=(()=>{
const bg=new Image();let bgReady=false,bgFailed=false,elapsed=0,stage=-1,active=false,nextTimer=0;
bg.decoding='async';
bg.onload=()=>{bgReady=true};
bg.onerror=()=>{bgFailed=true;console.error('No se pudo cargar el patio del Cuadrante de Jinetes.')};

// Los diálogos quedan en pantalla hasta que la persona pulse el botón.
// Así Cande puede recorrer la escena y leer a su ritmo, sin que el texto desaparezca solo.
const dialogue=[
 {text:'La explanada del Cuadrante de Jinetes se abre ante vos: una fortaleza inmensa, antorchas encendidas y cadetes reunidos sobre la piedra todavía húmeda.',prompt:'CAMINÁS ENTRE LOS GRUPOS DE CADETES.'},
 {text:'Una voz a tu lado rompe el silencio: «Acá no alcanza con conseguir que un dragón te elija. Fijate en los que te rodean. Hay cadetes que compartirían su última venda con vos y otros que estarían encantados de quitarse un rival de encima. Aprendé a distinguirlos».',prompt:'UN CADETE TE HABLA EN VOZ BAJA.'},
 {text:'La advertencia te tensa los hombros. Mirás alrededor: algunos conversan como si nada; otros observan en silencio, midiendo a quienes podrían convertirse en rivales. No todos van a estar de tu lado.',prompt:'EN EL CUADRANTE, NO TODOS SON ALIADOS.'},
 {text:'Por lo visto, acá no voy a tener que aprender solamente a pelear. También voy a tener que aprender a leer a la gente.',prompt:'LOS GOLPES DEL PATIO DE ENTRENAMIENTO RETUMBAN A LO LEJOS.'}
];
function showDialogue(index){
 clearTimeout(nextTimer);
 stage=index;
 const d=dialogue[index];
 UI.hideNext();
 Voces68.at("scenes_b",`dialogue[${index}]`);UI.quote(d.text,0);
 UI.prompt(d.prompt);
 if(index<dialogue.length-1){
  UI.next('Siguiente diálogo',()=>{Aud.play('chime',.28);showDialogue(index+1)});
 }else{
  UI.next('Acercarme al patio de entrenamiento',()=>{active=false;Flow.go(5,'black')});
 }
}

function enter(){if(!bg.getAttribute("src"))bg.src='assets/cuadrante-jinetes-patio-v25.webp';
 clearTimeout(nextTimer);
 active=true;elapsed=0;stage=-1;
 cam.z=1;cam.x=960;cam.y=540;cam.shx=cam.shy=0;
 UI.hideNext();
 showDialogue(0);
}
function update(dt,t){elapsed+=dt;}
function draw(x,dt,t){
 const W=E.vw,H=1080;
 x.save();E.tfScreen();
 // Fondo fotográfico del Cuadrante: recorte cover sin deformar la arquitectura.
 const iw=bgReady?bg.naturalWidth:1672,ih=bgReady?bg.naturalHeight:941;
 const cover=Math.max(W/iw,H/ih),zoom=1.018+Math.min(.028,elapsed*.0008),scale=cover*zoom;
 const dw=iw*scale,dh=ih*scale;
 const extraX=Math.max(0,dw-W),extraY=Math.max(0,dh-H);
 const panX=Math.sin(t*.055)*Math.min(extraX*.13,Math.min(90,W*.09));
 const panY=Math.sin(t*.035)*Math.min(extraY*.08,18);
 const dx=(W-dw)*.5+panX,dy=(H-dh)*.5+panY;
 if(bgReady){x.drawImage(bg,dx,dy,dw,dh)}
 else{
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#151923');g.addColorStop(.55,'#34313a');g.addColorStop(1,'#111014');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.fillStyle='rgba(220,190,140,.08)';x.fillRect(0,H*.72,W,H*.28);
 }
 // Integración cinematográfica, sin oscurecer los grupos del patio.
 let shade=x.createLinearGradient(0,0,0,H);shade.addColorStop(0,'rgba(3,5,10,.48)');shade.addColorStop(.18,'rgba(4,6,11,.07)');shade.addColorStop(.66,'rgba(4,5,9,.04)');shade.addColorStop(1,'rgba(3,4,8,.46)');x.fillStyle=shade;x.fillRect(0,0,W,H);
 const vignette=x.createRadialGradient(W*.5,H*.47,Math.min(W,H)*.18,W*.5,H*.48,Math.max(W,H)*.78);vignette.addColorStop(0,'rgba(0,0,0,0)');vignette.addColorStop(1,'rgba(0,0,0,.34)');x.fillStyle=vignette;x.fillRect(0,0,W,H);
 // Llovizna residual muy fina y partículas cálidas discretas.
 x.save();x.lineWidth=1;x.strokeStyle='rgba(205,216,230,.14)';
 for(let i=0;i<38;i++){const sx=(i*137.5+t*(20+(i%5)*4))%W,sy=(i*83+t*(66+(i%7)*8))%H;x.beginPath();x.moveTo(sx,sy);x.lineTo(sx-3,sy+11+(i%4)*3);x.stroke()}
 x.fillStyle='rgba(255,174,91,.4)';for(let i=0;i<10;i++){const sx=(i*223+t*(3+(i%3)))%W,sy=H*.43+(i*67+t*7)%(H*.42);x.globalAlpha=.25+.2*Math.sin(t*1.8+i);x.beginPath();x.arc(sx,sy,1+(i%2)*.5,0,Math.PI*2);x.fill()}x.restore();
 x.restore();
 E.finish(.78,0);
}
Scenes[4]={canvas:true,enter,update,draw,pd(){},leave(){active=false;clearTimeout(nextTimer);UI.hideQuote();UI.hideNext();UI.prompt('')}};
})();

/* ================= PANTALLA 5 · EL ENTRENAMIENTO ================= */
const S5=(()=>{
const R=[
 {need:'block',lab:'Bloqueá el golpe',btn:'Bloquear',ok:'El primer golpe te sacude los brazos. No retrocedés.'},
 {need:'dodge',lab:'Esquivá el puñetazo',btn:'Esquivar',ok:'Su puño pasa a centímetros de tu rostro. Esquivaste a tiempo.'},
 {need:'strike',lab:'Contraatacá: ¡ahora!',btn:'Golpear',ok:'Tu contraataque conecta. El rival pierde el equilibrio y cae sobre la estera.'}
];
let wide=new Image(),mobile=new Image(),wideReady=false,mobileReady=false;
wide.decoding='async';mobile.decoding='async';
wide.onload=()=>{wideReady=true};wide.onerror=()=>console.error('No se pudo cargar el fondo del entrenamiento.');
mobile.onload=()=>{mobileReady=true};mobile.onerror=()=>console.warn('No se pudo cargar el recorte móvil del entrenamiento; se usará el fondo horizontal.');


const guard=new Image();guard.decoding='async';
const blockSuccess=new Image();blockSuccess.decoding='async';
const guardMobile=new Image();guardMobile.decoding='async';
const blockSuccessMobile=new Image();blockSuccessMobile.decoding='async';
const dodgeSuccess=new Image();dodgeSuccess.decoding='async';
const receivedHit=new Image();receivedHit.decoding='async';
const strikeSuccess=new Image();strikeSuccess.decoding='async';
const helpRival=new Image();helpRival.decoding='async';
const helpRivalWide=new Image();helpRivalWide.decoding='async';
const loaded=img=>img.complete&&img.naturalWidth>0;
let ph='intro',pt=0,introStep=0,rd=0,tries=0,anim='',at=0,shake=0,flash=0,done=0,ambientAt=2.1,ambientIndex=0;
const introDialogue=[
 ['El sonido de los golpes resuena bajo las bóvedas. Cada impacto hace vibrar el suelo de piedra. Nadie quiere ser el siguiente.','EL ENTRENAMIENTO · LOS CADETES ESPERAN SU TURNO'],
 ['«¡Siguiente pareja! ¡Al centro!»','VOZ DEL INSTRUCTOR'],
 ['«Respirá. Mirá sus hombros, no sus puños. Vas a ver venir el golpe».','UNA CADETE A TU LADO TE HABLA EN VOZ BAJA'],
 ['Tiene más alcance que yo. No me conviene atacarlo de frente. Voy a esperar a que haga el primer movimiento.','PENSAMIENTO DE CANDE'],
 ['«Cande, te toca. Golpes limpios. Cuando ordene parar, se termina».','EL INSTRUCTOR TE LLAMA AL CÍRCULO']
];
function showIntro(i){
 introStep=i;Voces68.at("scenes_b",`introDialogue[${i}]`);UI.quote(introDialogue[i][0],0);UI.prompt(introDialogue[i][1]);
 if(i===1)Aud.play('bell');
 if(i<introDialogue.length-1)UI.next('Siguiente diálogo',()=>showIntro(i+1));
 else{ph='call';UI.next('Acercarme al círculo',beginBout)}
}
function enter(){if(!wide.getAttribute("src")){wide.src='assets/patio-entrenamiento-v24.webp';mobile.src='assets/patio-entrenamiento-movil-v24.webp';guard.src='assets/combate-guardia-v28.webp';blockSuccess.src='assets/combate-bloqueo-exitoso-v29.webp';guardMobile.src='assets/combate-guardia-movil-v32.webp';blockSuccessMobile.src='assets/combate-bloqueo-exitoso-movil-v32.webp';dodgeSuccess.src='assets/combate-esquive-v33.webp';receivedHit.src='assets/combate-golpe-recibido-v33.webp';strikeSuccess.src='assets/combate-contraataque-v34.webp';helpRival.src='assets/combate-ayudar-rival-v34.webp';}
 prepareHelpRivalWide();
 ph='intro';pt=0;introStep=0;rd=0;tries=0;anim='';at=0;shake=0;flash=0;done=0;ambientAt=2.1;ambientIndex=0;
 cam.z=1;cam.x=960;cam.y=540;cam.shx=cam.shy=0;
 UI.acts(null);UI.hideNext();UI.hideSkip();showIntro(0);
}
function beginBout(){
 if(done)return;
 UI.hideNext();
 ph='wait';pt=0;rd=0;tries=0;anim='';at=0;
 Voces68.at("scenes_b","beginBout");UI.quote('«¡En guardia! ¡Comiencen!» El ruido del patio parece alejarse mientras tu oponente levanta la guardia.',350);
 UI.prompt('TU COMBATE ESTÁ POR COMENZAR');
 UI.acts([['block','Bloquear',()=>press('block')],['dodge','Esquivar',()=>press('dodge')],['strike','Golpear',()=>press('strike')]]);
 Aud.play('bell');
}
function press(a){
 if(done||ph==='res'||ph==='hit'||ph==='intro'||ph==='call'||ph==='fin'||ph==='finishVoice')return;
 if(ph==='wind'&&pt>.22){const need=R[rd].need,ok=a===need,late=pt>R[rd].T+.2;if(ok&&!late)succeed(a);else fail()}
}
function succeed(a){
 const current=rd;ph='res';pt=0;anim=a;at=0;tries=0;shake=a==='strike'?.65:.32;flash=.16;
 Voces68.at("scenes_b",`R[${current}].ok`);UI.quote(R[current].ok,180);UI.prompt(current===2?'EL CONTRAATAQUE CONECTA':'MANTENÉ LA GUARDIA');
 Aud.play(a==='block'?'block':a==='dodge'?'whoosh':'hit');
 setTimeout(()=>{if(ph!=='res'||rd!==current)return;rd++;if(rd>=R.length){ph='finishVoice';pt=0;}else{ph='wait';pt=0;anim='';}},1450);
}
function fail(){
 if(ph==='hit'||done)return;
 ph='hit';pt=0;anim='hit';at=0;tries++;shake=.72;flash=0;
 const failedNeed=R[rd]?.need;
 const messages=["La patada te alcanza antes de que puedas cerrar la guardia. Mantené el antebrazo firme.","El golpe te alcanza cuando todavía estás en su trayectoria. Reaccioná en cuanto empiece a mover el hombro.","Te adelantaste y dejaste una abertura. Esperá el momento adecuado para contraatacar."];
 const message=messages[rd]||messages[2];
 Voces68.at("scenes_b",`fail:${rd}`);UI.quote(message,0);
 UI.prompt('GOLPE RECIBIDO · RECUPERÁ LA GUARDIA');
 Aud.play('hit',.42);Aud.play('grunt');
 setTimeout(()=>{if(ph!=='hit')return;ph='wait';pt=0;anim='';UI.prompt('MANTENÉ LA GUARDIA');},1450);
}
const postBoutDialogue=[["«¡Fin del combate!», ordena el instructor. Tu rival queda sentado sobre la estera. Te acercás y le ofrecés la mano. «¿Estás bien?»","CANDE · LE OFRECÉS LA MANO"],["«Sí... Admito que te subestimé». Acepta tu mano.","EL RIVAL · ACEPTA TU AYUDA"],["«Me di cuenta».","CANDE"],["«La próxima no voy a cometer el mismo error».","EL RIVAL"],["«Espero que no. Sería demasiado aburrido». Lo ayudás a ponerse de pie.","CANDE"],["No estuvo nada mal para ser mi primer combate. Aunque algo me dice que mañana voy a sentir cada uno de esos golpes.","PENSAMIENTO DE CANDE"]];
function showPostBout(i){
 if(ph!=='fin')return;
 const [line,speaker]=postBoutDialogue[i];
 Voces68.at("scenes_b",`postBoutDialogue[${i}]`);UI.quote(line,0);UI.prompt(speaker);
 if(i<postBoutDialogue.length-1)UI.next('Siguiente diálogo',()=>showPostBout(i+1));
 else UI.next('Prepararme para el Gauntlet',()=>Flow.go(6,'black'));
}
function finish(){
 if(done)return;done=1;ph='fin';UI.acts(null);UI.hideNext();flash=0;shake=0;
 Aud.play('bell');Aud.play('chime',1);showPostBout(0);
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
 if(ph==='intro')return;
 if(ph==='call'||ph==='fin')return;
 pt+=dt;at+=dt;
 // La voz puede estar cargando aunque playing sea false. Conservá la
 // leyenda hasta que termine la cola, sin alterar la ventana de reacción.
 if(ph==='finishVoice'){if(!Voces68.current||pt>20)finish();return;}
 if(ph==='wait'&&pt>(tries>=2?.62:1.15)&&(!Voces68.current||pt>20)){
  UI.quote('',0);
  ph='wind';pt=0;R[rd].T=tries>=2?1.7:1.18;UI.prompt(R[rd].lab);
  document.querySelectorAll('#acts button').forEach(b=>b.classList.toggle('want',b.dataset.id===R[rd].need));
 }
 if(ph==='wind'&&pt>R[rd].T+.2)fail();
 if(ph!=='wind')document.querySelectorAll('#acts button').forEach(b=>b.classList.remove('want'));
 shake=Math.max(0,shake-dt*1.9);if(flash>0)flash=Math.max(0,flash-dt*.75);else if(flash<0)flash=Math.min(0,flash+dt*.75);
}
// Solo descargar la variante horizontal cuando la pantalla la necesita.
function prepareHelpRivalWide(){
 if(!E.portrait&&!helpRivalWide.getAttribute('src'))helpRivalWide.src='assets/combate-ayudar-rival-pc-v683.webp';
}
function drawBackground(x,W,H,t){
 prepareHelpRivalWide();
 const inBout=ph!=='intro'&&ph!=='call';
 let img;
 if(inBout){
  const showBlockSuccess=ph==='res'&&anim==='block';
  if(ph==='fin'&&!E.portrait&&loaded(helpRivalWide))img=helpRivalWide;
  else if(ph==='fin'&&loaded(helpRival))img=helpRival;
  else if((ph==='res'||ph==='finishVoice')&&anim==='strike'&&loaded(strikeSuccess))img=strikeSuccess;
  else if(ph==='hit'&&loaded(receivedHit))img=receivedHit;
  else if(ph==='res'&&anim==='dodge'&&loaded(dodgeSuccess))img=dodgeSuccess;
  else if(E.portrait){
   img=showBlockSuccess&&blockSuccessMobile.complete&&blockSuccessMobile.naturalWidth?blockSuccessMobile:
       guardMobile.complete&&guardMobile.naturalWidth?guardMobile:
       showBlockSuccess&&blockSuccess.complete&&blockSuccess.naturalWidth?blockSuccess:
       guard.complete&&guard.naturalWidth?guard:
       (mobileReady?mobile:(wideReady?wide:mobile));
  }else{
   img=showBlockSuccess&&blockSuccess.complete&&blockSuccess.naturalWidth?blockSuccess:
       guard.complete&&guard.naturalWidth?guard:
       (wideReady?wide:mobile);
  }
 }else{
  img=E.portrait&&mobileReady?mobile:(wideReady?wide:mobile);
 }
 const ready=img&&((img.naturalWidth||0)>0||img===mobile&&mobileReady||img===wide&&wideReady);
 x.fillStyle='#080a10';x.fillRect(0,0,W,H);
 if(!ready)return;
 const aspect=W/H,srcAspect=img.width/img.height;
 let sw,sh,sx,sy;
 if(srcAspect>aspect){sh=img.height;sw=sh*aspect;sx=(img.width-sw)*.5;sy=0}
 else{sw=img.width;sh=sw/aspect;sx=0;sy=(img.height-sh)*.5}
 const newCombatFrame=img===dodgeSuccess||img===receivedHit||img===strikeSuccess||img===helpRival||img===helpRivalWide;
 const zoom=newCombatFrame?1:!inBout?1.025+.018*(.5+.5*Math.sin(t*.13)):(E.portrait?1.015+.006*Math.sin(t*.18):1.045+.012*Math.sin(t*.18));
 sw/=zoom;sh/=zoom;
 const drift=inBout?0:E.portrait?Math.sin(t*.08)*img.width*.006:Math.sin(t*.06)*img.width*.003;
 if(srcAspect>aspect)sx=clamp((img.width-sw)*.5+drift,0,img.width-sw);
 else {
  // En escritorio, centrar el recorte del cierre sobre la cara y las manos.
  const center=img===helpRival&&!E.portrait?.44:.5;
  sy=clamp(img.height*center-sh*.5,0,img.height-sh);
 }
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
 // Solo los aciertos conservan el destello cálido; el golpe se comunica con su imagen.
 if(flash>0&&ph!=='hit'){x.fillStyle=`rgba(255,215,150,${Math.min(.11,flash)})`;x.fillRect(0,0,W,H)}
 // Durante la señal de reacción, una luz suave concentra la mirada en los combatientes centrales.
 if(ph==='wind'||ph==='res'){
  const cx=W*.5,cy=H*.48,r=Math.min(W,H)*.34;
  const halo=x.createRadialGradient(cx,cy,0,cx,cy,r);halo.addColorStop(0,'rgba(255,190,105,.12)');halo.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=halo;x.fillRect(0,0,W,H);
 }
 x.restore();E.finish(.85,0);
}
Scenes[5]={canvas:true,enter,update,draw,kd(e){if(e.key==='1'||e.key==='a')press('block');if(e.key==='2'||e.key==='s')press('dodge');if(e.key==='3'||e.key==='d')press('strike')},leave(){UI.acts(null);UI.prompt('');UI.hideNext()}};
})();

})();
