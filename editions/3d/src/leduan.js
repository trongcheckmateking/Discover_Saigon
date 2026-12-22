import {roadFleet} from "./road-vehicles.js";
// Lê Duẩn | Original hand-built street illustration. No runtime asset requests.
export function build(api){
 const T=api.T,scene=new T.Scene(),{PI:pi,sin,cos,abs,atan2,hypot,min,max,sqrt,round,floor}=Math,tau=pi*2,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
 let seed=720163;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),pick=a=>a[floor(rand()*a.length)];
 const chalk=0xf9f7f1,snow=0xfdfdfc,al=0xb3c2c9,edge=0x44505b,dark=0x17252c,coal=0x26313c,orange=0xf96027,streak=0xff771b,sprout=0x74ba3c,deep=0x0c5477,ink=0x1b2e34,soil=0x70503d,bronze=0x87613c,warm=0xfff4d9;
 scene.name='Lê Duẩn · Nguyễn Bỉnh Khiêm';scene.background=new T.Color(0xc6e4f4);scene.fog=new T.FogExp2(0xc7e4f3,.00630);
 const hemi=new T.HemisphereLight(0xe9f6ff,0xf4ebd2,1.71);scene.add(hemi);
 const sun=new T.DirectionalLight(0xfff1d4,1.58);sun.position.set(43,75,52);scene.add(sun);
 const bounce=new T.DirectionalLight(0xe1efff,.65);bounce.position.set(-40,26,-34);scene.add(bounce);
 const batch=new Map(),dummy=new T.Object3D(),cube=new T.BoxGeometry(),pole=new T.CylinderGeometry(.5,.5,1,5),circle=new T.CylinderGeometry(.5,.5,1,16),sph=new T.OctahedronGeometry(.535,1),speck=new T.IcosahedronGeometry(.5,0),
 bright=new T.MeshBasicMaterial(),solid=new T.MeshLambertMaterial(),
 railglass=new T.MeshBasicMaterial({color:0x69c1cd,transparent:true,opacity:.24,side:T.DoubleSide,depthWrite:false}),
 shadow=new T.MeshBasicMaterial({color:0x3e4939,transparent:true,opacity:.20,depthWrite:false,side:T.DoubleSide}),
 whiteglass=new T.MeshBasicMaterial({color:0x9ed9ee,transparent:true,opacity:.10,side:T.DoubleSide,depthWrite:false});
 const axY=V(0,1,0),aux=V(),col=new T.Color();
 const add=(g,m)=>{let a=new T.Mesh(g,m);scene.add(a);return a};
 function obj(geo,c,x,y,z,w,h,d,r=0,m=solid){
  if(w<=0||h<=0||d<=0)return;
  let k=geo.uuid+'-'+m.uuid;if(!batch.has(k))batch.set(k,{geo,m,mat:[],colors:[],rigs:[]});let b=batch.get(k);
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d);
  if(typeof r==='number')dummy.rotation.set(0,r,0);else if(r.isQuaternion)dummy.quaternion.copy(r);else dummy.rotation.set(...r);
  dummy.updateMatrix();if(rig)dummy.matrix.premultiply(rig.frame);b.rigs.push(rig?.route?rig:null);b.mat.push(dummy.matrix.clone());b.colors.push(c)
 }
 const box=(c,x,y,z,w,h,d,r=0,m=solid)=>obj(cube,c,x,y,z,w,h,d,r,m);
 const cyl=(c,x,y,z,r,h,n=0,m=solid)=>obj(n?circle:pole,c,x,y,z,2*r,h,2*r,0,m);
 const ball=(c,x,y,z,w,h,d,r=0,m=solid)=>obj(sph,c,x,y,z,w,h,d,r,m);
 function pipe(c,a,b,r=.032,m=solid){
  let [x,y,z]=a,[u,v,w]=b,L=hypot(u-x,v-y,w-z);if(L<.00001)return;
  let q=new T.Quaternion().setFromUnitVectors(axY,aux.set(u-x,v-y,w-z).normalize());
  obj(pole,c,(x+u)/2,(y+v)/2,(z+w)/2,r*2,L,r*2,q,m)
 }
 function tan(c,a,b,y,h,depth=.075,m=solid){
  let dx=b[0]-a[0],dz=b[1]-a[1];box(c,(a[0]+b[0])*.5,y,(a[1]+b[1])*.5,hypot(dx,dz)+.012,h,depth,-atan2(dz,dx),m)
 }
 const acrylic=(a,b,y,h,m=railglass)=>tan(snow,a,b,y,h,.021,m);
 function bake(){
  for(const{geo,m,mat,colors,rigs}of batch.values()){
   let a=new T.InstancedMesh(geo,m,mat.length);
   for(let i=0;i<mat.length;i++){a.setMatrixAt(i,mat[i]);a.setColorAt(i,col.set(colors[i]))}
   a.instanceMatrix.needsUpdate=true;a.instanceColor.needsUpdate=true;a.computeBoundingSphere();scene.add(a);
   if(rigs.some(Boolean)){a.frustumCulled=false;a.instanceMatrix.setUsage(T.DynamicDrawUsage);mobile.push({arr:a.instanceMatrix,base:a.instanceMatrix.array.slice(),slots:rigs.map((r,k)=>[r,k*16]).filter(v=>v[0])})}
  }batch.clear()
 }
 function surface(w,h,draw){
  let can=document.createElement('canvas');can.width=w;can.height=h;draw(can.getContext('2d'),w,h);let t=new T.CanvasTexture(can);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.needsUpdate=true;return t
 }
 function print(g,str,x,y,px,fill,weight=700,mx=9999,align='center'){
  g.fillStyle=fill;g.font=weight+' '+px+'px Arial, sans-serif';g.textAlign=align;g.textBaseline='middle';g.fillText(str,x,y,mx)
 }
 function plaque(t,x,y,z,w,h,r=0,alpha=false,double=false){
  let m=new T.MeshBasicMaterial({map:t,side:double?T.DoubleSide:T.FrontSide,transparent:alpha,alphaTest:alpha?.13:0,toneMapped:false});
  let a=add(new T.PlaneGeometry(w,h),m);a.position.set(x,y,z);if(Array.isArray(r))a.rotation.set(...r);else a.rotation.y=r;return a
 }
 function letters(str,x,y,z,w,h,color='#ffffff',ang=0,bold=700){
  let width=min(2048,max(256,round(140*w/h)));
  let t=surface(width,152,(g,w,h)=>print(g,str,w/2,h/2,133,color,bold,w*.99));
  return plaque(t,x,y,z,w,h,ang,true)
 }
 function tile(y,x,z,w,d,k,times,dir=0){
  let tx=surface(384,384,(g,w,h)=>{
   g.fillStyle=k;g.fillRect(0,0,w,h);
   for(let i=0;i<1100;i++){g.fillStyle=i%2?'rgba(255,255,255,.057)':'rgba(80,70,60,.05)';g.fillRect(rand()*w,rand()*h,rand()*6+.1,rand()*3+1)}
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    g.fillStyle='rgba(68,63,48,'+(rand()*.047)+')';g.fillRect(i*96,j*96,96,96);
    g.strokeStyle='rgba(85,77,73,.23)';g.lineWidth=1;g.strokeRect(i*96,j*96,96,96)
   }
  });tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(w/(4*times),d/(4*times));return plaque(tx,x,y,z,w,d,[-pi/2,0,dir])
 }
 let rig=null;const lanes=[],mobile=[];
 const panorama=surface(2048,1024,(g,w,h)=>{
  const grad=g.createLinearGradient(0,0,0,h);
  [['#3880bc',0],['#70b6e7',.22],['#d4eaff',.42],['#f6eee3',.49],['#88a68d',.57],['#7f8d8e',1]].forEach(([c,a])=>grad.addColorStop(a,c));g.fillStyle=grad;g.fillRect(0,0,w,h);
  for(let j=0;j<42;j++){let x=rand()*w,y=165+238*rand();for(let i=0;i<25;i++){let a=x+rand()*177-80,b=y-rand()*20,G=g.createRadialGradient(a,b,1,a,b,7+46*rand());G.addColorStop(0,'#fffbf435');G.addColorStop(1,'#ffffff00');g.fillStyle=G;g.fillRect(a-65,b-65,130,130)}}
  for(let i=0;i<92;i++){let x=w*i/92,k=19+floor(rand()*47),Y=425+rand()*70;g.fillStyle=pick(['#859cae','#b6bec7','#d1d9db','#97b3bf']);g.fillRect(x,Y,k,310);for(let l=0;l<26;l++){g.fillStyle=l%2?'#31537b75':'#30568266';g.fillRect(x+4,Y+6+l*7,k-6,4.5)}}
  for(let i=0;i<390;i++){let x=rand()*w,y=493+rand()*37;g.fillStyle=pick(['#3b6859','#4e7258','#24594e','#619454']);g.beginPath();g.arc(x,y,6+rand()*23,0,tau);g.fill()}
 });panorama.wrapS=T.RepeatWrapping;
 let dome=add(new T.SphereGeometry(257,56,32),new T.MeshBasicMaterial({map:panorama,side:T.BackSide,fog:false,depthWrite:false,toneMapped:false}));dome.position.y=4;dome.renderOrder=-10;
 const mirror=new T.ShaderMaterial({
  uniforms:{sky:{value:panorama}},
  vertexShader:`varying vec3 wp;varying vec3 wn;varying vec2 au;
  void main(){vec4 w=modelMatrix*vec4(position,1.0);wp=w.xyz;wn=mat3(modelMatrix)*normal;au=uv;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`varying vec3 wp;varying vec3 wn;varying vec2 au;uniform sampler2D sky;
  void main(){vec3 v=normalize(wp-cameraPosition);vec3 r=reflect(v,normalize(wn));
   float cut=floor(au.x);float Z=fract(sin(cut*77.326+floor(au.y*2.0)*3.439)*7631.25);
   float u=.5+atan(r.x,r.z)*.1591549+(Z-.5)*.004;
   float p=.5+asin(clamp(r.y,-1.,1.))*.31831+(Z-.5)*.008;
   vec3 sk=texture2D(sky,vec2(u,p)).rgb;
   vec3 col=sk*vec3(.51,.72,.91)*(.72+.18*Z)+vec3(.004,.023,.05);
   float glint=pow(max(0.,dot(r,normalize(vec3(.43,.39,.8)))),95.);
   col+=vec3(.8,.69,.46)*glint;col*=.76+.24*smoothstep(.0,.19,fract(au.y));
   gl_FragColor=vec4(col,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`});
 const wp=[],uv=[],idx=[];
 function windowFace(a,b,y,Y,j=0){
  const p=wp.length/3;
  wp.push(a[0],y,a[1],b[0],y,b[1],b[0],Y,b[1],a[0],Y,a[1]);
  uv.push(j+.001,.001,j+.998,.001,j+.998,.998,j+.001,.998);idx.push(p,p+1,p+2,p,p+2,p+3)
 }
 function glaze(){
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(wp,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();add(g,mirror)
 }
 const aoTex=surface(128,128,(g,w,h)=>{let f=g.createRadialGradient(64,64,3,64,64,63);f.addColorStop(0,'#101723ce');f.addColorStop(.51,'#16232b78');f.addColorStop(1,'#18253800');g.fillStyle=f;g.fillRect(0,0,w,h)});
 const aoMat=new T.MeshBasicMaterial({map:aoTex,transparent:true,depthWrite:false,opacity:.53}),square=new T.PlaneGeometry();
 function ao(x,y,z,w,d,ang=0){obj(square,0xffffff,x,y+.014,z,w,d,1,[-pi/2,0,ang],aoMat)}
 const blocked=[];function no(x,z,w,d,level=0){blocked.push([x-w/2,z-d/2,x+w/2,z+d/2,level])}
 function section(name,start) {
  bake();
  let g=new T.Group();g.name=name;let children=scene.children.slice(start);
  for(let q of children)g.add(q);
  scene.add(g);return g
 }
 // Passengers are anonymous, posed figures for scale. Their clothing and placement are illustrative.
 function reader(x,y,z,r,shirt,skin,hair,sitting=false,girl=false){
  const ca=cos(r),sa=sin(r),p=(a,b,c)=>[x+a*ca+c*sa,y+b,z-a*sa+c*ca],h=sitting?.47:.86,pants=0x283844;
  let ln=(c,a,b,t)=>pipe(c,p(...a),p(...b),t);
  let oval=(c,at,W,H,D)=>ball(c,...p(...at),W,H,D,r);
  for(let d of [-1,1]){
   let hip=[.09*d,h+.055,0],knee=[.112*d,sitting?.475:.474,sitting?-.345:-.068*d],foot=[.107*d,.101,sitting?-.335:-.164*d];
   ln(pants,hip,knee,.09);ln(pants,knee,foot,.069);
   oval(0x252830,[foot[0],.087,foot[2]-.064],.151,.144,.29);
   box(0xece3ce,...p(foot[0],.036,foot[2]-.06),.142,.036,.277,r)
  }
  let shift=sitting?-.085:0;
  oval(shirt,[0,h+.279,shift*.7],.433,.646,.301);
  box(shirt,...p(0,h+.251,shift*.71),.375,.316,.25,r);
  ln(skin,[0,h+.44,shift],[0,h+.656,shift],.071);
  oval(skin,[0,h+.72,shift-.043],.244,.286,.243);
  oval(hair,[0,h+.792,shift-.01],.268,.211,.264);
  oval(hair,[0,h+.718,shift+.03],.249,.23,.15);
  if(girl)oval(hair,[0,h+.6,shift+.121],.284,.453,.145);
  for(let d of [-1,1]){
   let S=[d*.17,h+.419,shift],E=[d*.23,h+.172,sitting?-.162:.01],hand=sitting?[d*.154,h+.34,-.423]:[d*.215,h-.09,-.073];
   ln(shirt,S,E,.067);ln(skin,E,hand,.044);oval(skin,hand,.106,.1,.099);
   if(!sitting){ln(0x245484,[d*.086,h+.522,-.077],[0,h+.235,-.17],.011)}
  }
  if(!sitting){
   box(chalk,...p(0,h+.208,-.164),.096,.121,.011,r);
   box(0x39415c,...p(0,h+.249,.182),.337,.435,.168,r);
   box(0x7b8292,...p(0,h+.216,.276),.244,.195,.048,r);
   for(let d of [-1,1])ln(0x364365,[d*.148,h+.491,-.043],[d*.171,h+.308,.162],.024)
  }
  ao(x,y+.021,z,sitting?1.14:.81,sitting?.97:1.2,r)
 }
 const trunks=[0x715746,0x675044,0x60554f,0x625748];
 function tree(x,z,h,r,n){
  let lean=rand()*.9-.4,j=pick(trunks);
  pipe(j,[x,0,z],[x+lean*.32,h*.37,z],.194+h*.008);
  pipe(j,[x+lean*.32,h*.37,z],[x+lean,h*.69,z],.159+h*.004);
  for(let k=0;k<6;k++){
   let a=k*1.04+n*.2,w=r*(.49+rand()*.32),b=x+lean+w*cos(a),d=z+w*sin(a),y=h*(.675+rand()*.26);
   pipe(j,[x+lean*.52,h*.485,z],[b,y,d],.082);
   for(let u=0;u<4;u++){
    let X=b+(rand()-.5)*r*.73,Z=d+(rand()-.5)*r*.73,Y=y+rand()*r*.32,
     f=pick([0x416e3e,0x32633a,0x456f34,0x4f7b32,0x6d8b3f,0x5b863e]),L=.29+.68*rand();
    obj(speck,f,X,Y,Z,r*(.77+L*.65),r*(.36+.47*L),r*(.77+.64*L),[rand()*.34,rand()*pi,rand()*.22])
   }
   pipe(j,[x,.28,z],[x+.48*cos(a),.05,z+.48*sin(a)],.063)
  }
  ao(x+.5,.033,z,r*2.67,r*2.71,.19);
  ao(x-1.07,.023,z-1.3,r*3.55,r*2.89,.45);
  ao(x,.03,z,1.79,1.46);
  no(x,z,1.09,1.09)
 }
 const blue=0x092c80,navy=0x092466,blueInk='#0c2978',silver=0xb2b7bc,pale=0xc9cbd0,yellow=0xf7d156,side=pi/2;
 function passenger(x,z,r,shirt=0xb4d6e1,d=0,f=0,s=0){
  reader(x,.021,z,r,shirt,pick([0xeab58c,0xd5956b,0xffcea8]),pick([0x252225,0x352522]),s,f);
  no(x,z,.86,.85,d)
 }
 function palm(x,z,h){
  for(let i=0;i<12;i++){
   let y=(i+.5)*h/12;
   cyl(i>=10?0x6b8f43:i%2?0xa3947c:0xb6a38b,x,y,z,.227-.032*i/12,h/12+.015)
  }
  for(let i=0;i<11;i++){
   let a=tau*i/11,b=2.1+rand()*1.68,g=1.82*rand(),p=t=>[x+b*t*cos(a),h+3.25*t-(2.46+g)*t*t,z+b*t*sin(a)];
   let f=pick([0x4a8035,0x426d37,0x467733,0x5b8835]);
   for(let j=0;j<5;j++){
    let q=(j+.5)/5,pt=p(q),y=3.25-2*q*(2.46+g),d=hypot(b,y)/5;
    obj(speck,f,pt[0],pt[1],pt[2],d*1.82,.156,(1.1-q)*.91+.27,[0,-a,atan2(y,b),'YXZ'])
   }
  }
  ao(x,.046,z,5.01,5.01);no(x,z,1.02,1.02)
 }

 // Local axes: +X is up Lê Duẩn toward the zoo. +Z follows Nguyễn Bỉnh Khiêm toward Nguyễn Hữu Cảnh.
 // Reference: holiday photograph from the HCMC Government Portal. Event-only banners are omitted.
 const asphalt=0x646973,paint=0xf5efd3,grass=0x73953e,curb=0xb0b4b1;
 box(0x8b9b69,-32,-.41,0,363,.33,360);
 box(asphalt,-88,-.235,0,176,.197,19.12);
 box(asphalt,0,-.237,0,12.33,.204,254);
 const pavement=surface(256,256,(g,w,h)=>{
  g.fillStyle='#63686e';g.fillRect(0,0,w,h);
  for(let j=0;j<11223;j++){let a=rand();g.fillStyle=j%2?'rgba(32,30,22,.16)':'rgba(232,227,207,.14)';g.fillRect(w*rand(),h*rand(),a*1.29+.33,.7+rand())}
 });
 function paved(x,z,w,d,y){let m=pavement.clone();m.wrapS=m.wrapT=T.RepeatWrapping;m.repeat.set(w/6.2,d/6.2);m.needsUpdate=true;plaque(m,x,y,z,w,d,[-side,0,0])}
 paved(-89.56,0,166.78,19.1,-.132);paved(0,0,12.34,254,-.131);
 for(let h of [-1,1]){
  box(0xe6c462,-92,-.128,h*.103,156,.012,.103);box(0xdcb857,-92,-.128,h*9.32,156,.012,.09);
  for(let x=-16.45;x>-161;x-=6)for(let a of [3.31,6.4])box(paint,x,-.121,h*a,2.34,.012,.103);
  box(0xb5b4ac,-87.1,-.153,h*19.52,161.9,.285,20);
  tile(.003,-87.1,h*15.67,161.87,11.92,'#bdb6a8',.49);
  for(let i=0;i<155;i++)box(curb,-6.74-i*1.04,-.055,h*9.644,1.021,.166,.226);
  for(let i=0;i<103;i++)box(curb,-6.274,-.055,h*(10.059+i*1.039),.218,.166,1.027);
  box(0xb4b1a5,-11.24,-.155,h*65.448,10.15,.281,111.82);
  tile(.008,-10.157,h*65.5,7.65,111.81,'#b7b2a6',.501);
  for(let [a,b]of [[-164,-60],[-54,-39],[-33,-16]])box(grass,(a+b)/2,.007,h*10.836,b-a,.038,2.06);
  for(let a=16;a<119;a+=8.94){
   box(grass,-7.423,.007,h*a,1.977,.047,6.084);
   box(grass,7.379,.012,h*a,1.966,.051,6.233);
  }
  for(let x=-147;x<-16;x+=19.92){
   let a=x+3.23;
   box(0x6c7474,a,-.116,h*9.054,.824,.019,.331);
   for(let j=0;j<7;j++)box(0x292f32,a+(j-3)*.102,-.105,h*9.06,.044,.009,.225);
  }
 }
 box(0xc2bfab,10.72,-.138,0,9.129,.273,244);tile(.004,10.74,0,8.99,235,'#b9b5a6',.48);
 for(let j=-94;j<=94;j++)box(curb,6.271,-.058,j*1.139,.211,.166,1.128);
 for(let j=0;j<17;j++)box(0xede8d6,-12.24,-.116,(j-8)*1.067,2.73,.017,.514);
 for(let j=0;j<11;j++)box(0xe5e2cf,(j-5)*1.084,-.117,-12.1,.568,.015,2.73);
 for(let z=-112;z<116;z+=6.17)if(abs(z)>14.2)for(let j of [-1,1])box(0xe4dfd2,3.07*j,-.12,z,.094,.012,2.597);
 for(let x of [-32.51,-25.47])for(let z of [2.57,6.22]){
  const r=.219;box(paint,x-.563,-.119,z,2.196,.011,r);
  for(let t=0;t<6;t++)box(paint,x+.438+t*.175,-.119,z+.039*t,.177,.012,r);
  box(paint,x+1.314,-.119,z+.619,r,.011,.919);
  for(let i of [-1,1])box(paint,x+1.314+i*.178,-.119,z+.943,r*.717,.012,.691,-i*.663)
 }
 function avenueLight(x,z,f){
  let gray=0x7c888a;
  cyl(gray,x,4.67,z,.079,9.34,1);cyl(0x536366,x,.232,z,.184,.46);
  pipe(gray,[x,8.939,z],[x,9.87,z-2.59*f],.046);
  pipe(gray,[x,9.281,z],[x,9.681,z-2.052*f],.033);
  box(0x95a2a3,x,9.936,z-2.882*f,.291,.143,.978,[-.242*f,0,0]);
  box(0xf5f2d8,x,9.85,z-2.89*f,.263,.045,.821,[-.242*f,0,0]);no(x,z,.617,.632)
 }
 for(let j of [-1,1])for(let x of [-21.51,-54.19,-90.79,-123.4])avenueLight(x,j*10.038,j);
 function street(x,z,name,y,w,a){
  let tex=surface(990,279,(g,w,h)=>{
   g.fillStyle='#164f90';g.fillRect(0,0,w,h);g.strokeStyle='#f7f9f3';g.lineWidth=8;g.strokeRect(12,12,w-24,h-24);
   print(g,'ĐƯỜNG',w/2,70,58,'#fff');print(g,name,w/2,183,96,'#fff',730,924)
  });
  box(0x124682,x,y,z,w,.628,.059,a);for(let j of [-1,1])plaque(tex,x+.034*j*sin(a),y,z+.034*j*cos(a),w,.62,j===1?a:a+pi)
 }
 for(let h of [-1,1]){
  let x=-7.281,z=h*10.987;
  cyl(0x7e8b90,x,1.82,z,.057,3.64,1);
  street(x,z,'LÊ DUẨN',3.281,1.799,-side);street(x,z,'NGUYỄN BỈNH KHIÊM',2.613,2.384,0);no(x,z,.72,.753)
 }
 const signNL=surface(192,192,(g,w,h)=>{
  g.fillStyle='#fff';g.beginPath();g.arc(96,96,94,0,tau);g.fill();g.lineWidth=16;g.strokeStyle='#1e232b';g.beginPath();g.moveTo(133,154);g.lineTo(133,80);g.quadraticCurveTo(133,66,123,66);g.lineTo(57,66);g.stroke();
  g.fillStyle='#172128';g.beginPath();g.moveTo(27,66);g.lineTo(77,39);g.lineTo(77,94);g.fill();
  g.strokeStyle='#be2b28';g.lineWidth=22;g.beginPath();g.arc(96,96,83,0,tau);g.stroke();g.beginPath();g.moveTo(35,34);g.lineTo(158,158);g.stroke()
 });
 plaque(signNL,-21.609,3.107,10.019,.929,.929,-side,true);
 // Dapple projected on asphalt and tile separately, so shadows stay on the kerbs instead of floating.
 const fleck=surface(512,512,(g,w,h)=>{
  for(let j=0;j<31;j++){
   let a=rand()*tau,d=rand()*185,X=256+cos(a)*d,Y=256+sin(a)*d;
   for(let k=0;k<89;k++){
    let b=rand()*tau,r=rand()*69;
    g.fillStyle=k%3?'#1a262954':'#162b395e';g.beginPath();g.ellipse(X+cos(b)*r,Y+sin(b)*r,rand()*14+4,rand()*8+1,b,0,tau);g.fill()
   }
  }
 });
 const fleckMat=new T.MeshBasicMaterial({map:fleck,transparent:true,depthWrite:false,opacity:.39});
 function dapple(x,z,w,d,y,a=0){obj(square,snow,x,y,z,w,d,1,[-side,0,a],fleckMat)}
 for(let h of [-1,1]){
  for(let x=-15.93;x>-139;x-=8.7+rand()*1.78){
   if(abs(x+17)<2.5||abs(x+25)<2.1||abs(x+36)<3.39||abs(x+55)<4)continue;
   tree(x,h*10.77,11.75+rand()*5.25,4.48+rand()*1.7,x);
   dapple(x-.82,h*6.51,13.5,8.9,-.096);dapple(x-.59,h*12.883,10.02,7.01,.048);
   for(let i=0;i<33;i++){let k=x+rand()*2.7-1.35;obj(speck,pick([0x91a849,0x719539,0x9caf46]),k,.084,h*(9.923+rand()*1.778),.367,.128,.349)}
  }
  for(let z=16;z<97;z+=8.94)for(let f of [-1,1]){
   let X=f*7.42;tree(X,z*h,15.38+rand()*4.18,4.7+rand()*1.81,z);
   dapple(X-f*4.04,z*h,8.4,10.06,-.087);
   if(f===1)dapple(9.596,z*h,5.84,9.5,.05)
  }
 }
 for(let k=0;k<280;k++){
  let x=-7.95-rand()*77,z=(9.011+rand()*5)*pick([1,-1]),y=abs(z)<9.5?-.103:.049;
  obj(speck,pick([0x97814a,0xb79550,0xbb8c45,0x9c8c4f]),x,y,z,.133,.016,.061,rand()*pi)
 }
 bake();

 // This angle stays outside the gate. The museum, shrine and gardens have their own chapter.
 const gx=12.81,iron=0xb1cfdb,steel=0xd4e4e9,pin=0x7494a3;
 const curl=surface(220,768,(g,w,h)=>{
  g.strokeStyle='#d5e3e8';g.lineWidth=9;
  for(let a of [-1,1])for(let k=0;k<4;k++){
   g.save();g.translate(w*.5,96+k*192);g.scale(a,1);
   g.beginPath();g.moveTo(0,-96);g.bezierCurveTo(3,-31,91,-126,90,-32);g.bezierCurveTo(90,9,35,20,34,-12);g.bezierCurveTo(34,-46,74,-44,66,-16);g.stroke();
   g.beginPath();g.moveTo(0,96);g.bezierCurveTo(-3,13,89,95,91,47);g.bezierCurveTo(94,21,59,18,60,47);g.stroke();g.restore()
  }
 });
 const turretRing=new T.TorusGeometry(.226,.027,5,15),friezeRing=new T.TorusGeometry(.175,.023,5,14);
 function post(z,H,p){
  for(let x of [-1,1])for(let d of [-1,1])box(iron,gx+.214*x,H*.5,z+.26*d,.061,H,.064);
  box(iron,gx,.424,z,.504,.849,.57);
  for(let h of [.078,.8,H-.13,H])box(steel,gx,h,z,.59,.115,.675);
  for(let j=0;j<2;j++)plaque(curl,gx-.257,.852+(j+.5)*(H-.85)/2,z,.476,(H-.85)*.5,-side,true,true);
  cyl(pin,gx,H+.233,z,.066,.494);
  obj(turretRing,steel,gx,H+.283,z,1,1,1,-side);
  ball(warm,gx,H+.694,z,.293,.427,.307,0,bright);cyl(pin,gx,H+.884,z,.207,.096,1);
  cyl(pin,gx,H+.967,z,.073,.116);
  for(let j of [-1,1])pipe(iron,[gx,H+.163,z],[gx,H+.827,z+j*.157],.027)
 }
 for(let h of [-1,1]){
  post(h*2.712,5.758);post(h*4.64,4.534);post(h*8.703,4.227);
  for(let [A,B,H]of [[2.936,4.387,3.321],[8.974,26.291,3.209],[26.291,67.006,2.827]]){
   let z=(A+B)*.5*h;
   for(let j of [.209,.961,H-.134,H])box(iron,gx,j,z,.081,.078,B-A+.066);
   if(A>8)box(0xbacdd0,gx,.297,z,.321,.606,B-A);
   for(let i=A;i<B;i+=A<20?.174:.301){
    let X=gx+.01;box(iron,X,H*.52+.06,i*h,.039,H+.097,.038);
    if(A<20)pipe(iron,[X,H+.062,i*h],[X,H+.294,i*h],.031)
   }
   for(let i=A;i<B;i+=3.134)box(0x91b3bf,gx,1.715,i*h,.183,3.416,.219)
  }
  for(let [a,w,H]of [[2.474,2.49,4.723],[8.42,2.151,3.588],[4.885,1.42,3.568]]){
   let z=a*h,ang=a===4.885?1:-1;
   for(let i=0;i<15;i++){
    let x=gx+w*i*.067,zz=z+ang*i*.036*h;
    box(iron,x,H*.5+.127,zz,.038,H,.049)
   }
   for(let y of [.191,.299,1.137,H-.258,H])tan(iron,[gx,z],[gx+w,z+ang*.552*h],y,.064,.074)
  }
  let z=h*6.721;
  for(let y of [3.731,3.93])box(iron,gx,y,z,.085,.077,3.874);
  for(let i=0;i<24;i++){
   let a=i*pi/24,b=(i+1)*pi/24;
   pipe(steel,[gx,3.939+.632*sin(a),z+1.71*cos(a)],[gx,3.939+.632*sin(b),z+1.71*cos(b)],.042)
  }
  for(let a of [-1,1])pipe(iron,[gx,5.68,2.719*h],[gx,6.267,(2.715+a*.686)*h],.056);
 }
 const frieze=surface(1880,542,(g,w,h)=>{
  let y=x=>146+x*x*.000197;
  g.font='900 156px Arial,sans-serif';g.textBaseline='middle';g.textAlign='center';g.lineJoin='round';g.translate(940,0);
  let title=Array.from('THẢO CẦM VIÊN');
  for(let [j,c]of title.entries()){
   let x=(j-6)*139;
   g.save();g.translate(x,y(x));g.rotate(Math.atan(.000394*x));g.lineWidth=17;g.strokeStyle='#183333';g.strokeText(c,0,4);
   g.fillStyle='#af671a';g.fillText(c,0,10);g.fillStyle='#fdc54c';g.fillText(c,0,0);g.restore()
  }
  g.font='bold 126px Arial,sans-serif';g.lineWidth=11;g.strokeStyle='#293d40';g.strokeText('Saigon',0,373);g.fillStyle='#fcd764';g.fillText('Saigon',0,372)
 });
 plaque(frieze,gx-.277,6.587,0,9.437,2.716,-side,true);
 for(let i=0;i<28;i++)for(let dy of [0,.168]){
  let p=j=>{let z=(j-14)*.316;return[gx,6.682+dy-.0417*z*z,z]};pipe(steel,p(i),p(i+1),.05)
 }
 box(iron,gx,4.816,0,.107,.116,5.264);
 for(let j=-6;j<7;j++){
   let a=j*.364;obj(friezeRing,iron,gx,5.062+.233*(1-abs(j)/6),a,1,1,1,-side)
 }
 for(let h of [-1,1]){
  box(0x9db8ab,18.881,1.603,h*9.688,4.414,3.215,4.848);
  box(0x718e84,18.88,3.338,h*9.677,5.399,.303,5.789);
  box(0x46555c,16.607,1.765,h*9.627,.204,1.284,3.761);
  box(0xe7e2d0,16.297,2.931,h*9.465,.117,.781,5.153);
  letters(h>0?'QUẦY VÉ':'THẢO CẦM VIÊN',16.222,2.925,h*9.465,3.215,.521,'#375445',-side);
  for(let i=0;i<12;i++)tree(19+rand()*6.955,h*(3.82+i*4.637),14.857+rand()*8.83,6.1+rand()*2.69,i);
  for(let i=0;i<9;i++)tree(29+i*5.144,h*(8+rand()*4.51),13.786+rand()*6.524,6.24,i)
 }
 for(let x=21;x<=73;x+=6){
  box(0xb0b6a1,x,.13,0,5.944,.269,.757);
  for(let j=0;j<6;j++)ball(0x638644,x-2.664+j,.433,0,1.446,.691,.876)
 }
 box(0xb6ad9c,40,-.133,0,53.05,.259,18.439);
 cyl(0x757c77,24.85,5.758,0,.073,11.518,1);
 for(let j=0;j<10;j++)box(0xce2c25,24.899,11.07-.485+.14*sin(j*.7),.137+.246*j,.069,1.367,.285);
 for(let j=0;j<16;j++){
   let a=tau*j/16,L=.34+rand()*.682;
   let z=-9.763+L*cos(a),x=11.384+L*sin(a),y=2.273+rand()*.97;
   pipe(0x958989,[11.394,1.52,-9.766],[x,y,z],.009);
   ball(pick([0xeb6977,0x82c6d3,0xfeb847,0xf78486,0x9773ce,0xfce9cb]),x,y,z,.458,.49,.426)
 }
 const crowdColor=[0x6385b3,0xdbc272,0x496358,0xc95e47,0xb58468,0xddd9c7,0xced8dc];
 for(let [x,z,a]of [[11.435,-9.775,1.702],[10.309,-8.239,-.131],[10.844,-7.741,.099],[13.043,-6.274,-side],[13.221,5.908,-side],[14.361,6.439,-side],[14.91,7.332,-side],[14.932,-2.833,.933],[15.671,-2.993,1.4],[11.684,4.301,-1.343],[16.742,.681,-1.443],[17.94,-2.076,-side],[22.157,2.096,1.752],[21.921,3.013,1.263],[26.547,-4.7,-1.873],[9.815,11.657,.018],[9.628,13.139,.374],[-8.869,12.238,.44],[-9.821,11.872,-.601],[-17.021,-13.871,-1.722],[-18.035,-14.422,-1.522],[-42.022,-13.867,-2.167],[-42.878,-13.49,-2.338],[-49.775,14.006,.188],[-52.222,13.429,-1.494],[-32.32,-13.79,-.189],[-31.456,-14.098,.551]])passenger(x,z,a,pick(crowdColor),0,rand()>.56);
 bake();

 // A curved blue curtain wall, a projecting metal comb, and a globe fountain:
 // three independent silhouettes of the Petrovietnam building that read through the tree line.
 const towerX=-40.2,towerZ=47.1,Tp=(a,r=22)=>[towerX+sin(a)*r,towerZ-cos(a)*r];
 const off=-.923,arc=2.201,N=32,sw=arc/N;
 box(0xb6b9b6,-39.5,30.3,51.6,34.39,60.5,20.42);
 box(0x7d97a3,-37,31.25,47.9,32.31,62.32,18.54);
 for(let i=0;i<N;i++){
  let a=off+sw*i,b=a+sw,A=Tp(a),B=Tp(b);
  for(let j=0;j<15;j++){
   let y=7.57+j*3.502;
   windowFace(B,A,y,y+3.502,i+j*41);
   tan(0x253c4a,Tp(a,22.081),Tp(b,22.081),y+.226,.281,.142);
   tan(0xaeafb0,Tp(a,22.187),Tp(b,22.187),y+.401,.092,.338);
   tan(0x6c8691,Tp(a,22.05),Tp(b,22.05),y+2.29,.028,.067);
   if(j===14)tan(0xbfc5c1,Tp(a,22.13),Tp(b,22.13),y+1.134,1.76,.268);
  }
  tan(0x304c62,Tp(a,21.814),Tp(b,21.814),34.81,54.49,.291);
  let [x,z]=Tp(a,22.021);box(0x526a79,x,34.021,z,.034,53.164,.041,-a);
  tan(0x214254,Tp(a,21.923),Tp(b,21.923),61.879,3.905,.146);
  let c=Tp(a,22.058),d=Tp(a,25.027);
  pipe(0xd8ddd7,[c[0],59.982,c[1]],[c[0],63.57,c[1]],.079);
  pipe(0xe5e5db,[c[0],63.57,c[1]],[d[0],64.901,d[1]],.065);
  tan(0xbbc7c6,d,Tp(b,25.027),64.901,.101,.11);
  tan(0xbebeb7,Tp(a,24.571),Tp(b,24.571),6.823,1.81,.562);
  tan(0xdfdfd2,Tp(a,24.879),Tp(b,24.879),7.701,.122,.13);
  tan(0x405a60,Tp(a,22.863),Tp(b,22.863),3.065,6,.339);
  tan(0xc1ccbd,Tp(a,25.153),Tp(b,25.153),3.202,.21,1.11);
  if(i%3===0){
   let [u,v]=Tp(a,24.096);cyl(0xa9a998,u,3.01,v,.44,6.023,1);
   let [U,V]=Tp(a,25.693);pipe(0xd8ddd9,[u,5.628,v],[U,3.17,V],.042)
  }
  if(i%2===0){let [u,v]=Tp(a,23.09);cyl(0xa0a7a9,u,2.881,v,.09,5.763)}
 }
 for(let a of [off,off+arc]){
   let [x,z]=Tp(a,21.47);box(0xcacbc2,x,31.929,z,.823,63.84,3.948,-a);
   tan(0xabb3b4,Tp(a,20.415),Tp(a,6.01),30.676,61.3,.493)
 }
 // A narrow curved sign texture with individually angled geometry rather than a billboard.
 function curvedSign(str,y,r,a,len,ht,col,bg){
  let tx=surface(1536,148,(g,w,h)=>{
   g.fillStyle=bg;g.fillRect(0,0,w,h);
   print(g,str,w/2+4,84,117,'#454f54',700,1504);
   print(g,str,w/2,79,117,col,700,1504)
  });
  let sign=new T.PlaneGeometry(len,ht,32,1),p=sign.attributes.position;
  for(let i=0;i<p.count;i++){let [x,z]=Tp(a-p.getX(i)/r,r);p.setXYZ(i,x,y+p.getY(i),z)}
  sign.computeVertexNormals();add(sign,new T.MeshBasicMaterial({map:tx,side:T.DoubleSide}))
 }
 curvedSign('PETROVIETNAM TOWER',6.86,24.907,.171,15.649,1.507,'#f8f8ed','#aeafac');
 curvedSign('PETROSETCO',4.203,23.91,.171,7.07,.771,'#1e79bd','#384f59');
 const plazaX=-34.04;
 tile(.023,-37.73,23.82,49.224,16.424,'#a27e6b',.328);
 function globe(u,v,y){
  for(let [r,h,k,c] of [[3.66,.5,.24,0x595e5c],[3.72,.107,.49,0xcac4ad],[3.42,.094,.51,0x5faba4],[1.06,.612,.83,0x465253],[.52,.265,1.199,0x9f947d]])cyl(c,u,k,v,r,h,1);
  const center=2.892,pt=(a,b)=>[u+1.723*cos(b)*cos(a),center+1.723*sin(b),v+1.723*cos(b)*sin(a)];
  for(let j=0;j<10;j++)for(let k=0;k<13;k++)pipe(0xb3b9ae,pt(tau*j/10,-side+pi*k/13),pt(tau*j/10,-side+pi*(k+1)/13),.03);
  for(let j=-2;j<3;j++)for(let k=0;k<23;k++)pipe(0xcab289,pt(tau*k/23,j*.422),pt(tau*(k+1)/23,j*.422),.032);
  for(let j=0;j<13;j++){
   let a=j*tau/13;for(let k=0;k<4;k++){
    let p=t=>[u+cos(a)*(2.73-.449*t),.462+1.374*t*(1-t),v+sin(a)*(2.73-.449*t)];
    pipe(0xa6e2eb,p(k/4),p((k+1)/4),.018)
   }
  }
 }
 globe(plazaX,17.95);
 for(let [a,b]of [[-64,-43.41],[-23.91,-12.32]]){
  let m=(a+b)/2,w=b-a;
  box(0x415057,m,.259,15.331,w,.535,1.073);
  box(0x64784a,m,.554,17.176,w,.379,4.233);
  for(let x=a;x<b;x+=1.393){
   for(let k=0;k<4;k++)obj(speck,pick([0x476e34,0x63833c,0x85a747,0x395b36]),x+rand()*.22,.828+rand()*.367,15.972+k*.858,2.524,.935,1.952);
  }
  for(let x=a;x<b-.64;x+=3.38){
   box(0xd4d2c1,x,.321,14.749,.281,.733,.29);
   for(let k=0;k<7;k++){
    let p=t=>[x+t*3.361,.666-.873*t*(1-t),14.752];
    pipe(0x252c31,p(k/7),p((k+1)/7),.029)
   }
  }
  for(let x=a+2.609;x<b;x+=6.914)palm(x,17.642,5.437+rand()*2.48)
 }
 // Secondary wing facing Nguyễn Bỉnh Khiêm, with a horizontal sunshade screen.
 for(let k=0;k<19;k++){
  let z=40+k*1.36;
  windowFace([-13.924,z+1.36],[-13.924,z],.35,17.45,k);
  if(k%3===0)cyl(0xabbdbd,-13.158,2.62,z,.279,5.238)
 }
 box(0x385465,-17.329,8.832,52.8,6.488,17.648,25.91);
 for(let j=0;j<25;j++)box(0x6d797e,-13.661,5.627+j*.492,52.781,.79,.17,25.682);
 box(0xe1e3de,-13.6,18.151,52.774,.898,1.086,25.845);
 for(let x of [-39.34,-29.227])for(let j of [-1,1]){box(0x525958,x,.48,14.71+j*.624,1.033,.925,1.154);box(0xc0c3bf,x,.97,14.71+j*.624,1.103,.096,1.252)}
 no(plazaX,17.95,7.61,7.61);
 // Ocean Palace public frontage: paired fluted columns, stepped entablature and central lantern.
 const ox=-31.862,cream=0xe1dacc,limestone=0xf2efdf,taupe=0xaa9f91;
 box(cream,ox,4.617,-31.972,23.628,9.231,21.531);
 for(let k=0;k<2;k++)for(let s of [-1,1])for(let i=0;i<2;i++){
  let x=ox+s*(5.196+i*4.027),y=2.932+k*4.058;
  box(taupe,x,y,-21.071,2.529,2.964,.297);
  box(0x897f7b,x,y,-20.882,2.038,2.71,.118);
  for(let j=-9;j<=9;j++)box(j%2?0xb9aba1:0xa4968d,x+j*.11,y,-20.808,.115,2.698,.042);
  for(let h of [-1,1]){box(limestone,x+1.156*h,y,-20.78,.181,2.984,.315);box(limestone,x,y+h*1.423,-20.745,2.461,.207,.332)}
  box(limestone,x,y+1.604,-20.716,2.683,.123,.415);
 }
 box(0x413a2d,ox,2.799,-21.066,3.756,3.958,.616);
 for(let h of [-1,1]){
  let x=ox+h*4.021,z=-16.51;
  box(0xe8e1cf,x,1.04,z,1.506,2.084,1.542);
  cyl(0xeae1d4,x,4.957,z,.51,5.902,1);
  for(let j=0;j<18;j++)cyl(0xdccfbe,x+.47*cos(j*tau/18),4.993,z+.47*sin(j*tau/18),.058,5.443);
  for(let y of [2.03,2.174,7.729,7.891])cyl(limestone,x,y,z,y>7?.679:.649,.143,1);
  for(let y of [2.003,7.965])box(limestone,x,y,z,1.416,.188,1.439);
  box(limestone,ox+h*2.037,2.986,-20.642,.379,4.339,.424);
  box(0x7b674e,ox+h*.879,2.841,-20.737,1.714,3.582,.065);
  box(0xdee2d4,ox+h*.879,2.841,-20.68,1.523,3.377,.06,0,whiteglass);
  for(let i=0;i<12;i++){
   let X=ox+h*(6.181+i*.488);
   box(limestone,X,.26,-15.432,.492,.517,.425);
   cyl(0xe9e0ce,X,.863,-15.432,.092,.806);ball(limestone,X,.864,-15.432,.267,.369,.257);
   box(limestone,X,1.276,-15.432,.492,.115,.482)
  }
 }
 for(let [y,w,d,c]of [[8.148,10.159,.208,limestone],[8.397,10.384,.31,cream],[8.616,10.657,.106,limestone],[8.822,10.397,.339,taupe],[9.047,10.717,.291,limestone]]){
  box(c,ox,y,-18.073,w,d,6.217);
  box(c,ox,y+.799,-22.616,w+13.733,d,4.223)
 }
 for(let j=0;j<6;j++)box(j%2?0xd7c5b0:0xe0d2bc,ox,.094+j*.143,-14.406-j*.316,6.713,.171,.326);
 box(0xd4c1ab,ox,.439,-18.426,6.899,.867,4.801);
 box(limestone,ox,5.122,-20.571,4.645,.271,.511);
 for(let k=0;k<17;k++){let a=k/17*pi,b=(k+1)/17*pi;pipe(limestone,[ox+2.251*cos(a),5.199+1.082*sin(a),-20.521],[ox+2.251*cos(b),5.199+1.082*sin(b),-20.521],.115)}
 cyl(0xad8d53,ox,7.312,-17.796,.042,1.461);ball(0xffe6a6,ox,6.722,-17.796,.768,.742,.759,0,bright);
 for(let j=0;j<11;j++)ball(0xffecc4,ox+.441*cos(j*tau/11),6.776,-17.796+.441*sin(j*tau/11),.222,.25,.227,0,bright);
 const opTex=surface(1472,149,(g,w,h)=>{
  g.font='bold 130px Georgia,serif';g.textBaseline='middle';g.textAlign='center';g.strokeStyle='#eaca9a';g.lineWidth=12;
  g.strokeText('OCEAN PALACE',w*.5,83,w-27);g.fillStyle='#942b30';g.fillText('OCEAN PALACE',w*.5,83,w-27)
 });
 plaque(opTex,ox,11.479,-20.939,13.17,1.441,0,true);
 for(let i=-4;i<5;i++)pipe(0x6d766d,[ox+i*1.443,9.863,-21.051],[ox+i*1.443,11.058,-21.062],.038);
 for(let h of [-1,1]){
   let x=ox+h*5.227;
   box(limestone,x,.88,-15.527,1.093,1.765,1.207);cyl(0x535349,x,2.013,-15.527,.046,.614);
   ball(0xffedb2,x,2.349,-15.527,.308,.435,.306,0,bright);
   if(h>0){box(0xcdbca9,x,.881,-14.921,.882,1.123,.026);letters('2',x,1.163,-14.899,.417,.351,'#655542');letters('LÊ DUẨN',x,.793,-14.897,.764,.174,'#655542')}
 }
 // Low background masses recede behind foliage. No unseen occupant or address is asserted.
 for(let h of [-1,1])for(let i=0;i<8;i++){
   let x=-70.092-i*12.778,z=h*(25.547+rand()*4.118),n=3+floor(rand()*4),c=pick([0xe8dbb8,0xd1c9bc,0xd9e1e1,0xbdc9bc]);
   box(c,x,n*1.836,z,12.651,n*3.67,15.356);
   for(let j=0;j<n;j++){
    for(let k=-2;k<=2;k++){
     let z1=z-h*7.746;box(0x566c75,x+k*2.383,j*3.67+2.156,z1,1.395,2.093,.114);
     box(c,x+k*2.383,j*3.67+2.156,z1-h*.11,.063,2.093,.099)
    }
    box(0xd3d4bf,x,(j+1)*3.674,z-h*7.783,12.68,.334,.908)
   }
  }
 for(let h of [-1,1])for(let i=0;i<6;i++){
   let z=h*(h===1?71.3+i*10.55:51.7+i*10.55);
   box(i%2?0xe3d3ae:0xc9c5b1,-21.21,5.287,z,16.79,10.636,10.512);
   for(let k=-2;k<3;k++)for(let f=0;f<3;f++)box(0x4d6a6e,-12.79,2.135+f*3.418,z+1.98*k,.18,1.781,1.08)
  }
 box(0xd7c8a7,-16.913,1.159,-26.482,5.29,2.302,22.702);box(limestone,-16.913,2.348,-26.483,5.532,.169,22.893);
 for(let h of [-1,1]){
  for(let q=0;q<4;q++)tree(-18.1-rand()*2.34,h*(24.22+q*4.47),10.6+2.62*rand(),3.045,q);
  for(let q=0;q<11;q++)tree(-61.36-rand()*2.34-q*9.058,h*(17.241+rand()*.71),11.34+4.381*rand(),4.658,q)
 }
 for(let x of [-61.2,-55.1,-49.47]){tree(x,-18.91,10+rand()*3.32,3.349,x);box(0xb6baa2,x,1.02,-16.281,5.96,2.042,.433)}
 glaze();bake();

 const visual=roadFleet(T,scene);
 // Three nonintersecting illustrative flows. All paths stay on the street side of the park fence.
 // The two turning streams have circular junctions tangent to incoming and outgoing lanes.
 function flow(path,z,x,count,gap,velocity,phase,kind){
  let r=path===2?0:11.6-abs(z), span=count*gap;
  for(let j=0;j<count;j++){
   rig={frame:new T.Matrix4().makeTranslation(0,-.136,0),route:{path,z,x,r,span,offset:j*gap+phase,velocity},px:0,pz:0,c:1,s:0};
   lanes.push(rig);
   rig.draw=visual.add(kind===2&&j===3?'bus':kind?'car':'scooter',j*11+path*19+Math.round(Math.abs(z*11)),rig);
  }
  rig=null
 }
 flow(0,8.23,-5.02,19,13.61,6.45,0,0);
 flow(0,6.89,-3.76,17,14.96,6.89,4.1,0);
 flow(0,4.73,-1.32,11,23.93,6.52,3.63,1);
 flow(1,-8.12,-5.02,16,15.68,6.25,4.97,0);
 flow(1,-6.93,-3.76,16,16.14,6.97,2.19,0);
 flow(1,-4.71,-1.32,12,21.64,6.69,16.75,1);
 flow(2,0,1.62,10,21.8,6.19,10.39,2);
 flow(2,0,3.95,17,12.69,7.12,.3,0);
 bake();visual.bake();
 function animate(t=0){
  for(let a of lanes){
   let {path,z,x,r,span,offset,velocity}=a.route,u=(offset+t*velocity)%span-span*.5;
   let X,Z,angle,A=r*side;
   if(path===2){X=x;Z=u;angle=side}
   if(path===0){
    let X0=x-r;
    if(u<0){X=X0+u;Z=z;angle=0}
    else if(u>=A){X=x;Z=z+r+u-A;angle=side}
    else {angle=u/r;X=X0+r*sin(angle);Z=z+r-r*cos(angle)}
   }else if(path===1){
    let Z0=z-r;
    if(u<0){X=x;Z=Z0+u;angle=side}
    else if(u>=A){X=x-r-(u-A);Z=z;angle=pi}
    else {angle=side+u/r;X=x-r+r*sin(angle);Z=Z0-r*cos(angle)}
   }
   a.px=X;a.pz=Z;a.c=cos(angle);a.s=sin(angle);
   const bend=path===2||u<=0||u>=A?0:sin(Math.PI*u/A);
   Object.assign(a.draw,{x:X,y:-.134,z:Z,yaw:Math.PI/2-angle,
    spin:u,lean:a.draw.kind==='scooter'?-.124*bend:0,turn:-.22*bend,brake:false});
  }
  visual.step();
  for(let {arr,base,slots} of mobile){
   let b=arr.array;
   for(let i=0;i<slots.length;i++){
    let a=slots[i][0],offset=slots[i][1];
    for(let k=offset;k<offset+16;k+=4){
     let x=base[k],z=base[k+2];b[k]=a.c*x-a.s*z;b[k+2]=a.s*x+a.c*z
    }
    b[offset+12]+=a.px;b[offset+14]+=a.pz
   }
   arr.needsUpdate=true
  }
 }
 animate(0);

 const shot=(time,position,target,title,caption,cut=false)=>({time,position,target,title,caption,cut});
 const shots=[
  shot(0,[-70.1,6.301,.691],[-23,3.82,.362],'Trục Lê Duẩn','Từ phía Đinh Tiên Hoàng nhìn tới, hàng cây dẫn mắt thẳng đến cổng Thảo Cầm Viên.'),
  shot(3.51,[-54.39,5.048,-.288],[-11.561,3.301,-.07],'Phía Đinh Tiên Hoàng','Cơ sở Nhân văn ở số 10–12 Đinh Tiên Hoàng, về phía sau điểm nhìn này.'),
  shot(6.13,[-43.073,4.146,-.519],[6.374,3.176,.354],'Cuối đại lộ','Trước cổng là đường Nguyễn Bỉnh Khiêm, cắt ngang hướng nhìn.'),
  shot(6.74,[-50.219,1.672,-12.671],[-32.704,8.46,20.09],'Mặt kính bên kia đường','Đứng từ hè bên chẵn nhìn qua, vòm kính Petrovietnam hiện phía sau hàng cây.',true),
  shot(9.41,[-40.194,1.844,-12.59],[-33.581,17.934,26.291],'Đường cong trên cao','Kính xanh ôm theo mặt tiền. Những đường ngang màu bạc chạy vòng qua các tầng.'),
  shot(12.648,[-34.477,1.671,-12.791],[-33.63,4.165,19.613],'Quả địa cầu','Ở lối xe vào tòa nhà số 1–5 Lê Duẩn có đài phun nước hình địa cầu.'),
  shot(13.281,[-38.747,1.678,12.826],[-31.988,5.11,-17.471],'Bên số chẵn','Nhìn lại phía đối diện: đôi cột tròn đỡ mái đón của Ocean Palace.',true),
  shot(16.327,[-32.716,1.68,12.777],[-31.391,4.57,-18.028],'Bóng cây qua hiên','Giữa các thân cây là bậc cấp, ô cửa cao và hàng chữ đỏ trên mái.'),
  shot(18.916,[-25.716,1.75,12.976],[-12.845,3.218,-8.718],'Lối đi dưới tán cây','Một dải cỏ hẹp ngăn vỉa hè lát ô với dòng xe.'),
  shot(22.511,[-16.876,1.68,12.128],[9.806,3.449,.014],'Hết đường thẳng','Xe từ Lê Duẩn vòng sang phải. Cổng sắt ở phía trước là lối vào vườn, không phải đường xe chạy tiếp.'),
  shot(25.507,[-11.988,1.709,10.625],[11.627,3.996,-.709],'Nguyễn Bỉnh Khiêm','Nhìn sang trái là hướng Nguyễn Thị Minh Khai. Phía bên phải dẫn về Nguyễn Hữu Cảnh.'),
  shot(28.564,[-10.551,2.268,9.951],[11.207,3.614,.029],'Qua ngã ba','Đằng sau các chữ vàng là những tán cây lớn của Thảo Cầm Viên.'),
  shot(29.218,[9.12,1.67,-5.519],[-14.984,3.533,3.175],'Nhìn ngược về Lê Duẩn','Đổi góc sang vỉa hè trước cổng. Từ đây có thể nhìn ngược về phía Đinh Tiên Hoàng.',true),
  shot(32.342,[8.972,2.236,-1.664],[-26.74,3.458,-.641],'Hai bên đại lộ','Từ phía cổng nhìn ra, tháp kính nằm bên trái và dãy nhà thấp ở bên phải.'),
  shot(35.89,[8.237,4.817,1.395],[-36.628,4.364,-.151],'Hẹn ở cuối đường','Giữa hai hàng cây, xe rẽ vào Lê Duẩn rồi khuất dần về phía trung tâm.')
 ];
 const spots=[3,9,12].map(i=>{let{title,caption,position,target}=shots[i];return {title,caption,position,target}});
 function allow(x,z,y=1.67){
  let onAvenue=x>=-59&&x<=-6.503&&abs(z)>9.851&&abs(z)<=14.149;
  let onCorner=x>=-11.923&&x<=-6.63&&abs(z)>10.054&&abs(z)<29.034;
  let onGate=x>=6.715&&x<=11.798&&abs(z)<27.19;
  return (onAvenue||onCorner||onGate)&&!blocked.some(([a,b,c,d])=>x>a&&z>b&&x<c&&z<d)
 }
 return {id:'leduan',title:'Lê Duẩn · Nguyễn Bỉnh Khiêm',subtitle:'Từ phía Đinh Tiên Hoàng đến ngã ba trước Thảo Cầm Viên',scene,shots,spots,trafficStats:visual.stats,spawn:spots[0],bounds:{min:[-59,-30],max:[12,30]},allow,animate,
 source:[
  {title:'Cổng Chính phủ TP.HCM · Ảnh nhìn dọc Lê Duẩn về cổng vườn',url:'https://tphcm.chinhphu.vn/tphcm-ruc-ro-co-hoa-chao-mung-le-30-4-va-1-5-101230429203115602.htm'},
  {title:'Sở Văn hóa và Thể thao TP.HCM · Hướng trục cổng chính',url:'https://svhtt.hochiminhcity.gov.vn/documents/10184/428712/Ban%2Bchot_ban%2Bphu%2Bluc%2Bso%2Blieu.pdf/c0efdbf8-7e2f-488e-b62a-5aa34c2240f0#page=211'},
  {title:'Thanh Niên · Kết cấu sắt, đèn và chữ vàng trên cổng',url:'https://thanhnien.vn/thao-cam-vien-sai-gon-phat-dong-cuoc-thi-anh-ky-niem-160-nam-thanh-lap-185230821120153162.htm'},
  {title:'Tuổi Trẻ · Phân luồng công bố tháng 5/2022',url:'https://tuoitre.vn/tp-hcm-chinh-thuc-dieu-chinh-3-doan-duong-o-trung-tam-quan-1-thanh-duong-mot-chieu-20220507144131314.htm'},
  {title:'Petrovietnam · Tòa nhà 1–5 Lê Duẩn',url:'https://pvn.vn/chi-tiet/ec910285-169d-4eed-a822-9d175d51d70d'},
  {title:'A-Connection · Ảnh mặt đứng và đài phun',url:'https://a-connection.com.vn/en/du-an/du-an-thi-cong-pccc-tai-toa-nha-petro-vietnam/'},
  {title:'Vietcetera · Ảnh mái đón Ocean Palace',url:'https://vietcetera.com/en/top-dim-sum-places-in-ho-chi-minh-city'},
  {title:'Trường ĐH KHXH&NV · Cơ sở Đinh Tiên Hoàng',url:'https://hcmussh.edu.vn/about-us'}
 ],
 note:'Cảnh 3D phỏng theo ảnh phố và hướng trục thực. Phạm vi chỉ là đoạn cuối đại lộ, không phải cả quãng từ trường đến cổng. Bề rộng, vạch qua đường, biển, cây, công trình nền và chuyển động của người, xe máy, ô tô, xe buýt được mô phỏng. Không chỉ tuyến buýt hay hướng dẫn giao thông hiện hành. Các góc nhìn đổi bên đường bằng chuyển cảnh, không đi bộ qua dòng xe.'}
}
