/**
 * L1-04. Dựng theo ảnh công khai 2024–2025, JICA hình 3.39 (bản vẽ trên) và 3.40.
 * +X dọc cầu cạn về phía Tân Cảng; -Z phía mặt hồ. Tất cả là tọa độ nội bộ,
 * không thay thế bản đồ hiện trạng. Không tải ảnh hoặc phông chữ bên ngoài.
 */
export function build({T}) {
  const scene=new T.Scene();
  scene.name='Metro 1 · Ga Công viên Văn Thánh';
  const V=(x,y,z)=>new T.Vector3(x,y,z), pi=Math.PI, TAU=2*pi, cos=Math.cos,sin=Math.sin;
  let seed=1804162024;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
  const one=a=>a[Math.floor(rand()*a.length)], jitter=n=>(rand()-.5)*n;
  
  scene.background=new T.Color('#b1cee0');scene.fog=new T.FogExp2('#c6d9df',.00393);
  const hemi=new T.HemisphereLight('#fff9f6','#a1a3ad',1.81);scene.add(hemi);
  const sun=new T.DirectionalLight('#ffeed4',2.06);sun.position.set(43,84,-25);scene.add(sun);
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
  const jet='#343c47',onyx='#323339',tile='#bec1bd',pearl='#e8edeb',navy='#12366f',yellow='#f2ca3c',blue='#0189c1',bronze='#846c5b',charcoal='#36393b',ash='#aaacac',wood='#735545';
  const ground=tex(256,256,54,20,mottle('#686b6b',['#c6c4b7','#313745','#414545'],10677,2.31,1.37));
  const granite=tex(256,256,11,3,mottle('#adaea8',['#ece6d7','#575b58','#f4eee0'],2929,2.51,1.31));
  const concrete=tex(192,256,1,1,(c,w,h)=>{
    mottle('#a6a59b',['#555d5d','#797d7a','#9b9d96','#dedaca'],4800,2.45,2.97)(c,w,h);
    c.strokeStyle='#666b62';c.lineWidth=1.1;c.globalAlpha=.23;
    for(let i=0;i<3;i++)for(let j=0;j<2;j++)c.strokeRect(64*i,128*j,64,128);
    c.globalAlpha=.095;c.fillStyle='#4b453e';for(let i=0;i<26;i++)c.fillRect(rand()*w,0,.7+rand()*1.13,rand()*h)
  });
  const paving=tex(256,256,45,2,(c,w,h)=>{
    mottle('#c0c2bf',['#747578','#e3e2ce','#fffcea'],6207,1.62,1.4)(c,w,h);
    c.strokeStyle='#828586';c.globalAlpha=.69;c.lineWidth=1.17;
    for(let i=0;i<5;i++)for(let j=0;j<5;j++)c.strokeRect(w*i/5,h*j/5,w/5,h/5)
  });
  const tactile=tex(256,64,110,1,(c,w,h)=>{
    c.fillStyle='#dfb248';c.fillRect(0,0,w,h);
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      c.fillStyle='#b78b32';c.fillRect(64*i+4,j*16+4,56,9);
      c.fillStyle='#f6cd52';c.fillRect(64*i+3,j*16+2,56,8)
    }
    c.fillStyle='#be9833';for(let i=0;i<4;i++)c.fillRect(64*i,0,2,64)
  },true);
  const metalSheet=tex(512,64,1,1,(c,w,h)=>{
    c.fillStyle='#c1cdd0';c.fillRect(0,0,w,h);
    for(let i=0;i<45;i++){
      c.fillStyle='#899da3';c.fillRect(i*w/45,0,2.52,h);
      c.fillStyle='#e1e4df';c.fillRect(i*w/45+2.56,0,1.33,h)
    }
  });
  const glassScreen=new T.MeshLambertMaterial({color:0x739aad,transparent:true,opacity:.27,depthWrite:false});
  const far=office(5,14,'#cbc8c0','#91a1a3','#697b86','#b8c2c4');
  const sign=tex(1550,256,1,1,(c,w,h)=>{
    c.fillStyle='#152e66';c.fillRect(0,0,w,h);
    c.lineWidth=5;c.strokeStyle='#394363';c.strokeRect(4,4,w-8,h-8);
    c.fillStyle='#edf2f4';c.textAlign='center';c.textBaseline='middle';c.font='bold 96px Arial, sans-serif';
    c.fillText('Công Viên Văn Thánh',w*.515,87,w-229);
    c.font='bold 55px Arial, sans-serif';c.fillText('Van Thanh Park',w*.515,180,w-320);
    c.fillStyle='#edf2f4';c.fillRect(36,36,73,73);c.fillStyle='#234789';c.font='bold 58px Arial';c.fillText('M',72,76);
  },true);
  // Dải nhà dân và hồ là các mốc định hướng, không mô phỏng lại khu du lịch.
  box('#729155',0,-.68,0,670,.747,592);
  box(ground,4,-.157,.41,515,.24,37.72);
  box('#938d84',-56,-.061,0,250,.14,21.57);
  box('#989a95',89,-.083,0,67,.125,14.28);
  box('#aeaba5',-3,-.056,19.51,483,.159,3.77);
  box('#b4b0a6',-22,-.059,-18.766,368,.124,2.38);
  for(let s of [-1,1]){
    box('#d1cfc2',55,.022,17.576*s,337,.212,.284);
    box('#efeee1',63,-.015,s*17.24,271,.025,.128);
  }
  const water=new T.MeshPhongMaterial({color:0x5b9296,specular:0xa6c0bf,shininess:62});
  put(disk,water,87,-.167,-95,170,.121,72);
  for(let i=0;i<242;i++){
    const x=87+jitter(284),z=-95+jitter(130);
    if(((x-87)/170)**2+((z+95)/72)**2>.98)continue;
    box(one(['#87a9a3','#94b5b3','#708f8d']),x,-.096,z,.52+rand()*2.89,.014,.036+rand()*.059,0,jitter(.147))
  }
  function tree(x,z,h,w){
    const bark='#715744';
    cy(bark,x,h*.245,z,h*.024,h*.51);
    for(let k=0;k<5;k++){
      const q=k*TAU/5+jitter(.231),xx=x+w*.609*cos(q),zz=z+w*.61*sin(q);
      link(bark,V(x,h*(.268+.033*k),z),V(xx,h*.636,zz),h*.0137);
      put(ball,one(['#467039','#4a7846','#628449','#436a3f','#778d40']),xx,h*(.64+.11*rand()),zz,w*.689,h*.225,w*.73,.21,q,.042);
    }
    put(ball,one(['#648d40','#59914c','#607e3d']),x,h*.842,z,w*.767,h*.188,w*.866);
    shade(x-1.441,z+1.33,3.39*w,3.27*w,.037)
  }
  for(let i=-15;i<=11;i++){
    let x=i*12.36;
    tree(x+jitter(2.77),-21.5+jitter(1.61),6.3+rand()*4.25,2.88+rand()*1.45);
    if(i<0)tree(x-7,-28.94-jitter(4.19),9.76+rand()*5.12,3.64+rand()*1.33);
  }
  for(let i=-19;i<21;i++){
    const x=i*7.08,w=6.736,h=one([5.62,7.38,9.64,11.89,13.2]),z=27.25+rand()*2.19;
    if(x>70&&x<83)continue;
    let dark=one(['#5a7979','#596b74','#5f7b8c']),wall=one(['#dbc595','#d4d2c6','#b5bfbb','#cbd0c5','#cbc6b4','#aebcc5']);
    box(wall,x,h*.5,z,w,h,11.31);
    box(one(['#a4735d','#bec1b2','#579299']),x,h+.123,z,w+.19,.25,11.52);
    box(dark,x,1.46,z-5.76,5.83,2.89,.251);
    box(one(['#526f73','#a9785c','#887055']),x,2.92,z-6.35,w-.094,.118,1.81,-.16);
    for(let j=0;j<Math.floor((h-.407)/3)-1;j++){
      const y=4.37+j*3;
      box(dark,x,y,z-5.706,5.41,1.831,.171);
      for(let k=-2;k<3;k++)box(wall,x+1.071*k,y,z-5.81,.073,1.85,.087);
      box('#c7c3b7',x,y-.874,z-6.17,6.46,.189,1.13);
      box(steel,x,y-.093,z-6.631,6.39,.083,.119);
      for(let k=-3;k<=3;k++)box(steel,x+k*1.014,y-.492,z-6.634,.051,.786,.052)
    }
    if(i%2)tree(x,19.64,5.59+rand()*4.28,2.61+rand()*.83)
  }
  for(let i=-10;i<=9;i++)for(let s of [-1,1]){
    const h=13.562+rand()*42.37,z=s<0?-186+rand()*11:73+rand()*23,x=i*19.66+rand()*5.21;
    box(far,x,h*.5,z,17,h,16);
    box('#b3b6b2',x,h+.216,z,18,.466,17)
  }
  // Khối nhà cong xa phía hồ, chỉ làm nền theo ảnh chụp từ phía trước ga.
  for(let i=0;i<2;i++){
    let x=-112-15*i,z=-49+i*2;
    for(let j=0;j<19-i;j++){
      put(disk,'#66889c',x,1.44+2.175*j,z,9.32,2.181,7.19);
      put(disk,'#ced9d9',x,2.374+2.175*j,z,9.62,.515,7.65);
    }
  }
  // Khu phố phía nam: khối nhà, ban công, sân thượng và cây đan xen.
  for(let i=-18;i<19;i++)for(let j=0;j<3;j++){
    if(i===10||i===11)continue;
    const x=i*7.39+jitter(.607),z=40.9+j*11.875+jitter(.442),h=6.67+rand()*13.9;
    box(one(['#ded7c7','#cabda8','#b2c1c4','#c4c7b5','#bab2a6']),x,h*.5,z,6.884,h,10.332);
    box(one(['#b4866e','#b4bcb3','#5e878e','#92a7bc']),x,h+.103,z,7.031,.213,10.617);
    box('#879490',x+.53,h+.583,z-2.66,3.467,.785,3.39);
    if(i%3===0)cy('#9bafad',x+.84,h+1.486,z-1.869,.699,1.489);
    for(let u=0;u<(h-1.416)/3.53;u++){
      box('#819597',x,2.003+3.53*u,z-5.229,5.29,1.241,.123);
      box('#c0bba6',x,1.315+3.53*u,z-5.296,5.89,.16,.309)
    }
  }
  const crown=new T.IcosahedronGeometry(1,0),hut=new T.ConeGeometry(6.811,3.14,4);
  function grove(x,z,r){
    if(z>-30&&z<27){if(z>0)z=31;else z=-30-rand()*3.32;}
    if(z>-39&&z<0)r=Math.min(r,3.315);
    for(let j=0;j<3;j++){
      const w=r*(.9+rand()*.4);
      put(crown,one(['#3a6956','#4e8358','#749246','#5b8241','#547a53']),x+jitter(r),w*(.632+j*.326),z+jitter(.88*r),w*1.139,w*.858,w,.27,rand()*6.28,.218)
    }
  }
  for(let i=0;i<=82;i++){
    const a=i*TAU/83;
    grove(87+171*cos(a),-95+74*sin(a),3.1+rand()*3.7);
    if(i%2)grove(87+187*cos(a),-95+86*sin(a),4.514+rand()*4.461)
  }
  for(let i=0;i<170;i++){
    let x=-211+rand()*239,z=-33-rand()*141;
    if(((x-87)/169)**2+((z+95)/71)**2<1)continue;
    grove(x,z,3.418+rand()*4.113);
    if(i%11===0){
      box('#967657',x,2.476,z,7.84,4.927,7.761);
      put(hut,one(['#a0694a','#91624c','#9c7044']),x,6.318,z,1,1,1,0,pi/4)
    }
  }
  for(let i=0;i<64;i++)grove(-180+i*5.691,33.66+jitter(3.16),3.377+rand()*2.682);

  batch();
  // Mặt cắt ba tầng: nền chờ, tầng trung chuyển, hai ke trên cao.
  const half=66.31,deck=12.13,concourse=5.733,rx=2.213;
  box('#a3a5a0',0,10.44,0,461,.976,9.36);
  box('#8c938f',0,9.74,0,462,.527,5.566);
  for(let s of [-1,1]) {
    box('#979e9f',0,10.661,s*4.637,461,1.336,.264);
    for(let k of [-1,1]){
      const u=s*rx+.72*k;
      box('#594f46',0,11.051,u,459,.146,.104);
      box('#a8a29e',0,11.133,u,459,.049,.108);
    }
    for(let i=-171;i<=171;i++){
      const x=1.169*i;
      box('#7b776d',x,10.977,s*rx,.266,.123,2.191)
    }
  }
  const flare=new T.CylinderGeometry(2.792,1.221,1.27,24);
  for(let side of [-1,1])for(let j=0;j<5;j++){
    const x=side*(78.18+j*28.96);
    cy(concrete,x,4.155,0,1.242,8.353,disk);
    put(flare,concrete,x,7.991,0,.664,1,1.56);
    box(concrete,x,9.013,0,3.21,.833,9.34);
    for(let s of [-1,1])box('#777d78',x,9.478,s*2.21,1.792,.154,2.346);
    shade(x,0,5.46,8.273,.038)
  }
  for(let i=-6;i<=6;i++){
    const x=i*10.728;
    if(i!==5)box('#919793',x,4.958,0,1.42,.973,20.232);
    else {
      box('#919793',x,4.958,5.931,1.42,.973,8.36);
      box('#919793',x,4.958,-7.544,1.42,.973,5.13);
    }
    box('#8a9393',x,10.665,0,1.459,1.202,20.815);
    for(let s of [-1,1]){
      const z=s*4.883;
      box('#828a85',x,7.98,z,1.154,5.33,1.379);
      box(i>3?'#363c47':'#c2bfaf',x,2.398,z,1.248,4.803,1.423);
      box('#8f9394',x,.291,z,1.392,.575,1.538);
      for(let k=0;k<4;k++)box(i>3?'#30353c':'#a5a69a',x,1.111+k*1.095,z,1.26,.029,1.45);
      shade(x,z,4.3,4.317,.051);
    }
  }
  // Tránh để sàn trung chuyển cắt ngang thang.
  box(granite,(-half+51.41)*.5,5.369,0,half+51.41,.733,20.128);
  box(granite,(half+62.981)*.5,5.369,0,half-62.981,.733,20.128);
  box(granite,57.191,5.369,5.887,11.585,.733,8.354);
  box(granite,57.191,5.369,-7.507,11.585,.733,5.114);
  box('#adb2af',51.229,6.045,-1.49,.261,.638,6.75);
  box('#757b76',50.87,7.701,-1.51,.097,3.878,6.781);
  box('#9c9b90',-14,2.51,0,72,5.06,5.18);
  box('#829098',-8,7.625,0,78,3.92,5.261);
  for(let s of [-1,1]){
    box('#afb5ad',0,6.29,9.92*s,half*2,1.254,.281);
    box('#728383',0,8.74,9.72*s,half*2,3.061,.133);
    box('#a1aca8',0,11.478,s*7.112,half*2,1.081,6.611);
    box(paving,0,deck-.1,s*7.015,half*2,.202,6.29);
    for(let t=0;t<8;t++)box('#c8d0cc',0,7.164+t*.393,10.177*s,half*2,.142,.747,.24*s);
    for(let i=-13;i<=13;i++){
      const x=i*5.061;
      box('#a7b6b5',x,8.579,9.92*s,.233,5.875,.424);
      box('#acb3b1',x,13.254,10.155*s,.139,2.227,.126)
    }
    box('#a9afb4',0,12.645,s*10.121,half*2,1.074,.175);
    for(let j=0;j<5;j++)box('#b6c2c5',0,13.472+j*.436,s*10.241,half*2,.112,.464,.239*s);
  }
  for(let side of [-1,1]){
    box(concrete,side*(half-.105),6.226,0,.325,1.074,20.426);
    for(let s of [-1,1]){
      box('#a09f96',side*(half-.281),8.672,s*9.947,.418,4.316,.448);
      box(concrete,side*(half-.534),10.709,s*7.542,1.113,.894,5.616);
      for(let j=0;j<11;j++)box('#7b8484',side*(half-.37),12.669,s*(4.531+j*.556),.064,1.102,.062);
      for(let y of [12.241,12.56,12.923,13.225])box('#8e9da3',side*(half-.37),y,s*7.338,.053,.052,5.792)
    }
  }
  // Biển tên ở mặt ga, theo ảnh ngày 27/12/2024.
  const staX=half+.146;
  box('#343b49',staX,5.834,-.164,.176,.958,5.904);
  put(quad,sign,staX+.102,5.844,-.164,5.822,.91,1,0,pi/2);
  for(let i=0;i<7;i++){
    let x=34+i*4.61;
    for(let z of [-7.75,-5.799,-3.918,-2.121,0,1.95,3.855,5.792,7.721]){
      cy('#767d79',x,9.449,z,.144,.071);
      cy('!#fff2cf',x,9.398,z,.106,.042);
    }
  }
  box('#cac9bf',50.591,9.799,0,29.114,.596,17.76);
  box('#b8b7b2',65.38,.068,-1.611,8.22,.158,15.992);
  for(let j=0;j<3;j++)box('#8f9391',66.319+j*.224,.089-j*.037,-2.172,.248,.149-j*.069,10.72);
  for(let x of [63.152,65.311])for(let z of [-4.19,1.682])shade(x,z,3.1,2.991,.177);
  box('#b2b0a3',34.2,.063,-8.404,69.92,.166,3.598);
  for(let s of [-1,1]){
    box('#999f98',64.798,.099,s*6.624,7.93,.178,.282);
    box(steel,63.226,2.273,-8.953+s*.78,.282,4.548,.951)
  }
  box('#566874',63.061,2.287,-8.961,.361,4.58,1.611);
  box('#92a6a8',63.386,1.37,-8.961,.336,2.499,1.556);
  box('#516774',63.616,1.37,-8.961,.021,2.541,.048);
  const steps=34;
  // Thang bộ nhìn từ ngoài, không cho đi xuyên vào sảnh.
  const lowerX=62.569,highX=51.393,lowerY=.158,highY=.158+steps*.164;
  // Bản nghiêng liên tục gác lên bệ trệt và sàn trung chuyển, không để hở dưới bản bậc.
  box('#777f81',(lowerX+highX)/2,(lowerY+highY)/2-.219,-1.631,Math.hypot(lowerX-highX,highY-lowerY)+.18,.422,6.46,0,0,-Math.atan2(highY-lowerY,lowerX-highX));
  box('#a1a6a1',62.747,.077,-1.631,.714,.158,6.49);
  box('#848d8c',51.302,highY-.28,-1.631,.668,.561,6.49);
  for(let j=0;j<steps;j++){
    const x=62.396-j*.326,y=.158+(j+1)*.164;
    box('#909697',x,y-.075,-1.631,.343,.162,6.492);
    box('#adb6b3',x+.164,y+.004,-1.631,.041,.026,6.446);
  }
  for(let z of [-4.771,-2.718,-.55,1.494]){
    for(let y of [.711,1.171])link(steel,V(62.994,y,z),V(51.306,y+5.714,z),.045);
    for(let j=0;j<9;j++)cy('#758381',62.726-1.376*j,.763+j*.686,z,.037,1.026)
  }
  for(let z of [-9.174,-4.42,3.12,8.384]){
    for(let x=25.115;x<63.34;x+=3.983)box('!#fff7cf',x,4.884,z,.58,.033,.225)
  }
  // Lối xe đi dưới cầu cạn, không có cầu vượt qua xa lộ tại vị trí này.
  for(let s of [-1,1]){
    link('#657477',V(79.373,.1,0),V(79.373,5.43,0),.049);
    link('#657477',V(79.373,5.43,0),V(79.369,6.31,1.33*s),.047);
    box('#676e6e',79.361,6.37,1.408*s,.295,.107,.611,-.29*s);
    box('!#d4d1bc',79.361,6.307,1.426*s,.225,.03,.537,-.29*s);
    box(white,74.531,.006,1.869*s,7.493,.025,.118);
    box('#b2afa3',73.962,.091,1.805*s,8.434,.186,.179)
  }
  for(let j=0;j<21;j++){
    const a=j*pi/21,b=(j+1)*pi/21;
    link('#efeada',V(78.284+1.848*sin(a),.046,1.869*cos(a)),V(78.284+1.848*sin(b),.046,1.869*cos(b)),.062)
  }
  // Vạch và bó bồn theo đường cong quanh trụ trong ảnh lối vào.
  const guide=[[81.2,1.73],[79.978,-3.911],[79.267,-6.224],[78.75,-7.392],[78,-8.664],[77.176,-9.508],[75.85,-10.257],[74.26,-10.583],[70,-10.667],[62.317,-10.709],[22.33,-10.75]];
  for(let i=1;i<guide.length;i++)link('#efeae0',V(guide[i-1][0],.023,guide[i-1][1]),V(guide[i][0],.023,guide[i][1]),.068);
  for(let x=14;x<=64;x+=2.961){
    box('#83867f',x,.166,-10.132,.025,.018,3.4);
    box('#8d9190',x,.048,-11.013,1.142,.076,.316);
    for(let i=-4;i<=4;i++)box('#626665',x+i*.117,.093,-11.012,.042,.019,.282)
  }
  for(let i=0;i<23;i++){
    let x=34.17+i*2.341,z=-17.582;
    box('#9ba7a1',x,.436,z,.064,.929,.078);
    box('#6f7776',x+1.17,.868,z,2.353,.064,.089);
    box('#84918e',x+1.17,.456,z,2.35,.052,.063)
  }
  for(let i=0;i<45;i++){
    let x=-60+i*3.38;
    put(ball,one(['#527947','#739945','#558054','#7d9a55']),x,.731,-19.715,2.389,1.018,.811,.22,.191,.317)
  }
  shade(41.88,1.91,139,30.175,.047);
  shade(86.11,-.42,83.72,16.79,.051);
  batch();
  // Bốn dải lấy sáng cắt ngang vỏ mái bạc. Giữa hai vạt có một dải tối dọc sống mái.
  function arch(z){return 20.822-.02191*z*z}
  const strips=[[-66.51,-53.25],[-53.25,-46.51],[-46.51,-19.82],[-19.82,-13.13],[-13.13,13.13],[13.13,19.82],[19.82,46.51],[46.51,53.25],[53.25,66.51]];
  for(let i=0;i<strips.length;i++){
    const [a,b]=strips[i];
    for(let j=-10;j<10;j++){
      const z1=1.104*j,z2=z1+1.104,h1=arch(z1),h2=arch(z2),r=-Math.atan2(h2-h1,z2-z1);
      const c=i%2?'#a9d8de':metalSheet;
      box(c,(a+b)/2,(h1+h2)*.5,(z1+z2)*.5,b-a+.025,.151,Math.hypot(z2-z1,h2-h1)+.014,r);
    }
  }
  box('#496978',0,20.949,0,133.16,.164,.689);
  for(let side of [-1,1]){
    box('#a5b0b5',0,18.168,side*11.013,133.74,.493,.191);
    for(let j=0;j<11;j++){
      const z=side*(j+.31);
      box('#c0c8c9',0,arch(z)-.194,z,133.51,.178,.091)
    }
  }
  for(let i=-10;i<=10;i++){
    const x=i*6.583;
    for(let j=-6;j<6;j++){
      const z1=j*1.821,z2=(j+1)*1.821,h1=arch(z1)-.39,h2=arch(z2)-.39;
      box('#b4c1c6',x,.5*(h1+h2),.5*(z1+z2),.228,.323,Math.hypot(z2-z1,h2-h1)+.017,-Math.atan2(h2-h1,z2-z1));
    }
    for(let s of [-1,1]){
      box('#acb8b9',x,17.404,s*5.088,.158,.188,10.336);
      link('#8b989c',V(x,17.405,s*4.9),V(x,19.983,s*3.28),.074);
      box('#8b979c',x,16.811,s*rx,.099,1.262,.087);
      if(i%2===0){
        cy('#c6cbcd',x,15.49,8.77*s,.192,6.73);
        cy('#a8b1b4',x,12.541,8.77*s,.295,.845);
        link('#c5cbcb',V(x,16.37,8.77*s),V(x,19.656,4.847*s),.162);
        link('#b0b8ba',V(x,16.37,8.77*s),V(x,17.966,10.863*s),.121);
        link('#abb7b8',V(x,17.23,8.77*s),V(x,18.564,8.77*s),.181);
      }
    }
  }
  for(let s of [-1,1]){
    const z=s*rx;
    box('#776d60',0,16.184,z,455,.043,.047);
    for(let j=0;j<3;j++){
      box('#adb6b9',0,16.99,s*(5.93+j*1.79),131.49,.072,.174);
      for(let i=-12;i<=12;i++){
        const x=5.24*i;
        box('#758889',x,16.915,s*(5.93+j*1.79),2.877,.104,.204);
        box('!#fff9e4',x,16.855,s*(5.93+j*1.79),2.727,.061,.12);
      }
    }
    box('#d8d6c6',0,deck+.004,4.117*s,130.74,.033,.462);
    box('#ddd08a',0,deck+.032,4.389*s,131.2,.025,.089);
    box(tactile,0,deck+.021,4.731*s,131.23,.042,.311);
    box('#d0a640',0,deck+.03,4.933*s,131.3,.025,.054);
    for(let i=-12;i<=12;i++){
      let x=i*5;
      // Chừa khoảng trống tại các cặp cửa tàu.
      for(let y of [.23,.57,.89,1.154])box('#8b999d',x,deck+y,s*4.054,3.269,y>1?.089:.047,y>1?.092:.063);
      for(let q of [-1,0,1])box('#758187',x+1.576*q,deck+.573,s*4.054,.072,1.164,.079);
      box(glassScreen,x,deck+.601,4.054*s,3.165,.992,.032);
      for(let q of [-1,1]){
        let xx=x+q*1.637;
        box('#b5aa89',xx,deck+.616,4.049*s,.119,1.175,.149);
        for(let n=0;n<6;n++)box(n%2?'#363437':'#fcc44c',xx,deck+.683+n*.082,4.045*s,.129,.079,.16)
      }
      if(i===-12||i===12)continue;
      box('#e1c151',x+2.481,deck+.018,s*4.153,1.424,.028,.146);
      for(let k=0;k<4;k++)box('#d5b541',x+1.851+k*.385,deck+.038,4.116*s,.123,.045,.083);
    }
    for(let j=-4;j<=4;j++){
      let x=13.167*j+3.297;
      if(j%2!==0)continue;
      box('#596975',x,14.101,s*9.385,5.67,.984,.128);
      put(quad,sign,x,14.11,s*9.306,5.49,.899,1,0,s===1?pi:0);
      for(let u of [-1,1])box('#78868e',x+u*2.56,13.33,s*9.38,.089,2.438,.097);
    }
    for(let x of [-50,-39,-21,-6,9,22,40,54]){
      for(let q of [-1,0,1]){
        let xx=x+q*.572;
        box('#9caab1',xx,12.604,s*8.064,.528,.099,.522);
        box('#9eaeb3',xx,12.844,s*8.324,.541,.509,.079,.177*s);
      }
      for(let q of [-1,1])box(steel,x+q*.592,12.344,s*8.11,.092,.418,.36)
    }
    for(let i=-8;i<=8;i++)shade(i*8.04,9.129*s,5.31,4.228,deck+.065);
    for(let x of [-63,63]){
      for(let k=0;k<3;k++)box('#8b9495',x,deck+.21+k*.481,s*7.012,.062,.064,6.058);
      for(let u=0;u<=6;u++)box('#6d7980',x,deck+.616,s*(4.026+u*.991),.091,1.295,.083);
    }
  }
  // Mỗi dải kính nằm cạnh một nhịp tối hơn trên nền mái sáng.
  for(let x of [-49.88,-16.475,16.475,49.88])for(let s of [-1,1])box('#c9d3d0',x,deck+.013,7.141*s,3.603,.021,4.018);
  for(let side of [-1,1])for(let x of [86.31,113.07,142.55,169.88,198.64]){
    cy('#8c9b9e',side*x,14.374,side*4.111,.122,6.623);
    box('#7e9097',side*x,16.23,side*1.843,.146,.146,5.423)
  }
  batch();
  function person(x,y,z,r,h){
    const shirt=one(['#40708d','#e6e0d6','#c98478','#7f878a','#929565','#d7dcc8']),pants=one(['#505567','#343e4e','#6b6059']),skin=one(['#b98767','#d7a58d','#d7a581']);
    frame(x,z,r,()=>{
      for(let s of [-1,1]){
        box(pants,s*.091,y+h*.244,-s*.047,.133,h*.436,.164,s*-.141);
        box(charcoal,s*.091,y+.069,s*.101,.14,.139,.244);
        box(shirt,s*.205,y+h*.687,0,.13,h*.162,.196,0,0,s*.17);
        link(skin,V(s*.222,y+h*.636,0),V(s*.247,y+h*.46,.042),.055);
      }
      box(shirt,0,y+.596*h,0,.372,.343*h,.248);
      if(rand()>.43)box(one([navy,wood,ink]),0,y+h*.63,-.181,.357,h*.287,.217);
      cy(skin,0,y+h*.771,0,.086,.177);
      ell(skin,0,y+h*.88,0,.133,.182,.144);
      ell('#403832',0,y+h*.943,-.041,.146,.138,.15);
      shade(0,0,1.445,.964,y+.085)
    });
  }
  for(let s of [-1,1]){
    for(let i=-8;i<=8;i++)person(i*6.197+jitter(2.377),deck,s*(7.326+rand()*.288),s>0?pi+jitter(.75):jitter(.46),1.5+rand()*.282);
    for(let x of [-56.34,-24.24,-20.25,24.42,35.93,45.37])person(x,deck,s*5.393,s>0?pi:.062,1.52+rand()*.227)
  }
  for(let [x,z,r] of [[65.52,-3.31,1.41],[64.82,-4.1,-.76],[66.53,1.6,1.68],[61.03,-7.231,-.743],[44.15,-7.06,-2.2],[29.5,-7.02,.892],[68.78,-10.6,-.733],[58.91,5.22,.76]])person(x,.134,z,r,1.5+rand()*.246);
  function parked(x,z,r){
    frame(x,z,r,()=>{
      const body=one(['#b04640','#46596c','#57686c','#d2d8cf','#317790','#a67b5f']);
      for(let s of [-1,1]){
        put(cylinder,'#303436',.568*s,.225,0,.227,.128,.227,pi/2);
        put(cylinder,'#788481',.568*s,.225,0,.154,.136,.154,pi/2)
      }
      box(body,-.085,.439,0,1.043,.283,.359);
      box(charcoal,-.199,.638,0,.708,.115,.343);
      box(body,.456,.656,0,.168,.677,.381,0,0,.301);
      box('#636c6b',.479,.932,0,.118,.061,.604);
      box(white,.63,.87,0,.13,.11,.236);
      box('#b54437',-.654,.532,0,.045,.089,.244);
    })
  }
  for(let row of [6.26,-5.8]){
    for(let i=0;i<19;i++){if(rand()<.122)continue;parked(39.426-i*1.007,row+jitter(.177),row>0?pi/2:-pi/2)}
  }
  for(let x of [98.66,105.4,111.91]){
    for(let i=0;i<10;i++)parked(x+jitter(.187),i*.944-4.169,.273);
  }
  for(let s of [-1,1]){
    for(let i=0;i<=10;i++){
      const x=89.341+i*3.446;
      box('#b3bebc',x,1.663,s*5.264,.129,3.289,.153);
      box('#adb8b9',x,3.238,s*2.688,.089,.121,5.412,.076*s)
    }
    box('#91aaac',106.53,3.415,s*2.742,34.855,.133,5.652,.076*s);
    box('#606e6f',106.73,1.329,s*5.307,34.674,.103,.068);
    box('#758783',106.73,.744,s*5.292,34.674,.065,.056)
  }
  batch();
  // Tàu trắng, cửa kính tối, dải xanh, ca-bin xanh bo tròn. Ba toa dùng chung một transform.
  const train=new T.Group();world.add(train);
  const cabglass='#233844',band='#0094cc';
  const endBoard=tex(416,96,1,1,(c,w,h)=>{
    c.fillStyle='#212b2e';c.fillRect(0,0,w,h);c.fillStyle='#efba54';c.font='bold 62px monospace';c.textAlign='center';c.fillText('L1',208,70)
  },true);
  for(let j=-1;j<=1;j++){
    const x=20*j;
    box('#dbdedc',x,2.092,0,18.986,2.917,2.875);
    box('#cdd1cf',x,3.581,0,18.901,.227,2.599);
    box('#4f5b61',x,.532,0,18.85,.402,2.362);
    for(let u of [-1,1]){
      box('#b2bcba',x+u*5.211,3.78,0,4.179,.219,1.987);
      for(let v=0;v<8;v++)box('#879596',x+u*5.211+(v-3.5)*.361,3.898,0,.088,.021,1.497);
      for(let s of [-1,1]){
        box('#3b454d',x+u*6.167,.589,.91*s,2.978,.512,.344);
        for(let p of [-1,1]){
          put(cylinder,'#485052',x+u*6.167+p*.837,.321,.722*s,.322,.154,.322,pi/2);
          put(cylinder,'#7b8182',x+u*6.167+p*.837,.321,.722*s,.108,.194,.108,pi/2)
        }
      }
    }
    for(let s of [-1,1]){
      box(band,x,1.46,s*1.447,18.961,.254,.036);
      box(band,x,3.259,s*1.447,18.961,.323,.036);
      box('#768080',x,.838,s*1.386,18.961,.156,.148);
      box('#939998',x,.987,s*1.449,18.959,.049,.041);
      for(let i=-1;i<=1;i++){
        const xx=x+i*5;
        box('#303d42',xx,2.334,s*1.463,3.06,1.359,.089);
        for(let k of [-1,1]){
          box('#365a69',xx+k*.755,2.332,s*1.516,1.426,1.199,.04);
          box('#547180',xx+k*.755,2.741,s*1.54,1.414,.073,.017)
        }
      }
      for(let i=0;i<4;i++){
        const xx=x-7.5+5*i;
        box('#505662',xx,2.1,s*1.464,1.608,2.244,.089);
        for(let k of [-1,1]){
          const px=xx+k*.375;
          box('#cdd7d7',px,2.105,s*1.506,.697,2.14,.068);
          box('#303f47',px,2.397,s*1.546,.545,1.147,.044);
          box('#446875',px,2.397,s*1.574,.457,1.045,.022);
          box(band,px,1.455,s*1.556,.686,.237,.044)
        }
      }
    }
  }
  for(let s of [-1,1]){
    box('#48565d',s*10,2.151,0,.997,2.636,2.569);
    for(let i=0;i<6;i++)box('#323c3f',s*(9.56+.178*i),2.126,0,.084,2.715,2.593);
    const x=s*29.502;
    box(band,x,2.11,0,.755,2.946,2.855);
    ell(band,x+s*.237,2.079,0,.676,1.529,1.427);
    box(band,x+s*.573,1.938,0,.562,2.085,2.594);
    box(cabglass,x+s*.872,2.456,0,.226,1.731,2.311,0,0,s*.118);
    for(let u of [-1,1]){
      box('#1c3641',x+s*.965,2.369,u*.563,.081,1.355,1.083,0,0,s*.115);
      box('#314b57',x+s*1.012,2.396,u*.558,.071,1.279,1.031,0,0,s*.115);
      link('#142932',V(x+s*1.121,1.946,u*.148),V(x+s*.992,2.572,u*.877),.021);
      ell('#304c58',x+s*.899,1.543,u*.989,.189,.238,.251);
      ell('!#fffbce',x+s*1.017,1.574,u*1.033,.088,.106,.129);
      box('#2a3740',x-s*.777,2.378,u*1.47,.682,1.32,.06);
    }
    put(quad,endBoard,x+s*.988,3.123,0,1.128,.198,1,0,s*pi/2);
    box('#434c53',x+s*.721,.998,0,.353,.488,1.769);
    box('#63717a',x+s*1.047,.961,0,.621,.252,.583);
  }
  batch(train);
  const localTraffic=new T.Group();world.add(localTraffic);
  for(let i=0;i<3;i++){
    const x=-23*i-3.6,z=-13.45+.479*i;
    parked(x,z,pi);
    box(one([navy,orange,'#638e78']),x,.961,z,.351,.547,.416,0,0,.152);
    ell('#d6a188',x-.057,1.317,z,.155,.156,.133);
    ell(one(['#f1eade',navy,'#b94d43']),x-.078,1.409,z,.173,.15,.167);
    for(let k of [-1,1])link('#a87e69',V(x-.031,1.118,z+k*.174),V(x-.415,.94,z+k*.209),.046);
    shade(x,z,2.27,.951,.027)
  }
  batch(localTraffic);
  function animate(t){
    const u=t%47;
    const off=u<14?102.491+(14-u)*17.581:u<23.4?1.16*(23.4-u)**2:u<31?0:-.838*(u-31)**2;
    train.position.set(off,11.163,-rx);
    localTraffic.position.set(162-(t*7.37+19)%212,-.011,0);
  }
  animate(0);
  const shots=[],spots=[];
  function shot(time,position,target,title,caption,cut=false){shots.push({time,position,target,title,caption,cut})}
  function spot(position,target,title,caption){spots.push({position,target,title,caption})}
  shot(0,[91.912,4.21,-10.59],[63.38,7.15,-.22],'Ga Công viên Văn Thánh','Rời Ba Son theo hướng Suối Tiên, đây là ga trên cao đầu tiên của Metro số 1.');
  shot(3.25,[85.62,2.318,-4.975],[66.18,5.57,-.85],'Phía dưới cầu cạn','Nhà ga nằm giữa khu dân cư và phía nam công viên. Các xe ở đường nội bộ chỉ để minh họa.');
  shot(6.39,[77.46,1.791,-4.92],[65.98,4.57,-.691],'Biển tên song ngữ','Nhìn dưới dầm cầu cạn, biển xanh ghi Công Viên Văn Thánh và Van Thanh Park.');
  shot(9.45,[72.81,1.822,-2.94],[65.156,3.64,-.62],'Thang bộ ở tầng trệt','Phía trên thang là tầng phục vụ hành khách. Ke đón tàu nằm ở tầng thứ ba.');
  shot(10.13,[56.276,1.874,-8.84],[27.13,2.124,-6.354],'Khoảng trống dưới sàn ga','Những hàng xe máy nằm giữa các cột đỡ. Đây là một trong các khu đỗ xe đã được ghi lại tại ga.',true);
  shot(13.17,[47.293,1.758,-8.917],[31.284,1.496,-5.729],'Hàng cột cạnh lối đi','Đường bên cạnh tiếp giáp dải cây phía hồ. Chuyển góc để lên ke, không mô phỏng lối soát vé.');
  shot(14.23,[-16.33,13.876,-5.963],[11.41,15.321,-1.826],'Từ ke hành khách','Hai ke nằm ở hai bên đường ray. Trên đầu là các nhịp thép cong và thanh giằng ngang.',true);
  shot(18.27,[-13.167,13.826,-5.962],[5.314,13.614,-2.853],'Tàu vào ga','Từ sau dải gạch vàng nổi, nhìn dọc hàng lan can về phía đầu tàu màu xanh.');
  shot(20.89,[-10.45,13.821,-5.937],[-3.764,13.548,-1.146],'Ba toa trắng và xanh','Các đoạn lan can thấp ngắt quãng dọc ke tại vị trí cửa tàu.');
  shot(24.28,[-6.92,13.88,-5.849],[.329,13.836,-1.831],'Giữa Ba Son và Tân Cảng','Trên sơ đồ tuyến, Công viên Văn Thánh là ga thứ tư tính từ Bến Thành.');
  shot(25.63,[96.79,29.92,26.36],[25.14,13.12,-5.52],'Mái cong cạnh hồ','Góc mô hình từ trên cao cho thấy các dải lấy sáng xanh nhạt cắt ngang mái bạc.',true);
  shot(30.63,[64.236,45.21,49.784],[.721,9.322,-10.35],'Nhìn về phía công viên','Phía bên kia mái là hồ và dải cây xanh. Chương này chỉ mô phỏng nhà ga.');
  spot([71.5,1.84,-1.42],[65.58,3.982,-.361],'Dưới biển tên ga','Quay về phía cầu cạn hoặc nhìn vào phía cầu thang. Không mô phỏng đi xuyên qua sảnh.');
  spot([44.286,1.829,-8.978],[29.18,1.998,-5.751],'Lối bên cạnh khu để xe','Nhìn giữa các cột đỡ để thấy xe máy đỗ dưới sàn tầng hai. Quay ra ngoài là đường nội bộ.');
  spot([-12.013,13.864,-5.936],[7.892,14.493,-2.24],'Dọc ke tầng ba','Từ phía trong vạch vàng, nhìn sang ke đối diện hoặc dọc theo mái nhà ga.');
  function allow(x,z,y=1.84){
    if(y>9)return x>=-60.41&&x<=60.42&&z>=-6.782&&z<=-5.73;
    if(x>=67.41&&x<=71.61&&z<2.742&&z>=-6.117)return true;
    if(x>=66.25&&x<=68.729&&z>=-9.649&&z<=-4.814)return true;
    return x>6.61&&x<66.343&&z>-9.661&&z< -7.047&&!(x>62.231&&x<64.246&&z< -7.61);
  }
  return {id:'gavanthanh',title:'Ga Công viên Văn Thánh',subtitle:'Metro số 1 · từ chân cầu cạn lên ke tàu',scene,shots,spots,spawn:spots[0],animate,allow,bounds:{min:[-60.61,-9.672],max:[71.65,2.76]},
    note:'Ga thứ tư, giữa Ba Son và Tân Cảng. Đối chiếu hồ sơ dự án, ảnh mặt ga, ảnh ke và mái. Tỷ lệ, phương tiện, tòa nhà nền, khoảng cách và nhịp tàu là minh họa. Cảnh trên cao chỉ để xem mô hình. Chọn điểm để chuyển tầng. Không tái hiện cửa soát vé hay hướng dẫn lối ra.',
    source:[
      {title:'Hồ sơ môi trường Metro số 1 · ga số 4 và công năng ba tầng, tr. PDF 19–22',url:'https://thamvan.mae.gov.vn/Uploads/16122024/1I%28Scan%29%20B%C3%A1o%20c%C3%A1o%20%C4%91%E1%BB%81%20xu%E1%BA%A5t%20c%E1%BA%A5p%20GPMT_B%E1%BA%BFn%20Th%C3%A0nh%20Su%E1%BB%91i%20Ti%C3%AAn.pdf#page=19'},
      {title:'JICA · hình 3.39 (bản trên) và ảnh 3.40, mặt bằng ga cạnh hồ',url:'https://openjicareport.jica.go.jp/pdf/12369047.pdf#page=136'},
      {title:'Van Thanh Park Station · ảnh mặt ga, cầu thang và bãi xe, 27/12/2024',url:'https://hochiminhcitymetro.com/station/van-thanh-park/'},
      {title:'Wikimedia Commons · mái và ke ga nhìn từ thực địa',url:'https://commons.wikimedia.org/wiki/Category:C%C3%B4ng_vi%C3%AAn_V%C4%83n_Th%C3%A1nh_Station'},
      {title:'Báo Xây dựng · ảnh ke ga Văn Thánh',url:'https://baoxaydung.vn/tphcm-ban-hanh-ke-hoach-lam-355km-metro-khoi-cong-metro-so-2-thang-12-2025-192250326200914616.htm'},
      {title:'Ảnh đoàn tàu tại Văn Thánh, 6/10/2025',url:'https://commons.wikimedia.org/wiki/File:(VNM-Ho_Chi_Minh_City)_HCMC_Metro_Line_1_Hitachi_Rolling_Stock_L1010_@_Van_Thanh_Park_2025-10-06.jpg'}
    ]};
}
