export function build({T}){
 const scene=new T.Scene(), V=(x,y,z)=>new T.Vector3(x,y,z),m=(color,opts={})=>new T.MeshStandardMaterial({color,roughness:.82,...opts});
 scene.background=new T.Color('#b5acb7');scene.fog=new T.FogExp2('#baa7ac',.0065);
 const shade=new T.HemisphereLight('#dae3ff','#aa7b65',2.22);scene.add(shade);
 const sun=new T.DirectionalLight('#ffd6a7',2.5);sun.position.set(-35,25,-10);scene.add(sun);
 const sand=m('#aaa59d'), ivory=m('#e2d5c0'), dark=m('#4b5554'), iron=m('#283b42'), wood=m('#997255'), grass=m('#55764a'),grass2=m('#688253'),bark=m('#5c5246'),leaf=[m('#5a7954'),m('#6d8350'),m('#4b6e60')],white=m('#ebddc5'),orange=m('#dfaa46'),glass=m('#6e929a',{roughness:.28,metalness:.22}),lamp=m('#ffdab0',{emissive:'#ffbd72',emissiveIntensity:1.25}),water=new T.MeshStandardMaterial({color:'#557e81',roughness:.26,metalness:.29});
 let s=111;const rnd=(a=0,b=1)=>{s=Math.imul(s,1664525)+1013904223|0;return a+(s>>>0)/4294967296*(b-a)};
 const box=new T.BoxGeometry(),ball=new T.SphereGeometry(1,8,5),cyl=new T.CylinderGeometry(1,1,1,9), batches=new Map(),temp=new T.Object3D();
 function add(g,ma,x,y,z,a,b,c,rx=0,ry=0,rz=0){let k=g.id+':'+ma.id;if(!batches.has(k))batches.set(k,[g,ma,[]]);temp.position.set(x,y,z);temp.rotation.set(rx,ry,rz);temp.scale.set(a,b,c);temp.updateMatrix();batches.get(k)[2].push(temp.matrix.clone());}
 const B=(ma,x,y,z,a,b,c,rx=0,ry=0,rz=0)=>add(box,ma,x,y,z,a,b,c,rx,ry,rz);const O=(ma,x,y,z,a,b,c)=>add(ball,ma,x,y,z,a,b,c);
 function line(ma,a,b,w=.04){const diff=b.clone().sub(a),p=a.clone().addScaledVector(diff,.5);let k=cyl.id+':'+ma.id;if(!batches.has(k))batches.set(k,[cyl,ma,[]]);temp.quaternion.setFromUnitVectors(V(0,1,0),diff.clone().normalize());temp.position.copy(p);temp.scale.set(w,diff.length(),w);temp.updateMatrix();batches.get(k)[2].push(temp.matrix.clone());}
 B(sand,-14,-.35,-7,44,.70,154);B(dark,-34,.02,-7,13,.05,154);B(ivory,-1.29,-.39,-7,2.62,.83,154);
 const geom=new T.PlaneGeometry(350,330,90,75);geom.rotateX(-Math.PI/2);const ww=new T.Mesh(geom,water);ww.position.set(171,-.87,-8);scene.add(ww);
 for(let u=-81;u<67;u+=1.18){for(let x=-26;x<.3;x+=1.40)B(x>-3?ivory:sand,x,.014,u,1.377,.035,1.153);}
 for(const z of [-57,-23,11,46]){
  for(let j=0;j<5;j++){const a=j*Math.PI/2.5;O(j%2?grass2:grass,-15+Math.cos(a)*3.8,.046,z+Math.sin(a)*5.2,4.28,.14,4.25);}
  O(grass,-15,.043,z,4.74,.134,5.24);
 }
 for(let z=-81;z<68;z+=2){
  B(iron,-.23,.56,z,.079,1.08,.08);B(iron,-.22,1.09,z,.062,.065,1.98);B(iron,-.23,.56,z,.041,.045,1.98);B(ivory,-.67,.13,z,.52,.26,1.89);
  if(Math.floor(z)%8===3){B(wood,-4.1,.55,z,.49,.094,1.69);B(iron,-4.15,.22,z-.62,.10,.45,.08);B(iron,-4.15,.22,z+.62,.10,.45,.08);}
 }
 function tree(x,z,i){const h=rnd(4.4,7.4),tilt=rnd(-.22,.23);line(bark,V(x,.1,z),V(x+tilt,h,z+.18),.19);for(let j=0;j<8;j++){const a=j*2.4+i,r=rnd(.4,2.62),y=h+rnd(-.2,2.04);line(bark,V(x,h*.61,z),V(x+Math.sin(a)*r,y,z+Math.cos(a)*r),.07);O(leaf[j%3],x+Math.sin(a)*r,y,z+Math.cos(a)*r,rnd(.95,2.2),rnd(1,2.2),rnd(.9,2.5));}}
 for(let i=0;i<13;i++)tree(-25.7,-78+i*12,i);
 for(let i=0;i<10;i++){
  const z=-75+i*15.2;line(iron,V(-4.4,.0,z),V(-4.4,4.4,z),.078);line(iron,V(-4.4,4.32,z),V(-3.39,4.34,z),.058);O(lamp,-3.33,4.34,z,.19,.08,.20);
 }
 for(let i=0;i<8;i++){
  const z=-68+i*18.4,x=-57-rnd(0,15),h=rnd(13,34);B(i%3?m('#9fada7'):glass,x,h/2,z,20,h,16);
  for(let j=1;j<h/1.45;j++){B(ivory,x+10,j*1.45,z,.078,.05,15.86);if(i%3!==0)for(let k=0;k<8;k++)B(glass,x+10.05,j*1.45+.65,z-6.8+k*1.91,.09,.83,1.07);}
 }
 // The opposite shore is a deliberately simplified silhouette, not a skyline reconstruction.
 for(let i=0;i<18;i++){let z=-129+i*15,x=124+rnd(4,24),h=rnd(5,20)+(i%6===1?14:0);B(i%3?m('#84968e'):glass,x,h/2-1,z,9.8,h,11.8);}
 B(grass,149,-.67,-8,55,.5,306);
 // Pontoon and boarding canopy, a representative pier rather than a measured station layout.
 B(iron,5.1,-.4,16,12.7,.54,25);B(wood,4.9,-.095,16,12.5,.11,24.8);B(sand,1.98,.21,15.3,6.6,.13,3.04,.0,0,-.05);
 for(let i=0;i<18;i++){B(iron,10.66,.45,5+i*1.31,.061,1.11,.065);if(i<17)B(iron,10.66,.99,5.65+i*1.31,.051,.041,1.27);}
 for(let z of [7.5,14.6,21.6,27])for(let x of [4.9,8.73])line(iron,V(x,0,z),V(x,3.67,z),.066);
 B(white,6.8,3.58,17,4.81,.21,20.8,0,0,.04);
 function sign(title,x,y,z,w,h,ry=0){
  const cn=document.createElement('canvas');cn.width=512;cn.height=128;const g=cn.getContext('2d');g.fillStyle='#213f44';g.fillRect(0,0,512,128);g.strokeStyle='#fff0cd';g.strokeRect(8,8,496,112);g.fillStyle='#fff0cd';g.font='bold 34px system-ui';g.textAlign='center';g.fillText(title,256,80,467);
  const tx=new T.CanvasTexture(cn);tx.colorSpace=T.SRGBColorSpace;add(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:tx,side:T.DoubleSide}),x,y,z,w,h,1,0,ry)
 }
 sign('GA BUÝT ĐƯỜNG SÔNG',.0,2.37,11.2,4.05,.8,-Math.PI/2);
 const hull=[V(-1.73,-.33,-6.7),V(1.73,-.33,-6.7),V(1.95,-.31,4.5),V(0,-.28,7.15),V(-1.95,-.31,4.5),V(-1.73,.4,-6.7),V(1.73,.4,-6.7),V(2.14,.4,4.85),V(0,.53,7.8),V(-2.14,.4,4.85)];
 const hg=new T.BufferGeometry();hg.setAttribute('position',new T.Float32BufferAttribute(hull.flatMap(x=>x.toArray()),3));hg.setIndex([0,1,6,6,5,0,1,2,7,7,6,1,2,3,8,8,7,2,3,4,9,9,8,3,4,0,5,5,9,4,5,6,7,5,7,9,7,8,9]);hg.computeVertexNormals();
 const hullMesh=new T.Mesh(hg,orange);hullMesh.position.set(12.75,-.25,19);scene.add(hullMesh);
 B(white,12.75,.52,18.3,4.11,.54,10.97);B(white,12.75,2.18,18.46,4.07,.25,10.37);B(glass,12.75,1.28,18.64,3.97,1.27,10.37);
 for(let j=0;j<9;j++)for(const side of [-1,1])B(white,12.75+side*2.0,1.37,14.09+j*1.108,.064,1.34,.048);
 for(const [g,ma,a] of batches.values()){const o=new T.InstancedMesh(g,ma,a.length);a.forEach((v,i)=>o.setMatrixAt(i,v));o.instanceMatrix.needsUpdate=true;scene.add(o)}
 const shots=[
 {time:0,position:[-9,22,50],target:[6,.2,5],title:'Công viên dọc sông',caption:'Dải công viên ven sông kéo từ cột cờ Thủ Ngữ về phía Ba Son. Bản này dựng một đoạn đại diện quanh ga Waterbus.'},
 {time:7,position:[-16,5.6,39],target:[-8,.7,16],title:'Mảng cỏ và đường dạo',caption:'Dải lối lát đá xen mảng cỏ tạo nhịp hình cánh hoa. Không dùng mô hình này để tìm đúng vị trí một ghế hoặc cầu tàu.'},
 {time:14,position:[-3.3,1.8,25],target:[0.5,1.0,13],title:'Men theo lan can',caption:'Phía trong là đường Tôn Đức Thắng, phía ngoài mở ra mặt sông và bờ đối diện.'},
 {time:21,position:[-2.8,1.74,16],target:[10.3,1.46,17.3],title:'Ga buýt đường sông',caption:'Bạch Đằng là đầu tuyến Saigon Waterbus. Mẫu tàu và mái bến được giản lược; không hiện giờ tàu giả.'},
 {time:27,position:[-5.2,2.8,5],target:[22,.6,14.2],title:'Mặt nước Sài Gòn',caption:'Nhìn ra sông và bờ Thủ Thiêm. Đường chân trời xa chỉ dùng diễn giải hướng nhìn.'},
 {time:34,position:[-8.2,9.2,-9],target:[35,1.56,10.8],title:'Kết chặng ven sông',caption:'Từ Bạch Đằng có thể nối về Nguyễn Huệ. Sơ đồ nối các cảnh không thay cho hướng dẫn đi bộ.'}
 ];
 return {id:'bachdang',title:'Bến Bạch Đằng',subtitle:'Công viên ven sông và ga Waterbus',scene,shots,bounds:{min:[-26,-76],max:[-.6,63]},spawn:{position:[-3.9,1.7,27],target:[0,1,10]},
 allow:(x,z)=>x> -24&&x<-.67&&z>-74&&z<63,
 spots:[{title:'Đường dạo ven sông',caption:'Đá lát, mảng cỏ và tầm nhìn về phía bờ đối diện.',position:[-7.5,1.7,33],target:[-1,1.1,18]},
 {title:'Ga Waterbus',caption:'Điểm đầu tuyến buýt sông; xem nguồn của đơn vị vận hành nếu định đi.',position:[-2.7,1.7,14.5],target:[9.1,1.2,19]},
 {title:'Hướng nhìn Thủ Thiêm',caption:'Tầm nhìn đại diện, không dùng để nhận diện từng tòa nhà.',position:[-1.2,1.70,5.2],target:[74,1.30,5.2]}],
 animate(t){const a=geom.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i);a.setY(i,.048*Math.sin(x*.35+z*.36+t*.75)+.034*Math.sin(z*.62-x*.5-t*.99))}a.needsUpdate=true;geom.computeVertexNormals()},
 note:'Dựng đoạn công viên quanh ga Waterbus theo ảnh và hướng hai bờ; nén khoảng cách, diễn giải mảng cỏ và đơn giản tàu/bến. Không mô hình hóa chính xác cột cờ, thành phần cao ốc hay toàn bộ công viên.',
 source:[{title:'Hello HCMC: Bến Bạch Đằng',url:'https://hello.hochiminhcity.gov.vn/vi/discover/ben-bach-dang'},{title:'Ảnh hiện trường công viên sau chỉnh trang',url:'https://nld.com.vn/thoi-su/tp-hcm-dien-mao-moi-cua-cong-vien-me-linh-va-cong-vien-ben-bach-dang-20220317094638954.htm'}]};
}
