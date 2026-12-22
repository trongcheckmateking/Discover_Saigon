// Procedural city fleet. Canonical forward is +Z, road surface y=0.
// No brand, official route numbers, or external assets. Shared instance batches keep render calls small.
export function roadFleet(T, scene){
 const g={
  box:new T.BoxGeometry(), egg:new T.SphereGeometry(1,8,5),
  rod:new T.CylinderGeometry(1,1,1,7), wheel:new T.CylinderGeometry(1,1,1,14),
  quad:new T.PlaneGeometry(),arch:new T.RingGeometry(.86,1,14,1,0,Math.PI)
 };
 const c={black:0x20282b,rubber:0x1c2021,plastic:0x333c40,metal:0xb0b9b8,disc:0x696e70,shade:0x253b4b,
  glass:0x395f73,pale:0xdfedef,white:0xf4efe2,red:0xd62935,amber:0xe9a232,blue:0x3e7aab};
 const bodies=[0xf1eee7,0x26333a,0x9f3e39,0x386277,0xb6b8b7,0x315753,0x745f53,0x434952,0xdecb9e];
 const cloth=[0x234156,0x947152,0x3b7560,0x707e8d,0x903e3e,0xb3b2a4,0x397698];
 const helmets=[0x1e272e,0xe2e9e8,0xb8443e,0x2f5866,0xc29751,0x6f6e75,0x416763];
 const skins=[0xca936c,0xb77d59,0xdea77b,0xa66b51];
 const white=new T.MeshLambertMaterial({color:0xffffff});
 const paint=new T.MeshStandardMaterial({color:0xffffff,roughness:.47,metalness:.17});
 const glazing=new T.MeshStandardMaterial({color:0xffffff,roughness:.21,metalness:.31});
 const lamps=new T.MeshBasicMaterial({color:0xffffff});
 const scratch=new T.Object3D(), rot=new T.Matrix4(), k=new T.Matrix4(), pose=new T.Matrix4(),
  combined=new T.Matrix4(), tint=new T.Color(), up=new T.Vector3(0,1,0), dir=new T.Vector3();
 const picture=(w,h,fn)=>{const el=document.createElement('canvas');el.width=w;el.height=h;fn(el.getContext('2d'),w,h);const t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;return t};
 const contact=new T.MeshBasicMaterial({map:picture(64,64,(p,w,h)=>{const s=p.createRadialGradient(32,32,0,32,32,32);s.addColorStop(0,'#111719c4');s.addColorStop(.6,'#11171970');s.addColorStop(1,'#11171900');p.fillStyle=s;p.fillRect(0,0,w,h)}),transparent:true,depthWrite:false});
 const board=new T.MeshBasicMaterial({map:picture(384,64,(p,w,h)=>{p.fillStyle='#263235';p.fillRect(0,0,w,h);for(let x=2;x<w;x+=5)for(let y=3;y<h;y+=5){p.fillStyle='#805133';p.fillRect(x,y,1,1)}
  p.fillStyle='#ffbf65';p.font='bold 39px monospace';p.textAlign='center';p.textBaseline='middle';p.fillText('XE BUÝT',192,34)}),side:T.DoubleSide});
 let stepIndex=0;
 const batches=new Map(),actors=[],dims={scooter:[.89,2.32,.234],car:[2.25,4.96,.31],bus:[3.06,11.82,.465]};
 // A low-poly, rounded body generated from transverse sections. Keeps readable raked silhouettes rather than box stacks.
 function sweep(name,sections){
  if(g[name])return g[name];let p=[],ix=[],n=8,e=name==='bus-hull'?.27:.5;
  sections.forEach(([z,w,y,h],i)=>{
   for(let j=0;j<n;j++){const q=j*Math.PI/4,x=Math.sin(q),v=Math.cos(q);p.push(w*Math.sign(x)*Math.pow(Math.abs(x),e),y+h*Math.sign(v)*Math.pow(Math.abs(v),e),z)}
   if(i)for(let j=0;j<n;j++){const a=(i-1)*n+j,b=(i-1)*n+(j+1)%n;ix.push(a,b,a+n,b,b+n,a+n)}
  });
  for(let j=1;j<n-1;j++){const a=(sections.length-1)*n;ix.push(0,j+1,j,a,a+j,a+j+1)}
  let q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setIndex(ix);
  // The ring above is clockwise as seen from +Z; invert once so reflective lighting and face culling match.
  const index=q.index.array;for(let i=0;i<index.length;i+=3)[index[i+1],index[i+2]]=[index[i+2],index[i+1]];
  q.computeVertexNormals();g[name]=q;return q
 }
 function add(kind,variant,options={}){
  const v={kind,model:variant,x:0,y:0,z:0,yaw:0,lean:0,spin:0,brake:false,turn:0};
  const n=((variant||0)%105+105)%105;
  const col=options.paint??bodies[n%bodies.length], coat=cloth[Math.floor(n/2)%cloth.length],
   hat=helmets[(n+3)%helmets.length], skin=skins[Math.floor(n/3)%skins.length];
  actors.push(v);
  function part(geo,mat,color,x,y,z,w,h,d,rx=0,ry=0,rz=0,dynamic=null){
   const key=geo.id+':'+mat.id;if(!batches.has(key))batches.set(key,{geo,mat,items:[]});
   scratch.position.set(x,y,z);scratch.scale.set(w,h,d);
   if(rx?.isQuaternion)scratch.quaternion.copy(rx);else scratch.rotation.set(rx,ry,rz);
   scratch.updateMatrix();batches.get(key).items.push({v,color,m:scratch.matrix.clone(),dynamic})
  }
  const b=(col,x,y,z,w,h,d,rx=0,ry=0,rz=0,m=white)=>part(g.box,m,col,x,y,z,w,h,d,rx,ry,rz);
  const e=(col,x,y,z,w,h,d,rx=0,ry=0,rz=0,m=white)=>part(g.egg,m,col,x,y,z,w,h,d,rx,ry,rz);
  const rod=(col,a,o,r)=>{
   const q=new T.Quaternion().setFromUnitVectors(up,dir.set(o[0]-a[0],o[1]-a[1],o[2]-a[2]).normalize());
   part(g.rod,white,col,(a[0]+o[0])/2,(a[1]+o[1])/2,(a[2]+o[2])/2,r,Math.hypot(o[0]-a[0],o[1]-a[1],o[2]-a[2]),r,q)
  };
  function circle(x,y,z,r,w,side,isSteered=false){
   const tire=[x,y,z,r,isSteered];
   part(g.wheel,white,c.rubber,x,y,z,r,w,r,0,0,Math.PI/2,tire);
   part(g.wheel,white,c.disc,x,y,z,r*.71,w+.017,r*.71,0,0,Math.PI/2,tire);
   part(g.wheel,white,c.metal,x,y,z,r*.29,w+.029,r*.29,0,0,Math.PI/2,tire);
   const offsets=kind==='scooter'?[-1,1]:[side];
   for(const sign of offsets)for(let j=0;j<3;j++){
    const a=j*Math.PI/3,off=w*.5+.009;
    part(g.box,white,c.metal,x+sign*off,y,z,.015,r*1.29,.029,a,0,0,tire)
   }
  }
  function brake(x,y,z,w,h,d){part(g.box,lamps,c.red,x,y,z,w,h,d,0,0,0,'brake')}
  const D=dims[kind];part(g.quad,contact,0xffffff,0,.019,0,D[0],D[1],1,-Math.PI/2);
  if(kind==='scooter'){
   const low=n%4===0,delivery=!options.parked&&n%7===1, two=!options.parked&&!delivery&&n%11===5,rz=low?.625:.666;
   circle(0,.235,rz,.232,.105,1,true);circle(0,.235,-.638,.232,.113,1);
   e(c.black,0,.365,.09,.158,.058,.423); b(c.plastic,0,.357,.07,.345,.058,.47);
   rod(c.disc,[.12,.259,-.643],[.12,.399,-.19],.059);
   e(col,0,.563,-.391,.218,.17,.452,0,0,0,paint);
   e(c.plastic,0,.719,-.307,.19,.053,.411,-.06);
   e(col,0,.434,.706,.127,.063,.268,0,0,0,paint);
   e(col,0,low?.657:.71,.429,.187,low?.237:.288,.145,-.24,0,0,paint);
   e(col,0,.916,.488,.22,.089,.119,0,0,0,paint);e(c.white,0,.917,.589,.153,.041,.024,0,0,0,lamps);
   brake(0,.601,-.81,.199,.087,.038);b(c.pale,0,.436,-.805,.19,.073,.028,-.14);
   for(const q of [-1,1]){
    rod(c.metal,[q*.071,.29,.66],[q*.066,.78,.495],.027);
    rod(c.black,[0,.923,.467],[q*.282,.915,.436],.023);
    rod(c.black,[q*.234,.937,.468],[q*.31,1.088,.465],.011);
    e(c.glass,q*.32,1.091,.471,.062,.035,.021,0,0,q*.16,glazing);
    e(c.amber,q*.171,.682,.482,.025,.041,.023,0,0,0,lamps)
   }
   function rider(z,h,top,helm,passenger=false){
    const pants=[0x283744,0x3a3b3a,0x4f514c][n%3];
    e(top,0,h+1.079,z-.06,.19,.308,.137,.16);
    e(top,0,h+1.24,z-.023,.21,.121,.139);
    e(skin,0,h+1.474,z+.033,.111,.133,.108,.08);
    e(helm,0,h+1.54,z+.009,.131,.109,.132);
    e(c.shade,0,h+1.519,z+.119,.103,.02,.042,0,0,0,glazing);
    if(n%4!==2)e(0xc2d5d7,0,h+1.44,z+.12,.085,.044,.03);
    for(const q of [-1,1]){
     rod(pants,[q*.1,h+.809,z-.06],[q*.18,.61,z+.239],.072);
     rod(pants,[q*.18,.61,z+.239],[q*.167,.374+(passenger?.052:0),z+.133],.048);
     e(c.black,q*.169,.364+(passenger?.052:0),z+.181,.056,.033,.106);
     rod(top,[q*.17,h+1.207,z],[q*.239,h+1.003,z+.195],.062);
     rod(skin,[q*.239,h+1.003,z+.195],[q*(passenger?.118:.268),passenger?1.055:.918,z+(passenger?.35:.449)],.039);
     if(!passenger)e(skin,q*.266,.916,z+.45,.041,.026,.042)
    }
   }
   if(!options.parked)rider(-.016,0,coat,hat);
   else rod(c.metal,[.033,.33,-.109],[.189,.018,.008],.013);
   if(two)rider(-.415,-.083,0x8f7476,0xf6ece2,true);
   if(delivery){
    b(0x3a7b56,0,.855,-.689,.432,.367,.389,0,0,0,paint);
    b(0xd3d9b5,0,.866,-.887,.34,.046,.013)
   }else if(!options.parked&&!two&&n%4===2){
    e(0x36464b,0,1.098,-.223,.149,.221,.078,.16);
    b(0x9caa99,0,1.115,-.293,.232,.044,.016)
   }
  }else if(kind==='car'){
   const suv=n%3===1,H=suv?.19:0;
   const shell=sweep('car-lower',[[-2.08,.655,.565,.133],[-1.97,.832,.598,.22],[-1.39,.875,.629,.238],[-.78,.88,.646,.24],[.83,.88,.642,.222],[1.59,.873,.601,.194],[1.96,.806,.589,.158],[2.09,.594,.572,.111]]);
   const cabin=sweep(suv?'suv-glass':'sedan-glass',[[-1.54,.66,.807,.053],[-1.01,.739,1.055+H*.26,.255+H*.26],[-.55,.742,1.124+H*.35,.293+H*.39],[.43,.744,1.115+H*.35,.293+H*.39],[1.08,.737,.935,.174],[1.46,.655,.795,.035]]);
   const roof=sweep(suv?'suv-roof':'sedan-roof',[[-1.07,.493,1.305+H,.046],[-.8,.606,1.367+H,.049],[.38,.622,1.374+H,.048],[.66,.504,1.316+H,.043]]);
   part(shell,paint,col,0,0,0,1,1,1);part(cabin,glazing,c.glass,0,0,0,1,1,1);part(roof,paint,col,0,0,0,1,1,1);
   for(const q of [-1,1]){
    for(const z of [-1.345,1.34]){
     circle(q*.806,.31,z,.309,.198,q,z>0);
     part(g.arch,white,c.plastic,q*.892,.31,z,.355,.344,1,0,q*Math.PI/2)
    }
    b(col,q*.737,1.057+H*.54,-.039,.053,.348+H,.054,0,0,q*.13,paint);
    b(c.plastic,q*.879,.554,-.012,.029,.064,1.986);
    for(const z of [-.627,.322])b(c.metal,q*.893,.794,z,.029,.025,.129);
    e(col,q*.949,.97,.687,.104,.048,.092,0,0,0,paint);
    b(c.white,q*.59,.659,1.993,.399,.10,.051,0,q*.25,0,lamps);
    brake(q*.599,.681,-1.972,.387,.107,.063);
    b(c.amber,q*.835,.633,1.833,.037,.073,.133,0,0,0,lamps)
   }
   b(c.black,0,.556,2.069,.715,.161,.041);b(c.metal,0,.569,2.091,.592,.024,.022);
   b(c.white,0,.472,-2.062,.302,.098,.024);
   b(c.white,0,.464,2.088,.302,.093,.022)
  }else{
   const blue=n%3===1,body=blue?0x34798e:0x357152,accent=blue?0x80b9c4:0x7faa66;
   const hull=sweep('bus-hull',[[-5.16,.916,1.65,1.205],[-4.99,1.154,1.683,1.291],[-3.64,1.178,1.689,1.312],[3.66,1.177,1.693,1.31],[5.0,1.163,1.666,1.29],[5.2,.974,1.637,1.221]]);
   part(hull,paint,body,0,0,0,1,1,1);
   for(const q of [-1,1]){
    b(c.pale,q*1.136,2.681,0,.038,.088,9.53);
    b(c.shade,q*1.17,2.105,0,.056,1.107,9.57);
    for(let j=0;j<8;j++){
     const z=-4.21+j*1.19;
     b(j%3===1?0x365b70:0x406075,q*1.203,2.19,z,.023,.806,1.077,0,0,0,glazing);
     if(j%2===0)b(0x65818b,q*1.213,2.282,z+.405,.016,.677,.023)
    }
    for(const z of [-3.12,3.17]){
     circle(q*1.022,.465,z,.462,.287,q,z>0);
     part(g.arch,white,c.plastic,q*1.178,.465,z,.518,.515,1,0,q*Math.PI/2)
    }
    if(q>0)for(const z of [-.628,3.87]){
     b(c.black,1.231,1.583,z,.041,2.242,1.145);
     for(const a of [-1,1]){b(c.glass,1.254,1.789,z+a*.266,.021,1.701,.472,0,0,0,glazing);b(c.pale,1.264,.8,z+a*.271,.012,.043,.241)}
    }
    b(accent,q*1.185,1.152,-1.023,.035,.133,6.65);
    b(c.white,q*.815,.765,5.179,.358,.164,.073,0,q*.114,0,lamps);
    brake(q*.865,.818,-5.13,.211,.294,.045);
    rod(c.black,[q*1.145,2.5,4.824],[q*1.419,2.48,5.174],.025);
    e(c.shade,q*1.433,2.343,5.165,.092,.149,.085)
   }
   b(c.shade,0,2.031,5.18,1.945,1.191,.052,0,0,0,glazing);
   b(0x335262,0,2.027,-5.15,1.815,.865,.06,0,0,0,glazing);
   b(c.black,0,1.967,5.212,.027,.95,.018);
   for(const q of [-1,1])b(c.black,q*.418,1.584,5.218,.674,.031,.016,0,0,q*.228);
   part(g.quad,board,0xffffff,0,2.727,5.172,1.414,.244,1);
   b(c.pale,0,3.002,-.75,1.738,.165,2.74);
   for(let j=0;j<7;j++)b(c.metal,(j-3)*.173,3.094,-.72,.068,.018,1.287);
   b(0xe0ae57,0,.49,5.196,.394,.135,.029)
  }
  return v
 }
 function bake(){
  for(const a of batches.values()){
   const m=new T.InstancedMesh(a.geo,a.mat,a.items.length);m.name='Saigon traffic · '+a.geo.type;
   m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(m);
   a.m=m;
   a.items.forEach((entry,i)=>m.setColorAt(i,tint.setHex(entry.color)));
   m.instanceColor.needsUpdate=true
  }
 }
 function step(){
  stepIndex++;
  for(const v of actors){
   v.root??=new T.Matrix4();
   v.root.makeRotationY(v.yaw);
   if(v.lean)v.root.multiply(rot.makeRotationZ(v.lean));
   v.root.setPosition(v.x,v.y,v.z)
  }
  for(const a of batches.values()){
   let updateColor=false;
   for(let i=0;i<a.items.length;i++){
    const {v,m,color,dynamic}=a.items[i];
    if(Array.isArray(dynamic)){
     // Spin is distance-driven. All spokes and hubs in a wheel reuse one pivot transform.
     if(dynamic.frame!==stepIndex){
      const [x,y,z,r,front]=dynamic;
      dynamic.frame=stepIndex;
      dynamic.pose??=new T.Matrix4();
      pose.makeTranslation(x,y,z);
      if(front&&v.turn)pose.multiply(rot.makeRotationY(v.turn));
      pose.multiply(rot.makeRotationX(v.spin/r)).multiply(k.makeTranslation(-x,-y,-z));
      dynamic.pose.multiplyMatrices(v.root,pose)
     }
     combined.multiplyMatrices(dynamic.pose,m)
    }else{
     combined.multiplyMatrices(v.root,m);
     if(dynamic==='brake'){a.m.setColorAt(i,tint.setHex(v.brake?0xff5047:color));updateColor=true}
    }
    a.m.setMatrixAt(i,combined)
   }
   a.m.instanceMatrix.needsUpdate=true;if(updateColor)a.m.instanceColor.needsUpdate=true
  }
 }
 const stats=()=>({vehicles:actors.reduce((p,v)=>(p[v.kind]=(p[v.kind]||0)+1,p),{}),
  instances:[...batches.values()].reduce((n,a)=>n+a.items.length,0),
  drawCalls:batches.size, models:Object.keys(g).filter(k=>/sedan|suv|bus/.test(k))});
 return {add,bake,step,stats}
}
