// Node >=22.15: resolve the same local Three.js package used by the browser.
import {registerHooks} from 'node:module';
const base=new URL('../vendor/three-r170/',import.meta.url);
registerHooks({resolve(specifier,context,next){
 if(specifier==='three')return {url:new URL('build/three.module.js',base).href,shortCircuit:true};
 if(specifier.startsWith('three/addons/'))return {url:new URL('examples/jsm/'+specifier.slice(13),base).href,shortCircuit:true};
 return next(specifier,context);
}});
