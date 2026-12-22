// Bình Tây, independent procedural scene. No downloaded imagery.
export function build(api) {
 const T=api.T,scene=new T.Scene(),PI=Math.PI,Q=PI/2;
 const W='#ffefcf',wall='#f1ac42',ochre='#c28125',dark='#49322b',teal='#13564f',iron='#46484c',tin='#90a5a9',red='#bc2730',roof='#a8422b';
 let seed=1928;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(rand()*a.length)];
 const targets=new Map(),memo=new Map(),get=(key,fn)=>{if(!memo.has(key))memo.set(key,fn());return memo.get(key)};
 const point=(x,y,z)=>new T.Vector3(x,y,z);
 scene.background=new T.Color('#a8d8f5');scene.fog=new T.FogExp2('#dfdfd5',.0092);
 scene.add(new T.HemisphereLight(0xfff8ef,0xcab2a3,1.61));
 const sun=new T.DirectionalLight(0xffebcb,1.64);sun.position.set(-22,29,24);scene.add(sun);
 const fill=new T.DirectionalLight(0xe2f6ff,.59);fill.position.set(9,18,-6);scene.add(fill);
 const cube=new T.BoxGeometry(1,1,1),plane=new T.PlaneGeometry(1,1),cyl=new T.CylinderGeometry(.5,.5,1,9),
 round=new T.SphereGeometry(.5,7,5),pebble=new T.IcosahedronGeometry(.5,0),spike=new T.ConeGeometry(.5,1,18),tube=new T.TorusGeometry(.455,.045,6,32);
 const dummy=new T.Object3D(),col=new T.Color();
 const main=new T.MeshStandardMaterial({roughness:.91,metalness:.025}),bright=new T.MeshBasicMaterial({side:T.DoubleSide});
 function paint(geo,x,y,z,w,h,d,c,rx=0,ry=0,rz=0,material=null,quat=null){
   const key=geo.uuid+(material?.uuid||'');
   if(!targets.has(key))targets.set(key,{geo,material:material||main,matrices:[],colors:[]});
   const b=targets.get(key);
   dummy.position.set(x,y,z);dummy.scale.set(w,h,d);
   if(quat)dummy.quaternion.copy(quat);else dummy.rotation.set(rx,ry,rz,'YXZ');
   dummy.updateMatrix();b.matrices.push(dummy.matrix.clone());b.colors.push(c);
 }
 function box(x,y,z,w,h,d,c,rx=0,ry=0,rz=0,m){paint(cube,x,y,z,w,h,d,c,rx,ry,rz,m)}
 function ball(x,y,z,w,h,d,c,g=round){paint(g,x,y,z,w,h,d,c)}
 function pole(x,y,z,w,h,c){paint(cyl,x,y,z,w,h,w,c)}
 function edge(a,b,thick,c,g=cyl,depth=thick){
   let A=point(...a),B=point(...b),D=B.clone().sub(A),L=D.length(),mid=A.add(B).multiplyScalar(.5);
   paint(g,mid.x,mid.y,mid.z,thick,L,depth,c,0,0,0,null,new T.Quaternion().setFromUnitVectors(point(0,1,0),D.normalize()));
 }
 function tex(key,w,h,draw,opts={}){
 return get('tex'+key,()=>{
   let can=document.createElement('canvas');can.width=w;can.height=h;
   const a=can.getContext('2d');a.textAlign='center';a.textBaseline='middle';draw(a,w,h);
   let map=new T.CanvasTexture(can);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
   if(opts.repeat){map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(...opts.repeat)}
   const M=opts.unlit?T.MeshBasicMaterial:T.MeshStandardMaterial;
   return new M({map,side:T.DoubleSide,alphaTest:opts.blend?0:.24,transparent:!!opts.blend,depthWrite:!opts.blend});
 });}
 function face(mat,x,y,z,w,h,ry=0,rx=0,c='white',rz=0){paint(plane,x,y,z,w,h,1,c,rx,ry,rz,mat)}
 function sign(word,bg,ink,size=88){
   return tex(word+bg+ink+size,1024,180,(a,w,h)=>{
     if(bg){a.fillStyle=bg;a.fillRect(0,0,w,h);a.strokeStyle=ink;a.lineWidth=3;a.strokeRect(10,10,w-20,h-20)}
     a.font='900 '+size+'px '+(bg?'Arial,sans-serif':'Georgia,serif');a.lineJoin='round';
     if(!bg){a.lineWidth=9;a.strokeStyle='#ffeede';a.strokeText(word,w/2,h*.51,w-14)}
     a.fillStyle=ink;a.fillText(word,w/2,h*.51,w-24)
   });
 }
 const penumbra=tex('shade',128,128,(a,w,h)=>{
   let g=a.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(42,15,6,.52)');g.addColorStop(.57,'rgba(50,27,9,.3)');g.addColorStop(1,'rgba(40,20,10,0)');a.fillStyle=g;a.fillRect(0,0,w,h)
 },{blend:true,unlit:true});
 function shade(x,z,w,d,y=.026){face(penumbra,x,y,z,w,d,0,-Q)}
 function surface(key,w,h,colors,r){
   return tex(key,512,512,(a,s)=>{
    const u=s/w,v=s/h;
    a.fillStyle=colors[0];a.fillRect(0,0,s,s);
    for(let i=0;i<w;i++)for(let j=0;j<h;j++){
      a.fillStyle=pick(colors.slice(1));a.fillRect(u*i+1,v*j+1,u-2,v-2);
      a.fillStyle='#ffffff37';a.fillRect(u*i+1,v*j+1,u-2,2)
    }
    for(let j=0;j<15000;j++){a.fillStyle=rand()<.5?'#00000012':'#ffffff1c';a.fillRect(rand()*512,rand()*512,1.5,1.5)}
   },{repeat:r})
 }
 function arch(x,z,width,base,top,depth,c){
   const r=width/2;const geo=get('arch'+width+','+base+','+top+','+depth,()=>{
    const s=new T.Shape();
    s.moveTo(-r,0);s.absarc(0,0,r,PI,0,true);s.lineTo(r,top-base);s.lineTo(-r,top-base);s.closePath();
    return new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:20});
   });
   paint(geo,x,base,z-depth,1,1,1,c);
 }
 const flag=tex('flag',300,200,(a,w,h)=>{
   a.fillStyle='#dc1626';a.fillRect(0,0,w,h);a.fillStyle='#ffdf2d';a.beginPath();
   for(let i=0;i<10;i++){let r=i%2?23:60;a.lineTo(150+Math.sin(i*PI/5)*r,100-Math.cos(i*PI/5)*r)}a.fill()
 });
 function visitor(x,z,theta,c,hat,bag){
   const dx=Math.cos(theta),dz=-Math.sin(theta),skin=pick(['#c88c6d','#dc9e78','#bb7659','#e1aa7e']),trouser=pick(['#3c4652','#eadbc1','#453c3f','#214a62']);
   const v=(a,y,b=0)=>[x+a*dx-b*dz,y,z+a*dz+b*dx];
   function part(u,y,b,w,h,d,t){paint(round,...v(u,y,b),w,h,d,t,0,theta)}
   shade(x,z,1.12,.92);
   for(let s of [-1,1]){
    edge(v(.099*s,.78),v(.122*s,.106,.087*s),.158,trouser);
    part(.12*s,.074,.084*s+.061,.17,.117,.292,'#483b37');
    edge(v(.204*s,1.31),v(.247*s,1.039),.141,c);
    edge(v(.247*s,1.067),v(.222*s,.831,.126),.106,skin);
    part(.222*s,.823,.126,.114,.131,.113,skin)
   }
   part(0,1.082,0,.518,.729,.357,c);part(0,.843,0,.421,.286,.299,c);
   pole(x,1.424,z,.13,.197,skin);
   part(0,1.589,0,.276,.346,.293,skin);part(0,1.677,-.026,.314,.232,.324,'#332521');
   if(hat)paint(spike,x,1.839,z,.625,.276,.625,'#edcb92');
   if(bag){part(0,1.083,-.179,.372,.517,.241,'#544034');part(0,.977,-.273,.276,.191,.106,'#ab6140')}
 }
 function scooter(x,z,c){
   shade(x,z,2.6,.98);
   for(let s of [-1,1]){
     paint(tube,x+.602*s,.284,z,.558,.558,1.55,'#242329');
     paint(cyl,x+.602*s,.284,z,.324,.14,.324,tin,Q);
     paint(cyl,x+.602*s,.284,z,.198,.16,.198,iron,Q)
   }
   ball(x-.231,.586,z,1.17,.48,.499,c);box(x+.23,.384,z,.62,.092,.42,iron);
   ball(x-.26,.817,z,1.007,.159,.477,'#33302f');
   edge([x+.58,.306,z],[x+.47,1.066,z],.182,c);
   ball(x+.483,.832,z,.26,.62,.389,c);
   ball(x+.48,1.072,z,.372,.196,.39,c);ball(x+.62,1.072,z,.149,.129,.228,'#ffdf96');
   paint(cyl,x+.42,1.044,z,.046,.82,.046,iron,Q);ball(x-.74,.676,z,.17,.134,.23,red);
   for(let s of [-1,1]){edge([x+.431,1.07,z+.246*s],[x+.479,1.25,z+.32*s],.019,tin);ball(x+.49,1.274,z+.32*s,.08,.1,.12,iron)}
 }
 // A loose urban backdrop, deliberately without invented storefront names.
 for(let s of [-1,1])for(let j=0;j<14;j++){
   let x=s*(48.1+rand()*6.14),z=-47+j*6.83,h=9+rand()*21,c=pick(['#caae98','#ced1c9','#e3c9ae','#9fa8a7','#cfb593','#c5bfb7']);
   box(x,h/2,z,9,h,6.75,c);box(x,h,z,9.29,.234,6.97,W);
   for(let y=2.51;y<h-1;y+=3.08){
     box(x-s*4.59,y,z,.26,1.86,5.62,'#69818a');box(x-s*4.72,y-1.027,z,.81,.11,6.019,W);
     for(let p of [-1,1])box(x-s*4.74,y,z+p*1.28,.126,2.021,.12,'#b4bcb8')
   }
 }
 for(let j=-10;j<=10;j++){
   let h=8+rand()*17;
   box(j*6.87,h*.5,43,6.79,h,9,pick(['#bfa89b','#cebaa1','#b3aea2','#babfba']));
   for(let y=2;y<h-1;y+=3)box(j*6.87,y,38.37,5,1.84,.43,'#71878e')
 }
 // The signature four-sided clock, pierced screens, glazed tile ridges and ceramic dragons.
 const cream='#ffe9b6',ink='#423638',edgeGold='#ffcb59',green='#305f56',sand='#e3d6b8',bronze='#504d40';
 const floor=surface('pavers',6,6,['#867e76','#bbb1a3','#c6baac','#bfafa2','#ada599'],[11,18]);
 const bricks=surface('bricks',8,8,['#64594d','#8d7461','#9a8571','#8d7d6e','#ac9070'],[3,6]);
 const grille=tex('grille',128,256,(a,w,h)=>{
  a.fillStyle='#342f2e';a.fillRect(0,0,w,h);a.strokeStyle='#fff5d3';a.lineWidth=7;
  for(let i=0;i<3;i++)for(let j=0;j<6;j++){a.strokeRect(i*42+4,j*42+4,42,42);a.fillStyle='#f8dfba';a.fillRect(i*42+12,j*42+12,25,25);a.fillStyle='#493b32';a.fillRect(i*42+18,j*42+18,13,13)}
 });
 const lattice=tex('screen',384,216,(a,w,h)=>{
   a.fillStyle='#45352a';a.fillRect(0,0,w,h);a.strokeStyle='#fed083';a.lineWidth=9;
   for(let i=0;i<3;i++)a.strokeRect(11+27*i,9+28*i,w-22-i*54,h-18-i*56);
   for(let k of [20,50,334,364]){a.fillStyle='#ffd08c';a.fillRect(k,70,10,78)}
   for(let k of [75,300]){a.fillRect(k,3,9,81);a.fillRect(k,h-84,9,81)}
 });
 const tilemat=tex('cylindertiles',512,256,(a,w,h)=>{
  a.fillStyle='#ab472b';a.fillRect(0,0,w,h);
  for(let i=0;i<16;i++){
    let x=i*32,g=a.createLinearGradient(x,0,x+32,0);
    for(let [p,c] of [[0,'#692918'],[.26,'#a0472c'],[.49,'#e98146'],[.78,'#ab4928'],[1,'#6d2a1e']])g.addColorStop(p,c);
    a.fillStyle=g;a.fillRect(x,0,32,h);
    for(let j=0;j<8;j++){a.fillStyle='#4f211985';a.fillRect(x,j*32,32,3);a.fillStyle='#f69a5e70';a.fillRect(x,j*32+3,32,2)}
  }
 },{repeat:[5,2]});
 const dials=tex('clock',512,512,(a,w,h)=>{
   a.translate(256,256);
   function ring(r,c,n=0){a.beginPath();a.arc(0,0,r,0,2*PI);if(!n){a.fillStyle=c;a.fill()}else{a.lineWidth=n;a.strokeStyle=c;a.stroke()}}
   ring(254,'#fce4a3');ring(243,'#6d532b',6);ring(230,'#fbf2d9');ring(187,'#9eb4ac');ring(173,'#544929',4);ring(168,'#adc4b7');
   a.fillStyle='#37352e';a.font='bold 39px serif';
   for(let j=1;j<=12;j++)a.fillText(j,197*Math.sin(j*PI/6),-197*Math.cos(j*PI/6));
   for(let i=0;i<60;i++){a.rotate(PI/30);a.fillRect(-2,-169,4,i%5?8:19)}
   a.beginPath();a.moveTo(-78,-64);a.lineTo(0,0);a.lineTo(123,-75);a.strokeStyle='#282d2b';a.lineWidth=11;a.stroke();ring(12,'#333329')
 });
 const panel=tex('dragon',1024,384,(a,w,h)=>{
   a.beginPath();a.moveTo(512,8);a.lineTo(1015,303);a.lineTo(1015,376);a.lineTo(9,376);a.lineTo(9,303);a.closePath();a.fillStyle='#31577a';a.fill();a.clip();
   a.fillStyle='#eadfb9';for(let i=0;i<1200;i++)a.fillRect(rand()*w,rand()*h,rand()*7+1,rand()*6+1);
   for(let side of [-1,1]){
    a.save();a.translate(512,0);a.scale(side,1);
    const body=new Path2D('M71 177 Q203 167 203 255 C212 362 44 322 115 250 C163 197 281 294 321 296 Q369 312 449 275');
    for(let [c,t] of [['#fff5cc',35],['#477581',24],['#e0c186',7]]){a.strokeStyle=c;a.lineWidth=t;a.stroke(body)}
    a.fillStyle='#f7e1a9';a.beginPath();a.ellipse(87,172,45,25,.12,0,PI*2);a.fill();a.fillStyle='#1c364f';a.beginPath();a.arc(81,166,6,0,PI*2);a.fill();
    for(let j=0;j<3;j++){a.beginPath();a.moveTo(77+j*15,155);a.lineTo(112+j*12,107);a.stroke()}
    a.restore()
   }
   a.fillStyle='#ffdb83';a.beginPath();a.arc(512,169,32,0,PI*2);a.fill()
 });
 const kx=['#0c786e','#c93f33','#3a689f','#d59639','#a53846','#9f8241','#205f69'];
 // All sloping surfaces run left-right along their ridgeline. Rotation is around vertical first.
 function lean(x,y,z,w,length,theta=0,angle=.42,trim=true){
   const dx=Math.sin(theta),dz=Math.cos(theta),drop=length*Math.sin(angle)*.5,span=length*Math.cos(angle)*.5;
   box(x,y,z,w,.154,length,roof,angle,theta);
   face(tilemat,x,y+.119,z,w,length,theta,angle-Q);
   if(trim){
     box(x+dx*span,y-drop-.014,z+dz*span,w+.06,.147,.161,edgeGold,0,theta);
     box(x+dx*span,y-drop-.143,z+dz*span,w+.093,.088,.183,ochre,0,theta)
   }
 }
 function roofPair(x,y,z,w,length,angle=.42){
   for(let s of [-1,1])lean(x,y-length*.5*Math.sin(angle),z+s*length*.5*Math.cos(angle),w,length,s>0?0:PI,angle);
   box(x,y+.043,z,w+.07,.186,.216,edgeGold);
   for(let s of [-1,1])edge([x+s*w*.48,y+.09,z],[x+s*w*.513,y+.41,z],.159,edgeGold)
 }
 function ridge(x,y,z,len){
   for(let s of [-1,1]){
     for(let i=0;i<16;i++){
       let u=.82+i*.122;
       let yy=y+.11+.122*Math.sin(i*.98);
       ball(x+s*(u*len/3),yy,z,.179,.172,.157,i%2?'#59604d':'#384334');
       if(i%2===0)paint(spike,x+s*(u*len/3),yy+.1,z,.113,.185,.117,'#ae8c53')
     }
     let xx=x+s*.207*len;
     ball(xx,y+.228,z,.336,.21,.167,'#353f37');edge([xx,y+.24,z],[xx+s*.161,y+.437,z],.063,bronze);
   }
 }
 // Tháp Mười front. Broad lower gateway, canopy, dragon gable, two lattice tiers.
 const tz=-4.82;
 face(floor,0,.012,-22,47,68,0,-Q);box(0,-.17,-4,170,.32,165,'#b7ab97');
 face(bricks,0,.026,-5.94,7.8,15.9,0,-Q);
 box(0,.016,15.63,132,.018,11.25,'#575e63');
 for(let i=0;i<11;i++)box(7.26,.036,10.85+i*.898,4.116,.019,.451,'#ede5d3');
 for(let i=-7;i<=7;i++)if(i!==1)box(i*5,.032,15.69,2.13,.018,.123,'#f5dd9d');
 box(0,8.19,tz,11.55,6.88,9.51,wall);box(0,5.96,.636,8.37,2.87,1.47,wall);
 for(let s of [-1,1]){
   box(3.31*s,2.43,-5.71,1.22,4.84,13.87,wall);box(3.39*s,2.38,1.31,1.32,4.76,.52,ochre);
   box(3.27*s,2.44,1.615,.977,4.88,.1,wall);box(3.36*s,.236,1.41,1.35,.472,.69,'#916042');
   box(2.653*s,2.33,1.44,.14,4.69,.335,cream);
   face(grille,s*2.369,2.291,1.17,.411,4.53);
   edge([3.29*s,5.18,1.36],[3.29*s,6.43,2.87],.211,ochre,cube);
   edge([3.28*s,5.74,1.38],[3.28*s,6.45,2.26],.114,edgeGold);
 }
 face(sign('CHỢ BÌNH TÂY',null,'#6a3e12',137),0,5.32,1.445,5.29,.96);
 box(0,4.71,1.39,5.46,.088,.138,cream);
 box(0,6.426,1.34,10,.19,3.19,ochre);
 lean(0,6.77,1.348,10.07,3.38,0,.162);
 box(0,7.379,.159,7.39,1.136,.613,wall);
 face(panel,0,8.357,.547,6.69,2.64);
 for(let s of [-1,1]){
    box(3.729*s,7.234,.497,.19,1.489,.35,edgeGold);
    box(5.528*s,8.756,-.008,.163,3.642,.37,edgeGold);
    box(4.389*s,7.462,.248,1.013,2.986,.367,wall);
    shade(s*11.182,1.86,23.035,6.114,.04);
    shade(s*3.534,1.719,2.764,3.77,.04);
    for(let j=0;j<6;j++){
       let x=s*(6.272+j*3.939),z=4.36+rand()*1.64;
       if(j%2===1)visitor(x,z,.164*j,pick(kx),j===1,j===3);
       shade(x,z,2.683,1.61,.042)
    }
    let x=s*14.57;
    pole(x,4.85,8.542,.116,9.7,'#445251');
    pole(x,.684,8.542,.231,1.368,'#324344');
    edge([x,9.668,8.542],[x-s*1.17,10.6,8.542],.071,iron);
    box(x-s*1.243,10.573,8.542,.618,.176,.259,iron);
 }
 box(0,6.967,.493,7.44,.198,.141,edgeGold);
 for(let s of [-1,1]){
    edge([0,10.184,.251],[s*3.81,7.938,.251],.458,wall,cube,1.36);
    edge([0,10.344,1.011],[s*3.83,8.08,1.011],.131,edgeGold,cube);
    edge([0,10.04,.974],[s*3.81,7.792,.974],.071,ochre,cube);
    edge([0,10.364,.45],[s*3.94,8.138,.45],.137,roof,cube,1.43)
 }
 for(let k=-4;k<=4;k++){pole(k*.881,7.456,1.884,.028,1.634,iron);box(k*.881+.077,7.55,1.884,.174,.952,.03,['#e42b28','#189cd3','#ffcc33','#d73568','#3f7c9a'][(k+4)%5],0,.07,-.071)}
 for(let i=0;i<5;i++)face(lattice,(i-2)*2.177,10.421,.006,1.94,1.37);
 box(0,11.132,tz,13.29,.207,11.44,ochre);
 for(let i=0;i<7;i++)edge([(i-3)*1.835,10.15,-.09],[(i-3)*2.084,11.147,1.332],.156,ochre,cube);
 roofPair(0,12.47,tz,13.747,6.27,.218);
 box(0,14.24,tz,6.31,4.216,6.31,wall);
 for(let i=0;i<4;i++){
    let t=i*Q,S=Math.sin(t),C=Math.cos(t);
    face(dials,3.173*S,14.254,tz+3.173*C,2.884,2.884,t);
    for(let s of [-1,1]){
       face(grille,s*2.217*C+3.169*S,14.251,tz-s*2.217*S+3.169*C,1.21,2.56,t);
       box(s*2.914*C+3.169*S,14.25,tz-s*2.914*S+3.169*C,.114,2.784,.136,edgeGold,0,t)
    }
 }
 for(let [y,w,h,c] of [[15.981,6.88,.154,ochre],[16.164,7.224,.214,wall],[16.34,7.989,.149,edgeGold],[16.494,8.13,.158,ochre],[16.69,5.284,.31,wall]])box(0,y,tz,w,h,w,c);
 box(0,17.017,tz,5.726,.825,5.236,wall);
 for(let s of [-1,1]){
    face(lattice,0,17.057,tz+s*2.621,4.85,.572,s>0?0:PI);
    box(0,17.415,tz+2.621*s,5.799,.158,.258,edgeGold)
 }
 roofPair(0,18.812,tz,6.283,2.912,.525);
 for(let s of [-1,1]){
    box(4.78*s,11.492,.836,3.29,.093,.111,'#765232');
    ridge(4.667*s,11.553,.841,1.983);
    edge([s*2.948,18.81,tz],[s*3.071,19.18,tz],.2,edgeGold)
 }
 ridge(0,18.926,tz,2.731);pole(0,19.384,tz,.049,1.735,iron);pole(-1.279,12.571,.483,.044,4.923,iron);
 face(flag,-2.012,14.255,.511,1.526,1.035,-.172,.055);
 // Surrounding merchant galleries. General merchandise, not representations of specific sellers.
 for(let s of [-1,1]){
    for(let k=0;k<3;k++){
      let x=s*(5.68-.063*k);
      edge([x,9.389+.419*k,-.27],[x+s*(.897-.098*k),10.977,.855],.132,ochre,cube)
    }
    const x=s*21.165;
    box(x,3.033,-5.41,34.496,6.07,10.79,wall);roofPair(x,8.56,-6,34.713,6.957,.389);
    roofPair(x,9.022,-6,25.458,1.429,.3);
    box(x,7.929,-6,24.678,1.281,2.17,'#623e27');
    for(let k=0;k<15;k++)box(x-11.46+k*1.615,8.167,-4.833,.118,1.211,.096,ochre);
    lean(x,3.781,.846,34.511,2.402,0,.354);
    for(let j=0;j<9;j++){
       let u=s*(5.833+j*3.836);
       box(u,1.573,.115,3.61,3.146,.227,'#473828');
       box(u,4.88,.044,3.695,1.345,.116,'#b57933');
       for(let k=0;k<8;k++)box(u,4.383+.146*k,.135,3.617,.037,.057,'#daa05b');
       box(u,1.694,1.781,.146,3.485,.155,'#735744');
       box(u,.542,.804,3.37,1.084,.981,pick(['#54736d','#995236','#544c48']));
       box(u,1.079,.812,3.441,.068,1.067,sand);
       for(let k=0;k<7;k++){
         let xx=u-1.404+k*.467;
         let color=pick(kx);
         box(xx,1.33,1.009,.416,.398,.405,color);
         box(xx,1.36,1.227,.281,.149,.034,cream);
         box(xx,1.813,.431,.441,.997,.251,pick(kx))
       }
       if(j%2===0){
         pole(u,1.357,3.632,.052,2.711,iron);
         paint(spike,u,2.726,3.632,3.084,.701,3.084,pick(kx));
         pole(u,.236,3.632,.536,.466,bronze);
         shade(u,3.6,3.861,2.822)
       }
       if(j<6)scooter(u-s*1.14,5.512+rand()*1.3,pick(kx))
    }
 }
 // Packaged dry goods, open bins, tied wholesale boxes and a two-wheeled handcart.
 const goods=['#caa671','#b87b35','#743c25','#d29338','#5d7340','#a9421e','#8a4e31','#ca9d5a','#655039'];
 function parcel(x,y,z,w,h,d,s){
   const c=pick(['#ac7545','#dfaa5e','#bb884e','#e4c48c']);
   box(x,y+h*.5,z,w,h,d,c);
   for(let i of [-1,1]){
     box(x,y+h*.5,z+i*d*.252,w+.011,h+.017,.028,'#e9d59f');
     box(x+i*w*.313,y+h*.5,z,.021,h+.012,d+.014,'#dabe82')
   }
   box(x-s*(w*.5+.009),y+h*.57,z,.029,h*.35,d*.331,'#fff6d8')
 }
 function cart(x,z,s){
   box(x,.222,z,.626,.079,1.304,'#476a66');
   for(let t of [-1,1]){
      paint(tube,x+t*.338,.175,z+.431,.334,.331,.667,'#353937',0,Q);
      edge([x+t*.273,.158,z+.596],[x+t*.273,1.257,z+.862],.045,tin)
   }
   box(x,1.247,z+.862,.608,.051,.056,iron);
   parcel(x,.262,z,.572,.402,.951,s);parcel(x,.687,z+.128,.519,.337,.698,s);
   shade(x,z,1.055,2.131,.043)
 }
 cart(3.865,5.463,1);cart(-3.234,8.961,-1);cart(1.41,-5.967,1);
 const bin=new T.CylinderGeometry(.5,.402,1,12),labels=[['TRÀ','GIA VỊ'],['HẠT KHÔ','MỨT'],['BÁNH KẸO','ĐỒ KHÔ']];
 box(0,4.742,-6.39,7.96,.181,13.561,'#795440');
 box(0,5.233,-11.944,7.936,1.046,3.138,ochre);
 for(let j=0;j<4;j++){
   let z=-1.41-3.36*j;
   box(0,4.44,z,6.142,.4,.29,'#cc984b');
   box(0,4.17,z,1.884,.105,.083,'#fffbea',0,0,0,bright);
   for(let s of [-1,1]){
      box(s*2.594,2.13,z,.186,4.26,.209,ochre);
      edge([2.573*s,3.173,z],[1.663*s,4.258,z],.194,wall,cube)
   }
 }
 for(let s of [-1,1])for(let j=0;j<3;j++){
    let z=-2.971-j*3.39,title=labels[j][s>0?1:0],ry=-s*Q;
    box(s*2.48,1.79,z,.357,3.58,3.184,'#654635');
    box(s*2.203,.532,z,.955,1.063,3.157,pick(kx));
    box(s*2.172,1.038,z,1.145,.068,3.226,sand);
    face(sign(title,pick(['#8e2c25','#15524f','#18506a']),'#fff7bf',109),s*1.925,3.394,z,3.202,.477,ry);
    for(let k=0;k<5;k++){
      let v=z-1.231+k*.609,c=pick(goods);
      paint(bin,s*1.928,1.226,v,.529,.399,.529,'#bf8c4b');
      pole(s*1.928,1.422,v,.542,.047,'#e0c386');
      pole(s*1.928,1.451,v,.488,.013,c);
      for(let i=0;i<24;i++){
         let t=i*2.4,r=.042*Math.sqrt(i);
         ball(s*1.928+r*Math.cos(t),1.521-r*.26,v+r*Math.sin(t),.079,.067,.071,i%6?c:'#c99a53',pebble)
      }
      face(sign(title,'#fff4ce','#75351b',121),s*1.649,1.274,v,.263,.072,ry);
      if(k===0||k===4)parcel(s*1.678,.037,v,.49,.436,.477,s)
    }
    for(let layer=0;layer<3;layer++){
       let y=1.681+.477*layer;
       box(s*2.163,y,z,.485,.048,3.152,ochre);
       for(let k=0;k<10;k++){
          let v=z-1.413+k*.309,c=pick(kx);
          if((s<0&&j===0)||(s>0&&j===1)){
            pole(s*2.13,y+.199,v,.231,.371,c);pole(s*2.13,y+.392,v,.238,.061,cream);
            pole(s*2.13,y+.206,v,.24,.115,'#e6c498')
          }else{
            box(s*2.121,y+.207,v,.245,.368,.261,c);box(s*1.996,y+.226,v,.029,.138,.178,'#f6deb3');
            box(s*1.973,y+.227,v,.02,.029,.137,c)
          }
       }
    }
    shade(s*1.951,z,2.893,5.178,.044)
 }
 const lamp=new T.PointLight('#ffe0a1',16,10,2);lamp.position.set(0,3.38,-5.541);scene.add(lamp);
 for(let i=0;i<3;i++)shade(0,-1.82-i*3.996,9.75,7.737,.042);
 // Courtyard portico. At the far end, the bowed opening frames the memorial.
 arch(0,-12.43,4.85,2.201,6.037,1.092,wall);
 for(let s of [-1,1])box(2.614*s,1.181,-12.938,.402,2.362,1.031,wall);
 for(let s of [-1,1])box(8.59*s,2.919,-12.936,11.748,5.838,1.185,wall);
 const cz=-28.15;
 for(let s of [-1,1]){
    const x=s*17.506;
    box(x,3.197,cz,3.87,6.391,31.478,wall);
    for(let k=0;k<8;k++){
       let z=cz-13.469+k*3.849;
       box(15.49*s,1.516,z,.176,3.034,3.355,'#386860');
       box(15.27*s,3.973,z,.146,.714,3.286,'#503b2a');
       face(lattice,15.156*s,3.974,z,3.351,.705,-s*Q);
       box(13.772*s,1.74,z-1.879,.255,3.495,.233,sand);
       edge([13.76*s,2.151,z-1.877],[13.76*s,3.181,z-1.027],.137,ochre,cube);
       edge([13.76*s,2.151,z-1.877],[13.76*s,3.181,z-2.731],.137,ochre,cube)
    }
    for(let i=0;i<4;i++)lean(14.786*s,3.231,cz-11.732+7.821*i,7.832,2.56,-Q*s,.318);
    for(let i=0;i<4;i++)lean(16.578*s,6.286,cz-11.732+7.821*i,7.835,4.784,-Q*s,.413);
    box(18.855*s,7.218,cz,.171,.151,31.326,edgeGold);
 }
 box(0,3.217,-45.196,38,6.43,4.277,wall);
 for(let k=-4;k<=4;k++){
   let x=k*3.791;
   box(x,1.476,-43.009,3.57,2.941,.216,'#325548');
   box(x-1.868,1.735,-41.47,.297,3.47,.297,wall);
   face(lattice,x,4.268,-43.001,3.52,.687);
   lean(x,3.48,-41.92,3.819,2.678,0,.36);
   edge([x-1.868,2.277,-41.47],[x-1.126,3.096,-41.47],.117,ochre,cube);
   edge([x-1.868,2.277,-41.47],[x-2.627,3.096,-41.47],.117,ochre,cube);
 }
 for(let j=-1;j<=1;j++)roofPair(j*12,8.632,-47.489,12.026,6.937,.49);
 roofPair(0,9.124,-47.489,27.434,1.674,.33);
 box(0,8.721,-47.489,26.81,.481,2.59,'#513d2e');
 // Four green corners crossed by pedestrian approaches. Pines modelled from the restored courtyard.
 const pine=['#26523c','#3d643e','#466735','#274e38','#4e783d'];
 function pruned(x,z,r,h){
    pole(x,h/2,z,.102,h,'#644829');
    for(let i=0;i<8;i++){
       let t=i*2.4,l=r*.439*Math.sqrt(i/6);
       ball(x+Math.sin(t)*l,h+.261*Math.cos(t),z+Math.cos(t)*l,r*.971,.564+r*.39,r*.9,pick(pine),pebble)
    }
 }
 function tall(x,z,h){
   pole(x,h*.494,z,.219,h,'#62493b');
   for(let k=0;k<15;k++){
     let r=1.433-.0743*k,y=2.473+(h-2.43)*k/15;
     for(let i=0;i<6;i++){
       let t=(k*.406+i*1.047),xx=x+r*Math.cos(t),zz=z+r*Math.sin(t);
       edge([x,y,z],[xx,y+.259,zz],.047,'#514937',cube);
       ball((x+xx)*.5,y+.229,(z+zz)*.5,r*.892,.413,r*.782,pick(pine),pebble)
     }
   }
   paint(spike,x,h-.128,z,.62,1.159,.62,green)
 }
 for(let s of [-1,1])for(let b of [-1,1]){
   let x=s*8.628,z=cz+b*8.817;
   box(x,.073,z,8.27,.138,8.497,'#63793a');
   for(let a of [-1,1]){box(x+4.16*a,.128,z,.15,.272,8.727,sand);box(x,.128,z+4.274*a,8.36,.262,.156,sand)}
   pole(x,.138,z,2.222,.176,sand);pole(x,.243,z,2.031,.087,'#694c2a');tall(x,z,b===-1?11.22:8.72);
   for(let k=0;k<3;k++){
      let xx=x+(k-1)*2.841,zz=z-2.624*b;
      pole(xx,.226,zz,1.296,.23,'#ebe0c7');pruned(xx,zz,.822,1.106+.404*rand())
   }
   for(let k=0;k<8;k++)ball(x-3.681*s,.48,z-3.42+k*.934,.998,.713,1.011,pick(pine),pebble);
   shade(x,z,8.831,9.182,.158)
 }
 // White stone memorial ensemble: octagonal plinth, balustrade, two sculpted guardians,
 // ceramic jars, incense burner, and a stele. No historical portrait or invented inscription.
 const oct=new T.CylinderGeometry(.5,.5,1,8,1,false,PI/8),jade='#e5dcc7',marble='#fbf2df',patina='#58625a';
 shade(0,cz,12.3,12.3,.035);
 for(let k=0;k<3;k++)paint(oct,0,.138+.202*k,cz,9.337-.653*k,.203,9.337-.653*k,k%2?jade:marble);
 paint(oct,0,.818,cz,6.63,.64,6.63,jade);
 for(let k=0;k<8;k++){
   let t=k*PI/4,S=Math.sin(t),C=Math.cos(t);
   const pillar=(u,y,d,w,h,l,c)=>box(u*C+d*S,y,cz-u*S+d*C,w,h,l,c,0,t);
   pillar(0,1.018,2.75,2.33,.601,.155,sand);
   pillar(0,.71,2.85,2.437,.147,.159,marble);
   pillar(0,1.371,2.82,2.415,.131,.138,marble);
   pillar(0,2.003,2.82,2.414,.154,.174,marble);
   for(let h of [-1,0,1])pillar(h*.696,1.656,2.81,.116,.56,.122,marble);
   pillar(1.178,1.47,2.824,.314,1.788,.314,marble);
   for(let y of [1.991,2.151,2.272])pillar(1.178,y,2.824,.373,.077,.373,sand);
   ball(1.178*C+2.824*S,2.531,cz-1.178*S+2.824*C,.359,.369,.359,marble)
 }
 box(0,2.811,cz,1.22,3.39,.897,jade);
 box(0,3.289,cz+.476,1.071,2.058,.08,marble);
 for(let s of [-1,1])box(s*.494,3.333,cz+.541,.057,1.993,.082,sand);
 for(let k=0;k<5;k++)box(0,3.877+.103*k,cz+.551,1.093,.048,.073,k%2?sand:jade);
 for(let k=0;k<10;k++)box(-.354+.078*k,3.145,cz+.54,.022,.888,.03,'#cfbfa3');
 for(let k=0;k<5;k++)ball(-.434+.216*k,4.083,cz+.607,.212,.223,.135,jade);

 for(let i=0;i<4;i++)box(0,4.393+.092*i,cz,1.364-.07*i,.087,1.14-.077*i,i%2?jade:marble);
 for(let s of [-1,1]){
   let x=2.486*s,z=cz+2.532;
   box(x,.862,z,1.01,.543,1.07,jade);
   // Guardian lions: mane, cheeks, snout, seated haunches and forepaw on ball.
   ball(x,1.631,z,.782,1.109,.839,bronze);ball(x,2.116,z+.112,.685,.641,.669,bronze);
   for(let i=0;i<11;i++)ball(x+.371*Math.sin(i*PI/5.5),2.098+.355*Math.cos(i*PI/5.5),z+.154,.266,.251,.225,patina,pebble);
   for(let k of [-1,1]){
     ball(x+k*.302,1.349,z-.103,.348,.521,.53,bronze);
     ball(x+k*.187,1.473,z+.336,.193,.581,.211,patina);
     ball(x+k*.194,1.186,z+.414,.237,.175,.28,bronze);
     ball(x+k*.137,2.19,z+.427,.116,.106,.079,'#a2895a');
     ball(x+k*.136,2.18,z+.456,.071,.076,.046,'#292d29')
   }
   ball(x,2.043,z+.412,.419,.217,.23,patina);
   ball(x,2.107,z+.509,.168,.107,.125,ink);
   ball(x-.211*s,1.182,z+.417,.341,.329,.328,'#958259');
 }
 box(0,1.002,cz+3.18,3.131,.728,.761,jade);
 box(0,1.44,cz+3.162,3.249,.138,.873,marble);
 face(sign('QUÁCH ĐÀM','#323539','#e8ca8a',113),0,1.183,cz+3.59,1.436,.313);
 function vase(x,z,h){
   let y=1.517;
   pole(x,y+.041*h,z,.272*h,.082*h,'#275a94');ball(x,y+.368*h,z,.399*h,.659*h,.399*h,marble);
   pole(x,y+.713*h,z,.166*h,.489*h,'#3c6192');
   paint(bin,x,y+.941*h,z,.36*h,.148*h,.36*h,marble);
   pole(x,y+1.032*h,z,.38*h,.036*h,'#3b6398');
   for(let i=0;i<6;i++)ball(x+Math.cos(i*PI/3)*.158*h,y+.369*h,z+Math.sin(i*PI/3)*.158*h,.134*h,.25*h,.141*h,'#375e9c',pebble)
 }
 for(let s of [-1,1]){vase(s*1.304,cz+3.065,1.206);vase(s*.946,cz+3.274,.698)}
 const bowlZ=cz+4.331;
 pole(0,.175,bowlZ,.721,.317,bronze);
 pole(0,.418,bowlZ,.521,.219,patina);
 ball(0,.744,bowlZ,.89,.683,.867,bronze);
 pole(0,1.014,bowlZ,1.058,.092,patina);
 for(let s of [-1,1])paint(tube,s*.505,.978,bowlZ,.332,.458,.72,'#7a6a43');
 for(let k=-3;k<=3;k++)box(k*.044,1.271,bowlZ,.017,.519,.017,'#b5412b',0,0,k*-.133);
 for(let [x,z,a,h,b] of [[-5.3,6.6,.2,1,0],[5.7,5.1,-1.46,0,0],[8.3,4.2,2.4,1,0],[-8.8,3.1,.8,0,1],[-7.7,3.4,3.7,0,0],[-2.493,9.2,-Q,1,0],[3.346,6.4,3.1,0,0],[1.765,2.3,2.71,0,1],[-1.01,-4.23,-Q,1,0],[1.05,-8.94,Q,0,0],[-2.581,-15.553,3.061,0,1],[-5.627,-25.118,1.019,1,0],[6.97,-28.511,-1.43,0,1]])visitor(x,z,a,pick(kx),h,b);
  for(const {geo,material,matrices,colors} of targets.values()){
   const obj=new T.InstancedMesh(geo,material,matrices.length);
   matrices.forEach((m,i)=>{obj.setMatrixAt(i,m);obj.setColorAt(i,col.set(colors[i]))});
   obj.computeBoundingSphere();scene.add(obj)
 }
 const shot=(time,position,target,title,caption)=>({time,position,target,title,caption});

 const shots=[
   shot(0,[2.36,3.184,26.24],[0,8.29,-1.034],'Mặt đường Tháp Mười','Giữa hai dãy hàng là lối vào Chợ Lớn Mới, tên gọi khác của chợ Bình Tây.'),
   shot(5,[-4.61,7.814,18.97],[0,10.02,-.22],'Tháp cổng','Mái ngói âm dương viền vàng, ô thoáng hình học và đồng hồ ở cả bốn mặt tháp.'),
   shot(8,[-3.867,12.377,13.655],[0,13.83,-1.123],'Mái ngói','Đầu rồng nổi trên đường bờ nóc. Hai dải ô thoáng đối xứng kẹp lấy mặt đồng hồ.'),
   shot(11,[-2.143,9.357,9.414],[0,8.611,.417],'Lưỡng long chầu châu','Ở đầu hồi ngay trên cổng là mảng khảm xanh với hai con rồng hướng về viên châu.'),
   shot(15,[.219,2.143,6.346],[0,3.079,-.157],'Hàng sỉ Chợ Lớn','Quầy sỉ thường tập trung theo nhóm hàng. Xe đẩy và thùng đóng kiện trong cảnh giúp hình dung nhịp giao hàng; vị trí từng sạp chỉ là minh họa.'),
   shot(19,[-.126,1.79,-1.427],[1.662,1.719,-3.522],'Gia vị và trà','Đồ khô, gia vị, các loại hạt và trà là những nhóm hàng thường gặp.'),
   shot(23,[.242,1.682,-7.681],[-1.628,1.583,-9.675],'Bánh kẹo và mứt','Ngoài thực phẩm, chợ còn bán sỉ đồ gia dụng, vải và giày dép.'),
   shot(28,[0,1.791,-12.432],[0,2.614,-25.154],'Sân trong','Qua dãy sạp là khoảng trời mở giữa bốn dãy mái. Những lối lát đá gặp nhau ở sân trung tâm.'),
   shot(34,[2.489,2.13,-20.186],[0,2.249,-27.246],'Đài tưởng niệm Quách Đàm','Thương nhân Quách Đàm bỏ tiền xây chợ. Giữa sân là đài tưởng niệm ông, có lan can đá và tượng thú hai bên.'),
   shot(39,[.302,3.734,-17.928],[0,2.999,-29.026],'Giữa bốn dãy nhà','Từ đây nhìn thấy các hành lang có mái che ôm lấy khoảng sân và những góc cây xanh.')
 ];
 const spots=[shots[1],shots[5],shots[6],shots[7],shots[8],shots[9]].map(({title,caption,position,target})=>({title,caption,position,target}));
 return {id:'binhtay',title:'Chợ Bình Tây',subtitle:'Tháp Mười · Chợ Lớn Mới',scene,shots,spots,
   spawn:{position:[0,1.68,20.3],target:[0,7.2,-.5]},
   bounds:{min:[-18,-40],max:[18,29]},
   allow(x,z,y=1.6){
      if(z>29||z<-40||Math.abs(x)>18)return false;
      if(y>3.5&&z>0)return z>6.45;
      if(z>7.6)return z>9.934||Math.abs(x)<2.1||Math.abs(x)>4.328;
      if(z>1.7)return Math.abs(x)<2.52;
      if(z>-13.74)return Math.abs(x)<.819;
      return Math.abs(x)<12.414&&Math.hypot(x,z-cz)>5.304&&(Math.abs(x)<4.092||Math.abs(z-cz)<4.072)
   },
   note:'Dựa trên ảnh mặt tiền đường Tháp Mười và sân trong sau trùng tu. Lối đi được rút ngắn; sạp hàng, biển chữ, vị trí cây và hoa văn chỉ mang tính minh họa. Đài tưởng niệm dựng giản lược, không tả chân dung.',
   source:[{title:'Du lịch TP.HCM · Chợ Bình Tây',url:'https://hello.hochiminhcity.gov.vn/vi/discover/cho-binh-tay'},
    {title:'Ủy ban Nhà nước về người Việt Nam ở nước ngoài · Kiến trúc tháp cổng',url:'https://scov.gov.vn/dat-nuoc-con-nguoi/dat-nuoc-viet-nam/cho-binh-tay.html'},
    {title:'Thông tấn xã Việt Nam · Sân trong sau đợt trùng tu',url:'https://vnanet.vn/vi/anh/anh-thoi-su-trong-nuoc-1014/tp-ho-chi-minh-cho-binh-tay-soi-dong-tro-lai-sau-thoi-gian-trung-tu-sua-chua-3578547.html'},
    {title:'VietnamPlus · Ảnh kiến trúc và đài tưởng niệm',url:'https://www.vietnamplus.vn/binh-tay-ngoi-cho-gan-tram-nam-tuoi-co-kien-truc-doc-dao-hai-hoa-a-au-post861308.vnp'}]
 }
}
