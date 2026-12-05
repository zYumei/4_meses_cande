/* scenery.js — Elementos de escenario procedurales compartidos: cielos, rayos, antorchas, banderas, muros, torres, niebla. */
const Sc=(()=>{
const {clamp,lerp,rgb,mix,rng}=G;
const s={};
// cielo en pantalla (degradado) + capas de nubes en bucle
s.skyGrad=(x,stops)=>{const g=x.createLinearGradient(0,0,0,E.H);stops.forEach(([p,c])=>g.addColorStop(p,rgb(c)));x.setTransform(1,0,0,1,0,0);x.fillStyle=g;x.fillRect(0,0,E.W,E.H)};
s.clouds=(x,tex,{y=0,h=.5,speed=10,alpha=.5,cam=.03,t=0,blend='source-over',tilew=2.2}={})=>{const W=E.W,H=E.H,tw=H*tilew,th=H*h,off=(((t*speed*E.k+E.cam.x*cam*E.k*-1)%tw)+tw)%tw;x.setTransform(1,0,0,1,0,0);x.globalAlpha=alpha;x.globalCompositeOperation=blend;for(let ox=-tw+off;ox<W;ox+=tw)x.drawImage(tex,ox,H*y,tw+1,th);x.globalAlpha=1;x.globalCompositeOperation='source-over'};
// rayo en el cielo (mundo)
s.bolt=(x,bx,by,len,seed,a)=>{const R=rng(seed);x.save();x.globalCompositeOperation='lighter';
 const path=(px,py,l,w,dep)=>{let X=px,Y=py;x.beginPath();x.moveTo(X,Y);const n=Math.round(l/30);for(let i=0;i<n;i++){X+=(R()-.5)*60+(dep?(R()-.3)*30:0);Y+=30;x.lineTo(X,Y);if(dep<2&&R()<.12)path(X,Y,l*.4*(1-i/n),w*.5,dep+1),x.moveTo(X,Y)}
  x.strokeStyle=`rgba(200,215,255,${a*.9})`;x.lineWidth=w;x.stroke();x.strokeStyle=`rgba(255,255,255,${a})`;x.lineWidth=w*.4;x.stroke()};
 path(bx,by,len,5,0);x.restore()};
s.flame=(x,cx,cy,sz,t,seed=0,glowA=.34)=>{const h=sz*54,w=sz*20;x.save();x.globalCompositeOperation='lighter';const fl=.8+.2*Math.sin(t*14+seed)+.1*Math.sin(t*23+seed*2);
 G.glow(x,cx,cy-h*.3,h*4.5*fl,[255,150,60],glowA*fl);
 for(let k=0;k<3;k++){const q=1-k*.28,wob=Math.sin(t*9+seed+k*1.7)*w*.25;const g=x.createRadialGradient(cx+wob*.5,cy-h*.35*q,0,cx+wob*.5,cy-h*.35*q,h*.75*q);g.addColorStop(0,k==2?'rgba(255,248,210,.95)':k==1?'rgba(255,200,90,.85)':'rgba(255,110,30,.6)');g.addColorStop(1,'rgba(255,80,10,0)');x.fillStyle=g;
  x.beginPath();x.moveTo(cx-w*q,cy);x.quadraticCurveTo(cx-w*1.1*q+wob,cy-h*.5*q,cx+wob*1.4,cy-h*q*(1+.12*Math.sin(t*17+seed)));x.quadraticCurveTo(cx+w*1.1*q+wob,cy-h*.5*q,cx+w*q,cy);x.closePath();x.fill()}
 x.restore()};
// brasero de hierro sobre pilar de piedra
s.brazier=(x,px,py,sz=1)=>{x.save();x.translate(px,py);x.scale(sz,sz);const g=x.createLinearGradient(-18,0,18,0);g.addColorStop(0,'#17141a');g.addColorStop(.6,'#2c2830');g.addColorStop(1,'#1a171d');x.fillStyle=g;x.fillRect(-14,-90,28,90);x.fillRect(-20,-96,40,10);x.fillRect(-22,-4,44,8);
 x.fillStyle='#0d0b10';x.beginPath();x.moveTo(-30,-98);x.lineTo(30,-98);x.lineTo(20,-76);x.lineTo(-20,-76);x.closePath();x.fill();x.strokeStyle='rgba(255,170,90,.25)';x.lineWidth=1.5;x.beginPath();x.moveTo(-30,-98);x.lineTo(30,-98);x.stroke();x.restore()};
// estandarte colgante (animado)
s.banner=(x,px,py,w,h,t,seed,col=[88,18,28],em=[200,170,100],light=1)=>{const n=14;x.save();x.translate(px,py);
 x.fillStyle='#1a1418';x.fillRect(-w*.6,-6,w*1.2,8);
 x.beginPath();const L=[],R=[];for(let i=0;i<=n;i++){const u=i/n,off=(Math.sin(t*1.9+u*3.2+seed)*.07+Math.sin(t*3.1+u*6+seed)*.025)*w*u*2.2;L.push([-w/2+off,u*h]);R.push([w/2+off,u*h-(i==n?0:0)])}
 x.moveTo(L[0][0],L[0][1]);L.forEach(p=>x.lineTo(p[0],p[1]));x.lineTo((L[n][0]+R[n][0])/2,h+w*.28);for(let i=n;i>=0;i--)x.lineTo(R[i][0],R[i][1]);x.closePath();
 const g=x.createLinearGradient(-w/2,0,w/2,0);g.addColorStop(0,rgb(mix([0,0,0],col,.7)));g.addColorStop(.5,rgb(col));g.addColorStop(1,rgb(mix([0,0,0],col,.55)));x.fillStyle=g;x.fill();x.strokeStyle=rgb(em,.55);x.lineWidth=2;x.stroke();
 const m=[(L[6][0]+R[6][0])/2,L[6][1]+w*.15];x.strokeStyle=rgb(em,.8);x.lineWidth=2.4;x.beginPath();x.moveTo(m[0],m[1]-w*.3);x.lineTo(m[0]+w*.17,m[1]+w*.1);x.lineTo(m[0],m[1]+w*.28);x.lineTo(m[0]-w*.17,m[1]+w*.1);x.closePath();x.stroke();x.beginPath();x.moveTo(m[0],m[1]-w*.1);x.lineTo(m[0],m[1]+w*.45);x.stroke();
 x.restore()};
// muro almenado de piedra (en lienzo ya recortado)
s.wall=(x,X,Y,w,h,{base=[74,70,78],cren=1,seed=3,bw=62,bh=30,light=1}={})=>{G.stone(x,X,Y,w,h,{base,bw,bh,seed,light});
 if(cren){const cw=38,gap=26;x.fillStyle=rgb(mix([0,0,0],base,.95));for(let i=X;i<X+w;i+=cw+gap){G.stone(x,i,Y-34,cw,36,{base,bw:34,bh:18,seed:seed+i|0,light})}}
 const g=x.createLinearGradient(0,Y,0,Y+h);g.addColorStop(0,'rgba(255,220,170,.10)');g.addColorStop(.3,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.55)');x.fillStyle=g;x.fillRect(X,Y-34,w,h+34)};
// torre con tejado cónico y ventanas
s.tower=(x,X,Y,w,h,{base=[70,66,76],roof=[34,30,44],win=5,seed=5,cone=1.1}={})=>{const r=rng(seed);G.stone(x,X,Y,w,h,{base,bw:48,bh:24,seed,light:.95});
 x.fillStyle=rgb(roof);x.beginPath();x.moveTo(X-w*.12,Y+4);x.lineTo(X+w/2,Y-w*cone*1.5);x.lineTo(X+w*1.12,Y+4);x.closePath();x.fill();x.strokeStyle='rgba(255,190,120,.14)';x.lineWidth=2;x.beginPath();x.moveTo(X-w*.12,Y+4);x.lineTo(X+w/2,Y-w*cone*1.5);x.stroke();
 const wins=[];for(let i=0;i<win;i++){const wx=X+w*(.28+r()*.44),wy=Y+h*(.1+i/win*.8);x.fillStyle='#0a080c';x.beginPath();x.roundRect(wx-5,wy,10,22,[5,5,0,0]);x.fill();wins.push([wx,wy+10])}
 const g=x.createLinearGradient(X,0,X+w,0);g.addColorStop(0,'rgba(0,0,0,.45)');g.addColorStop(.6,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(255,200,150,.08)');x.fillStyle=g;x.fillRect(X,Y,w,h);return wins};
s.litWindows=(x,wins,t,a=1)=>{x.save();x.globalCompositeOperation='lighter';wins.forEach((w,i)=>{const f=.5+.5*Math.sin(t*(1.6+(i*37%7)*.33)+i*2.1);G.glow(x,w[0],w[1],22,[255,170,80],a*(.25+.5*f*f));x.fillStyle=`rgba(255,196,110,${a*(.55+.35*f)})`;x.fillRect(w[0]-4,w[1]-8,8,16)});x.restore()};
// niebla en bandas (mundo)
s.fogBand=(x,tex,X,Y,w,h,t,speed,alpha,tint)=>{x.save();x.globalAlpha=alpha;const tw=w,off=((t*speed)%tw+tw)%tw;for(let ox=X-tw+off;ox<X+w+tw;ox+=tw)x.drawImage(tex,ox,Y,tw+1,h);x.restore()};
s.tex={};
s.initTex=()=>{if(s.tex.cloud)return;s.tex.cloud=G.cloudTex(512,160,{seed:4,sx:2.6,sy:1.3,cover:.6,soft:.28,tint:[128,126,148],dark:[24,22,36]});
 s.tex.storm=G.cloudTex(512,160,{seed:12,sx:2.2,sy:1.2,cover:.66,soft:.26,tint:[70,76,96],dark:[10,12,20]});
 s.tex.fog=G.cloudTex(512,96,{seed:31,sx:3,sy:1,cover:.5,soft:.4,tint:[150,156,176],dark:[70,74,92]});
 s.tex.warm=G.cloudTex(512,128,{seed:40,sx:2.4,sy:1.2,cover:.5,soft:.3,tint:[255,176,110],dark:[88,48,52]});
 s.tex.dust=G.cloudTex(512,96,{seed:52,sx:3,sy:1,cover:.45,soft:.4,tint:[190,150,110],dark:[90,70,60]})};
return s})();
