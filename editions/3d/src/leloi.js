import {roadFleet} from "./road-vehicles.js";
export function build({T}){
 const scene=new T.Scene(), V=(x,y,z)=>new T.Vector3(x,y,z);
 scene.background=new T.Color('#b9c5ce');scene.fog=new T.FogExp2('#b8c6c9',.0084);
 scene.add(new T.HemisphereLight('#dbedff','#a69178',2.02));
 const sun=new T.DirectionalLight('#ffe1b0',2.05);sun.position.set(-42,34,7);scene.add(sun);
 let seed=18165;const random=(a=0,b=1)=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return a+(b-a)*(seed>>>0)/4294967296}; const sel=a=>a[Math.floor(random(0,a.length))];
 const material=(color,p={})=>new T.MeshStandardMaterial({color,roughness:.82,...p});
 const glint=material('#ffe7ba',{emissive:'#ffd18a',emissiveIntensity:.45});
 const asphalt=material('#4c5458'),light=material('#c6c7bd'),kerb=material('#d7d5c6'),earth=material('#546249'),grass=[material('#557650'),material('#6d8754'),material('#88a770')],black=material('#25333a'),steel=material('#778985'),glass=material('#5b889b',{roughness:.25,metalness:.27}),shade=material('#314b5e'),window=material('#80a6b7',{roughness:.32,metalness:.32}),clothes=[material('#a76757'),material('#e3cc9a'),material('#43796e'),material('#4f647e'),material('#a59b9e')],skin=material('#b98c71'),faint=material('#738489'),tile=[material('#adada6'),material('#b5b4a9'),material('#bdbcaf'),material('#aaa499')],slate=[material('#b28a62'),material('#a79882'),material('#b5a48a'),material('#958e84'),material('#7d9e9b')];
 function grain(base,one,two){
  const c=document.createElement('canvas');c.width=c.height=256;const p=c.getContext('2d');p.fillStyle=base;p.fillRect(0,0,256,256);
  for(let j=0;j<10700;j++){p.fillStyle=j%3?one:two;p.globalAlpha=.04+.19*random();p.fillRect(random(0,256),random(0,256),random(.75,4),random(.7,2.6));}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;
 }
 asphalt.map=grain('#a5a6a4','#433d3b','#e4e5dc');asphalt.map.repeat.set(5,30);
 for(const ma of tile)ma.map=grain('#b7b6b0','#5e5a53','#f0ebd9');
 const glassCloth=grain('#d1d7d6','#879a9d','#f1f4e8');glass.map=glassCloth;
 const paint=[material('#b74d46'),material('#3d758d'),material('#ead5b1'),material('#7b9995'),material('#9cab6c'),material('#d8d6d8')], halo=[material('#fb5141',{emissive:'#ff2217',emissiveIntensity:2.2}),material('#ffd36a',{emissive:'#ffba22',emissiveIntensity:2}),material('#5cf39d',{emissive:'#2af271',emissiveIntensity:2.2})], darkBulb=material('#34433e');
 const Gbox=new T.BoxGeometry(),gOrb=new T.SphereGeometry(1,8,5),gTub=new T.CylinderGeometry(1,1,1,10),gPlane=new T.PlaneGeometry(),gTorus=new T.TorusGeometry(1,.12,6,18);
 const groups=new Map(),u=new T.Object3D();
 function put(g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){let k=g.id+':'+m.id;if(!groups.has(k))groups.set(k,[g,m,[]]);u.position.set(x,y,z);u.rotation.set(rx,ry,rz);u.scale.set(w,h,d);u.updateMatrix();groups.get(k)[2].push(u.matrix.clone())}
 const B=(m,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>put(Gbox,m,x,y,z,w,h,d,rx,ry,rz),O=(m,x,y,z,w,h,d)=>put(gOrb,m,x,y,z,w,h,d);
 function tube(m,a,b,w){const d=b.clone().sub(a),p=a.clone().lerp(b,.5),k=gTub.id+':'+m.id;if(!groups.has(k))groups.set(k,[gTub,m,[]]);u.position.copy(p);u.quaternion.setFromUnitVectors(V(0,1,0),d.clone().normalize());u.scale.set(w,d.length(),w);u.updateMatrix();groups.get(k)[2].push(u.matrix.clone())}
 function sign(title,sub,x,y,z,w,h,ry=0,fg='#eceddf',bg='#2b5660'){
  const d=document.createElement('canvas');d.width=512;d.height=182;const c=d.getContext('2d');c.fillStyle=bg;c.fillRect(0,0,512,182);c.textAlign='center';c.fillStyle=fg;c.font='bold 59px system-ui';c.fillText(title,256,sub?80:110,485);
  if(sub){c.font='28px system-ui';c.fillText(sub,256,134,469)}
  const t=new T.CanvasTexture(d);t.colorSpace=T.SRGBColorSpace;put(gPlane,new T.MeshBasicMaterial({map:t,side:T.DoubleSide}),x,y,z,w,h,1,0,ry);
 }
 // Local axes are aligned with the segment, not cardinal axes. Block length and lane divisions are simplified.
 B(asphalt,0,-.32,0,178,.62,220);B(asphalt,0,.002,0,19.9,.010,197);
 for(const s of [-1,1]){
  for(let j=0;j<2;j++){
   const a=s*(j===0?53.8:-54.05);
   B(tile[0],s*14.23,.105,a,8.93,.21,88.86);
   B(kerb,s*9.862,.13,a,.191,.26,88.86);
  }
  // two sidewalk segments on each side, cut back at the crossing.
  for(let z=-97;z<98;z+=1.05)if(Math.abs(z)>9.25)for(let x=10.02;x<18.2;x+=1.02)B(sel(tile),s*x,.22,z,.99,.035,1.020);
  for(let z=-98;z<99;z+=4.85)if(Math.abs(z)>9.4)B(light,s*5.65,.019,z,.077,.012,2.01);
  for(let i=0;i<11;i++){const x=-8.65+i*1.72;B(light,x,.028,s*7.12,1.04,.018,3.11)}
  B(light,0,.026,s*9.55,19.08,.016,.33);
  B(tile[1],s*46.1,.109,-7.11,54,.211,1.98);
  B(tile[1],s*46.1,.109,7.11,54,.211,1.98);
  for(let j=0;j<8;j++)B(light,s*11.2,.028,-5.3+j*1.45,2.6,.018,.70);
  B(light,s*14.1,.026,0,.33,.016,11.50);
  for(let i=0;i<5;i++)B(sel(tile),s*(9.64+.79*i),.251,s*(8.54+.56*i),.79,.016,.55);
  for(let k=0;k<10;k++){B(kerb,s*(9.78+.155*k),.257,s*8.58,.100,.026,.44);B(tile[3],s*(10.43+.137*k),.257,s*9.34,.105,.013,.39);}
 }
 for(let z of [-78,-52,-28,28,53,78]){
  B(kerb,0,.155,z,2.72,.31,19.34);B(earth,0,.32,z,2.39,.10,18.96);
  for(let i=0;i<33;i++){const x=random(-1.04,1.04),zz=z+random(-9,9),j=sel(grass);O(j,x,random(.38,.49),zz,random(.17,.32),random(.11,.24),random(.18,.32));
   O(sel(paint),x,random(.53,.73),zz,random(.075,.14),.073,random(.075,.14));}
 }
 for(const s of [-1,1]){
  for(let j=0;j<12;j++){
   const z=-88+j*16;if(Math.abs(z)<10)continue;const x=s*13.95,h=random(4.8,7.55);B(earth,x,.09,z,1.81,.18,1.76);tube(slateBark(),V(x,.18,z),V(x+.16,h,z+.07),.18);
   for(let k=0;k<8;k++){const a=k*2.4,dx=Math.cos(a)*random(1.08,2.44),dz=Math.sin(a)*random(1.09,2.47),y=h+random(-.8,1.83);tube(slate[1],V(x,h*.6,z),V(x+dx,y,z+dz),.063);O(sel(grass),x+dx,y,z+dz,random(.92,1.9),random(.78,1.61),random(.90,1.81));}
  }
  for(let z=-83;z<90;z+=18)if(Math.abs(z)>13){
   tube(steel,V(s*10.65,.2,z),V(s*10.65,7.75,z),.085);tube(steel,V(s*10.65,7.65,z),V(s*8.58,7.79,z),.075);B(light,s*8.44,7.78,z,.63,.11,.33);
   if(Math.abs(z)>22){B(slate[2],s*11.5,.66,z+.7,.92,.89,.58);B(steel,s*11.5,1.10,z+.7,.97,.04,.62);B(black,s*10.98,.79,z+.68,.027,.25,.34);}
  }
 }
 function slateBark(){return slate[1]}
 function building(s,z,j){
  const h=7+random(2,10),x=s*23.1,w=9.4,d=6.27,mat=sel(slate);
  B(mat,x,h/2,z,w,h,d);B(kerb,x,h+.05,z,w+.28,.26,d+.12);B(black,s*18.32,1.68,z,.13,3.26,5.23);
  for(let y=2.12;y<h-1;y+=2.5){
   for(let i=-1;i<=1;i++){B(kerb,s*18.28,y+1.38,z+1.47*i,.16,1.56,.91);B(i%2?glass:shade,s*18.17,y+1.38,z+1.47*i,.095,1.42,.75);}
   B(mat,s*18.13,y+2.15,z,.47,.168,5.98);
  }
  const y=3.12;B(sel(clothes),s*17.88,y,z,1.65,.10,5.32,0,0,.13*s);
  B(light,s*17.16,2.91,z,.13,.16,5.30);
  for(let i=-2;i<=2;i++)B(window,s*18.19,1.48,z+i*.95,.071,2.62,.78);
  sign(j%4===0?'CÀ PHÊ':j%4===1?'CỬA HÀNG':j%4===2?'HIỆU SÁCH':'DỊCH VỤ','LÊ LỢI',s*18.11,3.87,z,3.78,.83,s>0?-Math.PI/2:Math.PI/2);
 }
 for(let z=-90,j=0;z<=92;z+=6.6,j++)for(const s of [-1,1])if(Math.abs(z)>11&&!(s>0&&z<-15&&z>-54))building(s,z,j);
 // Glazed Lê Lợi/Pasteur anchor, separate from the dedicated Saigon Centre chapter.
 B(shade,25.5,10.7,-33.6,14,21.4,38.3);
 for(let z=-52;z<-14;z+=1.55)for(let j=0;j<8;j++){
  B(j%2?glass:window,18.415,2.5+j*2.23,z,.094,2.11,1.46);
  if(j<6)B(light,18.352,2.57+j*2.23,z-.31,.021,1.10,.24);
 }
 B(black,18.07,4.21,-36.12,.82,.28,13.7);sign('SAIGON CENTRE','LÊ LỢI · PASTEUR',17.58,5.24,-30.82,9.3,1.25,-Math.PI/2,'#f4eedb','#2f4654');
 sign('ĐƯỜNG LÊ LỢI','',-10.85,2.83,-10.25,2.59,.62,0);
 sign('ĐƯỜNG PASTEUR','',-10.77,2.71,-10.29,2.56,.62,Math.PI/2);
 // Sheltered stopping bay is illustrative: no assigned public bus number or timetable.
 B(kerb,12.72,.26,27,4.75,.04,9.2);
 for(const z of [23.1,30.9]){tube(steel,V(14.57,.25,z),V(14.57,3.30,z),.066);tube(steel,V(11.82,.25,z),V(11.82,3.29,z),.066);}
 B(steel,13.2,3.23,27,3.19,.14,8.6,0,0,-.045);B(glass,14.54,1.76,27.3,.036,2.65,7.35);
 B(slate[1],13.84,.74,26,1.06,.101,2.91);sign('XE BUÝT','MÔ PHỎNG',11.45,2.77,28,.91,.90,-Math.PI/2,'#eff3e1','#336953');
 const signals=[];
 function installSignal(x,z,yaw,side){
  const tx=(a,b)=>x+a*Math.cos(yaw)+b*Math.sin(yaw),tz=(a,b)=>z-a*Math.sin(yaw)+b*Math.cos(yaw);
  tube(steel,V(x,.25,z),V(x,5.0,z),.099);
  const sx=tx(-1.36,0),sz=tz(-1.36,0);
  tube(steel,V(x,4.73,z),V(sx,4.73,sz),.067);
  B(black,sx,4.23,sz,.42,1.18,.28,0,yaw);
  const bulbs=[];
  for(let i=0;i<3;i++){
   const g=new T.Mesh(gOrb,darkBulb);g.position.set(tx(-1.36,.171),4.58-i*.35,tz(-1.36,.171));g.scale.set(.123,.12,.086);g.rotation.y=yaw;scene.add(g);bulbs.push(g);
   B(black,tx(-1.36,.20),4.72-i*.35,tz(-1.36,.20),.29,.063,.21,0,yaw);
  }signals.push({bulbs,side});
 }
 installSignal(10.63,10.56,0,false);installSignal(-10.67,-10.38,Math.PI,false);
 installSignal(-13.10,9.31,-Math.PI/2,true);installSignal(13.07,-9.38,Math.PI/2,true);
 const fleet=[],mov=new Map(),zero=new T.Matrix4(),dest=new T.Matrix4();
 const visual=roadFleet(T,scene);
 function dyn(v,g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0,hinge=0){
  const k=g.id+':'+m.id;if(!mov.has(k))mov.set(k,{g,m,items:[]});
  u.position.set(x,y,z);u.rotation.set(rx,ry,rz);u.scale.set(w,h,d);u.updateMatrix();
  mov.get(k).items.push({v,local:u.matrix.clone(),hinge,x,y,z})
 }
 const DB=(v,m,x,y,z,w,h,d,rx=0,ry=0,rz=0,hinge=0)=>dyn(v,Gbox,m,x,y,z,w,h,d,rx,ry,rz,hinge);
 const DO=(v,m,x,y,z,w,h,d,rx=0,ry=0,rz=0,hinge=0)=>dyn(v,gOrb,m,x,y,z,w,h,d,rx,ry,rz,hinge);
 function makeVehicle(kind,lane,p,i){
  const v={kind,lane,p,sp:0,i,pose:new T.Matrix4(),len:kind==='bus'?5.45:kind==='car'?2.12:.95};
  fleet.push(v);
  v.draw=visual.add(kind,i*11+lane.line*10|0,v);
  return v;
 }
 const camo=document.createElement('canvas');camo.width=camo.height=64;
 const cx=camo.getContext('2d'),grad=cx.createRadialGradient(32,32,1,32,32,31);grad.addColorStop(0,'rgba(9,17,18,.56)');grad.addColorStop(1,'rgba(9,17,18,0)');cx.fillStyle=grad;cx.fillRect(0,0,64,64);
 const shadowMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(camo),transparent:true,depthWrite:false});
 function gShadow(v){dyn(v,gPlane,shadowMat,0,.05,0,v.kind==='bus'?3.3:v.kind==='car'?2.6:.9,v.len*2.45,1,-Math.PI/2)}
 const lanes=[];
 for(const [axis,dir,line] of [['z',-1,4.0],['z',-1,7.8],['z',1,-4.2],['z',1,-7.6],['x',1,2.8],['x',1,-2.4]]){
  const ln={axis,dir,line,cars:[]};lanes.push(ln);
  for(let j=0;j<5;j++){
   const isBus=(axis==='z'&&((j===0&&line===7.8)||(j===2&&line===-7.6)));
   const kind=isBus?'bus':(j%3===1?'car':'scooter');
   const p=j===0?-18-random(0,2):(-29-j*10.9-random(0,3));
   ln.cars.push(makeVehicle(kind,ln,p,j+lanes.length*5));
  }
 }
 // Independent simulation as a table: same route frames reproducible while scrubbing. Scene cadence, not city signal timing.
 const cycle=t=>(t%29+29)%29, signal=t=>{let v=cycle(t);return(v>=7.25&&v<17.7)?2:(v>=17.7&&v<19.4)?1:0};
 function sideSignal(t){let v=cycle(t);return v<5.5||v>=21.3?2:v<6.85?1:0}
 const step=.04,frames=2000,data=new Float32Array(fleet.length*(frames+1));
 for(let f=0;f<=frames;f++){
  const t=f*step;
  for(const ln of lanes){
   ln.cars.sort((a,b)=>b.p-a.p);
   for(let j=0;j<ln.cars.length;j++){
    const v=ln.cars[j],speed=v.kind==='bus'?8.6:v.kind==='car'?10.4:11.6,stop=(ln.axis==='z'?-10.94:-14.85)-v.len;
    const go=(ln.axis==='z'?signal(t):sideSignal(t))===2;
    let next=j>0?ln.cars[j-1].p-ln.cars[j-1].len-v.len-1.25:Infinity;
    if(!go&&v.p<stop+.04)next=Math.min(next,stop);
    const limit=Math.min(speed,Math.max(0,Math.sqrt(Math.max(0,(next-v.p)*4.45))));
    if(f>0){v.sp+=Math.max(-3.65*step,Math.min(2.7*step,limit-v.sp));v.p+=Math.max(0,Math.min(v.sp*step,next-v.p));if(v.p>101){const lastP=ln.cars.at(-1)?.p??-99;v.p=Math.min(-100,lastP-v.len-6);}}
    data[f*fleet.length+v.i-5]=v.p;
   }
  }
 }
 for(let j=0;j<12;j++){
  const s=j%2?1:-1,v={kind:'walk',side:s,len:.3,base:-67+j*12.6,phase:random(0,11),pose:new T.Matrix4()};fleet.push(v);
  const shirt=sel(clothes);
  DO(v,shirt,0,1.14,0,.226,.31,.144);DO(v,skin,0,1.56,.02,.116,.155,.117);DO(v,black,0,1.65,.035,.122,.085,.125);
  for(const sign of [-1,1]){
   DO(v,black,sign*.101,.45,0,.081,.343,.069,0,0,0,sign);DO(v,skin,sign*.242,.96,.061,.049,.198,.052,-.27,0,sign*.13,-sign);
  }
  gShadow(v);
 }
 for(const [g,m,arr] of groups.values()){const b=new T.InstancedMesh(g,m,arr.length);arr.forEach((mat,j)=>b.setMatrixAt(j,mat));b.instanceMatrix.needsUpdate=true;scene.add(b)}
 for(const a of mov.values()){a.inst=new T.InstancedMesh(a.g,a.m,a.items.length);a.inst.frustumCulled=false;a.inst.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(a.inst)}
 visual.bake();
 const carsNumber=30,turn=new T.Matrix4();
 function animate(tt){
  const t=tt<0?0:tt%79.94,n=Math.floor(t/step),mix=t/step-n;
  for(let i=0;i<fleet.length;i++){
   const v=fleet[i];let x,z,yaw;
   if(v.kind==='walk'){
    x=v.side*(11.64+(i%4)*.39);z=v.base+Math.sin(t*.095+v.phase)*5.3;
    if(Math.abs(z)<9)z=(z<0?-1:1)*9.12;yaw=Math.cos(t*.095+v.phase)>0?Math.PI:0;
   }else{
    const aa=data[n*carsNumber+i],bb=data[(n+1)*carsNumber+i],p=(Math.abs(bb-aa)>19?aa:aa+(bb-aa)*mix);
    x=v.lane.axis==='z'?v.lane.line:v.lane.dir*p;z=v.lane.axis==='z'?v.lane.dir*p:v.lane.line;
    yaw=v.lane.axis==='z'?(v.lane.dir===1?0:Math.PI):(v.lane.dir===1?Math.PI/2:-Math.PI/2);
    const prev=data[Math.max(0,n-1)*carsNumber+i],preprev=data[Math.max(0,n-2)*carsNumber+i];
    const sp=(bb>=aa&&bb-aa<19?(bb-aa)/step:0), old=(prev>=preprev&&prev-preprev<19?(prev-preprev)/step:sp);
    Object.assign(v.draw,{x,y:0,z,yaw,spin:p,brake:sp<.45||(sp<old-.088&&sp<7)});

   }
   v.pose.makeRotationY(yaw);v.pose.setPosition(x,v.kind==='walk'?.24:0,z);
  }
  for(const b of mov.values()){
   for(let k=0;k<b.items.length;k++){
    const entry=b.items[k],v=entry.v;dest.multiplyMatrices(v.pose,entry.local);
    if(entry.hinge){turn.makeRotationX(entry.hinge*.21*Math.sin(t*4+v.phase));dest.multiply(turn);}
    b.inst.setMatrixAt(k,dest);
   }
   b.inst.instanceMatrix.needsUpdate=true;
  }
  visual.step();
  for(const sig of signals){const state=sig.side?sideSignal(t):signal(t);for(let j=0;j<3;j++)sig.bulbs[j].material=state===j?halo[j]:darkBulb;}
 }
 animate(0);
 const shots=[
 {time:0,position:[-4.1,17.1,71.8],target:[.4,2.01,5.1],title:'Từ phía Bến Thành về Pasteur',caption:'Lê Lợi có dải phân cách trồng hoa và vỉa hè lát đá theo tư liệu sau chỉnh trang. Tuyến bay rút ngắn đoạn được dựng.'},
 {time:5,position:[11.51,4.5,44.6],target:[8.06,1.71,15.8],title:'Xe máy và xe buýt dọc phố',caption:'Xe máy, ô tô và xe buýt có kích cỡ khác nhau, di chuyển theo làn minh họa. Điểm chờ mô phỏng, không gán tuyến buýt hay giờ chạy thật.'},
 {time:9,position:[10.72,1.92,26.8],target:[6.92,1.67,10.2],title:'Ngang tầm người đi bộ',caption:'Cây đường phố, mái che, bó vỉa và chỗ ngồi nằm ngoài phần xe chạy.'},
 {time:13,position:[9.77,2.77,16.8],target:[4.75,2.23,1.04],title:'Vạch qua đường ở giao lộ',caption:'Camera giữ bên vỉa hè; xe chậm dần trước vạch khi đèn đỏ rồi tiếp tục khi xanh.'},
 {time:18,position:[10.4,2.58,9.12],target:[-1.10,1.97,-2.14],title:'Đổi pha đèn xanh – vàng – đỏ',caption:'Đèn đổi pha giữa hai hướng; thời lượng và phân làn là mô phỏng, không phải quy định lưu thông tại giao lộ.'},
 {time:23,position:[11.34,3.02,-12.5],target:[17.05,4.6,-31],title:'Tiếp cận Saigon Centre',caption:'Đường nối về mặt phố Lê Lợi của Saigon Centre; chuyển sang chương riêng để xem kỹ mặt tiền và tìm hiểu sảnh.'},
 {time:32,position:[13.05,2.16,-27],target:[18.12,5.17,-34.2],title:'Dừng bên vỉa hè Lê Lợi',caption:'Những căn nhà và một số biển dịch vụ chỉ đại diện cho dạng mặt phố trong tư liệu, không thay cho bản đồ quán hiện tại.'}
 ];
 return {id:'leloi',title:'Đường Lê Lợi · giao Pasteur',subtitle:'Vỉa hè, dải hoa và dòng xe có đèn tín hiệu',scene,shots,animate,trafficStats:visual.stats,diagnostics(t){const f=Math.min(frames,Math.max(0,Math.floor(t/step)));return {main:signal(t),cross:sideSignal(t),vehicles:fleet.slice(0,carsNumber).map((v,i)=>({kind:v.kind,axis:v.lane.axis,p:data[f*carsNumber+i],stop:(v.lane.axis==='z'?-10.94:-14.85)-v.len}))}},spawn:{position:[13.61,1.84,25.5],target:[6.9,1.63,13.1]},bounds:{min:[-18,-91],max:[18,91]},
 allow:(x,z)=>Math.abs(x)>=10.16&&Math.abs(x)<=17.86&&Math.abs(z)>8.8&&Math.abs(z)<91,
 spots:[{title:'Điểm chờ minh họa',caption:'Mái che và xe buýt đang chạy; không hiển thị giờ hoặc số tuyến không kiểm chứng.',position:[12.67,1.82,24.1],target:[8.1,1.63,12.5]},
 {title:'Vạch qua đường',caption:'Đứng trên vỉa hè nhìn vạch sang đường và đèn đổi pha.',position:[12.21,1.83,10.02],target:[1.06,1.71,-2.02]},
 {title:'Dải hoa và hàng cây',caption:'Nhìn qua các làn xe tới dải hoa trên dải phân cách.',position:[11.25,1.83,-25.5],target:[.05,.55,-28.07]}],
 note:'Đoạn đô thị tham chiếu tuyến Lê Lợi giao Pasteur, dùng ảnh sau đợt chỉnh trang để dựng dải hoa và vỉa hè đá. Bề rộng từng làn, điểm chờ xe buýt, chu kỳ đèn, vị trí từng biển/quầy và chuyển động xe là mô phỏng. Không dùng làm bản đồ chỉ đường hay quy định giao thông. Không gán số tuyến cho chiếc xe buýt trong cảnh.',
 source:[{title:'SGGP · ảnh diện mạo mới của Lê Lợi trước năm 2026',url:'https://en.sggp.org.vn/le-loi-boulevard-unveils-fresh-new-look-ahead-of-2026-post122845.html'},{title:'Tuổi Trẻ · tuyến Lê Lợi sau kế hoạch chỉnh trang',url:'https://tuoitre.vn/khoi-cong-lam-dep-duong-le-loi-hau-het-nha-mat-tien-dong-thuan-20251205111603667.htm'},{title:'Sở QH-KT · tuyến phố và kết nối không gian đi bộ',url:'https://qhkt.hochiminhcity.gov.vn/thong-tin-hoi-thao-hoi-nghi/dau-tu-chinh-trang-tuyen-duong-le-loi-va-ket-noi-khong-gian-di-bo-tai-khu-trung-tam-tphcm-1759.html'}]};
}
