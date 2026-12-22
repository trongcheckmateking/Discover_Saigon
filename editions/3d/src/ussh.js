/* HCMUSSH • Đinh Tiên Hoàng, not the Linh Xuân campus.
   Street elevations interpreted from 2023/2026 photographs; the classroom is a
   separate study of a USSH fair brochure photo, not an identified room. */
export function build(api){
 const T=api.T,scene=new T.Scene(),p=Math.PI,V=(...q)=>new T.Vector3(...q);
 scene.background=new T.Color(0x92c5df);scene.fog=new T.Fog(0xd4d8de,55,142);
 let zone=0;
 const levels=[new T.Group(),new T.Group()];scene.add(...levels);
 levels[0].name='Mặt phố Đinh Tiên Hoàng';levels[1].name='Phòng học minh họa';
 levels[0].add(new T.HemisphereLight(0xfff5e7,0xc8bbae,1.77));
 const sun=new T.DirectionalLight(0xffefd2,1.92);sun.position.set(8,23,18);levels[0].add(sun);
 levels[1].add(new T.HemisphereLight(0xfffce9,0xe4d6c1,2.14));
 const classroomSun=new T.DirectionalLight(0xfff0d5,1.021);classroomSun.position.set(7,22,-18);levels[1].add(classroomSun);
 for(let z of [-76.211,-81.319]){
  let l=new T.PointLight(0xfffae7,13.23,8,2);l.position.set(0,2.98,z);levels[1].add(l)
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


 const sides=[-1,1],cream=0xf8dfaf,ochre=0xe2ae63,plaster=0xf9d696,white=0xf5eee2,
 bronze=0xb7876a,grey=0x827f80,light=0xa4a5a5,dark=0x373944,steel=0xa9acaa,stone=0x807b73,
 iron=0x5b626c,blue=0x184699,glass=0x476f6f,gold=0xe8c775;
 function panel(x,y,z,w,h,bg,lines,angle=0,symbol=false){
  if(typeof document==='undefined')return;
  let can=document.createElement('canvas');can.width=w>7?2048:1024;can.height=Math.max(128,Math.floor(can.width*h/w));let ctx=can.getContext('2d');
  const W=can.width,H=can.height;
  if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,W,H)}
  ctx.textAlign='center';ctx.textBaseline='middle';
  for(let [str,mid,sz,color,xc=.5,width=.96] of lines){
   ctx.font='bold '+Math.round(H*sz)+'px "Arial", "Liberation Sans", sans-serif';
   ctx.fillStyle='rgba(20,28,34,.45)';ctx.fillText(str,xc*W+2,mid*H+3,W*width);ctx.fillStyle=color;
   ctx.fillText(str,xc*W,mid*H,W*width)
  }
  if(symbol){
   for(let [r,c] of [[.296,'#16336e'],[.264,'#e8deb8'],[.239,'#c64329']]){
    ctx.beginPath();ctx.ellipse(W*.093,H*.426,r*H*1.196,r*H*.85,0,0,2*p);ctx.fillStyle=c;ctx.fill()
   }
   ctx.fillStyle='#ffe082';ctx.font='bold '+Math.round(H*.11)+'px Arial, sans-serif';ctx.fillText('USSH',W*.093,H*.435,H*.492)
  }
  let map=new T.CanvasTexture(can);map.colorSpace=T.SRGBColorSpace;map.anisotropy=6;
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:!bg,alphaTest:.025,toneMapped:false}));
  mesh.position.set(x,y,z);mesh.rotation.y=angle;levels[zone].add(mesh)
 }
 // Pavement and the street running in front of the campus.
 B(0x9d988e,0,-.35,0,240,.608,172);B(0x636369,14,-.08,13.76,229,.148,20.189);
 B(0x616366,78,-.083,-16,26,.142,88);
 B(0xb3a99a,22,.03,-.49,98,.127,8.164);
 for(let j=-10;j<=26;j++){
  B(0xbeb6a8,2.89*j,.071,3.505,2.866,.18,.27);
  if(j<21)for(let a of [8.96,18.84])B(0xdbd7cc,3.72*j,.011,a,1.89,.016,.119)
 }
 for(let j=-15;j<24;j++){
  B(0xdcb764,j*3.41,.006,13.779,1.742,.014,.102);
  if(j<=15){C(dark,j*3.41,.414,13.73,.046,.845);
   for(let y of [.28,.624])B(0xb29056,j*3.41+1.691,y,13.73,3.42,.035,.046)}
 }
 for(let j=0;j<17;j++)B(0xd3d1c7,61.635,.01,4.119+1.182*j,4.671,.014,.528);
 for(let j=-8;j<25;j++)for(let k=0;k<10;k++)B([0xb8afa3,0xc4baae,0xbbafa3][Math.floor(rand()*3)],j*1.516,.101,2.661-1.217*k,1.493,.035,1.187);
 // Block D: dark modular lower cladding, pale open corridors and glazed spine.
 const A=11.625,front=-10.444;
 B(0x64646a,A,11.477,front-7.34,50.617,12.093,14.624);
 B(0x514f4f,-8.585,2.75,front-7.34,10.205,5.543,14.624);
 B(0x514f4f,20.259,2.75,front-7.34,33.336,5.543,14.624);
 for(let k=0;k<4;k++){
  B(0x9a9790,0,5.248,front-3.264*k,7.146,.389,.309);
  B(0xd7d4c2,0,5.004,front-3.264*k,1.942,.114,.336);
  for(let s of sides)B(0x757371,s*3.499,2.648,front-3.264*k,.363,5.246,.457)
 }
 B(0xdfc698,A,23.546,front-7.565,50.56,12.153,14.572);
 B(0x666769,A,29.378,front-7.866,49.634,1.458,14.594);
 B(white,A,30.274,front-6.308,51.885,.414,17.229);
 B(0xbaa58e,A,29.993,front+.524,51.584,.197,3.239);
 B(0xb8a283,A,29.003,front-.052,50.812,.158,.611);
 B(0xcb9852,A,17.522,front+.191,51.032,.279,.648);
 function windowPane(x,y,w,h,z=front+.168){
  B(dark,x,y,z,w+.132,h+.166,.119);B(glass,x,y,z+.077,w,h,.093);
  B(0x8bb0a0,x,y-h*.162,z+.129,w-.069,h*.404,.026);
  B(0x83a698,x,y,z+.148,.061,h,.046);
  for(let j=0;j<Math.floor(h/1.61);j++)B(0x617e79,x,y+h*.5-(j+1)*1.412,z+.169,w,.049,.063)
 }
 for(let s of sides){
  for(let j=0;j<18;j++)for(let k=0;k<18;k++){
   const x=A+s*(4.735+1.154*j),y=.491+k*.943;
   if(k<6&&Math.abs(x)<3.724)continue;
   let c=[0x8e8b8b,0x939190,0x96928f,0x908d8c][Math.floor(rand()*4)];
   if(k%6===3&&j%5===1)c=0x7a7779;
   B(c,x,y,front+.052,1.137,.933,.171)
  }
  for(let i=0;i<4;i++){
   let x=A+s*(6.65+4.61*i);
   if(i<2){windowPane(x,15.39,1.47,1.456);windowPane(x,9.23,1.458,2.841)}
   else windowPane(x,10.72,1.531,5.906);
   for(let j=0;j<3;j++){
    let y=18.322+j*3.63;
    B(0x564f4c,x,y,front-.079,3.605,1.748,.245);
    B(0x9e8c78,x,y+.213,front+.003,3.513,.961,.105);
    for(let q of sides)B(0x61554a,x+q*.762,y-.445,front+.084,.993,.678,.094);
    B(white,x,y-.82,front+.173,3.823,.119,.399);
    B(0xe7cfaa,x,y+.949,front+.10,3.95,.296,.281);
    for(let q of sides)B(cream,x+q*2.051,y+.187,front+.155,.512,2.21,.383);
    B(cream,x,y+1.783,front+.062,4.637,1.851,.089);
    if(j<2&&i%2===0){
     B(0x8c8379,x-.852,y+.466,front+.235,.73,.43,.212);
     put(cyl,0x625f5a,x-.933,y+.468,front+.356,.157,.066,.157,p*.5)
    }
   }
  }
  for(let k=1;k<6;k++)B(0x686569,A+s*12.41,3.01*k,front+.148,16.126,.053,.035);
  for(let i=0;i<2;i++)B(0x6f6d6a,A+s*(7.053+5.75*i),8.052,front+.149,.052,12.243,.035);
  B(cream,A+s*24.201,23.266,front+.067,2.221,11.172,.401)
 }
 for(let i=-1;i<=1;i++){
  let x=A+2.855*i;
  for(let j=0;j<14;j++){
   let y=3.61+j*1.879;
   B([0x517d67,0x637e67,0x60856d,0x568776][(j+i+4)%4],x,y,front+.242,2.707,1.849,.217);
   B(0x7d9d86,x,y,front+.381,.045,1.837,.063);
   if(j%2===0){
    let offset=i===0?.078:i*.451;
    for(let s of sides){
     B(0xabc3a8,x+offset+s*.261,y-.311,front+.41,.046,.664,.067);
     B(0xabc3a8,x+offset,y-.311+s*.312,front+.41,.541,.044,.055)
    }
   }
  }
 }
 for(let i of [-1.5,-.5,.5,1.5])B(cream,A+i*2.855,21.51,front+.424,.226,16.663,.285);
 // Entry portal in reddish stone, brushed steel canopy and recessed doors.
 B(0x263432,A,6.36,front+.51,9.541,12.631,.268);
 for(let k=-3;k<=3;k++)B(0x3f6962,A+k*1.128,7.534,front+.768,1.092,8.199,.137);
 for(let k=1;k<=7;k++)B(0x9ca59b,A,1.425*k,front+.868,8.734,.054,.135);
 for(let s of sides){
  for(let j=0;j<10;j++)B(j%2?0xaa7867:0xb57d69,A+s*4.537,.671+j*1.341,front+.735,1.208,1.332,1.106);
  B(0x5c514c,A+s*3.955,6.046,front+.874,.194,12.092,.414);
  for(let i=0;i<2;i++){
   let x=A+s*(.809+1.622*i);
   B(0x263c3e,x,2.267,front+1.027,1.573,4.032,.151);
   B(0x899593,x+.741,2.266,front+1.124,.054,4.011,.043);
   B(steel,x-.646,1.761,front+1.158,.056,.856,.106)
  }
 }
 for(let j=-3;j<=3;j++)B(0xb37e6e,A+j*1.137,12.783,front+.735,1.121,1.188,1.127);
 B(steel,A,7.522,front+2.553,10.372,.486,4.173);
 B(0x66696b,A,7.26,front+2.548,10.219,.099,4.042);
 put(cyl,0xa4abaa,A,7.494,front+4.614,.243,10.477,.243,0,0,p*.5);
 for(let j=-1;j<2;j++){
  rod(steel,[A+j*2.292,8.559,front+.955],[A+j*2.292,7.764,front+4.436],.051);
  B(white,A+j*2.292,8.502,front+.955,.608,.564,.071);
  B(0xcccfbf,A+j*2.292,7.202,front+1.741,.523,.046,.315)
 }
 for(let s of sides){
  let x=A+s*9.606;
  B(steel,x,5.654,front+1.808,10.994,.303,3.138);
  put(cyl,0x9d9da2,x,5.631,front+3.372,.153,11.032,.153,0,0,p*.5);
  if(s>0)B(0x343638,x,2.766,front+.439,9.877,5.351,.267);
  for(let j=-2;j<=2;j++){
   if(s<0&&j<1)continue;
   B(0x68696a,x+j*2.242,2.748,front+.714,.235,5.487,.451);
   B(0x4b5350,x+j*2.242-.795,2.76,front+.607,1.247,5.242,.146)
  }
 }
 for(let j=0;j<3;j++)B(0xb4a99a,A,.191+.061*j,-7.412-.274*j,9.898,.155+j*.129,2.357);
 panel(28.522,16.373,front+.627,14.492,1.042,null,[['TRƯỜNG ĐẠI HỌC KHOA HỌC XÃ HỘI VÀ NHÂN VĂN',.513,.663,'#f7cf6f']]);
 for(let j=0;j<6;j++)for(let i=0;i<2;i++){
  let x=A+25.344,z=-14.367-5.618*i,y=6.195+4.106*j;
  for(let k=-2;k<=2;k++)B(0x4f6163,x,y,z+k*.707,.153,.61,.513)
 }
 // Tall pale neighbour west of the campus.
 B(0xb1bcc6,-23.215,17.21,-17.855,17.741,34.428,17.725);
 for(let j=0;j<9;j++){
  let y=2.34+3.609*j;
  for(let i=0;i<3;i++)B(0x456172,-28.67+i*4.623,y,-8.913,2.443,1.793,.215);
  B(0x3a505a,-16.953,y,-8.752,4.435,3.41,.453)
 }
 B(0x71909f,-26.025,34.417,-15.78,7.211,4.649,6.474);C(0x858c90,-26.11,36.648,-15.741,5.842,.232);
 // Gate 12 • stepped yellow piers, inset white plaques, silver ironwork.
 const gate=0;
 function post(x,main=false){
  let z=.019;
  B(ochre,x,1.806,z,.793,3.477,.86);B(0xdda353,x,.525,z,.887,.871,.981);
  B(0xf0be70,x,2.01,.471,.619,2.124,.111);B(white,x,2.006,.535,.437,1.884,.074);
  for(let s of sides){
   B(white,x,2.007+s*.929,.539,.307,.302,.061,0,0,p/4);
   B(cream,x,2.028,.468+s*.073,.667,.079,.063)
  }
  for(const [y,w,c] of [[.943,.839,ochre],[3.099,.924,cream],[3.228,.999,ochre],[3.405,1.103,white],[3.587,1.184,plaster]])
   B(c,x,y,z,w,.129,w);
  if(main)B(plaster,x,3.904,z,.935,.716,.918);
 }
 function lid(x,y,w,d){
  for(let i=0;i<5;i++)B([0xd9944b,0xf2ba70,0xe6b675,white,plaster][i],x,y+i*.147,0,w+i*.113,.149,d+.123*i);
 }
 for(let s of sides){
  post(s*3.179,true);post(s*5.491);
  lid(s*4.339,3.658,2.927,1.358)
 }
 lid(0,4.345,7.439,1.986);
 for(let k=-2;k<=2;k++)B(steel,k*1.608,5.202,.219,.054,.604,.071);
 B(blue,0,6.262,.114,7.498,1.754,.166);
 panel(0,6.262,.206,7.514,1.754,'#1e4695',[
  ['ĐẠI HỌC QUỐC GIA THÀNH PHỐ HỒ CHÍ MINH',.102,.101,'#e9c880',.573,.736],
  ['VIET NAM NATIONAL UNIVERSITY HO CHI MINH CITY',.22,.063,'#e7cf91',.573,.721],
  ['TRƯỜNG ĐẠI HỌC KHOA HỌC XÃ HỘI VÀ NHÂN VĂN',.461,.213,'#f7ce74',.572,.801],
  ['UNIVERSITY OF SOCIAL SCIENCES AND HUMANITIES',.68,.102,'#ebcd88',.572,.787],
  ['10–12 ĐINH TIÊN HOÀNG',.9,.079,'#ecd38e',.21,.355]
 ],0,true);
 const spike=new T.CylinderGeometry(.001,1,1,5),link=new T.TorusGeometry(1,.104,4,11);
 function rail(x,z,len,floor=.206,tall=2.18,rot=0){
  let n=Math.ceil(len/.197),co=Math.cos(rot),si=Math.sin(rot);
  const pos=(u,y)=>[x+co*u,y,z-si*u];
  for(let j=0;j<n;j++){
   let u=((j+.5)/n-.5)*len;
   B(steel,...pos(u,floor+tall/2),.031,tall,.038,0,rot);
   put(spike,steel,...pos(u,floor+tall+.076),.047,.159,.047,0,rot);
   if(j<n-1)put(link,steel,...pos(u+len/(2*n),floor+tall-.311),.094,.134,.091,0,rot)
  }
  for(let j of [.05,.19,.755,.922])B(steel,...pos(0,floor+tall*j),len,.044,.061,0,rot);
 }
 for(let s of sides){rail(4.351*s,.039,1.661,.226,2.845);rail(2.804*s,-1.276,2.542,.246,2.785,p*.5)}
 B(ochre,-6.982,1.852,.092,3.031,3.549,1.892);
 lid(-6.845,3.606,3.651,2.268);
 B(cream,-6.644,2.131,1.055,1.322,1.811,.176);B(0x9c9c96,-6.641,2.017,1.157,1.159,1.559,.098);
 B(0x726e6a,-6.408,2.028,1.225,.493,1.441,.093);
 for(let j=0;j<8;j++)B(steel,-6.421,1.485+j*.146,1.284,.445,.066,.106);
 B(cream,-6.844,.931,1.016,3.152,.126,.242);
 B(0xbbb6a6,-11.827,1.945,-.93,6.557,3.909,3.515);B(0x577e86,-11.823,1.444,.876,6.321,2.55,.173);
 for(let j=0;j<5;j++)B(steel,-14.848+1.499*j,1.449,1.012,.093,2.617,.089);
 panel(-11.834,3.429,1.011,6.338,1.493,'#184884',[
  ['TRUNG TÂM',.236,.115,'#fcf5d0'],['TƯ VẤN TUYỂN SINH VÀ HỖ TRỢ NGƯỜI HỌC',.544,.141,'#f6f4e7'],['Center for Admission Counselling and Student Support',.786,.081,'#f5f3dc']
 ]);
 for(let j=0;j<7;j++){
  let x=5.981+j*4.283;
  B(plaster,x+2.011,.467,.009,4.314,.813,.424);
  rail(x+2.019,.019,4.101,.851,1.814);
  B(ochre,x+4.053,1.44,.009,.32,2.744,.48);B(white,x+4.057,2.851,.014,.439,.115,.57)
 }

 for(let x of [5.812,17.471,21.319,25.173]){
  put(cone,0x996d58,x,.549,-5.989,.565,.818,.565,p);
  C(0xae8366,x,.937,-5.989,.61,.084);
  for(let j=0;j<7;j++){
   let q=j*p/3.5;
   D([0x4d7944,0x365937,0x68934a][j%3],x+.26*Math.sin(q),1.24,-5.989+.26*Math.cos(q),.313,.553,.297,.577*Math.cos(q),0,-.577*Math.sin(q))
  }
 }
 // Three flagpoles just behind the forecourt fence. Draft an original waving field.
 for(let j=-1;j<=1;j++){
  const x=11.651+j*.954;
  C(0x8e908f,x,.662,-4.883,.109,1.194);
  C(0xcdcdca,x,6.499,-4.883,.052,12.799);S(steel,x,12.93,-4.883,.093,.093,.093)
 }
 const flagGeo=new T.PlaneGeometry(2.481,1.654,24,14);
 const flagCanvas=typeof document!=='undefined'?document.createElement('canvas'):null;
 let flagMat;
 if(flagCanvas){
  flagCanvas.width=384;flagCanvas.height=256;
  const ctx=flagCanvas.getContext('2d');ctx.fillStyle='#d51721';ctx.fillRect(0,0,384,256);ctx.fillStyle='#ffdb18';
  ctx.beginPath();
  for(let j=0;j<10;j++){
   let q=-p/2+j*p/5,r=j%2?29.34:76.8;ctx.lineTo(192+r*Math.cos(q),128+r*Math.sin(q))
  }
  ctx.closePath();ctx.fill();let map=new T.CanvasTexture(flagCanvas);map.colorSpace=T.SRGBColorSpace;
  flagMat=new T.MeshBasicMaterial({map,side:T.DoubleSide,toneMapped:false})
 }else flagMat=new T.MeshBasicMaterial({color:0xd51721,side:T.DoubleSide});
 let flag=new T.Mesh(flagGeo,flagMat);flag.position.set(10.400,11.786,-4.833);levels[0].add(flag);
 const attr=flagGeo.attributes.position,rest=attr.array.slice();
 function wave(t){
  for(let j=0;j<attr.count;j++){
   let u=.5-rest[3*j]/2.481,a=t*2.48-8.82*u;
   attr.setXYZ(j,rest[3*j]+u*(.225+.136*Math.sin(a*.42)),rest[3*j+1]-u*(.552+.126*Math.cos(a*.41)),u*(.33*Math.sin(a)+.113*Math.sin(a*1.753+rest[3*j+1])))
  }
  attr.needsUpdate=true
 }
 wave(0);
 // Looking toward Lê Duẩn: twin-storey historic K wing. The short elevation
 // has five close arches between a separate rounded opening at either end.
 const kx=53.652,kz=2.918,kw=18.114,kd=35.579;
 B(plaster,kx,5.186,kz-kd/2,kw,10.318,kd);
 function facade(x,z,ang,len,us){
  let co=Math.cos(ang),si=Math.sin(ang);
  let P=(u,v,q)=>[x+co*u+si*q,v,z-si*u+co*q];
  const bar=(c,u,v,q,w,h,d)=>B(c,...P(u,v,q),w,h,d,0,ang);
  for(let j=0;j<10;j++)bar(0xc89e6e,0,.49+.468*j,.041,len,.027,.089);
  for(let y of [.196,.858,4.768,5.021,9.605,9.848,10.149]){
   bar(y>4.6?white:0xe7bd8a,0,y,.111,len+.323,.159,.347)
  }
  for(let u of us){
   for(let k=0;k<2;k++){
    let b=k===0?1.074:5.739,h=k===0?2.073:2.164,r=.799;
    bar(0x675f52,u,b+h/2,.119,1.63,h,.092);
    arc(0x655a4d,...P(u,b+h,.066),r,r,r,.109,ang);
    bar(0xa9a896,u,b+.617,.183,1.504,1.171,.074);
    for(let s of sides)bar(k===0?0xe1b57d:white,u+s*.873,b+h/2,.195,.131,h,.212);
    bar(white,u,b+h*.5,.256,.059,h,.072);bar(cream,u,b+h,.232,1.628,.068,.064);
    bar(white,u,b+h+r*.456,.233,.058,r*.92,.088);
    arc(k===0?0xe3b57a:white,...P(u,b+h,.116),r+.151,r+.158,.113,.159,ang);
    bar(k===0?cream:white,u,b,.195,1.806,.117,.255);
    if(k===0)bar(0xc2986a,u,4.044,.196,.273,.224,.22)
   }
  }
  const n=Math.floor(len/.443);
  for(let j=0;j<n;j++){
   let u=(j-(n-1)*.5)*.439;
   bar(0x968e76,u,10.438,.083,.292,.276,.071);
   for(let s of sides)B(white,...P(u,10.445,.151),.032,.41,.059,0,ang,p*.25*s)
  }
  bar(cream,0,10.711,.09,len+.22,.166,.302);
  for(let s of sides)for(let u of [len/2-.188,len/2-2.702])bar(cream,u*s,7.377,.106,.174,4.384,.213);
  for(let j=0;j<us.length;j+=3){
   let u=us[j];bar(0xa4a093,u,5.624,.363,.834,.541,.59);
   put(cyl,0x5e615b,...P(u-.073,5.624,.676),.211,.047,.211,p/2,ang);
   for(let q=0;q<4;q++)bar(0x9b9e9b,u-.071,5.501+q*.078,.707,.386,.019,.044)
  }
 }
 facade(kx,kz,0,kw,[-7.496,-4.168,-2.084,0,2.084,4.168,7.496]);
 facade(kx+kw*.5,kz-kd*.5,p*.5,kd,Array.from({length:14},(_,i)=>(i-6.5)*2.431));
 facade(kx-kw*.5,kz-kd*.5,-p*.5,kd,Array.from({length:14},(_,i)=>(i-6.5)*2.431));
 // The notices between the arches are schematic, not live admissions notices.
 for(let j=0;j<3;j++){
  let x=kx+(j-1)*3.438;
  B(0xe7e9e9,x,2.256,kz+.406,3.42,2.109,.08);B(blue,x,1.288,kz+.482,3.381,.147,.046);
  for(let i=0;i<6;i++)B(i===0?0x4675ae:0xa1abab,x,3.044-i*.26,kz+.475,2.965-.116*(i%3),i===0?.086:.047,.042)
 }
 for(let s of sides){
  let x=kx+s*7.494;
  B(0xf7f0e7,x,2.774,kz+.422,2.211,3.274,.115);
  for(let i=0;i<10;i++)B(i%3?0x9eabb1:0x65a4c1,x,4.112-.286*i,kz+.503,1.864-.119*(i%2),.052,.044)
 }
 // Gate 10, the narrow space between D and K.
 for(let s of sides){
  let x=39.836+s*4.352;
  B(ochre,x,1.798,0,.656,3.564,.655);B(white,x,3.57,0,.79,.216,.794);
  rail(x-.698*s,-.048,.827,.28,2.462)
 }
 B(0xb39777,39.823,3.472,-1.346,8.44,.137,2.767);
 B(blue,39.823,3.767,.146,3.674,.672,.103);
 panel(39.823,3.767,.211,3.671,.663,'#174880',[['10 ĐINH TIÊN HOÀNG',.506,.357,'#fff7d6']]);
 for(let j=-3;j<5;j++){
  let x=14.289*j,z=-46.915,h=15.397+rand()*7.293;
  B(j%2?0xc9b99d:0xc1bfb4,x,h/2,z,14.17,h,14.49);
  for(let q=0;q<Math.floor(h/3.73);q++)B(0x677879,x,2.177+3.73*q,z+7.302,11.852,1.847,.191)
 }
 // Street trees in front of the stone elevation, lamp standards and traffic.
 const trunk=0x625443;
 function tree(x,z,h,s){
  const a=[x,.102,z],b=[x+s*.386,h*.304,z-.04],c=[x-s*.318,h*.596,z+.035];
  rod(trunk,a,b,.251);rod(trunk,b,c,.214);
  put(cyl,0x8f8879,x,.129,z,1.206,.016,.831);
  for(let j=0;j<8;j++){
   let q=j*2.409,dx=x+Math.cos(q)*2.017,dz=z+Math.sin(q)*1.926,y=h*.732+rand()*2.016;
   let target=[dx,y,dz];
   rod(trunk,c,target,.113);
   for(let k=0;k<3;k++){
    let xx=dx+rand()*3.387-1.687,zz=dz+rand()*3.386-1.679,yy=y+.41+rand()*1.709;
    rod(trunk,target,[xx,yy,zz],.055);
    D([0x426345,0x58804a,0x6a9558,0x426940,0x52784e][(j+k)%5],xx,yy,zz,1.813,1.271,1.662)
   }
  }
 }
 for(let [x,z,h] of [[-10.133,2.106,8.699],[21.22,2.217,11.712],[34.58,2.15,9.059],[65.306,-5.062,12.23],[66.673,-18.052,13.065],[66.651,-32.35,12.984],[-26.361,2.146,11.881],[-37.082,1.231,11.723],[-4.886,-6.901,5.993]])tree(x,z,h,Math.sign(x));
 for(let x of [-13.442,18.521,33.889]){
  const z=3.097;C(iron,x,4.137,z,.073,8.229);
  rod(iron,[x,8.148,z],[x,8.858,z+1.126],.067);
  rod(iron,[x,8.858,z+1.126],[x,8.992,z+2.219],.065);
  B(iron,x,8.998,z+2.439,.339,.157,.822);
  B(0xeae1ca,x,8.909,z+2.441,.321,.058,.754)
 }
 for(let j=0;j<11;j++){
  let x=-44.611+j*10.431,z=43.914,h=11.233+7.023*rand();
  B(j%2?0xc2baaa:0xdfd2b9,x,h/2,z,10.319,h,13.264);
  for(let k=0;k<Math.floor(h/3.327);k++)B(0x626e7a,x,2.328+k*3.329,z-6.661,9.084,1.352,.155);
  if(j%2===0)tree(x,34.266,9.651,1)
 }
 function person(x,z,y,dir,helmet=false){
  let shirt=[0xf3efdb,0xa75039,0x5b7f96,0x7f9675,0x6a7597,0x435c71][Math.floor(rand()*6)],skin=rand()>.5?0xc58656:0xab6e4d;
  for(let s of sides){
   rod(0x29313e,[x+.054*s,y+.875,z+.098*s],[x+dir*(helmet?.266:.184*s),y+.489,z+.107*s],.095);
   rod(0x303544,[x+dir*(helmet?.266:.184*s),y+.489,z+.107*s],[x+dir*(helmet?.24:.248*s),y+(helmet?.284:.058),z+.107*s],.081);
   D(0x464342,x+dir*(helmet?.266:.301*s),y+(helmet?.29:.085),z+.107*s,.157,.085,.091);
   rod(shirt,[x,y+1.325,z+.183*s],[x+dir*(helmet?.234:.018),y+1.09,z+.248*s],.073);
   rod(skin,[x+dir*(helmet?.234:.018),y+1.09,z+.248*s],[x+dir*(helmet?.453:.107*s),y+(helmet?1.123:.857),z+.216*s],.059)
  }
  D(shirt,x,y+1.138,z,.174,.347,.244);
  D(0x302d30,x-.17*dir,y+1.148,z,.114,.269,.19);
  D(skin,x,y+1.596,z,.144,.194,.144);D(helmet?0x2c495e:0x392e28,x-.016*dir,y+1.681,z,.17,.138,.164);
  put(cyl,0x807c72,x-.19,.13,z,.453,.017,.33)
 }
 const tire=new T.TorusGeometry(1,.182,5,16);
 function scooter(x,z,dir,colour){
  for(let s of sides){
   let X=x+dir*(.102+.581*s);
   put(tire,0x24252a,X,.293,z,.238,.238,.228);
   put(cyl,0x777e83,X,.293,z,.17,.108,.17,p*.5);
   rod(iron,[X,.29,z],[x+dir*.399,.718,z],.042)
  }
  D(colour,x-.173*dir,.542,z,.522,.203,.219);D(0x2f3033,x-.138*dir,.737,z,.432,.078,.222);
  D(colour,x+.531*dir,.68,z,.133,.392,.217,0,0,.313*dir);
  D(0xffedc7,x+.658*dir,.932,z,.093,.063,.132);
  rod(iron,[x+.471*dir,1.071,z-.256],[x+.471*dir,1.071,z+.256],.023);
  person(x,z,-.047,dir,true)
 }
 for(let [x,z,dir] of [[-6.392,1.951,1],[-5.435,2.113,-1],[4.491,2.226,1],[13.313,1.669,-1],[15.149,1.822,1],[7.620,-3.413,1],[43.928,2.693,-1],[45.798,3.005,1]])person(x,z,.119,dir);
 for(let [x,z,dir,col] of [[-9.491,6.345,-1,0x7b3f4a],[13.692,5.889,-1,0x264957],[33.829,7.633,-1,0xcdc3ae],[47.83,5.458,-1,0xb85147],[-16.476,18.164,1,0x254d62],[26.829,17.963,1,0xcdc3ac],[25.163,19.299,1,0x655b64],[41.611,18.703,1,0x673737]])scooter(x,z,dir,col);
 // Distant recognizable blue city bus with neutral livery.
 let busX=-25.61,busZ=6.924;
 B(0x2778b4,busX,1.693,busZ,10.576,2.523,2.424);
 B(0xd3d4cc,busX,3.012,busZ,10.489,.193,2.467);
 for(let s of sides){
  for(let j=0;j<7;j++)B(0x344c56,busX-4.289+1.403*j,2.148,busZ+s*1.222,1.307,1.092,.056);
  B(0x44728c,busX+s*5.295,2.147,busZ,.039,1.365,2.271);
  for(let k of sides){
   put(cyl,0x282d31,busX+3.46*k,.472,busZ+s*1.153,.461,.267,.461,p/2);
   put(cyl,0x969697,busX+3.46*k,.472,busZ+s*1.305,.237,.085,.237,p/2)
  }
 }

 for(let j=0;j<7;j++){
  let x=-41.132-j*10.112,h=10.36+rand()*14.36;
  B(j%2===0?0xc6c1b0:0xabb6b6,x,h*.5,-11.613,10.086,h,20.019);
  for(let k=0;k<Math.floor(h/3.412);k++)B(0x6c7c7a,x,2.37+k*3.412,-1.551,9.005,1.652,.197);
  for(let i=0;i<3;i++)D(0x50784e,x+i*2.053,6.62+rand()*3.48,2.022,2.186,2.36,2.247);
  C(trunk,x+1.962,3.516,2.008,.204,7.056)
 }
 for(let j=0;j<6;j++){
  let z=7.202+j*5.231;
  B(0xa7b3b0,-90.217,9.723,z,11.318,19.465,5.65);
  D(0x739364,-79.833,5.462,z,5.351,5.588,5.751)
 }
 for(let j=0;j<4;j++){
  let x=-11.384+j*7.1;
  C(trunk,x,3.84,-32.371,.23,7.682);D(0x487854,x,6.729,-32.374,4.159,3.573,4.434)
 }
 // Photo study of the teaching room (USSH Career Fair 2023, p.23, right).
 zone=1;
 const chalk=0xece5c9,alum=0x9ba3a4,edge=0x656868,seat=0x263035,dec=0xe6dfc8;
 const fz=-79.043;
 B(0x8f8b80,0,-.13,fz,9.813,.243,13.734);
 for(let i=-7;i<=7;i++)for(let j=-10;j<=10;j++)B([0xded8c5,0xd3cfbf,0xdad6c4][Math.floor(rand()*3)],.641*i,.001,fz+j*.641,.634,.023,.635);
 B(chalk,0,1.981,fz-6.513,9.86,4.029,.258);B(chalk,0,1.981,fz+6.514,9.86,4.029,.24);B(white,0,4.008,fz,9.86,.202,13.124);
 for(let s of sides){
  B(dec,s*4.768,1.977,fz,.19,3.985,12.968);
  B(0xb7afa2,s*4.61,.155,fz,.105,.296,12.968);
  B(0xccc4ad,s*4.557,3.541,fz,.267,.087,12.888);
  B(iron,s*4.49,3.273,fz,.143,.082,12.901);
  for(let i=0;i<4;i++){
   let z=fz-4.365+2.891*i;
   B(white,s*2.791,3.789,z,1.719,.159,.317);
   for(let k of sides)put(cube,0xfffdee,s*2.788,3.684,z+k*.1,1.63,.059,.061,0,0,0,emit);
   B(0xd6cfb9,s*4.623,1.968,z,.106,.253,.151);
   B(0x9e9a8c,s*4.553,1.992,z,.048,.059,.041)
  }
 }
 for(let j=-1;j<=1;j++){
  let x=j*3.138;
  B(0x444d50,x,1.648,fz-6.335,2.686,3.062,.124);
  B(0x819594,x,2.16,fz-6.249,2.571,1.842,.097);
  put(cube,0xcce0e3,x,2.158,fz-6.173,2.484,1.706,.059,0,0,0,emit);
  for(let i=0;i<8;i++)B(0x3a4347,x,1.377+.229*i,fz-6.082,2.641,.045,.058);
  for(let k of sides){
   B(0x54585a,x+k*.627,1.615,fz-6.041,.061,2.829,.058);
   B(0x353e40,x+k*.627,.668,fz-6.142,1.173,1.071,.074);
   B(steel,x+k*.142,.799,fz-6.065,.048,.307,.094)
  }
  B(0x2f393e,x,1.59,fz-6.057,.074,2.871,.061)
 }
 for(let s of sides){
  let x=1.531*s;
  B(white,x,3.43,fz-5.991,1.279,.391,.404);
  B(0x515759,x,3.328,fz-5.791,1.125,.077,.065);
  B(0xcac8bc,x,3.283,fz-5.722,1.148,.049,.075);
  B(0xe1dece,x,3.661,fz-6.026,1.281,.049,.299)
 }
 for(let j of [-1,1]){
  let z=fz+j*2.865;
  C(0xc8c5b6,0,3.639,z,.032,.51);C(0xccc7b8,0,3.413,z,.153,.156);
  for(let i=0;i<3;i++){
   let q=2*p*i/3+.435;
   B(0xe2dfd2,.542*Math.cos(q),3.388,z-.542*Math.sin(q),.899,.045,.132,.081,q)
  }
  B(0xe8e2cd,0,3.817,z+.84,9.321,.221,.326)
 }
 B(0xb8b09c,0,1.926,fz+6.37,4.434,1.694,.117);B(0xcdd6ce,0,1.927,fz+6.283,4.303,1.593,.065);
 B(0xb5aea0,0,1.083,fz+6.211,4.441,.065,.18);
 for(let j=0;j<7;j++)for(let i of [-4,-3,-2,-1,1,2,3,4]){
  let x=Math.sign(i)*(.923+(Math.abs(i)-1)*.91),z=fz-4.182+j*1.311;
  B(0x8a918f,x,.741,z,.84,.053,.517);B(0xd9d6c7,x,.777,z,.838,.039,.515);
  B(0xbac0b6,x,.549,z+.183,.809,.361,.056);
  B(0x828e8b,x,.432,z-.159,.809,.035,.043);
  for(let t of sides){
   B(alum,x+t*.378,.376,z,.05,.719,.045);
   B(edge,x+t*.378,.057,z,.054,.073,.533);
   for(let u of sides)B(0x4d5252,x+t*.378,.041,z+u*.211,.077,.048,.108)
  }
  let Z=z-.392;
  B(seat,x,.437,Z,.469,.069,.427);B(0x325a89,x,.482,Z,.445,.039,.387);
  for(let k=-2;k<=2;k++)B(seat,x,.762+.085*k,Z-.189-.007*k,.469,.045,.063,-.073);
  for(let k=-2;k<=2;k++)B(seat,x+.078*k,.757,Z-.192,.039,.45,.058,-.073);
  for(let s of sides)B(seat,x+.214*s,.762,Z-.19,.053,.454,.058,-.073);
  B(seat,x,.548,Z-.174,.469,.129,.058,-.073);
  B(0x1e2529,x,.995,Z-.205,.437,.052,.087,-.073);
  for(let t of sides){
   B(edge,x+t*.188,.248,Z-.163,.031,.452,.031,-.081);
   B(edge,x+t*.188,.248,Z+.164,.031,.452,.031,.081)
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
  const inside=camera.position.z< -64;
  levels[0].visible=!inside;levels[1].visible=inside
 };
 const shot=(time,position,target,title,caption,cut=false)=>({time,position,target,title,caption,cut});
 const shots=[
  shot(0,[69.781,2.491,20.918],[42.167,7.169,-1.765],'Góc Lê Duẩn và Đinh Tiên Hoàng','Dãy nhà K màu vàng nằm ngay góc phố. Phía sau những ô cửa vòm là một phần kiến trúc cũ còn lại của khu thành xưa.'),
  shot(4.817,[51.993,3.901,17.482],[51.387,5.376,1.551],'Hai tầng cửa vòm','Năm ô cửa nằm sát nhau ở chính giữa. Hai đầu hồi tách ra thành hai ô lớn hơn, phía trên có dải trang trí đục lỗ.'),
  shot(9.652,[32.147,5.217,25.791],[21.314,10.433,-9.257],'Khối nhà D','Qua cổng số 10 là mặt đứng khác hẳn nhà K: tầng dưới ốp đá xám, phía trên là ba dãy hành lang màu kem.'),
  shot(14.268,[8.716,7.334,22.68],[10.968,12.602,-8.884],'Trục kính xanh','Những dải kính đứng chạy lên từ khung sảnh màu nâu đỏ. Sảnh D từng là nơi tổ chức triển lãm “Kết nối xanh”.'),
  shot(18.903,[-1.407,2.147,11.681],[.117,4.188,.36],'Cổng số 12','Biển xanh nằm trên hàng trụ vàng. Nhìn qua cổng, bạn sẽ thấy sảnh nhà D lệch về phía bên phải.'),
  shot(23.598,[.523,1.958,-3.332],[10.766,5.265,-8.546],'Góc sân trước nhà D','Mái kim loại nhô ra trước hàng cửa kính. Năm 2025, trường đầu tư nâng cấp phòng học tầng 6 và thang máy sinh viên của nhà D.'),
  shot(24.393,[.157,1.55,-73.24],[.031,1.369,-83.624],'Minh họa từ ảnh phòng học','Đây là một phòng học trong tài liệu Ngày hội việc làm 2023 của trường. Tư liệu không ghi rõ số phòng hay tòa nhà.',true),
  shot(29.204,[-.217,1.276,-76.975],[2.349,.947,-80.008],'Nhìn ngang qua dãy bàn','Bàn đơn mặt sáng, chân kim loại, ghế tựa đen có lỗ thoáng và đệm xanh.'),
  shot(34.526,[.073,1.64,-80.072],[.003,2.042,-84.885],'Cuối phòng học','Dãy cửa sổ khung sẫm đưa ánh sáng vào phòng. Phía trên là đèn tuýp, quạt trần và điều hòa.')
 ];
 const spots=[1,4,6,7,8].map(i=>{let {title,position,target,caption}=shots[i];return {title,position,target,caption}});
 spots[0].title='Nhà K · Hàng cửa vòm';spots[0].position=[53.038,1.81,17.128];
 spots[2].position=[.022,1.572,-75.843];
 return {id:'ussh',title:'ĐH KHXH&NV, ĐHQG-HCM',subtitle:'Cơ sở Sài Gòn · 10–12 Đinh Tiên Hoàng',
  source:[
   {title:'ĐH KHXH&NV · phân biệt cơ sở Sài Gòn và Linh Xuân',url:'https://hcmussh.edu.vn/post/42908'},
   {title:'ĐH KHXH&NV · sơ đồ ngày hội trang 21, ảnh các phòng trang 22–23',url:'https://hcmussh.edu.vn/static/document/14232.pdf#page=21'},
   {title:'Darklight786 · ảnh cổng và mặt tiền Đinh Tiên Hoàng, đăng tháng 9/2026',url:'https://commons.wikimedia.org/wiki/File:USSH-VNU.HCM_c%C6%A1_s%E1%BB%9F_%C4%90inh_Ti%C3%AAn_Ho%C3%A0ng.jpg'},
   {title:'Tuổi Trẻ · ảnh nhà K và khối nhà D từ góc Lê Duẩn',url:'https://tuoitre.vn/duong-pho-sai-gon-nhung-ky-uc-than-thuong-ky-7-duong-xua-ben-ngoi-truong-thuong-men-20230209110050101.htm'},
   {title:'ĐH KHXH&NV · lịch sử và kiến trúc nhà K',url:'https://hcmussh.edu.vn/news/item/2836'},
   {title:'ĐH KHXH&NV · triển lãm tại sảnh D',url:'https://hcmussh.edu.vn/post/35591'},
   {title:'ĐH KHXH&NV · cơ sở vật chất, phòng học nhà D',url:'https://hcmussh.edu.vn/post/44163'}
  ],
  note:'Ngoại thất dựng theo ảnh, có lược bớt nhà lân cận và bảng thông báo. Phòng học là minh họa riêng theo ảnh ở trang 23 của trường, không gán cho nhà D hay số phòng cụ thể. Mô hình không thể hiện tuyến đi thực tế hoặc quyền ra vào khuôn viên.',
  scene,shots,spots,spawn:{position:[.505,1.75,16.734],target:[3.141,5.728,-3.566]},bounds:{min:[-16,-84.255],max:[70.538,29.73]},
  allow(x,z){
   if(z< -64)return Math.abs(x)<.416&&z> -84.213&&z< -73.009;
   if(z<1.296&&z> -3.88&&Math.abs(x)<2.124)return true;
   if(z<1.296||z>29.73||x<-16||x>70.537)return false;
   if(x>43.694&&z<4.058)return false;
   if(Math.abs(z-13.73)<.343&&x<52.36)return false;
   if(z>4.884&&z<8.031&&x<-19.85)return false;
   if(z<3.71&&[-13.44,-10.13,18.52,21.22,33.88,34.58].some(u=>Math.abs(x-u)<.584))return false;
   return true
  },animate(t){wave(t)}
 };
}

