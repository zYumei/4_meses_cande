import assert from 'node:assert/strict';import fs from 'node:fs';import {initial,advanceVoiced,dialogue,choose,options} from './js/trilla-state.mjs';import {MOUNT} from './js/trilla-v45-motion.mjs';
const manifest=JSON.parse(fs.readFileSync('assets/private/v461/voices/manifest.json'));
// Test the real timeline under clips deliberately longer than their original windows.
for(const bondAnswer of ['worthy','confidence','promise'])for(const trust of ['hand','wait','gaze']){
 const st={...initial(),phase:5,x:4,z:-105};let t=0,voice=null,key='',replyEnd=null,thoughtEnd=null,steps=0,held=0;
 while(!st.done&&steps++<5000){
  const busy=!!voice&&t<voice.end-1e-8;const line=dialogue(st).join('|');
  if(!busy&&line!==key){key=line;if(manifest[key]){const slot=manifest[key].slot;const longer=key.startsWith('Vaerath|')&&st.phase===7&&st.elapsed>=51&&st.elapsed<MOUNT.replyEnd?1.7:key.startsWith('Cande · Pensamiento|')?2:1.3;const duration=slot*longer;voice={key,end:t+duration,rate:Math.min(1,slot/(duration+.10))};if(st.phase===7&&st.elapsed>=51&&st.elapsed<MOUNT.replyEnd)replyEnd=voice.end;if(key.startsWith('Cande · Pensamiento|'))thoughtEnd=voice.end;}else voice=null;}
  const active=!!voice&&t<voice.end-1e-8;
  if(options(st).length&&!active)choose(st,st.phase===6&&st.elapsed>=34?trust:st.phase===7?bondAnswer:options(st)[0][0]);
  const before=st.elapsed,phase=st.phase;
  advanceVoiced(st,.1,{},()=>true,active?{busy:true,key:voice.key,rate:voice.rate}:null);t+=.1;
  if(active&&phase===st.phase&&st.elapsed===before)held++;
  if(st.phase===7&&st.elapsed>=MOUNT.replyEnd&&replyEnd!==null)assert(t>=replyEnd-.10001,'walk before reply ended');
  if(st.phase===7&&thoughtEnd!==null)assert(t>=thoughtEnd-.10001,'thought truncated');
 }
 assert(st.done,`not done: ${trust}/${bondAnswer}`);assert(replyEnd!==null);console.log('PASS long voices',trust,bondAnswer,'seconds',t.toFixed(1),'boundary holds',held);
}
