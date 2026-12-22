/* 74 Nguyễn Văn Cừ. Original geometry from public photographs only.
   Cutaway street, partial dining room and enlarged food study are not a survey.
   The blue sign is drawn in code, not a cropped photograph. */
export function build(api) {
 const T=api.T,scene=new T.Scene(),p=Math.PI,V=(...q)=>new T.Vector3(...q);
 scene.background=new T.Color(0x92bddc);scene.fog=new T.Fog(0xc3c9c5,23,72);
 const levels=[new T.Group(),new T.Group()];scene.add(...levels);
 levels[0].name='Cơm tấm • Nhìn từ đường Nguyễn Văn Cừ';levels[1].name='Phóng đại đĩa cơm';
 let zone=0;
 levels[0].add(new T.HemisphereLight(0xffeedb,0xd2b696,1.55));
 const sun=new T.DirectionalLight(0xffe6c6,2.26);sun.position.set(7,14,11);levels[0].add(sun);
 for(let [x,y,z,i,r] of [[0,2.887,-1.49,12,6],[0,2.82,-5.73,13.5,6],[0,2.864,-9.84,12,5.8],[-1.736,2.009,-3.533,2.92,3.08],[1.782,1.27,.731,1,1.12]]){
  let l=new T.PointLight(z>0?0xff8832:0xffedd2,i,r,2);l.position.set(x,y,z);levels[0].add(l)
 }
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



 const sides=[-1,1],ochre=0xc89d50,cream=0xe7d8bd,white=0xeae7dd,base=0x7e7562,dark=0x2b2828,
 timber=0x402921,black=0x201c1b,iron=0x555859,steel=0xaaa9a6,glass=0x536664,porcelain=0xf3f3e6,
 ocean=0x173d75,leaf=0x69863e,ginger=0x8f4b29;
 const faceted=new T.OctahedronGeometry(1,0),needle=new T.CylinderGeometry(.82,1,1,6),
 polished=new T.MeshStandardMaterial({roughness:.29,metalness:.31}),glaze=new T.MeshStandardMaterial({roughness:.245}),
 brass=new T.MeshStandardMaterial({roughness:.216,metalness:.41});
 function lathe(c,trail,x,y,z,segments=36,mat=glaze){
  let g=new T.LatheGeometry(trail.map(([a,b])=>new T.Vector2(a,b)),segments);
  put(g,c,x,y,z,1,1,1,0,0,0,mat)
 }
 function textureStone(darkness=0,rep=2){
  const data=new Uint8Array(256*256*4);
  for(let i=0;i<data.length;i+=4){
   const r=rand(),key=(r>.98?84:r>.861?34:r<.126?-16:15*rand())+(darkness?22:124);
   data[i]=key+6;data[i+1]=key+2;data[i+2]=key+1;data[i+3]=255
  }
  const map=new T.DataTexture(data,256,256,T.RGBAFormat);map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.anisotropy=4;
  map.repeat.set(rep,rep);map.generateMipmaps=true;map.needsUpdate=true;
  return new T.MeshStandardMaterial({map,roughness:.41})
 }
 const granite=textureStone(1,2),flooring=textureStone(0,6);
 // A setback adjoining the street, with the letterboard over greenery.
 B(0x847b70,0,-.212,-.45,70,.337,65);
 B(0x656363,0,-.065,11.054,71,.112,14.216);
 for(let j=-12;j<=12;j++){
  B(0xbfb9a5,j*1.481,.088,3.724,1.455,.176,.274);
  for(let k=0;k<4;k++)B([0xbfb4a1,0xb8af9c,0xc5b7a1,0xc5bcad][Math.floor(4*rand())],j*1.481,.068,3.183-k*.968,1.472,.129,.956)
 }
 for(let j=-7;j<=7;j++)B(0xdfd6bd,j*4.703,.014,10.976,2.217,.019,.103);
 B(white,0,9.525,-5.9,5.811,13.046,11.391);
 for(let j=0;j<3;j++){
  let y=6.113+3.27*j;
  B(0x57676d,.672,y+1.018,-.108,3.801,2.536,.113);
  for(let k=-1;k<=1;k++)B(0xa0aaa7,.65+k*1.136,y+1.013,-.002,.061,2.42,.071);
  B(white,0,y,-.087,5.684,.214,1.213);B(0x667979,.927,y+.506,.506,3.038,.891,.051);
  B(white,-1.699,y+.829,.456,2.112,1.507,.078);
  for(let k=0;k<14;k++)B(0x858c8a,-1.699,y+.198+k*.102,.537,2.096,.043,.079);
  B(steel,.966,y+1.014,.513,3.158,.072,.085);
  for(let k=0;k<14;k++)D([0x4f7030,0x7f8f41,0x586b34][k%3],.563+rand()*1.709,y+.913+.386*rand(),.376,.152,.217,.189)
 }
 for(let s of sides)for(let j=0;j<5;j++){
  let x=s*(5.646+5.528*j),h=11.383+rand()*6.351;
  const wallColor=j===0?(s>0?0xb65449:0xe2e1d5):[0xbba792,0xe2d2bd,0xb7c5bf,0xbda598][j-1];
  B(wallColor,x,h*.5,-6.006,5.47,h,11.938);
  for(let k=0;k<Math.floor((h-1.207)/3.553);k++){
   let y=.124+k*3.466;
   B(k===0?0x464c4b:0x75868a,x,y+1.579,.006,4.916,2.59,.145);
   B(wallColor,x,y+2.998,.165,5.514,.533,.625);
   if(k>0){
    B(white,x,y+.241,.272,5.491,.217,.969);
    for(let i=-8;i<=8;i++)B(iron,x+i*.297,y+.774,.719,.034,.928,.026);
    B(steel,x,y+1.217,.717,4.881,.047,.061)
   }
  }
  B(s>0&&j===0?0xb65749:j===0?0x257d59:wallColor,x,3.926,.326,5.439,1.72,.462)
 }
 for(let j=-4;j<=4;j++){
  let x=5.52*j,h=9.642+rand()*6.57;
  B(j%2?0xd8c5ae:0xc3beb3,x,h*.5,25.942,5.461,h,9.143);
  for(let k=0;k<Math.floor((h-.614)/3.337);k++){
   B(0x748588,x,k*3.239+1.573,21.274,4.64,2.13,.327);
   B(j%2?cream:0x969786,x,k*3.239+2.923,21.029,5.456,.541,.756)
  }
  if(j%3===1||j===0)continue;
  C(0x69513e,x,2.602,19.196,.138,5.203);
  for(let k=0;k<7;k++)D([0x4e693d,0x75954d,0x69814c][k%3],x+Math.sin(k*2.4)*1.389,5.28+rand()*1.662,19.315+Math.cos(k*2.402),1.87,1.58,1.48)
 }
 // Photographed sign: no reproduced telephone number or ad copy.
 B(0x263861,0,4.656,.364,5.659,1.687,.249);
 if(typeof document!=='undefined'){
  const can=document.createElement('canvas');can.width=2048;can.height=614;let ctx=can.getContext('2d');
  let grad=ctx.createLinearGradient(0,0,1362,614);grad.addColorStop(0,'#2a48a3');grad.addColorStop(1,'#204088');
  ctx.fillStyle=grad;ctx.fillRect(0,0,2048,614);
  ctx.strokeStyle='#4a5d91';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(990,0);ctx.lineTo(990,614);ctx.moveTo(0,434);ctx.lineTo(2048,434);ctx.stroke();
  for(let [str,x,y,fs,mw] of [['Cơm Tấm',64,121,124,724],['Nguyễn Văn Cừ',225,346,226,1684],['Since 1989',814,453,83,485],['74 Nguyễn Văn Cừ',48,493,69,697]]){
   ctx.font='bold '+fs+'px Georgia, "Liberation Serif", serif';
   for(let k=11;k>=0;k--){ctx.fillStyle=k>2?'#48321e':k>0?'#d88b31':'#ffbe47';ctx.fillText(str,x+k*.485,y+k,mw)}
  }
  const map=new T.CanvasTexture(can);map.colorSpace=T.SRGBColorSpace;map.anisotropy=5;map.needsUpdate=true;
  const sign=new T.Mesh(new T.PlaneGeometry(5.642,1.678),new T.MeshBasicMaterial({map,toneMapped:false}));sign.position.set(0,4.653,.493);levels[0].add(sign)
 }
 B(white,0,3.734,.274,5.7,.116,.689);
 for(let i=0;i<7;i++)B(0x615346,-2.57+i*.836,3.394,.564,.038,.059,1.421);
 for(let j=0;j<4;j++)B(0x544f42,0,3.471,j*.273+.161,5.683,.043,.034);
 // Cascading foliage • individual stems, new growth and shaded leaves.
 for(let i=0;i<30;i++){
  const x=-2.724+i*.185,v=.242+rand()*.621,z=.597+rand()*.417;
  let old=[x,3.374,z];
  for(let j=0;j<8;j++){
   let a=j*.554+i*9.131,X=x+.134*Math.sin(a),Y=3.522-v*j*.188-(x<-.728?.133:0),Z=z+.272*Math.sin(.45*j);
   if(j%2===0){rod(0x584936,old,[X,Y,Z],.012);old=[X,Y,Z]}
   for(let k of sides)put(faceted,[0x4b6b2f,0x729029,0x96a942,0x5a792d,0x609039][Math.floor(rand()*5)],X+k*.081,Y+rand()*.135,Z+rand()*.19,.095+rand()*.059,.171,.063,.362*rand(),rand()*.323,.726*k)
  }
 }
 for(let i=0;i<7;i++){
  let x=2.511+rand()*.294;
  rod(0x75613f,[x,3.11,.561],[x,5.007,.559],.016);
  for(let q=0;q<12;q++)D(0x608539,x+rand()*.158,3.226+.146*q,.583+rand()*.119,.089,.126,.061)
 }
 // Partial room: the red refrigerator sits left of the entrance, the
 // portable coolers and coconuts opposite. No inferred kitchen or back rooms.
 put(cube,0xffffff,0,.119,-6.157,5.881,.086,12.666,0,0,0,flooring);
 B(white,0,3.531,-6.139,5.94,.195,12.751);
 B(cream,0,1.808,-12.357,5.831,3.602,.133);
 for(let s of sides){
  B(cream,s*2.863,1.793,-6.021,.165,3.343,12.512);
  B(0xcbbea5,s*2.756,.821,-6.01,.098,1.344,12.417);
  B(0xb3ac9b,s*2.683,1.518,-6.015,.081,.062,12.35);
  B(0xc6c0ae,s*2.684,.25,-6.015,.071,.214,12.398);
  B(0xe3dbcb,s*2.672,1.823,.059,.263,3.382,.481);
  for(let k=0;k<6;k++)B(0xd8ccb5,s*2.716,.312+k*.211,-5.93,.057,.012,12.135)
 }
 for(let j=0;j<4;j++){
  let z=-.338-j*3.24;
  B(0xe0d9c5,0,3.324,z,5.811,.252,.334);
  for(let s of sides){
   let x=s*1.336;
   C(iron,x,3.171,z,.098,.153);put(cyl,0xfffce6,x,3.081,z,.079,.039,.079,0,0,0,emit)
  }
 }
 B(cream,0,3.104,-.481,5.43,.511,.247);
 for(let j=0;j<7;j++)B(0x74736a,0,2.946+j*.052,-.322,5.132,.027,.108);
 for(let j=0;j<6;j++){
  let z=-2.803-j*1.286;
  B(timber,-2.748,2.174,z,.099,1.058,.761);B(0xddc8a9,-2.691,2.174,z,.035,.901,.596);
  for(let k=-2;k<=2;k++){
   let height=.134+rand()*.424;
   B([0x9c7146,0x705c49,0x876644][k+2>2?k-1:k+2],-2.666,1.825+height/2,z+k*.103,.022,height,.092)
  }
  B(0x906c51,-2.644,1.804,z,.019,.065,.556)
 }
 for(let j=0;j<3;j++)put(cube,0xfff9dd,-2.711,2.873,-3.122-j*2.989,.119,.064,2.514,0,0,0,emit);
 for(let k=0;k<2;k++){
  let x=-.714+.259*k,z=-5.777+.203*k;
  C(iron,x,3.322,z,.007,.346);C(0x966747,x,3.144,z,.111,.027);
  for(let j=0;j<7;j++){let q=2*p*j/7;C(0x81523c,x+.074*Math.sin(q),2.931,z+.074*Math.cos(q),.015,.327+.152*rand())}
 }
 B(0xad222a,-2.217,1.126,-1.164,.959,1.93,.894);
 B(0xd33837,-2.217,1.926,-.693,.846,.233,.098);
 B(0x36484a,-2.217,1.071,-.674,.818,1.449,.077);
 for(let j=0;j<5;j++)for(let k=0;k<6;k++){
  B(0x93958a,-2.217,.467+j*.259,-.608,.763,.021,.052);
  C([0xa42e2e,0x499074,0xacc1ba,0xc6603f,0xe29639,0x98363a][k],-2.504+.114*k,.572+j*.259,-.602,.041,.178)
 }
 B(steel,-1.831,1.114,-.518,.024,.537,.04);
 function fan(x,z,y){
  B(0xd4d5ca,x,y,z,.753,1.108,.626);B(0x878e8a,x,y+.202,z+.332,.671,.588,.075);
  B(0x557280,x,y+.203,z-.33,.659,.574,.05);
  for(let k of sides){
   for(let j=0;j<13;j++)B(0xaeb9b2,x-.302+.051*j,y+.203,z+k*.376,.013,.543,.016);
   for(let j=0;j<8;j++)B(0xc6c8be,x,y-.023+j*.066,z+k*.385,.627,.017,.016);
   B(0x859297,x+k*.382,y+.191,z,.034,.523,.453);
   for(let j=0;j<9;j++)B(0xb7bcba,x+k*.407,y-.036+j*.056,z,.019,.013,.456)
  }
  B(0x6e7b80,x,y-.271,z+.313,.372,.08,.019)
 }
 B(0xb9b4a0,1.973,.637,-4.282,1.353,.951,3.899);B(steel,1.974,1.142,-4.278,1.415,.076,4.032);
 fan(1.918,-3.021,1.724);fan(2.112,-4.444,1.727);
 B(0xc3cac1,1.904,1.617,-5.593,.739,.901,.669);
 for(let j=0;j<6;j++){
  let q=2*p*j/6;
  D(0x9aa447,1.921+.202*Math.cos(q),2.193,-5.609+.166*Math.sin(q),.117,.154,.141,.335,0,.412);
  rod(0x8b8a44,[1.921+.202*Math.cos(q),2.206,-5.609+.166*Math.sin(q)],[1.92,2.461,-5.641],.019)
 }
 const rim=new T.TorusGeometry(1,.071,4,17),seat=0x734020;
 function diner(x,z,s,k){
  let c=[0x9fa59d,0x326369,0x59688a,0x533f58,0x984c39,0xb6946b,0x454149][k%7],skin=[0xc4845a,0x9e6647,0xd3a581][k%3];
  for(let t of sides){
   rod(0x34333b,[x+.094*t,.689,z],[x+.117*t,.626,z-.307*s],.087);
   rod(0x30323d,[x+.117*t,.626,z-.307*s],[x+.128*t,.286,z-.339*s],.068);
   rod(c,[x+.177*t,1.086,z-.073*s],[x+.209*t,.923,z-.23*s],.063);
   rod(skin,[x+.209*t,.923,z-.23*s],[x+.111*t,1.041,z-.389*s],.052);
   rod(steel,[x+.11*t,1.036,z-.389*s],[x+.081*t,.984,z-.512*s],.011)
  }
  D(c,x,.943,z-.057*s,.236,.315,.166,-.149*s);
  S(skin,x,1.329,z-.122*s,.139,.17,.14,-.13*s);S(0x2b2220,x,1.421,z-.084*s,.15,.096,.158,.061*s);
  S(0x312422,x,1.353,z-.022*s,.141,.108,.094);
  for(let t of sides){
   D(skin,x+t*.129,1.325,z-.118*s,.025,.039,.023);
   S(0x392623,x+t*.046,1.334,z-.249*s,.012,.014,.011);
   D(0x352724,x+t*.049,1.362,z-.246*s,.023,.005,.007,-.13*s,0,.082*t)
  }
  D(0xc0845b,x,1.302,z-.257*s,.016,.018,.018);D(0x824a31,x,1.264,z-.247*s,.022,.005,.009);
  if(k%3===0)D(0x352b28,x,1.305,z+.008*s,.144,.221,.093)
 }
 function table(x,z,k){
  put(cube,white,x,.902,z,1.478,.067,.891,0,0,0,granite);
  for(let s of sides)for(let t of sides){
   B(steel,x+s*.674,.521,z+t*.391,.049,.694,.049);
   let X=x+s*.357,Z=z+.652*t;
   B(seat,X,.608,Z,.424,.065,.438);
   B(timber,X,.578,Z,.438,.066,.449);
   for(let q of sides){
    B(timber,X+q*.184,.688,Z+t*.181,.046,1.036,.047);
    B(timber,X+q*.184,.381,Z-t*.183,.045,.449,.046)
   }
   for(let j=-1;j<=1;j++)B(timber,X+j*.091,.939,Z+.19*t,.024,.414,.034);
   B(timber,X,1.178,Z+.187*t,.454,.067,.074);B(timber,X,.734,Z+.183*t,.408,.041,.051);
   if(k===0&&s===1&&t===1){
    let q=z+t*.19;
    C(porcelain,X,.949,q,.163,.027);D(0xfaeecb,X,.978,q,.092,.047,.081);
    D(0x8d4026,X+.032,1.014,q+.027,.12,.023,.065,.03,.43);C(ocean,X+.206,.969,q,.044,.053);
    C(0xb56827,X+.206,.995,q,.037,.01);continue
   }
   if((k+s+2*t+12)%3===0||k===0&&s===1)continue;
   diner(X,Z,t,k*2+(s>0?1:0)+(t>0?1:2));
   let q=z+t*.213;
   C(porcelain,X,.949,q,.149,.027);D(0xe3d5b9,X,.985,q,.089,.036,.079);
   D(0x8d4026,X+.032,1.014,q+.027,.106,.018,.056,.03,.43);
   C(ocean,X+.19,.969,q,.041,.053);C(0xa35120,X+.19,.995,q,.036,.011);
  }
  B(0xd9c49f,x,.994,z,.143,.121,.112);B(white,x,1.061,z,.093,.077,.014);
  C(0x966035,x-.153,1.034,z,.047,.19);C(0xc33727,x-.153,1.148,z,.026,.057)
 }
 for(let j=0;j<4;j++)table(-1.733,-2.873-2.462*j,j);
 for(let j=0;j<2;j++)table(1.744,-8.011-2.51*j,j+5);

 // Rectangular charcoal grill at the storefront, a visual approximation only.
 const gx=1.671,gz=.784;
 B(0x817365,gx,.781,gz,1.491,.326,.674);
 for(let s of sides)for(let t of sides)B(iron,gx+s*.651,.442,gz+t*.249,.064,.619,.065);
 B(0x352620,gx,.933,gz,1.46,.044,.648);
 for(let i=0;i<108;i++){
  let x=gx+(rand()-.5)*1.387,z=gz+(rand()-.5)*.614;
  put(faceted,i%3?0x3c2e28:0xcb6328,x,.939,z,.075,.043,.046,0,rand()*p,0,i%3?st:emit)
 }
 for(let j=0;j<42;j++)B(0x494340,gx-.718+j*.035,.983,gz,.009,.018,.696);
 for(let s of sides){
  B(0x9d927e,gx,.972,gz+s*.342,1.561,.083,.043);
  B(0x9b8a71,gx+s*.753,.973,gz,.052,.077,.738)
 }
 for(let j=0;j<6;j++)for(let v=0;v<3;v++){
  let x=gx-.596+j*.235,z=gz-.213+.214*v,a=rand()*.934-.464;
  put(orb,[0x994422,0xb35f38,0x7f351f,0xa35439][(j+v)%4],x,1.017,z,.117,.027,.077,0,a,0,glaze);
  D(0x722d17,x+.049,1.012,z+.026,.079,.026,.061,0,a);
  for(let k=0;k<14;k++){
   let r=.077*rand(),u=k*2.391;
   D([0xa84c23,0x743219,0x813c20,0x743119,0xbd6437][k%5],x+r*Math.cos(u),1.035,z+r*.71*Math.sin(u),.034,.013,.016,0,a+.337)
  }
  rod(0xc48f69,[x-.102,1.019,z-.048],[x+.102,1.027,z-.059],.011);
  for(let d=-1;d<=1;d++)B(d%2?0x60230e:0x773414,x+d*.027,1.046,z,.007,.005,.059,0,a)
 }
 const vapour=[];
 if(typeof document!=='undefined'){
  let c=document.createElement('canvas');c.width=96;c.height=96;let g=c.getContext('2d'),grad=g.createRadialGradient(48,48,0,48,48,48);
  grad.addColorStop(0,'rgba(247,245,235,.74)');grad.addColorStop(.42,'rgba(247,245,235,.283)');grad.addColorStop(1,'rgba(241,237,226,0)');
  g.fillStyle=grad;g.fillRect(0,0,96,96);let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  for(let i=0;i<9;i++){
   let steam=new T.Sprite(new T.SpriteMaterial({map,opacity:.23,transparent:true,depthWrite:false,toneMapped:false}));
   steam.position.set(gx+(i%3-1)*.377,1.16+.053*i,gz);vapour.push(steam);levels[0].add(steam)
  }
 }
 function animate(t=0){
  for(let j=0;j<vapour.length;j++){
   let f=(t*.398+j*.283)%1,a=j*1.321+t*1.496,m=vapour[j];
   m.position.set(gx+(j%3-1)*.39+f*(.09+.151*Math.cos(a)),1.082+1.284*f,gz+.111*Math.sin(a));
   m.scale.set(.213+.719*f,.493+.744*f,1);
   m.material.opacity=.186*Math.sin(f*p)
  }
 }
 animate(0);
 const wheel=new T.TorusGeometry(1,.139,5,15);
 for(let s of sides)for(let j=0;j<4;j++){
  let x=s*(3.859+j*.907),z=1.783;
  for(let i of sides){
   let zz=z+i*.61;
   put(wheel,black,x,.398,zz,.247,.247,.247,0,p*.5);put(cyl,iron,x,.398,zz,.159,.108,.159,0,0,p*.5);
   rod(iron,[x,.385,zz],[x,.791,z-.283],.038)
  }
  D([0x485363,0x823a36,0x8c9093,0x493337][j],x,.653,z+.229,.211,.192,.576);
  D(black,x,.842,z+.223,.207,.074,.483);
  D(0x616672,x,.786,z-.461,.205,.379,.122,.235);
  D(0xefe7ca,x,.971,z-.587,.119,.068,.062);
  B(iron,x,1.14,z-.419,.562,.041,.052);
  for(let k of sides){
   rod(iron,[x+k*.226,1.131,z-.419],[x+k*.287,1.333,z-.406],.014);
   D(iron,x+k*.311,1.347,z-.409,.072,.052,.023)
  }
 }
 for(let s of sides){
  let x=s*8.747,z=3.246;C(0x6e5941,x,2.706,z,.177,5.155);
  for(let k=0;k<6;k++){
   let a=k*p/3;
   rod(0x70523d,[x,3.403,z],[x+1.49*Math.cos(a),5.414,z+1.49*Math.sin(a)],.071);
   D(0x5b763d,x+1.684*Math.cos(a),5.711+rand()*1.66,z+1.684*Math.sin(a),1.843,1.723,1.593)
  }
 }
 // A neutral shaded end to the photo fragment instead of a fictitious kitchen.
 for(let k=0;k<49;k++)B(0x978979,-2.59+.108*k,1.768,-12.254,.084,3.21,.087);
 for(let j=0;j<3;j++)B(0xae9b85,0,.446+j*1.159,-12.208,5.414,.083,.119);
 // An enlarged, independent food vignette. Each piece is a hand-built mesh;
 // no commercial photograph or image texture is used.
 zone=1;
 const Z=-53.121,form=new T.Group();
 levels[1].add(new T.HemisphereLight(0xfff3df,0xdcc2a0,1.741));
 const high=new T.DirectionalLight(0xffeed2,2.126);high.position.set(3.66,6.847,-4.385);levels[1].add(high);
 let fill=new T.PointLight(0xfff1e0,12.11,9);fill.position.set(-2.436,3.61,Z+1.391);levels[1].add(fill);
 put(cube,white,.077,-.17,Z,113.122,.335,112.694,0,0,0,textureStone(1,55));
 const porcelainShape=[[.001,.014],[.73,.014],[.778,.023],[.804,.052],[1.037,.082],[1.243,.134],[1.345,.181],[1.367,.209],[1.355,.225],[1.317,.222],[1.129,.164],[.972,.136],[.758,.105],[.001,.105]];
 lathe(0xe9eeee,porcelainShape,0,0,Z,80);
 ring(0xdfe4e8,0,.223,Z,1.342,1.342,.008,p*.5);
 function dishHeight(r){return r<.758?.106:r<.972?.106+.145*(r-.758):r<1.129?.137+.18*(r-.972):.165+.307*(r-1.129)}
 function flower(x,z,r,c,n=6){
  for(let j=0;j<n;j++){
   let a=j*2*p/n,u=x+Math.cos(a)*r*.649,v=z+Math.sin(a)*r*.649;
   let q=Math.hypot(u,v);
   put(orb,c,u,dishHeight(q)+.009,Z+v,.446*r,.006,.353*r,0,-a,0,glaze)
  }
  D(0xe4be65,x,dishHeight(Math.hypot(x,z))+.013,Z+z,.031,.013,.031)
 }
 for(let j of [0,1,2,5,6,7,8,11,12,15]){
  let a=j*p/8;flower(Math.cos(a)*1.131,Math.sin(a)*1.131,.123,j%2?0xa8c3e6:0xe8bec4,j%2?5:8);
  flower(Math.cos(a+.158)*1.203,Math.sin(a+.158)*1.203,.061,0xe1cf8e,6)
 }
 // A shallow mound with individual short grains and irregular edges.
 const riceH=(x,z)=>.112+.451*Math.pow(Math.max(0,1-Math.pow((x-.069)/.869,2)-Math.pow((z-.08)/.728,2)),.538);
 const riceGeo=new T.SphereGeometry(1,38,17,0,2*p,0,p*.5);
 put(riceGeo,0xf1dfb7,.069,.121,Z+.08,.858,.438,.714);
 for(let i=0;i<1885;i++){
  let q=2*p*rand(),d=Math.sqrt(rand())*.994,x=.069+.856*d*Math.cos(q),z=.08+.712*d*Math.sin(q);
  let y=riceH(x,z)+.019*rand();
  put(faceted,[0xead6ac,0xf9eac6,0xeee1c4,0xffedc4,0xf4dfbb][i%5],x,y,Z+z,.014+rand()*.024,.015+rand()*.009,.017+rand()*.005,.5-rand(),p*rand(),.5-rand())
 }
 // Caramelized chops: variable per-vertex searing, uneven outlines, rendered
 // cut edges. The three shapes follow the serving photos, not a recipe.
 const meat=new T.MeshStandardMaterial({vertexColors:true,roughness:.384,side:T.DoubleSide});
 const kernels=[];
 function chop(cx,cz,wx,wz,ry,h,slope,tilt,bias){
  const n=72,mx=19,vertices=[],colors=[],idx=[];
  function loc(u,v,y=0){return [cx+u*Math.cos(ry)-v*Math.sin(ry),h+y+u*slope+v*tilt,Z+cz+u*Math.sin(ry)+v*Math.cos(ry)]}
  function peak(u,v){
   let d=Math.hypot(u/wx,v/wz);
   return .108*Math.max(0,1-d*d)+.021*Math.sin(13*u+6*v+bias)+.009*Math.cos(38*v+7*u);
  }
  const lift=loc(0,0,peak(0,0));kernels.push(lift);
  for(let k=0;k<mx+4;k++){
   for(let j=0;j<n;j++){
    let q=2*p*j/n,o=1+.061*Math.sin(3*q+bias)+.036*Math.sin(7*q+.66)+.025*Math.cos(11*q+bias)+.016*Math.cos(19*q);
    let a=k<=mx?k/mx:k===mx+1?.988:k===mx+2?.907:.003;
    let u=wx*o*a*Math.cos(q),v=wz*o*a*Math.sin(q);
    let y=k<=mx?peak(u,v)+.022*(rand()-.5):k===mx+1?-.094:k===mx+2?-.145:-.167;
    vertices.push(...loc(u,v,y));
    let char=Math.max(0,Math.sin(u*43+v*16+bias)-.726)*.512+.302*Math.max(0,Math.sin(v*12.717-u*5.26))+(k>mx-3?.29:0);
    let c=new T.Color(k===mx+1?0xba7854:k===mx+2?0x6e3219:0xb45526);
    c.lerp(new T.Color(0x341a13),Math.min(1,char+(k===mx?.524:.081)+.17*rand()));
    if(rand()>.937&&k<=mx)c.lerp(new T.Color(0xf39c57),.269);
    c.multiplyScalar(.801+.37*rand());colors.push(c.r,c.g,c.b);
    if(k>0){const l=k*n+j,r=k*n+(j+1)%n;idx.push(l-n,r,l,l-n,r-n,r)}
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals();
  levels[1].add(new T.Mesh(g,meat));
  for(let j=0;j<94;j++){
   const q=rand()*2*p,d=Math.sqrt(rand())*.941,u=d*wx*Math.cos(q),v=d*wz*Math.sin(q);
   put(faceted,[0x9a3e19,0x592510,0xd2793b,0x72280f,0x743619][j%5],...loc(u,v,peak(u,v)+.006),.012+rand()*.028,.007+rand()*.011,.009+rand()*.011,.154,ry+rand()*.44,.187,glaze)
  }
  return {loc,peak}
 }
 const a1=chop(-.167,-.249,.831,.429,-.181,.624,.045,.089,.62);
 const a2=chop(-.427,.196,.688,.238,-.31,.611,.088,-.128,1.619);
 const a3=chop(-.694,.504,.459,.193,-.47,.419,.284,-.333,2.748);
 for(let {loc,peak} of [a1,a2]){
  for(let i=0;i<9;i++){
   let u=-.567+i*.121,v=-.106+.03*Math.sin(i*.67),w=-.106+.03*Math.sin((i+1)*.67);
   rod(i%3?0xa75c37:0xc67e4e,loc(u,v,peak(u,v)+.001),loc(u+.121,w,peak(u+.121,w)+.001),.021)
  }
 }
 // Scallion oil, individual rings of spring onion and cilantro.
 const tinyRing=new T.TorusGeometry(1,.352,4,9);
 for(let i=0;i<110;i++){
  let a=.171+rand()*2.111,r=.315+rand()*.664,x=.1+r*.827*Math.cos(a),v=.067+r*.842*Math.sin(a);
  if(x<-.231||v<.116||x<.102&&v<.541)continue;
  let y=riceH(x,v)+.035;
  if(y<.155)y=dishHeight(Math.hypot(x,v))+.023;
  let c=[0x448425,0x62932c,0x7eab3b,0x92b644,0xb7c968][i%5];
  if(i%4===0)put(tinyRing,c,x,y,Z+v,.021,.019,.02,1.347,rand()*.6,rand()*.431);
  else put(cyl,c,x,y,Z+v,.021,.052,.024,.919+rand()*.63,rand()*2*p,.454,glaze)
 }
 const herbColour=[0x4a8622,0x6c9820,0x68901e,0x3b731e];
 function cilantro(x,y,z,s){
  for(let j=0;j<5;j++){
   let q=s+j*.845-.738;
   let xx=x+.064*Math.cos(q),v=z+.064*Math.sin(q);
   put(faceted,herbColour[j%4],xx,y+.012*j,Z+v,.086,.018,.037,.165,-q,.093,glaze);
   for(let k of sides)put(faceted,herbColour[(j+1)%4],xx+.022*Math.cos(q+k),y+.012*j+.004,Z+v+.022*Math.sin(q+k),.047,.011,.023,.195,-q-k*.364,.115,glaze)
  }
 }
 const stemPoints=[[.533,.319,.655],[.541,.48,.448],[.441,.566,.206],[.311,.719,.021],[.121,.815,-.128],[-.089,.818,-.206],[-.269,.789,-.328],[-.499,.761,-.359]];
 for(let j=1;j<stemPoints.length;j++){
  let [ax,ay,az]=stemPoints[j-1],[x,y,z]=stemPoints[j];
  rod(0x77a341,[ax,ay,Z+az],[x,y,Z+z],.011);
  if(j>=3&&j!==5){
   let u=x+.063,v=z+(j%2?-.176:.176);
   rod(0x649529,[x,y,Z+z],[u,y+.033,Z+v],.007);
   cilantro(u,y+.034,v,j*.853)
  }
 }
 cilantro(-.547,.766,-.379,2.43);
 // Fish sauce bowl with pickles and chilli.
 const bx=1.639,bz=Z-.359;
 lathe(ocean,[[.001,.011],[.194,.01],[.246,.117],[.336,.326],[.333,.352],[.294,.351],[.189,.121],[.001,.111]],bx,0,bz,44);
 lathe(0xf3f0dc,[[.002,.134],[.161,.131],[.219,.161],[.297,.349],[.325,.359],[.317,.36],[.204,.185],[.001,.131]],bx,0,bz,44);
 ring(0x29528b,bx,.359,bz,.323,.323,.011,p/2);
 for(let j=0;j<16;j++){
  let q=j*p/8;
  D(ocean,bx+.288*Math.cos(q),.327,bz+.288*Math.sin(q),.016,.023,.015)
 }
 put(cyl,0xb76722,bx,.218,bz,.262,.067,.262,0,0,0,glaze);
 for(let j=0;j<29;j++){
  let q=rand()*p*2,d=rand()*.217;
  if(j%3===0)put(orb,0xe1c68a,bx+d*Math.cos(q),.259,bz+d*Math.sin(q),.071,.016,.022,0,q,0,glaze);
  else put(tinyRing,0xcc3816,bx+d*Math.cos(q),.265,bz+d*Math.sin(q),.021,.018,.015,1.488,.177,q,glaze);
  D(0xffdb97,bx+.196*Math.cos(q),.259,bz+.196*Math.sin(q),.009,.005,.008)
 }
 // A tumbler of tea at the edge of the reference setting.
 const teaX=1.031,teaZ=Z-1.887;
 const cupGlass=new T.MeshStandardMaterial({color:0xe8fafa,roughness:.147,transparent:true,opacity:.206,side:T.DoubleSide,depthWrite:false});
 lathe(white,[[.005,.027],[.34,.027],[.375,.058],[.401,1.079],[.394,1.095],[.369,1.097],[.358,.116],[.003,.116]],teaX,0,teaZ,36,cupGlass);
 put(cyl,0xbc7821,teaX,.474,teaZ,.352,.784,.352,0,0,0,glaze);
 ring(0xd1c195,teaX,1.098,teaZ,.381,.381,.014,p*.5);
 ring(0xb98946,teaX,.087,teaZ,.344,.344,.024,p*.5);
 for(let j=0;j<5;j++){
  let a=p*.4*j;
  put(cube,0xf4db95,teaX+.188*Math.cos(a),.871,teaZ+.188*Math.sin(a),.157,.117,.151,.211,a,.226,glaze)
 }
 rod(0xdfc891,[teaX+.058,.893,teaZ+.017],[teaX+.369,1.456,teaZ-.103],.022);
 // Fork and spoon, laid alongside, not fixed service ware.
 for(let t of sides){
  let x=-.27,z=Z-1.578+t*.149;
  put(cube,0xa9aba7,x+.356,.056,z,.964,.043,.083,0,.01,.01,polished);
  put(orb,0xbbc2ba,x+.773,.06,z,.149,.027,.077,0,0,0,brass);
  if(t<0)put(orb,0xc6cac6,x-.327,.069,z,.254,.052,.154,0,0,-.064,polished);
  else{
   put(orb,0x979f9d,x-.22,.062,z,.146,.034,.111,0,0,0,brass);
   for(let j=0;j<4;j++)put(cube,0xb6b8b1,x-.426,.077,z-.089+j*.059,.273,.026,.026,0,0,-.133,polished)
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
  const food=camera.position.z< -38;
  levels[0].visible=!food;levels[1].visible=food
 };
 const shot=(time,position,target,title,caption,cut=false)=>({time,position,target,title,caption,cut});
 const shots=[
  shot(0,[-4.359,1.838,8.615],[.452,3.084,-.382],'Số 74 Nguyễn Văn Cừ','Mặt quán nằm dưới giàn dây leo. Từ phía đường nhìn vào, bạn có thể nhận ra tấm biển xanh chữ vàng.'),
  shot(3.648,[-.076,2.173,5.978],[0,4.127,.286],'Dòng chữ “Since 1989”','Mốc 1989 được ghi ngay dưới tên quán. Dòng địa chỉ ở góc trái tấm biển bắt đầu bằng số 74.'),
  shot(7.684,[1.481,1.543,3.482],[1.35,1.034,.486],'Quầy nướng trước cửa','Những miếng sườn cốt lết bản lớn được nướng trên than ngay trước quán.'),
  shot(10.821,[1.239,1.514,1.715],[1.696,1.014,.782],'Nhìn sát mặt vỉ','Giữa các thanh vỉ là lớp than. Mép miếng thịt có những mảng sém nâu đậm.'),
  shot(11.768,[.107,1.664,-9.173],[-.216,1.516,-2.471],'Từ trong quán nhìn ra','Dọc theo lối đi là bàn mặt sẫm và ghế tựa gỗ. Phía cửa có tủ nước màu đỏ.',true),
  shot(15.76,[-.026,1.476,-6.925],[-1.875,1.561,-3.425],'Một bên là những khung tranh','Các khung tranh treo phía trên dãy bàn. Bên kia lối đi đặt máy làm mát.'),
  shot(19.267,[-.286,1.492,-3.977],[-1.266,1.012,-2.804],'Bên bàn ăn','Một đĩa cơm sườn được dọn cùng chén nước mắm nhỏ. Cách xếp bàn và người ngồi ở đây chỉ là minh họa.'),
  shot(19.979,[-.419,2.634,Z+2.417],[.144,.233,Z-.136],'Phóng đại · Đĩa cơm sườn','Sườn nướng phủ phần lớn cơm tấm, phía trên có nhánh ngò rí. Đĩa hoa và cách bày được dựng theo ảnh món.',true),
  shot(23.708,[.534,1.714,Z+1.799],[.023,.514,Z+.047],'Hạt tấm và mỡ hành','Ở góc nghiêng, bạn có thể thấy phần cơm bên dưới miếng sườn và từng khoanh hành xanh.'),
  shot(27.601,[1.994,1.849,Z+.976],[1.011,.325,Z-.094],'Chén nước mắm','Chén nhỏ bên cạnh đĩa cơm có nước mắm, ớt và đồ chua.'),
  shot(31.67,[.576,3.947,Z+.569],[.184,.124,Z-.235],'Nhìn trọn phần ăn','Một cách bày cơm sườn trên bàn. Quán còn có bì, chả và trứng để ăn cùng.')
 ];
 const spots=[1,4,7,5,6].map(i=>{let {title,position,target,caption}=shots[i];return {title,position,target,caption}});
 spots[0].title='Biển quán và vỉ nướng';spots[0].position=[.127,1.856,5.677];spots[0].target=[0,2.964,.366];
 spots[2].position=[.096,3.355,Z+2.168];spots[2].target=[.207,.277,Z-.169];
 return {id:'comtam',title:'Cơm tấm Nguyễn Văn Cừ',subtitle:'74 Nguyễn Văn Cừ · Vỉ nướng, bàn ăn và đĩa cơm sườn',
  source:[
   {title:'Cơm tấm Nguyễn Văn Cừ · địa chỉ 74 và món ăn',url:'https://comtamnguyenvancu.com/'},
   {title:'MIA.vn · ảnh bảng hiệu, gian ăn, vỉ nướng và món, 9/8/2025',url:'https://mia.vn/cam-nang-du-lich/com-tam-nguyen-van-cu-19025'},
   {title:'VnExpress · sườn cốt lết, mỡ hành và nước mắm',url:'https://vnexpress.net/com-tam-hu-tieu-gia-cao-van-hut-khach-sai-gon-4478584.html'},
   {title:'Dân trí · ảnh vỉ sườn trước quán',url:'https://dantri.com.vn/du-lich/gia-160000-dongsuat-com-tam-o-quan-noi-tieng-tphcm-khach-my-khen-nuc-no-20230713110831519.htm'}
  ],
  note:'Mô phỏng quán ghi số 74 trên biển theo ảnh tư liệu. Nhà bên cạnh, vị trí vỉ, bàn ghế và khách được giản lược, không phải sơ đồ mặt bằng. Góc đĩa cơm được phóng đại, không biểu thị kích thước suất ăn hay thực đơn hiện tại.',
  scene,shots,spots,animate,spawn:{position:[-.506,1.754,6.338],target:[.279,2.808,.007]},bounds:{min:[-5.718,-56.682],max:[5.718,9.469]},
  allow(x,z){
   if(z< -38)return Math.abs(x)<3.206&&z>Z-3.46&&z<Z+3.681;
   if(z>3.006)return z<9.46&&Math.abs(x)<5.713;
   if(z>1.356)return Math.abs(x)<2.946;
   if(z>-.296)return x> -2.285&&x<.641;
   return x>-.686&&x<.681&&z>-11.349
  }
 };
}

