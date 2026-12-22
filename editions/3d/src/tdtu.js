// 19 Nguyễn Hữu Thọ. Building G, illustrated study based on public TDTU photographs and panoramas.
// No downloaded photographs, panoramas, textures or external calls are used at runtime.
export function build(api){
 const T=api.T,scene=new T.Scene(),{PI:pi,sin,cos,abs,atan2,hypot,min,max,sqrt,round,floor}=Math,tau=pi*2,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
 let seed=720163;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),pick=a=>a[floor(rand()*a.length)];
 const chalk=0xf9f7f1,snow=0xfdfdfc,al=0xb3c2c9,edge=0x44505b,dark=0x17252c,coal=0x26313c,orange=0xf96027,streak=0xff771b,sprout=0x74ba3c,deep=0x0c5477,ink=0x1b2e34,soil=0x70503d,bronze=0x87613c,warm=0xfff4d9;
 scene.name='TDTU · Thư viện Truyền cảm hứng';scene.background=new T.Color(0xc6e4f4);scene.fog=new T.FogExp2(0xc7e4f3,.00425);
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
 const base=1.08,story=4.12,f1=base+story,f2=f1+story,f3=f2+story,f4=f3+story,f5=f4+story,f6=f5+story;

 // Glazed envelope. The front upper corner is rounded; the long wall bows inward.
 const flank=z=>12-2.23*sin(pi*(12-z)/33.5);
 function slab(points,y,h,c){
  let shape=new T.Shape();
  points.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();
  let g=new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false,curveSegments:8});
  g.rotateX(-pi/2);g.translate(0,y-h,0);add(g,new T.MeshLambertMaterial({color:c}))
 }
 let front=[],side=[];
 for(let i=0;i<=9;i++)front.push([-3+13.4*i/9,23]);
 for(let i=1;i<=8;i++)front.push([10.4+1.6*sin(pi*i/16),21.4+1.6*cos(pi*i/16)]);
 for(let i=1;i<=7;i++)front.push([12,21.4-9.4*i/7]);
 for(let i=0;i<=25;i++){let z=12-33.5*i/25;side.push([flank(z),z])}
 let outPoly=[[-12.5,23],...front,...side.slice(1),[12,-23.5],[-12.5,-23.5]];
 const panel=0x254564;
 function envelope(pts,y,Y,kind){
  for(let j=0;j+1<pts.length;j++){
   let a=pts[j],b=pts[j+1],id=(y*100|0)+j;
   windowFace(a,b,y,Y,id);let w=hypot(b[0]-a[0],b[1]-a[1]),z=(a[1]+b[1])/2,x=(a[0]+b[0])/2;
   let dx=b[0]-a[0],dz=b[1]-a[1];
   if(w>.65||j===10||j===14)box(panel,a[0],(y+Y)/2,a[1],.045,Y-y,.045);
   if(!kind||j<9||j>16)tan(panel,a,b,y+(Y-y)*.55,.044,.066);
   tan(kind?chalk:0x23425f,a,b,y-.115,kind?.69:.5,kind?.46:.34);
   if(!kind)tan(0xe5ebee,a,b,y+.013,.135,.49);
   tan(dark,a,b,Y-.052,.11,.105);
   if(!kind&&j%6===2&&((j+round(y))%4)){
    let ang=-atan2(dz,dx);
    box(0x213648,x-dz*.106/w,y+2.29,z+dx*.106/w,w*.86,1.15,.098,[0,ang,0]);
    box(0x457a9a,x-dz*.25/w,y+2.24,z+dx*.25/w,w*.8,1.09,.07,[-.234,ang,0])
   }
  }
 }
 // Dark seven-step forecourt and pale floor of the covered gallery.
 tile(.002,0,1,47,62,'#ddcdc2',.49);
 box(0x474b4d,-.31,base/2,0,24.62,base,46.00);
 box(chalk,-.31,base-.12,0,24.74,.24,46);
 tile(base+.004,-.31,0,24.57,45.91,'#e2dbce',.66);
 for(let i=0;i<7;i++){
  let y=base*(i+1)/7,z=25.32-.359*i;
  box(0x363841,4.17,y/2,z,16.65,y,.366);
  box(0x858d8d,4.17,y-.017,z+.185,16.68,.035,.028)
 }
 for(let i=0;i<7;i++){
  let y=base*(i+1)/7,x=14.32-i*.36;
  box(0x30373d,x,y/2,16.4,.365,y,13.2);
  box(0x828b89,x+.182,y-.015,16.4,.03,.03,13.26)
 }
 for(let j of [-4.05,12.13]){
  for(let i=0;i<4;i++)pipe(al,[j,.35+.205*i,25.56],[j,1.32+.205*i,23],.028);
  for(let i of [0,3,6])cyl(edge,j,base*(i+1)/7+.454,25.32-.359*i,.037,.91)
 }
 // Recess, walls, intermediate slabs and terrace.
 slab([[-12.5,13.65],[12,13.65],...side,[12,-23.5],[-12.5,-23.5]],f1,.34,chalk);
 for(let a of [f2,f3,f4,f5])slab(outPoly,a,.43,chalk);
 for(let i=1;i<=4;i++){
  let y=base+i*story;
  if(i>1)envelope(front,y,y+story-.398,true);
  envelope(side,y,y+story-.39,false)
 }
 // Stair tower: diamond-jointed blue grey panels with a column of oversized cut letters.
 box(0xadb7bd,-7.96,12.68,21.72,9.4,25.36,2.6);
 box(orange,-7.96,1.64,21.74,9.49,3.27,2.76);
 const badge=surface(610,1740,(g,w,h)=>{
  g.fillStyle='#acb4b9';g.fillRect(0,0,w,h);let gr=g.createLinearGradient(0,0,w,h);
  gr.addColorStop(0,'#d8d9d8');gr.addColorStop(.56,'#a1aeb5');gr.addColorStop(1,'#8095a5');g.fillStyle=gr;g.fillRect(0,0,w,h);
  for(let k of [-1,1])for(let j=-6;j<14;j++){
   g.strokeStyle='#687980';g.lineWidth=2.36;g.beginPath();g.moveTo(0,j*215);g.lineTo(w,j*215+k*1.3*w);g.stroke()
  }
  for(let i=0;i<7;i++){g.save();g.translate(w*.49,139+i*243);g.scale(1.1,1);print(g,'LIBRARY'[i],3,3,230,'#7b543d',900,220);print(g,'LIBRARY'[i],0,0,230,'#ff6636',900,220);g.restore()}
 });
 plaque(badge,-7.95,14.304,23.035,9.41,22.10);
 box(0xadb7bd,-3.22,14.31,21.6,.24,22.2,2.92);
 box(0xee5922,9.34,13.17,-22.61,5.8,26.34,3.87);
 for(let j=0;j<13;j++)box(0xd85023,12.265,j*2+.82,-22.61,.045,.03,3.86);
 letters('G',12.311,9.75,-22.34,1.83,2.35,'#cdd1d4',pi/2,900);
 // White rear elevation with continuous ribbons of deeply shaded glass.
 box(0xd5dde2,-12.46,12.8,-1.36,.47,25.6,43.8);
 box(0xdee7ec,-2.91,13.06,-23.37,19.45,26.10,.34);
 for(let i=0;i<6;i++){
  let y=base+(i+.5)*story;
  box(0x21415b,-12.731,y,-1.43,.11,2.27,41.73);
  for(let k=0;k<20;k++)box(0x132d40,-12.82,y,18.2-k*2.06,.072,2.26,.06);
  for(let z of [-12,2,16])box(0xe5eceb,-12.85,y,z,.185,4.13,2.96);
  box(0x24445a,-2.81,y,-23.59,18.24,2.41,.13);
  for(let k of [-10,-7,-4,-1,2,5])box(chalk,k,y,-23.76,.37,3,.19)
 }
 letters('TDTU    LIBRARY',-13.08,24.88,3.62,11.6,1.2,'#474745',-pi/2);
 box(0xdee2e3,-2.9,f5+2.1,1.46,18.77,4.2,42.44);
 box(0x18405a,6.496,f5+1.65,-1.33,.065,3.21,39.1);
 for(let z=-20;z<21;z+=2.17)box(chalk,6.55,f5+1.66,z,.1,3.27,.12);
 box(0xd5dedf,-1.96,f6+1.42,0,21.38,2.84,43.53);
 for(let z=-17;z<20;z+=4.35){
  box(0x536568,8.78,f6+1.44,z,.093,2.57,2.25);
  for(let i=0;i<10;i++)box(0x9d9f9a,8.89,f6+.26+.26*i,z,.225,.105,2.55)
 }
 let roof=[[-12.84,22.18],[8.12,22.18]];
 for(let i=0;i<=9;i++)roof.push([8.12+2.66*sin(pi*i/18),19.52+2.66*cos(pi*i/18)]);
 roof.push([10.81,-23.95],[-12.84,-23.95]);slab(roof,f6+3.10,.64,chalk);
 for(let i=0;i<10;i++){
  let z=17.2-4.17*i;
  cyl(snow,8.78,f5+1.72,z,.115,3.47);
  box(al,8.76,f5+3.54,z,5.96,.158,.12)
 }
 for(let x=6.52;x<11.65;x+=.55)box(0x879da6,x,f5+3.64,-1.6,.074,.11,38.67);
 for(let i=0;i+1<side.length;i++){let a=side[i],b=side[i+1];acrylic(a,b,f5+.55,1.1);tan(al,a,b,f5+1.11,.062,.068);tan(snow,a,b,f5-.13,.4,.42)}
 for(let i=0;i+1<front.length;i++){let a=front[i],b=front[i+1];acrylic(a,b,f5+.55,1.1);tan(al,a,b,f5+1.11,.062,.068);tan(chalk,a,b,f5-.09,.57,.41)}
 for(let z=-18;z<15;z+=3.8){
  box(0x8f5737,7.96,f5+.77,z,1.18,.1,1.89);for(let k of [-1,1]){
   box(0xc48255,7.97+.82*k,f5+.41,z,.37,.12,1.91);
   for(let s of [-1,1])pipe(0x79432e,[7.98+.82*k,f5,z+.73*s],[7.99+.21*k,f5+.78,z+.73*s],.055)
  }
 }
 // Public stairs, orange stringers, stepped timber centre and stainless handrails.
 const sx=3.76,sz=21.38,walk=7.78,stairs=24;
 // Add bearing blocks in the gallery footing and the F1 slab. The visible
 // steel underneath the treads ties into both, instead of individual hanging treads.
 const angle=atan2(story,walk),length=hypot(story,walk);
 for(let x of [sx-1.89,sx+1.89]){
  box(0x857c70,x,base+story*.5-.301,sz-walk/2,.38,.62,length+.18,[angle,0,0]);
  box(0x9d9284,x,base+.033,sz+.104,.67,.284,.595);
  box(0xa98e77,x,f1-.227,sz-walk-.139,.66,.454,.736);
 }
 box(0xcebea8,sx,f1-.104,sz-walk-.024,5.825,.216,.32);
 for(let i=0;i<stairs;i++){
  let z=sz-walk/24*(i+.5),y=base+(i+1)*story/stairs;
  box(0xe4c8a6,sx,y-.165,z,5.9,.33,walk/24+.012);
  box(0x77503b,sx,y-.079,z,2.96,.17,walk/24+.022);
  box(i%4===0?0xe6532e:i%4===2?0x315868:0x7d5743,sx+(i%4===0?.49:-.55),y-.092,z+walk/48+.016,1.54,.164,.021)
 }
 for(let j of [-1,1]){
  let x=sx+j*2.92,theta=atan2(story,walk);
  box(orange,x,base+story*.5-.22,sz-walk/2,.23,.52,hypot(walk,story),[theta,0,0]);
  box(0xffffff,x,base+story*.5+.47,sz-walk/2,.051,1.07,hypot(walk,story),[theta,0,0],railglass);
  pipe(0x7c898e,[x,base+1,sz],[x,f1+1,sz-walk],.042);
  for(let j=0;j<=6;j++)cyl(0x70808d,x,base+story*j/6+.45,sz-walk*j/6,.023,.90)
 }
 for(let [x,z,h,r]of [[10.03,21.10,story*2,.56],[10.57,11.85,story,.47],[9.1,4.27,story,.48],[8.71,-4.2,story,.45],[9.13,-12.7,story,.46],[10.3,-19.7,story,.47],[-2.17,14.3,story*2,.42]]){
  cyl(0xf5f4ed,x,base+h/2,z,r,h,1);cyl(edge,x,base+.11,z,r+.055,.19,1);ao(x,base,z,2.61,2.57);no(x,z,1.48,1.48)
 }
 for(let j=-1;j<=4;j++)for(let i=0;i<5;i++){
  let x=.9+j*2,z=15.1+i*1.64;
  box(coal,x,f2-.449,z,.222,.029,.22);
  cyl(0xfff4d6,x,f2-.471,z,.067,.014,0,bright)
 }
 // Open gallery, viewed from the main forecourt.
 for(let k=0;k<5;k++)pipe(k===4?0x566976:al,[11.91,base+.21*k+.15,10.42],[11.91,base+.21*k+.15,-22.14],.025);
 for(let i=0;i<19;i++)cyl(al,11.91,base+.564,10.42-i*1.765,.032,1.09);
 for(let z=-20;z<11;z+=1.76){
  box(0xf7f4e6,6.26,f1-.44,z,4.6,.26,1.79);
  for(let x of [5.1,7.42])box(0xffedd4,x,f1-.583,z,1.96,.056,1.71,0,bright)
 }
 box(0xc1cbd1,-1.24,base+1.79,-3.93,.31,3.65,29.1);
 for(let j=0;j<5;j++){let z=-16.5+j*5.7;
  for(let i=0;i<9;i++){
   let a=pi*(i-4)*.093,crv=x=>[3.89+sin(x)*1.86,z+cos(x)*1.86];
   tan(j%2?0xc64343:0x4a4646,crv(a-.148),crv(a+.148),base+.39,.74,.19);
   tan(j%2?0xe35849:0xd8c2a8,[3.89+sin(a-.148)*1.47,z+cos(a-.148)*1.47],[3.89+sin(a+.148)*1.47,z+cos(a+.148)*1.47],base+.22,.42,.67)
  }
  no(3.89,z+1.22,4.46,2)
 }
 box(0xbc3532,-.89,base+1.09,9.53,.77,2.13,1.19);
 box(0x25394b,-.473,base+1.31,9.52,.068,.51,.79);
 box(0xa4becc,-.438,base+.81,9.52,.084,.12,.63);
 no(-1.12,0,1.08,30);no(3.72,17.65,6.35,8.12)

 bake();
 const studyStart=scene.children.length;
 // Students are anonymous, posed figures for scale. Their clothing and placement are illustrative.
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

 // Public access. Upper rooms are illustrations of the published viewpoints,
 // not a claim that the intervening doors or distances form a survey.
 function plant(x,y,z,s=1){
  cyl(0xdedbd7,x,y+.3*s,z,.27*s,.6*s,1);cyl(0x4b372d,x,y+.604*s,z,.256*s,.03*s);ao(x,y,z,s*1.85,s*1.76);
  for(let j=0;j<13;j++){
   let a=tau*j/13,h=.47+.7*rand(),w=.24+.16*rand();
   let ex=x+cos(a)*w*s,ey=y+s*(.65+h),ez=z+sin(a)*w*s;
   pipe(0x467845,[x,y+.56*s,z],[ex,ey,ez],.012*s);
   ball(pick([0x257245,0x599746,0x95ac4b]),ex,ey,ez,.148*s,.55*s,.055*s,[sin(a)*.77,0,-cos(a)*.87])
  }
 }
 const wood=0xa97744,mesa=0xfcfbf6,rug=0x41474b,ash=0xa8a9a8;
 for(let y of [f1]){
  box(rug,-1.66,y+.011,-3.53,21.18,.022,34.21);
  box(0xd9d6cc,-1.32,y+3.651,-3.45,21.5,.035,38.9);
  for(let j of [-10,-3.4,4.7])for(let z of [-18,-9,-.9]){box(chalk,j,y+1.8,z,.48,3.68,.48)}
 }
 // Recessed glass entry at the head of the staircase, as shown in the campus 360° tour.
 for(let [a,b]of [[-12.31,1.91],[5.58,11.84]]){
  acrylic([a,10.98],[b,10.98],f1+1.84,3.67,whiteglass);
  for(let x=a;x<b-.33;x+=1.39)box(0x3e505e,x,f1+1.82,10.99,.053,3.64,.066);
  box(edge,(a+b)/2,f1+2.85,10.99,b-a,.058,.072)
 }
 for(let x of [2.08,5.4])box(orange,x,f1+1.76,11.03,.58,3.52,.36);
 box(orange,3.74,f1+3.1,11.03,3.91,.88,.36);box(0x142631,3.74,f1+2.635,11.08,.51,.091,.15);
 let mark=surface(980,290,(g,w,h)=>{
  g.fillStyle='#fff6dd';g.beginPath();g.moveTo(54,43);g.lineTo(159,96);g.lineTo(159,250);g.lineTo(54,190);g.fill();
  g.beginPath();g.moveTo(174,96);g.lineTo(281,43);g.lineTo(281,190);g.lineTo(174,250);g.fill();
  print(g,'INSPiRE',602,81,136,'#fff8ec',800,525);print(g,'L  I  B  R  A  R  Y',606,170,62,'#fff9eb',400,525);print(g,'TON DUC THANG UNIVERSITY',608,242,29,'#fff9eb',500,540)
 });
 plaque(mark,3.74,f1+3.09,11.218,2.72,.788,0,true);
 box(0x222b35,3.74,f1+.024,11.45,4.21,.043,1.2);
 tile(f1+.025,3.79,12.68,15.4,1.91,'#e4d6be',.545);
 tile(f1+.029,2.48,3.7,2.72,13.7,'#d7d4ce',.60);
 tile(f1+.03,5.00,8.33,12.13,4.74,'#e4e4db',.615);
 box(0xd8d8d4,3.14,f1+3.624,6.64,16.11,.08,13.87);
 for(let i of [0,1])for(let j=0;j<4;j++)box(0xfffdf6,1.69+4*i,f1+3.546,1.16+j*3.24,.84,.091,.84,0,bright);
 for(let i of [1,2]){let x=3.74+(i===1?-1.29:1.29);
  box(0x788991,x,f1+.532,9.31,.19,1,.65);
  box(dark,x,f1+1.061,9.31,.221,.069,.678);
  box(0x6ad3a6,x,f1+1.099,9.51,.15,.031,.13,0,bright);
  no(x,9.31,.7,1.22,1)
 }
 plant(.78,f1+.05,9.63,.96);plant(6.54,f1+.05,9.16,1.17);
 // Pale curved services counter, green Nisus column, suspended blue ceiling and LED inlay.
 const service=[6.93,3.27],arc=(a,r)=>[service[0]+sin(a)*r,service[1]+cos(a)*r];
 cyl(0x155377,service[0],f1+3.44,service[1],2.98,.21,1);
 for(let i=0;i<32;i++){let a=i*tau/32;tan(0xf4fbff,arc(a,2.58),arc(a+tau/32,2.58),f1+3.31,.047,.077,bright)}
 for(let i=-8;i<7;i++){
  let a=i*.161,b=a+.161;
  tan(0xe6e4df,arc(a,2.31),arc(b,2.31),f1+.505,.99,.41);
  tan(0x8b969c,arc(a,2.52),arc(b,2.52),f1+.18,.068,.018);
  tan(0xbfc3c5,arc(a,2.52),arc(b,2.52),f1+.46,.023,.018);
  tan(0xf5f3ef,arc(a,2.35),arc(b,2.35),f1+1.038,.081,.59)
 }
 box(0x62a731,6.5,f1+1.7,2.03,3.01,3.36,.58);
 letters('1',5.71,f1+1.8,2.336,1.12,2.62,'#fffefe',0,400);
 letters('Nisus',6.99,f1+2.56,2.33,1.25,.35);
 box(dark,7.13,f1+1.92,2.405,1.4,.87,.116);box(0xd4eafa,7.13,f1+1.91,2.479,1.32,.79,.05);
 for(let j=0;j<4;j++)box(0x468397,7.07,f1+2.11-j*.124,2.512,.98-.09*j,.042,.028);
 letters('SERVICES DESK',5.45,f1+3.444,5.946,1.55,.164,'#fcf4e9',-.51);
 no(6.93,3.27,5.06,4.92,1);
 for(let j of [5.48,7.4]){box(edge,j,f1+1.327,4.91,.71,.455,.081);cyl(al,j,f1+1.146,4.9,.042,.4)}
 // Book Shower between the two self-check screens; colours and device order from node94.
 box(0xe8e6dd,-1.03,f1+1.84,5.24,.65,3.63,7.12);
 no(-1.03,5.24,2.68,8.74,1);
 for(let i=-1;i<=1;i++){
  let z=5.24+1.22*i;
  box(i?orange:0xf0f0ec,-.159,f1+2.97,z,1.125,.86,1.229);
  letters(i?'SELF CHECK':'BOOK SHOWER',.414,f1+3.04,z,1.056,.185,i?'#ffffff':'#225388',pi/2,800);
  letters('▼',.418,f1+2.814,z,.2,.156,i?'#fdf3e8':'#316f99',pi/2);
  cyl(0xfffae4,-.08,f1+2.51,z,.09,.066,1,bright);
  box(0x1b699e,-.677,f1+1.958,z,.078,.762,.58);
  for(let k=0;k<6;k++)box(chalk,-.635,f1+2.24-k*.09,z,.01,.021,.431-(k%3)*.068);
  if(i){
   box(ink,-.15,f1+.55,z,.33,1.12,.327);box(0x172632,-.032,f1+1.091,z,.66,.13,.74);
   box(0xdc263e,.181,f1+.84,z,.16,.04,.16,0,bright);
   box(dark,-.13,f1+1.28,z,.39,.092,.634,[0,0,-.67]);
   box(0xffefd2,-.092,f1+1.341,z,.333,.028,.57,[0,0,-.67],bright);
   box(0x5cb9b8,-.112,f1+1.386,z,.108,.028,.565,[0,0,-.67],bright)
  }else{
   box(chalk,-.013,f1+.835,z,.791,1.68,.81);box(0x203639,.393,f1+1.242,z,.056,.765,.451);
   box(0x667f77,.423,f1+1.22,z,.028,.64,.344);
   box(0x2a3039,.394,f1+.543,z,.056,.37,.19);
   cyl(0xb9e365,.418,f1+.565,z,.046,.08)
  }
 }
 // Elevator fronts on the service core.
 for(let i of [-1,1]){
  let x=-5.88+i*1.62;box(0xb6b09f,x,f1+1.81,4.25,3.238,3.62,.41);
  for(let s of [-1,1])box(0x8195a0,x+s*.372,f1+1.271,4.49,.736,2.54,.086)
 }
 letters('1',-5.88,f1+3.11,4.535,.5,.59,'#142432');
 // Reading desks, yellow dividers, thin black screens, Y-shaped lighting and coloured ceiling baffles.
 function chair(x,y,z,r=0,col=0x1b6371){
  let pt=(a,b)=>[x+cos(r)*a+sin(r)*b,z-sin(r)*a+cos(r)*b],b=pt(0,.263);
  for(let k of [-1,1]){
   let t=pt(.196*k,-.18),u=pt(.196*k,.19);
   pipe(edge,[...t.slice(0,1),y+.032,t[1]],[u[0],y+.032,u[1]],.018);
   pipe(edge,[t[0],y+.032,t[1]],[t[0],y+.42,t[1]],.02);
   pipe(ink,[u[0],y+.43,u[1]],[u[0],y+.864,u[1]],.025)
  }
  box(col,x,y+.451,z,.46,.089,.467,r);
  for(let k=0;k<5;k++)box(dark,b[0],y+.56+k*.076,b[1],.458,.06,.064,r)
 }
 function Ylamp(x,y,z,rad=1.24,phase=0){
  cyl(0x243a41,x,y+.23,z,.011,.48);
  for(let i=0;i<3;i++){
   let a=i*tau/3+phase,pt=[x+sin(a)*rad,z+cos(a)*rad];
   tan(edge,[x,z],pt,y+.046,.078,.074);
   tan(0xf3fdff,[x,z],pt,y-.003,.045,.082,bright)
  }
 }
 function table(x,y,z,computer=true){
  const w=computer?3.97:3.53,d=1.38;
  box(mesa,x,y+.783,z,w,.087,d);ao(x,y+.033,z,w*1.37,3.28);
  for(let i of [-1,1])for(let j of [-1,1])box(0xeaeae8,x+i*(w/2-.145),y+.395,z+j*.552,.087,.783,.087);
  for(let j=-1;j<=1;j++)for(let k of [-1,1]){
   let a=x+j*(computer?1.24:1.126),b=z+k*.24;
   chair(a,y,z+k*1.073,k===1?0:pi);
   if(!computer){if(j%2===0){box(chalk,a,y+.855,b,.39,.074,.26,.13);box(j?0xd48855:0x5c9b9f,a,y+.894,b,.393,.013,.261,.13)}continue}
   box(dark,a,y+1.133,b,.574,.368,.059);
   box(k>0?0xd7ecf3:0x9acde6,a,y+1.133,b+k*.034,.537,.319,.015,0,bright);
   for(let i=0;i<3;i++)box(i?0x88aab3:deep,a-.04,y+1.226-i*.061,b+k*.046,.421-i*.074,.026,.014);
   box(ink,a,y+.903,b,.052,.141,.064);box(dark,a,y+.849,z+k*.53,.42,.028,.13);
   ball(dark,a+.27*k,y+.855,z+k*.53,.081,.049,.123)
  }
  if(computer){
   box(0xffc619,x,y+1.095,z,w-.124,.54,.042);
   for(let j of [-1,1])box(0xffbd08,x+.62*j,y+1.09,z,.044,.527,1.27)
  }
 }
 const meshCols=[0x86ad40,0x267690,0xdd4740,0xc79c30,0x55585f];
 for(let j=0;j<5;j++)for(let i=0;i<5;i++){
  let x=-9.92+4.34*i,z=-1.11-j*4.05,k=pick(meshCols);
  box(coal,x,f1+3.516,z,4.3,.104,4.03);box(k,x,f1+3.415,z,3.4,.086,2.64);
  for(let r=0;r<10;r++)box(0x313f49,x,f1+3.367,z-1.12+r*.245,3.32,.047,.075);
  Ylamp(x,f1+3.072,z,1.36,(i%2-.5)*pi/3)
 }
 for(let z of [-3.61,-9.6,-15.82])for(let x of [-7.99,-2.7,4.56]){
  table(x,f1+.022,z,true);no(x,z,4.41,3.17,1)
 }
 box(sprout,-4.44,f1+1.805,-6.65,.867,3.62,.862);
 cyl(chalk,-4.44,f1+.819,-6.65,1.22,.1,1);
 for(let i=0;i<7;i++)chair(-4.44+sin(i*tau/7)*1.56,f1,-6.65+cos(i*tau/7)*1.56,i*tau/7,i%2?0x9b3328:0x19414a);
 no(-4.44,-6.65,4,3.85,1);
 for(let i=0;i<29;i++)box(0xc4c6c2,-10.93+i*.727,f1+1.89,-20.17,.612,3.48,.084,-.18);
 // Modular shelving with individually modelled book spines and labels, not a flat photo.
 const palette=[0xf3e9cd,0xdbd6c9,0xc69a4c,0x94bdbe,0x698b89,0x9b4d3c,0xe7d2b0,0x5b82aa,0x4d6889,0x8e6147,0xd0804c,0x87a993,0xd3d7cf,0xd6e3d7,0x213147];
 function shelf(x,y,z,units,rows,frame,rot=0,level=3){
  let w=units*1.16,H=.105+rows*.337,pt=(a,b)=>[x+a*cos(rot)+b*sin(rot),z-a*sin(rot)+b*cos(rot)];
  let local=(k,a,h,b,W,B,D)=>{let v=pt(a,b);box(k,v[0],y+h,v[1],W,B,D,rot)};
  local(frame,0,H*.5,-.177,w,H,.057);local(edge,0,.047,0,w,.092,.354);
  for(let i=0;i<=rows;i++)local(frame,0,.10+i*.337,0,w+.08,.034,.436);
  for(let j=0;j<=units;j++)local(frame,-w*.5+j*1.16,H*.5,0,.043,H,.415);
  for(let k=0;k<rows;k++)for(let j=0;j<units;j++){
   let base=-w*.5+j*1.16+.032,p=base,a=0,maxW=base+1.095-rand()*.152;
   while(p<maxW-.071){let W=.039+rand()*.051,h=.178+rand()*.132,d=.203+.092*rand(),z=.166-d/2-rand()*.025;
    local(pick(palette),p+W*.5,.121+k*.337+h*.5,z,W-.002,h,d);
    if(a%4===0)local(0xe8eae3,p+W*.5,.163+k*.337,z+d*.5+.002,W*.95,.039,.006);
    p+=W;a++
   }
  }
  no(x,z,abs(cos(rot))*w+.82,abs(sin(rot))*w+.83,level)
 }
 shelf(7.56,f1+.029,.457,2,3,snow,-.14,1);
 // Periodicals on a scalloped display with two coloured ottomans, in the lounge.
 for(let i=0;i<6;i++){
  let a=(i-2.5)*.349;let X=-7.09+sin(a)*2.64,Z=8.5-cos(a)*2.64;
  box(chalk,X,f1+.92,Z,.992,1.84,.32,a);
  for(let row=0;row<3;row++){
   box(chalk,X+.22*sin(a),f1+.22+.52*row,Z+.22*cos(a),.95,.058,.25,a);
   for(let j of [-1,1]){let xx=X+j*.21*cos(a)+.205*sin(a),zz=Z-j*.21*sin(a)+.205*cos(a);
    box(pick(palette),xx,f1+.444+.52*row,zz,.314,.389,.057,a);
    box(warm,xx+.039*sin(a),f1+.526+.52*row,zz+.039*cos(a),.25,.107,.03,a)
   }
  }
 }
 for(let i of [1,-1])cyl(i===1?orange:0xb53d39,-7.48+i*.68,f1+.257,7.98,.355,.484,1);
 no(-7.22,7.05,6.35,4.2,1);
 reader(-2.70,f1+.023,-2.537,.04,0x527897,0xe6ae85,0x151921,true);
 reader(3.34,f1+.023,-2.537,0,0xf3f2e7,0xf0bb8a,0x1b1518,true,true);
 reader(4.56,f1+.023,-4.685,pi,0x844043,0xbe8760,0x211e24,true);
 reader(-2.7,f1+.023,-8.52,.0,0xffefe2,0xe9ac82,0x211d1d,true,true);
 reader(-6.75,f1+.023,-8.52,.0,0x17798d,0xbc835c,0x1b1820,true);
 reader(5.80,f1+.023,-8.52,.0,0x945e39,0xe6996b,0x15202b,true);
 reader(3.3,f1+.023,-14.75,.0,0x6a80ac,0xe3a877,0x291917,true,true);
 reader(4.68,f1+.023,-14.75,.0,0xe7a34c,0xeaab78,0x21232a,true);
 const studyOne=section('01 · Nisus',studyStart),stacksStart=scene.children.length;
 for(let y of [f3]){
  box(rug,-1.66,y+.011,-3.53,21.18,.022,34.21);
  box(0xd9d6cc,-1.32,y+3.651,-3.45,21.5,.035,38.9);
  for(let j of [-10,-3.4,4.7])for(let z of [-18,-9,-.9]){box(chalk,j,y+1.8,z,.48,3.68,.48)}
 }
 // Level 3: a reading aisle by the window. This is a separate, documented viewpoint.
 tile(f3+.046,3.07,.06,2.4,36.25,'#d3ccc1',.656);
 box(0x48505a,-3.17,f3+3.57,.02,15.4,.16,40.5);
 for(let k=0;k<7;k++){
  let z=16.8-k*5.27;
  for(let X of [-8.4,-3.12,2.23])Ylamp(X,f3+3.18,z,1.65,.5);
  box(0x3a454e,1.47,f3+3.37,z,15.2,.11,.085);
  box(0x912b26,-2.55,f3+3.40,z+.32,15.2,.048,.051);
  cyl(warm,7.43,f3+3.21,z,.69,.097,1,bright);
  cyl(ash,7.43,f3+3.42,z,.019,.39)
 }
 for(let z of [15.02,8.1,1.13,-5.96,-13.4]){
  shelf(1.53,f3+.024,z,4,5,z<0?0xdcdedc:snow,pi/2);
  shelf(-3.41,f3+.024,z,4,5,0xe8e8df,-pi/2);
  shelf(-7.74,f3+.024,z,4,5,0xd1d4d3,pi/2);
  table(6.96,f3+.022,z-1.34,false);no(6.96,z-1.34,4.07,3.17,3)
 }
 for(let k=0;k<35;k++){
  let z=17.71-k*1.06,x=flank(min(12,z))-.15;
  if(k%8===0){box(0xd98535,x-.228,f3+1.81,z,.664,3.66,.686);continue}
  if(k%8<4)for(let i=0;i<5;i++){let a=z-.51+i*.207;box(0xd1d3ce,flank(min(12,a))-.317,f3+1.75,a,.028,3.445,.185,.275)}
 }
 box(chalk,-1.47,f3+1.79,-19.05,21.41,3.6,.31);
 plant(4.95,f3+.035,17.44,1.27);plant(5.32,f3+.035,-16.63,1.45)

 reader(5.83,f3+.022,5.68+1.08,.0,0x856287,0xe4ac80,0x2c1a24,true,true);
 reader(8.09,f3+.022,-7.30+1.08,.0,0xf8f8ef,0xeaad82,0x1b1c25,true);
 reader(6.96,f3+.022,-7.30-1.07,pi,0x39587c,0xe9a37a,0x2b2131,true);
 reader(6.96,f3+.022,-14.74+1.07,.0,0x324c70,0xd4a175,0x2b1920,true,true);
 const studyThree=section('03 · Reading aisle',stacksStart);
 scene.onBeforeRender=(_,sc,camera)=>{
   const {y,x,z}=camera.position;
   // Opaque slab & one-sided external glass: no sight lines between these levels.
   studyOne.visible=y<f2+.16;
   studyThree.visible=y>f3-.46&&y<f4+.12&&Math.abs(x)<14&&z<24&&z> -25;
 };

 // The surroundings are deliberately simplified. F sits behind G; the athletic grounds
 // and canal are not in the forecourt and are not projected onto this street.
 box(0x7d9b4d,0,-.16,0,307,.28,303);
 tile(.001,3.35,35.67,145,7.32,'#676f75',1.1);
 tile(.004,-25.91,3.62,6.31,84.4,'#777978',1.8);
 tile(.012,4.87,31.25,106,1.51,'#d7c5a5',.34);
 tile(.021,.15,-30.52,76.62,5.10,'#ddc8b4',.5);
 box(0xd7c9c0,4.87,.046,30.48,106,.095,.13);box(0xc3baae,4.87,.042,32.04,106,.12,.17);
 tile(.012,24.35,0,1.93,60.5,'#d5c4ae',.4);
 tile(.022,32,12.36,16.3,4.29,'#e3cdbc',.574);
 for(let i=-6;i<=6;i++)box(0xe4d7bd,i*7.44,.016,35.81,2.89,.011,.115);
 box(0xbab9ae,23.59,.033,-1.95,.19,.11,63.91);box(0xbab9ae,25.39,.022,-1.95,.17,.13,63.91);
 // White teaching wings, breezeways, shade fins, and the taller F block in the distance.
 function campusBlock(x,z,w,d,l,right){
  const H=l*3.55+3.05,front=(right?1:-1);
  function local(c,u,y,t,b,h,e){
   if(right)box(c,x-t,y,z+u,e,h,b);
   else box(c,x+u,y,z+t,b,h,e)
  }
  local(0x9daab2,0,H*.5+2.48,0,w,H-3.36,d);
  for(let k=0;k<l;k++){
   let y=4.54+k*3.55;
   local(0x294961,0,y+1.28,d*.5+.08,w,2.68,.16);
   local(0xe8e8e0,0,y-.29,d*.5+.14,w,.98,.32);
   local(chalk,0,y+.045,d*.5+.34,w+.47,.179,.65);
   for(let u=-w*.5;u<w*.5;u+=2.76)local(k%4?0xcdcfc7:0xffffff,u,y+1.32,d*.5+.22,.24,2.73,.32)
  }
  for(let u=-w*.5;u<w*.5+.13;u+=6.15){
   local(0xf4f5f1,u,H*.5+.31,d*.5+.41,.78,H+.7,.46);
   local(chalk,u,2.29,-d*.5+.25,.93,4.61,.93)
  }
  for(let u of [-1,1])local(0xb3c5d1,u*w*.343,H*.56,d*.5+.76,3.21,H*.83,.91);
  local(0xe5e6df,0,H+1.12,0,w+1.68,.84,d+1.74);
  local(0x647886,0,H+2.81,-1.45,w*.36,2.5,d*.66);
  for(let a=0;a<l;a++){
   let y=5.9+a*3.55;for(let s of [-1,1])local(0x405a71,s*(w/2+.068),y,0,.155,1.83,d*.71)
  }
 }
 campusBlock(-1.44,-49.76,53.58,22,9,false);campusBlock(61.83,-6.78,67.45,22,6,true);
 for(let k=0;k<10;k++){
  let x=-124+k*22.7,h=22+18*rand(),z=100+42*rand();
  box(0xc5c6c6,x,h*.5,z,16.4,h,17);
  for(let y=3.6;y<h;y+=3.7)box(0x658092,x,y,z-8.62,14.96,1.87,.14)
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
 for(let i=0;i<8;i++)tree(-17.42+rand()*2.2,-28.57+i*8.49,8.68+3.01*rand(),3.08+1.33*rand(),i);
 for(let i=0;i<5;i++)tree(29.44+rand()*2,-26.7+8.68*i,9.81+2.05*rand(),3.05+rand(),i+8);
 for(let i=0;i<5;i++)tree(43+rand()*2.4,-26.5+i*10.5,10+3*rand(),4.26,i+25);
 for(let i=0;i<10;i++)tree(-61.5+13.63*i,52.26+rand()*1.8,8.2+4.4*rand(),4.91,i+17);
 for(let i=0;i<5;i++)tree(-34.16+rand()*3.7,-38.47+i*15.22,11.86,5.72,15+i);
 tree(-14.91,28.77,11.86,4.28,36);tree(42.32,29.15,11.47,4.18,37);
 for(let [x,z]of [[-10.65,24.75],[-9,24.53],[-7.45,24.18],[16.08,22.74],[16.38,10.55]]){
  let s=.9+rand()*.39;box(0x434d46,x,.276,z,1.19,.52,1.05);ao(x,.021,z,2.36,2.52);
  cyl(soil,x,1.47*s,z,.074,2.84*s);
  for(let i=0;i<6;i++)for(let j=0;j<5;j++){
   let a=tau*j/5+i*.43,w=(1-.13*i)*s,x1=x+.47*w*sin(a),z1=z+.47*w*cos(a);
   obj(speck,pick([0x215742,0x3d6c4a,0x497545]),x1,(1+i*.35)*s,z1,w*.51,.35*w,w*1.23,[.33,a,0])
  }no(x,z,1.66,1.66)
 }
 // Royal palms: fronds are individual tapered pinnae along curved stems.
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
 for(let i=0;i<5;i++)palm(27.46,-23.65+i*7.51,7.95+rand()*1.75);
 function lantern(x,z){
  cyl(ink,x,2.23,z,.068,4.48);cyl(ink,x,.25,z,.174,.51);
  for(let side of [-1,1]){
   pipe(ink,[x,3.97,z],[x+side*.81,4.39,z],.044);
   cyl(dark,x+side*.81,4.315,z,.25,.135);ball(0xf9e9c3,x+side*.81,4.181,z,.38,.219,.36,0,bright)
  }ao(x,.019,z,1.3,1.32);no(x,z,.87,.87)
 }
 for(let [x,z] of [[-12.29,29.73],[22.82,28.38],[22.81,10.76],[22.81,-5.29],[22.81,-19.68]])lantern(x,z);
 for(let j=0;j<4;j++){
  let x=21.39,z=-18.82+j*8.08;
  for(let i=0;i<4;i++){
   box(wood,x+.153*i,.53,z,.122,.08,2.38);
   box(wood,x+.553,.714+i*.135,z,.091,.12,2.37)
  }
  for(let i of [-1,1]){box(edge,x+.246,.266,z+.868*i,.478,.56,.067);box(edge,x+.57,.794,z+.868*i,.085,.63,.092)}
  ao(x+.24,.02,z,1.65,3.36);no(x+.24,z,1.25,2.8)
 }
 // Deepen the shaded undersides under the two cantilevers, using inexpensive contact shadows.
 ao(-.62,.014,2.3,47,62);
 ao(4.77,base+.014,16.72,17,15);
 for(let z=-18;z<14;z+=7.6)ao(5.82,base+.012,z,16.3,16.7);
 for(let j=0;j<5;j++)ao(3.89,base+.015,-16.5+j*5.7+1.28,6.13,3.43);

 // A few people give the steps, glazing and pilotis a readable human scale.
 reader(7.62,base,20.24,-.93,0xf8faf6,0xeaab7f,0x1d1820,false,true);
 reader(8.43,base,19.87,2.12,0x366d9a,0xe0ab77,0x212832);
 reader(4.83,base+story*14/24,sz-walk*13.5/24,.035,0xf6ede4,0xf0b583,0x20212a,false,true);
 reader(16.57,.023,4.4,2.94,0xfff1dc,0xe0ac73,0x132130);
 reader(17.52,.023,4.90,3.35,0x27456c,0xe6ac72,0x1a1322,false,true);
 reader(5.65,base,9.92,-.5,0xf3eed9,0xe0a779,0x231c23);
 reader(6.02,base,8.63,2.75,0x8a6c56,0xca8e64,0x141a22);
 no(8.07,20,1.58,1.36);no(17,4.55,1.7,1.44);no(5.87,9.35,1.41,1.97);

 glaze();bake();
 const source=[
 {title:'TDTU · Thư viện Truyền cảm hứng',url:'https://tdtu.edu.vn/nhip-song-tdtu/thu-vien'},
 {title:'TDTU 360° · Nhà G, sảnh, khu máy tính và kệ sách',url:'https://360.tdtu.edu.vn/main/'},
 {title:'Thư viện TDTU · Hình ảnh mặt ngoài, quầy dịch vụ và khu đọc',url:'https://lib.tdtu.edu.vn/vi/tin-tuc-su-kien/can-canh-thu-vien-truyen-cam-hung-hien-dai-bac-nhat-vn'},
 {title:'TDTU · Hướng dẫn vị trí mượn và trả sách',url:'https://lib.tdtu.edu.vn/dich-vu/tham-khao/faq-vi-tri'},
 {title:'TDTU · Sơ đồ khuôn viên (trang 55)',url:'https://icfe2025.tdtu.edu.vn/sites/icfe2025/files/Booklet.pdf#page=55'}];
 const shots=[];
 function shot(time,position,target,title,caption,cut=false){shots.push({time,position,target,title,caption,cut})}
 shot(0,[36.8,9.1,43.1],[.35,11.3,9.45],'Đại học Tôn Đức Thắng','19 Nguyễn Hữu Thọ. Dưới hàng cây là nhà G, thư viện INSPiRE.');
 shot(4.8,[26.4,5.2,36.6],[.53,10.65,13.8],'Thư viện Truyền cảm hứng','Những dải kính xanh ôm lấy góc bo tròn rồi uốn vào dọc theo sân.');
 shot(9.2,[10.76,2.68,32.17],[1.51,8.06,17.22],'Dưới khối nhà nhô ra','Bên trái là chữ LIBRARY chạy dọc mặt ốp. Bên phải, hai tầng nhà mở ra thành một khoảng hiên.');
 shot(13.6,[4.58,2.36,25.96],[3.76,4.94,14.51],'Cầu thang nhà G','Từ những bậc đá sẫm màu, một vệt cam dẫn lên lối vào thư viện.');
 shot(17.2,[3.81,3.59,20.26],[3.78,6.26,10.82],'Từ sân lên tầng 1','Tầng trệt có chỗ ngồi nghỉ và trạm trả sách. Trạm mượn nằm ở tầng trên.');
 shot(21.0,[3.79,f1+1.52,14.82],[3.73,f1+1.91,9.26],'Tầng 1 · Nỗ lực','Qua khung cửa cam là sảnh Nisus (Nỗ lực). Từ đây có thể nhận biết quầy dịch vụ, khu tự phục vụ và lối vào khu học chung.');
 shot(24.4,[3.74,f1+1.54,8.74],[4.25,f1+1.50,2.55],'Sảnh Nisus','Mảng tường xanh bên quầy dịch vụ mang số 1.');
 shot(27.4,[3.93,f1+1.63,6.55],[-.57,f1+1.91,5.17],'Trạm tự phục vụ','Hai trạm Self Check đặt hai bên máy làm sạch sách Book Shower.');
 shot(30.2,[2.05,f1+1.63,2.24],[.16,f1+1.34,-5.88],'Khu máy tính','Vách ngăn vàng chia từng chỗ ngồi. Trên cao là những cụm đèn ba nhánh.');
 shot(34.0,[.04,f1+1.55,-5.45],[-3.68,f1+1.38,-10.34],'Một góc học chung','Máy tính xếp thành từng cụm, xen giữa những bàn đọc chung.');
 shot(35.0,[3.17,f3+1.58,15.84],[3.12,f3+1.44,7.9],'Chuyển tầng · Tầng 3','Tới khu sách và tài liệu. Qua những dãy kệ trắng là các bàn đọc cạnh cửa kính.',true);
 shot(38.7,[3.11,f3+1.59,8.83],[1.09,f3+1.43,4.79],'Khu sách và tài liệu','Tầng 3 có tài liệu tiếng Việt và ngoại văn. Giữa các kệ là lối mở sang khu đọc; thư viện cũng bố trí khu học nhóm và phòng thuyết trình ở tầng này.');
 shot(42.2,[3.28,f3+1.54,4.03],[7.65,f3+1.27,.65],'Bàn đọc bên cửa sổ','Kệ sách ở phía trong, bàn ngồi đọc nhận ánh sáng qua lớp rèm.');
 shot(46,[5.53,f3+1.53,2.27],[7.02,f3+1.28,-5.74],'Buổi chiều ở nhà G','Bên kia lớp kính là những tán cây của sân trường.');
 let spots=[{position:[17.41,1.7,30.31],target:[.10,9.4,16.13],title:'Sân trước thư viện',caption:'Hai mặt kính gặp nhau ở góc bo tròn trên cột trắng.'},
 {position:[8.25,base+1.62,12.75],target:[6.05,base+1.39,5.82],title:'Hiên tầng trệt',caption:'Hàng cột, trần sáng và ghế dài cong dưới khối phòng đọc. Trạm trả sách ở tầng trệt; trạm mượn ở tầng trên.'},
 {position:[4.58,2.36,25.96],target:[3.76,4.94,14.51],title:'Cầu thang lên sảnh Nisus',caption:'Từ sân, bậc đá dẫn tới hiên tầng trệt, rồi nhịp cam lên cửa tầng 1. Chọn điểm Tầng 1 để vào thư viện trong mô hình.'},
 ...[5,7,8,9,10,11,13].map(i=>{let {position,target,title,caption}=shots[i];if(i===5){position=[3.74,f1+1.61,13.51];target=[3.74,f1+1.22,7.09]};return {position,target,title,caption}})];
 function allow(x,z,y=1.7){
  let level=y>f3-.05?3:y>f1-.12?1:0;
  if(level===3){if(x< -10.55||x>flank(min(12,z))-.61||z< -19||z>20.54)return false}
  else if(level===1){if(x< -10.98||x>flank(min(12,z))-.64||z< -19.66||z>13.98)return false;if(z>10.44&&z<11.33&&abs(x-3.74)>1.05)return false}
  else if(y>2.1){if(x<.12||x>11.36||z< -19||z>22.21||x<4&&z<11.3)return false}
  else if((x> -13.45&&x<14.93&&z<25.86&&z> -24.17)||x< -23.25||x>39.92||z< -36.5||z>39.24)return false;
  return !blocked.some(b=>b[4]===level&&x>b[0]&&z>b[1]&&x<b[2]&&z<b[3])
 }
 return {id:'tdtu',title:'Đại học Tôn Đức Thắng',subtitle:'Nhà G · Thư viện INSPiRE',source,
 note:'Mô hình diễn họa theo ảnh và tour 360° của TDTU. Tái hiện riêng các góc ở sân, hiên trệt, tầng 1 và tầng 3. Kích thước, khoảng cách, số bàn ghế và khối nhà xung quanh được ước lượng; không phải bản quét hay sơ đồ chỉ đường.',
 scene,shots,spots,spawn:spots[0],bounds:{min:[-24,-37],max:[40,40]},allow}
}
