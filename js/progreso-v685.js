/* Puntos de retorno de la historia, no se guardan datos personales ni estados parciales. */
(()=>{
'use strict';
const KEY='basgiath.progreso.v1', route=[1,12,2,3,4,5,6,13,7,14,15,16,17,18,19,21];
const p=new URLSearchParams(location.search);
const recovery=p.get('recuperar')==='1';
const direct=p.has('escena')&&!recovery;
const checkpoint=n=>n===8?7:n===20?19:route.includes(n)?n:null;
let record=null;
function read(){try{const x=JSON.parse(localStorage.getItem(KEY));return x?.version===1&&route.includes(x.scene)?{version:1,scene:x.scene,completed:x.scene===21&&x.completed===true}:null}catch(_){return null}}
record=read();
function save(n,completed=false){const scene=checkpoint(n);if(direct||scene===null)return false;record={version:1,scene,completed:scene===21&&completed};try{localStorage.setItem(KEY,JSON.stringify(record));return true}catch(_){return false}}
function clear(){record=null;if(!direct)try{localStorage.removeItem(KEY)}catch(_){}}
function start(open){const q=Number(p.get('escena'));if(p.has('escena')&&q&&E.Scenes[q]){if(recovery){try{const u=new URL(location.href);u.searchParams.delete('recuperar');u.searchParams.delete('escena');history.replaceState(null,'',u.href)}catch(_){} }open(q);return;}
 const panel=document.getElementById('resume685');
 if(!record||record.scene===1){open(1);return;}
 const names={12:'Antes del Parapeto',2:'El Parapeto',3:'Los que lograron cruzar',4:'El Cuadrante de Jinetes',5:'El entrenamiento',6:'El Gauntlet',13:'La Presentación',7:'La Trilla',14:'Regreso a Basgiath',15:'Los pasillos',16:'La formación',17:'Manifestación del sello',18:'Dominio de la gravedad',19:'Correspondencia confidencial',21:'Fin del primer año'};
 document.getElementById('resume685Info').textContent=(record.completed?'Historia completada · ':'Último capítulo · ')+(names[record.scene]||'Basgiath');
 panel.hidden=false;document.getElementById('resume685Continue').onclick=()=>{panel.hidden=true;open(record.scene)};
 document.getElementById('resume685New').onclick=()=>{if(!confirm('¿Comenzar de nuevo? Se reemplazará el progreso guardado en este navegador.'))return;clear();panel.hidden=true;open(1)};
}
addEventListener('basgiath:primer-anio-completo',()=>save(21,true));
window.BasgiathProgress=Object.freeze({save,clear,start,direct,checkpoint,read});
})();
