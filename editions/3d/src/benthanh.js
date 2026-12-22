// Cửa Nam, Chợ Bến Thành. Procedural Three.js study, no embedded third-party photographs.
// X left/right when facing the south gate; the visitor enters down -Z.
export function build(api) {
 const T=api.T,scene=new T.Scene(),PI=Math.PI,Q=PI/2;
 const W='#ffefcf',wall='#f1bd67',ochre='#cc8842',dark='#49322b',teal='#13564f',iron='#46484c',tin='#90a5a9',red='#bc2730',roof='#c73734';
 let seed=1114;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(rand()*a.length)];
 const targets=new Map(),memo=new Map(),get=(key,fn)=>{if(!memo.has(key))memo.set(key,fn());return memo.get(key)};
 const point=(x,y,z)=>new T.Vector3(x,y,z);
 scene.background=new T.Color('#c4e3f5');scene.fog=new T.FogExp2('#dfdfd5',.0092);
 scene.add(new T.HemisphereLight(0xfff8ef,0xcab2a3,1.72));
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
 const terracotta=surface('floor',8,8,['#704432','#b97d5a','#b87b58','#bc825d','#c3926a','#c08966'],[11,20]);
 
 const concrete=surface('path',8,8,['#766f65','#ccc1b3','#cdbcae','#c2b8ab','#c9bcac'],[20,2]);
 const ceiling=surface('ceiling',18,10,['#493c39','#665c54','#756a5f','#8e7a6a','#8c7c69'],[1,12]);
 function arch(x,z,width,base,top,depth,c){
   const r=width/2;const geo=get('arch'+width+','+base+','+top+','+depth,()=>{
    const s=new T.Shape();
    s.moveTo(-r,0);s.absarc(0,0,r,PI,0,true);s.lineTo(r,top-base);s.lineTo(-r,top-base);s.closePath();
    return new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:20});
   });
   paint(geo,x,base,z-depth,1,1,1,c);
 }
 const clock=tex('clock',768,768,(a,w,h)=>{
   a.translate(w/2,h/2);
   function ring(r,c,width){a.beginPath();a.arc(0,0,r,0,2*PI);if(width){a.lineWidth=width;a.strokeStyle=c;a.stroke()}else{a.fillStyle=c;a.fill()}}
   ring(383,'#fcf1ce');ring(369,'#b68345',14);ring(343,'#fff9ea');ring(264,'#16417c',42);
   a.fillStyle='#113471';a.font='bold 85px Arial';for(let j=1;j<=12;j++){
     a.fillText(j,302*Math.sin(j*PI/6),-302*Math.cos(j*PI/6)+1)
   }
   for(let j=0;j<60;j++){a.rotate(PI/30);a.fillRect(-2.5,224,5,j%5===0?16:8)}
   a.font='bold 36px Arial';a.fillStyle='#b23236';a.fillText('ASIA',0,-140);
   a.lineCap='round';a.strokeStyle='#16366a';a.lineWidth=23;
   a.beginPath();a.moveTo(-135,-81);a.lineTo(0,0);a.lineTo(39,-210);a.stroke();ring(25,'#17356a');ring(10,'#cea054');
 },{unlit:true});
 const relief=tex('gilded frame',512,512,(a,w,h)=>{
   a.translate(256,256);a.fillStyle='#fee6be';a.strokeStyle='#b97840';a.lineWidth=3;
   for(let i=0;i<4;i++){
     a.rotate(Q);a.beginPath();a.moveTo(30,233);a.lineTo(230,233);a.lineTo(230,28);a.lineTo(177,28);a.arc(0,0,179,.155,Q-.155);a.closePath();a.fill();a.stroke()
   }
   a.beginPath();a.arc(0,0,160,0,2*PI);a.lineWidth=8;a.strokeStyle='#fbdeb0';a.stroke()
 });
 // South plaza, wave installation from February 2026.
 box(0,-.18,-10,250,.3,250,'#979793');face(terracotta,0,.007,-32,34,66,0,-Q);
 face(concrete,0,.002,3.5,108,4,0,-Q);
 box(0,-.008,9.55,210,.032,8.25,'#585c63');
 for(let j=-9;j<=9;j++)box(j*5,.011,9.5,2.2,.018,.1,'#f4e1ad');
 for(let x of [-16,-3.4,16])for(let j=0;j<11;j++)box(x,.013,6+j*.68,2.8,.02,.32,'#e3dbcf');
 for(let j=-10;j<=10;j++){box(j*5,.06,5.57,4.94,.13,.13,'#bbbab4');box(j*5,.06,13.68,4.94,.13,.13,'#bbbab4')}
 const ripples=tex('water',1536,768,(a,w,h)=>{
   a.fillStyle='#1549a0';a.fillRect(0,0,w,h);
   for(let j=0;j<9;j++){
     a.fillStyle=['#125aba','#2cb8e4','#7dd6ef','#efe390','#42bade','#1d75c5','#0a469f','#52bcde','#12598e'][j];
     a.beginPath();a.moveTo(0,h);
     for(let x=0;x<=w;x+=4)a.lineTo(x,70+80*j+40*Math.sin(x/90+j*2.25)+14*Math.cos(x/52-j));
     a.lineTo(w,h);a.closePath();a.fill()
   }
   a.fillStyle='#fff4';for(let x=0;x<w;x+=34)a.fillRect(x,0,1,h);
   for(let y=0;y<h;y+=34)a.fillRect(0,y,w,1)
 });
 face(ripples,0,.015,31.25,65,35,0,-Q);
 // Tower, cornices, pilasters, radial ornament, louvers, roof finials.
 const tz=-4.8,tw=8.6;
 box(0,13.45,tz,tw,11.5,tw,wall);
 for(let [y,w,h,c] of [[18.94,8.92,.24,W],[19.18,9.18,.24,ochre],[19.43,9.52,.3,W],[19.71,9.75,.2,wall],[20.49,8.5,1.65,wall],[21.38,9.32,.23,W],[21.62,10.13,.22,'#eacba1'],[21.77,10.67,.17,W],[21.9,10.86,.09,'#802923']])box(0,y,tz,w,h,w,c);
 for(let i=0;i<4;i++){
   const theta=i*Q,S=Math.sin(theta),C=Math.cos(theta);
   function pane(u,y,d,w,h,l,c){box(u*C+d*S,y,tz-u*S+d*C,w,h,l,c,0,theta)}
   face(relief,4.324*S,15.39,tz+4.324*C,6.82,6.82,theta);
   face(clock,4.385*S,15.39,tz+4.385*C,4.37,4.37,theta);
   pane(0,11.93,4.41,6.3,.18,.24,W);pane(0,20.54,4.31,5.62,.77,.15,W);
   pane(0,20.54,4.407,5.37,.56,.06,'#49393a');
   for(let j=-14;j<=14;j++)pane(.178*j,20.54,4.44,.034,.55,.07,'#765745');
   for(const s of [-1,1]){
      pane(s*3.58,13.29,4.35,.42,5,.24,W);pane(s*3.58,15.87,4.44,.64,.17,.37,'#f3d7ae');
      pane(s*3.58,16.11,4.39,.57,.49,.35,W);pane(s*3.58,17.93,4.39,.42,1.49,.29,W);
      pane(s*3.58,17.41,4.49,.6,.13,.39,'#f3d7ae');pane(s*3.58,17.22,4.45,.45,.15,.31,W);
      pane(s*3.48,20.49,4.38,.39,1.65,.29,W);
      for(let j=-1;j<=1;j++)pane(s*3.58+j*.115,18.12,4.56,.038,.8,.04,'#d6b281')
   }
 }
 paint(new T.ConeGeometry(Math.SQRT2/2,1,4,1,false,PI/4),0,22.61,tz,10.98,1.38,10.98,roof);
 for(const s of [-1,1])for(const h of [-1,1]){
   edge([0,23.31,tz],[s*5.49,21.94,tz+h*5.49],.14,'#a6272b');
   pole(5.44*s,22.12,tz+5.44*h,.078,.4,'#896151');
 }
 pole(0,23.88,tz,.12,1.36,'#9f805a');
 for(let j=0;j<4;j++)ball(0,23.49+.23*j,tz,.41-j*.08,.19,.41-j*.08,'#aa7d48');
 const flag=tex('flag',300,200,(a,w,h)=>{
   a.fillStyle='#dc1626';a.fillRect(0,0,w,h);a.fillStyle='#ffdf2d';a.beginPath();
   for(let i=0;i<10;i++){let r=i%2?23:60;a.lineTo(150+Math.sin(i*PI/5)*r,100-Math.cos(i*PI/5)*r)}a.fill()
 });
 const banner=tex('Tet',128,1024,(a,w,h)=>{
   a.fillStyle='#bd1625';a.fillRect(0,0,w,h);a.fillStyle='#ffcf53';a.font='bold italic 46px serif';
   ['Chúc','Mừng','Năm','Mới','2026'].forEach((v,i)=>a.fillText(v,64,164+i*146,117));
   for(let i=0;i<50;i++){a.beginPath();a.arc(rand()*w,rand()*95+(i%2?920:0),rand()*6+2,0,2*PI);a.fill()}
 });
 // Main tunnel: open all the way through; narrower arcades carry the lower commercial wings.
 arch(0,2.7,5.62,4.53,10.55,.32,wall);arch(0,2.72,5.43,4.53,7.68,1.31,wall);
 paint(new T.TorusGeometry(2.745,.056,5,44,PI),0,4.53,2.74,1,1,1,W);
 arch(0,1.41,5.43,4.53,7.64,9.88,'#9e754c');
 box(0,10.62,2.54,9.2,.16,.57,W);
 box(0,8.91,2.74,1.38,2.03,.12,W);box(0,8.91,2.84,1.19,1.84,.12,'#48635e');
 
 // Biên Hòa pottery: freehand animal silhouettes, not reproductions of the relief.
 const ceramic=tex('pottery',320,512,(a,w,h)=>{
    a.fillStyle='#385548';a.fillRect(0,0,w,h);a.strokeStyle='#f7da9c';a.lineWidth=5;a.strokeRect(6,6,308,500);
    a.fillStyle='#efd095';a.strokeStyle='#9a7953';a.lineWidth=4;
    function draw(d){const path=new Path2D(d);a.fill(path);a.stroke(path)}
    draw('M100 95 Q26 89 27 23 Q47 62 119 66 L197 66 Q275 62 292 23 Q287 89 218 95 Q272 87 295 112 Q246 153 217 139 L196 208 Q160 233 125 208 L103 139 Q74 151 25 112 Q48 87 100 95 Z');
    draw('M109 195 Q161 171 210 195 Q224 244 160 238 Q95 244 109 195 Z');
    draw('M28 371 Q94 240 204 339 L266 286 Q265 362 296 411 L211 382 Q82 455 28 371Z');
    draw('M118 303 Q176 255 221 315 L182 327 Z');draw('M143 396 L183 426 Q119 448 100 409Z');
    a.fillStyle='#4a523b';
    for(let [x,y] of [[113,127],[205,127],[137,211],[182,211],[77,354]]){a.beginPath();a.arc(x,y,9,0,PI*2);a.fill()}
    for(let i=0;i<3;i++){a.strokeStyle='#e0c58c';a.beginPath();a.moveTo(25,452+13*i);a.bezierCurveTo(119,398+i*13,198,511+i*13,291,447+i*13);a.stroke()}
 });
 face(ceramic,0,8.91,2.91,1.176,1.834);

 face(sign('CHỢ BẾN THÀNH',null,'#c42428',114),0,11.23,2.86,8.26,1.46);
 for(let s of [-1,1]){
   box(3.66*s,5.27,2.12,1.7,10.55,1.16,wall);
   box(2.77*s,2.27,-2.89,.16,4.54,11.23,'#cdae79');
   box(3.5*s,3.58,-4.01,1.4,7.16,10.7,'#b79766');
   box(s*2.761,2.28,2.734,.094,4.56,.1,W);
   box(8.05*s,4.16,1.58,7.11,8.32,1.35,wall);box(8*s,8.38,1.58,7.42,.18,1.71,W);
   box(7.79*s,1.62,2.29,4.57,3.24,.1,'#163832');box(7.79*s,2.74,2.36,4.57,1.15,.08,'#277466');
   for(let j=0;j<7;j++)box(7.79*s,2.18+.155*j,2.42,4.57,.034,.04,teal);
   for(let j=0;j<6;j++)for(let k=0;k<2;k++){
    let x=(5.86+j*.77)*s; box(x,3.67+.46*k,2.31,.78,.48,.14,W);
    for(let i of [-1,1])box(x+i*.16,3.67+.46*k,2.4,.37,.07,.03,'#826747',0,0,-.49*i)
   }
   box(7.74*s,6.13,2.33,1.12,1.19,.15,W);box(7.74*s,6.13,2.45,.96,1.02,.1,'#5b7059');
   for(let i=0;i<6;i++)ball(7.74*s+Math.sin(i)*.18,6.13+Math.cos(i)*.21,2.55,.23,.3,.11,'#f2bc68');
   for(let [x,h,z] of [[4.2,10.8,2.89],[10.92,8.63,2.5]]){
    box(s*x,h*.5,z,1.4,h,.37,W);face(banner,x*s,h*.51,z+.209,1.08,h*.965);
    for(let a of [-1,1])box(s*x+.74*a,h*.5,z+.12,.22,h+.2,.41,W)
   }
   pole(s*4.53,12.74,2.36,.061,4.87,iron);
   if(s===1)face(flag,5.75,14.23,2.32,2.45,1.64,.06,.05);
   else box(-5.3,13.79,2.43,1.52,2.46,.025,'#d51f28',.03,.1,-.05);
   for(let j=0;j<9;j++){
    const x=s*(13.67+4.09*j);
    box(x,2.77,-.35,4.13,5.54,1,wall);
    box(x,2.65,.21,3.88,4.33,.1,teal);
    box(x,1.85,.26,3.57,2.71,.1,'#5e8485');box(x,.46,.44,3.92,.91,.79,'#bc8a56');box(x,.95,.44,3.99,.1,.8,W);
    for(let a of [-1,1])box(x+a,2.12,.35,.065,2.27,.08,'#354e49');
    arch(x,1.47,3.66,3.27,5.73,1.28,'#fae9ce');
    box(x+s*2.037,2.81,.84,.45,5.62,1.26,'#f8ead4');box(x,5.79,.82,4.15,.18,1.49,W);
    if(j%2===0){pole(x,6.87,.57,.039,2.3,iron);box(x+.3,7.24,.57,.58,1.48,.031,pick([red,'#ffa828','#3783b8']),.05,.12,-.17)}
   }
   for(let j=0;j<3;j++){
     let x=s*(14.3+11.12*j);
     for(let a of [-1,1]){box(x+a*2.77,6.72,-32,5.98,.15,61,roof,0,0,-a*.34);
       for(let k=0;k<4;k++)box(x+a*(.72+k*1.3),7.54-.46*k,-32,.058,.053,61,'#dd6151')}
     box(x,7.78,-32,.27,.2,61,'#f16e55')
   }
 }
 // Roof ribs and the raised spine, separated from the tower.
 for(let s of [-1,1]){
    const ang=Math.atan(.43);
    box(s*4.72,7.04,-36,7.67,.19,54,roof,0,0,-s*ang);
    face(ceiling,s*4.72,6.92,-36,7.68,54,0,-Q,'white',0);
    let pending=targets.get(plane.uuid+ceiling.uuid);
    const A=new T.Matrix4().makeRotationZ(-s*ang).multiply(new T.Matrix4().makeRotationX(-Q));A.scale(point(7.7,54,1));A.setPosition(s*4.72,6.92,-36);
    pending.matrices[pending.matrices.length-1]=A;
    box(1.25*s,8.75,-36,.21,.71,54,'#fae0bc');
    for(let j=0;j<13;j++)box((1.26+.565*j)*s,8.25-.243*j,-36,.05,.07,54,'#463d36');
    box(s*.7,9.32,-36,1.63,.11,54,'#eeb585',0,0,-s*ang);
    for(let j=0;j<6;j++)box(s*(.09+j*.257),9.5-j*.11,-36,.055,.085,54,'#875037');
    for(let j=0;j<12;j++){
      let z=-9.2-j*4.69;
      box(4.77*s,6.69,z,7.86,.38,.33,'#d39a45',0,0,-s*ang);
      box(1.29*s,8.58,z,.31,.99,.35,'#db9f51');
      box(.71*s,9.07,z,1.83,.25,.27,'#dba351',0,0,-s*ang);
      box(5.54*s,2.87,z,.35,5.74,.42,'#c28846');
      edge([5.54*s,4.19,z],[3.52*s,7.08,z],.27,'#d39a45',cube);
      box(3.58*s,3.9,z-2.35,.23,.22,4.77,'#ac713b');
      box(2.28*s,3.71,z-2.35,.06,.061,3.48,'#fff2d0',0,0,0,bright)
    }
 }
 box(0,4.92,-62,30,10,.33,'#70543e');
 box(0,2.66,-61.7,3.98,5.32,.24,'#392d2a');
 for(let k of [-1,1]){
  // Recessed gate panels, skirting and a shaded threshold.
  box(k*2.635,.18,-2.72,.15,.36,10.65,'#745039');
  for(let j=0;j<4;j++){
    let z=-.151-j*2.19;
    box(k*2.642,2.08,z,.039,2.847,1.77,'#886a51');
    box(k*2.62,2.08,z,.029,2.664,1.59,'#3a554c');
    for(let l=0;l<8;l++)box(k*2.58,2.08,z-.71+l*.204,.035,2.667,.036,'#688076');
    box(k*2.61,3.71,z,.09,.166,1.88,'#efd9b3');
    shade(k*2.39,z,2.72,4.42)
  }
  for(let j=0;j<6;j++){
   let z=-12.5-j*8.7;
   edge([k*1.06,8.16,z],[k*.92,4.63,z],.017,iron);
   paint(spike,k*.92,4.56,z,.381,.171,.381,iron);
   paint(round,k*.92,4.454,z,.16,.13,.16,'#fff4bf',0,0,0,bright)
  }
 }
 for(let k=0;k<3;k++)shade(0,.84-k*3.81,9.68,6.12);
 for(let j=0;j<2;j++)box(0,6.954,-.283-j*4.76,.18,.08,1.87,'#fff6cd',0,0,0,bright);

 // Interior ensemble. The order, dimensions and positions of the stalls are illustrative, not a floor plan.
 const clothes=['#f0ce80','#eea775','#217680','#cc4961','#792c45','#467db0','#f7eee0','#d7584e','#38556a','#3e7084','#647e47','#b95381'];
 const pattern=tex('indigo',192,384,(a,w,h)=>{
   a.fillStyle='#ede7de';a.fillRect(0,0,w,h);a.fillStyle='#9b7863';
   for(let x=0;x<6;x++)for(let y=0;y<12;y++){
    a.save();a.translate(16+x*32,16+y*32);a.rotate(PI/4);a.fillRect(-8,-8,16,16);a.fillStyle='#fffbef';a.fillRect(-4,-4,8,8);a.restore()
   }
   for(let i=0;i<10;i++){a.fillStyle='#5a1c233c';a.fillRect(rand()*w,0,rand()*4+1,h)}
 });
 const blossoms=tex('blossoms',256,512,(a,w,h)=>{
   a.fillStyle='#fffcf5';a.fillRect(0,0,w,h);
   for(let i=0;i<24;i++){
    a.save();a.translate(rand()*w,rand()*h);a.rotate(rand()*PI);
    a.strokeStyle='#856450';a.lineWidth=3;a.beginPath();a.moveTo(0,0);a.lineTo(18,48);a.stroke();
    for(let j=0;j<5;j++){a.rotate(PI*.4);a.fillStyle='#9a6868';a.beginPath();a.ellipse(0,9,5,10,0,0,PI*2);a.fill()}
    a.fillStyle='#ffd6af';a.beginPath();a.arc(0,0,4,0,2*PI);a.fill();a.restore()
   }
 });
 const food=['#7d3e1c','#48261c','#d7994c','#b55422','#e0be83','#8a3828'];
 const trays=new T.CylinderGeometry(.5,.36,1,14),bowl=new T.CylinderGeometry(.5,.22,1,12);
 function bowlOf(x,y,z,t){
   paint(bowl,x,y+.065,z,.251,.13,.251,'#f1ede4');
   pole(x,y+.131,z,.226,.01,t?'#8f4427':'#ebac64');
   for(let a=0;a<4;a++)ball(x+rand()*.11-.05,y+.144,z+rand()*.125-.062,.058,.026,.048,pick(['#d9ce84','#e2dbba','#528348','#428147']));
   for(let s of [-1,1])edge([x+.09,y+.14,z-.11+s*.024],[x-.14,y+.17,z+.11+s*.024],.009,'#b77943')
 }
 function stool(x,z,c){
   box(x,.47,z,.3,.055,.31,c);
   for(let s of [-1,1])for(let k of [-1,1])edge([x+s*.15,.025,z+k*.15],[x+s*.106,.46,z+k*.106],.034,c,cube);
   for(let s of [-1,1])box(x+s*.13,.21,z,.035,.041,.26,c);
   shade(x,z,.72,.72)
 }
 const signs=[
  ['VẢI ÁO DÀI','LỤA • GẤM'],['VẢI HOA','KHĂN LỤA'],['CÀ PHÊ','HẠT ĐIỀU'],
  ['TRÁI CÂY SẤY','ĐỒ KHÔ'],['NÓN LÁ','TÚI THÊU'],['BÚN RIÊU','BÁNH CANH CUA'],
  ['BÁNH BÈO','CHÈ'],['VẢI GẤM','CÀ PHÊ'],['ĐỒ KHÔ','VẢI HOA'],['TÚI THÊU','NÓN LÁ'],['CHÈ','BÁNH BÈO']
 ];
 const archFrame='#6e594a';
 for(let s of [-1,1])for(let j=0;j<11;j++){
   const z=-11.65-4.69*j,side=-Q*s,menu=signs[j][s<0?0:1],t=[0,0,1,1,2,3,3,0,1,2,3][j],X=s*2.21;
   const color=pick(['#ab2136','#a65525','#224d6d','#296554','#983549']);
   box(4*s,1.87,z,3.85,3.74,4.53,'#705442');
   box(3.46*s,2,z,2.84,3.41,4.43,'#4f433b');
   box(2.1*s,.48,z,.96,.96,4.41,t===3?'#7b9bac':'#8b542c');
   box(2.1*s,.96,z,1.06,.07,4.48,t===3?tin:'#e0bd83');
   box(2.37*s,3.64,z,1.27,.09,4.49,'#47362b');box(2.36*s,3.76,z,1.27,.12,4.49,'#867166');
   for(let k of [-1,1])pole(1.97*s,1.84,z+k*2.191,.063,3.68,archFrame);
   box(1.79*s,3.71,z,.09,.62,4.37,W);
   if(j<7)face(sign(menu,color,'#fff6dd',113),1.735*s,3.71,z,4.28,.58,side);
   else box(1.73*s,3.71,z,.071,.47,4.26,color);
   for(let k of [-1,1]){
     box(1.8*s,3.4,z+k*.92,.15,.1,1.57,'#fffbef',0,0,0,bright);
     box(1.94*s,1.99,z+k*.92,.1,2.14,.041,tin)
   }
   shade(1.95*s,z,2.73,6.6);
   if(t===0){
     for(let k=0;k<25;k++){
       const u=z-2.055+k*.171,c=pick(clothes),l=1.16+rand()*.74;
       box(s*1.91,3.31-l/2,u,.17,l,.172,c);
       if(j<3)face(k%3?pattern:blossoms,s*1.807,3.31-l/2,u,.163,l,side,0,c);
       box(s*1.74,3.31-l,u,.206,.038,.17,'#b69b70');
     }
     for(let k=0;k<8;k++){
       let n=3+Math.floor(rand()*5);
       for(let a=0;a<n;a++){
        const c=pick(clothes);
        box(s*(1.8+.04*rand()),1.027+.072*a,z-1.93+k*.55,.56,.066,.515-rand()*.05,c,0,(rand()-.5)*.14);
        if(j<3)box(s*1.511,1.038+.072*a,z-1.94+k*.55,.018,.014,.44,pick(['#ce9668','#dfc78b','#b25b57']))
       }
     }
     if(j<3){box(s*1.534,.525,z,.031,.243,1.47,'#f6d58a');face(sign(menu,'#922d42','#fff5d4',132),s*1.511,.525,z,1.44,.227,side)}
     for(let k=0;k<12;k++)box(s*1.57,.51,z-1.96+k*.355,.085,.86,.331,pick(clothes),.05,.03,.017)
   } else if(t===1){
      for(let h=0;h<4;h++){
       let Y=1.4+h*.47;box(1.92*s,Y,z,.48,.046,4.28,ochre);
       for(let k=0;k<15;k++){
         let zz=z-1.938+k*.277,w=.209+rand()*.05,c=pick(food);
         box(1.89*s,Y+.177,zz,.23,.309,w,c);
         box(1.755*s,Y+.192,zz,.038,.14,w*.76,pick(['#e8bd70','#f1dec1','#cf9163','#edc676']));
         box(1.742*s,Y+.192,zz,.049,.041,w*.59,c);
         box(1.88*s,Y+.341,zz,.17,.026,w,W)
       }
      }
      for(let k=0;k<7;k++){
        let zz=z-1.86+.62*k,c=pick(food);
        paint(trays,1.625*s,1.083,zz,.545,.188,.545,'#b58043');
        pole(1.625*s,1.176,zz,.49,.017,c);
        for(let h=0;h<(j<4?22:4);h++){
          let ang=h*2.4,r=.041*Math.sqrt(h);
          ball(1.625*s+Math.cos(ang)*r,1.238-r*.24,zz+Math.sin(ang)*r,.088,.061,.077,h%4?c:'#ce9450',pebble)
        }
        box(1.365*s,1.108,zz,.031,.093,.185,W);
        if(j<4)face(sign(menu,'#ffe9be','#56270e',126),1.345*s,1.112,zz,.195,.061,side)

      }
   } else if(t===2){
      if(menu==='NÓN LÁ'){
        for(let k=0;k<6;k++)for(let h=0;h<3;h++){
           let u=z-1.825+k*.726;
           paint(spike,1.839*s,1.55+h*.665,u,.598,.276,.598,pick(['#edcc8d','#f8e4ac','#deb174']),0,0,s*1.27);
           paint(tube,1.938*s,1.49+h*.665,u,.616,.62,.37,'#c09559',0,side)
        }
        for(let k=0;k<6;k++)for(let h=0;h<3;h++)paint(spike,1.846*s,1.117+.059*h,z-1.78+.7*k,.57,.244,.57,'#e8c383');
      }else{
       for(let k=0;k<8;k++)for(let h=0;h<3;h++){
        let u=z-1.818+k*.518,Y=1.34+.707*h,c=pick(clothes);
        paint(tube,1.9*s,Y+.223,u,.175,.241,.27,'#9f753e',0,side);
        box(1.887*s,Y,u,.18,.39,.423,c);
        face(blossoms,1.773*s,Y,u,.393,.341,side,0,c)
       }
      }
   } else {
      // A compact food counter with stainless pots, stacked bowls and herbs.
      box(1.59*s,.58,z,.087,.62,4.07,color);box(1.91*s,1.02,z,.97,.058,4.42,tin);
      face(sign(menu,color,'#fff6dd',115),1.53*s,.59,z,3.55,.54,side);
      for(let k=0;k<3;k++){
        const u=z+.69+.55*k;
        pole(1.799*s,1.217,u,.429,.337,tin);
        pole(1.799*s,1.4,u,.446,.048,'#cbd3cf');
        pole(1.799*s,1.45,u,.085,.055,iron);
        for(let h of [-1,1])box(1.799*s,1.303,u+h*.24,.14,.035,.067,iron)
      }
      for(let k=0;k<5;k++)bowlOf(1.596*s,1.047,z-1.834+.423*k,k%2);
      for(let k=0;k<9;k++){
        let u=z-1.88+.477*k;
        for(let h=0;h<4;h++)paint(bowl,1.9*s,1.753+h*.047,u,.239,.107,.239,k%3?'#f1e9db':'#4b8785');
        pole(1.85*s,1.175,u,.113,.251,'#97502e');
        if(k<5)for(let v=0;v<5;v++)box(1.845*s,1.385,u-.036+v*.018,.011,.251,.011,'#e7be83',(v-2)*.089,.022,.016);
        else pole(1.85*s,1.3,u,.08,.09,'#b43626')
      }
      box(1.84*s,1.654,z,.445,.049,4.33,'#aabdc1');
      box(1.85*s,2.518,z,.4,.053,4.33,'#c2d1ca');
      for(let k=0;k<10;k++){
       let u=z-1.94+.426*k;
       ball(1.895*s,2.603,u,.345,.154,.242,pick(['#47743e','#97a12d','#b6943e','#ba6543']))
      }
      if(j<7)stool(s*1.229,z+.79,s===1?red:'#38588a');
   }
 }
 // People, scooters, seasonal apricot blossoms and low flower boats.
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
 for(let [x,z,angle,hat,bag] of [[-7,15,.14,1,0],[-7.9,15.23,.84,0,1],[-11,17,-2,1,0],[8.87,19.3,-2.17,0,1],[9.71,19.32,-2.2,0,1],[3.37,4.7,2,0,0],[-4.4,4.26,-1,1,0],[12,3.19,-1,1,0],[-14,3,-1.4,0,1],[1.71,-4,2.83,0,1],[-1.68,-6.1,.3,1,0],[1.08,-14.73,Q,0,1],[-1.09,-18.8,-Q,0,0],[-1.03,-26.73,-Q,1,0],[1.09,-31.17,Q,0,1],[-.79,-33.22,-1.6,0,1],[.79,-42.72,2.5,0,0],[-.88,-43.2,1.2,1,0],[.93,-50.54,Q,0,1],[-.51,-54,.8,0,0]])visitor(x,z,angle,pick(clothes),hat,bag);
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
 for(let s of [-1,1]){
   for(let k=0;k<3;k++)scooter(s*(7.7+k*2.5),4.35-.24*k,pick([red,teal,'#e9d5b7','#363445']));
   for(let k=0;k<4;k++){
    let x=s*(12.39+k*11);
    pole(x,4.43,5.11,.094,8.86,'#375350');
    pole(x,.48,5.11,.21,.9,'#325047');edge([x,8.64,5.11],[x,9.11,6.66],.056,'#325047');
    box(x,9.08,6.55,.274,.147,.893,iron)
   }
   let x=s*6.71;
   pole(x,.389,3.19,.866,.778,'#8f4d2e');pole(x,.734,3.19,.94,.12,ochre);pole(x,1.51,3.19,.125,1.93,'#5f4233');
   shade(x,3.19,4.47,2.72);
   for(let k=0;k<13;k++){
     let u=x+rand()*2.51-1.23,y=2.21+rand()*1.47,v=2.93+rand()*.79;
     edge([x,1.24,3.19],[u,y,v],.047,'#724732');
     for(let j=0;j<17;j++)ball(u+rand()*.79-.407,y+rand()*.53-.21,v+rand()*.57-.25,.178,.151,.153,pick(['#ffcb11','#e79a11','#ffd642','#c18017','#ffc123']),pebble)
   }
   for(let k=0;k<2;k++){
     const xb=s*(5.231+k*5.79),zb=17.03+k*3.16;
     shade(xb,zb,5.57,1.69);
     ball(xb,.494,zb,4.57,.78,1.116,'#7a4026');
     box(xb,.39,zb,3.48,.38,1.01,'#773c25');
     for(let h of [-1,1]){
       box(xb+h*1.096,.206,zb,.121,.412,.93,dark);
       edge([xb+h*1.62,.443,zb],[xb+h*2.338,1.088,zb],.29,'#7a4026',cube,.37)
     }
     for(let h=-5;h<=5;h++){
       let u=xb+.321*h,y=.85+rand()*.31;
       pole(u,.79,zb,.298,.51,'#8b6642');ball(u,y,zb,.428,.481,.55,'#597435');
       const c=pick(['#e54825','#f7b929','#dd5577','#fff1bc']);
       for(let j=0;j<7;j++)ball(u+rand()*.345-.155,y+.189+rand()*.189,zb+rand()*.46-.24,.163,.166,.153,c,pebble)
     }
   }
 }
 // A loose urban backdrop, deliberately without invented storefront names.
 for(let s of [-1,1])for(let j=0;j<14;j++){
   let x=s*(57.9+rand()*6.14),z=-47+j*6.83,h=9+rand()*21,c=pick(['#caae98','#ced1c9','#e3c9ae','#9fa8a7','#cfb593','#c5bfb7']);
   box(x,h/2,z,9,h,6.75,c);box(x,h,z,9.29,.234,6.97,W);
   for(let y=2.51;y<h-1;y+=3.08){
     box(x-s*4.59,y,z,.26,1.86,5.62,'#69818a');box(x-s*4.72,y-1.027,z,.81,.11,6.019,W);
     for(let p of [-1,1])box(x-s*4.74,y,z+p*1.28,.126,2.021,.12,'#b4bcb8')
   }
 }
 for(let j=-10;j<=10;j++){
   let h=8+rand()*17;
   box(j*6.87,h*.5,59,6.79,h,9,pick(['#bfa89b','#cebaa1','#b3aea2','#babfba']));
   for(let y=2;y<h-1;y+=3)box(j*6.87,y,54.37,5,1.84,.43,'#71878e')
 }
 for(let [z,power] of [[-6,5],[-13,12],[-22,12],[-35,13]]){
   const light=new T.PointLight('#ffe2b6',power,10,2);light.position.set(0,3,z);scene.add(light)
 }
 for(const {geo,material,matrices,colors} of targets.values()){
   const obj=new T.InstancedMesh(geo,material,matrices.length);
   matrices.forEach((m,i)=>{obj.setMatrixAt(i,m);obj.setColorAt(i,col.set(colors[i]))});
   obj.computeBoundingSphere();scene.add(obj)
 }
 const shot=(time,position,target,title,caption)=>({time,position,target,title,caption});
 const shots=[
   shot(0,[6.2,4.91,33.2],[0,10.48,0],'Cửa Nam','Từ quảng trường Quách Thị Trang, nhìn theo tháp đồng hồ để tìm lối vào.'),
   shot(6,[2.7,7.88,24.2],[0,12.36,0],'Từ quảng trường','Những dải sóng xanh và thuyền hoa gợi lại dịp Tết 2026.'),
   shot(11,[-4.19,13.35,14.2],[0,15.26,-.28],'Nhịp đồng hồ','Kim và số xanh nổi trên nền sáng, dưới mái ngói đỏ và các đường gờ trắng.'),
   shot(17,[-1.32,2.65,13.12],[0,5.55,1.17],'Qua vòm lớn','Trên cửa có hình đầu bò và cá chép, gợi lại phù điêu gốm Biên Hòa do Lê Văn Mậu sáng tác.'),
   shot(22,[0,1.81,1.21],[0,2.43,-12.2],'Đổi ánh sáng','Vì kèo vàng nổi bật phía dưới sống mái. Từ cửa Nam, chuyến đi theo một lối minh họa qua vải, hàng khô, quà lưu niệm và các quầy ăn; không phải sơ đồ từng sạp.'),
   shot(27,[.14,1.69,-9.83],[-1.11,1.93,-12.62],'Dãy vải','Cửa Nam nổi tiếng với hàng vải. Tìm họa tiết hoa trên các súc vải cạnh những chồng lụa.'),
   shot(31,[.16,1.67,-15.44],[-1.69,1.71,-16.6],'Lụa và vải hoa','Súc vải dài treo phía trên, các xấp vải gấp để sát lối đi.'),
   shot(36,[-.41,1.55,-20.32],[1.68,1.28,-21.12],'Hàng khô','Cà phê, hạt điều và trái cây sấy được bày trên quầy và kệ cao phía sau.'),
   shot(41,[.16,1.67,-28.16],[-1.36,1.93,-30.26],'Quà mang về','Nhìn sang dãy nón lá và túi thêu trước khi đi tiếp tới hàng ăn.'),
   shot(46,[-.14,1.72,-34.13],[1.53,1.15,-34.92],'Ăn giữa chợ','Những chiếc ghế thấp cạnh quầy bánh canh cua. Bên kia là bún riêu.'),
   shot(50,[.36,1.59,-38.42],[-1.55,1.32,-39.17],'Quầy bánh bèo','Ngoài món nước, ở khu ăn uống còn có bánh bèo và các món chè.')
 ];
 return {
   id:'benthanh',title:'Chợ Bến Thành',subtitle:'Từ tháp đồng hồ đến hàng ăn giữa chợ',scene,shots,
   source:[
    {title:'Phường Bến Thành · Phù điêu gốm ở bốn cửa chợ',url:'https://phuongbenthanh.gov.vn/phuong-ben-thanh-tphcm-noi-luu-giu-ky-uc-tram-nam-bai-1-trung-tam-giao-thuong-giao-thong-va-van-hoa/'},
    {title:'Du lịch TP.HCM · Chợ Bến Thành',url:'https://hello.hochiminhcity.gov.vn/vi/discover/cho-ben-thanh'},
    {title:'Visit HCMC · Các cửa và nhóm hàng',url:'https://visithcmc.vn/explore-ben-thanh-market-an-attractive-destination-for-your-trip-to-ho-chi-minh-city-2/'},
    {title:'Nhân Dân · Ảnh toàn cảnh và Cửa Nam, tháng 2/2026',url:'https://nhandan.vn/anh-cho-ben-thanh-voi-dien-mao-moi-tro-thanh-diem-check-in-hut-khach-tai-thanh-pho-ho-chi-minh-post941397.html'},
    {title:'Dân Trí · Quảng trường và tháp đồng hồ',url:'https://dantri.com.vn/thoi-su/quang-truong-song-nuoc-cho-ben-thanh-mo-cua-nguoi-dan-hao-hung-check-in-20260204105546015.htm'},
    {title:'Tuổi Trẻ · Các sạp vải cận Tết',url:'https://news.tuoitre.vn/ho-chi-minh-citys-iconic-ben-thanh-market-heats-up-ahead-of-tet-10383526.htm'}
   ],
   note:'Dựng theo ảnh Cửa Nam và quảng trường dịp Tết 2026. Chỉ mô phỏng một lối tham quan; tỉ lệ, vị trí sạp, người, biển hàng, nhà phố và đồ trang trí là minh họa, không phải sơ đồ định vị.',
   spawn:{position:[0,1.7,25.5],target:[0,8.5,0]},bounds:{min:[-20,-45],max:[20,38]},
   allow:(x,z,eye=1.62)=>Math.abs(x)<20&&z<38&&z>(eye>3?7:-45)&&(z>5.52||Math.abs(x)<(z>2.91?3.06:z>-8.9?1.92:.94)),
   spots:[shots[0],shots[2],shots[3],shots[4],shots[5],shots[7],shots[8],shots[9],shots[10]].map(({title,caption,position,target})=>({title,caption,position,target}))
 }
}
