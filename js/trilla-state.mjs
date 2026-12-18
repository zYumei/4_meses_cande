import {MOUNT,gatedTime} from './trilla-v45-motion.mjs?v=5300';
export const PHASES=['','El comienzo','El bosque de los dragones','El peligro','Las señales','La aparición','La elección','El vínculo'];
export const center=z=>3.4*Math.sin(-z*.045)+1.4*Math.sin(-z*.101);
export const LOC={danger:{x:5,z:-44},lake:{x:-29,z:-61,rx:17,rz:21},clearing:{x:4,z:-105},clues:{x:3,z:-81}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(s,p)=>Math.hypot(s.x-p.x,s.z-p.z);
const sets={danger:[['still','Este es su territorio. Voy a bajar la mirada y dejar que decida si quiere que me quede.'],['back','No parece estar buscando compañía. Me alejo despacio, sin darle la espalda.'],['near','Ya sabe que estoy acá. Voy a mantenerme firme y hablarle con calma.']],person:[['courage','¿Por qué seguís acá? No me da la impresión de que te hayas detenido a mirar a cualquiera'],['respect','Bueno, si vamos a quedarnos acá mirándonos, alguno de los dos tendrá que romper el silencio. Supongo que me toca a mí.'],['resolve','No voy a pedirte que me elijas. Pero, si decidiste acercarte, no tengo ningún apuro por marcharme.']],trust:[['hand','Extender mi mano lentamente y dejar que él decida si quiere acercarse.'],['wait','Permanecer quieta. No quiero precipitar un encuentro que debe ocurrir por voluntad de ambos.'],['gaze','Sostener su mirada. No voy a intentar tocarlo, pero quiero que sepa que estoy dispuesta a quedarme.']],bond:[['worthy','De todos los cadetes del valle... ¿por qué me elegiste a mí?'],['confidence','Un momento... ¿también podés escuchar lo que estoy pensando?'],['promise','¿Y ahora qué? ¿Se supone que tengo que subir ahí arriba?']]};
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
 if(s.phase===2&&s.visualValidation&&s.solitudeReady&&!s.seen.solo&&s.thoughtUntil<=s.total)thought(s,'solo','Ya no escucho a los demás cadetes. Mejor. Ahora voy a poder prestar atención a lo que ocurre en el bosque.');
 if(s.phase===2&&dist(s,LOC.danger)<16)next(s,3);
 else if(s.phase===4&&dist(s,LOC.clearing)<9&&s.z>=LOC.clearing.z-1)next(s,5);
 if(s.phase===2&&dist(s,LOC.lake)<25)thought(s,'lake','Si fuera un dragón y quisiera que me dejaran en paz, probablemente elegiría un lugar así.');
 if(s.phase===4&&dist(s,LOC.clues)<12)thought(s,'tracks','Estas huellas son mucho más grandes que las que encontré antes.');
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
1:[[0,'Narración','El valle se abre ante los cadetes.'],[2,'Superior','Hasta ahora, cada prueba ha servido para medir aquello de lo que son capaces.'],[10,'Superior','Hoy será diferente. Ningún dragón tiene la obligación de elegirlos, independientemente de sus habilidades o sus victorias.'],[17,'Superior','Observen, manténganse alerta y sepan reconocer cuándo no son bienvenidos. Lo que ocurra en este valle dependerá tanto de ustedes como de las criaturas que lo habitan.'],[23,'Superior','Que comience la Trilla.'],[26,'Cadete','Nos vemos al otro lado, Cande.'],[29,'Otro cadete','Si es que conseguimos salir de acá.'],[31,'Cande','Esta vez no hay una meta marcada. Hay un valle entero por recorrer y algún dragón al que todavía tengo que conocer. Bien. Empecemos.']],
2:[[0,'Cande','Ya no escucho a los demás cadetes. Mejor. Ahora voy a poder prestar atención a lo que ocurre en el bosque.'],[4.5,'','']],
3:[[0,'Narración','Un dragón rojo levanta la cabeza al notar tu presencia.'],[5,'Cande','Despacio. No quiero provocarlo.'],[9,'Narración','El dragón te observa. ¿Qué hacés?'],[26,'Cande','No fue por acá. Voy a seguir buscando.'],[34,'Narración','El dragón vuelve a vigilar el bosque.']],
4:[[0,'Cande','El bosque está demasiado tranquilo. Si hay algún dragón durmiendo cerca, espero que tenga el sueño pesado. No tengo ganas de terminar calcinada.'],[4.5,'','']],
5:[[0,'Narración','El silencio del claro se rompe con una pisada.'],[8,'Narración','Una respiración profunda llega desde la niebla.'],[18,'Cande','Por todos los dioses…'],[25,'Cande','Bueno… creo que los dos sabemos cuál de nosotros debería estar preocupado.'],[42,'Cande','Los otros dragones dejaron bastante claro cuándo querían que me alejara. Vos, en cambio, seguís esperando.']],
6:[[0,'Narración','El enorme dragón verde permanece frente a vos, esperando tu reacción.'],[13,'Narración','Decile lo que sentís.'],[27,'Narración','El dragón baja lentamente el hocico.'],[34,'Narración','Podés sentir el calor de su respiración.'],[44,'Narración','La criatura permanece a tu lado por voluntad propia.']],
7:[[0,'Narración','La elección está hecha. El mundo parece detenerse.'],[6,'Voz desconocida','Al fin.'],[10,'Cande','¿Sos vos? ¿Puedo escucharte?'],[14,'Dragón verde','Escuchá bien, humana. Mi nombre es Vaerath Aer’Khalion, nacido de la línea de Vhaelor y Serakyth, guardián del valle cubierto de niebla y heredero de una estirpe más antigua que tus reinos. Ahora conocés mi nombre porque te he elegido.'],[32,'Vaerath','Podés llamarme Vaerath.'],[36,'Cande','Vaerath…'],[39,'Vaerath','Ahora sos mi jinete. Y cuando actúes, llevarás mi nombre junto al tuyo.'],[45,'Narración','¿Qué le preguntás?'],[74,'Vaerath','Ahora tendrás que aprender a luchar desde el aire, escucharme incluso cuando no puedas verme y mantenerte sobre mi lomo en algo más complicado que un vuelo tranquilo.'],[96,'Cande','¿Tan malo va a ser?'],[106,'Vaerath','Peor. Ahora me corresponde entrenarte a mí.']]
};
const danger={still:['El dragón se acerca ligeramente, olfatea el aire y vuelve a apartarse.','Bueno... supongo que no soy de tu interés. Que tengas un buen día.'],back:['El dragón sigue tus movimientos, pero no intenta detenerte.','Me dejó ir. No hay ningún motivo para insistir.'],near:['El dragón extiende parcialmente las alas y emite un gruñido de advertencia.','Entendido. Mensaje recibido. No voy a discutir con algo que tiene alas más grandes que yo.']};
const reactions={courage:'El dragón inclina la cabeza ligeramente. Por primera vez, su mirada parece expresar algo más que simple curiosidad.',respect:'La criatura se incorpora y extiende parte de sus alas. Parece haberse interesado en la pequeña humana que acaba de romper el silencio.',resolve:'Un gruñido profundo resuena en su pecho. Sin embargo, en vez de alejarte, baja lentamente el cuello hasta quedar frente a vos.',hand:'Extendés la mano derecha y esperás. El dragón acerca la nariz a tu palma por voluntad propia.',wait:'El dragón baja el cuello y aproxima su hocico. Sentís el calor de su respiración.',gaze:'La criatura sostiene tu mirada y finalmente inclina el cuello.'};
const replies={worthy:'Porque supiste observar antes de actuar. Permaneciste frente a mí sin apresurarte a demostrarme de lo que eras capaz. Tengo curiosidad por descubrir hasta dónde podés llegar, humana.',confidence:'Evidentemente. Y tu sorpresa está haciendo que sea bastante difícil no escucharte. Con el tiempo aprenderás a proteger tu mente. Hasta entonces, procuraré sobrevivir al ruido.',promise:'Preferiría no tener que transportarte en una de mis garras. Subí por mi pata delantera. Yo me encargaré de volar; vos procurá no caerte.'};
function choiceText(k,v){return sets[k].find(a=>a[0]===v)?.[1]||'';}
export function dialogue(s){let e=s.elapsed;
 if(s.phase===4&&s.total<s.inspectUntil)return ['Cande','Las garras atravesaron las hojas y dejaron surcos profundos en la tierra. El dragón que pasó por acá debe de ser enorme.'];
 if([2,4].includes(s.phase)&&s.thought&&s.total<s.thoughtUntil)return ['Cande',s.thought];
 if(s.phase===2&&s.visualValidation&&s.solitudeReady!==undefined)return ['',''];
 if(s.phase===3&&s.choice&&e>=9&&e<26)return e<18?['Narración',danger[s.choice][0]]:['Cande',danger[s.choice][1]];
 if(s.phase===6&&s.answer&&e>=13&&e<27)return e<19?['Cande',choiceText('person',s.answer)]:['Narración',reactions[s.answer]];
 if(s.phase===6&&s.trust==='hand'&&e>=42&&e<48&&(!s.visualValidation||s.contactReached))return ['Cande · Pensamiento','Fue él quien decidió acercarse. Podría haberse marchado en cualquier momento. Y, sin embargo, sigue acá, frente a mí.'];
 if(s.phase===6&&s.trust&&e>=34&&e<44)return ['Narración',s.trust==='hand'&&s.visualValidation&&s.contactValid===false?'Extendés la mano derecha y esperás. El dragón mantiene su hocico frente a vos.':reactions[s.trust]];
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
