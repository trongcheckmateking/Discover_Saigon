// Phở Hòa, Pasteur. Original geometry and procedural artwork. Reference photographs not embedded.
export function build(api) {
 const T=api.T,scene=new T.Scene(),PI=Math.PI,Q=PI/2;
 const W='#ffefcf',wall='#f9d68a',ochre='#d49a4a',dark='#49322b',teal='#13564f',iron='#46484c',tin='#90a5a9',red='#bc2730',roof='#b5482d';
 let seed=260;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(rand()*a.length)];
 let parent=scene;const targets=new Map(),memo=new Map(),get=(key,fn)=>{if(!memo.has(key))memo.set(key,fn());return memo.get(key)};
 const point=(x,y,z)=>new T.Vector3(x,y,z);
 scene.background=new T.Color('#a1ccef');scene.fog=new T.FogExp2('#cbe0e3',.0161);
 scene.add(new T.HemisphereLight(0xfff8ef,0xffeada,1.63));
 const sun=new T.DirectionalLight(0xfff3df,1.4);sun.position.set(-22,29,24);scene.add(sun);
 const fill=new T.DirectionalLight(0xd3efff,.71);fill.position.set(9,18,-6);scene.add(fill);
 const cube=new T.BoxGeometry(1,1,1),plane=new T.PlaneGeometry(1,1),cyl=new T.CylinderGeometry(.5,.5,1,9),
 round=new T.SphereGeometry(.5,7,5),pebble=new T.IcosahedronGeometry(.5,0),spike=new T.ConeGeometry(.5,1,18),tube=new T.TorusGeometry(.455,.045,6,32);
 const dummy=new T.Object3D(),col=new T.Color();
 const main=new T.MeshStandardMaterial({roughness:.91,metalness:.025}),bright=new T.MeshBasicMaterial({side:T.DoubleSide});
 function paint(geo,x,y,z,w,h,d,c,rx=0,ry=0,rz=0,material=null,quat=null){
   const key=parent.uuid+geo.uuid+(material?.uuid||'');
   if(!targets.has(key))targets.set(key,{parent,geo,material:material||main,matrices:[],colors:[]});
   const b=targets.get(key);
   dummy.position.set(x,y,z);dummy.scale.set(w,h,d);
   if(quat)dummy.quaternion.copy(quat);else dummy.rotation.set(rx,ry,rz,'YXZ');
   dummy.updateMatrix();b.matrices.push(tr?new T.Matrix4().multiplyMatrices(tr,dummy.matrix):dummy.matrix.clone());b.colors.push(c);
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
 const ice='#fff7df',sand='#d7bda4',steel='#777580',copper='#995530',gold='#ffb34a',milk='#ffeac4',warm='#ffdd98',cool='#a0cbff',purple='#ba87ff',sky='#6189b6',glass='#24334c',jet='#181923';
 const glow=new T.MeshBasicMaterial({side:T.DoubleSide,toneMapped:false});
 const translucent=new T.MeshStandardMaterial({transparent:true,opacity:.241,depthWrite:false,side:T.DoubleSide,roughness:.214,metalness:.165});
 const metal=new T.MeshStandardMaterial({metalness:.22,roughness:.215,side:T.DoubleSide});
 const satin=new T.MeshStandardMaterial({side:T.DoubleSide,metalness:.08,roughness:.548});
 const halo=tex('glow',128,128,(a,w,h)=>{
    let g=a.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,'#fffaf2d4');g.addColorStop(.105,'#ffe3ac93');g.addColorStop(.37,'#ffb76931');g.addColorStop(1,'#ffac5200');a.fillStyle=g;a.fillRect(0,0,w,h)
 },{blend:true,unlit:true});
 halo.blending=T.AdditiveBlending;
 const line=(a,b,w,c,m=glow)=>{
   const A=point(...a),B=point(...b),d=B.clone().sub(A),len=d.length(),P=A.add(B).multiplyScalar(.5);
   paint(cube,P.x,P.y,P.z,w,len,w,c,0,0,0,m,new T.Quaternion().setFromUnitVectors(point(0,1,0),d.normalize()))
 };
 const foliage=tex('foliage',512,512,(a,w,h)=>{
   // Branchlets silhouette against the sky; only alpha-tested, no transparent sorting.
   let branches=[];
   for(let j=0;j<32;j++){
     let t=j*2.4,r=rand()*143+44,cx=256+Math.cos(t)*r,cy=256+Math.sin(t)*r;
     a.strokeStyle='#6c654b';a.lineWidth=2.3;a.beginPath();a.moveTo(256,256);a.lineTo(cx,cy);a.stroke();
     branches.push([cx,cy])
   }
   for(let [cx,cy] of branches){
     for(let i=0;i<88;i++){
       let t=rand()*PI*2,r=rand()*72;
       a.save();a.translate(cx+Math.sin(t)*r,cy+Math.cos(t)*r);a.rotate(t+rand()*1.1);
       a.fillStyle=pick(['#7b9f65','#accf8d','#d1e6a2','#cce49b','#c4d797','#d2d8ab','#87ac6d','#7f965a','#9fb576']);
       a.beginPath();a.ellipse(0,0,3+rand()*4,7+rand()*8,0,0,2*PI);a.fill();a.restore()
     }
   }
 });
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
 const street=new T.Group(),room=new T.Group(),food=new T.Group();scene.add(street,room,food);parent=street;
 const black='#24252d',coal='#302f34',orchid='#e2dacf',base='#edeae5',panel='#d3d1c8',porcelain='#fcf9ef',brass='#cf943a',chrome='#b2babf',wine='#783b30';
 const silky=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.29,metalness:.066}),disk=new T.CylinderGeometry(.5,.5,1,24),slim=new T.CylinderGeometry(.5,.5,1,6);
 const jar=(x,y,z,w,h,c,m=metal,g=disk)=>paint(g,x,y,z,w,h,w,c,0,0,0,m);
 let tr=null;
 const paving=surface('street',6,6,['#998c79','#c3b6a6','#a79f91','#aa9e8c','#c5baad'],[22,2]);
 box(0,-.19,1,118,.329,102,'#55595c');box(0,-.051,1.876,59,.107,4.208,'#968d84');
 face(paving,0,.012,1.976,58.97,3.971,0,-Q);
 for(let k=-9;k<=9;k++)box(k*3.428,-.011,8.83,1.419,.016,.107,'#efe7bf');
 for(let k=-19;k<=19;k++)box(k*1.516,.008,4,1.49,.061,.133,'#b2b0a6');
 // Adjacent storefronts reduced to shutters and upper windows; no assumed shop names.
 for(let s of [-1,1]){
   for(let k=0;k<5;k++){
      let x=s*(6.718+k*5.8),h=8.745+rand()*6.55;
      box(x,h/2,-5.128,5.757,h,9.76,pick(['#dbb586','#d8bdb0','#7e827d','#dbd4c1','#7f908e']));
      box(x,1.711,-.166,5.366,3.427,.173,s>0?'#a49b8c':'#343a42');
      for(let j=0;j<16;j++)box(x-2.514+j*.337,1.708,-.019,.053,3.398,.123,s>0?'#ded0b9':'#6b7167');
      for(let j=0;j<2;j++){
        box(x,5.36+j*3.223,-.085,4.82,2.378,.26,'#37515d');
        for(let l=0;l<6;l++)box(x-2.365+l*.948,5.36+j*3.223,.071,.063,2.483,.118,'#ccc3b3');
        box(x,4.195+j*3.272,.178,5.69,.231,1.312,'#e6cfb7')
      }
      box(x,3.518,.658,5.658,.204,1.915,pick(['#656253','#c88965','#394848']),.137);
      box(x,3.182,1.579,5.658,.483,.104,s>0?'#d9b393':'#394848')
   }
   for(let k=0;k<4;k++){
      let x=s*(5.884+k*6.127),z=3.521,h=5.012+rand()*2.641;
      pole(x,h*.51,z,.32,h,'#62503c');shade(x,z,4.521,1.934,.027);
      for(let i=0;i<11;i++){
         let xx=x+2.414*Math.sin(i*2.413),zz=z+Math.cos(i*2.413)*2.356,y=h+rand()*2.318;
         edge([x,h*.656,z],[xx,y,zz],.123,'#584435');
         ball(xx,y,zz,3.3,2.097,3.211,pick(['#51713b','#5a8645','#8b9f45','#547632']),pebble);
         face(foliage,xx,y-.372,zz,3.381,2.86,rand()*PI,.437,'#91b44d')
      }
   }
   for(let k=0;k<3;k++)visitor(s*(5.231+2.31*k),1.748+rand()*1.185,s*1.239,pick(['#8ca3a7','#ad6b64','#689770']),false,k===2)
 }
 for(let k=-5;k<6;k++){
   let h=8+rand()*11.894,x=5.55*k;
   box(x,h/2,19.17,5.513,h,8.139,pick(['#dcc4a8','#809699','#b5af89']));
   for(let i=1;i<h;i+=3.261){
     box(x,i,15.061,4.487,1.974,.09,'#3c555e');
     box(x,i-.894,14.911,5.124,.177,.711,panel);
     box(x,i,14.965,.113,1.99,.226,panel)
   }
 }
 for(let [x,z,a,c] of [[-3.767,2.286,1.192,'#393c42'],[-4.598,2.137,1.139,'#cececb'],[-.303,2.058,1.228,'#363942'],[.611,1.99,1.254,'#933432'],[1.439,1.924,1.213,'#eee7d9'],[2.448,1.977,1.377,'#2f3946'],[3.274,1.88,1.237,'#af252a'],[4.154,1.813,1.406,'#2a555e']]){
   tr=new T.Matrix4().makeRotationY(a);tr.setPosition(x,.019,z);
   scooter(0,0,c);box(-.854,.603,0,.05,.165,.224,porcelain,0,0,-.294);tr=null
 }
 parent=street;
 // The dark polished sign and the separate red and gold lettering visible in June 2025.
 const head=tex('pasteur',2048,368,(a,w,h)=>{
    let g=a.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1f2128');g.addColorStop(.5,'#28252a');g.addColorStop(1,'#474249');a.fillStyle=g;a.fillRect(0,0,w,h);
    for(let i=0;i<42000;i++){a.fillStyle=pick(['#ffffee20','#00000015','#ffe3c91e']);a.fillRect(rand()*w,rand()*h,.6+rand()*3,rand()*3)}
    for(let i=1;i<7;i++){a.fillStyle='#a798842e';a.fillRect(i*w/7,0,3,h)}
    let g1=a.createLinearGradient(0,48,0,264);
    for(let [k,c] of [[0,'#ad782a'],[.24,'#dfa945'],[.48,'#835527'],[.57,'#c38d36'],[.83,'#ffe981'],[1,'#d7a647']])g1.addColorStop(k,c);
    function txt(str,x,y,size,max,ink){
       a.font='900 '+size+'px Arial, sans-serif';a.lineJoin='round';
       a.lineWidth=5;
       for(let off=7;off>=0;off-=1){a.fillStyle=off?'#140f1b':ink;a.strokeStyle=a.fillStyle;a.strokeText(str,x+off*.67,y+off,max);a.fillText(str,x+off*.67,y+off,max)}
    }
    txt('PHỞ',227,169,172,384,'#ee3939');txt('HÒA',664,169,172,388,g1);txt('PASTEUR',1599,169,175,830,g1);
    a.strokeStyle=g1;a.lineWidth=14;a.lineCap='round';a.lineJoin='round';
    function strokes(oy,lines){for(let pts of lines){a.beginPath();for(let i=0;i<pts.length;i+=2)a.lineTo(965+pts[i]*1.11,oy+pts[i+1]*1.11);a.stroke()}}
    strokes(37,[[45,2,4,12],[25,14,25,97],[1,36,49,34],[23,36,2,75],[27,44,44,60],[58,23,58,85],[58,23,96,20,95,84],[58,78,96,77]]);
    strokes(195,[[3,13,11,32],[43,13,31,33],[21,2,22,96],[2,43,42,43],[21,44,2,79],[23,48,38,65],[63,6,43,46],[76,5,99,41],[49,46,92,46,85,91,71,87],[68,48,61,76,46,94]]);
    a.fillStyle='#f3eddb';a.font='bold 42px Arial';a.fillText('ĐC: 260C PASTEUR',251,310)
 },{unlit:true});
 box(0,3.471,.019,7.665,1.37,.397,black);
 face(head,0,3.465,.224,7.653,1.357);
 for(let x of [-3.673,0,3.673]){
   box(x,1.391,-.032,.357,2.793,.459,black);
   box(x-.144,1.393,.206,.022,2.747,.022,'#545057')
 }
 box(0,4.297,.063,7.654,.332,2.981,coal,.081);
 box(0,4.328,1.542,7.841,.523,.224,'#28252b');
 for(let i=-26;i<=26;i++)box(i*.148,4.316,1.669,.044,.513,.052,'#4b4243');
 for(let j=0;j<4;j++)box(-2.659+j*1.774,4.019,.621,1.712,.043,.084,'#fffef7',0,0,0,glow);
 box(0,8.622,-1.56,7.652,8.376,2.637,'#745544');
 for(let i=0;i<6;i++)for(let j=0;j<4;j++){
    let x=-3.151+1.264*i,y=5.129+j*.963;
    box(x,y,-.121,1.174,.876,.221,pick(['#738887','#8e9895','#c6c6b5','#9eaaa5']),0,0,0,silky);
    if(j%2===0&&i%2===1)box(x,y+.147,.001,.892,.045,.062,'#fffef3',0,0,0,glow)
 }
 box(0,8.587,-.093,7.771,.357,.541,base);
 for(let k=-9;k<=9;k++)box(k*.387,10.523,-.182,.162,3.722,.269,'#b9ae95');
 // White marble-pattern tile, continuous orchid frieze, tabletop cards and framed wall illustrations.
 parent=room;
 const marble=tex('marble',512,512,(a,w,h)=>{
   a.fillStyle='#e9e4da';a.fillRect(0,0,w,h);
   for(let i=0;i<440;i++){
     a.beginPath();let x=rand()*w,y=rand()*h;a.moveTo(x,y);
     for(let j=0;j<18;j++){x+=rand()*8;y+=rand()*6-2;a.lineTo(x,y)}
     a.lineWidth=rand()*2.418;a.strokeStyle=pick(['#9a8d770e','#998c7316','#ffffff24']);a.stroke()
   }
   a.lineWidth=3;a.strokeStyle='#bdb7ae';a.strokeRect(0,0,w,h);
   a.beginPath();a.moveTo(0,256);a.lineTo(512,256);a.stroke()
 },{repeat:[12,3]});
 const strip=tex('orchids',512,256,(a,w,h)=>{
    a.fillStyle='#e4dfd4';a.fillRect(0,0,w,h);
    function oval(x,y,r,s,b,col){a.fillStyle=col;a.beginPath();a.ellipse(x,y,r,s,b,0,PI*2);a.fill()}
    for(let k=0;k<4;k++)oval(307+k*26,168-k*18,61,29,.318,pick(['#5d5f58','#868a79','#b5b6a7']));
    for(let [x,y,r] of [[243,126,46],[304,145,31],[75,86,18],[105,133,22],[173,102,24]]){
      for(let k=0;k<5;k++)oval(x+Math.cos(k*1.256)*r,y+Math.sin(k*1.256)*r,r*1.065,r*.673,k*1.256,pick(['#fffffc','#f6f3f0','#fdf9f7']));
      oval(x,y,r*.36,r*.27,.41,'#ccac78')
    }
 },{repeat:[8,1]});
 const floor=surface('dining',7,7,['#9b9990','#bdbcb0','#b1b2aa','#c5c4b8','#b2b3ab'],[3,5]);
 box(0,.012,-6.208,7.427,.031,12.421,'#8f887f');
 face(floor,0,.032,-6.205,7.409,12.418,0,-Q);
 for(let x of [-3.567,3.567])for(let j=0;j<6;j++)shade(x,-1.02-j*2.077,1.13,3.219,.041);
 box(0,3.378,-6.244,7.771,.318,12.376,panel);
 const wallMenu=tex('menu',768,512,(a,w,h)=>{
   a.fillStyle='#fffef3';a.fillRect(0,0,w,h);a.fillStyle='#357e30';a.fillRect(5,4,758,54);a.font='bold 30px Arial';a.fillStyle='#fff7d3';a.fillText('PHỞ HÒA    •    PASTEUR',384,32);
   for(let j=0;j<3;j++)for(let i=0;i<4;i++){
      let x=102+i*186,y=121+j*145;
      a.fillStyle='#93b541';a.fillRect(x-86,y-57,172,107);
      a.fillStyle='#f7f5ea';a.beginPath();a.arc(x,y-4,52,0,2*PI);a.fill();
      a.fillStyle='#907451';a.beginPath();a.arc(x,y-4,41,0,2*PI);a.fill();
      for(let l=0;l<60;l++){let r=rand()*31,t=rand()*PI*2;a.fillStyle=pick(['#cf9979','#6b7a29','#346327','#d5bd94','#7d3426']);a.beginPath();a.arc(x+Math.sin(t)*r,y-4+Math.cos(t)*r,3+rand()*7,0,2*PI);a.fill()}
      a.font='bold 17px Arial';a.fillStyle='#3d392e';a.fillText(['Phở tái','Phở chín','Phở nạm','Phở gầu','Phở vè','Phở giò bò','Phở gân','Phở sách','Phở bò viên','Phở gà','Phở không thịt','Phở đặc biệt'][j*4+i],x,y+67)
   }
 });
 const print=tex('framed',336,512,(a,w,h)=>{
   a.fillStyle='#263121';a.fillRect(0,0,w,h);
   for(let i=0;i<720;i++){
      let x=rand()*w,y=rand()*h;
      a.fillStyle=pick(['#566b41','#986441','#8d4a41','#5a5630','#41593b','#cec588']);a.beginPath();a.ellipse(x,y,2+rand()*18,2+rand()*6,rand()*PI,0,2*PI);a.fill()
   }
 });
 for(let s of [-1,1]){
   box(s*3.742,1.649,-6.337,.335,3.287,12.492,base);
   face(marble,s*3.561,1.627,-6.318,12.427,3.256,-s*Q);
   face(strip,s*3.546,1.395,-6.318,12.427,.602,-s*Q);
   for(let i=0;i<5;i++)face(wallMenu,s*3.531,1.182,-2.953-i*2.052,.505,.324,-s*Q);
   for(let j=0;j<4;j++){
      let z=-2.623-2.596*j,w=j===0?1.706:1.043;
      box(s*3.454,2.326,z,.139,1.162,w,'#422e28');
      face(j===0?wallMenu:print,s*3.377,2.326,z,w-.082,1.067,-s*Q)
   }
 }
 box(0,1.672,-12.492,7.525,3.344,.244,base);
 const welcome=tex('wall type',768,512,(a,w,h)=>{
   for(let [y,str,sz,c] of [[71,'PHỞ',79,'#b9282b'],[165,'HÒA PASTEUR',85,'#a27929'],[255,'Kính Chào Quý Khách',56,'#99702a'],[339,'260C PASTEUR',55,'#b2872f'],[425,'SINCE 1968',62,'#a0752d']]){
      a.font='bold '+sz+'px '+(y===255?'Georgia':'Arial');a.fillStyle=c;a.fillText(str,384,y,730)
   }
 });
 face(welcome,0,2.031,-12.338,3.01,2.021);
 for(let s of [-1,1]){
    box(s*2.539,1.016,-12.332,1.143,1.991,.124,'#575b55');
    for(let k=0;k<8;k++)for(let l=0;l<5;l++)if((k+l)%2===0)box(s*2.539+(l-2)*.218,.147+k*.244,-12.252,.217,.239,.065,'#808b79');
    box(s*2.539,2.547,-12.073,.932,.712,.493,'#41242c');
    box(s*2.539,2.949,-12.069,1.082,.074,.611,'#312531');
    for(let k=-1;k<=1;k++)paint(round,s*2.539+k*.311,2.5,-11.773,.134,.184,.117,k?'#fa3270':'#f0bb45',0,0,0,glow)
 }
 face(sign('LỐI LÊN LẦU',null,'#aa231c',109),2.588,2.086,-12.205,1.202,.191);
 const fans=[];
 for(let j=0;j<4;j++){
   let z=-1.322-2.925*j;
   for(let x of [-1.895,1.895]){
      box(x,3.149,z,1.394,.06,.169,'#aab1b4');
      for(let dz of [-.052,.052])box(x,3.106,z+dz,1.375,.043,.03,'#fcfdff',0,0,0,glow)
   }
   let fan=new T.Group();room.add(fan);fan.position.set(0,2.786,z);fans.push(fan);
   pole(0,2.988,z,.045,.421,chrome);jar(0,2.788,z,.221,.11,panel);
   parent=fan;for(let k=0;k<3;k++){
      let a=k*PI*2/3;box(.374*Math.sin(a),0,.374*Math.cos(a),.117,.022,.678,'#d4d4cc',.031,a,.097)
   }parent=room
 }
 // Display fridge, rice rolls and snacks in the two glazed counter cases.
 box(-3.106,1.046,-.537,.782,2.084,1.075,'#eeeeea');
 face(sign('RAU CÂU DỪA','#ecead9','#363d41',105),-3.096,1.642,.012,.702,.134);
 for(let [i,t] of ['YAOURT','BÁNH SU KEM','NHA ĐAM','TẮC ÉP'].entries())face(sign(t,'#ecead9','#363d41',121),-3.096,1.435-.202*i,.012,.702,.133);
 for(let s of [-1,1]){
   let x=s*.624;
   box(x,.411,.076,.791,.72,.627,chrome,0,0,0,metal);
   box(x,1.086,.067,.762,.722,.627,'#dcf8f9',0,0,0,translucent);
   for(let y of [.778,1.085,1.413])box(x,y,.084,.802,.043,.654,chrome);
   for(let d of [-1,1])box(x+d*.375,1.086,.39,.037,.697,.042,chrome);
   for(let j=0;j<2;j++)for(let k=-1;k<=1;k++){
     ball(x+k*.223,.865+j*.311,.167,.19,.151,.194,s===1?porcelain:j===0?'#d39142':'#7c932c')
   }
 }
 box(2.49,.504,-.867,1.933,.905,.829,chrome);
 for(let j=0;j<4;j++)for(let i=0;i<5;i++)jar(1.932+j*.379,.991+i*.042,-.831,.267,.054,porcelain,silky);
 visitor(2.162,-1.657,.035,'#d2505b',false,false);
 const soup=new T.CylinderGeometry(.5,.276,.333,18);
 function quickBowl(x,z){
   paint(soup,x,.845,z,.249,.249,.249,porcelain,0,0,0,silky);
   jar(x,.886,z,.211,.01,'#a58655',main);
   for(let j=0;j<12;j++)ball(x+rand()*.123-.061,.892,z+rand()*.114-.057,.039,.018,.037,pick(['#618a37','#b87d64','#447030','#ebc993']),pebble)
 }
 function sauces(x,z){
   for(let i=0;i<2;i++){
     let u=x+i*.074;
     jar(u,.881,z,.065,.157,i===0?'#b33c1c':'#482924',silky,cyl);
     jar(u,.969,z,.047,.032,red);jar(u,.996,z,.014,.037,red)
   }
   jar(x-.106,.878,z,.095,.146,chrome);
   for(let k=-3;k<=3;k++)box(x-.108+.011*k,.99,z+.008*Math.cos(k),.011,.275+rand()*.037,.011,'#ee7778',0,0,-.047*k)
 }
 function stool(x,z){
   jar(x,.472,z,.361,.052,wine);jar(x,.446,z,.377,.022,chrome);
   paint(tube,x,.07,z,.391,.391,.293,chrome,Q,0,0,metal);
   for(let i=0;i<3;i++)pole(x+.151*Math.cos(i*2.094),.254,z+.151*Math.sin(i*2.094),.021,.39,chrome)
 }
 function diner(x,z,s){
   let skin=pick(['#d3a385','#e4b396','#b8896b']),cloth=pick(['#48788a','#bab1a3','#d6a83e','#c64833','#3b596c','#806487']);
   ball(x,.795,z-s*.029,.457,.628,.302,cloth);
   pole(x,1.108,z-s*.064,.133,.17,skin);
   ball(x,1.231,z-s*.086,.275,.336,.293,skin);
   ball(x,1.323,z-s*.07,.308,.195,.314,'#36281e');
   for(let k of [-1,1]){
      edge([x+.089*k,.53,z],[x+.105*k,.496,z-s*.261],.145,jet);
      edge([x+.105*k,.498,z-s*.261],[x+.115*k,.103,z-s*.317],.134,jet);
      edge([x+.177*k,.997,z],[x+.254*k,.825,z-s*.137],.119,cloth);
      edge([x+.254*k,.825,z-s*.137],[x+.16*k,.908,z-s*.343],.092,skin)
   }
 }
 const tableTop=surface('table',1,1,['#e5dfd0','#e1dbcd','#eee7d6'],[1,1]); 
 for(let s of [-1,1])for(let j=0;j<4;j++){
   let x=s*2.35,z=-3.205-2.272*j;
   box(x,.763,z,2.132,.069,.781,'#c8bba6');face(tableTop,x,.799,z,2.133,.781,0,-Q);
   shade(x,z,3.244,1.75,.039);
   for(let t of [-1,1]){
      for(let k of [-1,1])pole(x+.953*k,.392,z+t*.302,.042,.749,chrome);
      for(let k=-1;k<=1;k++){
         let u=x+k*.662,v=z+t*.572;
         stool(u,v);
         if((j!==1||s===1)&&rand()>.42){diner(u,v,t);quickBowl(u,z+t*.199)}
      }
   }
   if(j===1&&s===-1){quickBowl(x-.759,z-.044);continue;}
   sauces(x+.27,z);
   jar(x-.267,.826,z,.261,.038,porcelain);for(let i=0;i<12;i++)ball(x-.27+rand()*.172-.086,.878,z+rand()*.085-.042,.086,.052,.043,pick(['#66873c','#63962b','#336b32']),pebble)
 }
 for(let s of [-1,1]){
    for(let j=0;j<3;j++){
       let y=.302+j*.116;
       box(s*2.356,y,-3.205,1.79,.023,.031,chrome)
    }
    for(let x of [-2.526,2.526])for(let j=0;j<4;j++)shade(x+s*.343,-3.203-j*2.272,1.566,1.624,.04);
 }
 visitor(.438,-7.773,1.016,'#b54059',false,false);
 // Table close-up. White porcelain, ribbons of rice noodle, thin beef, onion and chopped scallion.
 parent=food;food.position.set(-1.917,.802,-5.363);
 const lathe=(profile,n)=>new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),n);
 const bowl=lathe([[0,.003],[.046,.003],[.05,.006],[.052,.013],[.078,.026],[.102,.047],[.119,.075],[.131,.091],[.132,.094],[.129,.096],[.124,.095],[.112,.079],[.096,.051],[.074,.032],[.049,.021],[0,.021]],66);
 const plate=lathe([[0,.002],[.058,.002],[.078,.011],[.101,.021],[.103,.025],[.101,.027],[.08,.022],[.057,.012],[0,.01]],42);
 const radial=new T.CylinderGeometry(.5,.5,1,62);
 const ring=new T.TorusGeometry(.433,.073,4,10);
 const garnish=['#579c30','#42691e','#56853a','#72a532','#91b933','#48843c'];
 function saucer(x,z,s=1){paint(plate,x,0,z,s,s,s,porcelain,0,0,0,silky);shade(x,z,.27*s,.28*s,.001)}
 shade(0,0,.327,.27,.001);
 paint(bowl,0,0,0,1,1,1,porcelain,0,0,0,silky);
 jar(0,.073,0,.227,.006,'#ae894c',silky,radial);
 let pos=[];
 function ribbon(arr,r){
   for(let i=1;i<arr.length;i++){
     let a=arr[i-1],b=arr[i],dx=b[0]-a[0],dz=b[2]-a[2],k=r/Math.sqrt(dx*dx+dz*dz+.00000000001),sx=dz*k,sz=-dx*k;
     pos.push(a[0]-sx,a[1],a[2]-sz,a[0]+sx,a[1],a[2]+sz,b[0]+sx,b[1],b[2]+sz,a[0]-sx,a[1],a[2]-sz,b[0]+sx,b[1],b[2]+sz,b[0]-sx,b[1],b[2]-sz)
   }
 }
 for(let k=0;k<56;k++){
   let a=rand()*2*PI,r=.031+rand()*.052,b=rand()*PI*2,f=rand()*3+1,p=[];
   for(let j=0;j<35;j++){
      let t=a+j*.136,u=r*(.688+.341*Math.sin(f*t+b));
      p.push([Math.cos(t)*u,.0785+.0064*Math.sin(b+2*t),Math.sin(t)*u])
   }
   ribbon(p,.00193)
 }
 const pasta=new T.BufferGeometry();pasta.setAttribute('position',new T.Float32BufferAttribute(pos,3));pasta.computeVertexNormals();
 paint(pasta,0,0,0,1,1,1,'#fae8bf',0,0,0,satin);
 jar(0,.0824,0,.232,.0011,'#bf9b54',translucent,radial);
 for(let i=0;i<88;i++){
   let t=rand()*PI*2,r=.034+rand()*.072,w=.0013+rand()*.0031;
   paint(ring,r*Math.sin(t),.083,r*Math.cos(t),w,w,w*.465,'#e7bd68',Q,0,0,silky)
 }
 const beef=tex('fibres',256,256,(a,w,h)=>{
   a.fillStyle='#ac7960';a.fillRect(0,0,w,h);
   for(let k=0;k<460;k++){
      let x=rand()*w,y=rand()*h;a.beginPath();a.moveTo(x,y);
      a.bezierCurveTo(x+rand()*36,y-13,x+rand()*53,y+14,x+96,y-25);
      a.lineWidth=1+rand()*4;a.strokeStyle=pick(['#81543f4d','#e0b09052','#32190646','#fee8ce42']);a.stroke()
   }
   for(let i=0;i<8500;i++){a.fillStyle=rand()>.5?'#31170e35':'#f3d6bb3e';a.fillRect(rand()*w,rand()*h,1.5,1.5)}
 });
 for(let k=0;k<16;k++){
   let t=k*2.418,r=.017+rand()*.061,x=r*Math.sin(t),z=r*Math.cos(t),y=.086+rand()*.006;
   let shape=get('slice'+k%3,()=>{
     let g=new T.CircleGeometry(.5,35),p=g.getAttribute('position');
     for(let j=1;j<p.count-1;j++){
       let u=.747+rand()*.303;
       p.setXYZ(j,p.getX(j)*u,p.getY(j)*u,rand()*.116-.064)
     }
     p.setXYZ(p.count-1,p.getX(1),p.getY(1),p.getZ(1));p.setZ(0,.082);g.computeVertexNormals();return g
   });
   paint(shape,x,y,z,.036+rand()*.032,.031+rand()*.023,.037,'#fffaf8',-Q+.107,t+rand()*.924,.095,beef)
 }

 const onion=new T.TorusGeometry(.471,.031,6,18,PI*1.147);
 for(let k=0;k<10;k++){
    let t=rand()*PI*2,r=rand()*.045;
    paint(onion,r*Math.sin(t),.096+rand()*.006,r*Math.cos(t),.052,.036,.046,'#f8f0cb',Q+rand()*.36,t,0,satin)
 }
 for(let j=0;j<169;j++){
   let t=rand()*PI*2,r=rand()*.106,w=.004+rand()*.005,y=.083+.019*Math.max(0,1-r*8.991)+rand()*.004;
   paint(ring,r*Math.sin(t),y,r*Math.cos(t),w,w,w*1.926,pick(garnish),Q+rand()*.628,t,.178,silky)
 }
 function leaf(x,y,z,t,w,c){
    let geom=get('leaf',()=>{
      let s=new T.Shape();s.moveTo(0,-.49);s.bezierCurveTo(-.218,-.39,-.47,.05,0,.49);s.bezierCurveTo(.48,.05,.222,-.39,0,-.49);
      return new T.ShapeGeometry(s,7)
    });
    paint(geom,x,y,z,w,w,1,c,-Q+.187,t,0,satin);
    edge([x-w*.419*Math.sin(t),y+.001+w*.079,z-w*.419*Math.cos(t)],[x+w*.419*Math.sin(t),y+.001-w*.079,z+w*.419*Math.cos(t)],w*.016,'#a1be54',slim)
 }
 for(let i=0;i<12;i++)leaf(.036*Math.sin(i*2.394)*rand(),.108+rand()*.007,.031*Math.cos(i*2.394),i*2.394+rand(),.018+rand()*.011,pick(garnish));
 saucer(-.275,.022,1.034);
 for(let j=0;j<31;j++){
   let t=j*2.417,r=rand()*.076;
   leaf(-.273+r*Math.sin(t),.033+rand()*.034,.021+r*Math.cos(t),t,.066+rand()*.031,pick(garnish))
 }
 saucer(-.197,-.201,.914);
 for(let j=0;j<45;j++){
   let x=-.207+rand()*.059,z=-.197+rand()*.072-.036,y=.027+rand()*.022;
   edge([x-.034,y-.006,z+.052*rand()-.022],[x+.024,y,z-.014],.0036,'#ebd4a1',slim);
   ball(x+.025,y+.001,z-.014,.009,.004,.005,'#eccc57')
 }
 saucer(.186,-.165,.826);
 for(let j=0;j<11;j++)paint(ring,.182+.028*Math.sin(j*2.39),.023+j*.0018,-.131+rand()*.032,.026,.018,.063,'#d32f1a',Q+.09*j,rand()*PI,0,silky);
 for(let j=0;j<3;j++){
    let t=j*1.775,x=.179+.038*Math.sin(t),z=-.185+.021*Math.cos(t);
    let wedge=get('lime',()=>new T.CylinderGeometry(.026,.026,.022,20,1,false,0,PI));
    paint(wedge,x,.032,z,1,1,1,'#5b8624',0,t);
    paint(wedge,x,.034,z,.896,1.027,.896,'#c8d764',0,t)
 }
 parent=room;sauces(-2.432,-5.537);parent=food;saucer(-.496,.054,1.07);
 for(let j=0;j<3;j++)for(let k=-1;k<=1;k+=2)for(let i=-4;i<=4;i++)ball(-.496+i*.019,.036+j*.017+(i%2)*.001,.011+j*.048+k*.011,.043,.031,.03,pick(['#c17a26','#dda041','#eeb049']));
 for(let i=0;i<2;i++)edge([.144+i*.017,.009,.223],[.121+i*.017,.007,-.011],.006,'#8d4829');
 paint(round,.204,.009,.048,.039,.011,.066,chrome,0,.089,0,metal);
 edge([.207,.009,.072],[.227,.02,.211],.008,chrome,cube,.013);
 const vapor=tex('steam',128,256,(a,w,h)=>{
   for(let i=0;i<70;i++){
     let t=i/69,px=64+Math.sin(t*6.183)*13,py=232-t*199,r=12+18*t,g=a.createRadialGradient(px,py,0,px,py,r);
     g.addColorStop(0,'#ffffff11');g.addColorStop(1,'#ffffff00');a.fillStyle=g;a.fillRect(px-r,py-r,2*r,2*r)
   }
 },{blend:true,unlit:true});
 vapor.opacity=.31;
 const steam=[];for(let i=0;i<3;i++){let o=new T.Mesh(plane,vapor);food.add(o);o.scale.set(.086,.151,1);steam.push(o)}
 function animate(t){fans.forEach((f,i)=>f.rotation.y=i+t*4.837);steam.forEach((o,i)=>{o.position.set((i-1)*.047+Math.sin(t*1.395+i)*.01,.166+Math.sin(t*1.624+i*2)*.012,-.028+i*.005);o.rotation.y=i*.444-.172+.336*Math.cos(t+i)})}
  for(const {parent,geo,material,matrices,colors} of targets.values()){
   const mesh=new T.InstancedMesh(geo,material,matrices.length);
   matrices.forEach((m,i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,col.set(colors[i]))});
   mesh.computeBoundingSphere();parent.add(mesh)
 }


 const shot=(time,position,target,title,caption,cut=false)=>({time,position,target,title,caption,cut});
 const shots=[
    shot(0,[5.79,2.287,11.295],[-.27,3.104,-.057],'Phở Hòa Pasteur','260C Pasteur. Giữa dãy nhà phố, chữ PHỞ màu đỏ đứng cạnh hàng chữ HÒA PASTEUR ánh vàng trên nền đá đen.'),
    shot(5,[-.611,1.991,7.765],[0,2.529,-.101],'Cái tên từ một xe phở','Theo lời gia đình kể với Thanh Niên, ông Hòa từng đẩy xe bán phở ở đường Pasteur. Khi ông trao lại gánh phở, gia đình giữ tên ông.'),
    shot(10,[-1.941,1.55,2.994],[-.932,1.396,-1.508],'Hai lối dưới bảng hiệu','Tủ kính, chồng tô trắng và tủ mát đặt sát lối vào. Từ ngoài phố đã nhìn thấy những dãy bàn bên trong.'),
    shot(15,[-1.674,1.638,-.614],[-.469,1.386,-7.613],'Gian ăn ở tầng trệt','Bàn sáng màu, ghế đẩu chân inox, quạt trần và dải hoa trên tường gạch men. Vị trí bàn ghế ở đây là minh họa.'),
    shot(20,[-.477,1.516,-3.374],[2.521,1.356,-6.112],'Chọn phần thịt','Nhìn lên bảng món có hình từng tô: tái, chín, nạm, gầu, gân, sách hay bò viên. Trên bàn đã có rau và gia vị.'),
    shot(23,[-1.672,1.235,-5.043],[-2.034,.856,-5.398],'Một phần phở bò','Cận cảnh minh họa: sợi bánh phở trắng trong nước dùng, bên trên là thịt bò, hành tây và hành lá.',true),
    shot(28,[-1.875,1.154,-5.226],[-1.929,.884,-5.376],'Trong tô','Những khoanh hành lá nằm giữa các lát thịt. Bên mép tô, những giọt mỡ nhỏ nổi trên mặt nước dùng.'),
    shot(34,[-2.291,1.224,-5.168],[-2.173,.84,-5.391],'Rau, giá và quẩy','Gắp rau thơm, ngò gai hay giá tùy thích, rồi thêm chanh và ớt. Đĩa quẩy đặt bên cạnh là món ăn kèm.')
 ];
 return {id:'phohoa',title:'Phở Hòa Pasteur',subtitle:'260C Pasteur · Từ bảng hiệu đến tô phở',scene,shots,animate,
    spots:[shots[1],shots[2],shots[3],shots[4],shots[6],shots[7]].map(({title,caption,position,target})=>({title,caption,position,target})),
    spawn:{position:[-1.647,1.605,6.238],target:[-.623,2.468,0]},
    bounds:{min:[-5,-11.22],max:[6.219,11.667]},
    allow(x,z,y=1.62){
      if(y<1.365)return x> -2.497&&x< -1.539&&z> -5.643&&z< -4.921;
      if(z>3.294)return z<11.835&&x> -5.315&&x<6.348;
      if(z>.512)return x> -2.675&&x< -1.104;
      if(z> -1.135)return x> -2.451&&x< -1.186;
      if(z> -2.3)return x> -2.421&&x<1.169;
      return z> -11.471&&Math.abs(x)<.985&&Math.hypot(x-.438,z+7.773)>.553
    },
    note:'Mặt tiền và gian ăn theo ảnh Thanh Niên năm 2025 và 2023. Kích thước, nhà bên cạnh, vị trí bàn và cách bày tô phở chỉ là minh họa, không phải khảo sát hiện trạng. Không tái dựng khu bếp hay lầu trên.',
    source:[
      {title:'MICHELIN Guide · Địa chỉ 260C Pasteur',url:'https://guide.michelin.com/mo/en/article/travel/2-days-in-ho-chi-minh-city-for-party-goers'},
      {title:'Thanh Niên · Ảnh mặt tiền, tủ kính, gian ăn và lời kể của gia đình (2025)',url:'https://thanhnien.vn/pho-hoa-pasteur-vang-mat-trong-michelin-guide-2025-quan-noi-tieng-gio-ra-sao-185250606131332613.htm'},
      {title:'Thanh Niên · Bàn ghế, quạt trần và bảng món (2023)',url:'https://thanhnien.vn/pho-hoa-o-tphcm-duoc-nhom-nhac-super-junior-ghe-an-quan-qua-bat-ngo-185230310172913647.htm'},
      {title:'VnExpress · Phần thịt và cách ăn kèm rau, giá, chanh, ớt',url:'https://vnexpress.net/quan-pho-hon-40-nam-la-dia-chi-ruot-cua-nguoi-sai-gon-3635224.html'},
      {title:'MIA · Ảnh thực đơn phở và các món ăn kèm',url:'https://mia.vn/cam-nang-du-lich/pho-hoa-pasteur-sai-gon-16043'},
      {title:'Saigon Vibes · Ảnh cận tô phở',url:'https://saigonvibes.com/foods/pho-hoa-pasteur-a-truly-southern-style-pho-in-saigon/'}
    ]
 }
}
