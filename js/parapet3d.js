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

  let canvas, gl, program, active=false, raf=0, last=0, t=0, built=false;
  let staticCount=0, staticBuffers={}, rainProgram=null, rainAttrib={}, rainUniform={}, rainBuffer=null, rainCount=560, rainData=null, rainDrops=[];
  let u={}, a={}, projection=new Float32Array(16), view=new Float32Array(16), backgroundView=new Float32Array(16);
  let envProgram=null, envAttrib={}, envUniform={}, envBuffer=null, envTexture=null, stoneTexture=null, meadowTexture=null, envVertexCount=0;
  let tiltEnabled=false, tiltAxis=0, tiltCalibration=null, lastGamma=null, lastBeta=null, lastOrientationAt=0, swipeFallback=true;
  let player={x:0,z:9,y:1.72,vx:0}, checkpointZ=9, checkpointProgress=0, falls=0, progress=0;
  let state='ready', fallTime=0, fallStart=null, respawnTimer=0;
  let gustPower=0, gustDir=1, gustTimer=2.5, gustLife=0, walkTime=0, lastFootstep=-1;
  let flash=0, lightningTimer=7, helpOpen=false;
  const input={forward:false,left:false,right:false,back:false};
  let swipe={active:false,id:null,startX:0,startY:0,x:0,y:0,axis:0};
  let lookPitch=-.005, lookYaw=0, lookDrag=false;
  const startZ=9,endZ=-124,totalDistance=startZ-endZ;
  let world={positions:[],normals:[],colors:[],emissive:[]};
  let mobile=innerWidth<700;

  const vertexSource=`
    attribute vec3 aPosition;
    attribute vec3 aNormal;
    attribute vec3 aColor;
    attribute float aEmissive;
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
    void main(){
      vec4 vp=uView*vec4(aPosition,1.0);
      gl_Position=uProjection*vp;
      vColor=aColor; vNormal=mat3(uView)*aNormal;
      vWorldNormal=aNormal; vWorldPos=aPosition; vViewPos=vp.xyz;
      // UV normalizadas: las coordenadas del valle son grandes y mediump
      // perdía precisión al calcular texturas en algunos móviles.
      vMeadowUv=vec2((aPosition.x+8000.0)/16000.0,(4000.0-aPosition.z)/9000.0);
      vDistance=length(vp.xyz); vEmissive=aEmissive;
    }
  `;
  const fragmentSource=`
    precision mediump float;
    uniform float uFlash;
    uniform vec3 uFogColor;
    uniform sampler2D uStone;
    uniform sampler2D uMeadow;
    varying vec3 vColor;
    varying vec3 vNormal;
    varying vec3 vWorldNormal;
    varying vec3 vWorldPos;
    varying vec2 vMeadowUv;
    varying vec3 vViewPos;
    varying float vDistance;
    varying float vEmissive;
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
      float grassMask=step(.105,vColor.g-vColor.r)*step(.07,vColor.g-vColor.b)*step(40.0,-vWorldPos.y);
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
      float grassVariation=.96+.04*sin(vWorldPos.x*.0017+vWorldPos.z*.0011);
      vec3 meadowAlbedo=meadow*vec3(.94,1.02,.96)*grassVariation;
      float grassWet=pow(max(dot(reflect(-lightDir,n),viewDir),0.0),10.0)*.22;
      vec3 meadowColor=meadowAlbedo*(.88+diffuse*.30)+vec3(.15,.19,.22)*grassWet;
      // Un cauce ancho y sinuoso, integrado con el mapa: agua oscura, reflejos
      // fríos y ondulaciones sutiles para que el río se lea desde gran altura.
      float valleyV=clamp(vMeadowUv.y,0.0,1.0);
      float riverCenter=clamp(.075+.84*valleyV+.045*sin(valleyV*6.28318)-.018*sin(valleyV*18.8495),0.0,1.0);
      float riverDistance=abs(vMeadowUv.x-riverCenter);
      float riverMask=1.0-smoothstep(.0095,.0155,riverDistance);
      float riverWave=.5+.5*sin(vWorldPos.x*.018+vWorldPos.z*.011+sin(vWorldPos.z*.004)*2.0);
      float riverGlint=pow(max(riverWave-.58,0.0)*2.38,5.0);
      vec3 riverColor=vec3(.045,.075,.095)+vec3(.19,.24,.27)*riverGlint+vec3(.10,.13,.16)*uFlash*.28;
      meadowColor=mix(meadowColor,riverColor,riverMask*.94);
      color=mix(color,meadowColor,grassMask);
      color += vColor*vEmissive*(0.65+uFlash*2.2);
      float distanceFog=smoothstep(620.0,2450.0,vDistance);
      float valleyFog=smoothstep(40.0,330.0,max(0.0,-vWorldPos.y))*.31;
      float fog=1.0-(1.0-distanceFog)*(1.0-valleyFog);
      color=mix(color,uFogColor,fog);
      // El terreno se pierde en bancos de niebla, pero conserva detalle en primer plano.
      float terrainOpacity=mix(1.0,1.0-smoothstep(1350.0,3000.0,vDistance),grassMask);
      gl_FragColor=vec4(color,terrainOpacity);
    }
  `;
  const envVertexSource=`
    attribute vec3 aPosition;
    attribute vec2 aUv;
    uniform mat4 uProjection;
    uniform mat4 uView;
    varying vec2 vUv;
    void main(){vUv=aUv;gl_Position=uProjection*uView*vec4(aPosition,1.0);}
  `;
  const envFragmentSource=`
    precision mediump float;
    uniform sampler2D uEnvironment;
    uniform float uTime;
    uniform float uFlash;
    varying vec2 vUv;
    float hash21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float periodicNoise(vec2 p,float period){
      vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
      float x0=mod(i.x,period),x1=mod(i.x+1.0,period);
      float a=hash21(vec2(x0,i.y));
      float b=hash21(vec2(x1,i.y));
      float c=hash21(vec2(x0,i.y+1.0));
      float d=hash21(vec2(x1,i.y+1.0));
      return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);
    }
    float cloudFbm(vec2 p){
      float sum=0.0,amp=.55,period=24.0;
      for(int i=0;i<4;i++){
        sum+=periodicNoise(p,period)*amp;
        p*=2.0;period*=2.0;amp*=.5;
      }
      return sum;
    }
    void main(){
      vec3 color;
      if(vUv.y>=0.0 && vUv.y<=1.0){
        color=texture2D(uEnvironment,vUv).rgb;
      }else if(vUv.y<0.0){
        // Extensión cenital: nubes generadas en shader, sin estirar la última
        // fila del panorama cuando la cámara mira por encima del horizonte.
        float h=clamp(-vUv.y,0.0,1.0);
        vec2 p=vec2(vUv.x*24.0,h*5.2+uTime*.012);
        float n=cloudFbm(p);
        float billow=smoothstep(.37,.76,n+.12*(1.0-h));
        float streak=periodicNoise(p*vec2(1.0,2.7),24.0)*.22;
        vec3 base=mix(vec3(.17,.20,.25),vec3(.025,.034,.052),smoothstep(.0,1.0,h));
        vec3 clouds=mix(base,vec3(.38,.42,.48),clamp(billow*.78+streak,0.0,.88));
        vec3 edge=texture2D(uEnvironment,vec2(vUv.x,.003)).rgb;
        color=mix(edge,clouds,smoothstep(.015,.22,h));
        float lightningGlow=uFlash*exp(-pow((vUv.x-.72)*9.0,2.0))*exp(-h*2.0);
        color+=vec3(.34,.38,.47)*lightningGlow*.55;
      }else{
        // Debajo del horizonte, el panorama se funde con bancos de niebla
        // atmosférica. La llanura 3D texturizada ocupa el primer plano lejano.
        float d=clamp(vUv.y-1.0,0.0,1.0);
        vec2 p=vec2(vUv.x*24.0,d*4.5+uTime*.004);
        float mist=cloudFbm(p);
        float layers=smoothstep(.43,.76,mist);
        vec3 deep=mix(vec3(.14,.18,.23),vec3(.055,.078,.11),smoothstep(.0,1.0,d));
        vec3 fog=mix(deep,vec3(.32,.37,.43),layers*.48);
        vec3 edge=texture2D(uEnvironment,vec2(vUv.x,.997)).rgb;
        color=mix(edge,fog,smoothstep(.015,.24,d));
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
  function makeTexture(url,repeat=false,flipY=true,useMipmaps=repeat){
    const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([86,91,101,255]));
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,useMipmaps?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);
    const img=new Image();img.onload=()=>{
      try{gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,flipY);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);if(useMipmaps)gl.generateMipmap(gl.TEXTURE_2D);}
      catch(err){console.warn('Textura no disponible:',url,err)}
    };img.onerror=()=>console.warn('No se pudo cargar la textura:',url);img.src=url;return tex;
  }
  function setupEnvironment(){
    const vs=shader(gl.VERTEX_SHADER,envVertexSource),fs=shader(gl.FRAGMENT_SHADER,envFragmentSource);
    envProgram=gl.createProgram();gl.attachShader(envProgram,vs);gl.attachShader(envProgram,fs);gl.linkProgram(envProgram);
    if(!gl.getProgramParameter(envProgram,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(envProgram)||'No se pudo crear el fondo panorámico.');
    envAttrib.position=gl.getAttribLocation(envProgram,'aPosition');envAttrib.uv=gl.getAttribLocation(envProgram,'aUv');
    envUniform.projection=gl.getUniformLocation(envProgram,'uProjection');envUniform.view=gl.getUniformLocation(envProgram,'uView');envUniform.texture=gl.getUniformLocation(envProgram,'uEnvironment');envUniform.time=gl.getUniformLocation(envProgram,'uTime');envUniform.flash=gl.getUniformLocation(envProgram,'uFlash');
    // Envolvente de 360° con una banda central de 69,6° que conserva
    // la proporción original del panorama (4038x779). El cielo cenital y la
    // zona inferior se prolongan mediante shaders atmosféricos, nunca repitiendo
    // una fila de píxeles ni deformando torres/fortalezas.
    const radius=190,segments=144,vertices=[];
    const addBand=(angleStart,angleEnd,vStart,vEnd,rows)=>{
      for(let i=0;i<segments;i++){
        const a0=-Math.PI+(i/segments)*Math.PI*2;
        const a1=-Math.PI+((i+1)/segments)*Math.PI*2;
        const u0=i/segments,u1=(i+1)/segments;
        const x0=Math.sin(a0)*radius,z0=-Math.cos(a0)*radius;
        const x1=Math.sin(a1)*radius,z1=-Math.cos(a1)*radius;
        for(let j=0;j<rows;j++){
          const t0=j/rows,t1=(j+1)/rows;
          const e0=angleStart+(angleEnd-angleStart)*t0;
          const e1=angleStart+(angleEnd-angleStart)*t1;
          const y0=radius*Math.tan(e0),y1=radius*Math.tan(e1);
          const v0=vStart+(vEnd-vStart)*t0,v1=vStart+(vEnd-vStart)*t1;
          vertices.push(x0,y0,z0,u0,v0, x1,y0,z1,u1,v0, x1,y1,z1,u1,v1);
          vertices.push(x0,y0,z0,u0,v0, x1,y1,z1,u1,v1, x0,y1,z0,u0,v1);
        }
      }
    };
    const half=34.8*Math.PI/180;
    addBand(-half,half,1,0,56);                 // horizonte fotográfico
    addBand(half,80*Math.PI/180,0,-1,28);      // cielo de tormenta cenital
    addBand(-88*Math.PI/180,-half,2,1,36);    // niebla inferior del abismo
    envVertexCount=vertices.length/5;
    envBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,envBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
    envTexture=makeTexture('assets/parapet-environment-wrap.webp?v=17',false,false);
    stoneTexture=makeTexture('assets/parapet-stone.webp?v=17',true,true);
    meadowTexture=makeTexture('assets/parapet-valley-v19.webp?v=20261207v19',false,false,false);
  }
  function setupRain(){
    const vs=shader(gl.VERTEX_SHADER,rainVertexSource),fs=shader(gl.FRAGMENT_SHADER,rainFragmentSource);
    rainProgram=gl.createProgram();gl.attachShader(rainProgram,vs);gl.attachShader(rainProgram,fs);gl.linkProgram(rainProgram);
    if(!gl.getProgramParameter(rainProgram,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(rainProgram)||'No se pudo crear el sistema de lluvia.');
    rainAttrib.position=gl.getAttribLocation(rainProgram,'aPosition');rainAttrib.alpha=gl.getAttribLocation(rainProgram,'aAlpha');rainAttrib.uv=gl.getAttribLocation(rainProgram,'aUv');
    rainUniform.projection=gl.getUniformLocation(rainProgram,'uProjection');rainUniform.view=gl.getUniformLocation(rainProgram,'uView');
  }
  function shader(type,src){
    const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){const msg=gl.getShaderInfoLog(sh);gl.deleteShader(sh);throw new Error(msg||'No se pudo compilar el shader WebGL.');}
    return sh;
  }
  function initGL(){
    canvas=$('#p3dCanvas');
    if(!canvas)throw new Error('No se encontró el lienzo del Parapeto.');
    gl=canvas.getContext('webgl',{alpha:false,antialias:true,depth:true,powerPreference:'high-performance'})
      ||canvas.getContext('experimental-webgl',{alpha:false,antialias:true,depth:true});
    if(!gl)throw new Error('No necesitás instalar nada. Este navegador no pudo crear un contexto WebGL. Actualizá Chrome o Brave y el sistema del dispositivo; en una computadora, activá la aceleración por hardware. Si vuelve a ocurrir en el celular, puede ser una limitación de la GPU o de WebGL del dispositivo.');
    const vs=shader(gl.VERTEX_SHADER,vertexSource),fs=shader(gl.FRAGMENT_SHADER,fragmentSource);
    program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program)||'No se pudo enlazar el renderizador WebGL.');
    gl.useProgram(program);
    a.position=gl.getAttribLocation(program,'aPosition');a.normal=gl.getAttribLocation(program,'aNormal');a.color=gl.getAttribLocation(program,'aColor');a.emissive=gl.getAttribLocation(program,'aEmissive');
    u.projection=gl.getUniformLocation(program,'uProjection');u.view=gl.getUniformLocation(program,'uView');u.flash=gl.getUniformLocation(program,'uFlash');u.fog=gl.getUniformLocation(program,'uFogColor');u.stone=gl.getUniformLocation(program,'uStone');u.meadow=gl.getUniformLocation(program,'uMeadow');
    setupEnvironment();setupRain();
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);gl.clearColor(.035,.048,.066,1);
    resize();
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();active=false;showError(new Error('El navegador perdió el contexto gráfico. Cerrá otras pestañas con video o juegos y volvé a intentar.'));});
  }
  function pushVertex(p,n,c,e=0){world.positions.push(...p);world.normals.push(...n);world.colors.push(...c);world.emissive.push(e);}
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
    // Llanura extensa muy por debajo del puente. La escala coincide con el mapa aéreo 16:9.
    const cols=176,rows=99,x0=-8000,x1=8000,z0=4000,z1=-5000;
    const grid=[];
    const riverU=(v)=>.075+.84*v+.045*Math.sin(v*Math.PI*2)-.018*Math.sin(v*Math.PI*6);
    const hill=(x,z,u,v)=>{
      const rolling=24*Math.sin(x*.00048+z*.00042)+16*Math.cos(z*.00062-x*.00037)+
        8*Math.sin((x+z)*.00135)+4.5*Math.cos((x-z)*.0031)+2.2*Math.sin(x*.008+z*.006);
      const riverDelta=Math.abs(u-riverU(v));
      const channel=-9.5*Math.exp(-Math.pow(riverDelta/.0105,2));
      const bank=3.2*Math.exp(-Math.pow((riverDelta-.016)/.006,2));
      return rolling+channel+bank;
    };
    for(let r=0;r<=rows;r++){
      const row=[],v=r/rows,z=z0+(z1-z0)*v;
      for(let c=0;c<=cols;c++){
        const u=c/cols,x=x0+(x1-x0)*u;
        const y=-225+hill(x,z,u,v)+rand(-.22,.22);
        row.push([x,y,z]);
      }
      grid.push(row);
    }
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
      const a=grid[r][c],b=grid[r][c+1],d=grid[r+1][c],e=grid[r+1][c+1];
      const normal=norm(cross(sub(b,a),sub(d,a)));
      quad(a,b,e,d,normal,[.055,.205,.045]);
    }
  }
  function buildWorld(){
    world={positions:[],normals:[],colors:[],emissive:[]};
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
  function buffer(data,usage=gl.STATIC_DRAW){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,usage);return b;}
  function uploadWorld(){
    staticCount=world.positions.length/3;
    staticBuffers.pos=buffer(new Float32Array(world.positions));
    staticBuffers.norm=buffer(new Float32Array(world.normals));
    staticBuffers.color=buffer(new Float32Array(world.colors));
    staticBuffers.em=buffer(new Float32Array(world.emissive));
    world={positions:[],normals:[],colors:[],emissive:[]};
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
    const d=Math.min(devicePixelRatio||1,mobile?1.5:1.8);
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
    gl.disable(gl.DEPTH_TEST);gl.useProgram(envProgram);
    gl.uniformMatrix4fv(envUniform.projection,false,projection);gl.uniformMatrix4fv(envUniform.view,false,backgroundView);gl.uniform1f(envUniform.time,t);gl.uniform1f(envUniform.flash,flash);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,envTexture);gl.uniform1i(envUniform.texture,0);
    gl.bindBuffer(gl.ARRAY_BUFFER,envBuffer);gl.enableVertexAttribArray(envAttrib.position);gl.vertexAttribPointer(envAttrib.position,3,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(envAttrib.uv);gl.vertexAttribPointer(envAttrib.uv,2,gl.FLOAT,false,20,12);gl.drawArrays(gl.TRIANGLES,0,envVertexCount);
    // No hay una imagen de destino pegada al final del recorrido: Basgiath forma
    // parte del horizonte envolvente y permanece orientada correctamente al girar.
    gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(program);
    gl.uniformMatrix4fv(u.projection,false,projection);gl.uniformMatrix4fv(u.view,false,view);gl.uniform1f(u.flash,flash);gl.uniform3f(u.fog,.27,.33,.39);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,stoneTexture);gl.uniform1i(u.stone,0);
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,meadowTexture);gl.uniform1i(u.meadow,1);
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
    $('#p3dBalanceNeedle').style.left=(clamp((player.x+.62)/1.24,0,1)*100)+'%';
    $('#p3dBalance').classList.toggle('danger',Math.abs(player.x)>.82);
    $('#p3dStatus').textContent=state==='falling'?'PERDIENDO EL EQUILIBRIO':gustPower>.35?'RÁFAGA DE VIENTO':'MANTENÉ EL EQUILIBRIO';
  }
  function playSound(name,...args){try{window.ParapetSound?.(name,...args)}catch(_){}}
  function setInput(name,value){input[name]=value;}
  function clearInput(){Object.keys(input).forEach(k=>input[k]=false);swipe.active=false;swipe.axis=0;tiltAxis=0;}
  function orientationValue(e){
    const angle=Number(window.screen?.orientation?.angle ?? window.orientation ?? 0);
    if(Math.abs(angle)===90||Math.abs(angle)===270)return Number.isFinite(e.beta)?e.beta:null;
    return Number.isFinite(e.gamma)?e.gamma:null;
  }
  function onDeviceOrientation(e){
    const value=orientationValue(e);if(value===null)return;
    lastOrientationAt=performance.now();
    const angle=Math.abs(window.screen?.orientation?.angle ?? window.orientation ?? 0);
    if(angle===90||angle===270)lastBeta=value;else lastGamma=value;
    if(tiltCalibration===null){tiltCalibration=value;return;}
    let delta=value-tiltCalibration;if(delta>180)delta-=360;if(delta<-180)delta+=360;
    const dead=2.2,span=17.0;let target=0;
    if(Math.abs(delta)>dead)target=Math.sign(delta)*clamp((Math.abs(delta)-dead)/span,0,1);
    // Suavizado de sensor para evitar vibraciones y falsos cambios de equilibrio.
    tiltAxis+=(target-tiltAxis)*.18;
  }
  async function enableTilt(){
    try{
      if(!mobile){swipeFallback=true;const hint=$('#p3dTiltHint');if(hint)hint.textContent='USÁ A / D PARA EQUILIBRARTE';return false;}
      if(!('DeviceOrientationEvent' in window)){swipeFallback=true;const hint=$('#p3dTiltHint');if(hint)hint.textContent='DESLIZÁ A IZQ. O DER. PARA EQUILIBRARTE';return false;}
      if(typeof DeviceOrientationEvent.requestPermission==='function'){
        const permission=await DeviceOrientationEvent.requestPermission();
        if(permission!=='granted'){swipeFallback=true;const hint=$('#p3dTiltHint');if(hint)hint.textContent='DESLIZÁ A IZQ. O DER. PARA EQUILIBRARTE';return false;}
      }
      window.removeEventListener('deviceorientation',onDeviceOrientation,true);
      window.addEventListener('deviceorientation',onDeviceOrientation,true);
      tiltEnabled=true;tiltCalibration=null;tiltAxis=0;lastOrientationAt=performance.now();swipeFallback=false;
      const hint=$('#p3dTiltHint');if(hint)hint.textContent='INCLINÁ EL TELÉFONO A IZQUIERDA Y DERECHA';
      return true;
    }catch(err){console.warn('Sensor de inclinación no disponible:',err);swipeFallback=true;const hint=$('#p3dTiltHint');if(hint)hint.textContent='DESLIZÁ A IZQ. O DER. PARA EQUILIBRARTE';return false;}
  }
  function bindControls(){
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
      else {swipe.axis=clamp((e.clientX-swipe.startX)/75,-1,1);lookPitch=clamp(lookPitch-dy*.002,-.82,.35);}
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
  function showOverlay(kind,title,body){
    const panel=$('#p3dOverlay');panel.hidden=false;panel.dataset.kind=kind;
    $('#p3dOverlayTitle').textContent=title;$('#p3dOverlayText').textContent=body;
    $('#p3dHelpContinue').hidden=kind!=='help';$('#p3dContinue').hidden=kind!=='won';$('#p3dRetry').hidden=kind!=='error';
  }
  function showError(err){
    console.error('Parapeto WebGL:',err);active=false;cancelAnimationFrame(raf);raf=0;
    const panel=$('#p3dError');panel.hidden=false;
    panel.querySelector('[data-error]').textContent=err?.message||'No se pudo iniciar el entorno gráfico.';
  }
  function resetRun(){
    player={x:0,z:startZ,y:1.72,vx:0};checkpointZ=startZ;checkpointProgress=0;falls=0;progress=0;walkTime=0;tiltAxis=0;lastFootstep=-1;gustPower=0;gustDir=1;gustTimer=2.5;gustLife=0;state='playing';fallTime=0;respawnTimer=0;helpOpen=false;flash=0;lookPitch=-.005;lookYaw=0;lookDrag=false;clearInput();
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
      if(tiltEnabled&&lastOrientationAt&&performance.now()-lastOrientationAt>2400){tiltEnabled=false;swipeFallback=true;const hint=$('#p3dTiltHint');if(hint)hint.textContent='DESLIZÁ A IZQ. O DER. PARA EQUILIBRARTE';}
      gustTimer-=dt;
      if(gustTimer<=0){gustTimer=Math.max(2.1,rand(3.4,6)-progress*1.3);gustPower=rand(.46,.72)*(.8+progress*.85);gustDir=Math.random()<.5?-1:1;gustLife=rand(1.45,2.35)+progress*.35;playSound('gust',.16,2,.3+gustPower*.25);}
      gustLife-=dt;if(gustLife<=0)gustPower=Math.max(0,gustPower-dt*.55);
      const steer=(input.right?1:0)-(input.left?1:0)+(tiltEnabled?tiltAxis:0)+swipe.axis;
      const windForce=gustDir*gustPower*(1.18+progress*.95);
      player.vx+=(steer*6.1+windForce)*dt;player.vx*=Math.exp(-2.55*dt);player.x+=player.vx*dt;
      const forward=(input.forward?1:0)-(input.back?1:0);
      if(forward>0){player.z-=4.7*dt;walkTime+=dt*8.7;const step=Math.floor(walkTime/1.08);if(step!==lastFootstep){lastFootstep=step;playSound('step',.12,260)}}
      else if(forward<0){player.z+=1.45*dt;walkTime+=dt*3.6;}
      progress=clamp((startZ-player.z)/totalDistance,0,1);
      if(progress>checkpointProgress+.32&&progress<.99){checkpointProgress=Math.min(.66,checkpointProgress+.33);checkpointZ=player.z;$('#p3dCheckpoint').classList.add('visible');setTimeout(()=>$('#p3dCheckpoint').classList.remove('visible'),1700);playSound('chime',.8)}
      player.y=1.72+(forward?Math.sin(walkTime)*.045:Math.sin(t*1.15)*.012);
      if(Math.abs(player.x)>.56)beginFall();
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
    update(dt);
    const falling=state==='falling',roll=falling?Math.sign(fallStart.dir)*clamp(fallTime*.62,0,.95):(Math.sin(t*2.1)*.012+gustDir*gustPower*.035+player.vx*.18);
    const yaw=lookYaw+player.vx*.045,pitch=falling?lookPitch-.2-fallTime*.38:lookPitch+gustPower*.014;
    const eye=[player.x,player.y,player.z];
    try{render(eye,roll,yaw,pitch);}catch(err){showError(err);return;}
    raf=requestAnimationFrame(frame);
  }
  function enter(){
    if(active){console.warn('Se ignoró una segunda entrada al Parapeto para preservar el progreso actual.');return;}
    try{
      if(!built){initGL();buildWorld();bindControls();built=true;}
      else{resize();}
      resetRun();active=true;$('#parapetGame').classList.add('active');$('#parapetGame').setAttribute('aria-hidden','false');
      $('#p3dError').hidden=true;last=performance.now();if(!raf)raf=requestAnimationFrame(frame);
    }catch(err){showError(err);throw err;}
  }
  function leave(){active=false;state='paused';clearInput();$('#p3dOverlay').hidden=true;$('#p3dError').hidden=true;}
  const api={enter,leave,enableTilt};window.Parapet3D=api;window.Parapet3DReady=Promise.resolve(api);
})();
