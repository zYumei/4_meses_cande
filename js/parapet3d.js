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
  let staticCount=0, staticBuffers={}, rainBuffers={}, rainCount=230, rainData=[];
  let u={}, a={}, projection=new Float32Array(16), view=new Float32Array(16), backgroundView=new Float32Array(16);
  let envProgram=null, envAttrib={}, envUniform={}, envBuffer=null, envTexture=null, destinationBuffer=null, destinationTexture=null, stoneTexture=null;
  let tiltEnabled=false, tiltAxis=0, tiltCalibration=null, lastGamma=null, lastBeta=null, lastOrientationAt=0, swipeFallback=true;
  let player={x:0,z:9,y:1.72,vx:0}, checkpointZ=9, checkpointProgress=0, falls=0, progress=0;
  let state='ready', fallTime=0, fallStart=null, respawnTimer=0;
  let gustPower=0, gustDir=1, gustTimer=2.5, gustLife=0, walkTime=0, lastFootstep=-1;
  let flash=0, lightningTimer=7, helpOpen=false;
  const input={forward:false,left:false,right:false,back:false};
  let swipe={active:false,id:null,startX:0,x:0,axis:0};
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
    varying vec3 vViewPos;
    varying float vDistance;
    varying float vEmissive;
    void main(){
      vec4 vp=uView*vec4(aPosition,1.0);
      gl_Position=uProjection*vp;
      vColor=aColor; vNormal=mat3(uView)*aNormal;
      vWorldNormal=aNormal; vWorldPos=aPosition; vViewPos=vp.xyz;
      vDistance=length(vp.xyz); vEmissive=aEmissive;
    }
  `;
  const fragmentSource=`
    precision mediump float;
    uniform float uFlash;
    uniform vec3 uFogColor;
    uniform sampler2D uStone;
    varying vec3 vColor;
    varying vec3 vNormal;
    varying vec3 vWorldNormal;
    varying vec3 vWorldPos;
    varying vec3 vViewPos;
    varying float vDistance;
    varying float vEmissive;
    void main(){
      vec3 n=normalize(vNormal);
      vec3 lightDir=normalize(vec3(-0.36,0.82,0.43));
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
      float stoneWeight=1.0-smoothstep(.055,.24,saturation);
      vec3 stoneAlbedo=mix(vColor*.54,tex*1.22,.72);
      vec3 albedo=mix(vColor,stoneAlbedo,stoneWeight);
      float textureDetail=mix(.78,1.28,texLum);
      vec3 viewDir=normalize(-vViewPos);
      float wetSpec=pow(max(dot(reflect(-lightDir,n),viewDir),0.0),18.0)*max(n.y,0.0)*0.52;
      vec3 color=albedo*lighting*textureDetail + vec3(.30,.36,.43)*wetSpec;
      color += vColor*vEmissive*(0.65+uFlash*2.2);
      float fog=smoothstep(32.0,138.0,vDistance);
      color=mix(color,uFogColor,fog);
      gl_FragColor=vec4(color,1.0);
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
    varying vec2 vUv;
    void main(){vec4 tex=texture2D(uEnvironment,vUv);gl_FragColor=vec4(tex.rgb,1.0);}
  `;
  function makeTexture(url,repeat=false){
    const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([86,91,101,255]));
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,repeat?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);
    const img=new Image();img.onload=()=>{
      try{gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);if(repeat)gl.generateMipmap(gl.TEXTURE_2D);}
      catch(err){console.warn('Textura no disponible:',url,err)}
    };img.onerror=()=>console.warn('No se pudo cargar la textura:',url);img.src=url;return tex;
  }
  function setupEnvironment(){
    const vs=shader(gl.VERTEX_SHADER,envVertexSource),fs=shader(gl.FRAGMENT_SHADER,envFragmentSource);
    envProgram=gl.createProgram();gl.attachShader(envProgram,vs);gl.attachShader(envProgram,fs);gl.linkProgram(envProgram);
    if(!gl.getProgramParameter(envProgram,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(envProgram)||'No se pudo crear el fondo panorámico.');
    envAttrib.position=gl.getAttribLocation(envProgram,'aPosition');envAttrib.uv=gl.getAttribLocation(envProgram,'aUv');
    envUniform.projection=gl.getUniformLocation(envProgram,'uProjection');envUniform.view=gl.getUniformLocation(envProgram,'uView');envUniform.texture=gl.getUniformLocation(envProgram,'uEnvironment');
    // Backplate fotográfico panorámico de Basgiath, sin interfaz incrustada.
    // Es el horizonte lejano; la pasarela, los bordes y el movimiento siguen siendo 3D.
    const vertices=new Float32Array([
      -570,-218,-174, 0,1,   570,-218,-174, 1,1,   570,222,-174, 1,0,
      -570,-218,-174, 0,1,   570,222,-174, 1,0,  -570,222,-174, 0,0
    ]);
    envBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,envBuffer);gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
    envTexture=makeTexture('assets/parapet-environment.webp',false);

    // Fachada fotográfica de destino: coloca una fortaleza realista en el punto
    // donde termina el puente, en lugar de un castillo construido con cajas simples.
    const dw=142, dh=64, dz=-143.5, dy=29;
    const destinationVertices=new Float32Array([
      -dw/2,dy-dh/2,dz, 0,1,  dw/2,dy-dh/2,dz, 1,1,  dw/2,dy+dh/2,dz, 1,0,
      -dw/2,dy-dh/2,dz, 0,1,  dw/2,dy+dh/2,dz, 1,0, -dw/2,dy+dh/2,dz, 0,0
    ]);
    destinationBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,destinationBuffer);gl.bufferData(gl.ARRAY_BUFFER,destinationVertices,gl.STATIC_DRAW);
    destinationTexture=makeTexture('assets/parapet-destination.webp',false);
    stoneTexture=makeTexture('assets/parapet-stone.webp',true);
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
    u.projection=gl.getUniformLocation(program,'uProjection');u.view=gl.getUniformLocation(program,'uView');u.flash=gl.getUniformLocation(program,'uFlash');u.fog=gl.getUniformLocation(program,'uFogColor');u.stone=gl.getUniformLocation(program,'uStone');
    setupEnvironment();
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);gl.clearColor(.20,.23,.29,1);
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
  function peak(x,y,z,w,h,d,col){
    const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],c=[x,y+h,z-d/2],d0=[x-w/2,y,z+d/2],e=[x+w/2,y,z+d/2],f=[x,y+h,z+d/2];
    tri(a,b,c,[0,0,1],col);tri(e,d0,f,[0,0,-1],col);
    tri(a,c,f,norm(cross(sub(c,a),sub(f,a))),col);tri(a,f,d0,norm(cross(sub(f,a),sub(d0,a))),col);
    tri(b,e,f,norm(cross(sub(e,b),sub(f,b))),col);tri(b,f,c,norm(cross(sub(f,b),sub(c,b))),col);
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
  function tower(x,z,h,w){
    box(x,h/2,z,w,h,w*.92,stone);
    box(x,h*.77,z,w*1.12,h*.09,w*1.04,stoneLight);
    box(x,h*.9,z,w*.8,h*.18,w*.76,stone);
    pyramid(x,h*.99,z,w*.9,h*.42,w*.88,stoneDark);
    for(let row=0;row<3;row++)for(const side of [-1,1]){
      const wy=h*.28+row*h*.2;
      box(x+side*w*.23,wy,z+w*.47,.18,h*.1,.035,warm,1.2);
    }
    box(x,h*.55,z+w*.48,w*.7,.12,.08,gold,.25);
  }
  function fortress(z){
    // Muralla principal y contrafuertes.
    box(0,9,z,42,18,4.5,stoneDark);
    box(0,18.1,z,43,1.1,5.1,stoneLight);
    for(let x=-20;x<=20;x+=2.4){
      box(x,19.05,z,1.2,1,.9,stone);
      box(x,4.2,z+2.31,.38,8.4,.44,stoneLight);
      box(x,9.1,z+2.33,.34,.3,.48,gold,.12);
      if(Math.abs(x)>2.8){box(x,12.8,z+2.31,.62,2.3,.12,stoneDark);box(x,12.9,z+2.39,.18,1.45,.04,warm,1.3)}
    }
    for(let x of [-18,18])tower(x,z,30,5.5);
    tower(0,z-1.2,39,7.2);
    // Portal y su arco apuntado, visible desde todo el puente.
    box(0,4.3,z+2.8,6.4,8.6,.45,stoneLight);
    box(0,3.8,z+3.08,4.8,7.2,.22,stoneDark);
    box(-3.45,4.1,z+3.05,.72,8.2,.75,stoneLight);box(3.45,4.1,z+3.05,.72,8.2,.75,stoneLight);
    pyramid(0,8.4,z+3.05,7.2,4.3,.72,stoneLight);
    // Ventanas y estandarte central.
    box(0,17,z+2.62,2.1,5.3,.14,stoneDark);
    box(0,17.1,z+2.73,.42,3.7,.06,warm,1.2);
    box(0,13.7,z+2.84,3.2,6,.08,[.065,.06,.075],.1);
    box(0,13.1,z+2.91,.055,2.4,.06,gold,.9);box(0,13.1,z+2.92,1.05,.055,.06,gold,.9);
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
    // Plataformas de inicio y llegada más anchas que el paso, todavía sin barandas.
    box(0,-.18,13,4.8,.55,13,stoneLight);
    box(0,-.18,-132,5.4,.62,15,stoneLight);

    // Rocas laterales de primer plano para parallax, mientras el paisaje lejano
    // lo aporta la panorámica fotográfica y no montañas geométricas de baja calidad.
    for(let i=0;i<12;i++){
      const side=i%2?1:-1,z=-18-i*8.8,x=side*rand(5.8,9.5),h=rand(5,13),w=rand(3.8,7.5);
      peak(x,-5,z,w,h,rand(4,8),i%3?stoneDark:edge);
    }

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
  function buildRainData(){
    rainData=new Float32Array(rainCount*6);
    for(let i=0;i<rainCount;i++){
      const j=i*6,x=rand(-22,22),y=rand(3,25),z=rand(-142,18);
      rainData[j]=x;rainData[j+1]=y;rainData[j+2]=z;
      rainData[j+3]=x-.16;rainData[j+4]=y-.8;rainData[j+5]=z+.12;
    }
    rainBuffers.pos=buffer(rainData,gl.DYNAMIC_DRAW);
    const normals=new Float32Array(rainCount*6);for(let i=0;i<normals.length;i+=3)normals.set([0,1,0],i);
    const colors=new Float32Array(rainCount*6);for(let i=0;i<colors.length;i+=3)colors.set([.55,.62,.74],i);
    const em=new Float32Array(rainCount*2);em.fill(.28);
    rainBuffers.norm=buffer(normals);rainBuffers.color=buffer(colors);rainBuffers.em=buffer(em);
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
    perspective(projection,mobile?82*Math.PI/180:74*Math.PI/180,w/h,.08,260);
  }
  function render(eye,roll,yaw,pitch){
    const dir=[Math.sin(yaw),Math.sin(pitch),-Math.cos(yaw)],target=add(eye,dir),up=[Math.sin(roll),Math.cos(roll),0];
    lookAt(view,eye,target,up);
    // La panorámica se dibuja desde el origen de la cámara: el horizonte no se
    // acerca ni pierde resolución cuando Cande avanza, solo acompaña el giro.
    lookAt(backgroundView,[0,0,0],dir,up);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST);gl.useProgram(envProgram);
    gl.uniformMatrix4fv(envUniform.projection,false,projection);gl.uniformMatrix4fv(envUniform.view,false,backgroundView);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,envTexture);gl.uniform1i(envUniform.texture,0);
    gl.bindBuffer(gl.ARRAY_BUFFER,envBuffer);gl.enableVertexAttribArray(envAttrib.position);gl.vertexAttribPointer(envAttrib.position,3,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(envAttrib.uv);gl.vertexAttribPointer(envAttrib.uv,2,gl.FLOAT,false,20,12);gl.drawArrays(gl.TRIANGLES,0,6);
    // La fachada sí pertenece al mundo: crece y gana perspectiva al acercarse.
    gl.uniformMatrix4fv(envUniform.view,false,view);
    gl.bindTexture(gl.TEXTURE_2D,destinationTexture);
    gl.bindBuffer(gl.ARRAY_BUFFER,destinationBuffer);gl.vertexAttribPointer(envAttrib.position,3,gl.FLOAT,false,20,0);gl.vertexAttribPointer(envAttrib.uv,2,gl.FLOAT,false,20,12);gl.drawArrays(gl.TRIANGLES,0,6);
    gl.enable(gl.DEPTH_TEST);gl.useProgram(program);
    gl.uniformMatrix4fv(u.projection,false,projection);gl.uniformMatrix4fv(u.view,false,view);gl.uniform1f(u.flash,flash);gl.uniform3f(u.fog,.43,.47,.55);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,stoneTexture);gl.uniform1i(u.stone,0);
    bindBuffers(staticBuffers);gl.drawArrays(gl.TRIANGLES,0,staticCount);
    // Lluvia en movimiento: cada gota ocupa dos vértices en 3D.
    const speed=(15+gustPower*6);
    for(let i=0;i<rainCount;i++){
      const j=i*6;rainData[j]-=.16*speed*.04;rainData[j+1]-=speed*.055;rainData[j+2]+=.18;
      if(rainData[j+1]<-22||rainData[j+2]>24){const x=rand(-22,22),y=rand(5,28),z=rand(-145,15);rainData[j]=x;rainData[j+1]=y;rainData[j+2]=z;rainData[j+3]=x-.16;rainData[j+4]=y-.8;rainData[j+5]=z+.12;}
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,rainBuffers.pos);gl.bufferSubData(gl.ARRAY_BUFFER,0,rainData);bindBuffers(rainBuffers);gl.drawArrays(gl.LINES,0,rainCount*2);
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
    canvas.addEventListener('pointerdown',e=>{if(!active||state!=='playing')return;swipe={active:true,id:e.pointerId,startX:e.clientX,x:e.clientX,axis:0};try{canvas.setPointerCapture(e.pointerId)}catch(_){}});
    canvas.addEventListener('pointermove',e=>{if(!swipe.active||swipe.id!==e.pointerId)return;swipe.x=e.clientX;swipe.axis=clamp((swipe.x-swipe.startX)/75,-1,1);});
    ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>canvas.addEventListener(ev,()=>{swipe.active=false;swipe.axis=0}));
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
    player={x:0,z:startZ,y:1.72,vx:0};checkpointZ=startZ;checkpointProgress=0;falls=0;progress=0;walkTime=0;tiltAxis=0;lastFootstep=-1;gustPower=0;gustDir=1;gustTimer=2.5;gustLife=0;state='playing';fallTime=0;respawnTimer=0;helpOpen=false;flash=0;clearInput();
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
    t+=dt;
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
    const yaw=player.vx*.045,pitch=falling?-.2-fallTime*.38:-.035+gustPower*.014;
    const eye=[player.x,player.y,player.z];
    try{render(eye,roll,yaw,pitch);}catch(err){showError(err);return;}
    raf=requestAnimationFrame(frame);
  }
  function enter(){
    try{
      if(!built){initGL();buildWorld();bindControls();built=true;}
      else{resize();}
      resetRun();active=true;$('#parapetGame').classList.add('active');$('#parapetGame').setAttribute('aria-hidden','false');
      $('#p3dError').hidden=true;last=performance.now();if(!raf)raf=requestAnimationFrame(frame);
    }catch(err){showError(err);throw err;}
  }
  function leave(){active=false;clearInput();$('#p3dOverlay').hidden=true;$('#p3dError').hidden=true;}
  const api={enter,leave,enableTilt};window.Parapet3D=api;window.Parapet3DReady=Promise.resolve(api);
})();
