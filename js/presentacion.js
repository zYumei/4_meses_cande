/* v38 — presentation scene. Automatic 30 second real-time first person traversal. */
(()=>{
'use strict';
const $=id=>document.getElementById(id),root=$('presentationUI'),button=$('pWalk'),speaker=$('pSpeaker'),line=$('pLine'),fill=$('pFill'),pct=$('pPercent'),hint=$('pHint');
const cues=[
 [0,'Instructor','Mantengan la fila. Conversen con naturalidad. Los dragones están escuchando.'],
 [4.3,'Cadete de adelante','Cande, ¿vos también sentís que nos están midiendo?'],
 [8.4,'Cadete de atrás','No te ilusiones. No todos merecen que un dragón los elija.'],
 [12.6,'Cande','No vine a convencerte a vos.'],
 [16.4,'Cadete de adelante','Dejalo. Mirá esos dragones… son impresionantes.'],
 [20.6,'Cande','Sigamos. No les demos motivos para desconfiar.'],
 [24.0,'Cadete de atrás','¿Ese dorado? Es diminuto. ¿Quién querría vincularse con él?'],
 [27.0,'Cande','Son ellos los que eligen, no nosotros.']
];
let active=false,token=0,world=null,mode='loading',time=0,last=0,spoken=-1,nextStep=.45,step=0;
function setMode(m,message=''){mode=m;root.dataset.mode=m;button.hidden=m!=='error';button.disabled=m!=='error';button.textContent='Reintentar carga';hint.textContent=message;root.querySelector('.p-dialogue').style.visibility=m==='loading'?'hidden':'visible';}
function hud(){let i=0;while(i+1<cues.length&&time>=cues[i+1][0])i++;if(i!==spoken){spoken=i;speaker.textContent=cues[i][1];line.textContent='«'+cues[i][2]+'»';}let n=Math.min(100,Math.floor(time/30*100));fill.style.width=n+'%';pct.textContent=n+'%';$('pProgress').setAttribute('aria-valuenow',String(n));}
async function load(){
 let stamp=++token;setMode('loading','Preparando el valle tridimensional…');speaker.textContent='';line.textContent='';
 try{
  const mod=await import('./presentacion3d.mjs?v=38');
  const w=await mod.createPresentation(msg=>{if(active&&stamp===token)hint.textContent=msg});
  if(!active||stamp!==token){w.dispose();return;}
  world=w;world.show();time=0;last=performance.now();spoken=-1;nextStep=.45;step=0;setMode('walk','');hud();
 }catch(err){console.error('Presentación 3D',err);if(active&&stamp===token){setMode('error','No se pudo cargar la escena 3D. Revisá la conexión a internet y la compatibilidad WebGL.');speaker.textContent='Presentación';line.textContent='No se pudo iniciar el recorrido.';}}
}
function enter(){active=true;root.hidden=false;UI.hideNext();UI.hideSkip();UI.hideQuote();UI.prompt('');UI.hold('',false);UI.acts(null);Aud.setWind(.12,360);time=0;spoken=-1;fill.style.width='0%';pct.textContent='0%';load();}
function leave(){active=false;++token;root.hidden=true;if(world){world.dispose();world=null;}}
button.addEventListener('click',()=>{if(active&&mode==='error')load()});
document.addEventListener('visibilitychange',()=>{last=performance.now()});
function update(dt){if(!active||!world||mode!=='walk')return;const now=performance.now();let d=Math.max(0,Math.min(.20,(now-last)/1000));last=now;if(document.hidden||Flow.busy())return;
 time=Math.min(30,time+d);world.update(d,time);hud();
 if(time>=nextStep){nextStep+=.49;Aud.play('step',.12,310);}
 if(Math.floor(time/6)>step){step=Math.floor(time/6);Aud.play('growl',.08,350);}
 if(time>=30){setMode('end','PRESENTACIÓN SUPERADA');Aud.play('chime',0);if(!Flow.go(7,'fog'))setMode('end','PRESENTACIÓN SUPERADA');}}
function draw(x){x.setTransform(1,0,0,1,0,0);x.fillStyle='#101817';x.fillRect(0,0,E.W,E.H);if(mode==='end'&&!Flow.busy()&&active)Flow.go(7,'fog');}
E.Scenes[13]={canvas:true,enter,leave,update,draw};
})();
