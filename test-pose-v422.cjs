const assert=require('node:assert/strict');
const poseCache=new Map(), V=()=>({}), clone=s=>s, cleanDragon=s=>s;
const T={AnimationMixer:class{constructor(d){this.d=d}clipAction(c){this.d.clip=c;return {play(){}}}setTime(t){this.d.time=t}},
Box3:class{constructor(){this.min={y:0}}setFromObject(){return this}getCenter(){return {x:0,y:0,z:0}}getSize(){return {x:1,y:2,z:3}}},
Group:class{}};
function poseTemplate(data,kind,sit){
 const key=kind+':'+sit;if(poseCache.has(key))return poseCache.get(key);
 const dragon=cleanDragon(clone(data.scene));
 // The exact same stationary sample is used for the baked mesh and the live skeleton.
 // Mountain's montage is never played; sample a quadrupedal resting pose at 8 s.
 let clip=kind==='eu'?data.animations.find(c=>c.name===(sit?'Idle Sit':'Idle Stand')):data.animations[0];
 const poseTime=clip?Math.max(0,Math.min(clip.duration-.001,kind==='mountain'?8:clip.duration*.17)):0;
 const mixer=new T.AnimationMixer(dragon);
 if(clip){mixer.clipAction(clip).play();mixer.setTime(poseTime);}
 dragon.updateMatrixWorld(true);
 dragon.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.update()});
 const box=new T.Box3().setFromObject(dragon,true),ct=box.getCenter(V()),sz=box.getSize(V());
 const still=new T.Group(),vv=V();
 dragon.traverse(o=>{if(!o.isMesh)return;
  let geo=o.geometry.clone();
  if(o.isSkinnedMesh){
   const p=geo.attributes.position;
   for(let i=0;i<p.count;i++){o.getVertexPosition(i,vv);p.setXYZ(i,vv.x,vv.y,vv.z);}
   geo.deleteAttribute('skinIndex');geo.deleteAttribute('skinWeight');geo.deleteAttribute('tangent');geo.morphAttributes={};geo.computeVertexNormals();geo.computeBoundingSphere();
  }
  // Preserve the wing membranes and avoid holes from vertex clustering.
   const simplified=geo;
  const m=new T.Mesh(simplified,o.material);m.name=o.name;m.matrix.copy(o.matrixWorld);m.matrixAutoUpdate=false;m.receiveShadow=true;m.castShadow=false;still.add(m);
 });
 let head=null;dragon.traverse(o=>{if(o.isBone&&(/DEF-neck\.?004_|^head_022$|MountainDragon.*Head_010/.test(o.name)))head=o;});
  const headHeight=head?head.getWorldPosition(V()).y-box.min.y:null;
  const result={clip,poseTime,ct,sz,minY:box.min.y,still,headHeight};poseCache.set(key,result);return result;
}
for(const [kind,sit,animations,expected] of [
['eu',true,[{name:'Fly',duration:3},{name:'Idle Sit',duration:2.458333}],2.458333*.17],
['eu',false,[{name:'Walk',duration:.625},{name:'Idle Stand',duration:6.625}],6.625*.17],
['mountain',false,[{name:'Take 001',duration:96.767}],8],
['black',true,[{name:'Scene',duration:22.467}],22.467*.17],
['charcoal',true,[],0]]){
const scene={updateMatrixWorld(){},traverse(cb){cb({isBone:true,name:'head_022',getWorldPosition(){return {y:1.7}}})}};
const p=poseTemplate({scene,animations},kind,sit);
assert.equal(p.poseTime,expected);if(animations.length)assert.equal(scene.time,expected);
assert.equal(p.headHeight,1.7);
}
console.log('PASS: all 5 pose branches initialize; mountain uses 8s, rest samples fixed');
