export function build({T}){
const scene=new T.Scene(), V=(x,y,z)=>new T.Vector3(x,y,z);scene.background=new T.Color('#b3c8d1');scene.fog=new T.Fog('#c4cfca',87,180);
let seed=8041;const rn=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;const rnd=(a,b)=>a+rn()*(b-a);
const mat=(color,opts={})=>new T.MeshStandardMaterial({color,roughness:.85,...opts});
const sand=mat('#e4bc78'), yellow=mat('#dfad65'), ochre=mat('#bb874d'), ivory=mat('#f3dfb7'), stone=mat('#c1b3a0'), stucco=mat('#f2d9a1'), red=mat('#a45a4d'), redD=mat('#754b42'), deep=mat('#2b4d49'), green=mat('#426e60'), mint=mat('#819d7c'), sm=mat('#23534f'), window=mat('#6c9496',{metalness:.19,roughness:.25}), bg=mat('#28423d'), parquet=mat('#8b6953'), wood=mat('#734b36'), brass=mat('#a18b54',{metalness:.25}), gray=mat('#a7a49a'), black=mat('#332e31'), tileCream=mat('#f1ddb6'), tileBlack=mat('#34474b'), tileRed=mat('#986a58'), lit=mat('#ffd792',{emissive:'#ffca74',emissiveIntensity:.9});
const box=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,12),ball=new T.SphereGeometry(1,10,6),sheet=new T.PlaneGeometry(1,1), clusters=new Map(),tmp=new T.Object3D();
function put(g,m,x,y,z,w,h,l,rx=0,ry=0,rz=0){let k=g.id+':'+m.id;if(!clusters.has(k))clusters.set(k,[g,m,[]]);tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.scale.set(w,h,l);tmp.updateMatrix();clusters.get(k)[2].push(tmp.matrix.clone())}
const B=(m,x,y,z,w,h,l,rx=0,ry=0,rz=0)=>put(box,m,x,y,z,w,h,l,rx,ry,rz);
const O=(m,x,y,z,w,h,l)=>put(ball,m,x,y,z,w,h,l);
function rod(m,a,b,r=.08){let q=b.clone().sub(a),ctr=a.clone().lerp(b,.5);const k=cyl.id+':'+m.id;if(!clusters.has(k))clusters.set(k,[cyl,m,[]]);tmp.position.copy(ctr);tmp.quaternion.setFromUnitVectors(V(0,1,0),q.clone().normalize());tmp.scale.set(r,q.length(),r);tmp.updateMatrix();clusters.get(k)[2].push(tmp.matrix.clone())}
function flat(m,points,z){const shape=new T.Shape();points.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();let q=new T.Mesh(new T.ShapeGeometry(shape),m);q.position.z=z;scene.add(q)}
function arc(cx,cy,rx,ry,m,z,r=.1){let p=V(cx+rx,cy,z);for(let i=1;i<=30;i++){const t=i*Math.PI/30,v=V(cx+Math.cos(t)*rx,cy+Math.sin(t)*ry,z);rod(m,p,v,r);p=v}}
function band(cx,cy,rx,ry,side,mat,z){const pts=[];for(let i=0;i<=36;i++){let t=i*Math.PI/36;pts.push([cx+Math.cos(t)*(rx+side),cy+Math.sin(t)*(ry+side)])}for(let i=36;i>=0;i--){let t=i*Math.PI/36;pts.push([cx+Math.cos(t)*rx,cy+Math.sin(t)*ry])}flat(mat,pts,z)}
function text(title,sub,fg='#352c29',bg='#e7c991'){
 const ca=document.createElement('canvas');ca.width=1024;ca.height=256;const p=ca.getContext('2d');p.fillStyle=bg;p.fillRect(0,0,1024,256);p.strokeStyle=fg;p.lineWidth=4;p.strokeRect(20,18,984,220);p.textAlign='center';p.fillStyle=fg;p.font='700 89px Georgia';p.fillText(title,512,sub?120:151,958);if(sub){p.font='36px system-ui';p.fillText(sub,512,185,945)}
 const t=new T.CanvasTexture(ca);t.colorSpace=T.SRGBColorSpace;return new T.MeshBasicMaterial({map:t,side:T.DoubleSide});
}
function tag(title,sub,x,y,z,w,h,ry=0,fg,bg){put(sheet,text(title,sub,fg,bg),x,y,z,w,h,1,0,ry)}
const hemi=new T.HemisphereLight('#e4edf5','#b29a70',1.75);scene.add(hemi);const sun=new T.DirectionalLight('#ffe5c3',2.2);sun.position.set(-34,28,17);scene.add(sun);
function lamp(col,x,y,z,p,dist){const o=new T.PointLight(col,p,dist,1.85);o.position.set(x,y,z);scene.add(o)}
for(let i=0;i<4;i++)lamp('#ffe7be',0,5.3,-8-i*11,74,19);
B(gray,0,-.58,0,125,1,196);
B(stone,0,-.17,12,72,.28,22);
for(let i=0;i<5;i++)B(stone,0,i*.09,3.9-i*.40,35,.095,4.8);
for(let x=-36;x<37;x+=1.2)B(brass,x,.0,11,.026,.018,18);
for(let z=1;z<24;z+=1.25)B(stone,0,.026,z,73,.017,.026);
const archGrey=mat('#d1b49a');
function facadeWindow(x,y,z,w,h,arches=true){
 B(ivory,x,y,z,w+.20,h+.19,.25);B(bg,x,y,z+.142,w,h,.09);B(window,x,y,z+.201,w*.83,h*.91,.045);
 for(const o of [-1,1]){B(green,x+o*w*.335,y,z+.242,w*.27,h*.91,.05);for(let j=-4;j<=4;j++)B(deep,x+o*w*.335,y+j*h*.086,z+.277,w*.24,.035,.016)}
 B(ivory,x,y-h*.52,z+.34,w+.32,.12,.24);
 if(arches){let rx=w/2+.115,yy=y+h/2;for(let i=0;i<20;i++){let a=i*Math.PI/20,b=(i+1)*Math.PI/20;rod(stone,V(x+rx*Math.cos(a),yy+.44*Math.sin(a),z+.13),V(x+rx*Math.cos(b),yy+.44*Math.sin(b),z+.13),.079)}}
}
for(let side of [-1,1]){
 const o=side*19.2;B(sand,o,5,-1.2,25,10,2.1);B(ochre,o,1.03,.05,25,.33,.4);
 for(const y of [2.94,5.20,8.15,9.17,10.1])B(ivory,o,y,.3,25.2,y===10.1?.37:.14,.44);
 for(let j=0;j<8;j++){const x=side*(8.0+j*3.08);facadeWindow(x,3.12,.16,1.52,2.35);facadeWindow(x,6.92,.16,1.49,2.46);B(stucco,x,8.76,.51,1.1,.22,.15)}
 for(let j=0;j<=8;j++){const x=side*(6.45+j*3.08);B(ivory,x,6.7,.41,.23,5.8,.31);B(ochre,x,4.97,.52,.48,.21,.23)}
 for(let j=0;j<100;j++){const x=o-12.1+j*.244;B(j%3?red:redD,x,10.7,-2.6,.23,.085,6.5,.18);B(j%4?red:redD,x,10.7,-8,.23,.085,6.3,-.20)}
 B(redD,o,11.27,-5.52,25.1,.13,.25);
}
for(const s of [-1,1]){
 B(yellow,s*5.0,6.14,-.76,3.28,12.3,1.48);
 B(ivory,s*6.48,5.76,.48,.47,11.15,.44);B(ivory,s*3.22,3.11,.62,.25,5.1,.36);
 for(let j=0;j<2;j++){facadeWindow(s*(4.21+j*1.27),7.11,.37,.80,2.2,false);facadeWindow(s*(4.21+j*1.27),3.55,.37,.83,2.72,false)}
 for(let y of [2.14,5.4,8.54,10.72,11.5])B(ivory,s*5.03,y,.57,3.4,.155,.53);
}
const crown=[[ -6.65,8.75],[6.65,8.75],[6.65,11.42],[5.35,11.42],[5.35,12.19],[4.55,12.19],[3.76,12.75],[2.83,13.38],[1.73,13.82],[0,14.12],[-1.73,13.82],[-2.83,13.38],[-3.76,12.75],[-4.55,12.19],[-5.35,12.19],[-5.35,11.42],[-6.65,11.42]];
flat(sand,crown,.18);for(let i=3;i<crown.length;i++)rod(ivory,V(...crown[i],.30),V(...crown[i-1],.30),.105);
const ap=[];const rx=2.83,ry=3.15,cy=4.1;
for(let i=0;i<=40;i++){let a=i*Math.PI/40;ap.push([Math.cos(a)*rx,cy+Math.sin(a)*ry])}
flat(window,ap,.31);band(0,cy,rx,ry,.27,ivory,.48);band(0,cy,rx+.43,ry+.42,.135,ivory,.47);
for(let i=0;i<13;i++){const a=i*Math.PI/12;rod(ivory,V(0,cy,.49),V(Math.cos(a)*rx,cy+Math.sin(a)*ry,.49),.041)}
B(ivory,0,4.1,.48,5.65,.41,.36);B(deep,0,3.83,.20,5.6,.25,.2);
for(let x of [-2.86,2.86]){B(stucco,x,2.30,.38,.30,4.45,.35);B(ivory,x,3.9,.62,.47,.32,.6)}
B(ivory,0,8.45,.54,7.7,.24,.60);tag('BƯU ĐIỆN','',0,7.88,.61,5.07,.74);
for(let i=0;i<9;i++){const x=(i-4)*.52;B(ivory,x,8.81,.72,.11,.42,.16)}
const disc=new T.CircleGeometry(1,48);put(disc,ivory,0,10.24,.645,1.10,1.10,1);put(disc,stone,0,10.24,.632,1.30,1.30,1);
for(let k=0;k<12;k++){const a=k*Math.PI/6;rod(black,V(Math.sin(a)*.77,10.24+Math.cos(a)*.77,.67),V(Math.sin(a)*.93,10.24+Math.cos(a)*.93,.67),.026)}
rod(black,V(0,10.24,.69),V(-.42,10.57,.69),.038);rod(black,V(0,10.24,.69),V(.47,10.75,.69),.032);
tag('1886 — 1891','',0,11.92,.59,3.7,.56);
for(let s of [-1,1]){B(yellow,s*10.5,4.73,-22.5,.57,9.55,48.5);B(stucco,s*10.05,7.86,-22.5,.38,.27,48.4);B(ivory,s*9.95,1.36,-22.37,.40,.27,47.7);}
B(ochre,0,4.75,-47.12,21.58,9.8,.67);
for(let z=1;z>-48;z-=.60)for(let x=-10;x<10.1;x+=.60){
 const k=Math.round((x+10)/.6),j=Math.round((1-z)/.6),border=k<2||k>31;
 B(border?(j%2?tileRed:tileBlack):((k+j)%2?tileCream:stucco),x,.047,z,.587,.035,.587);
 if(!border&&(j+k)%2===0) B(tileRed,x,.072,z,.143,.008,.143,0,Math.PI/4);
}
let ringGeom;
const roofMat=mat('#efd6a0',{side:T.DoubleSide});const sideVault=mat('#f8e7c2',{side:T.DoubleSide});
for(const [xr,h,m] of [[7.9,5.46,roofMat]]){
 const xyz=[],inds=[];for(let i=0;i<=48;i++){const a=Math.PI*i/48;for(const z of [-47.00,-.65])xyz.push(Math.cos(a)*xr,6.85+Math.sin(a)*h,z);if(i<48){const j=i*2;inds.push(j,j+1,j+2,j+1,j+3,j+2)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(inds);g.computeVertexNormals();scene.add(new T.Mesh(g,m));
}
for(const s of [-1,1])B(sideVault,s*9.17,6.78,-23.75,3,.14,46.4);
for(let i=0;i<11;i++){
 const z=-2.35-i*4.08;
 arc(0,6.65,7.54,5.08,deep,z,.082);arc(0,6.54,7.80,4.69,green,z,.053);
 for(const s of [-1,1]){
 const x=s*7.72;
 put(cyl,tileBlack,x,.26,z,.27,.36,.27);put(cyl,sm,x,3.34,z,.113,6.11,.113);
 for(const y of [.48,.67,1.06,5.7,6.22,6.48])put(cyl,green,x,y,z,.174,.095,.174);
 B(stucco,x,6.48,z,.48,.17,.49);
 arc(0,6.65,7.5,4.98,ivory,z+.05,.037);
 for(let k=0;k<2;k++){const xa=x+k*s*.41;rod(brass,V(xa,6.41,z),V(x+s*.81,7.05,z+.18),.042)}
 B(stucco,s*10.08,6.16,z,.19,.48,2.35);
 for(let j=0;j<4;j++)B(green,s*9.96,5.92+j*.13,z,.044,.033,2.17);
 }
 for(let j=0;j<5;j++){let a=.36+j*.61,x=Math.cos(a)*7.52,y=6.58+Math.sin(a)*4.90;rod(mint,V(x,y,z),V(x,y,z-4.05),.037)}
 if(i%2===0){rod(black,V(0,11.56,z),V(0,7.48,z),.039);O(lit,0,7.46,z,.32,.17,.32);put(torusFallback(),brass,0,7.53,z,.31,.31,.31,Math.PI/2)}
}
function torusFallback(){return ringGeom??=new T.TorusGeometry(1,.085,6,16)} 
for(const s of [-1,1]){
 const wallX=s*9.82;
 // Sightline: vintage wooden booths grouped near the entrance and historic map panels above.
 for(let i=0;i<7;i++){const z=-2.35-i*1.01; B(wood,wallX,1.28,z,.67,2.47,.91);B(brass,wallX-s*.38,1.36,z,.035,2.18,.59);
 B(window,wallX-s*.413,1.68,z,.018,.86,.48);B(parquet,wallX-s*.43,1.03,z,.02,.46,.49);B(ivory,wallX-s*.4,2.35,z,.033,.22,.57);B(black,wallX-s*.43,1.11,z+.18,.024,.042,.04);}
 const x=wallX-s*.5;
 B(wood,x,4.29,-5.4,.17,2.09,5.6);tag(s>0?'SAÏGON':'ĐIỆN TÍN',s>0?'BẢN ĐỒ LỊCH SỬ · XEM NGUỒN':'BẢN ĐỒ LỊCH SỬ · XEM NGUỒN',x-s*.10,4.29,-5.4,5.37,1.90,s>0?-Math.PI/2:Math.PI/2,'#67583f','#d6c3a0');
}
for(const s of [-1,1])for(let j=0;j<8;j++){
 const z=-12-j*3.89;B(wood,s*7.26,.60,z,1.0,1.09,3.25);B(parquet,s*7.25,1.15,z,1.17,.105,3.41);B(brass,s*6.70,.78,z,.044,.56,2.94);
 for(let k=0;k<5;k++)B(ivory,s*7.3,1.216,z-1.15+.49*k,.29,.018,.28,0,(k%3)*.22);
 const lam=s*8.45;rod(brass,V(lam,1.04,z),V(lam,2.22,z),.033);O(lit,lam,2.19,z,.18,.09,.18);
 for(let k=0;k<4;k++)B(parquet,s*4.52+(k%2?.27:-.27),.28,z+(k<2?.72:-.72),.07,.55,.07);
 B(wood,s*4.52,.63,z,.86,.105,1.77);B(parquet,s*4.52,1.0,z-.82,.87,.54,.09);
}
band(0,6.6,7.45,4.93,.34,stucco,-46.6);flat(stucco,[[-7.50,1.0],[7.50,1],[7.50,6.67],[-7.50,6.67]],-46.65);
B(wood,0,.96,-45.79,8.9,1.75,.95);tag('BƯU ĐIỆN THÀNH PHỐ','QUẦY GIAO DỊCH',0,3.2,-46.13,5.28,.97,0,'#f3d8ad','#654a3f');
for(let s of [-1,1]){tag('BƯU THIẾP','',s*5.82,2.8,-45.96,2.46,.57);B(wood,s*5.54,1.53,-45.96,2.5,2.88,.3);for(let j=0;j<6;j++){B(parquet,s*5.54,.36+j*.43,-45.73,2.46,.064,.32);for(let k=0;k<7;k++)B(k%2?tileCream:tileRed,s*5.54-1.03+k*.34,.53+j*.43,-45.56,.24,.24,.039)}}
const foliage=[mat('#4c6844'),mat('#5d7544'),mat('#718454')],bark=mat('#5b5546');
for(const s of [-1,1])for(let k=0;k<4;k++){let x=s*(26+k*4.1),z=15+k%3*5.2;B(ochre,x,.12,z,2.9,.5,2.75);rod(bark,V(x,.2,z),V(x-.5,8,z),.38);for(let j=0;j<9;j++){const a=j*2.4,u=rnd(1.2,3.4),y=rnd(6.0,10.3);rod(bark,V(x,4.8,z),V(x+Math.cos(a)*u,y,z+Math.sin(a)*u),.10);O(foliage[j%3],x+Math.cos(a)*u,y,z+Math.sin(a)*u,rnd(1.1,2.8),rnd(.9,2.5),rnd(1.1,2.45))}}
for(const [g,m,arr] of clusters.values()){const mesh=new T.InstancedMesh(g,m,arr.length);arr.forEach((x,i)=>mesh.setMatrixAt(i,x));mesh.instanceMatrix.needsUpdate=true;scene.add(mesh)}
const shots=[
 {time:0,position:[-22,10.1,41.5],target:[0,7.4,.8],title:'Mặt tiền Công xã Paris',caption:'Bưu điện có hai cánh nhà vàng, cửa chớp xanh và trục giữa cao hơn. Đây vẫn là bưu điện hoạt động.'},
 {time:6,position:[-12,6.9,28],target:[0,8.75,.65],title:'Đồng hồ và mái vòm',caption:'Đồng hồ ở trên trục cửa chính, cạnh dấu mốc 1886–1891. Hoa văn nhỏ được giản lược.'},
 {time:11,position:[-2.2,2.21,9.0],target:[0,2.72,-7.2],title:'Qua bậc tam cấp',caption:'Từ sân phía trước qua cửa lớn vào gian sảnh. Không ghép cảnh trụ sở khác vào mặt tiền.'},
 {time:16,position:[.08,1.7,-3.8],target:[-8.9,4.05,-7.2],title:'Hai bản đồ lịch sử',caption:'Hai bản đồ gần cửa mô tả Sài Gòn và vùng phụ cận (1892) và đường điện tín Nam Kỳ – Campuchia (1936). Bảng trong cảnh chỉ nhận diện, không phải bản đồ gốc.'},
 {time:21,position:[.3,2.04,-11.9],target:[.8,9.06,-30.8],title:'Vòm sắt và hai hàng cột',caption:'Nâng mắt nhìn kết cấu mái vòm, hàng cột sắt xanh và nhịp đèn của gian chính.'},
 {time:27,position:[-.2,1.66,-25],target:[-6.6,1.68,-36.6],title:'Quầy, ghế và bưu thiếp',caption:'Dưới hàng cột sắt là các quầy bưu chính và quầy lưu niệm. Khách có thể tìm tem, bưu thiếp rồi viết và gửi ngay tại bưu điện.'},
 {time:33,position:[0,2.18,-38.5],target:[0,3.25,-46.3],title:'Cuối gian sảnh',caption:'Cuối gian sảnh là hướng nhìn dọc trục hai hàng cột. Tư liệu ghi nhận chân dung Chủ tịch Hồ Chí Minh; bản dựng không sao chép bức chân dung.'}
];
return {id:'buudien',title:'Bưu điện Thành phố',subtitle:'Mặt tiền và gian sảnh công cộng',scene,shots,
 note:'Mặt tiền, đồng hồ, vòm, cột xanh, hai bản đồ lịch sử và khu giao dịch dựng theo tư liệu; kích thước, gạch, màu và bố trí quầy được diễn giải. Bảng tên trong cảnh không sao chép bản đồ hay tranh trưng bày.',
 source:[{title:'Hello HCMC: Bưu điện Thành phố',url:'https://hello.hochiminhcity.gov.vn/vi/discover/buu-dien-thanh-pho'},{title:'Vietnam Post: mặt tiền và nội thất bưu điện',url:'https://vnpost.vn/vi/guong-dien-hinh-hoc-va-lam-theo-bac/buu-dien-tp-ho-chi-minh-lot-top-buu-dien-dep-nhat-the-gioi'}],bounds:{min:[-19,-46],max:[19,38]},
 spawn:{position:[0,1.75,17],target:[0,3.5,-1]},
 allow:(x,z)=>z>-.2?Math.abs(x)<18.9&&z<39:(z> -45&&Math.abs(x)<3.65),
 spots:[{title:'Mặt tiền có đồng hồ',caption:'Cửa trung tâm, đồng hồ và cửa chớp của hai cánh.',position:[-6,1.8,26],target:[0,8.4,.7]},
 {title:'Bản đồ và buồng gỗ',caption:'Hai bảng lịch sử nằm hai bên gần cửa vào, xem ảnh tư liệu để đọc bản đồ gốc.',position:[-.9,1.76,-4.6],target:[-9.4,3.9,-6.11]},
 {title:'Sảnh vòm và quầy bưu thiếp',caption:'Nhìn dọc gian sảnh, với quầy bưu chính và hai hàng cột.',position:[0,1.75,-12.5],target:[0,6.6,-36.5]},
 {title:'Gần quầy giao dịch',caption:'Nhìn ngang qua quầy để phân biệt phần giao dịch và khu bưu thiếp. Bố trí mỗi quầy chỉ là minh họa.',position:[-.12,1.75,-40.1],target:[-5.33,2.14,-45.68]}]};
}
