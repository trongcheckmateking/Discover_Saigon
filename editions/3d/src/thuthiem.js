// Riverside study: east bank, looking west across the Saigon river.
// x grows upriver towards Ba Son; z grows inland towards Thu Thiem.
// Bridge dimensions expressed in metres then uniformly scaled for the distant model.
// All geometry and surface maps generated here; no media downloads.
export function build({T}){
 const scene=new T.Scene(), PI=Math.PI,cos=Math.cos,sin=Math.sin, C=c=>new T.Color(c);
 const tick={value:0},V=p=>new T.Vector3(...p);
 const F=2*PI, sea=-1.14, bx=149, bz=-57.06, ss=.5;
 let seed=1982711;function rand(a=0,b=1){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a+(b-a)*seed/4294967296}
 const pick=a=>a[Math.floor(rand(0,a.length))];
 scene.fog=new T.FogExp2(0xdba692,.00185);scene.background=C('#ffbba0');
 scene.add(new T.HemisphereLight(0xe8efff,0xffc596,1.43));
 const sun=new T.DirectionalLight(0xffc182,2.44);sun.position.set(-3,6,-13);scene.add(sun);
 const moon=new T.DirectionalLight(0xf1c9c0,.99);moon.position.set(4,5,8);scene.add(moon);
 const draw=(g,m)=>{let o=new T.Mesh(g,m);scene.add(o);return o};
 // We generate all textures here; no requests or imported photographs.
 function make(w,h,paint){
  const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;t.colorSpace=T.SRGBColorSpace;return t
 }
 const pixels=new Uint8Array(256*256);for(let i=0;i<pixels.length;i++)pixels[i]=rand(0,256);
 const grain=new T.DataTexture(pixels,256,256,T.RedFormat);
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.generateMipmaps=true;
 grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter;grain.needsUpdate=true;
 const halo=make(128,128,c=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#ffffff');g.addColorStop(.09,'rgba(254,255,255,.62)');g.addColorStop(.25,'rgba(251,248,225,.22)');g.addColorStop(.56,'rgba(248,251,249,.073)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,128,128)});
 const shader=(fragmentShader,extra={})=>new T.ShaderMaterial({
  uniforms:{clock:tick,noiseMap:{value:grain}},side:T.DoubleSide,
  vertexShader:'varying vec3 world; varying vec2 st; void main(){world=(modelMatrix*vec4(position,1.)).xyz; st=uv; gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}',
  fragmentShader:'varying vec3 world; varying vec2 st; uniform float clock; uniform sampler2D noiseMap;\n'
  +fragmentShader+'\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',...extra
 });
 // Mesh batching by shape, retaining individual tint per item.
 const matte=new T.MeshLambertMaterial(),lit=new T.MeshBasicMaterial({toneMapped:false});
 const boxes=new T.BoxGeometry(), round=new T.SphereGeometry(1,7,5), rods=new T.CylinderGeometry(1,1,1,6),tuft=new T.IcosahedronGeometry(1,0),pads=new T.PlaneGeometry();
 const glow=new T.MeshBasicMaterial({map:halo,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide});
 const batches={},dummy=new T.Object3D(),up=new T.Vector3(0,1,0);
 function part(g,m,p,s,c,ang=0){
  let b=batches[g.id+'_'+m.id]??={g,m,rows:[]};dummy.position.set(...p);dummy.scale.set(...s);
  if(typeof ang==='number')dummy.rotation.set(0,ang,0);
  else if(ang.isQuaternion)dummy.quaternion.copy(ang);
  else dummy.rotation.set(...ang,'YXZ');
  dummy.updateMatrix();b.rows.push([dummy.matrix.clone(),C(c)]);
 }
 const box=(p,s,c,a=0,m=matte)=>part(boxes,m,p,s,c,a), orb=(p,s,c,m=matte)=>part(round,m,p,s,c);
 function rod(a,b,r,c,m=matte){
   const dir=V(b).sub(V(a));part(rods,m,V(a).lerp(V(b),.5).toArray(),[r,dir.length(),r],c,new T.Quaternion().setFromUnitVectors(up,dir.normalize()));
 }
 function gleam(p,w,h,c,top=false){
   if(top)part(pads,glow,p,[w,h,1],c,[-PI/2,0,0]);
   else{part(pads,glow,p,[w,h,1],c,0);part(pads,glow,p,[w,h,1],c,PI/2)}
 }
 const shade=new T.MeshBasicMaterial({transparent:true,map:halo,depthWrite:false,color:0x050714,opacity:.82});
 function shadow(p,w,d){part(pads,shade,p,[w,d,1],0xffffff,[-PI/2,0,0])}
 const roundBar=new T.CylinderGeometry(1,1,1,18),sphere=new T.SphereGeometry(1,18,11);
 const post=(p,r,h,c,m=matte)=>part(roundBar,m,p,[r,h,r],c);
 const paint=new T.MeshPhongMaterial({color:0xffffff,specular:0xc6b285,shininess:34});
 const sky=shader(`
 void main(){
   vec3 d=normalize(world-cameraPosition);
   float y=max(0.,d.y);
   vec3 low=vec3(.834,.267,.132),higher=vec3(.082,.185,.362);
   vec3 col=mix(low,vec3(.44,.294,.347),smoothstep(-.065,.25,y));
   col=mix(col,higher,smoothstep(.08,.52,y));col=mix(col,vec3(.022,.067,.199),smoothstep(.46,1.,y));
   float haze=max(0.,dot(d,normalize(vec3(-.294,.192,-1.))));
   vec2 coord=d.xz/(y+.088);coord.x+=.0013*clock;
   float a=texture2D(noiseMap,coord*.012).r,b=texture2D(noiseMap,coord*.027).r;
   float cloud=smoothstep(.42,.90,a*.65+b*.35);
   col+=vec3(.54,.242,.122)*cloud*(.2+.8*pow(haze,3.))*(1.-smoothstep(.2,.7,y));
   col+=vec3(.91,.364,.066)*.88*pow(haze,24.)+vec3(2.8,.93,.201)*.7*pow(haze,410.);
   col+=vec3(9.,7.5,3.1)*smoothstep(.99977,.999857,haze);
   gl_FragColor=vec4(col,1.);
 `,{side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 world; varying vec2 st; void main(){world=cameraPosition+position; st=uv; vec4 q=projectionMatrix*viewMatrix*vec4(world,1.); gl_Position=q.xyww;}'});
 const dome=draw(new T.SphereGeometry(80,36,20),sky);dome.frustumCulled=false;dome.renderOrder=-9;
 // Two generated elevations let ripples break the reflections according to
 // the eye position without rendering the whole city twice each frame.
 function elevation(w,h,u0,u1,v){
   const cv=document.createElement('canvas');cv.width=w;cv.height=h;
   const ctx=cv.getContext('2d');ctx.setTransform(w/(u1-u0),0,0,-h/v,-u0*w/(u1-u0),h);
   const t=new T.CanvasTexture(cv); t.anisotropy=2;t.colorSpace=T.SRGBColorSpace;
   return {ctx,t}
 }
 const cityRef=elevation(1536,400,-300,300,110),brRef=elevation(1000,300,-192,40,70);
 const river=shader(`
 uniform sampler2D westMap;
 uniform sampler2D bridgeMap;
 void main(){
   vec3 q=world-cameraPosition, d=normalize(q);
   float dist=length(q);
   vec2 n=world.xz*vec2(.63,1.01);
   float a=texture2D(noiseMap,(n*vec2(3.,7.)+vec2(-.7,.51)*clock)/256.).r;
   float b=texture2D(noiseMap,(n*vec2(.57,2.04)+vec2(.18,-.38)*clock)/256.).r;
   float c=texture2D(noiseMap,(n*vec2(.32,.92)-vec2(.38,.1)*clock)/256.).r;
   float s=a*.34+b*.4+c*.26-.5;
   float wave=sin(6.8*n.y+sin(n.x*1.4+clock*.36)+clock*.97)*.11+.8*s;
   vec3 rd=normalize(vec3(d.x+wave*.055,-d.y+wave*.24,d.z+s*.059));
   float light=max(0.,dot(rd,normalize(vec3(-.294,.192,-1.))));
   vec3 expSky=mix(vec3(.632,.314,.184),vec3(.122,.208,.29),smoothstep(.044,.236,rd.y));
   vec3 rgb=mix(vec3(.066,.091,.089),expSky,.48+.25*s)+vec3(.31,.115,.018)*pow(light,46.);
   float l=(-188.-world.z)/min(-.0003,rd.z);
   vec2 urb=vec2((world.x+l*rd.x+300.)/600.,max(0.,l*rd.y)/110.);
   vec4 ref=texture2D(westMap,urb);
   if(rd.z<-.01&&l>0.&&urb.x>=0.&&urb.x<=1.&&urb.y<1.)rgb=mix(rgb,ref.rgb,.72*ref.a);
   l=(149.-world.x)/max(.0003,rd.x);
   vec2 br=vec2((world.z+l*rd.z+192.)/232.,max(0.,l*rd.y)/70.);
   ref=texture2D(bridgeMap,br);
   if(rd.x>.01&&l>0.&&br.x>=0.&&br.x<=1.&&br.y<1.)rgb=mix(rgb,ref.rgb,.77*ref.a);
   rgb*=.81+wave*.57;
   rgb+=vec3(1.43,.69,.14)*pow(light,1024.)*(.055+.94*smoothstep(-.1,.21,b-.5+a*.18));
   rgb+=vec3(.072,.064,.061)*smoothstep(.75,.89,a+b*.18);
   rgb=mix(rgb,vec3(.006,.026,.036),.51*exp(-.13*abs(world.z)));
   gl_FragColor=vec4(rgb,1.);
 `);
 river.uniforms.westMap={value:cityRef.t};river.uniforms.bridgeMap={value:brRef.t};
 const stream=draw(new T.PlaneGeometry(1250,210),river);
 stream.rotation.x=-PI/2;stream.position.set(0,sea,-98);
 const worldTex=(map,k,bright=false)=>{
   const mat=bright?new T.MeshBasicMaterial({map}):new T.MeshLambertMaterial({map});
   mat.onBeforeCompile=(shader)=>{shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',
    '#include <uv_vertex>\nvec4 ws=instanceMatrix*vec4(position,1.);vMapUv=ws.xz*'+Number(k).toFixed(5)+';')};
   mat.customProgramCacheKey=()=>'worldXZ'+k;return mat;
 };
 const ground=(x,z,w,d,y,c,m=matte)=>box([x,y-.034,z],[w,.068,d],c,0,m);
 const steel=0x49626d,ivory=0xffefd1, white=0xf2f0e7;
 // Far bank: broad vegetated riverfront backed by the recognisable sail
 // of Bitexco with its cantilever to the left, then a stepped glass tower.
 box([0,-.79,-255],[800,1.89,172],0x535064);
 box([0,-.37,-168.48],[720,1.47,1.12],0xb4a491);
 const glassSheet=(base,tones,nx,ny,grid)=>{
   const tex=make(512,512,(c,w,h)=>{
    c.fillStyle=base;c.fillRect(0,0,w,h);
    let u=w/nx,v=h/ny;
    for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
     c.fillStyle=pick(tones);
     if(rand()<.065)c.fillStyle=pick(['#ddb26c','#eac58e','#b4835b']);
     c.fillRect(i*u+grid,j*v+grid,u-1.27*grid,v-1.74*grid);
     if(rand()<.18){c.fillStyle='#4d50605c';c.fillRect(i*u+grid,j*v,u-grid,v*.45)}
    }
    const g=c.createLinearGradient(0,0,80,h);
    g.addColorStop(0,'#fecdab39');g.addColorStop(.45,'#708daf0f');g.addColorStop(1,'#1e233ef2');
    c.fillStyle=g;c.fillRect(0,0,w,h);
   });
   return new T.MeshBasicMaterial({map:tex});
 };
 const proxy=glassSheet('#526077',['#46465a','#4a6070','#51617a','#9c8b8c','#71889f','#49546c'],12,24,2);
 const glass=glassSheet('#57748a',['#1b415e','#2e465f','#365274','#556582','#576e8f','#27516c'],17,36,1.8);
 const sandstone=glassSheet('#c9ad97',['#474863','#786a66','#505465','#424561','#716a74'],12,17,6);
 const blades=glassSheet('#7a8189',['#26354d','#485d76','#29394f','#414c59','#293555'],18,34,2.6);
 const tower=(x,z,h,w,d,c=0xffffff,m=proxy,rot=0)=>{
    box([x,h*.5,z],[w,h,d],c,rot,m);
    if(h>21)box([x,h+.096,z],[w+.24,.21,d+.21],0x9a9094,rot);
    const {ctx}=cityRef;
    ctx.fillStyle=pick(['#474057','#443e4c','#544965','#626479','#414967','#404b54']);ctx.fillRect(x-w*.55,0,w*1.1,h);
    ctx.fillStyle='#b3967d';ctx.fillRect(x-w*.55,h-.34,w*1.1,.34);
    for(let j=2;j<h-2;j+=1.65){let fx=x+rand(-.43,.24)*w;ctx.fillStyle=pick(['#dbc684','#947864','#8b89af']);ctx.fillRect(fx,j,rand(.2,1.16),.4)}
 };
 for(let j=0;j<70;j++){
   let x=(j-35)*8.7+rand(-2,2),z=rand(-292,-248);
   tower(x,z,rand(7,29),rand(7,14),rand(8,17),pick([0xacb6cc,0xcfb8c4,0xccbfce]),proxy,rand(-.22,.22))
 }
 for(let j=0;j<40;j++){
   const x=(j-20)*14.44;
   if(x> -104&&x<60||Math.abs(x-bx)<16)continue;
   tower(x,-226+rand(-8,8),rand(14,45),rand(9,15.53),13,pick([0xaaaaae,0xceafad,0xaeaabc]),pick([proxy,blades]),rand(-.24,.24))
 }
 // Keep the order of the west bank landmarks seen in press photographs.
 tower(-114,-215,47,16,16,0xa0a2b0,blades,.2);
 for(let j=-2;j<=2;j++)box([-114+j*3.31,24,-205.7],[1.04,48.2,2.07],0x637380);
 tower(-96,-203,19,12,11,0xb7aabb);
 tower(-83,-189,22,9,10,0xd7cccc,sandstone);
 tower(-55,-193,16,12,11,0xc0c9d7);
 const bitX=-66,bitZ=-228;
 function outline(r,t){
   const w=9.35-7.52*t*t;
   return [bitX+3.5*t*t+w*cos(r),1.+t*71.8,bitZ+sin(r)*w*1.45]
 }
 const dverts=[],duv=[],indices=[];
 for(let i=0;i<=33;i++)for(let j=0;j<=36;j++){
    const r=F*j/36,t=i/33;
    dverts.push(...outline(r,t));duv.push(j/36*2,t);
    if(i<33&&j<36){const a=i*37+j,b=a+37;indices.push(a,b,a+1,b,b+1,a+1)}
 }
 const fin=new T.BufferGeometry();fin.setAttribute('position',new T.Float32BufferAttribute(dverts,3));fin.setAttribute('uv',new T.Float32BufferAttribute(duv,2));fin.setIndex(indices);fin.computeVertexNormals();
 draw(fin,glass);
 for(let i=1;i<34;i++){
    const t=i/33,w=9.35-7.52*t*t;
    part(roundBar,lit,[bitX+3.5*t*t,1+t*71.8,bitZ],[w+.066,i%4===0?.19:.082,w*1.45+.08],0x7d8b9c)
 }
 for(let j=0;j<5;j++){
   const r=F*(.239+j*.022);
   for(let i=0;i<10;i++)rod(outline(r,i/10),outline(r,(i+1)/10),.066,0x9c98a9,lit);
 }
 const deckY=55.37;
 post([bitX-6.81,deckY,bitZ-1.2],4.68,.54,0xb1a3a1);
 part(new T.CylinderGeometry(4.65,1.44,1,26),matte,[bitX-6.81,deckY-1.40,bitZ-1.2],[1,2.37,1],0x4a5167);
 for(let j=0;j<6;j++)rod([bitX-7,deckY-2.11,bitZ-2+j*.52],[bitX-8.42,deckY-.05,bitZ-2+j*.52],.093,0x758194);
 const mc=cityRef.ctx;mc.fillStyle='#3a526b';mc.beginPath();
 for(let j=0;j<=24;j++){let p=outline(0,j/24);mc.lineTo(p[0],p[1])}
 for(let j=24;j>=0;j--){let p=outline(PI,j/24);mc.lineTo(p[0],p[1])}
 mc.closePath();mc.fill();mc.fillRect(bitX-11.5,deckY-1.5,10,1.5);
 tower(-39,-190,26,16.15,12.46,0xfff3e6,sandstone,.1);
 tower(-28,-202,26.71,7.4,10,0xe79289,proxy);
 tower(-20,-226,59,16.6,14.3,0x99d6e7,glass,.17);
 tower(-3.45,-193,37.4,11.1,13,0xb9c6d5,glass,.14);
 tower(-2.28,-193,48.8,9.72,12.64,0xbabdd0,glass,.143);
 box([-2.28,50.67,-193],[9.27,3.74,12.25],0x80808b,.14,blades);
 for(let j=0;j<9;j++)box([-3.24,j*4.13+3.32,-193],[11.43,.29,13.14],0xa2a5a3,.14);
 // Asymmetrically cut tiers and vertical mast.
 tower(20,-196,51.5,14.9,17,0xebe7e8,blades,-.18);
 for(let j=0;j<4;j++){
   let y=52.6+j*3.37,w=13.6-j*3.13;
   box([19.40-j*1.53,y,-196],[w,3.73,15.72-j*.88],0xdbdce1,-.18,blades);
   box([19.40-j*1.53,y+1.93,-196],[w+.06,.143,15.73-j*.87],0xefd5a1,-.18,lit);
 }
 for(let j=0;j<5;j++)box([12+j*.527,31.68-j*.72,-189],[.203,62.66-j*1.44,2.6],0xcdb69f);
 rod([12.7,52,-194],[12.7,69.2,-194],.293,0xd8beaa);
 mc.fillStyle='#52566c';mc.fillRect(12,51,8.6,8.5);
 tower(39,-205,32.4,13,16,0xb6cde1,sandstone,-.17);
 tower(58,-200,23.7,11,14,0xf6cfb6,sandstone);
 tower(81,-209,34.2,15,14,0xa6c4cf,glass,.24);
 tower(102,-203,39.2,11,17,0xc3c1d1,blades,.21);
 tower(119,-203,28.4,13.3,11,0x7ac5dd,glass,.07);
 for(let i=0;i<28;i++){
    const x=13.04*(i-13);if(Math.abs(x-149)<13)continue;
    tower(x,-180,rand(3.8,10.37),rand(9.7,12.9),8.31,pick([0xfddbb5,0xf2c8b5,0xf2e5d4]),sandstone);
 }
 for(let j=0;j<4;j++){
   const h=rand(43,56),x=179+12.81*j;
   tower(x,-179,h,10.54,11,0xa9b4c5,blades,.08);
   for(let i=-1;i<=1;i++)box([x+i*3.2,h/2,-172.42],[.468,h,1.96],0x7e8b9a);
 }
 for(let i=-62;i<=62;i++){
    const x=i*3.11,h=rand(1.25,3.22);
    rod([x,0,-171],[x,h,-171],.193,0x442d31);part(tuft,matte,[x,h+.16,-171],[rand(1.6,3.5),h*.72,1.7],pick([0x29443b,0x395448,0x375044]),rand(0,F));
 }
 for(let j=-9;j<=8;j++){
   const x=j*16;
   rod([x,.5,-169],[x,2.76,-169],.066,0x707571);
   orb([x,2.78,-169],[.173,.169,.169],0xffcf74,lit);
 }
 for(let j=0;j<3;j++){
   const x=-44+j*20;
   box([x,.083,-163.7],[19.57,.62,3.21],0x9c8777);
   box([x,2.1,-163.73],[19.66,.157,3.33],0xe6dcc6);
   for(let k=0;k<8;k++)box([x-9.36+k*2.68,1.24,-162.18],[.115,1.82,.11],0x757272)
 }
 // After WSP's published longitudinal elevation, not a structural model.
 // The A-frame opens across the road; both legs curve toward the SHORT span (+z).
 const bp=(across,up,along)=>[bx+ss*across,sea+ss*up,bz+ss*along];
 const rise=q=>13.8-.000048*(q+38)**2;
 const off=t=>26*t*t-1.1*t;
 const spread=t=>1.38+16.78*(1-Math.min(1,t))**.89;
 const bending=(side,t)=>bp(side*spread(t),113*t,off(t));
 const bridgeWhite=new T.MeshLambertMaterial({color:0xffebcf,emissive:0xffbc80,emissiveIntensity:.15,side:T.DoubleSide});
 const bc=brRef.ctx;bc.lineCap='round';
 function reflectLine(a,b,r,c){
   bc.beginPath();bc.moveTo(a[2],a[1]-sea);bc.lineTo(b[2],b[1]-sea);bc.lineWidth=r;bc.strokeStyle=c;bc.stroke();
 }
 for(let side of [-1,1]){
   const xx=[],yy=[],ii=[];
   for(let i=0;i<=57;i++){
     const t=i/57,p=bending(side,t),u=(5-1.94*t)*ss*.5,v=(8.74-4.87*t+5.2*Math.exp(-t*15.))*ss*.5;
     let j=0;
     for(let [a,b] of [[-1,-.68],[-.6,-1],[.61,-1],[1,-.68],[1,.72],[.6,1],[-.63,1],[-1,.71],[-1,-.68]]){
       xx.push(p[0]+u*a,p[1],p[2]+v*b);
       if(j<8&&i<57){let k=i*9+j;ii.push(k,k+9,k+1,k+1,k+9,k+10)}
       j++
     }
     if(i){
       const q=bending(side,(i-1)/57);
       if(side===1)reflectLine(p,q,v*2,'#dfb799');
       rod([p[0]+side*u,p[1],p[2]-v*.56],[q[0]+side*u,q[1],q[2]-v*.56],.067,0xfed09b,lit)
     }
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xx,3));g.setIndex(ii);g.computeVertexNormals();draw(g,bridgeWhite);
   for(let i=0;i<14;i++){
     const r=i/13,level=.248+.704*r;
     for(let up of [-1,1]){
       const z=up===1?16.4+97.7*r:-24.3-163.8*r;
       const a=bp(side*13.59,rise(z)+.27,z),b=bending(side,level);
       // Slightly more legible than true-scale wire at phone resolution.
       rod(a,b,side===1?.097:.108,up===1?0xffdbbb:0xffeed7,lit);
       const q=V(a).lerp(V(b),1.16/Math.max(2,V(a).distanceTo(V(b)))).toArray();
       rod(a,q,.176,0xa18c7e);
       if(side===1)reflectLine(a,b,.29,'#f4ca9c')
     }
   }
 }
 for(let i=0;i<9;i++){
   const a=i*PI/9,b=(i+1)*PI/9;
   rod(bp(cos(a)*1.526,112+sin(a)*1.26,24.47),bp(cos(b)*1.526,112+sin(b)*1.26,24.47),.879,0xffe0bd)
 }
 box(bp(0,.2,0),[21.58,1.16,7.9],0x74665f);
 box(bp(0,12.3,.13),[17.8,1.94,4.51],0x827773);
 // West-bank approach narrows into the distant city; park side slopes back into the trees.
 for(let i=-29;i<23;i++){
   const z=i*10,a=rise(z),b=rise(z+10),h=(a+b)*.5,ang=-Math.atan2((b-a),10);
   const deck=(x,y,w,d,col,m=matte)=>box(bp(x,h+y,z+5),[w*ss,d*ss,5.03],col,[ang,0,0],m);
   deck(0,-.94,28.4,1.8,0x56576a);deck(0,.06,.65,.6,0xc4ad9d);
   for(let side of [-1,1]){
     deck(13.86*side,-.57,.48,1.66,0xdac5b2);deck(12.9*side,.24,1.56,.44,0xe6d4b8);
     deck(14.04*side,.98,.14,.16,0xffde9f,lit);
     deck(13.95*side,-.36,.16,.195,0xf4c283,lit);
     for(let k=0;k<4;k++)box(bp(13.95*side,h+.6,z+1.26+2.5*k),[.067,.545,.076],0x867879);
   }
   reflectLine(bp(0,a-.8,z),bp(0,b-.8,z+10),1.36,'#b2977e');
   if(i%3===0){
    const p=bp(0,h,z+5),top=bp(0,h+6.14,z+5);
    rod(p,top,.057,steel);
    for(let s of [-1,1]){
      const end=bp(1.94*s,h+6.63,z+5);
      rod(top,end,.047,steel);orb(end,[.24,.081,.107],0xffda91,lit)
    }
   }
 }
 for(let q of [-280,-240,-200,115,155,195]){
   const p=rise(q)-2;
   box(bp(0,p,q),[13.52,1.11,1.73],0x998977);
   for(let i of [-1,1]){
     box(bp(i*8.6,p*.5,q),[1.35,ss*(p+.12),1.26],0xac927c);
     box(bp(i*8.6,.34,q),[2.04,.6,2.01],0x60605e)
   }
 }

 const rolling=[];
 const traffic=new T.InstancedMesh(boxes,matte,54); traffic.frustumCulled=false;
 traffic.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(traffic);
 for(let side of [-1,1])for(let i=0;i<9;i++){
   const tint=pick([0xeee3c9,0x9e5250,0xc1b598,0x415163,0xf7efd5]);
   const j=rolling.length*3;
   [tint,0x3a455e,tint].forEach((value,k)=>traffic.setColorAt(j+k,C(value)));
   const r=rand(.7,1);
   rolling.push({j,side,speed:11.4*r,z:i*46+rand(-7,7),x:side*pick([3.1,7.8])})
 }
 // High-rise silhouettes far upriver, behind the clear outline of the bridge.
 // Their depth has been compressed together with the other city backgrounds.
 for(let j=-10;j<13;j++){
   const z=j*17.31-58, h=9+6*sin(j*1.71)+3.6*cos(.84*j);
   box([303,h/2,z],[19,h,16.38],0x86849b,.22,proxy);
   box([298,.51*h,z+6.2],[8.31,1.17*h,7.67],0x888099,-.03,proxy)
 }
 box([312,-.36,-119],[92,1.68,482],0x786566);
 for(let k=-2;k<=2;k++){
   const h=46-Math.abs(k)*9-Math.max(k,0)*2.61;
   box([294,h*.5,91+k*2.46],[6.17,h,2.53],0xb4afb4,0,blades);
   box([290.88,h*.51,91+k*2.46],[.13,h*.996,.25],0xdfb28f,0,lit)
 }
 rod([294,45.1,91],[294,57.63,91],.28,0xbfa998);
 const rowEarth=make(384,384,(c,w,h)=>{
   c.fillStyle='#3d4225';c.fillRect(0,0,w,h);
   for(let i=0;i<7600;i++){
     c.fillStyle=pick(['#5f6529','#4c6c2c','#94a442','#89984d','#49572f','#545a27','#89963f']);
     c.fillRect(rand(-4,w),rand(-6,h),rand(.54,6),rand(4,14));
   }
 });
 const pavers=make(512,512,(c,w,h)=>{
   c.fillStyle='#746b60';c.fillRect(0,0,w,h);
   for(let i=0;i<6;i++)for(let j=-1;j<9;j++){
     let x=i*w/6,y=(j+i%2*.5)*h/8;
     c.fillStyle=pick(['#cabead','#c7bba6','#bdad98','#cabb9e','#d2c3ab']);
     c.fillRect(x+1,y+1,w/6-1.8,h/8-1.8);
     c.fillStyle='rgba(255,248,225,.53)';c.fillRect(x,y+1,1.6,h/8-3);
   }
   for(let n=0;n<24000;n++){
     c.fillStyle=pick(['#9a80631e','#fffbef2c','#47332e18']);c.fillRect(rand(0,w),rand(0,h),1.8,.96)
   }
 });
 const meadow=worldTex(rowEarth,.29),pav=worldTex(pavers,.367);
 box([0,-2,140],[890,3.962,280],0x8e7355);
 ground(0,113,711,226,0,0xb3bd7e,meadow);
 ground(1,1.704,323,3.28,.032,0xe4e1ce,pav);
 ground(0,14.029,319,5.04,.029,0xece1cc,pav);
 ground(0,22.52,314,8.4,.02,0x5d575a);
 ground(0,28.64,294,3.81,.09,0xded0af,pav);
 for(let i=-31;i<34;i++)box([i*4.3,.027,22.52],[2.4,.009,.11],0xe3d9b9);
 for(let i of [18.23,26.79])box([0,.064,i],[302,.106,.201],0xbba790);
 for(let x of [1.28,16.93,33.48])ground(x,7.27,2.14,8.61,.039,0xf0ece3,pav);
 ground(66.5,8.43,59,15.02,.043,0xd8d0be,pav);
 ground(-61,9.15,50,12.54,.05,0xddddbc,pav);
 // Painted circle by the riverside beds; the radial motif is a new design.
 const rosette=make(1024,1024,(c,w,h)=>{
   c.translate(w*.5,h*.5);
   function disk(r,v){c.fillStyle=v;c.beginPath();c.arc(0,0,r,0,F);c.fill()}
   disk(511,'#fcf1dd');disk(476,'#087faa');disk(469,'#d8edf1');disk(424,'#269892');
   disk(397,'#e6a927');disk(390,'#f3cd53');disk(328,'#1a838e');
   for(let i=0;i<18;i++){
     c.rotate(F/18);
     c.fillStyle='#1b8797';c.beginPath();c.arc(0,452,14,0,F);c.fill();
     c.beginPath();c.moveTo(0,421);c.bezierCurveTo(-63,308,-91,219,0,145);c.bezierCurveTo(95,220,65,322,0,421);
     c.fillStyle='#ffe376';c.fill();c.strokeStyle='#d4752d';c.lineWidth=7;c.stroke();
     c.beginPath();c.moveTo(0,368);c.bezierCurveTo(-37,308,-14,300,0,256);c.bezierCurveTo(28,308,31,314,0,368);
     c.fillStyle='#c85927';c.fill()
   }
   disk(205,'#e9af60');disk(192,'#fff1cd');disk(175,'#20929a');disk(157,'#e6c469');
 });
 post([-13.68,.025,7.56],6.49,.058,0xddd7c7);
 const emblem=draw(new T.CircleGeometry(6.31,86),new T.MeshLambertMaterial({map:rosette}));
 emblem.rotation.x=-PI/2;emblem.position.set(-13.68,.063,7.56);
 post([-13.68,.263,7.56],1.97,.412,0xa8552a);
 post([-13.68,.473,7.56],2.065,.115,0xf5ab41);
 const emblem2=draw(new T.CircleGeometry(2.037,66),emblem.material);
 emblem2.rotation.x=-PI/2;emblem2.position.set(-13.68,.538,7.56);
 // Many lightly cupped heads share a custom petal + seed-head canvas.
 const petalMap=make(384,384,(c,w,h)=>{
   c.translate(192,192);
   for(let n=0;n<2;n++)for(let j=0;j<19;j++){
    c.save();c.rotate((j+n*.46)*F/19+rand(-.054,.054));
    let len=(n?.912:1)*rand(161,187),bend=rand(-9,11);
    const g=c.createLinearGradient(0,40,0,len);
    g.addColorStop(.09,'#bf4908');g.addColorStop(.53,n?'#ffbf06':'#ffa600');g.addColorStop(.98,n?'#ffeb52':'#ffee1d');
    c.beginPath();c.moveTo(-8,44);c.bezierCurveTo(-19,65,-34,len-41,bend,len);
    c.bezierCurveTo(38,len-28,26,74,8,44);c.closePath();c.fillStyle=g;c.fill();
    c.beginPath();c.moveTo(0,72);c.quadraticCurveTo(-4,len-29,bend,len-4);c.lineWidth=1.98;c.strokeStyle='#ffed5680';c.stroke();c.restore()
   }
   const g=c.createRadialGradient(0,0,10,0,0,76);
   g.addColorStop(0,'#747223');g.addColorStop(.52,'#783a12');g.addColorStop(.83,'#522309');g.addColorStop(1,'#d17610');
   c.fillStyle=g;c.beginPath();c.arc(0,0,76,0,F);c.fill();
   for(let j=0;j<940;j++){
     let a=j*2.39996,r=Math.sqrt(j)*2.405;
     c.fillStyle=pick(['#51200c','#e79c365f','#a56313ac','#592d15']);
     c.beginPath();c.arc(cos(a)*r,sin(a)*r,rand(1.03,2.19),0,F);c.fill()
   }
 });
 const bloom=new T.MeshBasicMaterial({map:petalMap,alphaTest:.28,side:T.DoubleSide,toneMapped:false});
 const leaves=new T.BufferGeometry();
 leaves.setAttribute('position',new T.Float32BufferAttribute([0,0,0, .33,.43,.01, 1,.6,.026, .54,.5,.19, .42,.41,-.20, .813,.33,.107, .78,.32,-.148, 1.22,.175,0],3));
 leaves.setIndex([0,1,4,0,3,1,1,3,5,1,5,2,1,2,6,1,6,4,5,7,2,2,7,6]);leaves.computeVertexNormals();
 const green=new T.MeshLambertMaterial({side:T.DoubleSide,emissive:0x1d3609,emissiveIntensity:.24});
 const stems=new T.CylinderGeometry(.78,1,1,4),thinLeaf=[0x477221,0x719635,0x3b631f,0x7d9b31,0x58831e];
 const heads=new T.PlaneGeometry(1,1,2,2);
 const hv=heads.attributes.position;for(let j=0;j<hv.count;j++)hv.setZ(j,Math.hypot(hv.getX(j),hv.getY(j))*.137);
 function sunflower(x,z){
   let h=rand(.94,1.67),angle=rand(-.67,.98),b=rand(.24,.36),lean=rand(.01,.125);
   let top=[x+lean*sin(angle),h,z+cos(angle)*lean];
   const axis=V(top).sub(V([x,0,z]));part(stems,matte,[x+axis.x*.5,h*.5,z+axis.z*.5],[.016,h+.014,.016],0x557622,new T.Quaternion().setFromUnitVectors(up,axis.normalize()));
   const br=pick([0xfffff1,0xffd393,0xfffacb,0xffe99f]);
   part(heads,bloom,[top[0]+.017*sin(angle),h+.011,top[2]+.02*cos(angle)],[b,b,b],br,[rand(-.49,.27),angle,rand(-.4,.4)]);
   for(let l=0;l<6;l++){
     let t=.18+.111*l,a=angle+2.4*l,r=rand(.212,.32);
     part(leaves,green,[x+lean*t*sin(angle),h*t,z+lean*t*cos(angle)],[r,r,1.6*r],pick(thinLeaf),[0,a,rand(-.21,.48)]);
   }
 }
 const gardens=[[-6.61,.11],[2.52,15.69],[18.16,32.29],[34.65,36.63]];
 for(let [a,b] of gardens){
   ground((a+b)*.5,7.47,b-a,7.94,.052,0x5f5c3c,meadow);
   for(let z of [3.56,11.39])box([(a+b)*.5,.127,z],[b-a,.189,.114],0x95785b);
   for(let x of [a,b])box([x,.133,7.46],[.101,.192,7.84],0x95785b);
   for(let x=a+.25;x<b-.17;x+=.524)for(let z=3.88;z<11.25;z+=.57)sunflower(x+rand(-.13,.13),z+rand(-.099,.099));
 }
 // Along the water: low rail in front of the grass, white horizontal rails at the berth.
 for(let i=-30;i<59;i++){
   const x=i*2;
   if(x>60&&x<66)continue;
   if(x<36){
     box([x,.218,.087],[2.008,.456,.26],0xa9a295);
     for(let y of [.505,1.06])box([x,y,.086],[2.019,.047,.044],0xb8c2c4);
     for(let k=0;k<9;k++)box([x-1+k*.222,.758,.079],[.029,.524,.03],0x979fa0);
   }else{
     for(let j=0;j<5;j++)box([x,.274+j*.198,.086],[2.016,.042,.039],0xf0e5cc);
   }
   box([x-.98,.567,.079],[.077,1.09,.072],x>35?0xefeee8:0xa0adaf);
 }
 const arc=(points,r,c,m=matte,steps=7)=>{
  const line=new T.CatmullRomCurve3(points.map(V));let prev=points[0];
  for(let i=1;i<=steps;i++){let b=line.getPoint(i/steps).toArray();rod(prev,b,r,c,m);prev=b}
 };
 const baseGreen=0x144035;
 function light(x,z){
   const p=(a,y)=>[x+a,y,z];
   post(p(0,2.33),.066,4.63,baseGreen);
   post(p(0,.367),.134,.707,baseGreen);post(p(0,.752),.108,.105,0x375542);
   post(p(0,4.37),.101,.48,baseGreen);
   for(let k of [-1,1]){
     arc([p(k*.046,4.61),p(k*.136,4.94),p(k*.352,5.07),p(k*.582,4.93),p(k*.684,4.67)],.026,baseGreen);
     post(p(k*.684,4.679),.073,.107,0x526655);
     orb(p(k*.684,4.414),[.226,.232,.226],0xffedc4,lit);
     gleam(p(k*.684,4.414),1.187,1.326,0xffad61);
   }
   shadow(p(0,.047),.67,.82)
 }
 for(let j=-3;j<=5;j++)light(-7.48+j*13.24,3.18);
 for(let j=-4;j<=8;j++)light(-1.45+j*11.4,16.33);
 function tree(x,z,h,big=false){
  const p=(a,b,c)=>[x+a*h,b*h,z+c*h];
  rod(p(0,.005,0),p(-.035,.8,.009),h*.022,0x573f32);
  for(let j=0;j<9;j++){
    const a=j*2.39,b=rand(.08,big?.368:.217),u=cos(a)*b,v=sin(a)*b,y=rand(.69,.98);
    if(j%2===0)rod(p(-.016,.50,0),p(u,y,v),h*.0094,0x574234);
    part(tuft,matte,p(u,y,v),[h*rand(.156,.256),h*rand(.123,.236),h*rand(.162,.246)],pick([0x244a2a,0x43642b,0x73812c,0x667443,0x4a7638]),[.61,a,.7])
  }
  if(!big&&z<27){
    for(let j=0;j<3;j++){
      let a=j*F/3;
      rod([x+.58*cos(a),.033,z+.58*sin(a)],p(-.01,.375,.006),.036,0x775942)
    }
    shadow([x+.95,.07,z+1.6],4.5,5.4);
  }
  shadow([x,.082,z],1.5,1.5)
 }
 for(let j=-5;j<19;j++){
   tree(j*5.92-4.4,17.34,rand(3.58,5.94));
   tree(j*6.14-2,27.43,rand(4.7,6.7))
 }
 for(let x=-98;x<180;x+=6.33){
   tree(x,rand(37,52),rand(6,14),true);
   const h=rand(11.6,31.4);
   box([x, h*.5,rand(83,165)],[rand(11,22),h,19],pick([0xc4c1b5,0xafa1b4,0xa9a1ae]),rand(-.44,.44),proxy)
 }
 for(let j=0;j<12;j++)tree(-27.32-j*3.89,rand(4.41,9.4),rand(6.7,9.3),true);
 for(let j=0;j<7;j++)tree(41.37+j*7.67,4.31,rand(3.17,4.93));
 for(let j=0;j<7;j++)tree(100.15+j*6.52,rand(12.36,17.39),rand(6.1,8.83),true);
 function bench(x,z,sign=-1){
   for(let u of [-.74,.74])for(let v of [-.21,.21])box([x+u,.24,z+v],[.065,.456,.067],steel);
   for(let i=0;i<5;i++)box([x,.461,z+(i-2)*.115],[1.993,.065,.094],0x825435);
   for(let u of [-.74,.74])box([x+u,.729,z-sign*.31],[.063,.61,.061],steel,[-.139*sign,0,0]);
   for(let i=0;i<3;i++)box([x,.686+i*.131,z-sign*(.311+.019*i)],[2.03,.091,.054],0xb57952);
   shadow([x,.079,z],3.46,1.67)
 }
 const seats=[[-22.86,12.47],[-6.54,15.96],[11.61,15.97],[23.87,15.83],[43.4,4.12],[49,4.12],[58.1,4.12],[71.43,4.12]];
 seats.forEach(([x,z])=>bench(x,z));
 // The long, faceted metal canopy beside the Thu Thiem waterbus berth.
 const roofMat=new T.MeshPhongMaterial({color:0xfff3ee,shininess:52,specular:0xeee5d7,side:T.DoubleSide,vertexColors:true});
 const roofPoints=[],tone=[];
 for(let j=0;j<12;j++)for(let k=0;k<3;k++){
    const x=42.89+j*3.41,z=6.36+k*3.1;
    const corners=[[x,4.72,z],[x+3.41,4.72,z],[x+3.41,4.72,z+3.1],[x,4.72,z+3.1]];
    const m=[x+1.71,4.29,z+1.55];
    for(let i=0;i<4;i++){
      roofPoints.push(...corners[i],...corners[(i+1)%4],...m);
      let col=C([0xa0b0be,0xabc2d9,0x728999,0xd6ccc3][(i+j+k)%4]); for(let v=0;v<3;v++)tone.push(col.r,col.g,col.b);
      rod(corners[i],m,.018,steel);
    }
    box([x+1.7,4.754,z+1.55],[3.42,.062,3.11],0xc4bfae)
 }
 const roofGeo=new T.BufferGeometry();roofGeo.setAttribute('position',new T.Float32BufferAttribute(roofPoints,3));roofGeo.setAttribute('color',new T.Float32BufferAttribute(tone,3));roofGeo.computeVertexNormals();draw(roofGeo,roofMat);
 for(let j=0;j<6;j++){
   const x=45.12+j*7.19;
   for(let z of [7.35,14.47]){
     box([x,2.32,z],[.228,4.59,.238],0x819398);
     box([x-.093,2.32,z-.118],[.036,4.544,.034],0xf6eac5,0,lit)
   }
 }
 for(let z of [6.33,15.71])box([63.35,4.688,z],[41.12,.25,.076],0xcdc3b2);
 ground(63.1,11.01,40.1,9.23,.067,0x948b82,pav);
 for(let j=0;j<8;j++){
   box([67.16+1.243*j,1.633,10.85],[1.213,3.102,3.88],pick([0x748c91,0x82949a,0x8a9d9d]));
   box([67.15+1.243*j,3.06,8.89],[1.25,.118,.034],0x243438)
 }
 for(let j=0;j<4;j++){box([66.55,1.586,9.43+j*.96],[.059,2.99,.918],0x73969a);box([66.48,1.586,9.9+j*.96],[.035,3.01,.034],steel)}
 box([71.45,3.254,10.87],[10.63,.18,4.48],0xd2c7b4);
 for(let k of [-1,1]){
    const x=63+k*1.87;
    for(let y of [.059,.78,1.085])rod([x,y,.15],[x,y-.688,-15.64],.051,0xd6d8ce);
    for(let j=0;j<14;j++)box([x,.556-.05*j,-1.137*j],[.053,1.106,.06],0xe0dfd8)
 }
 box([63,-.367,-7.79],[3.77,.17,15.92],0x988879,[-.0434,0,0]);
 box([63,sea+.186,-17.83],[28.57,.518,5.77],0xc2c5c0);
 for(let j=0;j<46;j++)box([49.08+j*.618,sea+.141,-20.73],[.584,.437,.228],j%3?0xefba26:0xe6e1cf);
 for(let x of [49.06,76.89]){
   post([x,1.04,-18.4],.122,3.68,0xede7d9);
   post([x,1.53,-18.4],.127,.329,0x548373);
   part(new T.ConeGeometry(.462,.754,5),matte,[x,3.23,-18.4],[1,1,1],0x158c65)
 }
 function ferry(x,z){
   const row=(u,y,v,w,h,d,c,m=matte)=>box([x+u,sea+y,z+v],[w,h,d],c,0,m);
   row(-.34,.36,0,11.28,.821,3.68,0xf4eed4);row(-.326,.116,0,11.27,.22,3.729,0x316479);
   for(let s of [-1,1]){
     row(0,.903,s*1.827,10.72,.151,.106,0xf1b337);
     row(-.5,1.473,s*1.46,8.56,1.44,.107,0x233f50);
     for(let i=0;i<=7;i++)row(-4.69+i*1.21,1.446,1.53*s,.086,1.389,.066,white);
   }
   row(-.52,2.213,0,9.76,.214,3.59,white);row(-.68,2.341,0,7.33,.085,3.18,0x5d6e7a);
   row(3.84,1.444,0,.149,1.459,2.97,0x2d4b56);
   row(-4.747,1.444,0,.169,1.46,2.97,white);
   row(-2.17,2.82,0,.087,1.147,.083,white);row(-2.17,3.21,0,.132,.11,1.41,white);
   for(let j=0;j<8;j++){
      row(5.43+.22*j,.507+j*.035,0,.252,.61-j*.031,3.631-j*.416,0xece2bf)
   }
 }
 ferry(58.33,-22.94);ferry(8,-157.64);
 // A few stationary human silhouettes give the camera a scale reference.
 function visitor(x,z,a,hue,pose=0){
   const p=(u,y,v)=>[x+u*cos(a)+v*sin(a),y+.069,z-u*sin(a)+v*cos(a)];
   const skin=pick([0xc68e63,0x9a6247,0xf2bb8e]),pants=pick([0x3c4052,0x665249,0x243249]);
   for(let k of [-1,1]){
     rod(p(k*.085,.887,0),p(k*.125,.108,k*.092),.074,pants);
     orb(p(k*.125,.062,k*.092+.042),[.093,.055,.116],0xeee2d2);
     const arm=p(k*.251,pose?1.12:.956,.113);
     rod(p(k*.173,1.307,0),arm,.055,hue);rod(arm,p(k*.106,pose?1.44:.761,pose?.337:.117),.043,skin)
   }
   orb(p(0,1.116,0),[.227,.352,.156],hue);
   rod(p(0,1.335,0),p(0,1.52,0),.066,skin);
   orb(p(0,1.57,0),[.122,.152,.128],skin);orb(p(0,1.649,-.028),[.134,.108,.127],0x342720);
   if(pose)box(p(0,1.449,.331),[.146,.092,.025],0x242330,a);
   shadow(p(.02,.025,-.14),1.21,2.02)
 }
 for(let [x,z,a,c,s] of [[-16.74,4.24,3.19,0xf9e1b0,1],[3.78,13.21,3.61,0xad5050,1],[3.08,13.24,3.25,0xe5dfda],[13.26,1.15,3.47,0xe57e36],[14.15,1.19,2.88,0x826082],[28.83,14.17,2.9,0xb24a44,1],[43.37,.95,2.42,0x9faaa4,1],[72.14,8.72,3.12,0xe8b85a],[48.84,11.12,.44,0xe9c2a0,0],[50.32,11.15,.24,0x434364]])visitor(x,z,a,c,s)
 for(const {g,m,rows} of Object.values(batches)){
    const inst=new T.InstancedMesh(g,m,rows.length);
    rows.forEach(([matrix,color],i)=>{inst.setMatrixAt(i,matrix);inst.setColorAt(i,color)});
    inst.computeBoundingSphere();if(m===glow)inst.renderOrder=3;scene.add(inst)
 }
 const shot=(time,position,target,title,caption,cut=false)=>({time,position,target,title,caption,cut});
 const shots=[
  shot(0,[-20.26,10.72,16.43],[4.2,4.57,2.74],'Công viên bờ sông Sài Gòn','Bên phía Thủ Thiêm, công viên trải từ khu vực cầu Ba Son về phía đường hầm sông Sài Gòn. Dải hoa nằm sát bờ đông.'),
  shot(4,[-11.03,5.51,12.54],[13.82,2.09,1.17],'Từ sân lát hình tròn','Qua khoảng sân là những luống hướng dương chạy dọc bờ sông. Bên kia mặt nước là dãy cao ốc trung tâm.'),
  shot(8,[-3.66,1.65,12.82],[-2.2,1.39,10.98],'Mùa hướng dương','Tháng 1 năm 2026, báo Tuổi Trẻ ghi lại cảnh hoa nở ở bờ Thủ Thiêm. Màu vàng này thay đổi theo từng đợt trồng.'),
  shot(11,[-1.22,1.62,12.29],[-3.56,1.74,6.27],'Góc ngắm Bitexco','Nhìn qua luống hoa về phía Bến Bạch Đằng. Tòa nhà thuôn dần về đỉnh, có sân đáp nhô hẳn sang một bên là Bitexco.'),
  shot(14,[41.88,1.74,10.65],[57.4,3.3,8.88],'Mái che bên bến tàu','Khu bến Thủ Thiêm nằm trên nền bến phà cũ. Đứng dưới mái che, nhìn lên sẽ thấy nhiều mặt tam giác ghép lại.',true),
  shot(18,[49.9,1.83,5.94],[71.94,4.63,-8.92],'Từ bến nhìn về phía cầu','Cầu dẫn nối bờ với sàn nổi ngoài sông. Xa hơn là tháp cầu Ba Son, trước đây gọi là cầu Thủ Thiêm 2.'),
  shot(21,[53.20,2.02,1.42],[116.24,14.61,-52.64],'Cầu Ba Son','Tháp cầu cao khoảng 113 m. Hai chân tháp mở ra hai bên mặt cầu rồi thu dần lại khi lên cao.'),
  shot(24,[11.64,7.44,-73.45],[149,21.36,-74.07],'Hai nhịp không đều','Đổi sang góc máy trên sông: phía trung tâm bên trái có nhịp chính dài 200 m. Nhịp phía Thủ Thiêm bên phải dài 115 m.',true),
  shot(28,[53.11,13.27,-86.74],[149,23.25,-58.57],'Đường cong của tháp','Tháp trắng uốn về phía Thủ Thiêm, bên nhịp ngắn. Hai mặt phẳng dây văng nối tháp với hai mép mặt cầu.'),
  shot(31,[55.25,7.09,-133.08],[147.27,21.64,-52.68],'Ngắm cầu từ trên sông','Khi góc nhìn thay đổi, có thể thấy rõ hai chân tháp và dải xe đi xuyên qua khoảng trống ở giữa.'),
  shot(33,[26.29,3.55,1.32],[-27,15.49,-184.02],'Bờ tây lúc chiều muộn','Trở lại đường dạo. Qua dòng sông là Bến Bạch Đằng với hàng cây sát nước, phía sau là những khối nhà cao thấp khác nhau.',true),
  shot(38,[17.9,2.4,1.78],[-36.1,16.75,-184.23],'Chiều trên sông Sài Gòn','Giữa dải hoa và thành phố là khoảng sông rộng. Từ đây chỉ cần xoay sang phải để thấy lại cầu Ba Son.')
 ];
 const spots=[
   {title:'Luống hướng dương',caption:'Đi dọc luống, nhìn qua những đĩa hoa về phía trung tâm. Cảnh dựng một đợt hoa nở, không dự báo mùa hoa.',position:[-2.35,1.66,12.62],target:[-4.85,1.67,5.66]},
   {title:'Bờ đông nhìn về Bạch Đằng',caption:'Tìm dáng Bitexco ở bờ đối diện. Quay sang phải để ngắm cầu Ba Son.',position:[17.17,1.69,1.55],target:[-31.4,15.4,-197]},
   {title:'Bến Thủ Thiêm và cầu Ba Son',caption:'Đứng trên bờ để nhìn qua cầu dẫn ra trụ tháp. Phần nhịp ngắn quay về phía công viên.',position:[48.33,1.68,1.62],target:[149,19.38,-57.63]}
 ];
 const animate=t=>{
   tick.value=Number.isFinite(t)?t:0;
   for(const {j,x,z,side,speed} of rolling){
     const along=(z+442000+side*speed*tick.value)%442-236;
     const [u,v,w]=bp(x,rise(along)+.067,along);
     dummy.rotation.set(0,0,0);
     dummy.position.set(u,v+.254,w);dummy.scale.set(.911,.388,2.17);dummy.updateMatrix();traffic.setMatrixAt(j,dummy.matrix);
     dummy.position.y=v+.533;dummy.scale.set(.86,.29,1.36);dummy.updateMatrix();traffic.setMatrixAt(j+1,dummy.matrix);
     dummy.position.y=v+.698;dummy.scale.set(.83,.067,1.23);dummy.updateMatrix();traffic.setMatrixAt(j+2,dummy.matrix);
   }
   traffic.instanceMatrix.needsUpdate=true;
 };
 animate(0);
 return {id:'thuthiem',title:'Công viên bờ sông Sài Gòn',subtitle:'Thủ Thiêm · Cầu Ba Son',scene,shots,spots,spawn:spots[0],bounds:{min:[-29,.47],max:[76.36,16.35]},walkSpeed:3.64,
   note:'Minh họa một đoạn bờ đông vào đợt hoa nở. Cầu theo dáng tháp, hướng nghiêng và tỉ lệ hai nhịp công bố. Khoảng cách giữa bến, vườn hoa, cầu và các cao ốc đã thu gọn. Lối đi, hoa văn sân, phương tiện, người và hoàng hôn là minh họa, không phải bản đồ chỉ đường hay lịch tàu.',
   source:[
    {title:'Trung tâm Báo chí TP.HCM · Phạm vi, đường dạo và cánh đồng hướng dương',url:'https://ttbc-hcm.gov.vn/tp-ho-chi-minh-dua-cong-vien-bo-song-sai-gon-vao-phuc-vu-nguoi-dan-1002375.html'},
    {title:'Tuổi Trẻ · Ảnh toàn cảnh bờ Thủ Thiêm và hoa tháng 1/2026',url:'https://tuoitre.vn/bo-song-sai-gon-phia-thu-thiem-ruc-sac-hoa-huong-duong-nguoi-dan-no-nuc-tham-quan-20260104151717502.htm'},
    {title:'Tạp chí Du lịch TP.HCM · Bến tàu, công viên và góc nhìn sang trung tâm',url:'https://tuoitre.vn/dulichtphcm/ve-dep-hien-dai-cua-cong-vien-bo-song-thu-thiem-10775230.htm'},
    {title:'Du lịch TP.HCM · Cầu Ba Son',url:'https://hello.hochiminhcity.gov.vn/vi/discover/cau-ba-son'},
    {title:'Freyssinet · Hướng nghiêng của tháp, độ dài hai nhịp và chiều rộng mặt cầu',url:'https://www.freyssinet.com/thu-thiem-2-bridge-inauguration/'},
    {title:'WSP Finland · Mặt đứng và cấu trúc tháp dạng chữ A, hình 2 (PDF)',url:'https://tu-dresden.de/bu/bauingenieurwesen/imb/ressourcen/dateien/veranstaltungen/dbbs/31-dbbs/DBBS2022_08_Karjalainen.pdf?lang=de#page=6'}
   ],
   allow(x,z){
     if(z<.44||z>16.38||x< -29||x>76.36)return false;
     if(gardens.some(([a,b])=>x>a-.24&&x<b+.24&&z>3.31&&z<11.64))return false;
     if(Math.hypot(x+13.68,z-7.56)<2.39||x>66&&z>8.31&&z<13.46)return false;
     if(seats.some(([a,b])=>Math.abs(x-a)<1.16&&Math.abs(z-b)<.64))return false;
     if(x>44&&[7.35,14.47].some(t=>Math.abs(z-t)<.39)&&Math.abs(x-45.12-7.19*Math.round((x-45.12)/7.19))<.4)return false;
     return true
   },animate
 }
}
