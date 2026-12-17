/* Basgiath v65.1: comprobaciones de recursos y reglas gravitatorias. */
const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const root=__dirname,read=f=>fs.readFileSync(path.join(root,f),'utf8');
const context={window:{}};vm.createContext(context);vm.runInContext(read('js/dominio-v65-data.js'),context);
const D=context.window.BASGIATH65,A='assets/regreso/v65/';
assert.equal(D.keys.length,18);assert.equal(D.events.length,141);
for(const k of D.keys)for(const m of ['pc','movil'])assert(fs.existsSync(path.join(root,A+k+'-'+m+'.webp')));
for(const v of Object.values(D.layers))for(const d of Object.values(v)){
 for(const f of [d.base,...d.rocks.map(r=>r.file),...d.rocks.filter(r=>r.patch).map(r=>r.patch.file),...(d.mass?[d.mass.file]:[]),...(d.release?[d.release]:[])])
  assert(fs.existsSync(path.join(root,A+f)),f);
 for(const r of d.rocks){assert(r.w>0&&r.h>0);assert(r.contactX>=0&&r.contactX<=1);assert(r.contactY>0&&r.contactY<=1)}
}
const code=read('js/dominio-v65.js'),g=code.match(/const G651=(\{[^\n]+\});/);
assert(g);vm.runInContext('const G651='+g[1]+';',context);
for(const [w,h,iw,ih] of [[1752,863,1672,941],[1920,1080,1672,941],[390,844,941,1672],[360,800,941,1672],[2560,1080,1672,941]]){
 const a=vm.runInContext(`G651.cover(${w},${h},${iw},${ih})`,context);assert(a.w>=w-.01&&a.h>=h-.01);
}
assert(vm.runInContext('G651.gravity(0,.15,.075)',context)<-.1);
assert.equal(vm.runInContext('G651.gravity(100,.15,.075)',context),0);
assert(vm.runInContext('G651.gravity(200,.15,.075)',context)>.04);
assert(code.includes('Hacé descender la piedra 5 sin afectar la piedra 2.'));
assert(code.includes('objectGravity=[50,100]'));
assert(code.includes('offsets=fieldGround.slice()'));
assert(read('js/gravedad-v64.js').includes("Flow.go(18,'black')"));
assert(read('index.html').includes('js/dominio-v65.js?v=65.1'));
console.log('v65.1: 36 originales, 141 intervenciones, recursos, escalado cover y reglas de gravedad comprobados.');
