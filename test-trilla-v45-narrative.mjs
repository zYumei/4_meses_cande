import assert from 'node:assert/strict';
import {initial,advance,choose,options,dialogue,observe,canInspect,LOC,thought,PHASES} from './js/trilla-state.mjs';
let durations=[],runs=0;
for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(let k=0;k<3;k++)for(let l=0;l<3;l++){
 let s=initial(),seen=new Set(),waits=0,bonds=0,inspected=false,steps=0;
 while(!s.done&&steps++<15000){
  seen.add(s.phase);const opt=options(s);if(opt.length){const elapsed=s.elapsed;for(let w=0;w<10;w++){advance(s,.1);assert.equal(s.elapsed,elapsed);}let choice=[i,j,k,l][waits++];assert(choose(s,opt[choice][0]));assert(!choose(s,opt[choice][0]));}
  if(canInspect(s)&&!inspected){assert(observe(s));inspected=true;}
  const dest=s.phase===2?LOC.danger:LOC.clearing;
  advance(s,.1,{forward:1,right:Math.max(-1,Math.min(1,(dest.x-s.x)*.5))},()=>true);
  if(s.events.includes('bond'))bonds++;
  const [who,line]=dialogue(s);
  if(!s.bonded){assert(!/vaerath/i.test(who+' '+line));assert(!/vaerath/i.test(PHASES[s.phase]));}
  if(/vaerath|voz desconocida|dragón verde/i.test(who))assert(s.bonded);
  if(line.includes('Vaerath Aer’Khalion')){assert(s.bonded);s.revealed=true;}
  if(who==='Vaerath')assert(s.revealed);
 }
 assert(s.done);assert.equal(seen.size,7);assert.equal(waits,4);assert.equal(bonds,1);assert(inspected);assert(s.bondAnswer);assert(s.revealed);durations.push(s.total);runs++;
}
let s=initial();s.phase=2;for(let i=0;i<100;i++)advance(s,.1,{right:1});assert(s.x>10); // no narrow corridor
let q=initial();q.phase=2;advance(q,.1,{forward:1},()=>false);assert.equal(q.z,0);assert(thought(q,'fly','test'));assert(!thought(q,'fly','test'));
console.log(`PASS ${runs} branches, 7 phases, 4 choices, 1 bond, voice gate, clues, broad movement and collision callback. Simulated duration ${Math.round(Math.min(...durations))}–${Math.round(Math.max(...durations))} s.`);

assert.match(dialogue({...initial(),phase:7,bonded:true,bondAnswer:'promise',elapsed:56})[1],/Sube por mi pata delantera y procura no caerte/);
assert.match(dialogue({...initial(),phase:7,bonded:true,elapsed:108})[1],/Ahora me corresponde entrenarte a mí/);

let inspect=initial();Object.assign(inspect,{phase:4,x:LOC.clues.x,z:LOC.clues.z});
assert(canInspect(inspect));assert(observe(inspect));assert(!canInspect(inspect));assert(!observe(inspect));
assert.match(dialogue(inspect)[1],/marcas atraviesan/);
inspect.total+=6;assert(canInspect(inspect));assert(observe(inspect));
let north=initial();Object.assign(north,{phase:4,x:4,z:-111});advance(north,.1);assert.equal(north.phase,4);
north.z=-105;advance(north,.1);assert.equal(north.phase,5);
console.log('PASS v44.4: inspect button is hidden while the text is visible and can reappear afterward; encounter begins in southern half of glade.');
