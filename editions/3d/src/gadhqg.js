// L1-13 • principal public vistas, not a measured station plan.
// Cross-section at +X faces the road / theme park; the outbound track runs toward -Z.
export function build({T}) {
 const scene=new T.Scene(),pi=Math.PI,TAU=2*pi,s=Math.sin,c=Math.cos,v=(...a)=>new T.Vector3(...a);
 let seed=246;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296,r=(a,b)=>a+(b-a)*rnd(),pick=ls=>ls[Math.floor(rnd()*ls.length)];
 scene.background=new T.Color(0xaacfe8);scene.fog=new T.FogExp2(0xd8e8ee,.00441);
 scene.add(new T.HemisphereLight(0xfffdf5,0xd8dcdf,1.66));const key=new T.DirectionalLight(0xfff3dc,1.84);key.position.set(5,12,7);scene.add(key);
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


 function human(x,y,z,H,angle){
  local(x,y,z,angle,()=>{
   let a=H/1.7,skin=pick([0x9f6048,0xb7805b,0xc9956d,0xe3b486]),shirt=pick([0xdf763a,0xf3e9ce,0x447582,0x6a7771,0x995f6b]),p=pick([0x414f59,0x776447,0x324c55]);
   for(let k of [-1,1]){rod([k*.107*a,.76*a,0],[k*.136*a,.09*a,k*.105*a],.089*a,.061*a,p);
   oval(k*.136*a,.068*a,(k*.105+.05)*a,.074*a,.06*a,.139*a,0x3f3731);
   rod([k*.215*a,1.28*a,0],[k*.235*a,.8*a,.13*a],.072*a,.052*a,skin)}
   cyl(0,1.04*a,0,.188*a,.202*a,.55*a,shirt);oval(0,1.3*a,0,.247*a,.1*a,.159*a,shirt);
   oval(0,1.52*a,0,.142*a,.186*a,.151*a,skin);oval(0,1.59*a,-.037*a,.154*a,.141*a,.15*a,0x302b26);
   if(rnd()<.59){cyl(0,1.665*a,0,.111*a,.17*a,.14*a,0xe9cc8d);cyl(0,1.617*a,0,.259*a,.26*a,.03*a,0xe1bd76)}
   if(rnd()<.45)box(0,1.14*a,-.197*a,.328*a,.41*a,.15*a,p)
  })
 }

 const white=0xf0f1ea,concrete=0xb1b4ad,grey=0x889197,steel=0x566571,dark=0x253746,navy=0x113961,blue=0x008dc9,teal=0x347392,roof=0x7cb0ce,glass=0x567686,edge=0x303c42,yellow=0xf2c23b,rust=0x846e57,
 skin=[0xe0af78,0xb57757,0xeba875,0xce916d],shirts=[0x23668b,0xd75942,0xf2dab4,0x267562,0x66525d,0xb18945,0x576176,0xca7065],colors=[0xca3c31,0xf1f3e4,0x396b7d,0xe29948,0x334756,0xacdedc],deep=0x2b3a45,pale=0xd1c7bc,dim=0x475461,cream=0xedeae3;
 const span=43.5,deck=12.25,walk=6.57;
 function beam(a,b,w,h,col){
  const p=v(...a),q=v(...b),dv=q.clone().sub(p);
  box(...p.lerp(q,.5).toArray(),w,dv.length()+.011,h,col,new T.Quaternion().setFromUnitVectors(up,dv.normalize()))
 }
 // Road cut, frontage lanes, landscaping, high-rise silhouettes beyond the station.
 box(0,-1.92,0,520,3.72,580,0x92a36d);
 for(let [a,b,h] of [[-19,8,0],[10.1,22.1,.06],[24,42,-.58],[44.2,62.2,-.58],[64,76,.06],[78,85,.16]]){
  const x=(a+b)*.5,L=b-a;
  box(x,h-.11,0,L,.2,455,a<0||a>76?concrete:0x5d666a);
  if(h<0)box(x,.016,0,L,.061,455,0x5c6369);
  if(a>0&&a<77){
   for(let side of [-1,1]){box(x+side*(L/2-.29),.079,0,.111,.024,452,white);box(x+side*(L/2+.25),.187,0,.52,.382,452,concrete)}
   for(let d=1;d<L/3.32;d++)for(let z=-176;z<=177;z+=7.5)box(a+d*L/Math.ceil(L/3.32),.082,z,.118,.032,3.2,white);
  }
 }
 for(let x of [23.1,43.1,63.1]){
  box(x,.45,0,1.22,.91,455,0x8b9290);box(x,.96,0,1.29,.19,455,concrete);
  for(let z=-148;z<152;z+=2.1)box(x,1.286,z,.07,.628,.072,steel);
  box(x,1.58,0,.08,.083,352,grey)
 }
 for(let i=-6;i<=6;i++){
  const z=i*26+8;
  cyl(43,5.39,z,.074,.129,10.83,steel);
  for(let k of [-1,1]){
   curve([[43,9.4,z],[43+k,10.693,z],[43+2.84*k,10.87,z]],.069,steel,4);
   oval(43+2.84*k,10.87,z,.69,.085,.219,grey);
   let x=k<0?r(-50,-27):r(89,110);
   for(let j=0;j<4;j++)tree(x+r(-5,5),z+r(-12,12),r(8.9,15.2),.27);
   for(let j=0;j<2;j++){let h=r(7,33),xp=k>0?r(122,173):r(-141,-63),zp=z+j*13.02;
    box(xp,h/2,zp,15,h,12.8,pick([0xd8d4c9,0xd3c6ad,0xb8c5c5,0xc6ccd1]));
    for(let t=2;t<h;t+=3.26)box(xp-k*7.55,t,zp,.136,1.29,11.8,0x748c93)
   }
  }
 }
 const leaves=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshLambertMaterial({map:leafMap,alphaTest:.49,side:T.DoubleSide}),leafMatrices.length);
 leafMatrices.forEach((m,i)=>{leaves.setMatrixAt(i,m);leaves.setColorAt(i,leafColors[i])});scene.add(leaves);


 // The elevated line and the public concourse, seen from outside.
 box(0,10.511,0,9.36,.77,452,concrete);box(0,9.828,0,5.68,.81,451,grey);
 for(let z=-210;z<=211;z+=21){
  if(Math.abs(z)<44)continue;
  box(0,4.48,z,1.86,9.13,2.85,concrete);box(0,9.041,z,6.33,.77,3.12,grey);
  for(let k of [-1,1])beam([.73*k,7.19,z],[2.7*k,8.99,z],.879,2.87,concrete)
 }
 for(let z=-40;z<=40;z+=10){
  for(let k of [-1,1]){
   box(k*5.017,5.98,z,1.24,11.94,1.23,concrete);
   beam([k*5.23,3.91,z],[k*8.81,6.12,z],.669,1.04,grey);
   beam([k*5.2,8.84,z],[k*8.253,11.3,z],.758,1.02,grey)
  }
  box(0,5.74,z,19.4,.853,1.47,grey);box(0,11.21,z,19.4,.839,1.47,grey)
 }
 box(0,6.33,0,20.4,.48,86,concrete);
 box(0,8.45,0,14.38,3.75,65,0x9faaa9);
 for(let k of [-1,1]){
  let x=k*10.03;
  for(let p of [-1,1])box(x,7.11,22.63*p,.161,1.15,40.74,grey);
  for(let i=-8;i<=8;i++){
   let a=i*4.8;
   box(x,8.92,a,.32,4.77,.293,concrete);
   if(i!==0)for(let j=0;j<7;j++)box(x,8.81+j*.333,a,.387,.18,4.95,white,[0,0,k*.27])
  }
  for(let j of [-1,1]){
   const z=j*46;
   for(let i=0;i<36;i++)box(k*7.14,walk-i*.18-.107,z+i*j*.316,2.79,.216,.333,grey);
   for(let d of [-1,1])beam([k*7.14+d*1.41,walk+1,z],[k*7.14+d*1.41,1,z+11.36*j],.128,.151,steel);
   box(k*7.14,6.4,j*44.19,2.86,.34,3.6,concrete)
  }
 }
 // Tracks, platform strip and low protective rails. Motion and human placement are illustrative.
 const pave=tex(256,2048,(g,W,H)=>{
  g.fillStyle='#a7a59f';g.fillRect(0,0,W,H);
  for(let j=0;j<128;j++)for(let i=0;i<10;i++){g.fillStyle=pick(['#cacac5','#cbc9bf','#c8c5bc','#d0cec5','#c7c8bf']);g.fillRect(i*25.6,j*16,25.13,15.61)}
 });
 for(let k of [-1,1]){
  let x=2.196*k;
  for(let z=-157;z<=158;z+=.852)box(x,10.968,z,2.13,.126,.226,0x686865);
  for(let side of [-1,1]){
   box(x+.718*side,11.103,0,.097,.172,450,0x5b514d);
   box(x+.718*side,11.21,0,.119,.056,450,grey)
  }
  box(x,16.28,0,.022,.033,358,dark);
  box(6.964*k,11.89,0,6.167,.697,92,concrete);pane(6.964*k,12.245,0,6.159,92,pave,-pi/2);
  box(4.06*k,12.263,0,.339,.037,92,grey);
  box(4.686*k,12.269,0,.296,.042,88.21,yellow);
  for(let i=-2;i<=2;i++)box((4.686+.052*i)*k,12.297,0,.021,.017,88.21,0xe1aa22);
  for(let z=-43;z<44;z+=.55)box(4.687*k,12.294,z,.29,.018,.022,0x9e8a5d);
  for(let i=-8;i<=8;i++){
   let z=i*5;
   box(4.126*k,12.603,z,.328,.68,.583,0xf1efdf);box(4.126*k,12.97,z,.336,.081,.59,yellow);
   for(let m of [12.42,12.64,12.821])box(4.126*k,m,z,.101,.077,2.68,grey);
   for(let d of [-1,1])box(4.126*k,12.588,z+d*1.29,.092,.62,.071,steel);
   if(i%2===0)box(6.03*k,12.273,z+2.5,2.49,.041,.231,yellow);
  }
  for(let z=-132;z<=139;z+=18){
   if(Math.abs(z)<44)continue;
   box(4.317*k,14.04,z,.189,6.32,.25,grey);box(3.29*k,16.796,z,2.21,.12,.15,grey);
   rod([4.31*k,15.26,z],[2.77*k,16.796,z],.045,.045,steel)
  }
 }
 // Continuous paired roof wings and the open slot visible above the tracks.
 const roofY=t=>20.13-3.71*t*t;
 for(let k of [-1,1]){
  for(let j=0;j<18;j++){
   let t=j/18,u=(j+1)/18,x=k*(1.37+t*9.21),X=k*(1.37+u*9.21),y=roofY(t),Y=roofY(u);
   const span=Math.hypot(X-x,Y-y)+.026,rot=[0,0,Math.atan((Y-y)/(X-x))];
   box((x+X)*.5,(y+Y)*.5,0,span,.177,87.65,j===17?white:roof,rot);
   if(j%2===0)box(x,y-.11,0,.094,.125,87.77,steel);
   for(let i=-7;i<=7;i++){
    let z=i*6.25;
    box((x+X)*.5,(y+Y)*.5-.153,z,span,.46,.285,white,rot);
    if(i%3===0)box((x+X)*.5,(y+Y)*.5+.1,z,span,.082,1.291,0xd7e1e3,rot)
   }
  }
  box(k*1.37,20.076,0,.25,.59,88.12,white);box(k*10.44,16.259,0,.358,.543,87.93,white);
  box(k*10.076,12.933,0,.209,1.28,87.3,white);
  for(let j=0;j<9;j++)box(k*10.079,13.6+j*.294,0,.309,.146,87.1,0x98a9ae,[0,0,-.19*k]);
  for(let i=-7;i<=7;i++){
   const z=i*6.25;
   box(k*9.78,14.438,z,.258,4.52,.416,grey);beam([k*9.661,13.49,z],[k*7.59,18.17,z],.243,.303,grey);
   box(k*7.91,16.988,z,.227,.155,6.07,steel);
   box(k*7.905,16.874,z,.15,.083,4.26,0xfffdea);
   if(i%2===0){
    cyl(k*6.79,15.39,z,.226,.244,6.29,white);
    for(let t of [-1,1])beam([k*6.79,17.38,z],[k*6.79+t*1.86,18.72-k*t*.88,z],.225,.198,white)
   }
  }
  for(let z of [-38,-28,-15,14,27,38]){
   box(8.8*k,12.68,z,.79,.122,2.62,0x9b938c);box(9.1*k,13,z,.11,.675,2.64,grey);
   for(let d of [-1,1])box(8.8*k,12.49,z+.88*d,.642,.41,.091,steel)
  }
 }
 for(let i=-7;i<=7;i++){
  let z=i*6.25;
  box(0,19.65,z,3.55,.183,.191,white);
  box(0,17.46,z,11.06,.166,.173,grey);
  for(let k of [-1,1]){beam([5.45*k,17.51,z],[3.81*k,19.8,z],.131,.13,grey);box(2.196*k,16.886,z,.068,1.191,.071,steel)}
 }
 const nm=tex(1024,202,(g,W,H)=>{
  g.fillStyle='#174484';g.fillRect(0,0,W,H);g.strokeStyle='#afbdcf';g.lineWidth=6;g.strokeRect(3,3,W-6,H-6);
  g.fillStyle='#ffffff';g.font='bold 74px Arial';g.textAlign='center';g.fillText('ĐẠI HỌC QUỐC GIA',512,92,970);
  g.font='bold 52px Arial';g.fillText('NATIONAL UNIVERSITY',512,163,954)
 });
 for(let k of [-1,1]){
  local(10.39*k,14.886,0,k*pi/2,()=>pane(0,0,0,12.1,2.33,nm,0,true));
  for(let z of [-31.23,-6.25,31.23])local(7.08*k,14.39,z,-k*pi/2,()=>{
   box(0,0,0,3.64,.779,.11,grey);pane(0,0,.076,3.56,.703,nm,0,true);
   for(let q of [-1,1])box(1.639*q,-.861,0,.061,2.63,.063,steel)
  });
  for(let i=0;i<15;i++)human(k*r(7.64,8.28),deck,r(-40,39),r(1.43,1.83),-k*r(1.31,1.93));
  for(let i=0;i<6;i++)human(k*r(5.14,5.26),deck,k<0?r(-39,39):[-32,-26,12,17,29,35][i],r(1.42,1.86),-k*r(1.25,1.84))
 }

 // Bridge reconstruction: covered straight crossing between two arched ribs.
 // Curved branches on the far side approximate the aerial view, not step-by-step guidance.
 function walkway(a,b,pillars=true){
  let [x,z]=a,[X,Z]=b,L=Math.hypot(X-x,Z-z),count=Math.ceil(L/2.61),u=L/count;
  local((x+X)/2,walk,(z+Z)/2,-Math.atan2(Z-z,X-x),()=>{
   box(0,-.316,0,L+.07,.608,3.89,0xb4b8b6);
   box(0,-.037,0,L+.058,.072,3.65,0xd3c6b4);
   box(0,.009,0,L,.024,.261,yellow);
   box(0,3.335,0,L+.18,.095,3.85,0xaecdd8);
   box(0,3.268,0,L+.03,.112,.096,grey);
   for(let k of [-1,1]){
    box(0,-.316,k*1.944,L+.07,.591,.072,white);
    for(let h of [.16,.37,.54,.73,.92,1.21])box(0,h,k*1.676,L+.24,h===1.21?.092:.047,.068,steel);
    box(0,3.361,k*1.946,L+.26,.188,.142,white);
   }
   for(let j=0;j<=count;j++){
    let px=j*u-L*.5;
    for(let k of [-1,1]){
     box(px,1.49,k*1.735,.101,3.048,.116,white);
     beam([px,2.59,1.735*k],[px,3.277,.646*k],.12,.123,grey);
     if(j<count)for(let i=1;i<4;i++)box(px+i*u/4,.573,k*1.67,.037,1.126,.05,steel)
    }
    box(px,3.179,0,.109,.127,3.722,white);
    if(j%2===0)box(px,3.103,0,1.48,.061,.246,0xfffeee);
    if(j<count){
     box(px,.021,0,.019,.019,3.338,grey);
     box(px+.026,.023,0,.016,.017,.277,0xad9045)
    }
   }
  });
 }
 function support(x,z){
  cyl(x,2.92,z,.577,.608,5.954,concrete);
  for(let k of [-1,1])beam([x,4.39,z],[x,5.95,z+1.619*k],.529,.41,grey)
 }
 walkway([9.67,0],[78.73,0]);
 for(let x of [23.1,43.11,63.08,78.58])support(x,0);
 for(let k of [-1,1]){
  let z=k*2.148;
  const y=i=>walk-.41+5.67*s(i*pi/30);
  for(let i=0;i<30;i++){
   let x=23+40*i/30;
   beam([x,y(i),z],[x+40/30,y(i+1),z],.314,.282,white);
   if(i%2===1&&i>1&&i<29)rod([x,y(i),z],[x,walk-.39,z],.048,.048,grey)
  }
  for(let i=0;i<5;i++){
   let m=i*pi/10,n=m+pi/10;
   walkway([76.24+8.11*s(m),k*8.11*(1-c(m))],[76.24+8.11*s(n),k*8.11*(1-c(n))])
  }
  walkway([84.35,8.11*k],[84.35,13.82*k]);support(84.35,11.04*k);
  // The exit stair has a continuous reinforced stringer and joins the end
  // slab at the landing; the bottom bears on a small pavement landing.
  for(const xx of [83.027,85.673])beam([xx,walk-.278,k*13.735],[xx,walk-.168*37-.262,k*25.862],.292,.423,concrete);
  box(84.35,walk-.196,k*13.781,3.61,.395,.614,concrete);
  box(84.35,.126,k*26.02,3.59,.247,.722,concrete);
  for(let d=0;d<38;d++){
   let z=k*(13.84+.32*d),h=walk-.168*d;
   box(84.35,h-.134,z,3.53,.284,.329,concrete);
   if(d%4===0)for(let p of [-1,1])box(84.35+1.663*p,h+.53,z,.076,1.19,.072,steel)
  }
  for(let p of [-1,1]){
   let x=84.35+1.665*p;
   for(let h of [.4,.75,1.121])rod([x,walk+h,13.81*k],[x,.249+h,25.67*k],.054,.054,grey)
  }
 }
 // Low-cost contact and overpass shadows; no environment map or shadow-map pass.
 const plane=new T.PlaneGeometry(1,1),shadow=new T.MeshBasicMaterial({color:0x142433,transparent:true,opacity:.21,depthWrite:false});
 const sm=[];
 function shade(x,y,z,w,h){tmp.position.set(x,y,z);tmp.rotation.set(-pi/2,0,0);tmp.scale.set(w,h,1);tmp.updateMatrix();sm.push(tmp.matrix.clone())}
 for(let k of [-1,1]){
  shade(k*8.18,12.301,0,3.53,87.04);
  for(let i=-7;i<=7;i++)shade(k*6.962,12.309,6.25*i-.52,6.13,.26);
  for(let z of [-38,-28,-15,14,27,38])shade(k*8.59,12.316,z-.27,1.14,2.79);
 }
 for(let j=0;j<16;j++)shade(12+j*4.188,6.626,-.54,.152,2.58);
 shade(41,.126,-4.21,74,4.1);shade(-4.57,.103,-4.74,22,89);
 shade(-4.21,.091,102,9.71,124);shade(-4.21,.091,-102,9.71,113);
 const shadows=new T.InstancedMesh(plane,shadow,sm.length);sm.forEach((m,i)=>shadows.setMatrixAt(i,m));scene.add(shadows);
 // Studio-built train, assembled as a single moving batch of three cars.
 // Dynamic instances: body parts retain one local frame per vehicle or pedestrian.
 const actors=[],parts=[];buckets=dynBatch;
 const add=fn=>{actor={m:new T.Matrix4(),step:fn};actors.push(actor);return actor};
 const iron=0x2b3643,tire=0x262627,metal=0x8d999a,light=0xffedbd;
 function wheel(x,z,r){
  for(let [ra,l,col] of [[r,.151,tire],[r*.659,.168,metal],[r*.417,.175,dim],[r*.232,.191,metal]])pack('wheel',()=>new T.CylinderGeometry(1,1,1,12),x,r,z,ra,l,ra,col,[0,0,pi/2])
 }
 function bike(col){
  let sk=pick(skin),shirt=pick(shirts);
  oval(0,.027,0,.395,.016,1.04,0x34393c);
  for(let k of [-1,1]){
   wheel(0,.59*k,.264);
   rod([k*.08,.244,.59],[k*.084,.92,.414],.044,.045,metal);
   rod([k*.128,.76,-.21],[k*.175,.596,.205],.118,.084,deep);
   rod([k*.175,.596,.205],[k*.189,.347,.107],.087,.063,deep);
   oval(k*.189,.33,.136,.086,.058,.153,pale);
   rod([k*.189,1.233,-.178],[k*.257,.983,.08],.079,.063,shirt);
   rod([k*.257,.983,.08],[k*.238,1.019,.415],.066,.048,sk);
   rod([k*.249,1.034,.429],[k*.304,1.189,.44],.013,.014,iron);
   oval(k*.312,1.189,.441,.051,.039,.022,iron)
  }
  oval(0,.548,-.368,.225,.213,.506,col);oval(0,.737,-.35,.192,.079,.484,tire);
  oval(0,.285,.056,.222,.083,.4,dim);
  oval(0,.637,.439,.216,.353,.132,col,[-.23,0,0]);oval(0,.539,.604,.129,.065,.282,col);
  box(0,1.026,.395,.564,.052,.084,iron);oval(0,1.04,.47,.219,.101,.096,col);oval(0,1.044,.536,.138,.061,.056,light);
  box(0,.61,-.829,.191,.099,.067,0xc04434);box(0,.459,-.812,.172,.116,.03,cream);
  oval(0,1.028,-.172,.216,.347,.166,shirt,[.125,0,0]);
  oval(0,1.423,-.106,.148,.18,.148,sk);
  oval(0,1.494,-.141,.18,.156,.174,pick(colors));oval(0,1.49,-.032,.18,.04,.165,deep);
  if(rnd()<.33)box(0,1.071,-.368,.303,.33,.171,dim,[-.148,0,0])
 }
 function sedan(col){
  oval(0,.017,0,1.095,.014,2.33,0x393a40);
  box(0,.571,0,1.773,.537,4.039,col);box(0,.83,-.121,1.67,.255,3.8,col);
  box(0,1.106,-.167,1.536,.559,1.95,deep);box(0,1.414,-.177,1.542,.081,1.986,col);
  for(let k of [-1,1]){
   for(let q of [-1,1])wheel(k*.829,1.279*q,.324);
   box(k*.79,1.143,-.01,.087,.575,.071,col);
   box(0,1.166,-.167+k*1.131,1.513,.708,.478,deep,[.806*k,0,0]);
   box(.62*k,.697,2.042,.399,.14,.09,light);box(.62*k,.681,-2.042,.439,.168,.09,0xbd352a);
   box(.883*k,1.059,.758,.239,.103,.191,col);
   for(let q of [-1,1])box(k*.889,.777,.81*q,.038,.044,.25,metal)
  }
  box(0,.58,2.028,.737,.229,.067,tire);box(0,.509,2.085,.366,.117,.04,pale)
 }



 const metro=add((m,t)=>{
  let time=t%52;
  const z=time<19.8?.406*(19.8-time)**2:time>24.9?-.479*(time-24.9)**2:0;
  m.makeTranslation(2.196,11.22,z)
 });
 function cab(){
  box(0,2.082,0,2.88,2.973,18.98,0xe6e8e9);
  box(0,3.559,0,2.666,.219,18.902,0xc7cfd1);
  box(0,3.762,0,2.14,.314,4.55,0xcaccca);
  box(0,.531,0,2.468,.33,18.5,0x42474b);
  for(let k of [-1,1]){
   box(k*1.45,1.487,0,.033,.216,18.94,0x009ddd);
   box(k*1.449,3.275,0,.037,.281,18.94,0x009ddd);
   for(let j=0;j<4;j++){
    let z=-7.5+j*5;
    for(let p of [-1,1]){
     box(1.465*k,2.071,z+p*.371,.036,2.036,.727,0xa5b2b8);
     box(1.488*k,2.07,z+p*.37,.036,1.994,.668,0xd6dfe0);
     box(1.51*k,2.378,z+p*.37,.046,1.182,.488,navy);
     box(1.519*k,1.486,z+p*.37,.032,.217,.71,blue)
    }
    if(j<3){
     box(1.478*k,2.347,z+2.5,.069,1.25,3.034,edge);
     for(let u of [-1,1])box(1.509*k,2.347,z+2.5+.741*u,.041,1.113,1.416,0x35576a)
    }
   }
   for(let d of [-1,1]){
    let z=d*6.129;
    box(k*.95,.46,z,.3,.31,2.9,edge);
    for(let u of [-1,1])wheel(k*.699,z+u*.838,.318)
   }
  }
 }
 for(let p of [-1,0,1])local(0,0,p*20,0,cab);
 for(let k of [-1,1]){
  box(0,2.11,k*10,2.49,2.65,.99,steel);
  for(let j=0;j<7;j++)box(0,2.11,k*(9.56+j*.144),2.58,2.78,.065,dark);
  local(0,0,k*29.503,k===1?0:pi,()=>{
   box(0,2.134,.173,2.861,2.928,.391,0x009cda);
   box(0,2.45,.456,2.48,2.13,.238,0x10263b,[-.13,0,0]);
   box(0,2.477,.608,2.101,1.38,.038,0x28495c,[-.13,0,0]);
   box(0,3.233,.497,1.571,.219,.093,edge);
   for(let i=0;i<11;i++)box(-.454+i*.087,3.227,.556,.066,.07,.017,0xe89845);
   box(0,1.006,.368,2.62,.467,.329,0xe7eced);box(0,.608,.428,1.533,.326,.314,edge);
   for(let p of [-1,1]){
    box(p*1.298,2.068,.491,.165,2.41,.29,blue,[-.124,0,0]);
    box(p*1.092,1.376,.654,.362,.387,.118,edge);
    oval(p*1.094,1.423,.714,.128,.086,.061,k<0?light:0xc8352c);
    rod([p*.997,1.822,.728],[p*.112,2.027,.692],.023,.023,dark)
   }
  })
 }
 // Foot traffic keeps to the two sides of the central tactile guide.
 for(let i=0;i<15;i++){
  const dir=i%2?1:-1,z=dir*r(.96,1.19),start=i*4.172+r(.03,.83);
  add((m,t)=>m.makeRotationY(dir*pi/2).setPosition(10.39+((start+dir*t*.91)%65+65)%65,walk+.022+.026*Math.sin(i+6.23*t),z));
  human(0,0,0,r(1.47,1.79),0)
 }
 // Glimpses of both streams of road traffic from the footbridge.
 for(let [x,n,spd,kind] of [[13.1,9,7.89,0],[16.62,9,9.1,1],[19.3,5,10.48,0],[26,11,14.19,1],[30.21,10,12.22,2],[37.8,10,15.81,1],[46.28,11,-14.61,1],[51.5,9,-13.1,2],[56.94,9,-14.53,1],[66.5,8,-9.52,0],[70.3,11,-8.92,1],[74.5,7,-8.05,0]]){
  for(let i=0;i<n;i++){
   let off=(i+r(.14,.76))*308/n;
   add((m,t)=>m.makeRotationY(spd<0?pi:0).setPosition(x,.076,((off+t*spd)%308+308)%308-154));
   if(!kind)bike(pick(colors));
   else if(kind===1)sedan(pick(colors));
   else{
    box(0,1.893,-1.049,2.498,2.678,7.36,pick([0x8b968b,0x92705d,0xb8c5ca]));
    box(0,1.53,3.754,2.39,2.16,2.098,pick(colors));box(0,1.986,4.826,2.12,.821,.052,deep);
    box(0,.699,4.866,2.257,.174,.143,cream);
    for(let k of [-1,1])for(let z of [-3.77,-2.65,3.58])wheel(k*1.19,z,.482)
   }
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
  for(let {m,arr} of parts){for(let i=0;i<arr.length;i++){const [trans,col,a]=arr[i];mat.multiplyMatrices(a.m,trans);m.setMatrixAt(i,mat)}m.instanceMatrix.needsUpdate=true}
 }
 animate(0);
 const shot=(time,position,target,title,caption,cut=false)=>({time,position,target,title,caption,cut});
 const shots=[
  shot(0,[23.76,25.32,158.7],[1.3,11.87,104.4],'Metro số 1 · Từ Khu Công nghệ cao','Tàu chạy trên cầu cạn tới ga Đại học Quốc gia. Tính từ Bến Thành, đây là ga thứ 13 trong 14 ga của tuyến.'),
  shot(4.51,[22.71,27.19,91.8],[.8,12.93,48.12],'Tàu vào ga','Đoàn tàu ba toa màu trắng, dải xanh chạy dọc thân. Phía trước là hai nửa mái cong che hai ke ga.'),
  shot(8.12,[12.92,21.88,54.95],[1.16,15.46,13.29],'Cặp mái cong','Giữa hai nửa mái là khe lấy sáng, ngay trên khoảng trống giữa hai đường ray.'),
  shot(8.48,[5.87,13.97,-17.36],[2.42,14.01,5.7],'Từ ke đón tàu','Hai ke nằm ở hai bên. Dải gạch vàng nổi chạy gần mép ke, song song với đường ray.',true),
  shot(11.85,[5.85,13.89,-13.1],[2.08,13.51,-4.9],'Đầu tàu ngang tầm mắt','Qua những đoạn lan can thấp, đầu tàu xanh tiến chậm lại. Các cặp cửa trượt nối nhau dọc thân tàu.'),
  shot(15.66,[5.83,13.87,-10.97],[5.71,14.93,-3.93],'Nhịp cột và ô cửa','Nhìn dọc ke, các thanh giằng ngang lặp lại dưới mái. Tên ga hiện lên trên bảng xanh hai thứ tiếng.'),
  shot(18.3,[5.737,13.931,-8.92],[7.06,14.33,-6.27],'Một ga nữa mới đến bến xe','Đại học Quốc gia là ga gần cổng khu du lịch Suối Tiên. Đi tiếp một ga mới tới ga cuối Bến xe Suối Tiên.'),
  shot(18.65,[50.19,8.189,.03],[10.3,8.93,0],'Cầu bộ hành','Góc nhìn từ cầu về tầng trung chuyển. Mái che, lan can và lối lát gạch chạy dọc bên trên các làn xe.',true),
  shot(22.13,[39.16,8.236,.04],[33.28,6.43,-8.12],'Một nhịp trên dòng xe','Dưới chân là hai chiều xe cơ giới. Trên cầu, người đi bộ có lối riêng nối sang nhà ga.'),
  shot(25.56,[28.72,8.211,.02],[10.32,8.295,-1.37],'Nối vào nhà ga','Cầu dẫn vào tầng bên dưới ke tàu. Cảnh dừng bên ngoài sảnh, không đi qua khu vực soát vé.'),
  shot(25.91,[25.15,15.37,-12.75],[10.47,13.93,0],'Ga Đại học Quốc gia','Nhìn từ ngoài, dãy lam ngang chạy dọc mặt ga. Phía trên là hai phần mái cong, phía dưới là lối từ cầu đi bộ vào sảnh.',true),
  shot(29.35,[55.6,21.69,-24.16],[13.96,11.41,-1.13],'Nhìn từ phía khu du lịch','Từ bên này có thể thấy cầu bộ hành bắc qua đường, nối vào tầng trung chuyển dưới hai ke.'),
  shot(32.67,[83.76,28.4,-27.35],[29.65,9.6,1.17],'Lối sang Suối Tiên','Các nhánh cầu hạ xuống phía trước cổng khu du lịch. Hình dáng nhánh cầu được giản lược từ ảnh trên cao.'),
  shot(35.72,[101.5,36.23,-27.56],[43.66,6.58,1.92],'Từ ga đến khu vui chơi','Đến Suối Tiên để vui chơi, hãy nhớ tên ga Đại học Quốc gia. Bến xe Suối Tiên là một điểm dừng khác.')
 ];
 const spots=[
  {title:'Ke tàu trên cao',position:[5.91,13.924,-19.18],target:[2.34,14.11,.92],caption:'Hai đường ray ở giữa, hai ke ở hai bên. Dải gạch vàng chạy dọc ke dưới mái che cong.'},
  {title:'Bảng tên song ngữ',position:[5.84,13.893,-10.13],target:[7.083,14.36,-6.26],caption:'Đại học Quốc gia · National University. Từ Bến Thành, đây là ga đứng ngay trước Bến xe Suối Tiên.'},
  {title:'Cầu bộ hành',position:[44.38,8.225,.015],target:[10.37,8.83,-.38],caption:'Đứng giữa cầu, quay sang hai bên để quan sát đường phía dưới. Chọn góc ke tàu để trở lại tầng trên.'}
 ];
 return {id:'gadhqg',title:'Ga Đại học Quốc gia',subtitle:'Metro số 1 · Ke trên cao và cầu bộ hành',scene,shots,animate,spots,exposure:1.015,spawn:spots[0],
  bounds:{min:[5.32,-40.4],max:[75,40.4]},
  allow(x,z,y){return y<10?x>=11.32&&x<=75&&Math.abs(z)<1.37:x>=5.32&&x<=6.374&&Math.abs(z)<=40.4},
  source:[
   {title:'Sơ đồ Metro số 1 · Khu Công nghệ cao, Đại học Quốc gia, Bến xe Suối Tiên',url:'https://hcmc-metro.com/stations.php?line=L1'},
   {title:'Ảnh thực địa · tên ga, cầu và tàu tại Ga Đại học Quốc gia',url:'https://hochiminhcitymetro.com/station/national-university/'},
   {title:'Thanh Niên · ảnh cầu trước cổng Suối Tiên, ảnh 9 và 10',url:'https://thanhnien.vn/ngam-cac-nha-ga-metro-ben-thanh-suoi-tien-co-cau-vuot-giup-nguoi-dan-de-dang-don-tau-185241124113923972.htm'},
   {title:'MAUR qua Thanh Niên · mái nhà ga Đại học Quốc gia',url:'https://thanhnien.vn/gap-rut-lap-mai-nha-ga-tren-cao-an-tuong-nhat-cua-tuyen-metro-so-1-185981356.htm'},
   {title:'Ảnh tại ga · hai ke, mái và bảng tên',url:'https://commons.wikimedia.org/wiki/Category:National_University_Station'},
   {title:'Khu du lịch Văn hóa Suối Tiên · xuống ga nào để đến công viên',url:'https://suoitien.vn/suoi-tien-o-dau-huong-dan-lo-trinh-di-chuyen-nhanh-chong'}
  ],
  note:'Mô phỏng theo ảnh công khai. Tỉ lệ, chiều dài cầu, các nhánh xuống đường, vị trí biển tên, xe và chuyển động tàu được giản lược. Chọn điểm để chuyển tầng. Không dựng sảnh soát vé, không mô tả lịch tàu hay đường đi chi tiết.'};
}

