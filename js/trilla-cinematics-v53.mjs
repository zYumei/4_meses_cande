import {Quaternion} from 'three';
// One persistent camera owner across automatic phases. Free look owns the pose
// immediately on the first manual frame. Limit angular acceleration as well as speed.
export function cameraFilter53(){
 const last=new Quaternion();let ready=false,speed=0,automatic=false;
 return (target,dt,cinematic,maxRate=2.2)=>{
  if(!ready||!cinematic){last.copy(target);ready=true;automatic=false;speed=0;return target;}
  if(!automatic){speed=0;automatic=true;}
  const step=Math.max(0,Math.min(.1,dt)),angle=last.angleTo(target);
  if(step>0&&angle>1e-6){const wanted=Math.min(maxRate,Math.sqrt(2*8*angle),angle*7);speed+=Math.max(-8*step,Math.min(8*step,wanted-speed));last.rotateTowards(target,Math.min(angle,Math.max(0,speed)*step));}
  else if(angle<1e-6)speed=0;
  target.copy(last);return target;
 };
}
export function openingRole53(previous,voice,e){
 // Narrative markers supply a fallback for silent/missing audio. Never revert to
 // the instructor between cadets, or when Cande speaks to the second cadet.
 if(voice==='Cadete'||voice==='Otro cadete')return voice;
 if(voice==='Cande')return e>=29?'Otro cadete':previous;
 if(voice==='Superior'&&e<26)return 'Superior';
 if(e>=29)return 'Otro cadete';if(e>=26)return 'Cadete';return previous||'Superior';
}
export function profileCollector53(limit=300){
 const recent=[],slow=[],phases=new Map();let cursor=0;
 const push=(a,s,n)=>{a.push(s);if(a.length>n)a.shift();};
 return {add(s){
  if(recent.length<limit)recent.push(s);else{recent[cursor]=s;cursor=(cursor+1)%limit;}
  if(s.ms>40||s.frameIntervalMs>50)push(slow,s,120);
  const key=String(s.phase);let p=phases.get(key);if(!p){p={count:0,values:{},durationHistogram:Array(8).fill(0),frameIntervalHistogram:Array(8).fill(0)};phases.set(key,p);}
  p.count++;for(const [k,v] of Object.entries(s)){if(k==='phase'||k==='elapsed'||typeof v!=='number'||!Number.isFinite(v))continue;const a=p.values[k]||(p.values[k]={sum:0,count:0,max:0});a.sum+=v;a.count++;a.max=Math.max(a.max,v);}
  const idx=v=>[8,16.67,25,33.34,50,75,100].findIndex(x=>v<=x);const bin=v=>{const i=idx(v);return i<0?7:i;};p.durationHistogram[bin(s.ms)]++;if(Number.isFinite(s.frameIntervalMs))p.frameIntervalHistogram[bin(s.frameIntervalMs)]++;
 },export(){return {version:55,units:'ms',note:'frameIntervalMs includes the actual interval between updates; renderMs is CPU wall time, not a GPU timer. Phase statistics cover the full run; recent and slow samples are bounded.',histogramUpperBoundsMs:[8,16.67,25,33.34,50,75,100,'Infinity'],phases:Object.fromEntries([...phases].map(([k,p])=>[k,{count:p.count,metrics:Object.fromEntries(Object.entries(p.values).map(([n,a])=>[n,{mean:a.sum/a.count,max:a.max,count:a.count}])),durationHistogram:p.durationHistogram.slice(),frameIntervalHistogram:p.frameIntervalHistogram.slice()}])),recent:recent.slice(cursor).concat(recent.slice(0,cursor)),slow:slow.slice()};}};
}
