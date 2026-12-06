/* scene1.js — Basgiath: aproximación, portón y preparación previa al Parapeto. */
const Scene1=(()=>{
const $=s=>document.querySelector(s);
const AR=1672/941;
let stg,on=false,busy=false,state="approach",resizeFn;
function layout(){
 if(!stg)return;
 const vw=innerWidth,vh=innerHeight,portrait=vw<vh;
 let w=Math.max(vw,vh*AR),h=w/AR;
 const z=portrait?Math.max(1.12,Math.min(1.72,vh/(h*.78))):1;
 w*=z;h*=z;
 const left=(vw-w)/2,top=portrait?Math.min(0,(vh-h)*.5):Math.min(0,(vh-h)*.5);
 Object.assign(stg.style,{left:left+"px",top:top+"px",width:w+"px",height:h+"px"});
}
function label(t){const b=$("#begin");if(b)b.querySelector("b").textContent=t}
function approach(){
 if(busy||state!=="approach")return;
 busy=true;state="transition";
 stg.classList.remove("sequence-approach");
 stg.classList.add("sequence-transition");
 label("Acercándonos a Basgiath…");
 Aud.init();Aud.resume();Aud.play("whoosh",.25,.9);Aud.play("step",.15,220);
 setTimeout(()=>{
  stg.classList.remove("sequence-transition");
  stg.classList.add("sequence-gate");
  state="gate";busy=false;label("Abrir las puertas");
  Aud.play("clank");
 },3100);
}
function openDoors(){
 if(busy||state!=="gate")return;
 busy=true;state="opening";
 const sec=$("#s1");
 sec.classList.add("opening");
 stg.classList.remove("sequence-gate");
 stg.classList.add("sequence-opening");
 setTimeout(()=>$("#gateThought").classList.add("visible"),850);
 Aud.resume();Aud.play("gate");setTimeout(()=>Aud.play("roar",.12),700);
 setTimeout(()=>{
  $("#gateThought").classList.remove("visible");
  stg.classList.remove("sequence-opening");
  stg.classList.add("sequence-courtyard");
  sec.classList.remove("opening");
  setTimeout(()=>{
   state="courtyard";busy=false;
   $("#courtyardThought").classList.add("visible");
   label("Prepararme para el Parapeto");
   Aud.play("bell",.6);
  },1450);
 },3900);
}
function begin(){
 if(state==="approach")return approach();
 if(state==="gate")return openDoors();
 if(state==="courtyard"){
  if(busy)return;
  busy=true;Aud.play("step",.35,180);
  Flow.go(2,"fog",()=>{busy=false});
 }
}
function init(){
 stg=$("#stage");
 resizeFn=()=>{if(on)layout()};
 addEventListener("resize",resizeFn);
 $("#begin").addEventListener("click",begin);
}
function enter(){
 on=true;busy=false;state="approach";
 const sec=$("#s1");
 sec.classList.remove("opening");
 stg.className="gate-stage sequence-approach";
 stg.style.transform="";
 $("#gateThought").classList.remove("visible");
 $("#courtyardThought").classList.remove("visible");
 label("Acercarse a Basgiath");
 layout();
}
function leave(){on=false}
return{init,enter,leave,layout,get on(){return on}}})();
