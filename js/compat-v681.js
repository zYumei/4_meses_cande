/* Diagnóstico, perfil conservador y recuperación v68.5. */
(()=>{
'use strict';
 const params=new URLSearchParams(location.search);
 const mobile=matchMedia('(pointer:coarse)').matches||/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
 const ram=navigator.deviceMemory||0;
 const forced=params.get('modo')==='compatible';
 // Todos los móviles empiezan con márgenes más conservadores; en PC se conserva el perfil normal.
 const low=forced||(mobile&&(!ram||ram<=4||(navigator.hardwareConcurrency||8)<=4));
 const started=performance.now();let initialized=false,reported=false,problem=null;
 const $=id=>document.getElementById(id);
 function sceneNow(){return Number(document.body?.dataset.s)||Number(params.get('escena'))||0}
 function retry(compatible){const u=new URL(location.href),n=problem?.scene||sceneNow();
  if(compatible)u.searchParams.set('modo','compatible');
  if(n){u.searchParams.set('escena',String(n));if(!window.BasgiathProgress?.direct)u.searchParams.set('recuperar','1');else u.searchParams.delete('recuperar');}
  location.href=u.href;
 }
 function dismiss(){reported=false;problem=null;const el=$('compatError');if(el)el.hidden=true;}
 function error(message,err,scene){
  scene=Number(scene)||sceneNow();
  if(reported&&problem?.scene===scene)return;
  reported=true;problem={message,scene,detail:String(err?.message||err||'').slice(0,220)};
  const start=$('boot685');if(start)start.hidden=true;
  const el=$('compatError'),p=$('compatMessage');if(!el||!p)return;
  p.textContent=message+'. '+(problem.detail?problem.detail+'. ':'')+(forced?'Ya estás en modo compatible. Reintentá la escena o probá otro navegador actualizado.':'Podés reintentar o activar el modo compatible.');
  el.hidden=false;
  document.documentElement.dataset.basgiath='error';
 }
 const retryButton=$('compatRetry'),lowButton=$('compatLow');
 if(retryButton)retryButton.onclick=()=>retry(false);
 if(lowButton){lowButton.hidden=forced;lowButton.onclick=()=>retry(true);}
 // Esperar una imagen real, sin depender de que HTMLImageElement.decode exista.
 const pictureJobs=new WeakMap();
 function imageReady(img,ms=25000){return new Promise(resolve=>{
  let done=false,timer;
  const end=ok=>{if(done)return;done=true;clearTimeout(timer);img.removeEventListener('load',loaded);img.removeEventListener('error',failed);resolve(ok)};
  const loaded=()=>end(img.naturalWidth>0),failed=()=>end(false);
  img.addEventListener('load',loaded);img.addEventListener('error',failed);timer=setTimeout(failed,ms);
  if(typeof img.decode==='function'){try{img.decode().then(loaded,()=>{if(img.complete)loaded()})}catch(_){if(img.complete)loaded()}}
  else if(img.complete)loaded();
 })}
 async function loadImage(url,ms=25000){const im=new Image();im.decoding='async';im.src=url;if(await imageReady(im,ms))return im;im.removeAttribute('src');throw new Error('No se pudo cargar '+url)}
 function releasePictures(pictures){for(const p of Object.values(pictures)){pictureJobs.delete(p.img);p.src.removeAttribute('srcset');p.img.removeAttribute('src')}}
 function picture(p,desktop,mobileURL){
  const {img,src}=p,existing=pictureJobs.get(img);if(existing)return existing.promise;
  const job={promise:null};pictureJobs.set(img,job);
  job.promise=(async()=>{
   if(!img.getAttribute('src')){src.srcset=mobileURL;img.src=desktop;}
   if(await imageReady(img))return pictureJobs.get(img)===job;
   if(pictureJobs.get(img)!==job)return false;
   // Si falla la versión adaptada, usar la otra imagen aprobada.
   const wasMobile=img.currentSrc?.includes(mobileURL.split('?')[0])||(!img.currentSrc&&(!src.media||matchMedia(src.media).matches));
   src.removeAttribute('srcset');img.src=wasMobile?desktop:mobileURL;
   if(await imageReady(img))return pictureJobs.get(img)===job;
   if(pictureJobs.get(img)===job)img.removeAttribute('src');return false;
  })().finally(()=>{if(pictureJobs.get(img)===job)pictureJobs.delete(img)});
  return job.promise;
 }
 window.BasgiathCompat=Object.freeze({mobile,low,dpr2d:low?1:mobile?1.25:1.6,dpr3d:low?1:mobile?1.15:1.8,initial3d:low?.62:mobile?.75:1,
  booted(){initialized=true;const b=$('boot685');if(b)b.hidden=true;if(!reported)document.documentElement.dataset.basgiath='ready'},
  error,dismiss,retry,imageReady,loadImage,picture,releasePictures,diagnostics:()=>({mobile,low,ram,cores:navigator.hardwareConcurrency||null,secure:window.isSecureContext,initialized,problem,elapsed:Math.round(performance.now()-started)})});
 document.documentElement.dataset.compat=low?'low':mobile?'mobile':'desktop';
 const entry=document.querySelector('#stage .approach-shot');
 if(entry){
  (async()=>{if(await imageReady(entry,25000))return;entry.src='assets/entrada-aproximacion-685.jpg';if(!await imageReady(entry,25000)&&sceneNow()<=1)error('No se pudo cargar la imagen inicial',null,1)})();
 }
 window.addEventListener('error',e=>{if(!initialized&&(e.error||e.target?.tagName==='SCRIPT'))error('Error durante el arranque',e.error||new Error('No se pudo descargar un script'));},true);
 window.addEventListener('unhandledrejection',e=>{if(!initialized)error('Error durante el arranque',e.reason)});
 setTimeout(()=>{if(!initialized)error('Basgiath está tardando demasiado en iniciar')},45000);
})();
