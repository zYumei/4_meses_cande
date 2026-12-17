const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const root=__dirname, read=f=>fs.readFileSync(path.join(root,f),'utf8');
const context={window:{}};vm.createContext(context);vm.runInContext(read('js/dominio-v65-data.js'),context);
const D=context.window.BASGIATH65,A='assets/regreso/v65/';
assert.equal(D.keys.length,18);assert.equal(D.events.length,141);
for(const k of D.keys)for(const m of ['pc','movil'])assert(fs.existsSync(path.join(root,A+k+'-'+m+'.webp')));
for(const v of Object.values(D.layers))for(const d of Object.values(v))for(const f of [d.base,...d.rocks.map(r=>r.file),...(d.mass?[d.mass.file]:[])])assert(fs.existsSync(path.join(root,A+f)),f);
assert(read('js/gravedad-v64.js').includes("Flow.go(18,'black')"));assert(read('index.html').includes('js/dominio-v65.js?v=65'));
console.log('v65: 36 fondos, 141 intervenciones, capas y enlace verificados');
