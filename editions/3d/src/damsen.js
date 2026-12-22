// Dam Sen Cultural Park: independent lakeside and wheel views. Local meshes & textures only.
export function build(api) {
 const T=api.T,scene=new T.Scene(),PI=Math.PI,Q=PI/2;
 const W='#ffefcf',wall='#f9d68a',ochre='#d49a4a',dark='#49322b',teal='#13564f',iron='#46484c',tin='#90a5a9',red='#bc2730',roof='#b5482d';
 let seed=1985;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(rand()*a.length)];
 let parent=scene,cabin=-1;const targets=new Map(),memo=new Map(),get=(key,fn)=>{if(!memo.has(key))memo.set(key,fn());return memo.get(key)};
 const point=(x,y,z)=>new T.Vector3(x,y,z);
 scene.background=new T.Color('#9bcde9');scene.fog=new T.FogExp2('#c9d7d1',.00568);
 scene.add(new T.HemisphereLight(0xfff8ef,0xb5baa8,1.79));
 const sun=new T.DirectionalLight(0xfff0cf,1.68);sun.position.set(-22,29,24);scene.add(sun);
 const fill=new T.DirectionalLight(0xe2f6ff,.59);fill.position.set(9,18,-6);scene.add(fill);
 const cube=new T.BoxGeometry(1,1,1),plane=new T.PlaneGeometry(1,1),cyl=new T.CylinderGeometry(.5,.5,1,9),
 round=new T.SphereGeometry(.5,7,5),pebble=new T.IcosahedronGeometry(.5,0),spike=new T.ConeGeometry(.5,1,18),tube=new T.TorusGeometry(.455,.045,6,32);
 const dummy=new T.Object3D(),col=new T.Color();
 const main=new T.MeshStandardMaterial({roughness:.91,metalness:.025}),bright=new T.MeshBasicMaterial({side:T.DoubleSide});
 function paint(geo,x,y,z,w,h,d,c,rx=0,ry=0,rz=0,material=null,quat=null){
   const key=parent.uuid+geo.uuid+(material?.uuid||'');
   if(!targets.has(key))targets.set(key,{parent,geo,material:material||main,matrices:[],colors:[],indices:[]});
   const b=targets.get(key);
   dummy.position.set(x,y,z);dummy.scale.set(w,h,d);
   if(quat)dummy.quaternion.copy(quat);else dummy.rotation.set(rx,ry,rz,'YXZ');
   dummy.updateMatrix();b.matrices.push(dummy.matrix.clone());b.colors.push(c);b.indices.push(cabin);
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
 // The official park photographs show a blue support frame, red central spokes, a white
 // lattice and multi-coloured gondolas. Counts, clearances and speed here are visual approximations.
 const blue='#1262aa',navy='#184f82',ice='#f6f9f2',scarlet='#c9313c',cyan='#15a9d5',gold='#efb424',forest='#2a6047';
 const wx=2.83,wz=-74.41,wy=22.62,R=19.183,N=40;
 const worldWheel=new T.Group(),rotor=new T.Group(),pods=new T.Group();
 worldWheel.position.set(wx,wy,wz);worldWheel.rotation.y=-.174;
 worldWheel.add(rotor,pods);scene.add(worldWheel);
 parent=worldWheel;
 const thin=new T.CylinderGeometry(.5,.5,1,6);
 // Fore and aft supports, cross-beams, stepped machine housing.
 for(let s of [-1,1]){
    for(let p of [-1,1]){
      const foot=[s*9.54,-wy+.227,p*5.67];
      edge(foot,[.47*s,-.19,p*2.563],.569,blue);
      edge([s*6.59,-wy+.31,p*4.132],[s*.629,-.71,p*1.992],.34,navy);
      box(...foot,1.568,.632,2.362,'#b7ab98');
      for(let v=0;v<3;v++){
        let u=(v+1)*.238;
        const y=-wy*u-.14,z=p*(2.564+u*3.107),x=9.058*u+.481;
        edge([-x,y,z],[x,y,z],.274,blue);
        edge([x*s,y,z],[(x-1.638)*s,y+3.74,z-p*.504],.118,cyan)
      }
    }
    box(0,-.564,2.751*s,2.631,1.132,1.084,blue);
    paint(cyl,0,.004,3.286*s,1.647,.251,1.647,ice,Q);
    paint(cyl,0,.004,3.433*s,1.136,.122,1.136,'#c4e0e4',Q)
 }
 paint(cyl,0,0,0,1.974,6.469,1.974,navy,Q);
 for(let j=0;j<31;j++){
   let y=-1.24-j*.551;
   edge([-.386,y,3.302-j*.049],[.383,y,3.302-j*.049],.047,gold,thin)
 }
 for(let s of [-1,1])edge([s*.394,-1.22,3.302],[s*.394,-17.913,1.851],.068,gold,thin);
 parent=rotor;
 const v=(i,r,z)=>[Math.cos(i*PI*2/N)*r,Math.sin(i*PI*2/N)*r,z];
 const truss=(a,b,l,c)=>edge(a,b,c===ice?l*1.4:l*1.16,c===ice?'#e5f1f3':c,thin);
 for(let k=0;k<N;k++){
   for(let s of [-1,1]){
      const p=s*.9;
      truss(v(k,R,p),v(k+1,R,p),.114,ice);
      truss(v(k,R,p),v(k,5.154,s*1.851),.083,ice);
      truss(v(k,5.154,s*1.851),v(k+1,.998,s*1.407),.106,scarlet);
      truss(v(k,5.154,s*1.851),v(k-1,.998,s*1.407),.106,scarlet);
      for(let j=0;j<3;j++){
        let r=R-(j+1)*3.327,l=s*(.9+.225*(j+1));
        truss(v(k,r,l),v(k+1,r,l),j===0?.101:.076,j===0?'#98d6db':ice);
        truss(v(k,r,l),v(k+s,r+3.327,l-.225*s),.054,ice)
      }
      truss(v(k,6.01,1.8*s),v(k+s,9.202,1.566*s),.062,ice);
      truss(v(k,5.18,1.852*s),v(k+1,5.18,1.852*s),.108,scarlet);
      truss(v(k,3.421,1.684*s),v(k+1,3.421,1.684*s),.106,scarlet)
   }
   truss(v(k,R,.992),v(k,R,-.992),.119,ice);
   truss(v(k,R,.897),v(k+1,R,-.897),.063,ice);
   truss(v(k,12.531,1.389),v(k,12.531,-1.389),.069,ice);
 }
 // Four coloured lathed shell panels around each suspended basket. The carrier rotates,
 // but the cabin's up vector stays vertical; all are drawn in batches.
 parent=pods;
 const profile=[[.319,-1.917],[.358,-1.828],[.587,-1.414],[.722,-1.173],[.814,-.83],[.793,-.635],[.687,-.382],[.511,-.24],[.22,-.153]].map(([x,y])=>new T.Vector2(x,y));
 const shell=new T.LatheGeometry(profile,5,-PI/4,Q);
 const podPaint=['#16a9cf','#efa825','#36a565','#dc3442'];
 const grate=tex('grating',260,256,(a,w,h)=>{
   a.fillStyle='#343f48';a.fillRect(0,0,w,h);a.strokeStyle='#f3e4c9';a.lineWidth=6;
   for(let i=0;i<6;i++){a.beginPath();a.moveTo(i*51,0);a.lineTo(i*51,h);a.stroke()}
   for(let i=0;i<4;i++){a.beginPath();a.moveTo(0,i*83);a.lineTo(w,i*83);a.stroke()}
 });
 for(let k=0;k<N;k++){
    cabin=k;
    pole(0,-.121,0,.201,.242,'#b9ccda');
    pole(0,-.216,0,.44,.081,navy);pole(0,-1.891,0,.719,.142,scarlet);
    for(let i=0;i<4;i++)paint(shell,0,0,0,1,1,1,podPaint[(k+i)%4],0,i*Q);
    for(let s of [-1,1]){
       face(grate,0,-.818,s*.809,.636,.368,s===1?0:PI);
       face(grate,.675*s,-1.031,0,.699,.94,s*Q,-.236);
       box(0,-1.934,0,.354,.065,.363,navy)
    }
 }
 cabin=-1;parent=scene;
 // A small exterior stage at the wheel, with the yellow-and-red name panel and striped canopy.
 const paving=tex('paving',512,512,(a,w,h)=>{
   a.fillStyle='#ba8a50';a.fillRect(0,0,w,h);
   for(let i=0;i<16;i++)for(let j=0;j<16;j++){
     a.fillStyle=Math.abs(i-8)+Math.abs(j-8)<3?'#964633':pick(['#e6b467','#d3a053','#d5a55b','#dba55f','#e2ac5a']);
     a.fillRect(1+i*32,1+j*32,30,30);a.strokeStyle='#70391535';a.strokeRect(i*32+2,j*32+2,28,28)
   }
   for(let j=0;j<4700;j++){a.fillStyle='#5a3d2333';a.fillRect(rand()*w,rand()*h,2,2)}
 },{repeat:[13,8]});
 const lawn=surface('bank',12,12,['#666945','#608044','#55703d','#5c7a41','#56793f'],[8,4]);
 const paving2=surface('edge',8,8,['#837066','#d7bf96','#bfa78a','#d8bc97','#c6ad86'],[14,3]);
 box(0,-1.16,-21,960,.371,960,'#75966d');
 // Pale horizon and scattered banks of high cloud, made in code.
 const skyMesh=new T.Mesh(new T.SphereGeometry(308,26,16),new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,
   vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 ray;
      float h(vec2 p){return fract(sin(dot(p,vec2(267.56,117.25)))*43758.545);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
      void main(){
         vec3 dir=normalize(ray);
         vec3 c=mix(vec3(.749,.78,.72),vec3(.044,.298,.626),smoothstep(-.04,.57,dir.y));
         vec2 p=dir.xz/max(.033,dir.y)*3.4;
         float w=n(p)*.59+n(p*2.46)*.28+n(p*6.18)*.13;
         c=mix(c,vec3(.963,.946,.848),smoothstep(.441,.786,w)*.711*smoothstep(.059,.303,dir.y));
         gl_FragColor=vec4(c,1.);
         #include <tonemapping_fragment>
         #include <colorspace_fragment>
      }`
 }));
 skyMesh.position.set(0,0,-42);skyMesh.renderOrder=-100;scene.add(skyMesh);
 box(0,-.498,wz-15.96,238,.993,73.21,'#568046');
 box(0,-.512,22.467,181,1.023,45.37,'#638147');
 for(let s of [-1,1]){
   box(s*94.126,-.493,-26.861,56.118,.984,54.351,'#456f48');
   box(s*65.707,-.402,-26.884,.54,.936,54.173,'#ab9b82')
 }
 face(paving,wx,.022,-70.437,54.22,31.912,0,-Q);
 face(paving2,0,.017,4.104,58.137,8.291,0,-Q);
 for(let z of [-53.816,-.107]){
   box(0,-.405,z,132.038,.879,.671,'#95806c');box(0,.019,z,132.361,.161,.529,'#e2d0a1')
 }
 box(wx,.439,wz,16.316,.879,7.484,'#266093');
 box(wx,.914,wz,16.504,.116,7.61,'#5788a7');
 for(let i=0;i<6;i++)box(wx,.079+i*.15,wz+5.691-i*.36,5.009,.168,.455,'#c6b59b');
 const striped=tex('stripe',512,64,(a,w,h)=>{
   for(let i=0;i<44;i++){a.fillStyle=i%2?'#267db9':'#f4eacb';a.fillRect(i*12,0,12,h)}
 });
 for(let s of [-1,1]){
   let x=wx+s*6.439;
   box(x,3.021,wz+5.279,7.44,.113,2.365,blue,.154);
   face(striped,x,3.09,wz+5.279,7.414,2.346,0,.154-Q);
   face(striped,x,2.748,wz+6.457,7.405,.296);
   for(let j=0;j<4;j++)pole(x-3.409+j*2.267,1.431,wz+6.224,.073,2.862,ice);
   for(let j=0;j<28;j++)pole(x-3.483+j*.257,.621,wz+7.024,.046,1.242,j%3?blue:'#e9a934');
   box(x,1.217,wz+7.024,7.241,.076,.089,navy);
   box(x,.351,wz+7.024,7.24,.078,.069,blue);
   pole(wx+s*2.398,2.26,wz+6.831,.177,4.5,'#d99f33');
   ball(wx+s*2.398,4.557,wz+6.83,.292,.302,.293,W);
   for(let j=0;j<16;j++){
     let u=wx+s*(3.382+j*.574);
     ball(u,.635,wz+8.669,.906,.816,.909,pick(['#73a448','#6a983d','#83ad49']),pebble)
   }
   box(wx+s*7.671,.224,wz+8.669,9.751,.448,.713,'#a58664');
   shade(wx+s*7.662,wz+8.682,11.638,2.122,.044)
 }
 const signWheel=tex('wheel-sign',960,252,(a,w,h)=>{
   a.beginPath();a.moveTo(10,88);a.quadraticCurveTo(480,-68,950,88);a.lineTo(950,247);a.quadraticCurveTo(480,148,10,247);a.closePath();a.fillStyle='#f8c437';a.fill();a.strokeStyle='#fff398';a.lineWidth=9;a.stroke();
   a.font='900 96px Arial';a.fillStyle='#bf232d';a.fillText('ĐU QUAY ĐỨNG',480,128,879)
 });
 face(signWheel,wx,4.074,wz+6.951,5.516,1.524);
 // Lake with a view-dependent, procedurally approximated bank reflection & moving ripples.
 const ripples={value:0};
 const waterMat=new T.ShaderMaterial({
   side:T.DoubleSide,uniforms:{uTime:ripples},
   vertexShader:'varying vec3 wp; void main(){vec4 w=modelMatrix*vec4(position,1.0);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
   fragmentShader:`
    varying vec3 wp;uniform float uTime;
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float noise(vec2 p){
      vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
    }
    void main(){
      vec2 p=wp.xz;vec3 eye=normalize(cameraPosition-wp);
      float r=noise(p*vec2(1.1,9.)+vec2(uTime*.14,uTime*1.16)),s=noise(p*vec2(2.95,31.)-vec2(0.,uTime*.72));
      float n=(r-.5)*.071+(s-.5)*.038;
      vec3 refl=reflect(-eye,normalize(vec3(n,1.,n*.59)));
      vec3 tint=mix(vec3(.026,.128,.094),vec3(.078,.277,.222),noise(.141*p));
      float d=max(.008,abs(refl.z));
      vec2 hit=wp.xy+refl.xy*(54.+wp.z)/d;
      float horizon=7.8+4.3*noise(vec2(hit.x*.12,0.))+noise(vec2(hit.x*1.4,2.))*1.21;
      vec3 sky=mix(vec3(.303,.605,.68),vec3(.467,.717,.797),s);
      vec3 band=mix(vec3(.028,.118,.037),vec3(.14,.243,.077),r);
      vec3 mirror=mix(band,sky,smoothstep(horizon-1.,horizon+1.,hit.y));
      vec2 hub=wp.xy+refl.xy*(74.41+wp.z)/d-vec2(2.83,22.62);
      float wheel=abs(length(hub)-19.18);
      float phi=atan(hub.y,hub.x)-.048*uTime;
      if(refl.z<-.14&&hit.y>horizon&&wheel<.66)mirror=mix(mirror,vec3(.735,.702,.629),.29);
      if(refl.z<-.14&&hit.y>horizon&&wheel<1.08&&cos(phi*40.)>.39)mirror=vec3(.428,.319,.181);
      if(refl.z<-.14&&hit.y>horizon&&length(hub)<18.91&&abs(sin(phi*20.))<.125)mirror+=vec3(.145);
      if(refl.z<-.14&&hit.y>horizon&&abs(abs(hub.x)+hub.y*.418)<.54&&hub.y<0.)mirror=vec3(.042,.096,.216);
      if(refl.z<-.14&&length(hub)<5.7)mirror=mix(mirror,vec3(.44,.093,.053),.42);
      float fres=pow(1.-max(0.,eye.y),2.);
      vec3 c=mix(tint,mirror,.144+.557*fres)+n*.73;
      c+=vec3(.22,.216,.16)*smoothstep(.865,.983,r*.42+s*.58);
      gl_FragColor=vec4(max(c,vec3(0.)),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
 });
 const waterMesh=new T.Mesh(new T.PlaneGeometry(132.45,54.25),waterMat);waterMesh.rotation.x=-Q;waterMesh.position.set(0,-.378,-27);scene.add(waterMesh);
 const boats=[];
 const porcelain=new T.SphereGeometry(.5,18,11);
 const wingStrip=tex('swan-striped',512,256,(a,w,h)=>{
   for(let i=0;i<16;i++){a.fillStyle=i%2?'#0c469b':'#0d83be';a.fillRect(i*32,0,32,h);a.fillStyle='#d5edfc';a.fillRect(i*32,0,4,h)}
 });

 function curve(pts,r,c){
   let path=new T.CatmullRomCurve3(pts.map(p=>point(...p)));
   let geo=new T.TubeGeometry(path,18,r,8,false);
   paint(geo,0,0,0,1,1,1,c)
 }
 const blueWings=tex('wings',512,284,(a,w,h)=>{
    a.beginPath();a.moveTo(5,9);a.bezierCurveTo(193,35,291,11,352,116);a.bezierCurveTo(398,206,440,237,505,258);a.lineTo(448,279);a.bezierCurveTo(190,279,41,211,5,9);a.closePath();
    a.fillStyle='#fbfff9';a.fill();a.strokeStyle='#1caddb';a.lineWidth=7;a.stroke();a.clip();
    for(let i=0;i<4;i++)for(let j=0;j<5;j++){
      a.beginPath();a.moveTo(-48+i*110+j*24,32+j*46);a.quadraticCurveTo(145+i*100,45+j*47,87+i*113,82+j*43);a.stroke()
    }
 });
 function boat(x,z,theta,swan,id){
   let body=new T.Group();body.position.set(x,-.376,z);body.rotation.y=theta;scene.add(body);boats.push({body,x,z,theta,id});
   parent=body;
   const hull=swan?'#f3f7eb':id%2?'#d63138':'#0a83bd';
   const hullRing=new T.TorusGeometry(1,.013,4,48);
   for(let h=0;h<3;h++)paint(hullRing,0,.039-h*.004,0,1.894+.266*h,1.022+.224*h,.47,'#a6d3c3',Q);
   ball(0,.173,0,3.183,.602,1.437,hull,porcelain);
   ball(0,.024,0,3.208,.217,1.439,swan?cyan:navy,porcelain);
   ball(-.045,.38,0,2.113,.163,1.31,swan?'#d4e7ec':'#cecad0',porcelain);
   box(-.689,.563,0,.173,.592,1.129,swan?'#288961':'#455355',0,0,.191);
   box(-.334,.438,0,.784,.166,1.129,swan?'#227353':'#525953');
   for(let s of [-1,1]){
     for(let h of [-1,1])edge([-.343+h*.375,.514,s*.593],[-.457+h*.884,1.794,s*.637],.046,navy,thin);
     edge([-1.337,1.798,s*.644],[.458,1.798,s*.644],.029,ice,thin);
   }
   face(wingStrip,-.45,1.81,0,1.855,1.376,0,-Q);
   for(let j=0;j<3;j++)edge([-.457+(j-1)*.879,1.807,-.682],[-.457+(j-1)*.879,1.807,.682],.031,ice,thin);

   for(let s of [-1,1])face(wingStrip,-.456,1.736,s*.669,1.837,.148,s===1?0:PI);
   if(swan){
      for(let s of [-1,1]){
         ball(-.443,.49,s*.568,1.961,1.021,.303,hull,porcelain);
         ball(.324,.336,s*.606,1.67,.333,.267,hull,porcelain);
         ball(.436,.557,s*.265,.704,.424,.56,'#26a475',porcelain);

         face(blueWings,-.569,.66,s*.738,1.949,.927,0,0)
      }
      const headCurve=[[1.072,.239,0],[1.018,.696,0],[.868,1.276,0],[.95,1.829,0],[1.159,2.045,0],[1.318,2.062,0]];
      curve(headCurve,.159,hull);
      ball(1.084,.493,0,.524,.866,.526,hull,porcelain);ball(1.343,2.037,0,.63,.39,.412,hull,porcelain);
      paint(spike,1.723,1.935,0,.196,.533,.222,'#ffb615',0,0,-1.842);
      for(let s of [-1,1]){
        ball(1.506,2.007,s*.139,.236,.164,.102,scarlet);
        ball(1.466,2.032,s*.187,.069,.069,.043,ice);
        ball(1.477,2.035,s*.207,.039,.039,.025,'#222b39')
      }
   } else {
     for(let s of [-1,1]){
       box(-.122,.372,s*.687,2.503,.393,.119,hull);
       for(let q of [-1,1])box(-.038+q*.164,.411,s*.756,.277,.331,.013,q===1?gold:ice,0,0,.433);
       paint(cyl,1.073,.154,s*.628,.745,.324,.745,navy,Q);
       for(let i=0;i<7;i++)box(1.073,.157,s*.807,.687,.061,.068,gold,0,0,i*PI/7);
       paint(tube,-1.073,.824,s*.404,.576,.571,.976,'#f06826',0,Q);
       pole(-1.229,.72,s*.666,.042,.493,tin);edge([-1.22,.97,s*.673],[-.66,.97,s*.674],.04,tin,thin)
     }
   }
   if(!swan){
     for(let s of [-1,1]){
       ball(-.304,.867,s*.254,.276,.765,.378,s===1?'#db992d':'#1f4956');
       ball(-.218,1.289,s*.254,.265,.277,.257,'#c5895c');
       ball(-.287,1.358,s*.254,.277,.184,.275,'#352922')
     }
   }
   parent=scene
 }
 boat(1.366,-6.554,-.108,true,0);boat(-10.722,-21.577,2.8,false,1);boat(12.661,-28.064,-.357,false,2);boat(-19.677,-34.862,.53,true,3);
 // Near and distant embankment. No imaginary link between the cultural park and the water park.
 const leaves=['#33754a','#3e7c4c','#699645','#689241','#3e733a','#53854a','#51843c','#658d39'];
 function tree(x,z,h,detail=0){
   const trunk=pick(['#755538','#534536','#634b38','#86644c']);
   let fork=[x+.432,h*.479,z-.265];
   edge([x,.009,z],fork,h*.056,trunk);
   edge(fork,[x,h*.802,z+.503],h*.039,trunk,thin);
   for(let j=0;j<(detail?5:3);j++){
     let u=x+Math.cos(j*2.451)*h*.208,v=z+Math.sin(j*2.451)*h*.198,y=h*(.688+rand()*.248);
     edge(fork,[u,y,v],.165,trunk,thin);
     ball(u,y,v,h*.476,h*.448,h*.482,pick(leaves),pebble);
     for(let k=0;k<(detail?4:1);k++){
       face(foliage,u+Math.sin(k*1.571)*h*.131,y+Math.cos(k)*h*.094,v+Math.cos(k*1.571)*h*.142,h*.661,h*.596,k*1.253+j,.484*rand(),pick(['#a9bb74','#639650','#8eaf62','#629246']))
     }
   }
   shade(x,z,h*.827,h*.662,.04)
 }
 for(let s of [-1,1]){
   for(let j=0;j<10;j++)tree((12.131+j*5.892)*s,-56.639-rand()*3.122,6.116+rand()*5.364,j<5);
   for(let j=0;j<14;j++)tree(s*(68.18+rand()*3.072),-1.012-j*4.157,6.071+rand()*5.75);
   for(let j=0;j<6;j++)tree((8.618+j*5.411)*s,1.376+rand()*2.321,7.932+rand()*4.675,j<3);
   for(let j=0;j<4;j++)tree(s*26.129+wx,-68.151-j*4.615,8.69+rand()*3.412,true);
   for(let j=-1;j<7;j++)tree((2.742+j*5.614)*s,10.541+rand()*4.03,10.013+rand()*3.419,j<4);
   for(let j=0;j<12;j++){
      let u=(8.816+j*5.514)*s;
      let r=1.218+rand()*1.963;
      ball(u,r*.58,-55.213,5.819,r,3.547,pick(leaves),pebble);
      face(foliage,u,r*.46,-54.832,6.878,3.152,.05,.194,pick(['#5c9344','#8bb74c','#579946']));
      if(j<1||j>5)continue;
      box(u,1.416,-61.087,4.993,2.832,4.135,pick(['#d7aa7c','#ede1b9','#bb9267']));
      box(u,2.976,-61.087,5.579,.264,5.334,j%2?roof:blue);
      box(u,1.422,-58.964,4.549,1.882,.212,'#4f7369');
      for(let k=-1;k<=1;k++)box(u+k*1.441,1.506,-58.829,.101,2.653,.164,'#e2c592')
   }
   for(let j=0;j<23;j++){
     let z=5.172-j*4.768,h=8.446+rand()*13.936,x=(77.349+rand()*4.632)*s;
     box(x,h/2,z,5.278,h,4.89,pick(['#d3cdb7','#dbceb8','#a5bdbd','#b99b7d']));
     for(let y=2;y<h-1;y+=3.813)box(x-s*2.718,y,z,.111,1.563,3.749,'#7d8f94');
     ball(68.622*s,2.096,z,6.628,4.62,6.129,pick(leaves),pebble)
   }
   for(let j=0;j<13;j++)tree((14.547+j*4.311)*s,-84.516-rand()*10.411,7.553+rand()*5.682,false);

 }
 for(let k=-15;k<=15;k++){
   let x=k*5.971,h=6.121+rand()*13.221;
   box(x,h/2,-115.324,5.971,h,7.142,pick(['#cdbba7','#d0c8b1','#869ea1','#ddd5be','#baad96']));
   for(let y=1.88;y<h-1;y+=3.061){
      box(x,y,-111.734,4.747,1.468,.201,'#748994');
      box(x,y-.881,-111.646,5.213,.12,.352,'#eddcbb')
   }
   tree(x,-93.221-rand()*8.013,7.413+rand()*6.562)
 }
 for(let k=-15;k<=15;k++){
   pole(k*3.232,.457,-54.167,.079,.926,'#d5dbc6');
   pole(k*3.232,.416,.316,.096,.847,'#99ad9f')
 }
 for(let h of [.336,.879]){
   box(0,h,-54.188,98.132,.069,.069,'#d4e6cd');box(0,h,.312,98.121,.059,.058,'#c8d8bb')
 }
 const hues=['#397c81','#9a3c46','#eeaf52','#8eb96c','#eee6d3','#2f5971'];
 for(let [x,z,a,h,b] of [[-7.616,1.242,2.47,0,1],[6.314,1.26,2.61,1,0],[7.272,1.8,3.005,0,0],[-3.134,-56.516,1.19,0,1],[-5.755,-64.561,2.719,1,0],[6.551,-63.272,2.471,0,0],[7.105,-62.73,2.983,0,1],[11.452,-65.632,-1.64,0,0],[-1.675,-64.349,3.144,0,0]])visitor(x,z,a,pick(hues),h,b);
 // Instancing is grouped by local frame. Cabin translations vary; their orientation never inherits rotor roll.
 const carriers=[];
 for(const {parent,geo,material,matrices,colors,indices} of targets.values()){
   const obj=new T.InstancedMesh(geo,material,matrices.length);
   matrices.forEach((m,i)=>{obj.setMatrixAt(i,m);obj.setColorAt(i,col.set(colors[i]))});
   if(parent===pods){
      obj.frustumCulled=false;
      obj.instanceMatrix.setUsage(T.DynamicDrawUsage);
      carriers.push({obj,matrices,indices})
   }else obj.computeBoundingSphere();
   parent.add(obj)
 }
 function animate(t=0){
   const phase=t*.048;
   rotor.rotation.z=phase;ripples.value=t%2500;
   for(let {obj,matrices,indices} of carriers){
      let dst=obj.instanceMatrix.array;
      for(let i=0;i<matrices.length;i++){
         let a=indices[i]*PI*2/N+phase;
         dst[i*16+12]=matrices[i].elements[12]+R*Math.cos(a);
         dst[i*16+13]=matrices[i].elements[13]+R*Math.sin(a)
      }
      obj.instanceMatrix.needsUpdate=true
   }
   for(let {body,x,z,theta,id} of boats){
     body.position.set(x+Math.cos(theta)*Math.sin(t*.205+id)*.484,-.378+Math.sin(t*1.197+id)*.026,z+.145*Math.sin(t*.248+id));
     body.rotation.set(0,theta+.049*Math.sin(t*.31+id),.011*Math.cos(t*1.071+id),'YXZ')
   }
 }
 animate();
 const shot=(time,position,target,title,caption,cut=false)=>({time,position,target,title,caption,cut});
 const shots=[
   shot(0,[.828,3.367,5.553],[1.66,10.312,-62.315],'Công viên Văn hóa Đầm Sen','Nhìn từ hồ về phía đu quay đứng. Đây là khu văn hóa, thường gọi là Đầm Sen Khô, không phải Công viên nước.'),
   shot(5,[1.145,1.997,1.637],[1.62,.964,-6.126],'Thuyền đạp trên hồ','Thuyền đạp đã gắn với Đầm Sen từ những năm 1980. Mẫu thiên nga ban đầu có hai chỗ ngồi.'),
   shot(10,[4.253,1.529,-2.842],[1.852,.722,-6.403],'Dáng thiên nga','Cổ cong, mỏ vàng, đôi cánh viền xanh và mái che nhỏ là các chi tiết của thuyền trong ảnh công viên.'),
   shot(14,[3.525,3.293,-3.657],[2.817,14.611,-68.953],'Ở bờ bên kia','Từ mặt hồ có thể nhận ra vòng nan trắng và cụm trục đỏ vươn trên tán cây.'),
   shot(17,[3.736,1.964,-55.131],[2.646,7.316,-74.198],'Đu quay đứng · Khu A','Chuyển góc nhìn đến sân đu quay. Hai bên lối vào là hàng rào thấp và mái che.',true),
   shot(22,[2.281,2.469,-62.674],[3.174,3.375,-73.556],'Những lồng treo','Các lồng nhiều màu treo dưới vành quay. Chúng giữ phương thẳng đứng khi bánh xe xoay.'),
   shot(27,[13.362,8.27,-65.612],[15.45,8.195,-73.068],'Chuyển động chậm','Nhìn dọc theo vành thép để thấy từng cabin đổi độ cao mà không lộn ngược.'),
   shot(33,[19.314,24.933,-34.471],[3.621,22.352,-74.284],'Trên tán cây','Từ trên cao có thể thấy hồ, vòm cây và mái nhà thành phố. Góc máy bay ngoài đu quay, không phải tầm nhìn từ cabin.')
 ];
 return {id:'damsen',title:'Công viên Văn hóa Đầm Sen',subtitle:'Mặt hồ · Đu quay đứng khu A',scene,shots,animate,
   spots:[shots[0],shots[1],shots[5]].map(({title,position,target,caption})=>({title,caption,position,target})),
   spawn:{position:[0,1.766,4.675],target:[0,9.314,-58.621]},bounds:{min:[-15,-64.82],max:[15,7.47]},
   allow:(x,z)=>Math.abs(x)<14.576&&((z>.971&&z<7.462)||(z< -54.834&&z> -64.771&&Math.abs(x)<7.986)),
   note:'Hai góc tham quan tách biệt: ven hồ và sân đu quay đứng. Mô hình minh họa theo ảnh của công viên, không phải đường đi. Bờ hồ, kích thước, số cabin và tốc độ quay được ước lệ; không mô phỏng Công viên nước hay xác nhận lịch vận hành.',
   source:[
     {title:'Đầm Sen · Thuyền đạp Pedalo và ảnh trên hồ',url:'https://damsenpark.vn/dap-vit-pedalo-tro-choi-thu-gian-o-cvvh-dam-sen/'},
     {title:'Đầm Sen · Đu quay đứng, lồng treo và ảnh nhìn từ trên cao',url:'https://damsenpark.vn/du-quay-dung-ferris-wheel-tro-choi-giai-tri-o-dam-sen/'},
     {title:'Đầm Sen · Cụm trò chơi khu A',url:'https://damsenpark.vn/vong-quay-than-toc-tro-choi-cam-giac-manh-tai-dam-sen/'},
     {title:'Công viên Văn hóa Đầm Sen · Phân biệt hai khu',url:'https://damsenpark.vn/'}
   ]
 }
}
