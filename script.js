const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],C=window.CARTA;
let A,master,mus,sfx,NB,windG,musicOn=true,muted=false,mood=0,scene=1,busy=0,sealed=0,skipped=0,touched=0,P=[],full=[],tot=0,raf,ci=0;
// ---------- Audio (sintetizado con WebAudio: sin archivos, libre de derechos) ----------
function initAudio(){if(A)return;A=new(window.AudioContext||window.webkitAudioContext)();master=A.createGain();master.gain.value=+$('#vol').value;master.connect(A.destination);
mus=A.createGain();mus.gain.value=.5;mus.connect(master);sfx=A.createGain();sfx.gain.value=.9;sfx.connect(master);
const n=A.sampleRate*2;NB=A.createBuffer(1,n,A.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;wind();loop()}
const noise=()=>{const s=A.createBufferSource();s.buffer=NB;s.loop=true;return s};
function wind(){const s=noise(),f=A.createBiquadFilter(),g=A.createGain(),l=A.createOscillator(),lg=A.createGain();f.type='bandpass';f.frequency.value=400;f.Q.value=.8;g.gain.value=.25;l.frequency.value=.13;lg.gain.value=250;l.connect(lg);lg.connect(f.frequency);s.connect(f);f.connect(g);g.connect(sfx);s.start();l.start();windG=g}
const env=(g,t,a,d,v)=>{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.001,t+a+d)};
function burst(t,d,type,f,v){const s=noise(),fl=A.createBiquadFilter(),g=A.createGain();fl.type=type;fl.frequency.value=f;env(g,t,.01,d,v);s.connect(fl);fl.connect(g);g.connect(sfx);s.start(t);s.stop(t+d+.1)}
function tone(t,f0,f1,d,type,v,out){const o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);env(g,t,.02,d,v);o.connect(g);g.connect(out||sfx);o.start(t);o.stop(t+d+.1)}
const S={door(){const t=A.currentTime;tone(t,70,35,2.5,'sawtooth',.25);burst(t,2.5,'lowpass',200,.7);burst(t+.2,2,'bandpass',900,.12);for(let i=0;i<4;i++)burst(t+2.6+i*.45,.12,'lowpass',300,.4)},
roar(v=.4){const t=A.currentTime;tone(t,180,60,1.6,'sawtooth',v);tone(t,90,40,1.8,'square',v/2);burst(t,1.6,'bandpass',700,v/2)},
crack(){const t=A.currentTime;burst(t,.08,'highpass',2500,.8);burst(t+.07,.15,'bandpass',1500,.6);tone(t,900,200,.12,'square',.2)},
paper(){burst(A.currentTime,.9,'bandpass',3000,.25)},
thunder(){burst(A.currentTime,2.5,'lowpass',160,.8)},
chime(i){const t=A.currentTime;[0,4,7].forEach((s,k)=>{const f=440*2**((s+i*3)/12);tone(t+k*.09,f,f*.99,1.2,'sine',.15)})}};
const play=(n,...a)=>A&&S[n](...a);

// ---- Sonidos nuevos (todo sintetizado) ----
S.rumble=(t,d,v)=>{tone(t,52,30,d,'sawtooth',v*.45);burst(t,d,'lowpass',150,v)};
S.hinge=(t,d,f=92)=>{for(const m of [1,1.5]){const o=A.createOscillator(),g=A.createGain(),fl=A.createBiquadFilter(),l=A.createOscillator(),lg=A.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f*m,t);o.frequency.linearRampToValueAtTime(f*m*1.24,t+d);l.frequency.value=6+Math.random()*4;lg.gain.value=f*m*.045;l.connect(lg);lg.connect(o.frequency);fl.type='bandpass';fl.frequency.value=430;fl.Q.value=5;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.085,t+d*.3);g.gain.linearRampToValueAtTime(.12,t+d*.7);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(fl);fl.connect(g);g.connect(sfx);o.start(t);l.start(t);o.stop(t+d+.1);l.stop(t+d+.1)}for(let i=0;i<8;i++)burst(t+d*i/8+Math.random()*.25,.16,'bandpass',650+Math.random()*900,.16)};
S.clunk=(t,v)=>{tone(t,74,36,.6,'sine',v);burst(t,.28,'lowpass',250,v*.8)};
S.gust=(t,d)=>{const s=noise(),f=A.createBiquadFilter(),g=A.createGain();f.type='bandpass';f.Q.value=.9;f.frequency.setValueAtTime(260,t);f.frequency.exponentialRampToValueAtTime(1500,t+d*.7);f.frequency.exponentialRampToValueAtTime(520,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.5,t+d*.45);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(g);g.connect(sfx);s.start(t);s.stop(t+d+.1)};
S.gate=()=>{const t=A.currentTime;S.gust(t+.1,2.2);S.rumble(t+1.7,3.2,.5);S.hinge(t+1.8,2.9,92);S.hinge(t+1.98,2.9,104);S.gust(t+4.4,2.6);S.clunk(t+6.1,.55);S.clunk(t+6.3,.35);S.gust(t+6.6,2.2);for(let i=0;i<5;i++)burst(t+6.9+i*.42,.12,'lowpass',300,.32)};
S.bell=()=>{const t=A.currentTime;[1,2.01,2.76,4.1].forEach((m,i)=>tone(t,196*m,196*m*.996,3.8-i*.6,'sine',.055/(i+1)))};
S.clank=()=>{const t=A.currentTime;tone(t,900,640,.14,'square',.025);burst(t,.06,'highpass',3200,.05);tone(t+.22,760,560,.12,'square',.02)};
S.flare=()=>{const t=A.currentTime;burst(t,.5,'highpass',2600,.22);tone(t,130,70,.4,'sawtooth',.07)};
S.wax=()=>{const t=A.currentTime;for(let i=0;i<7;i++)burst(t+i*.045+Math.random()*.03,.05,'highpass',3000+Math.random()*2500,.16)};
S.unfold=()=>{const t=A.currentTime;for(let i=0;i<4;i++)burst(t+i*.22,.34,'bandpass',2200+i*500,.12+.04*i)};
S.scratch=()=>{burst(A.currentTime,.05,'highpass',3600,.035)};
const CH=[[110,165,220,262],[87.3,131,175,220],[131,196,262,330],[98,147,196,247]];
function loop(){const ch=CH[ci%4],t=A.currentTime,soft=mood==1;ci++;
ch.forEach(f=>{const o=A.createOscillator(),g=A.createGain(),fl=A.createBiquadFilter();o.type=soft?'sine':'sawtooth';o.frequency.value=f;fl.type='lowpass';fl.frequency.value=soft?900:500+mood*500;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.07,t+2);g.gain.linearRampToValueAtTime(0,t+6.5);o.connect(fl);fl.connect(g);g.connect(mus);o.start(t);o.stop(t+7)});
for(let k=0;k<4;k++){tone(t+k*1.5,ch[(k*2+ci)%4]*2,ch[(k*2+ci)%4]*2,1.6,'triangle',soft?.05:.035,mus);if(mood==2)tone(t+k*1.5,90,35,.5,'sine',.5,mus)}
setTimeout(loop,6000)}
// ---------- Partículas ----------
const cv=$('#fx'),cx=cv.getContext('2d');let W,H,R;
function size(){R=Math.min(devicePixelRatio||1,1.5);W=cv.width=innerWidth*R;H=cv.height=innerHeight*R}addEventListener('resize',size);size();
const rate=()=>document.body.classList.contains('read')?.12:scene==4?2:scene==3?.4:.25;
function ember(){P.push({x:Math.random()*W,y:H+10,vx:(Math.random()-.3)*.4*R,vy:-(.5+Math.random()*1.3)*R,r:(1+Math.random()*2.2)*R,l:1,k:.003+Math.random()*.004,c:'255,'+(110+Math.random()*100|0)+',40'})}
function spark(x,y,c,n){for(let i=0;i<n;i++){const a=Math.random()*6.28,s=1+Math.random()*5;P.push({x:x*R,y:y*R,vx:Math.cos(a)*s*R,vy:(Math.sin(a)*s-2)*R,r:(1+Math.random()*2)*R,l:1,k:.02,c,g:.15*R})}}
(function tick(){cx.clearRect(0,0,W,H);for(let r=rate();r>0;r--)if(Math.random()<r&&P.length<260)ember();cx.globalCompositeOperation='lighter';
P=P.filter(p=>{p.x+=p.vx+Math.sin(p.y/60)*.3;p.y+=p.vy;p.vy+=p.g||0;p.l-=p.k;if(p.l<=0)return false;cx.fillStyle=`rgba(${p.c},${p.l})`;cx.beginPath();cx.arc(p.x,p.y,p.r,0,6.28);cx.fill();return true});requestAnimationFrame(tick)})();
// ---------- Escenas ----------
function go(n){scene=n;$$('.sc').forEach((s,i)=>s.classList.toggle('on',i+1==n));document.body.dataset.s=n;mood=n==3?1:n==4?2:0;windG&&windG.gain.setTargetAtTime(n==4?.55:.25,A.currentTime,1)}
function spawn(){ /* Los dragones ya no son siluetas SVG repetidas: se muestran como una ilustración completa en la escena final. */ }
$('#to').textContent=$('#to2').textContent=C.destinataria;
$('#start').addEventListener('click',e=>{if(!e.target.closest('button'))$('#start').classList.add('fast')});
setInterval(()=>{if(!A||scene>3||document.hidden)return;play(Math.random()<.55?'bell':'clank')},27000);
$('#start button').onclick=()=>{initAudio();A.resume();$('#start').classList.add('off');$('#aud').hidden=false;document.body.classList.add('rev');document.body.dataset.s=1;
setTimeout(()=>play('roar',.15),4000);setInterval(()=>{if(scene>2)return;const f=$('.flash');f.classList.remove('go');void f.offsetWidth;f.classList.add('go');setTimeout(()=>play('thunder'),500);if(Math.random()<.5)setTimeout(()=>play('roar',.12),2500)},11000)};

// ---------- Susurros y detalles ocultos ----------
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=q=>q<.5?2*q*q:1-Math.pow(-2*q+2,2)/2,wh=$('#whisper');let whT;
function whisper(txt,x,y){wh.textContent=txt;wh.style.left=cl(x,100,innerWidth-100)+'px';wh.style.top=Math.max(60,y-30)+'px';wh.classList.remove('on');void wh.offsetWidth;wh.classList.add('on');clearTimeout(whT);whT=setTimeout(()=>wh.classList.remove('on'),2800)}
$$('.hot').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;if(b.classList.contains('torch')){play('flare');spark(x,y,'255,170,60',26)}else{play('chime',3);spark(x,y,'230,220,255',16)}whisper(b.dataset.w,x,y)}));
$$('.hid').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();b.classList.add('on');const r=b.getBoundingClientRect(),x=r.left+r.width/2;play('chime',b.classList.contains('heart')?0:2);spark(x,r.top+r.height/2,'255,200,120',18);whisper(b.dataset.w,x,r.top);setTimeout(()=>b.classList.remove('on'),2800)}));
// ---------- Puertas de Basgiath: apertura real de las dos hojas (CSS 3D) ----------
const REDUCED=matchMedia('(prefers-reduced-motion: reduce)').matches,stg=$('#stage'),itr=$('#interior'),LL=$('#leafL'),LR=$('#leafR'),dorEl=$('#door');
function layoutStage(){const vw=innerWidth,vh=innerHeight,AR=1672/941,port=vw<vh;let sw=Math.max(vw,vh*AR),sh=sw/AR;const z=cl((port?.46:.2)/(.1005*sw/vw),1,2.6);sw*=z;sh*=z;let left=(vw-sw)/2,top=(vh-sh)*.54;if(z>1)top=vh*(port?.62:.58)-sh*.67;top=cl(top,vh-sh,0);left=cl(left,vw-sw,0);
Object.assign(stg.style,{left:left+'px',top:top+'px',width:sw+'px',height:sh+'px',transformOrigin:sw*.4975+'px '+sh*.6705+'px'});stg.style.setProperty('--dw',sw*.1005+'px');stg.style.setProperty('--persp',sw*.1005*3.2+'px')}
layoutStage();addEventListener('resize',()=>{if(!busy)layoutStage()});
function dust(r){P.push({x:(r.left+r.width*(.2+Math.random()*.6))*R,y:(r.top+r.height*(.3+Math.random()*.6))*R,vx:(Math.random()-.5)*.5*R,vy:-(.1+Math.random()*.4)*R,r:(.6+Math.random()*1.6)*R,l:1,k:.006+Math.random()*.006,c:'255,214,150'})}
function openDoors(){if(busy)return;busy=1;const sec=$('#s1');sec.classList.add('opening');let fin=0;const dW=parseFloat(stg.style.getPropertyValue('--dw'))||150,zEnd=Math.max(3.6,(innerWidth/dW)*1.35);
const finish=()=>{if(fin)return;fin=1;document.body.classList.add('inside');go(2)};
play('gate');setTimeout(()=>play('roar',.14),500);
if(REDUCED){LL.style.transform='rotateY(100deg)';LR.style.transform='rotateY(-100deg)';itr.style.opacity=1;stg.style.setProperty('--lt',1);setTimeout(finish,900);return}
const t0=performance.now();let lastDust=0;
(function f(now){try{const t=(now-t0)/1000;
let ang=0;if(t>1.8){if(t<4.6)ang=52*Math.pow((t-1.8)/2.8,2.2);else ang=52+48*(1-Math.pow(1-cl((t-4.6)/2,0,1),3))}
const lt=Math.pow(cl((t-2.1)/4.6,0,1),1.25),sh=t>1.8&&t<5.4?1:0,jx=sh?(Math.sin(t*61)*.35+Math.sin(t*37)*.25):0,br=1-.5*ang/100;
LL.style.transform=`translateX(${jx}px) rotateY(${ang}deg)`;LR.style.transform=`translateX(${-jx}px) rotateY(${-ang}deg)`;LL.firstChild.style.filter=LR.firstChild.style.filter=`brightness(${br})`;
stg.style.setProperty('--lt',lt);itr.style.opacity=t>1.7?1:0;
let cam=1+.045*ease(cl(t/1.8,0,1));if(t>6.6){const p=ease(cl((t-6.6)/1.9,0,1));cam=1.045+(zEnd-1.045)*Math.pow(p,1.6);itr.style.setProperty('--iz',1+.5*p)}
stg.style.transform=`scale(${cam})`;
if(t>2.4&&t<8&&now-lastDust>40){lastDust=now;dust(dorEl.getBoundingClientRect())}
if(t>7.2)finish();if(t<9.6)requestAnimationFrame(f)}catch(e){finish()}})(t0);
setTimeout(finish,12000)}
$('#gate').onclick=openDoors;

$('#seal').onclick=()=>{if(sealed)return;sealed=1;play('crack');setTimeout(()=>play('wax'),60);$('#s2').classList.add('broke');const sb=$('#seal'),r=sb.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;spark(x,y,'224,41,58',50);spark(x,y,'255,170,60',25);
for(let i=0;i<11;i++){const f=document.createElement('i');f.className='frag';f.style.setProperty('--s',3+Math.random()*7+'px');f.style.left=50+(Math.random()-.5)*44+'%';f.style.top=50+(Math.random()-.5)*44+'%';sb.appendChild(f);const an=Math.random()*6.28,d=24+Math.random()*80;f.animate([{transform:'translate(0,0) rotate(0)',opacity:1},{transform:`translate(${Math.cos(an)*d}px,${Math.sin(an)*d+40+Math.random()*60}px) rotate(${Math.random()*540-270}deg)`,opacity:0}],{duration:900+Math.random()*800,easing:'cubic-bezier(.2,.7,.4,1)',fill:'forwards'}).onfinish=()=>f.remove()}
setTimeout(()=>play('unfold'),650);setTimeout(()=>{go(3);type()},1500)};

// ---------- Carta ----------
function build(){$('#salu').textContent=C.saludo;const box=$('#txt');box.innerHTML='';full=C.parrafos.map(t=>{const p=document.createElement('p'),a=document.createTextNode(''),w=document.createElement('span'),h=document.createElement('span');w.className='wet';h.textContent=t;h.style.visibility='hidden';p.append(a,w,h);box.append(p);return{a,w,h,t}});tot=C.parrafos.join('').length;$('#firma').textContent=C.firma}
const WET=7;let lastScr=0;
function show(k){let r=k,cur;full.forEach(o=>{const m=Math.min(r,o.t.length),ms=Math.max(0,m-WET);o.a.data=o.t.slice(0,ms);o.w.textContent=o.t.slice(ms,m);o.h.textContent=o.t.slice(m);if(m>0&&m<o.t.length)cur=o;r-=m});
if(cur){const node=cur.w.firstChild;if(node&&node.length){const rg=document.createRange();rg.setStart(node,node.length-1);rg.setEnd(node,node.length);const rc=rg.getBoundingClientRect(),pr=$('#parch').getBoundingClientRect(),q=$('#quill'),qh=q.getBoundingClientRect().height;q.style.transform=`translate(${rc.right-pr.left}px,${rc.bottom-pr.top-qh+4}px) rotate(${Math.sin(k*.7)*3}deg)`;
if(!touched&&rc.bottom>innerHeight*.8)$('.scroll').scrollTop+=rc.bottom-innerHeight*.6;const n=performance.now();if(n-lastScr>150){lastScr=n;play('scratch')}}}}
function done(){const P_=$('#parch');if(P_.classList.contains('done'))return;full.forEach(o=>{o.a.data=o.t;o.w.textContent='';o.h.textContent=''});P_.classList.remove('writing');P_.classList.add('done');
if(!touched)setTimeout(()=>$('.scroll').scrollTo({top:1e5,behavior:'smooth'}),400);setTimeout(()=>{P_.classList.add('signing');play('scratch')},350);setTimeout(()=>P_.classList.add('sealready'),3000)}
function type(){$('#parch').classList.add('writing');const dur=Math.min(33000,Math.max(4500,tot*22)),t0=performance.now();(function f(now){const k=Math.min(tot,Math.floor((now-t0)/dur*tot));show(k);if(k<tot&&!skipped)raf=requestAnimationFrame(f);else done()})(t0)}
$('.scroll').addEventListener('touchstart',()=>touched=1,{passive:true});$('.scroll').addEventListener('wheel',()=>touched=1,{passive:true});
$('#parch').addEventListener('click',e=>{if(e.target.closest('#sealend,.hid')||skipped||!tot)return;skipped=1;cancelAnimationFrame(raf);show(tot);done()}); // tocar el texto muestra la carta completa
build();
// ---- Cerrar la carta tocando el sello: el pergamino se enrolla de abajo hacia arriba y pasa a la escena final ----
let closing=0;const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function closeLetter(){if(closing||!$('#parch').classList.contains('sealready'))return;closing=1;
const sc=$('.scroll'),Pc=$('#parch'),R=$('#roll'),sl=$('#sealend'),W=Pc.offsetWidth,Hh=Pc.offsetHeight,L=Pc.offsetLeft,T=Pc.offsetTop,thF=clamp(W*.15,40,72),r=sl.getBoundingClientRect(),cxs=r.left+r.width/2,cys=r.top+r.height/2;
play('crack');spark(cxs,cys,'224,41,58',44);spark(cxs,cys,'255,170,60',22);sl.classList.add('gone');setTimeout(()=>play('paper'),250);
setTimeout(()=>{R.hidden=false;R.style.left=L+'px';R.style.width=W+'px';const t0=performance.now(),D=2600;
(function f(now){try{const p=clamp((now-t0)/D,0,1),e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2,edge=Hh*(1-e),th=6+(thF-6)*e;
R.style.setProperty('--th',th+'px');R.style.height=th+'px';R.style.top=(T+edge-th*.5)+'px';Pc.style.clipPath=`inset(0 0 ${Hh-edge}px 0)`;
sc.scrollTop=Math.min(sc.scrollTop,Math.max(0,T+edge-sc.clientHeight*.6));
if(p<1)requestAnimationFrame(f);else center()}catch(e){center()}})(t0);setTimeout(center,6500)},450);
let fin=0;function center(){if(fin)return;fin=1;Pc.style.visibility='hidden';const rr=R.getBoundingClientRect(),nw=Math.min(rr.width,innerWidth-2*(thF*.45+12));
R.style.position='fixed';R.style.left=rr.left+'px';R.style.top=rr.top+'px';R.style.width=rr.width+'px';R.style.transition='top 1.25s cubic-bezier(.55,0,.25,1),left 1.25s cubic-bezier(.55,0,.25,1),width 1.25s cubic-bezier(.55,0,.25,1)';void R.offsetWidth;
R.style.top=(innerHeight*.47-rr.height/2)+'px';R.style.left=(innerWidth-nw)/2+'px';R.style.width=nw+'px';
setTimeout(()=>{R.classList.add('tied');play('chime',2)},1350);setTimeout(()=>{go(4);play('roar',.5);typeof Finale!=='undefined'&&Finale.start()},4300)}}
$('#sealend').onclick=closeLetter;
$('#again').onclick=()=>location.reload();
// ---------- Controles de audio ----------
$('#vol').oninput=e=>{if(master&&!muted)master.gain.value=e.target.value};
$('#mu').onclick=e=>{musicOn=!musicOn;mus.gain.setTargetAtTime(musicOn?.5:0,A.currentTime,.3);e.target.classList.toggle('off',!musicOn)};
$('#mt').onclick=e=>{muted=!muted;master.gain.value=muted?0:+$('#vol').value;e.target.textContent=muted?'🔇':'🔊'};
document.addEventListener('visibilitychange',()=>A&&(document.hidden?A.suspend():A.resume()));
