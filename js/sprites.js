/* sprites.js — Dragones a partir de las ilustraciones aportadas. Cada dragón está separado en capas (cuerpo, ala izquierda, ala derecha y, en Vaerath, cuello+cabeza)
   para que las alas aleteen de verdad (rotación alrededor del hombro) y Vaerath pueda bajar la cabeza. Coordenadas = imagen original 1536x1024. */
const SD=(()=>{
const M=window.DRAGON_META,IM={},SC=.72,{clamp,lerp}=G;
const FACE={verde:-1},FOOT={verde:935,negro:955,dorado:955,azul:955,rojo:955,naranja:955,marron:955},AX=768;
const RATE={verde:3.3,negro:3.0,dorado:5.2,azul:4.1,rojo:3.4,naranja:4.4,marron:3.8};
const SADDLE={verde:[505,438]};
let loaded=0,total=0;
let pendingLoad=null;function load(){if(pendingLoad)return pendingLoad;return pendingLoad=Promise.all(Object.keys(M).flatMap(id=>['body','wl','wr','neck'].filter(p=>M[id][p]).map(p=>new Promise(res=>{total++;const im=new Image();im.onload=im.onerror=()=>{loaded++;res()};im.src='assets/dragones/'+M[id][p].f;IM[id+'_'+p]=im}))))}
function lay(x,id,part,rot,pv,sy){const m=M[id][part],im=IM[id+'_'+part];if(!m||!im||!im.complete||!im.naturalWidth)return;x.save();if(rot||sy){x.translate(pv[0],pv[1]);x.rotate(rot||0);if(sy)x.scale(1,sy);x.translate(-pv[0],-pv[1])}x.drawImage(im,m.x,m.y,m.w,m.h);x.restore()}
/* draw(x,id,o): (px,py)=apoyo de las patas; s=escala; dir=+1 mira a la derecha, -1 a la izquierda.
   o.ph/o.amp = aleteo; o.fold = alas más recogidas (0..1); o.headDrop (0..1) = Vaerath baja la cabeza; o.bob/o.pitch = peso y balanceo; o.rider(x)=dibuja jinete en la silla. */
function draw(x,id,o){if(!pendingLoad)load();const m=M[id];if(!m)return null;const fc=FACE[id]||1,f=(o.dir||1)*fc,s=o.s||1,ay=FOOT[id]||955,t=o.t||0;
 const amp=o.amp==null?.1:o.amp,ph=o.ph||0,fold=o.fold||0,br=o.breath==null?1:o.breath;
 const th=(.1+.3*amp)+.5*amp*Math.sin(ph)-fold*.38,sy=1-.1*Math.max(0,th);
 x.save();x.translate(o.px,o.py+(o.bob||0));if(o.pitch)x.rotate(o.pitch*(o.dir||1));if(o.bank)x.transform(1,0,o.bank*.1,1,0,0);x.scale(f*s,s);x.translate(-AX,-ay);
 if(o.alpha!=null)x.globalAlpha=o.alpha;
 const breathe=1+.006*Math.sin(t*1.3)*br;
 // alas lejanas / traseras
 const wl=th*(id==='verde'?.7:1),wr=th;
 lay(x,id,'wl',-wl,m.pl,sy);if(id!=='verde')lay(x,id,'wr',wr,m.pr,sy);
 x.save();x.translate(AX,ay);x.scale(1,breathe);x.translate(-AX,-ay);lay(x,id,'body');
 if(m.neck){const hd=clamp(o.headDrop||0,0,1);lay(x,id,'neck',-hd*1.1+Math.sin(t*.7)*.012,m.pn,1)}
 x.restore();
 if(id==='verde')lay(x,id,'wr',wr,m.pr,sy);
 let info=null;if(SADDLE[id]){const sd=SADDLE[id];info={saddle:sd};if(o.rider){x.save();x.translate(sd[0],sd[1]);o.rider(x);x.restore()}}
 x.restore();return info}
// vuelo continuo: el aleteo nunca se detiene; el planeo es una fase breve de amplitud reducida (>=.34) y ritmo más lento
function flightState(id,seed){return{id,seed,ph:seed*1.7,amp:1,glide:0}}
function flight(f,dt,t){const rate=RATE[f.id]||4,sd=f.seed,g=Math.sin(t*.29+sd*2.3)*.7+Math.sin(t*.113+sd*5.1)*.5;f.glide+=((g>.55?1:0)-f.glide)*Math.min(1,dt*1.4);
 f.ph+=rate*(1+.2*Math.sin(t*.41+sd))*(1-.68*f.glide)*dt;f.amp=1-.66*f.glide+.06*Math.sin(t*.9+sd);return f}
return{load,draw,flightState,flight,RATE,SADDLE,get ready(){return loaded>=total&&total>0}}})();
