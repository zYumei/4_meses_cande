/* main.js — Arranque, pantalla de inicio, entrada global (ratón/táctil/teclado), susurros y chispas. */
const Main=(()=>{
const $=s=>document.querySelector(s);
const fx=$('#fx');let fcx=null;try{fcx=fx.getContext('2d')}catch(_){}let FW,FH,FR,FP=[];
function fsize(){FR=Math.min(devicePixelRatio||1,window.BasgiathCompat?.dpr2d||1.5);FW=fx.width=innerWidth*FR;FH=fx.height=innerHeight*FR}addEventListener('resize',fsize);fsize();
function spark(x,y,c,n){for(let i=0;i<n;i++){const a=Math.random()*6.28,s=1+Math.random()*5;FP.push({x:x*FR,y:y*FR,vx:Math.cos(a)*s*FR,vy:(Math.sin(a)*s-2)*FR,r:(1+Math.random()*2)*FR,l:1,k:.02,c,g:.15*FR})}}
function ember(){FP.push({x:Math.random()*FW,y:FH+10,vx:(Math.random()-.3)*.4*FR,vy:-(.5+Math.random()*1.3)*FR,r:(1+Math.random()*2.2)*FR,l:1,k:.003+Math.random()*.004,c:'255,'+(110+Math.random()*100|0)+',40'})}
(function tick(){requestAnimationFrame(tick);if(!fcx||document.hidden)return;const s=document.body.dataset.s;if(!FP.length&&s!=='9'&&s!=='10')return;fcx.clearRect(0,0,FW,FH);const rate=(s==='9'||s==='10')?.18:0;for(let r=rate;r>0;r--)if(Math.random()<r&&FP.length<200)ember();
 fcx.globalCompositeOperation='lighter';FP=FP.filter(p=>{p.x+=p.vx+Math.sin(p.y/60)*.3;p.y+=p.vy;p.vy+=p.g||0;p.l-=p.k;if(p.l<=0)return false;fcx.fillStyle=`rgba(${p.c},${p.l})`;fcx.beginPath();fcx.arc(p.x,p.y,p.r,0,6.28);fcx.fill();return true})})();
const wh=$('#whisper');let whT;
function whisper(txt,x,y){wh.textContent=txt;wh.style.left=G.clamp(x,100,innerWidth-100)+'px';wh.style.top=Math.max(60,y-30)+'px';wh.classList.remove('on');void wh.offsetWidth;wh.classList.add('on');clearTimeout(whT);whT=setTimeout(()=>wh.classList.remove('on'),2800)}
// ---- entrada global: la escena actual decide qué hacer ----
const skipSel='button:not(#hold),a,input,#aud';
addEventListener('pointerdown',e=>{if(e.target.closest(skipSel))return;const s=E.cur;if(s&&s.pd)s.pd(e)},{passive:true});
addEventListener('pointermove',e=>{const s=E.cur;if(s&&s.pm)s.pm(e)},{passive:true});
['pointerup','pointercancel'].forEach(n=>addEventListener(n,e=>{const s=E.cur;if(s&&s.pu)s.pu(e)},{passive:true}));
addEventListener('keydown',e=>{const s=E.cur;if(s&&s.kd&&!e.repeat)s.kd(e)});addEventListener('keyup',e=>{const s=E.cur;if(s&&s.ku)s.ku(e)});
const holdEl=$('#hold');
holdEl.addEventListener('pointerdown',e=>{e.preventDefault();try{holdEl.setPointerCapture(e.pointerId)}catch(_){}const s=E.cur;s&&s.hold&&s.hold(true)});
['pointerup','pointercancel','lostpointercapture'].forEach(n=>holdEl.addEventListener(n,()=>{const s=E.cur;s&&s.hold&&s.hold(false)}));
holdEl.addEventListener('contextmenu',e=>e.preventDefault());
// ---- inicio ----
function boot(){
 $('#to').textContent=$('#to2').textContent=$('#to3').textContent=window.CARTA.destinataria;
 try{Aud.setup()}catch(err){console.warn("Audio no disponible",err)}E.init();Scene1.init();Dossier.init();Finale.init();
 E.Scenes[1]={canvas:false,enter:Scene1.enter,leave:Scene1.leave};
 $('#start').hidden=true;
 $('#aud').hidden=false;
 document.body.classList.add('rev');
 window.BasgiathProgress.start(n=>Flow.first(n));window.BasgiathCompat?.booted();
 setInterval(()=>{if(Flow.cur()!==1||document.hidden)return;Aud.play(Math.random()<.55?'bell':'clank')},27000);
 setInterval(()=>{if(Flow.cur()!==1||document.hidden)return;Aud.play('thunder')},13000);
 $('#again').onclick=()=>{if(window.BasgiathProgress.direct||confirm('¿Comenzar de nuevo? Se reemplazará el progreso guardado.')){window.BasgiathProgress.clear();Flow.go(1,'black')}};
 // acceso directo para pruebas: ?escena=N

}
return{spark,whisper,boot}})();
document.addEventListener('DOMContentLoaded',()=>{try{Main.boot()}catch(err){console.error(err);window.BasgiathCompat?.error('No se pudo iniciar Basgiath',err)}});
