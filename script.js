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
$('#start button').onclick=()=>{initAudio();A.resume();$('#start').classList.add('off');$('#aud').hidden=false;document.body.classList.add('rev');document.body.dataset.s=1;
setTimeout(()=>play('roar',.15),4000);setInterval(()=>{if(scene>2)return;const f=$('.flash');f.classList.remove('go');void f.offsetWidth;f.classList.add('go');setTimeout(()=>play('thunder'),500);if(Math.random()<.5)setTimeout(()=>play('roar',.12),2500)},11000)};
$('#gate').onclick=()=>{if(busy)return;busy=1;play('door');$('#s1').classList.add('open');const r=$('#gate').getBoundingClientRect();setTimeout(()=>spark(r.left+r.width/2,r.bottom,'200,170,120',60),400);setTimeout(()=>go(2),3300)};
$('#seal').onclick=()=>{if(sealed)return;sealed=1;play('crack');$('#s2').classList.add('broke');const r=$('#seal').getBoundingClientRect();spark(r.left+r.width/2,r.top+r.height/2,'224,41,58',50);spark(r.left+r.width/2,r.top+r.height/2,'255,170,60',25);setTimeout(()=>{play('paper');go(3);type()},1500)};

$('.ej').onclick=e=>{play('chime',4);e.target.classList.add('show');spark(e.clientX,e.clientY,'255,215,120',25)};
// ---------- Carta ----------
function build(){$('#salu').textContent=C.saludo;const box=$('#txt');box.innerHTML='';full=C.parrafos.map(t=>{const p=document.createElement('p'),a=document.createTextNode(''),h=document.createElement('span');h.textContent=t;h.style.visibility='hidden';p.append(a,h);box.append(p);return{a,h,t}});tot=C.parrafos.join('').length;$('#firma').textContent=C.firma}
function show(k){let r=k,cur;full.forEach(o=>{const m=Math.min(r,o.t.length);o.a.data=o.t.slice(0,m);o.h.textContent=o.t.slice(m);if(m>0&&m<o.t.length)cur=o;r-=m});
if(cur&&!touched){const rg=document.createRange(),n=cur.a.length;rg.setStart(cur.a,n-1);rg.setEnd(cur.a,n);const b=rg.getBoundingClientRect().bottom,sc=$('.scroll');if(b>innerHeight*.8)sc.scrollTop+=b-innerHeight*.6}}
function done(){if($('#parch').classList.contains('done'))return;$('#parch').classList.add('done');if(!touched)setTimeout(()=>$('.scroll').scrollTo({top:1e5,behavior:'smooth'}),400)}
function type(){const dur=Math.min(33000,Math.max(4500,tot*22)),t0=performance.now();(function f(now){const k=Math.min(tot,Math.floor((now-t0)/dur*tot));show(k);if(k<tot&&!skipped)raf=requestAnimationFrame(f);else done()})(t0)}
$('.scroll').addEventListener('touchstart',()=>touched=1,{passive:true});$('.scroll').addEventListener('wheel',()=>touched=1,{passive:true});
$('#parch').addEventListener('click',e=>{if(e.target.closest('#sealend')||skipped||!tot)return;skipped=1;cancelAnimationFrame(raf);show(tot);done()}); // tocar el texto muestra la carta completa
build();
// ---- Cerrar la carta tocando el sello: el pergamino se enrolla de abajo hacia arriba y pasa a la escena final ----
let closing=0;const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function closeLetter(){if(closing||!$('#parch').classList.contains('done'))return;closing=1;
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
