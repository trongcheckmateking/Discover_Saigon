/**
 * TDTU, khuôn viên chính. Trục x,z lấy trên ảnh phóng 1132 × 1600 của trang 55
 * trong kỷ yếu ICFE 2025. Chuẩn hóa cự ly theo chiều dài sân bóng; không phải tọa độ
 * địa chính. Đối chiếu hình khối bằng ảnh chụp và tour 360° của trường.
 * Chỉ dựng ngoại thất, không phụ thuộc dữ liệu ngoài khi chạy.
 */
export function build({T}) {
  const scene=new T.Scene();
  scene.name='TDTU · từ cổng đến sân vận động';
  const V=(x,y,z)=>new T.Vector3(x,y,z), pi=Math.PI, TAU=2*pi, cos=Math.cos,sin=Math.sin;
  let seed=19771997;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
  const one=a=>a[Math.floor(rand()*a.length)], jitter=n=>(rand()-.5)*n;
  
  scene.background=new T.Color('#b4d5e4');scene.fog=new T.Fog('#bcd5db',195,672);
  const hemi=new T.HemisphereLight('#fff9f6','#a1a3ad',1.68);scene.add(hemi);
  const sun=new T.DirectionalLight('#ffeed4',2.06);sun.position.set(-36,71,54);scene.add(sun);
  const rim=new T.DirectionalLight('#bbe1ff',.60);rim.position.set(54,14,-40);scene.add(rim);
  const cube=new T.BoxGeometry(1,1,1), cylinder=new T.CylinderGeometry(1,1,1,8), orb=new T.SphereGeometry(1,7,5), ball=new T.IcosahedronGeometry(1,1), disk=new T.CylinderGeometry(1,1,1,64), cone=new T.ConeGeometry(1,1,8), quad=new T.PlaneGeometry(1,1);
  const entries=new Map(), objet=new T.Object3D(), pal=new Map();
  const world=new T.Group(),S=.54,ox=564,oz=759;
  world.position.set(-ox*S,0,-oz*S);world.scale.setScalar(S);scene.add(world);
  const wp=([x,y,z])=>[(x-ox)*S,y*S,(z-oz)*S];
  const basic=new T.MeshBasicMaterial({toneMapped:false}),solid=new T.MeshLambertMaterial();
  const origin=new T.Matrix4(),tmp=new T.Matrix4();
  function frame(x,z,r,fn){
    let old=origin.clone();tmp.makeRotationY(r);tmp.setPosition(x,0,z);origin.multiply(tmp);fn();origin.copy(old)
  }
  function mat(c){if(typeof c!=='string')return c;if(!pal.has(c))pal.set(c,c.startsWith('!')?new T.MeshBasicMaterial({color:c.slice(1),toneMapped:false}):new T.MeshLambertMaterial({color:c}));return pal.get(c)}
  function put(g,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    const has=typeof color==='string',unlit=has&&color.startsWith('!'),m=has?(unlit?basic:solid):color,key=g.id*65536+m.id;
    let q=entries.get(key);if(!q){q={g,m,a:[],cols:[]};entries.set(key,q)}
    objet.position.set(x,y,z);objet.scale.set(w,h,d);objet.rotation.set(rx,ry,rz);objet.updateMatrix();q.a.push(objet.matrix.clone().premultiply(origin));if(has)q.cols.push(new T.Color(unlit?color.slice(1):color));
  }
  const box=(col,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>put(cube,col,x,y,z,w,h,d,rx,ry,rz);
  const ell=(col,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>put(orb,col,x,y,z,w,h,d,rx,ry,rz);
  const cy=(col,x,y,z,r,h,geom=cylinder)=>put(geom,col,x,y,z,r,h,r);
  function link(col,a,b,r) {
    const mid=a.clone().lerp(b,.5), delta=b.clone().sub(a), len=delta.length();
    const qq=new T.Quaternion().setFromUnitVectors(V(0,1,0),delta.normalize()),rot=new T.Euler().setFromQuaternion(qq);
    put(cylinder,col,mid.x,mid.y,mid.z,r,len,r,rot.x,rot.y,rot.z);
  }
  function canvas(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex}
  const ao=new T.MeshBasicMaterial({map:canvas(64,64,c=>{const g=c.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'rgba(16,19,42,.62)');g.addColorStop(1,'rgba(27,18,46,0)');c.fillStyle=g;c.fillRect(0,0,64,64)}),transparent:true,depthWrite:false});
  function shade(x,z,w,d,y=.035){put(quad,ao,x,y,z,w,d,1,-pi/2)}
  function batch(group=world){
    for(const {g,m,a,cols} of entries.values()){const mesh=new T.InstancedMesh(g,m,a.length);a.forEach((b,i)=>mesh.setMatrixAt(i,b));cols.forEach((col,i)=>mesh.setColorAt(i,col));group.add(mesh)}
    entries.clear();
  }
  function tex(w,h,a,b,draw,emit=false){
    const t=canvas(w,h,draw);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(a,b);
    return emit?new T.MeshBasicMaterial({map:t,toneMapped:false,side:T.DoubleSide}):new T.MeshLambertMaterial({map:t});
  }
  function mottle(bg,ink,n=3000,w=4,h=2){return (c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.globalAlpha=.23;
    for(let i=0;i<n;i++){c.fillStyle=one(ink);c.fillRect(rand()*W,rand()*H,.5+rand()*w,.4+rand()*h)}
  }}
  const white='#f5f5f3',ice='#d9e5ea',smoke='#b4c3cb',metal='#8a9da6',light='#e6e8e7',ink='#425563',steel='#597380',stone='#afbabd',soil='#6b5546',orange='#fd6f39',glass='#306781',asphalt='#67717c',ivory='#e4dcca';
  const panels=tex(256,256,5,9,(c,w,h)=>{
    c.fillStyle='#acb7bd';c.fillRect(0,0,w,h);
    for(let i=0;i<5;i++)for(let j=0;j<3;j++){c.fillStyle=one(['#3f556d','#425773','#455c76','#435770']);c.fillRect(i*w/5+.61,j*h/3+.81,w/5-1.33,h/3-1.53)}
    c.fillStyle='rgba(216,223,236,.21)';for(let i=0;i<16;i++)c.fillRect(i*16,0,.73,h)
  },true);
  const plaza=tex(256,256,6,7,(c,w,h)=>{
    mottle('#c9c3ba',['#876e5b','#cfcabf'],3800,2,2)(c,w,h);c.globalAlpha=.6;c.strokeStyle='#999a94';
    for(let i=0;i<8;i++)for(let j=0;j<8;j++)c.strokeRect(i*32,j*32,32,32)
  });
  const lawn=tex(256,256,11,4,mottle('#6e9b4b',['#9fb955','#8abe6c','#528044'],10000,2,3));
  function grid(C1,C2,n,m,tint=1){
    return tex(256,128,n,m,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,0,h);
      g.addColorStop(0,C1);g.addColorStop(1,C2);c.fillStyle=g;c.fillRect(0,0,w,h);
      for(let i=0;i<8;i++){c.fillStyle='rgba(160,208,235,'+(.035+rand()*.17)+')';c.fillRect(i*32,2,31,122)}
      c.fillStyle='rgba(194,212,219,'+(.5*tint)+')';for(let i=0;i<=8;i++)c.fillRect(i*32-1,0,2,h);
      c.fillRect(0,76,w,2);c.fillStyle='#294857';c.fillRect(0,h-6,w,6)
    },true);
  }
  const front=grid('#1b455f','#37647d',1,5),facade=grid('#246b86','#468da2',2,8.1),gGlass=grid('#153756','#034667',.52,5),sideGlass=grid('#43829a','#91b0b8',2.42,6),sideLite=grid('#608396','#91acbc',.92,1.02);
  function office(n,m,a,b,c,d){
    return tex(256,128,n,m,(g,W,H)=>{
      g.fillStyle=a;g.fillRect(0,0,W,H);g.fillStyle=b;g.fillRect(13,7,W-26,72);g.fillStyle=c;g.fillRect(19,13,W-38,62);
      g.fillStyle='#c6ced4';for(let i=0;i<6;i++)g.fillRect(19+i*36,13,2,64);
      g.fillStyle=d;g.fillRect(0,79,W,14);g.fillStyle='#9baebb';g.fillRect(0,97,W,1.94);g.fillStyle='#a5b2b7';g.fillRect(0,124,W,4)
    },true)
  }
  const sideWind=office(8,6,'#e7eaf0','#7896a7','#638197','#bbc9ce'),tallWind=office(4,9,'#eceeec','#748592','#526d79','#c6cbca'),dormWind=office(6,11,'#f1f1ef','#91a3ab','#62848b','#e4e8e8');
  const roadWind=office(5,6,'#a5abb5','#708091','#546675','#b3b4b9');
  function sign(label,fg,bg,size=53,thin=false){
    const w=label.length<4?192:Math.min(960,Math.floor(label.length*42+70)),h=label.length<4?192:96;
    const m=tex(w,h,1,1,(c,w,h)=>{
      if(bg){c.fillStyle=bg;c.fillRect(0,0,w,h)}
      c.font=(thin?'500 ':'700 ')+size+'px Arial,sans-serif';c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';
      c.fillText(label,w/2,h*.55,w*.959)
    },true);m.transparent=!bg;return m;
  }
  function path(a,b,w,col=asphalt,y=0,h=.25){
    const dx=b[0]-a[0],dz=b[1]-a[1];
    box(col,(a[0]+b[0])*.5,y-h/2,(a[1]+b[1])*.5,Math.hypot(dx,dz)+.22,h,w,0,-Math.atan2(dz,dx))
  }
  function line(list,w,col,y=.006){for(let i=1;i<list.length;i++)path(list[i-1],list[i],w,col,y)}
  function planar(points,col,y){
    const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
    const mesh=new T.Mesh(new T.ShapeGeometry(shape),mat(col));mesh.rotation.x=-pi/2;mesh.position.y=y;world.add(mesh)
  }
  const avoid=[];
  function barrier(x,z,w,d,r=0){avoid.push([x,z,w*.5+.87,d*.5+.87,cos(r),sin(r)])}
  const tagLayer=new T.Group();world.add(tagLayer);
  function tag(txt,x,y,z,red=false){
    const count=txt.length,w=count<2?100:count<5?144:306,h=96;
    const m=canvas(w,h,(c,w,h)=>{
      const R=26;c.fillStyle=red?'#a1322b':'#153f63';c.beginPath();c.roundRect(3,4,w-6,h-10,R);c.fill();c.lineWidth=3;c.strokeStyle='#eef6ed';c.stroke();
      c.font='bold '+(count<2?67:44)+'px Arial';c.textBaseline='middle';c.textAlign='center';c.fillStyle='#ffffff';c.fillText(txt,w/2,h*.52,w-20)
    });
    const sprite=new T.Sprite(new T.SpriteMaterial({map:m,transparent:true,depthWrite:false,depthTest:false,toneMapped:false}));
    sprite.position.set(x,y,z);sprite.userData.r=w/h;sprite.renderOrder=8;tagLayer.add(sprite);
  }
  // Nhãn theo tỷ lệ màn hình. Ẩn nhãn nằm sát mép, chồng lên nhau hoặc ở tầm mắt người đi bộ.
  const vp=new T.Vector3(),screen=new T.Vector3();
  scene.onBeforeRender=(_r,_s,camera)=>{
    const h=camera.position.y,opacity=T.MathUtils.clamp((h-54)/18,0,1);
    tagLayer.visible=opacity>.005&&camera.position.z<139;if(!tagLayer.visible)return;
    const boxes=[],font=camera.aspect<1?.040:.065;
    for(const s of tagLayer.children){
      vp.copy(s.position).multiplyScalar(S).add(world.position).applyMatrix4(camera.matrixWorldInverse);
      screen.copy(vp).applyMatrix4(camera.projectionMatrix);
      const halfW=font*s.userData.r/camera.aspect,halfH=font,prior=boxes.some(([x,y,u,v])=>Math.abs(screen.x-x)<halfW+u+.016&&Math.abs(screen.y-y)<halfH+v+.02);
      s.visible=vp.z< -9&&Math.abs(screen.x)<.989-halfW&&Math.abs(screen.y)<.947-halfH&&!prior;
      if(!s.visible)continue;
      const size=-vp.z*2*Math.tan(camera.fov*pi/360)*font/S;
      boxes.push([screen.x,screen.y,halfW,halfH]);s.scale.set(size*s.userData.r,size,1);s.material.opacity=opacity;s.updateMatrixWorld(true);
    }
  };
  // Nguyễn Hữu Thọ chạy chéo nhẹ trên sơ đồ. Hai lối vào mở hai bên hàng cây.
  const rd=x=>935-(x-564)*.113;
  box('#749551',550,-.84,533,2200,1.31,1770);
  const branch=new T.IcosahedronGeometry(1,0),trunk=new T.CylinderGeometry(.81,1.04,1,6);
  const horizon=['#bbbab7','#bcc9cb','#93acb8','#d1c4b7'];
  for(let i=-6;i<18;i++){
    for(let k=0;k<3;k++){
      let x=i*54+jitter(12),z=rd(x)+147+66*k,h=12+rand()*62;
      box(one(horizon),x,h/2,z,34,h,38);
      if(h>29)box(roadWind,x,h/2,z,34.2,h-2,38.27);
      box('#b0b2b5',x,h,z,35.2,1.65,39.1);
    }
    for(let s of [-1,1]){
      let x=550+s*(477+rand()*122),z=24+40*i,h=15+rand()*60;
      box(one(horizon),x,h/2,z,29,h,33);
      if(h>40)box(roadWind,x,h/2,z,30,h-1.5,33.52);
      box('#9daeb4',x,h,z,32.7,1.2,35.07);
    }
  }
  box('#859b64',556,-.064,8,1851,.17,129);
  for(let i=0;i<110;i++){
    const x=i%2===1?157+rand()*65:902+rand()*76,z=146+rand()*628;
    put(branch,one(['#698951','#6f9a58','#70965b','#86a864']),x,7.43,z,15+rand()*19,9.91+rand()*10.6,14+rand()*21,.3,rand()*pi,.23);
  }
  for(let i=0;i<39;i++){
    const x=20+rand()*1112,h=17+rand()*58;
    box(one(horizon),x,h/2,82+jitter(58),35.2,h,32.1)
  }
  path([-254,rd(-254)],[1419,rd(1419)],32,asphalt,.023);
  for(let s of [-1,1])path([-248,rd(-248)+s*20.85],[1414,rd(1414)+s*20.85],8.6,stone,.05);
  path([-248,rd(-248)],[1414,rd(1414)],1.73,'#d0c8b4',.14);
  for(let x=51;x<=1100;x+=12)for(let s of [-1,1])path([x,rd(x)+s*8.2],[x+6,rd(x+6)+s*8.2],.21,white,.071);
  // Hai rạch, sân trong và đường bao. Các cạnh sông lấy theo đường cong lược đồ công bố.
  const under=x=>644+Math.max(0,536-x)*.112;
  const over=x=>583+Math.max(0,512-x)*.127;
  const water='#548789';
  const points=[-519,229,357,484,536,822,871,1543];
  planar([...points.map(x=>[x,under(x)]),...points.slice().reverse().map(x=>[x,over(x)])],water,.027);
  const back=[[-590,480],[102,426],[229,399],[407,384],[487,370],[576,349],[633,328],[685,305],[742,264],[801,188],[878,119],[975,68],[1677,49]];
  planar([...back,...back.slice().reverse().map(([x,z])=>[x,z-42])],'#71989a',.045);
  line(back.map(([x,z])=>[x,z+7]),8.42,asphalt);
  line(points.slice(1,-1).map(x=>[x,under(x)+6.52]),10.3,asphalt);
  line(points.slice(1,-1).map(x=>[x,over(x)-7]),11,asphalt);
  line(points.slice(1,-1).map(x=>[x,over(x)]),1.84,'#9d988b',.25);
  line(points.slice(1,-1).map(x=>[x,under(x)]),1.63,'#9d988b',.25);
  for(let i=0;i<155;i++){
    const x=265+rand()*561;
    box(one(['#74a2a0','#629b9e','#608987']),x,.081,over(x)+7+rand()*45,rand()*9+.87,.022,.18+rand()*.43)
  }
  const spine=[[309,889],[455,870],[574,857],[676,844],[792,832],[808,824]];
  line(spine,15,asphalt,.008);
  line([[309,888],[278,692],[288,680],[340,669]],10,asphalt);
  line([[810,828],[822,663],[801,654],[766,651]],10,asphalt);
  line([[497,rd(497)-11],[487,868],[493,818],[506,737],[506,656],[507,644]],11,asphalt,.02);
  line([[683,rd(683)-10],[675,847],[624,747],[600,661],[596,650]],11,asphalt,.023);
  for(let q of [490,676]){
    const z=rd(q)-58;
    for(let j=-4;j<5;j++)box(white,q+j*1.07,.06,z,.56,.048,5.62,0,.11);
  }
  line([[816,750],[848,731],[877,196]],15,asphalt);
  line([[867,402],[570,403],[493,404],[490,570]],10.1,asphalt);
  line([[842,404],[830,566],[838,579]],8,asphalt);
  line([[265,605],[243,430],[262,416],[495,400]],9.4,asphalt);
  line([[311,765],[424,752]],4.4,ivory);line([[370,786],[453,788]],4.63,ivory);
  line([[373,831],[442,833]],4.6,ivory);line([[402,869],[395,741],[428,673]],5.63,ivory);
  line([[375,766],[369,705],[482,694]],4.3,ivory);line([[410,840],[503,849]],4.62,ivory);
  line([[698,775],[757,754],[809,754]],4.72,ivory);line([[709,666],[721,717],[775,716]],4.71,ivory);
  line([[688,820],[800,818]],4.8,ivory);
  box(plaza,561,-.016,792,113,.153,63,0,.094);
  line([[506,833],[598,823],[651,813]],5.63,'#bfbbaf',.092);
  line([[551,654],[555,706]],10.3,'#c5c6be');
  line([[570,808],[572,856]],5.76,'#cabeb0');
  line([[504,655],[498,580]],18.2,'#a3a099',.43);
  for(let s of [-1,1]){
    const u=500+s*8.4;
    for(let i=0;i<=12;i++){
      let x=u+(i-6)*.456,z=581+i*6.07;
      box(railColor(),x,1.53,z,.32,2.32,.4);
      if(i<12)for(let h of [1.3,2.56])link(railColor(),V(x,h,z),V(x+.456,h,z+6.07),.135);
    }
  }
  function railColor(){return '#b3c2c4'}
  // Khu 3 chỉ làm mốc khối phía xa. Cầu D10 khác cầu qua rạch Ông Bảy.
  path([489,398],[481,319],14.38,'#adb0aa',.37);
  path([480,316],[467,163],8.71,asphalt);
  batch();
  // Cụm nền chính gồm nhà A có phần sảnh lùi và mặt cong, B/C xòe về hai bên.
  const arcZ=(x)=>56.1-7.3*((x/42)**2);
  function faceStrip(cx,depth,w,n,fn){
    for(let i=0;i<n;i++){
      let l=-w*.5+i*w/n,r=l+w/n,a=depth(l),b=depth(r),span=Math.hypot(b-a,r-l)+.085;
      frame(cx+(l+r)*.5,(a+b)*.5,-Math.atan2(b-a,r-l),()=>fn(i,span));
    }
  }
  function marker(txt,x,y,z,r=0){
    frame(x,z,r,()=>{
      box('#21466a',0,y,0,4.69,4.63,.21);
      put(quad,sign(txt,'#ffffff','#21466a',137),0,y,.128,4.58,4.61,1)
    })
  }
  frame(564,753,.095,()=>{
    box('#aab8be',0,26,-9,81,52,88);
    box(sideWind,0,24.76,-10,83,45.23,88.5);
    box(light,0,51.24,-6.5,86.3,1.75,95.4);
    box('#708791',0,52.02,-5,80.3,.65,91.63);
    box(panels,0,52.53,-5,67.53,.76,91.63);
    for(let x of [-31,-18,-5,8,21,34])box('#b3bcc2',x,52.94,-5,.31,.22,91.48);
    for(let z of [-33,0,28])box('#b3bcc2',0,52.94,z,67.32,.22,.47);
    box('#d2dce0',0,32.4,39,76,36.46,14.28);
    box('#39576b',0,6.4,35.2,63.2,12.84,1.4);
    for(let i=-6;i<=6;i++)box('#b8c6ca',i*4.8,6.82,36.05,.25,12.13,.34);
    box('#edf0e9',0,.41,44.8,85,.77,26.2);
    box('#54727d',0,.90,43.22,62,.066,2.4);
    for(let x of [-32.2,-10.75,10.75,32.2]){
      cy('#889ca6',x,6.78,48.09,1.56,13.62);
      cy(ink,x,.99,48.09,1.62,.53);cy(white,x,12.72,48.09,1.78,.39);
      shade(x,48,6.86,5.86,.84)
    }
    for(let i=0;i<4;i++)box(i%2?stone:smoke,0,.357-i*.065,57.8+.81*i,87,.67-.146*i,.89);
    box('#9fabaf',0,14.52,47.34,82.42,2.38,14.7);
    faceStrip(0,arcZ,82,12,(i,span)=>{
      box(front,0,31.98,0,span,33.14,.69);
      box(white,0,50.16,0,span,3.73,1.27);
      box('#94a8af',0,14.26,0,span,1.02,1.89);
      for(let j=0;j<6;j++)box(j===5?ice:'#96b4bf',0,15.3+6.55*j,.51,span,.46,.69);
      box(metal,-span/2,31.73,.54,.115,32.61,.48);
      if(i===2||i===9)box(smoke,i===2?-span/2:span/2,31.52,.79,1.51,33,1.32);
    });
    for(let s of [-1,1]){
      box('#b7c3c7',s*44.22,26.45,41.76,8.85,52.17,16);
      box('#7093a1',s*43.9,24.7,50.16,8.46,1.19,.68);
      box(white,s*44,52.06,41.59,9.34,1.16,17.24);
      box(ice,s*41.8,26.6,10,5.43,50.33,63);
    }
    // Lettered fascia only; no photo or logo texture.
    const words=['ĐẠI HỌC','TÔN ĐỨC','THẮNG'];
    for(let i=-1;i<=1;i++){
      let x=i*18.2,z=arcZ(x)+.97;
      put(quad,sign(words[i+1],'#912933',null,71),x,50.09,z+.24,17.9,3.42,1,0,.142*i)
    }
    marker('A',-44,9.97,50.01);
  });
  barrier(564,753,98,115,.095);tag('A',564,60,751,true);
  // Hai khối hành lang nối các nhà, phần mái phủ pin mặt trời.
  for(let s of [-1,1]){
    frame(558+s*69.2,722-s*6,.08,()=>{
      box('#56747d',0,22,0,54.1,43.81,18.07);
      for(let k=0;k<=6;k++){
        box(ice,0,1.6+k*7.16,0,53.91,2.54,21.61);
        for(let x of [-18,-4,10,22])box(light,x,3.41+k*6.41,10.59,.73,6.47,.64);
      }
      box(panels,0,45.84,0,52.62,.41,20.6)
    });
    barrier(558+s*68,722-s*6,56.2,25,.08);
  }
  function wing(name,x,z,r,s){
    frame(x,z,r,()=>{
      box(sideWind,0,25.2,0,40.9,49,134);
      box(light,0,49.28,0,42.5,2.67,136.7);
      for(let dir of [-1,1]){
        box('#809dac',dir*21.22,23.63,0,1.41,45.88,119.6);
        for(let y=8;y<47;y+=7.69){
          box(white,dir*22.36,y,0,5.81,2.15,126.33);
          box('#94b2b9',dir*24.57,y+1.54,0,.72,.76,125.7);
        }
        for(let i=-4;i<=4;i++)box(ice,dir*24.31,23.17,i*14.01,.91,46.12,1.28);
        box(facade,dir*21.7,24.13,62.53,2.21,47.09,6.41);
        box('#b3c4ca',dir*14.26,22.47,67.59,7.73,44.94,2.74);
        for(let j=0;j<4;j++)box(sideLite,dir*13.76,11.6+j*7.41,69.08,7.56,4.2,.44)
      }
      box('#c3d2d6',0,22.6,67.5,18.56,45.21,4.24);
      box('#89a4b0',0,22.6,69.79,4.4,45.3,.64);
      box(sideLite,0,44.75,68.12,38.6,5.19,4.73);
      box(white,0,48.56,68.56,44.28,2.6,6.2);
      box(panels,0,51.36,0,38.71,.72,124.6);
      for(let i=-2;i<=2;i++)box('#b3c0c5',0,51.8,i*23.4,38,.17,.56);
      box(white,0,50.85,56.7,37.78,1.79,18.11);
      marker(name,s*15.91,7.44,69.98);
      shade(0,0,99,187,.041);
    });
    barrier(x,z,51,138,r);tag(name,x,57,z)
  }
  wing('C',457,777,-.215,-1);wing('B',670,756,.448,1);
  // D và E: góc bo tròn, nhịp cửa theo hàng ngang.
  function roundedBlock(x,z,r,w,d,h,n,c,letter){
    frame(x,z,r,()=>{
      box(white,0,h*.5,0,w-11,h,d);box(white,0,h*.5,0,w,h,d-10);
      for(let a of [-1,1])for(let b of [-1,1])cy(white,a*(w*.5-5.75),h*.5,b*(d*.5-5.75),5.69,h);
      for(let i=0;i<n;i++){
        for(let s of [-1,1]){
          box(c,0,i*h/n+h/n*.53,s*d*.5,w-11,h/n*.65,.26);
          box(c,s*w*.5,i*h/n+h/n*.53,0,.31,h/n*.58,d-12);
          for(let j=-1;j<=1;j++)box(white,s*w*.502,i*h/n+h/n*.5,j*d*.237,.59,h/n-1,1.17);
          for(let j=-1;j<=1;j++)box(white,j*w*.245,i*h/n+h/n*.5,s*d*.502,1.36,h/n-1,.54);
        }
      }
      box('#cad6dc',0,h+.41,0,w-5,1.2,d-5);
      box(panels,0,h+1.1,0,w-9,.41,d-9);
      if(letter)marker(letter,0,7,d*.5+.71);
      shade(0,0,w*2.04,d*1.48,.042)
    });
    barrier(x,z,w+1,d+1,r);
    if(letter)tag(letter,x,h+6.11,z);
  }
  roundedBlock(767,782,.086,38.71,56.41,49.9,7,sideLite,'E');
  roundedBlock(749.96,748,.884,34.12,34.36,49.9,7,sideLite);
  roundedBlock(753.71,687.41,-.19,83,38.6,69.81,10,sideLite,'D');
  frame(778,709,.418,()=>{box(white,0,33.1,0,22.67,66.2,20);box(tallWind,0,34.6,10.12,21.94,59.17,.37)});
  // Nhà F, tòa nhà quốc tế, phía trong nhà G.
  frame(335,727,.112,()=>{
    box('#e2e8e8',0,35.49,0,50.85,70.99,52.53);
    box(tallWind,0,36.1,0,51.68,62.68,53.75);
    for(let s of [-1,1]){
      box(white,s*21.4,36.2,26.77,8.66,69.86,2.76);
      box('#b1bdc2',s*17.3,37,27.64,1.88,68.75,1.94);
      box('#2b5365',s*26.3,35.89,4.33,.82,53,14.31);
    }
    box('#e5e9e9',0,72,0,52.43,3.18,54.12);
    box(panels,0,73.97,0,40.86,.76,12.34);
    marker('F',-20,8.6,28.24)
  });barrier(335,727,54,58,.112);tag('F',335,80,727);
  frame(345,815,.122,()=>{
    box(gGlass,-8.5,23.63,0,29.11,40.81,74.36);
    box(white,-12.7,25.14,0,15.44,49.91,74.61);
    box('#b0babf',-15.5,25,37.67,5.8,48.67,.42);
    for(let j=0;j<7;j++)box('#31526d',-17.4+j*1.25,24,38.02,.68,39,.63);
    box(gGlass,-1.24,23.64,0,26.1,40.79,76.4);
    for(let j=0;j<=5;j++)box(white,-3.9,3.43+j*7.94,0,29,.87,77.17);
    for(let j=0;j<4;j++)cy(white,-4.8+j*6.73,4.72,33.09,.72,9.51);
    // Mặt kính cong hướng vào vườn giữa G và C.
    frame(0,0,pi/2,()=>{
      const bend=x=>13.12+8.2*((x/38)**2);
      faceStrip(0,bend,76.98,12,(i,w)=>{
        box(gGlass,0,23.99,0,w,40.79,1.43);
        box('#144366',0,25.62,-3.31,w,42.29,6.8);
        for(let j=0;j<=5;j++)box(white,0,3.97+j*7.95,.7,w+.16,.81,1.33);
        box(white,0,49.95,-1.07,w+.11,1.84,4.12);
        if(i%2===1)cy(white,0,46.1,0,.33,6.12);
      })
    });
    box(orange,20.39,23.96,-37.72,2.3,44.97,2.64);
    box(orange,13.43,46.47,-38.87,16.21,2.05,1.74);
    box(white,-4.1,49.05,0,36.17,1.85,77.54);
    box(panels,-4.1,50.27,0,28,.61,63.3);
    const lib=sign('LIBRARY','#a02c2a',null,82);
    put(quad,lib,-8.11,26.02,38.74,26.46,4.82,1,0,0,-pi/2);
    marker('G',-9.34,6.76,39.19);
  });barrier(345,815,48.3,83.8,.122);tag('G',345,55.72,816,true);
  batch();
  // Nhà thi đấu: vòm cong theo bề ngang, tường kính phía trước, giằng hình V dọc hai hông.
  const skin=tex(256,256,1,1,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#498197');g.addColorStop(.29,'#75adba');g.addColorStop(1,'#35687f');
    c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='rgba(225,241,238,.64)';
    for(let i=0;i<16;i++)c.fillRect(i*16,0,1.5,h);
    for(let i=0;i<8;i++)c.fillRect(0,i*32,w,1.77);
  },true);
  frame(546,488,0,()=>{
    box('#dce4e6',0,19.58,0,70,39.22,122);
    box('#354e5c',0,22.61,0,70.89,26.19,123);
    for(let j of [-1,1]){
      box(skin,0,23.87,j*62.58,67.46,34.66,.94);
      for(let i=-2;i<=2;i++)box(i===-2||i===2?white:metal,i*16.07,23.41,j*63.47,1.24,38.64,1.42);
      for(let s of [-1,1]){
        box('#b4c3cd',s*31.54,22.07,j*62.81,6.77,42.94,4.14);
        box('#7d9aab',s*31.54,22.12,j*65.09,6,33.05,.41);
        for(let k=0;k<6;k++)box(light,s*25.1,7.74+k*5.98,j*64.81,17.46,.54,.72)
      }
      box(white,0,43.36,j*62.3,55.31,1.57,5.84);
      box('#d5dadd',0,11.09,j*65.1,66.4,1.3,5.4);
      box(ink,0,4.92,j*61.57,26.42,8.9,.49);
      for(let i=-5;i<=5;i++)box(metal,i*2.46,4.9,j*62.11,.19,8.76,.4);
      for(let k=0;k<6;k++)box('#757b81',0,1.28-k*.21,j*(63.28+k*.81),40.47,.36,1.14);
    }
    for(let s of [-1,1]){
      box('#76818a',s*35.6,26.31,0,.49,22.5,123);
      for(let j=0;j<15;j++)box('#b0bec3',s*35.92,18.64+j*1.44,0,.83,.54,122.1);
      for(let j=0;j<=6;j++){
        const z=-60+j*20;
        box(white,s*36.18,6.21,z,1.48,12.16,1.5);
        if(j<6)for(let e of [-1,1])link(white,V(s*37.01,11.75,z+10),V(s*37.01,39.24,z+10+e*9.97),1.24);
      }
      box(white,s*36.46,11.83,0,4.3,1.73,123.77);
      for(let k=0;k<6;k++)box('#65696d',s*(36.2+k*.68),1.48-k*.237,0,1.11,.33,122.39)
    }
    const roof=u=>51.8-8.7*((u/40)**2);
    for(let k=0;k<19;k++){
      let a=80*k/19-40,b=a+80/19,dy=roof(b)-roof(a),r=Math.atan2(dy,b-a),x=(a+b)*.5,y=(roof(a)+roof(b))*.5;
      box('#e9e7dc',x,y,0,Math.hypot(b-a,dy)+.08,1.07,137.34,0,0,r);
      for(let s of [-1,1])box('#a0a6a8',x,y-.58,s*68.67,4.78,.53,.64,0,0,r);
      box('#a6afb2',a,roof(a)+.54,0,.11,.15,137.33);
      box('#a3b7bf',x,(y+39.04)*.5,0,4.43,y-39.04,119.3);
    }
    shade(0,3,155,207,.083)
  });
  barrier(546,488,83,139);tag('Nhà thi đấu',546,64,489);
  // Ảnh nhìn thẳng từ trên của sân bóng: khán đài đỏ dọc biên và ở đầu xa, không có đường chạy.
  const pitch=tex(1536,960,1,1,(c,w,h)=>{
    for(let i=0;i<16;i++){
      c.fillStyle=i%2?'#548443':'#61924d';c.fillRect(i*w/16,0,w/16,h);
    }
    c.globalAlpha=.15;
    for(let k=0;k<76000;k++){
      c.fillStyle=rand()<.5?'#c3d26f':'#1a432a';c.fillRect(rand()*w,rand()*h,rand()*3,rand()*4)
    }
    c.globalAlpha=1;c.lineWidth=3.36;c.strokeStyle='#f2f4dc';c.fillStyle='#f2f4dc';
    c.strokeRect(23,22,w-46,h-44);c.beginPath();c.moveTo(w/2,22);c.lineTo(w/2,h-22);c.stroke();
    c.beginPath();c.arc(w/2,h/2,128,0,TAU);c.stroke();
    for(let side of [-1,1]){
      c.save();if(side<0){c.translate(w,0);c.scale(-1,1)}
      c.strokeRect(23,h/2-277,232,554);c.strokeRect(23,h/2-126,76,252);
      c.beginPath();c.arc(179,h/2,128,-.93,.93);c.stroke();
      c.beginPath();c.arc(179,h/2,4.9,0,TAU);c.fill();c.restore()
    }
    c.beginPath();c.arc(w*.5,h*.5,5.6,0,TAU);c.fill()
  },true);
  box('#548046',706,-.032,488,206,.293,137);
  put(quad,pitch,706,.235,488,200,127,1,-pi/2);
  const net=tex(128,128,3,2,(c,w,h)=>{c.lineWidth=2;c.strokeStyle='#ebf0e8';
    for(let i=0;i<12;i++){c.beginPath();c.moveTo(w*i/12,0);c.lineTo(w*i/12,h);c.moveTo(0,h*i/12);c.lineTo(w,h*i/12);c.stroke()}
  },true);net.transparent=true;net.depthWrite=false;
  for(let side of [-1,1]){
    const x=706+side*96.89,z=488;
    for(let s of [-1,1]){
      cy(white,x,2.53,z+s*6.91,.145,4.59);cy(white,x+side*3.2,2.53,z+s*6.91,.07,4.59);
      box(white,x+side*1.6,4.78,z+s*6.91,3.2,.164,.16);
      put(quad,net,x+side*1.6,2.53,z+s*6.91,3.2,4.59,1);
    }
    box(white,x,4.78,z,.26,.26,14.05);put(quad,net,x+side*3.18,2.53,z,13.82,4.54,1,0,pi/2);
    put(quad,net,x+side*1.59,4.77,z,3.26,13.82,1,-pi/2);
  }
  function stands(x,z,w,r,rows,roof){
    frame(x,z,r,()=>{
      let d=rows*1.24;
      box(stone,0,.71,0,w,1.51,d+.55);
      const groups=Math.round(w/22),unit=w/groups;
      for(let i=0;i<rows;i++){
        const h=i*.74+1.77,a=d/2-i*1.24-.6;
        box('#b6aba0',0,h/2,a,w,h,1.26);
        for(let j=0;j<groups;j++){
          const mx=(j+.5)*unit-w/2;
          box('#ba2c2a',mx,h+.38,a-.28,unit-1.57,.78,.23);
          box('#d34232',mx,h+.16,a+.03,unit-1.51,.24,.93);
          box('#e3b05f',mx-unit*.5,h+.13,a,1.43,.25,1.24);
        }
      }
      for(let k=0;k<=groups;k++){
        const mx=unit*k-w*.5;
        box(white,mx,rows*.76+2.36,-d*.5,.19,1.47,.22);
        if(roof)box('#96adb6',mx,9.6,-d*.5,.36,18.81,.47);
        if(k%3===1){
          box('#ece9df',mx,3.41,d*.12,6.13,4.72,3.11);
          box('#635452',mx,3.02,d*.12+1.61,3.53,3.83,.3);
        }
      }
      if(roof){
        box('#d8ddd4',0,18.63,-1.04,w+1.7,.54,d+2.21,-.12);
        box(white,0,19.57,d*.5,w+1.4,.28,.68);
        for(let k=0;k<groups;k++)link(white,V(k*unit-w/2,14.29,-d*.5),V(k*unit-w/2,19.18,d*.41),.196);
      }
    })
  }
  stands(706,416,192,0,10,true);
  stands(707,558.83,192,pi,6,false);
  stands(817.6,488,117,-pi/2,12,false);
  for(let x of [602,809])for(let z of [420,557]){
    cy('#929ea5',x,21.36,z,.485,42.72);
    const r=x<706?.97:-.97;
    frame(x,z,r,()=>{
      box('#59666a',0,43.81,0,9.73,4.96,.37);
      for(let i=-3;i<=3;i++)for(let j=-1;j<=1;j++)box('!#f8f9eb',i*1.33,43.81+j*1.39,.24,.966,1.11,.24);
    });
  }
  tag('Sân bóng',706,12.18,488,true);
  line([[590,401],[590,567]],10.87,asphalt,.052);
  batch();
  // Các tiện ích và khối nền xung quanh. Không dựng phòng ở hoặc khẳng định mặt bằng nội bộ.
  function block(x,z,w,d,h,r,face,fg='#eeefec'){
    frame(x,z,r,()=>{
      box(face,0,h/2,0,w,h,d);
      for(let a of [-1,1])for(let b of [-1,1])box(fg,a*w*.487,h/2,b*d*.476,1.94,h+.31,2.08);
      box(fg,0,h+.21,0,w+1.1,1.57,d+1.27);
      box('#adb5b4',0,h+1.17,0,w-3,.46,d-4);
      box(white,0,h+2.46,0,w*.41,2.81,d*.56);
      shade(0,2,w*2,d*1.84,.04);
    });barrier(x,z,w+1,d+1,r);
  }
  block(755.93,344.13,38.2,64.82,74,0,dormWind);
  block(818.6,293.31,36,66.3,76,0,dormWind);
  tag('H · I',790,81,328);
  // M và K–L nhìn thấy trong ảnh, không có đủ chi tiết trên sơ đồ ICFE.
  for(let x of [306,403]){
    frame(x,453,.055,()=>{
      box(white,0,65,0,43.7,130.03,49.69);
      for(let i=0;i<20;i++){
        box(smoke,0,1.78+i*6.35,0,44.73,.86,50.17);
        for(let side of [-1,1]){
          box(sideLite,side*22.16,3.5+i*6.35,0,.29,3.12,43.11);
          box('#748c9e',side*13.99,3.6+i*6.35,24.94,4.36,2.72,.28);
        }
      }
      box(light,0,130.31,0,46.36,2.11,51.04);
      box('#a8afb5',0,131.62,0,43.6,.86,48.82);
    })
  }
  tag('K · L',353,137.5,455);
  block(349,504,84,24.2,12.7,.11,sideLite);
  block(316,555,81,24.8,14.6,.118,sideLite);
  box(lawn,407,.132,541,64,.31,49,0,.114);
  for(let i=0;i<3;i++){
    let z=507+23.74*i;
    box(white,462,5,z,36.23,9.26,22.38);
    put(cone,'#4588bc',462,12.87,z,23,8.7,16.76,0,.785);
  }
  block(266,261,143.5,43.67,38.7,.12,sideWind);
  block(201,225,29,95.67,39.4,.12,sideWind,'#ad624e');
  box('#aa5a45',340,20,252,14.6,40.2,44.68,0,.12);
  tag('M',264,47,252);
  block(642,201,159.27,34,25,.001,sideWind);
  block(580,242,40.12,70.63,27.43,0,sideWind);
  block(687,239,45.29,56.42,26.18,0,sideWind);
  box('#c26953',636,18.56,223.45,76.35,9.8,24.15);
  tag('VFIS',640,37,223);
  function pool(x,z,w,d){
    box('#edd8bf',x,.219,z,w+7.5,.49,d+7.5);
    box('#4eb7ce',x,.51,z,w,.217,d);
    for(let i=-2;i<=2;i++)box('#dcf1e9',x+i*w/6,.65,z,.26,.19,d);
    for(let s of [-1,1])for(let j=-2;j<=2;j++)box(white,x+j*w/6,.94,z+s*(d/2+1.13),1.63,.75,1.72);
    barrier(x,z,w+4,d+4);
  }
  pool(715,359,26.7,43.8);pool(449.87,453.13,26.8,44.63);
  const court=tex(512,256,1,1,(c,w,h)=>{
    c.fillStyle='#5f9573';c.fillRect(0,0,w,h);c.fillStyle='#3e77a7';c.fillRect(58,36,396,184);
    c.strokeStyle='white';c.lineWidth=3;c.strokeRect(58,36,396,184);c.strokeRect(58,58,396,140);c.strokeRect(142,58,228,140);
    c.beginPath();c.moveTo(142,128);c.lineTo(370,128);c.stroke()
  },true);
  put(quad,court,666,.34,372,51.62,29.13,1,-pi/2);
  box(white,666,1.96,372,.19,.16,23.19);
  for(let s of [-1,1])cy(ink,666,1.22,372+s*11.68,.11,2.29);
  put(quad,net,666,1.14,372,23.4,1.71,1,0,pi/2);
  batch();
  // Vành đai cây xanh và lối đi. Dùng các tán đa diện dùng chung để giữ nhẹ khi nhìn xa.
  function tree(x,z,h,slim=false){
    const w=h*(slim?.182:.314),a=rand()*pi;
    put(trunk,'#715844',x,h*.29,z,h*.027,h*.58,h*.027);
    put(branch,one(['#506f35','#54763e','#4d763c','#568243']),x,h*.61,z,w,h*(slim?.32:.25),w,.33,a,.39);
    put(branch,one(['#678d48','#699441','#739247','#749847']),x+w*.29*cos(a),h*.792,z+w*.23*sin(a),w*.877,h*.263,w*.874,.342,a-.38,.145);
    shade(x+2.84,z-1.67,w*3.74,w*2.97,.037);
    if(z>574)barrier(x,z,.067*h,.067*h)
  }
  function palm(x,z,h){
    put(trunk,'#847258',x,h*.5,z,.39,h,.39);
    for(let i=0;i<10;i++){
      const a=i*pi/5,fa=h*(i%2?.224:.197);
      put(branch,i%2?'#6b8f37':'#4c783e',x+fa*sin(a),h+(i%2?.45:-.54),z+fa*cos(a),1.36,.61,fa*1.7,.13,a);
    }
    shade(x+2,z-2,13,11,.071);barrier(x,z,1,1);
  }
  const roadRows=[[302,475],[508,655],[695,805]];
  for(const [l,r] of roadRows)for(let x=l;x<r;x+=14.1){
    if(x<543||x>604)tree(x,rd(x)-31.5+jitter(5),10.6+rand()*7.74);
    if(x<522||x>623)tree(x,rd(x)-63+jitter(2.1),11.17+rand()*7.55);
  }
  for(let x=307;x<=818;x+=10.8){
    if(Math.abs(x-496)<14||Math.abs(x-673)<18)continue;
    tree(x,rd(x)-79+jitter(4.71),x>518&&x<619?7.88:12.6+rand()*8.63);
    if(x<451||x>707)tree(x,rd(x)-22.5+jitter(3),10.46+rand()*7.92)
  }
  for(let x=262;x<=830;x+=9.81){
    if(x<483||x>518)tree(x,over(x)-7.72+jitter(1.6),10.37+rand()*11.74,true);
    if(x<484||x>522)tree(x,under(x)+1.92,9.81+rand()*11.47,true);
  }
  for(let x=280;x<813;x+=15.39){
    if(Math.abs(x-491)>21)tree(x,394+jitter(3.73),13.93+rand()*7.16);
  }
  for(let x=287;x<483;x+=16.83)tree(x,421+jitter(2.13),12.66+rand()*3.93);
  for(let z=226;z<811;z+=15.73){
    if(z<590||z>654)tree(842+(800-z)*.047,z,12+rand()*9.44);
    if(z>421)tree(252+(z-570)*.12,z,12.45+rand()*8.22);
  }
  for(let x=382;x<=419;x+=11.76)for(let z=692;z<869;z+=16.33){
    if(z>747&&z<757||z>782&&z<797||z>821&&z<839)continue;
    if(x>410&&z>726)continue;tree(x,z+jitter(3),10.92+rand()*4.76)
  }
  for(let x=446;x<835;x+=15.95){
    if(x>504&&x<650||x>669&&x<718||x>469&&x<516)continue;
    tree(x,rd(x)-89+jitter(2.67),10.87+rand()*4.91)
  }
  for(let x=522;x<=630;x+=13.57){
    if(Math.abs(x-574)<16)continue;palm(x,838-(x-570)*.118,13.8+rand()*2.71);
  }
  for(let z=428;z<552;z+=13.1)tree(594,z,9.74+rand()*6.32,true);
  for(let i=0;i<23;i++){
    let x=593+i*10;
    if(x<605||x>786)continue;
    tree(x,407.31+jitter(2),7.96+rand()*5.64,true);
    tree(x,573.86+jitter(2),10.74+rand()*5.62,true);
  }
  for(let i=0;i<113;i++){
    const x=rand()*750+118,z=rand()*237+132;
    if(Math.abs(x-480)<13||Math.abs(x-270)<94&&Math.abs(z-252)<53||Math.abs(x-643)<94&&Math.abs(z-213)<63||x>615&&z>270||z>319)continue;
    tree(x,z,9+rand()*14)
  }
  for(let s of [-1,1]){
    for(let i=0;i<9;i++){
      const x=573+s*(11+i*6.86),z=843-(x-570)*.119;
      put(branch,i%2?'#79a747':'#699037',x,1.49,z,4.48,1.8,2.8,.14,.13);
      for(let j=0;j<4;j++)put(branch,i%2?'#f4a772':'#d99c99',x+jitter(4.9),2.97,z+jitter(2.61),.414,.454,.377);
    }
  }
  // Bệ ký hiệu cho khu tượng đài, không dựng chân dung.
  box('#a4a3a0',573,.63,833,16.9,1.27,9.3,0,.108);
  box('#656561',573,1.42,833,12.11,.69,7.3,0,.108);
  box('#635954',573,3.13,833,5.91,3.27,4.68,0,.108);
  barrier(573,833,18,11,.108);
  const flagMat=tex(240,160,1,1,(c,w,h)=>{
    c.fillStyle='#d7202d';c.fillRect(0,0,w,h);c.fillStyle='#fddc25';c.beginPath();
    for(let i=0;i<=10;i++){let a=i*pi/5-pi/2,r=i%2?18.6:48;c.lineTo(w/2+r*cos(a),h/2+r*sin(a))}c.closePath();c.fill()
  },true);
  cy('#9babad',573,11.81,839.2,.141,23.56);put(quad,flagMat,576.35,20.93,839.2,6.63,4.42,1);
  for(let x of [306,465,695,787])for(let z of [rd(x)-38,rd(x)-57]){
    box('#e1d5c3',x,1.08,z,6.32,.37,1.14,.055,.119);
    for(let s of [-1,1])box('#777e7b',x+2.17*s,.49,z,.66,.95,1.19)
  }
  for(let i=0;i<2;i++){
    let x=469+i*239,z=rd(x)-25.41;
    frame(x,z,.111,()=>{
      for(let s of [-1,1])box('#49626e',11.77*s,2.78,0,.37,5.59,.38);
      box('#8daeb5',0,5.73,0,25.86,.41,6.03,.033);
      box('#177e72',0,5.35,3.04,25.59,.74,.21);
      box('#909b9b',0,.91,0,16.35,.22,1.11);
      box(white,-10.36,2.97,.04,2.46,3.42,.18);
    });
  }
  // Hai biển giải thích trục đường, không mô phỏng vị trí cắm biển.
  const address=sign('NGUYỄN HỮU THỌ','#ffffff','#07569e',62);
  for(let x of [507,698]){
    let z=rd(x)-19.29;
    cy(ink,x,3.36,z,.129,6.72);put(quad,address,x,6.48,z+.134,8.9,1.66,1,0,.116);
    barrier(x,z,.5,.5)
  }
  function lamp(x,z){
    cy(ink,x,3.94,z,.149,7.87);
    cy('#8d9396',x,.57,z,.383,1.24);
    ell('!#f8edd2',x,7.95,z,.55,.54,.55);
    cy('#536274',x,8.45,z,.67,.18);
  }
  for(let x=303;x<801;x+=26.93){
    if(Math.abs(x-493)>13&&Math.abs(x-670)>13)lamp(x,rd(x)-83.89);
    if(Math.abs(x-504)>17)lamp(x,under(x)+12.31)
  }
  for(let z=429;z<552;z+=19.8)lamp(584.9,z);
  batch();
  function person(x,z,r=0,y=0){
    frame(x,z,r,()=>{
      const skin=one(['#cea277','#cf9972','#e0b996']);
      for(let s of [-1,1]){
        box(ink,.191*s,y+.74,0,.237,1.47,.291,0,0,.054*s);
        box('#31343e',.213*s,y+.103,.039,.267,.181,.478);
        box(skin,.399*s,y+1.89,.067,.159,.863,.19,-.24)
      }
      box(one(['#f5f2ed','#de8067','#4c89b1','#c68b88','#dddeda']),0,y+2.01,0,.714,1.17,.524);
      box(ink,0,y+1.94,-.38,.613,1.02,.39);
      put(branch,skin,0,y+2.82,0,.304,.392,.302,.23,.57);
      put(branch,'#352e30',0,y+3.06,-.032,.33,.23,.336,.29,.34);
      shade(0,0,2.44,1.51,y+.055)
    })
  }
  for(let i=0;i<19;i++)person(522+rand()*84,819+jitter(10),rand()*TAU,.135);
  for(let i=0;i<13;i++)person(498+jitter(4),585+rand()*62,rand()*TAU,.45);
  for(let i=0;i<16;i++)person(588+jitter(4),427+rand()*114,rand()*TAU,.05);
  for(let i=0;i<22;i++)person(369+rand()*89,864+jitter(5),rand()*TAU,.049);
  for(let i=0;i<11;i++)person(502+jitter(8),749+rand()*81,rand()*TAU,.047);
  batch();
  // Một vài xe đi ngang mô tả tỷ lệ đường, không tái hiện tuyến cụ thể.
  const vehicles=[];
  for(let i=0;i<8;i++){
    const g=new T.Group(),bus=i===0||i===5,w=bus?17.61:8.43,d=bus?4.36:3.49;
    const paint=bus?'#64a75c':one(['#e3e3df','#459b9e','#a95742','#48566c']);
    box(paint,0,1.16,0,w,1.62,d);box('#435a62',0,bus?2.99:2.18,0,w*(bus?.97:.65),bus?2.19:1.1,d*.93);
    box(paint,0,bus?4.13:2.79,0,w*(bus?1:.62),.21,d*.96);
    for(let s of [-1,1])for(let k of [-1,1])put(cylinder,ink,s*w*.33,.686,k*d*.47,.65,.56,.649,pi/2);
    if(bus)for(let j=-3;j<=3;j++)box(white,j*2.13,3,0,.15,2.01,d*.94);
    batch(g);vehicles.push(g);world.add(g);
  }
  function animate(t=0){
    for(let i=0;i<vehicles.length;i++){
      const s=i%2?1:-1,x=100+((i*109.76+s*t*(i===0||i===5?11.4:15.7)+10440)%870);
      vehicles[i].position.set(x,.09,rd(x)+s*(i%4<2?11.41:4.42));vehicles[i].rotation.y=.111
    }
  }
  animate();
  const shots=[],spots=[];
  function shot(time,p,t,title,caption,cut=false){shots.push({time,position:wp(p),target:wp(t),title,caption,cut})}
  function spot(p,t,title,caption){spots.push({position:wp(p),target:wp(t),title,caption})}
  shot(0,[563,163,1106],[555,31,725],'TDTU · 19 Nguyễn Hữu Thọ','Nhìn vào từ đường lớn: thư viện G ở bên trái, nhà A ở giữa, dãy D và E ở bên phải.');
  shot(4.8,[546,66,974],[563,31.4,773],'Hai lối vào khu học tập','Qua hàng cây là các khối nhà tỏa ra từ đại sảnh. Trên nhiều mái nhà là những dãy pin mặt trời.');
  shot(8.44,[550.76,18.36,867.24],[566,30.79,798.28],'Nhà A · văn phòng và hội trường','Mặt kính cong nhô ra trên hàng cột lớn. Khu tượng đài trước sảnh được đánh dấu bằng bệ.');
  shot(10.9,[443,144.64,927],[377,33.24,769],'Cụm G và F','Nhà G có kính xanh đậm và dải cam. Phía sau là F, tòa nhà quốc tế. Chương thư viện dành riêng cho không gian bên trong.',true);
  shot(15.21,[392.4,51.92,847.65],[347.81,32.28,774.72],'Khoảng sân giữa G và C','Lối đi qua vườn cây nối khu thư viện với dãy giảng đường.');
  shot(17.56,[398.1,178.77,940.03],[490,29.41,746.38],'Nhà C · khối khoa học','Khối nhà chếch về bên trái nhà A. Trường bố trí các ngành khoa học cơ bản, ứng dụng và môi trường tại đây.',true);
  shot(21.62,[613.9,219,939.52],[657,31.18,747.54],'Nhà B · kinh tế và quản trị','B và C mở ra hai phía của nhà A. Nhìn sang phải nhà B là cụm E và D.');
  shot(25.74,[833,120.74,873],[747,28.47,735.86],'Nhà E và D','E gần lối vào, D lùi về phía rạch. Cụm này gắn với mỹ thuật, ngoại ngữ và các ngành xã hội.');
  shot(28.89,[563,427,818],[551,13,622],'Hai bờ rạch Ông Bảy','Rạch ngăn khu học tập A đến G với khu thể thao và ký túc xá. Cầu nằm gần khoảng giữa C và A.',true);
  shot(32.3,[500.86,13.49,650],[523.05,24.08,547.92],'Qua cầu sang khu 2','Trước mặt là nhà thi đấu mái vòm. Sân bóng nằm phía bên phải.',true);
  shot(35.5,[504.15,9.48,595.86],[546.97,22.68,545.75],'Mặt kính nhà thi đấu','Các dải kính đứng nằm dưới phần mái cong.');
  shot(37.77,[600.51,12.33,541.24],[579.39,23.41,519.28],'Bên hông nhà thi đấu','Khung chữ V trắng chạy dọc theo đường nội bộ.',true);
  shot(40.75,[634.23,48.83,566],[711.56,8.03,483.72],'Từ đường nội bộ ra sân bóng','Sân cỏ chữ nhật nằm sát khán đài đỏ, không có đường chạy bầu dục bao quanh.');
  shot(44.12,[754.21,136.47,594.24],[697.82,17.64,469.26],'Khán đài và dãy ký túc xá','Sau khán đài có mái che là sân tennis, hồ bơi và khu H, I.');
  shot(47.25,[684.05,297.67,666.42],[552.11,16.78,447.03],'Nhìn tiếp về khu 3','Từ khu ký túc xá, qua rạch Tư Dinh là khu trường Việt Nam – Phần Lan (VFIS).');
  shot(50,[594.12,334.5,692.51],[554,12.56,431.27],'Ba khu của TDTU','Khối nhà ở xa là mốc định hướng, không phải bản đồ đo đạc.');
  spot([557,532,791],[554,13,585],'Toàn cảnh và ký hiệu các nhà','Xoay để so sánh các cụm nhà. Nhãn hiện khi nhìn từ trên cao, không phải biển thật.');
  spot([582.5,3.39,850.69],[567,24.28,799.69],'Sân trước nhà A','Ngước lên nhìn mặt kính cong của nhà A và hai cánh giảng đường.');
  spot([398.68,3.21,836.72],[360.13,16.3,802.2],'Vườn gần nhà G','Nhìn về phía thư viện rồi xoay sang hướng nhà C.');
  spot([734,3.38,828.17],[774.34,17.48,769.68],'Lối vào phía E và D','Khối E nằm gần đường chính hơn so với nhà D.');
  spot([500.9,3.62,615.82],[534.13,19.9,541.68],'Giữa cầu qua rạch Ông Bảy','Đi thẳng về phía nhà thi đấu hoặc quay lại nhìn các tòa nhà khu 1.');
  spot([592.61,3.32,500.21],[581.15,17.32,487.58],'Mái vòm và giằng trắng','Quan sát hông nhà thi đấu từ đường nội bộ, đối diện sân vận động.');
  spot([666.3,3.27,544.56],[718.6,4.43,442.55],'Sát đường biên sân bóng','Nhìn về phía khán đài có mái. Bốn góc sân có trụ đèn chiếu sáng.');
  spot([702.34,147.51,420],[673,11.9,350.34],'Khu H và I','Góc trên cao cho thấy sân tennis và hồ bơi gần các khối ký túc xá.');
  function allow(X,Z,Y=1.7){
    const x=X/S+ox,z=Z/S+oz;
    if(Y>180)return x>276&&x<856&&z>388&&z<961;
    if(Y>60)return x>602&&x<792&&z>384&&z<499;
    if(Y>1.89)return x>496.12&&x<505.1&&z>579&&z<653;
    if(z<400||z>rd(x)-17.89||x<275||x>826)return false;
    if(z<under(x)+.91&&z>over(x)-.92)return false;
    if(x>601&&x<829&&z>408&&z<569&&!(x>609&&x<801&&z>427&&z<549))return false;
    return !avoid.some(([a,b,w,d,c,s])=>Math.abs(c*(x-a)-s*(z-b))<w&&Math.abs(s*(x-a)+c*(z-b))<d);
  }
  return {id:'tdtu-campus',title:'Đại học Tôn Đức Thắng',subtitle:'19 Nguyễn Hữu Thọ · các tòa A–G · khu thể thao',scene,shots,spots,spawn:spots[1],allow,animate,
    bounds:{min:[-157, -211],max:[145,109]},
    note:'Đối chiếu sơ đồ TDTU trang 55 và ảnh từ trên cao để đặt các dãy A–G, lối vào, rạch và sân bóng. Nhãn chữ chỉ hỗ trợ định hướng. Tỷ lệ, nhịp cửa, cây và đường đi được giản lược. Khối M, K–L và VFIS ở xa là mô hình ước lượng theo ảnh. Khu tượng đài chỉ có bệ ký hiệu. Chương này không mô phỏng phòng bên trong hay dùng làm chỉ dẫn đi lại.',
    source:[
      {title:'TDTU · sơ đồ ICFE 2025, trang PDF 55',url:'https://icfe2025.tdtu.edu.vn/sites/icfe2025/files/Booklet.pdf#page=55'},
      {title:'Khoa Khoa học ứng dụng · ảnh từ trên cao, nhà thi đấu và sân bóng',url:'https://fas.tdtu.edu.vn/tin-tuc/2024/ben-trong-truong-dai-hoc-di-bo-moi-chan-gui-dinh-vi-de-tim-thay-nhau'},
      {title:'TDTU 360° · khuôn viên, các tòa nhà và thể thao',url:'https://360.tdtu.edu.vn/main/'},
      {title:'TDTU · danh mục công trình 2026',url:'https://tdtu.edu.vn/cong-khai-thong-tin/2026/danh-muc-cac-cong-trinh-xay-dung'},
      {title:'TDTU · ba khu, rạch Ông Bảy và rạch Tư Dinh',url:'https://www.tdtu.edu.vn/tin-tuc/2018-01/cau-d10'},
      {title:'TDTU · toàn cảnh cơ sở chính',url:'https://admission.tdtu.edu.vn/en/study-at-tdtu/Campuses'}
    ]};
}
