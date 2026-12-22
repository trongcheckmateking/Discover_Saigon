// Caravelle Saigon. Procedural facade, street entrance and a study of the public roof terrace.
export function build(api) {
 const T=api.T,scene=new T.Scene(),PI=Math.PI,Q=PI/2;
 const W='#ffefcf',wall='#f9d68a',ochre='#d49a4a',dark='#49322b',teal='#13564f',iron='#46484c',tin='#90a5a9',red='#bc2730',roof='#b5482d';
 let seed=1959;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(rand()*a.length)];
 let parent=scene;const targets=new Map(),memo=new Map(),get=(key,fn)=>{if(!memo.has(key))memo.set(key,fn());return memo.get(key)};
 const point=(x,y,z)=>new T.Vector3(x,y,z);
 scene.background=new T.Color('#596782');scene.fog=new T.FogExp2('#475473',.00461);
 scene.add(new T.HemisphereLight(0xfff8ef,0xfaa170,.98));
 const sun=new T.DirectionalLight(0xffcf9c,1.22);sun.position.set(-22,29,24);scene.add(sun);
 const fill=new T.DirectionalLight(0x96b9f0,.56);fill.position.set(9,18,-6);scene.add(fill);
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
 const street=new T.Group(),deck=new T.Group();scene.add(street,deck);parent=street;
 const facade='#dda878',ivory='#e6c9a3',bronze='#b77d48',ash='#54483a',goldleaf='#f0c679',navy='#384a61',night='#191b29',brick='#843528',jade='#336557';
 const sill='#ad8162',gem=['#495776','#354363','#343f57','#353d54','#323952','#58607d','#ffca7a','#f7b559','#ffedbf'];
 const road=surface('road',8,8,['#7d7263','#b8a798','#b0967c','#b2a08d','#ad987e'],[29,3]);
 box(0,-.202,0,550,.372,550,'#404255');
 face(road,14,.014,5.12,98.694,10.432,0,-Q);
 // Twilight, looking from the public space of Lam Sơn Square.
 const skyDome=new T.Mesh(new T.SphereGeometry(338,30,18),new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,
   vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 ray;
     float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
     float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
     void main(){
       vec3 d=normalize(ray);float a=max(-.068,d.y);
       vec3 c=mix(vec3(.961,.42,.123),vec3(.224,.177,.301),smoothstep(-.14,.144,a));
       c=mix(c,vec3(.032,.083,.226),smoothstep(.066,.65,a));
       vec2 p=d.xz/max(.079,d.y+.16)*2.41;
       float g=n(p)*.527+n(p*2.376)*.307+n(p*5.49)*.166;
       c=mix(c,vec3(.349,.171,.23),smoothstep(.527,.836,g)*.531);
       c+=vec3(.369,.106,.01)*pow(max(0.,dot(d,normalize(vec3(.137,.041,.994)))),14.);
       gl_FragColor=vec4(c,1.);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`
 }));
 skyDome.renderOrder=-100;scene.add(skyDome);
 for(let j=-6;j<=9;j++)box(j*6,.017,16.477,2.621,.014,.165,'#e3c990');
 for(let j=0;j<13;j++)box(37.293,.012,11.221+j*.885,4.342,.02,.457,'#c5b7a1');
 for(let j=0;j<8;j++)box(51.806+j*.991,.012,5.143,.497,.025,3.807,'#ebded2');
 box(60.231,-.007,-11.151,20,.028,64.39,'#343951');
 for(let k=-9;k<3;k++)box(60.379,.016,k*5.18,.158,.019,2.514,'#ddae5d');
 // Original rounded ten-storey wing and adjoining higher tower.
 const Y=36.448;
 box(-.116,39.569,-16.561,42.804,79.138,26.138,ivory);
 box(0,17.912,-8.048,43.481,35.824,15.918,facade);
 for(let s of [-1,1]){
   box(7.121*s,56.368,-3.241,1.052,40.773,1.362,facade);
   box(19.706*s,55.871,-3.328,2.783,42.159,.973,ivory);
   for(let j=0;j<12;j++){
      let y=37.728+j*3.29;
      for(let k=0;k<4;k++){
         let x=(8.84+k*2.616)*s;
         box(x,y,-3.248,2.356,2.281,.355,navy);
         box(x,y,-3.044,2.133,2.113,.102,pick(gem),0,0,0,bright);
         box(x,y,-2.967,.071,2.168,.109,'#635755')
      }
      box(19.088*s,y,-2.798,1.445,1.862,.382,pick(gem),0,0,0,bright);
      box(6.187*s,y,-2.685,1.126,1.881,.195,pick(gem),0,0,0,bright);
      box(12.688*s,y-1.467,-2.657,10.808,.403,1.558,'#e6cca5');
      box(12.689*s,y-.928,-1.952,10.824,.078,.097,'#525668');
      for(let k=0;k<5;k++)box(s*(7.513+k*2.6),y,-2.533,.127,2.942,.78,ivory)
   }
   for(let i=0;i<17;i++)for(let k=0;k<4;k++){
       let z=-6.616-k*5.736,y=20.698+i*3.298;
       box(21.383*s,y,z,.173,2.272,1.493,pick(gem),0,0,0,bright);
       box(21.423*s,y-1.166,z,.187,.132,1.629,'#815840')
   }
   box(15.226*s,77.715,-2.624,13.316,.187,1.65,gold,0,0,0,glow);
   box(15.036*s,79.987,-2.759,12.851,3.517,1.709,ash);
   for(let k=0;k<29;k++)box(s*(8.938+.428*k),79.92,-1.794,.126,3.316,.177,'#b59577');
   box(15.044*s,81.828,-2.756,13.393,.154,1.866,gold,0,0,0,glow);
   box(21.633*s,79.917,-16.753,.701,3.911,28.638,ash);
   box(21.957*s,81.913,-16.64,.074,.119,28.321,gold,0,0,0,glow);
   box(21.957*s,77.969,-16.64,.074,.119,28.321,gold,0,0,0,glow);
 }
 // Tall central fluted glass bay with the illuminated arched cornice.
 box(0,54.88,-2.977,10.883,41.131,.529,'#624d4d');
 for(let k=0;k<19;k++){
   let t=-1.286+k*.14291,x=4.102*Math.sin(t),z=-3.849+2.376*Math.cos(t);
   box(x,54.586,z,.578,40.439,.233,pick(['#38516a','#30435d','#424e63']),0,t*.663);
   box(x,54.586,z+.171,.073,40.56,.109,'#b69e87',0,t*.66);
   for(let j=0;j<13;j++)box(x,35.081+j*3.213,z+.223,.594,.121,.121,steel,0,t*.666)
 }
 const half=new T.CircleGeometry(1,56,0,PI);
 paint(half,0,74.416,-1.197,9.06,9.06,1,ivory);
 paint(half,0,74.418,-1.099,6.688,6.688,1,'#826b57');
 paint(half,0,74.424,-1.064,4.164,4.164,1,navy);
 for(let [r,w,c] of [[9.174,.135,gold],[8.792,.164,'#6b4d37'],[6.91,.179,'#c88a42'],[4.33,.144,goldleaf]])paint(new T.TorusGeometry(r,w,6,48,PI),0,74.424,-.967,1,1,1,c,0,0,0,r===9.174?glow:main);
 for(let s of [-1,1])box(4.618*s,55.061,-1.687,.714,39.726,.884,bronze);
 const letters=tex('tower',1024,550,(a,w,h)=>{
    a.translate(512,519);let txt='CARAVELLE HOTEL';
    a.fillStyle='#e6f3ff';a.shadowColor='#48aaff';a.shadowBlur=22;a.font='bold 54px Georgia';
    for(let i=0;i<txt.length;i++){a.save();a.rotate((i-(txt.length-1)/2)*.195);a.fillText(txt[i],0,-318);a.restore()}
 },{unlit:true});
 face(letters,0,79.043,-.768,18.142,9.748);
 // Lower entrance flanked by warm stone and shaded horizontal windows.
 for(let s of [-1,1]){
    for(let i=0;i<2;i++){
       let y=29.474+i*3.832;
       box(s*12.809,y,.042,11.609,2.576,.252,'#37465a');
       for(let k=0;k<7;k++)box(s*(7.482+1.777*k),y,.225,.097,2.598,.134,'#b09d82')
    }
    box(19.734*s,21.768,.044,2.456,7.137,.218,navy);
    for(let j=0;j<6;j++)box(19.734*s,18.902+.971*j,.168,2.387,.195,.166,ivory,0,0,s*.338);
    box(12.652*s,12.031,.045,10.632,6.913,.191,'#334755');
    for(let k=0;k<9;k++)box(s*(7.566+k*1.297),12.031,.228,.081,6.969,.161,bronze)
 }
 for(let k=0;k<26;k++){
    let x=-20.79+k*1.629;
    box(x,3.185,.133,1.579,6.296,.196,pick(['#805332','#684936','#664938','#be803e']));
    box(x,2.175,.333,1.339,3.671,.086,pick(['#ffbe6b','#c68a47','#ffd18e','#815933']),0,0,0,bright);
    box(x+.79,3.151,.364,.093,6.242,.146,'#543b29')
 }
 box(0,6.129,1.873,16.549,.782,4.177,ash);
 box(0,5.689,1.871,16.678,.128,4.373,warm,0,0,0,glow);
 for(let s of [-1,1]){
    pole(6.899*s,2.923,3.436,.427,5.821,bronze);
    pole(6.899*s,.224,3.436,.599,.389,ash)
 }
 face(sign('CARAVELLE',null,'#fbe6ad',133),0,6.267,4.052,5.519,.972);
 const original=tex('corner glass',384,512,(a,w,h)=>{
   let g=a.createLinearGradient(0,0,w,0);g.addColorStop(0,'#342f34');g.addColorStop(.41,'#637890');g.addColorStop(.63,'#413d48');g.addColorStop(1,'#2b3042');
   a.fillStyle=g;a.fillRect(0,0,w,h);for(let j=0;j<7;j++){a.fillStyle='#221d25';a.fillRect(j*56,0,5,h)}
 });
 box(32.302,Y/2,-14.711,21.902,Y,29.42,facade);
 box(45.709,Y/2,-16.977,5.283,Y,24.995,facade);
 const corner=new T.CylinderGeometry(5.177,5.177,1,24,1,true,0,Q);
 const cornerTop=new T.CircleGeometry(5.187,24,0,Q);
 paint(corner,43.209,Y*.5,-5.143,1,Y,1,facade,0,0,0,satin);
 paint(cornerTop,43.209,Y,-5.143,1,1,1,ivory,-Q);
 for(let i=0;i<9;i++){
    let y=2.089+i*3.873;
    if(i<8){
      box(31.472,y,.056,18.852,3.087,.21,'#75554f');
      for(let j=0;j<6;j++){
         let x=23.627+3.132*j;
         box(x,y,.204,2.838,2.514,.113,pick(gem),0,0,0,bright);
         box(x,y,.329,.098,2.568,.156,ash);
         box(x+1.443,y,.297,.143,3.018,.529,ivory)
      }
      box(31.483,y+1.658,.361,19.43,.453,1.285,ivory);
      if(i>0){
         box(31.483,y-.466,.807,19.358,.079,.095,'#625343');
         for(let j=0;j<18;j++)pole(22.162+j*1.086,y-.841,.806,.049,.736,'#4c4340')
      }
    } else {
     for(let j=0;j<5;j++)box(24.144+j*3.391,y,.069,2.916,1.935,.243,pick(['#ebc071','#fdca6f','#edac49']),0,0,0,bright)
    }
    paint(corner,43.209,y,-5.143,1.022,2.168,1.022,i===8?'#ffdf8d':'white',0,0,0,i===8?glow:original);
    paint(corner,43.209,y+1.168,-5.143,1.057,.184,1.057,ivory,0,0,0,satin);
    for(let j=0;j<6;j++){
      let z=-7.101-j*3.751;
      box(48.467,y,z,.194,2.317,3.206,pick(gem),0,0,0,bright);
      box(48.598,y,z,.123,2.301,.073,'#633f33');
      box(48.576,y+1.267,z,.247,.147,3.653,ivory)
    }
 }
 box(31.242,4.781,.716,20.486,.248,1.783,'#7e6048');
 face(sign('CAFÉ DE L’OPÉRA',null,'#ffdfa6',112),34.974,4.251,1.682,7.835,1.128);
 // Context: neighbouring blocks and the curved roof of the opera opposite, not a second visit.
 for(let k=-8;k<=8;k++){
   let x=k*13.227+5.714,h=13+rand()*39;
   box(x,h*.5,91.671,12.895,h,10.776,pick(['#816e60','#6d6664','#6b7680','#838498']));
   for(let j=0;j<Math.floor(h/3.711);j++)for(let q=-1;q<=1;q++){
      box(x+q*3.593,j*3.61+2.154,86.227,2.628,1.933,.158,pick(gem),0,0,0,bright)
   }
 }
 for(let s of [-1,1])for(let k=0;k<12;k++){
   let h=13.619+rand()*43.138,x=s===1?89.213:-43.811,z=-40.461+k*10.812;
   box(x,h*.5,z,14.411,h,10.451,pick(['#937a68','#79757b','#756c69','#5f6471']));
   for(let y=2.39;y<h-1;y+=3.64)for(let q of [-1,1])box(x-s*7.284,y,z+q*2.014,.186,1.921,3.21,pick(gem),0,0,0,bright)
 }
 box(1.678,7.229,40.341,40.466,14.457,17.459,'#c89568');
 box(1.678,14.696,40.341,41.355,.553,18.198,'#e9d2ac');
 for(let s of [-1,1])box(1.678,17.338,40.341+s*5.991,40.988,.261,8.477,'#273d4c',s*.667);
 box(1.678,19.872,40.341,40.91,.132,5.714,'#293c4f');
 for(let j=0;j<10;j++){
    let x=-16.292+3.971*j;
    box(x,7.691,31.549,1.78,7.639,.194,'#374154');
    box(x-1.594,7.131,31.243,.661,13.992,.961,ivory);
    box(x,12.385,31.241,2.263,.092,.822,warm,0,0,0,glow)
 }
 for(let x of [-28.822,-19.612,-12.534,12.536,18.052,45.729]){
   pole(x,5.402,6.249,.433,10.804,'#5e4739');
   for(let j=0;j<9;j++){
     let xx=x+Math.cos(j*2.478)*2.786,z=6.261+Math.sin(j*2.478)*2.116,y=10.013+rand()*3.723;
     edge([x,5.416,6.249],[xx,y,z],.182,'#4c3f31');
     ball(xx,y,z,4.643,3.539,4.358,pick(['#354331','#2c4632','#445634']),pebble);
     face(foliage,xx,y,z,6.286,5.432,j*.864,.351,'#749253')
   }
   shade(x,6.219,6.21,4.431,.038)
 }
 for(let k=-2;k<=5;k++){
   let x=k*8.198;
   pole(x,2.992,9.523,.094,5.988,'#263a42');
   paint(round,x,6.019,9.523,.327,.427,.321,'#fff1c1',0,0,0,glow);
   face(halo,x,6.011,9.828,3.329,3.159)
 }
 for(let j=0;j<16;j++)visitor(-17.381+rand()*61.033,4.224+rand()*4.316,rand()*PI*2,pick(['#864447','#648091','#c7ac7d','#65866c','#a16641']),false,j%4===0);
 // Reduced silhouettes of the neighbours in the facade photograph; not a geolocated skyline.
 for(let [x,z,h,w] of [[37,-49,71,19],[81,-67,59,20],[-19,-68,42,23],[116,21,62,30],[55,140,66,32],[-43,137,69,34]]){
   box(x,h/2,z,w,h,18,'#527088');
   for(let y=5.12;y<h-.79;y+=3.185){
     box(x,y,z+9.105,w+.081,.435,.432,'#a4adad');
     box(x+w/2,y,z,.363,.45,17.873,'#929890');
     for(let s of [-1,1])box(x+s*4.471,y-1.344,z+9.17,1.416,2.026,.108,pick(gem),0,0,0,bright)
   }
   for(let i=-2;i<=2;i++)box(x+i*w/5,h/2,z+9.496,.518,h,.727,'#aac4c8');
   if(z>0){
      for(let y=5.12;y<h-.79;y+=3.185){
        box(x,y,z-9.105,w+.081,.435,.432,'#a4adad');
        box(x-w/2,y,z,.363,.45,17.873,'#929890');
        for(let i=-2;i<=2;i++)box(x+i*w/5,y-1.344,z-9.17,3.486,1.871,.108,gem[(i+17+Math.floor(y))%9],0,0,0,bright);
        for(let i=-1;i<=1;i++)box(x-w/2-.271,y-1.344,z+4.33*i,.123,1.871,3.486,gem[(i+21+Math.floor(y))%9],0,0,0,bright)
      }
   }
 }
 for(let k=-6;k<11;k++){
    let x=17*k,h=13.433+rand()*21.257;
    box(x,h*.5,-107,16.774,h,21.782,'#79929c');
    for(let y=2.363;y<h-.482;y+=3.422){
      box(x,y,-95.98,15.634,1.731,.283,pick(gem),0,0,0,bright);
      for(let i=-2;i<=2;i++)box(x+i*3.217,y,-95.68,.316,1.834,.45,ash)
    }
 }
 for(let k=0;k<18;k++){
   let x=k<9?53.517:69.689,z=-4.32-(k%9)*8.874,h=6.686+rand()*3.682;
   pole(x,h*.45,z,.276,h*.9,'#48372f');
   for(let m=-1;m<=1;m++)ball(x+1.135*m,h-.517*Math.abs(m),z,4.749,4.261,4.014,pick(['#395137','#4d6238','#2c4a35']),pebble);
   pole(x+1.926,2.981,z-.753,.134,5.954,'#494846');
   paint(round,x+1.926,5.992,z-.753,.528,.628,.528,warm,0,0,0,glow);
   face(halo,x+1.926,6.011,z-.418,3.193,3.193)
 }
 // Across the square: the rounded central arch over the theatre entrance and its stone steps.
 const arch=new T.TorusGeometry(5.641,.831,9,37,PI);
 paint(arch,22.327,13.54,40.341,1,1,1,'#f4d9aa',0,Q);
 paint(half,22.371,13.54,40.341,5.628,5.628,1,'#8f6143',0,Q);
 for(let k=0;k<3;k++)paint(arch,22.47+.078*k,13.54,40.341,.9-.097*k,.9-.097*k,.484,k===1?warm:ivory,0,Q,0,k===1?glow:main);
 for(let i=0;i<10;i++)box(25.243-.296*i,.151+i*.255,40.341,.642,.357,11.957,ivory);
 box(21.99,7.763,40.341,.259,10.188,9.446,'#693f2e');
 for(let s of [-1,1]){
    box(22.573,7.821,40.341+s*5.788,1.471,11.671,1.566,ivory);
    for(let i=0;i<2;i++)pole(22.482,7.993,40.341+s*(1.196+2.453*i),.628,10.434,'#efd6b3');
    box(22.014,7.247,40.341+s*7.586,.611,13.862,2.654,'#d0a97e');
    box(22.482,8.678,40.341+s*7.669,.341,5.383,1.677,'#3b4557');
    box(22.482,12.128,40.341+s*7.629,.494,.386,2.533,warm,0,0,0,glow)
 }
 box(22.625,8.936,40.341,1.73,.417,10.051,ivory);
 box(22.828,8.571,40.341,1.798,.221,9.563,warm,0,0,0,glow);
 for(let k=0;k<9;k++){
    let x=-16.178+k*4.205;
    box(x,7.43,49.268,1.868,7.88,.268,'#43536a');
    box(x-1.736,7.239,49.494,.924,13.944,.96,'#f3d7b7');
    box(x,12.225,49.491,2.831,.216,.775,warm,0,0,0,glow)
 }
 for(let j=0;j<3;j++){
   let x=-3.683+j*3.683;
   box(x,2.496,.578,3.382,4.86,.217,'#664337');
   for(let s of [-1,1]){
      box(x+s*.792,2.176,.773,1.371,3.89,.173,'#b8976e');
      box(x+s*.229,1.63,.938,.048,1.546,.098,goldleaf);
      box(x+s*.792,3.398,.916,1.482,.083,.122,bronze);
      box(x+s*1.596,2.503,.782,.163,5.023,.198,goldleaf)
   }
   box(x,4.526,.832,3.151,.473,.14,warm,0,0,0,glow)
 }
 for(let s of [-1,1]){
   for(let i=0;i<3;i++){
     let x=s*(4.529+i*1.232);
     box(x,8.267,.411,.226,.187,.275,warm,0,0,0,glow);
     face(halo,x,8.233,.671,4.717,5.372)
   }
   for(let k=0;k<4;k++){
     let x=s*(6.162+k*1.52);
     pole(x,.456,4.934,.152,.921,'#805740');
     pole(x,.853,4.934,.162,.076,goldleaf)
   }
   for(let y of [26.095,27.094,28.14,29.127])box(3.845*s,y,.021,5.449,.091,.346,'#8b6c53')
 }
 // Saigon Saigon. Furnishings cite the operator's 2026 photographs; the outside seating
 // is an interpretation of the published historic open terrace, not an exact seating plan.
 parent=deck;deck.position.set(34,Y+.044,-7.167);
 const cream='#f0d9b8',timber='#5a3223',walnut='#683f31',ruby='#a82a34',forest='#365648',ebony='#271c20',lamp='#ffe6b6';
 const marble=tex('checker',1024,1024,(a,w,h)=>{
   for(let i=0;i<16;i++)for(let j=0;j<16;j++){
     a.fillStyle=(i+j)%2?pick(['#bcaa9b','#d8bdac','#ccb8a7']):pick(['#54434a','#463640','#524348']);
     a.fillRect(i*64,j*64,64,64);a.strokeStyle='#ad878344';a.strokeRect(i*64,j*64,63,63)
   }
   for(let j=0;j<12000;j++){a.fillStyle=rand()<.5?'#6a615421':'#f8d5941c';a.fillRect(rand()*w,rand()*h,2,2)}
 },{repeat:[2.22,1.69]});
 const ceramic=tex('red-glaze',256,128,(a,w,h)=>{
   a.fillStyle='#692c2a';a.fillRect(0,0,w,h);
   for(let i=0;i<8;i++)for(let j=0;j<4;j++){
     a.fillStyle=pick(['#993638','#c24d3f','#af3e2e','#8f2a28']);a.fillRect(32*i+1,32*j+1,30,30);
     a.fillStyle='#ffdf8a66';a.fillRect(i*32+3,j*32+2,25,2)
   }
 },{repeat:[3,2]});
 const ceiling=tex('ceiling',384,384,(a,w,h)=>{
   a.fillStyle='#291a26';a.fillRect(0,0,w,h);
   for(let i=0;i<32;i++)for(let j=0;j<32;j++){a.fillStyle=pick(['#684d48','#9e7453','#453640','#865541','#59403c','#c58963']);a.fillRect(i*12,j*12,11,11)}
 },{repeat:[4,3]});
 const disk=new T.CylinderGeometry(.5,.5,1,24),stem=new T.CylinderGeometry(.5,.5,1,6);
 const polished=new T.MeshStandardMaterial({roughness:.29,metalness:.28});
 box(0,-.061,-.688,18.541,.139,14.989,'#664739');
 face(marble,0,.017,-.661,18.527,14.921,0,-Q);
 box(0,3.823,-4.708,18.94,.353,9.817,cream);
 face(ceiling,0,3.622,-4.58,18.768,9.391,0,Q);
 box(0,1.749,-7.88,18.767,3.651,.411,'#3e2122');
 for(let j=0;j<11;j++){
    let x=-8.301+1.66*j;
    box(x,3.566,-4.74,.066,.076,9.247,'#272226');
    for(let i=0;i<3;i++)paint(disk,x,3.541,-1.19-2.7*i,.128,.022,.127,lamp,0,0,0,glow)
 }
 for(let s of [-1,1]){
   let x=s*9.118;
   box(x,1.764,-4.515,.311,3.604,8.811,cream);
   for(let j=0;j<4;j++){
      let z=-1.319-j*1.965;
      box(s*8.931,2.026,z,.082,2.431,1.724,walnut);
      for(let k=0;k<19;k++)box(8.849*s,1.054+.11*k,z,.122,.079,1.583,k%2?'#884136':'#65312a',0,0,.34*s)
   }
   box(5.549*s,1.792,-.693,4.778,3.696,.417,'#d1af94');
   face(ceramic,s*5.547,.464,-.461,4.786,.865);
   box(s*5.553,2.038,-.458,4.133,2.126,.193,timber);
   for(let k=0;k<3;k++){
     let u=s*(4.343+1.236*k);
     box(u,2.041,-.321,1.109,1.917,.114,'#272635');
     for(let l=0;l<15;l++)box(u,1.218+l*.117,-.231,1.164,.073,.114,'#71342b',.214);
     box(u,3.336,-.23,1.17,.419,.136,timber);
     box(u,3.243,.162,1.227,.079,.823,'#773a2a',.39)
   }
   box(s*3.185,1.807,-.687,.294,3.671,.516,'#4f2e27');
   box(8.456*s,1.83,-.69,1.284,3.671,.497,cream);
   for(let j=0;j<4;j++)box((s*3.057+j*.133*s),1.666,-.492,.077,3.333,.092,timber)
 }
 // Red backlit bar, green low tables and illuminated display bays.
 const bottles=['#b76e32','#274e49','#578694','#7e361e','#9f4528','#bf9946','#358075','#8d6142','#bda779'];
 function bottle(x,y,z,c,scale=1){
    const w=.094*scale;
    paint(stem,x,y+.11*scale,z,w,.222*scale,w,c);
    paint(stem,x,y+.252*scale,z,w*.454,.1*scale,w*.454,c);
    paint(stem,x,y+.104*scale,z,w*1.032,.087*scale,w*1.032,pick(['#cfbba1','#ceb586','#5a3733']));
    paint(stem,x,y+.3*scale,z,w*.554,.027*scale,w*.554,goldleaf)
 }
 for(let j=0;j<5;j++){
    const x=-5.599+j*2.8;
    box(x,1.863,-7.483,2.711,3.338,.303,'#6b4039');
    for(let k=0;k<4;k++){
      let y=1.28+.528*k;
      box(x,y,-7.212,2.699,.047,.436,'#825437');
      box(x,y+.429,-7.277,2.595,.042,.099,k%2?'#ffb170':'#ffd095',0,0,0,glow);
      for(let i=0;i<11;i++)bottle(x-1.138+i*.224,y+.026,-7.142,pick(bottles),.736+rand()*.532)
    }
 }
 for(let j=0;j<=5;j++)box(-6.949+j*2.78,1.751,-6.979,.322,3.676,.536,'#54302b',0,0,.163);
 box(0,.553,-5.436,14.002,1.123,1.201,'#973f34');
 face(ceramic,0,.582,-4.814,13.918,.975);
 for(let j=0;j<34;j++)box(-6.741+.408*j,.587,-4.764,.021,.951,.03,'#cf8553');
 box(0,1.039,-4.727,13.829,.053,.068,'#ffcc65',0,0,0,glow);
 box(0,1.197,-5.376,14.352,.151,1.533,'#261f2b',0,0,0,polished);
 box(0,1.137,-4.605,14.373,.058,.042,'#9b614f');
 for(let j=0;j<26;j++)bottle(-6.491+j*.508,1.294,-5.72,pick(bottles),.731+rand()*.313);
 for(let j=0;j<10;j++){
   let x=-6.174+j*1.367,z=-3.976;
   paint(disk,x,.046,z,.443,.074,.443,'#6a4335');
   pole(x,.424,z,.069,.779,bronze);paint(disk,x,.823,z,.524,.108,.524,ruby);
   ball(x,1.039,z+.197,.564,.509,.19,'#b5363a');
   paint(tube,x,.3,z,.418,.415,.524,bronze,Q);
   shade(x,z,1.055,.887,.039)
 }
 const frameArc=new T.TorusGeometry(.293,.022,5,16,PI);
 function chair(x,z,t,exteriorSeat){
   const C=Math.cos(t),S=Math.sin(t);
   function piece(u,y,v,w,h,d,c,rx=0){box(x+C*u+S*v,y,z-S*u+C*v,w,h,d,c,rx,t)}
   for(let s of [-1,1])for(let k of [-1,1])piece(.212*s,.239,.218*k,.041,.481,.04,exteriorSeat?timber:ebony,k*.072);
   piece(0,.473,0,.563,.097,.517,exteriorSeat?'#87513a':'#294c3f');
   if(exteriorSeat){
     for(let u of [-1,1]){
       piece(.249*u,.716,-.229,.043,.476,.061,timber);
       piece(.26*u,.667,.016,.047,.056,.502,timber);piece(.26*u,.574,.194,.047,.217,.056,timber)
     }
     for(let j=0;j<4;j++)piece(0,.598+.094*j,-.239,.535,.066,.054,'#854737')
   }else{
     piece(0,.688,-.201,.511,.412,.099,forest);
     for(let u of [-1,1]){piece(.25*u,.622,.017,.038,.296,.034,ebony);piece(.25*u,.77,.037,.039,.044,.235,ebony)}
     paint(frameArc,x,.807,z,.942,.951,1,ebony,-Q,t)
   }
   shade(x,z,.957,.942,.036)
 }
 function table(x,z,exteriorSeat){
   const c=exteriorSeat?'#513c37':'#2d312e';
   paint(disk,x,.061,z,.551,.077,.551,ebony);
   pole(x,.412,z,.088,.694,ebony);
   if(exteriorSeat)box(x,.775,z,.941,.071,.777,c);
   else paint(disk,x,.773,z,1.057,.069,1.057,c,0,0,0,polished);
   paint(disk,x,.831,z,.215,.073,.215,bronze);
   if(exteriorSeat)paint(round,x,.938,z,.142,.153,.141,lamp,0,0,0,glow);
   else paint(disk,x,.964,z,.147,.231,.147,lamp,0,0,0,glow);
   face(halo,x,.992,z,.598,.596);
   for(let s of [-1,1])chair(x+.847*s,z,-s*Q,exteriorSeat);
   if(!exteriorSeat)chair(x,z+.749,PI,false)
 }
 for(let x of [-6.722,-3.361,3.36,6.723])table(x,-2.444,false);
 for(let s of [-1,1])for(let j=0;j<3;j++)table(s*(3.784+3.504*(j%2)),1.053+j*1.906,true);
 for(let j=0;j<15;j++){
   let x=-8.845+1.257*j;
   pole(x,.603,6.412,.059,1.177,tin);
   if(j%3===0){
     box(x,.338,5.996,1.369,.606,.589,'#493c36');
     for(let k=0;k<9;k++)ball(x+rand()*1.216-.608,.689+rand()*.25,5.946+rand()*.37-.185,.45,.451,.391,pick(['#315437','#395638','#447145']),pebble)
   }
 }
 for(let y of [.198,.445,.717,1.121])line([-9.151,y,6.397],[9.114,y,6.397],.035,'#b5b4a4',metal);
 for(let s of [-1,1]){
   for(let i=0;i<5;i++)pole(9.029*s,.579,6.462-1.706*i,.051,1.153,tin);
   for(let y of [.198,.445,.717,1.121])box(9.032*s,y,3.188,.043,.043,6.553,tin)
 }
 for(let x of [-4.801,0,4.801]){
   let p=new T.PointLight('#ff9c51',7.53,6.7,2);p.position.set(x,2.377,-5.852);deck.add(p);
   face(halo,x,1.018,-4.662,3.552,1.521,0,0,'#ff9144')
 }
 const mood=new T.PointLight('#b29bff',9.273,6.412,2);mood.position.set(1.13,3.327,-2.718);deck.add(mood);
  for(const {parent,geo,material,matrices,colors} of targets.values()){
   const mesh=new T.InstancedMesh(geo,material,matrices.length);
   matrices.forEach((m,i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,col.set(colors[i]))});
   mesh.computeBoundingSphere();parent.add(mesh)
 }

 const shot=(time,position,target,title,caption,cut=false)=>({time,position,target,title,caption,cut});
 const shots=[
  shot(0,[74.322,16.922,87.541],[12.924,30.451,-4.281],'Caravelle Saigon','Nhìn từ Công trường Lam Sơn: khối nhà cũ với góc ban công cong nằm cạnh tháp cao hơn. Caravelle đón khách từ đêm Giáng sinh 1959.'),
  shot(6,[66.035,9.336,36.278],[29.517,17.133,-1.961],'Góc Đồng Khởi','Khối ban đầu cao 10 tầng, tháp nối bên cạnh cao 24 tầng. Ở tầng trệt, Café de l’Opéra nhìn sang Nhà hát Thành phố.'),
  shot(11,[4.889,1.854,17.329],[.324,4.183,1.89],'19–23 Công trường Lam Sơn','Mái đón của khách sạn hướng về công trường. Từ đây, cảnh chuyển riêng lên khu sân thượng.'),
  shot(15,[34.199,38.067,-1.816],[34.098,38.071,-11.918],'Saigon Saigon Rooftop Bar','Thông cáo tháng 10/2026 của Caravelle giới thiệu quầy bar này ở tầng 9.',true),
  shot(20,[34.225,38.019,-8.181],[35.918,37.959,-13.792],'Khu quầy','Quầy dài, ghế đỏ, kệ gỗ có đèn và sàn ô tương phản là các chi tiết trong ảnh khách sạn.'),
  shot(25,[35.016,37.981,-9.756],[37.966,37.931,-11.711],'Ánh đèn trong quầy','Không gian sau nâng cấp kết hợp gạch men đỏ, cửa lá sách và những cụm bàn tròn với đèn nhỏ.'),
  shot(29,[34.324,38.107,-6.932],[37.62,37.758,-3.813],'Ra hiên','Các dãy bàn ngoài hiên trong ảnh tư liệu mở tầm nhìn về phía trung tâm. Bố trí thực tế có thể khác.'),
  shot(34,[34.936,38.528,-2.524],[31.893,31.611,36.175],'Từ sân thượng','Phía dưới là khu Công trường Lam Sơn và trục Đồng Khởi. Đường chân trời được vẽ giản lược.')
 ];
 return {id:'caravelle',title:'Caravelle Saigon',subtitle:'Lam Sơn · Saigon Saigon Rooftop Bar',scene,shots,
   spots:[shots[1],shots[3],shots[4]].map(({title,caption,position,target})=>({title,caption,position,target})),
   spawn:{position:[3.558,1.716,16.716],target:[0,5.029,1.625]},
   bounds:{min:[-8,-11],max:[78,91]},
   allow(x,z,h=1.66){
      if(h>35)return z> -10.53&&z< -1.582&&Math.abs(x-34)<1.932;
      if(h>4)return z>22.2&&z<86&&x>49.676&&x<74.93;
      return z>4.681&&z<20.44&&x> -7.265&&x<41.447
   },
   note:'Hai góc riêng: mặt tiền và khu khách trên sân thượng. Quầy tham chiếu ảnh sau nâng cấp 2026; chỗ ngồi ngoài hiên theo ảnh tư liệu. Hình khối, nội thất và cảnh phố được ước lệ. Không dựng phòng lưu trú, không xác nhận giờ hoạt động.',
   source:[
    {title:'Caravelle · Thông cáo ngày 02/10/2026 và ảnh quầy mới',url:'https://www.caravellehotel.com/saigon-saigon-bar/'},
    {title:'Caravelle · Lịch sử và hai khối nhà',url:'https://www.caravellehotel.com/memoirs-of-the-caravelle/'},
    {title:'Caravelle · Ảnh mặt tiền từ quảng trường',url:'https://www.caravellehotel.com/wp-content/uploads/FACADE-1.jpg'},
    {title:'Caravelle · Café de l’Opéra ở góc Đồng Khởi',url:'https://www.caravellehotel.com/cafe-de-opera-vi/'},
    {title:'Vietnam.vn · Chi tiết kiến trúc sau nâng cấp',url:'https://www.vietnam.vn/saigon-saigon-rooftop-bar-nang-tam-voi-dien-mao-moi'},
    {title:'Audley Travel · Tư liệu hiên ngoài trời',url:'https://www.audleytravel.com/vietnam/accommodation/caravelle-hotel'}
   ]
 }
}
