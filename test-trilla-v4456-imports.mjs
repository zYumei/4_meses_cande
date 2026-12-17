// Run with node --experimental-vm-modules test-trilla-v4451-imports.mjs
// Real local ES module sources, stubbed third-party Three.js only. Checks linkage, not WebGL.
import vm from 'node:vm';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const root=new URL('./',import.meta.url),cache=new Map();
const external={three:'export class Vector3 {normalize(){return this}}; export class Quaternion {}; export class TextureLoader {}; export class LoadingManager {setURLModifier(){}};', 'three/addons/loaders/GLTFLoader.js':'export class GLTFLoader {}','three/addons/loaders/FBXLoader.js':'export class FBXLoader {}','three/addons/loaders/RGBELoader.js':'export class RGBELoader {}','three/addons/utils/SkeletonUtils.js':'export function clone(){}'};
async function load(id){if(cache.has(id))return cache.get(id);const source=id in external?external[id]:await fs.readFile(new URL(id),'utf8');const m=new vm.SourceTextModule(source,{identifier:id,initializeImportMeta(meta){meta.url=id}});cache.set(id,m);return m;}
const ctrl=await fs.readFile(new URL('js/trilla.js',root),'utf8');const paths=[...ctrl.matchAll(/import\(['"](\.\/[^'"]+)['"]\)/g)].map(m=>new URL(m[1],new URL('js/trilla.js',root)).href);assert.equal(paths.length,2);
for(const id of paths){const m=await load(id);if(m.status==='unlinked')await m.link((spec,ref)=>load(spec in external?spec:new URL(spec,ref.identifier).href));await m.evaluate();}
assert.equal(typeof cache.get(paths[1]).namespace.createTrilla,'function');assert(cache.has(new URL('js/trilla-world-v4451.mjs?v=4456',root).href));assert(!cache.has(new URL('js/trilla-world-v442.mjs',root).href));
for(const f of ['index.html','test-trilla-v44.html']){const html=await fs.readFile(new URL(f,root),'utf8');assert(html.includes('js/trilla.js?v=4456'));assert(html.includes('V44.5.6 LOCAL'));}
console.log('PASS: actual local ESM imports linked and initialized; new world URL; both HTML entry points. Third-party Three.js stubbed; no rendering.');
