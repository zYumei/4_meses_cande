/* v64.5: mejora visual independiente, conserva el tEnd original. */
(()=>{'use strict';
const cert=document.getElementById('tCertificate'),root=document.getElementById('trillaUI'),art=document.getElementById('tCert645Art'),view=document.getElementById('tCert645View'),zoom=document.getElementById('tCert645Zoom');
if(!cert||!root||!art||!view||!zoom)return;
const visual=art.closest('.tCert645Visual');
function ready(){if(!art.naturalWidth)return;cert.dataset.art='ready';visual.hidden=false;}
art.addEventListener('load',ready);if(art.complete)ready();
art.addEventListener('error',()=>{delete cert.dataset.art;visual.hidden=true;});
function setZoom(on){cert.dataset.zoom=on?'on':'off';zoom.textContent=on?'Cerrar ampliación':'Ampliar certificado';zoom.setAttribute('aria-expanded',String(on));if(shown)document.body.dataset.cert646=on?'zoom':'normal';view.scrollTop=0;view.scrollLeft=0;}
zoom.addEventListener('click',()=>setZoom(cert.dataset.zoom!=='on'));
art.addEventListener('dblclick',()=>setZoom(cert.dataset.zoom!=='on'));
let shown=false;
document.addEventListener('keydown',e=>{if(shown&&e.key==='Escape'&&cert.dataset.zoom==='on'){e.preventDefault();setZoom(false);zoom.focus();}});
function sync(){const visible=!root.hidden&&!cert.hidden&&root.dataset.mode==='end';if(visible&&!shown){shown=true;setZoom(false);cert.scrollTop=0;try{if(typeof Aud!=='undefined'&&Aud.ctx&&Aud.ctx.state==='running')Aud.burst(Aud.ctx.currentTime,.75,'bandpass',2400,.055,.75,3200);}catch(_){} }else if(!visible&&shown){shown=false;setZoom(false);delete document.body.dataset.cert646;}}
const observer=new MutationObserver(sync);observer.observe(cert,{attributes:true,attributeFilter:['hidden']});observer.observe(root,{attributes:true,attributeFilter:['hidden','data-mode']});sync();
})();
