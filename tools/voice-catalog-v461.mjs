import {initial,dialogue} from '../js/trilla-state.mjs';
import {pacedRealTime} from '../js/trilla-v45-motion.mjs';
const rows=new Map();
const add=(who,line,seconds)=>{if(!who||!line)return;const key=who+'|'+line;const old=rows.get(key);if(!old||seconds<old.seconds)rows.set(key,{who,line,seconds});};
// Enumerate every narrative branch, including both contact outcomes. Use actual
// piecewise clock (not the legacy choreography marker timestamps).
for(let phase=1;phase<=7;phase++)for(const choice of ['still','back','near'])for(const answer of ['courage','respect','resolve'])for(const trust of ['hand','wait','gaze'])for(const bondAnswer of ['worthy','confidence','promise'])for(const contactReached of [false,true]){
 const end=[0,33,4.5,40,4.5,50,48,115][phase];let prev=null,from=0;
 for(let i=0;i<=Math.round(end*20);i++){let e=i/20;const s={...initial(),phase,elapsed:e,total:e,choice:phase===3&&e>=9?choice:null,answer:phase===6&&e>=13?answer:null,trust:phase===6&&e>=34?trust:null,bondAnswer:phase===7&&e>=45?bondAnswer:null,bonded:phase===7&&e>=6,visualValidation:true,contactValid:contactReached,contactReached};const line=i===Math.round(end*20)?['','']:dialogue(s);
  if(!prev||prev.join('|')!==line.join('|')){if(prev)add(prev[0],prev[1],pacedRealTime(phase,e)-pacedRealTime(phase,from));prev=line;from=e;}
 }
}
// Paused choice prompts are not in an already-selected branch. Exploration thoughts are 5s.
for(const [who,line] of [['Narración','El dragón te observa. ¿Qué hacés?'],['Narración','Decile lo que sentís.'],['Narración','Podés sentir el calor de su respiración.'],['Narración','¿Qué le preguntás?'],['Cande','Es increíble que un lugar tan hermoso pueda ser tan peligroso.'],['Cande','Estas huellas son diferentes a las anteriores.'],['Cande','Desde aquí parecen todavía más grandes.'],['Cande','No me ha visto. Será mejor que no llame su atención.'],['Cande','Las marcas atraviesan las hojas y llegan hasta la tierra. ¿Qué criatura habrá pasado por acá?']])add(who,line,5);
console.log(JSON.stringify([...rows.values()],null,2));
