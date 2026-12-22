// Thảo Cầm Viên Sài Gòn — geometry built from primitive meshes.

// Authored botanical vignette and reconstructed entrance ensemble. No runtime fetches.
export function build({T}) {
 const scene=new T.Scene(),pi=Math.PI,TAU=2*pi,s=Math.sin,c=Math.cos,v=(...a)=>new T.Vector3(...a);
 let seed=1984;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296,r=(a,b)=>a+(b-a)*rnd(),pick=ls=>ls[Math.floor(rnd()*ls.length)];
 scene.background=new T.Color(0xd6ecf0);scene.fog=new T.FogExp2(0xd3e4d1,.015);
 scene.add(new T.HemisphereLight(0xe5f3ff,0xffdfa6,1.85));const key=new T.DirectionalLight(0xffebc3,2.54);key.position.set(-6,12,8);scene.add(key);
 const buckets=new Map(),geo={},up=v(0,1,0),tmp=new T.Object3D(),origin=new T.Matrix4();let frame=origin;
 function local(x,y,z,a,fn){const back=frame;frame=new T.Matrix4().multiplyMatrices(back,new T.Matrix4().makeRotationY(a).setPosition(x,y,z));fn();frame=back;}
 function pack(k,geometry,x,y,z,w,h,d,col,rot) {
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d);if(rot?.isQuaternion)tmp.quaternion.copy(rot);else tmp.rotation.set(...(rot||[0,0,0]));tmp.updateMatrix();
  if(!buckets.has(k))buckets.set(k,{g:geo[k]??=geometry(),arr:[]});
  buckets.get(k).arr.push([new T.Matrix4().multiplyMatrices(frame,tmp.matrix),new T.Color(col)]);
 }
 const box=(x,y,z,w,h,d,col,rot)=>pack('box',()=>new T.BoxGeometry(),x,y,z,w,h,d,col,rot);
 function oval(x,y,z,w,h,d,col,rot){pack('ov',()=>new T.SphereGeometry(1,10,7),x,y,z,w,h,d,col,rot)}
 function cyl(x,y,z,rt,rb,h,col,n=12,ang=0){const f=Math.round(32*rt/rb)/32;pack(n+':'+f,()=>new T.CylinderGeometry(f,1,1,n),x,y,z,rb,h,rb,col,[0,ang,0])}
 function rod(a,b,ra,rb,col,n=7){let diff=v(...b).sub(v(...a)),l=diff.length();if(l<.00001)return;const f=Math.round(8*rb/ra)/8;pack(n+':rod'+f,()=>new T.CylinderGeometry(f,1,1,n),...v(...a).lerp(v(...b),.5).toArray(),ra,l,ra,col,new T.Quaternion().setFromUnitVectors(up,diff.normalize()))}
 function curve(points,rad,color,n=12,end=rad){const ps=new T.CatmullRomCurve3(points.map(p=>v(...p))).getPoints(n);for(let i=1;i<=n;i++)rod(ps[i-1].toArray(),ps[i].toArray(),rad+(end-rad)*(i-1)/n,rad+(end-rad)*i/n,color,6)}
 const tex=(w,h,paint)=>{let q=document.createElement('canvas');q.width=w;q.height=h;let g=q.getContext('2d');paint(g,w,h);let m=new T.CanvasTexture(q);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return m};
 function pane(x,y,z,w,h,map,ang=0,flat=false){let m=new T.Mesh(new T.PlaneGeometry(w,h),flat?new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.31,toneMapped:false}):new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.37}));m.position.set(x,y,z);m.rotation.x=ang;m.applyMatrix4(frame);scene.add(m);return m}
 function sign(x,y,z,w,h,txt,bg,fg){
   let map=tex(1024,128,(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=fg;g.strokeStyle=fg;g.lineWidth=3;g.strokeRect(7,7,W-14,H-14);g.textBaseline='middle';g.textAlign='center';g.font='bold 76px "Times New Roman",serif';g.fillText(txt,W/2,70,W-48)});
   pane(x,y,z,w,h,map,0,true)
 }
 // Dappled light is baked onto the paving, not a postage-stamp overlay.
 const ground=tex(1536,3072,(g,W,H)=>{
  g.fillStyle='#788949';g.fillRect(0,0,W,H);
  const X=x=>(x+40)*W/80,Z=z=>(z+94)*H/116;
  function patch(x,z,w,d,col){g.fillStyle=col;g.fillRect(X(x),Z(z),w*W/80,d*H/116)}
  patch(-40,4,80,19,'#84867d');patch(-40,0,80,4,'#bab6a4');
  for(let z=-54;z<4;z+=1)for(let x=-19;x<19;x++){
   if((z>-9||z<-42)&&Math.abs(x+.5)>6.8)continue;
   patch(x,z,.974,.977,pick(['#d2c7ab','#cdc0a3','#c8b999','#c6b99e','#d3c8b2','#bcb69f']));
  }
  patch(-7,-51,5,3,'#bdaa8a');patch(-7,-85,5,34,'#bcad8d');
  for(let i=0;i<42000;i++){g.fillStyle=pick(['#fff8be1b','#171b151b','#4836221a']);g.fillRect(r(0,W),r(0,H),r(.4,4.5),r(.4,4.5))}
  for(let i=0;i<145;i++){let x=r(-25,25),z=r(-88,6);if(Math.abs(x)<4&&rnd()<.42)continue;
    const grad=g.createRadialGradient(X(x),Z(z),.2,X(x),Z(z),r(80,198));grad.addColorStop(0,'rgba(16,38,50,.38)');grad.addColorStop(1,'rgba(13,22,33,0)');g.fillStyle=grad;g.fillRect(X(x)-200,Z(z)-200,400,400);
    for(let p=0;p<225;p++){g.fillStyle=pick(['#fff4aa1e','#fff0bd28','#33392e17']);g.beginPath();g.ellipse(X(x+r(-6,6)),Z(z+r(-5,5)),r(2,10),r(2,5),r(0,pi),0,TAU);g.fill()}
  }
 });
 pane(0,0,-36,80,116,ground,-pi/2);
 for(let x=-34;x<37;x+=5)box(x,.008,8,2.4,.015,.1,0xe9d595);
 // Pale masonry pedestals, open ironwork and gilded lettering.
 const porcelain=0xede7cd,gray=0xbec9c4,iron=0x426770,mint=0x97bdbe,teal=0x2d6c65;
 for(let side of [-1,1]){
  for(let xx of [4.5,8.45]){
   let x=side*xx,H=xx===4.5?4.91:4.15;
   box(x,H/2,0,.88,H,.87,porcelain);
   for(let [yy,w,h,col] of [[.41,1.04,.82,gray],[.96,1.08,.12,porcelain],[1.09,.99,.11,gray],[H-.4,.98,.12,gray],[H-.2,1.1,.15,porcelain],[H,1.27,.2,gray],[H+.12,1.08,.09,porcelain]])box(x,yy,0,w,h,w,col);
   box(x,H*.55,.448,.6,H-2.07,.04,0xc1d0c7);box(x,H*.55,.47,.51,H-2.21,.05,porcelain);
   cyl(x,H+.25,0,.28,.48,.22,iron,4,pi/4);oval(x,H+.55,0,.26,.28,.26,0xfefdec)
  }
  for(let [off,w,h] of [[6.47,3.07,2.79],[19.22,20.65,2.39]]){
   let x=off*side;box(x,.38,0,w,.76,.44,porcelain);
   for(let k of [.85,h-.2,h])box(x,k,0,w,.065,.08,iron);
   for(let i=-w/2;i<w/2;i+=.205){
    box(x+i,(h+.87)/2,0,.031,h-.6,.032,iron);cyl(x+i,h+.2,0,.001,.057,.18,iron,4);
   }
  }
  for(let y of [3.67,3.90])box(side*6.45,y,0,3.3,.065,.1,iron);
  for(let i=0;i<7;i++)for(let j=0;j<2;j++)rod([side*(4.9+.45*i),3.68+.21*j,0],[side*(5.35+.45*i),3.89-.21*j,0],.02,.02,iron)
 }
 const band=x=>4.12+1.05*(1-(x/4.14)**2);
 for(let dh of [0,.14,1.06,1.18])for(let j=0;j<36;j++){let a=-4.16+j*8.32/36,b=a+8.32/36;rod([a,band(a)+dh,0],[b,band(b)+dh,0],.058,.058,iron)}
 for(let i=-32;i<=32;i++){let x=i*.126;box(x,band(x)+.58,0,.024,1.12,.065,mint)}
 const gate=tex(2048,846,(g,W,H)=>{
  const Y=x=>564+205*x*x/1048576;
  g.translate(1024,0);g.strokeStyle='#3a6467';g.lineWidth=5;g.lineCap='round';
  for(let a of [-1,1]){g.save();g.scale(a,1);
    for(let i=0;i<16;i++){let x=i*62+24;g.beginPath();g.arc(x,Y(x)-255,28,0,TAU);g.stroke()}
    g.beginPath();g.moveTo(0,37);g.bezierCurveTo(66,212,210,103,363,188);g.bezierCurveTo(751,391,795,208,1018,364);g.stroke();
    for(let i=0;i<6;i++){let x=i*150+90,y=Y(x)-329-i%2*7;g.beginPath();g.moveTo(x+65,y+39);g.bezierCurveTo(x-16,y+36,x-92,y-86,x-14,y-88);g.bezierCurveTo(x+34,y-88,x+39,y-25,x-7,y-42);g.stroke()}
    g.restore();
  }
  g.font='900 181px Arial,sans-serif';g.textAlign='center';g.lineJoin='round';
  Array.from('THẢO CẦM VIÊN').forEach((ch,i)=>{const x=(i-6)*154;g.save();g.translate(x,Y(x)-38);g.rotate(Math.atan(410*x/1048576));g.lineWidth=14;g.strokeStyle='#253f43';g.strokeText(ch,1,4);g.fillStyle='#cf8522';g.fillText(ch,0,6);g.fillStyle='#ffe168';g.fillText(ch,0,0);g.restore()});
  g.font='italic bold 123px "Times New Roman",serif';g.lineWidth=10;g.strokeStyle='#243e3b';g.strokeText('Saigon',5,707);g.fillStyle='#fbd65c';g.fillText('Saigon',5,707)
 });
 pane(0,5.75,.089,8.25,3.41,gate,0,true);
 for(let side of [-1,1])for(let i=0;i<17;i++){let x=side*(1.48+i*.16);box(x,1.16,-.21,.032,2.22,.048,iron);for(let y of [.19,1.92,2.18])box(x,y,-.21,.166,.045,.09,iron)}


 // Raised eaves with individual tile courses and cylindrical ridge caps.
 const cream=0xf4deb1, ochre=0xe7af5e, wood=0x672e21, ridge=0x315c58;
 function hip(y,w,d,h,rt,col,edge,upturn=.55){
  let ring=t=>{let W=w*(1-t)+(w-d*.66)*t,D=d*(1-t)+rt*t;return [[-W/2,-D/2],[W/2,-D/2],[W/2,D/2],[-W/2,D/2]]};
  const tpoint=(k,f,t)=>{let q=ring(t),[x,z]=q[k],[X,Z]=q[(k+1)%4];return [x+(X-x)*f,y+h*t+upturn*(1-t)*Math.pow(2*f-1,6),z+(Z-z)*f]};
  let pos=[],colors=[];for(let k=0;k<4;k++){let n=Math.round((k%2?d:w)*3.4);
   for(let i=0;i<n;i++){let a=i/n,b=(i+1)/n,P=tpoint(k,a,0),Q=tpoint(k,b,0),R=tpoint(k,a,1),S=tpoint(k,b,1),color=new T.Color(col).multiplyScalar(r(.78,1.18));
    pos.push(...P,...R,...Q,...R,...S,...Q);for(let j=0;j<6;j++)colors.push(color.r,color.g,color.b);
    if(i%2===0)rod(P,R,.048,.033,col,5);
    rod(P,Q,.118,.118,edge,6);
    if(!i){rod(P,R,.14,.13,edge);let e=[P[0]*1.035,P[1]+.4,P[2]*1.06];rod(P,e,.155,.059,edge)}
   }
  }
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));geom.computeVertexNormals();const roof=new T.Mesh(geom,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}));roof.applyMatrix4(frame);scene.add(roof);
  box(0,y+h,0,w-d*.66+.25,.23,rt+.2,edge)
 }
 // Local +Z of either building points to the common central path.
 local(-27,0,-26,pi/2,()=>{
   box(0,4.15,-3.7,52,8.3,13,ochre);box(0,1,-3.7,52.2,2,13.28,0xc18d4d);
   local(0,0,-3.6,0,()=>hip(8.3,54,15.9,2.89,.9,0xa85232,0x634639,.25));
   for(let side of [-1,1])for(let i=0;i<6;i++){
    let x=side*(6.6+i*3.43);box(x,4.45,2.89,1.98,4.03,.13,0x33605a);
    for(let u of [-1,0,1])box(x+u*.9,4.45,3,.114,4.3,.19,cream);
    for(let j=0;j<8;j++)box(x,2.59+j*.54,3,1.97,.065,.08,ridge);
    box(x,7.12,3.22,2.38,.21,.74,0xb07346);box(x+side*1.62,4.6,3,.36,7.1,.53,cream);
   }
   for(let side of [-1,1])for(let i=0;i<2;i++){const x=side*(5.24+i*4.3);box(x,1.8,6.56-i*.4,4.36,3.6,.43,ochre);box(x,3.62,6.56-i*.4,4.52,.16,.57,cream);
    for(let n=-2;n<=2;n++){box(x+n*.71,2.2,6.79-i*.4,.43,2.19,.085,0x41463c);box(x+n*.71,2.15,6.85-i*.4,.065,2.19,.05,ochre)}
   }
   const o=pi/8;function oct(y,top,base,h,col){cyl(0,y,0,top,base,h,col,8,o)}
   oct(5.55,6.94,6.94,11.1,cream);oct(8.6,7,7,1.83,0xc8894a);
   for(let j=0;j<8;j++)local(0,0,0,pi/4*j,()=>{
     for(let a of [-2,-1,0,1,2]){box(a*.86,8.4,6.48,.61,1.56,.11,0x405753);box(a*.86,8.4,6.56,.061,1.54,.05,cream)}
     for(let x of [-2.49,2.49])box(x,5.45,6.46,.33,10.9,.27,ochre);
     for(let x of [-1.7,-.83,0,.83,1.7])box(x,12.29,4.84,.52,1.21,.16,0x43534b);
   });
   oct(10.21,8.35,8.35,.35,0xb68b60);oct(10.97,5.16,8.5,1.36,0x965433);oct(12.28,5.2,5.2,1.55,ochre);
   oct(13.1,6.38,6.38,.27,0xf2ce90);oct(14.22,1.6,6.46,2.07,0x914531);
   for(let i=0;i<8;i++){let a=i*pi/4+o;for(let [R,y,S,Y] of [[8.58,10.25,5.05,11.67],[6.66,13.18,1.36,15.34]])rod([R*s(a),y,R*c(a)],[S*s(a),Y,S*c(a)],.105,.088,cream)}
   oct(15.37,1.52,1.72,.42,0xb08c5e);oct(15.94,.07,.37,1.04,0x905c38);
   box(0,3.55,6.52,5.39,6.95,.16,0x392e26);for(let i=0;i<8;i++)box(-2.45+i*.7,3.56,6.67,.09,6.8,.17,wood);
   for(let n=0;n<7;n++)box(0,.09+n*.157,9.75-n*.41,7.7,.18+n*.31,.52,0xd9c4a7);
   for(let x of [-3.08,3.08]){cyl(x,3.52,8,.28,.32,5.25,cream);cyl(x,1.27,8,.42,.43,.78,ochre)}
   box(0,6.32,7.45,8.55,.38,3.45,0x9e5d31);box(0,6.57,7.45,8.87,.22,3.72,cream);
   sign(0,5.93,9.22,7.92,.81,'BẢO TÀNG LỊCH SỬ','#783b26','#ffdf86');
 });
 local(21,0,-26,-pi/2,()=>{
  box(0,1.17,0,14.2,2.34,12,0x946649);box(0,2.41,0,14.68,.23,12.4,0xc4a078);box(0,4.91,-.81,11.74,4.84,8.04,wood);
  for(let sh of [-1,1]){
   let x=sh*3.64;
   for(let i=0;i<13;i++){let z=10.58-i*.37,h=(i+1)*.193;
    box(sh===1?0:x,h/2,z,sh===1?6.6:.65,h,.39,sh===1?0xb6a791:0xb79265);if(sh===1)box(x,h/2,z,.65,h,.39,0xb79265);
    if(i%2===0)oval(x,h+.48,z,.14,.25,.115,0xdbac3c,[.5,0,0])
   }
   // Stylized ceramic stair rails; no invented sanctuary interior.
   curve([[x,.82,11.04],[x,.45,10.59],[x,1.14,9.48],[x,2.14,8.25],[x,2.37,7.38],[x,3.38,6.09]],.235,0x1b847a,18);
   oval(x,1.03,10.89,.32,.38,.54,0x247b6f);oval(x,.96,11.23,.23,.21,.41,0xbba754);
   for(let sign of [-1,1]){oval(x+.245*sign,1.14,11.08,.071,.073,.072,0xfed278);rod([x+.18*sign,1.29,10.81],[x+.22*sign,1.73,10.44],.1,.005,0xeeb551)}
  }
  for(let x of [-5.91,-3.76,3.76,5.91])for(let z of [5.4,1,-4.11]){
   cyl(x,4.55,z,.197,.213,4.15,0x592721);cyl(x,2.83,z,.27,.36,.61,0xad8d62);cyl(x,6.18,z,.34,.23,.44,0xb44e32);
  }
  box(0,4.62,3.32,6.25,4.06,.17,0x291c18);
  for(let x of [-5.18,-4.11,4.11,5.18]){box(x,4.72,3.32,.91,3.34,.18,0x9a3426);for(let k=0;k<5;k++)box(x-.29+k*.145,5.26,3.426,.048,1.33,.065,0xd9a25e)}
  for(let x of [-5.91,-3.76,3.76,5.91])for(let j=0;j<5;j++)box(x,6.12+j*.1,5.46,.53+.18*j,.11,.62+.2*j,j%2?0xecba63:0x8d3127);
  for(let y of [5.99,6.39])box(0,y,5.41,13.76,.16,.3,0x842625);
  box(0,6.23,5.61,3.68,.77,.12,0x4b2924);
  for(let xx of [-2.57,2.57]){rod([xx,6.25,5.4],[xx,5.45,5.4],.023,.023,wood);oval(xx,5.38,5.4,.25,.34,.25,0xd74620);cyl(xx,4.99,5.4,.028,.055,.28,0xf3bd58)}
  hip(6.45,16.4,13.9,1.55,.28,0xa25332,0x317066,.94);
  box(0,7.94,0,11.55,1.52,9.49,0xab632e);hip(8.22,14.19,11.27,1.61,.45,0xa1532e,ridge,1);
  box(0,9.83,0,9.93,1.01,6.71,0xa4422b);hip(10.06,12.89,8.63,1.95,.42,0xa34728,0x28665c,1.08);
  for(let side of [-1,1])for(let [W,D,H] of [[8.23,6.95,7.35],[7.09,5.69,9.15],[6.44,4.33,11.09]])for(let j of [-1,1])curve([[side*(W-.76),H-.48,D*j*.92],[side*W,H+.16,D*j],[side*(W+.25),H+.77,D*j*1.06],[side*(W+.03),H+.9,D*j*1.1]],.128,0x427b64,8,.027);
  for(let side of [-1,1]){curve([[side*3.51,12.01,0],[side*2.36,12.64,0],[side*1.13,12.28,0],[side*.55,12.77,0]],.154,0x317366,12,.085)}
  oval(0,12.56,0,.43,.43,.18,0xdeaf57);
 });


 // The path leads into a separate botanical study, not a surveyed animal enclosure.
 const leafMap=tex(384,384,(g,w,h)=>{
   for(let i=0;i<480;i++){
    let a=r(0,TAU),d=Math.pow(rnd(),.59)*157,x=192+c(a)*d,y=192+s(a)*d;
    let m=r(.51,1)-.12*(y/h);g.fillStyle='rgb('+m*245+','+m*255+','+m*217+')';g.beginPath();g.ellipse(x,y,r(10,30),r(5,16),a+r(-1,1),0,TAU);g.fill()
   }
 });
 let leafMatrices=[],leafColors=[];
 function foliage(x,y,z,w,h,ang,col,tilt=-.55){tmp.position.set(x,y,z);tmp.scale.set(w,h,1);tmp.rotation.set(tilt,ang,r(-.44,.44),'YXZ');tmp.updateMatrix();leafMatrices.push(tmp.matrix.clone());leafColors.push(new T.Color(col))}
 function tree(x,z,H,R,tall=false){
  const bark=pick([0x6a523b,0x584535,0x695443,0x544930]),X=x+r(-.89,.89),Z=z+r(-.76,.76),Y=H*r(.38,.54);
  rod([x,-.16,z],[X,Y,Z],R,R*.69,bark,9);
  for(let j=0;j<5;j++){let a=r(0,TAU);rod([x+(X-x)*.24,Y*.26,z+(Z-z)*.24],[x+R*2.6*s(a),.04,z+R*2.6*c(a)],R*.49,R*.18,bark)}
  let count=tall?8:5;
  for(let i=0;i<count;i++){
   let a=i*TAU/count+r(-.38,.38),l=r(1.5,4.6)*(H/14),px=X+s(a)*l,pz=Z+c(a)*l,py=r(.71,.97)*H,ax=X+s(a)*l*.47,az=Z+c(a)*l*.47,ay=(Y+py)*.55;
   rod([X,Y-.27,Z],[ax,ay,az],R*.58,R*.37,bark);rod([ax,ay,az],[px,py,pz],R*.38,R*.107,bark);
   const shade=pick([0x739339,0x97ac42,0x487639,0x8db847,0x6f9b3f,0x345e39]);
   let W=r(.32,.48)*H;
   for(let k=0;k<3;k++)foliage(px+r(-.6,.6),py+r(-.8,.8),pz+r(-.7,.7),W,W*r(.69,.92),a+k*1.97,shade,r(-1.56,-.16))
  }
 }
 for(let sign of [-1,1]){
  for(let i=0;i<8;i++)tree(sign*(10+i*3.6),r(-5,-1.5),r(9,17),r(.28,.59),true);
  for(let i=0;i<7;i++)tree(sign*r(9,18),-36-i*4.05,r(12,18),r(.33,.64));
  for(let i=0;i<6;i++)tree(sign*r(11,20),-61-i*5.3,r(12,18),r(.27,.55));
  for(let z of [-10,-15.8,-35.8,-42.3]){let x=sign*r(6.2,8.5);tree(x,z,r(14.5,17.7),r(.35,.59),true);cyl(x,.16,z,1.61,1.76,.34,0x9b8e74,16);cyl(x,.34,z,1.52,1.48,.05,0x59632c,16)}
  for(let i=0;i<10;i++){let x=sign*(6.7+i*.25),z=-37.1-i*1.65;foliage(x,1.42,z,4.3,4.22,r(-1.1,1.1),pick([0x7e9938,0x829e46,0x5e9b3e]),-.1)}
 }
 for(let i=0;i<12;i++)tree(-23+i*4,-84+r(-3,3),r(12,22),r(.33,.69));
 for(let z of [-59,-66,-73,-79])tree(-8,z,r(14,17),r(.4,.7),true);
 // Long shallow pool, with reeds and sunlit reflections along the rim.
 const pondX=3.2,pondZ=-68,rx=6.19,rz=11.93;
 const waterMap=tex(512,1024,(g,w,h)=>{
  const grd=g.createLinearGradient(0,0,w,90);grd.addColorStop(0,'#30746c');grd.addColorStop(.39,'#72a3a0');grd.addColorStop(.74,'#608379');grd.addColorStop(1,'#2d5952');
  g.fillStyle=grd;g.fillRect(0,0,w,h);
  for(let i=0;i<4900;i++){g.fillStyle=pick(['#ffffff20','#ffe5ba26','#27413935','#112b311e']);g.beginPath();g.ellipse(r(0,w),r(0,h),r(1,21),r(.41,2.5),r(-.14,.14),0,TAU);g.fill()}
 });
 let pool=new T.Mesh(new T.CircleGeometry(1,90),new T.MeshPhongMaterial({map:waterMap,specular:0x8e9880,shininess:24}));pool.rotation.x=-pi/2;pool.scale.set(rx,rz,1);pool.position.set(pondX,.075,pondZ);scene.add(pool);
 for(let i=0;i<145;i++){
  const a=i/145*TAU,X=pondX+rx*s(a),Z=pondZ+rz*c(a),H=r(.12,.34);
  oval(X,.054,Z,r(.35,.7),H,r(.35,.62),pick([0x716746,0x818776,0xa79b85,0x627042,0x807f68]));
  if(s(a)<-.18&&Z>-75&&Z<-58)continue;
  for(let j=0;j<6;j++){
   let L=r(.56,2.1),B=r(0,TAU);
   oval(X+L*s(B)*.34,.22+L*.34,Z+L*c(B)*.34,.095,L*.64,.055,pick([0x446e36,0x9ea843,0x74a849,0x97ab4a]),[.7,B,0,'YXZ'])
  }
  if(i%4===0)foliage(X+1*s(a),1.1,Z+1*c(a),3,2.96,a,0x7ca842,-.4)
 }
 // Botanical understory: strap-leaf clusters, arching sprays of orchids.
 for(let i=0;i<48;i++){
  const X=pick([-1,1])*r(7.8,11.5),Z=r(-53,-42),col=pick([0xbf4198,0xffd269,0xf8eded,0xfc9ebd]);
  let h=r(.7,1.53);
  for(let k=0;k<6;k++){let a=k*1.044;oval(X+s(a)*.3,.31,Z+c(a)*.3,.105,r(.42,.65),.048,pick([0x486f37,0x85b048,0x739130]),[.85,a,0,'YXZ'])}
  rod([X,0,Z],[X+.14,h,Z],.024,.012,0x578343);
  for(let u=0;u<3;u++){let m=X+.14+u*.089,n=h-u*.133;
   for(let k=0;k<5;k++)oval(m+.08*s(k*1.257),n+.08*c(k*1.257),Z,.062,.094,.046,col,[0,0,-k*1.257]);
   oval(m,n,Z+.042,.047,.04,.06,0xe09623)
  }
 }
 // A continuous belt of low foliage screens the edges of the vignette.
 for(let a of [-1,1]){
  for(let z=-89;z<6;z+=1.84){
   const x=a*(z< -54?17:29);
   foliage(x,r(1.4,2.3),z,r(6,9),r(6,8),pi*.5+r(-.55,.55),pick([0x5a8036,0x438342,0x284f33]),-.03);
   foliage(x+a*3,r(4.5,6.4),z,10,10,pi*.5+r(-.5,.5),0x457942,-.1);
  }
  for(let z of [-12.8,-17.7,-35.2,-40.6]){
   for(let i=0;i<4;i++)foliage(a*(12+3.9*i),1.48,z,6.4,4.9,r(-.39,.36),pick([0x5b8b3a,0x799743,0x387449]),-.1);
  }
 }
 for(let z of [-86,-55.2]){
   for(let x=(z===-86?-32:-1);x<31;x+=2.4){
    foliage(x,r(1.8,2.3),z,r(6,8),r(6,8),r(-.34,.34),pick([0x508343,0x445f32,0x214932]),-.06);
    if(z===-86)foliage(x,6.7,z,12,11,0,0x5f8f48,-.12)
   }
 }
 for(let i=0;i<16;i++){
  let x=r(-7.7,-6.28),z=r(-52.3,-45.2),top=r(.84,1.46),col=pick([0xffc463,0xa6329a,0xeee5df,0xeb6492]);
  for(let k=-1;k<=1;k++)oval(x+.18*k,.3,z+.1*k,.08,.43,.05,0x719744,[.37,.18,-.66*k]);
  rod([x,.04,z],[x+.25,top,z],.018,.007,0x61865a);
  for(let j=0;j<3;j++){
   let u=x+.25-.054*j,y=top-j*.164;
   for(let k=0;k<5;k++)oval(u+.07*s(k*1.257),y+.07*c(k*1.257),z,.054,.077,.036,col,[0,0,-k*1.257]);
   oval(u,y,z+.037,.04,.03,.03,0xec9a25);
  }
 }
 const leaves=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshLambertMaterial({map:leafMap,alphaTest:.49,side:T.DoubleSide}),leafMatrices.length);
 leafMatrices.forEach((m,i)=>{leaves.setMatrixAt(i,m);leaves.setColorAt(i,leafColors[i])});scene.add(leaves);
 // A few original geometric visitors hold the scale without obstructing the walk.
 function human(x,z,H,angle){
  local(x,0,z,angle,()=>{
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
 for(let i=0;i<24;i++){let z=r(-35,-4.8),x=pick([-1,1])*r(2.68,5.61);if(Math.abs(z+25)<6)continue;human(x,z,r(1.15,1.82),r(-2.95,2.95))}
 for(let x of [-10.6,-9.7,5.6,6.29])human(x,-29.4+r(-.33,.33),r(1.44,1.75),Math.sign(x)*1.78);
 const base=new T.MeshLambertMaterial({color:0xffffff});
 for(const {g,arr} of buckets.values()){
  const m=new T.InstancedMesh(g,base,arr.length);arr.forEach(([mat,col],i)=>{m.setMatrixAt(i,mat);m.setColorAt(i,col)});scene.add(m)
 }


 // One-piece flamingos with an S neck, angled two-tone bill and folded black primaries.
 const flyers=[],ripples=[],dark=0x312728,glow=0xf5a286;
 function bird(x,z,rot,len,feeding=false){
  let b=new T.Group();scene.add(b);b.position.set(x,.077,z);b.rotation.y=rot;b.scale.setScalar(len);
  const tint=pick([0xffcdba,0xffae92,0xfbb398,0xffc0ad]),sin=feeding?1:0;
  function add(geometry,clr,p,scale,tilt=0,group=b){let m=new T.Mesh(geometry,new T.MeshLambertMaterial({color:clr}));m.position.set(...p);m.scale.set(...scale);m.rotation.z=tilt;group.add(m);return m}
  const ell=(p,scale,clr,a=0)=>add(geo.ov,clr,p,scale,a);
  const tube=(p,width,col)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(pt=>v(...pt))),18,width,6,false),col,[0,0,0],[1,1,1]);
  for(let k of [-1,1]){
   let h=k*.026;tube([[h,.69,k*.065],[h+.06,.305,k*.08],[h-.025,-.018,k*.075]],.013,0xbb625c);
   ell([h+.06,.305,k*.08],[.024,.027,.02],0xa54c4e)
  }
  ell([0,.735,0],[.323,.183,.162],tint,-.065);
  for(let side of [-1,1]){ell([-.198,.712,side*.087],[.183,.086,.052],dark,.28);ell([-.059,.746,side*.109],[.25,.129,.064],0xef7765,.22);ell([-.039,.788,side*.123],[.2,.089,.052],tint,.16)}
  const head=feeding?[.664,.225,0]:[.275,1.384,0],hx=head[0],hy=head[1];
  tube(feeding?[[.19,.756,0],[.411,.863,0],[.517,.722,.014],[.507,.452,.006],head]:[[.176,.753,0],[.35,.929,0],[.23,1.078,0],[.113,1.222,0],[.146,1.349,0],head],.044,tint);
  ell(head,[.102,.083,.077],tint);
  for(let j of [-1,1]){ell([hx+.034,hy+.012,j*.068],[.019,.019,.009],0xffcb62);ell([hx+.037,hy+.011,j*.077],[.01,.011,.006],0x161716)}
  ell([hx+.112,hy-.036,0],[.09,.041,.042],0xf29c84,-.62);
  ell([hx+.174,hy-.112,0],[.04,.074,.039],dark,.29);
  for(let k=0;k<2;k++){const m=new T.Mesh(new T.RingGeometry(.96,1,32),new T.MeshBasicMaterial({transparent:true,color:0xdde9ca,opacity:.3,depthWrite:false}));scene.add(m);m.rotation.x=-pi/2;m.position.set(x,.09,z);ripples.push([m,rnd()+k*.5])}
  flyers.push([b,r(0,TAU),rot])
 }
 for(let [x,z,a,L,d] of [[-.57,-66.14,-2.31,1.02,0],[.15,-67.23,2.39,.93,1],[.58,-64.21,-1.92,1.01,0],[.98,-70.51,2.41,1.02,0],[2.22,-68.57,-.19,1,1],[3.78,-69.21,2.64,1.08,0],[5.04,-65.73,.65,.86,0],[1.77,-62.29,-1.67,1.1,1],[2.88,-61.62,2.66,1,0]])bird(x,z,a,L,d);
 const animate=t=>{for(let [m,off,a] of flyers)m.rotation.y=a+.095*s(t*.83+off);for(let [ring,k] of ripples){let n=(t*.345+k)%1;ring.scale.setScalar(.08+n*.51);ring.material.opacity=.49*(1-n)}};
 const cue=(time,position,target,title,caption,cut=false)=>({time,position,target,title,caption,cut});
 const shots=[
  cue(0,[3.9,3.25,14.57],[.2,3.57,0],'Cánh cổng sắt','Ở số 2 Nguyễn Bỉnh Khiêm, cuối trục Lê Duẩn là lối vào Thảo Cầm Viên Sài Gòn.'),
  cue(4.23,[.2,2.11,6.84],[0,4.06,-.5],'Từ năm 1864','Khu vườn này vừa là vườn thú, vừa là vườn bách thảo.'),
  cue(7.6,[.02,1.73,-1.51],[-.4,2.68,-20],'Hai bên lối đi','Qua cổng, bảo tàng nằm bên trái. Đối diện là Đền thờ Hùng Vương.'),
  cue(11.86,[.23,2.24,-15.26],[-16.33,5.45,-24.28],'Bảo tàng Lịch sử TP.HCM','Hai dãy nhà của khối mặt tiền đối xứng qua tháp bát giác.'),
  cue(16.22,[-2.68,3.75,-25.63],[-24,7.29,-26],'Kiến trúc Đông Dương','Cửa sổ sát mái đón ánh sáng cho các gian trưng bày.'),
  cue(16.65,[-3.75,2.54,-35.46],[19.01,5.94,-25.34],'Đền thờ Hùng Vương','Bên kia trục đường, đôi rồng chầu dọc theo bậc đá.',true),
  cue(21.33,[.66,1.88,-27.81],[18.89,5.46,-26],'Ba lớp mái cong','Từ chân bậc thang, nhìn lên những lớp mái xếp chồng theo lối kiến trúc Huế.'),
  cue(24.44,[4.7,1.61,-25.88],[14.95,4.12,-26],'Trước thềm đền','Màu ngói ấm nổi giữa những tán cây lâu năm.'),
  cue(24.84,[-3.89,1.51,-43.89],[-6.88,1.08,-47.07],'Góc vườn minh họa','Những khóm lan dưới cây lớn gợi khu vườn thực vật, không phải sơ đồ lối đi.',true),
  cue(28.57,[-5.55,1.27,-48.99],[-8.01,1.37,-52.1],'Vườn lan','Giữa các thân gỗ lớn là những nhành hoa mảnh.'),
  cue(32.8,[-4.64,2.3,-58.8],[.88,1.05,-65.62],'Hồ hồng hạc · Minh họa','Ảnh tư liệu của TTXVN ghi lại hồng hạc tại Thảo Cầm Viên.'),
  cue(37.26,[-3.7,1.02,-65.3],[.05,.86,-66.51],'Sát mặt nước','Một con cúi mỏ xuống nước, con bên cạnh vươn chiếc cổ cong hình chữ S.'),
  cue(41.3,[-4.74,2.93,-70.84],[1.24,.9,-64.45],'Dưới vòm lá','Mặt hồ loang ánh nắng giữa những tán cây.')
 ];
 return {id:'zoo',title:'Thảo Cầm Viên Sài Gòn',subtitle:'2 Nguyễn Bỉnh Khiêm · Hai di tích và góc vườn',scene,shots,animate,exposure:1.025,
  note:'Mô hình dựa trên ảnh và mô tả công khai. Vị trí tương đối của hai mặt tiền nhìn từ cổng đã được đối chiếu; tỉ lệ, chi tiết và khoảng cách được giản lược. Vườn lan và hồ hồng hạc là cảnh minh họa độc lập, không xác nhận đường đi hay vị trí chuồng hiện nay.',
  source:[{title:'Du lịch TP.HCM · Địa chỉ và vườn thực vật',url:'https://hello.hochiminhcity.gov.vn/vi/discover/thao-cam-vien-sai-gon'},{title:'Nhân Dân · Trục cổng và hai di tích',url:'https://nhandan.vn/post-804527.html'},{title:'Bảo tàng Lịch sử TP.HCM · Tháp bát giác',url:'https://www.baotanglichsutphcm.com.vn/gioi-thieu'},{title:'Kho dữ liệu Văn hóa số Quốc gia · Đền thờ',url:'https://dt.gov.vn/data/den-tho-vua-hung-thao-cam-vien'},{title:'TTXVN · Ảnh hồng hạc lưu trữ',url:'https://vietnam.vnanet.vn/vietnamese/tin-tuc/150-nam-thao-cam-vien-sai-gon-66814.html'},{title:'Ảnh tham chiếu · Cổng chính',url:'https://fptshop.com.vn/tin-tuc/danh-gia/thao-cam-vien-190151'}],
  spots:[0,2,4,6,9,11].map(i=>{let {title,caption,position,target}=shots[i];return {title,caption,position,target}}),
  spawn:{position:[.25,1.65,10.73],target:[0,3.18,0]},bounds:{min:[-15,-80],max:[9,17]},
  allow(x,z,y){return z<=17&&z>=-80&&(z>1.2?Math.abs(x)<7:z>-1.2?Math.abs(x)<1.24:z>-18?Math.abs(x)<4.89:z>-34?x>-15&&x<8.16:z>-50?Math.abs(x)<5.91:x<-3.37&&x>-6.06)}
 };
}

