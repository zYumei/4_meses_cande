const vm=require('vm'),fs=require('fs'),assert=require('assert'); let now=0,updates=[],go=[],disposals=0;
const nodes={};function node(id){return nodes[id]??=( {style:{},dataset:{},hidden:false,disabled:false,querySelector(){return node('dialogue')},setAttribute(k,v){this[k]=v},addEventListener(){}});}
const E={Scenes:{},W:400,H:800},UI={hideNext(){},hideSkip(){},hideQuote(){},prompt(){},hold(){},acts(){}},Aud={setWind(){},play(){}},Flow={busy(){return false},go(...a){go.push(a);return true}};
const world={show(){},update(dt,t){updates.push(t)},dispose(){disposals++}};
const ctx={E,UI,Aud,Flow,document:{getElementById:node,hidden:false,addEventListener(){}},performance:{now(){return now}},console,importStub:async()=>({createPresentation:async()=>world})};
vm.createContext(ctx);let src=fs.readFileSync(process.argv[2],'utf8').replace("import('./presentacion3d.mjs?v=38')","importStub()");
vm.runInContext(src,ctx);
(async()=>{const s=E.Scenes[13];s.enter();await new Promise(r=>setImmediate(r));assert.equal(nodes.pWalk.hidden,true);assert.equal(nodes.pPercent.textContent,'0%');for(let i=0;i<1801;i++){now+=1000/60;s.update(1/60)}assert(updates.length>=1800);assert.equal(nodes.pPercent.textContent,'100%');assert.deepEqual(go[0],[7,'fog']);s.leave();assert.equal(disposals,1);console.log('automatic progression, 100%, scene 7, cleanup: PASS');})();
