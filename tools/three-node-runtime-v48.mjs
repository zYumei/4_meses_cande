// Test-only GPU stub. Actual local geometry/animations/logic remain in Three r170.
import {registerHooks} from 'node:module';
const base=new URL('../vendor/three-r170/',import.meta.url),mock=new URL('./three-node-renderer-v48.mjs',import.meta.url);
registerHooks({resolve(specifier,context,next){if(specifier==='three')return {url:mock.href,shortCircuit:true};if(specifier.startsWith('three/addons/'))return {url:new URL('examples/jsm/'+specifier.slice(13),base).href,shortCircuit:true};return next(specifier,context);}});
