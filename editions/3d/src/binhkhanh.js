import {roadFleet} from "./road-vehicles.js";
// Phà Bình Khánh. Original illustrated reconstruction of three views using public photographs.
export function build(api){
 const T=api.T,scene=new T.Scene(),{PI:pi,sin,cos,abs,atan2,hypot,min,max,sqrt,round,floor}=Math,tau=pi*2,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
 let seed=720163;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),pick=a=>a[floor(rand()*a.length)];
 const chalk=0xf9f7f1,snow=0xfdfdfc,al=0xb3c2c9,edge=0x44505b,dark=0x17252c,coal=0x26313c,orange=0xf96027,streak=0xff771b,sprout=0x74ba3c,deep=0x0c5477,ink=0x1b2e34,soil=0x70503d,bronze=0x87613c,warm=0xfff4d9;
 scene.name='Phà Bình Khánh · Sông Soài Rạp';scene.background=new T.Color(0xc6e4f4);scene.fog=new T.FogExp2(0xc7e4f3,.00470);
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
 let rig=null;
 const panorama=surface(2048,1024,(g,w,h)=>{
  const grad=g.createLinearGradient(0,0,0,h);
  [['#3880bc',0],['#70b6e7',.22],['#d4eaff',.42],['#f6eee3',.49],['#88a68d',.57],['#7f8d8e',1]].forEach(([c,a])=>grad.addColorStop(a,c));g.fillStyle=grad;g.fillRect(0,0,w,h);
  for(let j=0;j<42;j++){let x=rand()*w,y=165+238*rand();for(let i=0;i<25;i++){let a=x+rand()*177-80,b=y-rand()*20,G=g.createRadialGradient(a,b,1,a,b,7+46*rand());G.addColorStop(0,'#fffbf435');G.addColorStop(1,'#ffffff00');g.fillStyle=G;g.fillRect(a-65,b-65,130,130)}}
 });panorama.wrapS=T.RepeatWrapping;
 let dome=add(new T.SphereGeometry(257,56,32),new T.MeshBasicMaterial({map:panorama,side:T.BackSide,fog:false,depthWrite:false,toneMapped:false}));dome.position.y=4;dome.renderOrder=-10;
 const aoTex=surface(128,128,(g,w,h)=>{let f=g.createRadialGradient(64,64,3,64,64,63);f.addColorStop(0,'#101723ce');f.addColorStop(.51,'#16232b78');f.addColorStop(1,'#18253800');g.fillStyle=f;g.fillRect(0,0,w,h)});
 const aoMat=new T.MeshBasicMaterial({map:aoTex,transparent:true,depthWrite:false,opacity:.53}),square=new T.PlaneGeometry();
 function ao(x,y,z,w,d,ang=0){obj(square,0xffffff,x,y+.014,z,w,d,1,[-pi/2,0,ang],aoMat)}
 const blocked=[];function no(x,z,w,d,level=0){blocked.push([x-w/2,z-d/2,x+w/2,z+d/2,level])}
 function section(name,start) {
  bake();
  let g=new T.Group();g.name=name;let children=scene.children.slice(start);
  for(let q of children)g.add(q);
  if(parked.length)riggedFleet(g,parked.splice(0));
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
 const tire=0x212a32;
 const jackets=[0x245689,0x9a4341,0x437362,0x3e424f,0xdce1e3,0x216a4a,0xe18c3b,0x3b3c55];
 const parked=[],allFleets=[];
 function riggedFleet(owner,items){
   const a=roadFleet(T,owner);allFleets.push(a);
   for(const item of items)item.draw=Object.assign(a.add(item.isCar?'car':'scooter',item.n,{parked:item.parked}),item.pos);
   a.bake();a.step();return a
 }
 const forest=0x175844,green=0x27794e,leaf=0x72b450,teal=0x16776b,sea=0x285041,baltic=0x3f5863,cream=0xf4f5ee,denim=0x297fb3,lightblue=0x68a9cd,red=0xb62e24,banner=0xc2372e,gold=0xfdda58,rust=0x8c4b31;
 function park(x,z,isCar=false,angle=pi,y=.02,parkedBike=false){
   parked.push({isCar,n:floor(rand()*105),parked:parkedBike,pos:{x,y,z,yaw:angle,lean:parkedBike?.063:0}});
 }
 const start=()=>{bake();return scene.children.length};
 function ring(x,y,z,r,thickness,c,axis=0){
   let o=add(new T.TorusGeometry(r,thickness,5,16),new T.MeshLambertMaterial({color:c}));
   o.position.set(x,y,z);o.rotation.y=axis;return o
 }

 // Original water shader. Two scales of moving ripples, atmospheric perspective and wake.
 const noise=surface(256,256,(g,w,h)=>{
   let img=g.createImageData(w,h);for(let i=0;i<w*h*4;i+=4){img.data[i]=rand()*255;img.data[i+1]=rand()*255;img.data[i+2]=rand()*255;img.data[i+3]=255}g.putImageData(img,0,0)
 });
 noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.colorSpace=T.NoColorSpace;
 const seaMat=new T.ShaderMaterial({
   uniforms:{noise:{value:noise},clock:{value:0},stage:{value:0}},
   vertexShader:`varying vec3 wp;
   void main(){vec4 p=modelMatrix*vec4(position,1.);wp=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
   fragmentShader:`varying vec3 wp;uniform sampler2D noise;uniform float clock;uniform float stage;
   void main(){
    vec3 eye=cameraPosition-wp;float d=length(eye);eye=normalize(eye);
    vec2 p=wp.xz;float t=clock;p.x+=stage>1.5?210.:0.;
    vec2 u=p;u.y-=t*(stage>1.5?2.3:.23);
    vec3 a=texture2D(noise,u*vec2(.006,.026)+vec2(.003*t,.031*t)).rgb;
    vec3 b=texture2D(noise,u*vec2(.018,.072)-vec2(.006*t,.024*t)+a.rg*.014).rgb;
    vec3 c=texture2D(noise,u*vec2(.04,.141)+vec2(.01*t,.023*t)).rgb;
    float rip=.44*a.x+.37*b.x+.19*c.x;
    float glint=pow(clamp((rip-.501)*3.54,0.,1.),4.)+pow(clamp((.417-rip)*3.4,0.,1.),7.)*.29;
    float haze=1.-exp(-d*.0048);float sk=pow(1.-max(0.,eye.y),3.5);
    vec3 v=mix(vec3(.257,.127,.057),vec3(.551,.348,.172),rip);
    v=mix(v,vec3(.56,.651,.69),sk*.79);v+=vec3(.655,.647,.561)*glint*.337;
    if(stage>.5){
     float edge=length(max(abs(p)-vec2(5.88,17.62),vec2(0.)))-.54;
     v=mix(v,vec3(.06,.081,.051),.68*exp(-max(0.,edge)*.439));
     if(stage>1.5){
       float k=abs(p.x)-6.39-max(0.,p.y-12.)*.253;
       float reach=(abs(p.x)-6.163)/max(.03,abs(eye.x));
       if(reach>0.&&reach<56.&&eye.x*p.x>0.){
        float Y=-.89+reach*eye.y+(a.x-.5)*1.46+(b.x-.5)*.99;
        float Z=p.y-reach*eye.z+(b.y-.5)*.92;
        float distToEnd=abs(Z)+.565*max(0.,Y);
        vec3 hcol=Y<.03?vec3(.026,.045,.04):Z< -3.6?vec3(.19,.354,.066):vec3(.661,.646,.583);
        if(Y>2.29&&Y<4.1)hcol=vec3(.524,.072,.034);
        if(((Y>1.1&&Y<2.11)||(Y>4.4&&Y<5.12))&&abs(fract(Z/1.819)-.5)>.231)hcol*=.38;
        float visible=(1.-smoothstep(5.59,6.461,Y))*(1.-smoothstep(18.343,19.268,distToEnd));
        v=mix(v,hcol,.471*visible*(.652+.47*b.z));
       }
       float mask=exp(-abs(k+(a.z-.5)*1.32)/(.36+max(0.,p.y)*.047));
       mask*=smoothstep(-22.,-15.,p.y)*(1.-smoothstep(17.,63.,p.y));
       float trails=(1.-smoothstep(0.,32.,abs(p.y-22.)))*(1.-smoothstep(2.,8.,abs(p.x)));
       float foam=clamp(mask*(.82+b.y)+trails*(a.y*.49+b.z*.34),0.,1.);
       v=mix(v,vec3(.85,.837,.765),foam*(.431+.433*c.z));
     }
    }
    v=mix(v,vec3(.613,.748,.817),clamp(haze*haze,0.,1.));gl_FragColor=vec4(v,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 });
 const water=add(new T.PlaneGeometry(586,586),seaMat);water.rotation.x=-side;water.position.y=-.893;
 // Low skyline on the far bank. The visual distance is compressed, not a navigation scale.
 const banksStart=start();
 for(let i=0;i<103;i++){
  let a=tau*i/103,r=160+rand()*19,x=r*cos(a),z=r*sin(a),k=rand();
  box(0x75896e,x,.411,z,20.7,2.99,15.61,-a);
  for(let k=0;k<5;k++)obj(speck,pick([0x4b694a,0x315541,0x406240,0x60784a]),x+rand()*11-5.5,1.1+rand()*3.076,z+rand()*12-6,7+rand()*8.72,6+rand()*5.84,8.34,rand()*2.16);
  if(k<.34){
   box(pick([0xf1dfc6,0xc9d4d5,0x8d938c]),x,2.736,z,14.16,5.45,9.79,-a);
   box(pick([0x6c8c95,0xb8674a,0x819599]),x,5.652,z,14.74,.682,10.228,-a)
  }
 }
 const distant=section('Dải cây xa bên sông',banksStart);

 // Nhà Bè approach. One-way pictograms, arched green waiting shelter and low dividers.
 const gateStart=start();
 box(0x777c7c,0,-.205,10,44,.398,80);
 tile(.001,.34,11.19,23.612,79.77,'#747b80',3.487);
 box(0x949992,-10.524,.058,9.722,2.674,.125,72.615);
 box(0x92968d,11.747,.048,10.482,2.998,.102,72.71);
 for(let i=0;i<30;i++){
   let z=-24.41+2.137*i;
   box(i%2?green:cream,4.017,.381,z,.361,.736,2.098);box(i%2?0x93a5a1:0x97ada3,4.017,.742,z,.363,.041,2.101);
   box(i%2?green:yellow,-6.483,.394,z,.32,.787,2.091);
   if(i%2===0)box(0xe4d7c2,-.013,.013,z,.092,.016,1.326)
 }
 for(let j of [-1,1]){
   let x=-1.25+j*5.345;
   cyl(0x7d8b91,x,3.494,.04,.156,7.055,1);cyl(0x526268,x,.46,.041,.217,.922,1);
   box(0x556771,-1.25,6.421+j*.376,0,10.61,.108,.109);
 }
 const gateName=surface(2048,177,(g,w,h)=>{
   g.fillStyle='#25252b';g.fillRect(0,0,w,h);
   print(g,'CÔNG TY TNHH MỘT THÀNH VIÊN DỊCH VỤ CÔNG ÍCH TNXP',1024,48,64,'#efad71',600,1872);
   print(g,'BẾN PHÀ BÌNH KHÁNH',1024,128,72,'#61de9d',760,1654);
   g.fillStyle='rgba(20,23,24,.29)';for(let k=0;k<w;k+=6)g.fillRect(k,0,1,h);for(let k=0;k<h;k+=6)g.fillRect(0,k,w,1)
 });
 box(dark,-1.251,6.428,.162,10.302,.959,.241);plaque(gateName,-1.251,6.434,.292,10.226,.909);
 function pictogram(kind){
  return surface(224,280,(g,w,h)=>{
   g.fillStyle=kind<0?'#222932':'#135ac8';g.fillRect(0,0,w,h);
   if(kind<0){g.fillStyle='#d72a30';g.beginPath();g.arc(112,140,97,0,tau);g.fill();g.fillStyle='#f5f6f4';g.fillRect(35,125,154,29);return}
   print(g,'↑',112,61,111,'white',800);
   g.fillStyle='white';g.fillRect(31,161,162,43);if(kind===1){g.fillRect(36,114,95,51);g.fillRect(141,137,43,36)}
   else{g.beginPath();g.moveTo(48,165);g.lineTo(82,124);g.lineTo(146,124);g.lineTo(176,165);g.fill();g.fillStyle='#135ac8';g.fillRect(80,132,62,23)}
   for(let x of [66,165]){g.fillStyle='white';g.beginPath();g.arc(x,201,21,0,tau);g.fill();g.fillStyle='#1752ae';g.beginPath();g.arc(x,201,8.4,0,tau);g.fill()}
  })
 }
 for(let [x,k] of [[-4.56,-1],[-1.171,1],[1.765,2]]){
   box(0x20272d,x,5.311,.087,.934,1.139,.141);
   for(let j of [-1,1])pipe(edge,[x+.28*j,5.824,.093],[x+.28*j,6.11,.093],.023);
   plaque(pictogram(k),x,5.308,.162,.844,1.059)
 }
 // Right-hand corrugated arch; the dark green posts and repeated truss bays frame the motorbike queue.
 const roofLine=x=>3.56+.872*(1-((x-7.681)/3.526)**2);
 for(let i=0;i<24;i++){
   let a=4.141+i*.296,b=a+.296,y=roofLine(a),Y=roofLine(b),r=atan2(Y-y,.296);
   box(i%2?0x217967:0x1b685a,(a+b)*.5,(y+Y)*.5,-11.593,hypot(.296,Y-y)+.018,.105,24.837,[0,0,r]);
   box(0x93a999,(a+b)*.5,(y+Y)*.5,.813,hypot(.296,Y-y)+.017,.096,.132,[0,0,r]);
   box(green,(a+b)*.5,3.528+(y+Y-7.056)*.25,.757,.3,(y+Y-7.056)*.5,.071)
 }
 for(let i=0;i<9;i++){
  let z=.529-i*3.01;
  for(let x of [4.375,10.964]){
   cyl(forest,x,1.754,z,.073,3.549);box(forest,x,3.371,z,.089,.106,3.059);
   pipe(forest,[x,2.784,z],[x+(x<6?.714:-.714),3.537,z],.053)
  }
  box(0x17473d,7.647,3.52,z,6.636,.123,.098);
  box(0xfef8e8,7.686,3.439,z,1.648,.047,.159,0,bright);
  for(let j=0;j<5;j++){let x=4.428+1.284*j;pipe(forest,[x,3.56,z],[x+.632,roofLine(x+.632)-.047,z],.032)}
 }
 box(0x92875d,11.024,1.503,-11.478,.096,3.021,23.524);
 for(let z=-22.36;z<.36;z+=.677){
  box(0x436f54,10.494,.448,z,.492,.126,.586);
  box(0x426647,10.714,.762,z,.097,.575,.583,[0,0,-.106]);cyl(dark,10.516,.219,z,.053,.441)
 }
 for(let [x,z]of [[5.011,-5.881],[7.482,-5.877],[9.721,-5.832]]){
   box(0xda721e,x,.669,z,.284,1.316,.369);box(0x195681,x,1.277,z,.457,.479,.354);box(0xc6d9dc,x,1.33,z+.178,.37,.28,.033)
 }
 // Mixed waiting traffic. Sidewalk-level view is kept outside of moving lanes.
 for(let j=0;j<2;j++)for(let i=0;i<8;i++)park(-1.58+j*3.268+(rand()-.5)*.211,-17.661+i*5.886+j*1.031,true);
 for(let j=0;j<4;j++)for(let i=0;i<14;i++)park(5.66+1.153*j+rand()*.135,-20.36+i*2.666+j*.111,false,pi+rand()*.102-.053);
 for(let k=0;k<5;k++)park(-4.838,-21.91+10.685*k,k%2===0,.08);
 box(0x337654,8.653,3.638,-27.492,5.255,7.157,6.02);
 for(let j=0;j<3;j++)box(0x79afbb,7.094+1.512*j,5.469,-24.437,1.36,1.7,.107);
 box(silver,8.649,4.507,-24.267,5.263,.214,.33);box(0x3b7454,8.58,7.384,-27.518,5.826,.272,6.491);
 for(let [x,z,r,g] of [[3.161,-1.279,pi,.01],[4.762,-6.212,2.903,.01],[-8.453,1.027,.52,0]]){
   passenger(x,z,r,0x217550,0,g);cyl(0x1e694c,x,1.701,z,.177,.112,1)
 }
 // A shaded approach, small stalls and roofs along the riverward side.
 for(let i=-5;i<6;i++){
  let z=i*5.26,h=3.15+floor(rand()*3)*2.94;
  for(let j of [-1,1]){
   let x=j<0?-15.662:17.414;
   box(pick([0xc6c4b7,0xe3c99d,0xc1d5ba,0x9fb3b2]),x,h/2,z,10.277,h,5.233);
   box(edge,x-j*5.163,1.384,z,.171,2.681,4.66);
   if(h>4)box(0x426977,x-j*5.163,4.557,z,.136,1.779,3.928);
   box(pick([0x638983,0x9b6251,0x538591]),x,h+.165,z,10.711,.372,5.39);
   box(pick([0x526978,0x35735d,0x6996ae]),x-j*5.915,2.634,z,1.769,.075,4.875,[0,0,j*.236])
  }
 }
 for(let i=-2;i<4;i++)tree(i<1?-7.298:-8.499,-1.537+i*9.71,9.26+rand()*2,2.792,i);
 for(let z of [-18.87,-9.37,3.56,11.22,18.83]){
   cyl(0x827566,-8.79,1.047,z,.034,2.108);
   let m=new T.ConeGeometry(1.208,.463,9);obj(m,pick([0xb8866d,0x4083ac,0x8f4c3a]),-8.79,2.17,z,1,1,1);
   box(0x795446,-8.791,.512,z,.902,1.032,1.768)
 }
 // Water beyond the landward apron.
 box(green,-.077,-.309,-37.039,9.241,.513,16.391);
 for(let j of [-1,1])for(let i=0;i<7;i++){
   let z=-29.44-i*2.429;
   cyl(forest,4.386*j,.503,z,.063,1.121);pipe(green,[4.38*j,.978,z],[4.38*j,.978,z-2.435],.051)
 }
 const approach=section('Nhà Bè · Hàng chờ',gateStart);approach.position.x=210;

 // A representative double-ended vehicle ferry. Color blocking and profile reference:
 // the archived press photograph of Bình Khánh K, not surveyed construction drawings.
 const vesselStart=start(),slate=0x314149,orangeLife=0xf27630;
 const donut=new T.TorusGeometry(1,.235,6,14);
 function life(x,y,z,a=0){
   obj(donut,orangeLife,x,y,z,.342,.342,.342,a);
   for(let i=-1;i<=1;i+=2){
    box(cream,x,y+i*.34,z,.124,.143,.152,a);
    box(cream,x+.336*cos(a)*i,y,z-.336*sin(a)*i,.127,.144,.147,a)
   }
 }
 const hull=0x153b32;
 box(rust,0,-.991,0,12.293,.572,38.861);
 box(hull,0,-.349,0,12.568,.789,39.273);
 box(0x435956,0,.043,0,12.384,.083,39.158);
 tile(.087,0,0,11.982,38.897,'#47514e',1.527);
 for(let j of [-1,1]){
  box(0xa99e68,j*3.317,.096,0,.043,.014,34.077);
  for(let i=0;i<9;i++){
   let z=-16.874+i*4.182;
   obj(donut,0x202726,6.419*j,-.205,z,.529,.529,.663,[0,side,(i%2?.1:-.13)]);
   for(let g of [-1,1])pipe(slate,[6.19*j,.27,z+g*.251],[6.395*j,.141,z+g*.312],.033)
  }
 }
 const branding=surface(2048,186,(g,w,h)=>{
   g.fillStyle='#b83027';g.fillRect(0,0,w,h);
   print(g,'CÔNG TY TNHH MỘT THÀNH VIÊN DỊCH VỤ CÔNG ÍCH THANH NIÊN XUNG PHONG',w/2,52,46,'#f4c454',750,1993);
   print(g,'BÌNH KHÁNH K',w/2,135,69,'#f7c154',850,1060)
 });
 // The twin banks of openings are gaps in the side panels. The actual river is visible through them.
 const levelTop=6.032;
 for(let j of [-1,1]){
  let x=6.08*j;
  for(let [y0,y1] of [[.063,1.163],[1.163,2.052],[2.052,2.29],[2.29,4.08],[4.08,4.338],[4.338,5.216],[5.216,5.848]]){
   let window=y0===1.163||y0===4.338,span=18.769-(y0+y1)*.294;
   let h=y1-y0,y=y0+h*.5;
   for(let i=-10;i<=10;i++){
    let z=i*1.819,z0=max(-span,z-.914),z1=min(span,z+.914);if(z1<=z0)continue;
    const panel=(a,b)=>{
      if(b<=a)return;let color=y0===2.29?banner:(z< -3.5?0x75ac47:snow);
      box(color,x,y,(a+b)/2,.216,h+.003,b-a);
      box(y0>4.07?0x4d95b2:0x76b4c6,x-.123*j,y,(a+b)/2,.031,h+.01,b-a)
    };
    if(window&&z0>=-span+.028&&z1<=span-.021){panel(z0,z-.551);panel(z+.551,z1)}
    else panel(z0,z1)
   }
   // Edge closure on the sloping ends.
   for(let k of [-1,1])box(lightblue,x,y,k*span,.269,h*1.21,.393,[-k*.533,0,0]);
  }
  plaque(branding,j*6.197,3.181,.012,27.359,1.773,side*j);
  for(let y of [1.257,5.082])box(0xebb842,x+.12*j,y,-2.53,.041,2.394,.566,[-.389,0,0]);
  for(let k of [-1,1]){
    pipe(lightblue,[x,.059,18.79*k],[x,5.868,15.373*k],.122);
    pipe(green,[x,5.838,15.464*k],[x,6.816,15.464*k],.033);
    box(0x1c5360,x-j*.531,4.379,10.956*k,1.166,.203,8.306);
    for(let z=7.548;z<15.1;z+=1.241)cyl(0x28515c,x-j*1.085,4.947,z*k,.033,1.067);
    for(let h of [4.739,5.423])pipe(0x1a4549,[x-j*1.085,h,7.193*k],[x-j*1.085,h,15.17*k],.031);
   }
  // Blue-painted interior rib cage and passenger bench along the wall.
  for(let z=-13.56;z<=14.01;z+=4.547){
    box(0x376377,j*5.924,2.991,z,.214,5.877,.161);
    pipe(denim,[j*5.913,4.344,z],[j*4.39,5.822,z],.081)
  }
  for(let z=-6.3;z<=6.452;z+=.637){
    box(0x20583d,j*5.503,.527,z,.589,.098,.589);
    box(0x226547,j*5.761,.833,z,.072,.555,.581);
    if(round(z*10)%3===0)cyl(sea,j*5.52,.289,z,.061,.477)
  }
  for(let k of [-1,1])life(j*5.874,2.437,k*9.38,side)
 }
 // Flat roof and roof rails. The open central lane remains high enough for cars.
 box(cream,0,5.961,0,12.449,.285,30.899);
 for(let i=-8;i<=8;i++){
   let z=i*1.855;
   box(0xc8d2d2,0,5.738,z,11.996,.244,.157);
   if(i%2===0)for(let x of [-2.513,2.513])box(0xfff8db,x,5.601,z,1.119,.063,.186,0,bright);
   for(let j of [-1,1]){
     cyl(sea,6.051*j,6.589,z,.026,.997);
     if(i<8)for(let y of [6.519,7.076])pipe(0x355349,[6.05*j,y,z],[6.05*j,y,z+1.855],.025)
   }
 }
 for(let j of [-1,1]){
   for(let s of [-1,1]){
    let x=s*5.183;
    box(0x264a52,x,5.692,15.355*j,2.039,.252,.369);
    // Slender stepped gangway at the edge of the covered bay.
    if(s===-1){
     for(let i=0;i<17;i++){
       let z=(16.426-i*.285)*j,y=.264+i*.249;
       box(0x467c81,x,y,z,1.114,.094,.308);
       if(i%4===0)for(let u of [-1,1])cyl(al,x+u*.518,y+.448,z,.024,.881)
     }
     for(let u of [-1,1]){
      pipe(0x384a51,[x+u*.558,.199,16.521*j],[x+u*.558,4.235,11.823*j],.066);
      pipe(cream,[x+u*.518,1.126,16.424*j],[x+u*.518,5.092,11.841*j],.031)
     }
    }
    for(let i=0;i<5;i++){
      cyl(0xd6bc53,s*(4.153+i*.482),.553,j*18.549,.027,.973);
      if(i<4)for(let h of [.368,.721,1.034])pipe(0xdfc44c,[s*(4.153+i*.482),h,j*18.549],[s*(4.635+i*.482),h,j*18.549],.021)
    }
    box(forest,s*4.097,1.503,j*18.737,.386,2.962,.468);
    box(forest,s*4.097,2.816,j*19.131,.419,.461,1.261);
    cyl(0x305a4b,s*4.097,.205,j*19.083,.376,.317,1)
   }
   box(lightblue,0,5.915,15.501*j,12.474,.425,.192);
   for(let i=-4;i<=4;i++){
    cyl(0x405b5b,i*1.365,6.639,15.26*j,.029,1.05);
    if(i<4)for(let y of [6.596,7.149])pipe(0x3c5959,[i*1.365,y,15.26*j],[(i+1)*1.365,y,15.26*j],.027)
   }
   // Each end of the reference ferry has a high cabin with trapezoidal, dark-glazed front.
   const Z=j*12.768;
   box(snow,0,6.551,Z,5.811,1.031,3.699);
   box(0x184059,0,7.59,Z,5.798,1.23,3.612);
   for(let k=-2;k<=2;k++){
     box(0x143c56,k*1.136,7.601,Z+1.926*j,1.115,1.257,.103,[.221*j,0,0]);
     box(0x336278,k*1.136,7.965,Z+2.058*j,1.094,.303,.025,[.22*j,0,0])
   }
   for(let k=-2.5;k<=2.5;k++)box(cream,k*1.133,7.592,Z+2.023*j,.088,1.413,.134,[.222*j,0,0]);
   for(let k of [-1,1])for(let i=-2;i<=2;i++)box(cream,2.918*k,7.587,Z+i*.908,.113,1.391,.081,[0,0,-k*.131]);
   box(cream,0,8.237,Z,6.651,.182,4.632);
   for(let u=0;u<4;u++)box(0xf5f4eb,0,8.371+.107*u,Z,6.53-.292*u,.133,4.609-.178*u);
   cyl(0xf7f5e7,0,10.614,Z,.057,3.956);
   pipe(snow,[-.837,11.352,Z],[.835,11.352,Z],.047);pipe(snow,[0,11.95,Z],[0,12.945,Z],.033);
   ball(gold,0,12.997,Z,.167,.164,.167);
   for(let s of [-1,1]){
    pipe(snow,[s*.744,8.546,Z],[0,10.438,Z],.034);
    box(0xd55436,s*4.174,6.376,j*6.581,2.315,.471,2.45);
    for(let h=0;h<4;h++){
     box(0xcb4c27,s*4.218,6.277+.198*h,j*3.686,2.142,.16,2.712);
     for(let k of [-1,1])box(cream,s*4.218+k*.787,6.552,j*3.686,.072,.769,2.731)
    }
    life(s*4.98,6.628,15.334*j)
   }
   // The stern and bow silhouettes read differently from the open ramp and the river.
   life(4.957,1.025,18.581*j)
 }
 box(0xb52f26,0,7.139,0,2.061,2.253,2.127);
 for(let j of [-1,1]){
   pipe(coal,[.42*j,8.278,-.267],[.42*j,8.578,.165],.171);
   const star=surface(202,200,(g,w,h)=>{
    g.fillStyle='#b52e28';g.fillRect(0,0,w,h);print(g,'★',101,102,152,'#ffdc4f')
   });plaque(star,1.039*j,7.232,.018,1.361,1.433,side*j)
 }
 // Cars stay central; a separate strip of the deck is left walkable beside the bikes.
 for(let z of [-13.07,-7.317,-1.339,4.507,10.891])park(-2.289,z,true,pi,.105);
 for(let k=0;k<3;k++)for(let i=0;i<8;i++)park(-.23+1.193*k+rand()*.083,-14.295+i*2.733+rand()*.344,false,pi,.105,i%3===2);
 for(let j of [-1,1])for(let k=0;k<3;k++){
   let x=j*5.398;reader(x,.106,-4.527+3.773*k,side*j,pick(jackets),0xe4b28d,0x2c2827,true,k%2===0)
 }
 for(let z of [-14.435,-8.926,.632,10.315])ao(0,.115,z,11.559,13.714);
 // Additional deck detailing, tie-down cleats, coamings, lamp housings and ribbing.
 for(let j of [-1,1]){
  for(let z=-14.21;z<14.6;z+=1.826)box(0x45778b,j*5.883,2.15,z,.147,.127,1.86);
  for(let z of [-13.75,-7.14,0,7.93,13.72]){
   box(0x405258,j*5.72,.238,z,.358,.271,.422);
   box(0x233e41,j*5.72,.403,z,.423,.106,.588)
  }
  for(let z of [-15.654,15.654]){
   box(0x325c6b,j*3.225,5.793,z,.886,.172,.234);
   box(0xf6e9c2,j*3.225,5.69,z,.704,.057,.206,0,bright)
  }
  for(let z of [-11.62,9.22])for(let k of [0,1]){
    box(0x1d5064,j*5.899,1.591+3.236*k,z,.121,.933,.085)
  }
 }
 const vessel=section('Thân phà · Bình Khánh K',vesselStart),ramps=[];
 for(let j of [-1,1]){
   const r0=start();
   box(0x40514f,0,-.059,1.967*j,7.649,.277,3.993);
   for(let k=0;k<=26;k++)box(k%4?0x65736b:0x737b70,0,.094,j*(.071+k*.147),7.614,.044,.059);
   for(let s of [-1,1]){
     box(green,3.789*s,.128,1.963*j,.127,.229,3.962);
     pipe(slate,[3.75*s,2.634,0],[3.75*s,.155,j*3.799],.025)
   }
   let a=section('Bàn dẫn',r0);a.position.z=19.447*j;ramps.push({a,j})
 }
 const riderGroup=new T.Group();riderGroup.name='Xe máy lên phà';scene.add(riderGroup);
 const riders=Array.from({length:6},(_,n)=>({n:11*n+4,isCar:false,pos:{x:0,y:.112,z:0,yaw:pi},motion:{x:0,y:0,z:0}}));
 const riderFleet=riggedFleet(riderGroup,riders);


 // Floating apron, bank approach and truss. This view and the queue are composed separately.
 const dockStart=start(),riverFlags=[];
 box(0x40544b,0,-.595,32.131,24.506,1.232,17.617);
 tile(.031,0,32.13,24.401,17.52,'#85817c',3.832);
 for(let x of [-11.86,-9.22,-7.432,-5.814,5.814,7.432,9.22,11.86]){
   cyl(0x434240,x,.206,23.798,.154,.318);cyl(0x403d37,x,.389,23.796,.229,.073);
   obj(donut,tire,x,-.476,23.173,.466,.473,.627)
 }
 for(let j of [-1,1]){
   pipe(0xc3ad86,[5.57*j,.674,18.642],[7.423*j,.278,23.795],.028);
   pipe(0xbeac8f,[5.645*j,.692,18.721],[7.46*j,.194,23.754],.028);
   for(let i=0;i<7;i++){
    let z=24.21+2.653*i;
    cyl(i%2?green:gold,11.793*j,.621,z,.041,1.201);
    if(i<6)for(let h of [.491,1.144])pipe(i%2?green:gold,[11.793*j,h,z],[11.793*j,h,z+2.653],.032);
    obj(donut,tire,12.304*j,-.502,z,.466,.463,.57,side);
   }
   box(0x3f5447,7.408*j,-.15,40.454,7.071,.313,.522);
 }
 for(let i=0;i<10;i++){
   let z=40.77+i*3.157;
   box(0x656c69,0,-.194,z+1.577,8.331,.449,3.164);
   box(0xa19a85,4.807,.013,z+1.582,1.377,.193,3.164);
   for(let j of [-1,1]){
    const x=j*4.062,paint=i%2?0x247553:cream,A=z,B=z+3.157;
    box(green,x,.23,z+1.579,.188,.309,3.17);
    box(paint,x,1.791,z+1.578,.199,.241,3.161);
    box(cream,x,.991,z,.162,1.684,.199);
    for(let k of [-1,1])box(green,x,1.023,z+1.576,.129,.161,3.361,[k*.421,0,0]);
    box(cream,x,1.791,z,.248,.451,.548);
    for(let q of [-1,1])for(let h of [1.693,1.842])obj(speck,silver,x-j*.125,h,z+.163*q,.057,.057,.057);
    if(i%2===0&&(j===-1||i>=4)){
     cyl(al,x,2.899,z,.028,2.144);
     let a=add(new T.PlaneGeometry(.434,1.148,3,5),new T.MeshLambertMaterial({color:pick([0x5daaeb,0xe5b933,0xcf5c36,0x52a365]),side:T.DoubleSide}));
     a.rotation.y=.81*j;a.position.set(x-.228,3.162,z);riverFlags.push(a)
    }
   }
   for(let s of [0,1])cyl(green,5.467,.684,z+s*1.579,.029,1.117);
   pipe(green,[5.466,1.208,z],[5.466,1.208,z+3.158],.039)
 }
 for(let i=0;i<5;i++)park(-1.878,42.768+6.401*i,true,pi,.042);
 for(let i=0;i<6;i++)park(2.842,43.69+i*4.681,false,pi,.047);
 for(let [x,z,r]of [[4.831,49.86,0],[4.703,58.06,.07],[-6.854,33.23,1.023],[7.977,27.81,1.77]]){
  reader(x,z>40?.117:.049,z,r,z>40?0xc5b192:green,0xd39166,0x2c2420);
  if(z<40)cyl(0x327146,x,1.769,z,.186,.09,1)
 }
 // A second, angled truss in the background. The geometry does not extend the tour through it.
 const altA=[-10.712,72.075],altB=[-46.713,46.196];
 tan(0x435e52,altA,altB,-.121,.621,5.742);
 for(let s of [-1,1])for(let h of [.269,1.581])tan(s<0?green:cream,[altA[0]-s*1.531,altA[1]+s*2.08],[altB[0]-s*1.531,altB[1]+s*2.08],h,.164,.192);
 for(let i=0;i<14;i++){
  let x=altA[0]+(altB[0]-altA[0])*i/14,z=altA[1]+(altB[1]-altA[1])*i/14;
  for(let s of [-1,1]){
   let q=x-s*1.531,w=z+s*2.08;
   cyl(cream,q,.945,w,.09,1.304);pipe(green,[q,.298,w],[q-2.569,1.602,w-1.848],.067)
  }
 }
 box(0x65726f,-48.613,-.479,44.141,18.853,.984,16.381);
 box(0x7c856b,0,-.631,118.2,306,1.273,93);
 // Small waterside homes supported above brown water, and an indistinct distant skyline.
 for(let i=-17;i<=17;i++){
  if(abs(i)<2)continue;
  let x=i*7.328,z=67.453+rand()*5.281,h=2.537+rand()*2.141;
  let paint=pick([0xe0c3a4,0xe6e1d8,0x74a29e,0x97adb2,0x8b8982]);
  for(let j of [-2,0,2])for(let q of [-1,1])cyl(0x665b4d,x+j*1.404,.314,z+4.573*q,.129,2.827);
  box(0x7e7360,x,1.227,z,7.105,.284,9.651);
  box(paint,x,1.355+h/2,z+.715,6.982,h,7.371);
  box(0x414f53,x,1.385+h*.42,z-3.031,4.643,h*.815,.15);
  box(pick([0xb0664b,0x657e83,0x809b96,0x7d6d58]),x,1.752+h,z,7.341,.217,10.384,[-.091,0,0]);
  if(i%2===0)box(0xe8dfca,x,h+3.198,z+.55,6.436,2.715,6.853);
  if(i%4===0)tree(x+1.525,78.243,10.171,4.892,i)
 }
 for(let j of [-1,1]){
   const x=j*7.358;
   cyl(0xbebfb3,x,3.736,37.864,.067,7.436);
   pipe(0x8d9696,[x,7.366,37.864],[x-1.15*j,7.764,37.853],.063);
   box(0x65727b,x-1.229*j,7.709,37.841,.644,.118,.212)
 }

 const dock=section('Cầu dẫn · Bến nổi',dockStart);
 // Distant cross traffic on the river gives a sense of scale; it is not a second named service.
 const boatStart=start();
 box(0x324d51,0,-.533,0,26.131,1.154,5.454);
 box(0xaf5441,0,-.63,0,26.184,.351,5.492);
 box(0x7a6e62,-2.118,.535,0,16.137,.993,4.394);
 box(0xeee6d5,9.308,1.351,0,4.385,2.869,4.943);
 box(0x345062,9.308,2.338,0,4.426,.629,4.982);
 box(0x648579,9.308,2.906,0,4.966,.172,5.53);
 cyl(0x8a8e87,9.658,4.319,0,.057,2.653);
 for(let i=0;i<10;i++)for(let j of [-1,1])obj(donut,tire,-11.745+i*2.611,-.065,2.767*j,.434,.434,.605);
 const skiff=section('Tàu hàng xa bờ',boatStart);
 let lastT=0;
 function animate(seconds=0){
   lastT=seconds;
   seaMat.uniforms.clock.value=seconds%1000;
   for(let i=0;i<riders.length;i++){
     const a=riders[i],k=floor(i/2),s=i%2;
     let p=max(0,min(1,(seconds-9.47-.31*s-.637*k)/(9.11+.134*k)));
     // Smooth departure and stop. Keep the final positions on the clear center of the deck.
     const ease=p*p*(3-2*p),run=(22.85+k*.948)*ease,z=32.23+k*3.938+.362*s-run;
     const blend=q=>{q=max(0,min(1,q));return q*q*(3-2*q)};
     const y=.044+.103*blend((24.43-z)/2.97)-.037*blend((20.96-z)/1.5);
     a.motion={x:.193+s*1.392+.147*sin(p*pi+k*.5),z,y,
       spin:run,yaw:pi+.031*cos(pi*p+k*.5),brake:p>.69,lean:.013*sin(2*pi*p)};
   }
   for(let i=0;i<riverFlags.length;i++){
     let a=riverFlags[i],v=a.geometry.attributes.position;
     for(let k=0;k<v.count;k++)v.setZ(k,(.14-v.getY(k)*.11)*sin(4.15*seconds+i+v.getY(k)*3.001));
     v.needsUpdate=true
   }
 }
 scene.onBeforeRender=(_,sc,camera)=>{
   let x=camera.position.x,stage=x>100?0:x< -100?2:1,shift=stage===2?-210:0;
   let ref=stage===0?210:shift;
   dome.position.x=distant.position.x=water.position.x=ref;
   approach.visible=stage===0;dock.visible=stage===1;
   seaMat.uniforms.stage.value=stage;
   vessel.visible=stage!==0;vessel.position.x=shift;
   for(let {a,j} of ramps){a.visible=stage!==0;a.position.x=shift;a.rotation.x=(stage===2||j===-1)?-.204*j:0}
   riderGroup.visible=stage!==0;riderGroup.position.x=shift;
   if(stage!==0){
    riders.forEach((a,i)=>{
     const k=floor(i/2),s=i%2;
     if(stage===2)Object.assign(a.draw,{x:.193+s*1.392-.147*sin(k*.5),y:.11,z:9.38+k*2.99+.362*s,yaw:pi,lean:0,brake:false,spin:0});
     else Object.assign(a.draw,a.motion)
    });
    riderFleet.step()
   }
   distant.position.z=stage===2?5.773*sin(lastT*.084):0;
   skiff.visible=stage!==0;
   skiff.position.set(shift+29.838+34.673*sin(.04*lastT),.074*sin(lastT*1.07),-63.14+(stage===2?24.283+14.04*sin(.052*lastT):0));
   skiff.rotation.y=.839;
   // Level changes happen before drawing the first frame of the new view.
   scene.updateMatrixWorld(true)
 };
 animate(0);

 const events=[];
 function shot(time,position,target,title,caption,cut=false){events.push({time,position,target,title,caption,cut})}
 shot(0,[209.474,4.372,16.086],[210.937,3.29,-2.631],'Phà Bình Khánh · Nhà Bè','Rời trung tâm theo đường Huỳnh Tấn Phát, qua cầu Phú Xuân rồi đến bến phà Bình Khánh.');
 shot(3.925,[212.976,2.416,11.391],[210.756,3.361,-1.016],'Bảng chỉ làn','Bảng điện tử treo trên đường vào bến. Bên phải hàng ô tô là lối tập trung xe máy.');
 shot(6.31,[213.271,1.711,8.443],[215.991,2.276,-2.781],'Hàng chờ qua phà','Phía bên kia dải phân cách xanh trắng, xe máy xếp thành hàng dưới mái vòm.');
 shot(9.064,[213.37,1.752,4.535],[217.33,2.169,-4.243],'Dưới mái xanh','Những thanh giằng và cột sơn xanh chạy dọc khu chờ có mái che.');
 shot(9.7,[4.844,2.507,48.716],[3.276,1.839,31.875],'Cầu dẫn ra sông','Từ bờ Nhà Bè, cầu dẫn đưa người và xe ra bến nổi trên sông Soài Rạp.',true);
 shot(12.4,[4.972,2.086,40.796],[1.627,2.341,22.367],'Bến nổi','Nhìn qua hàng dầm xanh trắng, phía trước là khoảng sân rộng nối với đầu phà.');
 shot(14.86,[5.873,1.806,34.673],[.457,1.994,18.326],'Từ bến lên phà','Tấm thép có gờ nối mặt bến với sàn chở xe. Các hàng xe máy tiến dần vào khoang.');
 shot(18.22,[5.091,1.691,29.547],[.256,1.697,16.488],'Khoang chở xe','Giữa ô tô và thành phà là những hàng xe máy. Nhìn lên cao có thể thấy buồng lái.');
 shot(20.92,[4.869,1.77,26.878],[-.934,3.081,15.137],'Bình Khánh K','Dáng phà, cửa khoang và hai buồng lái được dựng theo ảnh chiếc Bình Khánh K.');
 shot(21.55,[-205.914,1.745,7.941],[-208.625,1.63,-4.91],'Trên sông Soài Rạp','Hai hàng ô cửa dọc thành phà đưa ánh sáng từ mặt sông vào khoang chở xe.',true);
 shot(24.61,[-205.92,1.69,2.941],[-204.015,1.558,-2.621],'Nhìn qua thành phà','Nhìn qua hàng ghế sát mạn, có thể thấy nước sông màu phù sa và những con tàu ở phía xa.');
 shot(28.053,[-205.933,1.744,-4.372],[-207.58,1.473,-13.822],'Hai đầu phà','Bên dưới mái che, lối đi kéo dài đến phần boong mở ở đầu bên kia.');
 shot(31.391,[-205.96,1.74,-13.373],[-208.43,1.124,-24.962],'Nhìn về phía Cần Giờ','Từ boong nhìn về phía Bình Khánh, bờ bên kia hiện lên thấp thoáng qua một khoảng sông rộng.');
 shot(32.09,[-183.371,6.104,-25.418],[-210.543,2.114,-4.916],'Giữa dòng','Từ ngoài sông có thể thấy dải đỏ chạy dọc thân phà và những lốp cao su bên mạn.',true);
 shot(35.19,[-178.653,7.939,-15.476],[-210.568,2.368,-1.44],'Vệt nước sau phà','Sóng tách ra hai bên mạn. Trên mặt nước phù sa, bóng sơn đỏ xanh vỡ thành những vệt ngắn.');
 shot(38.42,[-174.509,9.293,-4.586],[-210.568,2.107,1.685],'Qua phà, tiếp tục theo Rừng Sác','Đến bờ Bình Khánh còn một chặng đường bộ theo tuyến Rừng Sác để đi sâu vào Cần Giờ.');
 const spots=[2,6,9].map(i=>{let{position,target,title,caption}=events[i];return {position,target,title,caption}});
 spots[1].title='Mặt bến nổi';spots[1].caption='Nhìn từ bến sang cửa khoang, qua tấm thép có gờ nối giữa hai mặt sàn.';
 function allow(x,z){
   if(x>100)return x>=213.004&&x<=213.57&&z>1.554&&z<18.461;
   if(x< -100)return x> -206.585&&x< -205.369&&z> -16.531&&z<15.995;
   return x>4.178&&x<10.701&&z>24.629&&z<39.837&&!(abs(x-7.977)<.588&&abs(z-27.81)<.554)&&!(abs(x-7.358)<.476&&abs(z-37.864)<.476)
 }
 const source=[
  {title:'Ảnh thực địa · Biển điện tử và bảng chỉ làn trước bến',url:'https://www.mangrovevn.com/post/ph%C3%A0-b%C3%ACnh-kh%C3%A1nh-kinh-nghi%E1%BB%87m-%C4%91i-nhanh-kh%C3%B4ng-ch%E1%BB%9D-l%C3%A2u-khi-%C4%91%E1%BA%BFn-c%E1%BA%A7n-gi%E1%BB%9D' },
  {title:'TP.HCM · Lộ trình Huỳnh Tấn Phát, cầu Phú Xuân, phà Bình Khánh và Rừng Sác',url:'https://csgt-congan.hochiminhcity.gov.vn/wps/portal/Home/trang-chu/noi-dung-chi-tiet/tin-giao-thong/doi3_tuyenduong2-9'},
  {title:'TP.HCM · Tuyến phà Bình Khánh trên sông Soài Rạp',url:'https://csgt-congan.hochiminhcity.gov.vn/wps/portal/Home/trang-chu/noi-dung-chi-tiet/tin-giao-thong/claithuy_ttruyenluatgiaothongphabinhkhanh'},
  {title:'Người Lao Động · Ảnh phà Bình Khánh K và bến nổi',url:'https://nld.com.vn/khi-nao-2-chiec-pha-tai-tro-cho-ben-pha-binh-khanh-dua-vao-van-hanh-196251002082140922.htm'},
  {title:'Thanh Niên · Mái che và dòng xe máy bên bến',url:'https://thanhnien.vn/ngay-dau-nghi-le-29-dong-nghet-nguoi-cho-pha-binh-khanh-di-can-gio-185230901101122068.htm'},
  {title:'Thanh Niên · Ảnh cầu dẫn và lối đi bên cạnh làn xe',url:'https://thanhnien.vn/qua-le-pha-binh-khanh-va-pha-cat-lai-se-tang-gia-den-33-185250425141025701.htm'},
  {title:'Dân trí · Tổng thể bến phà nhìn từ trên cao',url:'https://dantri.com.vn/thoi-su/nguoi-dan-va-vat-nhieu-gio-cho-qua-pha-binh-khanh-di-can-gio-choi-tet-20220101142953263.htm'}
 ];
 return{id:'binhkhanh',title:'Phà Bình Khánh',subtitle:'Nhà Bè · Sông Soài Rạp · Hướng Cần Giờ',scene,shots:events,trafficStats(){return allFleets.map(v=>v.stats())},spots,spawn:spots[0],bounds:{min:[-207,-18],max:[214,41]},allow,animate,source,
 note:'Ba góc dựng rời theo ảnh tại bến và ảnh phà Bình Khánh K. Vị trí xe, bờ sông, kích thước, sóng nước và thời gian qua phà đều là minh họa. Không phải sơ đồ luồng xe, lịch chạy hay thông tin khai thác hiện thời.'}
}
