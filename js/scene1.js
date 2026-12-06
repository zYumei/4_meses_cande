/* scene1.js — Llegada a Basgiath y pausa de lectura antes del Parapeto. */
const Scene1=(()=>{
const $=s=>document.querySelector(s);
const AR=1672/941;
let stg,on=false,busy=false,state='approach',resizeFn;
function layout(){
 if(!stg)return;
 const vw=innerWidth,vh=innerHeight,portrait=vw<vh;
 // En el patio usamos una composición vertical dedicada en móvil; así no se recortan
 // las familias de los extremos de la panorámica horizontal.
 if(portrait&&state==='courtyard'){
  Object.assign(stg.style,{left:'0px',top:'0px',width:vw+'px',height:vh+'px'});
  return;
 }
 let w=Math.max(vw,vh*AR),h=w/AR;
 const z=portrait?Math.max(1.12,Math.min(1.72,vh/(h*.78))):1;
 w*=z;h*=z;
 const left=(vw-w)/2,top=Math.min(0,(vh-h)*.5);
 Object.assign(stg.style,{left:left+'px',top:top+'px',width:w+'px',height:h+'px'});
}
function label(t){const b=$('#begin');if(b)b.querySelector('b').textContent=t}
function approach(){
 if(busy||state!=='approach')return;
 busy=true;state='transition';
 stg.classList.remove('sequence-approach');stg.classList.add('sequence-transition');
 label('Acercándonos a Basgiath…');
 Aud.init();Aud.resume();Aud.play('whoosh',.3,.9);
 setTimeout(()=>Aud.play('step',.18,220),1900);
 // El zoom largo termina al mismo tiempo que la imagen cercana ocupa el encuadre.
 setTimeout(()=>{
  stg.classList.remove('sequence-transition');stg.classList.add('sequence-gate');
  state='gate';busy=false;label('Abrir las puertas');Aud.play('clank');
 },5500);
}
function openDoors(){
 if(busy||state!=='gate')return;
 busy=true;state='opening';
 const sec=$('#s1');sec.classList.add('opening');
 stg.classList.remove('sequence-gate');stg.classList.add('sequence-opening');
 setTimeout(()=>$('#gateThought').classList.add('visible'),900);
 Aud.resume();Aud.play('gate');setTimeout(()=>Aud.play('roar',.12),700);
 setTimeout(()=>{
  $('#gateThought').classList.remove('visible');
  stg.classList.remove('sequence-opening');stg.classList.add('sequence-courtyard');
  sec.classList.remove('opening');sec.classList.add('courtyard-mode');
  state='courtyard';layout();
  const panel=$('#courtyardPanel');panel.hidden=false;
  requestAnimationFrame(()=>panel.classList.add('visible'));
  busy=false;label('');Aud.play('bell',.5);
 },3900);
}
function askReadConfirmation(){
 if(state!=='courtyard'||busy)return;
 $('#readDialog').hidden=false;
 requestAnimationFrame(()=>$('#readDialog').classList.add('visible'));
 $('#readStay').focus();
}
function closeReadConfirmation(){
 const dialog=$('#readDialog');dialog.classList.remove('visible');
 setTimeout(()=>{dialog.hidden=true;$('#readConfirm').focus()},220);
}
function confirmRead(){
 if(state!=='courtyard'||busy)return;
 busy=true;$('#readDialog').classList.remove('visible');$('#readDialog').hidden=true;
 Aud.play('step',.35,180);
 Flow.go(2,'fog',()=>{busy=false});
}
function begin(){
 if(state==='approach')return approach();
 if(state==='gate')return openDoors();
 // No se avanza desde el patio con un clic accidental: requiere dos confirmaciones.
}
function init(){
 stg=$('#stage');resizeFn=()=>{if(on)layout()};addEventListener('resize',resizeFn);
 $('#begin').addEventListener('click',begin);
 $('#readConfirm').addEventListener('click',askReadConfirmation);
 $('#readStay').addEventListener('click',closeReadConfirmation);
 $('#readGo').addEventListener('click',confirmRead);
 $('#readDialog').addEventListener('click',e=>{if(e.target===$('#readDialog'))closeReadConfirmation()});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#readDialog').hidden)closeReadConfirmation()});
}
function enter(){
 on=true;busy=false;state='approach';const sec=$('#s1');
 sec.classList.remove('opening','courtyard-mode');
 stg.className='gate-stage sequence-approach';stg.style.transform='';
 $('#gateThought').classList.remove('visible');$('#courtyardThought').classList.remove('visible');
 const panel=$('#courtyardPanel');panel.classList.remove('visible');panel.hidden=true;
 const dialog=$('#readDialog');dialog.classList.remove('visible');dialog.hidden=true;
 label('Acercarse a Basgiath');layout();
}
function leave(){on=false}
return{init,enter,leave,layout,get on(){return on}}})();
