// Hand-built Lê Thị Riêng exterior and an entirely separate enlarged ingredient illustration.
export function build({T}) {
 const scene=new T.Scene(),pi=Math.PI,TAU=2*pi,s=Math.sin,c=Math.cos,v=(...a)=>new T.Vector3(...a);
 let seed=246;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296,r=(a,b)=>a+(b-a)*rnd(),pick=ls=>ls[Math.floor(rnd()*ls.length)];
 scene.background=new T.Color(0xfbe3bd);scene.fog=new T.FogExp2(0xede2d2,.018);
 scene.add(new T.HemisphereLight(0xfffdf5,0xffecd2,1.81));const key=new T.DirectionalLight(0xffebcf,2.1);key.position.set(-5,12,7);scene.add(key);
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

 const red=0xb2201a,gold=0xf1b531,bronze=0x916035,pine=0x335345,black=0x201e1d;
 box(0,-.12,4.63,160,.209,35,0x555455);
 for(let z of [1.57,12.54]){
  box(0,.05,z,135,.167,3.45,0xb3a797);
  for(let i=-68;i<69;i++){
   box(i,.129,z===1.57?3.31:10.81,.981,.174,.2,0xc6b9a8);
   for(let j=0;j<5;j++)box(i,.147,z+(j-2)*.655,.98,.034,.633,pick([0xbab1a8,0xada8a2,0xbfb6a7,0xb7ae9e]))
  }
 }
 for(let x=-60;x<61;x+=6)box(x,.009,7.111,2.61,.018,.112,cream);
 function block(x,z,w,h,a,front=false){
  let col=pick([0xe8d5a8,0xd2c7ad,0xe1ddcd,0x9fb6ae,0xb1a492]);
  local(x,0,z,a,()=>{
   box(0,h*.5,-3.56,w,h,6.68,col);
   box(0,1.96,-.15,w*.92,3.66,.218,pick([0x4a4c46,0x394545,0x5f5146,0x3e4144]));
   for(let y=4.49;y<h-2.3;y+=3.26){
    box(0,y+1.15,-.11,w*.78,2.36,.167,pick([0x536663,0x496372,0x4c555c]));
    for(let k=-2;k<=2;k++)box(k*w*.16,y+1.19,.03,.094,2.49,.16,cream);
    box(0,y-.06,.27,w,.22,1.02,cream);box(0,y+.926,.72,w-.05,.063,.07,dark);
    for(let j=-10;j<=10;j++)box(j*w*.047,y+.44,.721,.036,.99,.046,dark);
    if(y>6&&rnd()<.61)for(let j=0;j<4;j++)oval(r(-w*.42,w*.42),y+.63,.461,.44,.41,.426,pick([0x367640,0x577234,0x739438]));
    if(!front&&rnd()<.57){box(1.3,y+.34,-.14,.941,.661,.69,cream);oval(1.29,y+.367,.221,.246,.24,.066,grey)}
   }
   if(!front){
    box(0,3.666,.136,w-.06,.882,.334,pick([0x634535,0xb87127,0x546c65,0x724946,0x405354]));
    box(0,2.922,.52,w-.16,.116,1.24,pick([0xbdb396,0x9c5244,0x47423e]),[.32,0,0]);
    for(let j=-3;j<=3;j++)box(j*w/8,1.49,.03,.047,2.76,.072,0xa7a6a1)
   }
  })
 }
 for(let i=-11;i<=11;i++){
  let x=i*4.64-2.32;
  block(x,0,4.626,i===0?17.04:i===1?19.42:r(7.23,19),0,i===0||i===1);
  block(x,14.18,4.63,r(8.86,19.67),pi)
 }
 for(let i=-3;i<=3;i++)curve([[-43,8.83+i*.071,1.81],[-14,7.7+i*.084,1.66],[4.95,7.27+i*.063,1.65],[23,7.77+i*.086,1.81],[48,8.91+i*.081,1.91]],.015,black,19);
 for(let x of [-13.41,4.95,22.33]){
  cyl(x,4.566,1.72,.115,.184,9.11,0x716962);
  for(let y of [4.51,5.51,5.82,6.32,6.71])box(x,y,1.7,.441,.202,.34,dim);
  box(x,3.21,1.73,.366,.711,.402,concrete)
 }
 for(let x of [-33,-23,-11.59,9.22,17.25,30.64])tree(x,2.84,r(10,15),.215);
 for(let x of [-24,-13,12.92,22.85])tree(x,11.38,r(10,16),.217);
 const leaves=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshLambertMaterial({map:leafMap,alphaTest:.49,side:T.DoubleSide}),leafMatrices.length);
 leafMatrices.forEach((m,i)=>{leaves.setMatrixAt(i,m);leaves.setColorAt(i,leafColors[i])});scene.add(leaves);


 // Based on the two adjoining red fasciae photographed in March 2025.
 function board(x,n){
  const map=tex(1024,432,(g,w,h)=>{
   const grad=g.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#e22b22');grad.addColorStop(1,'#bc1d1f');g.fillStyle=grad;g.fillRect(0,0,w,h);
   g.fillStyle='#ffdc42';g.textAlign='center';g.shadowColor='#632813';g.shadowOffsetY=5;
   g.font='900 84px Arial';g.fillText('BÁNH MÌ',w/2,107,970);
   g.font='900 155px Arial';g.fillText('HUYNH HOA',w/2,276,966);
   g.font='bold 52px Arial';g.fillStyle='#fff7c5';g.fillText(n+'  LÊ THỊ RIÊNG',w/2,381,904);
  });
  box(x,4.356,.738,4.576,1.953,.384,red);
  pane(x,4.363,.937,4.566,1.923,map,0,true);
  box(x,5.368,.739,4.61,.082,.497,0xa92b23);
  box(x,3.197,1.31,4.643,.11,2.81,0xc59760,[.16,0,0]);
  for(let i=0;i<36;i++){
   let X=x+(i-17.5)*.1287,C=i%6<3?0xf4a724:0xffe5a3;
   box(X,3.261,1.31,.129,.052,2.803,C,[.16,0,0]);
   box(X,2.875,2.689,.129,.313,.061,C);oval(X,2.727,2.69,.067,.06,.032,C)
  }
  box(x,2.776,2.721,4.608,.061,.025,0xc9531b);
  for(let p of [-1,1]){
   box(x+2.184*p,1.682,.181,.187,3.045,.372,red);
   box(x+1.322*p,3.109,1.19,.97,.034,.094,0xfff7dd);
   rod([x+p*2.07,2.33,.315],[x+p*2.07,2.99,2.54],.037,.037,steel);
  }
  // A shallow, deliberately opaque display opening, not an inferred room.
  box(x,1.57,.027,4.047,2.97,.169,0x362b24);
  box(x,2.641,.16,3.98,.321,.111,red);
  box(x,1.168,.36,3.49,.85,.362,0xa4a8a7);
  for(let j=0;j<3;j++){
   box(x,1.53+j*.221,.37,3.62,.036,.48,0xd7c6a9);
   for(let i=-2;i<=2;i++)oval(x+i*.664,1.637+j*.221,.381,.309,.094,.122,pick([0xb97732,0xdd9d4a,0xf2bd74,0xdd8439]),[.144,.12,.09])
  }
  for(let k of [-1,0,1])box(x+k*1.786,1.48,.626,.039,1.76,.042,0xc9c6bf);
  box(x,2.263,.42,3.69,.093,.57,0xb9aea1)
 }
 board(-2.32,32);board(2.32,30);
 // Separate blue street number plate on a post by the divider.
 sign(-.053,2.311,.54,.53,.32,'32','#125182','#fffcea');
 for(let i=-4;i<=6;i++){
  let y=i+6;
  box(1.05+i*.264,2.135,.938,.249,1.92,.129,i%2?0xce2921:0xc72623);
 }
 sign(1.316,2.14,1.029,2.506,.52,'BÁNH MÌ','#c73525','#fee645');
 // People queueing outside, parcel bags, waiting riders and sun umbrellas.
 function umbrella(x,z,h,col){
  cyl(x,1.236,z,.021,.022,2.22,steel);
  cyl(x,h-.098,z,.069,.77,.346,col,10);cyl(x,h-.302,z,.77,.774,.094,col,10);
  for(let j=0;j<10;j++){let a=j*TAU/10;rod([x,h+.093,z],[x+.776*c(a),h-.27,z+.776*s(a)],.012,.014,pale)}
 }
 for(let i=0;i<14;i++){
  let x=-3.53+(i%2)*.657+r(-.11,.11),z=.84+Math.floor(i/2)*.397;
  human(x,.162,z,r(1.47,1.863),pi+r(-.38,.38))
 }
 for(let i=0;i<15;i++){
  let x=r(-.13,4.592),z=r(1.62,3.08);human(x,.163,z,r(1.49,1.85),pi+r(-.76,.71));
  if(i%3===0){box(x+.27,.942,z,.261,.42,.17,0xba2d23);rod([x+.236,1.117,z],[x+.294,1.285,z],.016,.016,cream)}
 }
 for(let i=0;i<12;i++)human(r(6.08,13.5),.165,r(1.26,2.73),r(1.43,1.85),r(-2.67,.07));
 umbrella(-3.82,2.71,2.608,0x97354c);umbrella(3.672,2.58,2.528,0xd3462f);
 umbrella(2.063,2.29,2.664,0xd05635);
 // Freestanding stainless stanchions, illustrated rather than an entry guide.
 for(let x of [-4.33,-2.31,-.23])for(let j=0;j<3;j++){let z=.821+j*1.06;cyl(x,.599,z,.037,.038,.886,steel);cyl(x,.197,z,.14,.174,.081,grey);if(j<2)box(x,1.024,z+.53,.035,.053,1.06,red)}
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

 for(let i=0;i<19;i++){
  let z=i%2?4.74:6.12,x=i*5.62;
  add((m,t)=>m.makeRotationY(-pi/2).setPosition(51-((x+t*(i%2?4.12:5.25))%106),.001,z));
  bike(pick(colors))
 }
 for(let i=0;i<7;i++){
  add((m,t)=>m.makeRotationY(-pi/2).setPosition(52-((i*15.189+6.511*t)%106),.001,8.55));
  sedan(pick(colors))
 }
 for(let i=0;i<20;i++){
  let a=i<10?i*.764+5.74:-6.21-(i-10)*.741,z=3.037;
  add(m=>m.makeRotationY(-2.38).setPosition(a,.173,z));
  for(let d of [-1,1])wheel(0,d*.59,.264);
  oval(0,.551,-.37,.218,.224,.511,pick(colors));oval(0,.742,-.353,.198,.076,.482,tire);
  oval(0,.282,.051,.222,.082,.402,dim);oval(0,.626,.446,.218,.358,.138,pick(colors),[-.235,0,0]);
  box(0,1.01,.405,.572,.062,.079,iron);oval(0,1.024,.48,.21,.1,.091,dim)
 }

 // Independent macro stage; scale and spacing reveal the ingredients, not a recipe.
 const X=146,breadL=3.87;
 buckets=staticBatch;actor=null;
 box(X,-.329,0,81,.43,68,0x183529);
 const studio=new T.Mesh(new T.CylinderGeometry(22,22,31,96,1,true),new T.MeshBasicMaterial({side:T.BackSide,color:0x214639,fog:false}));
 studio.position.set(X,9,0);scene.add(studio);
 const boardTex=tex(1024,512,(g,w,h)=>{
  g.fillStyle='#a36136';g.fillRect(0,0,w,h);
  for(let i=0;i<1800;i++){g.strokeStyle=pick(['#6b3c203a','#ffda9b36','#f6c27f32']);g.beginPath();let x=r(-660,w),y=r(0,h);g.moveTo(x,y);g.quadraticCurveTo(x+360,y+r(-16,16),x+741,y+r(-3,3));g.stroke()}
 });
 box(X,-.032,.016,10.8,.182,5.29,0x864329);pane(X,.064,0,10.78,5.27,boardTex,-pi/2);
 local(X,0,0,-.104,()=>box(0,.078,0,8.724,.018,3.98,cream));
 for(let j=0;j<125;j++){let x=r(-4,4),z=r(-1.88,1.76);if(Math.abs(z)<.86&&Math.abs(x)<3)continue;oval(X+x,.099,z,r(.018,.05),.019,r(.014,.037),pick([0xbd6a32,0xd39d61,0xefc088]))}
 function crust(isTop){
  const points=[],colors=[],tri=[],rows=153,cols=49;
  for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
   const u=2*i/rows-1,theta=pi*j/cols,x=u*breadL,rad=Math.pow(Math.max(.0001,1-Math.abs(u)**4.1),.552);
   const z=1.128*rad*c(theta),a=theta-1.53;
   let score=0;
   if(isTop)for(let d of [-2.25,-.77,.74,2.23]){
    const dx=x-d-.475*a,dist=(dx/.146)**2+(a/.74)**4;
    score=Math.max(score,Math.exp(-dist))
   }
   let y=(isTop?1:-1)*s(theta)*rad*(isTop?.944:.684)*(1+r(-.019,.019)-.157*score);
   points.push(x,y,z);
   let hue=r(.061,.077)+.022*score,lit=.49+.089*Math.abs(c(theta))+r(-.061,.052)+.24*score+.017*c(8.71*x);
   const col=new T.Color().setHSL(hue,.718,lit,T.SRGBColorSpace);colors.push(col.r,col.g,col.b);
   if(i&&j){let k=i*(cols+1)+j;tri.push(k-cols-2,k-cols-1,k,k-cols-2,k,k-1)}
  }
  let geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(points,3));geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));geom.setIndex(tri);geom.computeVertexNormals();
  const group=new T.Group(),skin=new T.Mesh(geom,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  group.add(skin);
  const crumb=new T.Shape();
  for(let j=0;j<=128;j++){let x=-1+2*j/128,y=1.123*Math.pow(Math.max(.00001,1-Math.abs(x)**4.1),.551);if(j===0)crumb.moveTo(x*breadL,y);else crumb.lineTo(x*breadL,y)}
  for(let j=128;j>=0;j--){let x=-1+2*j/128;crumb.lineTo(x*breadL,-1.12*Math.pow(Math.max(.00001,1-Math.abs(x)**4.1),.551))}
  crumb.closePath();let cut=new T.Mesh(new T.ShapeGeometry(crumb),new T.MeshLambertMaterial({color:0xf0ca87,side:T.DoubleSide}));cut.rotation.x=-pi/2;group.add(cut);
  group.position.set(X,isTop?2.05:.795,0);scene.add(group);return group
 }
 const lid=crust(true),baseBread=crust(false);
 function spread(t){
  const t0=t>32?17+t%14:t,q=Math.min(1,Math.max(0,(t0-17.7)/4.18)),f=Math.min(1,Math.max(0,(t0-26.04)/4.1));
  return q*q*(3-2*q)-f*f*(3-2*f)
 }
 buckets=dynBatch;
 function layer(y,offset){add((m,t)=>m.makeTranslation(X,y+offset*spread(t),0))}
 // Each slice has a thin darker rim, and the head-cheese has its own irregular speckling.
 layer(.832,0);
 for(let i=0;i<10;i++)oval(-2.92+i*.645,.012,r(-.09,.09),.66,.095,.85,0xffcc66);
 layer(.982,.24);
 for(let j=0;j<9;j++){
  const x=-2.731+.674*j;
  for(let d of [-1,1]){local(x,.01,d*.346,r(-.33,.33),()=>{
   box(0,0,0,1.11,.156,1.097,0xa84126,[0,0,-.071]);
   box(.012,.091,0,1.008,.066,.978,0xe49d76,[0,0,-.063]);
   for(let p=0;p<4;p++)box(r(-.386,.363),.129,.03,.049,.023,.861,0xf1c49e,[0,.142,-.044])
  })}
 }
 layer(1.142,.624);
 for(let j=0;j<13;j++){
  const x=-2.889+j*.476,z=(j%2?1:-1)*.302;
  local(x,0,z,r(-.2,.194),()=>{
   cyl(0,.013,0,.722,.722,.128,0x995b44,22);
   cyl(0,.086,0,.688,.688,.034,0xe9c096,22);
   for(let i=0;i<32;i++){let a=r(0,TAU),rad=Math.sqrt(rnd())*.613;oval(rad*s(a),.106,rad*c(a),r(.022,.092),.019,r(.018,.057),pick([0x72382e,0xf7d9b1,0xbb7960,0x532921]))}
  })
 }
 layer(1.307,1.041);
 for(let j=0;j<12;j++){
  local(-2.941+j*.523,0,(j%2?1:-1)*.296,j*.291,()=>{
   box(0,0,0,1.18,.161,1.183,0xad5742,[0,0,.11]);
   box(0,.07,0,1.128,.132,1.128,0xf0a795,[0,0,.11]);
   box(0,.139,.3,1.03,.021,.086,0xffd3ba,[0,0,.11])
  })
 }
 layer(1.547,1.473);
 for(let j=0;j<11;j++){
  let x=-2.861+j*.574,z=(j%2?1:-1)*.208;
  cyl(x,0,z,.808,.808,.156,0xd6ac87,28);
  cyl(x,.071,z,.784,.784,.067,0xffdcaf,28);
  for(let p=0;p<11;p++){let a=r(0,TAU),f=Math.sqrt(rnd())*.677;oval(x+f*s(a),.106,z+f*c(a),.019,.011,.033,0xcf9b7b)}
 }
 layer(1.703,1.742);
 for(let i=0;i<11;i++)oval(-2.91+.563*i,.022,r(-.08,.08),.707,.131,.865,pick([0x88482c,0x915131,0x97573b]));
 for(let i=0;i<330;i++){
  let x=r(-3.09,3.05),z=r(-.774,.774),y=r(.138,.243);
  rod([x-.116,y,z],[x+.116,y+r(-.08,.08),z+r(-.18,.18)],.013,.014,pick([0xc48b49,0xe7b45f,0xeec28a,0xb57332]),5)
 }
 layer(1.995,2.084);
 for(let j=0;j<3;j++){
  let z=(j-1)*.576;
  local(-.012,.016,z,r(-.093,.093),()=>{box(0,0,0,5.638,.131,.415,0x447739);box(0,.071,0,5.528,.05,.371,0xcadf81);
   for(let u=0;u<19;u++)oval(-2.52+u*.278,.101,.02,.087,.015,.033,0xe4e8ac)})
 }
 for(let j=0;j<29;j++){
  const x=r(-2.94,3.02),z=pick([-1,1])*r(.41,1.069),a=r(0,pi);
  rod([x-.177,.099,z-.083],[x+.211,.128,z+.104],.016,.015,0x548940,5);
  for(let k=-1;k<=1;k++)oval(x+k*.099,.1+r(0,.061),z+.051*k,.117,.023,.204,pick([0x2e712f,0x5a962b,0x457e25]),[.148,a+.668*k,.13])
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
  const e=spread(t);lid.position.y=2.05+2.476*e;lid.rotation.x=-.09-.165*e;
  for(let a of actors)a.step(a.m,t);
  for(let {m,arr} of parts){for(let i=0;i<arr.length;i++){const [trans,col,a]=arr[i];mat.multiplyMatrices(a.m,trans);m.setMatrixAt(i,mat)}m.instanceMatrix.needsUpdate=true}
 }
 animate(0);

 const shot=(time,position,target,title,caption,cut=false)=>({time,position,target,title,caption,cut});
 const shots=[
  shot(0,[11.63,3.27,10.19],[1.07,2.88,.023],'Lê Thị Riêng · Phường Bến Thành','Giữa dãy nhà phố, hai bảng đỏ chữ vàng nằm ngay phía trên mái hiên kẻ sọc.'),
  shot(3.56,[4.12,2.986,10.11],[-.78,2.961,.245],'Bánh mì Huynh Hoa','Tiệm ghi ba số nhà trên đường Lê Thị Riêng: 26, 30 và 32. Góc nhìn này tập trung vào số 30 và 32.'),
  shot(7.12,[-2.4,2.54,9.986],[-2.014,2.86,.459],'Từ bên kia đường','Ảnh tháng 3/2025 ghi lại hàng khách chờ ở số 32. Khi ấy, người giao hàng nhận bánh bên số 26.'),
  shot(9.57,[-5.71,2.377,9.71],[-2.21,2.417,.62],'Dưới mái hiên','Những chiếc dù nhô lên giữa hàng người, ngay cạnh dòng xe máy trên đường.'),
  shot(9.93,[-1.46,1.741,2.82],[-2.27,1.821,.26],'Nhìn vào quầy · Minh họa','Dưới mái che là quầy bánh. Ở góc này, những ổ vỏ vàng được xếp thành từng hàng.',true),
  shot(13.26,[-1.424,1.824,1.87],[-2.063,1.845,.282],'Ổ bánh truyền thống','Phần nhân gồm nhiều lớp. Cảnh kế tiếp phóng lớn một ổ để nhìn riêng từng phần.'),
  shot(13.61,[X-4.258,3.74,8.045],[X,1.386,0],'Cận cảnh minh họa · Bánh mì đặc biệt','Bên ngoài là lớp vỏ nướng vàng. Nhìn ngang sẽ thấy nhân nhô ra dọc theo đường xẻ.',true),
  shot(17.77,[X-2.611,3.28,7.418],[X,1.573,0],'Giữa hai nửa vỏ','Tiệm mô tả patê và bơ nằm giữa các lớp nhân. Mô hình sẽ tách lớp để dễ nhìn.'),
  shot(21.94,[X-.741,4.13,8.41],[X,2.711,0],'Những lớp thịt và chả','Thịt heo xá xíu, giò thủ, dăm bông và chả lụa là một số thành phần tiệm liệt kê cho ổ đặc biệt.'),
  shot(25.74,[X+2.229,4.729,8.11],[X,2.589,0],'Patê, chà bông và rau','Phía trên những lát chả là lớp patê và từng sợi chà bông. Màu xanh đến từ dưa leo và rau thơm.'),
  shot(29.93,[X+3.82,3.44,7.958],[X,1.48,0],'Gói lại thành một ổ','Các lớp khép lại. Thứ tự, độ dày và số lát trong hình chỉ để minh họa.'),
  shot(31.64,[X+4.423,3.273,7.788],[X,1.42,0],'Bánh mì trên phố Sài Gòn','Hết góc minh họa. Chọn điểm mặt tiền để trở về đường Lê Thị Riêng.')
 ];
 const spots=[{title:'Hai bảng đỏ',caption:shots[1].caption,position:[.46,1.88,10.66],target:[-.89,3.01,.1]},
 {title:'Dưới mái sọc vàng',caption:shots[4].caption,position:[-1.39,1.741,2.657],target:[-2.04,1.874,.312]},
 {title:'Mô hình tách lớp',caption:'Xem từng lớp nhân của ổ bánh truyền thống. Tỉ lệ và vị trí các thành phần chỉ mang tính minh họa.',position:[X+.52,3.88,8.24],target:[X,2.312,0]}];
 return {id:'huynhhoa',title:'Bánh mì Huynh Hoa',subtitle:'Lê Thị Riêng · Phường Bến Thành',scene,shots,animate,spots,exposure:1.005,spawn:spots[0],
  bounds:{min:[-9,-10],max:[X+10,13.34]},
  allow(x,z,y){if(y>2.7){let dist=Math.hypot(x-X,z);return dist>5.32&&dist<10.28}if(y>1.82)return Math.abs(x)<8.31&&z>10.413&&z<12.962;return x>-1.962&&x<-.569&&z>.916&&z<3.18},
  note:'Mặt tiền số 30 và 32 dựa trên ảnh báo chí tháng 3/2025. Người, xe và tủ bánh mô phỏng; không dựng bếp hay mặt bằng bên trong. Ổ bánh phóng lớn là hình minh họa riêng, không phải công thức, định lượng hoặc ảnh sản phẩm.',
  source:[
   {title:'Huynh Hoa · địa chỉ chính thức của tiệm',url:'https://banhmihuynhhoa.vn/lien-he/'},
   {title:'Tuổi Trẻ · ảnh hai mặt tiền và vỉa hè, 2/3/2025',url:'https://tuoitre.vn/mua-banh-mi-huynh-hoa-dung-tran-ra-duong-quan-1-noi-xu-ly-ngay-20250302163326597.htm'},
   {title:'Huynh Hoa · mô tả bánh mì truyền thống đặc biệt',url:'https://banhmihuynhhoa.vn/banh-mi-huynh-hoa/'},
   {title:'Huynh Hoa · các lớp nhân và cách phết patê',url:'https://banhmihuynhhoa.vn/cau-chuyen/'},
   {title:'Tuổi Trẻ · dưa leo, rau thơm và các lớp nhân',url:'https://tuoitre.vn/banh-mi-huynh-hoa-duoc-bbc-quang-ba-20240426191848121.htm'}
  ]};
}

