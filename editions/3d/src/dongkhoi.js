import {roadFleet} from "./road-vehicles.js";
// Đồng Khởi. Northbound pedestrian viewpoint, opposite one-way southbound traffic.
// Longitudinal compression. Original modeling only; all decals are drawn at runtime.
export function build({T}) {
 const scene=new T.Scene(),pi=Math.PI,TAU=2*pi,s=Math.sin,c=Math.cos,v=(...a)=>new T.Vector3(...a);
 let seed=246;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296,r=(a,b)=>a+(b-a)*rnd(),pick=ls=>ls[Math.floor(rnd()*ls.length)];
 scene.background=new T.Color(0x96cde9);scene.fog=new T.FogExp2(0xe2e5df,.0081);
 scene.add(new T.HemisphereLight(0xfffdf5,0xeddbc8,1.67));const key=new T.DirectionalLight(0xffefd6,2.04);key.position.set(-5,12,7);scene.add(key);
 let buckets=new Map();const staticBatch=buckets,dynBatch=new Map(),geo={},up=v(0,1,0),tmp=new T.Object3D(),origin=new T.Matrix4();let frame=origin,actor=null;
 function local(x,y,z,a,fn){const back=frame;frame=new T.Matrix4().multiplyMatrices(back,new T.Matrix4().makeRotationY(a).setPosition(x,y,z));fn();frame=back;}
 function pack(k,geometry,x,y,z,w,h,d,col,rot) {
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d);if(rot?.isQuaternion)tmp.quaternion.copy(rot);else tmp.rotation.set(...(rot||[0,0,0]));tmp.updateMatrix();
  if(!buckets.has(k))buckets.set(k,{g:geo[k]??=geometry(),arr:[]});
  buckets.get(k).arr.push([new T.Matrix4().multiplyMatrices(frame,tmp.matrix),new T.Color(col),actor]);
 }
 const box=(x,y,z,w,h,d,col,rot)=>pack('box',()=>new T.BoxGeometry(),x,y,z,w,h,d,col,rot);
 function oval(x,y,z,w,h,d,col,rot){pack('ov',()=>new T.SphereGeometry(1,7,4),x,y,z,w,h,d,col,rot)}
 function cyl(x,y,z,rt,rb,h,col,n=12,ang=0){const f=Math.round(32*rt/rb)/32;pack(n+':'+f,()=>new T.CylinderGeometry(f,1,1,n),x,y,z,rb,h,rb,col,[0,ang,0])}
 function rod(a,b,ra,rb,col,n=7){let diff=v(...b).sub(v(...a)),l=diff.length();if(l<.00001)return;const f=Math.round(8*rb/ra)/8;pack(n+':rod'+f,()=>new T.CylinderGeometry(f,1,1,n),...v(...a).lerp(v(...b),.5).toArray(),ra,l,ra,col,new T.Quaternion().setFromUnitVectors(up,diff.normalize()))}
 function curve(points,rad,color,n=12,end=rad){const ps=new T.CatmullRomCurve3(points.map(p=>v(...p))).getPoints(n);for(let i=1;i<=n;i++)rod(ps[i-1].toArray(),ps[i].toArray(),rad+(end-rad)*(i-1)/n,rad+(end-rad)*i/n,color,6)}
 const tex=(w,h,paint)=>{let q=document.createElement('canvas');q.width=w;q.height=h;let g=q.getContext('2d');paint(g,w,h);let m=new T.CanvasTexture(q);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return m};
 function pane(x,y,z,w,h,map,ang=0,flat=false){let m=new T.Mesh(new T.PlaneGeometry(w,h),flat?new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.31,toneMapped:false}):new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.37}));m.position.set(x,y,z);m.rotation.x=ang;m.applyMatrix4(frame);scene.add(m);return m}
 function sign(x,y,z,w,h,txt,bg,fg){
   let map=tex(1024,128,(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=fg;g.strokeStyle=fg;g.lineWidth=3;g.strokeRect(7,7,W-14,H-14);g.textBaseline='middle';g.textAlign='center';g.font='bold 76px "Times New Roman",serif';g.fillText(txt,W/2,70,W-48)});
   pane(x,y,z,w,h,map,0,true)
 }
 

 const leafMap=tex(384,384,(g,w,h)=>{
   for(let i=0;i<480;i++){
    let a=r(0,TAU),d=Math.pow(rnd(),.59)*157,x=192+c(a)*d,y=192+s(a)*d;
    let m=r(.51,1)-.12*(y/h);g.fillStyle='rgb('+m*245+','+m*255+','+m*217+')';g.beginPath();g.ellipse(x,y,r(10,30),r(5,16),a+r(-1,1),0,TAU);g.fill()
   }
 });
 let leafMatrices=[],leafColors=[];
 function foliage(x,y,z,w,h,ang,col,tilt=-.55){tmp.position.set(x,y,z);tmp.scale.set(w,h,1);tmp.rotation.set(tilt,ang,r(-.44,.44),'YXZ');tmp.updateMatrix();leafMatrices.push(tmp.matrix.clone());leafColors.push(new T.Color(col))}
 function tree(x,z,H,R,tall=false){
  const bark=pick([0x6a523b,0x584535,0x695443,0x544930]),X=x+r(-.89,.89),Z=z+r(-.76,.76),Y=Math.max(3.85,H*r(.41,.56));
  rod([x,-.16,z],[X,Y,Z],R,R*.69,bark,9);
  for(let j=0;j<5;j++){let a=r(0,TAU);rod([x+(X-x)*.24,Y*.26,z+(Z-z)*.24],[x+R*1.74*s(a),.21,z+R*1.74*c(a)],R*.49,R*.18,bark)}
  let count=tall?8:5;
  for(let i=0;i<count;i++){
   let a=i*TAU/count+r(-.38,.38),l=r(1.5,4.6)*(H/14),px=X+s(a)*l,pz=Z+c(a)*l,py=r(.71,.97)*H,ax=X+s(a)*l*.47,az=Z+c(a)*l*.47,ay=(Y+py)*.55;
   rod([X,Y-.27,Z],[ax,ay,az],R*.58,R*.37,bark);rod([ax,ay,az],[px,py,pz],R*.38,R*.107,bark);
   const shade=pick([0x739339,0x97ac42,0x487639,0x8db847,0x6f9b3f,0x345e39]);
   let W=r(.32,.48)*H;
   for(let k=0;k<3;k++)foliage(px+r(-.6,.6),py+r(-.8,.8),pz+r(-.7,.7),W,W*r(.69,.92),a+k*1.97,shade,r(-1.56,-.16))
  }
 }

 const pale=0xf4e4c5,cream=0xfff8e6,iron=0x26353a,brass=0xa57836,stone=0xbdb2a3,deep=0x192733,dim=0x494445,roof=0x495a6a,shades=[0x395767,0x3d585c,0x284451,0x46687a],skin=[0xe0af78,0xb57757,0xeba875,0xce916d],shirts=[0x23668b,0xd75942,0xf2dab4,0x267562,0x66525d,0xb18945,0x576176,0xca7065],colors=[0xca3c31,0xf1f3e4,0x396b7d,0xe29948,0x334756,0xacdedc];
 const crosses=[0,-63,-127,-184];
 // Ground plan: a 20-unit cross-section. Cross streets and sidewalks remain open.
 box(0,-.14,-103,205,.25,367,0x5c6267);
 const roadTex=tex(512,4096,(g,W,H)=>{
  g.fillStyle='#5c6268';g.fillRect(0,0,W,H);
  for(let i=0;i<135000;i++){g.fillStyle=pick(['#ffffff0b','#00000010','#f3e5b805']);g.fillRect(r(0,W),r(0,H),r(.2,1.7),r(.4,1.7))}
  for(let k of [0,1]){const grd=g.createLinearGradient(k*W,0,k*W+(k?-70:70),0);grd.addColorStop(0,'#0c1c2850');grd.addColorStop(1,'#20293800');g.fillStyle=grd;g.fillRect(k?W-70:0,0,70,H)}
  for(let i=0;i<3100;i++){
   let f=i%2,x=f?W:0,y=r(0,H),a=r(0,TAU);
   if(crosses.some(z=>Math.abs(y/4096*250-211-z)<5.4))continue;
   g.fillStyle='#091f310e';g.beginPath();g.ellipse(x+r(-96,96),y,r(4,31),r(1.2,6.2),a/18,0,TAU);g.fill()
  }
 });
 pane(0,.002,-86,11.6,250,roadTex,-pi/2);
 for(let z=-175;z<35;z+=6)if(!crosses.some(p=>Math.abs(p-z)<11))for(let x of [-1.88,1.88])box(x,.012,z,.105,.01,2.5,0xe7e0cd);
 for(let z of crosses){
  for(let k of [-1,1]){
   for(let i=-6;i<=6;i++)box(i*.855,.016,z+7.03*k,.435,.012,2.39,0xe9e8da);
   for(let i=-5;i<=5;i++)box(k*7.55,.015,z+i*.86,2.46,.01,.42,0xe9e8da);
   for(let x=11;x<62;x+=5)box(k*x,.01,z,2.58,.016,.11,0xdddbbc)
  }
  if(z!==-184)box(0,.012,z-8.84,11,.016,.23,0xe5dfd2)
 }
 const pave=tex(256,2048,(g,W,H)=>{
  g.fillStyle='#7a746b';g.fillRect(0,0,W,H);
  for(let j=0;j<100;j++)for(let i=-1;i<7;i++){g.fillStyle=pick(['#bdb9b2','#c5bfb7','#bbb7b3','#cac4b9','#c9c6bd']);g.fillRect(i*40+(j%2)*20,j*20.48,39.3,19.85)}
  for(let i=0;i<15000;i++){g.fillStyle=pick(['#ffffff22','#413e3d31']);g.fillRect(r(0,W),r(0,H),1,1)}
  for(let j=0;j<4;j++)for(let i=0;i<440;i++){
   g.fillStyle='#0f21321c';g.beginPath();g.ellipse(24+r(-151,151),235+j*522+r(-146,146),r(1.9,21),r(2,8),r(0,6),0,TAU);g.fill()
  }
 });
 const strips=[[29,5.21],[-5.21,-57.79],[-68.21,-121.79],[-132.21,-178.79],[-189.21,-248]];
 for(let k of [-1,1])for(let [a,b] of strips){
  const z=(a+b)*.5,L=a-b;
  box(33*k,.071,z,54.5,.19,L,stone);
  local(7.99*k,0,z,k<0?pi:0,()=>pane(0,.18,0,4.4,L,pave,-pi/2));
  for(let j=0;j<Math.floor(L/1.23);j++){
   const zz=a-.63-1.23*j;
   box(5.795*k,.105,zz,.215,.211,1.21,0xcfcabe);
   if(j%11===5){box(k*5.45,.023,zz,.36,.016,.79,0x282f35);for(let i=0;i<6;i++)box(k*5.45,.038,zz-.31+i*.123,.32,.013,.056,0x606262)}
  }
  for(let i=0;i<Math.floor(L/12)&&a>-180;i++){
   let t=a-6.2-i*12;
   if((t<-167)||(t>-17&&t<-5&&k===1)||(t>-41&&t<-10&&k===-1)||(t<-95&&t>-100))continue;
   box(6.57*k,.2,t,1.2,.08,1.89,0x5a5139);tree(6.57*k,t,r(8.5,12.5),r(.134,.248));
   if(i%2===0){cyl(6.09*k,3.65,t-2.27,.055,.093,7.05,iron);cyl(6.09*k,.67,t-2.27,.138,.178,1,iron);curve([[6.09*k,6.33,t-2.27],[5.75*k,7.07,t-2.27],[4.39*k,7.29,t-2.27]],.062,iron,5);oval(4.26*k,7.28,t-2.27,.46,.11,.21,iron);oval(4.26*k,7.216,t-2.27,.4,.073,.199,0xffefc3)}
  }
 }
 // Intersections: interpretive street plaques, not surveyed positions or wayfinding.
 function marker(z,txt){
  local(-6.22,0,z,0,()=>{
   cyl(0,1.86,0,.046,.055,3.49,0x605b52);
   sign(.11,3.18,.09,2.54,.51,txt,'#0e538f','#f5f5e8');
   local(0,0,0,.92,()=>sign(0,3.71,.1,2.18,.46,'ĐỒNG KHỞI','#0c4e8e','#fffceb'))
  })
 }
 marker(-5.8,'LÊ LỢI');marker(-56.54,'LÊ THÁNH TÔN');marker(-120.64,'LÝ TỰ TRỌNG');marker(-177.7,'NGUYỄN DU');
 // Corner hotel: cream stucco piers, paired doors opening on iron balconies.
 function arch(x,y,z,w,h,col,trim){
  box(x,y+h*.5,z,w,h,.15,col);
  pack('disk',()=>new T.CylinderGeometry(1,1,1,21),x,y+h,z,w/2,.156,w/2,col,[pi/2,0,0]);
  for(let j=0;j<10;j++){const a=(j+.5)*pi/10;box(x+c(a)*w*.52,y+h+s(a)*w*.52,z+.072,.108,w*.17,.176,trim,[0,0,a])}
  for(let k of [-1,1])box(x+k*w*.525,y+h/2,z+.08,.129,h,.18,trim);
  box(x,y+h*.53,z+.1,.07,h*1.06,.095,brass);box(x,y+h,z+.11,w,.079,.093,brass)
 }
 function hotelFace(width,count){
  box(0,7.63,-2,width,15.1,4,0xe7dcca);
  for(let [y,h,d] of [[.33,.35,.43],[4.5,.23,.4],[8.29,.182,.31],[11.57,.123,.31],[14.93,.37,.63],[15.42,.3,.71]])box(0,y,.05,width+.23,h,d,cream);
  for(let i=0;i<count;i++){
   const unit=width/count,x=unit*(i+.5-count/2);
   arch(x,.32,.073,unit*.69,2.48,pick(shades),cream);
   for(let j=0;j<3;j++){
    let y=4.84+j*3.38;
    box(x,y+1.22,.098,unit*.55,2.54,.156,cream);box(x,y+1.22,.18,unit*.461,2.32,.107,pick(shades));
    for(let k of [-1,1])box(x+unit*.191*k,y+1.22,.242,.18,2.32,.054,0xd1c4ad);
    box(x,y+1.22,.245,.078,2.42,.054,cream);box(x,y+1.7,.245,unit*.43,.08,.048,cream);
    box(x,y,.406,unit*.74,.16,.82,cream);box(x,y+.81,.768,unit*.667,.072,.054,iron);
    for(let q=-5;q<=5;q++)box(x+q*unit*.065,y+.39,.772,.035,.78,.042,iron);
    for(let k of [-1,1])box(x+unit*.328*k,y+.8,.45,.046,.052,.68,iron);
    if(rnd()<.66){box(x,y+.325,.57,unit*.45,.33,.38,0x6b4831);
     for(let k of [-1,0,1])oval(x+k*.42,y+.56,.726,.416,.235,.245,pick([0x386033,0x427243,0x597233]))}
   }
   box(x+unit*.47,9.52,.135,.18,10.85,.22,cream);
   if(i%4!==2){box(x,3.36,.78,unit*.8,.12,1.56,0xbba275,[.31,0,0]);box(x,3.09,1.51,unit*.81,.19,.05,0x8d7653)}
  }
  box(0,15.84,-.045,width,.48,.32,0xeedfc1);box(0,16.17,-.04,width,.165,.433,cream);
 }
 box(27.6,7.64,-20.31,33.59,15.21,28.1,pale);
 local(27.6,0,-5.92,0,()=>{hotelFace(34,10);sign(-3,15.85,.26,15.8,1.43,'HOTEL  CONTINENTAL  SAIGON','#e6dbc6','#512e20')});
 local(10.5,0,-20.37,-pi/2,()=>{hotelFace(28.86,8);sign(0,15.85,.26,16.2,1.45,'HOTEL  CONTINENTAL  SAIGON','#e6dbc6','#512e20');sign(1.8,4.44,.45,7.7,.59,'CONTINENTAL','#e7dac5','#553924')});
 // The contrasting long western frontage of the former Eden block.
 function union(w){
  box(0,13.9,-5.2,w,27.7,10.41,0xddd2bd);
  box(0,27.9,-5.2,w-.52,4,9.82,roof);
  for(let j=0;j<Math.floor(w/3.47);j++){
   const u=w/Math.floor(w/3.47),x=u*(j+.5-Math.floor(w/3.47)/2);
   arch(x,.28,.109,u*.771,5.27,pick(shades),pale);
   for(let h of [8.07,11.9,15.73,19.56,23.4,27.25]){
    box(x,h+1.17,.063,u*.686,2.87,.166,pale);
    box(x,h+1.17,.185,u*.54,2.61,.112,pick(shades));
    box(x,h+1.27,.271,.068,2.6,.084,cream);box(x,h+1.87,.269,u*.54,.068,.079,cream)
   }
   box(x-u*.46,12.96,.09,.3,25,.35,cream);
   box(x,4.27,.63,u*.78,.13,1.23,dim,[.262,0,0])
  }
  for(let h of [7.47,11.47,19.19,26.8,29.96])box(0,h,.11,w+.4,h>24?.48:.29,1.09,cream)
 }
 local(-10.18,0,-31.57,pi/2,()=>{union(50.8);sign(0,7.51,.72,11.2,1.13,'U N I O N   S Q U A R E','#29272b','#d9c09b')});
 local(-25.1,0,-6.14,0,()=>union(29.78));

 // Reflective high-rise strips, recessed display bays and vertical frame rhythm.
 function glass(w,h,floors,clr){
  box(0,h*.5,-6,w,h,12,clr);
  for(let i=0;i<=floors;i++)box(0,.12+i*h/floors,.1,w,.27,.29,0x739095);
  for(let i=0;i<w/1.5;i++){
   let x=-w*.5+.76+i*1.5;
   box(x,h*.5,.049,.08,h,.216,0x54737a);
   box(x+.706,h*.5,.021,1.29,h,.088,pick([clr,0x588a97,0x568796,0x66969e,0x6a9ba6]))
  }
 }
 function shops(w,n){
  box(0,2.23,.07,w,4.29,.26,deep);
  for(let i=0;i<n;i++){
   let dx=w/n,x=dx*(i+.5-n/2);
   box(x,1.99,.216,dx*.877,3.44,.2,pick(shades));
   box(x,1.99,.362,.09,3.48,.11,brass);
   for(let k of [-1,1]){
    box(x+k*dx*.223,.761,.465,dx*.23,.94,.41,pick([stone,cream,dim]));
    box(x+k*dx*.223,1.42,.478,.54,.37,.274,pick(colors));box(x+k*dx*.223,1.69,.48,.26,.14,.086,brass)
   }
   box(x,3.68,.756,dx*.91,.13,1.22,0x283438,[.22,0,0]);
   for(let j=-1;j<=1;j++)box(x+dx*.24*j,3.54,1.11,.29,.037,.14,0xf9d69c)
  }
 }
 local(10.64,0,-46.23,-pi/2,()=>{glass(21.8,24.1,6,0x7c9191);shops(21.8,5)});
 local(21.5,0,-95,-pi/2,()=>{
  glass(52,16.41,4,0x518787);shops(52,12);
  local(0,0,-13,0,()=>glass(39,78,26,0x41707b));
  for(let k of [-1,1]){local(k*17.5,0,-4.82,0,()=>glass(14.9,82,26,0x498189));local(k*24.9,0,-16,pi*k/2,()=>glass(23,82,26,0x4d7a85))}
  for(let x=-24;x<=24;x+=3)box(x,8.3,.46,.16,16.6,.49,0xadbfbd);
  for(let y of [4.29,8.44,12.48])box(0,y,.42,52.05,.45,.49,0x3f666a);
  box(0,5.23,1.8,17,.19,4.17,0xc0c9bf);box(0,5.1,3.83,17,.25,.11,0x345565);
  sign(0,10.65,.726,13.8,2.071,'VINCOM  CENTER','#345a65','#fff2dd')
 });
 // Narrow planted public forecourt on top of the shopping centre's basements.
 for(let k of [-1,1]){
  for(let j=0;j<3;j++){
   let z=-95+k*(8.15+j*6.48);
   box(13.87,.369,z,7.5,.48,5.92,stone);box(13.84,.637,z,7.26,.11,5.7,0x678348);
   for(let n=0;n<23;n++)oval(r(10.28,17.1),.733,z+r(-2.65,2.65),r(.33,.67),r(.21,.54),r(.23,.65),pick([0x527334,0x6e8c43,0x94a447,0x437240]));
   tree(13.42,z,r(8,13),.202);box(11.77,.783,z-2.93,3.34,.154,.49,0x996945)
  }
 }
 // Opposite side deliberately subdued, no reconstruction of the demolished 213 block.
 box(-11.5,1.56,-95,1.8,2.91,52,0xa2ac9b);
 for(let i=0;i<25;i++)box(-10.53,1.52,-70-i*2.08,.154,2.971,.08,0xd2c7b1);
 for(let i=0;i<9;i++)tree(-14.6,-71-i*5.81,r(10,16),.242);
 box(-25,8.18,-95,16,16.33,52,0xc3b89f);
 // 26 Lý Tự Trọng: repetitive old concrete bays, awnings and individual balcony planting.
 function oldBlock(w,n){
  box(0,13.61,-5,w,27.2,10,0xb0a08b);shops(w,n);
  for(let j=0;j<7;j++){
   let y=4.56+j*3.19;box(0,y,.45,w,.21,1.67,0xd5cbb6);
   for(let i=0;i<n;i++){
    let u=w/n,x=(i+.5-n/2)*u;
    box(x,y+1.54,.06,u*.93,2.84,.155,pick(shades));box(x,y+1.48,.199,.083,2.66,.125,pale);
    box(x+u*.49,y+1.52,.61,.17,3.12,1.44,0xc8bdb0);box(x,y+.479,1.15,u-.2,.78,.144,pick([0xcebcab,0xbab6ab,0x9f958e]));
    box(x,y+.994,1.22,u-.16,.082,.098,iron);
    if(rnd()<.57)box(x-.86,y+2.16,.484,.913,.62,.359,0xcbcac6);
    if(rnd()<.63)for(let h=0;h<3;h++)oval(x+r(-1,1),y+1.029,1.09,.41,.41,.27,0x5a723a)
   }
  }
 }
 local(11,0,-144.82,-pi/2,()=>oldBlock(23,6));
 local(22.53,0,-133.39,0,()=>oldBlock(22,6));
 local(-10.5,0,-157,pi/2,()=>{glass(41.49,41.6,13,0x60818e);shops(41.49,9)});
 local(10.44,0,-167.15,-pi/2,()=>{box(0,7.51,-6,21.3,14.89,12,0xcbbfa9);shops(21.3,5);for(let j=0;j<6;j++)for(let h of [5,9.42])arch(-8.65+j*3.46,h,.104,1.76,2.14,0x364a49,pale)});
 for(let k of [-1,1])for(let [a,b] of strips){
  let end=a< -180,ox=end?39:53;
  box(k*ox,8,(a+b)/2,13,16,a-b-.7,0xb9b5a6);
  for(let i=0;i<4;i++)box(k*(ox+14),8+r(0,6),(a+b)/2+(i-1.5)*10.6,12,r(23,46),10.3,pick([0xb2bbbb,0xc2cacc,0xb0b5b4,0xb3c7c6]));
 }
 for(let i=0;i<10;i++)for(let k of [-1,1])tree(k*r(19.7,27),-191-i*5.3,r(12.7,19),r(.22,.43));
 for(let i=0;i<6;i++)for(let k of [-1,1])tree(k*(14+i*4.2),4.77,r(10,15),.2);
 // Distant Paris Square and the December 2026 scaffolded skyline.
 local(0,0,-246,0,()=>{
  let brick=0xab6650;
  box(0,12,-4.32,15,24,8.67,brick);box(0,11.31,-33,39,22.61,51,brick);
  for(let k of [-1,1])box(3.66*k,26.6,-3.85,10,.43,8.6,pale,[0,0,-.72*k]);
  for(let j=0;j<20;j++)box(0,24.03+j*.312,-3.87,13.9-j*.679,.326,7.8,brick);
  for(let x of [-3.98,0,3.98])arch(x,.17,.16,2.73,5.61,dim,pale);
  for(let x of [-5.4,-3.6,-1.8,1.8,3.6,5.4])arch(x,9.1,.18,1.29,3.38,deep,pale);
  for(let [w,d,col] of [[4.2,.23,pale],[3.85,.39,deep],[1.2,.47,pale]])pack('disk',()=>new T.CylinderGeometry(1,1,1,21),0,18,d,w,.13,w,col,[pi/2,0,0]);
  for(let i=0;i<12;i++)box(0,18,.566,.121,7.94,.11,pale,[0,0,i*pi/12]);
  for(let k of [-1,1]){
   let x=k*10.56;
   box(x,17.14,-4.45,8.62,34.21,8.98,brick);
   for(let y of [9,22,33.8])box(x,y,-4.45,8.99,.52,9.39,pale);
   arch(x,.42,.15,3.12,5.74,dim,pale);
   for(let d of [-1,1])for(let y of [11,23.5])arch(x+1.6*d,y,.139,2.09,y===11?6.3:6.88,deep,pale);
   cyl(x,45.17,-4.47,.02,4.75,22.1,roof,8);
   box(x,57.77,-4.46,.241,4.56,.24,0xf2c36a);box(x,58.6,-4.46,1.98,.242,.241,0xf2c36a);
   for(let j=0;j<14;j++){let w=10-j*.57;box(x,34.75+j*2.025,-4.461+w/2,w,.18,.161,0x71818c);for(let z of [-1,0,1])box(x+w*.49*z,35.73+j*2.025,-4.461+w/2,.16,2.2,.14,0x72818e)}
  }
  for(let i=0;i<16;i++)box(-16+i*2.13,18.11,2.22,.114,36.28,.106,0x6b7580);
  for(let i=0;i<19;i++)box(0,i*2.012,2.22,32,.112,.12,0x6b7580);
 });
 for(let [y,rad,h,col] of [[.12,6,.27,stone],[.34,5.86,.24,0x7b944e],[.56,1.77,.39,stone],[2.36,1.12,3.39,0x8a796c],[4.31,1.27,.47,pale],[5.11,.557,1.32,cream],[6.37,.48,1.88,cream]])cyl(0,y,-205,rad*.88,rad,h,col);
 oval(0,7.56,-205,.34,.466,.367,cream);for(let k of [-1,1])rod([.3*k,6.9,-205],[.13*k,6.41,-204.23],.25,.159,cream);
 const leaves=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshLambertMaterial({map:leafMap,alphaTest:.49,side:T.DoubleSide}),leafMatrices.length);
 leafMatrices.forEach((m,i)=>{leaves.setMatrixAt(i,m);leaves.setColorAt(i,leafColors[i])});scene.add(leaves);

 // Dynamic instances: body parts retain one local frame per vehicle or pedestrian.
 const actors=[],parts=[];buckets=dynBatch;
 const add=fn=>{actor={m:new T.Matrix4(),step:fn};actors.push(actor);return actor};
 const visual=roadFleet(T,scene);
 const streetFleet=[];
 for(let [x,n,spd,cars] of [[-4.61,14,6.16,false],[-3.21,11,6.64,false],[-1.71,11,7.26,false],[-.06,10,7.7,true],[1.65,9,6.85,false],[3.68,10,7.94,true]]){
  const gap=246/n;
  for(let j=0;j<n;j++){
   const off=(j+r(.13,.74))*gap,baseX=x+r(-.16,.16),car=cars&&rnd()<.72;
   const draw=visual.add(car?'car':'scooter',j*11+Math.round((x+5)*15));
   streetFleet.push({off,baseX,spd,draw})
  }
 }
 visual.bake();
 // Walkers on both sidewalks. Gentle heel-to-toe swing, no traffic crossings.
 for(let k of [-1,1])for(let [a,b] of strips.slice(1,4))for(let j=0;j<8;j++){
  let z0=a-2.8-(j+.5)/8*(a-b-5.6),x=k*(j%2?8.64:6.946)+r(-.08,.08),ang=j%2?pi:0;
  let sk=pick(skin),shirt=pick(shirts),pants=pick([deep,0x735440,0x555662]),h=r(.875,1.055),ph=r(0,TAU);
  const step=(m,t,leg=0)=>{
   const q=t*.234+ph,zz=z0+2.914*s(q),swing=.455*c(q)*s(t*6.38+ph);
   m.makeRotationY(ang).setPosition(x,.197+.015*Math.abs(swing),zz);
   if(leg){tmp.rotation.set(leg*swing,0,0);tmp.position.set(0,.788*h,0);tmp.scale.set(1,1,1);tmp.updateMatrix();m.multiply(tmp.matrix)}
   m.scale(tmp.scale.set(h,h,h))
  };
  let body=add(step);
  cyl(0,1.04,0,.207,.201,.59,shirt,8);oval(0,1.268,0,.248,.14,.166,shirt);
  oval(0,1.52,0,.144,.186,.151,sk);oval(0,1.597,-.045,.156,.139,.15,0x352821);
  if(rnd()<.36){cyl(0,1.686,0,.097,.172,.131,0xe4c889);cyl(0,1.65,0,.236,.238,.029,0xd6b574)}
  if(rnd()<.57)box(0,1.12,-.193,.319,.416,.157,dim);
  for(let side of [-1,1]){
   actor=body;rod([side*.21,1.285,0],[side*.24,.83,.111],.077,.051,sk);
   rod([side*.21,1.285,0],[side*.229,1.063,.054],.085,.074,shirt);
   add((m,t)=>step(m,t,side));
   rod([side*.108,0,0],[side*.117,-.696,0],.093,.059,pants);oval(side*.117,-.712,.042,.083,.066,.143,iron)
  }
 }
 const base=new T.MeshLambertMaterial({color:0xffffff});
 for(let batch of [staticBatch,dynBatch])for(const {g,arr} of batch.values()){
  const m=new T.InstancedMesh(g,base,arr.length);
  arr.forEach(([mat,col,a],i)=>{m.setMatrixAt(i,mat);m.setColorAt(i,col)});
  if(batch===dynBatch){m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);parts.push({m,arr})}
  scene.add(m)
 }
 const mat=new T.Matrix4();
 function animate(t){
  for(let a of actors)a.step(a.m,t);
  for(const {off,baseX,spd,draw} of streetFleet){
   const p=off+t*spd, w=t*.48+off, lateral=draw.kind==='car'?.04:.126;
   Object.assign(draw,{x:baseX+lateral*s(w),y:.011,z:-213+((p%246)+246)%246,
    yaw:lateral*.48*c(w)/spd,lean:draw.kind==='car'?0:.024*s(w),spin:p});
  }
  visual.step();
  for(let {m,arr} of parts){for(let i=0;i<arr.length;i++){const [trans,col,a]=arr[i];mat.multiplyMatrices(a.m,trans);m.setMatrixAt(i,mat)}m.instanceMatrix.needsUpdate=true}
 }
 animate(0);
 const shot=(time,position,target,title,caption)=>({time,position,target,title,caption});
 const shots=[
  shot(0,[-5.23,5.63,9.57],[15.7,7.52,-9.48],'Từ Công trường Lam Sơn','Đi về phía Nhà thờ Đức Bà, ta gặp khách sạn Continental bên phải. Khách sạn khánh thành năm 1880.'),
  shot(3.72,[-7.78,2.37,-6.94],[10.8,6.83,-19.17],'Ban công dọc Đồng Khởi','Trên nền tường sáng, những ô cửa cao mở ra ban công hẹp. Dưới mái hiên là vỉa hè và dòng xe hướng về sông.'),
  shot(7.43,[-7.68,2.14,-20.7],[2.11,3.68,-42.7],'Hai bên phố','Phía đối diện Continental là Union Square, trên khu đất từng mang tên Eden. Máy quay đi ngược chiều xe chạy.'),
  shot(10.95,[-7.84,2.12,-42.6],[.55,2.76,-65.84],'Gặp đường Lê Thánh Tôn','Hết dãy cửa hiệu là ngã tư Lê Thánh Tôn. Qua khỏi góc phố, những vòm cửa nhường chỗ cho mặt kính xanh.'),
  shot(14.39,[-7.8,3.47,-63.48],[14.77,8.56,-86.96],'Công viên Chi Lăng','Khoảng xanh phía trước Vincom nằm giữa hai đường Lê Thánh Tôn và Lý Tự Trọng. Dưới công viên là tầng hầm.'),
  shot(17.8,[-7.8,3.39,-83.34],[22.55,9.84,-96.45],'Mặt kính sau vòm cây','Vincom Center Đồng Khởi có ba mặt tiền. Trên trục Đồng Khởi, tòa nhà lùi vào sau khoảng xanh.'),
  shot(21.57,[-7.8,2.17,-103.14],[5.17,4.52,-128.74],'Bóng me trên góc phố','Qua hàng cây là giao lộ Lý Tự Trọng. Hãy nhìn lên những ô ban công phía bên kia đường.'),
  shot(25.41,[-7.76,2.45,-124.1],[10.63,7.92,-145.74],'Số 26 Lý Tự Trọng','Chung cư cũ nằm ngay góc Đồng Khởi. Từ ban công, người dân có thể nhìn sang Vincom.'),
  shot(28.93,[-7.73,2.14,-144.8],[6.74,5.43,-166.29],'Đoạn cuối trước quảng trường','Rời góc chung cư, tiếp tục trên cùng vỉa hè tới đường Nguyễn Du.'),
  shot(32.71,[-7.67,2.47,-164.28],[.62,13.79,-238.41],'Đầu đường Đồng Khởi','Qua đường Nguyễn Du là Công trường Công xã Paris. Hai tháp chuông hiện ra gần như thẳng trục phố.'),
  shot(37.73,[-5.36,5.07,-179.61],[0,23.65,-245.4],'Nhìn sang Công xã Paris','Sau tượng Đức Mẹ là mặt tiền Nhà thờ Đức Bà với giàn giáo trùng tu theo hình ảnh tháng 12/2026.')
 ];
 const spots=[1,5,9].map(i=>{let {position,target,title,caption}=shots[i];return {position:[position[0],1.83,i===1?-8.6:position[2]],target,title,caption}});
 return {id:'dongkhoi',title:'Đường Đồng Khởi',subtitle:'Lam Sơn → Lê Thánh Tôn → Lý Tự Trọng → Nguyễn Du',scene,shots,animate,trafficStats:visual.stats,spots,exposure:1.025,
  spawn:{position:spots[0].position,target:spots[0].target},bounds:{min:[-8.94,-178.71],max:[-6.95,-5.57]},
  note:'Góc nhìn đi bộ ngược chiều xe, từ Lam Sơn đến Nguyễn Du. Giữ thứ tự giao lộ, nén chiều dài các đoạn. Mặt đứng, biển tên, cây xanh, xe và người đều mô phỏng. Không dựng nội thất hay chỉ dẫn giao thông.',
  source:[
   {title:'Dân trí · ảnh tuyến phố, các giao lộ và lộ giới',url:'https://dantri.com.vn/kinh-doanh/con-duong-o-tphcm-co-gia-thue-mat-bang-lot-nhom-dat-nhat-the-gioi-20231202235858239.htm'},
   {title:'CSGT TP.HCM · hướng xe từ Lê Thánh Tôn về Tôn Đức Thắng',url:'https://csgt-congan.hochiminhcity.gov.vn/wps/portal/Home/trang-chu/noi-dung-chi-tiet/tin-giao-thong/doi3_lehoiaodai2025'},
   {title:'Kho dữ liệu Văn hóa số Quốc gia · Continental',url:'https://cdt.gov.vn/data/khach-san-continental'},
   {title:'Nguyễn Thị Hậu · ô phố Eden, Chi Lăng và Lam Sơn',url:'https://znews.vn/truc-dong-khoi-le-loi-o-tphcm-thay-doi-qua-nhung-cong-trinh-moi-post1691847.html'},
   {title:'Vincom Center Đồng Khởi · ba mặt tiền',url:'https://vincom.com.vn/vincom-center-dong-khoi/gioi-thieu/'},
   {title:'Thanh Niên · chung cư 26 Lý Tự Trọng',url:'https://thanhnien.vn/song-chat-trong-chung-cu-vai-met-vuong-nhung-view-trieu-do-vincom-ngay-trung-tam-tphcm-18523030411484517.htm'},
   {title:'Tuổi Trẻ · ảnh giàn giáo tháng 12/2026',url:'https://tuoitre.vn/nha-tho-duc-ba-sai-gon-trung-tu-den-dau-sau-hon-9-nam-100261208140334498.htm'}
  ]};
}

