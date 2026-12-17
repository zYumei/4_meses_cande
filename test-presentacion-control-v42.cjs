
const vm=require('vm'),fs=require('fs'),assert=require('assert');let now=0,updates=[],go=[],disposals=0,lines=new Set();
const nodes={};function node(id){return nodes[id]??=({style:{},dataset:{},hidden:false,disabled:false,querySelector(){return node('dialogue')},setAttribute(k,v){this[k]=v},addEventListener(){}})}
const E={Scenes:{},W:400,H:800},UI={hideNext(){},hideSkip(){},hideQuote(){},prompt(){},hold(){},acts(){}},Aud={setWind(){},play(){}},Flow={busy(){return false},go(...a){go.push(a);return true}};
const world={show(){},update(dt,t){updates.push(t)},dispose(){disposals++}};
const ctx={E,UI,Aud,Flow,document:{getElementById:node,hidden:false,addEventListener(){}},performance:{now(){return now}},console,importStub:async()=>({createPresentation:async()=>world})};
vm.createContext(ctx);let src=fs.readFileSync(process.argv[2],'utf8').replace("import('./presentacion3d.mjs?v=42.4')","importStub()");
vm.runInContext(src,ctx);
(async()=>{const s=E.Scenes[13];s.enter();await new Promise(r=>setImmediate(r));assert.equal(nodes.pWalk.hidden,true);assert.equal(nodes.pPercent.textContent,'0%');
for(let i=0;i<4202;i++){now+=1000/60;s.update(1/60);lines.add(nodes.pLine.textContent);}
assert(updates.length>=4200);assert.equal(updates.at(-1),70);assert.equal(nodes.pPercent.textContent,'100%');assert.equal(lines.size,13);assert.equal(go.length,1);assert.deepEqual(go[0],[7,'fog']);s.leave();assert.equal(disposals,1);console.log('PASS: 70s, 13 subtitles, automatic walk, 100%, one scene-7 transition, cleanup');})().catch(e=>{console.error(e);process.exitCode=1;});
