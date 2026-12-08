/* v37 — Presentación, recorrido en primera persona por fotografía reproyectada.
   Distancia continua, flujo óptico bidireccional y profundidad aproximada.
   No se altera el motor del Parapeto ni la escena original de la Trilla. */
(()=>{
'use strict';
const $=id=>document.getElementById(id),root=$('presentationUI'),button=$('pWalk'),speaker=$('pSpeaker'),line=$('pLine'),fill=$('pFill'),pct=$('pPercent'),hint=$('pHint');
const N=5,BASE='assets/presentacion/',LENGTH=88,SPEED=1.45;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),smooth=(a,b,x)=>{let u=clamp((x-a)/(b-a));return u*u*(3-2*u)};
const shots=Array.from({length:N},(_,i)=>({url:BASE+`tramo-${i+1}.webp`,img:null}));
const fields=Array.from({length:N-1},(_,i)=>({f:BASE+`flujo-${i+1}-f.png`,b:BASE+`flujo-${i+1}-b.png`,fi:null,bi:null}));
const dialogue=[
 [0,'Instructor','Mantengan la fila. Caminen y conversen con naturalidad. Los dragones están escuchando.'],
 [5,'Cande · pensamiento','Desde el Guantelete me tiemblan las piernas. Ahora entiendo lo pequeños que somos frente a ellos.'],
 [10,'Cadete de adelante','Cande, ¿vos también sentís que nos están midiendo?'],
 [15,'Cande','Sí. Pero si llegamos hasta acá, por algo será. Sigamos.'],
 [20,'Cadete de atrás','No te ilusiones. Superar una prueba no significa que algún dragón vaya a elegirte.'],
 [25,'Cande','No vine a convencerte a vos.'],
 [30,'Cadete de adelante','Dejalo. Mirá el tamaño de ese verde… no creo que le guste que alguien se haga el valiente.'],
 [36,'Cande · pensamiento','Cada respiración pesa en el aire. Sus ojos recorren la fila como si pudieran leer lo que pensamos.'],
 [42,'Cadete de atrás','Apuesto a que los más débiles ni siquiera llegarán a la Trilla.'],
 [47,'Cande','La fuerza no es lo único que importa. Y no hace falta humillar a nadie para demostrarla.'],
 [53,'Cadete de adelante','¿Viste esos azules? Son impresionantes. Me alegra que estés acá.'],
 [59,'Cande','A mí también. Ojalá podamos volver de la Trilla.'],
 [65,'Cadete de atrás','¿Eso es un dragón dorado? Es diminuto. ¿Quién querría vincularse con algo así?'],
 [71,'Cande','No sabemos de lo que es capaz. Además, son ellos los que eligen, no nosotros.'],
 [77,'Cande · pensamiento','No necesito fingir que no tengo miedo. Necesito seguir avanzando.'],
 [83,'Instructor','Continúen hasta el final de la fila. La Presentación ha terminado para quienes lleguen al otro lado.'],
 [88,'Cande · pensamiento','Sobreviví a la Presentación. En dos días, la Trilla. Todavía no sé si alguien me elegirá, pero voy a dar lo mejor de mí.']
];
let heldGesture=false,active=false,mode='loading',dist=0,velocity=0,walkPhase=0,stepDistance=0,ambient=0,dialogueIndex=-1,ptr=null,keys=new Set(),loaded=false,loadPromise=null,render=null,frameTime=0,progressMark=-1,breath=0;
function getImage(url){return new Promise(resolve=>{const im=new Image();im.decoding='async';im.onload=()=>resolve(im);im.onerror=()=>{console.warn('Presentación: recurso no disponible',url);resolve(null)};im.src=url;});}
function preload(){if(loadPromise)return loadPromise;loadPromise=Promise.all(shots.map(async s=>s.img=await getImage(s.url)).concat(fields.map(async f=>{[f.fi,f.bi]=await Promise.all([getImage(f.f),getImage(f.b)])}))).then(()=>{loaded=shots.every(s=>s.img);return loaded});return loadPromise;}
function say(i){if(i===dialogueIndex)return;dialogueIndex=i;speaker.textContent=dialogue[i][1];line.textContent='«'+dialogue[i][2]+'»';root.dataset.speaker=dialogue[i][1].includes('pensamiento')?'thought':'speech';}
function hud(){let n=Math.floor(dist/LENGTH*100);if(n!==progressMark){progressMark=n;fill.style.width=n+'%';pct.textContent=n+'%';$('pProgress').setAttribute('aria-valuenow',n)}let i=dialogueIndex;while(i+1<dialogue.length&&dist>=dialogue[i+1][0])i++;if(i>=0)say(i);}
function setMode(m){mode=m;root.dataset.mode=m;button.disabled=m==='loading'||m==='transition';button.textContent=m==='loading'?'Preparando el campo de vuelo…':m==='walk'?'▲  Mantener para avanzar':m==='end'?'Continuar hacia la Trilla':m==='error'?'Reintentar carga':'Continuando…';hint.textContent=m==='walk'?'SOLTÁ PARA DETENERTE · W / ESPACIO EN PC':m==='end'?'PRESENTACIÓN SUPERADA · DOS DÍAS HASTA LA TRILLA':m==='error'?'No se pudieron cargar todos los fondos.':m==='loading'?'Cargando el recorrido…':'';}
function stop(){ptr=null;keys.clear();button.classList.remove('pressed');}
function moving(){return active&&mode==='walk'&&!Flow.busy()&&(ptr!==null||keys.size>0)}
function enter(){heldGesture=false;active=true;root.hidden=false;dist=velocity=walkPhase=stepDistance=ambient=frameTime=breath=0;dialogueIndex=progressMark=-1;stop();UI.hideNext();UI.hideSkip();UI.hideQuote();UI.prompt('');UI.hold('',false);UI.acts(null);E.cam.z=1;E.cam.shx=E.cam.shy=0;Aud.setWind(.18,360);setMode('loading');hud();preload().then(ok=>{if(!active)return;if(!ok){setMode('error');return;}if(!render)render=makeRenderer();if(!render){getFrame(0);getFrame(1);getFrame(2);}setMode('walk');});}
function leave(){active=false;root.hidden=true;stop();velocity=0;setMode('loading');}
function end(){stop();velocity=0;dist=LENGTH;hud();setMode('end');Aud.play('chime',0);}
function advanceScene(){if(mode==='end'&&!Flow.busy()){setMode('transition');if(!Flow.go(7,'fog'))setMode('end')}else if(mode==='error'){loadPromise=null;setMode('loading');preload().then(ok=>{if(!active)return;if(ok){if(!render)render=makeRenderer();setMode('walk')}else setMode('error')})}}
button.addEventListener('pointerdown',e=>{if(mode==='end'||mode==='error'){heldGesture=false;return;}if(!active||mode!=='walk'||button.disabled||Flow.busy()||e.button!==0||ptr!==null)return;e.preventDefault();heldGesture=true;ptr=e.pointerId;try{button.setPointerCapture(e.pointerId)}catch(_){}button.classList.add('pressed')});
function release(e){if(ptr===e.pointerId){ptr=null;button.classList.toggle('pressed',keys.size>0)}}
['pointerup','pointercancel','lostpointercapture'].forEach(n=>button.addEventListener(n,release));
button.addEventListener('click',()=>{if(heldGesture){heldGesture=false;return;}if(active)advanceScene()});button.addEventListener('contextmenu',e=>e.preventDefault());
const validKey=e=>['KeyW','Space','ArrowUp'].includes(e.code)&&!['INPUT','TEXTAREA','SELECT'].includes(e.target?.tagName)&&!(e.target?.tagName==='BUTTON'&&e.target!==button);
function kd(e){if(!active||!validKey(e))return;if(mode==='walk'){e.preventDefault();if(!Flow.busy()){keys.add(e.code);button.classList.add('pressed')}}else if(mode==='end'){e.preventDefault();heldGesture=false;advanceScene()}}
function ku(e){if(keys.has(e.code)){e.preventDefault();keys.delete(e.code);button.classList.toggle('pressed',ptr!==null||keys.size>0)}}
addEventListener('blur',stop);document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
function update(dt){if(!active)return;dt=clamp(dt,0,.05);ambient+=dt;frameTime+=dt;const go=moving();velocity+=( (go?1:0)-velocity)*(1-Math.exp(-dt*9));if(!go&&velocity<.015)velocity=0;if(mode!=='walk')return;
 if(go){let delta=SPEED*dt*velocity;dist=Math.min(LENGTH,dist+delta);walkPhase+=delta*7.1;stepDistance+=delta;if(stepDistance>=.80){stepDistance%=.80;Aud.play('step',.16,320)}hud();if(dist>=LENGTH){end();return;}}
 // Los dragones respiran aun si Cande deja de caminar. Los efectos no dependen del framerate.
 breath+=dt;if(breath>8.5){breath=0;Aud.play('growl',.075+(Math.sin(ambient*.3)+1)*.022)}
}
// Posiciones clave: avance real en el espacio narrativo, no temporizador de diapositivas.
// Una transición interpola el flujo en ambas direcciones solo cuando se camina.
const anchors=[0,21,43,64,88];
function view(){let i=0;while(i<N-2&&dist>=anchors[i+1])i++;const u=clamp((dist-anchors[i])/(anchors[i+1]-anchors[i]));const blend=smooth(.78,.98,u);return {i,u,blend,aZoom:.016+.095*u,bZoom:.016-.032*(1-u),bob:Math.sin(walkPhase)*.0037*velocity,sway:Math.sin(walkPhase*.5)*.0031*velocity};}
function fit(x,im,W,H,zoom,dy,dx){if(!im)return;let scale=Math.max(W/im.width,H/im.height)*(1.045+zoom),w=im.width*scale,h=im.height*scale;const sy=H>W?0:h*.13;const px=clamp((W-w)/2+dx*W,W-w,0),py=clamp((H-h)/2+sy+dy*H,H-h,0);x.drawImage(im,px,py,w,h)}
// 49 fotogramas de perspectiva precalculados: también hay paralaje sin WebGL.
// Ventana de caché pequeña para no decodificar cientos de MB en Android.
const frameCache=new Map();
function getFrame(i){i=clamp(i,0,48);if(frameCache.has(i))return frameCache.get(i);const rec={img:null};frameCache.set(i,rec);getImage(BASE+'frames/'+String(i).padStart(2,'0')+'.webp').then(im=>{if(im)rec.img=im;else if(frameCache.get(i)===rec)frameCache.delete(i)});return rec;}
function fallback(x,W,H,v){const f=v.i*12+v.u*12,i=Math.floor(f),j=Math.min(48,i+1),m=f-i;
 for(let k=Math.max(0,i-1);k<=Math.min(48,i+5);k++)getFrame(k);
 for(const k of frameCache.keys())if(k<i-2||k>i+6)frameCache.delete(k);
 const a=getFrame(i).img,b=getFrame(j).img;
 if(a||b){root.dataset.renderer='frames';fit(x,a||b,W,H,0,v.bob,v.sway);if(a&&b&&m>0){x.globalAlpha=m;fit(x,b,W,H,0,v.bob,v.sway);x.globalAlpha=1;}return;}
 fit(x,shots[v.i].img,W,H,v.aZoom,v.bob,v.sway);if(v.blend>0){x.globalAlpha=v.blend;fit(x,shots[v.i+1].img,W,H,v.bZoom,v.bob,v.sway);x.globalAlpha=1}
}
function makeRenderer(){
 const c=document.createElement('canvas');let gl;try{gl=c.getContext('webgl',{alpha:false,antialias:false,depth:false,preserveDrawingBuffer:true,powerPreference:'low-power'})}catch(_){}if(!gl)return null;
 const vs=`attribute vec2 pos;void main(){gl_Position=vec4(pos,0.,1.);}`;
 const fs=`precision mediump float;
 uniform sampler2D imageA,imageB,flowA,flowB; uniform vec2 resolution;uniform float mixT,zoomA,zoomB,bob,sway,time,flowReady;
 vec2 motion(vec2 uv,float z){
   // Perspectiva: mayor paralaje en terreno y dragones cercanos; cielo distante estable.
   float ground=smoothstep(.43,.95,uv.y);float side=smoothstep(.12,.47,abs(uv.x-.5));
   float nearD=clamp(.11+ground*.85+side*smoothstep(.18,.40,uv.y)*.42,0.,1.);
   vec2 focal=vec2(.57,.39);uv=focal+(uv-focal)/(1.+z*(.25+nearD*1.25));
   // Respiración sutil de los flancos, ondulación del paso y del tejido de los cadetes.
   float dragon=side*smoothstep(.12,.24,uv.y)*(1.-smoothstep(.46,.56,uv.y));
   uv.y+=sin(time*.76+uv.x*6.)*.0017*dragon;
   float cloth=smoothstep(.46,.75,uv.y)*(1.-smoothstep(.21,.42,abs(uv.x-.30)));
   uv.x+=sin(time*1.22+uv.y*8.)*.0010*cloth;
   uv+=vec2(sway,bob)*(.20+nearD*.8);return uv;
 }
 void main(){vec2 uv=vec2(gl_FragCoord.x/resolution.x,1.-gl_FragCoord.y/resolution.y);float ar=resolution.x/resolution.y,src=941./1672.;vec2 crop=ar>src?vec2(1.,src/ar):vec2(ar/src,1.);uv=(uv-.5)*crop/1.055+.5;
   // El escritorio conserva los dragones y las cabezas, evitando estirar la imagen vertical.
   if(ar>1.)uv.y-=.13;
   vec2 a=motion(uv,zoomA),b=motion(uv,zoomB);vec3 fa=texture2D(flowA,clamp(a,0.,1.)).rgb,fb=texture2D(flowB,clamp(b,0.,1.)).rgb;
   vec2 f=(fa.rg-.5)*.5*fa.b*flowReady, g=(fb.rg-.5)*.5*fb.b*flowReady;
   a-=f*mixT*.80;b-=g*(1.-mixT)*.80;
   vec3 ca=texture2D(imageA,clamp(a,0.,1.)).rgb,cb=texture2D(imageB,clamp(b,0.,1.)).rgb;
   gl_FragColor=vec4(mix(ca,cb,mixT),1.);
 }`;
 function compile(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
 try{const p=gl.createProgram();gl.attachShader(p,compile(gl.VERTEX_SHADER,vs));gl.attachShader(p,compile(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.useProgram(p);const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);let loc=gl.getAttribLocation(p,'pos');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
 const un={};['imageA','imageB','flowA','flowB','resolution','mixT','zoomA','zoomB','bob','sway','time','flowReady'].forEach(k=>un[k]=gl.getUniformLocation(p,k));
 const tex=Array.from({length:4},()=>{let t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t});['imageA','imageB','flowA','flowB'].forEach((k,i)=>gl.uniform1i(un[k],i));let index=-1;
 function upload(i,im){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex[i]);if(im)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([128,128,0,255]));}
 c.addEventListener('webglcontextlost',e=>{e.preventDefault();render=null;root.dataset.renderer='canvas'});
 return (W,H,v)=>{if(gl.isContextLost())return null;const s=Math.min(1,1600/Math.max(W,H)),rw=Math.max(1,Math.round(W*s)),rh=Math.max(1,Math.round(H*s));if(c.width!==rw||c.height!==rh){c.width=rw;c.height=rh;gl.viewport(0,0,rw,rh)}if(index!==v.i){index=v.i;upload(0,shots[index].img);upload(1,shots[index+1].img);upload(2,fields[index].fi);upload(3,fields[index].bi);}gl.uniform2f(un.resolution,rw,rh);for(const [k,val] of Object.entries({mixT:v.blend,zoomA:v.aZoom,zoomB:v.bZoom,bob:v.bob,sway:v.sway,time:ambient,flowReady:fields[index].fi&&fields[index].bi?1:0}))gl.uniform1f(un[k],val);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);return c};
 }catch(err){console.warn('Presentación: render alternativo 2D',err);return null;}
}
function draw(x){const W=E.W,H=E.H;x.setTransform(1,0,0,1,0,0);x.fillStyle='#161715';x.fillRect(0,0,W,H);if(!shots[0].img)return;const v=view();let frame=null;if(render){try{frame=render(W,H,v)}catch(err){console.warn('Presentación: render alternativo',err);render=null;}}
 if(frame){root.dataset.renderer='webgl';x.drawImage(frame,0,0,W,H)}else{root.dataset.renderer='canvas';fallback(x,W,H,v)}
 // Polvo atmosférico discreto; no lluvia ni cambio de clima.
 x.save();for(let j=0;j<19;j++){const f=(j*.618033+ambient*.012)%1,px=(j*.347+ambient*.005)%1*W,py=H*(.54+f*.43);x.fillStyle=`rgba(239,211,159,${.035+.07*Math.sin(f*Math.PI)})`;x.beginPath();x.arc(px,py,Math.max(.6,W*.0009),0,Math.PI*2);x.fill()}x.restore();
}
E.Scenes[13]={canvas:true,enter,leave,update,draw,kd,ku};
// La precarga empieza durante el Guantelete, sin bloquear su carga ni sus controles.
const warm=()=>{if(Flow.cur()===6)preload()};document.addEventListener('pointerup',warm,{passive:true});
})();
