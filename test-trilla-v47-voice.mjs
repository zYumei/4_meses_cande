import assert from 'node:assert/strict';import fs from 'node:fs';import {initial,advanceVoiced,dialogue,choose,options,observe,LOC} from './js/trilla-state.mjs';import {MOUNT} from './js/trilla-v45-motion.mjs';
const manifest=JSON.parse(fs.readFileSync('assets/private/v461/voices/manifest.json'));const seen=new Set();let max=0;
for(const danger of ['still','back','near'])for(const person of ['courage','respect','resolve'])for(const trust of ['hand','wait','gaze'])for(const bond of ['worthy','confidence','promise']){
 const s=initial();let t=0,active=null,last='',steps=0,replyEnd=null;
 while(!s.done&&steps++<15000){
  const line=dialogue(s).join('|'),busy=active&&t<active.end-1e-8;
  if(!busy&&line!==last){last=line;const v=manifest[line];if(v){seen.add(line);active={key:line,end:t+v.duration,rate:Math.min(1,v.slot/(v.duration+.1))};if(s.phase===7&&s.elapsed>=51&&s.elapsed<MOUNT.replyEnd)replyEnd=active.end;}else active=null;}
  const running=active&&t<active.end-1e-8;
  if(options(s).length&&!running)choose(s,s.phase===3?danger:s.phase===6?(s.elapsed>=34?trust:person):bond);
  // Simulate free exploration walking toward phase triggers, with actual voice gate.
  let input={};if(s.phase===2||s.phase===4){const p=s.phase===2?LOC.danger:LOC.clearing;s.yaw=Math.atan2(p.x-s.x,-(p.z-s.z));input={forward:1,run:true};if(s.phase===4&&!s.inspected&&!running)observe(s);}
  const before=dialogue(s).join('|');advanceVoiced(s,.1,input,()=>true,running?{busy:true,key:active.key,rate:active.rate}:null);t+=.1;
  if(running)assert.equal(dialogue(s).join('|'),before,'line advanced during real audio');
  if(s.phase===7&&s.elapsed>=MOUNT.replyEnd&&replyEnd!==null)assert(t>=replyEnd-.10001,'walk before reply finished');
 }
 assert(s.done,`${danger}/${person}/${trust}/${bond}`);assert(replyEnd!==null);max=Math.max(max,t);
}
console.log(`PASS 81 narrative paths, real MP3 decoded durations, subtitle boundaries, choices and mount gating. ${seen.size}/64 dialogue keys exercised (remaining exploration/contact fallback catalogued separately). Max ${max.toFixed(1)}s simulated.`);
