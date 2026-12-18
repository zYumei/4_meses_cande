/* audio.js — todo el sonido está sintetizado con WebAudio (sin archivos externos). Música por escena + efectos propios. */
const Aud=(()=>{
let A,master,mus,sfx,NB,windG,windF,musicOn=true,muted=false,mood='mist',ci=0,timer,duck=0,trillaMusic=null,trillaEffects=null;
const $=s=>document.querySelector(s);
const env=(g,t,a,d,v)=>{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.001,t+a+d)};
const noise=()=>{const s=A.createBufferSource();s.buffer=NB;s.loop=true;return s};
function burst(t,d,type,f,v,q=1,f2){const s=noise(),fl=A.createBiquadFilter(),g=A.createGain();fl.type=type;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+d);fl.Q.value=q;env(g,t,Math.min(.01,d/3),d,v);s.connect(fl);fl.connect(g);g.connect(sfx);s.start(t);s.stop(t+d+.1)}
function tone(t,f0,f1,d,type,v,out,a=.02){const o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(1,f1),t+d);env(g,t,a,d,v);o.connect(g);g.connect(out||sfx);o.start(t);o.stop(t+d+.1)}
function init(){if(A)return;const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;try{A=new Ctx()}catch(err){console.warn("Audio no disponible",err);return;}master=A.createGain();master.gain.value=+$('#vol').value;master.connect(A.destination);
 const comp=A.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=4;master.disconnect();master.connect(comp);comp.connect(A.destination);
 mus=A.createGain();mus.gain.value=.5;mus.connect(master);sfx=A.createGain();sfx.gain.value=.9;sfx.connect(master);
 const n=A.sampleRate*2;NB=A.createBuffer(1,n,A.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
 wind();loop()}
function wind(){const s=noise(),f=A.createBiquadFilter(),g=A.createGain(),l=A.createOscillator(),lg=A.createGain();f.type='bandpass';f.frequency.value=400;f.Q.value=.8;g.gain.value=.2;l.frequency.value=.13;lg.gain.value=250;l.connect(lg);lg.connect(f.frequency);s.connect(f);f.connect(g);g.connect(sfx);s.start();l.start();windG=g;windF=f}
function setWind(v,fq){if(!A)return;v=Number.isFinite(Number(v))?Math.max(0,Math.min(1.5,Number(v))):0;windG.gain.setTargetAtTime(v,A.currentTime,.8);if(Number.isFinite(Number(fq))&&Number(fq)>0)windF.frequency.setTargetAtTime(Number(fq),A.currentTime,1)}
// ---- música: tabla de estados de ánimo ----
const N=(m)=>440*Math.pow(2,(m-69)/12);
const MOODS={
 mist:{bar:6.2,ch:[[45,52,57,60],[41,48,53,57],[48,55,60,64],[43,50,55,59]],pad:['sawtooth',500,.06],arp:['triangle',.035,4],bell:1},
 danger:{bar:4.4,ch:[[43,50,53,58],[44,51,54,59],[42,49,52,57],[44,51,54,60]],pad:['sawtooth',700,.07],arp:['sawtooth',.02,8],drum:1,pulse:1},
 hard:{bar:3.6,ch:[[40,47,52,55],[43,50,55,58],[38,45,50,53],[41,48,53,56]],pad:['sawtooth',900,.08],arp:['square',.018,8],drum:2},
 major:{bar:7,ch:[[38,45,50,57],[43,50,55,62],[40,47,52,59],[45,52,57,64]],pad:['sawtooth',800,.075],arp:['triangle',.04,4],horn:1,bell:1},
 impact:{bar:6.4,ch:[[41,48,53,60],[45,52,57,64],[43,50,55,62],[40,47,52,59]],pad:['sawtooth',1100,.085],arp:['sine',.06,8],swell:1,bell:1},
 secret:{bar:6,ch:[[36,43,46,51],[34,41,44,50],[38,45,48,53],[36,43,46,51]],pad:['sawtooth',420,.055],arp:['sine',.03,4],tick:1},
 tender:{bar:7.2,ch:[[48,55,60,64],[45,52,57,60],[41,48,53,57],[43,50,55,59]],pad:['sine',900,.075],arp:['triangle',.06,8],bell:1},
 free:{bar:6.6,ch:[[45,52,57,64],[41,48,53,60],[48,55,60,67],[43,50,55,62]],pad:['sawtooth',1500,.07],arp:['triangle',.055,8],choir:1,bell:1,horn:1}
};
function loop(){const M=MOODS[mood],ch=M.ch[ci%4],t=A.currentTime+.05,bar=M.bar;ci++;
 const[pt,pc,pv]=M.pad;
 ch.forEach((m,i)=>{const o=A.createOscillator(),o2=A.createOscillator(),g=A.createGain(),fl=A.createBiquadFilter();o.type=pt;o2.type=pt;o.frequency.value=N(m);o2.frequency.value=N(m)*1.004;fl.type='lowpass';fl.frequency.setValueAtTime(pc*.5,t);fl.frequency.linearRampToValueAtTime(pc*(M.swell?1.8:1),t+bar*.5);fl.frequency.linearRampToValueAtTime(pc*.6,t+bar);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(pv*(i?0.8:1.2),t+bar*.3);g.gain.linearRampToValueAtTime(0,t+bar*1.08);o.connect(fl);o2.connect(fl);fl.connect(g);g.connect(mus);o.start(t);o2.start(t);o.stop(t+bar*1.2);o2.stop(t+bar*1.2)});
 // arpegio
 const[at,av,an]=M.arp;for(let k=0;k<an;k++){const m=ch[(k*2+ci)%4]+12*(k%3==2?1:0);tone(t+k*bar/an,N(m+12),N(m+12),bar/an*1.6,at,av,mus,.03)}
 if(M.horn){tone(t,N(ch[0]),N(ch[0]),bar*.9,'sawtooth',.05,mus,bar*.3);tone(t+bar*.5,N(ch[2]+12),N(ch[2]+12),bar*.5,'sawtooth',.03,mus,bar*.2)}
 if(M.choir){[0,2,3].forEach(i=>tone(t+.4,N(ch[i]+12),N(ch[i]+12),bar*.9,'sine',.045,mus,bar*.35));tone(t,N(ch[0]-12),N(ch[0]-12),bar,'sine',.12,mus,.8)}
 if(M.bell)for(let k=0;k<2;k++)tone(t+bar*(.2+k*.5),N(ch[(k*3+ci)%4]+24),N(ch[(k*3+ci)%4]+24),2.8,'sine',.03,mus,.01);
 if(M.tick)for(let k=0;k<6;k++)burst(t+k*bar/6,.04,'highpass',4000,.03);
 if(M.drum){const n=M.drum==2?8:4;for(let k=0;k<n;k++){const tt=t+k*bar/n;if(k%2==0||M.drum==2){tone(tt,110,38,.35,'sine',M.drum==2?.5:.34,mus,.005);burst(tt,.18,'lowpass',200,.18)}if(M.drum==2&&k%4==2)burst(tt,.14,'highpass',1800,.12)}}
 if(M.pulse)for(let k=0;k<8;k++)tone(t+k*bar/8,N(ch[0]-12),N(ch[0]-12),.2,'triangle',.06,mus,.01);
 clearTimeout(timer);timer=setTimeout(loop,bar*1000-80)}
function setMood(m){if(MOODS[m]&&m!==mood){mood=m;ci=0;if(A){clearTimeout(timer);loop()}}}
// ---- efectos ----
const S={
 roar(v=.4){const t=A.currentTime;tone(t,180,55,1.8,'sawtooth',v,sfx,.12);tone(t,92,40,2,'square',v/2,sfx,.2);burst(t,1.8,'bandpass',700,v*.55,.7,200)},
 growl(v=.3){const t=A.currentTime;tone(t,70,44,1.6,'sawtooth',v,sfx,.3);burst(t,1.6,'lowpass',260,v*.8)},
 crack(){const t=A.currentTime;burst(t,.08,'highpass',2500,.8);burst(t+.07,.15,'bandpass',1500,.6);tone(t,900,200,.12,'square',.2)},
 paper(){burst(A.currentTime,.9,'bandpass',3000,.25)},
 thunder(){burst(A.currentTime,3,'lowpass',160,.8)},
 chime(i=0){const t=A.currentTime;[0,4,7].forEach((s,k)=>{const f=440*2**((s+i*3)/12);tone(t+k*.09,f,f*.99,1.2,'sine',.15)})},
 step(v=.3,f=320){const t=A.currentTime;burst(t,.08,'lowpass',f,v);burst(t,.04,'bandpass',900,v*.25)},
 stone(v=.4){const t=A.currentTime;burst(t,.35,'lowpass',420,v);tone(t,160,60,.3,'sine',v*.7)},
 clunk(v=.5){const t=A.currentTime;tone(t,74,36,.6,'sine',v);burst(t,.28,'lowpass',250,v*.8)},
 hit(v=.6){const t=A.currentTime;burst(t,.12,'lowpass',500,v);tone(t,160,50,.25,'sine',v*.9);burst(t,.05,'highpass',2500,v*.3)},
 block(){const t=A.currentTime;burst(t,.07,'highpass',3000,.5);tone(t,820,420,.16,'square',.1);tone(t+.02,1240,600,.12,'triangle',.08)},
 whoosh(v=.25,d=.35){const t=A.currentTime;burst(t,d,'bandpass',400,v,.8,2400)},
 gust(t0=0,d=2.2,v=.4){const t=A.currentTime+t0,s=noise(),f=A.createBiquadFilter(),g=A.createGain();f.type='bandpass';f.Q.value=.9;f.frequency.setValueAtTime(260,t);f.frequency.exponentialRampToValueAtTime(1500,t+d*.7);f.frequency.exponentialRampToValueAtTime(520,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*.45);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(g);g.connect(sfx);s.start(t);s.stop(t+d+.1)},
 wing(v=.3){const t=A.currentTime;burst(t,.5,'lowpass',260,v,1,90);tone(t,70,40,.4,'sine',v*.7)},
 wings(){const t=A.currentTime;for(let i=0;i<4;i++){burst(t+i*.62,.55,'lowpass',300,.4,1,100);tone(t+i*.62,66,38,.5,'sine',.28)}},
 rumble(d=2,v=.5){const t=A.currentTime;tone(t,52,30,d,'sawtooth',v*.45,sfx,.4);burst(t,d,'lowpass',150,v)},
 heartbeat(v=.5){const t=A.currentTime;tone(t,70,40,.22,'sine',v);tone(t+.2,60,36,.28,'sine',v*.8)},
 seal(){const t=A.currentTime;burst(t,.08,'highpass',2500,.8);burst(t+.07,.15,'bandpass',1500,.6);for(let i=0;i<7;i++)burst(t+.1+i*.045,.05,'highpass',3000+Math.random()*2500,.16)},
 unfold(){const t=A.currentTime;for(let i=0;i<4;i++)burst(t+i*.22,.34,'bandpass',2200+i*500,.12+.04*i)},
 scratch(){burst(A.currentTime,.05,'highpass',3600,.035)},
 gravity(){const t=A.currentTime;tone(t,38,160,2.6,'sine',.4,sfx,1.2);tone(t,57,240,2.6,'triangle',.12,sfx,1.4);burst(t,2.4,'bandpass',500,.12,2,3000);for(let i=0;i<6;i++)tone(t+.2+i*.25,520+i*160,520+i*190,1.4,'sine',.03,sfx,.3)},
 bond(){const t=A.currentTime;S.heartbeat(.7);tone(t+.3,110,110,4,'sine',.3,sfx,.1);[0,7,12,16,19].forEach((s,i)=>tone(t+.5+i*.12,N(57+s),N(57+s),4,'sine',.1,sfx,.05));burst(t,1.2,'lowpass',200,.6);S.roar(.28)},
 bell(){const t=A.currentTime;[1,2.01,2.76,4.1].forEach((m,i)=>tone(t,196*m,196*m*.996,3.8-i*.6,'sine',.055/(i+1)))},
 clank(){const t=A.currentTime;tone(t,900,640,.14,'square',.025);burst(t,.06,'highpass',3200,.05);tone(t+.22,760,560,.12,'square',.02)},
 flare(){const t=A.currentTime;burst(t,.5,'highpass',2600,.22);tone(t,130,70,.4,'sawtooth',.07)},
 door(){const t=A.currentTime;S.gust(.1,2.2,.5);S.rumble(3.2,.5);for(let i=0;i<8;i++)burst(t+1.8+i*.35,.16,'bandpass',650+Math.random()*900,.16);S.clunk(.55)},
 gate(){const t=A.currentTime;S.gust(.1,2.2,.5);const R=A.currentTime;tone(R+1.7,52,30,3.2,'sawtooth',.22,sfx,.4);burst(R+1.7,3.2,'lowpass',150,.5);for(let i=0;i<10;i++)burst(R+1.9+i*.28,.16,'bandpass',650+Math.random()*900,.14);S.gust(4.4,2.6,.4);setTimeout(()=>S.clunk(.55),6100)},
 ding(){const t=A.currentTime;tone(t,1318,1318,.5,'sine',.1);tone(t+.06,1760,1760,.6,'sine',.07)},
 grunt(){const t=A.currentTime;burst(t,.18,'bandpass',420,.3,2,180)},
 slip(){burst(A.currentTime,.3,'bandpass',900,.2,1,200)}
};
const play=(n,...a)=>{if(A&&S[n])try{S[n](...a)}catch(e){}};
function setup(){
 $('#vol').oninput=e=>{if(master&&!muted)master.gain.value=e.target.value};
 $('#mu').onclick=e=>{if(!A)return;musicOn=!musicOn;mus.gain.setTargetAtTime(musicOn?(trillaMusic??.5):0,A.currentTime,.3);e.currentTarget.classList.toggle('off',!musicOn)};
 $('#mt').onclick=e=>{muted=!muted;if(master)master.gain.value=muted?0:+$('#vol').value;e.currentTarget.textContent=muted?'🔇':'🔊'};
 document.addEventListener('visibilitychange',()=>A&&(document.hidden?A.suspend():(A.resume())))}
return{init,play,setMood,setWind,setup,setTrillaMix(m,e){trillaMusic=m;trillaEffects=e;if(A){mus.gain.setTargetAtTime(musicOn?(m??.5):0,A.currentTime,.25);sfx.gain.setTargetAtTime(e??.9,A.currentTime,.25);}},get masterBus(){return master},get ctx(){return A},get sfxBus(){return sfx},resume(){if(A)A.resume().catch(()=>{})},tone,burst,S}})();
