import {roadFleet} from "./road-vehicles.js";
// Nguyễn Hữu Thọ | Original hand-built street illustration. No runtime asset requests.
export function build(api){
 const T=api.T,scene=new T.Scene(),{PI:pi,sin,cos,abs,atan2,hypot,min,max,sqrt,round,floor}=Math,tau=pi*2,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
 let seed=720163;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),pick=a=>a[floor(rand()*a.length)];
 const chalk=0xf9f7f1,snow=0xfdfdfc,al=0xb3c2c9,edge=0x44505b,dark=0x17252c,coal=0x26313c,orange=0xf96027,streak=0xff771b,sprout=0x74ba3c,deep=0x0c5477,ink=0x1b2e34,soil=0x70503d,bronze=0x87613c,warm=0xfff4d9;
 scene.name='Nguyễn Hữu Thọ · Trước cổng TDTU';scene.background=new T.Color(0xc6e4f4);scene.fog=new T.FogExp2(0xc7e4f3,.00630);
 const hemi=new T.HemisphereLight(0xe9f6ff,0xfff0df,1.89);scene.add(hemi);
 const sun=new T.DirectionalLight(0xfff1d4,1.77);sun.position.set(43,75,52);scene.add(sun);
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
  dummy.updateMatrix();if(rig)dummy.matrix.premultiply(rig.frame);b.rigs.push(rig);b.mat.push(dummy.matrix.clone());b.colors.push(c)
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
   if(rigs.some(Boolean)){a.frustumCulled=false;a.instanceMatrix.setUsage(T.DynamicDrawUsage);mobile.push({arr:a.instanceMatrix, slots:rigs.map((r,k)=>[r,k*16+12,mat[k].elements[12]]).filter(v=>v[0])})}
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

 // Front elevation. Local +X points right when looking at campus from the street.
 // Only the part of buildings A, B, C visible from the frontage is illustrated.
 const concrete=0x76818d,deepGlass=0x48758b,cap=0x7d8f9b;
 const xA=7.5,fa=u=>[xA+u,-48.2-.00665*u*u];
 box(0x729148,0,-.282,-42,330,.386,84);
 box(0x56666f,xA,12.34,-65,49.52,24.68,24.49);
 box(0x859098,xA,29.01,-69,30.82,24.64,19.92);
 // Taller glass tower behind the low, outward-curving central hall.
 for(let k=0;k<12;k++){
  let y=1.23+3.42*k;
  for(let i=0;i<18;i++){
    let x=xA-13.266+i*1.474;
    windowFace([x,-58.909],[x+1.481,-58.909],y,y+3.42,i);
    box(0x3f5668,x,y+1.73,-58.825,.068,3.42,.078)
  }
  box(0x47778a,xA,y,-58.79,26.67,.129,.13);
  for(let j of [-1,1]){
    box(0x86929c,xA+j*15.034,y,-60.22,3.14,3.56,3.19);
    box(0xd9dee1,xA+j*15.075,y+.03,-58.58,3.27,.148,.143)
  }
 }
 box(0x7f909c,xA,41.828,-62.88,20.04,1.211,11.18);
 pipe(0xa6b8c7,[xA-10.16,41.847,-57.301],[xA+10.16,41.847,-57.301],.766);
 box(0x597185,xA,2.532,-55.1,39.48,5.2,2.59);
 for(let i=0;i<=10;i++){
  let x=xA-19+i*3.8;
  cyl(pale,x,2.779,fa(x-xA)[1]-1.311,.613,5.691,1)
 }
 const mainName=surface(2048,138,(g,w,h)=>{
  g.fillStyle='#586570';g.fillRect(0,0,w,h);
  g.shadowColor='#252729';g.shadowBlur=6;g.shadowOffsetY=5;g.shadowOffsetX=4;
  print(g,'TDT',171,71,96,'#b52f30',850,220);
  print(g,'ĐẠI  HỌC  TÔN  ĐỨC  THẮNG',1139,71,92,'#f6d18d',850,1654)
 });
 function curveSign(tex,center,half,y,h,get,off){
   let pos=[],texc=[],indices=[],n=24;
   for(let i=0;i<=n;i++){
    let u=i/n,x=center+(u*2-1)*half,[X,Z]=get(x);
    pos.push(X,y-h/2,Z+off,X,y+h/2,Z+off);texc.push(u,0,u,1);
    if(i>0){let b=i*2;indices.push(b-2,b,b+1,b-2,b+1,b-1)}
   }
   let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(texc,2));g.setIndex(indices);
   add(g,new T.MeshBasicMaterial({map:tex,toneMapped:false}))
 }
 for(let i=-15;i<15;i++){
   let x=i*1.72,a=fa(x),b=fa(x+1.72),ab=fa(x+.86);
   const col=i> -14&&i<13;
   tan(concrete,a,b,24.66,3.117,1.15);
   tan(0xd2dce0,a,b,26.303,.173,1.381);
   tan(0x748395,a,b,5.851,.729,1.349);
   if(col){
    for(let k=0;k<8;k++){
      let y=6.19+k*2.115;
      windowFace(a,b,y,y+2.118,i+15);
      tan(k%2?0x53778b:0x263949,a,b,y,.068,.214)
    }
    box(0x263f53,a[0],14.655,a[1]+.045,.069,16.97,.104);
    if(i===-11||i===10)box(0x163748,ab[0],14.71,ab[1]+.135,.303,17.176,.26)
   }else{
    tan(concrete,a,b,11.885,23.91,1.044);
    for(let j=1;j<5;j++)tan(0xdadbd4,a,b,4.59*j,.154,1.146)
   }
 }
 curveSign(mainName,0,20.63,24.65,2.883,fa,.611);
 for(let j of [-1,1]){
  const wing=u=>[xA+j*(24.65+u*.895),-53.32+u*.446];
  const seg=(a,b,z)=>{let A=wing(a),B=wing(b);A[1]+=z;B[1]+=z;return j>0?[A,B]:[B,A]};
  for(let i=0;i<22;i++){
    let a=i*2.482,b=a+2.482,p=wing(a),[A,B]=seg(a,b,0);
    tan(0x788b98,...seg(a,b,-9.1),12.16,24.13,15.32);
    tan(0xcdd7d8,A,B,25.098,1.64,1.74);
    tan(0x51788a,A,B,24.284,.428,1.96);
    for(let k=0;k<6;k++){
     let y=3.942*k+.67;
     windowFace(...seg(a,b,-.43),y,y+3.544,i);
     tan(chalk,A,B,y,.967,1.223);tan(0xa6bcc1,A,B,y+.523,.109,1.322);
     for(let m=0;m<2;m++)tan(0xc4cdd1,A,B,y+1.192+.41*m,.093,.231);
    }
    if(i%4===0)box(0xc5d7d7,p[0],12.68,p[1],.841,25.314,1.361);
    if(i>14&&i<18)tan(0x44798b,A,B,13.303,25.815,1.666)
  }
  let end=wing(55),E=end[0];
  box(0xd8e2df,E,13.997,end[1],2.771,28.083,10.218);
  for(let i=0;i<6;i++)box(0x467685,E,2.751+3.86*i,end[1]+5.167,2.21,3.24,.142)
 }
 glaze();
 // Planted forecourt, entrance drives and covered guard booth.
 for(let j of [-1,1]){
  box(0x747979,j*19,-.091,-25.404,8.62,.14,44.36);
  for(let i=0;i<7;i++)palm(j*12.87,-7.429-i*5.773,5.43+rand()*1.82);
  for(let i=0;i<8;i++)tree(j*(30.524+i*8.14),-14-rand()*8,8.31+rand()*5,3.8+rand()*1.17,i+12)
 }
 box(0x868887,0,-.046,-13.651,10.12,.072,27.343);
 box(0x7a8080,0,-.051,-31.88,66.42,.08,9.77);
 box(0x999995,0,-.052,-40.81,9.995,.1,13.675);
 for(let j of [-1,1])for(let k=0;k<5;k++){
   let x=j*(6.8+k*6.1),z=-23.55-2.4*rand();
   tree(x,z,7.725+rand()*2.74,3.2+rand()*.5,k)
 }
 box(0xe7e7df,-6.239,1.409,-2.277,2.586,2.842,2.632);
 box(0x4b686f,-6.239,1.818,-2.268,2.66,1.503,2.683);
 for(let j=-2;j<=2;j++)box(0xe0e7e2,-6.239+j*.618,1.838,-.89,.069,1.592,.163);
 let pyramid=new T.ConeGeometry(2.516,1.348,4);
 obj(pyramid,0x758b9c,-6.24,3.51,-2.268,1,1,1,pi/4);
 for(let a of [-1,1])for(let b of [-1,1])pipe(al,[-6.239,4.156,-2.267],[-6.239+a*1.794,2.806,-2.267+b*1.794],.057);
 box(snow,-6.236,2.829,-2.282,3.479,.107,3.484);
 for(let x of [-4.65,4.704]){
   box(0xf1f0e8,x,1.074,-.68,.642,2.157,.595);
   for(let y of [.103,.25,1.148,1.861,2.081])box(0x464e51,x,y,-.68,.671,.051,.615);
   box(0xf5f4ec,x,2.159,-.68,.845,.128,.799);cyl(0x626d75,x,2.391,-.68,.162,.368);ball(0xf9efcc,x,2.499,-.68,.439,.346,.436);
 }
 box(0x167ab7,4.72,1.622,-.344,.53,.316,.031);letters('CỔNG RA',4.72,1.684,-.318,.477,.099);letters('➜',4.72,1.556,-.315,.309,.101);
 // The accordion leaf is drawn partially retracted, matching a photographed pedestrian approach.
 for(let i=0;i<23;i++){
  let x=-4.427+i*.296,z=-.684;
  pipe(silver,[x,.092,z],[x,1.314,z],.035);box(dark,x,1.342,z,.127,.084,.217);
  if(i<22)for(let b of [0,1])pipe(0xa2b0b4,[x,.227+.972*b,z+.046],[x+.294,1.199-.972*b,z+.046],.021);
  if(i%2===0)pipe(ink,[x,.099,z-.102],[x,.099,z+.102],.09)
 }
 for(let [x,z,r,c,g] of [[-2.102,1.38,-.74,0xe6ebeb,1],[-1.363,1.907,-.9,0x30475d,0],[.647,.44,-.431,0xa35348,1],[3.117,-1.71,0,0x2358a3,0],[3.031,-3.426,0,0x7ab1c0,1],[9.42,-11.62,.7,0xc4d7db,1],[-8.7,-10.5,-.7,0x6b7486,0]])passenger(x,z,r,c,0,g);
 // Bilingual school sign. Current postal address only, not archival contact numbers.
 const sign=surface(2048,493,(g,w,h)=>{
  g.fillStyle='#faf9f1';g.fillRect(0,0,w,h);
  for(let i=0;i<5000;i++){g.fillStyle=i%2?'#dedacc52':'#b2b9b928';g.fillRect(rand()*w,rand()*h,3,2)}
  g.shadowColor='#1c22294d';g.shadowOffsetX=5;g.shadowOffsetY=7;g.shadowBlur=4;
  g.save();g.translate(72,105);g.transform(1,0,-.308,1,0,0);
  for(let [x,y,c] of [[34,62,'#184d91'],[196,0,'#14498b']]){g.fillStyle=c;g.fillRect(x,y,138,36);g.fillRect(x+47,y,42,114)}
  g.strokeStyle='#bf1d2a';g.lineWidth=33;g.beginPath();g.moveTo(123,46);g.lineTo(211,46);g.lineTo(211,134);g.lineTo(137,134);g.stroke();g.restore();
  print(g,'TÔN ĐỨC THẮNG',215,329,27,'#123670',800,325);
  print(g,'ĐẠI HỌC TÔN ĐỨC THẮNG',1197,127,112,'#ab1622',900,1545);
  print(g,'TON DUC THANG UNIVERSITY',1195,266,111,'#083e87',900,1539);
  print(g,'19 NGUYỄN HỮU THỌ  •  TP. HỒ CHÍ MINH',78,411,54,'#10417b',800,1258,'left');
  print(g,'www.tdtu.edu.vn',1960,413,56,'#10417b',700,564,'right')
 });
 const SX=11.997;
 box(0x363b3c,SX,.243,.097,12.05,.499,.566);
 box(0xf9f6ed,SX,1.888,.104,12.045,2.826,.565);
 plaque(sign,SX,1.88,.395,12.035,2.828);
 for(let i=0;i<=7;i++){
  let x=6.3+1.604*i;
  box(0xf2f2e1,x,.182,.823,.179,.145,.124,[-.58,0,0]);cyl(0x737577,x,.077,.847,.04,.152);
 }
 ao(SX,.021,.61,14.65,2.434);

 // Bougainvillea fence: branched foliage relief, clustered bracts, uneven edges and hanging strands.
 const petals=[0xc7135a,0xe12875,0x9e145d,0xf96496,0xf48a51,0xf8f8e6];
 const blooms=['#b60c69','#d50f68','#f32b79','#ed3f7e','#f56498','#ef2772','#fc7d56','#f9e7da','#fff9f3'];
 const branch=(variant,high=false)=>surface(1024,512,(g,w,h)=>{
  const leaf=(x,y,s,a,c)=>{
   g.fillStyle=c;g.beginPath();g.ellipse(x,y,s,.53*s,a,0,tau);g.fill()
  };
  const top=x=>(high?363:101)+21*sin(x*.016+variant)+14*sin(x*.034+variant*1.4)+15*sin(x*.007+variant);
  const H=high?113:399;
  for(let i=0;i<(high?860:3120);i++){
    let x=rand()*w,y=top(x)+rand()*H;
    leaf(x,y,4+rand()*13,rand()*pi,pick(['#163f23','#326724','#365d1e','#538124','#80a635','#4e7029','#294320']))
  }
  for(let i=0;i<(high?110:425);i++){
   let x=rand()*w,y=top(x)+rand()**1.4*H*.867,c=blooms[variant===1&&sin(x*.018)>.16?7+floor(rand()*2):floor(rand()*6)];
   for(let q=0;q<5;q++){
     let a=rand()*tau,p=x+24*cos(a)*rand(),v=y+sin(a)*24*rand(),size=3.7+rand()*5.9;
     for(let k=0;k<3;k++){
       a+=2.094;leaf(p+size*.687*cos(a),v+size*.687*sin(a),size,a,c)
     }
     leaf(p,v,1.784,.21,'#f6de9a')
   }
  }
 });
 const hedges=[0,1,2].map(i=>new T.MeshBasicMaterial({map:branch(i),alphaTest:.49,side:T.DoubleSide}));
 for(let j of [-1,1]){
  let start=j<0?7.55:18.01;
  for(let i=0;i<22;i++){
   let x=(start+2.573+i*5.145)*j,m=hedges[i%3],H=2.96+rand()*.49;
   box(0x365d28,x,1.05,-.318,5.22,2.045,.925);
   obj(square,snow,x,H/2,.223,5.38,H,1,0,m);
   obj(square,snow,x,H*.435,.375,5.301,H*.827,1,[-.178,0,0],hedges[(i+2)%3]);
   if(i<7)for(let p=0;p<14;p++){
     let a=x+(rand()-.5)*5.11,z=.229+rand()*.143,y=.57+rand()*1.778;
     obj(speck,pick([0x476e24,0x528337,0x214721]),a,y,z,.497,.595,.483);
     for(let j=0;j<4;j++)obj(speck,pick(petals),a+rand()*.194-.094,y+rand()*.247-.114,z+.202,.133,.089,.132,rand())
   }
   if(abs(x+39)>4.83)box(0x335c22,x,.186,4.301,5.16,.364,.536);
   for(let n=-2;n<=2;n++){let leaf=pick([0x50752d,0x72922f,0x386536]);if(abs(x+n*1.02+39)>2.99)obj(speck,leaf,x+n*1.02,.351,4.314,1.78,.465,.729)}
   ao(x,.002,.578,8.46,2.017);
  }
 }
 const overhang=new T.MeshBasicMaterial({map:branch(3,true),alphaTest:.46,side:T.DoubleSide});
 for(let j of [-1,1]){
  obj(square,snow,SX+j*2.979,4.772,.483,6.21,3.912,1,0,overhang);
  for(let i=0;i<36;i++){
   let a=SX+j*(5.925+rand()*.48),y=.32+rand()*3.02,z=.357+rand()*.176,kind=pick(petals);
   obj(speck,pick([0x5e8b22,0x447225,0x366a23]),a,y,z,.307,.333,.362);
   for(let n=0;n<5;n++)obj(speck,kind,a+rand()*.164-.082,y+rand()*.129-.065,z+.152,.105,.085,.082,rand())
  }
 }
 box(0x376125,SX,3.235,.152,12.264,.326,.46);
 for(let k=0;k<51;k++){
  let x=6.119+.2359*k,y=3.187+.079*sin(k*.479);obj(speck,k%3===0?0x536d1f:0x36521d,x,y,.397,.483,.368,.211);
 }
 for(let i=0;i<41;i++){
   let x=6.083+i*.299;obj(speck,pick([0x406422,0x345026,0x577821]),x,.173,.588,.567,.354,.497)
 }
 // Repeating engraved ring pavers, short white barriers and chains along the school.
 const pavers=surface(512,512,(g,w,h)=>{
  g.fillStyle='#d6c9b9';g.fillRect(0,0,w,h);
  for(let k=0;k<3100;k++){g.fillStyle=k%2?'#836f5840':'#f8f1dc74';g.fillRect(rand()*w,rand()*h,2,2)}
  g.strokeStyle='#a29280';g.lineWidth=2.1;
  for(let i=0;i<=4;i++)for(let j=0;j<=4;j++){
    let x=i*128,y=j*128;g.strokeRect(x,y,128,128);
    for(let r of [39,51]){g.beginPath();g.arc(x,y,r,0,tau);g.stroke()}
    g.beginPath();g.arc(x+64,y+64,38,0,tau);g.stroke();
  }
 });
 pavers.wrapS=pavers.wrapT=T.RepeatWrapping;pavers.repeat.set(108,2.02);
 plaque(pavers,0,.002,2.596,277.12,5.218,[-side,0,0]);
 box(0x909491,0,-.067,5.214,277.1,.145,.18);
 box(0x737a79,0,.014,2.617,9.467,.021,5.333);
 for(let j of [-1,1])for(let k=0;k<28;k++){
  let x=j*(5.234+2.141*k),z=4.83;
  if(x<=-36&&x>=-43)continue;
  cyl(snow,x,.378,z,.078,.747);cyl(pale,x,.108,z,.115,.203);cyl(snow,x,.684,z,.114,.061);ball(snow,x,.793,z,.18,.167,.179);
  if(k!==27&&!(x< -34&&x> -43))for(let i=0;i<8;i++){
    let pt=u=>[x+j*2.141*u,.602-.919*u*(1-u),z];pipe(0xd8d9ce,pt(i/8),pt((i+1)/8),.013)
  }
  no(x,z,.641,.644)
 }
 const sidewalkTrees=[-73,-63,-50,-22.79,-18,-12.01,21.51,29.83,38.55,48.32,57.55,70.36];
 for(let i=0;i<sidewalkTrees.length;i++){
  let x=sidewalkTrees[i];tree(x,4.294,6.68+rand()*2.431,2.753+rand()*.341,i);ao(x+1.252,.001,2.72,6.54,4.451)
 }
 // Main carriageway: striped central separator, a gap only at the illustrative crossing.
 const cross=-39,mid=12.27;
 tile(-.149,0,mid,352,14.385,'#5d6269',2.437);box(0x717579,0,-.333,mid,355,.325,14.383);
 tile(.007,0,21.594,302,4.447,'#adb0ae',.553);
 box(0xb9b7b1,0,-.051,19.436,292,.167,.237);
 const chevron=surface(512,167,(g,w,h)=>{
  g.fillStyle='#e5e2d5';g.fillRect(0,0,w,h);g.fillStyle='#ce524a';
  for(let i=-1;i<3;i++){g.beginPath();let x=i*256;g.moveTo(x,0);g.lineTo(x+127,0);g.lineTo(x-3,h);g.lineTo(x-131,h);g.fill()}
  for(let k=0;k<2333;k++){g.fillStyle=k%2?'#54474730':'#fff9cd42';g.fillRect(rand()*w,rand()*h,2,2)}
  g.fillStyle='#7f776c';g.fillRect(0,0,3,h);g.beginPath();g.arc(w/2,h/2,4.52,0,tau);g.fill()
 });
 const stripes=new T.MeshBasicMaterial({map:chevron});
 for(let j=-58;j<59;j++){
  let x=cross+2.22*j;
  if(abs(j)<2)continue;
  box(0xc8c7bc,x,.215,mid,2.217,.719,.393);
  for(let k of [-1,1])obj(square,snow,x,.209,mid+k*.206,2.207,.674,1,k<0?pi:0,stripes);
 }
 for(let x=-145;x<150;x+=6.144){
  if(abs(x-cross)<5.6)continue;
  for(let j of [-1,1])box(0xdbdcd4,x,-.137,mid+j*3.542,2.662,.007,.11)
 }
 for(let j of [-1,1]){
  box(0xe9e6d8,0,-.134,mid+j*6.576,288,.012,.083);
  box(0xf5f2e7,cross-j*3.322,-.132,mid+j*3.468,.284,.013,6.36)
 }
 for(let i=0;i<17;i++)box(0xe8e8de,cross,-.127,5.913+i*.802,3.383,.015,.443);
 for(let i=-6;i<=6;i++)for(let j of [-1,1]){
  let x=i*24.87+(j<0?13.034:-.95),z=mid+7.587*j;
  if(abs(x-cross)<5.805)continue;
  cyl(0x899598,x,4.529,z,.086,9.083);cyl(silver,x,.72,z,.136,1.431);
  pipe(0x899598,[x,9.025,z],[x,9.483,z-.377*j],.069);
  pipe(0x899598,[x,9.483,z-.377*j],[x,9.804,z-1.672*j],.067);
  box(edge,x,9.793,z-1.953*j,.281,.178,.87);box(0xe0e8e9,x,9.692,z-1.961*j,.233,.044,.74);
  no(x,z,.72,.747)
 }
 // Narrow adjacent storefronts are an illustration of the opposite side, not a business directory.
 for(let j of [-1,1]){
   const z=mid+j*7.273;
   box(0xd7c9ae,cross,.033,z,3.614,.057,.46);
   for(let n=-20;n<=20;n++)for(let a of [-1,1])cyl(0x9d8f79,cross+n*.079,.067,z+.067*a,.019,.009);
 }
 const shop=[['CÀ PHÊ','#2d564f'],['BÁNH MÌ','#aa442d'],['IN • PHOTO','#1e5498'],['CƠM TRƯA','#98482d'],['NƯỚC ÉP','#34705b'],['NHÀ SÁCH','#aa303c']];
 const shopMaps=shop.map(([s,c])=>new T.MeshBasicMaterial({map:surface(750,157,(g,w,h)=>{
   g.fillStyle=c;g.fillRect(0,0,w,h);print(g,s,375,80,94,'#faf2de',800,638)
 })}));
 for(let i=-15;i<=12;i++){
  let x=5.867*i,h=1+floor(rand()*4.4),c=pick([0xc7c8bb,0xf0dbaf,0x91b1ad,0xc8b9ac,0xd4d6d2]),a=(i+24)%6;
  box(c,x,1.732*h+1.504,30.18,5.81,3.464*h+3.008,12.51);
  box(0x3f5660,x,1.449,23.841,5.243,2.764,.311);box(0x27333e,x,1.413,23.641,.346,2.738,.156);
  for(let b of [-1,1]){
   box(silver,x+b*1.3,1.408,23.648,.095,2.708,.164);
   for(let n=0;n<h;n++)box(0x38536a,x+1.143*b,4.957+n*3.44,23.822,1.81,1.885,.241)
  }
  for(let n=0;n<h;n++){
   let y=3.775+3.44*n;box(0xe4e4d8,x,y,23.311,5.717,.173,1.845);
   box(0x829493,x,y+.607,22.507,5.46,.06,.06);
   for(let r=-5;r<=5;r++)box(0x606f74,x+r*.534,y+.345,22.512,.043,.631,.064)
  }
  obj(square,snow,x,3.054,22.169,5.504,1.196,1,pi,shopMaps[a]);
  for(let b=-5;b<=5;b++)box(b%2?0xf8eccf:[0x456552,0xc76246,0x316390][a%3],x+b*.491,2.333,21.901,.495,.058,1.927,[-.191,0,0]);
  if(i%3===0&&(x< -30||x>8))tree(x+1.384,20.284,6.994+rand()*3.58,2.935,i)
 }
 for(let i=-8;i<=8;i++){
   let x=15.671*i,h=24+rand()*30;box(0xbfc4c5,x,h/2,78,13.85,h,17);
   for(let y=2.89;y<h;y+=3.753)box(0x617889,x,y,69.462,12.57,1.996,.211)
 }
 for(let i=-9;i<=9;i++)if(i%3!==0){let x=i*4.968;passenger(x,21.552,rand()*.654+1.241,pick([0xdfcb9a,0x284e6a,0x854348,0xe5dddd]),0,i%2)}
 // Populate a short shaded student walkway without blocking the view of the bilingual sign.
 for(let [x,z,r,c,g] of [[21.99,2.18,side,0x276379,0],[22.75,2.734,side,0xe7dfcf,1],[-8.44,2.011,-side,0x343d5e,1],[-9.158,2.755,-side,0xb37862,0],[-19.051,2.38,side,0xe2e5e6,0],[-22.514,1.645,.19,0x5f7966,0],[33.572,2.591,side,0xf0e2d1,1]])passenger(x,z,r,c,0,g);
 bake();

 // The signal, crossing, timing and traffic are illustrative rather than surveyed.
 const lenses=[],walkers=[];
 function signal(x,z,dir){
   const c=0x394445;
   cyl(0x526167,x,2.662,z,.081,5.346);cyl(edge,x,.227,z,.147,.455);
   pipe(0x445563,[x,5.177,z],[x,5.76,z-dir*.692],.081);
   pipe(0x445563,[x,5.76,z-dir*.692],[x,5.76,z-dir*4.996],.081);
   no(x,z,.676,.673);
   for(let k of [0,1]){
    let X=x,Y=k?5.024:3.072,Z=z-dir*(k?4.505:.342);
    box(0x151e24,X,Y,Z,.301,1.442,.556);
    box(0xb5b7a4,X-.159*dir,Y,Z,.03,1.448,.564);
    box(0x172126,X-.187*dir,Y,Z,.038,1.395,.504);
    for(let j=0;j<3;j++){
     let y=Y+.443*(1-j);
     box(dark,X-.29*dir,y+.183,Z,.225,.031,.398);
     let m=new T.MeshBasicMaterial({color:0x15241f,toneMapped:false});
     let p=add(new T.CircleGeometry(.171,18),m);p.position.set(X-.216*dir,y,Z);p.rotation.y=-side*dir;
     lenses.push({m,j})
    }
   }
   const signColor=0x16458d;
   box(signColor,x,2.031,z-dir*.181,.081,.594,.585);
   let ink=surface(140,140,(g,w,h)=>{g.fillStyle='#124e99';g.fillRect(0,0,w,h);g.fillStyle='white';g.beginPath();g.moveTo(70,9);g.lineTo(133,119);g.lineTo(8,119);g.fill();g.fillStyle='#283948';g.beginPath();g.arc(74,49,7.8,0,tau);g.fill();g.strokeStyle='#283948';g.lineWidth=6;for(let [a,b,c,d]of [[73,55,66,79],[66,79,51,98],[66,79,80,99],[70,63,49,76],[70,63,86,76]]){g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()}for(let i=0;i<5;i++)g.fillRect(33+i*16,104,10,4)});
   plaque(ink,x-dir*.051,2.031,z-dir*.181,.551,.556,-side*dir)
 }
 signal(cross+2.911,4.851,-1);signal(cross-2.911,19.914,1);
 const streetName=surface(958,279,(g,w,h)=>{
  g.fillStyle='#164e90';g.fillRect(0,0,w,h);g.strokeStyle='#f6f5ed';g.lineWidth=9;g.strokeRect(12,12,w-24,h-24);
  print(g,'ĐƯỜNG',w/2,72,62,'white');print(g,'NGUYỄN HỮU THỌ',w/2,180,94,'white',740,899)
 });
 cyl(0x93a4a9,-40.989,1.663,4.707,.049,3.334);
 box(0x154b89,-40.989,3.289,4.707,2.223,.634,.091);
 for(let j of [-1,1])plaque(streetName,-40.989,3.289,4.707+j*.055,2.207,.625,j===1?0:pi);
 no(-40.989,4.707,.75,.76);
 bake();
 const visual=roadFleet(T,scene);
 function lane(z,dir,count,space,front,mode,offset){
   let speed=count*space/30.5;
   for(let n=0;n<count;n++){
    let isBus=mode==='cars'&&n===offset;
    rig={frame:new T.Matrix4().makeRotationY(dir>0?0:pi),dir,n,space,front:cross-dir*front,v:speed,loop:count*space,x:0};
    rig.z=z+(mode==='bikes'?(rand()-.5)*.256:0);
    rig.frame.setPosition(0,-.143,rig.z);
    lanes.push(rig);
    rig.draw=visual.add(isBus?'bus':mode==='cars'?'car':'scooter',n*11+round(z*19),rig)
   }
   rig=null
 }
 // TDTU-side traffic heads toward Nguyễn Văn Linh (left when viewed from the opposite pavement).
 lane(6.522,-1,23,10.608,5.12,'bikes');lane(7.871,-1,22,11.427,5.69,'bikes');
 lane(10.335,-1,17,17.199,9.182,'cars',0);
 lane(14.239,1,17,16.968,6.56,'cars',5);
 lane(16.793,1,21,11.894,5.624,'bikes');lane(18.157,1,22,11.266,5.107,'bikes');
 bake();visual.bake();
 // Two people cross during the red phase. A group is used here so the animation is independent of overlays.
 for(let i=0;i<2;i++){
  let s=scene.children.length;reader(0,.023,0,0,i?0x71a8c4:0xf3dcad,0xe1ac86,0x292026,false,i===0);
  walkers.push(section('Người đi bộ '+(i+1),s))
 }
 function animate(t=0){
  let u=((t%40)+40)%40;
  let dist=u<13?u-14.5:u<16?-((16-u)**2)/6:u<22.5?0:u<25.5?(u-22.5)**2/6:u-24;
  let stage=u<13||u>=22.5?2:u<16?1:0;
  for(let {m,j}of lenses)m.color.setHex(j===stage?[0xff342f,0xffb43b,0x2cf284][j]:[0x572326,0x4b401d,0x144435][j]);
  for(let a of lanes){
    const d0=a.n*a.space-a.v*(dist+floor(t/40)*30.5);
    const wrapped=((d0+a.loop*.5)%a.loop+a.loop)%a.loop-a.loop*.5;
    // Keep the queued vehicles paused at the stop line, but let cars outside the
    // junction continue. Blend over a long approach to preserve vehicle spacing.
    const w=max(0,min(1,(abs(wrapped)-31)/82)),far=w*w*(3-2*w);
    const clear=u>13?2.5*sin(pi*(u-13)/27)**2:0;
    const d=wrapped-a.v*far*clear;
    a.x=a.front-a.dir*d;
    const approach=abs(d)<39;
    Object.assign(a.draw,{x:a.x,y:-.142,z:a.z,yaw:a.dir>0?pi/2:-pi/2,
     spin:-d0+a.v*far*clear,brake:stage!==2&&approach});
  }
  visual.step();
  for(let {arr,slots} of mobile){
    let b=arr.array;
    for(let i=0;i<slots.length;i++){let s=slots[i];b[s[1]]=s[2]+s[0].x}
    arr.needsUpdate=true
  }
  for(let i=0;i<walkers.length;i++){
   let w=walkers[i],q=max(0,min(1,(u-16.12-i*.236)/5.822)),side=i?1:-1;
   w.position.set(cross+.65*side,(q>.03&&q<.965?-.14:0)+.032*abs(sin(48*q)),mid+side*(7.927-q*15.854));
   w.rotation.y=i?0:pi;w.visible=u>9&&u<29;
   if(!w.visible)continue;
   if(!w.legs){
    w.legs=[];
    for(let mesh of w.children)if(mesh.isInstancedMesh)for(let v=0;v<mesh.count;v++){
     let m=new T.Matrix4();mesh.getMatrixAt(v,m);let a=m.elements;
     if(a[13]>.044&&a[13]<.831&&abs(a[12])>.038&&abs(a[12])<.185)w.legs.push([mesh,v,m,a[12]>0?1:-1])
    }
   }
   for(let [mesh,k,m,f] of w.legs){
    let a=f*.358*sin(q*18*pi);
    let M=new T.Matrix4().makeTranslation(0,.906,0).multiply(new T.Matrix4().makeRotationX(a)).multiply(new T.Matrix4().makeTranslation(0,-.906,0)).multiply(m);
    mesh.setMatrixAt(k,M);mesh.instanceMatrix.needsUpdate=true
   }
  }
 }
 animate(0);

 const shots=[];
 function shot(time,position,target,title,caption,cut=false){shots.push({time,position,target,title,caption,cut})}
 shot(0,[-24.465,8.24,20.23],[4.677,6.846,-16.36],'Nguyễn Hữu Thọ','Từ bên kia đường, sau hàng hoa giấy là mặt kính cong của tòa nhà A, Đại học Tôn Đức Thắng.');
 shot(4.94,[-14.503,3.482,20.469],[8.267,5.629,-13.087],'Hai chiều xe','Những khối bê tông sơn chéo đỏ trắng ngăn hai chiều xe.');
 shot(8.44,[-6.645,1.737,20.384],[6.342,3.337,-4.214],'Số 19 Nguyễn Hữu Thọ','Nhìn từ vỉa hè đối diện, tấm biển trắng mang tên trường nằm bên phải lối vào.');
 shot(11.4,[.452,1.771,20.338],[2.1,2.784,.19],'Xe buýt qua cổng trường','Sinh viên tới trường bằng xe buýt, xe máy và cả đi bộ. Chuyến xe trong cảnh chỉ để minh họa.');
 shot(12.04,[-25.271,1.692,2.773],[-37.128,2.394,8.473],'Một nhịp đèn · Minh họa','Góc qua đường này được dựng để minh họa giao thông, không xác định vị trí đèn thật.',true);
 shot(15.28,[-28.297,1.692,2.787],[-37.39,2.076,8.927],'Đèn vàng','Dòng xe phía trước vạch sang đường chậm lại.');
 shot(18.523,[-30.405,1.657,2.442],[-39.313,1.497,9.354],'Đèn đỏ','Khi xe đã dừng, người đi bộ sang đường qua khoảng mở giữa hai dải phân cách.');
 shot(22.097,[-31.061,1.743,2.473],[-38.217,1.814,8.743],'Bên vỉa hè','Dọc hàng hoa là lối đi lát gạch hoa văn tròn và những cọc trắng nối bằng dây xích.');
 shot(25.69,[-31.804,1.737,2.57],[-36.733,2.033,9.167],'Đèn xanh','Phía trường, xe máy và xe buýt tiếp tục đi về hướng Nguyễn Văn Linh.');
 shot(26.33,[19.769,1.757,3.979],[11.589,1.686,.366],'Hàng rào hoa giấy','Trường chọn hoa giấy làm hàng rào trên các con đường tiếp giáp khuôn viên.',true);
 shot(29.25,[16.772,1.723,4.082],[9.953,1.761,.32],'Bảng tên hai thứ tiếng','Chữ tiếng Việt màu đỏ, tiếng Anh màu xanh trên nền trắng. Dưới chân bảng là hàng cây thấp.');
 shot(32.314,[10.218,1.698,4.119],[4.967,1.682,-.467],'Sát cổng trường','Hàng rào hoa dừng lại ở lối vào. Qua cổng xếp, có thể nhìn thấy những hàng cau.');
 shot(35.213,[5.106,1.719,3.908],[2.365,3.238,-5.362],'Nhìn qua cổng','Hai cánh nhà học tỏa sang hai bên khối sảnh chính.');
 shot(38.72,[2.367,1.745,3.021],[4.56,11.25,-29.43],'Đại học Tôn Đức Thắng','Qua hàng cây là dòng chữ vàng phía trên sảnh kính cong của nhà A.');
 let spots=[2,5,9,13].map(i=>{let{position,target,title,caption}=shots[i];return {position,target,title,caption}});
 spots[1].title='Đèn tín hiệu · Minh họa';spots[1].caption='Quan sát xe dừng, người đi bộ sang đường rồi dòng xe chuyển bánh. Vị trí và chu kỳ đèn chỉ để minh họa.';
 function allow(x,z){
   if(x< -49.57||x>38.98||!((z>.966&&z<4.145)||(z>19.718&&z<21.917)))return false;
   return !blocked.some(([a,b,c,d])=>x>a&&x<c&&z>b&&z<d)
 }
 const source=[
  {title:'TDTU · Hàng rào hoa giấy, hè đường và dải phân cách trước trường',url:'https://tdtu.edu.vn/tin-tuc/2018-03/hoa-giay-ben-san-truong'},
  {title:'TDTU · Hình ảnh bảng tên tại cổng trường',url:'https://icss2023.tdtu.edu.vn/'},
  {title:'TDTU · Địa chỉ và phương tiện đến trường',url:'https://international.tdtu.edu.vn/ho-tro/di-chuyen'},
  {title:'TDTU · Mặt tiền tòa nhà A',url:'https://www.tdtu.edu.vn/en/news/ton-duc-thang-university-continues-be-ranked-114th-world-sustainable-development'},
  {title:'Thanh Niên · Ảnh lối vào, cổng xếp và sảnh chính',url:'https://thanhnien.vn/truong-dh-ton-duc-thang-chi-10-14-tu-hoc-phi-cho-cong-bo-quoc-te-1851513054.htm'},
  {title:'Người Lao Động · Trục Nguyễn Hữu Thọ nhìn từ trên cao',url:'https://tuoitre.vn/nld/duong-nguyen-huu-tho-dai-lo-huyet-mach-phia-nam-thanh-pho-ho-chi-minh-196241018191227963.htm'}
 ];
 return{id:'nguyenhuutho',title:'Đường Nguyễn Hữu Thọ',subtitle:'Số 19 · Vỉa hè trước Đại học Tôn Đức Thắng',scene,shots,spots,trafficStats:visual.stats,spawn:spots[0],bounds:{min:[-50,0],max:[40,22]},allow,animate,source,note:'Mô hình mặt tiền theo ảnh TDTU và ảnh báo chí. Khoảng cách, mặt cắt đường, vị trí đèn, vạch qua đường, biển phụ, cửa hàng và luồng xe đều là minh họa, không phải bản đồ giao thông. Dùng các điểm nhìn để đổi bên vỉa hè.'}
}
