const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const s=fs.readFileSync(process.argv[2]||'js/presentacion3d.mjs','utf8');
const p=s.slice(s.indexOf('const BROWN_TINTS='),s.indexOf('function dragonMaterial('));
const v=s.slice(s.indexOf('function dragonValue('),s.indexOf('function grayTexture('));
const {adultColor,ADULT_PALETTES,ANDARNA_TINT,dragonValue,dragonPixel}=vm.runInNewContext(p+v+';({adultColor,ADULT_PALETTES,ANDARNA_TINT,dragonValue,dragonPixel})');
let count=[0,0,0,0,0], rows=[];
for(let row=0;row<10;row++){
 let group=[];
 for(let side of [-1,1])for(let rank=0;rank<3;rank++){
  const tint=adultColor(row,rank,side),id=ADULT_PALETTES.findIndex(a=>a.includes(tint));
  assert(id>=0);assert.notEqual(tint,ANDARNA_TINT);count[id]++;group.push(id);
  if(row)assert.notEqual(tint===adultColor(row-1,rank,side)?id:-1,id);
  if(row)assert(!ADULT_PALETTES[id].includes(adultColor(row-1,rank,side)));
 }
 assert.equal(new Set(group).size,5);rows.push(group);
}
assert.deepEqual(count,[12,12,12,12,12]);
for(const side of [-1,1])for(let rank=0;rank<3;rank++){
 const counts=[0,0,0,0,0];for(let row=0;row<10;row++)counts[ADULT_PALETTES.findIndex(a=>a.includes(adultColor(row,rank,side)))]++;
 assert.deepEqual(counts,[2,2,2,2,2]);
}
assert.equal((s.match(/normalizedDragon\(eu,'eu',ANDARNA_TINT/g)||[]).length,1);

for (const mode of ['gold','copper']){
 assert.equal(dragonValue(0,mode),0);
 assert.equal(dragonValue(255,mode),255);
 for(let lum=1;lum<256;lum++)assert(dragonValue(lum,mode)>=dragonValue(lum-1,mode));
 assert(dragonValue(15,mode)<35);
 assert(dragonValue(90,mode)/dragonValue(15,mode)>4);
 assert(dragonValue(54,mode)<100);
 for(let lum=0;lum<256;lum+=5){
  const rgb=dragonPixel(lum,lum,lum,mode);
  assert(rgb.every(v=>Number.isInteger(v)&&v>=0&&v<=255));
 }
 assert.notDeepEqual(dragonPixel(65,45,25,mode),dragonPixel(45,45,45,mode));
}
for(const c of ADULT_PALETTES[4]){
 const r=c>>16,g=c>>8&255,b=c&255;
 assert(r>g&&g>b&&r-g>50&&g-b>25);
}
assert(!ADULT_PALETTES.flat().includes(ANDARNA_TINT));
console.log('PASS: 60 adults, 12 per color, mixed rows, unique gold, monotonic luminance, no lifted black floor, retained scale contrast');
