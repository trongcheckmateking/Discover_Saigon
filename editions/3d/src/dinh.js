/**
 * Dinh Độc Lập, nhìn từ trục Lê Duẩn. Khối chính chữ T, mở về +Z.
 * Hai phòng là cảnh nội thất tách riêng theo ảnh chụp, không phải bình đồ.
 * Toàn bộ hình học và chất liệu vẽ bằng mã, không nhúng ảnh từ nguồn.
 */
export function build({T}) {
  const scene=new T.Scene();
  scene.name='Dinh Độc Lập · qua rèm hoa đá';
  const V=(x,y,z)=>new T.Vector3(x,y,z), pi=Math.PI, TAU=2*pi, cos=Math.cos,sin=Math.sin;
  let seed=26101966;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
  const one=a=>a[Math.floor(rand()*a.length)], jitter=n=>(rand()-.5)*n;
  
  scene.background=new T.Color('#99c4dd');scene.fog=new T.FogExp2('#c2d8db',.0039);
  const hemi=new T.HemisphereLight('#fff7e5','#aea5a3',1.58);scene.add(hemi);
  const sun=new T.DirectionalLight('#ffebce',2.38);sun.position.set(-51,59,39);scene.add(sun);
  const rim=new T.DirectionalLight('#9bcefc',.72);rim.position.set(54,14,-40);scene.add(rim);
  const cube=new T.BoxGeometry(1,1,1), cylinder=new T.CylinderGeometry(1,1,1,10), orb=new T.SphereGeometry(1,8,5), ball=new T.IcosahedronGeometry(1,1), disk=new T.CylinderGeometry(1,1,1,64), cone=new T.ConeGeometry(1,1,8), quad=new T.PlaneGeometry(1,1);
  const entries=new Map(), objet=new T.Object3D(), pal=new Map();
  function mat(c){if(typeof c!=='string')return c;if(!pal.has(c))pal.set(c,c.startsWith('!')?new T.MeshBasicMaterial({color:c.slice(1),toneMapped:false}):new T.MeshLambertMaterial({color:c}));return pal.get(c)}
  function put(g,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    const m=mat(color), key=g.id*65536+m.id;
    let q=entries.get(key);if(!q){q={g,m,a:[]};entries.set(key,q)}
    objet.position.set(x,y,z);objet.scale.set(w,h,d);objet.rotation.set(rx,ry,rz);objet.updateMatrix();q.a.push(objet.matrix.clone());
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
  const outside=new T.Group(),cabinet=new T.Group(),banquet=new T.Group();
  outside.name='Trục sân cỏ · mặt tiền';cabinet.name='Phòng Nội các';banquet.name='Phòng Đại yến';scene.add(outside,cabinet,banquet);
  function batch(group){
    for(const {g,m,a} of entries.values()){const mesh=new T.InstancedMesh(g,m,a.length);a.forEach((b,i)=>mesh.setMatrixAt(i,b));group.add(mesh)}
    entries.clear();
  }
  function tex(w,h,a,b,draw,emit=false){
    const t=canvas(w,h,draw);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(a,b);
    return emit?new T.MeshBasicMaterial({map:t,toneMapped:false,side:T.DoubleSide}):new T.MeshLambertMaterial({map:t});
  }
  function mottle(bg,ink,n=3000,w=4,h=2){return (c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.globalAlpha=.23;
    for(let i=0;i<n;i++){c.fillStyle=one(ink);c.fillRect(rand()*W,rand()*H,.5+rand()*w,.4+rand()*h)}
  }}
  const stone='#edeae2',white='#fcf7eb',ledge='#ddd5c4',cream='#c2b7a4',dark='#283639',sill='#78736a',gold='#c9a364',brown='#724432';
  const grass=tex(256,256,14,13,mottle('#638e42',['#bdd168','#b1ba6c','#40773a','#4b803f'],13000,2.9,4));
  const tarmac=tex(256,256,18,15,mottle('#999690',['#d6d5c9','#46443e'],5600,2,2));
  const field=tex(256,256,12,11,(c,w,h)=>{mottle('#71a542',['#abc857','#ccda76','#50863f','#356830'],12000,2,4)(c,w,h);c.globalAlpha=.043;c.fillStyle='#224d33';c.fillRect(0,0,w/2,h)});
  const granite=tex(256,128,11,1,(c,w,h)=>{mottle('#bcae93',['#ece9d8','#6d6559'],5200,1,2)(c,w,h);c.globalAlpha=.6;c.strokeStyle='#7e786c';
    for(let j=0;j<4;j++)for(let i=0;i<4;i++)c.strokeRect(i*64,j*32,64,32)});
  const pavement=tex(256,256,6,6,(c,w,h)=>{mottle('#d9d0b8',['#9b8e79','#fffdf8'],4700,2,2)(c,w,h);c.globalAlpha=.48;c.strokeStyle='#9e9586';for(let i=0;i<8;i++)for(let j=0;j<8;j++)c.strokeRect(i*32,j*32,32,32)});
  const skyglass=tex(64,128,1,1,(c,w,h)=>{let g=c.createLinearGradient(0,0,0,h);
    for(let [k,v]of [[0,'#202d33'],[.11,'#344446'],[.78,'#809390'],[.80,'#536862'],[1,'#42534e']])g.addColorStop(k,v);c.fillStyle=g;c.fillRect(0,0,w,h);c.globalAlpha=.18;c.fillStyle='#dde5d7';for(let i=0;i<16;i++)c.fillRect(i*4+2,8,1,h-21)});
  const stoneWhite=tex(96,96,1,3,mottle('#f3eee2',['#aba596','#fdfffe'],2100,1,1));
  // Lối xe vòng quanh bồn cỏ. Mặt nước phun ở tâm khác với hai hồ sen gần thềm.
  box(grass,0,-.31,42,304,.5,315);
  const lawnZ=71,rc=new T.CylinderGeometry(1,1,1,112);
  put(rc,tarmac,0,-.042,lawnZ,64,.087,61);
  box(tarmac,0,-.013,22,85,.047,22);
  box(tarmac,0,-.016,135,21,.052,24);
  put(rc,ledge,0,.01,lawnZ,51.25,.23,46.25);
  put(rc,field,0,.063,lawnZ,51,.16,46);
  cy('#e0cdac',0,.21,lawnZ,10.2,.4,rc);cy('#9b9182',0,.35,lawnZ,9.95,.18,rc);
  cy('#559697',0,.44,lawnZ,9.52,.08,rc);cy('#f6f2e3',0,.54,lawnZ,1.3,.33,disk);
  const water=new T.MeshBasicMaterial({color:'#def8fc',transparent:true,opacity:.66,depthWrite:false});
  const ring=new T.TorusGeometry(1,.013,4,60);
  for(let i=0;i<8;i++)put(ring,water,0,.491,lawnZ,1.38+i,1.38+i,1,pi/2);
  function stream(a,rad,h,r0,y){return V((r0+rad*y)*cos(a),.62+4*h*y*(1-y),(r0+rad*y)*sin(a)+lawnZ)}
  const streams=[2.3,3.7].map(h=>new T.TubeGeometry(new T.CatmullRomCurve3([0,.2,.5,.8,1].map(f=>stream(0,6.3,h,.41,f).sub(V(0,0,lawnZ)))),12,.043,4,false));
  for(let i=0;i<30;i++)put(streams[i%3===0?1:0],water,0,0,lawnZ,1,1,1,0,-i/30*TAU);
  const jets=new T.CylinderGeometry(.011,.073,1,6);
  for(let i=0;i<13;i++){
    const a=i/13*TAU,hh=i===0?6.1:3.1+rand()*1.57;
    put(jets,water,.45*cos(a),hh/2+.55,lawnZ+.45*sin(a),1,hh,1,.135*sin(a),0,-.135*cos(a));
  }
  const drops=new T.InstancedMesh(orb,water,198);outside.add(drops);drops.frustumCulled=false;
  // Khối T. Các tầng lùi sau rèm đá tạo nhiều lớp bóng sáng trên mặt tiền.
  box('#ac9e88',0,10.4,-33.2,32.4,20.8,59.5);box('#dedad0',0,20.98,-33.2,34,.5,60.3);
  box('#92836e',0,10.5,-13.6,87.5,20.8,24);
  box(granite,0,1.52,-10.8,91.2,3.2,29.6);
  box(ledge,0,3.2,-10.6,91.5,.26,29.9);
  box('#615e54',0,6.1,-1.3,88.4,5.9,1.4);
  for(let j=-20;j<=20;j++){
    const x=j*2.11;
    box(j%3===1?'#40514d':'#344447',x,5.9,-.51,2.02,5.08,.25);
    box('#756858',x,7.15,-.35,2.09,.097,.095);
    box('#262721',x+1.04,5.93,-.36,.11,5.35,.1);
    if(Math.abs(x)<9){box('#b99b70',x+.9,5.12,-.20,.035,.64,.07)}
  }
  for(let i=-7;i<=7;i++){
    let x=i*6.16;
    if(Math.abs(i)>1){box(white,x,5.98,3.05,.56,5.4,.88);box(cream,x,8.18,3.05,.81,.52,1)}
    if(Math.abs(i)>2){box('#555648',x,1.54,4.033,4.34,.87,.12);
      for(let j=-3;j<=3;j++)box('#928374',x+j*.6,1.55,4.115,.048,.86,.053)}
  }
  // Ba dải lầu trên + mái ngang dài, khối giữa nhô ra.
  const facade=(cx,w,front,n)=>{
    const back=-24,dep=front-back;
    box('#343f42',cx,14.76,front-3.17,w-.34,12.2,.67);
    for(let i=0;i<n;i++){
      const x=cx-w/2+(i+.5)*(w/n);
      box(skyglass,x,18.23,front-2.76,w/n-.065,4.19,.21);
      box(one(['#303c3b','#435652','#3e4944']),x,12.27,front-2.71,w/n-.066,6.5,.23);
      box('#735b48',x+w/n/2,14.6,front-2.56,.082,11.5,.14);
    }
    for(let y of [8.56,15.64,20.73]){
      box(y<20?stone:white,cx,y,front-dep/2,w+.3,y<20?.52:.35,dep+.21);
      box('#958870',cx,y-.275,front-.18,w+.15,.12,.64);
    }
    box(white,cx,16.19,front,w+.24,1.1,.31);
    box('#a99980',cx,16.78,front,w+.21,.076,.35);
    box(white,cx,9.09,front,w+.15,.82,.31);
    for(let x=cx-w/2+1.23;x<cx+w/2-1;x+=3.15)box('#e4ded0',x,18.47,front-1.03,.18,4.25,.33);
    box('#faf5ea',cx,20.99,front-.16,w+.82,.32,1.51);
  };
  facade(0,44.1,7.2,21);for(let s of [-1,1])facade(s*33.33,22.51,3.81,11);
  // Rèm hoa đá: các đốt thon giữa, loe đầu và khóa nối ngang vát cạnh.
  function fin(halfHeight,r1,r2,depth){
    const a=new T.Shape();a.moveTo(-r1,-halfHeight);a.lineTo(r1,-halfHeight);a.lineTo(r2,halfHeight);a.lineTo(-r2,halfHeight);a.closePath();
    return new T.ExtrudeGeometry(a,{depth,bevelEnabled:false});
  }
  const bud=fin(.351,.091,.348,.44),foot=fin(.31,.294,.088,.51);
  function screen(x,z){
    const tile=stoneWhite;
    box(tile,x,12.37,z,.19,5.87,.48);
    box('#f2ece2',x,12.267,z-.096,1.036,.064,.184);
    box('#ece6df',x,12.268,z,.267,.26,.531);
    for(let yy of [9.68,14.98])box('#e2ded5',x,yy,z-.064,1.03,.091,.165);
    for(const y of [10.68,13.91]){
      put(bud,tile,x,y-.35,z-.245,1,1,1);
      put(bud,tile,x,y+.35,z+.195,1,1,1,pi);
      box('#fbf9f5',x,y,z,.69,.10,.53);
      box(cream,x,y-.072,z,.55,.052,.49);
    }
    put(foot,tile,x,9.72,z-.26,1,1,1);put(foot,tile,x,15.09,z+.25,1,1,1,pi);
    for(const y of [10.68,13.91])box('#dedbcc',x,y,z-.12,1.04,.115,.17);
  }
  for(let i=-21;i<=21;i++)screen(i*1.026,7.29);
  for(let s of [-1,1]){
    for(let j=0;j<22;j++)screen(s*(22.43+j*1.026),3.86);
    for(let j=0;j<4;j++)box(stone,s*22.05,12.35,4.15+.84*j,.39,6.2,.21);
    for(let y of [11,13.75])box(white,s*22.05,y,5.45,.43,.095,3.45);
    box(stone,s*44.55,14.87,-10.5,.53,12.3,28.5);
  }
  // Kỳ đài, lam ngang và mái đua.
  box('#5f6158',0,23.34,-1.43,17.1,4.5,11.7);
  box('#494e41',0,23.11,4.66,17.29,4.46,.58);
  for(let i=0;i<11;i++)box(white,0,21.44+.351*i,5.13,17.6,.125,.71);
  for(let s of [-1,1])box(stone,s*8.62,23.16,4.9,.31,4.4,1.2);
  box('#abab99',0,25.28,-1.32,20.5,.23,14.7);box(white,0,25.7,-1.31,21.2,.6,15.15);
  cy('#888478',0,30.34,1.61,.088,8.89);ell('#f1ca73',0,34.89,1.61,.145,.145,.145);
  const flagM=tex(384,256,1,1,(c,w,h)=>{c.fillStyle='#dc1725';c.fillRect(0,0,w,h);c.fillStyle='#fddb1c';c.beginPath();
    for(let i=0;i<=10;i++){let a=i*pi/5-pi/2,r=i%2?29.4:77;c.lineTo(w/2+r*cos(a),h/2+r*sin(a))}c.closePath();c.fill()},true);
  const banner=new T.PlaneGeometry(5.1,3.4,28,7),flag=new T.Mesh(banner,flagM);
  flag.position.set(2.55,33.01,1.61);outside.add(flag);
  // Hai cột ốp gỗ, mái hiên thấp và cầu thang chia đợt.
  box('#a18667',0,8.35,7.67,28.9,.34,7.14);
  box(white,0,8.61,7.57,29.8,.46,7.77);
  for(let s of [-1,1]){
    const x=s*8.78;
    box('#48332a',x,5.69,9.44,.79,5.21,.83);
    for(let j=-4;j<=4;j++)box(brown,x+j*.081,5.69,9.88,.061,5.13,.05);
    for(let y of [3.5,8.03])box(gold,x,y,9.46,.91,.15,.99);
  }
  box(pavement,0,1.59,6.93,20.54,3.27,7.39);
  for(let i=0;i<18;i++){
    let y=3.22-i*.175,z=10.7+.33*i+(i>=9?1.12:0);
    box(ledge,0,y*.5,z,20.5,y,.35);
    box('#ece4d2',0,y+.005,z+.13,20.48,.035,.13);
    if(i===8)box(pavement,0,y/2,z+.72,20.5,y,1.136);
  }
  for(let x of [-10.36,10.36]){
    box('#968b74',x,1.78,13.88,.46,.51,8.16,.387);
    box(stone,x,1.99,14,.55,.08,8.03,.387);
  }
  // Phân đoạn bán nguyệt: mỗi bên thềm một hồ sen / súng.
  const semi=new T.CylinderGeometry(1,1,1,56,1,false,-pi/2,pi);
  for(let s of [-1,1]){
    const x=s*26.8;
    put(semi,granite,x,.75,3.87,16.2,1.54,8.81);
    put(semi,stone,x,1.53,3.87,16.23,.18,8.85);
    put(semi,'#426f67',x,1.63,3.96,15.93,.07,8.37);
    for(let j=0;j<95;j++){
      let a=rand()*pi,r=.91*Math.sqrt(rand()),lx=x+cos(a)*r*15.9,lz=4.45+sin(a)*r*7.77;
      put(cylinder,one(['#718846','#485f39','#709055']),lx,1.691,lz,.20+rand()*.24,.035,.29,jitter(.18),rand()*pi);
      if(j%6===1){
        cy('#4b7840',lx,1.87,lz,.016,.37);
        for(let k=0;k<6;k++){let b=k*pi/3;ell(k%2?'#ffe1dc':'#e692ae',lx+.081*sin(b),2.071,lz+.081*cos(b),.066,.152,.052,.74,b)}
        ell('#ecbc51',lx,2.13,lz,.049,.068,.049);
      }
    }
  }
  function tree(x,z,h) {
    const leaf=['#375838','#47663d','#4c7544','#698642','#7c964c'];
    shade(x+2,z-1,h*1.77,h*1.33,.013);cy('#73533c',x,.32*h,z,h*.024,h*.65);
    for(let i=0;i<4;i++){
      const a=i*1.571+rand(),w=h*(.15+.17*rand()),b=V(x+cos(a)*w,h*(.56+.22*rand()),z+sin(a)*w);
      link('#69503b',V(x,h*.34,z),b,h*.011);
      put(ball,leaf[i],b.x,b.y,b.z,h*.32,h*.211,h*.279,.04,jitter(2),jitter(.35));
    }
    put(ball,leaf[4],x,h*.83,z,h*.32,h*.24,h*.32,.1,jitter(2),.16);
  }
  for(let s of [-1,1]){
    for(let i=0;i<24;i++)tree(s*(74+rand()*25),i*8-53,12+rand()*19);
    for(let i=0;i<10;i++)tree(s*(52+rand()*8),-34+6.1*i,9+rand()*13);
    for(let i=0;i<5;i++)tree(s*(23+i*10),123+jitter(4),11+rand()*10);
  }
  for(let i=0;i<15;i++)tree(i*10-70,-64+jitter(14),22+rand()*10);
  for(let i=0;i<30;i++){
    let a=i*TAU/30,x=54.7*cos(a),z=lawnZ+50.6*sin(a);
    if(z<25||z>118)continue;
    cy('#a9947f',x,.46,z,.76,.88);cy(ledge,x,.9,z,.87,.17);
    for(let j=0;j<6;j++)put(ball,j%2?'#588341':'#6c903e',x+jitter(.87),1+rand()*.53,z+jitter(.9),.52,.51,.47);
    shade(x,z,3,2.6,.018);
  }
  for(let s of [-1,1])for(let p=0;p<4;p++){
    let x=s*(11.82+p*2.3),z=16.19-p*.34;
    cy('#ece4d1',x,.51,z,.59,.91);cy(white,x,.94,z,.675,.12);
    put(ball,'#4b7141',x,1.3,z,.69,.82,.69);
    for(let j=0;j<10;j++)ell(one(['#d3657e','#d97b8b','#f0c75d']),x+jitter(.96),1.53+rand()*.52,z+jitter(.9),.127,.11,.119);
    shade(x,z,2.61,2,.027);
  }
  for(let i=0;i<17;i++){
    const a=i%2?1:-1,x=a*(13.4+rand()*24),z=18.11+rand()*5.32;
    shade(x,z,1.4,.9,.04);
    for(let s of [-1,1]){
      box('#454c57',x+s*.13,.411,z,.157,.81,.19,0,0,s*.071);
      box('#5a4540',x+s*.153,.077,z+.026,.18,.10,.31);
    }
    box(one(['#e1aa52','#bd7359','#79959c','#e5dcca','#9d7c83']),x,1.079,z,.43,.63,.31);
    ell('#cd9571',x,1.56,z,.158,.197,.16);ell('#352e29',x,1.672,z,.17,.109,.165);
    for(let s of [-1,1])link('#c69a7d',V(x+s*.233,1.267,z),V(x+s*.27,.82,z-.08),.058);
  }
  // Bóng tiếp xúc dưới chân cột và bên mép hồ, không cần bản đồ đổ bóng.
  for(let s of [-1,1]){
    shade(s*8.78,9.49,3.36,2.18,3.246);
    shade(s*26.73,10.7,39,9.54,.034);
    for(let i=0;i<29;i++){
      let x=s*(65+rand()*46),z=i*6-40;
      put(ball,one(['#375839','#4d703f','#415b3b','#526e42']),x,2.71+rand(),z,4.5+rand()*5,4.2+rand()*4,6.6,jitter(.4),jitter(2));
    }
  }
  batch(outside);
  // Rooms are isolated vignettes oriented to published views, not a measured floor plan.
  const profile='#674835',oak='#a67349',walnut='#79472b',rubber='#382920',creamLight='!#fff9dc';
  const wood=tex(192,256,1,1,(c,w,h)=>{mottle('#a26641',['#d5a879','#703e27'],3000,1,18)(c,w,h);
    c.globalAlpha=.25;for(let i=0;i<55;i++){c.strokeStyle=one(['#6d3624','#ecb077']);let x=rand()*w;c.beginPath();c.moveTo(x,0);c.quadraticCurveTo(x+jitter(9),h/2,x+jitter(4),h);c.stroke()}});
  const ceiling=tex(256,256,6,12,(c,w,h)=>{c.fillStyle='#f5e7cd';c.fillRect(0,0,w,h);c.fillStyle='#bbb4a2';
    for(let i=0;i<8;i++)for(let j=0;j<4;j++){c.fillRect(i*32,0,1,h);c.fillRect(0,j*64,w,.8)}});
  const carpet=tex(256,256,5,8,(c,w,h)=>{mottle('#896238',['#4a3020','#cb8146','#e6b15e','#6e6444'],13000,2,3)(c,w,h);
    for(let i=0;i<16;i++)for(let j=0;j<16;j++){
      c.strokeStyle=i%2?'#a87e49':'#5b4732';c.lineWidth=2;c.globalAlpha=.64;
      c.beginPath();c.arc(i*16+j%2*8,j*16,4,0,TAU);c.stroke();
    }});
  const velvet=tex(96,256,12,1,(c,w,h)=>{for(let x=0;x<w;x++){
    const a=Math.round(29+16*Math.sin(x*pi/16)+12*Math.sin(x*pi/8));c.fillStyle='rgb('+(a+17)+','+(a+33)+','+(a+13)+')';c.fillRect(x,0,1,h)
  }});
  const windows=tex(256,256,5,1,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#fffdea');g.addColorStop(.36,'#faf5db');g.addColorStop(.75,'#acb07d');g.addColorStop(1,'#827655');
    c.fillStyle=g;c.fillRect(0,0,w,h);c.globalAlpha=.18;
    for(let i=0;i<140;i++){c.fillStyle=one(['#598245','#3a5632','#bdc788']);c.beginPath();c.arc(rand()*w,100+rand()*142,2+rand()*22,0,TAU);c.fill()}
    c.globalAlpha=.66;c.fillStyle='#fffbea';for(let i=0;i<30;i++)c.fillRect(i*8.6,0,7.7,h)
  },true);
  function wallSet(large){
    const W=large?7.4:5.65,Z=large?12:10.35,H=large?5.9:4.86;
    box(large?oak:carpet,0,-.087,0,2*W+.1,.174,2*Z+.1);
    box(ceiling,0,H+.1,0,2*W,.2,2*Z);
    for(const side of [-1,1]){
      box(wood,0,H/2,side*(Z+.115),W*2+.32,H+.03,.24);
      box('#654331',side*(W+.12),H/2,0,.24,H,Z*2+.43);
      for(let k=0;k<14;k++){
        const t=(k+.5)*2*Z/14-Z;
        box(wood,side*(W-.036),H/2,t,.14,H,Z/7-.035);
        box(wood,(k+.5)*2*W/14-W,H/2,side*(Z-.036),W/7-.03,H,.13);
      }
      box(rubber,0,.141,side*(Z-.126),W*2,.28,.13);box(rubber,side*(W-.126),.141,0,.13,.28,Z*2);
      box('#ecdcc6',side*(W-.37),H-.28,0,.79,.51,Z*2);
      box('#96643d',side*(W-.41),H-.582,0,.82,.11,Z*2);
      box('#644b38',side*(W-.89),H-.32,0,.18,.14,Z*2);
      for(let i=0;i<36;i++)box('#c6b89c',side*(W-.997),H-.3,i*.54-9.6,.03,.18,.34);
      if(large||side===-1){
        let dx=side*(W-.17);
        box(windows,dx,H/2,0,.099,H-1.18,Z*1.8);
        for(let i=0;i<=12;i++)box('#937a52',dx-.072*side,H/2,Z*.15*(i-6),.097,H-1.04,.036);
        for(let i=0;i<=6;i++){
          let z=Z*.3*(i-3);
          for(let j=-2;j<=2;j++)box(j%2?'#6a4c2f':'#8d6b44',side*(W-.32-(j%2)*.057),H/2-.2,z+j*.114,.23,H-.6,.138)
        }
      }
    }
    if(large)for(let i=0;i<38;i++){
      let x=(i-18.5)*.388;
      for(let k=0;k<8;k++)box(one(['#a46e47','#bb885d','#a9734b','#b68154']),x,.002,k*3-10.5,.383,.005,2.987);
    }
  }
  function chandelier(x,y,z,r){
    cy('#c4a677',x,y,z,r,.12,disk);cy(creamLight,x,y-.09,z,r*.94,.08,disk);
    for(let k=0;k<2;k++){
      let rr=r*(k===0?.91:.62);
      for(let i=0;i<22;i++){
        let a=i*pi/11;
        cy(i%3?'!#f9e8bf':'#ecbd6d',x+rr*cos(a),y-.15-k*.22,z+rr*sin(a),r*.047,.25+k*.09);
      }
    }
    ell('!#fff1bf',x,y-.36,z,r*.63,.19,r*.63);
  }
  function chair(x,z,angle,seat,large=false){
    const c=cos(angle),s=sin(angle),w=large?.48:.66,fh=large?.98:1.09;
    function p(col,dx,y,dz,ww,h,d,tilt=0){box(col,x+c*dx+s*dz,y,z-s*dx+c*dz,ww,h,d,tilt,angle)}
    shade(x,z,w*1.9,1.04,.016);
    p(profile,0,.441,0,w,.12,.57);p(seat,0,.51,0,w*.94,.096,.57);
    p(profile,0,(fh+.43)/2,.258,w,fh-.43,.092);
    p(seat,0,(fh+.56)/2,.205,w*.86,fh-.531,.06);
    if(!large)p(seat,0,(fh+.56)/2,.315,w*.89,fh-.54,.06);
    for(let i of [-1,1]){
      for(let j of [-1,1])p(profile,i*w*.43,.225,j*.205,.043,.45,.054);
      if(!large){p(profile,i*w*.451,.74,0,.075,.052,.56);p(profile,i*w*.453,.58,-.227,.051,.32,.06)}
    }
  }
  // Nội các: tường gỗ, rèm xanh cuối phòng, trần ô đèn, ghế hai bên bàn họp.
  wallSet(false);
  box(velvet,0,2.29,-10.09,8.76,4.58,.26);box(walnut,0,4.61,-10.02,9.22,.25,.58);
  for(let i=-1;i<=1;i++)for(let k=-3;k<=3;k++){
    let x=2.61*i,z=k*2.82;
    box('#8c7764',x,4.828,z,1.92,.078,1.03);
    for(let j=-1;j<=1;j++)box(creamLight,x,4.773,z+.286*j,1.8,.047,.243);
    for(let j=-6;j<=6;j++)box('#ffefcf',x+.136*j,4.746,z,.021,.024,.81);
  }
  const tableTop='#b37b47';
  for(let s of [-1,1]){
    box('#7e4526',s*1.77,.42,0,.24,.84,11.14);
    box('#644225',s*1.77,.075,0,.47,.15,11.21);
    for(let i=-5;i<=5;i++)chair(s*2.59,i*1.037,s*pi/2,'#34312a');
    for(let i=-5;i<=5;i++)chair(s*4.89,i*1.428,s*pi/2,'#494534');
  }
  const stadium=(col,y,width,depth,thick)=>{
    box(col,0,y,0,width*2,thick,depth*2);
    for(let s of [-1,1])put(semi,col,0,y,s*depth,width,thick,width,0,s>0?0:pi);
  };
  stadium(walnut,.764,2.27,5.28,.177);stadium(tableTop,.863,2.29,5.28,.059);
  stadium('#71442b',.893,1.53,5.12,.023);
  stadium('#493427',.907,1.48,5.12,.021);
  stadium('#876340',.919,1.231,5.11,.013);
  stadium('#4c3227',.93,1.137,5.11,.018);
  stadium('#8e6847',.944,1.08,5.11,.02);
  for(let i=-10;i<=10;i++)box('#583e29',0,.955,i*.487,2.12,.012,.043);
  for(let s of [-1,1]){
    for(let j=0;j<4;j++)box(j%2?'#855533':'#bb916a',s*(.99-j*.051),.957,0,.019,.007,9.85);
    for(let j=0;j<15;j++)box(j%2?'#6f4024':'#583923',s*(.99-j*.025),.962,0,.006,.004,9.68);
  }
  for(let s of [-1,1])for(let i=-5;i<=5;i++){
    const x=s*1.86,z=i*1.037;
    box('#325937',x,.898,z,.591,.016,.821);
    box('#26322d',s*1.48,.935,z-.344,.18,.08,.25);
    link('#352820',V(s*1.48,.967,z-.34),V(s*1.66,1.212,z-.29),.015);
    ell('#343129',s*1.67,1.22,z-.287,.044,.039,.026);
  }
  for(let i=-2;i<=2;i++)for(let s of [-1,1]){
    let a=i*.407;
    chair(2.62*sin(a),s*(5.28+2.66*cos(a)),s>0?a:pi-a,'#37362d');
    box('#355a37',1.86*sin(a),.9,s*(5.28+1.86*cos(a)),.652,.017,.61,0,s>0?a:pi-a);
  }
  for(let s of [-1,1]){
    for(let i=-5;i<=5;i++)chair(i*.755,s*9.39,s===1?0:pi,'#433d31');
    shade(s*1.8,0,3.2,18,.014);
  }
  batch(cabinet);cabinet.position.set(24,0,-50);
  // Đại yến: hai dãy bàn bên mở vào khoảng giữa, cụm bàn danh dự, đèn pha lê.
  wallSet(true);
  for(let i=-1;i<=1;i++)for(let j=-2;j<=2;j++){
    const x=i*3.94,z=j*4.24;
    box('#b39a73',x,5.81,z,3.31,.21,3.77);
    box('#dccaac',x,5.69,z,3.08,.05,3.51);
    chandelier(x,5.648,z,.89);
  }
  // Geometric colour study in place of reproducing the room's original artwork.
  box('#4c3524',0,3.1,-11.74,6.89,2.77,.24);
  box('#c6a76e',0,3.1,-11.598,6.69,2.6,.063);
  const abstract=tex(704,252,1,1,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#c2d2cd');g.addColorStop(.67,'#92aa8b');g.addColorStop(1,'#526158');c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<5;i++){
      c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=3)c.lineTo(x,67+i*32+26*sin(x*.019+i*4)+13*cos(x*.048+i*2)+7*rand());
      c.lineTo(w,h);c.closePath();c.fillStyle=['#9da79c','#87908a','#636e62','#55604e','#414c3d'][i];c.fill()
    }
  },true);
  put(quad,abstract,0,3.106,-11.558,6.58,2.51,1);
  for(let i=-3;i<=3;i++)box('#b39762',i*.82,3.105,-11.542,.011,2.51,.013);
  function banquetTable(x,z,w,d){
    shade(x,z,w+2,d+1.9,.045);
    box('#c7b479',x,.424,z,w,.823,d);box('#eff4dc',x,.827,z,w+.075,.089,d+.068);
    for(let s of [-1,1]){
      box('#eadbc5',x+s*w/2,.605,z,.03,.466,d+.03);
      box('#ebdfcc',x,.605,z+s*d/2,w+.03,.458,.034);
      box('#bd984c',x+s*(w/2+.019),.42,z,.028,.034,d+.027);
      box('#bd984c',x,.42,z+s*(d/2+.021),w+.024,.034,.02);
    }
  }
  function dinner(x,z,s,alongX=false){
    cy('#d0ad66',x,.892,z,.163,.021);cy('#f9f6ec',x,.904,z,.138,.021);
    ell('#f5f2ea',x,.951,z,.069,.058,.086);
    for(let side of [-1,1])box('#9a8458',x+(!alongX?.0:side*.187),.894,z+(!alongX?side*.187:0),alongX?.014:.202,.011,alongX?.2:.014);
    const xx=x-(alongX?0:s*.27),zz=z-(alongX?s*.267:.19);
    cy('#d4c581',xx,.947,zz,.022,.131);ell('#f3e5c7',xx,1.019,zz,.053,.064,.052);
  }
  function flowers(x,z){
    ell('#ccb678',x,.966,z,.155,.146,.155);
    for(let i=0;i<14;i++)ell(one(['#ab512e','#678245','#df9260','#ca9f3f','#d36358']),x+jitter(.39),1.157+rand()*.19,z+jitter(.37),.087,.09,.076);
  }
  for(let s of [-1,1]){
    let x=s*3.73;banquetTable(x,.85,1.42,14.31);
    for(let i=0;i<16;i++)for(let side of [-1,1]){
      const z=-5.79+i*.883;chair(x+side*1.01,z,side*pi/2,'#bf903f',true);
      dinner(x+side*.424,z,side);
    }
    for(let z=-5;z<8;z+=2.52)flowers(x,z);
  }
  banquetTable(0,-8.15,10.44,1.65);
  for(let i=-5;i<=5;i++){chair(i*.91,-9.22,pi,'#cd9b42',true);dinner(i*.91,-8.63,-1,true)}
  for(let i=-2;i<=2;i++)flowers(i*2.03,-7.81);
  batch(banquet);banquet.position.set(-24,0,-50);
  // Choose the vignette by position, including when users jump via a hotspot.
  scene.onBeforeRender=(_renderer,_scene,camera)=>{
    outside.visible=camera.position.z>-24;
    cabinet.visible=!outside.visible&&camera.position.x>0;
    banquet.visible=!outside.visible&&!cabinet.visible;
  };
  function animate(t=0){
    const a=banner.attributes.position;
    for(let i=0;i<a.count;i++){let u=a.getX(i)+2.55;a.setZ(i,u*.082*sin(2.21*u-3.21*t+.236*a.getY(i)))}
    a.needsUpdate=true;
    for(let j=0;j<198;j++){
      const f=(t*.916+j*.38267)%1,a=(j%30)*pi/15;
      if(j<120)objet.position.copy(stream(a,6.3,j%3===0?3.7:2.3,.41,f));
      else objet.position.copy(stream(a,(j%7)*.256,5.87+(j%6)*.327,.18,f));
      const r=j>=120?.123:.067;objet.scale.set(r,r*1.74,r);objet.rotation.set(0,0,0);objet.updateMatrix();
      drops.setMatrixAt(j,objet.matrix);
    }
    drops.instanceMatrix.needsUpdate=true;
  }
  animate();
  const shots=[
    {time:0,position:[-11,24,116.5],target:[0,7.4,14],title:'Dinh Độc Lập · trục Lê Duẩn',caption:'Nhìn từ phía đường Nam Kỳ Khởi Nghĩa, thảm cỏ hình bầu dục và đài phun nước nằm trên trục giữa của Dinh.'},
    {time:5,position:[3,12.7,79],target:[0,11.72,2],title:'Từ bồn cỏ nhìn lên kỳ đài',caption:'Ngô Viết Thụ thiết kế khối nhà chính hình chữ T, cao 26 m. Các mái hiên và ban công tạo ba nét ngang gợi chữ Tam.'},
    {time:10,position:[21,6.8,44],target:[1,10.8,3],title:'Hai cột gỗ ở giữa mặt tiền',caption:'Nhìn vào cửa chính: cặp cột bọc gỗ đỡ mái hiên. Cùng với các ban công phía trên, chúng gợi hình chữ Hưng.'},
    {time:14,position:[28.15,11.95,14.72],target:[16.12,12.23,6.87],title:'Rèm hoa đá tầng hai',caption:'Từ góc nghiêng sẽ thấy rèm đá tách khỏi cửa kính. Hình đốt trúc lấy cảm hứng từ cửa bàn khoa ở cung điện Huế.'},
    {time:17.8,position:[16.52,10.28,13.42],target:[8.24,11.68,7.25],title:'Khe đá lọc ánh sáng',caption:'Các thanh đá có thân mảnh và đốt loe. Khe giữa chúng lọc ánh sáng trước lớp cửa kính.'},
    {time:19,cut:true,position:[24.07,3.15,14.89],target:[16.93,2.75,7.11],title:'Hồ sen hai bên thềm',caption:'Hai hồ bán nguyệt chạy dọc mặt trước đại sảnh. Sen và súng ở đây khác với cụm tia nước giữa thảm cỏ.'},
    {time:23.2,position:[11.34,3.25,20.75],target:[-.15,5.66,3.52],title:'Hai phòng hai bên đại sảnh',caption:'Theo tư liệu của Dinh, Nội các ở bên phải và Đại yến bên trái. Cầu giữa dẫn lên lầu hai; phía sau cầu là phòng Khánh Tiết, chưa dựng trong bản này.'},
    {time:24.6,cut:true,position:[25.25,2.07,-41.46],target:[23.93,1.41,-52.61],title:'Bên phải · phòng Nội các',caption:'Nơi Nội các Việt Nam Cộng hòa từng họp. Bàn dài bo tròn hai đầu nằm giữa phòng.'},
    {time:28.45,position:[27.67,1.71,-48.54],target:[23.37,1.19,-53.47],title:'Dọc bàn họp',caption:'Tấm lót xanh và micro nằm trên bàn chính; quanh bàn là ghế họp, phía sau có thêm dãy ghế áp tường gỗ và rèm xanh.'},
    {time:31.2,cut:true,position:[-23.18,2.22,-39.87],target:[-24.19,1.8,-54],title:'Bên trái · phòng Đại yến',caption:'Nơi tổ chức tiệc chiêu đãi hơn 100 khách. Hai dãy bàn chừa lối đi giữa phòng.'},
    {time:35.5,position:[-25.67,1.68,-46.63],target:[-27.51,1.38,-52.81],title:'Bàn tiệc dưới đèn pha lê',caption:'Ghế vàng, khăn sáng màu. Số chỗ và cách bày bàn chỉ để minh họa.'},
    {time:38.9,position:[-23.73,1.68,-53.73],target:[-23.76,2.18,-60.15],title:'Đầu phòng Đại yến',caption:'Ở đầu phòng, mảng tranh tạo điểm nhìn cuối trục giữa hai dãy bàn. Khung màu trong mô hình chỉ gợi bố cục, không sao chép nguyên tác.'},
    {time:40.1,cut:true,position:[-8.43,7.36,62],target:[0,11.69,1],title:'Trở ra sân Dinh',caption:'Trong gần 100 phòng của Dinh, chuyến tham quan này dừng ở hai không gian có ảnh đối chiếu.'},
    {time:44.5,position:[-14.72,14.87,100.7],target:[0,8.76,9.02],title:'Khối giữa và hai cánh Dinh',caption:'Khối giữa nhô ra phía trước, hai cánh lùi vào. Hàng cây và khoảng sân mở giúp nhìn rõ các lớp mặt đứng.'}
  ];
  const spots=[
    {title:'Vòng sân và kỳ đài',caption:'Nhìn qua bồn cỏ về trục giữa của Dinh từ lối xe phía trước.',position:[-16.27,1.76,118.6],target:[0,12.25,2]},
    {title:'Sen, súng và rèm đá',caption:'Dọc hồ nước, ngước lên để thấy rèm đốt trúc ở tầng hai.',position:[19.61,2.28,14.34],target:[11.7,5.07,5.82]},
    {title:'Phòng Nội các',caption:'Nhìn dọc bàn họp. Di chuyển quanh ghế, quan sát rèm xanh và các ô đèn trần.',position:[27.46,1.65,-42.11],target:[23.76,1.3,-52]},
    {title:'Phòng Đại yến',caption:'Đi giữa hai hàng bàn, ngước lên xem cụm đèn. Đồ bày bàn và tranh được giản lược.',position:[-24.52,1.67,-40.86],target:[-24,1.66,-56.98]},
    {title:'Dưới cụm đèn Đại yến',caption:'Từ giữa phòng nhìn nghiêng, thấy trần đèn và hai hàng ghế. Hình bày bàn là diễn họa theo tư liệu.',position:[-25.67,1.68,-46.63],target:[-27.12,2.38,-52.44]}
  ];
  return {id:'dinh',title:'Dinh Độc Lập',subtitle:'Rèm hoa đá · phòng Nội các · phòng Đại yến',scene,shots,spots,
    note:'Dựng bằng hình khối theo ảnh của Hội trường Thống Nhất. Mặt chính nhìn ra đường Nam Kỳ Khởi Nghĩa, theo trục Lê Duẩn. Khoảng cách ngoài sân và nhịp rèm được giản lược. Hai phòng là cảnh riêng, không nối bằng hành lang giả định. Kích thước đồ đạc, số ghế, đồ bày tiệc và tranh chỉ minh họa, không phải bản đo hay bản sao hiện vật.',
    source:[
      {title:'Di tích Dinh Độc Lập · kiến trúc, rèm hoa đá, sân và hồ',url:'https://dinhdoclap.gov.vn/kien-truc-dinh-doc-lap/'},
      {title:'Di tích Dinh Độc Lập · ảnh đối chiếu mặt tiền và hai phòng',url:'https://dinhdoclap.gov.vn/anh-dinh-doc-lap-noi-luu-giu-dau-an-sau-50-nam-giai-phong/'},
      {title:'Hội trường Thống Nhất · vị trí các phòng từ đại sảnh',url:'https://dinhdoclap.gov.vn/hanh-trinh-60-nam-cua-buc-tranh-thuy-mac-viet-nam-quoc-to/'},
      {title:'Di tích Dinh Độc Lập · trục đại lộ Lê Duẩn',url:'https://dinhdoclap.gov.vn/tu-dinh-borodom-den-dinh-doc-lap/'}
    ],
    spawn:{position:[-4.1,1.7,21.88],target:[0,9.48,3.4]},bounds:{min:[-63,-62],max:[63,132]},
    allow(x,z){
      if(z<0){
        const dx=Math.abs(Math.abs(x)-24),v=z+50;
        if(x>0)return Math.abs(v)<8.66&&dx<4.27&&(dx>3.15||Math.abs(v)>8.32||(Math.abs(v)>5.52&&Math.hypot(dx,Math.abs(v)-5.52)>3.09));
        return dx<6.64&&Math.abs(v)<11.25&&(dx<2.12||dx>5.39||v>8.65||v< -6.91)&&(Math.abs(v+8.55)>1.31||dx>5.68);
      }
      if(z<13.55||Math.abs(x)>61||z>129||Math.abs(x)<11&&z<18.33)return false;
      for(let k=0;k<4;k++)if(Math.hypot(Math.abs(x)-(11.82+k*2.3),z-(16.19-k*.34))<1.02)return false;
      const d=Math.hypot(x/51,(z-lawnZ)/46);
      if(d<1.019||d>1.229&&z>25)return false;
      for(let i=0;i<30;i++){const a=i*TAU/30,q=lawnZ+50.6*sin(a);if(q>=25&&q<=118&&Math.hypot(x-54.7*cos(a),z-q)<1.23)return false}
      return true;
    },animate};
}
