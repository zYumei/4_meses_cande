import {MOUNT,gatedTime} from './trilla-v45-motion.mjs?v=5300';
export const PHASES=['','El comienzo','El bosque de los dragones','El peligro','Las señales','La aparición','La elección','El vínculo'];
export const center=z=>3.4*Math.sin(-z*.045)+1.4*Math.sin(-z*.101);
export const LOC={danger:{x:5,z:-44},lake:{x:-29,z:-61,rx:17,rz:21},clearing:{x:4,z:-105},clues:{x:3,z:-81}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(s,p)=>Math.hypot(s.x-p.x,s.z-p.z);
const sets={danger:[['still','Permanecer inmóvil y bajar lentamente la mirada.'],['back','Retroceder despacio, sin darle la espalda.'],['near','Mantener la posición y hablarle con calma.']],person:[['courage','Si quisieras matarme, ya lo habrías hecho. ¿Qué esperás de mí?'],['respect','Vine buscando un dragón. Aunque no esperaba encontrarme con uno como vos.'],['resolve','No pienso darte la espalda. Si querés que me vaya, vas a tener que hacérmelo saber.']],trust:[['hand','Extender lentamente la mano, sin llegar a tocarlo.'],['wait','Permanecer quieta y dejar que él decida acercarse.'],['gaze','Sostener su mirada y esperar.']],bond:[['worthy','De todos los cadetes del valle... ¿por qué me elegiste a mí?'],['confidence','Un momento... ¿también podés escuchar lo que estoy pensando?'],['promise','¿Y ahora qué? ¿Se supone que tengo que subir ahí arriba?']]};
export function initial(){return {phase:1,elapsed:0,total:0,x:0,z:0,yaw:0,pitch:0,moving:false,choice:null,answer:null,trust:null,bondAnswer:null,bonded:false,done:false,inspected:false,inspectUntil:0,events:[],thought:null,thoughtUntil:0,seen:{}};}
function key(s){return s.phase===3&&s.elapsed>=9&&!s.choice?'danger':s.phase===6&&s.elapsed>=13&&!s.answer?'person':s.phase===6&&s.elapsed>=34&&!s.trust?'trust':s.phase===7&&s.elapsed>=45&&!s.bondAnswer?'bond':null;}
export function options(s){return sets[key(s)]||[];}
export function choose(s,v){const k=key(s);if(!k||!sets[k].some(x=>x[0]===v))return false;s[({danger:'choice',person:'answer',trust:'trust',bond:'bondAnswer'})[k]]=v;return true;}
function next(s,n){s.phase=n;s.elapsed=0;s.moving=false;s.thought=null;s.events.push('phase:'+n);}
export function thought(s,id,line){if(s.seen[id]||![2,4].includes(s.phase))return false;s.seen[id]=true;s.thought=line;s.thoughtUntil=s.total+5;return true;}
export function advance(s,dt,input={},allowed=()=>true){
 if(s.done)return;dt=clamp(dt,0,.1);s.events=[];s.total+=dt;s.moving=false;if(!key(s)){const prev=s.elapsed;s.elapsed=gatedTime(s,dt*clamp(input.dialogueRate??1,.05,1));s.timelineRate=dt>0?(s.elapsed-prev)/dt:1;}else s.timelineRate=0;
 if(s.phase===2||s.phase===4){s.yaw+=input.lookX||0;s.pitch=clamp(s.pitch+(input.lookY||0),-.9,.85);
 let f=clamp(input.forward||0,-1,1),r=clamp(input.right||0,-1,1),n=Math.max(1,Math.hypot(f,r)),speed=input.run?2.45:1.20;
 let dx=(Math.sin(s.yaw)*f+Math.cos(s.yaw)*r)*speed*dt/n,dz=(-Math.cos(s.yaw)*f+Math.sin(s.yaw)*r)*speed*dt/n;
 let nx=clamp(s.x+dx,-69,69),nz=clamp(s.z+dz,-144,30),ox=s.x,oz=s.z;
 if(allowed(nx,nz)){s.x=nx;s.z=nz;}else if(allowed(s.x,nz)){s.z=nz;}else if(allowed(nx,s.z)){s.x=nx;}s.moving=Math.hypot(s.x-ox,s.z-oz)>.0001;
 if(s.phase===2&&s.visualValidation&&s.solitudeReady&&!s.seen.solo&&s.thoughtUntil<=s.total)thought(s,'solo','Supongo que ahora estoy sola.');
 if(s.phase===2&&dist(s,LOC.danger)<16)next(s,3);
 else if(s.phase===4&&dist(s,LOC.clearing)<9&&s.z>=LOC.clearing.z-1)next(s,5);
 if(s.phase===2&&dist(s,LOC.lake)<25)thought(s,'lake','Es increíble que un lugar tan hermoso pueda ser tan peligroso.');
 if(s.phase===4&&dist(s,LOC.clues)<12)thought(s,'tracks','Estas huellas son diferentes a las anteriores.');
 }
 if(s.phase===1&&s.elapsed>=33)next(s,2);
 if(s.phase===3&&s.elapsed>=40&&s.choice)next(s,4);
 if(s.phase===5&&s.elapsed>=50)next(s,6);
 if(s.phase===6&&s.elapsed>=48&&s.answer&&s.trust)next(s,7);
 if(s.phase===7&&!s.bonded&&s.elapsed>=6){s.bonded=true;s.events.push('bond');}
 if(s.phase===7&&s.elapsed>=MOUNT.end&&s.bondAnswer&&(!s.visualValidation||s.flightReady)){s.done=true;s.events.push('done');}
}
export function observe(s){if(canInspect(s)){const first=!s.inspected;s.inspected=true;s.inspectUntil=s.total+(first?5:0);s.inspectVisualUntil=s.total+2;return true;}return false;}
export const canInspect=s=>s.phase===4&&!s.inspected&&s.total>=s.inspectUntil&&s.total>=(s.inspectVisualUntil||0)&&dist(s,LOC.clues)<16;
const lines={
1:[[0,'Narración','El valle se abre ante los cadetes.'],[2,'Superior','Todo lo que han aprendido hasta ahora los ha traído a este momento. Pero ninguna de sus victorias les garantiza un dragón.'],[10,'Superior','No confundan valentía con arrogancia. Estas criaturas no están aquí para servirles.'],[17,'Superior','Observen, manténganse alerta y recuerden que son ellos quienes deciden.'],[23,'Superior','Que comience la Trilla.'],[26,'Cadete','Nos vemos al otro lado, Cande.'],[29,'Otro cadete','Si es que conseguimos salir de acá.'],[31,'Cande','Una prueba más. Solo una más.']],
2:[[0,'Cande','Supongo que ahora estoy sola.'],[4.5,'','']],
3:[[0,'Narración','Un dragón rojo levanta la cabeza al notar tu presencia.'],[5,'Cande','Despacio. No quiero provocarlo.'],[9,'Narración','El dragón te observa. ¿Qué hacés?'],[26,'Cande','No me ha elegido. Será mejor seguir.'],[34,'Narración','El dragón vuelve a vigilar el bosque.']],
4:[[0,'Cande','El bosque está demasiado silencioso.'],[4.5,'','']],
5:[[0,'Narración','El silencio del claro se rompe con una pisada.'],[8,'Narración','Una respiración profunda llega desde la niebla.'],[18,'Cande','Por todos los dioses…'],[25,'Cande','No voy a hacerte daño. Aunque supongo que eso ya lo sabés.'],[42,'Cande','No sos como los demás, ¿verdad?']],
6:[[0,'Narración','El enorme dragón verde permanece frente a vos, esperando tu reacción.'],[13,'Narración','Decile lo que sentís.'],[27,'Narración','El dragón baja lentamente el hocico.'],[34,'Narración','Podés sentir el calor de su respiración.'],[44,'Narración','La criatura permanece a tu lado por voluntad propia.']],
7:[[0,'Narración','La elección está hecha. El mundo parece detenerse.'],[6,'Voz desconocida','Al fin.'],[10,'Cande','¿Sos vos? ¿Puedo escucharte?'],[14,'Dragón verde','Escuchá bien, humana. Mi nombre es Vaerath Aer’Khalion, nacido de la línea de Vhaelor y Serakyth, guardián del valle cubierto de niebla y heredero de una estirpe más antigua que tus reinos. Ahora conocés mi nombre porque te he elegido.'],[32,'Vaerath','Podés llamarme Vaerath.'],[36,'Cande','Vaerath…'],[39,'Vaerath','Recordá bien ese nombre, pequeña humana. Será el que lleves contigo durante el resto de tu vida.'],[45,'Narración','¿Qué le preguntás?'],[74,'Vaerath','Has sobrevivido al Parapeto, al Guantelete y a la Trilla. No confundas eso con haber terminado tu entrenamiento.'],[96,'Cande','¿Tan malo va a ser?'],[106,'Vaerath','Peor. Ahora me corresponde entrenarte a mí.']]
};
const danger={still:['El dragón acerca ligeramente el hocico, olfatea el aire y pierde el interés.','No estoy aquí para desafiarte.'],back:['El dragón sigue tus movimientos con la mirada, pero permite que te alejes.','No todos los riesgos merecen la pena.'],near:['El dragón emite un gruñido de advertencia y extiende parcialmente sus alas.','Entendido. Este es tu territorio.']};
const reactions={courage:'El dragón inclina lentamente la cabeza, sin apartar la mirada de vos.',respect:'La criatura se incorpora ligeramente y extiende parte de sus alas.',resolve:'Un gruñido profundo resuena en su pecho. Finalmente baja el cuello, permitiéndote permanecer frente a él.',hand:'Extendés la mano derecha y esperás. El dragón acerca la nariz a tu palma por voluntad propia.',wait:'El dragón baja el cuello y aproxima su hocico. Sentís el calor de su respiración.',gaze:'La criatura sostiene tu mirada y finalmente inclina el cuello.'};
const replies={worthy:'Porque muchos de ellos confunden el poder con el derecho a poseerlo. Vos permaneciste frente a mí sabiendo que no podías obligarme a nada. Eso llamó mi atención. No me hagas arrepentirme.',confidence:'Evidentemente. Y si todos tus pensamientos son tan ruidosos como los de ahora, tendremos mucho trabajo por delante. Aprenderás a proteger tu mente.',promise:'A menos que pretendas regresar caminando a Basgiath. Sube por mi pata delantera y procura no caerte, humana. Sería una manera bastante ridícula de terminar tu primera Trilla.'};
function choiceText(k,v){return sets[k].find(a=>a[0]===v)?.[1]||'';}
export function dialogue(s){let e=s.elapsed;
 if(s.phase===4&&s.total<s.inspectUntil)return ['Cande','Las marcas atraviesan las hojas y llegan hasta la tierra. ¿Qué criatura habrá pasado por acá?'];
 if([2,4].includes(s.phase)&&s.thought&&s.total<s.thoughtUntil)return ['Cande',s.thought];
 if(s.phase===2&&s.visualValidation&&s.solitudeReady!==undefined)return ['',''];
 if(s.phase===3&&s.choice&&e>=9&&e<26)return e<18?['Narración',danger[s.choice][0]]:['Cande',danger[s.choice][1]];
 if(s.phase===6&&s.answer&&e>=13&&e<27)return e<19?['Cande',choiceText('person',s.answer)]:['Narración',reactions[s.answer]];
 if(s.phase===6&&s.trust==='hand'&&e>=42&&e<48&&(!s.visualValidation||s.contactReached))return ['Cande · Pensamiento','Me tiembla la mano… Después de todo lo que pasé, estoy acá. ¿De verdad me eligió a mí?'];
 if(s.phase===6&&s.trust&&e>=34&&e<44)return ['Narración',s.trust==='hand'&&s.visualValidation&&s.contactValid===false?'Extendés la mano derecha y esperás. Vaerath mantiene su hocico frente a vos.':reactions[s.trust]];
 if(s.phase===7&&s.bondAnswer&&e>=45&&e<MOUNT.dialogue){if(e<51)return ['Cande',choiceText('bond',s.bondAnswer)];if(e<MOUNT.replyEnd)return ['Vaerath',replies[s.bondAnswer]];return ['',''];}
 let result=['',''];for(const [at,who,line] of lines[s.phase])if(e>=at)result=[who,line];
 if(s.phase===7&&!s.bonded&&['Vaerath','Voz desconocida','Dragón verde'].includes(result[0]))return ['Narración','El silencio del claro se hace absoluto.'];return result;
}
export function hint(s){
 if(s.phase!==2&&s.phase!==4)return '';
 if(s.elapsed<(s.phase===2?48:30))return '';
 const p=s.phase===2?LOC.danger:LOC.clearing,angle=Math.atan2(p.x-s.x,-(p.z-s.z)),rel=Math.atan2(Math.sin(angle-s.yaw),Math.cos(angle-s.yaw));
 const side=Math.abs(rel)<.45?'delante':Math.abs(rel)>2.5?'detrás':rel>0?'a tu derecha':'a tu izquierda';
 return s.phase===2?`Escuchás un rugido ${side}.`:`La respiración grave llega de ${side}.`;
}

// Audio clock protects subtitles, choice prompts and all choreography markers.
// The actual clip length determines rate; the final boundary guard covers dynamic thoughts.
export function advanceVoiced(s,dt,input,allowed,timing){
 if(!timing?.busy)return advance(s,dt,input,allowed);
 const before=dialogue(s).join('|');const draft={...s,seen:{...s.seen},events:[]};
 advance(draft,dt,{...input,dialogueRate:timing.rate??1},allowed);
 if(before!==timing.key||dialogue(draft).join('|')!==before||draft.phase!==s.phase||draft.done!==s.done||options(draft).length!==options(s).length){
  // The spoken-line boundary blocks narrative progression, not player input.
  if(s.phase===2||s.phase===4){s.x=draft.x;s.z=draft.z;s.yaw=draft.yaw;s.pitch=draft.pitch;s.moving=draft.moving;}
  else s.moving=false;
  s.total+=clamp(dt,0,.1);s.timelineRate=0;s.events=[];
  if(s.thought&&s.thoughtUntil>s.total-dt)s.thoughtUntil+=dt;if(s.inspectUntil>s.total-dt)s.inspectUntil+=dt;return;
 }
 Object.assign(s,draft);
}
