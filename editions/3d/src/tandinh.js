/* Tân Định • Independent exterior and nave studies from published photographs.
   Deliberately separate: not a floor plan or an assertion that visits are possible. */
export function build(api) {
 const T=api.T,scene=new T.Scene(),p=Math.PI,V=(...q)=>new T.Vector3(...q);
 scene.background=new T.Color(0x80b7ed);scene.fog=new T.Fog(0xdedbe3,58,151);
 let zone=0;
 const levels=[new T.Group(),new T.Group()];scene.add(...levels);
 levels[0].name='Đường Hai Bà Trưng';levels[1].name='Lòng nhà thờ • Góc nhìn tư liệu';
 levels[0].add(new T.HemisphereLight(0xfff7f2,0xc7b1b7,1.78));
 const sun=new T.DirectionalLight(0xfff2de,2.04);sun.position.set(12,28,23);levels[0].add(sun);
 levels[1].add(new T.HemisphereLight(0xffefce,0xccab97,1.82));
 const insideLight=new T.DirectionalLight(0xffdfc8,1.11);insideLight.position.set(-3,16,8);levels[1].add(insideLight);
 for(let z of [-83,-96,-107,-117]){let l=new T.PointLight(0xffe4bb,165,18,2);l.position.set(0,8,z);levels[1].add(l)}
 let seed=152;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const st=new T.MeshStandardMaterial({roughness:.86}),emit=new T.MeshBasicMaterial({toneMapped:false}),m=new T.Object3D(),instances=new Map(),cache=new Map();
 const cube=new T.BoxGeometry(1,1,1),orb=new T.SphereGeometry(1,10,7),small=new T.SphereGeometry(1,6,4),cyl=new T.CylinderGeometry(1,1,1,10),cone=new T.CylinderGeometry(.38,1,1,17);
 function store(g,c,mat){
  const k=zone+'-'+g.id+'-'+mat.id;if(!instances.has(k))instances.set(k,{g,mat,list:[],zone});
  m.updateMatrix();instances.get(k).list.push([m.matrix.clone(),c]);
 }
 function put(g,c,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0,mat=st){
  m.position.set(x,y,z);m.rotation.set(rx,ry,rz,'YXZ');m.scale.set(w,h,d);store(g,c,mat);
 }
 const B=(...v)=>put(cube,...v),S=(...v)=>put(orb,...v),D=(...v)=>put(small,...v),C=(c,x,y,z,r,h)=>put(cyl,c,x,y,z,r,h,r),
 lamp=(x,y,z,r)=>put(orb,0xffe4a3,x,y,z,r,r,r,0,0,0,emit);
 function rod(c,a,b,r=.035){
  a=V(...a);b=V(...b);let dir=b.clone().sub(a);
  m.position.copy(a).lerp(b,.5);m.scale.set(r,dir.length(),r);m.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize());store(cyl,c,st);
 }
 function arc(c,x,y,z,w,h,r,dep,theta=0){
  const id='arc'+Math.round(r/w*1500);
  if(!cache.has(id)){let q=new T.Shape();q.moveTo(1,0);q.absarc(0,0,1,0,p,false);if(r<w){let a=1-r/w;q.lineTo(-a,0);q.absarc(0,0,a,p,0,true)}q.closePath();cache.set(id,new T.ExtrudeGeometry(q,{depth:1,curveSegments:9,bevelEnabled:false}));}
  put(cache.get(id),c,x,y,z,w,h,dep,0,theta);
 }
 function ring(c,x,y,z,w,h,r,tilt=0){
  let k='ring'+Math.round(r/w*900);if(!cache.has(k))cache.set(k,new T.TorusGeometry(1,r/w,5,25));
  put(cache.get(k),c,x,y,z,w,h,w,tilt);
 }
 function bloom(c,x,y,z,r,n=7){
  for(let j=0;j<n;j++){let a=p*2*j/n;D(c,x+Math.cos(a)*r*.52,y+Math.sin(a)*r*.52,z,.49*r,.21*r,.18*r,0,0,a)}
  D(c,x,y,z,.3*r,.3*r,.29*r)
 }
 function beam(c,a,b,r=.041){
  a=V(...a);b=V(...b);let dir=b.clone().sub(a);
  m.position.copy(a).lerp(b,.5);m.scale.set(r,dir.length(),r);m.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize());store(cube,c,st);
 }
 const tri=new T.Shape();tri.moveTo(-.5,0);tri.lineTo(.5,0);tri.lineTo(0,1);tri.closePath();
 const gable=new T.ExtrudeGeometry(tri,{bevelEnabled:false,depth:1,curveSegments:1});

 const sides=[-1,1],angles=[0,p*.5,p,-p*.5],pink=0xef719c,deep=0xc23f6e,pale=0xf395b2,white=0xfff7eb,
 trim=0xf5d9d3,iron=0x423b4c,glass=0x342739,wood=0x66313b,shut=0x833f4e,base=0xb65470,tile=0xb85539;
 const oct=new T.CylinderGeometry(1,1,1,8),sharp=new T.CylinderGeometry(.007,1,1,8),cap=new T.CylinderGeometry(.59,1,1,8),cir=new T.TorusGeometry(1,.115,4,20),thin=new T.TorusGeometry(1,.059,5,24);
 function wall(x,z,angle=0){
  let f=Math.cos(angle),g=Math.sin(angle);
  const P=(u,v,q=0)=>[x+u*f+q*g,v,z-u*g+q*f];
  const box=(c,u,v,q,w,h,d,rot=0)=>B(c,...P(u,v,q),w,h,d,0,angle,rot);
  const arch=(c,u,v,q,w,h,r,d)=>arc(c,...P(u,v,q),w,h,r,d,angle);
  const disc=(c,u,v,q,r,d=.11)=>put(cyl,c,...P(u,v,q),r,d,r,p/2,angle);
  const circle=(c,u,v,q,w,h=w,slim=false)=>put(slim?thin:cir,c,...P(u,v,q),w,h,w,0,angle);
  const flower=(c,u,v,q,r,n=6)=>{
   for(let i=0;i<n;i++){
    let a=p*2*i/n;D(c,...P(u+r*.57*Math.cos(a),v+r*.57*Math.sin(a),q),r*.423,r*.197,r*.18,0,angle,a)
   }
   D(c,...P(u,v,q),r*.22,r*.22,r*.22)
  };
  const portal=(u,v,w,h,fill,edge,bars=0,k=.0)=>{
   let r=w/2,t=w*.079,top=v+h;
   box(fill,u,v+h/2,k,w,h,.127);arch(fill,u,top,k,r,r,r,.069);
   for(let s of sides)box(edge,u+s*(r+t/2),v+h/2,k+.097,t,h,.17);
   arch(edge,u,top,k+.013,r+t,r+t,t,.17);
   box(edge,u,v,k+.056,w+2.91*t,t*1.2,.355);
   if(bars>0)for(let j=0;j<bars;j++)box(shut,u,v+(j+.5)*h/bars,k+.086,w*.925,h/bars*.55,.084);
   if(bars<0){
    for(let s of sides)box(wood,u+s*w*.232,v+h*.493,k+.094,w*.437,h*.973,.086);
    for(let j=0;j<8;j++){let a=(j+.5)*p/8;beam(wood,P(u,top,k+.102),P(u+r*.954*Math.cos(a),top+r*.954*Math.sin(a),k+.101),.054)}
    for(let s of sides)for(let j=0;j<3;j++)box(0x552334,u+s*w*.226,v+h*(.18+.31*j),k+.154,w*.316,h*.253,.063);
    for(let s of sides)box(0xb88752,u+s*w*.037,v+h*.515,k+.20,.049,h*.156,.083)
   }
  };
  return {P,box,arch,disc,circle,flower,portal}
 }
 function pinnacle(x,y,z,r,h){
  put(oct,deep,x,y+.083*h,z,r,.157*h,r,0,p*.125);
  put(oct,white,x,y+.175*h,z,r*1.08,.056*h,r*1.08,0,p*.125);
  put(sharp,pink,x,y+.567*h,z,r*.873,h*.739,r*.873,0,p*.125);
  for(let i=0;i<4;i++){
   let a=i*p/2+p/4;beam(white,[x+.84*r*Math.cos(a),y+.201*h,z+.84*r*Math.sin(a)],[x,y+.922*h,z],.077*r)
  }
  D(white,x,y+.966*h,z,r*.156,r*.25,r*.156)
 }
 // Three successive red roofs and arched galleries.
 B(pink,0,8.127,-30.42,13.32,16.254,49.38);B(pink,0,5.34,-30.42,21.36,10.68,49.38);B(deep,0,3.337,-30.42,26.32,6.674,49.38);
 function sloping(s,x1,x2,y1,y2,z,len){
  let a=Math.atan2(y1-y2,x2-x1);
  B(tile,s*(x1+x2)/2,(y1+y2)/2,z,Math.hypot(x2-x1,y2-y1),.196,len,0,0,-a*s);
  for(let j=0;j<15;j++){
   let u=(j+.5)/15;
   B([0xb04d36,0xc66748,0xc95d43][j%3],s*(x1+(x2-x1)*u),y1+(y2-y1)*u+.108,z,.122,.098,len+.04,0,0,-a*s)
  }
  B(white,s*x2,y2-.058,z,.181,.276,len+.072)
 }
 for(let s of sides){
  sloping(s,0,6.91,20.294,16.234,-30.37,50.25);sloping(s,6.51,11.02,13.19,10.71,-30.37,50.23);sloping(s,10.60,13.56,8.07,6.76,-30.37,50.18);
  B(trim,13.23*s,.39,-30.42,.25,.78,49.39);B(white,13.26*s,.864,-30.42,.226,.145,49.38);
  for(let j=0;j<10;j++){
   let z=-7.68-j*4.881,a=s*p/2;
   const G=wall(13.164*s,z,a),H=wall(10.69*s,z,a),J=wall(6.67*s,z,a);
   G.portal(0,.227,3.128,3.188,0x874760,pale,0,.01);G.arch(white,0,3.405,.201,1.894,1.894,.089,.248);
   G.box(pink,-2.19,3.435,.157,.508,6.51,.625);
   for(let y of [.537,1.12,3.44,5.83,6.315])G.box(white,-2.19,y,.242,.728,.173,.746);
   G.flower(white,0,5.957,.131,.455); G.box(white,0,.94,.131,3.31,.18,.20);
   for(let q=-3;q<4;q++)G.box(pink,q*.426,.555,.171,.151,.759,.245);
   H.circle(white,0,9.3,.135,.927);H.disc(deep,0,9.3,.12,.811);
   H.flower(white,0,9.3,.204,.721,8);H.box(white,2.013,9.238,.146,.188,2.543,.314);
   for(let q of sides)J.portal(.755*q,13.32,.904,1.51,glass,white,3);
   J.box(white,2.081,14.05,.15,.238,4.18,.32);
  }
 }
 // Lower towers with paired openings, medallions and pinnacles.
 for(let s of sides){
  let x=s*8.58;
  B(pink,x,7.56,-5.236,7.98,15.13,8.418);
  B(pale,x,7.763,-1.21,6.913,14.539,.622);
  const F=wall(x,-.885);
  F.portal(0,.26,3.199,3.349,glass,white,-1);
  F.arch(trim,0,3.60,.208,2.11,2.11,.136,.155);
  F.flower(white,0,6.209,.263,.665,8);
  for(let j of sides){F.portal(j*1.115,7.46,1.326,3.937,glass,white,9);F.box(white,j*2.151,9.434,.118,.138,4.524,.23)}
  F.circle(white,0,12.747,.182,.761);F.disc(deep,0,12.747,.141,.667);F.flower(white,0,12.747,.224,.615,8);
  F.arch(white,0,11.179,.16,2.262,2.691,.151,.178);
  put(gable,pink,x,14.876,-1.786,7.926,3.278,1.067);
  for(let k of sides) {
   beam(white,[x+3.99*k,14.982,-.671],[x,18.178,-.671],.221);
   beam(white,[x+3.57*k,14.629,-.669],[x,17.388,-.669],.145);
   for(let j=0;j<4;j++){
    let t=(j+.46)/4;
    F.box(white,k*3.32*t,16.42-2.39*t,.25,.113,.81,.283);
   }
   let tx=x+k*3.476;
   B(pink,tx,7.866,-1.07,1.069,15.46,1.414);
   for(let z of [-.328,-8.647])pinnacle(tx,15.21,z,.79,4.606);
   for(let y of [.75,1.18,3.59,6.79,7.299,14.641,15.059])B(white,tx,y,-.818,1.278,.143,1.439);
   B(white,tx,10.63,-.31,.169,6.26,.232)
  }
  for(let y of [.236,6.707,7.16,14.396])F.box(white,0,y,.135,7.628,.165,.388);
  pinnacle(x,17.51,-1.22,.651,4.497);
  for(let k of sides)F.flower(white,k*2.57,5.226,.174,.428,6);
  const G=wall(s*12.582,-5.13,s*p*.5);
  for(let k of sides)G.portal(k*1.756,.52,2.367,3.522,wood,white,-1);
  G.portal(0,8.241,2.617,3.674,glass,white,9);G.box(white,0,7.32,.223,8.34,.374,.398);
  for(let j=0;j<4;j++)B(0xb59b90,x,.064+j*.055,-.008-.25*j,5.064,.105,1.105);
 }
 // The shaft is not a duplicate of the two flank towers.
 B(pink,0,17.211,-3.484,8.953,34.42,9.053);
 for(let y of [.57,1.256,6.24,9.22,9.619,17.622,18.069,24.813,25.343,31.741,32.307,34.401]){
  B(deep,0,y-.173,-3.48,9.329,.203,9.392);
  B(white,0,y,-3.48,9.531,.220,9.623)
 }
 for(let s of sides)for(let t of sides){
  let x=4.191*s,z=-3.48+4.233*t;
  B(pale,x,17.319,z,1.023,34.58,1.068);
  for(let v of [.493,-.493])B(white,x+.525*s,17.338,z+v,.174,34.43,.152);
  for(let v of [-.482,.482])B(white,x+v,17.338,z+.548*t,.135,34.412,.17);
  for(let y of [.617,1.184,6.151,9.302,17.689,18.141,24.813,25.31,31.809,32.36,34.158])
   B(white,x,y,z,1.312,.258,1.316);
  pinnacle(x,34.316,z,.91,5.28)
 }
 for(let a of angles){
  let F=wall(Math.sin(a)*4.53,-3.48+Math.cos(a)*4.531,a);
  if(a===0){
   F.portal(0,.263,3.945,3.639,glass,white,-1,.01);
   F.arch(trim,0,3.901,.211,2.629,2.265,.157,.157);
   for(let k of sides){
    F.box(white,k*2.512,2.139,.303,.173,3.577,.214);
    F.box(white,k*2.68,.621,.349,.708,.58,.623)
   }
   F.circle(white,0,7.755,.151,1.189);F.disc(deep,0,7.755,.104,1.065);F.flower(white,0,7.755,.198,1.071,9);
   for(let s of sides)F.flower(white,2.613*s,7.762,.196,.609,7)
  }
  for(let j=-1;j<=1;j++){
   F.portal(1.939*j,10.184,1.283,5.13,glass,white,12);
   F.portal(1.944*j,26.098,1.316,4.097,glass,white,10);
   F.arch(pale,1.944*j,30.196,.168,.926,.913,.071,.137)
  }
  for(let j of sides){
   F.box(white,j*3.345,13.564,.136,.191,7.411,.247);F.box(white,j*3.346,28.601,.137,.195,5.734,.253);
   F.box(white,j*3.328,21.447,.137,.201,6.44,.238);
   F.flower(white,2.668*j,19.29,.18,.471);F.flower(white,2.668*j,23.311,.18,.471)
  }
  F.circle(white,0,21.512,.204,2.396);F.circle(deep,0,21.512,.387,2.086);F.disc(white,0,21.512,.419,1.977,.31);F.circle(iron,0,21.512,.593,1.874,1.874,true);
  for(let j=0;j<12;j++){let q=2*p*j/12;F.box(iron,1.54*Math.sin(q),21.512+1.54*Math.cos(q),.629,.104,.332,.073,-q)}
  for(let [q,l] of [[-1.15,1.11],[.77,1.497]])beam(iron,F.P(0,21.512,.695),F.P(l*Math.sin(q),21.512+l*Math.cos(q),.693),.114);
  F.disc(iron,0,21.512,.722,.164,.146);
  for(let j=-4;j<=4;j++){
   F.box(white,.753*j,33.267,.136,.289,1.113,.297);
   F.arch(white,.753*j,33.748,.113,.396,.347,.125,.23)
  }
 }
 put(oct,pink,0,34.817,-3.484,4.653,1.06,4.653,0,p/8);put(oct,white,0,35.21,-3.484,4.708,.316,4.708,0,p/8);
 put(sharp,pink,0,42.34,-3.484,4.628,14.36,4.628,0,p/8);
 for(let j=0;j<8;j++){
  let q=p*.125+p*j/4;
  beam(white,[4.679*Math.cos(q),35.213,-3.484+4.679*Math.sin(q)],[0,49.52,-3.484],.138);
  for(let i=1;i<=5;i++){
   let v=i/6.5,r=4.642*(1-v);D(white,r*Math.cos(q),35.213+14.319*v,-3.484+r*Math.sin(q),.178,.226,.177)
  }
 }
 for(let a of angles){
  let F=wall(Math.sin(a)*4.11,-3.484+Math.cos(a)*4.11,a);
  const pt=F.P(0,35.804,-.668);put(gable,pink,...pt,2.47,2.881,.933,0,a);
  for(let k of sides)beam(white,F.P(1.265*k,35.831,.301),F.P(0,38.724,.301),.128);
  F.circle(white,0,36.829,.347,.461);F.disc(deep,0,36.829,.299,.408)
 }
 S(0xa2774c,0,49.413,-3.484,.343,.37,.343);B(0x74573d,0,51.1,-3.484,.19,3,.185);B(0x74573d,0,51.83,-3.484,1.986,.198,.191);

 // Pavement along Hai Bà Trưng, open gateway and low fence.
 B(0xa39190,0,-.275,-6,180,.45,156);B(0x67636b,0,-.117,21,179,.218,21.02);
 for(let j=-18;j<=18;j++)B(0xddc594,j*4.6,.004,21,2.11,.012,.124);
 for(let side of sides){
  B(0xb8a39a,0,.019,21+side*10.853,178,.169,.51);
  B(0xdddad2,0,-.002,21+side*4.749,170,.017,.12)
 }
 for(let i=-15;i<=15;i++)for(let j=0;j<7;j++)B([0xbcaba8,0xc7b6ae,0xb6a49f][Math.floor(rand()*3)],i*1.666,.028,9.912-j*1.532,1.644,.071,1.511);
 for(let j=0;j<3;j++)B(0xe3c5af,0,.102+.092*j,2.251-.316*j,6.39-.217*j,.15,1.02);
 for(let s of sides){
  B(0xb79292,s*13.42,.271,8.624,12.31,.513,.366);
  for(let j=0;j<4;j++){
   let x=s*(7.269+4.101*j);
   B(pink,x,1.146,8.624,.712,2.286,.643);
   for(let y of [.257,1.963,2.241])B(white,x,y,8.624,.857,.182,.877);
   S(white,x,2.493,8.627,.256,.302,.256)
  }
  for(let j=0;j<54;j++){
   let x=s*(7.57+j*.219);
   B(iron,x,1.152,8.627,.052,1.367,.046);put(sharp,iron,x,1.909,8.625,.084,.171,.084)
  }
  for(let y of [.651,1.504,1.676])B(iron,s*13.426,y,8.63,12.164,.082,.069);
  for(let j=0;j<3;j++){
   let x=s*(14.652+1.916*j),z=2.368+j*.466;
   put(cone,0x805655,x,.574,z,.504,1,.504);D(0x466144,x,1.215,z,.56,.567,.55)
  }
 }
 function tree(x,z,h){
  C(0x634e47,x,h*.389,z,.208,h*.788);
  for(let j=0;j<7;j++){
   let q=j*2.497,dx=x+Math.sin(q)*2.049,dz=z+Math.cos(q)*1.955,y=h*.807+rand()*1.841;
   rod(0x665247,[x,h*.521,z],[dx,y,dz],.105);
   D([0x366453,0x5b8059,0x4d7253,0x588658][j%4],dx,y,dz,2.183,2.051,2.054)
  }
  D(0x71965c,x,h+.83,z,2.881,1.793,2.963);
  put(cyl,0x756766,x,.068,z,2.45,.011,2.335)
 }
 for(let s of sides){
  for(let j=0;j<5;j++)tree(s*((j===1&&s===1?27.04:21.04)+rand()*1.31),7.2-13.68*j,7.321+rand()*3.08);
  for(let j=0;j<6;j++){
   let h=14+rand()*9.26,x=s*38.35,z=.53-12.21*j;
   B([0xcebcb4,0xb8b9ac,0xc5b699][j%3],x,h*.5,z,11.472,h,12.064);
   for(let k=0;k<Math.floor(h/3.61);k++){B(0x65717c,x-s*5.784,2.29+3.66*k,z,.089,1.74,9.761);B(0xe1cbb6,x-s*5.889,1.226+3.66*k,z,.345,.32,11.762)}
  }
 }
 // Ochre arcaded parish buildings visible in the December 2026 aerial photograph.
 for(let j=0;j<2;j++){
  let x=-24.854,z=-13.67-j*25.58;
  B(0xe0b472,x,6.49,z,9.733,13.161,25.37);
  for(let s of sides)B(tile,x+s*2.471,13.932,z,5.465,.24,25.57,0,0,-s*.365);
  for(let k=0;k<7;k++){
   const F=wall(-19.97,z+(k-3)*3.614,p*.5);
   F.portal(0,.169,2.606,2.672,0x775444,white,0);
   for(let y of [5.32,9.34])F.portal(0,y,1.679,1.848,glass,white);
  }
  for(let y of [4.694,8.533,12.762])B(white,-19.92,y,z,.304,.261,25.26)
 }
 for(let j=-6;j<=6;j++){
  let h=11.165+rand()*12.736,x=8.689*j;
  B(j%2?0xc8c3ad:0x99a4a6,x,h*.5,-71.826,8.537,h,13.673);
  for(let k=0;k<Math.floor(h/3.44);k++)B(0x738494,x,2.31+3.41*k,-64.928,7.681,1.99,.206);
  tree(x,-58.81,8.72+rand()*3.23)
 }
 // Neutral low-rise silhouettes across the street, kept out of establishing shots.
 for(let j=-5;j<=5;j++){
  let h=8.35+rand()*8.82,x=7.183*j;
  B(j%2?0xbab3a1:0x909eaa,x,h*.5,68.31,7.092,h,14.23);
  for(let k=0;k<Math.floor(h/3.42);k++)B(0x53636d,x,2.32+3.41*k,61.124,6.052,1.86,.218)
 }
 // Interior: only the view from the central aisle toward the sanctuary.
 zone=1;
 const ochre=0xb9823d,gold=0xd5a456,ivory=0xe6d0b5,cream=0xe7d4bb,chestnut=0x572f27,oak=0x794532,slate=0x55413f;
 B(0xc9b093,0,-.114,-98.36,23.234,.193,51.51);
 B(ivory,0,8.5,-73.165,23.358,17.182,.521);B(cream,0,8.5,-123.65,23.512,17.182,.427);
 for(let s of sides){
  B(cream,s*11.48,7.601,-98.365,.417,15.26,50.937);
  B(cream,s*8.135,9.935,-98.365,6.395,.443,50.868);
  B(ivory,s*5.277,11.663,-98.365,.517,6.218,50.918);
  B(chestnut,s*11.171,.429,-98.365,.192,.87,50.334);
  for(let x of [.956,1.125,4.592,9.747])B(slate,s*x,.006,-95.184,.053,.021,42.136);
  for(let j=0;j<37;j++){
   let z=-74.558-j*1.071;
   for(let i=0;i<2;i++){
    let x=s*(2.897+5.154*i);
    let w=i===0?3.107:3.502;
    B(chestnut,x,.57,z+.134,w,.125,.406);B(oak,x,.907,z+.31,w,.421,.095,-.112);
    B(0x4a2a22,x,1.123,z+.318,w+.015,.078,.117,-.117);
    for(let k of sides){
     B(oak,x+.465*w*k,.543,z+.097,.097,1.043,.476);
     B(chestnut,x+.465*w*k,.101,z+.18,.146,.202,.716)
    }
    B(oak,x,.186,z+.611,w-.11,.065,.234)
   }
  }
  for(let j=0;j<9;j++){
   let z=-76.55-j*5.18,x=s*5.172;
   B(chestnut,x,1.388,z,.834,2.742,.847);
   for(let y of [.214,.464,2.374,2.592,2.729])B(y===2.729?gold:oak,x,y,z,.964,.113,.973);
   B(cream,x,4.499,z,.888,3.562,.871);
   for(let k of sides)for(let l of sides){
    C(white,x+k*.376,4.503,z+l*.379,.134,3.473);
    C(ochre,x+k*.376,6.252,z+l*.379,.183,.185)
   }
   for(let h of [6.035,6.19,6.363,6.601])B(h===6.19?gold:ivory,x,h,z,1.291,.124,1.225);
   for(let k=-2;k<=2;k++)D(gold,x-s*.574,6.386,z+k*.193,.104,.186,.075,0,0,-s*.48);
   if(j===8)continue;
   let mid=z-2.59;
   arc(cream,s*5.172-.442,6.59,mid,2.739,2.763,.495,.884,p*.5);
   arc(gold,s*5.172-.461,6.59,mid,2.472,2.565,.122,.922,p*.5);
   arc(white,s*5.172-.47,6.59,mid,2.646,2.711,.087,.941,p*.5);
   const H=wall(s*4.996,mid,-s*p*.5);
   H.portal(0,9.663,1.804,1.886,0x6a4836,white,6,.068);
   H.circle(ochre,0,12.46,.211,.547);H.flower(gold,0,12.46,.29,.461,8);
   const G=wall(s*11.214,mid,-s*p*.5);
   G.portal(0,1.538,2.22,3.747,0x534042,white,0,.031);
   for(let k=-1;k<=1;k++)for(let m=0;m<6;m++){
    let c=[0x6eabbc,0xe5b858,0x9e573e,0x6f847c,0x557794][(j+m+3*k+5)%5];
    G.box(c,k*.676,1.941+m*.601,.147,.611,.544,.061)
   }
   G.circle(gold,0,5.592,.153,.655);
   G.flower(0xadc6c1,0,5.587,.193,.578);
   G.box(chestnut,2.183,2.924,.274,.762,5.806,.666);
   G.box(ivory,2.183,7.187,.274,.761,2.986,.662);
   G.box(gold,2.183,8.596,.314,.977,.237,.896)
  }
 }
 for(let j=0;j<20;j++){
  let a=j*p/20,b=(j+1)*p/20,x1=5.25*Math.cos(a),x2=5.25*Math.cos(b),y1=12.698+3.37*Math.sin(a),y2=12.698+3.37*Math.sin(b);
  B(j%2?0xe7cdab:0xe8d1af,(x1+x2)/2,(y1+y2)/2,-98.365,Math.hypot(x2-x1,y2-y1)+.049,.214,50.69,0,0,Math.atan2(y2-y1,x2-x1))
 }
 for(let j=0;j<9;j++){
  let z=-76.55-j*5.18;
  arc(cream,0,12.698,z,5.244,3.375,.343,.436);
  arc(gold,0,12.698,z+.082,5.02,3.189,.121,.253);
  for(let s of sides){
   B(cream,s*4.879,9.663,z,.272,6.316,.426);
   B(gold,s*4.716,9.663,z,.091,6.316,.085)
  }
  if(j%2===0||j===7)continue;
  C(ochre,0,12.617,z,.043,6.777);
  C(ochre,0,9.465,z,.193,1.499);
  ring(gold,0,9.19,z,.907,.907,.041,p/2);
  ring(gold,0,9.632,z,.59,.59,.036,p/2);
  for(let k=0;k<12;k++){
   let a=2*p*k/12,x=.873*Math.cos(a),d=.873*Math.sin(a);
   rod(gold,[0,8.953,z],[x,9.189,z+d],.039);C(gold,x,9.341,z+d,.058,.308);lamp(x,9.552,z+d,.096);
   if(k%2)continue;
   rod(gold,[x,9.159,z+d],[0,8.593,z],.022);lamp(x*.601,9.833,z+.601*d,.078)
  }
  S(gold,0,8.673,z,.238,.298,.238);lamp(0,8.444,z,.158)
 }
 // Sanctuary: simplified statuary, carved stone altar, cross and sunburst.
 for(let j=0;j<4;j++){
  let z=-114.29-j*.393;
  B(0xd2c5b0,0,.094+j*.091,z-3.964,22.59,.174+j*.182,7.941);
  B(0x9e8874,0,.137+j*.181,z,22.64,.051,.07)
 }
 function figure(x,y,z,h,garment=0xddd1ba,mantle=0x9e603e){
  put(cone,garment,x,y+h*.351,z,h*.205,h*.68,h*.152);
  D(mantle,x,y+h*.53,z-.047*h,.182*h,.353*h,.129*h);
  D(0xaa7a55,x,y+h*.823,z,h*.11,h*.143,h*.101);
  D(0x644134,x,y+.892*h,z-.028*h,.121*h,.105*h,.104*h);
  for(let s of sides)rod(garment,[x+s*.134*h,y+h*.66,z],[x+s*.217*h,y+.471*h,z+.118*h],h*.055)
 }
 for(let s of sides)for(let j=1;j<8;j++){
  let x=s*4.47,z=-76.55-j*5.18;
  B(ochre,x,2.677,z,.664,.256,.868);B(ivory,x,2.894,z,.716,.179,.937);
  figure(x,2.951,z,1.644,0xe4d5c0,j%2?0x663e34:0x946052)
 }
 const back=wall(0,-123.353);
 for(let i=-1;i<=1;i++){
  let x=i*7.655;
  back.portal(x,.822,i===0?9.454:5.502,i===0?8.874:5.117,0xd1ae79,white);
  back.arch(gold,x,i===0?9.70:5.958,.19,i===0?4.72:2.716,i===0?4.72:2.716,.143,.225);
  if(i) {
   B(0x765440,x,2.814,-121.877,3.236,4.475,.628);B(cream,x,2.43,-121.423,4.607,.37,.813);
   for(let s of sides){C(cream,x+1.423*s,4.375,-121.669,.166,3.721);C(gold,x+1.423*s,6.173,-121.669,.224,.311)}
   arc(cream,x,6.284,-121.77,1.649,1.29,.215,.341);
   figure(x,2.65,-120.921,2.168,ivory,i<0?0x6e939b:0x6d4232)
  }
 }
 for(let j=-2;j<=2;j++){
  let x=1.551*j,h=5.38-.565*Math.abs(j);
  B(0xb18041,x,3.746,-122.414,1.42,5.953,.188);
  back.portal(x,1.261,1.133,h,0x795737,ivory,0,1.055);
  for(let t of sides){C(gold,x+.695*t,1.384+h*.5,-122.162,.091,h+.213);put(sharp,ivory,x+.695*t,h+2.035,-122.162,.169,1.287,.169)}
 }
 for(let j=0;j<50;j++){
  let a=j*p/25,r=j%2===0?3.174:2.693;
  beam(gold,[.721*Math.sin(a),9.511+.721*Math.cos(a),-122.91],[r*Math.sin(a),9.511+r*Math.cos(a),-122.92],.061)
 }
 ring(gold,0,9.511,-122.837,1.955,1.955,.084);
 B(chestnut,0,9.051,-121.923,.323,6.02,.272);B(chestnut,0,10.456,-121.921,3.56,.245,.25);
 figure(0,2.639,-120.974,2.661,ivory,0xa74837);
 B(ivory,0,1.442,-116.814,3.772,1.231,1.254);B(white,0,2.113,-116.814,4.041,.173,1.391);
 for(let j=-2;j<=2;j++){B(ochre,.686*j,1.495,-116.168,.543,.843,.102);bloom(ivory,.686*j,1.498,-116.064,.254,6)}
 for(let s of sides){
  for(let j=0;j<3;j++){
   let x=s*(2.223+j*.55);
   C(gold,x,1.373,-117.16,.046,1.21);C(gold,x,1.961,-117.16,.138,.095);C(white,x,2.27,-117.16,.07,.561);
   lamp(x,2.604,-117.16,.066)
  }
  for(let j=0;j<6;j++){
   let x=s*(.353+.577*j),z=-115.824;
   D(0x426048,x,.934,z,.449,.227,.326);
   for(let k=0;k<5;k++)D(k%2?0xe8d4b1:0xc6887e,x+rand()*.557-.266,1.029+rand()*.22,z+.21*rand(),.113,.103,.104)
  }
 }
 for(const {g,mat,list,zone} of instances.values()){
  const mesh=new T.InstancedMesh(g,mat,list.length);
  for(let i=0;i<list.length;i++){mesh.setMatrixAt(i,list[i][0]);mesh.setColorAt(i,new T.Color(list[i][1]))}
  mesh.instanceMatrix.needsUpdate=true;
  if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
  levels[zone].add(mesh);
 }

 scene.onBeforeRender=(_r,_s,camera)=>{
  const inside=camera.position.z< -66;
  levels[0].visible=!inside;levels[1].visible=inside
 };
 const shot=(time,position,target,title,caption,cut=false)=>({time,position,target,title,caption,cut});
 const shots=[
  shot(0,[-23.82,7.304,50.71],[0,19.981,-3.51],'Sắc hồng trên đường Hai Bà Trưng','Nhà thờ Thánh Tâm Chúa Giêsu, thường gọi là nhà thờ Tân Định, khánh thành ngày 16/12/1876.'),
  shot(4.56,[.26,4.386,47.701],[0,20.664,-3.52],'Một tháp chính, hai tháp phụ','Tháp chuông chính cao 52,6 m. Hai tháp thấp hơn ở hai bên có các ô cửa vòm ghép đôi.'),
  shot(8.9,[10.616,19.247,27.241],[0,27.963,-1.424],'Tháp đồng hồ','Phía trên mặt đồng hồ là các ô thoáng. Bên trong tháp có năm quả chuông nặng tổng cộng khoảng 5,5 tấn.'),
  shot(12.84,[16.46,30.162,13.44],[0,37.776,-2.843],'Chóp bát giác','Những đường gờ trắng gặp nhau dưới chân thánh giá bằng đồng cao 3 m.'),
  shot(16.535,[23.855,15.432,1.717],[8.531,10.525,-6.604],'Mái ngói đỏ','Ở góc này có thể thấy mái chính cao hơn hai lớp mái phụ dọc theo thân nhà thờ.'),
  shot(20.54,[18.636,5.434,-11.537],[12.337,5.951,-17.465],'Những ô tròn trên hành lang','Phía trên dãy vòm thấp, họa tiết hoa trắng nổi bật trên nền tường hồng.'),
  shot(21.311,[.08,1.798,-78.217],[0,4.835,-115.48],'Góc nhìn tư liệu · Lòng nhà thờ','Hai hàng cột và những vòm cuốn nối tiếp nhau dẫn mắt về cung thánh. Đây là góc nhìn ảo, không phải lối tham quan.',true),
  shot(25.61,[-.401,2.021,-88.38],[2.855,7.648,-99.34],'Đèn chùm và hàng cột','Bên dưới các vòm là những pho tượng đặt trên bệ. Sau hàng cột là dãy cửa kính màu.'),
  shot(30.15,[.232,1.869,-103.85],[0,5.126,-119.824],'Hướng về cung thánh','Giáo xứ từng nhận ba bàn thờ cẩm thạch từ Ý vào năm 1929. Bàn thờ mới được cung hiến trong dịp trùng tu năm 2021.'),
  shot(34.523,[.153,1.772,-111.335],[.105,5.406,-119.979],'Từ cuối lối đi giữa','Qua những hàng ghế gỗ là bậc cấp, bàn thờ và thánh giá. Góc xem dừng ở phía dưới bậc cấp.')
 ];
 const spots=[1,5,7,9].map(i=>{let {title,position,target,caption}=shots[i];return {title,position,target,caption}});
 spots[2].title='Lòng nhà thờ · Góc nhìn ảo';spots[2].position=[0,1.735,-94.092];spots[2].target=[0,5.127,-116.702];
 return {id:'tandinh',title:'Nhà thờ Tân Định',subtitle:'289 Hai Bà Trưng · Tháp hồng và lòng nhà thờ',
  source:[
   {title:'Tổng Giáo phận Sài Gòn · lịch sử, tháp chuông và các chi tiết kiến trúc',url:'https://tgpsaigon.net/bai-viet/giao-xu-tan-dinh-xua-va-nay-43269'},
   {title:'VnExpress · ảnh mặt bên, cung thánh và tình trạng đón khách, 13/12/2026',url:'https://vnexpress.net/nha-tho-hong-tan-dinh-khoac-ao-moi-don-tuoi-150-5155052.html'},
   {title:'Tổng Giáo phận Sài Gòn · hình ảnh lòng nhà thờ, tháng 6/2026',url:'https://tgpsaigon.net/bai-viet/le-kinh-thanh-tam-chua-giesubon-mang-150-nam-nha-tho-tan-dinh-89315'},
   {title:'Tổng Giáo phận Sài Gòn · cung hiến bàn thờ mới năm 2021',url:'https://tgpsaigon.net/bai-viet/le-cung-hien-ban-tho-moi-va-ta-on-hoan-tat-trung-tu-nha-tho-tan-dinh-ngay-16122021-64768'},
   {title:'Thanh Niên · mặt tiền nhìn từ đường Hai Bà Trưng, tháng 12/2026',url:'https://thanhnien.vn/nha-tho-tan-dinh-o-tphcm-co-gi-moi-truoc-dau-moc-150-nam-tuoi-185261209225043366.htm'},
   {title:'Giáo xứ Tân Định · thông báo của giáo xứ',url:'https://www.giaoxutandinh.net/thong-bao/'}
  ],
  note:'Theo VnExpress ngày 13/12/2026, giáo xứ tạm ngừng đón khách tham quan trong thời gian thi công. Ngoại thất và lòng nhà thờ được dựng riêng theo ảnh, không phải bản quét hay hướng dẫn vào tham quan. Hoa văn, tượng, kính màu, nhà lân cận đã giản lược; không dựng trang trí thời vụ.',
  scene,shots,spots,spawn:{position:[.145,1.734,47.358],target:[0,20.48,-3.1]},bounds:{min:[-18.74,-113.156],max:[19.731,54.14]},
  allow(x,z){
   const u=Math.abs(x);
   if(z<-66)return u<1.014&&z>-113.124&&z<-76.858;
   if(z<-45.86)return false;
   if(z>7.732&&z<9.526&&u>6.57)return false;
   if(z<2.997&&u<14.184)return false;
   if(z<6.274&&z>-.986&&u>13.533)return false;
   return u<19.256&&z<54.134
  }
 };
}

