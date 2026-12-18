/* Guantelete v35 · fotografía en primera persona + nueve pruebas de habilidad. */
(()=>{
'use strict';
const $=id=>document.getElementById(id), C=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const root=$('gauntletUI');
const specs=[
 {a:1,name:'El tronco giratorio',mode:'balance',n:1,desc:'Avanzá sobre el tronco sin perder el equilibrio. Corregí hacia el lado contrario a la aguja.',hint:'Mantené avanzar y corregí la inclinación.',win:'La madera gira bajo tus botas, pero alcanzás la piedra firme.'},
 {a:1,name:'Los cuatro pilares de granito',mode:'charge',n:4,desc:'Mantené SALTAR para tomar impulso. Soltá cuando la aguja esté dentro de la zona verde.',hint:'Cada salto exige un impulso diferente.',win:'Cuatro saltos. Cuatro aterrizajes. Seguís en pie.'},
 {a:1,name:'La rueda giratoria',mode:'wheel',n:2,desc:'Entrá cuando la abertura esté alineada. Dentro de la rueda, esperá la siguiente oportunidad para salir.',hint:'Observá la abertura antes de moverte.',win:'Saltás por la abertura y llegás al primer descanso.'},
 {a:2,name:'Las cinco esferas de hierro',mode:'swing',n:5,desc:'Mantené AFERRARSE para balancearte. Soltá cuando la esfera alcance la zona verde y saltá a la siguiente.',hint:'El impulso del balanceo es tu única oportunidad.',win:'El hierro queda atrás. Tus brazos empiezan a sentir el esfuerzo.'},
 {a:3,name:'Las tres barras suspendidas',mode:'bars',n:3,desc:'Alterná izquierda y derecha cuando la aguja alcance la zona verde. No pierdas el ritmo del agarre.',hint:'Primero la izquierda.',win:'La última barra queda atrás. Aún te queda fuerza.'},
 {a:3,name:'Los siete pilares inestables',mode:'unstable',n:7,desc:'Saltá cuando el pilar esté estable (zona verde). No permanezcas demasiado tiempo sobre el mismo apoyo.',hint:'Esperá la estabilidad, pero no te demores.',win:'La última columna se sacude a tus espaldas. Alcanzaste suelo firme.'},
 {a:4,name:'Los siete troncos giratorios',mode:'logs',n:7,desc:'Pasá cada tronco cuando su giro permita apoyar el pie. Encadená los pasos antes de que se cierre la oportunidad.',hint:'No corras a ciegas. Medí el giro.',win:'El último tronco gira en el vacío. Llegaste a la pared.'},
 {a:4,name:'La chimenea',mode:'chimney',n:10,desc:'Alterná las manos para ascender por las paredes. Mantené el ritmo: la fuerza de agarre disminuye con el tiempo.',hint:'Izquierda, derecha. Un apoyo a la vez.',win:'Tus manos alcanzan el borde. Solo falta la rampa.'},
 {a:5,name:'La rampa final',mode:'ramp',n:2,desc:'Tocá alternativamente IZQ. y DER. para ganar velocidad. Al llegar al borde, aferrate dentro de la zona verde.',hint:'Generá impulso alternando los pasos.',win:'Tus dedos alcanzan el borde. Con el último esfuerzo, subís a la cima.'}
];
const pictures=['intro',...specs.map((_,i)=>String(i+1).padStart(2,'0'))].map(name=>{const im=new Image();im.decoding='async';im.dataset.src=`assets/guantelete/${name}.webp`;return im});
let mode='intro',i=0,s=null,elapsed=0,attempt=0,falls=0,runTime=0,completed=0,lastAsc=0,step=0,age=0,cool=0,needle=.5,grip=1,balance=0,bv=0,advance=0,charge=0,charged=false,expected='left',speed=0,rampPhase=0,roll=0,bump=0,held=new Set();
const route=$('gRoute'),intro=$('gIntro'),stage=$('gStage'),panel=$('gPanel'),buttons=$('gButtons'),wrap=$('gMeterWrap'),feedback=$('gFeedback'),keyText=$('gKeys');
function sound(n,...a){try{Aud.play(n,...a)}catch(_){}}
function msg(str,kind=''){feedback.textContent=str;feedback.dataset.kind=kind;}
function releaseAll(){held.clear();charged=false;buttons.querySelectorAll('button').forEach(b=>b.classList.remove('pressed'));}
function control(id,label,fn,hold=false){const b=document.createElement('button');b.type='button';b.className='g-btn';b.textContent=label;b.dataset.action=id;if(!hold){b.onclick=fn;}else{
 b.addEventListener('pointerdown',e=>{e.preventDefault();if(mode!=='play'||held.has(id))return;try{b.setPointerCapture(e.pointerId)}catch(_){};down(id);});
 b.addEventListener('pointerup',e=>{e.preventDefault();up(id,true)});
 ['pointercancel','lostpointercapture'].forEach(n=>b.addEventListener(n,()=>up(id,false)));
 b.addEventListener('contextmenu',e=>e.preventDefault());b.addEventListener('click',e=>{if(e.detail===0&&mode==='play'){if(held.has(id))up(id,true);else down(id)}});
 }buttons.appendChild(b);return b;}
function setButtons(items,keys=''){buttons.replaceChildren();items.forEach(v=>control(...v));keyText.textContent=keys;}
function routeUI(){const a=s?.a||5;const r=$('gAscents');r.replaceChildren();for(let x=1;x<=5;x++){const el=document.createElement('i');el.className=x<a||mode==='finish'?'done':x===a?'current':'';r.appendChild(el)}$('gCount').textContent=mode==='finish'?'5 / 5 ASCENSOS · 9 / 9 OBSTÁCULOS':`ASCENSO ${a} / 5  ·  OBSTÁCULO ${i+1} / 9  ·  ${completed} SUPERADOS`;}
function stepsUI(){const e=$('gSteps');e.replaceChildren();if(!s||s.n===1)return;for(let x=0;x<s.n;x++){const b=document.createElement('i');b.className=x<step?'done':x===step?'current':'';e.appendChild(b)}}
function meter(label,v,zone=null,fill=false,txt=''){v=C(v);$('gMeterLabel').textContent=label;$('gMeterValue').textContent=txt||`${Math.round(v*100)}%`;const z=$('gZone'),f=$('gFill'),n=$('gNeedle');z.hidden=!zone;if(zone){z.style.left=`${zone[0]*100}%`;z.style.width=`${(zone[1]-zone[0])*100}%`}f.hidden=!fill;f.style.width=`${v*100}%`;n.hidden=fill;n.style.left=`${v*100}%`;$('gMeter').setAttribute('aria-valuenow',Math.round(v*100));}
function zone(){const bonus=Math.min(.11,attempt*.025);let c=.7,w=.13;
 switch(s.mode){case'charge':c=[.62,.76,.58,.8][step%4];w=.12;break;case'wheel':c=.83;w=.15;break;case'swing':c=.84;w=.13;break;case'bars':c=.74;w=.14;break;case'unstable':c=.5;w=.14;break;case'logs':c=.65;w=.13;break;case'ramp':c=.78;w=.13;break;case'balance':c=.5;w=.23;break;}
 return [C(c-w-bonus),C(c+w+bonus)];}
function good(){const [lo,hi]=zone();return needle>=lo&&needle<=hi;}
function oscillator(period,offset=0){return .5+.5*Math.sin(age*Math.PI*2/period+offset);}
function resetTrial(){elapsed=age=cool=0;step=0;needle=.5;grip=1;balance=bv=advance=charge=speed=rampPhase=roll=bump=0;charged=false;expected='left';releaseAll();stepsUI();}
function enter(){for(const im of pictures)if(!im.getAttribute("src"))im.src=im.dataset.src;Voces68.say(["s06_0043", "s06_0044", "s06_0045"]);mode='intro';i=0;s=specs[0];attempt=falls=completed=runTime=lastAsc=0;resetTrial();root.hidden=false;intro.hidden=false;stage.hidden=panel.hidden=route.hidden=true;UI.hideNext();UI.hideSkip();UI.hideQuote();UI.prompt('');UI.acts(null);UI.hold('',false);E.cam.z=1;E.cam.shx=E.cam.shy=0;try{Aud.setWind(.45,500)}catch(_){};}
function preview(index){Voces68.stop();i=index;s=specs[i];mode='ready';resetTrial();intro.hidden=true;stage.hidden=panel.hidden=route.hidden=false;wrap.hidden=true;routeUI();$('gTitle').textContent=s.name;$('gInstruction').textContent=s.desc;msg(attempt>=2?'Respirá. La ventana de reacción es ahora un poco más amplia.':attempt?'Volvé a intentarlo desde este obstáculo.':s.hint);setButtons([['start','Empezar obstáculo',startTrial]],'Leé la instrucción antes de iniciar.');}
function startTrial(){if(mode!=='ready')return;mode='play';resetTrial();wrap.hidden=false;msg(s.hint);const m=s.mode;
 if(m==='balance')setButtons([['left','◀ Izquierda',null,true],['forward','Avanzar',null,true],['right','Derecha ▶',null,true]],'A / D · EQUILIBRIO    ESPACIO · AVANZAR');
 else if(m==='charge')setButtons([['act','Mantener y soltar · Saltar',null,true]],'MANTENÉ ESPACIO Y SOLTÁ EN VERDE');
 else if(m==='swing')setButtons([['act','Mantener y soltar · Aferrarse',null,true]],'MANTENÉ ESPACIO Y SOLTÁ EN VERDE');
 else if(m==='bars'||m==='chimney'||m==='ramp')setButtons([['left','Izquierda',()=>action('left')],['right','Derecha',()=>action('right')]],'A / D · ALTERNÁ IZQUIERDA Y DERECHA');
 else setButtons([['act',m==='wheel'?'Entrar en la rueda':m==='logs'?'Pasar tronco':'Saltar',()=>action('act')]],'ESPACIO · ACTUÁ EN LA ZONA VERDE');
 updateMeter();}
function fail(reason){if(mode!=='play')return;mode='fall';falls++;attempt++;elapsed=0;roll=(balance<0?-1:1)*.2;bump=1;releaseAll();wrap.hidden=true;msg(reason+' Perdiste el apoyo.','bad');setButtons([]);sound('slip',.65);sound('whoosh',.35);}
function finishStep(){step++;bump=.75;cool=.28;age=0;charged=false;charge=0;stepsUI();sound('step',.22,240);if(step>=s.n){win();return;}msg(`${step} / ${s.n} · Seguí así.`, 'good');}
function win(){if(mode!=='play')return;mode='clear';completed=i+1;releaseAll();wrap.hidden=true;Voces68.at("gauntlet",`specs[${i}].win`);msg(s.win,'good');sound('chime',.9);const next=specs[i+1];const checkpoint=!next||next.a!==s.a;if(checkpoint){lastAsc=s.a;msg(`${s.win} ${next?'Punto de control: ascenso '+s.a+' superado.':''}`,'good');}setButtons([['next',next?(checkpoint?'Continuar al siguiente ascenso':'Siguiente obstáculo'):'Alcanzar la cima',()=>{if(mode!=='clear')return;attempt=0;if(i===8)finish();else preview(i+1)}]],'');routeUI();}
function finish(){Voces68.at("gauntlet","finish");mode='finish';routeUI();$('gTitle').textContent='La cima';$('gInstruction').textContent='La Presentación te espera más allá de la montaña.';msg('«Me tiemblan las piernas. Pero lo logré. Si un dragón me elige, será porque merezco estar acá».','good');wrap.hidden=true;setButtons([['next','Continuar hacia los dragones',()=>{if(mode==='finish'&&!Flow.busy())Flow.go(13,'fog')}]],`5 ASCENSOS · 9 OBSTÁCULOS · ${falls} CAÍDAS · ${Math.floor(runTime/60)}:${String(Math.floor(runTime%60)).padStart(2,'0')}`);sound('chime',1);}
function down(id){if(mode!=='play'||held.has(id)||cool>0&&id==='act')return;held.add(id);buttons.querySelector(`[data-action="${id}"]`)?.classList.add('pressed');if(id==='act'){charged=true;charge=0;age=0;msg(s.mode==='charge'?'Soltá dentro de la zona verde.':'Balanceate y soltá en la zona verde.');}}
function up(id,commit){if(!held.has(id))return;held.delete(id);buttons.querySelector(`[data-action="${id}"]`)?.classList.remove('pressed');if(id!=='act'||mode!=='play'||!charged)return;charged=false;if(!commit){charge=0;return;}if(cool>0)return;if(good()&&(s.mode!=='swing'||charge>.25)){sound('whoosh',.3);finishStep()}else fail(s.mode==='charge'?'El impulso no fue suficiente o fue excesivo.':'Soltaste fuera del momento de mayor impulso.');}
function action(id){if(mode!=='play'||cool>0)return;const m=s.mode;
 if(m==='ramp'&&rampPhase===0){if(id!==expected){speed=C(speed-.13);msg('Alterná los pasos, no repitas el mismo lado.','bad');return;}expected=id==='left'?'right':'left';speed=C(speed+.16);bump=.32;sound('step',.17,220);msg(`Impulso · próximo paso: ${expected==='left'?'izquierda':'derecha'}`);if(speed>=.99){rampPhase=1;step=1;stepsUI();age=0;cool=.15;setButtons([['act','Aferrarse al borde',()=>action('act')]],'ESPACIO · AFERRATE EN VERDE');msg('¡El borde! Aferrate en el momento justo.');}return;}
 if(m==='chimney'){if(id!==expected){grip=C(grip-.2);msg('Perdiste fuerza: alterná los apoyos.','bad');if(grip<=0)fail('Se te agotó la fuerza de agarre.');return;}expected=id==='left'?'right':'left';grip=C(grip+.16);finishStep();if(mode==='play')msg(`Próximo apoyo: ${expected==='left'?'izquierda':'derecha'}.`);return;}
 if(m==='bars'&&id!==expected){fail('Cambiaste el apoyo con la mano equivocada.');return;}
 if(!good()){fail(m==='wheel'?'La abertura no estaba alineada.':m==='unstable'?'El pilar se sacudió al aterrizar.':m==='logs'?'El tronco giró bajo tus pies.':m==='ramp'?'No alcanzaste el borde a tiempo.':'Perdiste el ritmo del balanceo.');return;}
 if(m==='bars')expected=id==='left'?'right':'left';sound('whoosh',.25);finishStep();if(mode==='play'&&m==='wheel'){buttons.querySelector('button').textContent='Salir de la rueda';msg('Estás dentro. Esperá otra alineación para salir.');}if(mode==='play'&&m==='bars')msg(`Próxima mano: ${expected==='left'?'izquierda':'derecha'}.`);}
function updateMeter(){if(mode!=='play')return;const m=s.mode;const z=zone();
 if(m==='balance')meter('EQUILIBRIO',needle,z,false,`${Math.floor(advance*100)}% del tronco`);
 else if(m==='chimney')meter('FUERZA DE AGARRE',grip,null,true,`${step}/${s.n} apoyos`);
 else if(m==='ramp'&&rampPhase===0)meter('VELOCIDAD',speed,null,true,`${Math.round(speed*100)}%`);
 else meter(m==='charge'?'IMPULSO':m==='wheel'?'ALINEACIÓN DE LA ABERTURA':m==='swing'?'BALANCEO':m==='unstable'?'ESTABILIDAD':m==='logs'?'GIRO DEL TRONCO':m==='ramp'?'ALCANCE DEL BORDE':'RITMO DEL AGARRE',needle,z,false,good()?'AHORA':'ESPERÁ');}
function update(dt){if(root.hidden)return;dt=C(dt,0,.05);elapsed+=dt;bump=Math.max(0,bump-dt*2.4);if(mode==='fall'){if(elapsed>1.2){mode='retry';roll=0;msg('La caída termina el intento, no tu camino. Volvé al último apoyo seguro.','bad');setButtons([['retry','Reintentar obstáculo',()=>preview(i)]],`CAÍDAS: ${falls} · SE CONSERVAN LOS OBSTÁCULOS SUPERADOS`);}return;}if(mode!=='play')return;
 if(Flow.busy())return;runTime+=dt;cool=Math.max(0,cool-dt);if(cool<=0)age+=dt;
 const m=s.mode,assist=Math.min(.45,attempt*.09);
 if(m==='balance'){const steering=(held.has('right')?1:0)-(held.has('left')?1:0);const moving=held.has('forward');const drift=Math.floor(age/3.2)%2===0?1:-1;const disturbance=(drift*1.55+.35*Math.sin(age*4.8+.7))*(moving?1:.36)*(1-assist);bv+=(disturbance+steering*2.4-balance*.35)*dt;bv*=Math.exp(-dt*2.4);balance+=bv*dt;needle=C(.5+balance*.5);roll=balance*.075;if(moving&&Math.abs(balance)<.78)advance=C(advance+dt/7);if(Math.abs(balance)>1.05)fail('El tronco te hizo perder el equilibrio.');else if(advance>=1)win();}
 else if(m==='charge'){if(charged){charge+=dt/(1.4+assist);needle=C(charge);if(charge>1.12)fail('Mantuviste el impulso demasiado tiempo.');}else needle=0;}
 else if(m==='swing'){if(charged){charge+=dt;needle=oscillator(2.35+assist,-Math.PI/2);if(charge>4.9+assist*2)fail('Se agotó tu agarre sobre la esfera.');}else needle=0;}
 else if(m==='chimney'){grip=C(grip-dt*(.24-assist*.22));roll=expected==='left'?-.012:.012;if(grip<=0)fail('Se te agotó la fuerza de agarre.');}
 else if(m==='ramp'&&rampPhase===0){speed=C(speed-dt*.10);if(age>18&&speed<.12)age=0;}
 else{const period=({wheel:2.9,bars:2.15,unstable:1.8,logs:1.65,ramp:1.8})[m]+assist;needle=oscillator(period,-Math.PI/2+step*.47);if(m==='unstable'&&step>0&&age>3.8+assist*4)fail('El pilar cedió mientras esperabas.');if(m==='logs'&&step>0&&age>3.1+assist*4)fail('El tronco siguió girando y perdiste el apoyo.');if(m==='bars'&&age>5.2+assist*4)fail('Tus manos perdieron el agarre.');if(m==='ramp'&&age>2.5+assist*2)fail('Te faltó agarre al llegar al borde.');}
 updateMeter();}
function fit(x,img,W,H,cover,zoom=1,dx=0,dy=0){if(!img?.complete||!img.naturalWidth)return;const scale=(cover?Math.max:Math.min)(W/img.naturalWidth,H/img.naturalHeight)*zoom;const w=img.naturalWidth*scale,h=img.naturalHeight*scale;x.drawImage(img,(W-w)/2+dx,(H-h)/2+dy,w,h);}
function draw(x,dt,t){const W=E.vw,H=E.vh;E.tfScreen();x.save();x.fillStyle='#0b0a0c';x.fillRect(0,0,W,H);const pic=mode==='intro'?pictures[0]:pictures[i+1];const portrait=W/H<.95;const progress=mode==='intro'?0:s.mode==='balance'?advance:s.mode==='ramp'&&rampPhase===0?speed*.5:step/s.n;const z=1.025+Math.min(.075,progress*.075);const fall=mode==='fall'?Math.min(1,elapsed/1.2):0;const motion=mode==='play'?.8:0;const shiftY=bump*11+Math.sin(t*3)*motion*3;
 if(!portrait){fit(x,pic,W,H,true,1.04);x.fillStyle='rgba(5,6,9,.77)';x.fillRect(0,0,W,H);}
 x.save();x.translate(W/2,H/2);x.rotate((mode==='play'?roll:0)+fall*.38);x.translate(-W/2,-H/2+fall*H*.17);if(portrait)fit(x,pic,W,H,true,z+Math.abs(roll)*.8+fall*.25,Math.sin(t*1.3)*motion*2,shiftY);else{const ph=H, pw=Math.min(W*.63,ph*(pic.naturalWidth||941)/(pic.naturalHeight||1672)*z);x.save();x.beginPath();x.rect((W-pw)/2-1,0,pw+2,H);x.clip();fit(x,pic,W,H,false,z,0,shiftY);x.restore();const edge=Math.min(85,pw*.13);const left=(W-pw)/2,right=(W+pw)/2;const f=x.createLinearGradient(left-18,0,left+edge,0);f.addColorStop(0,'#09090c00');f.addColorStop(.17,'#09090cf0');f.addColorStop(1,'#09090c00');x.fillStyle=f;x.fillRect(left-18,0,edge+18,H);const q=x.createLinearGradient(right-edge,0,right+18,0);q.addColorStop(0,'#09090c00');q.addColorStop(.83,'#09090cf0');q.addColorStop(1,'#09090c00');x.fillStyle=q;x.fillRect(right-edge,0,edge+18,H);}x.restore();
 const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(5,5,9,.64)');g.addColorStop(.23,'rgba(5,5,9,.08)');g.addColorStop(.65,'rgba(5,5,9,0)');g.addColorStop(1,'rgba(5,5,9,.47)');x.fillStyle=g;x.fillRect(0,0,W,H);
 if(mode==='play'&&i!==7){x.strokeStyle='rgba(215,221,229,.13)';x.lineWidth=.8;for(let j=0;j<24;j++){let a=((j*197+t*36)%W),b=((j*111+t*155)%H);x.beginPath();x.moveTo(a,b);x.lineTo(a-5,b+15+(j%4)*2);x.stroke()}}
 if(fall||mode==='retry'){x.fillStyle=`rgba(5,7,12,${mode==='retry'?.42:fall*.93})`;x.fillRect(0,0,W,H)}x.restore();}
 const keyMap=e=>({KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:s?.mode==='balance'?'forward':'act',KeyW:'forward',ArrowUp:'forward'})[e.code];
 function kd(e){if(mode!=='play'||e.repeat||e.target?.tagName==='INPUT')return;const id=keyMap(e);if(!id)return;e.preventDefault();if(s.mode==='balance'){if(['left','right','forward'].includes(id))down(id);}else if(s.mode==='charge'||s.mode==='swing'){if(id==='act')down(id);}else if(s.mode==='bars'||s.mode==='chimney'||s.mode==='ramp'&&rampPhase===0){if(id==='left'||id==='right')action(id);}else if(id==='act')action(id);}
 function ku(e){const id=keyMap(e);if(id&&held.has(id)){e.preventDefault();up(id,true);}}
 function leave(){root.hidden=true;releaseAll();mode='intro';UI.acts(null);UI.hideNext();}
 $('gStart').onclick=()=>{if(mode==='intro'&&!Flow.busy())preview(0)};
 window.addEventListener('blur',()=>{if(!root.hidden)releaseAll()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&!root.hidden)releaseAll()});
 E.Scenes[6]={canvas:true,enter,update,draw,kd,ku,leave};
})();
