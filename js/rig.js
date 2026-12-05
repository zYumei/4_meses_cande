/* rig.js — Figuras humanas articuladas (vista lateral). Unidad = altura de la figura. Origen = pies. Todas las poses son
   procedurales: cadera, columna, cabeza, brazos (hombro/codo) y piernas (cadera/rodilla) + capa y trenza con viento. */
const Human=(()=>{
const {clamp,lerp,rgb,mix}=G,TAU=Math.PI*2;
const LOOK={
 cande:{skin:[196,148,116],hair:[48,28,22],style:'braid',top:[52,46,50],trim:[150,130,96],pants:[30,28,34],boots:[24,18,16],cloak:[48,42,40],cloakIn:[90,60,40],h:1},
 candeCadet:{skin:[196,148,116],hair:[48,28,22],style:'braid',top:[24,22,28],trim:[170,150,112],pants:[22,20,26],boots:[18,14,14],cloak:null,belt:[90,64,40],h:1},
 candeRider:{skin:[196,148,116],hair:[48,28,22],style:'braid',top:[20,22,24],trim:[96,170,116],pants:[20,20,24],boots:[16,12,12],cloak:[14,22,20],cloakIn:[40,90,58],belt:[90,64,40],h:1,insig:1},
 asp:{skin:[190,150,120],hair:[60,44,34],style:'short',top:[74,66,58],trim:[110,98,80],pants:[44,40,38],boots:[34,26,22],cloak:[56,50,46],cloakIn:[70,58,44],h:1},
 cadet:{skin:[200,160,128],hair:[30,24,22],style:'short',top:[26,24,30],trim:[150,134,104],pants:[24,22,28],boots:[20,16,16],cloak:null,belt:[84,60,38],h:1},
 inst:{skin:[188,146,118],hair:[26,22,24],style:'short',top:[22,20,26],trim:[150,40,40],pants:[20,18,22],boots:[16,12,12],cloak:[22,18,24],cloakIn:[110,26,30],h:1.04,belt:[70,50,34]}
};
const LEGU=.245,LEGL=.24,ARMU=.165,ARML=.155,TORSO=.3,HEADR=.062;
// ---- poses (ángulos desde la vertical, + = hacia adelante) ----
const base={lean:0,head:0,na:[.1,.25],fa:[-.1,.2],nl:[0,0],fl:[0,0],hx:0,wp:0};
const PS={
 idle:{lean:.02,head:0,na:[.08,.3],fa:[-.05,.25],nl:[.04,.06],fl:[-.06,.08]},
 brace:{lean:.38,head:.25,na:[1.1,1.8],fa:[.9,1.9],nl:[.55,.7],fl:[-.35,.55]},
 crouch:{lean:.55,head:.1,na:[.9,1.2],fa:[.5,1.3],nl:[1.05,1.7],fl:[.6,1.5]},
 slump:{lean:.32,head:.35,na:[.15,.2],fa:[.0,.25],nl:[.08,.18],fl:[-.1,.12]},
 stance:{lean:.12,head:-.05,na:[.95,1.7],fa:[.7,1.9],nl:[.4,.45],fl:[-.4,.5]},
 punch:{lean:.3,head:-.1,na:[1.55,.1],fa:[.4,2.1],nl:[.7,.7],fl:[-.55,.35]},
 block:{lean:.05,head:.1,na:[.5,2.3],fa:[.3,2.4],nl:[.35,.5],fl:[-.35,.4]},
 dodge:{lean:-.38,head:-.2,na:[.4,1.2],fa:[-.3,1.0],nl:[.2,1.2],fl:[-.5,.4]},
 hit:{lean:-.45,head:-.4,na:[-.7,.3],fa:[-1.1,.3],nl:[-.05,.7],fl:[-.5,.3]},
 reach:{lean:.1,head:-.1,na:[1.45,.15],fa:[.05,.3],nl:[.12,.2],fl:[-.15,.15]},
 up:{lean:.05,head:-.5,na:[2.7,.2],fa:[2.4,.3],nl:[.1,.3],fl:[-.1,.3]},
 sit:{lean:.04,head:0,na:[.9,1.0],fa:[.8,1.1],nl:[1.35,1.3],fl:[1.25,1.3]},
 salute:{lean:0,head:0,na:[.5,2.45],fa:[0,.2],nl:[.03,.05],fl:[-.04,.07]}
};
const P_=(n)=>Object.assign({},base,PS[n]||{});
function lerpPose(a,b,k){const o={};for(const key in a){const va=a[key],vb=b[key];o[key]=Array.isArray(va)?va.map((v,i)=>lerp(v,vb[i],k)):lerp(va,vb,k)}return o}
function pose(name,t=0,o={}){let p=P_(name);const br=Math.sin(t*1.6)*.012;p.lean+=br;p.na[0]+=br;return p}
function walk(ph,sp=1,over){const s=Math.sin(ph),c=Math.cos(ph),a=.62*sp;
 const p=P_('idle');p.lean=.07*sp;p.head=-.05;p.nl=[s*a,Math.max(0,-c)*.95*sp+.1];p.fl=[-s*a,Math.max(0,c)*.95*sp+.1];p.na=[-s*.5*sp+.1,.35+.2*sp];p.fa=[s*.5*sp-.1,.3];p.bob=Math.abs(s)*.012*sp;
 return over?lerpPose(p,over.p,over.k):p}
function run(ph,sp=1){const p=walk(ph,1.6*sp);p.lean=.2;p.na[1]=1.4;p.fa[1]=1.4;return p}
// ---- esqueleto ----
function skel(P,ground=true){
 const fk=(h,k)=>[Math.sin(h)*LEGU+Math.sin(h-k)*LEGL,Math.cos(h)*LEGU+Math.cos(h-k)*LEGL];
 const fn=fk(P.nl[0],P.nl[1]),ff=fk(P.fl[0],P.fl[1]);
 const hy=ground?-Math.max(fn[1],ff[1])+(P.bob||0):-.5+(P.bob||0),hx=P.hx||0;
 const hip=[hx,hy],sx=hx+Math.sin(P.lean)*TORSO,sy=hy-Math.cos(P.lean)*TORSO,sh=[sx,sy];
 const ha=P.lean+P.head,head=[sx+Math.sin(ha)*(.03+.095),sy-Math.cos(ha)*(.03+.095)];
 const arm=(a)=>{const e=[sh[0]+Math.sin(a[0])*ARMU,sh[1]+Math.cos(a[0])*ARMU],h=[e[0]+Math.sin(a[0]+a[1])*ARML,e[1]+Math.cos(a[0]+a[1])*ARML];return[e,h]};
 const leg=(l,f)=>{const k=[hip[0]+Math.sin(l[0])*LEGU,hip[1]+Math.cos(l[0])*LEGU];return[k,[hip[0]+f[0],hip[1]+f[1]]]};
 const[nk,nf]=leg(P.nl,fn),[fkn,ffo]=leg(P.fl,ff),[ne,nh]=arm(P.na),[fe,fh]=arm(P.fa);
 return{hip,sh,head,ha,nk,nf,fkn,ffo,ne,nh,fe,fh}}
function limb(x,a,b,c,w1,w2,col,rim){x.lineCap='round';x.lineJoin='round';x.strokeStyle=rgb(col);x.lineWidth=w1;x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke();x.lineWidth=w2;x.beginPath();x.moveTo(b[0],b[1]);x.lineTo(c[0],c[1]);x.stroke()}
function chain(x,pts,wf,col,alpha=1){ // cinta (capa / trenza) con ancho decreciente
 const n=pts.length;x.fillStyle=rgb(col,alpha);x.beginPath();const L=[],R=[];
 for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)];let tx=b[0]-a[0],ty=b[1]-a[1];const l=Math.hypot(tx,ty)||1;tx/=l;ty/=l;const w=wf(i/(n-1));L.push([pts[i][0]-ty*w,pts[i][1]+tx*w]);R.push([pts[i][0]+ty*w,pts[i][1]-tx*w])}
 x.moveTo(L[0][0],L[0][1]);for(let i=1;i<n;i++)x.lineTo(L[i][0],L[i][1]);for(let i=n-1;i>=0;i--)x.lineTo(R[i][0],R[i][1]);x.closePath();x.fill()}
/* draw(x,look,P,o) : x ya trasladado a los pies y escalado a la altura. o={t,wind,dir,rim,ground,weapon,capeLen} */
function draw(x,look,P,o={}){
 const L=typeof look==='string'?LOOK[look]:look,t=o.t||0,wind=o.wind||0,rim=o.rim||[255,190,120],dir=o.dir||1;
 const S=skel(P,o.ground!==false);x.save();x.scale(dir,1);
 const sk=rgb(L.skin),top=L.top,pants=L.pants,boots=L.boots;
 const rimOn=(a,b,c,w)=>{x.strokeStyle=rgb(rim,.28);x.lineWidth=w*.28;x.beginPath();x.moveTo(a[0]+.008,a[1]-.004);x.lineTo(b[0]+.008,b[1]-.004);if(c)x.lineTo(c[0]+.008,c[1]-.004);x.stroke()};
 // capa trasera
 let capeFn=null;
 if(L.cloak){const n=7,len=(o.capeLen||.55),pts=[],bx=S.sh[0]-.015,by=S.sh[1]+.015;let px=bx,py=by;pts.push([px,py]);
  for(let i=1;i<=n;i++){const s=i/n,ang=Math.PI*.5-.12*(1-s)-( -wind*.55+(P.lean||0)*.4)*(.3+s)*(wind>0?1:.4)+Math.sin(t*5.2-s*4+i)*(.05+Math.abs(wind)*.22)*s,sg=len/n;
   // el viento empuja hacia atrás (−x); en reposo cuelga y sigue la inclinación
   const a2=Math.PI*.5+(-wind)*(.35+s*1.0)*0+(wind*(.4+1.15*s));
   px+=Math.cos(Math.PI/2+wind*(.2+s*1.25)+Math.sin(t*5+s*5)*(.04+Math.abs(wind)*.2)*s)*sg*(-1)*0-Math.sin(wind*(.2+s*1.25)+Math.sin(t*5+s*5)*(.04+Math.abs(wind)*.18)*s)*sg;
   py+=Math.cos(wind*(.2+s*1.25)*.8)*sg*(1-.28*Math.abs(wind)*s);pts.push([px,py])}
  capeFn=()=>{chain(x,pts,s=>.05+.045*s,L.cloak);x.strokeStyle=rgb(L.cloakIn||L.cloak,.8);x.lineWidth=.008;x.beginPath();x.moveTo(pts[1][0],pts[1][1]);for(const p of pts.slice(2))x.lineTo(p[0],p[1]);x.stroke()}}
 // brazo lejano
 limb(x,S.sh,S.fe,S.fh,.052,.042,mix(top,[0,0,0],.45),0);x.fillStyle=rgb(mix(L.skin,[0,0,0],.4));x.beginPath();x.arc(S.fh[0],S.fh[1],.026,0,TAU);x.fill();
 // pierna lejana
 limb(x,S.hip,S.fkn,S.ffo,.072,.056,mix(pants,[0,0,0],.4));
 {const b=S.fkn,f=S.ffo;x.strokeStyle=rgb(mix(boots,[0,0,0],.3));x.lineWidth=.062;x.beginPath();x.moveTo(lerp(b[0],f[0],.45),lerp(b[1],f[1],.45));x.lineTo(f[0],f[1]);x.stroke();x.beginPath();x.moveTo(f[0],f[1]+.01);x.lineTo(f[0]+.055,f[1]+.012);x.stroke()}
 if(capeFn)capeFn();
 // torso
 {const h=S.hip,s=S.sh,ln=P.lean,nx=Math.cos(ln),ny=Math.sin(ln);const w=.052;
  const g=x.createLinearGradient(h[0]-w,0,h[0]+w,0);g.addColorStop(0,rgb(mix(top,[0,0,0],.35)));g.addColorStop(.6,rgb(top));g.addColorStop(1,rgb(mix(top,rim,.12)));x.fillStyle=g;
  x.beginPath();x.moveTo(h[0]-nx*w*.95,h[1]-ny*w*.95*0+ny*.0);x.quadraticCurveTo(lerp(h[0],s[0],.5)-nx*w*1.05,lerp(h[1],s[1],.5)-ny*w*1.0,s[0]-nx*w*.9,s[1]+.02);x.lineTo(s[0]+nx*w*.9,s[1]+.03);x.quadraticCurveTo(lerp(h[0],s[0],.5)+nx*w*1.2,lerp(h[1],s[1],.5)+ny*w,h[0]+nx*w*.85,h[1]+.0);x.lineTo(h[0]+nx*w*.8,h[1]+.045);x.lineTo(h[0]-nx*w*.9,h[1]+.045);x.closePath();x.fill();
  x.strokeStyle=rgb(L.trim,.55);x.lineWidth=.006;x.beginPath();x.moveTo(s[0]-nx*w*.5,s[1]+.02);x.lineTo(h[0]+nx*w*.6,h[1]-.01);x.stroke(); // correa
  if(L.belt){x.fillStyle=rgb(L.belt);x.fillRect(h[0]-w*.9,h[1]-.008,w*1.8,.026);x.fillStyle=rgb(L.trim,.8);x.fillRect(h[0]+w*.1,h[1]-.006,.02,.022)}
  if(L.insig){x.fillStyle=rgb(L.trim);x.beginPath();x.arc(lerp(h[0],s[0],.72)+nx*.02,lerp(h[1],s[1],.72),.012,0,TAU);x.fill()}
  x.strokeStyle=rgb(rim,.22);x.lineWidth=.006;x.beginPath();x.moveTo(s[0]+nx*w*.9,s[1]+.03);x.quadraticCurveTo(lerp(h[0],s[0],.5)+nx*w*1.2,lerp(h[1],s[1],.5)+ny*w,h[0]+nx*w*.85,h[1]);x.stroke()}
 // pierna cercana
 limb(x,S.hip,S.nk,S.nf,.078,.06,pants);rimOn(S.hip,S.nk,S.nf,.07);
 {const b=S.nk,f=S.nf;x.strokeStyle=rgb(boots);x.lineWidth=.066;x.beginPath();x.moveTo(lerp(b[0],f[0],.42),lerp(b[1],f[1],.42));x.lineTo(f[0],f[1]);x.stroke();x.beginPath();x.moveTo(f[0],f[1]+.012);x.lineTo(f[0]+.062,f[1]+.014);x.stroke()}
 // cuello y cabeza
 {const s=S.sh,hd=S.head;x.strokeStyle=sk;x.lineWidth=.04;x.lineCap='round';x.beginPath();x.moveTo(s[0],s[1]+.01);x.lineTo(hd[0],hd[1]+.03);x.stroke();
  // trenza / pelo detrás
  x.save();x.translate(hd[0],hd[1]);x.rotate(S.ha);
  if(L.style==='braid'){const pts=[[-.045,-.02]];let px=-.05,py=.0;for(let i=1;i<=7;i++){const s=i/7;px+=-Math.sin(.2+wind*.9+Math.sin(t*4+i)*.1*(.3+Math.abs(wind)))*.045-Math.sin(S.ha)*.0;py+=.045;pts.push([px,py])}
   // invertimos la rotación de cabeza para que la trenza cuelgue por gravedad
   const cs=Math.cos(-S.ha),sn=Math.sin(-S.ha);const w=pts.map(p=>[p[0]*cs-p[1]*sn,p[0]*sn+p[1]*cs]);x.rotate(-S.ha);chain(x,w,s=>.018*(1-s*.5),L.hair);x.fillStyle=rgb(mix(L.hair,[255,200,140],.2));for(let i=1;i<w.length;i+=2){x.beginPath();x.arc(w[i][0],w[i][1],.006,0,TAU);x.fill()}x.rotate(S.ha)}
  x.restore();
  x.save();x.translate(hd[0],hd[1]);x.rotate(S.ha);
  x.fillStyle=sk;x.beginPath();x.ellipse(0,0,HEADR*.92,HEADR,0,0,TAU);x.fill();
  x.fillStyle=rgb(mix(L.skin,[0,0,0],.25));x.beginPath();x.ellipse(-.008,.03,HEADR*.7,HEADR*.55,0,0,TAU);x.fill();
  x.fillStyle=sk;x.beginPath();x.moveTo(HEADR*.78,-.005);x.lineTo(HEADR*1.12,.012);x.lineTo(HEADR*.76,.026);x.fill();x.beginPath();x.ellipse(.003,.012,HEADR*.86,HEADR*.9,0,0,TAU);x.fill();
  // pelo
  x.fillStyle=rgb(L.hair);x.beginPath();x.moveTo(-HEADR*.98,.012);x.quadraticCurveTo(-HEADR*1.05,-HEADR*1.15,HEADR*.25,-HEADR*1.08);x.quadraticCurveTo(HEADR*.95,-HEADR*.95,HEADR*.9,-HEADR*.35);x.quadraticCurveTo(HEADR*.35,-HEADR*.55,-.005,-HEADR*.35);x.quadraticCurveTo(-HEADR*.5,-HEADR*.1,-HEADR*.72,HEADR*.55);x.closePath();x.fill();
  x.strokeStyle=rgb(rim,.35);x.lineWidth=.005;x.beginPath();x.moveTo(-HEADR*.8,-HEADR*.75);x.quadraticCurveTo(-HEADR*.2,-HEADR*1.12,HEADR*.55,-HEADR*.95);x.stroke();
  x.fillStyle='#120a0a';x.beginPath();x.ellipse(HEADR*.45,-.004,.0075,.006,0,0,TAU);x.fill();
  x.strokeStyle='rgba(20,10,10,.8)';x.lineWidth=.005;x.beginPath();x.moveTo(HEADR*.28,-.022);x.lineTo(HEADR*.66,-.016);x.stroke();
  x.restore()}
 // brazo cercano
 {const s=S.sh;limb(x,s,S.ne,S.nh,.058,.047,mix(top,[0,0,0],.05));x.strokeStyle=sk;x.lineWidth=.044;x.beginPath();x.moveTo(lerp(S.ne[0],S.nh[0],.35),lerp(S.ne[1],S.nh[1],.35));x.lineTo(S.nh[0],S.nh[1]);x.stroke();rimOn(s,S.ne,S.nh,.05);
  x.strokeStyle=rgb(boots,.9);x.lineWidth=.036;x.beginPath();x.moveTo(lerp(S.ne[0],S.nh[0],.45),lerp(S.ne[1],S.nh[1],.45));x.lineTo(lerp(S.ne[0],S.nh[0],.7),lerp(S.ne[1],S.nh[1],.7));x.stroke();
  x.fillStyle=sk;x.beginPath();x.arc(S.nh[0],S.nh[1],.027,0,TAU);x.fill()}
 x.restore();
 // coordenadas de salida (en el espacio del llamador, con dir ya aplicada)
 const f=(p)=>[p[0]*dir,p[1]];return{hand:f(S.nh),hand2:f(S.fh),head:f(S.head),sh:f(S.sh),hip:f(S.hip),foot:f(S.nf),foot2:f(S.ffo),elbow:f(S.ne)}}
return{LOOK,pose,walk,run,P_,lerpPose,draw,skel}})();
