// Ga Thảo Điền • Metro 1. West (Tân Cảng) is negative X, the boulevard is at +Z.
// A study of documented public viewpoints, not a navigable exit plan.
// Generated geometry and paint only. No photos, copyrighted logos or offsite assets.
export function build({T}){
 const scene=new T.Scene(), PI=Math.PI,cos=Math.cos,sin=Math.sin, C=c=>new T.Color(c);
 const tick={value:0},V=p=>new T.Vector3(...p);
 const F=2*PI, B=6.22, H=12.59, X=-29.5, half=54.33;
 let seed=610632;function rand(a=0,b=1){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a+(b-a)*seed/4294967296}
 const pick=a=>a[Math.floor(rand(0,a.length))];
 scene.fog=new T.FogExp2(0x656a8b,.00269);scene.background=C('#725e81');
 scene.add(new T.HemisphereLight(0xeaf0ff,0xffd8c2,1.61));
 const sun=new T.DirectionalLight(0xffaf7e,1.63);sun.position.set(-13,6,6);scene.add(sun);
 const moon=new T.DirectionalLight(0xbfd8ff,1.25);moon.position.set(4,5,-9);scene.add(moon);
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
   vec3 low=vec3(.625,.231,.191),higher=vec3(.021,.065,.154);
   vec3 col=mix(low,vec3(.115,.106,.221),smoothstep(-.065,.25,y));
   col=mix(col,higher,smoothstep(.08,.52,y));col=mix(col,vec3(.022,.067,.199),smoothstep(.46,1.,y));
   float haze=max(0.,dot(d,normalize(vec3(-1.,-.109,.266))));
   vec2 coord=d.xz/(y+.088);coord.x+=.0013*clock;
   float a=texture2D(noiseMap,coord*.012).r,b=texture2D(noiseMap,coord*.027).r;
   float cloud=smoothstep(.42,.90,a*.65+b*.35);
   col+=vec3(.149,.096,.097)*cloud*(.2+.8*pow(haze,3.))*(1.-smoothstep(.2,.7,y));
   col+=vec3(.91,.364,.066)*.33*pow(haze,24.)+vec3(2.8,.93,.201)*.7*pow(haze,410.);
   col+=vec3(9.,7.5,3.1)*smoothstep(.99977,.999857,haze);
   gl_FragColor=vec4(col,1.);
 `,{side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 world; varying vec2 st; void main(){world=cameraPosition+position; st=uv; vec4 q=projectionMatrix*viewMatrix*vec4(world,1.); gl_Position=q.xyww;}'});
 const dome=draw(new T.SphereGeometry(80,36,20),sky);dome.frustumCulled=false;dome.renderOrder=-9;
 const worldTex=(map,k,bright=false)=>{
   const mat=bright?new T.MeshBasicMaterial({map}):new T.MeshLambertMaterial({map});
   mat.onBeforeCompile=(shader)=>{shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',
    '#include <uv_vertex>\nvec4 ws=instanceMatrix*vec4(position,1.);vMapUv=ws.xz*'+Number(k).toFixed(5)+';')};
   mat.customProgramCacheKey=()=>'worldXZ'+k;return mat;
 };
 const ground=(x,z,w,d,y,c,m=matte)=>box([x,y-.034,z],[w,.068,d],c,0,m);
 const steel=0x49626d,ivory=0xffefd1, white=0xf2f0e7;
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
 function visitor(x,z,a,hue,pose=0,Y=0){
   const p=(u,y,v)=>[x+u*cos(a)+v*sin(a),y+Y+.025,z-u*sin(a)+v*cos(a)];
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
 const tube=(a,b,r,c,m=matte)=>rod(a,b,r,c,m);
 const signMat=new T.MeshBasicMaterial({color:0x183e91,toneMapped:false});
 const silver=0xb8bfc4,navy=0x163682,slate=0x263145,yellow=0xffd32d;
 const pale=0xd8d3ca;
 const glass=new T.MeshPhongMaterial({color:0x92b8d5,transparent:true,opacity:.257,specular:0x9bd2e7,depthWrite:false});
 const label=(line,p,w,h,r,background='#193b82',ink='#ffffff',size=110)=>{
  const t=make(1536,184,(c,W,D)=>{
    c.fillStyle=background;c.fillRect(0,0,W,D);
    c.save();c.translate(W*.5,D*.51);
    c.font='600 '+size+'px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';
    c.scale((W*.88)/Math.max(c.measureText(line).width,1),1);c.fillStyle=ink;c.fillText(line,0,0);c.restore();
  });
  const v=draw(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,toneMapped:false}));
  v.position.set(...p);v.rotation.y=r;return v
 };
 // Skyline. The tiered landmark appears west of the station, towards Tân Cảng.
 const skylineMap=make(512,512,(c,w,h)=>{
    c.fillStyle='#35405a';c.fillRect(0,0,w,h);
    for(let j=0;j<30;j++)for(let i=0;i<12;i++){
      const x=i*w/12,y=j*h/30;
      c.fillStyle=pick(['#2a3347','#485470','#374663','#485675','#29354b','#ad957a','#ffc176','#3c4a60','#8e94a6','#253144']);
      c.fillRect(x+2,y+1.78,39,13);
      c.fillStyle='#292d4e';c.fillRect(x+24,y+2,1.38,13)
    }
 });
 const skyline=new T.MeshBasicMaterial({map:skylineMap,toneMapped:false});
 const facades=make(512,512,(c,w,h)=>{
   c.fillStyle='#aba0a1';c.fillRect(0,0,w,h);
   for(let j=0;j<13;j++)for(let i=0;i<7;i++){
     let x=i*w/7,y=j*h/13;
     c.fillStyle=pick(['#3e485a','#41495f','#766675','#342f46','#c5ae86','#c68855']);
     c.fillRect(x+11,y+3.5,52,26);
     c.fillStyle='#766f7a';c.fillRect(x+34,y+4,2.5,25);c.fillRect(x+5,y+30,62,3.4)
   }
 });
 const stucco=new T.MeshBasicMaterial({map:facades});
 const lmX=-230,lmZ=32;
 for(let j=-2;j<=2;j++)for(let v=-1;v<=1;v++){
   const h=66-Math.abs(j)*12.4-Math.abs(v)*9.24+6.7*v;
   if(Math.abs(j)+Math.abs(v)>2)continue;
   const x=lmX+v*3.67,z=lmZ+j*3.61;
   box([x,h/2,z],[3.58,h,3.64],0xc9dbf2,0,skyline);
   box([x,h,z],[3.61,.6,3.68],0xfbc586,0,lit);
   for(let w of [-1,1])box([x+1.83,h/2,z+w*1.71],[.073,h,.133],j===0?0xaceafa:0xffc786,0,lit);
   for(let k=1;k<6;k++)box([x,h-.546*k,z],[3.618,.167,3.675],0xffac57,0,lit);
 }
 rod([lmX,64.58,lmZ],[lmX,83.42,lmZ],.418,0xe3bf78,lit);
 orb([lmX,83.46,lmZ],[.33,.37,.33],0xff5047,lit);gleam([lmX,83.46,lmZ],2.56,3.17,0xff5454);
 for(let j=-5;j<=6;j++){
   if(j===1||j===2)continue;
   let z=18*j,h=rand(19,47);
   box([-207,h*.5,z],[14.6,h,13.61],0xa6abc6,rand(-.3,.32),skyline)
 }
 for(let k=-9;k<10;k++){
   let x=19*k,h=rand(28,72),z=rand(-100,-73);
   box([x,h/2,z],[rand(11,18),h,16],pick([0xd7c9be,0xe7c3be,0xadb1c9]),rand(-.14,.14),k%2?stucco:skyline);
   box([x,h+.32,z],[14.33,.627,16.72],0xd2a88a);
   let y=rand(16,43);
   box([x,y*.5,157],[17.17,y,17],0xaaa2bb,rand(-.16,.13),skyline);
 }
 for(let k=-14;k<=14;k++){
   const x=7.12*k,h=rand(7.1,14.13);
   box([x,h/2,-38.8],[6.94,h,16.12],pick([0xffdcb1,0xe9cdb9,0xe9dae0,0xf3ded8]));
   box([x,h*.62,-30.68],[6.54,h*.64,.113],0x7a7c99,0,stucco);
   box([x,1.64,-30.32],[6.27,3.02,.086],0x30445c);
   box([x,3.58,-30.27],[6.87,.988,.284],pick([0xda8c63,0xfbb169,0x6276b3,0x748887]),0,lit);
   for(let j=0;j<5;j++)box([x-3.05+j*1.508,1.643,-30.23],[.059,3.002,.079],0xd7d4cc)
 }
 // Service lane, parking forecourt and the much wider Võ Nguyên Giáp corridor.
 box([0,-1.3,0],[718,2.53,520],0x44523a);
 ground(-.33,4,390,43,.005,0x4a4a56);
 ground(0,41.5,478,37.2,.017,0x353542);
 ground(0,41.53,395,3.32,.137,0x6a8441,meadow);
 ground(0,-26.74,340,7.77,.079,0xb3a592,pav);
 ground(0,-17.18,407,11.13,.024,0x3e4150);
 ground(-76,-6.58,43.98,11.3,.061,0x7e8847,meadow);
 ground(-60.933,-4.52,12.18,5.653,.088,0xd5c9bb,pav);
 ground(-70.2,-8.4,25.2,2.63,.096,0xcdb3aa,pav);
 ground(-5,0,101,21,.084,0xd4cec5,pav);
 for(let i=-20;i<21;i++){
   for(let z of [26.24,29.54,33.15,36.21,46.47,49.7,53.21,56.43,-18.51,-15.42])box([i*7.62,.04,z],[3.15,.017,.124],0xede6d5);
   for(let z of [23.14,39.64,43.21,59.47])box([i*7.6,.04,z],[7.6,.017,.173],0xe8cb8e);
 }
 for(let j=0;j<24;j++){
   box([-85.6+1.11*j,.025,6.98],[.066,.011,5.63],yellow);
   box([-85.6+1.11*j,.024,9.72],[1.11,.012,.123],yellow)
 }
 const tree=(x,z,h)=>{
   rod([x,.051,z],[x,h*.9,z],.103,0x523f3c);
   for(let i=0;i<7;i++){
    let a=2.42*i,b=rand(.64,1.66),p=[x+b*cos(a),h*rand(.76,1.06),z+b*sin(a)];
    rod([x,h*.52,z],p,.062,0x53413e);
    part(tuft,matte,p,[1.31,1.51,1.47],pick([0x426239,0x1b3c3d,0x4e783b,0x364f3e]),[.29,a,.624]);
   }
   shadow([x,.097,z],5.26,5.03)
 };
 for(let i=-13;i<14;i++){
    tree(9.42*i+1.3,41.6,rand(3.72,5.22));tree(9.27*i+3.44,21.17,rand(4.51,7.71));
    tree(9.16*i+4,63.52,rand(3.71,6.34));
    if(i%2===0){
      const x=i*9.95;
      rod([x,.136,40.9],[x,9.107,40.9],.087,0x6f7376);
      for(let j of [-1,1]){
        rod([x,8.88,40.9],[x,9.41,40.9+j*1.77],.06,silver);
        orb([x,9.42,40.9+j*1.77],[.149,.139,.431],0xffe9cb,lit);
        gleam([x,9.318,40.9+j*1.77],2.41,1.96,0xfdb777);
        gleam([x,.093,40.9+j*5],8.65,4.84,0xa57138,true)
      }
    }
 }
 for(let j=0;j<9;j++)tree(-74.6+j*14.24,-28.21,rand(4,7.16));
 const traffic=[],cars=new T.InstancedMesh(boxes,matte,44*6);cars.frustumCulled=false;
 cars.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(cars);
 for(let j=0;j<44;j++){
   const s=j%2?1:-1, x=(j>>1)*12.51+rand(-3.2,3.3),z=41.45+s*pick([3.26,6.68,10.16,13.74,16.83]);
   const color=pick([0xcdd6db,0x455674,0x815659,0xdee5d8,0x91746d,0x303746]);
   for(let [u,c] of [color,0x263445,color,0xffefb3,0xffefb3,0xdb4940].entries())cars.setColorAt(j*6+u,C(c));
   traffic.push({s,x,z,v:rand(6.89,10.33)})
 }
 function drive(t){
   const carbox=(i,x,y,z,w,h,d)=>{dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,0,0);dummy.updateMatrix();cars.setMatrixAt(i,dummy.matrix)};
   traffic.forEach(({s,x,z,v},j)=>{
     x=(x+300000+s*v*t)%300-150;let i=6*j;
     carbox(i,x,.536,z,4.34,.756,1.77);carbox(i+1,x-s*.11,1.13,z,2.83,.666,1.623);carbox(i+2,x-s*.11,1.489,z,2.65,.064,1.62);
     for(let k=3;k<5;k++)carbox(i+k,x+s*2.172,.656,z+(k-3.5)*1.19,.044,.174,.374);
     carbox(i+5,x-s*2.176,.61,z,.043,.141,1.4)
   });
   cars.instanceMatrix.needsUpdate=true
 }

 // Low-rise infill at the horizon, and park trees on the Tân Cảng side.
 for(let k=-9;k<=9;k++){
   const x=16.629*k;
   for(let d of [-1,1]){
     const h=rand(7.42,27.63),v=d===1?rand(124,170):rand(-175,-128);
     box([x,h*.5,v],[18.49,h,16.38],pick([0xa7a3b7,0xad94a1,0xb0aac6]),.167,skyline);
     let u=rand(12,29);
     if(Math.abs(x)<7)continue;
     box([d*184,u*.5,x],[19.15,u,18.34],0x9ba0b8,.091,skyline)
   }
 }
 for(let j=-9;j<=9;j++){
    const zz=17*j;
    for(let q of [-1,1]){
      let h=rand(11,34);
      box([q*241,h/2,zz],[17.3,h,18],0xb5aaa8,.025,skyline)
    }
 }
 for(let i=0;i<19;i++){
   let x=-84.116-i*5.33;
   tree(x,10.14+rand(-1.5,2.4),rand(4.91,8.9));
   tree(x+1.32,-7.44+rand(-1.57,1.61),rand(5.82,7.99))
 }
 for(let j=0;j<12;j++){
   let x=121+6.149*j;
   tree(x,63.52,rand(4.53,7.91));tree(x,19.93,rand(5.22,7.383));
   let h=rand(4.45,17.83); box([x,h/2,104],[8.21,h,11.472],0xa4acb0,0,stucco)
 }
 // Ground-level name board and the light concrete portal as seen from the west.
 const concrete=0xaca7a3;
 for(let i=-4;i<=4;i++){
   const x=i*13.19;
   for(let j of [-1,1]){
     box([x,2.68,j*6.5],[1.74,5.48,1.83],Math.abs(i)===4?0x313e53:0x868080);
     box([x,5.15,j*6.5],[2.47,.82,2.97],concrete);
     box([x,B+2.44,j*9.5],[.778,5.09,.79],0xc6c0b6);
     shadow([x,.101,j*6.5],4,5)
   }
   box([x,B-.93,0],[1.39,1.56,21.12],concrete);
   box([x,H-2.04,0],[.987,.947,20.17],0x887e7e);
 }
 // Make an actual stair opening in the otherwise continuous transfer deck.
 const thEnd=-42.29,thHalfW=2.43;
 box([(54.25+thEnd)/2,B-.382,0],[54.25-thEnd,.765,21.07],0xc0bcb4);
 for(const sign of [-1,1])box([(-54.25+thEnd)/2,B-.382,sign*(21.07/2+thHalfW)/2],[thEnd+54.25,.765,21.07/2-thHalfW],0xc0bcb4);

 box([0,H-1.651,0],[108.5,.704,21.246],0xbdb7ac);
 box([0,B+2.113,0],[61.4,4.226,8.67],0xbab7aa);
 for(let i=-22;i<=22;i++){
   for(let z of [-6.82,6.82])box([i*2.35,B+3.92,z],[1.121,.054,.081],0xfff5db,0,lit);
   for(let z of [-5.42,5.42])box([i*2.35,B-.81,z],[.403,.027,.144],0xffebbd,0,lit);
 }
 box([-half,B-.06,0],[.27,1.44,21.4],concrete);
 box([-half-.16,B-.038,0],[.098,1.161,7.92],navy);
 label('Thảo Điền   Thao Dien',[-half-.217,B-.03,0],7.8,1.111,-PI/2);
 for(let s of [-1,1]){
   box([-half+.1,H-3.07,s*9.667],[.93,6.38,.749],0xbcbbb1);
   box([-half+.122,B+2.15,s*6.165],[.055,4.97,.12],silver);
   rod([-half-.195,H-1.64,s*8.48],[-half-.195,B+.91,s*8.48],.094,steel);
   rod([-half-.195,B+.91,s*8.48],[-half-.195,B-.59,s*7.386],.094,steel);
   for(let j=0;j<2;j++){
     let x=-half+j*2*half;
     for(let v=0;v<18;v++)box([x,H+.62,s*(4.32+.352*v)],[.046,1.244,.042],silver);
     box([x,H+1.21,s*7.22],[.06,.074,6.01],silver);
     box([x,H-.565,s*7.176],[.34,1.143,6.124],0xbbb7ae)
   }
 }
 // Stair visible behind the public sign, presented as a streetscape detail only.
 const thStart=-53.53,tLen=thEnd-thStart;
 for(const sz of [-1.49,1.49]){
   box([(thStart+thEnd)/2,(B+.088)/2-.239,sz],[Math.hypot(B-.088,tLen)+.22,.485,.246],0x8f9291,[0,0,Math.atan2(B-.088,tLen)]);
   box([thStart-.15,.068,sz],[.661,.15,.61],0xa5a39a);
 }
 box([thEnd+.073,B-.149,0],[.582,.299,4.648],0xaab2b2);
 for(let j=0;j<36;j++){
   const y=.088+j*(B-.09)/35;
   box([-53.36+.312*j,y-.083,0],[.326,.166,4.61],0x9d9b97);
   box([-53.504+.312*j,y+.001,0],[.031,.017,4.61],0xf0dc9d,0,lit)
 }
 for(let z of [-2.31,0,2.31]){
   rod([-53.43,1.045,z],[-42.391,B+.984,z],.053,silver);
   for(let i=0;i<11;i++)box([-53.33+i*1.083,.546+.612*i,z],[.059,.978,.053],steel)
 }
 // Line 1: two exposed running tracks between lateral elevated platforms.
 for(let s of [-1,1]){
   box([0,9.997,s*2.117],[487,1.399,4.49],0xa7a4a3);
   box([0,H-1.7,s*2.117],[487,.53,4.41],0x86868a);
   box([0,8.97,s*2.09],[471,1.163,3.48],0x7c7779);
   for(let u of [-1,1]){
     let z=s*2.107+.72*u;
     box([0,H-1.104,z],[452,.476,.461],0x818081);
     box([0,H-.836,z],[456,.148,.082],0x6b4637);
     box([0,H-.751,z],[456,.084,.138],0xc0a995)
   }
   for(let k=-77;k<78;k++)box([k*.86,H-.931,s*2.107],[.252,.108,2.162],0xaeaaa5);
   for(let j of [-1,1])box([j*137,11.34,s*4.392],[165.22,.833,.17],concrete);
   box([0,H-.57,s*7.314],[108.46,1.084,6.94],0xc5bdb5);
   ground(0,s*7.275,108.42,6.887,H,0xe9ebec,pav);
   // Black lower apron, half-height translucent panels and silver gate jambs.
   const z=s*3.96;
   box([0,H+.299,z],[108,.576,.124],0x1c2028);
   box([0,H+.93,z],[108,.701,.048],0x9ec2df,0,glass);
   box([0,H+1.341,z],[108,.108,.126],0x131721);
   box([0,H+.592,z],[108,.041,.12],0x748188);
   for(let j=0;j<64;j++){
      const x=(j-31.5)*1.68;
      box([x,H+.686,z],[.075,1.378,.101],silver);
      if(j%3===0){
        box([x-.08,H+1.198,z+s*.067],[.216,.21,.017],0xece8d8,0,lit);
        box([x-.076,H+1.193,z+s*.08],[.11,.03,.019],0xc0232c,0,lit)
      }
   }
   box([0,H+.017,s*4.357],[108.23,.033,.551],0xe3b352);
   for(let j=0;j<4;j++)box([0,H+.041,s*(4.16+j*.127)],[108.2,.021,.027],0xffd16a);
   box([0,H+.021,s*4.696],[108.28,.024,.082],0xa42e27);
   box([0,H+.019,s*8.236],[108.19,.026,.299],0xffd46d);
   for(let j=0;j<4;j++)box([0,H+.042,s*(8.133+j*.068)],[108.22,.014,.025],0xd4a64d);
   for(let j=-7;j<=7;j++){
     const x=j*5.04;
     box([x,H+.677,z+s*.072],[1.731,.102,.017],0x626266);
     box([x,H+.973,z],[.028,.806,.071],0x2d3035);
     for(let u of [-1,1]){
       box([x+u*.861,H+.696,z],[.089,1.371,.151],silver);
       box([x+u*.731,H+.023,s*4.99],[.453,.024,.598],0x797574);
       for(let r of [-1,1])box([x+u*.731+r*.052,H+.042,s*4.961],[.066,.011,.206],0xf1f0ee,r*.59*s,lit);
       for(let q=0;q<3;q++)for(let r of [-1,1])box([x+u*(.178+q*.065),H+.675+r*.016,z+s*.085],[.039,.011,.016],yellow,[0,0,.854*u*r],lit)
     }
   }
   for(let j=-22;j<=22;j++){
     const x=j*2.424;
     box([x,H+.716,s*10.52],[.108,1.428,.098],silver);
     box([x,H+.712,s*10.473],[2.331,1.264,.029],0xd8f0ff,0,glass);
     if(x<X-2||x>X+2){
        box([x,B+.93,s*10.39],[2.44,.063,.062],silver);
        for(let k=-4;k<=4;k++)box([x+k*.261,B+.47,s*10.37],[.039,.906,.032],silver)
     }
   }
   for(let j=0;j<8;j++)box([0,H+2.893+j*.317,s*(10.61-j*.043)],[109.1,.19,.426],0xa4a6af,[s*.285,0,0]);
   for(let j=0;j<5;j++)box([0,H-1.117+j*.364,s*(10.67+j*.041)],[109.09,.254,.49],0xa2a6b0,[s*.195,0,0]);
   box([0,H+1.41,s*10.53],[108.61,.073,.076],silver);
   box([0,H+2.63,s*10.55],[108.47,.091,.108],silver);
   box([X+9,H-.53,s*11.061],[9.07,1.01,.139],navy);
   label('Thảo Điền   Thao Dien',[X+9,H-.52,s*11.134],8.97,.998,s===1?0:PI)
 }
 for(let k=-9;k<=9;k++){
   const x=k*22;
   if(Math.abs(x)<55)continue;
   box([x,4.26,0],[2.014,8.556,2.43],0xa69d94);
   for(let s of [-1,1]){
     rod([x,6.8,0],[x,9.276,2.61*s],.829,0xaaa8a1);
     rod([x,11.1,s*4.018],[x,18.14,s*4.018],.066,steel);
     rod([x,17.272,s*4.018],[x,16.889,.276*s],.07,steel)
   }
 }
 // Twin ribbon canopies with a bright slit open over the central overhead equipment.
 const roof=z=>H+8.487-.02044*z*z;
 for(let s of [-1,1]){
   for(let j=0;j<18;j++){
     const z=1.18+j*.553,a=roof(z),b=roof(z+.553);
     box([0,(a+b)*.5,z*s+.2765*s],[108.94,.149,.603],0xbcbcbc,[s*Math.atan2(a-b,.553),0,0])
   }
   for(let j=0;j<9;j++){
      const z=1.17+j*1.21;
      box([0,roof(z)-.138,z*s],[109.23,.231,.17],steel)
   }
   box([0,H+5.026,s*7.328],[107,.058,.138],0xfff7db,0,lit);
   box([0,H+5.032,s*5.084],[107,.052,.125],0xfefff9,0,lit);
   for(let y of [H+3.938,H+4.601])rod([-224,y,s*2.098],[224,y,s*2.098],.021,0x373a40);
 }
 const arch=t=>[8.907*Math.sin(t),H+2.41+5.197*Math.cos(t)];
 for(let j=-9;j<=9;j++){
   const x=5.984*j;
   for(let s of [-1,1]){
     box([x,H+1.334,s*9.001],[.373,2.662,.504],0xebe5d5);
     box([x,H+1.209,s*10.515],[.105,2.495,.084],0xaba99d);
     rod([x,H+2.38,s*8.905],[x,roof(10.448),s*10.448],.13,white);
     for(let j=0;j<11;j++){
       const t=j*PI/22,[z,y]=arch(t),[u,b]=arch(t+PI/22);
       rod([x,y,z*s],[x,b,u*s],.146,0xf5f2eb);
       if(j%2===0)rod([x,y,z*s],[x,roof(z)-.11,z*s],.082,white)
     }
     rod([x,H+4.632,s*2.1],[x,H+4.632,0],.066,steel)
   }
   rod([x,H+4.37,0],[x,H+8.29,0],.068,steel);
 }
 for(let s of [-1,1]){
   for(let x of [-36.09,-11.9,12.04,35.86]){
     box([x,H+2.852,s*6.735],[.142,.675,4.037],slate);
     for(let u of [-1,1])rod([x,H+3.134,s*6.735+u*1.31],[x,H+5.64,s*6.735+u*1.31],.037,steel);
     for(let u of [-1,1])label('↓  Lối ra    Exit     |     ↑  Thang máy',[x+.078*u,H+2.849,s*6.735],3.958,.537,u*PI/2,'#ffcf20','#202432',103)
   }
 }
 for(let x of [0,24.3,-24.3]){
   for(let s of [-1,1]){
     box([x,H+2.439,s*9.331],[5.736,.631,.085],navy);
     label('Thảo Điền    Thao Dien',[x,H+2.439,s*9.283],5.61,.587,s===1?PI:0);
     for(let d of [-1,1])box([x+d*2.46,H+3.695,s*9.341],[.055,2.006,.044],silver);
   }
 }
 // Covered public connections: transverse from the station across Võ Nguyên Giáp,
 // then the angled branch towards cầu Đen; shorter link over the service lane.
 function covered(a,b,w=3.42,bridge=true){
   const [x,y,z]=a,[X1,Y,Z]=b,L=Math.hypot(X1-x,Z-z),dx=(X1-x)/L,dz=(Z-z)/L;
   const p=(u,v,t)=>[x+dx*t+dz*u,y+(Y-y)*t/L+v,z+dz*t-dx*u];
   const head=Math.atan2(dx,dz),pitch=-Math.atan2(Y-y,L),ang=[pitch,head,0],len=Math.hypot(L,Y-y);
   const q=bridge?3.004:2.832,halfW=w*.5+.127;
   const panel=(u,v,W,H1,C,m=matte)=>box(p(u,v,L*.5),[W,H1,len+.023],C,ang,m);
   if(bridge){
     panel(0,-.39,w+.29,.78,0xb7b2ad);
     panel(0,-.026,w,.063,0xd6c2ad,pav);
   }
   for(let side of [-1,1]){
      if(bridge){
        panel((w/2+.048)*side,.447,.195,.924,0xbfb7aa);
        panel(side*w/2,1.049,.058,.068,silver);
        panel((w/2-.079)*side,.156,.101,.154,0x6b6a6e);
      }
      panel(side*(w/2+.127),q-.438,.081,.146,silver);
   }
   const ceil=u=>q-.418*(u/halfW)**2;
   for(let j=0;j<10;j++){
     let u=(j/5-1)*halfW,v=((j+1)/5-1)*halfW;
     box(p((u+v)*.5,(ceil(u)+ceil(v))*.5,L*.5),[Math.hypot(u-v,ceil(u)-ceil(v))+.012,.08,len+.038],bridge?0xccc9c1:0x929798,[pitch,head,Math.atan2(ceil(v)-ceil(u),v-u)])
   }
   const count=Math.ceil(L/(bridge?3.73:3.31));
   for(let j=0;j<=count;j++){
     let t=L*j/count;
     for(let side of [-1,1]){
        const u=side*(w/2-.062);
        rod(p(u,bridge?.82:.046,t),p(u,q-.357,t),.056,bridge?0xc4c3ba:0x687274);
     }
     for(let k=0;k<5;k++){
       const u=(.4*k-1)*halfW,v=u+.4*halfW;
       rod(p(u,ceil(u)-.08,t),p(v,ceil(v)-.08,t),.053,0x7e8892);
     }
     if(j<count)box(p(0,q-.112,t+1.16),[.103,.064,1.136],0xffeed9,ang,lit);
   }
   if(bridge&&L>17){
     let n=Math.ceil(L/17.2);for(let j=1;j<n;j++){
       let pt=p(0,-.767,L*j/n);
       post([pt[0],pt[1]*.5,pt[2]],.51,pt[1],0xb1aaa2)
     }
   }
 }
 covered([X,B,10.31],[X,B,63.92]);
 covered([X,B,63.92],[-38.05,B,102.19]);
 covered([-38.05,B,102.19],[-64.07,B,102.19]);
 covered([X,B,-10.21],[X,B,-25.72]);
 function stair(x,z,sign){
   const n=34,L=11.968;
   for(let i=0;i<n;i++){
     const h=B-(B-.081)*i/n;
     box([x+sign*(i+.5)*L/n,h-.138,z],[L/n+.012,.272,3.25],0xb0a69c);
     box([x+sign*(i+.95)*L/n,h+.002,z],[.029,.015,3.27],0xe7cd91,0,lit);
   }
   const pitch=-sign*Math.atan2(B-.086,L);
   box([x+sign*L*.5,B*.5-.389,z],[Math.hypot(B,L),.557,3.328],0xa89f97,[0,0,pitch]);
   for(let k of [-1,1]){
     const u=z+k*1.59;
     for(let j=0;j<=34;j++){
       let a=j/34,h=B*(1-a)+a*.081;
       box([x+sign*a*L,h+.535,u],[.044,1.099,.045],silver)
     }
     for(let y of [.59,.944,1.105])rod([x,B+y,u],[x+sign*L,.084+y,u],.037,silver)
   }
   covered([x,B,z],[x+sign*L,.081,z],3.33,false)
 }
 stair(-64.07,102.19,-1);stair(-38.05,102.19,1);stair(X,63.92,1);
 stair(X,-25.72,1);stair(X,-25.72,-1);
 // Ground level canopies kept separate from the pedestrian overbridge.
 covered([-82.8,.105,-8.46],[-57.65,.105,-8.46],2.37,false);
 ground(-57.1,18.63,97,2.597,.09,0xd7c1ad,pav);
 covered([-105.44,.097,18.63],[-8.825,.097,18.63],2.37,false);
 ground(0,73,385,22,.049,0x7ca163,meadow);
 ground(0,82,309,13,.055,0x334341);
 ground(0,96.11,299,12,.058,0x59555e);
 ground(-38.06,102.19,151,4.55,.061,0xd5bba7,pav);
 ground(-47.32,82.63,13.84,42.16,.101,0x747173);
 for(let s of [-1,1])box([-47.32+s*6.873,.689,82.63],[.161,1.12,38.93],0x918785);
 for(let j=-4;j<=5;j++)tree(-37+j*9.041,71.44,rand(3.19,5.021));
 for(let j=-9;j<10;j++){
    const h=rand(7.239,12.49);box([j*8.8,h/2,116],[8.53,h,15],0xc3bcb5,.041,stucco)
 }
 for(let j=0;j<11;j++){
   let x=-85.1+j*2.628;
   box([x,.63,1.83],[.073,1.269,.073],silver);
   for(let q=0;q<5;q++)box([x+1.314,.203+q*.238,1.83],[2.644,.023,.028],silver);
   for(let q=0;q<8;q++)box([x+q*.327,.695,1.83],[.016,1.014,.014],silver)
 }
 for(let i=0;i<18;i++){
   let x=-50.14+i*.817,z=4.27;
   for(let k of [-1,1])rod([x-.074,.345,z+k*.566],[x+.074,.345,z+k*.566],.228,0x151829);
   box([x,.652,z],[.412,.332,1.42],pick([0x365979,0x783f4d,0xa9a2a7]));
   box([x,.819,z-.068],[.392,.089,.859],0x171922);
   rod([x,.612,z+.512],[x,1.18,z+.59],.066,steel);
   box([x,1.176,z+.602],[.588,.054,.044],0x232632)
 }
 // Commuters stand back from both sets of platform gates.
 for(const [x,z,a,c] of [[-30.07,7.61,3.7,0xe0bc76],[-30.73,6.682,2.71,0x6d7c91],[-19.53,6.187,2.89,0x84a9bc],[-18.77,6.341,3.63,0x832655],[-11,8.016,3.467,0x9ab6c1],[2.54,6.28,3.12,0xebe4d1],[5.099,6.086,3.41,0x456492],[8.88,-6.15,.192,0xbb575a],[21.67,-6.044,.83,0xccbc81],[-5.34,-6.46,.68,0xe0ccac],[-19.36,-6.842,.31,0x8b91c2]])visitor(x,z,a,c,0,H);
 visitor(X+.987,30.71,.14,0x3c7296,0,B);visitor(X-.925,14.2,.191,0xd4ae86,0,B);
 visitor(-60.52,-9.13,1.15,0x6285a5,0,.101);
 // Static and rolling geometry use separate instancing so only one carriage-group
 // transform changes each frame. The gates stay closed and outside walk bounds.
 function flush(container){
    for(const [key,{g,m,rows}] of Object.entries(batches)){
       const mesh=new T.InstancedMesh(g,m,rows.length);
       rows.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)});
       mesh.computeBoundingSphere();if(m===glow)mesh.renderOrder=3;
       container.add(mesh);delete batches[key]
    }
 }
 flush(scene);
 const train=new T.Group();train.name='Đoàn tàu ba toa';scene.add(train);
 const sBlue=0x096ebd,wind=0x192837;
 const tp=(x,y,z)=>[x,H+y,2.15+z];
 const tb=(x,y,z,w,h,d,c,a=0,m=matte)=>box(tp(x,y,z),[w,h,d],c,a,m);
 const shiny=new T.MeshPhongMaterial({specular:0xb8d3e0,shininess:32});
 for(let car=-1;car<=1;car++){
   const x=car*20.16;
   tb(x,1.32,0,19.837,2.797,2.934,0xdcdedd,0,shiny);
   tb(x,2.758,0,19.803,.262,2.724,0xc3cdd1);
   tb(x,2.932,0,17.94,.218,2.38,0x8a959b);
   tb(x,-.205,0,17.95,.374,2.496,0x2a2d37);
   for(let a of [-1,1]){
     tb(x+a*5.68,3.203,0,3.566,.366,2.047,0xa0a9b2);
     for(let k=0;k<15;k++)tb(x+a*5.68+k*.187-1.25,3.394,0,.104,.029,1.716,0x505660);
     for(let u of [-1,1]){
       rod(tp(x+6.78*a+.802*u,-.418,.878),tp(x+6.78*a+.802*u,-.418,-.878),.332,0x202229);
     }
   }
   for(let s of [-1,1]){
     tb(x,2.507,1.441*s,19.854,.318,.104,sBlue,0,shiny);
     tb(x,2.702,1.409*s,19.831,.118,.14,0x2e93c9,[s*-.53,0,0]);
     tb(x,.303,s*1.471,19.835,.128,.045,0x196abe);
     for(let k=-1;k<=1;k++){
       let u=x+k*5.04;
       tb(u,1.441,1.481*s,2.813,1.268,.04,0x1d2634);
       tb(u,1.438,1.506*s,2.702,1.151,.034,wind,0,shiny);
       for(let j of [-1,1])tb(u+j*.671,1.56,s*1.528,1.266,.811,.014,pick([0x4b6570,0x55697b,0x52667c]),0,lit);
       tb(u,1.934,s*1.539,2.597,.031,.014,0xffefc5,0,lit);
       for(let j=-1;j<=1;j++){
          const a=u+j*.802+.05;
          tb(a,1.208,s*1.55,.286,.365,.014,0x293845);
          orb(tp(a,1.462,s*1.55),[.117,.137,.019],0x27303c)
       }
     }
     for(let i=0;i<4;i++){
        const u=x+(i-1.5)*5.04;
        tb(u,1.137,s*1.469,1.731,2.154,.032,0x5b6268);
        for(let j of [-1,1]){
          const v=u+j*.421;
          tb(v,1.142,s*1.492,.82,2.074,.042,0xe5e4dd,0,shiny);
          tb(v,1.454,s*1.522,.512,1.137,.028,0x1d2833);
          tb(v,1.444,s*1.537,.438,.982,.026,0x455b6b);
          tb(v,.306,s*1.526,.814,.128,.021,0x196abe)
        }
     }
   }
 }
 for(let s of [-1,1]){
    tb(10.08*s,1.41,0,.346,2.559,2.52,0x34353c);
    for(let j=0;j<4;j++)tb(10.08*s+(j-1.5)*.073,1.433,0,.031,2.58,2.583,0x635e64);
    const x=30.07*s;
    tb(x,1.443,0,.592,2.624,2.77,0xd6dde0);
    tb(x+.304*s,1.816,0,.381,1.998,2.744,0x111d2b,[0,0,.088*s],shiny);
    tb(x+.528*s,1.796,0,.036,1.347,2.389,0x324754,[0,0,.088*s],shiny);
    tb(x+.591*s,1.948,0,.016,1.04,2.339,0x385669,[0,0,.088*s],shiny);
    tb(x+.605*s,2.241,0,.012,.13,1.068,0xed7051,0,lit);
    tb(x+.481*s,.864,0,.235,.352,2.81,0x0963ac);
    tb(x+.49*s,.36,0,.156,.63,2.792,0xc9d6d8);
    for(let j of [-1,1]){
      tb(x+.561*s,.497,j*1.112,.093,.386,.506,slate);
      orb(tp(x+.629*s,.524,j*1.115),[.039,.116,.127],s===1?0xfff4ce:0xd42f25,lit);
      gleam(tp(x+.674*s,.527,j*1.118),.995,.959,s===1?0xffdea4:0xaa3522);
      tb(x+.27*s,2.111,j*1.271,.148,1.691,.132,0x1072bb,[0,0,.078*s])
    }
    tb(x+.624*s,.095,0,.164,.285,1.651,0x303640)
 }
 flush(train);
 const animate=t=>{
   const time=Number.isFinite(t)?t:0;
   tick.value=time;drive(time);
   let cycle=time%58;
   // Slow to a stop. The moving field of view never steps off the platform.
   const brake=Math.max(0,Math.min(1,(28-cycle)/15)),depart=Math.max(0,Math.min(1,(cycle-38)/19));
   train.position.x=2.52-165*brake*brake+285*depart*depart;
 };
 animate(0);
 const p=(x,y,z)=>[x,H+y,z],b=(x,y,z)=>[x,B+y,z];
 const shot=(time,position,target,title,caption,cut=false)=>({time,position,target,title,caption,cut});
 const shots=[
  shot(0,[-75.24,1.941,-6.39],[-52.94,6.2,-1.63],'Ga Thảo Điền','Ga trên cao của tuyến Metro số 1 Bến Thành – Suối Tiên. Theo thứ tự từ Bến Thành, ga này nằm giữa Tân Cảng và An Phú.'),
  shot(3,[-69.922,1.806,-7.862],[-54.298,4.31,-3.889],'Lối có mái che','Từ phía Quốc Hương có hành lang che mưa nắng nối khu vực trạm xe buýt với lối vào ga. Đừng nhầm mái thấp này với cầu bộ hành trên cao.'),
  shot(6,[-65.17,2.38,-5.454],[-54.44,6.039,-.112],'Biển đầu ga','Ngay bên dưới đường ray là biển xanh ghi Thảo Điền và Thao Dien. Phía sau hàng cột là khu vực cầu thang.'),
  shot(8,[-58.21,75.21,101.41],[-24.723,5.14,36.36],'Cầu bộ hành hai nhánh','Từ trên cao có thể thấy đường đi bộ bắc qua trục Võ Nguyên Giáp và nhánh nối về phía cầu Đen.',true),
  shot(12,[-39.74,39.27,66.51],[-22.398,7.73,11.39],'Hai dải mái chạy song song','Trên mái nhà ga có một dải hở dài giữa hai bên mái cong. Ánh sáng từ đó rọi xuống khoảng giữa hai đường ray.'),
  shot(14,b(-29.51,1.664,36.52),b(-29.12,1.831,9.518),'Trên cầu bộ hành','Hai bên lối đi đều có lan can. Nhìn qua thành cầu sẽ thấy dòng xe trên đại lộ và các tòa nhà dọc tuyến.',true),
  shot(17,b(-28.36,1.708,23.971),b(-20.41,5.425,10.77),'Mặt bên ga Thảo Điền','Từ cầu bộ hành, tên ga hiện ra ngay bên dưới các thanh chắn nắng chạy dọc mặt đứng.'),
  shot(19,p(-7.292,1.687,6.241),p(-26.41,1.841,1.462),'Đoàn tàu vào ga','Đổi sang góc nhìn trên sân ga. Đoàn tàu ba toa màu trắng và xanh tiến đến dưới hệ khung thép uốn vòm.',true),
  shot(22,p(-7.97,1.68,6.424),p(-11.911,1.305,3.23),'Cửa chắn trên ke ga','Kính ở nửa trên cho phép nhìn thấy đoàn tàu. Phía dưới là dải màu tối. Vạch đỏ và gạch nổi màu vàng chạy dọc mép ke.'),
  shot(25,p(-6.71,1.586,6.29),p(-4.39,1.309,3.368),'Vị trí chờ tàu','Mũi tên trên nền đánh dấu vùng cửa. Đứng lùi sau vạch, để người xuống tàu đi trước rồi mới lên.'),
  shot(28,p(-41.4,1.737,6.608),p(-57.57,3.541,8.88),'Đầu ga phía Tân Cảng','Từ đầu ke có thể nhìn về phía cầu Sài Gòn. Tòa Landmark 81 nhô cao bên trên cụm tháp ở bờ bên kia.',true),
  shot(34,p(-51.746,1.782,6.462),p(-125.814,10.638,16.835),'Khung trời Thảo Điền','Nhìn qua lan can ở cuối ga, những khối tháp giật cấp của Landmark 81 nổi lên trên đường chân trời.')
 ];
 const spots=[
  {title:'Lối từ phía Quốc Hương',caption:'Dưới mái vòm thấp, nhìn sang biển tên ở đầu nhà ga. Chọn điểm tiếp theo để chuyển lên cầu bộ hành.',position:[-66.295,1.75,-7.848],target:[-54.4,4.645,-1.498]},
  {title:'Cầu bộ hành Võ Nguyên Giáp',caption:'Theo lối có mái che về phía nhà ga hoặc quay ngang để nhìn dòng xe bên dưới.',position:b(X+1.11,1.693,27.36),target:b(X+.88,1.971,10.51)},
  {title:'Ke ga hướng nhìn Tân Cảng',caption:'Nhìn dọc vòm mái về phía Tân Cảng. Đi đến gần cuối ke để ngắm Landmark 81 từ sau lan can.',position:p(-41.5,1.681,6.161),target:p(-70.3,4.688,9.14)}
 ];
 return {id:'thaodien',title:'Ga Thảo Điền',subtitle:'Metro số 1 · Tân Cảng – Thảo Điền – An Phú',scene,spots,shots,spawn:spots[0],animate,
  walkSpeed:3.1,bounds:{min:[-82,-9.472],max:[53.7,62]},
  allow(x,z,y){
   if(y<B)return z>-9.31&&z< -7.57&&x> -81.9&&x< -57.94;
   if(y<H)return Math.abs(x-X)<1.464&&z>10.82&&z<61.39;
   if(z<5.12||z>9.979||Math.abs(x)>53.66)return false;
   return !(Math.abs(z-9)<.539&&Math.abs(x-Math.round(x/5.984)*5.984)<.44)
  },
  note:'Công ty TNHH MTV Đường sắt Đô thị số 1 TP.HCM (HURC1) vận hành tuyến Metro số 1. Ba góc xem được nối bằng chuyển cảnh, không phải chỉ dẫn lối ra. Hình khối, khoảng cách, biển phụ, hành khách, chuyển động tàu và ánh sáng là minh họa từ tư liệu công khai.',
  source:[
   {title:'HURC1 · Danh sách nhà ga và thứ tự tuyến',url:'https://hurc.metrohcm.ttgt.vn/'},
   {title:'HURC1 · Đơn vị quản lý và vận hành',url:'https://hurc.metrohcm.ttgt.vn/gioi-thieu?lang=vi-vn&tenant=hurc'},
   {title:'Dân trí · Ảnh lối che mưa nắng, đầu ga và biển tên, 9/2026',url:'https://dantri.com.vn/thoi-su/mai-che-dai-hang-tram-met-noi-tram-xe-buyt-voi-nha-ga-metro-o-tphcm-20260910011322399.htm'},
   {title:'VnExpress · Hai nhánh cầu bộ hành ga Thảo Điền',url:'https://vnexpress.net/9-cau-di-bo-noi-ga-metro-ben-thanh-suoi-tien-sau-khi-hoan-thanh-4812543.html'},
   {title:'Lao Động · Ảnh cầu và hai dải mái từ trên cao',url:'https://news.laodong.vn/photo/lo-dien-cau-di-bo-noi-ga-metro-so-1-van-hanh-vao-cuoi-nam-1416159.ldo'},
   {title:'Dân trí · Hình ảnh trên ke ga Thảo Điền ngày 22/12/2024',url:'https://dantri.com.vn/doi-song/nguoi-dan-tphcm-phan-khoi-trong-ngay-metro-so-1-khoi-chay-20241222144621167.htm'},
   {title:'Ho Chi Minh City Metro · Ảnh khung vòm, đường ray và cửa chắn tại Thảo Điền',url:'https://hochiminhcitymetro.com/station/thao-dien/'},
   {title:'VnExpress · Góc nhìn Landmark 81 và cầu bộ hành từ ga Thảo Điền',url:'https://vnexpress.net/tp-hcm-ve-dem-nhin-tu-ga-metro-4861274.html'}
  ]
 }
}
