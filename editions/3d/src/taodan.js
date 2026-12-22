// Tao Đàn. All forms and textures produced locally using Three.js & Canvas.
export function build(api) {
 const T=api.T,scene=new T.Scene(),PI=Math.PI,Q=PI/2;
 const W='#ffefcf',wall='#f9d68a',ochre='#d49a4a',dark='#49322b',teal='#13564f',iron='#46484c',tin='#90a5a9',red='#bc2730',roof='#b5482d';
 let seed=1905;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(rand()*a.length)];
 const targets=new Map(),memo=new Map(),get=(key,fn)=>{if(!memo.has(key))memo.set(key,fn());return memo.get(key)};
 const point=(x,y,z)=>new T.Vector3(x,y,z);
 scene.background=new T.Color('#b4d9df');scene.fog=new T.FogExp2('#b5c7ac',.0148);
 scene.add(new T.HemisphereLight(0xfff8ef,0x9d9979,1.58));
 const sun=new T.DirectionalLight(0xffebc6,1.82);sun.position.set(-22,29,24);scene.add(sun);
 const fill=new T.DirectionalLight(0xe2f6ff,.59);fill.position.set(9,18,-6);scene.add(fill);
 const cube=new T.BoxGeometry(1,1,1),plane=new T.PlaneGeometry(1,1),cyl=new T.CylinderGeometry(.5,.5,1,9),
 round=new T.SphereGeometry(.5,7,5),pebble=new T.IcosahedronGeometry(.5,0),spike=new T.ConeGeometry(.5,1,18),tube=new T.TorusGeometry(.455,.045,6,32);
 const dummy=new T.Object3D(),col=new T.Color();
 const main=new T.MeshStandardMaterial({roughness:.91,metalness:.025}),bright=new T.MeshBasicMaterial({side:T.DoubleSide});
 function paint(geo,x,y,z,w,h,d,c,rx=0,ry=0,rz=0,material=null,quat=null){
   const key=geo.uuid+(material?.uuid||'');
   if(!targets.has(key))targets.set(key,{geo,material:material||main,matrices:[],colors:[]});
   const b=targets.get(key);
   dummy.position.set(x,y,z);dummy.scale.set(w,h,d);
   if(quat)dummy.quaternion.copy(quat);else dummy.rotation.set(rx,ry,rz,'YXZ');
   dummy.updateMatrix();b.matrices.push(dummy.matrix.clone());b.colors.push(c);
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
 function arch(x,z,width,base,top,depth,c){
   const r=width/2;const geo=get('arch'+width+','+base+','+top+','+depth,()=>{
    const s=new T.Shape();
    s.moveTo(-r,0);s.absarc(0,0,r,PI,0,true);s.lineTo(r,top-base);s.lineTo(-r,top-base);s.closePath();
    return new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:20});
   });
   paint(geo,x,base,z-depth,1,1,1,c);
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
 const stone='#e1d8c7',border='#9c9a88',gold='#d69928',park='#427358',bark=['#4e4038','#635344','#81705d','#786453','#706052'],
 green=['#2e5e3f','#356638','#517d43','#4c773a','#648849','#5e7832','#6b8c42','#57904d'];
 const asphalt=tex('asphalt',768,768,(a,w,h)=>{
   a.fillStyle='#bfc1b6';a.fillRect(0,0,w,h);
   for(let i=0;i<48000;i++){
     a.fillStyle=pick(['#f6efd24a','#f1eaca31','#514d4b48','#33453b33']);
     a.fillRect(rand()*w,rand()*h,1+rand()*2,1+rand()*2)
   }
   for(let i=0;i<26;i++){
     a.fillStyle=pick(['#8a5928','#7b8139','#bc9547','#735634']);a.save();
     a.translate(rand()*w,rand()*h);a.rotate(rand()*PI);a.beginPath();a.ellipse(0,0,2,6,0,0,PI*2);a.fill();a.restore()
   }
 },{repeat:[2,8]});
 const grass=tex('grass',512,512,(a,w,h)=>{
   a.fillStyle='#658644';a.fillRect(0,0,w,h);
   for(let i=0;i<18000;i++){
      let x=rand()*w,y=rand()*h;
      a.strokeStyle=pick(['#abc25288','#436c3bce','#3541234d','#cac85b8a','#81ac53aa']);a.lineWidth=rand()*2.1;
      a.beginPath();a.moveTo(x,y);a.lineTo(x+rand()*9-4.5,y+rand()*9-4.5);a.stroke()
   }
 },{repeat:[15,17]});
 // Canopy shadows have numerous small, soft-edged openings rather than flat circles.
 const canopyShadow=tex('canopy-shade',1024,1024,(a,w,h)=>{
   let g=a.createRadialGradient(512,512,0,512,512,510);g.addColorStop(0,'#10271d82');g.addColorStop(.69,'#1c2a2065');g.addColorStop(1,'#1c2e1900');
   a.fillStyle=g;a.fillRect(0,0,w,h);a.globalCompositeOperation='destination-out';
   for(let i=0;i<640;i++){
     let x=rand()*w,y=rand()*h;
     let r=rand()*24+6;let g=a.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#000e');g.addColorStop(1,'#0000');
     a.fillStyle=g;a.fillRect(x-r,y-r,r*2,r*2)
   }
 },{blend:true,unlit:true});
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
 const court=surface('pavers',8,8,['#81432c','#ad5e42','#b15f40','#c3734d','#c37b53'],[4,4]);
 const sidewalk=surface('sidewalk',8,8,['#8f8b77','#d0beab','#c3b39a','#cebda2','#cab59f'],[10,3]);
 box(0,-.13,-10,205,.219,209,'#728351');
 face(grass,0,.001,-24,105,114,0,-Q);
 face(asphalt,0,.011,-17.711,10.6,37.441,0,-Q);
 face(sidewalk,0,.013,4.39,48,8.757,0,-Q);
 box(0,.009,13.781,117,.019,10,'#666c70');
 for(let j=-6;j<=6;j++)box(j*5,.026,13.78,2.141,.017,.143,'#e9d396');
 for(let j=0;j<9;j++)box(0,.024,9.27+j*1.057,4.033,.017,.463,'#eeeae0');
 for(let s of [-1,1]){
   box(5.355*s,.064,-16.488,.161,.142,34.291,border);
   box(s*10.969,.06,-32.882,11.212,.128,.216,stone);
   box(s*12.931,.013,-34.223,15.23,.03,2.588,'#9e9e91');
   box(s*13.745,.006,-2.299,16.979,.021,3.432,'#a2a498')
 }
 // Street gate, based on the powder-blue frame and green fascia in 2024 photographs.
 const powder='#adc3d1',wash='#bed3db',olive='#88ae45';
 box(0,5.124,0,9.23,.739,1.83,powder);box(0,5.312,1.043,9.585,.898,.343,olive);
 const boards=tex('name',1280,160,(a,w,h)=>{
   a.font='900 126px Arial';a.fillStyle='#33483b';a.fillText('CÔNG VIÊN TAO ĐÀN',646,86,1190);a.fillStyle='#fff7da';a.fillText('CÔNG VIÊN TAO ĐÀN',640,79,1190)
 });
 face(boards,0,5.318,1.229,6.884,.795);
 for(let s of [-1,1]){
   for(let i=0;i<2;i++){
     let x=(4.692+.299*i)*s;
     box(x,3.136,.029,.208,6.272,1.767,powder);
     box(x,3.136,.946,.188,6.272,.146,wash)
   }
   for(let k=0;k<6;k++){
     let x=s*(7.777+k*5.461);
     box(x,3.319,0,5.54,.422,.733,powder);
     box(x+s*2.52,1.893,-.064,.292,3.786,.973,wash);
     box(x,.122,-.417,5.49,.254,.318,powder);
     if(k===0)continue;
     for(let j=-8;j<=8;j++)pole(x+j*.286,1.274,-.412,.038,2.428,'#446357');
     box(x,2.215,-.42,5.441,.08,.099,'#476957')
   }
   box(s*5.624,4.718,0,1.462,.439,1.09,powder);
   for(let j=0;j<4;j++){box((6.06+j*1.9)*s,4.754,.024,1.881,.436,.895,powder)}
 }
 scooter(-6.763,2.306,'#394150');scooter(-8.891,2.441,'#255451');scooter(9.739,3.011,'#a34833');
 for(let s of [-1,1])shade(s*4.716,.177,2.492,4.14,.027);
 // Gentle asymmetry, root flare resting on the lawn, high canopy and bark seams.
 const taper=new T.CylinderGeometry(.348,.5,1,8);
 const barkGrain=tex('bark',384,768,(a,w,h)=>{
   a.fillStyle='#dbcdbd';a.fillRect(0,0,w,h);
   for(let k=0;k<2600;k++){
     let x=rand()*w,y=rand()*h,l=12+rand()*113;
     a.beginPath();a.moveTo(x,y);a.bezierCurveTo(x-8,y+.27*l,x+5,y+.54*l,x+rand()*7-3,y+l);
     a.strokeStyle=pick(['#4733245e','#50403545','#fcf9cc4e','#f8eeccba']);a.lineWidth=.5+rand()*2.431;a.stroke();
   }
 },{repeat:[1,2]});
 function trunk(a,b,w,c){
   let A=point(...a),B=point(...b),D=B.clone().sub(A),L=D.length(),m=A.add(B).multiplyScalar(.5);
   paint(taper,m.x,m.y,m.z,w,L,w,c,0,0,0,barkGrain,new T.Quaternion().setFromUnitVectors(point(0,1,0),D.normalize()))
 }
 function tree(x,z,diam,H,close){
   let c=pick(bark),d=diam,px=x+(rand()-.5)*1.33,pz=z+(rand()-.5)*.86;
   let low=[x,.036,z],fork=[px,H*.496,pz];
   trunk(low,fork,d,c);
   let thick=[px+.667*rand()-.321,H*.789,pz+rand()-.5];
   trunk(fork,thick,.724*d,c);
   if(close){
     for(let j=0;j<8;j++){
       let t=j*PI/4+.177,r=d*(.57+rand()*.55);
       trunk([x+.24*d*Math.cos(t),.46+rand()*1.341,z+.24*d*Math.sin(t)],[x+r*Math.cos(t),.025,z+r*Math.sin(t)],.266*d,pick(bark));
       let offx=Math.cos(t)*d*.421,offz=Math.sin(t)*d*.421;
       trunk([x+offx,.31,z+offz],[px+.82*offx,H*.488,pz+.82*offz],.034*d,j%2?c:'#524934')
     }
     shade(x,z,d*4.9,d*4.18,.018)
   }
   let n=close?6:4;
   for(let k=0;k<n;k++){
     const t=2.4*k+rand()*.443,r=1.932+rand()*2.388;
     let branch=[px+Math.cos(t)*r,H*(.67+rand()*.293),pz+Math.sin(t)*r];
     edge(k%2?thick:fork,branch,d*(.269+rand()*.125),c,taper);
     if(close){
       edge(branch,[branch[0]+Math.sin(t),branch[1]+.768,branch[2]+Math.cos(t)],d*.091,c,taper);
       edge(branch,[branch[0]-Math.sin(t),branch[1]+1.313,branch[2]-Math.cos(t)],d*.074,c,taper)
     }
     let [u,y,v]=branch,rw=3.974+rand()*1.826;
     ball(u,y+.613,v,rw*.704,1.647+rand(),rw*.718,pick(green),pebble);
     if(close){
       face(foliage,u,y-.417,v,rw*1.38,rw*1.161,t+.477,-1.392,pick(['#6ea758','#7faa49','#76964c']),t);
       face(foliage,u,y-.105,v,rw*1.423,rw*1.154,t+.697,.34,'#81a459',t)
     }
     for(let a=0;a<(close?5:3);a++){
       let t2=2.4*a;let rt=rw*.233;
       face(foliage,u+rt*Math.sin(t2),y+.35+rand()*.882,v+rt*Math.cos(t2),rw*.94,rw*.85,t2,rand()*1.575,pick(['#85bf68','#76ac64','#88b856','#8db468','#637f53']),rand()*2.454)
     }
   }
 }
 for(let s of [-1,1]){
   for(let k=0;k<7;k++){
     let x=(6.992+rand()*2.264)*s,z=-1.37-k*5.52+rand()*.343;
     tree(x,z,.842+rand()*.543,11.018+rand()*6.528,true);
     face(canopyShadow,(s===1?2.524:4.137)*s,.037,z-.816,12.381+rand()*3.21,13.98,0,-Q,'white',rand()*2.436)
   }
   for(let k=0;k<12;k++){
     let x=(12.615+rand()*5.974)*s,z=7.545-k*5.419;
     tree(x,z,.476+rand()*.638,10.872+rand()*7.269,false);
     ball(23.016*s,2.922,z,7.988,6.328,7.323,pick(green),pebble);
     for(let v=0;v<6;v++){
        let xx=(15.229+rand()*7.857)*s,zz=z+rand()*5.828;
        face(foliage,xx,1.243+rand()*1.154,zz,7.145,5.625,-s*Q+rand()-.5,0,pick(['#76a64b','#6eaa62','#89ba68']));
        ball(xx,.755,zz,2.114,1.454,2.409,pick(green),pebble)
     }
     box(29.175*s,3.179,z,2.74,6.38,5.72,'#6e8f5c')
   }
   for(let k=0;k<6;k++)tree((1.653+k*3.734)*s,-54.93-rand()*5.719,.489+rand()*.437,14.993+rand()*4.622,false)
 }
 // Green closure behind the courtyard and park lawn.
 for(let j=-12;j<=12;j++){
    let x=j*2.211;
    box(x,2.7,-57.41,2.297,5.41,.273,'#647c49');
    for(let k=0;k<3;k++){
       let z=-53.66-rand()*2.12;
       ball(x,2.374,z,4.278,5.996,4.433,pick(green),pebble);
       face(foliage,x+rand()-.5,2.785+rand()*2.176,z+1.022,7.527,7.314,rand()-.5,0,pick(['#77a252','#77ac56','#669457']))
    }
 }
 for(let j=-8;j<=8;j++){
   let h=8.174+rand()*13.614,x=j*5.792;
   box(x,h/2,25,5.76,h,7.72,pick(['#c0b09d','#c9bfac','#a5aba9','#ebb981','#a8a9a0']));
   for(let v=1;v<h-1;v+=3.16){
     box(x,v,21.11,4.018,1.598,.081,'#526e76');box(x,v-.826,20.976,4.508,.079,.414,stone)
   }
 }
 for(let s of [-1,1])for(let n=0;n<11;n++){
   let x=s*(10.876+2.051*rand()),z=-4.172-n*2.961;
   ball(x,.381,z,1.812,.878,1.436,pick(green),pebble);
   for(let m=0;m<3;m++)face(foliage,x,.568,z,2.649,1.667,m*1.088,.012,'#afc95c')
 }
 function seat(x,z,s){
   for(let k of [-1,1]){
    box(x,.246,z+k*.766,.459,.475,.104,'#989d8e');
    edge([x+s*.243,.39,z+k*.766],[x+s*.319,.931,z+k*.766],.072,iron,cube)
   }
   for(let i=0;i<5;i++)box(x+s*(i*.106-.215),.482,z,.09,.067,2.005,'#ae7147');
   for(let i=0;i<3;i++)box(x+s*(.253+i*.021),.637+.123*i,z,.048,.099,2.041,'#9b653e');
   shade(x,z,1.12,2.738,.043)
 }
 for(let s of [-1,1])for(let z of [-5.981,-13.513,-25.819])seat(s*4.738,z,s);
 // A reflecting pool and the two public paths leading to the temple.
 const water=tex('lily-reflections',256,1024,(a,w,h)=>{
  let g=a.createLinearGradient(0,0,0,h);
  for(let [y,c] of [[0,'#725b39'],[.27,'#8e913e'],[.39,'#818855'],[.67,'#4b713e'],[1,'#49735b']])g.addColorStop(y,c);
  a.fillStyle=g;a.fillRect(0,0,w,h);
  a.fillStyle='#326158';a.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=2){
   let wave=rand()*11+8*Math.sin(y*.091);
   let span=133*Math.sin(Math.min(1,y/376)*1.57);
   a.fillStyle=y<390?'#b2965b':y>620?'#5f8a81':'#8aa8a4';
   a.fillRect(120-span+wave,y,2*span,2);
   if(y<267){a.fillStyle='#524331';a.fillRect(87+wave,y,52+9*Math.sin(y*.03),2)}
   if(y>285){a.fillStyle='#516e3f';a.fillRect(151+wave+y*.064,y,82,2)}
   if(y>350){a.fillStyle='#335d40';a.fillRect(0,y,61+wave+rand()*27,2)}
  }
  for(let k=0;k<4500;k++){
    a.fillStyle=pick(['#243d2b33','#56834233','#e5e39d29','#dce9bc2c','#1536293e']);
    a.fillRect(rand()*w,rand()*h,3+rand()*39,rand()*3.137)
  }
 });
 const leafpad=new T.CylinderGeometry(.5,.5,1,16,1,false,.207,PI*1.857);
 box(0,.068,-23.121,2.718,.107,15.113,'#536a49');
 face(water,0,.128,-23.121,2.541,14.961,0,-Q);
 for(let s of [-1,1]){
   box(1.363*s,.114,-23.121,.19,.223,15.321,stone);box(0,.114,-23.121+7.576*s,2.626,.223,.179,stone)
 }
 for(let i=0;i<62;i++){
   let x=(rand()-.5)*2.12,z=-16.121-rand()*14,r=.126+rand()*.287;
   paint(leafpad,x,.144+.006*rand(),z,r,.013,r,pick(['#688b34','#93a736','#879922','#5a7825']),0,rand()*PI*2);
   if(i%7===0){
    for(let k=0;k<8;k++){
      let t=k*PI/4;
      paint(round,x+.064*Math.cos(t),.194,z+.064*Math.sin(t),.089,.173,.048,k%2?'#e790a4':'#fed9de',0,-t,-.763)
    }
    ball(x,.207,z,.067,.076,.064,'#f5b83c')
   }
 }
 const pot=new T.CylinderGeometry(.5,.352,1,12);
 function planter(x,z,r,y=.017,h=.43){
   paint(pot,x,y+h*.5,z,r,h,r,'#954d36');pole(x,y+h,z,r*1.084,h*.161,'#b77041');pole(x,y+h+.019,z,r*.91,.05,'#62462a');
   pole(x,y+h+.38,z,.079,.77,'#5a4930');
   for(let k=0;k<3;k++){
      ball(x,y+h+.46+k*r*.348,z,r*(1.261-.194*k),r*.954,r*(1.196-.174*k),pick(['#507d33','#436e32','#69873b']),round)
   }
   shade(x,z,r*1.493,r*1.36,y+.034)
 }
 function lantern(x,z){
   pole(x,2.068,z,.087,4.138,'#1c5347');pole(x,.292,z,.259,.593,'#245940');pole(x,.687,z,.162,.314,'#385845');
   for(let s of [-1,1]){
     edge([x,3.131,z],[x+s*.469,3.524,z],.052,'#255644');
     pole(x+.468*s,3.641,z,.069,.286,green[0]);
     ball(x+.468*s,3.894,z,.387,.398,.387,'#eeeada')
   }
   ball(x,4.24,z,.416,.433,.416,'#fff6db');
   shade(x,z,.807,1.008,.042)
 }
 for(let s of [-1,1]){
    for(let i=0;i<3;i++){lantern(s*4.906,-8.777-11.073*i);planter(4.779*s,-10.455-i*9.182,.868)}
    for(let k=0;k<5;k++){
      let x=s*(6.598+k*1.353),z=-33.979;
      ball(x,.517,z,.93,.721,.83,pick(green),pebble)
    }
    for(let i=0;i<6;i++){
      const z=-7.528-i*4.427;
      for(let k=0;k<3;k++)ball(s*(5.807+k*.407),.329,z+rand()*.439,.734,.577,.664,pick(green),pebble)
    }
 }
 // Triple gateway; decorative bronze drum and abstract border motifs drawn, no invented text on columns.
 const drum=tex('drum',512,512,(a,w,h)=>{
   a.translate(256,256);
   function ring(r,c,n){a.beginPath();a.arc(0,0,r,0,2*PI);if(n){a.lineWidth=n;a.strokeStyle=c;a.stroke()}else{a.fillStyle=c;a.fill()}}
   ring(254,'#bf9564');
   for(const [r,n] of [[249,6],[224,4],[197,2],[160,6],[136,2],[100,5],[81,4]]){ring(r,'#785035',n);ring(r-5,'#edc184',2)}
   for(let i=0;i<64;i++){a.rotate(PI/32);a.fillStyle='#714832';a.fillRect(-4,-243,8,15);if(i%2===0){a.strokeStyle='#92562e';a.lineWidth=4;a.strokeRect(-5,-189,10,17);a.fillRect(-6,-124,12,10)}}
   a.beginPath();for(let j=0;j<28;j++){let t=PI*j/14,r=j%2?26:79;a.lineTo(r*Math.sin(t),r*Math.cos(t))}
   a.fillStyle='#755039';a.fill();ring(24,'#f3cc87');
 });
 const copper=tex('carved panels',1024,160,(a,w,h)=>{
   a.fillStyle='#a3744d';a.fillRect(0,0,w,h);
   for(let i=0;i<4;i++){
    a.strokeStyle=i%2?'#e3bb80':'#715138';a.lineWidth=3;a.strokeRect(3+i*4,3+i*4,w-6-i*8,h-6-i*8)
   }
   for(let i=0;i<14;i++){
     a.save();a.translate(40+i*72,80);a.strokeStyle='#e0ac68';a.lineWidth=4;a.beginPath();a.moveTo(-18,27);a.lineTo(-9,-23);a.lineTo(29,2);a.lineTo(9,3);a.lineTo(29,23);a.lineTo(-18,27);a.stroke();a.restore()
   }
 });
 const sentry=tex('ceramic figure',160,256,(a,w,h)=>{
   a.fillStyle='#dccc9e';a.fillRect(0,0,w,h);
   function path(d,c){a.fillStyle=c;a.strokeStyle='#23404d';a.lineWidth=2;const p=new Path2D(d);a.fill(p);a.stroke(p)}
   path('M64 17 L52 23 L39 14 L34 36 L53 49 L48 60 L106 60 L100 41 L122 29 L110 12 L94 20 L80 7 Z','#1e5881');
   a.beginPath();a.arc(80,62,19,0,PI*2);a.fillStyle='#c98549';a.fill();
   path('M47 74 L20 85 L25 130 L46 124 L24 202 L36 213 L16 238 L54 239 L80 177 L103 237 L145 237 L122 210 L137 199 L115 123 L140 128 L139 83 L103 72 L80 95 Z','#227ca3');
   path('M58 83 L103 131 L115 122 L47 76 Z M40 142 L115 142 L113 157 L39 156 Z M48 211 L69 165 L62 203 L80 195 L80 163 L111 214 L94 170 L73 183 Z','#e6bd53');
   for(let i=0;i<10;i++){a.strokeStyle='#decc93';a.beginPath();a.arc(i%2?40:119,84+Math.floor(i/2)*8,5,0,PI*2);a.stroke()}
 });
 const gz=-36.139;
 face(court,0,.594,-43.921,17.201,15.468,0,-Q);
 box(0,.281,-43.709,17.286,.572,15.553,'#ae977c');
 for(let i=0;i<4;i++){
   box(0,.083+i*.141,gz+.454+(3-i)*.266,14.422,.161,.39,i===3?stone:'#97988f');
   box(0,.152+i*.141,gz+.602+(3-i)*.266,14.46,.032,.085,stone)
 }
 box(0,.585,gz,14.498,.137,1.064,stone);
 // Clear span of main gate 3.90, paired narrow open slits to each side.
 arch(0,gz+.253,3.93,3.421,7.221,.554,wall);
 box(0,7.444,gz,9.15,.342,.708,wall);
 box(0,7.287,gz+.041,9.228,.083,.754,W);
 box(0,7.764,gz,6.669,.824,.644,wall);
 box(0,8.173,gz,6.924,.077,.821,W);
 face(copper,0,7.752,gz+.376,6.479,.769);
 face(drum,0,7.762,gz+.419,1.179,1.179);
 face(sign('ĐỀN TƯỞNG NIỆM CÁC VUA HÙNG',null,'#77511f',92),0,6.618,gz+.289,6.069,.777);
 for(let s of [-1,1]){
    box(2.157*s,3.883,gz,.391,6.681,.51,wall);
    arch(2.524*s,gz+.251,.351,3.49,7.232,.516,wall);
    box(3.305*s,3.911,gz,1.231,6.632,.531,wall);
    box(3.945*s,4.257,gz,.341,7.442,.697,wall);
    box(3.951*s,4.557,gz+.347,.182,5.531,.055,W);
    for(let j=0;j<13;j++)box(3.951*s,1.971+.394*j,gz+.388,.103,.103,.067,'#9b3237',0,0,.775);
    box(3.944*s,7.906,gz,.474,.242,.732,W);
    paint(spike,3.944*s,8.372,gz,.349,.705,.358,W);
    box(2.175*s,3.526,gz,.441,.117,.679,W);
    box(3.022*s,2.128,gz+.273,.671,2.509,.078,'#e4c789');
    face(sentry,3.026*s,2.251,gz+.327,.897,1.921,0,0,'white');
    arch(5.493*s,gz+.249,2.076,3.044,5.848,.519,wall);
    box(4.275*s,3.183,gz,.38,5.338,.518,wall);
    box(6.759*s,3.267,gz,.484,5.616,.574,wall);
    box(5.513*s,5.858,gz,2.894,.091,.658,W);
    box(5.51*s,4.635,gz+.273,2.659,.094,.086,ochre);
    box(6.86*s,3.807,gz+.334,.161,4.034,.052,W);
    for(let j=0;j<11;j++)box(6.861*s,1.994+j*.358,gz+.389,.109,.109,.064,'#aa3644',0,0,.72);
    paint(spike,6.805*s,6.301,gz,.451,.562,.445,'#ce8589');
    for(let i=0;i<6;i++)ball(s*(4.488+i*.395),5.264,gz+.28,.211,.211,.116,'#b26c3c',pebble);
    for(let k=-4;k<=4;k++)pole((5.483+.201*k)*s,1.686,gz-.039,.053,2.062,'#9a372a');
    box(5.491*s,1.562,gz+.034,2.091,.073,.093,'#942713');box(5.492*s,2.695,gz+.027,2.116,.079,.102,'#942713');
    box(7.846*s,1.222,gz,1.656,1.36,.26,wall);
    planter(3.662*s,gz+1.134,.737,.381,.463);planter(7.203*s,gz+1.713,.975,.023,.559);
    box(2.42*s,.689,gz+.871,.599,.474,.67,wall);
    ball(2.426*s,1.201,gz+.851,.492,.672,.553,gold);
    ball(2.424*s,1.558,gz+.981,.428,.409,.461,gold);
    for(let j=0;j<7;j++)ball(2.424*s+.248*Math.sin(j*.898),1.578+.215*Math.cos(j*.898),gz+.953,.166,.164,.137,ochre,pebble);
    for(let h of [-1,1])ball(2.424*s+.086*h,1.579,gz+1.18,.059,.048,.044,dark);
    for(let k=0;k<5;k++)box((3.581-k*.101)*s,6.471+k*.062,gz+.31,.101,.119,.081,'#723a2c');
 }
 // View from the threshold into the public courtyard. The sanctuary is not an interior survey.
 const tile=tex('clay',512,256,(a,w,h)=>{
   for(let i=0;i<32;i++){
     let x=i*16,g=a.createLinearGradient(x,0,x+16,0);g.addColorStop(0,'#762b1b');g.addColorStop(.38,'#d76934');g.addColorStop(.66,'#e89047');g.addColorStop(1,'#8e3320');
     a.fillStyle=g;a.fillRect(x,0,16,h)
   }
   for(let i=0;i<16;i++){a.fillStyle='#5a261778';a.fillRect(0,i*16,512,2);a.fillStyle='#ffc37499';a.fillRect(0,i*16+2,512,1)}
 },{repeat:[3,1]});
 function rooflet(x,y,z,w,d,angle){
   let cz=z-d*.5*Math.cos(angle),cy=y+d*.5*Math.sin(angle);
   box(x,cy,cz,w,.123,d,roof,angle);face(tile,x,cy+.084,cz,w,d,0,angle-Q);
   box(x,y-.064,z,w+.126,.132,.112,'#be542a');box(x,y-.186,z,w+.119,.107,.128,'#86381e');
   for(let i=0;i<49;i++)paint(cyl,x-w*.5+i*w/48,y+.019,z+.023,.108,.138,.108,'#ca7845',Q);
   for(let s of [-1,1]){edge([x+s*(w/2-.531),y+.011,z],[x+s*(w/2+.157),y+.367,z-.091],.113,ochre);
      edge([x+s*(w/2+.156),y+.343,z-.091],[x+s*(w/2+.162),y+.565,z-.144],.099,gold)}
 }
 const wood='#823b28';
 box(0,2.438,-49.013,11.928,4.171,3.152,'#753925');
 box(0,.882,-46.901,13.25,.567,4.944,'#bc936c');
 for(let i=0;i<3;i++)box(0,.689+.156*i,-43.862-i*.277,5.745,.151,.57,'#dbb58b');
 for(let i=-3;i<=3;i++){
   let x=i*1.778;
   box(x,2.634,-47.398,1.654,2.883,.167,'#592b20');
   for(let j=0;j<6;j++)box(x-.642+j*.251,2.682,-47.233,.067,2.939,.179,'#a84e2e');
   box(x,2.402,-47.119,1.623,.106,.117,'#cf8753');box(x,1.558,-47.119,1.624,.107,.116,'#b77b44')
 }
 for(let i of [-3,-2,-1,1,2,3]){
   let x=i*1.93;
   pole(x,2.897,-45.254,.342,3.667,wood);
   pole(x,1.363,-45.254,.511,.429,'#ccb099');
   pole(x,4.133,-45.254,.491,.279,'#a85322');
   edge([x,3.722,-45.254],[x,4.122,-44.271],.133,wood,cube)
 }
 box(0,4.283,-45.242,12.282,.341,.594,'#9a4322');
 box(0,5.917,-47.563,8.722,1.04,2.926,'#a74930');
 for(let k=-7;k<=7;k++)box(k*.553,6.028,-46.072,.12,.726,.109,ochre);
 rooflet(0,4.377,-44.071,13.409,3.237,.438);rooflet(0,6.17,-45.828,9.622,2.717,.391);
 box(0,7.274,-48.294,9.516,.177,.235,ochre);
 for(let h of [-1,1])for(let j=0;j<14;j++)ball(h*(.49+j*.24),7.512+Math.sin(j*.96)*.153,-48.34,.351,.211,.219,'#a45f3b',pebble);
 // Ceremonial urn, plants and courtyard walls, no deities or historical portraits depicted.
 let uz=-41.702;
 pole(0,.786,uz,2.048,.379,'#bf9156');pole(0,.966,uz,2.144,.104,ochre);
 pole(0,1.206,uz,.765,.434,gold);
 ball(0,1.686,uz,1.347,.816,1.317,'#d6a536');pole(0,2.045,uz,1.523,.112,'#f2bb4a');
 pole(0,2.12,uz,1.241,.026,'#796441');
 for(let s of [-1,1]){
   paint(tube,.695*s,2.109,uz,.423,.77,.861,gold);
   for(let k=0;k<3;k++)planter(s*(4.698+k*.434),-43.239+k*2.136,.843,.595,.57);
   box(8.235*s,1.19,-43.489,.36,1.23,14.39,wall);box(8.235*s,1.843,-43.489,.509,.119,14.871,roof);
   for(let j=0;j<5;j++)box(8.237*s,1.39,-37.491-j*2.601,.613,1.656,.543,ochre)
 }
 for(let k=-4;k<=4;k++)box(k*.068,2.43,uz,.017,.622,.017,'#ab4828',0,0,.054*k);
 shade(0,uz,3.783,2.828,.61);
 for(let s of [-1,1]){
   face(canopyShadow,s*6.259,.632,-39.451,10.683,11.261,0,-Q,'white',s*.34);
   box(s*6.652,2.202,-49.113,1.798,3.124,3.38,'#9f5f2a');
   for(let k=0;k<3;k++){pole(s*(6.25+k*.391),2.036,-47.368,.156,2.117,wood)}
   for(let k=0;k<4;k++){
     let x=(3.556+.321*k)*s;
     pole(x,1.326,-44.11,.454,.357,'#aa502c');
     for(let j=0;j<7;j++)ball(x+rand()*.298-.139,1.574+rand()*.317,-44.203+rand()*.238,.171,.192,.176,pick(['#dca629','#e1a127','#ebcb52']),pebble)
   }
 }
 for(let j=0;j<12;j++){
   let t=PI*2*j/12;
   ball(.59*Math.sin(t),1.788,uz+.59*Math.cos(t),.131,.202,.133,'#ac7729',pebble)
 }
shade(0,-46.452,16.21,7.361,1.185);
 for(let [x,z,a,hat,bag] of [[-2.413,2.829,-.497,0,1],[3.012,3.614,-1.44,0,0],[-3.912,-5.301,.138,0,1],[2.294,-8.711,2.699,0,0],[2.942,-9.481,3.19,0,0],[3.756,-21.365,.23,1,0],[-3.721,-26.417,3.411,0,1],[3.386,-32.711,3.093,0,1],[-4.99,-30.02,.817,0,0]])visitor(x,z,a,pick(['#b76045','#daac74','#426c75','#9f3444','#9987a4','#578ba3','#f2e0bc']),hat,bag);
  for(const {geo,material,matrices,colors} of targets.values()){
   const obj=new T.InstancedMesh(geo,material,matrices.length);
   matrices.forEach((m,i)=>{obj.setMatrixAt(i,m);obj.setColorAt(i,col.set(colors[i]))});
   obj.computeBoundingSphere();scene.add(obj)
 }
 const shot=(time,position,target,title,caption)=>({time,position,target,title,caption});

 const shots=[
   shot(0,[2.147,2.105,12.918],[0,3.184,-.052],'Công viên Tao Đàn','Đi qua tấm biển xanh để vào khu vườn từng được người Sài Gòn gọi là Vườn Ông Thượng.'),
   shot(5,[.246,1.786,3.868],[.41,2.123,-6.476],'Nhịp sáng trong công viên','Ngày thường, người dân đến đi bộ và tập thể dục. Hội Hoa Xuân là sự kiện dịp Tết.'),
   shot(10,[-1.77,1.858,-4.285],[-5.664,4.821,-10.31],'Những hàng cổ thụ','Từ gốc cây, nhìn lên các tầng cành đan nhau. Ở Tao Đàn có những cây đã sống hàng trăm năm.'),
   shot(15,[-1.383,1.731,-12.643],[0,1.733,-25.887],'Hồ trước đền','Dọc hai bên mặt nước là hai lối đi. Cổng tam quan màu vàng nổi bật giữa những tán xanh.'),
   shot(20,[-2.31,1.435,-21.273],[.157,.447,-24.733],'Sát mặt nước','Nhìn chếch xuống hồ để thấy các lá tròn chen nhau, rồi đi tiếp về phía tam quan.'),
   shot(25,[-1.246,2.32,-27.476],[0,4.38,-36.03],'Đền tưởng niệm các Vua Hùng','Trên vòm giữa là tên đền và mặt trống đồng. Hai cổng nhỏ nằm đối xứng qua lối chính.'),
   shot(30,[.264,1.934,-33.298],[0,2.605,-42.139],'Bậc thềm','Qua cổng là khoảng sân lát gạch, phía trong là tiền điện mái ngói.'),
   shot(35,[.693,2.292,-37.393],[0,3.071,-45.301],'Nhìn từ sân đền','Bên trong có gian thờ các Vua Hùng và Quốc Mẫu Âu Cơ. Tuyến 3D dừng ngoài sân.')
 ];
 const spots=[shots[0],shots[3],shots[5]].map(({title,caption,position,target})=>({title,caption,position,target}));
 return {id:'taodan',title:'Công viên Tao Đàn',subtitle:'Qua hàng cổ thụ đến tam quan',scene,shots,spots,
   note:'Cảnh ngày thường, không phải Hội Hoa Xuân. Cổng, hàng cây và cụm hồ – đền được nối thành một tuyến rút gọn theo ảnh; không dùng làm chỉ đường. Tán cây, tranh trang trí và sân đền được cách điệu; không dựng nội điện.',
   spawn:{position:[0,1.699,10.16],target:[0,2.985,0]},
   bounds:{min:[-9,-40],max:[9,15]},
   allow(x,z){
    if(Math.abs(x)>9||z< -40.016||z>15.03)return false;
    if(z>1.17)return true;
    if(z< -34.136)return Math.abs(x)<1.57;
    return Math.abs(x)<4.061&&(z< -31.052||z> -15.039||Math.abs(x)>1.741)
   },
   source:[
    {title:'Du lịch TP.HCM · Cây cổ thụ và Hội Hoa Xuân',url:'https://hello.hochiminhcity.gov.vn/vi/discover/cong-vien-tao-dan'},
    {title:'Tuổi Trẻ · Từ Vườn Ông Thượng đến Tao Đàn',url:'https://tuoitre.vn/tu-vuon-ong-thuong-vuon-bo-ro-den-cong-vien-tao-dan-1020256.htm'},
    {title:'Thanh Niên · Ảnh cổng công viên năm 2024',url:'https://thanhnien.vn/gay-cay-xanh-cong-vien-tao-dan-lam-2-nguoi-tu-vong-3-nguoi-bi-thuong-185240809091239592.htm'},
    {title:'Sài Gòn Giải Phóng · Tìm hiểu đền tưởng niệm',url:'https://www.sggp.org.vn/muctim/check-in-den-hung-hoc-nhieu-dieu-hay-post26254.html'},
    {title:'Dân Việt · Mặt hồ và các gian thờ tại Tao Đàn',url:'https://danviet.vn/giai-ma-cac-den-tho-vua-hung-tai-tphcm-co-den-den-nay-tron-100-nam-d1421597.html'},
    {title:'Saigoneer · Ảnh chi tiết cổng và mặt trống đồng',url:'https://saigoneer.com/in-plain-sight/27856-to-appreciate-tao-%C4%91%C3%A0n-more%2C-study-the-park-s-past%2C-present%2C-and-future'}
   ]
 }
}
