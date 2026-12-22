// Đường sách: all book jackets, signage, illustrations & dappled light are procedural.

// Authored botanical vignette and reconstructed entrance ensemble. No runtime fetches.
export function build({T}) {
 const scene=new T.Scene(),pi=Math.PI,TAU=2*pi,s=Math.sin,c=Math.cos,v=(...a)=>new T.Vector3(...a);
 let seed=1984;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296,r=(a,b)=>a+(b-a)*rnd(),pick=ls=>ls[Math.floor(rnd()*ls.length)];
 scene.background=new T.Color(0xfff1cf);scene.fog=new T.FogExp2(0xffe9c3,.024);
 scene.add(new T.HemisphereLight(0xfffdf5,0xffe9ca,1.66));const key=new T.DirectionalLight(0xffd89a,2.15);key.position.set(7,13,10);scene.add(key);
 const buckets=new Map(),geo={},up=v(0,1,0),tmp=new T.Object3D(),origin=new T.Matrix4();let frame=origin;
 function local(x,y,z,a,fn){const back=frame;frame=new T.Matrix4().multiplyMatrices(back,new T.Matrix4().makeRotationY(a).setPosition(x,y,z));fn();frame=back;}
 function pack(k,geometry,x,y,z,w,h,d,col,rot) {
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d);if(rot?.isQuaternion)tmp.quaternion.copy(rot);else tmp.rotation.set(...(rot||[0,0,0]));tmp.updateMatrix();
  if(!buckets.has(k))buckets.set(k,{g:geo[k]??=geometry(),arr:[]});
  buckets.get(k).arr.push([new T.Matrix4().multiplyMatrices(frame,tmp.matrix),new T.Color(col)]);
 }
 const box=(x,y,z,w,h,d,col,rot)=>pack('box',()=>new T.BoxGeometry(),x,y,z,w,h,d,col,rot);
 function oval(x,y,z,w,h,d,col,rot){pack('ov',()=>new T.SphereGeometry(1,8,5),x,y,z,w,h,d,col,rot)}
 function cyl(x,y,z,rt,rb,h,col,n=12,ang=0){const f=Math.round(32*rt/rb)/32;pack(n+':'+f,()=>new T.CylinderGeometry(f,1,1,n),x,y,z,rb,h,rb,col,[0,ang,0])}
 function rod(a,b,ra,rb,col,n=7){let diff=v(...b).sub(v(...a)),l=diff.length();if(l<.00001)return;const f=Math.round(8*rb/ra)/8;pack(n+':rod'+f,()=>new T.CylinderGeometry(f,1,1,n),...v(...a).lerp(v(...b),.5).toArray(),ra,l,ra,col,new T.Quaternion().setFromUnitVectors(up,diff.normalize()))}
 function curve(points,rad,color,n=12,end=rad){const ps=new T.CatmullRomCurve3(points.map(p=>v(...p))).getPoints(n);for(let i=1;i<=n;i++)rod(ps[i-1].toArray(),ps[i].toArray(),rad+(end-rad)*(i-1)/n,rad+(end-rad)*i/n,color,6)}
 const tex=(w,h,paint)=>{let q=document.createElement('canvas');q.width=w;q.height=h;let g=q.getContext('2d');paint(g,w,h);let m=new T.CanvasTexture(q);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return m};
 function pane(x,y,z,w,h,map,ang=0,flat=false){let m=new T.Mesh(new T.PlaneGeometry(w,h),flat?new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.31,toneMapped:false}):new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.37}));m.position.set(x,y,z);m.rotation.x=ang;m.applyMatrix4(frame);scene.add(m);return m}
 function sign(x,y,z,w,h,txt,bg,fg){
   let map=tex(1024,128,(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=fg;g.strokeStyle=fg;g.lineWidth=3;g.strokeRect(7,7,W-14,H-14);g.textBaseline='middle';g.textAlign='center';g.font='bold 76px "Times New Roman",serif';g.fillText(txt,W/2,70,W-48)});
   pane(x,y,z,w,h,map,0,true)
 }
 
 const bronze=0xb48743,wood=0x8b5637,walnut=0x52312b,ink=0x223331,moss=0x335e4c,paper=0xf1e3b5,stone=0xbdad91,coffee=0x462720;
 const inks=['#064754','#af4832','#ffbb42','#287f76','#376a96','#e9ae95','#872b3f','#28475b','#ead2aa','#608c87','#e99e37','#9e6145','#243045','#efe8d3','#488268'];
 const jackets=['DÒNG SÔNG','DƯỚI VÒM ME','MỘT THỜI','THÀNH PHỐ','NGÀY NẮNG','PHỐ','MÙA THƯ','LÁ VÀ HOA','CỬA SỔ','KHU VƯỜN','BƯU ẢNH','BÁNH MÌ','VỀ NHÀ','MÀU MƯA','BIỂN NHỎ','MỘT SỚM'];
 // World-space pavement; tile seams, aggregate and tamarind shadows.
 const paving=tex(512,3072,(g,W,H)=>{
  g.fillStyle='#756d60';g.fillRect(0,0,W,H);
  for(let j=0;j<300;j++)for(let i=-1;i<27;i++){g.fillStyle=pick(['#bfb3a2','#c6bba9','#c4b9ab','#baaf9f','#cac3b4','#bcae9d']);g.fillRect(i*20+(j%2)*10,j*10.24,19.8,10.03)}
  for(let i=0;i<29000;i++){g.fillStyle=pick(['#5a45302b','#fffcea55']);g.fillRect(r(0,W),r(0,H),r(.2,1.5),r(.2,1.4))}
  for(let i=0;i<108;i++){
   const A=r(36,506),B=r(0,H),rad=r(35,129),q=g.createRadialGradient(A,B,1,A,B,rad);q.addColorStop(0,'rgba(37,41,46,.5)');q.addColorStop(1,'rgba(34,38,39,0)');g.fillStyle=q;g.fillRect(A-rad,B-rad,rad*2,rad*2);
   for(let j=0;j<220;j++){g.fillStyle=pick(['#ffe7ac3a','#f5eaa428','#372c241a','#fff4bd36']);g.beginPath();g.ellipse(A+r(-rad,rad),B+r(-rad,rad)*.78,r(1,6),r(.53,2.42),r(0,pi),0,TAU);g.fill()}
  }
  for(let x of [129,375]){g.fillStyle='#8f7c64';g.fillRect(x,0,7,H);for(let z=0;z<H;z+=5){g.fillStyle='#5d5a51';g.fillRect(x+1,z,5,2)}}
  for(let h=0;h<800;h++){g.fillStyle=pick(['#8c7243','#bd7e37','#cba343','#ad9033']);g.beginPath();g.ellipse(r(60,450),r(0,H),r(1.2,3),.79,r(0,pi),0,TAU);g.fill()}
 });
 pane(0,0,-71.2,20,153.6,paving,-pi/2);
 box(0,-.23,-70,160,.44,195,0x877f6f);
 const photos=tex(1024,1536,(g,W,H)=>{
  for(let i=0;i<16;i++){let x=(i%4)*256,y=Math.floor(i/4)*384;
   g.save();g.translate(x,y);g.beginPath();g.rect(0,0,256,384);g.clip();g.fillStyle=inks[i%inks.length];g.fillRect(0,0,256,384);
   let fg=[2,5,8,10,13].includes(i)?'#132d38':'#fff3ca';g.strokeStyle=fg;g.fillStyle=fg;g.lineWidth=2;g.strokeRect(10,10,236,364);
   g.font='bold 30px Georgia, serif';g.textAlign='center';g.fillText(jackets[i],128,66,214);g.font='13px sans-serif';g.fillText('S À I   G Ò N',128,95);
   g.fillStyle=pick(['#ffd35c','#ffd99b','#fff1c9']);g.beginPath();g.arc(136,173,i%3?53:65,0,TAU);g.fill();
   for(let j=0;j<4;j++){g.fillStyle=inks[(6+i+j)%inks.length];g.beginPath();g.moveTo(-5,400);for(let a=-5;a<=270;a+=6)g.lineTo(a,207+j*42+27*s((a+22*j+i*26)*.022));g.lineTo(270,400);g.fill()}
   if(i%2===0){g.fillStyle='#182f3c';for(let j=0;j<12;j++){let h=r(28,97);g.fillRect(22*j,344-h,20,h);g.fillStyle='#f8c66b';for(let u=0;u<3;u++)g.fillRect(22*j+4+u*5,352-h,2,5);g.fillStyle='#182f3c'}}
   g.restore();
  }
 });
 const coverPos=[],coverUV=[],coverI=[];
 function art(x,y,z,w,h,id,rx=0,rz=0){
  let i=coverPos.length/3;const M=new T.Matrix4().multiplyMatrices(frame,new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,0,rz)).setPosition(x,y,z));
  for(let [a,b] of [[0,0],[1,0],[1,1],[0,1]]){let p=v(w*(a-.5),h*(b-.5),0).applyMatrix4(M);coverPos.push(p.x,p.y,p.z);coverUV.push((id%4+.008+.984*a)/4,(3-Math.floor(id/4)+.008+.984*b)/4)}
  coverI.push(i,i+1,i+2,i+2,i+3,i)
 }
 function jacketsOnShelf(x,y,z,w,n){
   const size=w/n;
   for(let k=0;k<n;k++){
    let X=x-w/2+size*(k+.5),a=r(.86,.957)*size,h=a*r(1.34,1.56),id=(rnd()*16)|0;
    box(X,y+h/2,z,a,h,.061,inks[id%15],[-.076,0,0]);art(X,y+h/2,z+.034,a,h,id,-.076)
   }
 }
 const labelStyles=[['SÁCH MỚI','#874238'],['VĂN HỌC','#184847'],['SÁCH THIẾU NHI','#296b82'],['SÁCH ẢNH','#653e36'],['SÁCH CŨ','#405748'],['NGOẠI VĂN','#8c5534'],['KHOA HỌC','#235571'],['TÁC PHẨM MỚI','#833b33'],['VĂN HÓA','#285c50'],['TRUYỆN TRANH','#bf5738']];
 const allSigns=new Map();
 function label(x,y,z,w,h,txt,bg='#284a42',fg='#fff2bf'){
  const key=txt+bg;
  if(!allSigns.has(key))allSigns.set(key,tex(768,112,(g,W,H)=>{
    g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=fg;g.strokeStyle=fg;g.lineWidth=1.6;g.strokeRect(6,6,W-12,H-12);g.font='bold 63px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,W*.5,H*.53,W-57)
  }));
  pane(x,y,z,w,h,allSigns.get(key),0,true)
 }
 // Deep shelves and pavement displays; genres mark vignettes, not real tenant names.
 function shop(i,z){
  const [title,tint]=labelStyles[i%10],w=7.1;
  local(-7.03,0,z,pi/2,()=>{
   box(0,.07,-.36,w,.14,5.52,stone);
   box(0,1.68,-2.82,w,3.29,.14,walnut);
   box(0,3.32,-.41,w,.19,5.39,ink);
   box(0,3.13,.26,w,.075,4.81,0xe3c699);
   for(let k of [-1,1]){
    box(3.47*k,1.62,-1.14,.13,3.18,3.51,tint);
    box(3.35*k,1.62,2.26,.17,3.18,.18,ink)
   }
   const far=i>6;
   for(let j=0;j<5;j++){let y=.32+.489*j;box(0,y,-2.49,6.72,.06,.56,wood);jacketsOnShelf(0,y+.037,-2.315,6.53,far?14:20)}
   for(let X of [-3.29,-1.12,1.12,3.29])box(X,1.47,-2.47,.061,2.65,.62,paper);
   for(let k of [-1,1]){
    let x=k*1.988;
    box(x,.86,1.35,2.31,1.39,.47,walnut);
    for(let j=0;j<4;j++){let y=.26+j*.4;
     box(x,y,1.66,2.34,.059,.39,wood);
     if(j!==1)jacketsOnShelf(x,y+.032,1.724,2.17,9);
     else for(let l=0;l<26;l++){let h=r(.2,.323);box(x-1.022+l*.081,y+.028+h/2,1.71,.077,h,.19,pick(inks))}
    }
   }
   if(!far)for(let x of [-2.77,2.76]){
    box(x,1.18,-1.37,.45,2.06,1.83,walnut);
    for(let j=0;j<4;j++)box(x,1.02+j*.38,-1.35,.68,.05,1.9,0x895937)
   }
   // Black open steel canopy with pale translucent-looking ribs.
   box(0,3.28,2.99,w,.13,2.11,0x384742,[.11,0,0]);
   for(let u=-3.3;u<=3.4;u+=1.1)box(u,3.18,3.04,.048,.09,2.14,ink,[.11,0,0]);
   for(let x of [-3.28,3.28])rod([x,2.5,2.27],[x,3.08,3.98],.033,.033,ink);
   box(0,3.65,2.58,6.99,.9,.181,tint);label(0,3.67,2.684,6.74,.81,title,tint);
   for(let x of [-2.4,-.82,.82,2.4]){cyl(x,2.98,2.62,.022,.1,.135,ink);oval(x,2.91,2.62,.076,.065,.076,0xffdf91)}
   if(i>9)return;
   // Two tilted display tables frame a gap to step into the store.
   for(let sign of [-1,1]){
    let x=1.98*sign;
    for(let t of [-1,1])rod([x+t*.76,.01,3.34],[x-t*.76,.72,3.46],.047,.047,walnut,4);
    box(x,.69,3.35,1.97,.12,.95,wood);
    for(let k=0;k<7;k++)for(let side of [-1,1]){
     let X=x-.81+k*.27,Z=3.35+side*.206,n=1+(rnd()*4|0),h=.032*n;
     box(X,.75+h/2,Z,.241,h,.359,paper);
     for(let m=0;m<n;m++)box(X,.754+m*.032,Z,.25,.009,.367,pick(inks));
     art(X,.755+h,Z,.248,.367,Math.floor(rnd()*16),-pi/2)
    }
   }
  })
 }
 for(let i=0;i<20;i++)shop(i,-4.4-i*7.15);


 const tile=0xd9b270,coffeeGreen=0x214a44,black=0x232c2d;
 // Ochre wall with shuttered openings and a light exhibition rail on the opposite side.
 box(10.7,5.22,-71,1.5,10.5,144,0xd8a662);
 box(-11.5,6.1,-71,2,12.2,144,0xdbae83);
 for(let z=-3;z>-143;z-=4.05){
  for(let side of [-1,1])for(let yy of [2.57,7.58]){
   const x=side===1?9.89:-10.41;
   if(side===-1&&yy<4)continue;
   box(x,yy,z,.16,3.25,1.82,paper);box(x-side*.096,yy,z,.14,2.88,1.52,0x31504b);
   for(let j=0;j<4;j++)box(x-side*.2,yy-.98+.622*j,z,.08,.064,1.63,moss);
   box(x-side*.21,yy,z,.081,2.9,.081,black);
   box(x-side*.25,yy-1.56,z,.59,.17,2.27,paper)
  }
 }
 for(let y of [1.04,4.36,9.38,9.66,10.43])box(9.82,y,-71,.41,.18,144,paper);
 for(let z=-3;z>-128;z-=8.94){
  if((z<-16&&z>-37)||z<-85&&z>-110)continue;
  local(4.85,0,z,-pi/2,()=>{
   for(let side of [-1,1]){box(side*1.6,1.09,0,.083,2.17,.1,ink);box(side*1.6,.09,0,.31,.16,.55,black)}
   box(0,1.46,0,3.24,1.41,.105,paper);
   for(let i=-2;i<3;i++)art(i*.608,1.44,.059,.526,.856,(i+Math.floor(-z)+15)%16);
   label(0,2.14,.062,3.23,.29,'TRANH MINH HỌA','#26473c');
  })
 }
 const cafeTables=[];
 function kiosk(Z){
  local(7.58,0,Z,-pi/2,()=>{
   box(0,.11,0,12,.22,4.24,wood);box(0,3.28,0,12,.2,5.27,ink);
   box(0,1.66,-1.77,11.95,3,.24,0x382c28);
   for(let y of [1.34,1.88,2.41]){box(0,y,-1.49,11.69,.087,.43,0xa57749);
    for(let i=0;i<38;i++){let x=-5.48+i*.292;cyl(x,y+.2,-1.43,.081,.104,.29,pick([paper,0xb66f41,0x685941,0x244b3f]),8)}}
   for(let u of [-5.87,-3,0,3,5.87]){
    box(u,1.67,1.53,.15,3.34,.15,ink);rod([u,2.4,1.52],[u,3.1,2.48],.038,.038,ink);
    cyl(u,2.84,.8,.045,.212,.28,walnut);oval(u,2.714,.8,.141,.102,.14,0xffdd87)
   }
   box(0,.76,.27,10.77,1.15,1.15,0x735338);box(0,1.36,.27,10.93,.094,1.29,0xd8b580);
   for(let i=0;i<64;i++)box(-5.29+.168*i,.8,.858,.041,.97,.029,0xb1875b);
   box(0,3.71,1.53,8.3,.9,.21,coffeeGreen);
   label(0,3.72,1.645,7.95,.78,'CÀ PHÊ SÁCH','#214a44');
  })
 }
 for(let z of [-26,-98])kiosk(z);
 for(let z of [-20.4,-28.08,-36.19,-95,-103]){
  let x=5.13;
  cyl(x,1.4,z,.038,.044,2.77,wood);
  cyl(x,2.755,z,.156,2.13,.59,0x346358,10);cyl(x,2.41,z,2.131,2.13,.143,0x255348,10);
  for(let k=0;k<10;k++)rod([x,3.06,z],[x+2.13*s(k*TAU/10),2.46,z+2.13*c(k*TAU/10)],.021,.018,0xc3be8e)
 }
 function chair(x,z,a){
  local(x,0,z,a,()=>{
   for(let side of [-1,1]){
    rod([side*.215,0,-.252],[side*.215,.5,.17],.025,.025,black);
    rod([side*.215,0,.253],[side*.215,.5,-.18],.024,.024,black);
    rod([side*.215,.465,-.18],[side*.215,.908,-.281],.024,.024,black)
   }
   for(let y of [.643,.788])box(0,y,-.25,.462,.113,.041,wood,[-.18,0,0]);
   for(let k=-2;k<=2;k++)box(0,.467,.089*k,.482,.055,.075,0xb48054);
  })
 }
 function table(x,z,h,hero=false){
  cyl(x,.054,z,.236,.274,.047,ink);cyl(x,h*.47,z,.046,.053,h-.033,ink);
  cyl(x,h-.042,z,hero?.63:.45,hero?.63:.45,.07,wood,28);
  if(!hero){
   for(let i of [-1,1])chair(x,z+i*.706,i<0?0:pi);
   cyl(x-.16,h+.072,z+.146,.063,.045,.16,paper);
   cyl(x-.16,h+.154,z+.146,.052,.052,.007,coffee);
   box(x+.083,h+.026,z-.089,.237,.05,.312,paper);
   art(x+.083,h+.054,z-.089,.239,.313,Math.floor(rnd()*16),-pi/2)
  }
 }
 for(let z of [-18.32,-21.52,-27.51,-30.42,-33.4,-37.64,-93,-95.44,-99,-102,-105])table(3.81+r(-.17,.26),z,.73);
 // Large illustrated folio on a café table. A leaf turns from the old skyline to the post office.
 const heroZ=-24.53,heroX=3.74,H=.772;
 table(heroX,heroZ,H,true);chair(heroX+.87,heroZ,pi*1.53);
 const book=new T.Group();book.position.set(heroX-.11,H+.049,heroZ-.011);book.rotation.y=-1.37;scene.add(book);
 function obj(g,m,x,y,z,group=book){let o=new T.Mesh(g,m);o.position.set(x,y,z);group.add(o);return o}
 for(let side of [-1,1]){
  obj(new T.BoxGeometry(.317,.055,.422),new T.MeshLambertMaterial({color:0xe3cea2}),side*.161,-.021,0);
  obj(new T.BoxGeometry(.329,.011,.443),new T.MeshLambertMaterial({color:0x972f21}),side*.164,-.048,0);
 }
 const pageCanvas=id=>tex(512,704,(g,W,h)=>{
  g.fillStyle='#fff3cf';g.fillRect(0,0,W,h);
  g.fillStyle='#324945';g.font='bold 19px Arial';g.fillText('S À I   G Ò N     /     T Ả N   B Ộ',36,52);
  g.fillStyle='#b35039';g.font='bold 46px Georgia';g.fillText(['Bên hiên sách','Trên phố','Hẹn ở Bưu điện','Dưới tán me'][id],35,120,445);
  g.strokeStyle='#bc8147';g.lineWidth=2;g.strokeRect(33,152,446,421);
  g.save();g.beginPath();g.rect(40,159,432,407);g.clip();
  g.fillStyle=id===2?'#a0c5b7':'#ead483';g.fillRect(35,151,453,434);
  g.fillStyle='#f9eace';g.beginPath();g.arc(332,250,73,0,TAU);g.fill();
  for(let i=0;i<12;i++){
   let X=i*42,Y=r(275,385);g.fillStyle=pick(['#639291','#9ba69e','#e38654']);g.fillRect(X,Y,44,288);
   g.fillStyle='#eedfaf';for(let k=0;k<6;k++)g.fillRect(X+8,Y+15+k*22,23,6)
  }
  if(id===2){
   g.fillStyle='#bd713b';g.fillRect(39,350,435,211);
   g.fillStyle='#f0ba5c';g.fillRect(38,361,437,181);
   for(let x of [71,124,394,443]){g.fillStyle='#274f48';g.fillRect(x-16,411,33,106);g.beginPath();g.arc(x,411,16,0,TAU);g.fill()}
   g.fillStyle='#f5d994';g.fillRect(161,321,194,248);g.beginPath();g.arc(258,341,99,pi,TAU);g.fill();
   g.fillStyle='#774c30';g.fillRect(180,376,156,173);g.beginPath();g.arc(258,376,78,pi,TAU);g.fill();
   g.strokeStyle='#f2c46a';g.lineWidth=6;for(let a=pi;a<=TAU;a+=pi/8){g.beginPath();g.moveTo(258,376);g.lineTo(258+78*c(a),376+78*s(a));g.stroke()}
   g.fillStyle='#fff1c9';g.beginPath();g.arc(258,376,30,0,TAU);g.fill();g.strokeStyle='#493423';g.beginPath();g.moveTo(244,365);g.lineTo(258,376);g.lineTo(271,359);g.stroke();
   for(let i=0;i<3;i++){g.fillStyle='#304947';g.fillRect(185+i*51,433,43,110)}
  }else{
   for(let k=0;k<7;k++){
    let tx=40+67*k,ty=r(285,414);g.fillStyle='#51412f';g.fillRect(tx,ty,9,253);
    for(let j=0;j<11;j++){g.fillStyle=pick(['#467450','#325246','#84954b','#8fa263']);g.beginPath();g.arc(tx+r(-38,38),ty+r(-30,23),r(12,31),0,TAU);g.fill()}
   }
  }
  g.restore();g.font='italic 26px Georgia';g.fillStyle='#33473f';g.fillText(['Một sớm dừng chân bên trang giấy.','Tiếng xe nằm lại ngoài phố.','Chiếc đồng hồ dưới vòm cửa.','Có nắng trên từng chiếc lá.'][id],35,623,438);g.font='18px Arial';g.fillText('0'+(id+1),449,666);
  const shade=g.createLinearGradient(0,0,W,0);shade.addColorStop(0,'#55240028');shade.addColorStop(.12,'#55240000');shade.addColorStop(.9,'#55240000');shade.addColorStop(1,'#55240025');g.fillStyle=shade;g.fillRect(0,0,W,h)
 });
 const sheets=[0,1,2,3].map(pageCanvas);
 for(let side of [-1,1]){let m=obj(new T.PlaneGeometry(.317,.422),new T.MeshBasicMaterial({map:sheets[side===1?2:0],toneMapped:false}),.161*side,.007,0);m.rotation.x=-pi/2}
 let turning=new T.Group();book.add(turning);turning.position.y=.011;
 for(let k of [1,-1]){
   let pg=obj(new T.PlaneGeometry(.317,.422),new T.MeshBasicMaterial({map:sheets[k===1?1:3],toneMapped:false}),.161,.00045*k,0,turning);pg.rotation.order='YXZ';pg.rotation.y=k<0?pi:0;pg.rotation.x=-k*pi/2;
   if(k===-1){pg.rotation.y=pi;pg.rotation.x=pi/2;pg.rotation.z=0}
 }
 let mugX=heroX+.289,mugZ=heroZ+.269;
 cyl(mugX,H+.014,mugZ,.14,.116,.024,paper,32);cyl(mugX,H+.079,mugZ,.08,.059,.127,0xffe5b7,32);cyl(mugX,H+.144,mugZ,.071,.07,.005,coffee,32);
 let ring=new T.Mesh(new T.TorusGeometry(.044,.012,8,24),new T.MeshLambertMaterial({color:0xffefc5}));ring.position.set(mugX,H+.091,mugZ+.072);ring.rotation.y=pi/2;scene.add(ring);

 const leafMap=tex(384,384,(g,w,h)=>{
   for(let i=0;i<480;i++){
    let a=r(0,TAU),d=Math.pow(rnd(),.59)*157,x=192+c(a)*d,y=192+s(a)*d;
    let m=r(.51,1)-.12*(y/h);g.fillStyle='rgb('+m*245+','+m*255+','+m*217+')';g.beginPath();g.ellipse(x,y,r(10,30),r(5,16),a+r(-1,1),0,TAU);g.fill()
   }
 });
 let leafMatrices=[],leafColors=[];
 function foliage(x,y,z,w,h,ang,col,tilt=-.55){tmp.position.set(x,y,z);tmp.scale.set(w,h,1);tmp.rotation.set(tilt,ang,r(-.44,.44),'YXZ');tmp.updateMatrix();leafMatrices.push(tmp.matrix.clone());leafColors.push(new T.Color(col))}
 function tree(x,z,H,R,tall=false){
  const bark=pick([0x6a523b,0x584535,0x695443,0x544930]),X=x+r(-.45,.45),Z=z+r(-.3,.3),Y=H*r(.43,.53);
  rod([x,-.16,z],[X,Y,Z],R,R*.69,bark,9);
  for(let j=0;j<5;j++){let a=r(0,TAU);rod([x+(X-x)*.24,Y*.26,z+(Z-z)*.24],[x+R*2.6*s(a),.04,z+R*2.6*c(a)],R*.49,R*.18,bark)}
  let count=tall?8:5;
  for(let i=0;i<count;i++){
   let a=i*TAU/count+r(-.38,.38),l=r(1.5,4.6)*(H/14),px=X+s(a)*l,pz=Z+c(a)*l,py=r(.71,.97)*H,ax=X+s(a)*l*.47,az=Z+c(a)*l*.47,ay=(Y+py)*.55;
   rod([X,Y-.27,Z],[ax,ay,az],R*.58,R*.37,bark);rod([ax,ay,az],[px,py,pz],R*.38,R*.107,bark);
   const shade=pick([0x739339,0x97ac42,0x487639,0x8db847,0x6f9b3f,0x345e39]);
   let W=r(.4,.56)*H;
   for(let k=0;k<3;k++)foliage(px+r(-.6,.6),py+r(-.8,.8),pz+r(-.7,.7),W,W*r(.69,.92),a+k*1.97,shade,r(-1.56,-.16))
  }
 }

 for(let i=0;i<=19;i++){
  let z=-.91-i*7.15;
  tree(-3.41,z,r(10,13.7),r(.148,.243),i<6);
  cyl(-3.41,.14,z,.59,.58,.279,0x827860);cyl(-3.41,.29,z,.503,.475,.039,0x5a5935);
  if(i===3||i===4||i===5||i===13||i===14)continue;
  tree(3.42,z-.33,r(9.3,13.6),r(.172,.26),i<8);
  cyl(3.42,.135,z-.33,.62,.61,.27,0x887b6a);cyl(3.42,.28,z-.33,.53,.53,.031,0x575f2c);
 }
 for(let side of [-1,1])for(let i=0;i<10;i++){
  const z=-2.48-i*14.3,x=side*(side===1?2.95:2.87);
  if(side>0&&z<-18&&z>-35)continue;
  cyl(x,1.81,z,.035,.071,3.62,ink);cyl(x,.28,z,.097,.142,.56,ink);cyl(x,3.52,z,.172,.071,.27,black);oval(x,3.76,z,.199,.229,.199,0xffedb0);
  if(i>6)continue;
  for(let j=0;j<5;j++){let a=j*1.257;
   oval(x+.28*s(a),.23,z+.28*c(a),.217,.245,.237,pick([0x527643,0x54753b,0x9ca354]))
  }
 }
 for(let i=0;i<10;i++){
  let x=2.86,z=-3.04-i*11.1;
  if(z<-16&&z>-42)continue;
  for(let j=0;j<5;j++)box(x-.21+j*.104,.47,z,.088,.047,1.76,0x956140);
  for(let j=0;j<3;j++)box(x+.25+j*.013,.59+j*.104,z,.047,.082,1.76,0xa47451);
  for(let j of [-1,1]){box(x,.216,z+j*.66,.45,.44,.127,ink);box(x+.28,.65,z+j*.66,.061,.5,.074,ink)}
 }
 // Street sign seen from the approach by the central post office.
 cyl(-2.34,1.84,-.21,.038,.052,3.68,0x455658);
 box(-2.33,3.31,-.21,2.93,.66,.096,0x13618d);
 label(-2.33,3.315,-.155,2.86,.607,'NGUYỄN VĂN BÌNH','#18588b','#fbfaff');
 box(-2.33,2.765,-.21,2.92,.422,.078,0x67513e);
 label(-2.33,2.764,-.16,2.88,.42,'ĐƯỜNG SÁCH  •  TP.HCM','#574433','#fae8b6');
 for(let j=-2;j<=2;j++){
  let x=j*.871; cyl(x,.34,.28,.056,.067,.68,0x354443);cyl(x,.58,.28,.061,.062,.066,0xfce4ac);
 }
 for(let [x,z] of [[1.88,-5.4],[1.92,-12.1],[2.52,-14.66],[-2.9,-14.86],[4.36,-24.12],[4.18,-26.33],[2.36,-33.8],[-2.65,-37.23],[2.72,-40.54]]) {
  cyl(x,.352,z,.33,.21,.7,pick([0x9e523c,0xb57247,0x525d44]));cyl(x,.677,z,.349,.349,.087,0xcc8762);
  for(let j=0;j<17;j++){let a=j*.37,d=r(.15,.44),len=r(.23,.5);oval(x+d*s(a),.68+len*.67,z+d*c(a),.097,len,.033,pick([0x316046,0x788e45,0x89a757,0x3c7352]),[d*2.4,a,0,'YXZ'])}
 }
 // Small leaves and taut cables overhead, never a solid arcade.
 for(let k=0;k<7;k++){let z=-4-k*15.4;
  for(let t=0;t<19;t++){let X=-4.6+t*.5,Y=4.62+.029*X*X,Z=z+X*.13;
   rod([X,Y,Z],[X+.5,4.62+.029*(X+.5)**2,Z+.065],.012,.012,black,5);
   oval(X,Y-.062,Z,.048,.073,.048,0xffdfa3)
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
   rod([k*.215*a,1.28*a,0],[k*.135*a,1.02*a,.288*a],.072*a,.052*a,skin)}
   cyl(0,1.04*a,0,.188*a,.202*a,.55*a,shirt);oval(0,1.3*a,0,.247*a,.1*a,.159*a,shirt);
   oval(0,1.52*a,0,.142*a,.186*a,.151*a,skin);oval(0,1.59*a,-.037*a,.154*a,.141*a,.15*a,0x302b26);
   if(rnd()<.59){cyl(0,1.665*a,0,.111*a,.17*a,.14*a,0xe9cc8d);cyl(0,1.617*a,0,.259*a,.26*a,.03*a,0xe1bd76)}
   if(rnd()<.45)box(0,1.14*a,-.197*a,.328*a,.41*a,.15*a,p)
   box(0,1.08*a,.273*a,.257*a,.301*a,.059*a,pick(inks),[-.51,0,0]);
  })
 }

 for(let i=0;i<34;i++){
  const z=-5-i*3.83,x=pick([-1,1])*r(.53,2.34);
  if(z>-33&&z<-10.8)continue;
  human(x,z,r(1.45,1.8),r(-pi,pi));
 }
 for(let [x,z,h,ang] of [[1.93,-9.42,1.66,-2.24],[1.46,-9.82,1.28,-1.77],[-2.53,-6.87,1.76,-1.69],[-2.47,-13.61,1.57,-1.58],[-2.59,-20.68,1.1,-1.69],[-2.19,-20.94,1.65,-1.84],[1.03,-15.1,1.75,2.88],[-2.07,-29.56,1.77,-1.8],[1.61,-31.27,1.58,-.45],[1.31,-34.02,1.68,2.07]])human(x,z,h,ang);
 let coverGeo=new T.BufferGeometry();coverGeo.setAttribute('position',new T.Float32BufferAttribute(coverPos,3));coverGeo.setAttribute('uv',new T.Float32BufferAttribute(coverUV,2));coverGeo.setIndex(coverI);coverGeo.computeVertexNormals();scene.add(new T.Mesh(coverGeo,new T.MeshBasicMaterial({map:photos,side:T.DoubleSide,toneMapped:false})));
  const base=new T.MeshLambertMaterial({color:0xffffff});
 for(const {g,arr} of buckets.values()){
  const m=new T.InstancedMesh(g,base,arr.length);arr.forEach(([mat,col],i)=>{m.setMatrixAt(i,mat);m.setColorAt(i,col)});scene.add(m)
 }

 const animate=t=>{
   const u=Math.min(1,Math.max(0,(t-27.6)/2.18));turning.rotation.z=pi*u*u*(3-2*u);
 };
 const cue=(time,position,target,title,caption,cut=false)=>({time,position,target,title,caption,cut});
 const shots=[
  cue(0,[-.89,2.09,4.68],[-1.26,2.53,-2.21],'Nguyễn Văn Bình','Từ phía Công xã Paris, con phố bên hông Bưu điện nối sang Hai Bà Trưng.'),
  cue(4.18,[-.27,1.77,-1.7],[.12,1.95,-11.74],'Đi dưới hàng me','Đường sách dài khoảng 144 m, dành cho người đi bộ.'),
  cue(8.6,[-.32,1.61,-9.52],[-4.16,1.72,-13.25],'Kệ sách mở ra phố','Những tựa mới được bày từ kệ trong gian hàng ra tận mép lối đi.'),
  cue(12.8,[-1.24,1.39,-16.46],[-4.42,1.62,-18.93],'Sách thiếu nhi','Giữa các gian sách còn có những hoạt động dành riêng cho bạn đọc nhỏ tuổi.'),
  cue(16.4,[-3.46,1.49,-18.64],[-5.37,1.28,-16.81],'Một vòng ngắm bìa','Sách tranh, văn học, khoa học… mỗi góc lại gợi một câu chuyện.'),
  cue(18.74,[-3.13,1.38,-18.12],[-3.633,.822,-17.06],'Nhìn từ bàn sách','Bìa và tên sách ở đây là minh họa riêng cho chuyến đi.'),
  cue(19.12,[-1.17,1.84,-20.3],[5.61,2.02,-25.67],'Đổi bên đường','Ở phía đối diện là khoảng ngồi đọc, uống cà phê và xem trưng bày.',true),
  cue(23.21,[1.37,1.37,-23.08],[3.89,1.09,-24.86],'Cà phê sách','Có những buổi ra mắt sách và trò chuyện với tác giả theo lịch tổ chức.'),
  cue(26.62,[3.021,1.61,-24.38],[3.64,.844,-24.54],'Một cuốn sách mở','Nhìn gần hơn, trang giấy đang kể lại chính con phố này.'),
  cue(30.48,[3.37,1.46,-24.48],[3.635,.86,-24.542],'Lật sang một góc phố','Phía sau tán me, chiếc đồng hồ của Bưu điện xuất hiện trên trang mới.'),
  cue(33.4,[3.11,1.39,-24.69],[3.662,.845,-24.493],'Hẹn ở Bưu điện','Một góc Sài Gòn, nhỏ vừa hai trang sách.'),
  cue(33.8,[.39,1.58,-29.23],[-.86,1.84,-37.41],'Bước tiếp dưới tán me','Dọc đường, người mê sách cũ cũng có thể tìm những ấn bản đã qua tay nhiều bạn đọc.',true),
  cue(37.5,[-.84,1.8,-33.58],[-2.35,2,-40.73],'Qua những kệ sách','Hết dãy quán, con phố vẫn tiếp tục về phía Hai Bà Trưng.')
 ];
 return {id:'duongsach',title:'Đường sách Nguyễn Văn Bình',subtitle:'Bên Bưu điện Thành phố · Từ Công xã Paris',scene,shots,animate,exposure:1.025,
  source:[
   {title:'Đường Sách TP.HCM · Vị trí và hoạt động',url:'https://duongsachtphcm.com/duong-sach/'},
   {title:'Sở Văn hóa và Thể thao TP.HCM · Quy mô ban đầu',url:'https://svhtt.hochiminhcity.gov.vn/web/guest/tin-chi-tiet/-/chi-tiet/%C4%91uong-sach-tphcm-them-mot-%C4%91ia-chi-cho-cac-hoat-%C4%91ong-van-hoa-17936-2010.html'},
   {title:'Pháp Luật TP.HCM · Mặt cắt đường và hai dãy',url:'https://plo.vn/duong-sach-tphcm-mot-nam-nhin-lai-post420879.html'},
   {title:'TTXVN · Ảnh gian hàng, bàn sách và không gian đọc',url:'https://vietnam.vnanet.vn/vietnamese/tin-tuc/con-duong-van-hoa-doc-o-sai-gon-114749.html'}
  ],
  note:'Dựng gợi hình từ tư liệu Đường sách, không phải sơ đồ gian hàng. Màu mái, biển, khoảng cách và vị trí quầy được giản lược. Bìa, tên sách và hình vẽ trên trang giấy được sáng tác cho cảnh này. Hoạt động giao lưu tùy lịch.',
  spots:[1,4,7].map(i=>{let {position,target,title,caption}=shots[i];return{position,target,title,caption}}),spawn:{position:[.12,1.66,3.84],target:[-.58,1.95,-7.31]},
  bounds:{min:[-4.61,-142],max:[3.09,4]},
  allow(x,z){if(z>4||z<-142)return false;if(x>-2.17&&x<2.17)return true;
    if(x< -2.17&&x> -4.75&&z<-.95){let a=Math.abs(((-z-.82)%7.15)-3.575);return a<.717}
    if(x>=2.17&&x<3.15&&z<-22.7&&z>-26.15)return true;
    return false}
 };
}

