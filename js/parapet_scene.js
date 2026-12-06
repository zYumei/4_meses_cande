/* Registro de la introducción panorámica y puente hacia el Parapeto 3D. */
(()=>{
 const $=s=>document.querySelector(s);
 window.ParapetSound=(name,...args)=>{try{Aud.play(name,...args)}catch(_){}};
 window.ParapetGoNext=()=>Flow.go(3,'fog');
 E.Scenes[12]={canvas:false,enter(){
   const b=$('#parapetStart');
   if(b)b.onclick=()=>Flow.go(2,'fog');
 }};
 E.Scenes[2]={canvas:false,enter(){
   const game=$('#parapetGame');game.classList.add('active');game.setAttribute('aria-hidden','false');
   let started=false;
   const useFallback=()=>{if(started)return;started=true;try{window.Parapet3DFallback?.enter()}catch(err){showError(err)}};
   const ready=window.Parapet3DReady;
   if(ready&&typeof ready.then==='function'){
     ready.then(api=>{if(started)return;try{api.enter();started=true}catch(err){useFallback()}}).catch(useFallback);
     setTimeout(()=>{if(!started)useFallback()},2400);
   }else setTimeout(useFallback,900);
 },leave(){
   $('#parapetGame').classList.remove('active');$('#parapetGame').setAttribute('aria-hidden','true');
   if(window.Parapet3D)window.Parapet3D.leave();
 }};
 function showError(err){console.error(err);const el=$('#p3dError');if(el){el.hidden=false;el.querySelector('[data-error]').textContent='No se pudo iniciar el entorno 3D. Comprobá la conexión e intentá recargar la página.'}}
})();
