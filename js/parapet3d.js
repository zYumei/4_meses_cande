/*
 * Parapeto 3D — renderizador WebGL local, sin bibliotecas externas.
 * Cámara en primera persona, puente 3D, viento, equilibrio, caída animada,
 * checkpoints y controles táctiles/teclado.
 */
(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const V = (x, y, z) => [x, y, z];
  const add = (a,b) => [a[0]+b[0],a[1]+b[1],a[2]+b[2]];
  const sub = (a,b) => [a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const mul = (a,s) => [a[0]*s,a[1]*s,a[2]*s];
  const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const norm = (a) => { const l=Math.hypot(a[0],a[1],a[2])||1; return [a[0]/l,a[1]/l,a[2]/l]; };

  let canvas, gl, program, active=false, raf=0, last=0, t=0, built=false,controlsBound=false,contextBound=false,firstFrame685=true;
  const gpu={Texture:new Set(),Buffer:new Set(),Program:new Set(),Shader:new Set()},pendingImages=new Set();
  function createGPU(kind,...args){const obj=gl['create'+kind](...args);if(!obj)throw new Error('No se pudo reservar memoria gráfica ('+kind+').');gpu[kind].add(obj);return obj;}
  function disposeGPU(){
    active=false;cancelAnimationFrame(raf);raf=0;
    for(const cancel of [...pendingImages])cancel();
    const context=gl;if(context){try{context.useProgram(null);context.bindBuffer(context.ARRAY_BUFFER,null);context.bindBuffer(context.ELEMENT_ARRAY_BUFFER,null);for(let i=0;i<5;i++){context.activeTexture(context.TEXTURE0+i);context.bindTexture(context.TEXTURE_2D,null)}}catch(_){}for(const kind of ['Texture','Buffer','Program','Shader'])for(const obj of gpu[kind])try{context['delete'+kind](obj)}catch(_){}}
    for(const set of Object.values(gpu))set.clear();
    if(canvas){canvas.width=1;canvas.height=1;}
    gl=null;built=false;program=envProgram=rainProgram=null;envBuffer=rainBuffer=null;
    envTexture=skyTexture=stoneTexture=meadowTexture=meadowDetailTexture=null;
    staticBuffers={};staticCount=0;rainData=null;rainDrops=[];textureLoadPromises.length=0;
    world={positions:[],normals:[],colors:[],emissive:[],meadowUvs:[],materials:[]};
  }
  let staticCount=0, staticBuffers={}, rainProgram=null, rainAttrib={}, rainUniform={}, rainBuffer=null, rainCount=560, rainData=null, rainDrops=[];
  let u={}, a={}, projection=new Float32Array(16), view=new Float32Array(16), backgroundView=new Float32Array(16);
  let envProgram=null, envAttrib={}, envUniform={}, envBuffer=null, envTexture=null, skyTexture=null, stoneTexture=null, meadowTexture=null, meadowDetailTexture=null, envVertexCount=0;
  const textureLoadPromises=[], textureStatus={}; let maxTextureSize=4096, anisotropyExt=null; let enterPending=false, enterToken=0;
  let tiltEnabled=false, tiltAxis=0, tiltCalibration=null, tiltCalibrationSamples=[], tiltCalibrationResolve=null, tiltCalibrationTimer=0, lastOrientationAt=0, swipeFallback=true, neutralFrames=0;
  let player={x:0,z:9,y:1.72,vx:0}, checkpointZ=9, checkpointProgress=0, falls=0, progress=0;
  let state='ready', fallTime=0, fallStart=null, respawnTimer=0;
  let gustPower=0, gustDir=1, gustTimer=2.5, gustLife=0, walkTime=0, lastFootstep=-1;
  let flash=0, lightningTimer=7, helpOpen=false;
  const input={forward:false,left:false,right:false,back:false};
  let swipe={active:false,id:null,startX:0,startY:0,x:0,y:0,axis:0};
  let lookPitch=-.005, lookYaw=0, lookDrag=false;
  const startZ=9,endZ=-124,totalDistance=startZ-endZ;
  let world={positions:[],normals:[],colors:[],emissive:[],meadowUvs:[],materials:[]};
  let mobile=innerWidth<700;
  // v68.4: tolerancia mínima, solo para control móvil. La anchura
  // del puente y el límite original del teclado se conservan.
  const fallLimit=()=>mobile ? .58 : .56;

  const vertexSource=`
    attribute vec3 aPosition;
    attribute vec3 aNormal;
    attribute vec3 aColor;
    attribute float aEmissive;
    attribute vec2 aMeadowUv;
    attribute float aMaterial;
    uniform mat4 uProjection;
    uniform mat4 uView;
    varying vec3 vColor;
    varying vec3 vNormal;
    varying vec3 vWorldNormal;
    varying vec3 vWorldPos;
    varying vec2 vMeadowUv;
    varying vec3 vViewPos;
    varying float vDistance;
    varying float vEmissive;
    varying float vMaterial;
    void main(){
      vec4 vp=uView*vec4(aPosition,1.0);
      gl_Position=uProjection*vp;
      vColor=aColor; vNormal=mat3(uView)*aNormal;
      vWorldNormal=aNormal; vWorldPos=aPosition; vViewPos=vp.xyz;
      // Las UV y el tipo de material llegan como atributos explícitos.
      // Nunca se reconstruyen desde coordenadas grandes en la GPU móvil.
      vMeadowUv=aMeadowUv; vMaterial=aMaterial;
      vDistance=length(vp.xyz); vEmissive=aEmissive;
    }
  `;
  const fragmentSource=`
    precision highp float;
    uniform float uFlash;
    uniform float uTime;
    uniform vec3 uFogColor;
    uniform sampler2D uStone;
    uniform sampler2D uMeadow;
    uniform sampler2D uMeadowDetail;
    varying vec3 vColor;
    varying vec3 vNormal;
    varying vec3 vWorldNormal;
    varying vec3 vWorldPos;
    varying vec2 vMeadowUv;
    varying vec3 vViewPos;
    varying float vDistance;
    varying float vEmissive;
    varying float vMaterial;
    float hashFog(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float noiseFog(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hashFog(i),hashFog(i+vec2(1.0,0.0)),f.x),mix(hashFog(i+vec2(0.0,1.0)),hashFog(i+vec2(1.0,1.0)),f.x),f.y);}
    void main(){
      vec3 n=normalize(vNormal);
      vec3 lightDir=normalize(vec3(-0.18,0.66,-0.73));
      float diffuse=max(dot(n,lightDir),0.0);
      float lighting=0.30+diffuse*0.82+uFlash*0.58;
      vec3 wn=abs(normalize(vWorldNormal));
      wn/=max(wn.x+wn.y+wn.z,0.001);
      vec3 tx=texture2D(uStone,vWorldPos.zy*0.24).rgb;
      vec3 ty=texture2D(uStone,vWorldPos.xz*0.24).rgb;
      vec3 tz=texture2D(uStone,vWorldPos.xy*0.24).rgb;
      vec3 tex=tx*wn.x+ty*wn.y+tz*wn.z;
      float texLum=dot(tex,vec3(.299,.587,.114));
      // La textura no solo modula el brillo: aporta el albedo cromático de cada
      // piedra. Los materiales dorados y las llamas conservan su color original.
      float saturation=max(vColor.r,max(vColor.g,vColor.b))-min(vColor.r,min(vColor.g,vColor.b));
      float grassMask=step(.5,vMaterial);
      float stoneWeight=(1.0-smoothstep(.055,.24,saturation))*(1.0-grassMask);
      vec3 stoneAlbedo=mix(vColor*.54,tex*1.22,.72);
      vec3 albedo=mix(vColor,stoneAlbedo,stoneWeight);
      float textureDetail=mix(.78,1.28,texLum);
      vec3 viewDir=normalize(-vViewPos);
      float reflectedToEye=max(dot(reflect(-lightDir,n),viewDir),0.0);
      float wetSpec=pow(reflectedToEye,14.0)*max(n.y,0.0)*0.88;
      float wetSheen=pow(reflectedToEye,3.2)*max(n.y,0.0)*0.16;
      vec3 color=albedo*lighting*textureDetail + vec3(.34,.40,.48)*wetSpec + vec3(.18,.22,.27)*wetSheen;
      // La llanura usa un mapa aéreo completo, con río, praderas, roquedales,
      // suelo expuesto y pequeños bosques. UV normalizadas para GPUs móviles.
      vec3 meadow=texture2D(uMeadow,clamp(vMeadowUv,vec2(0.0),vec2(1.0))).rgb;
      float grassVariation=.965+.035*sin(vMeadowUv.x*71.0+vMeadowUv.y*53.0);
      vec3 meadowDetail=texture2D(uMeadowDetail,fract(vMeadowUv*vec2(48.0,48.0))).rgb;
      float fineDetail=dot(meadowDetail,vec3(.299,.587,.114));
      float detailRelief=mix(.78,1.22,fineDetail);
      vec3 meadowAlbedo=meadow*vec3(.94,1.02,.96)*grassVariation*detailRelief;
      float grassWet=pow(max(dot(reflect(-lightDir,n),viewDir),0.0),10.0)*.22;
      vec3 meadowColor=meadowAlbedo*(.88+diffuse*.30)+vec3(.15,.19,.22)*grassWet;
      // El río ya forma parte de la textura aérea; el shader solo añade
      // destellos donde el propio mapa identifica agua, sin dibujar una franja
      // matemática que pueda desalinearse del cauce fotográfico.
      float waterMask=smoothstep(.018,.085,meadow.b-meadow.g);
      float riverWave=.5+.5*sin((vMeadowUv.x*.73+vMeadowUv.y)*820.0+uTime*1.35);
      float riverGlint=pow(max(riverWave-.82,0.0)*5.4,4.0)*waterMask;
      meadowColor+=vec3(.08,.12,.16)*riverGlint+vec3(.06,.08,.11)*uFlash*waterMask*.08;
      color=mix(color,meadowColor,grassMask);
      color += vColor*vEmissive*(0.65+uFlash*2.2);
      // Niebla continua calculada por fragmento: sin láminas ni polígonos de niebla.
      // El ruido solo modula densidad y jamás altera la geometría ni el color del suelo.
      vec2 fogUv=vWorldPos.xz*.00115+vec2(uTime*.006,-uTime*.004);
      float fogNoise=noiseFog(fogUv*2.2)*.55+noiseFog(fogUv*5.1)*.28+noiseFog(fogUv*11.0)*.17;
      float distanceFog=smoothstep(1050.0,4400.0,vDistance)*(.22+.15*fogNoise);
      float valleyFog=smoothstep(75.0,330.0,max(0.0,-vWorldPos.y))*(.09+.075*fogNoise);
      float fog=clamp(distanceFog+valleyFog,0.0,.38);
      color=mix(color,uFogColor,fog);
      // Desaparición atmosférica suave en la lejanía, sin borde rectangular.
      float terrainOpacity=mix(1.0,1.0-smoothstep(2800.0,5200.0,vDistance)*.42,grassMask);
      gl_FragColor=vec4(color,terrainOpacity);
    }
  `;
  const envVertexSource=`
    attribute vec2 aPosition;
    varying vec2 vScreen;
    void main(){vScreen=aPosition;gl_Position=vec4(aPosition,0.0,1.0);}
  `;
  const envFragmentSource=`
    precision highp float;
    uniform sampler2D uEnvironment;
    uniform sampler2D uSky;
    uniform sampler2D uMeadow;
    uniform float uTime;
    uniform float uFlash;
    uniform float uAspect;
    uniform float uTanHalfFov;
    uniform vec3 uForward;
    uniform vec3 uRight;
    uniform vec3 uUp;
    varying vec2 vScreen;
    const float PI=3.141592653589793;
    float hash21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float periodicNoise(vec2 p,float period){
      vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
      float x0=mod(i.x,period),x1=mod(i.x+1.0,period);
      return mix(mix(hash21(vec2(x0,i.y)),hash21(vec2(x1,i.y)),f.x),mix(hash21(vec2(x0,i.y+1.0)),hash21(vec2(x1,i.y+1.0)),f.x),f.y);
    }
    float cloudFbm(vec2 p){
      float sum=0.0,amp=.55,period=24.0;
      for(int i=0;i<4;i++){sum+=periodicNoise(p,period)*amp;p*=2.0;period*=2.0;amp*=.5;}
      return sum;
    }
    void main(){
      // Rayo de cámara por píxel: evita las deformaciones y facetas de una
      // envolvente cilíndrica triangulada al mirar al cenit o durante la caída.
      vec3 ray=normalize(uForward+uRight*(vScreen.x*uAspect*uTanHalfFov)+uUp*(vScreen.y*uTanHalfFov));
      float elev=asin(clamp(ray.y,-1.0,1.0));
      float heading=atan(ray.x,-ray.z);
      float u=fract(heading/(2.0*PI)+.5);
      float halfAngle=34.8*PI/180.0;
      vec3 color;
      if(abs(elev)<=halfAngle){
        float v=clamp(.5-elev/(2.0*halfAngle),0.0,1.0);
        color=texture2D(uEnvironment,vec2(u,v)).rgb;
      }else if(elev>halfAngle){
        // El cielo usa una textura fotográfica independiente. No se estira la
        // última fila del panorama ni se inventan columnas verticales de ruido.
        float h=clamp((elev-halfAngle)/(88.0*PI/180.0-halfAngle),0.0,1.0);
        vec3 edge=texture2D(uEnvironment,vec2(u,.003)).rgb;
        vec3 sky=texture2D(uSky,vec2(u,1.0-h)).rgb;
        float drift=periodicNoise(vec2(u*24.0+uTime*.008,h*5.0-uTime*.003),24.0);
        sky*=.94+(drift-.5)*.10;
        color=mix(edge,sky,smoothstep(.008,.17,h));
        float glow=uFlash*exp(-pow((u-.72)*9.0,2.0))*exp(-h*1.8);
        color+=vec3(.30,.35,.44)*glow*.42;
      }else{
        // Al mirar hacia abajo aparece el valle real como fondo distante:
        // río, pastizales, roquedales y manchas de bosque, velados por capas
        // continuas de niebla. La malla 3D aporta el relieve en primer plano.
        float d=clamp((-elev-halfAngle)/(88.0*PI/180.0-halfAngle),0.0,1.0);
        vec3 valley=texture2D(uMeadow,vec2(u,d)).rgb;
        vec2 p=vec2(u*24.0+uTime*.003,d*5.0+uTime*.002);
        float mist=cloudFbm(p);
        float fogAmount=mix(.66,.17,smoothstep(0.0,1.0,d));
        fogAmount=clamp(fogAmount+(mist-.5)*.14,0.10,.74);
        vec3 fogTint=mix(vec3(.42,.47,.54),vec3(.22,.28,.35),d*.72);
        color=mix(valley,fogTint,fogAmount);
        vec3 edge=texture2D(uEnvironment,vec2(u,.997)).rgb;
        color=mix(edge,color,smoothstep(.008,.22,d));
      }
      gl_FragColor=vec4(color,1.0);
    }
  `;
  const rainVertexSource=`
    attribute vec3 aPosition;
    attribute float aAlpha;
    attribute vec2 aUv;
    uniform mat4 uProjection;
    uniform mat4 uView;
    varying float vAlpha;
    varying float vDistance;
    varying vec2 vUv;
    void main(){vec4 vp=uView*vec4(aPosition,1.0);gl_Position=uProjection*vp;vAlpha=aAlpha;vDistance=length(vp.xyz);vUv=aUv;}
  `;
  const rainFragmentSource=`
    precision mediump float;
    varying float vAlpha;
    varying float vDistance;
    varying vec2 vUv;
    void main(){
      float edge=1.0-smoothstep(.22,.50,abs(vUv.x-.5));
      float tail=smoothstep(0.0,.10,vUv.y)*(1.0-smoothstep(.94,1.0,vUv.y)*.22);
      float haze=smoothstep(48.0,156.0,vDistance);
      float alpha=vAlpha*edge*tail*(1.0-haze*.68);
      gl_FragColor=vec4(.72,.81,.94,alpha);
    }
  `;
  function makeTexture(name,url,unit,repeat=false,flipY=true,useMipmaps=repeat){
    const tex=createGPU('Texture');
    gl.activeTexture(unit);gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([88,92,98,255]));
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    const promise=new Promise(resolve=>{
      const img=new Image();const context=gl,token=enterToken;let done=false,timer=0,workCanvas=null;
      const finish=(ok)=>{if(done)return;done=true;clearTimeout(timer);pendingImages.delete(cancel);img.onload=img.onerror=null;if(workCanvas){workCanvas.width=1;workCanvas.height=1;}resolve(ok);};
      const cancel=()=>{finish(false);img.removeAttribute('src');};
      pendingImages.add(cancel);timer=setTimeout(()=>{textureStatus[name]={ok:false,error:'Tiempo de espera agotado: '+url};cancel()},30000);
      img.onload=()=>{
        if(done||gl!==context||token!==enterToken){cancel();return;}
        let width=img.naturalWidth||img.width,height=img.naturalHeight||img.height;
        try{
          // Algunos móviles exponen un MAX_TEXTURE_SIZE inferior al de escritorio.
          // Reducimos la imagen ANTES de subirla para evitar INVALID_VALUE/OUT_OF_MEMORY.
          const cap=Math.max(256,Math.min(maxTextureSize,window.BasgiathCompat?.low?1024:mobile?2048:4096));
          const scale=Math.min(1,cap/Math.max(width,height));
          width=Math.max(1,Math.round(width*scale));height=Math.max(1,Math.round(height*scale));
          const canvas2d=workCanvas=document.createElement('canvas');canvas2d.width=width;canvas2d.height=height;
          const ctx=canvas2d.getContext('2d',{alpha:false});
          if(!ctx)throw new Error('No se pudo convertir la imagen '+name+' para WebGL.');
          ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,width,height);
          // Drenar errores anteriores: el código registra el resultado de esta subida.
          for(let k=0;k<4&&gl.getError()!==gl.NO_ERROR;k++){}
          let uploaded=false,lastError=gl.NO_ERROR;
          for(let attempt=0;attempt<4&&!uploaded;attempt++){
            gl.activeTexture(unit);gl.bindTexture(gl.TEXTURE_2D,tex);
            gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,!!flipY);
            gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
            try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas2d);}
            catch(uploadErr){lastError=uploadErr;}
            if(!lastError||typeof lastError==='number')lastError=gl.getError();
            if(lastError===gl.NO_ERROR){uploaded=true;break;}
            width=Math.max(128,Math.floor(width*.5));height=Math.max(128,Math.floor(height*.5));
            canvas2d.width=width;canvas2d.height=height;ctx.drawImage(img,0,0,width,height);lastError=gl.NO_ERROR;
          }
          if(!uploaded)throw new Error('WebGL rechazó la textura '+name+' (error '+lastError+').');
          const pot=(n)=>(n&(n-1))===0;
          const canMip=!!useMipmaps&&pot(width)&&pot(height);
          const canRepeat=!!repeat&&pot(width)&&pot(height);
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,canMip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,canRepeat?gl.REPEAT:gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,canRepeat?gl.REPEAT:gl.CLAMP_TO_EDGE);
          let mipmapsReady=false;
          if(canMip){
            for(let k=0;k<4;k++){if(gl.getError()===gl.NO_ERROR)break;}
            gl.generateMipmap(gl.TEXTURE_2D);
            const mipError=gl.getError();
            mipmapsReady=mipError===gl.NO_ERROR;
            if(!mipmapsReady)gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
          }
          if(anisotropyExt){
            const maxAniso=gl.getParameter(anisotropyExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT)||1;
            gl.texParameterf(gl.TEXTURE_2D,anisotropyExt.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(mobile?4:8,maxAniso));
          }
          textureStatus[name]={ok:true,width,height,unit:unit-gl.TEXTURE0,mipmaps:mipmapsReady};
        }catch(err){
          textureStatus[name]={ok:false,error:String(err?.message||err)};
          console.warn('No se pudo subir la textura '+name+':',err);
        }finally{try{context.activeTexture(context.TEXTURE0)}catch(_){}finish(textureStatus[name]?.ok===true);}
      };
      img.onerror=()=>{if(done)return;textureStatus[name]={ok:false,error:'No se pudo descargar o decodificar '+url};console.warn(textureStatus[name].error);finish(false);};
      img.decoding='async';img.src=url;
    });
    textureLoadPromises.push(promise);
    gl.activeTexture(gl.TEXTURE0);
    return tex;
  }
  function setupEnvironment(){
    maxTextureSize=gl.getParameter(gl.MAX_TEXTURE_SIZE)||1024;
    if(gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS)<5)throw new Error('Este navegador no ofrece suficientes unidades de textura para cargar el paisaje del Parapeto.');
    anisotropyExt=gl.getExtension('EXT_texture_filter_anisotropic')||gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic')||gl.getExtension('MOZ_EXT_texture_filter_anisotropic');
    const vs=shader(gl.VERTEX_SHADER,envVertexSource),fs=shader(gl.FRAGMENT_SHADER,envFragmentSource);
    envProgram=createGPU('Program');gl.attachShader(envProgram,vs);gl.attachShader(envProgram,fs);gl.linkProgram(envProgram);gl.deleteShader(vs);gl.deleteShader(fs);gpu.Shader.delete(vs);gpu.Shader.delete(fs);
    if(!gl.getProgramParameter(envProgram,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(envProgram)||'No se pudo crear el fondo panorámico.');
    envAttrib.position=gl.getAttribLocation(envProgram,'aPosition');
    envUniform.texture=gl.getUniformLocation(envProgram,'uEnvironment');envUniform.sky=gl.getUniformLocation(envProgram,'uSky');envUniform.meadow=gl.getUniformLocation(envProgram,'uMeadow');envUniform.time=gl.getUniformLocation(envProgram,'uTime');envUniform.flash=gl.getUniformLocation(envProgram,'uFlash');
    envUniform.aspect=gl.getUniformLocation(envProgram,'uAspect');envUniform.tanHalfFov=gl.getUniformLocation(envProgram,'uTanHalfFov');
    envUniform.forward=gl.getUniformLocation(envProgram,'uForward');envUniform.right=gl.getUniformLocation(envProgram,'uRight');envUniform.up=gl.getUniformLocation(envProgram,'uUp');
    // Un único cuadrilátero a pantalla completa. Cada píxel genera su propio
    // rayo de cámara, por lo que no hay triángulos panorámicos ni estiramiento.
    const quad=new Float32Array([-1,-1, 1,-1, 1,1, -1,-1, 1,1, -1,1]);
    envVertexCount=6;envBuffer=createGPU('Buffer');gl.bindBuffer(gl.ARRAY_BUFFER,envBuffer);gl.bufferData(gl.ARRAY_BUFFER,quad,gl.STATIC_DRAW);
    envTexture=makeTexture('panorama','assets/parapet-environment-wrap.webp?v=20261207v21',gl.TEXTURE0,false,false,false);
    stoneTexture=makeTexture('piedra','assets/parapet-stone.webp?v=20261207v21',gl.TEXTURE1,true,true,true);
    meadowTexture=makeTexture('valle','assets/parapet-valley-v21.webp?v=20261207v21',gl.TEXTURE2,false,false,true);
    skyTexture=makeTexture('cielo','assets/parapet-sky-v21.webp?v=20261207v21',gl.TEXTURE3,false,false,false);
    meadowDetailTexture=makeTexture('detalle-del-terreno','assets/parapet-ground-detail-v21.webp?v=20261207v21',gl.TEXTURE4,true,true,true);
  }
  function setupRain(){
    const vs=shader(gl.VERTEX_SHADER,rainVertexSource),fs=shader(gl.FRAGMENT_SHADER,rainFragmentSource);
    rainProgram=createGPU('Program');gl.attachShader(rainProgram,vs);gl.attachShader(rainProgram,fs);gl.linkProgram(rainProgram);gl.deleteShader(vs);gl.deleteShader(fs);gpu.Shader.delete(vs);gpu.Shader.delete(fs);
    if(!gl.getProgramParameter(rainProgram,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(rainProgram)||'No se pudo crear el sistema de lluvia.');
    rainAttrib.position=gl.getAttribLocation(rainProgram,'aPosition');rainAttrib.alpha=gl.getAttribLocation(rainProgram,'aAlpha');rainAttrib.uv=gl.getAttribLocation(rainProgram,'aUv');
    rainUniform.projection=gl.getUniformLocation(rainProgram,'uProjection');rainUniform.view=gl.getUniformLocation(rainProgram,'uView');
  }
  function shader(type,src){
    if(type===gl.FRAGMENT_SHADER){const hp=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT);if(!hp||!hp.precision)src=src.replace(/precision highp float;/g,'precision mediump float;');}
    const sh=createGPU('Shader', type);gl.shaderSource(sh,src);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){const msg=gl.getShaderInfoLog(sh);gl.deleteShader(sh);gpu.Shader.delete(sh);throw new Error(msg||'No se pudo compilar el shader WebGL.');}
    return sh;
  }
  function initGL(){
    canvas=$('#p3dCanvas');
    if(!canvas)throw new Error('No se encontró el lienzo del Parapeto.');
    gl=canvas.getContext('webgl',{alpha:false,antialias:!window.BasgiathCompat?.low,depth:true,powerPreference:window.BasgiathCompat?.mobile?'default':'high-performance'})
      ||canvas.getContext('experimental-webgl',{alpha:false,antialias:!window.BasgiathCompat?.low,depth:true});
    if(!gl)throw new Error('No necesitás instalar nada. Este navegador no pudo crear un contexto WebGL. Actualizá Chrome o Brave y el sistema del dispositivo; en una computadora, activá la aceleración por hardware. Si vuelve a ocurrir en el celular, puede ser una limitación de la GPU o de WebGL del dispositivo.');
    const vs=shader(gl.VERTEX_SHADER,vertexSource),fs=shader(gl.FRAGMENT_SHADER,fragmentSource);
    program=createGPU('Program');gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);gpu.Shader.delete(vs);gpu.Shader.delete(fs);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program)||'No se pudo enlazar el renderizador WebGL.');
    gl.useProgram(program);
    a.position=gl.getAttribLocation(program,'aPosition');a.normal=gl.getAttribLocation(program,'aNormal');a.color=gl.getAttribLocation(program,'aColor');a.emissive=gl.getAttribLocation(program,'aEmissive');
    u.projection=gl.getUniformLocation(program,'uProjection');u.view=gl.getUniformLocation(program,'uView');u.flash=gl.getUniformLocation(program,'uFlash');u.time=gl.getUniformLocation(program,'uTime');u.fog=gl.getUniformLocation(program,'uFogColor');u.stone=gl.getUniformLocation(program,'uStone');u.meadow=gl.getUniformLocation(program,'uMeadow');u.meadowDetail=gl.getUniformLocation(program,'uMeadowDetail');
    a.meadowUv=gl.getAttribLocation(program,'aMeadowUv');a.material=gl.getAttribLocation(program,'aMaterial');
    setupEnvironment();setupRain();
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);gl.clearColor(.035,.048,.066,1);
    resize();
    if(!contextBound){contextBound=true;canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(active||enterPending)showError(new Error('El navegador perdió el contexto gráfico. Cerrá otras pestañas y reintentá.'));});}
  }
  function pushVertex(p,n,c,e=0,uv=[0,0],material=0){world.positions.push(...p);world.normals.push(...n);world.colors.push(...c);world.emissive.push(e);world.meadowUvs.push(...uv);world.materials.push(material);}
  function tri(a,b,c,n,col,e=0){pushVertex(a,n,col,e);pushVertex(b,n,col,e);pushVertex(c,n,col,e);}
  function quad(a,b,c,d,n,col,e=0){tri(a,b,c,n,col,e);tri(a,c,d,n,col,e);}
  function box(x,y,z,w,h,d,col,e=0){
    const X=w/2,Y=h/2,Z=d/2;
    const faces=[
      {n:[0,0,1],p:[[-X,-Y,Z],[X,-Y,Z],[X,Y,Z],[-X,Y,Z]]},
      {n:[0,0,-1],p:[[X,-Y,-Z],[-X,-Y,-Z],[-X,Y,-Z],[X,Y,-Z]]},
      {n:[1,0,0],p:[[X,-Y,Z],[X,-Y,-Z],[X,Y,-Z],[X,Y,Z]]},
      {n:[-1,0,0],p:[[-X,-Y,-Z],[-X,-Y,Z],[-X,Y,Z],[-X,Y,-Z]]},
      {n:[0,1,0],p:[[-X,Y,Z],[X,Y,Z],[X,Y,-Z],[-X,Y,-Z]]},
      {n:[0,-1,0],p:[[-X,-Y,-Z],[X,-Y,-Z],[X,-Y,Z],[-X,-Y,Z]]}
    ];
    for(const f of faces){const p=f.p.map(q=>[q[0]+x,q[1]+y,q[2]+z]);quad(p[0],p[1],p[2],p[3],f.n,col,e);}
  }
  function pyramid(x,y,z,w,h,d,col,e=0){
    const X=w/2,Z=d/2,top=[x,y+h,z];
    const p=[ [x-X,y,z-Z],[x+X,y,z-Z],[x+X,y,z+Z],[x-X,y,z+Z] ];
    const sides=[[0,1],[1,2],[2,3],[3,0]];
    for(const [i,j] of sides){const n=norm(cross(sub(p[j],p[i]),sub(top,p[i])));tri(p[i],p[j],top,n,col,e);}
    quad(p[3],p[2],p[1],p[0],[0,-1,0],col,e);
  }
  function sphere(x,y,z,rx,ry,rz,col,e=0,lat=7,lon=10){
    for(let i=0;i<lat;i++){
      const p0=Math.PI*i/lat,p1=Math.PI*(i+1)/lat;
      for(let j=0;j<lon;j++){
        const q0=2*Math.PI*j/lon,q1=2*Math.PI*(j+1)/lon;
        const make=(p,q)=>[x+rx*Math.sin(p)*Math.cos(q),y+ry*Math.cos(p),z+rz*Math.sin(p)*Math.sin(q)];
        const a0=make(p0,q0),b0=make(p1,q0),c0=make(p1,q1),d0=make(p0,q1);
        const na=norm([(a0[0]-x)/rx,(a0[1]-y)/ry,(a0[2]-z)/rz]);
        const nb=norm([(b0[0]-x)/rx,(b0[1]-y)/ry,(b0[2]-z)/rz]);
        const nc=norm([(c0[0]-x)/rx,(c0[1]-y)/ry,(c0[2]-z)/rz]);
        const nd=norm([(d0[0]-x)/rx,(d0[1]-y)/ry,(d0[2]-z)/rz]);
        tri(a0,b0,c0,na,col,e);tri(a0,c0,d0,nd,col,e);
      }
    }
  }
  function stoneSlab(x,y,z,w,d,h,col){
    // Losa irregular de ocho lados, con cantos rotos y una superficie facetada.
    const outline=[[-.48,-.34],[-.28,-.50],[.24,-.49],[.49,-.20],[.47,.28],[.17,.50],[-.34,.46],[-.52,.06]];
    const top=outline.map(([px,pz],i)=>[
      x+px*w+rand(-.025,.025),
      y+rand(-.018,.018)+(i%3===0?.012:0),
      z+pz*d+rand(-.025,.025)
    ]);
    const bottom=top.map(v=>[v[0],v[1]-h+rand(-.025,.012),v[2]]);
    const center=[x,y+.012,z];
    for(let i=0;i<top.length;i++){
      const j=(i+1)%top.length;
      const tint=(i%3===0)?1.06:(i%3===1)?.96:1.0;
      const tc=[col[0]*tint,col[1]*tint,col[2]*tint];
      tri(center,top[i],top[j],[0,1,0],tc);
      const sideN=norm(cross(sub(top[j],top[i]),sub(bottom[i],top[i])));
      const sideCol=[col[0]*.60,col[1]*.60,col[2]*.62];
      quad(bottom[i],bottom[j],top[j],top[i],sideN,sideCol);
    }
  }
  function surfaceCrack(x,z,len,angle){
    const dx=Math.cos(angle),dz=Math.sin(angle),nx=-dz*.012,nz=dx*.012;
    const x1=x-dx*len*.5,z1=z-dz*len*.5,x2=x+dx*len*.5,z2=z+dz*len*.5;
    const a=[x1+nx,.151,z1+nz],b=[x1-nx,.151,z1-nz],c=[x2-nx,.151,z2-nz],d=[x2+nx,.151,z2+nz];
    quad(a,b,c,d,[0,1,0],[.075,.075,.085]);
  }
  const stone=[.30,.29,.31],stoneLight=[.39,.37,.36],stoneDark=[.17,.17,.20],edge=[.23,.23,.25],gold=[.49,.32,.13],warm=[.95,.48,.16];
  function buildValleyFloor(){
    // Valle real en una escala de 16 x 9 km. La malla usa normales suavizadas
    // calculadas a partir del relieve, no normales planas por triángulo.
    const cols=mobile?168:320,rows=mobile?96:180,x0=-8000,x1=8000,z0=4000,z1=-5000;
    const meadowCol=[.06,.22,.055];
    const riverU=(v)=>.075+.84*v+.045*Math.sin(v*Math.PI*2)-.018*Math.sin(v*Math.PI*6);
    const uvFrom=(x,z)=>[(x-x0)/(x1-x0),(z0-z)/(z0-z1)];
    const heightAt=(x,z)=>{
      const u=(x-x0)/(x1-x0),v=(z0-z)/(z0-z1);
      // Formas amplias de colinas y lomadas, con ondulación media y grano fino.
      // La amplitud está deliberadamente aumentada para que el relieve sobreviva
      // a la perspectiva desde el puente incluso en pantallas de escritorio.
      const broad=58*Math.sin(u*Math.PI*2.15+v*1.3)*Math.cos(v*Math.PI*1.55)+
        43*Math.cos(u*Math.PI*3.1-v*Math.PI*1.9)+
        23*Math.sin((u*1.6+v*.8)*Math.PI*4.0);
      const hillA=64*Math.exp(-Math.pow((u-.24)/.17,2)-Math.pow((v-.36)/.20,2));
      const hillB=49*Math.exp(-Math.pow((u-.76)/.20,2)-Math.pow((v-.68)/.18,2));
      const hillC=34*Math.exp(-Math.pow((u-.49)/.24,2)-Math.pow((v-.84)/.12,2));
      const detail=7.5*Math.sin(x*.0034+z*.0021)+4.2*Math.cos(x*.0062-z*.0048);
      const rolling=broad+hillA+hillB+hillC+detail;
      const riverDelta=Math.abs(u-riverU(v));
      const channel=-22.0*Math.exp(-Math.pow(riverDelta/.0115,2));
      const bank=8.0*Math.exp(-Math.pow((riverDelta-.017)/.0065,2));
      return rolling+channel+bank;
    };
    const normalAt=(x,z)=>{
      const e=12;
      const dx=(heightAt(x+e,z)-heightAt(x-e,z))/(2*e);
      const dz=(heightAt(x,z+e)-heightAt(x,z-e))/(2*e);
      return norm([-dx,1,-dz]);
    };
    const grid=[];
    for(let r=0;r<=rows;r++){
      const row=[],v=r/rows,z=z0+(z1-z0)*v;
      for(let c=0;c<=cols;c++){
        const u=c/cols,x=x0+(x1-x0)*u;
        row.push({p:[x,-225+heightAt(x,z),z],uv:[u,v],n:normalAt(x,z)});
      }
      grid.push(row);
    }
    const terrainTri=(A,B,C)=>{
      pushVertex(A.p,A.n,meadowCol,0,A.uv,1);
      pushVertex(B.p,B.n,meadowCol,0,B.uv,1);
      pushVertex(C.p,C.n,meadowCol,0,C.uv,1);
    };
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
      const A=grid[r][c],B=grid[r][c+1],D=grid[r+1][c],E=grid[r+1][c+1];
      terrainTri(A,B,E);terrainTri(A,E,D);
    }
  }
  function buildWorld(){
    world={positions:[],normals:[],colors:[],emissive:[],meadowUvs:[],materials:[]};
    // La pasarela tiene apenas 1,1 m de ancho útil. La base queda un poco más
    // angosta que la losa para que se perciba el vacío a ambos lados.
    box(0,-.58,-57.5,1.42,.82,139,edge);
    box(0,-.08,-57.5,1.20,.18,137,stone);
    for(let i=0;i<52;i++){
      const z=9-i*2.62,w=rand(1.00,1.14),d=rand(2.28,2.53),c=Math.random()<.24?stoneLight:stone;
      stoneSlab(rand(-.018,.018),.06,z,w,d,.15,c);
      if(i%7===2)surfaceCrack(rand(-.23,.23),z+rand(-.58,.58),rand(.34,.78),rand(-.9,.9));
      if(i%11===5){
        const side=Math.random()<.5?-1:1;
        box(side*rand(.24,.40),.145,z+rand(-.5,.5),.018,.012,rand(.22,.46),stoneDark);
      }
    }
    // Bordes mordidos y fragmentos que sobresalen levemente: no hay barandas.
    for(let i=0;i<38;i++){
      const z=8-i*3.48;
      for(const side of [-1,1]){
        if(Math.random()<.78){
          const x=side*rand(.58,.78),w=rand(.10,.27),h=rand(.08,.22),d=rand(.30,.92);
          box(x,h*.30,z+rand(-.48,.48),w,h,d,Math.random()<.5?stoneDark:edge);
          if(Math.random()<.30)pyramid(x+side*.035,h*.54,z+rand(-.22,.22),w*.88,h*.62,d*.62,stoneLight);
        }
      }
    }
    // El horizonte panorámico aporta las dos montañas y Basgiath a escala lejana.
    // No se superponen pirámides low-poly ni un castillo cúbico delante del destino.
    buildValleyFloor();
    // Plataformas de inicio y llegada más anchas que el paso, todavía sin barandas.
    box(0,-.18,13,4.8,.55,13,stoneLight);
    box(0,-.18,-132,5.4,.62,15,stoneLight);


    // Braseros de piedra en las dos plataformas. El camino entre ambos queda expuesto.
    for(const z of [12,-132])for(const x of [-2.25,2.25]){
      box(x,.30,z,.46,.62,.46,stoneDark);box(x,.64,z,.62,.10,.62,gold,.25);
      sphere(x,1.04,z,.19,.36,.19,warm,2.3,7,8);
      sphere(x,1.22,z,.085,.15,.085,[1,.72,.35],2.5,6,7);
    }
    uploadWorld();
    buildRainData();
  }
  function buffer(data,usage=gl.STATIC_DRAW){const b=createGPU('Buffer');gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,usage);return b;}
  function uploadWorld(){
    staticCount=world.positions.length/3;
    staticBuffers.pos=buffer(new Float32Array(world.positions));
    staticBuffers.norm=buffer(new Float32Array(world.normals));
    staticBuffers.color=buffer(new Float32Array(world.colors));
    staticBuffers.em=buffer(new Float32Array(world.emissive));
    staticBuffers.uv=buffer(new Float32Array(world.meadowUvs));
    staticBuffers.mat=buffer(new Float32Array(world.materials));
    world={positions:[],normals:[],colors:[],emissive:[],meadowUvs:[],materials:[]};
  }
  function rainVertex(drop,offset){
    const x=drop.x,y=drop.y,z=drop.z,len=drop.len,w=drop.width;
    const slant=len*(.13+gustPower*.075)*(gustDir<0?-1:1);
    const p0=[x,y,z],p1=[x+w,y,z],p2=[x+w+slant,y-len,z+.10],p3=[x+slant,y-len,z+.10];
    const verts=[
      [...p0,drop.alpha,0,0],[...p1,drop.alpha,1,0],[...p2,drop.alpha,1,1],
      [...p0,drop.alpha,0,0],[...p2,drop.alpha,1,1],[...p3,drop.alpha,0,1]
    ];
    for(const v of verts){rainData[offset++]=v[0];rainData[offset++]=v[1];rainData[offset++]=v[2];rainData[offset++]=v[3];rainData[offset++]=v[4];rainData[offset++]=v[5];}
    return offset;
  }
  function resetDrop(d){
    d.x=player.x+rand(-20,20);d.y=rand(4,23);d.z=player.z+rand(-150,24);
    const depth=clamp((d.z-player.z+150)/174,0,1);
    d.len=rand(.42,1.16)*(0.72+depth*.58);d.width=rand(.008,.022)*(0.7+depth*.7);
    d.alpha=rand(.12,.32)*(0.65+depth*.55);d.speed=rand(.82,1.25);
  }
  function buildRainData(){
    rainDrops=Array.from({length:rainCount},()=>{const d={};resetDrop(d);return d;});
    rainData=new Float32Array(rainCount*6*6);let off=0;
    for(const d of rainDrops)off=rainVertex(d,off);
    rainBuffer=buffer(rainData,gl.DYNAMIC_DRAW);
  }
  function advanceRain(dt){
    const vx=-2.4-gustDir*gustPower*7.2,vy=-(16.5+gustPower*6.5);
    let off=0;
    for(const d of rainDrops){
      d.x+=vx*dt*d.speed;d.y+=vy*dt*d.speed;
      if(d.y<-5||d.x<player.x-24||d.x>player.x+24||d.z<player.z-160||d.z>player.z+28)resetDrop(d);
      off=rainVertex(d,off);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,rainBuffer);gl.bufferSubData(gl.ARRAY_BUFFER,0,rainData);
  }
  function bindBuffers(b){
    gl.bindBuffer(gl.ARRAY_BUFFER,b.pos);gl.enableVertexAttribArray(a.position);gl.vertexAttribPointer(a.position,3,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ARRAY_BUFFER,b.norm);gl.enableVertexAttribArray(a.normal);gl.vertexAttribPointer(a.normal,3,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ARRAY_BUFFER,b.color);gl.enableVertexAttribArray(a.color);gl.vertexAttribPointer(a.color,3,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ARRAY_BUFFER,b.em);gl.enableVertexAttribArray(a.emissive);gl.vertexAttribPointer(a.emissive,1,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ARRAY_BUFFER,b.uv);gl.enableVertexAttribArray(a.meadowUv);gl.vertexAttribPointer(a.meadowUv,2,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ARRAY_BUFFER,b.mat);gl.enableVertexAttribArray(a.material);gl.vertexAttribPointer(a.material,1,gl.FLOAT,false,0,0);
  }
  function perspective(out,fovy,aspect,near,far){
    const f=1/Math.tan(fovy/2),nf=1/(near-far);out.fill(0);
    out[0]=f/aspect;out[5]=f;out[10]=(far+near)*nf;out[11]=-1;out[14]=2*far*near*nf;return out;
  }
  function lookAt(out,eye,center,up){
    let z=norm(sub(eye,center)),x=norm(cross(up,z)),y=cross(z,x);
    out[0]=x[0];out[1]=y[0];out[2]=z[0];out[3]=0;
    out[4]=x[1];out[5]=y[1];out[6]=z[1];out[7]=0;
    out[8]=x[2];out[9]=y[2];out[10]=z[2];out[11]=0;
    out[12]=-dot(x,eye);out[13]=-dot(y,eye);out[14]=-dot(z,eye);out[15]=1;return out;
  }
  function resize(){
    if(!gl||!canvas)return;mobile=innerWidth<700;
    const d=Math.min(devicePixelRatio||1,window.BasgiathCompat?.dpr3d||2,mobile?1.5:1.8);
    const w=Math.max(1,Math.round(innerWidth*d)),h=Math.max(1,Math.round(innerHeight*d));
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);}
    perspective(projection,mobile?82*Math.PI/180:74*Math.PI/180,w/h,.08,6000);
  }
  function render(eye,roll,yaw,pitch){
    const dir=[Math.sin(yaw),Math.sin(pitch),-Math.cos(yaw)],target=add(eye,dir),up=[Math.sin(roll),Math.cos(roll),0];
    lookAt(view,eye,target,up);
    // La panorámica corregida se dibuja desde el origen de la cámara: el horizonte no se
    // acerca ni pierde resolución cuando Cande avanza, solo acompaña el giro.
    lookAt(backgroundView,[0,0,0],dir,up);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.useProgram(envProgram);
    gl.uniform1f(envUniform.time,t);gl.uniform1f(envUniform.flash,flash);
    gl.uniform1f(envUniform.aspect,canvas.width/canvas.height);
    gl.uniform1f(envUniform.tanHalfFov,Math.tan((mobile?82:74)*Math.PI/360));
    // Extrae los ejes de cámara en coordenadas de mundo desde la vista rotacional.
    gl.uniform3f(envUniform.right,backgroundView[0],backgroundView[4],backgroundView[8]);
    gl.uniform3f(envUniform.up,backgroundView[1],backgroundView[5],backgroundView[9]);
    gl.uniform3f(envUniform.forward,-backgroundView[2],-backgroundView[6],-backgroundView[10]);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,envTexture);gl.uniform1i(envUniform.texture,0);
    gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,skyTexture);gl.uniform1i(envUniform.sky,3);
    gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,meadowTexture);gl.uniform1i(envUniform.meadow,2);
    gl.bindBuffer(gl.ARRAY_BUFFER,envBuffer);gl.enableVertexAttribArray(envAttrib.position);gl.vertexAttribPointer(envAttrib.position,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,envVertexCount);
    // No hay una imagen de destino pegada al final del recorrido: Basgiath forma
    // parte del horizonte envolvente y permanece orientada correctamente al girar.
    gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(program);
    gl.uniformMatrix4fv(u.projection,false,projection);gl.uniformMatrix4fv(u.view,false,view);gl.uniform1f(u.flash,flash);gl.uniform1f(u.time,t);gl.uniform3f(u.fog,.25,.30,.36);
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,stoneTexture);gl.uniform1i(u.stone,1);
    gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,meadowTexture);gl.uniform1i(u.meadow,2);
    gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,meadowDetailTexture);gl.uniform1i(u.meadowDetail,4);
    gl.activeTexture(gl.TEXTURE0);
    bindBuffers(staticBuffers);gl.drawArrays(gl.TRIANGLES,0,staticCount);gl.disable(gl.BLEND);
    // Lluvia volumétrica en varias profundidades, con estelas suaves y deriva
    // lateral por viento. Se compone con alfa y respeta la oclusión del puente.
    gl.useProgram(rainProgram);gl.uniformMatrix4fv(rainUniform.projection,false,projection);gl.uniformMatrix4fv(rainUniform.view,false,view);
    gl.bindBuffer(gl.ARRAY_BUFFER,rainBuffer);
    gl.enableVertexAttribArray(rainAttrib.position);gl.vertexAttribPointer(rainAttrib.position,3,gl.FLOAT,false,24,0);
    gl.enableVertexAttribArray(rainAttrib.alpha);gl.vertexAttribPointer(rainAttrib.alpha,1,gl.FLOAT,false,24,12);
    gl.enableVertexAttribArray(rainAttrib.uv);gl.vertexAttribPointer(rainAttrib.uv,2,gl.FLOAT,false,24,16);
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
    gl.drawArrays(gl.TRIANGLES,0,rainCount*6);gl.depthMask(true);gl.disable(gl.BLEND);
  }
  function progressUI(){
    const p=clamp(progress,0,1);$('#p3dProgress').style.width=(p*100)+'%';$('#p3dProgressPct').textContent=Math.round(p*100)+'%';
    const edge=fallLimit();
    $('#p3dBalanceNeedle').style.left=(clamp((player.x+edge)/(2*edge),0,1)*100)+'%';
    // El aviso debe verse antes de caer, no después de superar el borde.
    $('#p3dBalance').classList.toggle('danger',Math.abs(player.x)>edge*.76);
    $('#p3dStatus').textContent=state==='falling'?'PERDIENDO EL EQUILIBRIO':gustPower>.35?'RÁFAGA DE VIENTO':'MANTENÉ EL EQUILIBRIO';
  }
  function playSound(name,...args){try{window.ParapetSound?.(name,...args)}catch(_){}}
  function setInput(name,value){input[name]=value;}
  function clearInput(){Object.keys(input).forEach(k=>input[k]=false);swipe.active=false;swipe.axis=0;tiltAxis=0;}
  function orientationValue(e){
    // En vertical usamos gamma (inclinación lateral); en horizontal beta.
    // La referencia neutral NO se presupone igual a cero: cada teléfono tiene
    // un pequeño offset de sensor y por eso se calibra manteniéndolo vertical.
    const rawAngle=window.screen?.orientation?.angle ?? window.orientation ?? 0;
    const angle=((Number(rawAngle)%360)+360)%360;
    if(angle===90||angle===270)return Number.isFinite(e.beta)?e.beta:null;
    return Number.isFinite(e.gamma)?e.gamma:null;
  }
  function circularMeanDegrees(values){
    if(!values.length)return 0;
    let sx=0,sy=0;
    for(const value of values){const r=value*Math.PI/180;sx+=Math.cos(r);sy+=Math.sin(r);}
    return Math.atan2(sy,sx)*180/Math.PI;
  }
  function finishTiltCalibration(allowPartial=false){
    const needed=allowPartial?4:12;
    if(tiltCalibration!==null||tiltCalibrationSamples.length<needed)return false;
    tiltCalibration=circularMeanDegrees(tiltCalibrationSamples);
    tiltCalibrationSamples.length=0;
    tiltAxis=0;
    if(tiltCalibrationTimer){clearTimeout(tiltCalibrationTimer);tiltCalibrationTimer=0;}
    const hint=$('#p3dTiltHint');if(hint)hint.textContent='CENTRO CALIBRADO · INCLINÁ A IZQUIERDA Y DERECHA';
    const resolve=tiltCalibrationResolve;tiltCalibrationResolve=null;if(resolve)resolve(true);
    return true;
  }
  function onDeviceOrientation(e){
    if(!tiltEnabled)return;
    const value=orientationValue(e);if(value===null||!Number.isFinite(value))return;
    lastOrientationAt=performance.now();
    // Toma varias lecturas para que un primer evento inestable no desplace el
    // punto cero. Durante esta fase el usuario mantiene el teléfono vertical.
    if(tiltCalibration===null){
      tiltCalibrationSamples.push(value);
      if(tiltCalibrationSamples.length>=12)finishTiltCalibration(false);
      return;
    }
    let delta=value-tiltCalibration;
    if(delta>180)delta-=360;else if(delta<-180)delta+=360;
    // Si el teléfono vuelve a quedar prácticamente vertical, arrastramos despacio
    // la calibración hacia ese centro real para compensar offsets del sensor.
    if(Math.abs(delta)<2.1){
      neutralFrames=Math.min(90,neutralFrames+1);
      if(neutralFrames>8){
        tiltCalibration+=delta*0.08;
        delta=value-tiltCalibration;
        if(delta>180)delta-=360;else if(delta<-180)delta+=360;
      }
    }else neutralFrames=0;
    // Zona muerta más amplia alrededor del vertical real: evita inclinaciones fantasma.
    const dead=5.8,span=26.0;
    let target=0;
    if(Math.abs(delta)>dead)target=Math.sign(delta)*clamp((Math.abs(delta)-dead)/span,0,1);
    // Al volver al centro, recentra con más decisión.
    const smoothing=target===0?.38:.17;
    tiltAxis+=(target-tiltAxis)*smoothing;
    if(Math.abs(tiltAxis)<.012)tiltAxis=0;
  }
  async function enableTilt(){
    const hint=$('#p3dTiltHint');
    const useFallback=(message='DESLIZÁ A IZQ. O DER. PARA EQUILIBRARTE')=>{
      tiltEnabled=false;swipeFallback=true;tiltCalibration=null;tiltCalibrationSamples.length=0;
      window.removeEventListener('deviceorientation',onDeviceOrientation,true);syncModeButton();
      if(tiltCalibrationTimer){clearTimeout(tiltCalibrationTimer);tiltCalibrationTimer=0;}
      const resolve=tiltCalibrationResolve;tiltCalibrationResolve=null;if(resolve)resolve(false);
      if(hint)hint.textContent=message;
      return false;
    };
    try{
      if(!mobile)return useFallback('USÁ A / D PARA EQUILIBRARTE');
      if(!('DeviceOrientationEvent' in window))return useFallback();
      if(typeof DeviceOrientationEvent.requestPermission==='function'){
        const permission=await DeviceOrientationEvent.requestPermission();
        if(permission!=='granted')return useFallback();
      }
      window.removeEventListener('deviceorientation',onDeviceOrientation,true);
      window.addEventListener('deviceorientation',onDeviceOrientation,true);
      tiltEnabled=true;tiltCalibration=null;tiltCalibrationSamples.length=0;tiltAxis=0;neutralFrames=0;
      lastOrientationAt=performance.now();swipeFallback=false;
      if(hint)hint.textContent='MANTENÉ EL CELULAR VERTICAL · CALIBRANDO';
      // La calibración se completa con 12 muestras (o 4 tras el tiempo máximo).
      const calibrated=await new Promise(resolve=>{
        tiltCalibrationResolve=resolve;
        tiltCalibrationTimer=window.setTimeout(()=>{
          tiltCalibrationTimer=0;
          if(!finishTiltCalibration(true)){
            tiltCalibrationResolve=null;
            resolve(false);
          }
        },1200);
      });
      if(!calibrated)return useFallback();
      if(hint)hint.textContent='CENTRO 0 · INCLINÁ A IZQUIERDA Y DERECHA';syncModeButton();
      return true;
    }catch(err){console.warn('Sensor de inclinación no disponible:',err);return useFallback();}
  }
  function syncModeButton(){const b=$('#p3dControlMode');if(b){b.hidden=!mobile;b.textContent=tiltEnabled?'Usar control táctil':'Probar inclinación';}}
  function bindControls(){
    const modeButton=$('#p3dControlMode');if(modeButton){modeButton.onclick=async()=>{
      if(tiltEnabled){tiltEnabled=false;swipeFallback=true;tiltAxis=0;window.removeEventListener('deviceorientation',onDeviceOrientation,true);$('#p3dTiltHint').textContent='DESLIZÁ A IZQ. O DER. PARA EQUILIBRARTE';}
      else{modeButton.disabled=true;try{await enableTilt()}finally{modeButton.disabled=false;}}
      syncModeButton();
    };}
    document.querySelectorAll('[data-p3d-input]').forEach(btn=>{
      if(btn.dataset.bound==='1')return;btn.dataset.bound='1';const name=btn.dataset.p3dInput;
      const down=e=>{e.preventDefault();try{btn.setPointerCapture(e.pointerId)}catch(_){}setInput(name,true);btn.classList.add('pressed');};
      const up=e=>{if(e)e.preventDefault();setInput(name,false);btn.classList.remove('pressed');};
      btn.addEventListener('pointerdown',down);['pointerup','pointercancel','lostpointercapture'].forEach(ev=>btn.addEventListener(ev,up));
      btn.addEventListener('contextmenu',e=>e.preventDefault());
    });
    canvas.addEventListener('pointerdown',e=>{
      if(!active||state!=='playing')return;
      if(e.pointerType==='mouse'&&e.button===2){lookDrag=true;swipe={active:true,id:e.pointerId,startX:e.clientX,startY:e.clientY,x:e.clientX,y:e.clientY,axis:0};}
      else swipe={active:true,id:e.pointerId,startX:e.clientX,startY:e.clientY,x:e.clientX,y:e.clientY,axis:0};
      try{canvas.setPointerCapture(e.pointerId)}catch(_){}
    });
    canvas.addEventListener('pointermove',e=>{
      if(!swipe.active||swipe.id!==e.pointerId)return;
      const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;
      swipe.x=e.clientX;swipe.y=e.clientY;
      if(lookDrag){lookYaw=clamp(lookYaw-dx*.004,-3.05,3.05);lookPitch=clamp(lookPitch-dy*.004,-.82,.48);}
      else if(tiltEnabled){lookYaw=clamp(lookYaw-dx*.004,-3.05,3.05);lookPitch=clamp(lookPitch-dy*.002,-.82,.35);swipe.axis=0;}
      else {swipe.axis=clamp((e.clientX-swipe.startX)/(mobile?82:75),-1,1);lookPitch=clamp(lookPitch-dy*.002,-.82,.35);}
    });
    ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>canvas.addEventListener(ev,()=>{swipe.active=false;swipe.axis=0;lookDrag=false}));
    canvas.addEventListener('contextmenu',e=>e.preventDefault());
    window.addEventListener('keydown',e=>{if(!active||state!=='playing')return;const k=e.key.toLowerCase();if(['w','a','d',' '].includes(k))e.preventDefault();if(k==='w'||k===' ')input.forward=true;if(k==='a')input.left=true;if(k==='d')input.right=true;});
    window.addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(k==='w'||k===' ')input.forward=false;if(k==='a')input.left=false;if(k==='d')input.right=false;});
    $('#p3dHelpContinue').addEventListener('click',()=>{helpOpen=false;$('#p3dOverlay').hidden=true;$('#p3dFade').classList.remove('visible');state='playing'});
    $('#p3dContinue').addEventListener('click',()=>{state='won';$('#p3dOverlay').hidden=true;window.ParapetGoNext?.()});
    $('#p3dRetry').addEventListener('click',()=>resetRun());
    window.addEventListener('resize',resize);window.addEventListener('blur',clearInput);
  }
  function showOverlay(kind,title,body){Voces68.at("parapet3d",kind);
    const panel=$('#p3dOverlay');panel.hidden=false;panel.dataset.kind=kind;
    $('#p3dOverlayTitle').textContent=title;$('#p3dOverlayText').textContent=body;
    $('#p3dHelpContinue').hidden=kind!=='help';$('#p3dContinue').hidden=kind!=='won';$('#p3dRetry').hidden=kind!=='error';
  }
  function showError(err){
    console.error('Parapeto WebGL:',err);enterToken++;enterPending=false;disposeGPU();window.BasgiathCompat?.error('No se pudo ejecutar el Parapeto',err,2);
    const loading=$('#p3dLoading');if(loading)loading.hidden=true;
    const panel=$('#p3dError');panel.hidden=false;
    panel.querySelector('[data-error]').textContent=err?.message||'No se pudo iniciar el entorno gráfico.';
  }
  function resetRun(){
    player={x:0,z:startZ,y:1.72,vx:0};checkpointZ=startZ;checkpointProgress=0;falls=0;progress=0;walkTime=0;tiltAxis=0;neutralFrames=0;lastFootstep=-1;gustPower=0;gustDir=1;gustTimer=2.5;gustLife=0;state='playing';fallTime=0;respawnTimer=0;helpOpen=false;flash=0;lookPitch=-.005;lookYaw=0;lookDrag=false;clearInput();
    $('#p3dOverlay').hidden=true;$('#p3dError').hidden=true;$('#p3dFade').classList.remove('visible');$('#p3dFallLabel').classList.remove('visible');
  }
  function beginFall(){
    if(state!=='playing')return;state='falling';fallTime=0;fallStart={x:player.x,z:player.z,y:player.y,dir:Math.sign(player.x)||gustDir};clearInput();
    $('#p3dFallLabel').classList.add('visible');playSound('slip',.55);playSound('whoosh',.45,1.1);playSound('thunder');
  }
  function respawn(){
    falls++;player={x:0,z:checkpointZ,y:1.72,vx:0};progress=checkpointProgress;state='respawning';respawnTimer=1.25;
    $('#p3dFallLabel').classList.remove('visible');$('#p3dFade').classList.add('visible');playSound('heartbeat',.35);
    if(falls>=3){helpOpen=true;showOverlay('help','El viento vuelve a intentarlo','Avanzá en tramos cortos y corregí el equilibrio contra las ráfagas. Los bordes no perdonan.');}
  }
  function update(dt){
    t+=dt;advanceRain(dt);
    if(state==='playing'){
      if(tiltEnabled&&lastOrientationAt&&performance.now()-lastOrientationAt>2400){tiltEnabled=false;swipeFallback=true;const hint=$('#p3dTiltHint');if(hint)hint.textContent='DESLIZÁ A IZQ. O DER. PARA EQUILIBRARTE';syncModeButton();}
      gustTimer-=dt;
      if(gustTimer<=0){gustTimer=Math.max(2.1,rand(3.4,6)-progress*1.3);gustPower=rand(.46,.72)*(.8+progress*.85);gustDir=Math.random()<.5?-1:1;gustLife=rand(1.45,2.35)+progress*.35;playSound('gust',.16,2,.3+gustPower*.25);}
      gustLife-=dt;if(gustLife<=0)gustPower=Math.max(0,gustPower-dt*.55);
      const steer=(input.right?1:0)-(input.left?1:0)+(tiltEnabled?tiltAxis:0)+swipe.axis;
      const windForce=gustDir*gustPower*(1.18+progress*.95)*(mobile ? .94 : 1);
      player.vx+=(steer*6.1+windForce)*dt;player.vx*=Math.exp(-(mobile?2.68:2.55)*dt);player.x+=player.vx*dt;
      const forward=(input.forward?1:0)-(input.back?1:0);
      if(forward>0){player.z-=4.7*dt;walkTime+=dt*8.7;const step=Math.floor(walkTime/1.08);if(step!==lastFootstep){lastFootstep=step;playSound('step',.12,260)}}
      else if(forward<0){player.z+=1.45*dt;walkTime+=dt*3.6;}
      progress=clamp((startZ-player.z)/totalDistance,0,1);
      if(progress>checkpointProgress+.32&&progress<.99){checkpointProgress=Math.min(.66,checkpointProgress+.33);checkpointZ=player.z;$('#p3dCheckpoint').classList.add('visible');setTimeout(()=>$('#p3dCheckpoint').classList.remove('visible'),1700);playSound('chime',.8)}
      player.y=1.72+(forward?Math.sin(walkTime)*.045:Math.sin(t*1.15)*.012);
      if(Math.abs(player.x)>fallLimit())beginFall();
      if(player.z<=endZ){state='won';clearInput();showOverlay('won','Has llegado al otro lado','El puente quedó atrás. Cande alcanzó la fortaleza. El siguiente desafío la espera al otro lado de estas puertas.');}
    } else if(state==='falling'){
      fallTime+=dt;const f=fallTime,dir=fallStart.dir;
      player.x=fallStart.x+dir*(.7+f*1.7);player.y=fallStart.y-2.2*f-4.6*f*f;player.z=fallStart.z+f*2.5;
      if(f>.55)$('#p3dFade').classList.add('falling-motion');
      if(f>2.15)$('#p3dFade').classList.add('visible');
      if(f>2.75){$('#p3dFade').classList.remove('falling-motion');respawn();}
    } else if(state==='respawning'){
      respawnTimer-=dt;if(!helpOpen&&respawnTimer<=0){state='playing';$('#p3dFade').classList.remove('visible');}
    }
    lightningTimer-=dt;if(lightningTimer<=0){lightningTimer=rand(8,16);flash=1;}
    if(flash>0)flash=Math.max(0,flash-dt*2.6);
    progressUI();
  }
  function frame(){
    if(!active){raf=0;return;}
    const now=performance.now(),dt=Math.min(.035,Math.max(.001,(now-last)/1000));last=now;
    try{if(gl.isContextLost())throw new Error('Se perdió el contexto WebGL');update(dt);}catch(err){showError(err);return;}
    const falling=state==='falling',roll=falling?Math.sign(fallStart.dir)*clamp(fallTime*.62,0,.95):(Math.sin(t*2.1)*.012+gustDir*gustPower*.035+player.vx*.18);
    const yaw=lookYaw+player.vx*.045,pitch=falling?lookPitch-.2-fallTime*.38:lookPitch+gustPower*.014;
    const eye=[player.x,player.y,player.z];
    try{render(eye,roll,yaw,pitch);if(firstFrame685){firstFrame685=false;const code=gl.getError();if(code!==gl.NO_ERROR)throw new Error('El primer fotograma WebGL falló (código '+code+').')}}catch(err){showError(err);return;}
    raf=requestAnimationFrame(frame);
  }
  async function enter(){
    if(active||enterPending){console.warn('Se ignoró una segunda entrada al Parapeto para preservar la partida y sus texturas.');return;}
    const token=++enterToken;enterPending=true;
    try{
      if(!built){for(const key of Object.keys(textureStatus))delete textureStatus[key];initGL();buildWorld();if(!controlsBound){bindControls();controlsBound=true;}built=true;}
      else{resize();}
      $('#parapetGame').classList.add('active');$('#parapetGame').setAttribute('aria-hidden','false');
      $('#p3dError').hidden=true;
      const loading=$('#p3dLoading');if(loading)loading.hidden=false;
      // No se inicia el recorrido con las texturas placeholder de 1x1: Android
      // espera a que las cinco imágenes hayan sido convertidas y subidas a la GPU.
      await Promise.all(textureLoadPromises);
      if(token!==enterToken)return;
      if(loading)loading.hidden=true;
      const failed=Object.entries(textureStatus).filter(([,v])=>!v.ok);
      window.Parapet3DDiagnostics={maxTextureSize,textureStatus,fragmentHighp:!!(gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision),maxTextureUnits:gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS)};
      const required=['panorama','piedra','valle','cielo'].filter(name=>!textureStatus[name]?.ok);
      if(required.length)throw new Error('No se pudieron preparar estas texturas del Parapeto: '+required.join(', ')+'. Revisá la conexión y recargá la página.');
      if(failed.length)console.warn('Texturas opcionales con fallback:',failed);
      syncModeButton();resetRun();firstFrame685=true;active=true;last=performance.now();if(!raf)raf=requestAnimationFrame(frame);
    }catch(err){if(token===enterToken)showError(err);return false;}
    finally{if(token===enterToken)enterPending=false;}
  }
  function leave(){enterToken++;enterPending=false;active=false;state='paused';clearInput();disposeGPU();window.removeEventListener('deviceorientation',onDeviceOrientation,true);tiltEnabled=false;tiltCalibration=null;tiltAxis=0;clearTimeout(tiltCalibrationTimer);tiltCalibrationResolve?.(false);tiltCalibrationResolve=null;$('#p3dOverlay').hidden=true;$('#p3dError').hidden=true;const loading=$('#p3dLoading');if(loading)loading.hidden=true;}
  const api={enter,leave,enableTilt,get diagnostics(){return{maxTextureSize,textureStatus,active,enterPending,tiltEnabled,tiltCalibration,tiltAxis,tiltCalibrationSamples:tiltCalibrationSamples.length}}};window.Parapet3D=api;window.Parapet3DReady=Promise.resolve(api);
})();
