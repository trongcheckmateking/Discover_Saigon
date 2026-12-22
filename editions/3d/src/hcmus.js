/**
 * 227 Nguyễn Văn Cừ, cơ sở 1, Trường Đại học Khoa học tự nhiên, ĐHQG-HCM.
 * Trục cổng → sân → dãy F lấy từ sơ đồ Khoa Địa chất. +Z hướng ra đường.
 * Phối cảnh thủ công theo tư liệu, không phải bản đo. Không tải ảnh tại thời điểm chạy.
 */
export function build({T}) {
  const scene=new T.Scene();
  scene.name='ĐH Khoa học tự nhiên · 227 Nguyễn Văn Cừ';
  const V=(x,y,z)=>new T.Vector3(x,y,z), pi=Math.PI, TAU=2*pi, cos=Math.cos,sin=Math.sin;
  let seed=227031996;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
  const one=a=>a[Math.floor(rand()*a.length)], jitter=n=>(rand()-.5)*n;
  
  scene.background=new T.Color('#b1cee0');scene.fog=new T.Fog('#c7d7dd',55,221);
  const hemi=new T.HemisphereLight('#fff9f6','#a1a3ad',1.81);scene.add(hemi);
  const sun=new T.DirectionalLight('#ffeed4',2.06);sun.position.set(-56,68,36);scene.add(sun);
  const rim=new T.DirectionalLight('#bbe1ff',.60);rim.position.set(54,14,-40);scene.add(rim);
  const cube=new T.BoxGeometry(1,1,1), cylinder=new T.CylinderGeometry(1,1,1,8), orb=new T.SphereGeometry(1,7,5), ball=new T.IcosahedronGeometry(1,1), disk=new T.CylinderGeometry(1,1,1,64), cone=new T.ConeGeometry(1,1,8), quad=new T.PlaneGeometry(1,1);
  const entries=new Map(), objet=new T.Object3D();
  const world=new T.Group();scene.add(world);

  const basic=new T.MeshBasicMaterial({toneMapped:false}),solid=new T.MeshLambertMaterial();
  const origin=new T.Matrix4(),tmp=new T.Matrix4();
  function frame(x,z,r,fn){
    let old=origin.clone();tmp.makeRotationY(r);tmp.setPosition(x,0,z);origin.multiply(tmp);fn();origin.copy(old)
  }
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
  function office(n,m,a,b,c,d){
    return tex(256,128,n,m,(g,W,H)=>{
      g.fillStyle=a;g.fillRect(0,0,W,H);g.fillStyle=b;g.fillRect(13,7,W-26,72);g.fillStyle=c;g.fillRect(19,13,W-38,62);
      g.fillStyle='#c6ced4';for(let i=0;i<6;i++)g.fillRect(19+i*36,13,2,64);
      g.fillStyle=d;g.fillRect(0,79,W,14);g.fillStyle='#9baebb';g.fillRect(0,97,W,1.94);g.fillStyle='#a5b2b7';g.fillRect(0,124,W,4)
    },true)
  }
  const avoid=[];
  function barrier(x,z,w,d,r=0){avoid.push([x,z,w*.5+.34,d*.5+.34,cos(r),sin(r)])}
  const clay='#b86746',cream='#f4e8cb',ochre='#edc281',ash='#a29a90',bone='#f1eee8',charcoal='#47494b',navy='#235376',dark='#2b3540',wood='#795c3b';
  const pavement=tex(256,256,42,4,(c,w,h)=>{
    mottle('#a59a89',['#b8ac98','#6d665c','#c2937a'],2700,3,3)(c,w,h);
    c.globalAlpha=.55;c.strokeStyle='#776d68';c.lineWidth=1.25;
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      c.fillStyle=one(['#b9ac98','#bd967d','#ad9e87','#cbb89e']);c.fillRect(i*32,j*32,32,32);c.strokeRect(i*32,j*32,32,32);
      c.beginPath();c.arc(i*32+16,j*32+16,13,0,TAU);c.stroke()
    }
  });
  const asphaltTex=tex(256,256,30,5,mottle('#676a6d',['#f0eada','#2d2f30'],10400,1.52,1.31));
  const walkTex=tex(256,256,6,19,mottle('#98948a',['#cdc0a8','#645d52','#504840'],9500,2,1.19));
  const tile=tex(256,256,1,5,(c,w,h)=>{
    mottle('#c19a82',['#ffa984','#744a3d'],7200,2,2)(c,w,h);
    c.strokeStyle='#827060';c.globalAlpha=.5;for(let x=0;x<12;x++)for(let y=0;y<12;y++)c.strokeRect(x*w/12,y*h/12,w/12,h/12)
  });
  const granite=tex(128,256,1,1,(c,w,h)=>{
    mottle('#878680',['#3e4041','#f6f5de','#f5f6ea'],5200,1.6,1.76)(c,w,h);
    c.globalAlpha=.49;c.strokeStyle='#585858';for(let i=0;i<7;i++)c.strokeRect(0,h/7*i,w,h/7)
  });
  const wall=tex(256,256,2,3,mottle('#eed7a1',['#d6c399','#bfa878','#f1eac5'],4000,2,3));

  const blockB=office(6,4,'#edd8b0','#aca18b','#51676e','#dfccb0');
  const farWindows=office(5,6,'#a4b0b3','#897d7a','#596d79','#c5bba6');

  function lettering(text,bg,fg,ratio=2,sz=82){
    let w=Math.ceil(128*ratio),h=128;let m=tex(w,h,1,1,(c,W,H)=>{
      if(bg){c.fillStyle=bg;c.fillRect(0,0,W,H)}
      c.fillStyle=fg;c.font='bold '+sz+'px Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';
      c.fillText(text,W/2,H*.537,W*.955)
    },true);
    if(!bg){m.transparent=true;m.depthWrite=false}
    return m;
  }
  box('#8f9f6e',1,-.689,-39,344,.49,285);
  box(walkTex,0,-.11,-43.1,20.2,.203,87);
  box('#9a9895',-12.66,-.14,-36.2,85.94,.17,7.15);
  box('#bdb0a0',-17.5,-.104,-18.41,32,.086,38.2);
  box(asphaltTex,0,-.331,15.35,303,.32,20.07);
  box(pavement,0,-.121,2.911,171,.26,5.83);
  box('#d1c2af',0,-.071,5.84,175,.19,.32);
  box('#9c9391',0,-.132,28.27,264,.23,5.62);
  for(let x=-105;x<=100;x+=5.4){
    box('#ddd4b9',x,-.143,15.21,2.65,.025,.15);
    for(let s of [-1,1])box('#e7e1ce',x,-.136,15.21+4.31*s,2.38,.025,.107)
  }
  for(let s of [-1,1])box('#dcd4ba',0,-.147,15.42+8.91*s,220,.026,.091);
  for(let k=0;k<5;k++)box('#939093',0,-.135+k*.029,6.19-.194*k,10.71,.137,.23);
  for(let x of [-28,-21,8,16,25]){
    box('#605e59',x,.043,5.48,.87,.053,.36);
    for(let i=-4;i<=4;i++)box('#968c7e',x+.087*i,.074,5.48,.026,.041,.315)
  }
  const farPal=['#bdc4c4','#aea39a','#c6c0b2','#c5d0d1'];
  for(let i=-9;i<10;i++)for(let j of [-1,1]){
    const x=i*11.14+jitter(3.61),z=j<0?-114+rand()*8:34.67+rand()*3,h=6.12+rand()*14+((j<0&&i%3===0)?25:0);
    box(i%3===0?one(farPal):farWindows,x,h/2,z,10.4,h,9.4);
    box(one(farPal),x,h+.11,z,10.72,.42,9.7);
    if(j>0){
      box('#536b70',x,1.82,z-4.76,9.91,3.53,.39);
      box('#aaa396',x,3.31,z-5.02,10.5,.34,1.4)
    }
  }
  for(let s of [-1,1])for(let i=-9;i<=0;i++){
    const h=9+rand()*10.91;
    box(i%3?farWindows:one(farPal),s*67.4,h/2,i*11,13,h,10)
  }
  batch();
  // Cổng chính: biển chữ xanh trên nền nhạt, mặt trụ ốp đá và hai phía rào song.
  const gate=tex(1728,282,1,1,(c,w,h)=>{
    mottle('#e5e2d7',['#c2c5bc','#736e63','#fff5dc'],41000,2.3,1.86)(c,w,h);
    c.globalAlpha=1;c.textAlign='center';c.textBaseline='middle';
    function title(t,size,y,color){
      c.font='bold '+size+'px Arial, sans-serif';c.fillStyle='rgba(25,31,44,.32)';c.fillText(t,w*.5+3,y+4,w-84);
      c.fillStyle=color;c.fillText(t,w*.5,y,w-84)
    }
    title('ĐẠI HỌC QUỐC GIA THÀNH PHỐ HỒ CHÍ MINH',46,75,'#26456b');
    title('TRƯỜNG ĐẠI HỌC KHOA HỌC TỰ NHIÊN',86,184,'#124984');
    c.strokeStyle='#aaa691';c.lineWidth=3;c.strokeRect(5,6,w-10,h-12)
  },true);
  const sideNumber=lettering('227','#275580','#f8faf3',1.81,86);
  const address=lettering('NGUYỄN VĂN CỪ','#245593','#ffffff',6.98,92);
  for(let s of [-1,1]){
    const x=s*5.86;
    box(granite,x,3.16,0,.98,6.32,1.13);
    box('#aaa89f',x,3.04,.61,.814,6.08,.124);
    box('#888682',x,3.17,.69,.8,6.29,.048);
    box('#b3b1a7',x,6.36,0,1.09,.18,1.25);
    box('#83847f',x,.263,0,1.164,.525,1.25);
    box('#858d90',x+s*.924,2.56,-.289,.354,5.14,.644);
    box('#acb2af',x+s*1.47,2.11,-.31,.31,4.25,.54);
    for(let u=0;u<7;u++)box('#646962',x,1.14+u*.729,.711,.862,.017,.027);
    for(let k=0;k<3;k++)box('#d8d6ce',x+s*(k-1)*.26,3.64,.736,.044,4.04,.053);
    box('#6c7175',x-s*.59,2.19,-.16,.207,4.38,.54);
    box('#8d8c85',x,4.99,.58,1.05,.54,.27);
    if(s===1)put(quad,sideNumber,x,1.798,.791,.641,.345,1);
  }
  box('#bfc2bc',0,5.85,-.12,11.33,1.933,.961);
  box('#a9aea3',0,6.84,-.12,11.68,.16,1.14);
  box('#878882',0,4.82,-.12,11.48,.16,1.11);
  put(quad,gate,0,5.86,.385,11.28,1.88,1);
  box('#c3c4b9',0,5.824,-.635,11.46,1.94,.094);
  function fence(x0,x1){
    const n=Math.floor((x1-x0)/2.46),u=(x1-x0)/n;
    box('#7c766c',(x0+x1)/2,.199,-.27,x1-x0,.398,.52);
    box('#b4a99b',(x0+x1)/2,.437,-.27,x1-x0,.09,.61);
    for(let k=0;k<=n;k++){
      const x=x0+k*u;
      box(ink,x,1.38,-.267,.17,2.59,.19);
      box('#616866',x,2.69,-.27,.219,.102,.25);
      if(k===n)continue;
      for(let j=0;j<11;j++){
        let xx=x+(j+.5)*u/11;
        box('#53625e',xx,1.532,-.263,.038,2.1,.041);
        put(cone,'#444d4c',xx,2.655,-.263,.069,.176,.061);
      }
      for(let h of [.64,1.22,2.138,2.37])box('#586464',x+u*.5,h,-.272,u,.071,.081);
    }
  }
  fence(-62,-6.29);fence(6.29,29.15);fence(35.81,52.13);
  for(let x of [-5.04,5.04]){
    box('#9a9992',x,1.46,-.264,.139,2.95,.31);
    for(let j=0;j<4;j++){
      const xx=x+Math.sign(x)*j*.118;
      box('#6d7a7a',xx,1.29,-.092,.065,2.56,.12);
      for(let s of [-1,1])link('#969e99',V(xx,.43,-.23+s*.086),V(xx+.106,2.32,-.23-s*.086),.025)
    }
  }
  for(let x of [29.12,35.72])box(granite,x,1.76,-.33,.66,3.51,.68);
  box('#516479',33.33,1.93,-.92,7.12,.093,2.7);
  box('#4d5557',-12.08,1.8,4.16,.102,3.76,.091);
  put(quad,address,-12.08,3.51,4.219,2.67,.419,1);
  barrier(-12.08,4.16,.25,.25);
  // Khối nhà I chỉ thể hiện bao ngoài và nhịp cửa; không phỏng đoán khu vực trong nhà.
  const towerCols=office(5,11,'#e6ebed','#8696a2','#536979','#c8d0d8');
  box(towerCols,-24.15,23.03,-18.17,25.11,45.94,24.3);
  box('#d9dfdc',-24.15,46.55,-18.17,26,1.64,25.13);
  box('#9dabae',-24.15,47.53,-18.17,22.68,.64,22.11);
  box('#afb8be',-24.15,49.18,-18.17,10.19,2.92,11.12);
  for(let s of [-1,1]){
    let x=-24.15+s*11.31;
    box('#d1d5d5',x,24.13,-5.773,2.02,44.27,1.32);
    box('#8f9fa9',x,22.95,-5.052,.69,39.33,.16);
    if(s>0)for(let k=0;k<11;k++){
      box(white,-11.32,4.22+k*3.79,-18.18,1.08,.41,23.93);
      box('#d6dcda',-24.14,5.18+k*3.79,-5.91,22.7,.43,.77);
    }
  }
  box('#83929c',-10.6,24,-18.41,1.08,44.43,7.91);
  box('#435866',-10.02,24,-18.41,.16,40.2,6.26);
  for(let k=0;k<6;k++)box('#82949b',-9.935,24,-18.41+(k-2.5)*1.049,.069,40.3,.078);
  for(let k=0;k<11;k++)box('#718690',-9.894,4.51+3.79*k,-18.41,.072,.067,6.291);
  for(let k=-4;k<=4;k++)box('#d7d8cc',-11.21,2.151,-18.16+k*2.65,.581,4.304,.424);
  box('#d9d9d2',-10.944,4.31,-18.14,2.061,.254,24.38);
  shade(-11.24,-16.76,12.34,37.226,.021);
  shade(2.44,-2.18,19.53,5.22,.022);
  box('#8f9695',-24.57,3.04,-5.78,22.57,6.08,.97);
  for(let k=-4;k<=4;k++){
    const x=-24.59+k*2.21;
    box('#3c545e',x,2.37,-5.201,2.03,3.22,.211);
    box('#bac7c7',x-.977,2.37,-5.041,.067,3.56,.108);
    box('#899694',x,3.529,-5.028,2.12,.061,.112);
  }
  for(let i=0;i<7;i++)box('#a19d8f',-24.12,.514-i*.074,-5+i*.304,19.44,.959-i*.146,.47);
  for(let s of [-1,1])for(let k=0;k<2;k++)cy('#999d99',-24.13+s*(7.73+k*2.81),3.59,-4.16,.38,6.4);
  box('#c3c5bf',-24.14,6.69,-4.63,23.15,.43,4.44);
  shade(-21,-11,33,27,.033);
  // Cổng thông vào giữa dãy I và vùng cây xanh cạnh cụm giảng đường 1.
  box(cream,18.51,5.31,-22.43,16.61,10.62,16.18);
  box(blockB,18.51,5.17,-22.43,16.71,10.34,16.39);
  box('#beb9ad',18.51,10.61,-22.43,17.3,.48,16.87);
  box('#d6c9aa',19.21,2.15,-11.17,15.46,4.31,6.24);
  box('#a26c4f',19.21,4.39,-11.17,16.03,.33,6.89);
  for(let i=-2;i<=2;i++){
    box('#52727c',19.21+i*2.7,2.43,-8.04,2.53,1.59,.092);
    box(white,19.21+i*2.7,2.43,-7.981,.06,1.65,.061)
  }
  box(farWindows,42.73,4.73,-6.19,14.1,9.48,11.48);
  box('#ad7f5d',42.73,9.61,-6.19,14.7,.29,11.94);
  batch();
  // Sân trung tâm. Dãy A ở phía phải, B ở bên trái nếu đứng nhìn từ cổng.
  const roof=tex(256,128,13,2,(c,w,h)=>{
    mottle('#a76248',['#c36c46','#ab5435','#6d3d28'],2100,5,2)(c,w,h);
    c.fillStyle='#633627';c.globalAlpha=.45;
    for(let i=0;i<20;i++)c.fillRect(w*i/20,0,2,h);
    for(let i=0;i<8;i++)c.fillRect(0,h*i/8,w,1)
  });
  const green='#526c67',och='#d3a666',deep='#665b4b';
  box('#c0ad96',0,-.053,-60.9,85,.081,44.23);
  for(let s of [-1,1]){
    box(tile,s*6.33,.014,-60.1,2.96,.056,39.94);
    box('#ac9e85',s*4.89,.055,-60.1,.12,.071,40.18);
  }
  const windowTex=tex(384,192,1,1,(c,w,h)=>{
    c.fillStyle='#455051';c.fillRect(0,0,w,h);
    for(let i=0;i<4;i++){
      c.fillStyle=i%2?'#687a71':'#5a6e69';c.fillRect(i*96+4,8,88,178);
      c.fillStyle='#7f8982';c.fillRect(i*96+4,8,88,41);
      c.globalAlpha=.34;c.fillStyle='#2c403f';for(let j=0;j<13;j++)c.fillRect(i*96+4,59+10*j,88,3);c.globalAlpha=1;
      c.fillStyle='#cca779';c.fillRect(i*96,0,4,h);
    }
    c.fillStyle='#b89674';c.fillRect(0,49,w,6)
  },true);
  function wing(x,z,r,n,levels){
    const len=n*3.62;
    frame(x,z,r,()=>{
      box(wall,0,levels*1.815,-5.94,len,levels*3.63,8.04);
      box('#a0825d',0,.39,-1.917,len,.78,.3);
      box('#d6b477',0,levels*3.63+.41,-4.85,len+.49,.84,10.03);
      for(let s of [-1,1]){
        box(roof,0,levels*3.63+1.486,-4.85+s*2.73,len+.87,.15,5.78,.269*s);
        box('#c69d64',0,levels*3.63+.698,-4.85+s*5.492,len+.83,.196,.143);
      }
      box('#9e5c43',0,levels*3.63+2.237,-4.85,len+.974,.158,.225);
      for(let i=0;i<=n;i++){
        let xx=(i-n/2)*3.62;
        box('#e0b974',xx,levels*1.816,-.287,.34,levels*3.636,.49);
        box('#e9ce97',xx,levels*1.816,-.041,.192,levels*3.636,.061);
        if(i===n)continue;
        for(let j=0;j<levels;j++){
          let t=3.63*j,y=t+1.81;
          box('#856547',xx+1.81,y,-1.86,2.71,2.17,.145);
          put(quad,windowTex,xx+1.81,y,-1.774,2.51,2.01,1);
          box('#ebcf9d',xx+1.81,y-1.136,-1.79,2.936,.133,.269);
          box('#cf9c61',xx,t+3.163,-.29,.676,.283,.61);
          box('#efd59c',xx,t+.578,-.301,.496,.625,.564);
          if(j>0)for(let k=-3;k<=3;k++)box('#eee8d6',xx+1.81+.417*k,t+.692,-.234,.116,.893,.138);
        }
      }
      for(let j=0;j<=levels;j++){
        let y=j*3.63;
        box('#c9a574',0,y+.138,-.93,len+.41,.279,2.43);
        box(cream,0,y+.172,.257,len+.431,.162,.102);
        box('#b89866',0,y-.113,-.294,len+.17,.241,.53);
        if(j===0||j===levels)continue;
        box('#eee9d4',0,y+1.193,-.212,len,.133,.203);
        box('#c9b38d',0,y+.483,-.212,len,.29,.18);
      }
      for(let s of [-1,1]){
        const cap=new T.Shape([new T.Vector2(-5.43,.741),new T.Vector2(5.43,.741),new T.Vector2(0,2.23)]);
        put(new T.ShapeGeometry(cap),ochre,s*(len*.5+.127),levels*3.63,-4.841,1,1,1,0,s*pi/2);
        box('#d9ae70',s*(len/2+.023),levels*1.813,-5.986,.185,levels*3.625,8.08);
        for(let k=0;k<3;k++)for(let j=0;j<levels;j++){
          let yy=j*3.63+1.921,zz=-5.93+(k-1)*2.34;
          box('#b49369',s*(len/2+.141),yy,zz,.08,2.36,1.592);
          box(green,s*(len/2+.203),yy,zz,.073,2.21,1.422);
          box(cream,s*(len/2+.218),yy,zz,.091,2.34,.089);
          box('#f1daae',s*(len/2+.23),yy-1.216,zz,.38,.099,1.864);
          box('#e6c787',s*(len/2+.235),yy+.577,zz,.122,.074,1.493);
          box('#e7d7b9',s*(len/2+.235),yy+1.114,zz,.174,.096,1.525);
          for(let v of [-1,1])box('#dfc287',s*(len/2+.204),yy,zz+v*.74,.15,2.32,.124);
        }
        for(let j=0;j<=levels;j++)box('#f0d7a9',s*(len/2+.141),j*3.63+.24,-5.957,.267,.216,8.24);
      }
      for(let k=0;k<4;k++)box('#b7a489',0,.125-k*.037,.316+k*.181,len,.25-k*.074,.219);
    });
  }
  wing(-7.832,-59.66,pi/2,11,3);
  wing(7.832,-59.66,-pi/2,11,3);
  wing(-4.42,-81.18,0,22,3);
  for(let s of [-1,1]){
    box(blockB,s*33.36,5.76,-59.65,9.29,11.52,39.74);
    box('#a16646',s*33.36,11.68,-59.65,10.07,.39,40.38);
    for(let u of [-1,1])box('#b7805f',s*33.36+u*2.49,12.23,-59.59,5.21,.13,40.32,0,0,-u*.22);
  }
  const drum=new T.CylinderGeometry(4.38,4.38,35.12,20,1,false,-pi/2,pi);
  put(drum,'#bdc7cb',-23.1,6.12,-61.82,1,1,1,-pi/2);
  box('#cab898',-23.1,3.08,-61.76,8.42,6.17,34.85);
  batch();
  // Vườn hoa chân cột cờ, mô tả khối cây thay vì đo đạc vị trí từng cây.
  function border(x,z,w,d){
    box('#a18870',x,.174,z,w,.351,d);
    box('#c1ad95',x,.365,z,w+.114,.072,d+.124);
    box(soil,x,.404,z,w-.181,.058,d-.16);
    barrier(x,z,w+.11,d+.11);
  }
  function buds(x,z,w,d,count,y=.59){
    for(let j=0;j<count;j++){
      const xx=x+jitter(w*.95),zz=z+jitter(d*.966);
      put(ball,one(['#5c823e','#759142','#818e3a','#799948']),xx,y,zz,.21+rand()*.125,.25+rand()*.124,.242);
      if(j%4!==1)ell(one(['#fb8a4b','#ed906a','#ffdb54','#d8463a','#f47051']),xx,y+.23+rand()*.131,zz,.085,.091,.099)
    }
  }
  border(0,-43.34,3.38,2.55);
  buds(.02,-43.33,3.08,2.37,61);
  box('#c6b69e',0,.92,-43.34,.923,1.039,.824);
  cy('#959c9b',0,5.92,-43.34,.067,10.75);
  cy('#b6b4a5',0,1.56,-43.34,.115,.41);
  ell('#bfac6f',0,11.36,-43.34,.115,.124,.114);
  const flagMat=tex(240,160,1,1,(c,w,h)=>{
    c.fillStyle='#d51f2c';c.fillRect(0,0,w,h);c.fillStyle='#fcd92e';c.beginPath();
    for(let i=0;i<=10;i++){let a=i*pi/5-pi/2,r=i%2?18.6:48;c.lineTo(w/2+r*cos(a),h/2+r*sin(a))}c.closePath();c.fill()
  },true);
  const cloth=new T.PlaneGeometry(2.585,1.712,16,5),flag=new T.Mesh(cloth,flagMat);
  flag.position.set(1.314,10.204,-43.34);world.add(flag);
  const fp=cloth.attributes.position,fc=fp.array.slice();
  // Đèn viền sân chụp cầu và các chậu tròn thấp.
  for(let s of [-1,1]){
    for(let z of [-40.26,-59.22,-76.41]){
      let x=4.62*s;
      cy('#8a8c80',x,.427,z,.214,.865);
      cy('#57665f',x,2.348,z,.066,3.75);
      cy('#66726f',x,3.742,z,.112,.105);
      for(let j=0;j<3;j++){
        const a=j*TAU/3,xx=x+.469*cos(a),zz=z+.469*sin(a);
        link('#5e6a65',V(x,3.57,z),V(xx,3.937,zz),.043);
        cy('#545f59',xx,3.98,zz,.1,.127);
        ell('#f5f2d8',xx,4.136,zz,.169,.173,.169)
      }
      ell('#fffae2',x,4.402,z,.218,.232,.218);
      barrier(x,z,.47,.47)
    }
    for(let j=0;j<5;j++){
      const x=4.85*s,z=-42.43-j*7.691;
      cy('#a07053',x,.271,z,.352,.551);
      cy('#e1d0b9',x,.5,z,.398,.126);
      cy('#76563f',x,.573,z,.357,.069);
      cy('#6e5135',x,.8,z,.062,.479);
      put(ball,j%2?'#59813e':'#657a3e',x,1.21,z,.477,.519,.447);
      put(ball,'#779944',x+.116,1.49,z,.383,.328,.332);
      shade(x,z,1.831,1.66,.078);barrier(x,z,.81,.81);
    }
  }
  const dapple=new T.MeshBasicMaterial({map:canvas(256,256,(c,w,h)=>{
    c.fillStyle='rgba(22,33,37,.29)';
    for(let i=0;i<90;i++){
      let a=TAU*rand(),r=Math.sqrt(rand())*97,x=128+r*cos(a),y=128+r*sin(a);
      c.beginPath();c.ellipse(x,y,3+rand()*21,3+rand()*13,a,0,TAU);c.fill();
      for(let j=0;j<8;j++){c.beginPath();c.ellipse(x+jitter(43),y+jitter(29),3+rand()*3,2+rand()*3,a,0,TAU);c.fill()}
    }
  }),depthWrite:false,transparent:true,opacity:.372});
  function tree(x,z,h,r){
    let cols=['#3f693b','#557744','#577e3e','#638942','#748d43'];
    cy('#695847',x,h*.198,z,r*.071,h*.43);
    cy('#968772',x,h*.042,z,r*.084,h*.084);
    for(let k=0;k<6;k++){
      let a=k*TAU/6+jitter(.58),rr=r*(.53+.24*rand());
      const u=x+rr*cos(a),v=z+rr*sin(a);
      link('#705944',V(x,h*(.29+.02*k),z),V(u,h*.59,v),r*.039);
      put(ball,cols[k%5],u,h*(.6+.127*rand()),v,r*(.53+.243*rand()),h*.211,r*.621,.25,a,.071);
      put(ball,cols[2+k%3],u,h*(.738+.093*rand()),v,r*.61,h*.153,r*.52,-.21,a,-.18)
    }
    put(ball,cols[3],x,h*.86,z,.883*r,h*.196,.951*r);
    shade(x+1.28,z-1.19,r*3.71,r*3.09,.057);
    if(z<0||x<0)put(quad,dapple,x+2.14,z>0?.033:.063,z-2.75,r*3.14,r*2.92,1,-pi/2,0,h*.66);
    shade(x,z,2.63,2.57,.058);barrier(x,z,.16*r,.16*r)
  }
  for(let s of [-1,1]){
    for(let i=0;i<4;i++){
      const x=s*6.01,z=-45.48-i*9.25;
      border(x,z,1.425,4.32);
      buds(x,z,1.136,3.81,28);
      tree(x,z,8.74+rand()*3.38,2.31+rand()*.42);
      const bz=z-4.54,xx=s*6.331;
      box('#c3bdb2',xx,.493,bz,.559,.132,1.74);
      box('#aca99f',xx+s*.249,.806,bz,.106,.493,1.71,0,0,-s*.13);
      for(let u of [-1,1])box('#9f9d93',xx,.256,bz+u*.583,.497,.443,.152);
      barrier(xx,bz,.642,1.75);
    }
    for(let k=0;k<4;k++)tree(s*(19.82+.431*rand()),-41.24-k*9.718,10.6+rand()*3.81,4.44);
    for(let k=0;k<7;k++)tree(s*(43.88+jitter(4.92)),-4.11-k*11.331,9.75+rand()*5.13,4.69);
  }
  for(let k=0;k<5;k++){
    const z=-4.95-5.967*k;
    border(7.47,z,2.29,4.81);buds(7.47,z,1.96,4.42,34);tree(7.398,z,11.48+rand()*3.94,4.19);
  }
  for(let x of [-41.62,-28.49,-19.49,-11.11,11.33,18.76,27.53,38.39]){
    const z=4.62;
    box('#9b927c',x,.084,z,1.446,.155,1.496);
    box(soil,x,.164,z,1.269,.086,1.332);
    tree(x,z,10.84+rand()*3.81,3.651+rand()*.463);
    barrier(x,z,1.47,1.52)
  }
  batch();
  // Nhân vật không nhận diện, màu áo và xe chỉ minh họa sinh hoạt thường ngày.
  function person(x,z,r,h){
    const shirt=one(['#4b89a2','#e8e3db','#af827e','#b8c8d9','#8e9981','#e8e5de']),pants=one(['#505567','#343e4e','#6b6059']),skin=one(['#b98767','#d7a58d','#d7a581']);
    frame(x,z,r,()=>{
      for(let s of [-1,1]){
        box(pants,s*.091,h*.244,-s*.047,.133,h*.436,.164,s*-.141);
        box(charcoal,s*.091,.069,s*.101,.14,.139,.244);
        box(shirt,s*.205,h*.687,0,.13,h*.162,.196,0,0,s*.17);
        link(skin,V(s*.222,h*.636,0),V(s*.247,h*.46,.042),.055);
      }
      box(shirt,0,.596*h,0,.372,.343*h,.248);
      box(one([navy,wood,ink]),0,h*.63,-.181,.357,h*.287,.217);
      cy(skin,0,h*.771,0,.086,.177);
      ell(skin,0,h*.88,0,.133,.182,.144);
      ell('#3e3431',0,h*.943,-.041,.146,.138,.15);
      shade(0,0,1.445,.964,.084)
    });
  }
  for(let [x,z,r] of [[-6.65,2.84,.43],[-5.65,3.91,-2.84],[7.19,1.64,.08],[2.84,-4.2,-3.14],[3.54,-5.57,-2.43],[-5.14,-9.67,1.93],[-4.23,-9.96,-2.083],[5.21,-15.1,-1.23],[4.27,-15.18,1.29],[2.51,-27.33,.06],[-4.74,-35.8,1.51],[4.433,-39.1,-1.89],[3.14,-38.96,1.71],[2.51,-52.1,1.32],[3.46,-51.98,-1.01],[-.51,-58.72,-3.06],[-4.41,-64.44,1.61],[-3.61,-64.89,-1.48],[1.2,-74.01,-.11],[-.332,-74.42,.19]]){
    person(x,z,r,1.55+rand()*.252);barrier(x,z,.443,.43)
  }
  batch();
  const traffic=[];
  for(let k=0;k<8;k++){
    const body=one(['#b54b49','#e6e6da','#63777b','#334b59','#984e46','#aba99a']);
    let g=new T.Group();
    for(let s of [-1,1]){
      put(cylinder,charcoal,s*.58,.162,0,.241,.139,.241,pi/2);
      put(cylinder,steel,s*.58,.164,0,.139,.143,.139,pi/2)
    }
    box(body,-.11,.426,0,1.161,.256,.346);
    box(charcoal,-.26,.622,0,.797,.172,.389);
    box(body,.494,.632,0,.174,.659,.411,0,0,.24);
    ell(cream,.631,.913,0,.09,.086,.143);
    box(one([ink,steel,white,ochre]),-.108,.975,0,.337,.551,.417,0,0,-.137);
    ell('#d4a17f',-.03,1.357,0,.155,.185,.14);
    ell(body,-.059,1.434,0,.179,.146,.163);
    for(let s of [-1,1])link(ash,V(-.05,1.13,s*.194),V(.374,.903,s*.242),.062);
    batch(g);g.rotation.y=k%2?pi:0;world.add(g);traffic.push(g)
  }
  function animate(t){
    for(let i=0;i<fp.count;i++){
      const x=fc[3*i],u=(x+1.2925)/2.585;
      fp.setXYZ(i,x,fc[3*i+1]+u*.079*sin(u*6.7-2.63*t)-.123*u,u*.291*sin(u*8.63-3.16*t+fc[3*i+1]*.43))
    }
    fp.needsUpdate=true;
    traffic.forEach((g,i)=>{
      const s=i%2?-1:1;
      g.position.set(s*(((i*19.721+t*(7.87+.33*i)+5.4)%91)-45.5),-.083,i%2?8.83+i*.49:20.71+i*.42)
    })
  }
  animate(0);
  const shots=[],spots=[];
  function shot(time,position,target,title,caption,cut=false){shots.push({time,position,target,title,caption,cut})}
  function spot(position,target,title,caption){spots.push({position,target,title,caption})}
  shot(0,[-3.5,3.26,20.12],[0,4.42,0],'227 Nguyễn Văn Cừ','Cơ sở 1 của Trường Đại học Khoa học tự nhiên, ĐHQG-HCM, tại phường Chợ Quán.');
  shot(4.1,[3.65,2.02,12.66],[0,4.14,0],'Biển chữ xanh trên cổng chính','Hai trụ đá lớn đánh dấu lối vào từ đường Nguyễn Văn Cừ.');
  shot(8.2,[1.1,1.73,6.38],[0,3.94,-.58],'Qua vỉa hè','Phía sau hàng rào là lối vào khu giảng đường. Cổng bãi xe nằm xa hơn về bên phải.');
  shot(11.3,[-.4,1.75,-3.68],[.22,3.67,-17.81],'Từ cổng vào sân','Dãy I nằm bên trái. Phía sau hàng cây bên phải là khu giảng đường 1.');
  shot(15.9,[-1.68,2.24,-19.66],[.07,3.15,-45.38],'Dưới tán cây','Đường chính đi thẳng đến khoảng sân có cột cờ giữa hai dãy nhà.');
  shot(20.2,[-2.77,3.46,-32.38],[0,6.97,-48.68],'Cột cờ trước sân','Nhìn từ cổng vào, B ở bên trái, A ở bên phải. Cả hai dãy chạy dọc theo sân.');
  shot(24.2,[-3.35,1.76,-47.84],[.04,3.86,-60.61],'Sân trường ở Nguyễn Văn Cừ','Cơ sở rộng khoảng 1,1 ha, phục vụ học viên cao học và sinh viên một số chương trình cử nhân.');
  shot(28,[-2.14,4.89,-61.23],[3.08,4.59,-72.66],'Phía cuối sân','Dãy F nằm ngang phía sau A và B. Phối cảnh chỉ thể hiện bên ngoài các dãy nhà.');
  shot(31.4,[.16,18.72,-68.44],[.15,3.61,-44.59],'Nhìn ngược về phía đường','Từ phía dãy F nhìn về cổng, A đổi sang bên trái khung hình, B sang bên phải.',true);
  shot(35.7,[1.7,32.31,-76.82],[.1,.3,-39.73],'Trục sân và cổng chính','Các khối nhà xa và cây xanh là mốc định hướng ước lệ theo sơ đồ cơ sở 1.');
  spot([.24,1.692,5.38],[0,5.19,.21],'Cổng số 227','Ngước lên để đọc tên trường. Đây là cơ sở Nguyễn Văn Cừ, không phải cơ sở ở khu đô thị ĐHQG-HCM.');
  spot([-.92,1.717,-14.31],[.34,3.21,-29.36],'Lối vào sân','Xoay sang trái để nhìn nhà I, hoặc đi thẳng theo hàng cây tới cột cờ.');
  spot([-3.03,1.702,-48.23],[1.28,3.58,-64.14],'Giữa dãy B và dãy A','Đi dọc sân để quan sát hành lang và dãy F phía cuối. Không dựng phòng bên trong.');
  function allow(x,z){
    if(z>5.54||z< -77.7||Math.abs(x)>17.83)return false;
    if(z<.88&&z>-.87&&Math.abs(x)>4.48)return false;
    if(z<=-.87&&Math.abs(x)>(z< -39.2?6.49:6.09))return false;
    return !avoid.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d);
  }
  return {id:'hcmus',title:'Đại học Khoa học tự nhiên',subtitle:'227 Nguyễn Văn Cừ · cổng chính và sân trường',scene,shots,spots,spawn:spots[0],bounds:{min:[-17.84,-77.8],max:[17.84,5.56]},animate,allow,
    note:'Bố cục theo sơ đồ cơ sở 1 năm 2024, cổng theo ảnh báo chí. Màu sắc, tỷ lệ, chiều cao, cây, người, xe và nhịp hành lang là diễn họa ước lệ. Các dãy A, B, F và I chỉ mô phỏng hình khối ngoài. Không dựng phòng, không thể hiện quyền ra vào và không dùng để chỉ đường.',
    source:[
      {title:'Khoa Địa chất HCMUS · sơ đồ cơ sở 1, Nguyễn Văn Cừ',url:'https://geology.hcmus.edu.vn/wp-content/uploads/2024/04/CS1-NVC.jpg'},
      {title:'Thanh Niên · ảnh cổng trường trong kỳ thi 30/3/2025',url:'https://thanhnien.vn/thi-danh-gia-nang-luc-nhieu-thi-sinh-toi-tre-quen-mang-giay-to-dung-cu-185250330101000474.htm'},
      {title:'Thanh Niên · vỉa hè và hàng rào, tháng 3/2022',url:'https://thanhnien.vn/cho-cung-doi-chu-truoc-cong-truong-thi-danh-gia-nang-luc-tp-hcm-1851442710.htm'},
      {title:'HCMUS · địa chỉ, diện tích và chương trình đào tạo tại từng cơ sở',url:'https://tuyensinh.hcmus.edu.vn/cau-hoi-thuong-gap/'},
      {title:'Khoa Công nghệ thông tin · cơ sở vật chất',url:'https://www.fit.hcmus.edu.vn/fit30/vi/facilities.html'},
      {title:'Mực Tím · dãy nhà vàng, đèn sân và chậu cây',url:'https://muctim.tuoitre.vn/diem-chuan-truong-dai-hoc-khoa-hoc-tu-nhien-tphcm-co-nganh-tang-66-diem-10124081719493754.htm'},
      {title:'Sforum · ảnh tham chiếu màu sân trường, hàng cây và dãy hành lang',url:'https://cellphones.com.vn/sforum/hoc-phi-hcmus'}
    ]};
}
