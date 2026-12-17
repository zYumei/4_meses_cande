
import assert from 'node:assert/strict';
import {initial,advance,choose,options,dialogue,center,observe} from './js/trilla-state.mjs';
let results=[];
for(const a of ['still','back','near'])for(const b of ['courage','respect','resolve']){
 const s=initial(),seen=new Set(),bondEvents=[];let waits=0,steps=0,previous=1,firstVoice=null,obs=false;
 while(!s.done&&steps++<12000){
  seen.add(s.phase);
  const opt=options(s);
  if(opt.length){let elapsed=s.elapsed;for(let i=0;i<15;i++){advance(s,.1);assert.equal(s.elapsed,elapsed);}waits++;assert(choose(s,s.phase===3?a:b));assert(!choose(s,s.phase===3?a:b));}
  if(s.phase===4&&s.z<-70&&!obs){assert(observe(s));obs=true;}
  // forward along natural winding route, use strafing to follow it.
  const wanted=center(s.z-.088);
  const right=Math.max(-1,Math.min(1,(wanted-s.x)*5));
  advance(s,.1,{forward:1,right},(x,z)=>Math.abs(x-center(z))<4.0);
  assert(s.phase>=previous);previous=s.phase;
  if(s.events.includes('bond'))bondEvents.push(s.total);
  let [speaker]=dialogue(s);
  if(speaker==='Vaerath'){assert(s.bonded);if(firstVoice===null)firstVoice=s.total;}
  if(!s.bonded)assert.notEqual(speaker,'Vaerath');
 }
 assert(s.done);assert(s.bonded);assert.equal(seen.size,7);assert.equal(bondEvents.length,1);assert.equal(waits,2);assert(obs);assert(firstVoice>=bondEvents[0]);
 results.push({a,b,duration:Math.round(s.total),firstVoice:Math.round(firstVoice),bond:Math.round(bondEvents[0])});
}
const c=initial();assert(!choose(c,'near'));advance(c,.1,{forward:1});assert.equal(c.z,0);
const d=initial();d.phase=2;advance(d,.1,{forward:1},()=>false);assert.equal(d.z,0);
console.log(JSON.stringify(results,null,2));
