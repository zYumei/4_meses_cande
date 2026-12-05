/* dragons.js — Dragones procedurales. Cada dragón es un MODELO propio (espina dorsal, cuello, cabeza, alas con dedos, patas, cola y placas)
   definido por sus propios parámetros anatómicos; no hay fotogramas compartidos ni recoloreado. Vista lateral, mira hacia +x. Unidades: 1 = largo del torso. */
const Dragons=(()=>{
const {clamp,lerp,rgb,mix}=G,TAU=Math.PI*2;
const C=(a,b,c,belly,mem,memE,eye,bone)=>({a,b,c,belly,mem,memE,eye,bone});
// ---------- Diseños ----------
const D={
vaerath:{id:'vaerath',bl:1,depth:.4,
 col:C([6,18,13],[17,58,38],[96,170,110],[56,76,46],[10,32,24],[70,120,84],[255,196,70],[170,168,128]),
 neck:{len:.5,thick:.215,up:.9,curve:.45,fwd:.1},
 head:{kind:'broad',hl:.38,hh:.25,brow:.6,snoutDrop:.3,snoutH:.4,jaw:.45,
  horns:[{x:-.2,y:-.42,ang:-2.55,len:.5,curve:.4,th:.085},{x:-.02,y:-.5,ang:-2.3,len:.26,curve:.2,th:.05}],
  cheek:[{x:-.12,y:.3,ang:2.5,len:.2,th:.05},{x:.02,y:.38,ang:2.1,len:.15,th:.04}],crest:0,whisk:0},
 wing:{span:1.95,arm:.56,nf:4,fl:[.62,.62,.52,.4],sweep:.32,fspread:.34,scallop:.2,e0:.3,amp:.72,fold:.55,lag:.55,thick:.04},
 leg:{len:.52,thick:.14},tail:{len:1.12,thick:.16,end:'club',droop:.12,sway:.18,lag:1.4},
 plates:{kind:'slab',size:.105,n:17,skip:2},scales:1},
aguja:{id:'aguja',bl:.82,depth:.27,
 col:C([6,12,34],[22,64,150],[140,200,255],[110,150,200],[10,28,70],[120,180,255],[190,240,255],[200,220,240]),
 neck:{len:.78,thick:.12,up:.7,curve:.9,fwd:.25},
 head:{kind:'long',hl:.42,hh:.12,brow:.1,snoutDrop:.1,snoutH:.18,jaw:.28,horns:[{x:-.2,y:-.3,ang:-2.85,len:.46,curve:.15,th:.04},{x:-.1,y:-.36,ang:-2.7,len:.3,curve:.1,th:.03}],cheek:[],crest:0,whisk:2},
 wing:{span:2.25,arm:.62,nf:3,fl:[.66,.56,.4],sweep:.62,fspread:.22,scallop:.1,e0:.25,amp:.62,fold:.35,lag:.8,thick:.026},
 leg:{len:.34,thick:.075},tail:{len:1.55,thick:.085,end:'spade',droop:.05,sway:.32,lag:2.1},
 plates:{kind:'spine',size:.07,n:30,skip:1},scales:1},
escarlata:{id:'escarlata',bl:1.12,depth:.46,
 col:C([34,0,6],[130,10,26],[245,100,86],[150,60,48],[60,8,14],[200,60,52],[255,226,120],[225,205,170]),
 neck:{len:.4,thick:.25,up:.45,curve:.25,fwd:.15},
 head:{kind:'ram',hl:.4,hh:.26,brow:.8,snoutDrop:.18,snoutH:.42,jaw:.5,
  horns:[{x:-.12,y:-.46,ang:-2.0,len:.46,curve:-.6,th:.095},{x:-.2,y:-.4,ang:-2.8,len:.3,curve:.3,th:.06},{x:.1,y:-.5,ang:-1.3,len:.2,curve:-.2,th:.05}],cheek:[{x:-.1,y:.3,ang:2.7,len:.16,th:.05}],crest:0,whisk:0},
 wing:{span:1.95,arm:.5,nf:5,fl:[.56,.58,.56,.48,.38],sweep:.1,fspread:.3,scallop:.28,e0:.3,amp:.55,fold:.45,lag:.4,thick:.05},
 leg:{len:.55,thick:.16},tail:{len:.95,thick:.2,end:'blades',droop:.08,sway:.14,lag:1.1},
 plates:{kind:'ridge',size:.07,n:20,skip:1},scales:1},
dorado:{id:'dorado',bl:.92,depth:.33,
 col:C([60,36,6],[196,138,30],[255,238,160],[240,206,120],[110,70,12],[255,214,110],[120,255,200],[250,236,190]),
 neck:{len:.6,thick:.15,up:.8,curve:.7,fwd:.2},
 head:{kind:'wedge',hl:.34,hh:.16,brow:.3,snoutDrop:.15,snoutH:.26,jaw:.35,horns:[{x:-.18,y:-.4,ang:-2.5,len:.3,curve:.3,th:.05}],cheek:[],crest:0,whisk:0,frill:1},
 wing:{span:1.75,arm:.5,nf:4,fl:[.6,.58,.48,.36],sweep:.3,fspread:.4,scallop:.34,e0:.35,amp:.7,fold:.5,lag:.7,thick:.032},
 leg:{len:.42,thick:.1},tail:{len:1.3,thick:.12,end:'fan',droop:.06,sway:.26,lag:1.8},
 plates:{kind:'ridge',size:.05,n:26,skip:1},scales:1},
brasa:{id:'brasa',bl:.7,depth:.3,
 col:C([50,12,0],[220,96,12],[255,206,110],[250,170,80],[90,24,4],[255,150,50],[255,255,160],[255,230,170]),
 neck:{len:.38,thick:.15,up:.6,curve:.35,fwd:.3},
 head:{kind:'short',hl:.28,hh:.2,brow:.25,snoutDrop:.1,snoutH:.34,jaw:.4,horns:[{x:-.2,y:-.45,ang:-2.2,len:.2,curve:.3,th:.055},{x:-.28,y:-.2,ang:-2.9,len:.18,curve:.2,th:.04}],cheek:[],crest:0,whisk:0},
 wing:{span:1.7,arm:.46,nf:4,fl:[.6,.56,.5,.42],sweep:.2,fspread:.3,scallop:.2,e0:.3,amp:.85,fold:.55,lag:.6,thick:.03},
 leg:{len:.32,thick:.09},tail:{len:.75,thick:.11,end:'spikes',droop:.06,sway:.4,lag:2.4},
 plates:{kind:'sail',size:.3,n:11,skip:3},scales:1},
plata:{id:'plata',bl:1.0,depth:.34,
 col:C([46,50,60],[152,160,178],[238,244,255],[210,214,226],[78,84,102],[200,212,236],[255,120,120],[255,255,255]),
 neck:{len:.72,thick:.14,up:1.05,curve:.55,fwd:.05},
 head:{kind:'horse',hl:.38,hh:.19,brow:.2,snoutDrop:.2,snoutH:.3,jaw:.3,horns:[{x:.22,y:-.46,ang:-.95,len:.55,curve:.1,th:.05}],cheek:[],crest:1,whisk:0},
 wing:{span:2.05,arm:.6,nf:3,fl:[.6,.62,.5],sweep:.2,fspread:.5,scallop:.4,e0:.4,amp:.68,fold:.7,lag:.5,thick:.034},
 leg:{len:.46,thick:.105},tail:{len:1.25,thick:.1,end:'tuft',droop:.1,sway:.3,lag:1.6},
 plates:{kind:'spine',size:.05,n:22,skip:1},scales:1},
umbra:{id:'umbra',bl:1.15,depth:.45,
 col:C([6,4,12],[40,32,66],[132,120,190],[70,60,100],[18,12,34],[84,72,140],[255,90,230],[180,170,200]),
 neck:{len:.34,thick:.27,up:.35,curve:.2,fwd:.2},
 head:{kind:'slab',hl:.4,hh:.3,brow:.7,snoutDrop:.15,snoutH:.5,jaw:.6,horns:[{x:-.2,y:-.5,ang:-1.8,len:.2,curve:0,th:.08},{x:-.05,y:-.52,ang:-1.5,len:.16,curve:0,th:.07},{x:.1,y:-.5,ang:-1.3,len:.13,curve:0,th:.06}],cheek:[{x:-.1,y:.35,ang:2.4,len:.24,th:.07}],crest:0,whisk:0},
 wing:{span:2.1,arm:.5,nf:4,fl:[.6,.62,.55,.45],sweep:.15,fspread:.3,scallop:.16,e0:.28,amp:.6,fold:.5,lag:.5,thick:.055},
 leg:{len:.58,thick:.17},tail:{len:.8,thick:.22,end:'saw',droop:.05,sway:.12,lag:1.0},
 plates:{kind:'slab',size:.11,n:14,skip:2},scales:1},
terra:{id:'terra',bl:.88,depth:.3,
 col:C([28,16,8],[110,72,38],[206,156,100],[190,150,100],[56,34,18],[170,120,70],[255,210,80],[235,215,170]),
 neck:{len:.62,thick:.14,up:.55,curve:.4,fwd:.4},
 head:{kind:'beak',hl:.46,hh:.14,brow:.2,snoutDrop:.0,snoutH:.2,jaw:.3,horns:[],cheek:[],crest:2,whisk:0},
 wing:{span:2.3,arm:.7,nf:2,fl:[.64,.5],sweep:.5,fspread:.55,scallop:.06,e0:.3,amp:.6,fold:.3,lag:.9,thick:.03},
 leg:{len:.34,thick:.085},tail:{len:.7,thick:.08,end:'tuft',droop:.12,sway:.36,lag:2.2},
 plates:{kind:'ridge',size:.04,n:18,skip:1},scales:1}
};
const RATE={vaerath:3.4,aguja:6.4,escarlata:3.6,dorado:5,brasa:7,plata:4.4,umbra:3.1,terra:5.4};
const ORDER=['aguja','escarlata','dorado','brasa','plata','umbra','terra'];

// ---------- utilidades ----------
function ik(l1,l2,tx,ty,dir){const d=Math.hypot(tx,ty),dd=clamp(d,Math.abs(l1-l2)+.001,l1+l2-.001),a=Math.atan2(ty,tx),c=(l1*l1+dd*dd-l2*l2)/(2*l1*dd),b=Math.acos(clamp(c,-1,1))*dir;
 const ex=Math.cos(a+b)*l1,ey=Math.sin(a+b)*l1,k=d>0?dd/d:1;return[ex,ey,tx*k,ty*k]}
function poly(x,pts,close=1){x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));if(close)x.closePath()}
function smooth(x,pts,close){const n=pts.length;x.moveTo((pts[0][0]+pts[1][0])/2,(pts[0][1]+pts[1][1])/2);for(let i=1;i<n-1;i++)x.quadraticCurveTo(pts[i][0],pts[i][1],(pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2);if(close)x.closePath()}
function spikeP(x,bx,by,ang,len,th,curve){const nx=-Math.sin(ang),ny=Math.cos(ang),tx=bx+Math.cos(ang)*len+nx*curve*len*.5,ty=by+Math.sin(ang)*len+ny*curve*len*.5;
 x.beginPath();x.moveTo(bx+nx*th,by+ny*th);x.quadraticCurveTo(bx+Math.cos(ang)*len*.55+nx*(th*.6+curve*len*.45),by+Math.sin(ang)*len*.55+ny*(th*.6+curve*len*.45),tx,ty);x.quadraticCurveTo(bx+Math.cos(ang)*len*.55+nx*(-th*.6+curve*len*.45),by+Math.sin(ang)*len*.55+ny*(-th*.6+curve*len*.45),bx-nx*th,by-ny*th);x.closePath()}
const shade=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];

// ---------- espina ----------
function buildSpine(d,P){
 const L=d.bl,t=P.t,N=d.neck,T=d.tail,pts=[],th=[];
 // cola (de la punta hacia la cadera)
 const nt=16,hip=[-.42*L,.02],tail=[];let ang=Math.PI-.05+T.droop*1.0,px=hip[0],py=hip[1];
 tail.push([px,py,T.thick*.95]);
 for(let i=1;i<=nt;i++){const s=i/nt,seg=T.len/nt;
  ang=Math.PI+T.droop*(1-s)*(1.2)+Math.sin(t*P.tw-s*T.lag*TAU*.5+d.seed)*T.sway*(.15+s*.85)*P.sw+P.tailUp*s*s;
  px+=Math.cos(ang)*seg;py+=Math.sin(ang)*seg;tail.push([px,py,Math.max(.012,T.thick*Math.pow(1-s,.85)*.95+.01)])}
 tail.reverse();tail.forEach(p=>{pts.push([p[0],p[1]]);th.push(p[2])});
 // torso
 const bd=d.depth;
 const tor=[[-.30*L,.0,bd*.52],[-.12*L,-.01,bd*.62],[.06*L,-.02,bd*.7],[.22*L,-.04,bd*.66],[.36*L,-.06,N.thick*1.05]];
 tor.forEach(p=>{pts.push([p[0],p[1]+P.bob]);th.push(p[2])});
 // cuello
 const nn=10,nb=[.36*L,-.06+P.bob];let a=-(N.up)*(P.neckK==null?1:P.neckK),x=nb[0],y=nb[1];
 for(let i=1;i<=nn;i++){const s=i/nn,seg=N.len/nn;
  a=lerp(-N.up*(P.neckK==null?1:P.neckK),-N.fwd+P.headPitch,Math.pow(s,.8))+Math.sin(s*Math.PI)*N.curve*.35-Math.sin(t*P.nw+s*1.2+d.seed)*.05*P.sw+P.neckLift*(1-s)*0;
  x+=Math.cos(a)*seg;y+=Math.sin(a)*seg;pts.push([x,y]);th.push(lerp(N.thick*1.0,N.thick*.62,Math.pow(s,.8)))}
 return{pts,th,head:[x,y,a],hip,nb,nt}}
function outline(sp){const{pts,th}=sp,U=[],Lw=[],n=pts.length;
 for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)];let tx=b[0]-a[0],ty=b[1]-a[1];const l=Math.hypot(tx,ty)||1;tx/=l;ty/=l;
  const nx=ty,ny=-tx;U.push([pts[i][0]+nx*th[i],pts[i][1]+ny*th[i],nx,ny,tx,ty]);Lw.push([pts[i][0]-nx*th[i]*.92,pts[i][1]-ny*th[i]*.92])}
 return{U,Lw}}

// ---------- cabeza ----------
function drawHead(x,d,P,info){
 const H=d.head,c=d.col,hl=H.hl,hh=H.hh,mo=P.mouth;
 x.save();x.translate(info.head[0],info.head[1]);x.rotate(info.head[2]+(P.headYaw||0));
 const dk=rgb(c.a),mid=rgb(c.b),hi=rgb(c.c),sn=H.snoutDrop,tipTop=-.5+sn*.8,tipH=H.snoutH,lipTip=tipTop+tipH;
 // detalles detrás: cuernos, cresta, volante
 const horn=(h)=>{x.fillStyle=rgb(shade(c.bone,.55));x.strokeStyle='rgba(0,0,0,.4)';x.lineWidth=.004;spikeP(x,h.x*hl*2.2,h.y*hh*1.6,h.ang,h.len,h.th,h.curve);x.fill();x.stroke();
  x.strokeStyle=rgb(c.bone,.5);x.lineWidth=.005;x.beginPath();x.moveTo(h.x*hl*2.2,h.y*hh*1.6-h.th*.4);x.lineTo(h.x*hl*2.2+Math.cos(h.ang)*h.len*.7,h.y*hh*1.6+Math.sin(h.ang)*h.len*.7-h.th*.3);x.stroke()};
 if(H.frill){x.fillStyle=rgb(c.mem,.95);x.strokeStyle=rgb(c.memE,.7);x.lineWidth=.006;for(let k=0;k<7;k++){const aa=-2.85+k*.34+Math.sin(P.t*1.3+k)*.04;x.beginPath();x.moveTo(-.1*hl,-.1*hh);x.lineTo(-.1*hl+Math.cos(aa-.12)*.26,-.1*hh+Math.sin(aa-.12)*.26);x.lineTo(-.1*hl+Math.cos(aa+.12)*.26,-.1*hh+Math.sin(aa+.12)*.26);x.closePath();x.fill();x.stroke()}}
 if(H.crest===1){x.fillStyle=rgb(c.mem,.9);x.beginPath();x.moveTo(-.1*hl,-hh*.5);x.quadraticCurveTo(-.55*hl,-hh*1.5,-.9*hl,-hh*.9);x.quadraticCurveTo(-.6*hl,-hh*.7,-.25*hl,-hh*.1);x.closePath();x.fill()}
 if(H.crest===2){x.fillStyle=rgb(shade(c.b,.85));x.beginPath();x.moveTo(.0,-hh*.5);x.quadraticCurveTo(-.5*hl,-hh*2.4,-1.35*hl,-hh*2.2);x.quadraticCurveTo(-.9*hl,-hh*1.3,-.25*hl,-hh*.1);x.closePath();x.fill();x.strokeStyle=rgb(c.c,.5);x.lineWidth=.005;x.stroke()}
 H.horns.forEach(horn);
 // mandíbula inferior (detrás del cráneo)
 x.save();x.translate(.05*hl,.14*hh);x.rotate(mo*.5);
 const jd=H.jaw;let jp=[[-.05*hl,-.02*hh],[.52*hl,(lipTip+.02-.14)*hh],[.95*hl,(lipTip+.02-.14)*hh],[.92*hl,(lipTip+.06+jd*.35-.14)*hh],[.5*hl,(.4+jd*.3-.14)*hh],[.05*hl,(.5+jd*.4-.14)*hh],[-.12*hl,(.3-.14)*hh]];
 if(H.kind==='beak'){jp[2][0]=1.0*hl;jp[3]=[.96*hl,(lipTip+.0-.14)*hh];jp[4]=[.5*hl,(.3-.14)*hh]}
 if(H.kind==='slab'){jp[3][1]+=.08*hh;jp[4][1]+=.1*hh;jp[5][1]+=.1*hh}
 let g=x.createLinearGradient(0,-.1*hh,0,.7*hh);g.addColorStop(0,dk);g.addColorStop(1,rgb(shade(c.belly,.7)));x.fillStyle=g;x.beginPath();smooth(x,jp,1);x.fill();
 x.strokeStyle='rgba(0,0,0,.5)';x.lineWidth=.005;x.stroke();
 // dientes inferiores
 x.fillStyle=rgb(c.bone,.9);for(let k=0;k<4;k++){const tx=.35*hl+k*.15*hl,ty=(lipTip-.14-.02)*hh+(.52*hl-tx)*0;spikeP(x,tx,(lipTip-.12)*hh-(k*.02*hh),-1.5,.04,.011,0);x.fill()}
 x.restore();
 // cráneo / hocico superior
 let up=[[-.34*hl,0],[-.28*hl,-.34*hh],[-.1*hl,-.5*hh],[.12*hl,-(.5+H.brow*.2)*hh],[.3*hl,(tipTop+.1)*hh],[.62*hl,tipTop*hh],[.98*hl,(tipTop-.02)*hh],[1.04*hl,(tipTop+tipH*.5)*hh],[.97*hl,lipTip*hh],[.6*hl,(lipTip+.02)*hh],[.2*hl,.12*hh],[-.05*hl,.2*hh],[-.25*hl,.35*hh]];
 if(H.kind==='beak'){up[6]=[1.12*hl,(tipTop+.05)*hh];up[7]=[1.14*hl,(tipTop+tipH*.6)*hh];up[8]=[1.0*hl,lipTip*hh]}
 if(H.kind==='horse'){up[4]=[.32*hl,(tipTop+.05)*hh];up[5]=[.66*hl,(tipTop+.05)*hh]}
 if(H.kind==='ram'||H.kind==='broad'){up[5]=[.62*hl,(tipTop-.06)*hh];up[6]=[.98*hl,(tipTop+.02)*hh]}
 g=x.createLinearGradient(0,-hh*.7,0,hh*.5);g.addColorStop(0,rgb(mix(c.b,c.c,.35)));g.addColorStop(.5,mid);g.addColorStop(1,dk);x.fillStyle=g;x.beginPath();smooth(x,up,1);x.fill();
 x.strokeStyle='rgba(0,0,0,.55)';x.lineWidth=.006;x.stroke();
 // brillo del borde superior
 x.strokeStyle=rgb(c.c,.6);x.lineWidth=.007;x.beginPath();x.moveTo(-.2*hl,-.42*hh);x.quadraticCurveTo(.1*hl,-(.54+H.brow*.2)*hh,.6*hl,(tipTop-.02)*hh);x.stroke();
 // placas del cráneo / pómulo
 x.fillStyle=rgb(shade(c.b,.7),.7);x.beginPath();x.ellipse(-.02*hl,.02*hh,.2*hl,.2*hh,.3,0,TAU);x.fill();
 if(H.kind==='broad'||H.kind==='slab'||H.kind==='ram'){x.strokeStyle=rgb(c.bone,.28);x.lineWidth=.006;for(let k=0;k<3;k++){x.beginPath();x.moveTo((.1+k*.18)*hl,(tipTop+.12)*hh);x.lineTo((.16+k*.18)*hl,(tipTop+.04)*hh);x.stroke()}}
 // ceja y ojo
 x.strokeStyle='rgba(0,0,0,.75)';x.lineWidth=.011;x.beginPath();x.moveTo(.02*hl,-.3*hh);x.lineTo(.3*hl,(-.16-H.brow*.08)*hh);x.stroke();
 const ey=-.17*hh,ex=.2*hl;x.save();x.shadowColor=rgb(c.eye);x.shadowBlur=.04;x.fillStyle=rgb(c.eye);x.beginPath();x.ellipse(ex,ey,.045*hl+.006,.028*hh+.004,.18,0,TAU);x.fill();x.restore();
 x.fillStyle='#080408';x.beginPath();x.ellipse(ex+.004,ey,.008,.03*hh+.003,.18,0,TAU);x.fill();
 // fosa nasal
 x.fillStyle='rgba(0,0,0,.7)';x.beginPath();x.ellipse(.9*hl,(tipTop+.07)*hh,.014,.008,.3,0,TAU);x.fill();
 // dientes superiores
 x.fillStyle=rgb(c.bone,.95);for(let k=0;k<4;k++){const tx=(.4+k*.15)*hl;spikeP(x,tx,(lipTip+.0)*hh,1.57,.036,.01,0);x.fill()}
 // mejillas con espinas
 H.cheek.forEach(h=>{x.fillStyle=rgb(shade(c.bone,.6));spikeP(x,h.x*hl*2,h.y*hh*1.2,h.ang,h.len,h.th,.1);x.fill()});
 // bigotes (serpentino)
 if(H.whisk){x.strokeStyle=rgb(c.c,.7);x.lineWidth=.006;for(let k=0;k<H.whisk;k++){x.beginPath();x.moveTo(.8*hl,(lipTip-.1)*hh);x.quadraticCurveTo(.5*hl,(lipTip+.9)*hh,-.1*hl+Math.sin(P.t*3+k)*.03,(lipTip+.6+k*.25)*hh+Math.sin(P.t*2+k)*.04);x.stroke()}}
 // brasa al abrir la boca
 x.restore()}

// ---------- cola: extremos ----------
function tailEnd(x,d,sp,P){const T=d.tail,c=d.col,pts=sp.pts,a=pts[0],b=pts[1];const ang=Math.atan2(a[1]-b[1],a[0]-b[0]);const w=sp.th[0];
 x.save();x.translate(a[0],a[1]);x.rotate(ang);
 const bone=rgb(shade(c.bone,.8)),dark='rgba(0,0,0,.5)';
 switch(T.end){
 case'club':{ // MAZA ósea claramente reconocible
  const R=.15;x.fillStyle=bone;let g=x.createRadialGradient(R*.4,-R*.35,.01,R*.7,0,R*1.5);g.addColorStop(0,rgb(c.bone));g.addColorStop(1,rgb(shade(c.bone,.35)));x.fillStyle=g;
  x.beginPath();x.moveTo(-.02,-w*.9);x.bezierCurveTo(.06,-R*1.2,R*1.35,-R*1.55,R*2.05,-R*.5);x.bezierCurveTo(R*2.3,0,R*2.1,R*.55,R*1.8,R*.9);x.bezierCurveTo(R*1.2,R*1.5,.06,R*1.2,-.02,w*.9);x.closePath();x.fill();x.strokeStyle=dark;x.lineWidth=.006;x.stroke();
  x.strokeStyle='rgba(60,50,30,.55)';x.lineWidth=.006;for(let k=0;k<3;k++){x.beginPath();x.moveTo(R*(.5+k*.4),-R*(1.05-k*.15));x.quadraticCurveTo(R*(.7+k*.4),0,R*(.5+k*.4),R*(1.05-k*.15));x.stroke()}
  x.fillStyle=rgb(shade(c.bone,.7));[[.75,-1.35,-1.45],[1.4,-1.3,-1.1],[2.0,-.7,-.5],[1.95,.7,.55],[1.35,1.25,1.1],[.7,1.15,1.5]].forEach(s=>{spikeP(x,R*s[0]*.98,R*s[1]*.9,s[2],.075,.03,0);x.fill();x.stroke()});
  break}
 case'spade':{x.fillStyle=rgb(c.mem);x.strokeStyle=rgb(c.memE,.8);x.lineWidth=.006;x.beginPath();x.moveTo(0,-w);x.quadraticCurveTo(.1,-.2,.34,0);x.quadraticCurveTo(.1,.2,0,w);x.quadraticCurveTo(.07,0,0,-w);x.fill();x.stroke();x.beginPath();x.moveTo(.01,0);x.lineTo(.3,0);x.stroke();break}
 case'blades':{x.fillStyle=bone;[-1,1].forEach(s=>{x.beginPath();x.moveTo(0,s*w*.8);x.quadraticCurveTo(.2,s*.26,.36,s*.2);x.quadraticCurveTo(.2,s*.08,.05,s*.0);x.closePath();x.fill();x.strokeStyle=dark;x.lineWidth=.005;x.stroke()});x.beginPath();x.moveTo(-.02,-w*.7);x.lineTo(.3,0);x.lineTo(-.02,w*.7);x.closePath();x.fillStyle=rgb(shade(c.bone,.55));x.fill();break}
 case'fan':{for(let k=-3;k<=3;k++){const aa=k*.17;x.strokeStyle=rgb(mix(c.b,c.c,.5+k*.06),.9);x.lineWidth=.012;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(.16,aa*.3,.32+Math.abs(k)*-.02,aa*.7+Math.sin(P.t*3+k)*.02);x.stroke()}x.fillStyle=rgb(c.mem,.7);x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(.2,-.2,.3,-.2);x.lineTo(.3,.2);x.quadraticCurveTo(.2,.2,0,0);x.fill();break}
 case'spikes':{x.fillStyle=bone;for(let k=0;k<7;k++){const s=k/7,px=s*.34;[-1,1].forEach(sd=>{spikeP(x,px,sd*w*(1-s)*.8,sd*(-1.2-s*.2)+Math.PI*0*0,.1+.02*s,.03,0);x.fill()})}spikeP(x,.02,0,0,.2,.04,0);x.fill();break}
 case'saw':{x.fillStyle=bone;for(let k=0;k<6;k++){const px=.0+k*.07;[-1,1].forEach(sd=>{x.beginPath();x.moveTo(px,sd*w*.9);x.lineTo(px+.06,sd*(w+.12));x.lineTo(px+.1,sd*w*.9);x.closePath();x.fill()})}x.fillStyle=rgb(shade(c.bone,.6));x.beginPath();x.moveTo(0,-w);x.lineTo(.46,0);x.lineTo(0,w);x.closePath();x.fill();x.strokeStyle=dark;x.lineWidth=.005;x.stroke();break}
 case'tuft':{for(let k=-2;k<=2;k++){x.strokeStyle=rgb(mix(c.b,c.c,.6),.85);x.lineWidth=.011;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(.1,k*.05+Math.sin(P.t*4+k)*.02,.22,k*.09+Math.sin(P.t*3+k*2)*.03);x.stroke()}break}
 }x.restore()}

// ---------- alas ----------
function wingProj(r,e,s,side){const ce=Math.cos(e),vx=-Math.sin(s)*ce,vy=Math.sin(e),vz=side*Math.cos(s)*ce;return[vx*r+vz*r*-.3,-vy*r+vz*r*.2,vz]}
function drawWing(x,d,P,info,side){
 const W=d.wing,c=d.col,L=d.bl,A=P.amp,ph=P.ph+(side<0?.22:0),span=W.span*L;
 const S=[.16*L,-d.depth*.45+P.bob];const near=side>0;
 const fl=P.fold*(1);const e1=W.e0+W.amp*A*Math.sin(ph)+P.wingBias+(near?P.bank:-P.bank)*.4;
 const fold=clamp(W.fold*A*(.5+.5*Math.cos(ph))+fl,0,1.4);
 const s1=W.sweep*(.7+.5*(1-A))+fold*.25;
 const a1=W.arm*span*.5,a2=W.arm*span*.5;
 const p1=wingProj(a1,e1,s1,side),E=[S[0]+p1[0],S[1]+p1[1]];
 const e2=e1-fold*.85-.12*Math.sin(ph-.5)*A,s2=s1+fold*.55,p2=wingProj(a2,e2,s2,side),Wr=[E[0]+p2[0],E[1]+p2[1]];
 const tips=[],nf=W.nf;
 for(let i=0;i<nf;i++){const u=nf>1?i/(nf-1):0;
  const ei=e2-(u-.3)*.5*(1+fold*.6)-W.lag*A*Math.cos(ph-.2)*(.3+u*.7)*.55+(i===0?.12:0),si=s2+W.fspread*(i+.4)*.9+fold*.4*u;
  const pf=wingProj(W.fl[i]*span*(1-fold*.22),ei,si,side);tips.push([Wr[0]+pf[0],Wr[1]+pf[1]])}
 const att=[-.2*L,-d.depth*.15+P.bob+.05];
 // membrana
 const mc=c.mem,me=c.memE;
 x.save();
 const g=x.createLinearGradient(Wr[0],Wr[1],tips[nf-1][0],tips[nf-1][1]);g.addColorStop(0,rgb(shade(mc,near?1.15:.78),.97));g.addColorStop(.65,rgb(mix(mc,me,.3),.94));g.addColorStop(1,rgb(mix(mc,me,.55),.9));
 x.fillStyle=g;x.beginPath();x.moveTo(S[0],S[1]);x.lineTo(E[0],E[1]);x.lineTo(Wr[0],Wr[1]);x.lineTo(tips[0][0],tips[0][1]);
 for(let i=1;i<nf;i++){const a=tips[i-1],b=tips[i],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,k=W.scallop;x.quadraticCurveTo(mx+(Wr[0]-mx)*k*1.4,my+(Wr[1]-my)*k*1.4,b[0],b[1])}
 {const a=tips[nf-1],b=att,mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,k=W.scallop;x.quadraticCurveTo(mx+(Wr[0]-mx)*k*1.1,my+(Wr[1]-my)*k*1.1+.02,b[0],b[1])}
 x.closePath();x.fill();
 // venas y huesos
 x.strokeStyle=rgb(shade(c.a,.8),.85);x.lineCap='round';
 x.lineWidth=W.thick*.38;tips.forEach(t=>{x.beginPath();x.moveTo(Wr[0],Wr[1]);x.lineTo(t[0],t[1]);x.stroke()});
 x.strokeStyle='rgba(0,0,0,.18)';x.lineWidth=W.thick*.18;for(let i=0;i<nf;i++){const t=tips[i];for(let k=1;k<3;k++){x.beginPath();x.moveTo(lerp(att[0],Wr[0],.3),lerp(att[1],Wr[1],.3));x.lineTo(lerp(Wr[0],t[0],.4+k*.2),lerp(Wr[1],t[1],.4+k*.2));x.stroke()}}
 x.strokeStyle=rgb(c.b,.95);x.lineWidth=W.thick*1.1;x.beginPath();x.moveTo(S[0],S[1]);x.lineTo(E[0],E[1]);x.lineTo(Wr[0],Wr[1]);x.stroke();
 x.strokeStyle=rgb(c.c,.5);x.lineWidth=W.thick*.4;x.beginPath();x.moveTo(S[0],S[1]-.008);x.lineTo(E[0],E[1]-.008);x.lineTo(Wr[0],Wr[1]-.008);x.stroke();
 // borde con luz
 x.strokeStyle=rgb(me,.55);x.lineWidth=.005;x.beginPath();x.moveTo(tips[0][0],tips[0][1]);for(let i=1;i<nf;i++){const a=tips[i-1],b=tips[i],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;x.quadraticCurveTo(mx+(Wr[0]-mx)*W.scallop*1.4,my+(Wr[1]-my)*W.scallop*1.4,b[0],b[1])}x.stroke();
 // garra del ala
 x.fillStyle=rgb(c.bone);const lead=tips[0];spikeP(x,Wr[0],Wr[1],Math.atan2(lead[1]-Wr[1],lead[0]-Wr[0])-.9,.07+W.thick,.012,.2);x.fill();
 x.restore();return{wrist:Wr,tips}}

// ---------- patas ----------
function leg(x,d,hx,hy,ph,P,hind,near){
 const c=d.col,len=d.leg.len,th=d.leg.thick,l1=len*(hind?.56:.5),l2=len*(hind?.5:.52),gy=P.gy;
 let tx,ty;
 if(P.walk!=null){const s=Math.sin(ph*TAU),cs=Math.cos(ph*TAU),stride=P.stride*d.bl*.3;tx=hx+s*stride*(hind?.85:1);ty=gy-Math.max(0,cs)*len*.28*P.lift;if(Math.cos(ph*TAU)<0)ty=gy}
 else{const tk=P.tuck||0;tx=hx+(hind?-.16-.2*tk:.1-.06*tk)*d.bl+Math.sin(P.t*1.6+ph*5)*.02;ty=hy+len*(.58-.34*tk)+(hind?.0:-.02)}
 const dirK=hind?-1:1;let[ex,ey,fx,fy]=ik(l1,l2,tx-hx,ty-hy,hind?1:-1);if(isNaN(ex)){ex=0;ey=l1;fx=0;fy=l1+l2}
 x.lineCap='round';x.lineJoin='round';
 const body=rgb(shade(c.b,near?.78:.5)),dk=rgb(shade(c.a,near?1:.6));
 // muslo/hombro
 x.fillStyle=body;x.beginPath();x.ellipse(hx,hy,th*(hind?1.25:1.05),th*(hind?1.5:1.25),hind?-.3:.2,0,TAU);x.fill();
 x.strokeStyle=body;x.lineWidth=th*1.05;x.beginPath();x.moveTo(hx,hy);x.lineTo(hx+ex,hy+ey);x.stroke();
 x.lineWidth=th*.8;x.beginPath();x.moveTo(hx+ex,hy+ey);x.lineTo(hx+fx,hy+fy);x.stroke();
 x.fillStyle=body;x.beginPath();x.arc(hx+ex,hy+ey,th*.62,0,TAU);x.fill();
 if(near){x.strokeStyle=rgb(c.c,.4);x.lineWidth=th*.2;x.beginPath();x.moveTo(hx+th*.2,hy-th*.2);x.lineTo(hx+ex+th*.2,hy+ey-th*.2);x.stroke()}
 // pie y garras
 const fxp=hx+fx,fyp=hy+fy;x.fillStyle=dk;x.beginPath();x.ellipse(fxp+th*.45,fyp-th*.05,th*.95,th*.42,0,0,TAU);x.fill();
 x.fillStyle=rgb(c.bone);for(let k=0;k<3;k++){spikeP(x,fxp+th*(.85+k*.1),fyp-th*.1+k*th*.12,.5+k*.12,th*.55,th*.14,0);x.fill()}}

// ---------- dibujo completo ----------
function plates(x,d,O,sp,P){const pl=d.plates,c=d.col,n=pl.n,U=O.U,i0=2,i1=U.length-4;
 for(let k=0;k<n;k++){const f=k/(n-1),i=Math.round(lerp(i1,i0,f));if(i<1||i>=U.length)continue;const u=U[i],th=sp.th[i];
  const prof=1-Math.pow(Math.abs(f-.38)*1.4,2)*.5,sz=pl.size*(.55+.65*prof)*(f>.82?.7:1);
  const ang=Math.atan2(-u[3],-u[2]*-1);const nx=u[2],ny=u[3],tx=u[4],ty=u[5];
  const bx=u[0],by=u[1],lean=.35;
  if(pl.kind==='slab'){ // placas dorsales gruesas
   x.fillStyle=rgb(mix(shade(c.b,.8),c.bone,.12));x.strokeStyle='rgba(0,0,0,.65)';x.lineWidth=.005;x.beginPath();const w=sz*.62;
   x.moveTo(bx-tx*w*.9,by-ty*w*.9);x.lineTo(bx-tx*w*.5+nx*sz*1.25-tx*sz*.35,by-ty*w*.5+ny*sz*1.25-ty*sz*.35);x.lineTo(bx+tx*w*.4+nx*sz*1.15-tx*sz*.55,by+ty*w*.4+ny*sz*1.15-ty*sz*.55);x.lineTo(bx+tx*w*.9,by+ty*w*.9);x.closePath();x.fill();x.stroke();
   x.strokeStyle=rgb(c.c,.35);x.lineWidth=.004;x.beginPath();x.moveTo(bx-tx*w*.5+nx*sz*.4,by-ty*w*.5+ny*sz*.4);x.lineTo(bx-tx*w*.4+nx*sz*1.1-tx*sz*.3,by-ty*w*.4+ny*sz*1.1-ty*sz*.3);x.stroke()}
  else if(pl.kind==='spine'||pl.kind==='sail'){const h=pl.kind==='sail'?sz:sz*1.1;x.fillStyle=rgb(shade(c.bone,.7),.95);x.beginPath();x.moveTo(bx-tx*.016,by-ty*.016);x.lineTo(bx+nx*h-tx*h*.5,by+ny*h-ty*h*.5);x.lineTo(bx+tx*.016,by+ty*.016);x.closePath();x.fill();
   if(pl.kind==='sail'&&k>0){x.strokeStyle=rgb(c.memE,.5)}}
  else {x.fillStyle=rgb(shade(c.c,.7),.9);x.beginPath();x.moveTo(bx-tx*sz*.55,by-ty*sz*.55);x.quadraticCurveTo(bx+nx*sz*1.2-tx*sz*.2,by+ny*sz*1.2-ty*sz*.2,bx+tx*sz*.6,by+ty*sz*.6);x.closePath();x.fill()}}
 if(pl.kind==='sail'){ // membrana de la vela dorsal
  x.fillStyle=rgb(c.mem,.8);x.strokeStyle=rgb(c.memE,.6);x.lineWidth=.005;x.beginPath();let first=1,prev;
  for(let k=0;k<n;k++){const f=k/(n-1),i=Math.round(lerp(i1,i0,f));if(i<1||i>=U.length)continue;const u=U[i],sz=pl.size*(.55+.65*(1-Math.pow(Math.abs(f-.38)*1.4,2)*.5));const px=u[0]+u[2]*sz-u[4]*sz*.5,py=u[1]+u[3]*sz-u[5]*sz*.5;if(first){x.moveTo(u[0],u[1]);first=0}x.lineTo(px,py)}
  for(let k=n-1;k>=0;k--){const f=k/(n-1),i=Math.round(lerp(i1,i0,f));if(i<1||i>=U.length)continue;x.lineTo(U[i][0],U[i][1])}x.closePath();x.fill();x.stroke()}}

function draw(x,d,P0,rider){
 const P=Object.assign({t:0,ph:0,amp:1,bob:0,tw:2.2,nw:1.4,sw:1,mouth:0,headPitch:0,headYaw:0,tailUp:0,neckLift:0,bank:0,wingBias:0,fold:0,gy:.95,walk:null,stride:1,lift:1,tuck:0},P0);
 d.seed=d.seed||0;
 const sp=buildSpine(d,P),O=outline(sp),c=d.col,L=d.bl;x.save();x.lineJoin='round';
 // ala lejana
 const far=drawWing(x,d,P,sp,-1);
 // patas lejanas
 const hip=[-.28*L,d.depth*.3+P.bob],sh=[.2*L,d.depth*.32+P.bob];
 leg(x,d,hip[0]+.04,hip[1],(P.walk||0)+.25,P,1,0);leg(x,d,sh[0]+.03,sh[1],(P.walk||0)+.75,P,0,0);
 // cuerpo
 const g=x.createLinearGradient(0,-d.depth*1.0,0,d.depth*.9);g.addColorStop(0,rgb(mix(c.b,c.c,.28)));g.addColorStop(.35,rgb(c.b));g.addColorStop(.75,rgb(c.a));g.addColorStop(1,rgb(mix(c.a,c.belly,.45)));
 x.fillStyle=g;x.beginPath();const{U,Lw}=O;x.moveTo(U[0][0],U[0][1]);for(let i=1;i<U.length;i++)x.lineTo(U[i][0],U[i][1]);for(let i=Lw.length-1;i>=0;i--)x.lineTo(Lw[i][0],Lw[i][1]);x.closePath();x.fill();
 x.save();x.clip();
 // vientre claro
 x.fillStyle=rgb(c.belly,.55);x.beginPath();for(let i=2;i<Lw.length-4;i++){const a=Lw[i],p=sp.pts[i],q=[lerp(a[0],p[0],.5),lerp(a[1],p[1],.5)];i===2?x.moveTo(a[0],a[1]):x.lineTo(a[0],a[1])}for(let i=Lw.length-5;i>=2;i--){const a=Lw[i],p=sp.pts[i];x.lineTo(lerp(a[0],p[0],.55),lerp(a[1],p[1],.55))}x.closePath();x.fill();
 // escamas: filas de arcos
 x.strokeStyle='rgba(0,0,0,.2)';x.lineWidth=.0035;for(let i=3;i<sp.pts.length-3;i+=1){const p=sp.pts[i],t=sp.th[i];for(let k=-2;k<=2;k++){const oy=k*t*.38,ox=(k%2)*.012;x.beginPath();x.arc(p[0]+ox,p[1]+oy,t*.2,.2,Math.PI-.2);x.stroke()}}
 x.strokeStyle=rgb(c.c,.14);for(let i=4;i<sp.pts.length-3;i+=2){const p=sp.pts[i],t=sp.th[i];for(let k=-2;k<=0;k++){x.beginPath();x.arc(p[0],p[1]+k*t*.38-t*.04,t*.2,3.5,5.9);x.stroke()}}
 // volumen: sombra inferior y luz superior
 const sg=x.createLinearGradient(0,-d.depth,0,d.depth);sg.addColorStop(0,'rgba(255,200,140,.10)');sg.addColorStop(.4,'rgba(0,0,0,0)');sg.addColorStop(1,'rgba(0,0,0,.4)');x.fillStyle=sg;x.fillRect(-2,-1,4,2);
 x.restore();
 x.strokeStyle='rgba(0,0,0,.55)';x.lineWidth=.006;x.stroke();
 // borde superior iluminado
 x.strokeStyle=rgb(c.c,.55);x.lineWidth=.008;x.beginPath();x.moveTo(U[2][0],U[2][1]);for(let i=3;i<U.length;i++)x.lineTo(U[i][0],U[i][1]);x.stroke();
 // placas dorsales
 plates(x,d,O,sp,P);
 // cola: extremo
 tailEnd(x,d,sp,P);
 // patas cercanas
 leg(x,d,hip[0],hip[1],(P.walk||0)+.75*0,P,1,1);leg(x,d,sh[0],sh[1],(P.walk||0)+.5,P,0,1);
 // jinete
 const sad=sp.pts[sp.nt+4];const info={head:sp.head,saddle:[sad[0],sad[1]-sp.th[sp.nt+4]*.9],sa:Math.atan2(sp.pts[sp.nt+5][1]-sp.pts[sp.nt+3][1],sp.pts[sp.nt+5][0]-sp.pts[sp.nt+3][0]),spine:sp};
 if(rider)rider(x,info);
 // cabeza
 drawHead(x,d,P,sp);
 // ala cercana
 const near=drawWing(x,d,P,sp,1);
 x.restore();return info}
// Vuelo continuo: el aleteo nunca se detiene. El planeo es una fase breve de amplitud reducida (>=.34) con ritmo más lento pero siempre en movimiento.
function flightState(id,seed){return{id,seed,ph:seed*1.7,amp:1,glide:0,t:0}}
function flight(f,dt,t){const rate=RATE[f.id]||4,sd=f.seed;
 const g=Math.sin(t*.29+sd*2.3)*.7+Math.sin(t*.113+sd*5.1)*.5; // >.55 → planeo breve
 const tg=g>.55?1:0;f.glide+=(tg-f.glide)*Math.min(1,dt*1.4);
 const spd=(1+.2*Math.sin(t*.41+sd))*(1-.68*f.glide);f.ph+=rate*spd*dt;
 f.amp=1-.66*f.glide+.06*Math.sin(t*.9+sd);
 return{t,ph:f.ph,amp:f.amp,bob:-Math.sin(f.ph)*.022*f.amp,tw:1.8+sd*.15,nw:1.2,tailUp:-.05+.08*Math.cos(f.ph-.6)*f.amp,headPitch:.08*Math.sin(t*.6+sd),bank:0,tuck:1,neckK:.85}}
function footOff(d){return d.depth*.3+d.leg.len*.58+.05}
return{D,ORDER,draw,ik,flightState,flight,footOff,RATE}})();
