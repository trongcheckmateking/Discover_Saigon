// Phú Mỹ Hưng, original illuminated-bridge design. Self-contained procedural scene.
// s is arc length along a nominal 170 m centre line. Survey-grade bearings and heights unavailable.
export function build({T}){
 const scene=new T.Scene(), PI=Math.PI,cos=Math.cos,sin=Math.sin, C=c=>new T.Color(c);
 const R=244, water=-4.9, shore=81.2, tick={value:0},V=(p)=>new T.Vector3(...p);
 let seed=170083;function rand(a=0,b=1){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a+(b-a)*seed/4294967296}
 const pick=a=>a[Math.floor(rand(0,a.length))];
 const P=(s,x=0,y=0)=>[(R+x)*cos(s/R)-R,y,(R+x)*sin(s/R)];
 scene.fog=new T.FogExp2(0x495675,.0043);scene.background=C('#243f70');
 scene.add(new T.HemisphereLight(0xbbd5ff,0x655683,1.23));
 const sun=new T.DirectionalLight(0xffbf9b,1.02);sun.position.set(-12,14,6);scene.add(sun);
 const moon=new T.DirectionalLight(0x759efa,1.03);moon.position.set(15,14,-18);scene.add(moon);
 const draw=(g,m)=>{let o=new T.Mesh(g,m);scene.add(o);return o};
 // We generate all textures here; no requests or imported photographs.
 function make(w,h,paint){
  const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;t.colorSpace=T.SRGBColorSpace;return t
 }
 const pixels=new Uint8Array(256*256);for(let i=0;i<pixels.length;i++)pixels[i]=rand(0,256);
 const grain=new T.DataTexture(pixels,256,256,T.RedFormat);
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.generateMipmaps=true;
 grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter;grain.needsUpdate=true;
 const tile=make(512,512,(c,w,h)=>{
  c.fillStyle='#262937';c.fillRect(0,0,w,h);
  for(let i=0;i<4;i++)for(let j=-1;j<8;j++){
    const x=128*i+1,y=64*j+(i%2)*32+1;
    let n=Math.floor(rand(78,90));c.fillStyle='rgb('+(n+4)+','+(n+4)+','+(n+9)+')';c.fillRect(x,y,126,62);
    c.fillStyle='#a6a8aa';c.fillRect(x,y,126,1);c.fillRect(x,y,1,62)
  }
  const p=c.getImageData(0,0,w,h);
  for(let i=0;i<p.data.length;i+=4){
   const grain=rand(-6,6);p.data[i]+=grain;p.data[i+1]+=grain;p.data[i+2]+=grain;
  }
  c.putImageData(p,0,0);
 });
 const halo=make(128,128,c=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#ffffff');g.addColorStop(.09,'rgba(254,255,255,.62)');g.addColorStop(.25,'rgba(251,248,225,.22)');g.addColorStop(.56,'rgba(248,251,249,.073)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,128,128)});
 const shader=(fragmentShader,extra={})=>new T.ShaderMaterial({
  uniforms:{clock:tick,noiseMap:{value:grain}},side:T.DoubleSide,
  vertexShader:'varying vec3 world; varying vec2 st; void main(){world=(modelMatrix*vec4(position,1.)).xyz; st=uv; gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}',
  fragmentShader:'varying vec3 world; varying vec2 st; uniform float clock; uniform sampler2D noiseMap;\n'
  +fragmentShader+'\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',...extra
 });
 const sky=shader(`
 void main(){
  vec3 v=normalize(world-cameraPosition);
  float y=max(0.,v.y);
  vec3 col=mix(vec3(.35,.21,.23),vec3(.042,.081,.200),smoothstep(-.02,.20,y));
  col=mix(col,vec3(.004,.009,.044),smoothstep(.03,.59,y));
  float cloud=texture2D(noiseMap,v.xz*.039+vec2(.11,.32)*y).r;
  col+=vec3(1.,.48,.23)*.37*pow(max(0.,dot(v,normalize(vec3(-.6,.015,.87)))),5.)*pow(1.-y,14.);
  col+=vec3(.089,.044,.099)*smoothstep(.4,.87,cloud)*(1.-smoothstep(.045,.28,y));
  gl_FragColor=vec4(col,1.);
 }`.slice(0,-1),{side:T.BackSide,depthWrite:false});
 const dome=draw(new T.SphereGeometry(530,60,32),sky);dome.renderOrder=-12;
 // Mesh batching by shape, retaining individual tint per item.
 const matte=new T.MeshLambertMaterial(),lit=new T.MeshBasicMaterial({toneMapped:false});
 const boxes=new T.BoxGeometry(), round=new T.SphereGeometry(1,9,7), rods=new T.CylinderGeometry(1,1,1,8),tuft=new T.IcosahedronGeometry(1,0),pads=new T.PlaneGeometry();
 const glow=new T.MeshBasicMaterial({map:halo,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide});
 const batches={},dummy=new T.Object3D(),up=new T.Vector3(0,1,0);
 function part(g,m,p,s,c,ang=0){
  let b=batches[g.id+'_'+m.id]??={g,m,rows:[]};dummy.position.set(...p);dummy.scale.set(...s);
  if(typeof ang==='number')dummy.rotation.set(0,ang,0);
  else if(ang.isQuaternion)dummy.quaternion.copy(ang);
  else dummy.rotation.set(...ang,'YXZ');
  dummy.updateMatrix();b.rows.push([dummy.matrix.clone(),C(c)]);
 }
 const box=(p,s,c,a=0,m=matte)=>part(boxes,m,p,s,c,a), orb=(p,s,c,m=matte)=>part(round,m,p,s,c);
 function rod(a,b,r,c,m=matte){
   const dir=V(b).sub(V(a));part(rods,m,V(a).lerp(V(b),.5).toArray(),[r,dir.length(),r],c,new T.Quaternion().setFromUnitVectors(up,dir.normalize()));
 }
 function gleam(p,w,h,c,top=false){
   if(top)part(pads,glow,p,[w,h,1],c,[-PI/2,0,0]);
   else{part(pads,glow,p,[w,h,1],c,0);part(pads,glow,p,[w,h,1],c,PI/2)}
 }
 // Parametric ribbon: sampler receives arc position and edge interpolation ratio.
 function ribbon(s0,s1,cols,rows,sample,mat,uv=(s,q)=>[s,q]){
   const verts=[], tx=[], ix=[];
   for(let i=0;i<=cols;i++){
    const s=s0+(s1-s0)*i/cols;
    for(let j=0;j<=rows;j++){
     const q=j/rows;verts.push(...sample(s,q));tx.push(...uv(s,q));
     if(i<cols&&j<rows){let a=i*(rows+1)+j,b=a+rows+1;ix.push(a,b,a+1,b,b+1,a+1)}
    }
   }
   let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('uv',new T.Float32BufferAttribute(tx,2));g.setIndex(ix);g.computeVertexNormals();return draw(g,mat)
 }
 const palette=`
 float gnoise(vec2 p){return texture2D(noiseMap,p/256.).r;}
 vec3 prism(float s){
   float col=fract(s/88.-.027*clock+.512);
   vec3 c=clamp(abs(mod(col*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);
   return vec3(.014,.026,.069)+mix(c*c,c,.23)*vec3(1.75,1.08,2.85);
 }
 `;
 const veil=shader(palette+`
 void main(){
   float x=st.x,v=st.y;
   float d=length(world-cameraPosition);
   float n1=gnoise(vec2(10.*x+v*v*sin(v*3.-clock*6.+x)*.38,4.*v-clock*5.));
   float n2=gnoise(vec2(56.*x+v*n1,9.*v-clock*15.+n1));
   float light=.32+.90*pow(1.-v,2.)+n1*.86+n2*.37;
   vec3 col=prism(x)*light*(.68+.32*cos(x*.83));
   col+=vec3(.2,.24,.30)*smoothstep(.70,.98,n1)*(.5+n2);
   col+=vec3(.18,.25,.33)*smoothstep(.94,.999,v)*(.35+n2);
   col=max(vec3(.005),col);
   gl_FragColor=vec4(mix(col,vec3(.09,.11,.18),smoothstep(36.,235.,d)*.42),.64+.32*n2);
 `,{transparent:true,depthWrite:false});
 // Don't see the opposite curtain through the near sheet: as each one falls
 // outward, the outward normal is reversed on the far side of the span.
 veil.side=T.FrontSide;const otherVeil=veil.clone();otherVeil.uniforms=veil.uniforms;otherVeil.side=T.BackSide;
 const foam=shader(palette+`
 void main(){
  float a=1.-smoothstep(.03,.5,abs(st.y-.44));
  float n=gnoise(vec2(st.x*8.,st.y*9.-clock*7.));
  gl_FragColor=vec4(prism(st.x)*.58+vec3(.2,.27,.35)*n,a*n*.94);
 `,{transparent:true,depthWrite:false});
 // Analytic reflected light curtains. Intersect the reflected viewing ray with the
 // nearest annulus of the curved bridge; perturb in water space so it stays anchored.
 const lake=shader(palette+`
 void main(){
   vec2 p=world.xz;
   vec3 dir=normalize(world-cameraPosition);float d=length(world-cameraPosition);
   float rip=gnoise(vec2(p.x*1.33+clock*.52,p.y*6.-clock*1.7))-.5;
   float fine=gnoise(vec2(p.x*4.5-clock*.45,p.y*19.+clock*2.))-.5;
   float swell=gnoise(vec2(p.x*.61,p.y*1.77+clock*.65))-.5;
   vec2 h=normalize(dir.xz+vec2(.00001));float slope=abs(dir.y)/max(length(dir.xz),.001);
   vec2 q=p+vec2(244.,0.);
   float side=sign(length(q)-244.), radius=244.+side*4.81;
   float b=dot(q,h),f=dot(q,q)-radius*radius;
   float det=b*b-f;
   float t=-b-side*sqrt(max(0.,det));
   vec2 hit=q+h*t;float s=244.*atan(hit.y,hit.x);
   float y=t*slope;
   float w=swell*.86+rip*1.34+fine*.36;
   float delta=w*min(1.7,.16+max(y,0.)*.37);
   float on=step(0.,det)*step(0.,t)*(1.-smoothstep(66.4,67.0,abs(s)));
   float reflected=on*(1.-smoothstep(3.35,4.37,y+delta));
   float broad=on*(1.-smoothstep(2.,7.,max(y,.0)+delta));
   float horizon=pow(1.-abs(dir.y),3.);
   vec3 base=mix(vec3(.008,.019,.048),vec3(.041,.067,.115),horizon);
   float city=1.-smoothstep(.033,.21,abs(dir.y));
   float win=gnoise(vec2(374.*atan(h.x,h.y)+w*2.7,4.));
   base+=vec3(1.,.69,.37)*city*pow(max(0.,win),6.)*(.48+rip+fine)*.17;
   vec3 col=base*(1.+w*.33);
   vec3 color=prism(s+delta*1.2);
   col+=color*(.074*broad+.53*reflected)*max(.02,.77+rip+fine*1.4+swell*.54);
   col+=vec3(.14,.19,.31)*smoothstep(.60,.96,w)*horizon;
   gl_FragColor=vec4(mix(col,vec3(.084,.112,.19),smoothstep(74.,290.,d)),1.);
 `);
 const plane=draw(new T.PlaneGeometry(640,640),lake);plane.rotation.x=-PI*.5;plane.position.y=water;
 const concrete=new T.MeshLambertMaterial({color:0x788798,side:T.DoubleSide});
 const floor=new T.MeshPhongMaterial({map:tile,side:T.DoubleSide,color:0xf3f0ff,specular:0x32343c,shininess:14});
 ribbon(-85,85,133,1,(s,q)=>P(s,8.3*(q-.5),.012),floor,(s,q)=>[q*2.5,s/3.32]);
 ribbon(-85,85,120,1,(s,q)=>P(s,8.3*(q-.5),-1.19),concrete);
 // A dotted floor constellation, with small cool circles recessed in the paving.
 for(let i=0;i<329;i++){
  const s=-84.7+169.4*(i+rand(.1,.9))/329,x=rand(-3.02,3.02);
  part(rods,matte,P(s,x,.015),[.078,.008,.078],0x93949d);
  part(rods,lit,P(s,x,.022),[.054,.009,.054],pick([0xbffeff,0xeeffff,0xe3eeff]));
  gleam(P(s,x,.031),.70,.70,0x74cbf4,true);
 }
 const railGlass=new T.MeshPhongMaterial({transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide,color:0x89cce2,specular:0xbaf4ff,shininess:52});
 const rim=new T.MeshBasicMaterial({color:0x8ebbe8,side:T.DoubleSide,toneMapped:false});
 const solar=new T.MeshPhongMaterial({color:0x172440,specular:0x577199,side:T.DoubleSide,shininess:13});
 for(const a of [-1,1]){
  ribbon(-85,85,110,1,(s,q)=>P(s,a*4.14,.01-1.20*q),concrete);
  ribbon(-85,85,110,1,(s,q)=>P(s,a*3.60,.14+.90*q),railGlass);
  ribbon(-85,85,110,1,(s,q)=>P(s,a*(3.72+.63*q),.19-.23*q),solar);
  ribbon(-85,85,110,1,(s,q)=>P(s,a*4.17,-.38-.070*q),rim);
  ribbon(-67,67,174,15,(s,v)=>P(s,a*(4.17+1.02*v),-1.02-3.898*(v*.165+.835*v*v)),a===1?veil:otherVeil).renderOrder=1;
  ribbon(-67.2,67.2,145,1,(s,q)=>P(s,a*(4.43+q*1.8),water+.018),foam).renderOrder=2;
  for(let i=0;i<100;i++){
   let s=-85+1.7*i,t=s+1.7,mid=s+.85;
   rod(P(s,a*3.60,.028),P(s,a*3.60,1.115),.051,0x98a7b1);
   rod(P(s,a*3.60,1.11),P(t,a*3.60,1.11),.069,0xc9c7c4);
   rod(P(s,a*3.60,.149),P(t,a*3.60,.149),.038,0xaac2ce);
   rod(P(s,a*3.72,.20),P(s,a*4.38,-.023),.019,0x8fa4b5);
   rod(P(s,a*4.375,-.015),P(s,a*4.155,-.48),.022,0x9ca6b8);
   rod(P(s,a*4.372,-.014),P(t,a*4.372,-.014),.023,0xa4a8b0);
   box(P(mid,a*3.52,.126),[.13,.218,1.73],0x7e878c,-mid/R);
   if(i%2===0){
    box(P(s,a*3.43,.13),[.036,.068,.42],0xffedc0,-s/R,lit);
    gleam(P(s,a*3.25,.028),1.82,1.33,0xb09260,true);
    gleam(P(s,a*3.387,.154),.47,.36,0xffcb84);
   }
  }
 }
 for(const s of [-69,-42,-14,14,42,69]){
  box(P(s,0,-3.08),[4.4,4.56,1.3],0x57606e,-s/R);
  box(P(s,0,-1.55),[6.85,.85,1.80],0x748396,-s/R);
  box(P(s,0,-4.71),[5.77,.55,1.89],0x454f60,-s/R);
 }
 const shade=new T.MeshBasicMaterial({transparent:true,map:halo,depthWrite:false,color:0x050714,opacity:.82});
 function shadow(p,w,d){part(pads,shade,p,[w,d,1],0xffffff,[-PI/2,0,0])}
 function trunk(x,z,h){
  rod([x,-.05,z],[x+.18,h*.72,z+.12],h*.028,0x514339);
  for(let k=0;k<6;k++){
    let phi=2.4*k,X=x+cos(phi)*h*.21,Z=z+sin(phi)*h*.21,H=h*(.80+.21*k/6);
    rod([x,h*.4,z],[X,H,Z],h*.015,0x493a32);
    part(tuft,matte,[X,H,Z],[h*rand(.23,.35),h*rand(.19,.36),h*rand(.22,.33)],pick([0x214541,0x2c5351,0x345345,0x294e3d]),[rand(),rand(),rand()]);
  }
  shadow([x,.018,z],8,7);
 }
 function lamp(x,z,y=0){
  rod([x,y,z],[x,y+3.82,z],.066,0x4e545c);rod([x,y,z],[x,y+.62,z],.118,0x46505d);
  part(rods,matte,[x,y+3.86,z],[.32,.078,.32],0x343e50);
  part(rods,lit,[x,y+3.76,z],[.24,.103,.24],0xffedc8);
  gleam([x,y+3.74,z],2.5,2.62,0xffc374);
  gleam([x,.018+y,z],7,6,0xa47343,true);
 }
 function bench(x,z){
  for(const s of [-1,1])box([x+s*.90,.21,z],[.17,.42,.56],0x67646d);
  for(let j=0;j<4;j++)box([x,.45,z+j*.135-.20],[2.19,.071,.117],0x9b6444);
  shadow([x,.018,z],4.5,1.85)
 }
 // Two plaza motifs shown schematically. Context buildings represent the promenade, not surveyed lots.
 const ground=new T.MeshLambertMaterial({map:tile,side:T.DoubleSide,color:0xefdeca});
 const promenade=(a)=>ribbon(-168,168,4,1,(x,q)=>[x,0,a*(shore+q*28)],ground,(x,q)=>[x/4,q*7]);
 for(let a of [-1,1]){
   box([0,-2.73,a*(shore+74)],[428,5.4,148],0x495361);
   box([0,-.21,a*(shore+.10)],[332,.38,.25],0x959ba9);
   promenade(a);
   for(let x=-150;x<=150;x+=3){
    if(x>-21&&x<-9)continue;
    const p=(dx,y)=>[x+dx,y,a*(shore+.28)];
    rod(p(0,0),p(0,1.05),.048,0x9098a1);
    for(let y of [.27,.56,.84,1.03])rod(p(0,y),p(3,y),y>1?.048:.017,0x9aa7b2);
   }
   for(let i=-12;i<=12;i++){
    const x=i*11,z=a*rand(95,100);
    if(Math.abs(x+16)>10){trunk(x,z,rand(5,8));if(i%2===0)bench(x+3,a*92)}
    if(x<-26||x>0)lamp(x,a*87);
    for(let j=0;j<(a<0?4:1);j++)trunk(x+rand(-5,5),a*rand(106,119),rand(6,13));
   }
   for(let i=0;i<74;i++){
    const t0=(i/74)*(a>0?2*PI:PI),t1=((i+1)/74)*(a>0?2*PI:PI);
    const l=(t,r)=>[-17+cos(t)*r,.024,a*(93.2+sin(t)*r)];
    for(const r of [4.9,6.5,6.75])rod(l(t0,r),l(t1,r),.029,0xcab27a);
    if(i%2===0)rod(l(t0,5),l(t0,6.4),.037,0x9f895a);
   }
 }
 // Four seven-floor volumes step back from the waterfront; staggered balconies, warm retail glazing.
 for(const side of [-1,1]){
  box([side*179,-2.72,0],[90,5.37,173],0x344458);
  for(let j=-13;j<=13;j++){
    const z=j*6.3;
    trunk(side*rand(137,144),z,rand(8,13));
    if(j%3===0)lamp(side*135.5,z);
    part(tuft,matte,[side*rand(139,143),2.5,z],[5.8,3.9,6.4],0x243f3d,rand(0,4));
  }
 }
 for(let j=-11;j<=11;j++){
   let x=j*10;
   if(Math.abs(x+17)>15)part(tuft,matte,[x,1.46,-100],[7.42,3.13,6.5],0x21352f,rand(0,3));
   if(j%2===1)lamp(x,-86);
 }
 const blockGlass=make(512,512,(c,w,h)=>{
  c.fillStyle='#252f48';c.fillRect(0,0,w,h);
  for(let i=0;i<15;i++)for(let j=0;j<12;j++){
    let x=i*w/15,y=j*h/12;
    c.fillStyle=pick(['#354262','#4d6888','#2b3d5a','#627c94','#836b5e','#f2c084','#545f77','#21334d','#405878']);
    c.fillRect(x+3,y+6,29,31);
    c.fillStyle='rgba(12,22,42,.46)';c.fillRect(x+16,y+6,1.7,31);
    if(rand()<.36)c.fillRect(x+3,y+6,29,10);
    c.fillStyle='#45516b';c.fillRect(x,y+41,34.2,1.7)
  }
 });
 const glassWall=new T.MeshBasicMaterial({map:blockGlass,color:0x9197bc});
 for(let i=-8;i<=8;i++){
  if(i===-5||i===-6||i===-2||i===3||i===4||i===8)continue;
  const h=rand(19,58),w=rand(16,27),x=i*25+rand(-4,4),z=-rand(160,217);
  box([x,h/2,z],[w,h,17],0xffffff,0,glassWall);
  box([x,h,z],[w+1,.75,18],0x77879f);box([x,h+1.7,z],[w*.7,3,11],0x51637c);
  if(i%4===1)box([x,h-.68,z+8.51],[w,.17,.16],0xffbb8b,0,lit);
 }
 for(const a of [-1,1])for(let i=-4;i<=4;i++){
  if(i===-2||i===0||i===1)continue;
  let h=rand(12,49),x=a*rand(179,227),z=i*24;
  box([x,h/2,z],[23,h,22],0xffffff,rand(-.3,.3),glassWall);
  box([x,h+.315,z],[20,.9,19],0x575e72);
 }
 for(let j=0;j<4;j++){
  const x0=-64+j*49,z0=122+Math.abs(1.5-j)*3;
  box([x0,12.25,z0],[46,24.5,17],0x30475f);
  for(let i=0;i<=7;i++){
    const y=i*3.5;
    box([x0,y+.10,z0-9.2],[46.75,.27,3.51],0xa2a9b4);
    if(i===7)continue;
    for(let n=0;n<15;n++){
      const x=x0+(n-7)*3;
      box([x,y+1.79,z0-8.58],[2.74,2.89,.18],i?pick([0x2b4059,0x826e5c,0x414b68,0xeac398,0x405773,0x223554]):pick([0xeeae6a,0xfbd89a,0x926e5c]),0,lit);
      box([x,y+1.77,z0-8.7],[.069,3.3,.12],0x394d60);
      if(!(n%3))box([x-1.5,y+1.83,z0-10],[.49,3.47,2.65],0xb1b6c2);
    }
    if(i){
     box([x0,y+1.02,z0-10.83],[46,.085,.11],0xd2d6dc);
     box([x0,y+.47,z0-10.8],[46,.56,.085],0x5b727f);
    }else{
     for(let n=-3;n<=3;n++)box([x0+n*6.4,3.31,z0-11.6],[6,.22,3.4],0x684e48,[.12,0,0]);
     for(let n=-4;n<=4;n++)gleam([x0+n*5,.022,z0-14],5.8,9,0xaa653d,true)
    }
  }
  box([x0,25,z0],[47,.36,20],0xcecdcf);
  for(let j=-1;j<=1;j++)box([x0+13*j,25.89,z0],[10,1.55,9],0x5c6474)
 }
 // Small original figures make the real span and width legible.
 function walker(x,z,angle,h=1,pose=0){
   const p=(a,y,b=0)=>[x+h*(a*cos(angle)+b*sin(angle)),.024+h*y,z+h*(b*cos(angle)-a*sin(angle))];
   const skin=pick([0xc28e69,0xa67357,0xce9976,0xf0b991]),cloth=pick([0xcbd8ed,0xeac9a6,0xd68468,0x417a85,0xc74c51,0x9891bc,0x4a638e]);
   const jeans=pick([0x343754,0x373643,0x414353,0x6b6568]);
   const step=pose?.02:.12;
   for(const side of [-1,1]){
    rod(p(.095*side,.84),p(.113*side,.46,step*(side+.46)),h*.084,jeans);
    rod(p(.113*side,.46,step*(side+.46)),p(.115*side,.122,step*side),h*.073,jeans);
    orb(p(.115*side,.066,.045+step*side),[.076*h,.062*h,.135*h],0xaab1b8);
    const elbow=p(.241*side,pose?1.16:1.026,pose?.18:-step*side*.65),hand=p(.17*side,pose?1.40:.79,pose?.37:.13-step*side);
    rod(p(.15*side,1.303),elbow,h*.075,cloth);rod(elbow,hand,h*.046,skin);orb(hand,[.048*h,.056*h,.042*h],skin);
   }
   if(pose)box(p(0,1.423,.38),[.238*h,.105*h,.026*h],0x273746,angle);
   part(round,matte,p(0,1.13),[h*.224,h*.357,h*.167],cloth,angle);
   orb(p(0,1.542,.025),[h*.133,h*.17,h*.127],skin);orb(p(0,1.617,-.01),[h*.145,h*.118,h*.14],0x251e25);
   shadow([x,.025,z],1.58,1.03)
 }
 for(const s of [-75,-73,-57,-38,-37,-15,4,6,27,43,45,58,66,74]){
   const pos=s===58||s===27||s===-57;
   const [x,,z]=P(s,pos?2.89:(s%2?-2.48:2.22));
   walker(x,z,(pos?PI/2:(s%2?.03:PI)) -s/R,rand(.90,1.065),pos)
 }
 for(let i=0;i<21;i++){
  const x=rand(-82,94),z=(i%2===0?1:-1)*rand(87,98);
  if(Math.abs(x+17)>8)walker(x,z,rand(-PI,PI),rand(.74,1.09))
 }
 Object.values(batches).forEach(({g,m,rows})=>{
   const group=new T.InstancedMesh(g,m,rows.length);
   rows.forEach(([matrix,color],i)=>{group.setMatrixAt(i,matrix);group.setColorAt(i,color)});
   group.computeBoundingSphere();if(m===glow)group.renderOrder=4;
   scene.add(group)
 });
 const shot=(time,position,target,title,caption,cut=false)=>({time,position,target,title,caption,cut});
 const shots=[
  shot(0,[30,4.95,82.73],[-1,-1.75,41],'Cầu Ánh Sao khi lên đèn','Từ lối dạo ven hồ Bán Nguyệt, nhìn sang rạch Thầy Tiêu để thấy cả đường cong của cầu đi bộ.'),
  shot(4,[8,3.2,82.77],[-4,-1.68,52],'Nhìn từ bờ The Crescent','Một đầu cầu ở khu hồ Bán Nguyệt, đầu còn lại dẫn sang khu Kênh Đào.'),
  shot(8,[-15.21,1.78,86.86],P(69,.48,.24),'Bước lên mặt cầu','Cầu dài 170 m, rộng 8,3 m. Hai khoảng sân ở hai đầu gợi hình mặt trời và nửa vầng trăng.'),
  shot(12,P(74,-.43,1.58),P(66,.18,.23),'Những ngôi sao dưới chân','Nhìn xuống dưới chân: hàng trăm điểm sáng nằm rải trên mặt cầu, gợi hình ảnh các vì sao.'),
  shot(16,P(62,.16,1.08),P(57,-.28,.03),'Dải sáng dưới thấp','Các chấm trắng trên nền tối nằm ngay dưới chân. Riêng đèn ở thành cầu dùng năng lượng mặt trời.'),
  shot(20,P(50,.75,1.78),P(29,3.87,-.38),'Dừng bên lan can','Thử nhìn dọc mép cầu, rồi quay về phía hồ. Phía bờ The Crescent có lối dạo, quán cà phê và nhà hàng.'),
  shot(23,P(38,2.46,2.27),P(15,5.41,-1.32),'Nhìn theo đường cong','Ở giữa cầu, lan can che một phần màn nước. Nhìn từ ngoài vào sẽ thấy nước rơi xuống rạch ra sao.'),
  shot(24.5,[16,-1.24,39],[2,-2.49,19],'Màn nước nhìn từ ngoài cầu','Từ góc máy ảo sát mặt rạch, có thể thấy màn nước buông từ thành cầu. Phía bên kia cũng có một dải như vậy.',true),
  shot(29,[29,-.59,18],[0,-2.39,6],'Bảy màu trên dòng nước','Nhìn chỗ nước chạm mặt rạch. Các gợn nhỏ kéo đứt dải sáng phản chiếu thành những vệt màu.'),
  shot(34,[47,6.8,-11],[-1,-1.57,12],'Bên kia là khu hồ Bán Nguyệt','Ngoài đời, thời điểm trình diễn có thể thay đổi. Cảnh đêm này minh họa thiết kế chiếu sáng ban đầu.'),
  shot(39,[60,20.7,-43],[-4,-.84,11],'Khép lại một vòng dạo','Từ bờ có thể ngắm toàn cảnh cầu; trên cầu lại thấy rõ các điểm sáng nhỏ ngay dưới chân.')
 ];
 const spots=[
  {title:'Dọc bờ hồ',caption:'Nhìn chếch từ đường dạo để thấy dải nước đổ khỏi mép cầu.',position:[16,1.88,82.10],target:[0,-1.48,39]},
  {title:'Giữa những đốm sao',caption:'Đi theo lối uốn cong giữa hai lan can. Cúi xuống một chút để thấy các đèn âm sàn.',position:P(61,-.29,1.57),target:P(54,.28,.22)},
  {title:'Phía Kênh Đào',caption:'Nhìn ngược về The Crescent để thấy các khối nhà dọc bờ và lối đi bộ.',position:P(-61,.86,1.68),target:P(-26,.65,1.25)}
 ];
 return {id:'anh-sao',title:'Cầu Ánh Sao',subtitle:'Hồ Bán Nguyệt · Phú Mỹ Hưng',scene,shots,spots,walkSpeed:3.8,
 note:'Mô phỏng thiết kế chiếu sáng nguyên bản theo ảnh tư liệu, không phản ánh tình trạng cải tạo hay lịch vận hành hiện tại. Chiều dài và bề rộng theo công bố của Phú Mỹ Hưng; độ cong, cao độ, vật liệu, vị trí từng đèn, trụ cầu và phông nhà ven hồ chỉ là minh họa. Không dựng nội thất trung tâm thương mại.',
 source:[
 {title:'Phú Mỹ Hưng · Kích thước, ảnh tư liệu và thác nước ở hai thành cầu',url:'https://phumyhung.vn/cau-anh-sao-lai-duoc-xuong-ten/'},
 {title:'Cổng du lịch thành phố · Cầu Ánh Sao và hoạt động quanh hồ',url:'https://hello.hochiminhcity.gov.vn/vi/discover/cau-anh-sao'},
 {title:'Kho dữ liệu Văn hóa số Quốc gia · Cầu Ánh Sao',url:'https://cdt.gov.vn/data/cau-anh-sao'},
 {title:'Phú Mỹ Hưng · Dãy nhà bảy tầng ven hồ Bán Nguyệt',url:'https://phumyhung.vn/thu-ngo-nhan-dip-nam-moi-2010-cua-cong-ty-tnhh-ld-phu-my-hung/'},
 {title:'Phú Mỹ Hưng · Kế hoạch cải tạo khu hồ Bán Nguyệt',url:'https://phumyhung.vn/phu-my-hung-2-0-don-dau-chu-ky-tang-truong-moi-cua-do-thi-phia-nam-tp-hcm/'}
 ],
 spawn:{position:P(81,0,1.65),target:P(66,0,.61)},bounds:{min:[-29,-93],max:[43,93]},
 allow(x,z){
   const d=Math.abs(z);
   if(d>81.78&&d<91.4&&x>-27&&x<41)return true;
   return x>-21&&x<4&&d<84&&Math.abs(Math.hypot(R+x,z)-R)<3.24;
 },animate(t){tick.value=Number.isFinite(t)?t:0}
 };
}
