// Crescent Mall. Separate lake elevation and public atrium studies. All geometry and artwork procedural.
export function build(api) {
 const T=api.T,scene=new T.Scene(),PI=Math.PI,Q=PI/2;
 const W='#ffefcf',wall='#f9d68a',ochre='#d49a4a',dark='#49322b',teal='#13564f',iron='#46484c',tin='#90a5a9',red='#bc2730',roof='#b5482d';
 let seed=2011;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(rand()*a.length)];
 let parent=scene;const targets=new Map(),memo=new Map(),get=(key,fn)=>{if(!memo.has(key))memo.set(key,fn());return memo.get(key)};
 const point=(x,y,z)=>new T.Vector3(x,y,z);
 scene.background=new T.Color('#112038');scene.fog=new T.FogExp2('#203556',.00281);
 scene.add(new T.HemisphereLight(0xfff8ef,0xffd8b5,1.46));
 const sun=new T.DirectionalLight(0xffe8d7,1.16);sun.position.set(-22,29,24);scene.add(sun);
 const fill=new T.DirectionalLight(0xe2f6ff,.44);fill.position.set(9,18,-6);scene.add(fill);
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
 const exterior=new T.Group(),atrium=new T.Group();scene.add(exterior,atrium);atrium.position.set(0,0,-152);parent=exterior;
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
 const facadeMark=tex('crescent wordmark',512,586,(a,w,h)=>{
    a.strokeStyle='#ffe28a';a.lineCap='round';a.lineWidth=90;a.beginPath();a.arc(256,231,152,.694,3.879);a.stroke();
    for(let k=0;k<66;k++){
       let t=3.822+rand()*2.289,r=124+rand()*67;
       a.fillStyle=pick(['#96c9f1','#ffc446','#ff93b7','#b8e98c','#f1ddad']);a.beginPath();a.arc(256+r*Math.cos(t),231+r*Math.sin(t),rand()*10+7,0,2*PI);a.fill()
    }
    a.fillStyle='#fff4a4';a.font='bold 66px Arial';a.fillText('crescent mall',w/2,507,472)
 },{unlit:true});
 const ad=tex('display',768,288,(a,w,h)=>{
   a.fillStyle='#472940';a.fillRect(0,0,w,h);
   for(let i=0;i<5;i++){
     let x=i*154,y=0;
     a.fillStyle=['#d19265','#d34f50','#eee5ce','#9b989c','#4e5477'][i];a.fillRect(x+2,0,150,h);
     a.fillStyle=pick(['#53364c','#e7baa2','#b79e70','#984456']);a.beginPath();a.ellipse(x+79,153,56,86,i*.44,0,2*PI);a.fill();
     a.strokeStyle='#fffad39f';a.lineWidth=3;for(let j=0;j<6;j++){a.beginPath();a.arc(x+79,148,15+j*7,0,2*PI);a.stroke()}
     a.fillStyle='#fff4cf';a.fillRect(x+33,250,91,5)
   }
 },{unlit:true});
 const facade=tex('bronze',256,512,(a,w,h)=>{
   let g=a.createLinearGradient(0,0,0,h);g.addColorStop(0,'#402f34');g.addColorStop(.45,'#564047');g.addColorStop(1,'#a5613d');
   a.fillStyle=g;a.fillRect(0,0,w,h);
   for(let i=0;i<8;i++){
      a.fillStyle='#221a2365';a.fillRect(32*i,0,5,h);a.fillStyle='#e5ad7741';a.fillRect(32*i+6,0,6,h)
   }
   for(let k=0;k<5400;k++){a.fillStyle=rand()<.5?'#0000000a':'#f5d99711';a.fillRect(rand()*w,rand()*h,1,2)}
 });
 // Lake-facing long curve and vertical fins, based on the mall's own historic evening photograph.
 const curve=u=>[-74+72*u,-21.35+21.35*u+2.918*Math.sin(u*PI*2.067)-.609*u];
 const arcHeight=u=>20.938+6.832*(.5-.5*Math.cos(u*PI))-.962*Math.sin(u*PI*2.233);
 const curvePoint=(u,depth,y)=>{let [x,z]=curve(u);return [x,y,z+depth]};
 const beams=[t=>16.512+3.858*Math.sin(t*PI*5.68+.64),t=>16.704+4.999*Math.cos(t*PI*4.389+.97),t=>10.642+8.491*Math.sin(t*PI*2.542-1.132)];
 for(let i=0;i<38;i++){
    let u=i/38,v=(i+1)/38,[xa,za]=curve(u),[xb,zb]=curve(v),x=(xa+xb)*.5,z=(za+zb)*.5;
    const width=Math.hypot(xb-xa,zb-za),t=-Math.atan2(zb-za,xb-xa),h=arcHeight((u+v)/2),j=i%5;
    const C=Math.cos(t),S=Math.sin(t);
    const fbox=(off,y,a,w,hei,d,c,m)=>box(x+C*off+S*a,y,z-S*off+C*a,w,hei,d,c,0,t,0,m);
    fbox(0,(h+5.338)*.5,-.572,width+.21,h-5.338,1.17,'#564046');
    face(facade,x+S*.042,(h+5.174)/2,z+C*.042,width+.094,h-5.174,t);
    fbox(0,2.572,-.337,width+.059,5.176,.663,pick(['#3a3343','#765043','#342e40','#6e594c']));
    fbox(0,2.515,.062,width*.86,3.833,.086,pick(['#815845','#ffa35f','#edb578','#baa58a','#998b81']),bright);
    fbox(0,1.048,.132,width*.871,.518,.052,'#6e5844');
    fbox(.372*width,2.419,.152,.105,4.557,.152,'#49404c');fbox(-.411*width,2.419,.152,.1,4.557,.152,glass);
    fbox(0,4.824,.595,width+.223,.337,1.712,sand);
    fbox(0,4.781,1.424,width+.156,.086,.078,milk,glow);
    fbox(0,h-.06,-.093,width+.166,.141,.372,'#928481');
    for(let k=0;k<3;k++)if(beams[k](u)<h-.441&&beams[k](v)<arcHeight(v)-.385&&Math.min(beams[k](u),beams[k](v))>5.493){
      line(curvePoint(u,.186,beams[k](u)),curvePoint(v,.186,beams[k](v)),k===2?.069:.092,k===2?'#97d4f5':'#e8f6ff')
    }
 }
 for(let j=0;j<2;j++){
    const u=.188+j*.213,[x,z]=curve(u),[a,b]=curve(u+.00336),t=-Math.atan2(b-z,a-x);
    box(x,9.001,z+.68,14.633,6.44,.348,'#352a34',0,t);
    face(ad,x+.341*Math.sin(t),9.023,z+.68+.34*Math.cos(t),14.351,6.151,t)
 }
 // Raised corner and glazed vertical seam at the right of the mall.
 box(4.303,13.676,-3.129,12.677,27.34,6.22,'#423541');
 for(let j=0;j<29;j++){
   let x=-1.941+j*.371;
   box(x,15.733,.082,.147,23.139,.236,j%2?'#614739':'#80543e');
   box(x,2.436,.12,.073,4.768,.182,'#805139')
 }
 face(facadeMark,3.125,22.404,.318,6.738,7.557);
 face(halo,3.15,22.417,.282,12.235,11.823,0,0,'#ffc77b');
 box(3.072,7.89,.123,9.713,1.062,.21,'#ffdd8a',0,0,0,bright);
 for(let j=0;j<23;j++)box(-1.552+j*.427,7.882,.303,.043,1.076,.092,'#bb854d');
 for(let j=0;j<7;j++){
   let y=j*3.694+1.872;
   box(10.027,y,.129,3.916,3.589,.196,j%2?'#4d444c':'#403e4a');
   for(let k=0;k<3;k++)box(8.903+k*1.108,y,.231,.071,3.696,.097,'#302c33');
   box(17.645,y,-.161,11.203,3.588,.329,j<6?'#9e7b89':'#6d5065');
   if(j<6)box(17.645,y,.043,7.743,1.868,.149,pick(['#635781','#b07aca','#6b7c9b']),0,0,0,bright)
 }
 box(12.205,12.861,.282,.79,25.711,.671,'#a87368');
 box(23.118,11.098,.422,1.042,22.116,.83,'#bea78a');
 for(let j=0;j<3;j++)face(halo,14.012,4.184+j*6.947,.968,9,9,0,0,'#bf86ff');
 // Adjacent rounded glass block and terraces as context, not additional destinations.
 for(let j=0;j<25;j++){
   let x=24.011+2.022*j,z=-8.011-5.653*Math.cos(j*.285),theta=-Math.atan(5.653*.285*Math.sin(j*.285)/2.022);
   box(x,9.098,z-1.197,2.363,18.291,2.38,glass,0,theta);
   for(let i=0;i<5;i++){
     box(x,1.893+i*3.565,z+.122,2.287,3.432,.183,pick(['#243959','#425678','#273a53','#354864']),0,theta);
     box(x,3.496+i*3.565,z+.238,2.473,.162,.317,'#7d7f92',0,theta)
   }
   box(x,9.261,z+.273,.106,18.538,.207,'#b1b3bf');
   if(j%6===0)box(x,9.254,z+.339,.863,18.499,.487,'#bba8ab')
 }
 // Promenade lights, storefront glazing and silhouettes.
 const plaza=surface('walk',9,8,['#6e5645','#ad866c','#b18f70','#836959','#aa7953'],[24,5]);
 face(plaza,0,.008,-6.915,174,33.334,0,-Q);
 box(0,-.251,9.807,174,.63,.547,'#4b4038');
 for(let j=-19;j<=19;j++){
   let x=j*3.937;
   box(x,.162,9.947,.237,.463,.217,'#655348');
   ball(x,.32,9.951,.182,.187,.182,milk);face(halo,x,.37,10.081,1.527,1.863);
   if(j%3===0){
     pole(x,2.619,7.622,.067,5.251,'#222329');
     paint(round,x,5.218,7.622,.323,.311,.323,milk,0,0,0,glow);
     face(halo,x,5.219,7.803,3.278,3.297)
   }
   if(j%2!==0||j< -9||j>8)continue;
   let z=5.042;
   pole(x,2.076,z,.172,4.168,'#493329');
   for(let k=0;k<7;k++)ball(x+1.214*Math.sin(k*2.398),4.621+rand()*1.147,z+1.01*Math.cos(k*2.398),2.443,2.124,2.123,pick(['#2a3526','#233b34','#244939','#353f29']),pebble);
   box(x,.312,z,2.235,.571,1.568,'#756152')
 }
 for(let j=0;j<6;j++){
   let x=28.146+j*7.735;
   pole(x,1.898,2.694,.098,3.805,gold);
   paint(spike,x,4.239,2.694,7.653,2.871,7.673,j%2?'#746487':'#504d76');
   for(let s of [-1,1]){
     pole(x+s*2.721,1.451,2.716,.12,2.89,milk);
     face(halo,x+s*2.721,2.221,2.908,4.863,4.012)
   }
 }
 const clothes=['#cd6747','#ca9e7b','#75574d','#51667d','#d9c4b2','#396f68'];
 for(let j=0;j<18;j++)visitor(-61+rand()*126,5.423+rand()*3.39,rand()*PI*2,pick(clothes),false,j%4===0);
 // Lower part of a mirrored stage is seen through an animated, partially transparent lake.
 const waterTime={value:0};
 const surfaceMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uT:waterTime},
   vertexShader:`varying vec3 wp;void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
   fragmentShader:`varying vec3 wp;uniform float uT;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
    void main(){
      vec2 p=wp.xz;
      float r=n(p*vec2(.56,5.3)+vec2(uT*.13,uT*.646)),s=n(p*vec2(1.52,22.)-vec2(0.,uT*.627));
      float near=1.-smoothstep(0.,64.,distance(wp,cameraPosition));
      vec3 tint=vec3(.005,.017,.032)+vec3(.006,.012,.026)*(r+s);
      tint+=vec3(.135,.061,.023)*smoothstep(.842,.996,.44*r+.56*s);
      gl_FragColor=vec4(tint,min(.923,.359+r*.291+s*.191+near*.112));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
 const lake=new T.Mesh(new T.PlaneGeometry(254,145),surfaceMat);lake.rotation.x=-Q;lake.position.set(0,-.418,82.384);lake.renderOrder=16;scene.add(lake);
 // Representative interior bay, separate from the façade. The five-level void is not
 // a floor-by-floor map of the six trading levels reported by the centre.
 parent=atrium;
 const ax=11.76,az=9.022,F=5.625,cream='#f4e5d0',tint=['#99716e','#b98f71','#b9675e','#806571','#776d73','#957969'];
 const stairFrames=[],escZ=-6.867,run=10.768,steps=34,halfLanding=2.04;
 const visitLevel='Lối hành lang cong, mép kính và từng cửa hàng minh họa. Vị trí thang, quầy và đèn không dùng để tìm đường thật.';
 const upSide=level=>level%2===0?1:-1;
 const dockSide=f=>f===0?-upSide(0):upSide(f-1);
 const textileWindow=tex('draped',384,384,(a,w,h)=>{
    let g=a.createLinearGradient(0,0,w,h);g.addColorStop(0,'#fff0da');g.addColorStop(.45,'#dc9370');g.addColorStop(1,'#793448');a.fillStyle=g;a.fillRect(0,0,w,h);
    for(let i=0;i<8;i++){
       a.beginPath();a.moveTo(-5,i*45);a.bezierCurveTo(184,i*45+105,288,i*44-85,390,i*45);a.lineWidth=10;a.strokeStyle=i%2?'#82304288':'#f0b8a274';a.stroke()
    }
    a.fillStyle='#fff6d971';a.beginPath();a.ellipse(217,163,84,102,.341,0,2*PI);a.fill()
 },{unlit:true});
 const silhouette=tex('clothes',384,256,(a,w,h)=>{
    a.fillStyle='#573938';a.fillRect(0,0,w,h);
    for(let i=0;i<8;i++){
       a.fillStyle=pick(['#ca9386','#e4b897','#ddb685','#70899a','#bdaa92']);a.beginPath();a.moveTo(i*48,53);a.lineTo(i*48+18,29);a.lineTo(i*48+42,53);a.lineTo(i*48+50,209);a.lineTo(i*48+4,209);a.closePath();a.fill();
       a.fillStyle='#48302c63';a.fillRect(i*48+11,58,5,141)
    }
    a.fillStyle='#984836';a.fillRect(0,20,w,7)
 });
 const dining=tex('dining',512,224,(a,w,h)=>{
   a.fillStyle='#4b2e2b';a.fillRect(0,0,w,h);
   for(let j=0;j<4;j++){
     for(let i=0;i<18;i++){
        a.fillStyle=pick(['#f4c47a','#c17937','#7d472f','#7e5135','#bbb09a','#bc8656']);a.fillRect(8+i*28,12+j*55,18,31);
        a.fillStyle='#7b4b24';a.fillRect(13+i*28,15+j*55,6,12)
     }
     a.fillStyle='#d8803e';a.fillRect(0,47+j*55,w,4)
   }
 },{unlit:true});
 const branding=tex('category-symbols',512,128,(a,w,h)=>{
   a.lineWidth=6;a.strokeStyle='#fff8de';a.beginPath();a.arc(250,63,45,0,PI*2);a.stroke();
   for(let k=0;k<5;k++){
     a.beginPath();a.ellipse(250+Math.cos(k*PI*.4)*16,64+Math.sin(k*PI*.4)*16,8,13,k*.4*PI,0,PI*2);a.stroke()
   }
   for(let s of [-1,1])a.fillRect(249+104*s,62,117*s,4)
 },{unlit:true});

 const band=new T.CylinderGeometry(1,1,1,80,1,true);
 const slab=new T.RingGeometry(1,2.516,80,1);
 const thin=new T.CylinderGeometry(.5,.5,1,6);
 const stoneFloor=surface('interiorFloor',7,7,['#867769','#e4d4be','#e0d2c2','#eadaca','#eddfcd'],[8,8]);
 const mainFloor=new T.PlaneGeometry(1,1);
 const escalStyle=tex('silver',384,96,(a,w,h)=>{
  const g=a.createLinearGradient(0,0,w,h);
  for(let [t,c] of [[0,'#202029'],[.13,'#777484'],[.17,'#423d42'],[.36,'#191c28'],[.49,'#806d62'],[.61,'#38363d'],[.67,'#161e31'],[.74,'#99979c'],[.82,'#4b4144'],[.98,'#23222a']])g.addColorStop(t,c);
  a.fillStyle=g;a.fillRect(0,0,w,h);a.fillStyle='#d2a15a';a.fillRect(0,76,w,1)
 });
 face(stoneFloor,0,.012,0,53.22,49.228,0,-Q);
 paint(band,0,14.16,0,24.06,30.53,20.22,'#937c69',0,0,0,satin);
 box(0,28.086,0,54,.452,47,'#1e181c');
 for(let i=0;i<13;i++)for(let j=0;j<9;j++){
   let x=(i-6)*2.74,z=(j-4)*2.689;
   box(x,27.762,z,2.666,.152,2.618,pick(['#362c35','#514344','#282128','#201921']),0,0,0,metal);
   if((i+j)%3===0)box(x,27.655,z,2.342,.038,.073,'#ffedbc',0,0,0,glow)
 }
 for(let f=0;f<5;f++){
    let Y=f*F;
    if(f>0){
      paint(slab,0,Y,0,ax,az,1,'#ebddcc',-Q,0,0,satin);
      paint(slab,0,Y-1.002,0,ax,az,1,cream,-Q,0,0,satin);
      paint(band,0,Y-.508,0,ax,1.027,az,cream,0,0,0,satin);
      paint(band,0,Y-.838,0,ax-.024,.076,az-.023,'#fff5ca',0,0,0,glow);
      // An open slot in the curved rail where the escalator's local deck joins.
      // At any given floor the adjoining flights use the same side of the void.
      for(let j=0;j<144;j++){
        const t=j*PI/72,u=(j+1)*PI/72,mid=(t+u)/2;
        if(Math.sign(Math.sin(mid))===dockSide(f)&&Math.abs(az*Math.cos(mid)-escZ)<halfLanding+.19)continue;
        const R=a=>[(ax+.09)*Math.sin(a),(az+.10)*Math.cos(a)], [x,z]=R(t),[xx,zz]=R(u);
        const heading=Math.atan2(-zz+z,xx-x),L=Math.hypot(xx-x,zz-z)+.006;
        box((x+xx)*.5,Y+.543,(z+zz)*.5,L,1.065,.038,'#a3c0be',0,heading,0,translucent);
        for(let rail of [.067,1.093])box((x+xx)*.5,Y+rail,(z+zz)*.5,L,.053,.065,'#423a37',0,heading,0,satin);
        if(j%4===0)pole(x,Y+.544,z,.032,1.077,'#706356');
      }
    }
    // Warm window bays without assigning tenants to invented units.
    for(let i=0;i<24;i++){
      let t=i*PI/12,S=Math.sin(t),C=Math.cos(t),w=4.443,x=19.143*S,z=16.091*C;
      const panel=(u,y,v,l,h,d,c,m)=>box(x+u*C+v*S,Y+y,z-u*S+v*C,l,h,d,c,0,t,0,m);
      let color=pick(tint);
      panel(0,2.252,0,w+.726,4.619,.224,color);
      panel(0,2.23,-.153,4.002,3.846,.13,pick(['#b08f6e','#e4ba8f','#c7986b','#715c60','#755462']));
      panel(0,3.596,-.395,w+.517,.836,.644,pick(['#442d2e','#744a3f','#6a4640','#453e3d']));
      panel(0,3.145,-.662,w+.138,.056,.096,milk,glow);
      for(let k of [-1,1])panel(k*1.989,1.626,-.686,.099,3.248,.138,'#675146');
      const deco=(u,y,v,width,h,pattern,c='white')=>face(pattern,x+u*C+v*S,Y+y,z-u*S+v*C,width,h,t+PI,0,c);
      const style=(i+3*f)%5;
      if(style===2||style===3){
         deco(.067,1.789,-.379,3.978,2.546,style===3?silhouette:dining);
         panel(0,.571,-.842,3.358,1.142,.782,style===3?'#806e6e':'#7a4531');
         panel(0,1.201,-.854,3.479,.094,.827,'#d49b67');
         for(let k=-1;k<=1;k++)panel(k*.993,1.37,-.819,.414,.255,.357,pick(['#dec97d','#ef9d6d','#edb369']));
         if(style===2){
           for(let k=-1;k<=1;k++){
             panel(k*1.16,2.785,-.727,.051,.724,.044,'#3d2621');
             panel(k*1.16,2.345,-.763,.314,.2,.313,'#ffcf72',glow)
           }
         }
      }else{
        if(style===1)deco(.953,1.698,-.284,1.416,2.74,textileWindow);
        for(let k=0;k<(style===1?2:3);k++){
          let u=-1.334+k*1.287;
          panel(u,.422,-.572,.891,.849,.682,pick(['#ccb290','#ece1c8','#d8bdA0']));
          if(style===4){
             panel(u,1.41,-.582,.497,1.062,.276,pick(clothes));
             panel(u,1.798,-.562,.751,.343,.29,pick(clothes));
             ball(x+u*C-.598*S,Y+2.151,z-u*S-.598*C,.359,.406,.373,'#f0ded1',pebble)
          }else{
            panel(u,1.081,-.582,.543,.397,.403,pick(clothes));
            panel(u,1.343,-.58,.218,.133,.208,warm,glow)
          }
        }
      }
      if(style===0||style===3)deco(0,3.557,-.739,2.323,.537,branding,style===0?'#ffc559':'#ffb894');
      else for(let k=-1;k<=1;k++)panel(k*.767,3.561,-.736,.564,.092,.043,pick([gold,warm,ice]),glow);
      panel(0,1.585,-.957,3.907,3.097,.052,'#92afbb',translucent);
      if(i%3===0){
        pole(15.184*S,Y+2.399,12.233*C,.601,4.78,cream);
        pole(15.184*S,Y+4.43,12.233*C,.717,.213,'#d9c3a7')
      }
      paint(cyl,13.601*S,Y+4.576,11.749*C,.177,.058,.177,milk,0,0,0,glow)
    }
 }
 // Each escalator is built from a paired truss that bears on two landing
 // assemblies. Landing joists extend into the balcony; balustrades stop at comb plates.
 const stepGeo=new T.BoxGeometry(1,1,1);
 const stepBody=new T.MeshStandardMaterial({color:'#433f41',roughness:.76,metalness:.1});
 const stepNose=new T.MeshStandardMaterial({color:'#c9ad68',roughness:.61,metalness:.14});
 const stepTransform=new T.Object3D();
 function escalator(level){
    const y=level*F,s=upSide(level),z=escZ,angle=Math.atan2(F,run),l=Math.hypot(run,F);
    for(const q of [-1,1]){
      const edge=run*.5,outer=11.93,x=q*(edge+outer)/2,Y=y+(q===s?F:0),reach=outer-edge;
      box(x,Y-.309,z,reach+.023,.618,halfLanding*2,cream);
      box(x,Y-.056,z,reach+.041,.112,halfLanding*2-.088,'#85756d');
      // Each steel bearing goes beyond the elliptical edge into the full-depth slab.
      for(const beamZ of [-1.51,1.51]){
        box(x+q*.31,Y-.441,z+beamZ,reach+.682,.41,.214,'#625d5c',0,0,0,metal);
        if(Y===0)box(q*8.13,Y-.184,z+beamZ,1.07,.37,.46,'#8f816e');
      }
      for(const g of [-1,1]){
        // Do not fence off the landing entrance or stand a rail through the moving tread.
        const zz=z+g*(halfLanding-.066),end=q*10.38,mid=(end+q*edge)/2;
        box(mid,Y+.511,zz,Math.abs(end-q*edge),1.02,.057,'#9eb5b9',0,0,0,translucent);
        box(mid,Y+1.063,zz,Math.abs(end-q*edge)+.033,.074,.078,jet);
      }
      // Comb plates sit flush with the corridor and are marked where steps enter the truss.
      box(q*(edge+.21),Y+.004,z,.43,.035,3.67,'#9a8a6d',0,0,0,metal);
      box(q*(edge+.265),Y+.025,z,.094,.014,3.61,'#f6cb74');
      for(let i=0;i<32;i++)box(q*(edge+.199),Y+.027,z+(i-15.5)*.11,.355,.014,.022,'#4a423d');
    }
    box(0,y+F*.5-.491,z,l+.24,.751,3.588,'#39313a',0,0,s*angle,metal);
    for(const h of [-1,1]){
       const zz=z+h*1.81;
       face(escalStyle,0,y+F*.5-.517,zz,l+.032,.776,0,0,'white',s*angle);
       box(0,y+F*.5+.416,zz,l,1.094,.066,'#859ea5',0,0,s*angle,translucent);
       box(0,y+F*.5+1.062,zz,l+.116,.081,.092,'#25202a',0,0,s*angle);
       box(0,y+F*.5-.916,zz,l,.043,.079,'#fff1c1',0,0,s*angle,glow);
       for(const q of [-1,1]){
         const Y=y+(q===s?F:0);pole(q*(run/2+.084),Y+.526,zz,.045,1.06,'#554a47');
         line([q*run/2,Y+1.008,zz],[q*(run/2+.552),Y+1.008,z+h*(halfLanding-.066)],.040,'#322a2e',metal);
       }
    }
    box(0,y+F*.5+.484,z,l,1.158,.094,'#93acb1',0,0,s*angle,translucent);
    box(0,y+F*.5+1.065,z,l,.083,.107,jet,0,0,s*angle);
    for(const lane of [-1,1]){
      const treads=new T.InstancedMesh(stepGeo,stepBody,steps),nosing=new T.InstancedMesh(stepGeo,stepNose,steps);
      treads.instanceMatrix.setUsage(T.DynamicDrawUsage);nosing.instanceMatrix.setUsage(T.DynamicDrawUsage);
      treads.frustumCulled=false;nosing.frustumCulled=false;
      atrium.add(treads,nosing);stairFrames.push({treads,nosing,lane,s,y});
    }
 }
 for(let i=0;i<4;i++)escalator(i);
  // Luminous glass balloon decorations from the mall's gallery. Decorative installation,
 // not a promise that the display remains in place today.
 const bulb=new T.IcosahedronGeometry(.5,0),cap=new T.CylinderGeometry(.413,.5,1,26);
 const lampProfile=[[.431,0],[.579,.26],[.767,.514],[.937,.805],[1.014,1.132],[1.004,1.346],[.882,1.645],[.671,1.924],[.352,2.098],[.086,2.119]];
 const globe=new T.LatheGeometry(lampProfile.map(a=>new T.Vector2(...a)),32);
 const rib=new T.TubeGeometry(new T.CatmullRomCurve3(lampProfile.map(([r,y])=>point(0,y,r+.029))),12,.019,4,false);
 const hoop=new T.TorusGeometry(1,.016,4,32);
 function balloon(x,Y,z,c){
   paint(cyl,x,Y-.117,z,2.621,.313,2.621,'#b9ad99',0,0,0,metal);
   paint(cyl,x,Y+.053,z,2.51,.067,2.51,'#e1c99e');
   paint(cap,x,Y+.543,z,1.461,.946,1.46,'#715542',0,0,0,metal);
   paint(cyl,x,Y+.981,z,1.298,.086,1.298,'#b9976f',0,0,0,metal);
   for(let k=0;k<10;k++){
     let t=k*PI/5;
     line([x+.711*Math.sin(t),Y+.115,z+.711*Math.cos(t)],[x+.597*Math.sin(t),Y+.92,z+.597*Math.cos(t)],.031,'#d0af76',metal)
   }
   const y=Y+2.082;
   for(let q of [-1,1])line([x+.46*q,Y+.986,z],[x+.364*q,y,z],.029,'#654632',metal);
   paint(cyl,x,y-.042,z,.863,.177,.863,'#77513b',0,0,0,metal);
   paint(globe,x,y,z,1,1,1,c,0,0,0,glow);
   for(let j of [1,3,5,7]){
     let [r,h]=lampProfile[j];
     paint(hoop,x,y+h,z,r+.014,r+.014,1,'#996640',Q)
   }
   for(let k=0;k<12;k++){
     let t=k*PI/6;
     paint(rib,x,y,z,1,1,1,'#8a5d37',0,t);
     for(let j of [1,3,5,7]){
       let [r,h]=lampProfile[j];
       paint(bulb,x+(r+.054)*Math.sin(t),y+h,z+(r+.054)*Math.cos(t),.084,.084,.084,'#fff3ba',0,0,0,glow)
     }
   }
   face(halo,x,y+1.023,z+.47,3.682,3.657,0,0,c)
 }
 for(let j=1;j<5;j++){
   for(let s of [-1,1]){
     balloon(10.918*s,F*j,1.921+j*.044,[warm,'#ffbc80','#ba96ef','#ebae96','#9f92ef'][(j+(s>0?1:0))%5])
   }
   if(j>1)balloon(-2.792,j*F,8.104,j%2?'#daa8f5':'#ffb979')
 }
 for(let j=0;j<12;j++){
    let t=j*PI/6;
    paint(cyl,13.97*Math.sin(t),2.356,11.284*Math.cos(t),.526,4.711,.526,cream)
 }
 for(let [x,z,t] of [[-5.145,2.013,.321],[-4.144,2.523,-.861],[8.784,-2.784,-.432],[5.092,1.319,2.713],[-7.326,-3.213,.713],[-1.163,7.211,1.442],[2.173,-3.191,.416]])visitor(x,z,t,pick(clothes),false,rand()<.5);
 // People on the public balconies, grouped independently to preserve ground-level coordinates.
 for(let j=1;j<5;j++){
    let group=new T.Group();group.position.y=j*F;atrium.add(group);parent=group;
    const people=[-.707,.481,1.121,2.319,2.389,3.051,3.468,4.221,4.302];
    for(let k=0;k<people.length;k++){
      let t=people[k]+.037*j;
      visitor(13.253*Math.sin(t),10.671*Math.cos(t),PI+t,pick(clothes),false,false)
    }
 }
 parent=atrium;
 const fillInside=new T.PointLight('#ffe0b3',36,19,2);fillInside.position.set(2,7,1);atrium.add(fillInside);
 // All transparent upper gallery surfaces use double sided glass. Interior physically
 // separate from the exterior; no fictitious door-to-escalator routing.
 for(const {parent,geo,material,matrices,colors} of targets.values()){
   const mesh=new T.InstancedMesh(geo,material,matrices.length);
   matrices.forEach((m,i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,col.set(colors[i]))});
   mesh.computeBoundingSphere();parent.add(mesh)
 }
 const mirror=exterior.clone();mirror.scale.y=-1;mirror.position.y=-.836;scene.add(mirror);
 scene.onBeforeRender=(renderer,root,camera)=>{
    const inner=camera.position.z< -100;
    atrium.visible=inner;exterior.visible=!inner;mirror.visible=!inner;lake.visible=!inner
 };
 function animate(t=0){
   waterTime.value=t%1500;
   for(const {treads,nosing,lane,s,y} of stairFrames){
     const speed=lane*s*1.64,phase=((t*speed)%1+1)%1,delta=run/steps,z=escZ+lane*.911;
     for(let i=0;i<steps;i++){
       const frac=(i+phase)/steps,x=run*(frac-.5),Y=y+F*.5+s*F*(frac-.5);
       const shown=x>-run/2+.145&&x<run/2-.145, scale=shown?1:0.0001;
       stepTransform.position.set(x,Y-.103,z);stepTransform.scale.set((delta+.013)*scale,.205*scale,1.594*scale);
       stepTransform.updateMatrix();treads.setMatrixAt(i,stepTransform.matrix);
       stepTransform.position.set(x+delta*.438*s,Y+.006,z);stepTransform.scale.set(.027*scale,.012*scale,1.542*scale);
       stepTransform.updateMatrix();nosing.setMatrixAt(i,stepTransform.matrix);
     }
     treads.instanceMatrix.needsUpdate=true;nosing.instanceMatrix.needsUpdate=true;
   }
 }
 const shot=(time,position,target,title,caption,cut=false)=>({time,position,target,title,caption,cut});
 const shots=[
   shot(0,[5.762,5.132,72.142],[-6.801,7.683,-4.696],'Nhìn từ Hồ Bán Nguyệt','Crescent Mall nằm trong cụm The Crescent ở Phú Mỹ Hưng. Từ mặt hồ có thể thấy đường cong của khối thương mại.'),
   shot(6,[-6.185,6.616,47.013],[-15.054,10.029,-5.996],'Dải sáng trên mặt đứng','Ở góc chụp đêm của trung tâm, những đường sáng trắng giao nhau rồi uốn theo lớp vỏ phía trên cửa kính.'),
   shot(11,[-4.013,4.13,27.081],[2.319,14.452,.231],'Góc nhận diện','Biển tên ở khối góc, phía dưới là dãy cửa và khoảng đi bộ ven hồ.'),
   shot(14,[3.482,1.699,-140.491],[-.915,7.923,-157.143],'Khoảng thông tầng','Bên trong, kiến trúc sư KORN thiết kế khoảng thông tầng cao năm tầng. Đây là một góc sảnh dựng theo ảnh.',true),
   shot(19,[4.241,3.883,-145.167],[-3.182,8.948,-157.929],'Thang cuốn và lan can kính','Hai vệt bậc chuyển động ngược chiều trong một nhịp thang. Chân và đầu thang gặp chiếu nghỉ, bên ngoài là lan can và hành lang cong.'),
   shot(24,[3.312,8.284,-148.531],[10.59,8.481,-149.964],'Đèn khinh khí cầu','Trong ảnh tư liệu, từng quả cầu sáng có nan màu đồng, phía dưới là giỏ nhỏ nhô khỏi lan can.'),
   shot(29,[5.129,11.037,-148.661],[.644,17.167,-157.063],'Các tầng mua sắm','Khoảng thông tầng do KORN thiết kế cao năm tầng. Toàn trung tâm có sáu tầng kinh doanh, với cửa hàng, siêu thị, ăn uống và giải trí.'),
   shot(34,[-6.211,19.173,-145.573],[4.271,18.846,-153.982],'Ăn uống và xem phim','Danh mục của trung tâm ghi nhận nhiều quán ăn và rạp CGV ở tầng 5.')
 ];
  animate(0);
 const spots=[shots[0],shots[3],shots[4],shots[5],shots[7]].map(({title,position,target,caption})=>({title,position,target,caption}));
 // The film can rise into the void; manual visit spots stand on actual floors.
 spots[2].position=[5.53,1.704,-148.728];spots[2].target=[-2.94,5.286,-158.335];
 spots[3].position=[7.61,12.9,-144.13];spots[3].target=[-2.792,13.75,-143.791];
 spots[4].position=[-11.39,18.536,-143.7];spots[4].target=[.944,17.74,-155.812];
 spots.splice(4,0,{title:'Nhìn từ hành lang cong',position:[13.054,7.31,-151.09],target:[3.943,7.081,-155.437],caption:visitLevel});
 return {id:'crescent',title:'Crescent Mall',subtitle:'Mặt hồ · Sảnh thông tầng',scene,animate,shots,spots,
   spawn:{position:[-4.741,1.685,8.018],target:[-13.642,5.319,-3.312]},
   bounds:{min:[-50,-157],max:[44,85]},
   allow(x,z,eye=1.65){
     if(z< -100){
      if(eye>5.3){
        const zz=z+152,f=Math.round((eye-1.65)/F);
        if(f<1||f>4||Math.abs(eye-f*F-1.65)>.14)return false;
        const rho=(x/ax)**2+(zz/az)**2,store=(x/17.72)**2+(zz/14.54)**2;
        return rho>1.065&&store<.93&&!((x-10.918)**2+(zz-(1.921+f*.044))**2<1.95)
          &&!((x+2.792)**2+(zz-8.104)**2<1.91)&&!((x+10.918)**2+(zz-(1.921+f*.044))**2<1.95);
      }
      return Math.abs(x)<8.926&&z> -155.564&&z< -139.771
    }
     return z>15?eye>3&&z<83&&Math.abs(x)<42:Math.abs(x)<44&&z>3.09&&z<9.041
   },
   note:'Góc nhìn từ hồ và sảnh là hai cảnh độc lập theo ảnh Crescent Mall. Khối nhà, đèn khinh khí cầu, gian hàng và vị trí thang cuốn được mô phỏng, không phải sơ đồ cửa hàng hay xác nhận trang trí hiện tại.',
   source:[
    {title:'Crescent Mall · Ảnh bên hồ và sảnh',url:'https://www.crescentmall.com.vn/vi/crescent-mall'},
    {title:'KORN Design Group · Kiến trúc và nội thất',url:'https://korn-designgroup.com/en/project/crescent-mall-district-7-ho-chi-minh'},
    {title:'Phú Mỹ Hưng · Khu phức hợp The Crescent',url:'https://phumyhung.vn/trai-tim-cong-dong/'},
    {title:'Crescent Mall · Danh mục ẩm thực',url:'https://www.crescentmall.com.vn/vi/dine'},
    {title:'Crescent Mall · Rạp CGV',url:'https://www.crescentmall.com.vn/tenants/cgv-cinema'}
   ]
 }
}
