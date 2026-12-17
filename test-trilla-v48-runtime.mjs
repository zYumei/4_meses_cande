import fs from 'node:fs';import * as T from 'three';import assert from 'node:assert/strict';import {createTrilla} from './js/trilla3d.mjs';import {initial,advance,choose,options,dialogue} from './js/trilla-state.mjs';
const missing=[];globalThis.innerWidth=1200;globalThis.innerHeight=700;globalThis.devicePixelRatio=1;globalThis.matchMedia=()=>({matches:false});globalThis.location={search:''};globalThis.window={URL,innerWidth,innerHeight};globalThis.self=globalThis;globalThis.createImageBitmap=async()=>({width:1,height:1});globalThis.ProgressEvent=class{constructor(t,o){Object.assign(this,o)}};
const grad={addColorStop(){}};const cv={width:1,height:1,getContext(){return {createRadialGradient:()=>grad,createLinearGradient:()=>grad,fillRect(){},drawImage(){},beginPath(){},moveTo(){},quadraticCurveTo(){},fill(){},getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){}};}};
globalThis.document={body:{appendChild(){}},getElementById:()=>({style:{}}),createElement:()=>({...cv})};
const origFetch=globalThis.fetch;globalThis.fetch=async (input,init)=>{const url=new URL(input instanceof Request?input.url:input);if(url.protocol!=='file:')return origFetch(input,init);try{const b=fs.readFileSync(url);return new Response(b,{status:200,headers:{'Content-Length':String(b.length)}});}catch(e){missing.push(url.href);return new Response('',{status:404});}};
T.TextureLoader.prototype.load=function(url,onLoad,pr,err){const t=new T.Texture();if(url.startsWith('file:')&&!fs.existsSync(new URL(url)))missing.push(url);if(onLoad)queueMicrotask(()=>onLoad(t));return t;};
const w=await createTrilla(s=>console.log(s));console.log('INIT OK',JSON.stringify(w.diagnostics),'missing',missing);assert.equal(missing.length,0);
let s=initial();for(let i=0;i<380;i++){advance(s,.1);w.update(.1,s,false);if(i%100===0)console.log('opening',s.phase,s.elapsed,w.debugSnapshot().polish.actors.map(a=>[a.type,+a.x.toFixed(2),+a.z.toFixed(2),a.dry]));}
assert.equal(s.phase,2);console.log('OPEN OK',s.solitudeReady,w.debugSnapshot().polish.actors.length);
// Exact encounter entry used in the provided test link. Exercise live state,
// actual world pose and the safe boarding path (not just isolated rig tests).
s={...initial(),phase:5,x:4,z:-105,total:40};let last=0;
for(let i=0;i<1600&&!s.done;i++){advance(s,.1,{},w.moveAllowed);if(options(s).length)choose(s,options(s)[0][0]);w.update(.1,s,false);if(i%70===0||last!==s.phase){let a=w.debugSnapshot();console.log('runtime',i,s.phase,s.elapsed.toFixed(2),s.liveContactGap,s.mountArrived,s.seatValidated,s.flightReady,a.camera.map(x=>+x.toFixed(2)));last=s.phase;}}
assert(s.done);console.log('FULL ENCOUNTER DONE',JSON.stringify(w.debugSnapshot().seat));w.dispose();
