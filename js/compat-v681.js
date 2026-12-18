/* Perfiles conservadores: no se cambia ningún modelo, material ni guion 3D. */
(()=>{
 const params=new URLSearchParams(location.search);
 const mobile=matchMedia('(pointer:coarse)').matches||/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
 const ram=navigator.deviceMemory||0;
 const forced=params.get('modo')==='compatible';
 const low=forced||(mobile&&((ram&&ram<=4)||(navigator.hardwareConcurrency||8)<=4));
 const started=performance.now();let initialized=false,reported=false;
 const error=(message,err,scene)=>{
  if(reported)return;reported=true;
  const el=document.getElementById('compatError'),p=document.getElementById('compatMessage');
  if(!el||!p)return;
  const details=err?.message||'';
  p.textContent=message+'. '+(details?details.slice(0,180)+'. ':'')+'Probá el modo compatible o abrí el enlace en un navegador actualizado.';
  el.hidden=false;
  if(scene)el.dataset.scene=scene;
 };
 document.getElementById('compatLow').onclick=()=>{
  const u=new URL(location.href);u.searchParams.set('modo','compatible');
  const n=document.getElementById('compatError').dataset.scene;
  if(n)u.searchParams.set('escena',n);location.href=u.href;
 };
 window.BasgiathCompat=Object.freeze({mobile,low,dpr2d:low?1:mobile?1.25:1.6,dpr3d:low?1:mobile?1.15:1.8,initial3d:low?.72:mobile?.85:1,
  booted(){initialized=true;document.documentElement.dataset.basgiath='ready'},
  error,diagnostics:()=>({mobile,low,ram,cores:navigator.hardwareConcurrency||null,secure:window.isSecureContext,initialized,elapsed:Math.round(performance.now()-started)})});
 document.documentElement.dataset.compat=low?'low':mobile?'mobile':'desktop';
 const entry=document.querySelector('#stage .approach-shot');
 if(entry){let fallback=false;entry.addEventListener('error',()=>{if(!fallback){fallback=true;entry.src='assets/entrada_frames/frame-01.webp'}else error('No se pudo cargar la imagen inicial')});if(entry.complete&&!entry.naturalWidth&&entry.getAttribute('src')){fallback=true;entry.src='assets/entrada_frames/frame-01.webp'}}
 window.addEventListener('error',e=>{if(!initialized&&(e.error||e.target?.tagName==='SCRIPT'))error('Error durante el arranque',e.error||new Error('No se pudo descargar un script'));},true);
 window.addEventListener('unhandledrejection',e=>{if(!initialized)error('Error durante el arranque',e.reason)});
 setTimeout(()=>{if(!initialized)error('Basgiath está tardando demasiado en iniciar')},30000);
})();
