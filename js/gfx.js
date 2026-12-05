/* gfx.js — utilidades gráficas: ruido, capas prerrenderizadas, luz, partículas */
const G=(()=>{
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sm=q=>{q=clamp(q,0,1);return q*q*(3-2*q)};
const ease=q=>q<.5?2*q*q:1-Math.pow(-2*q+2,2)/2,easeOut=q=>1-Math.pow(1-clamp(q,0,1),3),easeIn=q=>{q=clamp(q,0,1);return q*q*q};
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// ruido de valor 2D con semilla
function noiseFn(seed){const r=rng(seed),P=new Float32Array(256*256);for(let i=0;i<P.length;i++)P[i]=r();
 const at=(x,y)=>P[((y&255)<<8)|(x&255)];
 return(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
  return lerp(lerp(at(xi,yi),at(xi+1,yi),u),lerp(at(xi,yi+1),at(xi+1,yi+1),u),v)}}
const N0=noiseFn(7);
function fbm(x,y,o=4,nf=N0){let a=.5,s=0,f=1;for(let i=0;i<o;i++){s+=a*nf(x*f,y*f);f*=2;a*=.5}return s}
function cvs(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c}
function mix(a,b,t){return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
const rgb=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
// nubes: lienzo pequeño de ruido fractal con alfa, se estira suave
function cloudTex(w,h,{seed=3,sx=3,sy=7,cover=.5,soft=.25,tint=[200,190,200],dark=[40,34,48],o=5}={}){
 const c=cvs(w,h),x=c.getContext('2d'),id=x.createImageData(w,h),d=id.data,nf=noiseFn(seed);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const u=i/w*sx,v=j/h*sy;let n=fbm(u+fbm(u*.7,v*.7,3,nf)*1.2,v,o,nf);
  const a=clamp((n-(1-cover))/soft,0,1),l=clamp(fbm(u+.35,v-.2,3,nf)*1.6-.2,0,1),p=(j*w+i)*4,m=mix(dark,tint,l);
  d[p]=m[0];d[p+1]=m[1];d[p+2]=m[2];d[p+3]=a*255*(1-Math.pow(Math.abs(j/h-.5)*2,3))}
 x.putImageData(id,0,0);return c}
// resplandor
function glow(x,px,py,r,c,a=1){const g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,rgb(c,a));g.addColorStop(.4,rgb(c,a*.3));g.addColorStop(1,rgb(c,0));x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2)}
// textura de grano de película (tile)
let _grain;function grain(){if(_grain)return _grain;const c=cvs(160,160),x=c.getContext('2d'),id=x.createImageData(160,160);for(let i=0;i<id.data.length;i+=4){const v=Math.random()*255;id.data[i]=id.data[i+1]=id.data[i+2]=v;id.data[i+3]=26}x.putImageData(id,0,0);return _grain=c}
// silueta de montaña con ruido (crestas): devuelve lienzo
function ridge(w,h,{base=.6,amp=.3,seed=1,f=2.2,top=[40,40,60],bot=[10,10,20],snow=0,rim=null,o=5,step=2}={}){
 const c=cvs(w,h),x=c.getContext('2d'),nf=noiseFn(seed),g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,rgb(top));g.addColorStop(1,rgb(bot));x.fillStyle=g;x.beginPath();x.moveTo(0,h);
 const ys=[];for(let i=0;i<=w;i+=step){const n=fbm(i/w*f*4,seed*3.1,o,nf),r=1-Math.abs(fbm(i/w*f*9,seed*1.7,3,nf)*2-1),y=h*(base-amp*(n*.8+r*.35-.2));ys.push(y);x.lineTo(i,y)}x.lineTo(w,h);x.closePath();x.fill();
 if(rim){x.strokeStyle=rgb(rim,.55);x.lineWidth=1.5;x.beginPath();ys.forEach((y,k)=>k?x.lineTo(k*step,y):x.moveTo(0,y));x.stroke()}
 return c}
// helper de bloques de piedra (muro): rellena con mampostería procedural
function stone(x,X,Y,w,h,{base=[70,66,72],bw=46,bh=24,seed=5,light=1,jit=.12}={}){
 const r=rng(seed);x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();x.fillStyle=rgb(mix([0,0,0],base,.7));x.fillRect(X,Y,w,h);
 for(let j=0,row=0;j*bh<h+bh;j++,row++){const off=(row%2)*bw*.5;for(let i=-1;i*bw<w+bw;i++){const sh=1+(r()-.5)*jit*4,col=mix([0,0,0],base,clamp(sh*light,0,1.6));x.fillStyle=rgb(col);x.fillRect(X+i*bw+off+1.2,Y+j*bh+1.2,bw-2.4,bh-2.4);
   if(r()<.5){x.fillStyle=`rgba(255,235,200,${.03+r()*.05})`;x.fillRect(X+i*bw+off+2,Y+j*bh+2,bw-5,2)}if(r()<.3){x.fillStyle='rgba(0,0,0,.18)';x.fillRect(X+i*bw+off+2,Y+j*bh+bh-5,bw-5,3)}}}
 x.restore()}
return{clamp,lerp,sm,ease,easeOut,easeIn,rng,noiseFn,fbm,cvs,mix,rgb,cloudTex,glow,grain,ridge,stone,N0}})();
