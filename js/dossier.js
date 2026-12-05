/* dossier.js — PANTALLA 9 (expediente confidencial sobre el escritorio de mando) y PANTALLA 10 (la carta).
   La carta se edita en carta.js. Conserva: sello de lacre físico, escritura progresiva con tinta, pluma, firma, detalles ocultos y el rollo que lleva al cielo final. */
const Dossier=(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],C=window.CARTA,{clamp}=G;
let wood=null,wkey='',motes=[],sealed=0,full=[],tot=0,raf,skipped=0,touched=0,closing=0,lastScr=0,revealT=[];
function bakeWood(){const W=E.W,H=E.H,k=W+'x'+H;if(wkey===k)return;wkey=k;wood=G.cvs(W,H);const x=wood.getContext('2d'),g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#2e1c12');g.addColorStop(.5,'#4a2e1c');g.addColorStop(1,'#1f120c');x.fillStyle=g;x.fillRect(0,0,W,H);
 const R=G.rng(5);const pl=Math.max(80,H/7);for(let Y=0;Y<H;Y+=pl){x.fillStyle='rgba(0,0,0,.45)';x.fillRect(0,Y,W,3);for(let i=0;i<60;i++){x.strokeStyle=`rgba(${R()<.5?'20,8,4':'120,76,44'},${.05+R()*.12})`;x.lineWidth=1+R()*2;const y=Y+R()*pl,x0=R()*W;x.beginPath();x.moveTo(x0,y);x.bezierCurveTo(x0+W*.2,y+R()*8-4,x0+W*.35,y+R()*8-4,x0+W*(.3+R()*.5),y+R()*6-3);x.stroke()}}}
function desk(x,t,mode){bakeWood();x.setTransform(1,0,0,1,0,0);x.drawImage(wood,0,0);
 const k=E.k,vw=E.vw;x.setTransform(k,0,0,k,E.W/2-960*k,0);const cx=960,L=cx-vw/2,R=cx+vw/2;
 const cand=(px,py,s)=>{x.fillStyle='#d8c9a2';x.fillRect(px-14,py-90,28,90);x.fillStyle='#b8a67c';x.fillRect(px-14,py-90,6,90);x.fillStyle='#2a1a12';x.fillRect(px-30,py-4,60,8);x.fillStyle='#e8dcb8';x.beginPath();x.ellipse(px,py-90,14,4,0,0,6.28);x.fill();x.strokeStyle='#111';x.lineWidth=2;x.beginPath();x.moveTo(px,py-90);x.lineTo(px,py-100);x.stroke();Sc.flame(x,px,py-98,.8,t,s,.35)};
 if(mode===9){
  // objetos del escritorio: papeles, mapa, tintero, pluma, lacre
  x.save();x.translate(L+vw*.12,300);x.rotate(-.12);x.fillStyle='#cdb98a';x.fillRect(-120,-90,240,180);x.fillStyle='rgba(60,40,20,.35)';for(let i=0;i<9;i++)x.fillRect(-100,-70+i*16,140+(i*37%50),3);x.restore();
  x.save();x.translate(R-vw*.14,760);x.rotate(.18);x.fillStyle='#bfa97a';x.fillRect(-150,-60,300,120);x.strokeStyle='rgba(80,50,30,.5)';x.lineWidth=2;x.beginPath();x.moveTo(-120,-30);x.bezierCurveTo(-60,-50,20,10,110,-20);x.moveTo(-100,20);x.bezierCurveTo(-40,0,40,40,120,30);x.stroke();x.restore();
  x.save();x.translate(R-vw*.1,360);x.fillStyle='#0d0a10';x.beginPath();x.ellipse(0,0,46,24,0,0,6.28);x.fill();x.fillStyle='#17121c';x.beginPath();x.ellipse(0,-10,40,20,0,0,6.28);x.fill();x.fillStyle='#050308';x.beginPath();x.ellipse(0,-16,22,10,0,0,6.28);x.fill();x.strokeStyle='#e8dcc0';x.lineWidth=5;x.beginPath();x.moveTo(8,-18);x.lineTo(90,-120);x.stroke();x.strokeStyle='#a89a78';x.lineWidth=2;x.beginPath();x.moveTo(8,-18);x.lineTo(36,-70);x.stroke();x.restore();
  x.save();x.translate(L+vw*.16,790);x.rotate(.4);x.fillStyle='#7a1018';x.fillRect(-34,-8,68,16);x.fillStyle='#b8a688';x.fillRect(34,-6,24,12);x.restore();
  cand(L+vw*.07,980,1);cand(R-vw*.06,940,5)}
 else{cand(L+vw*.08,980,3);cand(R-vw*.07,970,9)}
 // luz de velas
 x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='lighter';const f1=.85+.1*Math.sin(t*9)+.05*Math.sin(t*17),f2=.85+.1*Math.sin(t*8+2)+.05*Math.sin(t*19);
 G.glow(x,E.W*.08,E.H*.84,E.H*.9,[255,150,70],.2*f1);G.glow(x,E.W*.93,E.H*.8,E.H*.85,[255,150,70],.18*f2);G.glow(x,E.W*.5,E.H*.5,E.H*.7,[255,190,120],.1);x.globalCompositeOperation='source-over';
 // sombra y viñeta cálida
 const g=x.createRadialGradient(E.W/2,E.H/2,E.H*.2,E.W/2,E.H/2,E.H*.95);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(8,3,3,${mode===9?.8:.9})`);x.fillStyle=g;x.fillRect(0,0,E.W,E.H);
 if(mode===10){x.fillStyle='rgba(20,8,4,.45)';x.fillRect(0,0,E.W,E.H)}
 // motas de polvo en la luz
 x.globalCompositeOperation='lighter';if(motes.length<60)motes.push({x:Math.random()*E.W,y:E.H+10,vy:-(10+Math.random()*30),r:.8+Math.random()*1.8,ph:Math.random()*6});
 motes=motes.filter(m=>{m.y+=m.vy*E.dt*E.dpr;m.x+=Math.sin(t*.6+m.ph)*.25*E.dpr;x.fillStyle=`rgba(255,210,150,${.18+.18*Math.sin(t*2+m.ph)})`;x.beginPath();x.arc(m.x,m.y,m.r*E.dpr,0,6.28);x.fill();return m.y>-10});x.globalCompositeOperation='source-over'}
// ---------- carta ----------
function build(){$('#salu').textContent=C.saludo;const box=$('#txt');box.innerHTML='';full=C.parrafos.map(t=>{const p=document.createElement('p'),a=document.createTextNode(''),w=document.createElement('span'),h=document.createElement('span');w.className='wet';h.textContent=t;h.style.visibility='hidden';p.append(a,w,h);box.append(p);return{a,w,h,t}});tot=C.parrafos.join('').length;$('#firma').textContent=C.firma}
const WET=7;
function show(k){let r=k,cur;full.forEach(o=>{const m=Math.min(r,o.t.length),ms=Math.max(0,m-WET);o.a.data=o.t.slice(0,ms);o.w.textContent=o.t.slice(ms,m);o.h.textContent=o.t.slice(m);if(m>0&&m<o.t.length)cur=o;r-=m});
 if(cur){const node=cur.w.firstChild;if(node&&node.length){const rg=document.createRange();rg.setStart(node,node.length-1);rg.setEnd(node,node.length);const rc=rg.getBoundingClientRect(),pr=$('#parch').getBoundingClientRect(),q=$('#quill'),qh=q.getBoundingClientRect().height;q.style.transform=`translate(${rc.right-pr.left}px,${rc.bottom-pr.top-qh+4}px) rotate(${Math.sin(k*.7)*3}deg)`;
 if(!touched&&rc.bottom>innerHeight*.8)$('#s10 .scroll').scrollTop+=rc.bottom-innerHeight*.6;const n=performance.now();if(n-lastScr>150){lastScr=n;Aud.play('scratch')}}}}
function done(){const P_=$('#parch');if(P_.classList.contains('done'))return;full.forEach(o=>{o.a.data=o.t;o.w.textContent='';o.h.textContent=''});P_.classList.remove('writing');P_.classList.add('done');
 if(!touched&&tot>0)setTimeout(()=>$('#s10 .scroll').scrollTo({top:1e5,behavior:'smooth'}),400);setTimeout(()=>{P_.classList.add('signing');Aud.play('scratch')},350);setTimeout(()=>{P_.classList.add('sealready');$('#lhint').classList.remove('in')},3000)}
function type(){$('#parch').classList.add('writing');$('#lhint').classList.toggle('in',tot>0);const dur=Math.min(33000,Math.max(4500,tot*22)),t0=performance.now();(function f(now){const k=Math.min(tot,Math.floor((now-t0)/dur*tot));show(k);if(k<tot&&!skipped)raf=requestAnimationFrame(f);else done()})(t0)}
function resetLetter(){cancelAnimationFrame(raf);skipped=0;touched=0;closing=0;const P_=$('#parch'),R=$('#roll');P_.className='parch';P_.style.clipPath='';P_.style.visibility='';R.hidden=true;R.className='roll';R.removeAttribute('style');$('#sealend').classList.remove('gone');$('#s10 .scroll').scrollTop=0;build()}
function closeLetter(){if(closing||!$('#parch').classList.contains('sealready'))return;closing=1;
 const sc=$('#s10 .scroll'),Pc=$('#parch'),R=$('#roll'),sl=$('#sealend'),W=Pc.offsetWidth,Hh=Pc.offsetHeight,L=Pc.offsetLeft,T=Pc.offsetTop,thF=clamp(W*.15,40,72),r=sl.getBoundingClientRect(),cxs=r.left+r.width/2,cys=r.top+r.height/2;
 Aud.play('crack');Main.spark(cxs,cys,'224,41,58',44);Main.spark(cxs,cys,'255,170,60',22);sl.classList.add('gone');setTimeout(()=>Aud.play('paper'),250);
 setTimeout(()=>{R.hidden=false;R.style.left=L+'px';R.style.width=W+'px';const t0=performance.now(),D=2600;
  (function f(now){try{const p=clamp((now-t0)/D,0,1),e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2,edge=Hh*(1-e),th=6+(thF-6)*e;R.style.setProperty('--th',th+'px');R.style.height=th+'px';R.style.top=(T+edge-th*.5)+'px';Pc.style.clipPath=`inset(0 0 ${Hh-edge}px 0)`;sc.scrollTop=Math.min(sc.scrollTop,Math.max(0,T+edge-sc.clientHeight*.6));if(p<1)requestAnimationFrame(f);else center()}catch(e){center()}})(t0);setTimeout(center,6500)},450);
 let fin=0;function center(){if(fin)return;fin=1;Pc.style.visibility='hidden';const rr=R.getBoundingClientRect(),nw=Math.min(rr.width,innerWidth-2*(thF*.45+12));R.style.position='fixed';R.style.left=rr.left+'px';R.style.top=rr.top+'px';R.style.width=rr.width+'px';R.style.transition='top 1.25s cubic-bezier(.55,0,.25,1),left 1.25s cubic-bezier(.55,0,.25,1),width 1.25s cubic-bezier(.55,0,.25,1)';void R.offsetWidth;R.style.top=(innerHeight*.47-rr.height/2)+'px';R.style.left=(innerWidth-nw)/2+'px';R.style.width=nw+'px';
  setTimeout(()=>{R.classList.add('tied');Aud.play('chime',2)},1350);setTimeout(()=>{Flow.go(11,'white')},4300)}}
// ---------- expediente ----------
function resetDossier(){sealed=0;revealT.forEach(clearTimeout);revealT=[];const d=$('#dossier');d.classList.remove('opened');$('#folder').classList.remove('broke');$('#s9').classList.remove('broke');$$('#doc .rv').forEach(e=>e.classList.remove('on'));$$('.frag').forEach(e=>e.remove());$('#sealcap').textContent='Tocá el sello para abrir';UI.hideNext()}
function breakSeal(){if(sealed)return;sealed=1;Aud.play('seal');$('#folder').classList.add('broke');$('#s9').classList.add('broke');const sb=$('#seal'),r=sb.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;Main.spark(x,y,'224,41,58',50);Main.spark(x,y,'255,170,60',25);
 for(let i=0;i<11;i++){const f=document.createElement('i');f.className='frag';f.style.setProperty('--s',3+Math.random()*7+'px');f.style.left=50+(Math.random()-.5)*44+'%';f.style.top=50+(Math.random()-.5)*44+'%';sb.appendChild(f);const an=Math.random()*6.28,d=24+Math.random()*80;f.animate([{transform:'translate(0,0) rotate(0)',opacity:1},{transform:`translate(${Math.cos(an)*d}px,${Math.sin(an)*d+40+Math.random()*60}px) rotate(${Math.random()*540-270}deg)`,opacity:0}],{duration:900+Math.random()*800,easing:'cubic-bezier(.2,.7,.4,1)',fill:'forwards'}).onfinish=()=>f.remove()}
 revealT.push(setTimeout(()=>{$('#dossier').classList.add('opened');Aud.play('unfold');Aud.play('paper')},700));
 const items=[...$$('#doc .rv'),...$$('#doc .rec p')];items.forEach(e=>e.classList.add('rv'));
 const seq=[$('#doc dl.rv'),$('#doc .rec.rv'),...$$('#doc .rec p'),$('#doc .stmt.rv')];seq.forEach((e,i)=>revealT.push(setTimeout(()=>{e.classList.add('on');if(i%2==0)Aud.play('scratch')},2300+i*820)));
 revealT.push(setTimeout(()=>UI.next('Leer la carta',()=>{$('#dossier').style.opacity=0;Aud.play('paper');Flow.go(10,'white')}),2300+seq.length*820+1200))}
function init(){
 E.Scenes[9]={canvas:true,enter(){cam.z=1;resetDossier();UI.quote('«Hay vínculos que merecen ser registrados. Y hay otros que conviene mantener en secreto».',2500);UI.prompt('');$('#dossier').style.opacity='';UI.skipAfter(60,()=>{if(!sealed)breakSeal()})},draw(x){desk(x,E.t,9);E.finish(.8,0)},update(){}};
 E.Scenes[10]={canvas:true,enter(){resetLetter();$('#hud').classList.add('off');setTimeout(()=>type(),2600)},leave(){cancelAnimationFrame(raf)},draw(x){desk(x,E.t,10);E.finish(.7,0)},update(){}};
 $('#seal').onclick=breakSeal;
 $('#s10 .scroll').addEventListener('touchstart',()=>touched=1,{passive:true});$('#s10 .scroll').addEventListener('wheel',()=>touched=1,{passive:true});
 $('#parch').addEventListener('click',e=>{if(e.target.closest('#sealend,.hid')||skipped||!tot)return;skipped=1;cancelAnimationFrame(raf);show(tot);done()});
 $$('.hid').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();b.classList.add('on');const r=b.getBoundingClientRect(),x=r.left+r.width/2;Aud.play('chime',b.classList.contains('heart')?0:2);Main.spark(x,r.top+r.height/2,'255,200,120',18);Main.whisper(b.dataset.w,x,r.top);setTimeout(()=>b.classList.remove('on'),2800)}));
 $('#sealend').onclick=closeLetter;build()}
const cam=E.cam;
return{init}})();
