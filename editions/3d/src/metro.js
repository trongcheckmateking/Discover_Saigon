// Ba Son, three separate illustrations based on public sources. No external imagery or data.
export function build(api){
 const T=api.T,scene=new T.Scene(),{PI:pi,sin,cos,abs,atan2,hypot,min,max,sqrt,round,floor}=Math,tau=pi*2,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
 let seed=720163;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),pick=a=>a[floor(rand()*a.length)];
 const chalk=0xf9f7f1,snow=0xfdfdfc,al=0xb3c2c9,edge=0x44505b,dark=0x17252c,coal=0x26313c,orange=0xf96027,streak=0xff771b,sprout=0x74ba3c,deep=0x0c5477,ink=0x1b2e34,soil=0x70503d,bronze=0x87613c,warm=0xfff4d9;
 scene.name='Metro 1 · Ga Ba Son';scene.background=new T.Color(0xc6e4f4);scene.fog=new T.FogExp2(0xc7e4f3,.00425);
 const hemi=new T.HemisphereLight(0xe9f6ff,0xfff0df,1.89);scene.add(hemi);
 const sun=new T.DirectionalLight(0xfff1d4,1.77);sun.position.set(43,75,52);scene.add(sun);
 const bounce=new T.DirectionalLight(0xe1efff,.65);bounce.position.set(-40,26,-34);scene.add(bounce);
 const batch=new Map(),dummy=new T.Object3D(),cube=new T.BoxGeometry(),pole=new T.CylinderGeometry(.5,.5,1,8),circle=new T.CylinderGeometry(.5,.5,1,32),sph=new T.IcosahedronGeometry(.5,1),speck=new T.IcosahedronGeometry(.5,0),
 bright=new T.MeshBasicMaterial(),solid=new T.MeshLambertMaterial(),
 railglass=new T.MeshBasicMaterial({color:0x69c1cd,transparent:true,opacity:.24,side:T.DoubleSide,depthWrite:false}),
 shadow=new T.MeshBasicMaterial({color:0x3e4939,transparent:true,opacity:.20,depthWrite:false,side:T.DoubleSide}),
 whiteglass=new T.MeshBasicMaterial({color:0x9ed9ee,transparent:true,opacity:.10,side:T.DoubleSide,depthWrite:false});
 const axY=V(0,1,0),aux=V(),col=new T.Color();
 const add=(g,m)=>{let a=new T.Mesh(g,m);scene.add(a);return a};
 function obj(geo,c,x,y,z,w,h,d,r=0,m=solid){
  if(w<=0||h<=0||d<=0)return;
  let k=geo.uuid+'-'+m.uuid;if(!batch.has(k))batch.set(k,{geo,m,mat:[],colors:[]});let b=batch.get(k);
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d);
  if(typeof r==='number')dummy.rotation.set(0,r,0);else if(r.isQuaternion)dummy.quaternion.copy(r);else dummy.rotation.set(...r);
  dummy.updateMatrix();b.mat.push(dummy.matrix.clone());b.colors.push(c)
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
  for(const{geo,m,mat,colors}of batch.values()){
   let a=new T.InstancedMesh(geo,m,mat.length);
   for(let i=0;i<mat.length;i++){a.setMatrixAt(i,mat[i]);a.setColorAt(i,col.set(colors[i]))}
   a.instanceMatrix.needsUpdate=true;a.instanceColor.needsUpdate=true;a.computeBoundingSphere();scene.add(a)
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
 const gateStart=scene.children.length;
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
   for(let u=0;u<6;u++){
    let X=b+(rand()-.5)*r*.73,Z=d+(rand()-.5)*r*.73,Y=y+rand()*r*.32,
     f=pick([0x416e3e,0x32633a,0x456f34,0x4f7b32,0x6d8b3f,0x5b863e]),L=.29+.68*rand();
    obj(speck,f,X,Y,Z,r*(.58+L*.65),r*(.31+.37*L),r*(.62+.64*L),[rand()*.34,rand()*pi,rand()*.22])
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
 const backlit=new T.MeshBasicMaterial({color:0xfffffa,toneMapped:false});
 function spot(x,y,z){cyl(0xb1babf,x,y,z,.142,.045,1);cyl(0xfffef4,x,y-.03,z,.119,.023,1,bright)}
 function tactile(x,z,n,rot=0,c=yellow,dots=false){
  let dx=sin(rot),dz=cos(rot);
  box(c,x,.015,z,.34,.021,n,rot,bright);
  const s=c===yellow?0xcf9b38:0x4b555e;
  for(let a=-2;a<3;a++)if(dots){for(let k=-.125;k<.15;k+=.0625)cyl(s,x+a*.063*dz+k*dx,.03,z-a*.063*dx+k*dz,.017,.009)}
  else box(s,x+a*.067*dz,.028,z-a*.067*dx,.015,.008,n,rot,bright);
  for(let k=-n/2+.32;k<n/2;k+=.32)box(s,x+k*dx,.027,z+k*dz,.342,.005,.008,rot,bright)
 }
 const stops=['Bến Thành','Nhà hát Thành phố','Ba Son','Công viên Văn Thánh','Tân Cảng','Thảo Điền','An Phú','Rạch Chiếc','Phước Long','Bình Thái','Thủ Đức','Khu Công nghệ cao','Đại học Quốc gia','Bến xe Suối Tiên'];
 const route=surface(1920,690,(g,w,h)=>{
  g.fillStyle='#fafafa';g.fillRect(0,0,w,h);
  print(g,'1   đi Bến Thành',52,87,66,'#283551',600,704,'left');print(g,'đi Bến xe Suối Tiên   2',1856,87,66,'#283551',600,757,'right');print(g,'L1',939,88,66,blueInk,700);
  g.fillStyle=blueInk;g.fillRect(84,540,w-246,18);
  stops.forEach((s,i)=>{let x=77+i*128,c=i===2?'#b92144':blueInk;
   g.save();g.translate(x-18,465);g.rotate(-.831);print(g,s,0,0,32,c,600,346,'left');g.restore();
   g.fillStyle=c;g.beginPath();g.arc(x,550,43,0,tau);g.fill();print(g,('0'+(i+1)).slice(-2),x,552,39,'white')
  })
 });
 const station=surface(1440,300,(g,w,h)=>{
  g.fillStyle=blueInk;g.fillRect(0,0,w,h);g.fillStyle='#3576c4';g.fillRect(0,162,w,12);
  print(g,'L1  03',510,68,50,'#fff');print(g,'Ba Son',800,63,86,'white');print(g,'Ba Son',800,129,38,'#fff');
  print(g,'L1 02    Nhà hát Thành phố',35,219,42,'#fff',700,595,'left');print(g,'Opera House',172,271,27,'#fff',500,460,'left');
  print(g,'L1 04    Công viên Văn Thánh',837,219,42,'#fff',700,585,'left');print(g,'Van Thanh Park',975,271,27,'#fff',500,442,'left')
 });

 // Lối 2. The sunken flight is a visual terminus, not a connection to the other sets.
 const front=1.45,back=-10.31;
 tile(0,4.65,31.44,20.62,59.96,'#aeb1af',.5);
 tile(0,8.42,-14.28,13.48,31.49,'#a9aead',.5);
 tile(0,-3.65,-14.28,3.94,31.49,'#a9aead',.5);
 box(0x7d877f,0,-3.695,0,220,.106,211);

 tile(-.001,0,-24,3.39,27.36,'#a2aaa6',.5);
 box(0xa4aaa9,0,-.08,-10.5,3.82,.17,.39);
 box(dark,0,-3.3,-4.1,4,.11,12.7);
 for(let i=0;i<20;i++){
  box(0x9a9d9f,0,-.16*(i+1)-.08,1.28-.32*i,3.37,.167,.323);
  box(edge,0,-.16*(i+1)+.006,1.142-.32*i,3.37,.014,.035)
 }
 box(0x757d86,0,-1.77,-8.72,3.62,3.56,3.4);
 box(0x798184,0,-1.44,-6.94,3.22,3.13,.03);
 box(0x2b3b47,0,-2.101,-6.87,3.145,1.93,.039);
 box(0xced5d5,0,-.468,-6.847,3.269,1.253,.076);
 box(0xf7f4dc,0,-1.139,-6.724,2.931,.079,.108,0,bright);
 for(let j of [-1,1])box(0xc1cace,1.212*j,-2.095,-6.776,.079,1.979,.061);
 plaque(route,0,-.481,-6.782,2.721,.945);
 for(let j of [-1,1])for(let k=0;k<4;k++){
  let z=.372-1.255*k,y=.897-.628*k;
  pipe(silver,[j*1.474,y-.564,z],[j*1.635,y-.564,z],.017)
 }
 const roof=z=>3.63-.102*(-z)-.0059*z*z;
 for(let j of [-1,1]){
  const x=j*1.72;
  box(0xa5a9a7,x,-1.54,-4.52,.37,3.52,12.02);
  box(0x858b8e,x,.187,-3.84,.407,.383,13.44);box(silver,x,.393,-3.84,.439,.048,13.49);
  box(coal,x,.188,2.9,.249,.105,.021);box(0xffecac,x,.189,2.913,.199,.065,.009,0,bright);
  for(let z=2.74;z>0;z-=1.32)cyl(silver,x,.686,z,.025,.539);
  pipe(silver,[x,.93,2.74],[x,.93,-.41],.037);
  pipe(silver,[j*1.48,.94,2.69],[j*1.48,.94,1.49],.032);
  for(let k of [.94,.68])pipe(silver,[j*1.48,k,1.49],[j*1.48,k-3.21,-4.93],.032);
  for(let i=0;i<=7;i++){
    let z=.49-i*1.48,y=roof(z)-.12;
    pipe(i%2?0xbecbd0:0xcfd6d7,[x,.4,z-.31],[x,y,z],.075);
    if(i<7){
     let m=roof(z-1.48)-.24;
     box(snow,x,(m+.387)/2,z-.897,.021,m-.388,1.49,0,whiteglass);
     box(snow,x,1.114,z-.897,.034,.163,1.49,0,railglass);
     pipe(0x859195,[x,.465,z-.31],[x,.465,z-1.79],.024)
    }
    box(0xbfcacf,0,y-.04,z,3.96,.19,.177);
  }
  for(let i=0;i<14;i++){
   let z=.97-i*.812,y=roof(z),end=roof(z-.812),m=(y+end)/2,b=-atan2(y-end,.812);
   box(0x7a8084,0,m,z-.406,4.31,.112,.827,[b,0,0]);
   box(0x606569,j*2.151,m,z-.406,.069,.206,.829,[b,0,0]);
   box(0xffdfa5,j*1.944,m-.067,z-.406,.077,.026,.826,[b,0,0],bright)
  }
  if(j===1)for(let i=0;i<7;i++)spot(0,roof(.5-1.48*i)-.258,.5-1.48*i)
 }
 box(0xd5d9d9,0,3.30,.478,3.64,.175,.212);
 box(0xffffff,0,2.716,.276,3.376,.754,.172);
 let way=surface(1024,196,(g,w,h)=>{
  g.fillStyle=blueInk;g.fillRect(0,0,w,h);g.fillStyle='white';g.fillRect(28,39,97,119);g.fillRect(899,48,87,94);
  print(g,'L1',76,69,41,blueInk);print(g,'03',76,127,42,blueInk);print(g,'2',943,102,76,blueInk);
  print(g,'Ba Son',515,66,90,'white');print(g,'Ba Son',515,147,50,'white',500)
 });
 plaque(way,0,2.716,.374,2.788,.547);
 box(0x767f83,0,4.15,.274,.195,1.1,.18);box(0xf7f9f7,0,4.46,.274,1.40,1.25,.19);
 const metroType=surface(400,360,(g,w,h)=>{
  g.fillStyle='#faf9f6';g.fillRect(0,0,w,h);
  g.lineJoin='round';g.lineCap='round';g.lineWidth=26;g.strokeStyle='#133671';
  g.beginPath();g.moveTo(52,227);g.quadraticCurveTo(64,144,101,128);g.lineTo(200,211);g.lineTo(293,113);g.quadraticCurveTo(327,139,347,227);g.stroke();
  g.strokeStyle='#b73330';g.lineWidth=19;g.beginPath();g.moveTo(139,101);g.quadraticCurveTo(203,58,265,98);g.stroke();
  print(g,'HCMC METRO',200,295,47,'#172d63',700,353)
 });plaque(metroType,0,4.46,.374,1.384,1.226);
 // Ribbed pavement and the Ba Son entrance information totem.
 for(let i=-4;i<=4;i++)tactile(i*.32,1.717,.34,0,yellow,true);
 tactile(0,3.12,2.43,0,0x737579);tactile(1.52,4.406,3.37,side,0x737579);tactile(3.11,-4.25,17.65,0,0x737579);
 tactile(-2.41,5.75,6.5,side,0x737579);
 tactile(.812,5.09,1.53,0,0x737579);
 box(0x455063,-3.25,1.134,3.31,.918,2.269,.184);
 box(blue,-3.25,1.338,3.31,.947,1.924,.195);
 box(snow,-3.25,1.159,3.42,.829,1.44,.024);
 box(0x81898d,-3.25,2.374,3.293,1.321,.089,.715);
 letters('GA BA SON',-3.25,2.096,3.43,.798,.113);
 plaque(route,-3.25,1.593,3.441,.8,.285);
 for(let i=0;i<10;i++)box(i%3===0?0xbecde1:0x687482,-3.25,1.32-.075*i,3.445,.592+rand()*.115,.019,.009);
 no(-3.25,3.31,1.4,.84);ao(-3.31,.007,3.2,1.92,1.82);
 // Approach viaduct alongside Tôn Đức Thắng, background towers and shaded sidewalk.
 box(0x737d82,-15,-.248,0,18.69,.353,168);
 box(0x8c969b,-5.55,-.045,0,.302,.179,133);
 box(0x949da0,-13.13,7.415,0,11.91,.763,174);
 for(let j of [-1,1]){
  box(0x838c91,-13.13+j*3.44,6.766,0,3.598,.996,174);
  box(0x989f9e,-13.13+j*5.91,8.137,0,.204,.77,174);
  box(silver,-13.13+j*5.91,8.849,0,.09,.085,174);
 }
 for(let i=-10;i<=10;i++){box(chalk,-9.58,-.064,6*i,.115,.013,3);box(silver,-7.22,8.67,6*i,.075,.48,.07)}
 for(let z=-62;z<81;z+=23.3){
  cyl(0xa6a79f,-13.13,3.409,z,1.104,6.83,1);
  for(let r of [-1,1])pipe(0x919995,[-13.13,4.39,z],[-13.13+r*2.85,6.81,z],.766);
  box(0x485b68,-13.19,-.061,z,2.83,.018,1.51)
 }
 for(let i=0;i<8;i++){
  let x=-7.9-(i%2)*3.72,z=-28+i*7.33,paint=pick([0x575f6a,0x28598b,0xe8e4df,0x912d28]);
  box(paint,x,.59,z,1.83,.731,4.01);box(0x345365,x,1.113,z,1.723,.64,2.66);box(paint,x,1.445,z,1.777,.074,2.643);
  for(let r of [-1,1]){box(0xffd9a7,x+.69*r,.602,z+2.014,.373,.147,.035,0,bright);for(let u of [-1,1])pipe(0x212a33,[x+r*.76,.303,z+1.27*u],[x+r*.95,.303,z+1.27*u],.324)}
 }
 for(let k=-3;k<4;k++){
   let z=k*5.6;
   box(0xd9dbd8,-26.41,1.27,z,4.17,2.581,5.54);
   box(0x325263,-24.29,1.54,z,.066,2.655,5.184);
   box(pick([0xeaebec,0x97453b,0x294465]),-24.19,3.23,z,.293,.894,5.48);
   for(let k=-2;k<3;k++)box(0xb0b4b7,-24.14,1.335,z+k,.198,2.665,.09)
 }
 for(let i=0;i<6;i++)tree(-4.83,-21.33+i*8.544,7.95+rand()*2,2.66,i);
 for(let i=0;i<9;i++)tree(6.82,-31.98+i*5.857,7+rand()*2,3.15,i+9);
 for(let i=0;i<6;i++){
  let x=-6.349+rand()*.28,z=-15.8+i*3.684;
  let col=pick([0x314674,0xc24338,0x243343,0xdce2e2]);
  for(let j of [-1,1])pipe(0x1a2025,[x-.079,.229,z+.538*j],[x+.079,.229,z+.538*j],.245);
  box(col,x,.461,z,.422,.262,1.274);
  box(0x333b40,x,.642,z-.18,.396,.139,.917);
  box(col,x,.695,z+.493,.401,.455,.299,[.065,0,0]);
  pipe(0x3c4651,[x-.29,.952,z+.498],[x+.29,.952,z+.498],.029);
  box(warm,x,.768,z+.659,.238,.131,.038,0,bright);
  let u=pick([0x5a7793,0x884848,0xdee4df]);
  ball(u,x,1.027,z-.077,.486,.766,.415);
  ball(0xeaba97,x,1.485,z+.011,.222,.276,.236);ball(col,x,1.557,z,.305,.224,.319);
  for(let j of [-1,1]){
   pipe(u,[x+.19*j,1.214,z-.044],[x+.25*j,.975,z+.497],.064);
   pipe(dark,[x+.128*j,.748,z-.131],[x+.207*j,.632,z+.214],.08);
   pipe(dark,[x+.207*j,.632,z+.214],[x+.222*j,.309,z+.227],.067)
  }
 }
 for(let i=0;i<86;i++){
  let x=-4.84+rand()*.75,z=-15+rand()*17.12;
  for(let j=0;j<4;j++)obj(speck,pick([0x2d643e,0x4e783f,0x3a6331]),x,.29,z,.13,.72,.18,[rand()*1.15-.48,rand(),rand()*1.33-.7])
 }
 box(0x6a8575,7.13,1.542,0,.18,3.08,106);
 for(let i=-9;i<9;i++)box(0x567469,6.98,1.544,3.8*i,.133,3.19,.158);
 const tower=(x,z,w,h,d)=>{
  let b=0;
  box(0x4e6476,x,h/2,z,w,h,d);
  for(let y=0;y<h;y+=3.316){
   box(0x283949,x,y,z,w+.26,.446,d+.29);
   for(let j=0;j<15;j++)windowFace([x-w/2+w*j/15,z+d/2+.03],[x-w/2+w*(j+1)/15,z+d/2+.03],y+.21,y+3.107,b++)
  }
 };
 tower(-14,-102,26,87,31);tower(-48,-45,17,34,19);tower(37,-62,21,49,23);tower(-38,20,14,38,14);tower(-34,-12,14,27,35);glaze();
 passenger(.91,2.46,-.23,0x194581);passenger(4.32,-3.58,pi-.21,0xf8e5dd,0,1);passenger(-2.52,-4.8,.23,0xb56846);
 ao(-1.27,.009,-4.23,7.31,16.31);ao(1.57,.004,-3.35,4.55,16.11);no(0,-3.84,4.37,14.18);
 const gate=section('Tôn Đức Thắng · Lối 2',gateStart),hallStart=scene.children.length;

 // B1. Dark-backed ribbon ceiling, ribbed pillars and light gray lateral bays.
 const wall=0x626872,grout=0x80848c;
 for(let j of [-1,1]){
  tile(.001,j*6.148,0,8.72,62,'#dad7cd',.58);
  box(j===1?0x41464b:0xe2e3df,j*10.45,2.104,0,.24,4.23,62);
  box(0xe2e3e2,j*7.093,3.839,0,6.85,.138,62);
  box(0xe1e4e6,j*3.677,4.107,0,.12,.685,62);
  for(let k=-11;k<=11;k++){
   let z=2.7*k;
   box(0x26323b,j*6.91,3.76,z,5.17,.031,.175);
   box(0xeaf7ff,j*6.91,3.73,z,4.53,.036,.057,0,bright);
   box(0xb1b3b0,j*7.13,3.769,z+1.35,6.682,.009,.015);
   box(j===1?0x56585a:0xbebfc5,j*10.314,1.89,z,.021,3.77,.012)
  }
  for(let z=-26;z<=29;z+=7.9){
   let x=j*2.978;
   box(wall,x,2.05,z,1.007,4.12,1.04);
   box(0xa6acaf,x,.063,z,1.056,.13,1.089);
   for(let i=-7;i<=7;i++){
    box(0x89909a,x+i*.064,2.061,z+.519,.018,3.99,.02);box(0x8b9199,x+j*.512,2.061,z+i*.066,.021,3.99,.021);
   }
   no(x,z,1.565,1.65,1);ao(x,.012,z,3.59,3.15)
  }
 }
 tile(.001,0,14.5,3.58,33,'#dad7cd',.58);tile(.001,0,-22,3.58,18,'#dad7cd',.58);
 box(0x283441,0,4.552,0,7.9,.29,62);
 for(let j of [-1,1]){
  box(pale,0,2.22,j*30.65,21,4.54,.3);
  for(let z=-24;z<=27;z+=6.03)spot(2.029*j,4.184,z)
 }
 // Each thin white fin follows a sine-wave profile. Vary its phase across the bay.
 for(let i=0;i<20;i++){
  let x=-3.46+i*.365;
  let level=z=>4.056+.18*sin(z*1.07+i*.102)+.081*sin(z*.71-i*.284);
  for(let k=0;k<104;k++){
   let z=.59*k-30.75,a=level(z),b=level(z+.59);
   box(i%4===0?0xc6d3e0:0xebf1f5,x,(a+b)/2,z+.295,.068,.165,hypot(b-a,.59)+.016,[-atan2(b-a,.59),0,0])
  }
 }
 // Recessed stairs have a continuous underside and bear on both the concourse
 // and a lower plinth. The far extension remains closed in this model.
 const downStart=-1.994,downEnd=-8.797,yTop=.006,yBottom=-3.635;
 const downSpan=downStart-downEnd,downRise=yTop-yBottom;
 box(0x67737c,0,(yTop+yBottom)*.5-.428,(downStart+downEnd)*.5,3.68,.649,hypot(downSpan,downRise)+.21,[-atan2(downRise,downSpan),0,0]);
 box(0x909999,0,-.161,downStart+.13,3.658,.335,.51);
 for(let k=0;k<22;k++)box(0x818b92,0,-.23-k*.166,-2.151-k*.309,3.617,.171,.319);
 box(0x63717a,0,-3.823,-8.282,4.17,.24,11.9);
 box(0x72818b,0,-3.689,-9.37,3.61,.114,1.42);
  box(0x767d84,0,-1.855,-12.937,3.682,3.718,.186);
 box(0xa7b1b5,0,-.15,-12.8,3.661,.357,.291);
 box(0xd7d9d6,0,-1.8,-11.442,3.574,2.487,.127);plaque(route,0,-1.304,-11.373,2.637,.969);
 for(let z of [-11.391,-11.072])box(0x9ca1a3,0,-1.488,z,3.64,.02,.116);
 for(let i=0;i<22;i++)box(0x50585e,0,-.142-.166*i,-2.284-i*.309,3.542,.012,.044);
 for(let j of [-1,1])for(let k of [0,1,2,3,4]){
   pipe(silver,[j*1.675,.928-.793*k,-2.02-1.462*k],[j*1.675,-.174-.793*k,-2.02-1.462*k],.024)
 }
 for(let j of [-1,1]){
  box(0x687079,j*1.789,-1.79,-7.5,.061,3.59,11);
  for(let z=-12.89;z< -2;z+=1.206)cyl(0x939ea6,1.811*j,.539,z,.039,1.078);
  for(let h of [.161,1.047])pipe(silver,[j*1.808,h,-12.915],[j*1.808,h,-1.998],.045);
  box(0xadd1d6,j*1.809,.597,-7.473,.024,.91,10.927);
  for(let h of [.69,.93])pipe(silver,[j*1.675,h,-2.02],[j*1.675,h-3.644,-8.723],.036)
 }
 no(0,-7.47,4.23,11.71,1);
 const hanging=(x,z,width,texture,y=2.944,h=.552)=>{
  for(let j of [-1,1])box(edge,x+j*width*.379,y+.74,z,.047,1.157,.045);
  box(0x243345,x,y,z,width+.067,h+.071,.147);plaque(texture,x,y,z+.078,width,h);plaque(texture,x,y,z-.078,width,h,pi)
 };
 const platforms=surface(1584,155,(g,w,h)=>{
  g.fillStyle=blueInk;g.fillRect(0,0,w,h);
  print(g,'1',80,79,109,'white');print(g,'đi Bến Thành',165,54,63,'white',600,496,'left');print(g,'for Ben Thanh',165,117,36,'white',400,430,'left');
  print(g,'đi Bến xe Suối Tiên',1410,54,63,'white',600,629,'right');print(g,'for Suoi Tien Terminal',1410,117,36,'white',400,616,'right');print(g,'2',1502,80,109,'white')
 });
 const waySign=(label,en,arrow,col=blueInk,fg='white')=>surface(604,164,(g,w,h)=>{
  g.fillStyle=col;g.fillRect(0,0,w,h);print(g,label,236,56,70,fg,640,390);print(g,en,236,128,37,fg,450,390);print(g,arrow,519,83,96,fg)
 });
 hanging(0,-2.217,4.711,platforms,2.916,.456);hanging(-5.284,-1.833,2.114,waySign('Ke ga','Platform','→'));
 hanging(5.209,-1.833,2.114,waySign('Ke ga','Platform','←'));
 hanging(-6.391,7.784,2.146,waySign('Ke ga','Platform','↑'));hanging(5.736,7.784,2.092,waySign('Lối ra','Exit','↑','#f3c622','#1d2233'));
 hanging(0,7.784,3.422,platforms,2.885,.332);
 for(let j of [-1,1]){
  tactile(7.02*j,-12.94,28.16);tactile(7.02*j,12.66,22.45);
  tactile(3.61*j,1.359,6.815,side);tactile(7.02*j,1.359,.34,0,yellow,true)
 }
 tactile(0,1.359,.34,0,yellow,true);tactile(0,-.105,2.62);
 for(let j=-4;j<=4;j++)tactile(j*.34,-1.642,.34,0,yellow,true);
 // Ticket vending recess, drawn as landmark furniture rather than an operating interface.
 const vending=surface(610,202,(g,w,h)=>{
  g.fillStyle='#142e4c';g.fillRect(0,0,w,h);print(g,'MÁY BÁN VÉ',305,68,66,'white',700,574);print(g,'TICKET VENDING MACHINE',305,148,33,'white',500,537)
 });
 const display=surface(546,322,(g,w,h)=>{
  g.fillStyle='#daedff';g.fillRect(0,0,w,h);g.fillStyle='#164489';g.fillRect(0,0,w,67);print(g,'METRO 1    •    BA SON',258,34,31,'white');
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){g.fillStyle=['#497eba','#6cb2b1','#e3ac6e'][j];g.fillRect(19+i*128,85+j*71,116,55);print(g,stops[i+4*j],74+i*128,110+j*71,14,'white',650,93)}
 });
 for(let i=0;i<4;i++){
   let z=10.213+i*1.572,x=-9.813;
   box(0xb8bdc5,x,1.23,z,.83,2.47,1.544);
   plaque(vending,x+.424,2.175,z,1.466,.455,side);
   box(dark,x+.436,1.465,z,.043,.544,.805);plaque(display,x+.462,1.466,z,.734,.436,side);
   box(0x88909d,x+.489,1.013,z,.209,.099,1.494);
   for(let j of [-1,1]){
    box(0x152e45,x+.452,1.471,z+j*.558,.083,.486,.249);
    for(let k=0;k<3;k++)box(0xb5c4ca,x+.496,1.349+k*.103,z+j*.556,.016,.021,.154)
   }
   box(0x20313c,x+.441,.697,z,.057,.27,.539);box(silver,x+.524,.529,z,.215,.069,.602);
   ao(x+.418,.003,z,1.98,2.321)
 }
 no(-9.84,12.58,1.59,6.842,1);
 box(0xf1f3ed,-10.218,2.952,12.57,.37,.931,6.374);plaque(route,-10.01,2.949,12.57,2.648,.936,side);
 // Stainless barrier silhouettes, blue and red leaves.
 for(let k=-6;k<=6;k++){
  let x=1.17*k,z=7.25;
  box(silver,x,.464,z,.267,.927,1.612);box(0x687782,x,.947,z,.267,.066,1.612);
  box(edge,x,.953,z+.484,.22,.075,.401);box(0xe4fafb,x,.998,z+.466,.145,.017,.194,0,bright);
  if(k<6)for(let j of [-1,1])box(k<2?0x2368ba:0xc94142,x+.585+j*.245,.675,z,.45,.376,.07);
  ao(x,.012,z,.913,2.59)
 }
 for(let j of [-1,1]){
  acrylic([j*7.15,7.25],[j*10.34,7.25],.54,.97);box(silver,j*8.756,1.024,7.25,3.23,.066,.065)
 }
 no(0,7.25,21,2.047,1);
 // A distant, transparent lift volume and a wall line diagram.
 for(let j of [-1,1]){
  box(0xf9fdff,1.6*j,1.986,-17.722,.03,3.978,3.304,0,railglass);
  box(0xf9fdff,0,1.986,-17.722+j*1.66,3.2,3.978,.03,0,railglass);
  for(let k of [-1,1])box(silver,1.6*j,2,-17.722+k*1.66,.146,4.007,.147)
 }
 box(0x66767f,0,1.569,-17.67,2.59,3.15,2.72);
 for(let j of [-1,1]){
  box(0x8999a5,.574*j,1.28,-16.226,1.071,2.273,.035);
  box(0x5a6168,1.26*j,1.78,-16.233,.142,3.519,.205);
  box(0x75838a,1.532*j,1.78,-18.177,.113,3.519,.123);
 }
 for(let y of [.14,1.166,3.28])box(al,0,y,-17.723,3.22,.099,3.34);
 no(0,-17.71,3.93,4.035,1);
 for(let z of [-17.5,-4.27,11.54])plaque(route,10.294,1.785,z,4.54,1.649,-side);
 passenger(-8.59,13.28,side,0x1b7596,1);passenger(-8.68,10.217,1.66,0xc27355,1,1);
 passenger(3.25,9.28,.08,0x295b8f,1);passenger(3.945,10.094,.32,0xdee1e5,1,1);passenger(5.53,12.43,.15,0x91b9b9,1);
 passenger(5.11,-2.13,.01,0xbfc5cd,1,1);passenger(5.89,-3.19,.064,0xd6a474,1);passenger(-5.54,-7.763,-2.88,0x9a6a69,1);
 passenger(.45,-1.519,.023,0xc69e51,1);
 const hall=section('B1 · Sảnh hành khách',hallStart);hall.position.x=100;
 const platformStart=scene.children.length;

 // B2, platform 1. Full-height glazed doors, amber boards, blue-glass tiled wall.
 function copies(t,alpha=false){
   const m=new T.MeshBasicMaterial({map:t,toneMapped:false,transparent:false,alphaTest:alpha?.32:0});
   return (x,y,z,w,h,r=0)=>obj(square,0xffffff,x,y,z,w,h,1,r,m)
 }
 const pitch=4.8,psd=-2.38;
 tile(.003,-.63,0,3.56,86.4,'#6f7071',.622);tile(.003,3.326,0,4.35,86.4,'#d6d4ca',.622);
 box(0x303b46,-.633,-.138,0,3.586,.26,86.37);
 box(0x262f38,-4.405,-1.237,0,4.161,.39,127);box(0x323f49,-6.476,1.31,0,.27,5.635,161);
 box(0x2c343a,-4.1,3.545,0,4.6,.18,149);
 box(0xe2e5e5,1.23,3.461,0,8.57,.142,86.5);
 box(0x575c65,5.41,1.71,0,.154,3.58,86.46);
 for(let j of [-1,1]){
  box(0x273346,-.2,1.244,j*43.12,13,4.89,.32);
  box(0x495566,-4.1+j*.714,-.935,0,.111,.206,139);
 }
 for(let k=-18;k<=18;k++){
  let z=2.4*k;
  box(0x9aa2ae,.9,3.387,z,7.019,.012,.021);spot(.296,3.348,z+.851);
  if(k%2===0)for(let j=-3;j<=3;j++)box(0x68717c,1.279,3.373,z+1.07+j*.041,.89,.02,.022);
  if(k%2===0)box(0x55616d,-6.237,1.449,z,.32,4.37,.295)
 }
 box(0xebece7,-2.295,3.148,0,.449,.44,86.346);
 box(0xfffdf1,-2.048,3.209,0,.052,.307,86.318,0,bright);box(0xfffff9,-1.893,3.365,0,.36,.03,86.287,0,bright);
 box(0x606974,-2.429,2.713,0,.262,.542,86.4);box(0x7c8585,-2.398,.064,0,.213,.111,86.4);
 tactile(-1.531,0,86.23);
 const tint=new T.MeshBasicMaterial({color:0xa0c2d3,transparent:true,opacity:.116,depthWrite:false,side:T.FrontSide});
 const decal=surface(260,200,(g,w,h)=>{
  g.fillStyle='#f1eee1';g.fillRect(0,0,w,h);print(g,'⚠',62,62,85,'#935423');print(g,'⊘',193,59,93,'#992d2c');print(g,'CHÚ Ý',130,150,34,'#1f2936')
 });
 const shine=surface(256,128,(g,w,h)=>{
  let k=g.createLinearGradient(0,0,w,0);k.addColorStop(0,'#fffce300');k.addColorStop(.27,'#efedd82c');k.addColorStop(.48,'#fffde152');k.addColorStop(.82,'#fefcd521');k.addColorStop(1,'#ffffff00');
  g.fillStyle=k;g.fillRect(0,0,w,h);for(let i=0;i<620;i++){g.clearRect(rand()*w,rand()*h,2+rand()*5,1)}
 });
 const sot=new T.MeshBasicMaterial({map:shine,transparent:true,depthWrite:false,opacity:.32});
 for(let n=0;n<32;n++)obj(square,snow,-.355+.11*sin(n*1.28),.014,40.5-2.63*n,.384,2.627,1,[-side,0,0],sot);
 const arrow=surface(234,256,(g,w,h)=>{
  g.fillStyle='rgba(239,239,237,.93)';g.beginPath();g.moveTo(0,125);g.lineTo(111,21);g.lineTo(111,88);g.lineTo(228,88);g.lineTo(228,162);g.lineTo(111,162);g.lineTo(111,229);g.closePath();g.fill()
 });
 const writeStation=copies(station),writeMark=copies(decal),writeArrow=copies(arrow,true);
 for(let k=-9;k<9;k++){
  let z=(k+.5)*pitch;
  box(0xced1ce,psd+.054,2.712,z,.101,.541,pitch-.028);
  writeStation(psd+.112,2.714,z,2.47,.506,side);
  box(dark,psd,2.398,z,.201,.109,pitch-.026);
  box(snow,psd-.064,1.222,z,.043,2.239,pitch-.062,0,tint);
  box(0xadb4b8,psd+.056,1.211,z+pitch/2,.181,2.402,.168);
  box(0x111c27,psd+.044,1.219,z,.076,2.387,.055);
  for(let j of [-1,1]){
   box(0x2c343e,psd+.037,1.209,z+j*.874,.12,2.387,.088);
   box(0x636769,psd+.067,.979,z+j*.444,.049,.149,.832);
   box(0xe0ddce,psd+.052,.12,z+j*.434,.108,.115,.756);
   writeMark(psd+.108,1.153,z+j*.144,.168,.156,side);
   for(let n=0;n<3;n++)for(let h of [-1,1]){
    let a=z+j*(.18+.099*n);pipe(yellow,[psd+.101,.977,a+j*.044],[psd+.101,.977+h*.056,a],.011,bright)
   }
   writeArrow(-.927,.018,z+j*1.045,.372,.34,[-side,0,0])
  }
  box(0xdf6156,-1.296,.019,z,.093,.01,1.709,0,bright);
  for(let i=0;i<2;i++)tactile(-1.872-.316*i,z,1.643,0,yellow);
  ao(-2.284,.003,z+pitch*.5,.821,.787);
 }
 // The polished blue wall reflects an abstract image of the opposite wall in perspective.
 const waveCanvas=surface(1024,384,(g,w,h)=>{
  let f=g.createLinearGradient(0,0,0,h);
  [['#09235d',0],['#0752b8',.18],['#093399',.385],['#062485',.71],['#04276e',1]].forEach(([c,k])=>f.addColorStop(k,c));g.fillStyle=f;g.fillRect(0,0,w,h);
  for(let i=0;i<7;i++){
   g.fillStyle=['#288df349','#14299f7a','#05145888','#0d47a282','#2a60bb4a','#071f8087','#488cd241'][i];
   g.beginPath();g.moveTo(0,h);for(let j=0;j<=w;j+=8)g.lineTo(j,185+i*28+29*sin(j*tau/w+i*.512)+8*sin(2*j*tau/w-1.3));g.lineTo(w,h);g.fill()
  }
  for(let j=0;j<60;j++){
   let x=rand()*w,y=177+rand()*200,R=2+rand()*12;
   g.strokeStyle='#67add347';g.lineWidth=1.91;g.beginPath();g.arc(x,y,R,0,tau);g.stroke();g.fillStyle='#9dc5ef75';g.beginPath();g.arc(x-R*.4,y-R*.51,R*.142,0,tau);g.fill()
  }
 });waveCanvas.wrapS=T.RepeatWrapping;
 const reflected=new T.ShaderMaterial({
  uniforms:{wallMap:{value:waveCanvas},oncoming:{value:0}},
  vertexShader:`varying vec3 p; void main(){vec4 a=modelMatrix*vec4(position,1.);p=a.xyz;gl_Position=projectionMatrix*viewMatrix*a;}`,
  fragmentShader:`varying vec3 p;uniform sampler2D wallMap;uniform float oncoming;
  void main(){vec3 c=texture2D(wallMap,vec2(p.z/8.75,p.y/3.4)).rgb;
   vec3 D=(p-cameraPosition)/max(.02,abs(p.x-cameraPosition.x));vec3 Q=p+D*4.51;
   float top=exp(-abs(Q.y-3.03)*9.);float lamps=exp(-abs(Q.y-3.2)*13.)*pow(abs(cos(Q.z*1.31)),19.);
   float s=abs(fract(Q.z/4.8)-.5);float panel=1.-smoothstep(.008,.021,min(s,abs(s-.18)));
   float joint=1.-smoothstep(.005,.014,abs(fract(p.z/.83)-.5));
   c+=vec3(.34,.31,.26)*top+vec3(.21,.22,.21)*lamps+vec3(.045,.046,.047)*panel;
   c+=vec3(.09,.074,.082)*exp(-abs(Q.y)*4.);c+=vec3(.05,.066,.094)*joint;
   if(Q.y>2.45&&Q.y<2.89&&s<.24)c*=.64;
   if(Q.z<oncoming&&Q.z>oncoming-57.6&&Q.y>.07&&Q.y<2.62)c+=vec3(.025,.026,.036);
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
 });
 const nameTab=surface(265,323,(g,w,h)=>{
  g.fillStyle=blueInk;g.fillRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(93,34,79,100);print(g,'L1',133,61,33,blueInk);print(g,'03',133,109,36,blueInk);print(g,'Ba Son',133,202,52,'#fff');print(g,'Ba Son',133,259,30,'#fff')
 });
 for(let [u,v] of [[-43.14,-29.5],[-18.2,-7.88],[.262,15.4],[26.5,43.14]]){
  let a=add(new T.PlaneGeometry(v-u,3.376),reflected);a.position.set(2.084,1.694,(u+v)/2);a.rotation.y=-side;
  box(0xc2c6c9,3.611,1.667,(u+v)/2,3.036,3.351,v-u);
  box(0xadada7,2.058,.062,(u+v)/2,.11,.104,v-u);
  plaque(nameTab,2.049,1.702,(u+v)/2,.508,.624,-side);
  no(3.755,(u+v)/2,3.994,v-u+.573,2)
 }
 for(let z of [-24.19,-4.012,20.94]){
  box(0x828995,2.818,1.706,z+.31,.745,3.421,1.182);
  box(0xc8cbcc,2.818,.1,z+.31,.767,.216,1.241);
  no(2.818,z+.31,1.354,1.833,2);
  for(let i=-2;i<=2;i++){
   box(0xbdd0d6,4.342,.492,z+i*.702,.615,.077,.648);box(0xbac9d2,4.631,.821,z+i*.702,.073,.61,.65,[0,0,-.109]);cyl(0x717c85,4.35,.244,z+i*.702,.055,.497);
   for(let n=-2;n<=2;n++)box(0x8c9ca4,4.585,.799,z+i*.702+n*.105,.022,.296,.016,[0,0,-.109])
  }
  no(4.44,z,1.553,4.174,2);
  passenger(4.32,z+.702,side,0xf4eae2,2,1,1);passenger(4.304,z-.702,side,0x2b5568,2,0,1)
 }
 const led=surface(1386,291,(g,w,h)=>{
  g.fillStyle='#111419';g.fillRect(0,0,w,h);g.fillStyle='#202423';g.fillRect(137,23,1228,111);g.fillRect(137,152,1228,111);print(g,'1',74,146,153,'#f4f6f3');
  print(g,'GA BA SON',176,79,87,'#ffbe57',560,1090,'left');print(g,'ĐI BẾN THÀNH',176,209,87,'#ffbe57',560,1090,'left');print(g,'L1',1246,146,84,'#ffbe57');
  g.fillStyle='rgba(23,19,11,.42)';for(let x=135;x<w;x+=6)g.fillRect(x,0,1,h);for(let y=0;y<h;y+=6)g.fillRect(133,y,w,1)
 });
 for(let z of [-32.5,-12.5,6.837,31.21]){
  hanging(.107,z,2.98,led,2.684,.625);hanging(.442,z-5.457,1.642,waySign('Lối ra','Exit','↑','#f6d033','#21273b'),2.712,.434)
 }
 passenger(-.825,-8.297,side,0xf1d6cc,2,1);passenger(-.463,-9.669,1.21,0x276e97,2);passenger(.15,-13.892,2.14,0xf1d8aa,2);
 passenger(-.535,16.956,1.437,0x87bacb,2,1);passenger(.123,17.751,1.22,0xb96354,2);
 passenger(-.755,22.873,1.761,0xdee4e0,2);passenger(.396,-20.92,-.268,0x496b71,2);
 const platform=section('B2 · Ke 1 · Hướng Bến Thành',platformStart);platform.position.x=200;
 const trainStart=scene.children.length;

 // Three illustrated vehicles. Local door repeat aligns with the public platform when stopped.
 const tx=-4.014,belt=0x146ab9,shell=0xdfe4e6;
 const carInterior=surface(1024,512,(g,w,h)=>{
  g.fillStyle='#8696a1';g.fillRect(0,0,w,h);
  let f=g.createLinearGradient(0,0,0,h);f.addColorStop(0,'#b7bcc3');f.addColorStop(.18,'#f1f6f8');f.addColorStop(.22,'#cdd8dd');f.addColorStop(1,'#a8b5c5');
  g.fillStyle=f;g.fillRect(0,0,w,h);
  g.fillStyle='#39536a';g.fillRect(53,170,920,249);g.fillStyle='#2b4662';g.fillRect(68,190,884,221);
  g.fillStyle='#8f99a3';g.fillRect(492,167,22,251);g.fillStyle='#fffef3';g.fillRect(0,53,w,21);
  g.strokeStyle='#817d72';g.lineWidth=8;g.beginPath();g.moveTo(0,109);g.lineTo(w,109);g.stroke();
  for(let i=0;i<6;i++){let x=84+168*i;g.fillStyle='#413a31';g.fillRect(x-4,112,9,56);g.lineWidth=10;g.strokeStyle='#f1cb65';g.beginPath();g.moveTo(x,158);g.lineTo(x+24,202);g.lineTo(x-24,202);g.closePath();g.stroke()}
  g.fillStyle='#82c6dd';g.fillRect(0,423,w,89);
  g.fillStyle='rgba(26,64,95,.28)';g.fillRect(0,0,w,h)
 });
 const carWindow=copies(carInterior);
 for(let i=-1;i<=1;i++){
  let Z=i*4*pitch;
  box(shell,tx,1.086,Z,2.785,2.788,19.114);
  box(0x6d7d86,tx,2.547,Z,2.61,.195,18.995);
  box(0x2d343b,tx,-.586,Z,2.432,.706,18.376);
  box(belt,tx+1.402,.721,Z,.03,.223,19.068,0,bright);
  box(0x1564b9,tx+1.392,2.379,Z,.049,.229,19.109,0,bright);
  box(0x8d949a,tx+1.398,.048,Z,.062,.091,19.085);
  for(let k=0;k<4;k++){
   let z=Z+(k-1.5)*pitch;
   for(let j of [-1,1]){
    let p=z+j*.367;
    box(0x9fa6ac,tx+1.41,1.102,p,.034,2.218,.719);box(0xd0d7dc,tx+1.433,1.108,p,.03,2.16,.655);
    box(belt,tx+1.454,.721,p,.022,.223,.652,0,bright);
    box(0x1c2d3a,tx+1.451,1.509,p,.031,1.188,.514);
    carWindow(tx+1.473,1.507,p,.437,1.105,side);
    box(0x323e4b,tx+1.432,1.135,z+j*.744,.044,2.205,.039)
   }
   if(k<3){
    box(0x192634,tx+1.412,1.453,z+pitch*.5,.036,1.182,2.546);
    carWindow(tx+1.435,1.452,z+pitch*.5,2.392,1.066,side);
    box(0x21333c,tx+1.449,1.444,z+pitch*.5,.03,1.106,.035)
   }
  }
 }
 const nose=surface(800,769,(g,w,h)=>{
  g.fillStyle='#aeb6bf';g.fillRect(0,0,w,h);
  g.fillStyle='#126dc7';g.fillRect(0,708,w,72);g.fillRect(0,0,w,450);
  const ribbon=(y,b,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,y);g.quadraticCurveTo(400,y+148,w,y);g.lineTo(w,b);g.quadraticCurveTo(400,b+148,0,b);g.closePath();g.fill()};
  ribbon(296,456,'#1472ce');ribbon(423,526,'#ecf1f5');
  const f=g.createLinearGradient(0,0,0,426);f.addColorStop(0,'#111923');f.addColorStop(.52,'#304856');f.addColorStop(1,'#131d29');
  g.fillStyle=f;g.beginPath();g.moveTo(37,47);g.quadraticCurveTo(400,-41,763,47);g.lineTo(763,333);g.quadraticCurveTo(400,470,37,333);g.closePath();g.fill();
  g.fillStyle='#101921';g.fillRect(224,66,350,59);print(g,'BẾN THÀNH',399,96,43,'#fe9958');
  g.fillRect(532,135,9,253);
  for(let j of [-1,1]){
    let x=400+j*287;g.fillStyle='#121c22';g.fillRect(x-81,481,162,72);g.fillStyle='#fffcda';g.beginPath();g.arc(x,516,27,0,tau);g.fill()
  }
  print(g,'Bến Thành • Suối Tiên',400,553,24,'#1c4282')
 });
 const headZ=pitch*6;
 box(belt,tx,1.069,headZ-.018,2.767,2.762,.157);
 plaque(nose,tx,1.091,headZ+.067,2.716,2.712);
 for(let j of [-1,1]){
  box(0x145ba2,tx+j*1.382,1.101,headZ-.502,.081,2.743,.906);
  box(0x304958,tx+j*1.431,1.53,headZ-.54,.039,1.21,.708)
 }
 const train=section('Đoàn tàu ba toa · chuyển động minh họa',trainStart);train.position.x=200;
 function animate(t=0){
  let u=(t+23)%45;
  let rise=min(1,max(0,u/11.069));
  let leave=max(0,min(1,(u-23)/12));
  train.position.z=-74.5*(1-rise)**2+80*leave*leave;
  reflected.uniforms.oncoming.value=headZ+train.position.z
 }
 animate(33);
 scene.onBeforeRender=(_,sc,camera)=>{
  let x=camera.position.x;
  gate.visible=x<50;hall.visible=x>=50&&x<150;
  platform.visible=train.visible=x>=150
 };

 const shots=[];
 const shot=(time,position,target,title,caption,cut=false)=>shots.push({time,position,target,title,caption,cut});
 shot(0,[4.72,1.94,10.44],[-.61,2.115,.8],'Ga Ba Son · Lối 2','Trên đường Tôn Đức Thắng, mái che của lối xuống ga chạy dọc lối lên cầu Ba Son.');
 shot(4,[1.63,1.716,7.37],[0,2.371,.21],'Từ vỉa hè','Dưới mái đón, tấm biển xanh ghi Ba Son và mã ga L1 03.');
 shot(7.1,[-.204,1.772,3.856],[-.08,.61,-.178],'Lối xuống ga','Vệt gạch nổi dẫn đến dải cảnh báo màu vàng trước bậc thang.');
 shot(7.7,[94.129,1.683,16.483],[90.5,1.484,13.028],'B1 · Sảnh bán vé','Các máy bán vé có mặt kim loại và bảng tên song ngữ màu xanh đậm.',true);
 shot(10.32,[94.38,1.654,14.76],[91.39,1.559,10.52],'Dãy máy bán vé','Phía trên dãy máy là sơ đồ tuyến số 1 với 14 nhà ga.');
 shot(13,[96.2,1.632,12.91],[99.57,1.715,7.608],'Cổng soát vé','Qua hàng cổng kim loại là phần sảnh dành cho hành khách đi tàu.');
 shot(13.65,[94.176,1.617,4.677],[100.595,2.615,-2.423],'B1 · Sóng trên trần','Những dải trần uốn lượn gợi sóng nước sông Sài Gòn bên ngoài ga.',true);
 shot(16.65,[97.861,1.705,3.539],[100.32,2.86,-2.718],'Dưới dải trần trắng','Giữa các hàng cột xám, biển xanh chỉ hai hướng đi từ Ba Son.');
 shot(20,[99.85,1.729,1.756],[100,2.13,-2.493],'Hai hướng tàu','Ke 1 đi Bến Thành. Ke 2 đi Bến xe Suối Tiên.');
 shot(20.6,[201.202,1.643,11.49],[199.771,1.721,3.62],'B2 · Ke số 1','Dải biển tên ga chạy phía trên vách cửa kính. Đối diện là những tấm ốp xanh bóng.',true);
 shot(23.5,[200.498,1.619,9.63],[198.58,2.036,3.341],'Hướng Bến Thành','Biển điện tử phía trên lối đi và dải gạch nổi cùng chạy dọc theo ke tàu.');
 shot(26.13,[200.46,1.631,7.169],[197.36,1.444,-.81],'Tàu về ga','Từ phía Công viên Văn Thánh, đoàn tàu màu bạc và xanh tiến vào ga ngầm.');
 shot(28.05,[200.87,1.617,5.334],[197.43,1.595,2.244],'Qua lớp kính','Những ô cửa toa tàu lướt qua vách kính trước khi chậm dần.');
 shot(31.55,[201.33,1.591,3.365],[197.4,1.692,2.312],'Ba Son · L1 03','Theo chiều từ trung tâm ra phía đông: Bến Thành, Nhà hát Thành phố, Ba Son rồi Công viên Văn Thánh.');
 shot(34.14,[201.501,1.689,2.28],[197.602,1.807,2.401],'Dừng ở Ba Son','Biển xanh đặt mã 03 giữa ga Nhà hát Thành phố số 02 và ga Công viên Văn Thánh số 04.');
 shot(38,[200.754,1.715,.548],[197.61,1.859,2.879],'Đi tiếp về trung tâm','Ở ke 1, sau Ba Son là ga Nhà hát Thành phố rồi đến Bến Thành.');
 const spots=[0,2,3,5,6,8,9,13].map(i=>{let{position,target,title,caption}=shots[i];return {position,target,title,caption}});
 function allow(x,z){
  let d=x>150?2:x>50?1:0;x-=d*100;
  if(!d&&(x< -3.967||x>6.405||z< -14.93||z>16.49))return false;
  if(d===1&&(abs(x)>9.872||abs(z)>23.04))return false;
  if(d===2&&(x< -1.075||x>4.777||abs(z)>25.979))return false;
  return !blocked.some(b=>b[4]===d&&x>b[0]&&z>b[1]&&x<b[2]&&z<b[3])
 }
 const source=[
  {title:'Báo Điện tử Chính phủ · Kiến trúc và hai tầng ngầm của ga Ba Son',url:'https://tphcm.chinhphu.vn/ngam-2-ga-ngam-tuyen-metro-so-1-sau-gan-10-nam-thi-cong-101221127015436713.htm'},
  {title:'HURC1 · Thông tin tuyến Metro số 1',url:'https://hurc.metrohcm.ttgt.vn/trang-chu?lang=vi-vn&tenant=hurc'},
  {title:'Ảnh thực địa · Lối số 2 và bảng tuyến trong ga',url:'https://hochiminhcitymetro.com/station/ba-son/'},
  {title:'Lao Động · Máy bán vé, sảnh và trần lượn sóng tại Ba Son',url:'https://laodong.vn/xa-hoi/dien-mao-ga-ngam-ba-son-tuyen-metro-so-1-vua-duoc-ban-giao-1418226.ldo'},
  {title:'VnEconomy · Hình ảnh ke ga đang vận hành',url:'https://vneconomy.vn/metro-ben-thanh-suoi-tien-can-moc-10-trieu-luot-khach-sau-nua-nam-khai-thac.htm'},
  {title:'Ảnh tham chiếu · Màu sơn và dáng đầu tàu Metro số 1',url:'https://cafef.vn/hinh-anh-di-vao-lich-su-cua-tuyen-metro-cho-doi-hon-thap-ky-tai-tp-hcm-trong-ngay-dau-chay-xuyen-long-dat-188230829152209154.chn'}
 ];
 return{id:'metro',title:'Metro số 1 · Ga Ba Son',subtitle:'Lối 2 · Sảnh B1 · Ke 1 tầng B2',scene,shots,spots,spawn:spots[0],bounds:{min:[-4,-26],max:[205,26]},allow,animate,source,
 note:'Ba góc dựng rời theo ảnh công khai. Chọn điểm để đổi tầng hoặc sang bên kia cổng vé. Kích thước, vị trí thiết bị, đường phố, bảng điện tử và chuyển động tàu được minh họa, không phải bản đo, chỉ dẫn đường đi hay lịch tàu thật.'}
}
