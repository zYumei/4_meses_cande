/* v42.4 — recorrido automático de 70 segundos y conversaciones originales pausadas. */
(()=>{
'use strict';
const $=id=>document.getElementById(id),root=$('presentationUI'),button=$('pWalk'),speaker=$('pSpeaker'),line=$('pLine'),fill=$('pFill'),pct=$('pPercent'),hint=$('pHint');
const DURATION=70;
const cues=[
  [
    0,
    "Jefa de escuadrón",
    "Mantengan la formación y dejen espacio entre ustedes. Los dragones están observando tanto sus movimientos como sus palabras."
  ],
  [
    6.9,
    "Cadete de adelante",
    "Desde el aula parecían mucho menos intimidantes. De cerca, lo único que consigo mirar son sus dientes."
  ],
  [
    12.8,
    "Cande",
    "Entonces mirá por dónde pisás. No creo que les guste demasiado que tropieces encima de ellos."
  ],
  [
    18.4,
    "Otra cadete",
    "Mi hermano decía que podía reconocer un dragón escuchando el sonido de sus alas."
  ],
  [
    24.0,
    "Cadete de adelante",
    "Qué considerado. ¿También te explicó qué hacer si uno decide que le molestás?"
  ],
  [
    29.4,
    "Cadete de atrás",
    "¿Ahora estás dando consejos? Haber llegado hasta acá no significa que sepas tratar con un dragón."
  ],
  [
    35.5,
    "Otra cadete",
    "Dale, dejala. Estamos todos en la misma situación."
  ],
  [
    41.0,
    "Cande",
    "Tenés razón en algo: ninguno de nosotros sabe qué va a pasar. Pero discutir en medio de todos estos dragones no parece una gran estrategia."
  ],
  [
    47.0,
    "Cadete de adelante",
    "Bajá la voz. Ese marrón está demasiado cerca como para no escucharnos."
  ],
  [
    52.3,
    "Cadete de atrás",
    "¿Ven ese dorado al fondo? Apenas podría llevar a un jinete."
  ],
  [
    57.5,
    "Otra cadete",
    "Nunca había visto una cola así. Parece hecha de plumas."
  ],
  [
    62.2,
    "Cande",
    "Si el tamaño fuera lo único que importa, ninguno de nosotros tendría mucho que ofrecerles."
  ],
  [
    67.7,
    "Cadete de adelante",
    "Sigamos. Ya casi llegamos."
  ]
];
let loadingWatch=0,active=false,token=0,world=null,mode='loading',time=0,last=0,spoken=-1,nextStep=.45,step=0,voiceHoldAt=0;
function setMode(m,message=''){mode=m;root.dataset.mode=m;button.hidden=m!=='error';button.disabled=m!=='error';button.textContent='Reintentar carga';hint.textContent=message;root.querySelector('.p-dialogue').style.visibility=m==='loading'?'hidden':'visible';}
function hud(){let i=0;while(i+1<cues.length&&time>=cues[i+1][0])i++;if(i!==spoken){spoken=i;Voces68.at("presentacion",i);speaker.textContent=cues[i][1];line.textContent='«'+cues[i][2]+'»';line.animate?.([{opacity:.28,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}],{duration:220,easing:'ease-out'});}let n=Math.min(100,Math.floor(time/DURATION*100));fill.style.width=n+'%';pct.textContent=n+'%';$('pProgress').setAttribute('aria-valuenow',String(n));}
async function load(){
 let stamp=++token;clearTimeout(loadingWatch);const arm=()=>{clearTimeout(loadingWatch);loadingWatch=setTimeout(()=>{if(active&&stamp===token){++token;const err=new Error('No llegaron recursos nuevos en 90 segundos.');setMode('error','La carga del valle se interrumpió. Reintentá la escena.');window.BasgiathCompat?.error('La Presentación no terminó de cargar',err,13)}},90000)};arm();setMode('loading','Preparando el valle tridimensional…');speaker.textContent='';line.textContent='';
 try{
  const mod=await import('./presentacion3d.mjs?v=6850');
  const w=await mod.createPresentation(msg=>{if(active&&stamp===token){hint.textContent=msg;arm()}});
  if(!active||stamp!==token){w.dispose();return;}clearTimeout(loadingWatch);
  world=w;world.show();time=0;last=performance.now();spoken=-1;nextStep=.45;step=0;setMode('walk','');voiceHoldAt=0;hud();
 }catch(err){console.error('Presentación 3D',err);if(active&&stamp===token){if(world){try{world.dispose()}catch(cleanupErr){console.warn(cleanupErr)}world=null;}const detail=err instanceof Error?err.name+': '+err.message:String(err);setMode('error','Error 3D: '+detail.slice(0,320));speaker.textContent='Presentación';line.textContent='No se pudo iniciar el recorrido.';window.BasgiathCompat?.error('No se pudo cargar la Presentación',err,13);}}finally{if(stamp===token)clearTimeout(loadingWatch)}
}
function enter(){active=true;root.hidden=false;UI.hideNext();UI.hideSkip();UI.hideQuote();UI.prompt('');UI.hold('',false);UI.acts(null);Aud.setWind(.12,360);time=0;spoken=-1;fill.style.width='0%';pct.textContent='0%';load();}
function leave(){active=false;++token;clearTimeout(loadingWatch);root.hidden=true;if(world){world.dispose();world=null;}}
addEventListener('basgiath-3d-lost',e=>{if(active&&e.detail==='presentacion'){setMode('error','Se perdió el contexto gráfico. Reintentá en modo compatible.');window.BasgiathCompat?.error('Se perdió el contexto 3D',null,13);}});
button.addEventListener('click',()=>{if(active&&mode==='error')window.BasgiathCompat?.retry(false)});
document.addEventListener('visibilitychange',()=>{last=performance.now()});
function update(dt){if(!active||!world||mode!=='walk')return;const now=performance.now();let d=Math.max(0,Math.min(.20,(now-last)/1000));last=now;if(document.hidden||Flow.busy())return;
 const boundary=cues[spoken+1]?.[0]??DURATION;
 const approaching=time+d>=boundary;
 if(approaching&&Voces68.current&&!voiceHoldAt)voiceHoldAt=now;
 const hold=approaching&&!!Voces68.current&&(Voces68.playing||now-voiceHoldAt<8000);
 if(!hold)voiceHoldAt=0;
 const elapsed=hold?Math.max(0,Math.min(d,boundary-time-.001)):d;
 time=Math.min(DURATION,time+elapsed);world.update(elapsed,time);hud();
 if(time>=nextStep){nextStep+=.57;Aud.play('step',.12,310);}
 if(Math.floor(time/11)>step){step=Math.floor(time/11);Aud.play('growl',.08,350);}
 if(time>=DURATION){setMode('end','PRESENTACIÓN SUPERADA');Aud.play('chime',0);if(!Flow.go(7,'fog'))setMode('end','PRESENTACIÓN SUPERADA');}}
function draw(x){x.setTransform(1,0,0,1,0,0);x.fillStyle='#101817';x.fillRect(0,0,E.W,E.H);if(mode==='end'&&!Flow.busy()&&active)Flow.go(7,'fog');}
E.Scenes[13]={canvas:true,enter,leave,update,draw};
})();
