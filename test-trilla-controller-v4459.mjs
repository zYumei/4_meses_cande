
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import * as stateAPI from './js/trilla-state.mjs';
let now=0,go=[],frames=0,disposed=0,lastState;
const nodes=new Map();
function node(id){
 if(!nodes.has(id))nodes.set(id,{textContent:'',hidden:false,dataset:{},style:{},handlers:{},children:[],classList:{toggle(){}},querySelector(s){return s==='button'?this.children[0]:node('dialogue');},replaceChildren(){this.children=[]},appendChild(b){this.children.push(b)},focus(){},addEventListener(n,f){this.handlers[n]=f}});
 return nodes.get(id);
}
const E={Scenes:{},W:800,H:600},UI={hideNext(){},hideSkip(){},hideQuote(){},prompt(){},hold(){},acts(){}},Aud={setWind(){},setMood(){},play(){}},Flow={busy(){return false},go(...x){go.push(x);return true}};
const renderer={createTrilla:async()=>({show(){},update(dt,s){frames++;lastState=s;},moveAllowed:()=>true,dispose(){disposed++}})};
const context={E,UI,Aud,Flow,document:{getElementById:node,createElement:()=>({focus(){}}),hidden:false,addEventListener(){},pointerLockElement:null},performance:{now:()=>now},console,addEventListener(){},stateStub:async()=>stateAPI,rendererStub:async()=>renderer};
vm.createContext(context);
const src=fs.readFileSync(new URL('./js/trilla.js',import.meta.url),'utf8').replace("import('./trilla-state.mjs?v=4460')","stateStub()").replace("import('./trilla3d.mjs?v=4460')","rendererStub()");
vm.runInContext(src,context);
const scene=E.Scenes[7];scene.enter();await new Promise(r=>setImmediate(r));assert.equal(node('trillaUI').dataset.mode,'play');
for(let n=0;n<5000&&node('trillaUI').dataset.mode!=='end';n++){
 if(lastState.phase===2||lastState.phase===4)scene.kd({key:'w',preventDefault(){}});
 else scene.ku({key:'w'});
 if(node('tChoices').children.length)node('tChoices').children[0].onclick();
 now+=100;scene.update();
 if(!lastState.bonded)assert.notEqual(node('tSpeaker').textContent,'Vaerath');
}
assert.equal(node('trillaUI').dataset.mode,'end');assert(lastState.done);assert(lastState.bonded);assert(frames>2000);
node('tEnd').onclick();node('tEnd').onclick();assert.equal(go.length,1);assert.deepEqual(go[0],[9,'flash']);
scene.leave();assert.equal(disposed,1);assert.equal(node('trillaUI').hidden,true);
console.log('PASS controller: 7 phases, input, four decisions, first voice after bond, single dossier transition and cleanup.');
