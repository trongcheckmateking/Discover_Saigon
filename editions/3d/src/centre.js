export function build({T}){
 const scene=new T.Scene(), V=(x,y,z)=>new T.Vector3(x,y,z), m=(color,b={})=>new T.MeshStandardMaterial({color,roughness:.74,...b}), vscene=(color)=>new T.Color(color);
 scene.background=vscene('#9caac0');scene.fog=new T.FogExp2('#9fb1c1',.010);
 scene.add(new T.HemisphereLight('#dae4ff','#b3a08e',2));
 const key=new T.DirectionalLight('#fff0db',2);key.position.set(-22,25,-4);scene.add(key);
 const concrete=m('#95a0a2'),light=m('#dcd9cc'),grey=m('#525e68'),black=m('#28333c'), glass=m('#597d92',{roughness:.31,metalness:.25}), mirror=m('#8eacb9',{roughness:.24,metalness:.31}),sea=m('#293f59',{roughness:.18,metalness:.42}),glint=m('#e8d4b0',{emissive:'#f9d9a9',emissiveIntensity:.69}),red=m('#b62f3a',{emissive:'#c62d3b',emissiveIntensity:.23}),wood=m('#7a5b46'),soil=m('#606b62'),stone=m('#d8d0be'),warm=m('#dfc3a3'),pale=m('#f3e7d3'),step=m('#7f8f96'),green=m('#528072'),greens=[m('#557756'),m('#6d875f'),m('#779272')],wall=m('#f0eae0');
 let seed=651122;const rnd=(a,b)=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return a+(b-a)*(seed>>>0)/4294967296};
 const bx=new T.BoxGeometry(),pl=new T.PlaneGeometry(),cy=new T.CylinderGeometry(1,1,1,8),sp=new T.SphereGeometry(1,8,6),batches=new Map(),u=new T.Object3D();
 function g(geo,mat,x,y,z,w,h,d,rx=0,ry=0,rz=0){let k=geo.id+':'+mat.id;if(!batches.has(k))batches.set(k,[geo,mat,[]]);u.position.set(x,y,z);u.rotation.set(rx,ry,rz);u.scale.set(w,h,d);u.updateMatrix();batches.get(k)[2].push(u.matrix.clone());}
 const B=(mat,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>g(bx,mat,x,y,z,w,h,d,rx,ry,rz),O=(mat,x,y,z,w,h,d)=>g(sp,mat,x,y,z,w,h,d);
 function rod(mat,a,b,w){let dir=b.clone().sub(a),mid=a.clone().lerp(b,.5),k=cy.id+':'+mat.id;if(!batches.has(k))batches.set(k,[cy,mat,[]]);u.position.copy(mid);u.quaternion.setFromUnitVectors(V(0,1,0), dir.clone().normalize());u.scale.set(w,dir.length(),w);u.updateMatrix();batches.get(k)[2].push(u.matrix.clone())}
 function sign(title,sub,x,y,z,w,h,ry=0,fg='#f3efdf',bg='#293743'){
  const cv=document.createElement('canvas');cv.width=768;cv.height=186;const p=cv.getContext('2d');p.fillStyle=bg;p.fillRect(0,0,768,186);p.textAlign='center';p.fillStyle=fg;p.font='bold 68px system-ui';p.fillText(title,384,sub?88:115,719);
  if(sub){p.font='31px system-ui';p.fillText(sub,384,143,716)}
  const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;g(pl,new T.MeshBasicMaterial({map:tx,side:T.DoubleSide}),x,y,z,w,h,1,0,ry);
 }
 function ptslight(x,y,z,power,range){const l=new T.PointLight('#ffe5bd',power,range,1.8);l.position.set(x,y,z);scene.add(l)}
 B(grey,0,-.5,16,210,.82,190);B(concrete,-6,-.26,8,99,.49,15);
 for(let x=-50;x<50;x+=2.02)for(let z=.8;z<16;z+=1.38)B((x+z)%4<.9?light:concrete,x,.005,z,1.98,.025,1.35);
 B(grey,0,-.02,22,109,.05,12.1);
 for(let j=-10;j<=10;j++)B(light,j*4.5,.007,22,2.3,.028,.077);
 for(let j=0;j<12;j++)B(light,24+j*.5,.016,18,.27,.026,4.5);
 // Low, patterned glazed podium on Lê Lợi. This section is drawn from street references.
 B(black,0,8.95,-8.2,59,17.9,16.0);B(grey,0,1.46,-.24,59,3.0,.16);B(stone,0,.09,1.08,60.5,.176,3.2);
 B(concrete,-14,4.28,.2,29,.335,1.9);B(black,16,4.24,.99,20,.18,3.9);
 for(let x=-29;x<=29;x+=1.58){
  B(black,x,9.4,.11,.059,16.60,.178);
  B(glass,x,2.37,.09,1.50,4.54,.084);
  for(let f=0;f<6;f++){
   const y=5.40+f*2.18; B((f+Math.round(x))%5>1?mirror:glass,x,y,.112,1.52,2.093,.108);
   for(let j=0;j<2;j++)for(let k=0;k<3;k++){
    const col=(Math.round(rnd(0,9))+j+k)%5>=3?glint:sea, xx=x+(-.37+.73*j), yy=y+(-.58+k*.55);
    B(col,xx,yy,.188,.66,.54,.043,0,0,.25*Math.cos(x+f));
   }
  }
 }
 for(let y of [4.29,4.65,6.52,8.86,11.05,13.21,15.42,17.45])B(grey,0,y,.23,59,.057,.21);
 sign('TAKASHIMAYA','',11.6,5.12,.74,12.9,1.41,0,'#dc4350','#263642');
 sign('SAIGON CENTRE','LÊ LỢI · PASTEUR',-18.7,3.98,.77,12.4,1.48,0,'#f3efdf','#2d3d45');
 for(let i=0;i<6;i++){
  const x=8.3+i*1.53;B(concrete,x,1.73,.28,.12,3.4,.16);B(glint,x+.36,3.12,.27,.84,.080,.081);B(iron(),x+.46,1.14,.35,.031,.39,.05);
 }
 function iron(){return black}
 for(const [x,w,h,z] of [[17,17,45,-12],[-15,13,30,-13],[.3,14,63,-21]]){
  B(sea,x,h/2+3,z,w,h,12);for(let y=7;y<h+2;y+=2.1)B(black,x,y,z+6.07,w,.066,.09);
  for(let j=x-w/2;j<x+w/2;j+=1.43)B(mirror,j,h/2+3,z+6.09,.102,h,.080);
 }
 for(let i=0;i<8;i++){
  const x=-44+i*13.2,z=12.6;g(cy,soil,x,.17,z,.90,.33,.90);rod(wood,V(x,.25,z),V(x+.15,5.8,z),.18);
  for(let j=0;j<7;j++){const y=5+rnd(0,3),ox=rnd(-2.1,2.1),oz=rnd(-1.7,1.7);rod(wood,V(x,4,z),V(x+ox,y,z+oz),.046);O(greens[j%3],x+ox,y,z+oz,rnd(.79,1.98),rnd(.95,1.98),rnd(.83,1.93));}
 }
 ptslight(11.8,3.13,2,35,15);ptslight(-17.9,3.6,2,22,13);

 // Separate inset: explanatory model of atrium functions, not the completed 2026 design.
 const Q=-120,F=4.55,edgeZ=13.70,runEdge=11.79;
 const railGlass=m('#8cb5bd',{roughness:.35,transparent:true,opacity:.42,depthWrite:false,side:T.DoubleSide}),floorJoint=m('#a79c89'),trim=m('#51565a');
 const floorY=i=>i===0?.014:i*F+.185;
 const flights=[{x:-4.55,dir:1},{x:0,dir:-1},{x:4.55,dir:1},{x:8.45,dir:-1}];
 const landingHalf=1.17;
 function galleryRail(y,side,tier){
  // Leave clear openings where a flight arrives or departs. Never run glazing across a landing.
  const gate=flights.flatMap(({x,dir},i)=>((tier===i+1&&side===dir)||(tier===i&&side===-dir))?[[x-landingHalf,x+landingHalf]]:[]).sort((a,b)=>a[0]-b[0]);
  const parts=[];let cur=-11.02;
  for(const [l,r] of gate){if(l-cur>.04)parts.push([cur,l]);cur=r;}
  if(11.02-cur>.04)parts.push([cur,11.02]);
  for(const [l,r] of parts){
    const x=(l+r)/2,w=r-l,z=Q+edgeZ*side;
    B(railGlass,x,y+.56,z,w,.92,.035);B(step,x,y+1.065,z,w,.065,.085);
    for(let xx of [l,r])B(step,xx,y+.51,z,.067,1.025,.071);
  }
 }
 B(stone,0,-.14,Q,47,.28,43);
 for(let x=-22;x<22;x+=1.34)for(let z=Q-21;z<Q+21;z+=1.34)B((Math.round(x+z)%5===0)?warm:pale,x,.005,z,1.31,.015,1.31);
 for(const e of [-1,1])B(floorJoint,e*10.65,.016,Q,.106,.014,35.31);
 for(let side of [-1,1]){
  B(wall,side*23,13.25,Q,.7,26.5,43);
  // Shop canopies attach to the wall; a narrow beam and posts take their outer edge.
  B(wood,side*17.2,2.92,Q,11.7,.232,36.2);
  B(trim,side*11.38,2.827,Q,.15,.15,36.31);
  for(let i=0;i<6;i++){
    const z=Q-15+i*6;
    B(trim,side*11.38,1.42,z,.164,2.851,.164);
    B(floorJoint,side*11.38,.050,z,.43,.11,.43);
    B(concrete,side*17.11,2.798,z,11.58,.21,.223);
    B(glint,side*14.92,2.748,z,2.87,.045,.121);
    B(stone,side*11.63,.145,z+1.243,.46,.288,1.23);
    for(let j=0;j<6;j++)B(wood,side*11.63,.301,z+.71+j*.212,.46,.047,.174);
  }
  for(let tier=1;tier<=4;tier++){
   let y=tier*4.55;
   B(pale,side*17,y,Q,12,.37,38);
   B(pale,0,y,Q+side*16.4,23,.37,5.4);
   B(railGlass,side*11,y+.73,Q,.025,.94,37.7);
   B(step,side*10.97,y+1.27,Q,.074,.06,38);
   for(let z=Q-18;z<Q+18;z+=1.65)B(step,side*10.98,y+.77,z,.057,.96,.052);
   galleryRail(floorY(tier),side,tier);
   for(let f=0;f<6;f++){
    const z=Q-15+f*6;B(grey,side*22.44,y+2.05,z,.13,3.97,4.62);B((f+tier)%3?mirror:sea,side*22.35,y+2.08,z,.12,3.53,4.12);
    B(glint,side*20.75,y+3.91,z,2.18,.053,3.96);
   }
  }
 }
 B(wall,0,12.45,Q-20.9,46.5,24.9,.62);B(wall,0,12.45,Q+21,46.5,24.9,.62);
 B(pale,0,22.3,Q,47,.44,43);
 for(let i=0;i<10;i++)B(glint,-19.8+i*4.38,22.01,Q,2.01,.09,39.8);
 for(let i=0;i<3;i++)ptslight(i*10-9.3,6,Q+2-i*4.45,74,21);
 // A complete circuit: four flights attach to the same structural slabs as the
 // balconies. The flights start from the floor, reach the landing flush, and the
 // only breaks in the gallery rails are their stair-width entrances.
 function stairs({x,dir},tier){
  const y=floorY(tier),upper=floorY(tier+1),rise=upper-y,z0=Q-dir*runEdge,z1=Q+dir*runEdge;
  const count=27,len=Math.abs(z1-z0),tread=len/count;
  for(const [tierLevel,Y,Z,side] of [[tier,y,z0,-dir],[tier+1,upper,z1,dir]]){
   const outer=Q+side*(edgeZ+.32),L=Math.abs(outer-Z),zc=(Z+outer)/2;
   B(stone,x,Y-.146,zc,2*landingHalf,.292,L+.05);
   // Bearing at the connection and joists extend into the terrace slab.
   B(concrete,x,Y-.29,outer,2*landingHalf+.18,.44,.65);
   for(const e of [-1,1]){
    B(grey,x+e*.861,Y-.315,zc,.21,.48,L+.56);
    B(railGlass,x+e*1.13,Y+.52,zc,.039,.96,L+.006);
    rod(black,V(x+e*1.13,Y+1.055,Z),V(x+e*1.13,Y+1.055,outer-.29*side),.044)
   }
   // Yellow/bronze comb stripes are visually distinct from treads.
   B(warm,x,Y+.001,Z+side*.121,2.185,.012,.066);
  }
  for(let i=0;i<count;i++){
    const f=(i+1)/count,yy=y+rise*f,z=z0+(i+.5)*tread*dir;
    B(i%3===0?grey:step,x,yy-.139,z,2.15,.278,tread+.033);
    B(concrete,x,yy-.021,z-dir*tread*.461,2.132,.025,.027);
  }
  const pitch=-Math.atan2(rise,z1-z0);
  for(const side of [-1,1]){
   const sx=x+side*.86,rx=x+side*1.13;
   B(grey,sx,(y+upper)/2-.276,Q,.228,.53,Math.hypot(rise,len)+.14,pitch);
   rod(black,V(rx,y+1.055,z0),V(rx,upper+1.055,z1),.050);
   for(let h=0;h<=14;h++){
    const f=h/14,base=y+rise*f,zz=z0+(z1-z0)*f;
    rod(step,V(rx,base+.043,zz),V(rx,base+1.01,zz),.038);
   }
   // Intermediate guard bars connect all the posts without changing the tread clearance.
   rod(step,V(rx,y+.43,z0),V(rx,upper+.43,z1),.026);
   rod(step,V(rx,y+.70,z0),V(rx,upper+.70,z1),.022);
  }
 }
 flights.forEach(stairs);
  for(let i=0;i<6;i++){
  const x=(i%2?1:-1)*(14.5+rnd(0,2.5)),z=Q+(Math.floor(i/2)-1)*7.2;
  B(wood,x,.55,z,3.6,1.05,2.7); B(pale,x,1.10,z,3.7,.088,2.85);for(let j=0;j<6;j++){const a=x-1.5+j*.59;B([red,green,black,warm][(j+i)%4],a,1.35,z,.35,.51,.27);B(wood,a,1.65,z,.17,.1,.25);}
 }
 // Event sample furniture is deliberately unbranded, not a permanent tenant list.
 const displayZ=Q-8.7;
 B(warm,-14.96,.025,displayZ,6.93,.047,5.52);
 B(wood,-15.41,.60,displayZ,3.76,1.13,.92);
 B(pale,-15.41,1.201,displayZ,3.89,.095,1.06);
 for(const x of [-17.10,-13.73]){
  B(grey,x,1.56,displayZ-1.42,.087,3.12,.086);
  B(glint,x,3.01,displayZ-.61,.37,.07,1.63);
 }
 sign('TRƯNG BÀY','GÓC MINH HỌA',-15.41,2.11,displayZ-1.39,3.38,1.05,0,'#332d2a','#ead8b7');
 sign('SẢNH SỰ KIỆN L1','MINH HỌA CÔNG NĂNG · KHÔNG PHẢI MẶT BẰNG',0,4.02,Q+17.28,13.75,.85,Math.PI,'#293743','#eee2d2');
 sign('CÁC TẦNG MUA SẮM','ĂN UỐNG · SỰ KIỆN · DỊCH VỤ',13.61,7.21,Q-13.75,5.26,.88,Math.PI/2,'#fff3df','#374e56');
 for(const [gg,ma,arr] of batches.values()){const b=new T.InstancedMesh(gg,ma,arr.length);for(let i=0;i<arr.length;i++)b.setMatrixAt(i,arr[i]);b.instanceMatrix.needsUpdate=true;scene.add(b)}
 const shots=[
 {time:0,position:[-18,5.2,34],target:[0,8.1,0],title:'Saigon Centre trên Lê Lợi',caption:'Trung tâm thương mại số 65 Lê Lợi; mặt kính và các ô sáng được dựng theo tư liệu đường phố.'},
 {time:6,position:[-10,3.2,20],target:[3.5,9.7,.18],title:'Khối đế kính',caption:'Mặt phố thấp hơn các khối tháp phía sau; cửa kính và lớp ốp sáng phân biệt mặt tiền với dãy nhà cũ ở trung tâm.'},
 {time:12,position:[6.8,1.75,10.7],target:[12.3,4.5,.4],title:'Lối vào Takashimaya',caption:'Takashimaya là cửa hàng bách hóa bên trong Saigon Centre, không phải một địa điểm đứng riêng.'},
 {time:17,position:[12.6,1.76,5.25],target:[13.4,2.85,.15],title:'Ngay trước cửa kính',caption:'Tầng của cửa hàng được ghi B2–L3 trong danh bạ trung tâm. Quầy và lối vào trong mô hình không phải sơ đồ chỉ đường.'},
 {time:18.0,cut:true,position:[0,1.80,Q+14],target:[0,5.85,Q+1],title:'Mô hình minh họa sảnh sự kiện',caption:'Sảnh sự kiện L1 có thật, nhưng đã được thông báo cải tạo năm 2026. Phần dưới minh họa công năng chứ không khẳng định diện mạo mới.'},
 {time:21.8,position:[1.95,1.78,Q+8.2],target:[-13.7,2.7,Q-6.8],title:'Góc trưng bày minh họa',caption:'Sảnh L1 từng tổ chức các sự kiện như tuần văn hóa Nhật Bản. Quầy mẫu, đèn và vật trưng bày trong cảnh chỉ để giải thích công năng.'},
 {time:26,position:[8.9,3.3,Q+9.5],target:[-2.2,4.1,Q-2.5],title:'Thang nối các vành sảnh',caption:'Nhìn theo đầu bậc: mỗi nhịp tiếp vào chiếu nghỉ, rồi tới hành lang tầng trên. Đây là kết cấu minh họa, không phải lộ trình thực tế.'},
 {time:30.9,position:[9.41,10.96,Q+7.35],target:[-3.14,4.37,Q-1.28],title:'Lên ngang vành sảnh',caption:'Chiếu nghỉ bám vào sàn; ở đầu thang, lan can chừa lối đi tiếp.'},
 {time:33,position:[12.11,11.08,Q+6.2],target:[-7.6,3.55,Q-3],title:'Nhìn từ vành sảnh',caption:'Trong trung tâm thật, xem bảng tên tầng và danh bạ để tìm khu mua sắm, ăn uống hoặc sự kiện.'}];
 return {id:'centre',title:'Saigon Centre · Takashimaya',subtitle:'Mặt tiền Lê Lợi và góc giải thích sảnh L1',scene,shots,spawn:{position:[3.5,1.74,12.4],target:[12.6,5.48,0]},bounds:{min:[-29,-139],max:[29,34]},
 allow:(x,z,y)=>z<Q+21?(y<2.2?z>Q-18.1&&z<Q+18.1&&Math.abs(x)<11:y>10.4&&y<11.5&&x>11.4&&x<20.4&&Math.abs(z-Q)<17.84):Math.abs(x)<29&&z>2&&z<32,
 spots:[{title:'Mặt tiền từ Lê Lợi',caption:'Khối kính Lê Lợi, không gán bố cục cho các cửa hàng riêng.',position:[-14,1.75,16],target:[2,6.6,.18]},
 {title:'Lối vào Takashimaya',caption:'Trang danh bạ của Saigon Centre xác định B2–L3.',position:[10,1.75,7],target:[12,4.52,.50]},
 {title:'Sảnh sự kiện L1 · Minh họa',caption:'Một mô hình giải thích sảnh thông tầng và quầy sự kiện, không phải hiện trạng sau cải tạo.',position:[0,1.74,Q+13],target:[0,5.3,Q]},
 {title:'Khu trưng bày mẫu',caption:'Nhìn dọc sảnh đến mô hình quầy sự kiện. Không xác định vị trí và bố trí thực tế.',position:[-9.78,1.74,Q-4.3],target:[-15.41,1.85,Q-8.7]},
 {title:'Vành sảnh, nhìn xuống',caption:'Một góc giải thích chiếu nghỉ, lan can và hành lang. Chọn điểm khác để xuống lại tầng trệt.',position:[12.11,11.08,Q+6.2],target:[-7.6,3.55,Q-3]}],
 note:'Mặt tiền dựng tay sau khi xem ảnh công trình, giản lược hoa văn và màu. Saigon Centre thông báo cải tạo sảnh sự kiện năm 2026; chưa xác minh đủ hình ảnh sau cải tạo nên phần nội thất chỉ là minh họa công năng, không phải bản dựng hiện trạng, sơ đồ tầng, thương hiệu hoặc giờ mở cửa.',
 source:[{title:'Saigon Centre · Takashimaya, tầng B2–L3',url:'https://shopping.saigoncentre.com.vn/en/store-directory/takashimaya'},{title:'Saigon Centre · thông báo cải tạo sảnh năm 2026',url:'https://shopping.saigoncentre.com.vn/vi/dang-dien-ra/hanh-trinh-10-nam-cung-don-cho-dien-mao-moi'},{title:'Keppel · sử dụng sảnh cho sự kiện Nhật Bản tháng 7/2026',url:'https://www.keppel.com/realestate/vn/en/media-releases/07-2026-unveilling-a-vibrant-world-of-japanese-pop-culture/'},{title:'Hồ sơ thi công · ảnh mặt tiền Takashimaya',url:'https://ac-electric.com.vn/du-an/van-phong-can-ho/takashimaya'}]};
}
