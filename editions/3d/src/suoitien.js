// Biển Tiên Đồng – Ngọc Nữ. Original relief, slide and water geometry, fully offline.
export function build({T}) {
 const scene=new T.Scene(),pi=Math.PI,TAU=2*pi,s=Math.sin,c=Math.cos,v=(...a)=>new T.Vector3(...a);
 let seed=1984;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296,r=(a,b)=>a+(b-a)*rnd(),pick=ls=>ls[Math.floor(rnd()*ls.length)];
 scene.background=new T.Color(0xb0e5f4);scene.fog=new T.FogExp2(0xc1e5eb,.0063);
 scene.add(new T.HemisphereLight(0xe8f7ff,0x8c9999,1.79));const key=new T.DirectionalLight(0xffe5bd,2.75);key.position.set(-14,18,8);scene.add(key);
 const buckets=new Map(),geo={},up=v(0,1,0),tmp=new T.Object3D(),origin=new T.Matrix4();let frame=origin;
 function local(x,y,z,a,fn){const back=frame;frame=new T.Matrix4().multiplyMatrices(back,new T.Matrix4().makeRotationY(a).setPosition(x,y,z));fn();frame=back;}
 function pack(k,geometry,x,y,z,w,h,d,col,rot) {
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d);if(rot?.isQuaternion)tmp.quaternion.copy(rot);else tmp.rotation.set(...(rot||[0,0,0]));tmp.updateMatrix();
  if(!buckets.has(k))buckets.set(k,{g:geo[k]??=geometry(),arr:[]});
  buckets.get(k).arr.push([new T.Matrix4().multiplyMatrices(frame,tmp.matrix),new T.Color(col)]);
 }
 const box=(x,y,z,w,h,d,col,rot)=>pack('box',()=>new T.BoxGeometry(),x,y,z,w,h,d,col,rot);
 function oval(x,y,z,w,h,d,col,rot){pack('ov',()=>new T.SphereGeometry(1,8,5),x,y,z,w,h,d,col,rot)}
 function cyl(x,y,z,rt,rb,h,col,n=12,ang=0){const f=Math.round(32*rt/rb)/32;pack(n+':'+f,()=>new T.CylinderGeometry(f,1,1,n),x,y,z,rb,h,rb,col,[0,ang,0])}
 function rod(a,b,ra,rb,col,n=7){let diff=v(...b).sub(v(...a)),l=diff.length();if(l<.00001)return;const f=Math.round(8*rb/ra)/8;pack(n+':rod'+f,()=>new T.CylinderGeometry(f,1,1,n),...v(...a).lerp(v(...b),.5).toArray(),ra,l,ra,col,new T.Quaternion().setFromUnitVectors(up,diff.normalize()))}
 function curve(points,rad,color,n=12,end=rad){const ps=new T.CatmullRomCurve3(points.map(p=>v(...p))).getPoints(n);for(let i=1;i<=n;i++)rod(ps[i-1].toArray(),ps[i].toArray(),rad+(end-rad)*(i-1)/n,rad+(end-rad)*i/n,color,6)}

 const mesh=(g,m)=>{let o=new T.Mesh(g,m);scene.add(o);return o};
 const uniforms={clock:{value:0}};
 const azure=0x0886b6,waterBlue=0x10b2dc,warmGold=0xf1bb55,oldGold=0xbf853d,ivory=0xffeac2,ink=0x163347,slate=0x344d61;
 const sky=mesh(new T.SphereGeometry(350,32,16),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:`varying vec3 p;
  float rand(vec2 p){return fract(sin(dot(p,vec2(27.17,131.75)))*46987.4);}
  float val(vec2 p){vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);return mix(mix(rand(i),rand(i+vec2(1,0)),f.x),mix(rand(i+vec2(0,1)),rand(i+1.),f.x),f.y);}
  void main(){vec3 q=normalize(p);float y=max(.001,q.y);
   vec3 bg=mix(vec3(.65,.88,.95),vec3(.025,.32,.77),smoothstep(0.,.77,y));
   vec2 a=q.xz/(.18+y)*3.7;float f=val(a)*.54+.26*val(a*2.2)+.13*val(a*5.1)+.07*val(a*11.);
   float cl=smoothstep(.54,.73,f)*smoothstep(.035,.22,y);
   gl_FragColor=vec4(mix(bg,vec3(.99,.98,.96),cl),1.);
   #include <colorspace_fragment>
  }`}));
 function baked(pos,ind,colors,flat=false){
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(ind);g.computeVertexNormals();
  return mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:flat}));
 }
 // Angular, hand-coloured strata of artificial rock framing the sculpted ridge.
 let rocks=[],ri=[],rc=[];
 function rock(x,y,z,w,h,d,base=0x566a78){
  const N=9,off=r(-.26,.26),row=[[.82,-.97],[1,-.63],[1,.13],[.83,.67],[.38,.95],[0,1]],phase=r(0,TAU),ids=[];
  for(let j=0;j<row.length;j++)for(let i=0;i<N;i++){
    let a=TAU*i/N+off,nr=row[j][0]*(.92+.24*s(phase+3*a)+r(-.053,.061)),Y=row[j][1],k=rocks.length/3;
    rocks.push(x+w*(nr*s(a)+.1*Y),y+h*(Y+nr*r(-.12,.12)),z+d*(nr*c(a)-.11*Y));
    let cl=new T.Color(base).multiplyScalar(r(.77,1.23)*(.93+.21*Y));rc.push(cl.r,cl.g,cl.b);
    if(j>0){let nxt=i===N-1?k-N+1:k+1;ri.push(k-N,nxt-N,k,nxt-N,nxt,k)}
  }
 }
 let strata=[0x526679,0x657582,0x536c7e,0x344f68,0x617180,0x3c566d];
 for(let dir of [-1,1]){
  for(let i=0;i<15;i++){
   let x=dir*(8+i*3.02),H=12+6*s(.51*i+.9)+r(-2.28,3.74);
   rock(x,H*.45,-31+r(-2,2),r(3.8,6.2),H*.6,5.2,pick(strata));
   rock(x,3.9,-25.8,4.6,r(4,7),3.24,pick(strata));
   for(let k=0;k<4;k++)rock(x+r(-1.85,1.85),r(.3,2.3),r(-23,-20),r(1.64,3.34),r(1.55,3.81),r(.8,1.91),pick(strata))
  }
  for(let i=0;i<23;i++)rock(dir*r(38.1,41.8),r(1.15,3.6),-19+i*2.27,r(2.7,4.7),r(2.26,5.11),r(2.35,3.28),pick(strata));
 }
 rock(0,10.5,-32,13.3,13.6,9.24,slate);
 for(let i=-7;i<=7;i++)rock(i*1.05,3.2,-25.1,2.25,5.1-Math.abs(i)*.43,r(2.5,4.74),pick(strata));
 for(let dir of [-1,1]){
   for(let j=0;j<8;j++){
    const x=dir*(8+j*4.6),h=12.7+7.4*Math.abs(s(.83*j+1.9));
    rock(x,h*.49,-38,5.95,h*.61,6.55,pick(strata))
   }
   for(let j=0;j<16;j++)rock(dir*r(9.6,29),1.5,r(-19.5,-18.1),r(.9,1.68),r(1.2,2.82),r(.65,1.45),pick(strata));
 }
 baked(rocks,ri,rc,true);
 // A sculptural rather than photoreal effigy. Continuous cross-sections shape the
 // jaw, chin, cheeks, brow, temples and nose in one surface with recesses for eyes.
 let p=[],ix=[],colors=[];const G=(x,m,scale)=>Math.exp(-(((x-m)/scale)**2));
 const profile=[[4.2,1.9,3.33],[6.4,4.31,5.63],[8,5.57,6.45],[10,6.78,6.89],[13.8,7.96,7.24],[16.65,8.18,7.05],[19.1,8.02,7.13],[22.6,7.73,6.77],[25.1,5.48,5.2],[26.5,2.3,2.83]];
 const prof=t=>{let i=profile.findIndex(u=>u[0]>t);if(i<1)i=profile.length-1;let a=profile[i-1],b=profile[i],k=(t-a[0])/(b[0]-a[0]);return [a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k]};
 function faceZ(x,y,sign=1){
  let [R,D]=prof(y),Z=-27.73+D*Math.sqrt(Math.max(0,1-(x*x)/(R*R)))*sign;
  let u=Math.abs(x);
  let nose=2.28*G(x,0,1.03)*G(y,14.17,3.68)+1.51*G(x,0,1.22)*G(y,13.05,.79)+1.04*G(u,1.11,.57)*G(y,12.87,.58);
  let orbit=-.77*G(u,3.01,1.84)*G(y,15.6,.86)+.81*G(u,3.18,2.56)*G(y,17.18,.74);
  let cheek=.67*G(u,4.07,1.98)*G(y,13.36,1.73)+.81*G(x,0,3.6)*G(y,10.92,1.5)+1.08*G(x,0,3.14)*G(y,8.46,1.04);
  return Z+(sign>0?nose+orbit+cheek:0)
 }
 const segments=112,rings=91;
 for(let j=0;j<=rings;j++){
  let y=4.2+(26.5-4.2)*j/rings,R=prof(y)[0];
  for(let i=0;i<segments;i++){
   let a=i*TAU/segments,x=R*s(a),z=faceZ(x,y,c(a)>=0?1:-1),k=p.length/3;
   p.push(x,y,z);
   let col=new T.Color(0xb6bec1).multiplyScalar((.9+.1*c(a)+.022*s(x*3.2+y*6.1)+.029*s(5*x-.6*y))*(1-.24*G(Math.abs(x),3.13,1.83)*G(y,15.62,.7)));
   colors.push(col.r,col.g,col.b);
   if(j>0){let next=i===segments-1?k-segments+1:k+1;ix.push(k-segments,next-segments,k,next-segments,next,k)}
  }
 }
 baked(p,ix,colors);
 const mask=(pts,dir,offset=0)=>pts.map(([x,y])=>[x*dir,y,faceZ(x,y)+offset]);
 for(let dir of [-1,1]){
  let eye=[[1.43,15.37],[2.43,15.74],[3.28,15.85],[4.15,15.78],[5.31,15.98]];
  curve(mask(eye,dir,.094),.163,0x263c4c,16,.063);
  curve(mask([[1.65,15.25],[2.69,15.27],[3.64,15.37],[4.82,15.72]],dir,.05),.11,0x61737d,14,.065);
  curve(mask([[1.15,15.86],[2.4,16.19],[3.4,16.38],[4.53,16.27],[5.7,16.46]],dir,.08),.113,0x657781,14,.057);
  for(let j=0;j<3;j++){
   let o=j*.195;
   curve(mask([[.6,16.82+o],[2.24,17.13+o],[4.43,17.55+o],[5.93,17.53+o],[7.14,18.44+o]],dir,.22),.247,j===2?0x324a61:0x172c42,16,.053)
  }
  oval(dir*1.03,12.6,faceZ(1.03,12.6)+.07,.37,.161,.1,0x31485a,[0,dir*.37,0]);
  for(let j=0;j<5;j++){
   let o=j*.145;
   curve(mask([[.08,11.63+o],[1.3,11.5+o],[2.93,11.09+o],[4.75,10.62+o],[5.99,10.93+o]],dir,.47),.227,pick([0x273f56,0x1e364c,0x3c5164]),16,.052)
  }
  curve(mask([[0,10.47],[.77,10.56],[1.41,10.46],[2.65,10.55]],dir,.23),.127,0x52616b,14,.063);
  curve(mask([[0,10.21],[1.11,10.28],[2.39,10.45]],dir,.056),.182,0x9fa9ad,12,.071);
  oval(dir*7.94,14.13,-27.02,1.42,2.88,1.29,0x939fa6);
  oval(dir*8.17,14.21,-25.99,.68,1.7,.43,0x506478);
  for(let j=0;j<5;j++)curve([[dir*(7.71+j*.23),20.49,-24.32-j*.46],[dir*(7.73+j*.43),16.83,-25.65-j*.52],[dir*(7.66+j*.5),11,-24.77-j*.4],[dir*(8.45+j*.62),6.2,-23.1-j*.5]],.36,pick(strata),13,.105);
 }
 for(let j=-11;j<=11;j++){
   let x=j*.395,y=9.46-.086*Math.abs(x),z=faceZ(x,y);
   curve([[x,y,z-.02],[x*1.19,7.44,-20.56-x*x*.098],[x*1.3,5.83,-21.42-x*x*.115],[x*1.02,3.18+Math.abs(x)*.78,-22.17-x*x*.099]],.271,pick([0x33495e,0x435a72,0x526679,0x30465c]),9,.156)
 }
 // Broad circlet, central sun medallion and two flared side panels.
 const points=(R,Y,dir=1)=>Array.from({length:49},(_,j)=>{let a=-pi*.55+j*pi*1.1/48;return [R*s(a),Y+1.8*(1-c(a)), -27.6+R*c(a)]});
 cyl(0,22.59,-27.88,8.6,8.29,3.2,0x424f5e,48);
 for(let [y,rad,col] of [[20.57,.56,0x535e66],[21.16,.35,oldGold],[21.93,.49,0x706651],[22.5,.27,warmGold]])curve(points(8.62,y),rad,col,58);
 for(let j=-12;j<=12;j++){let a=j*pi/29;oval(8.92*s(a),21.98+1.8*(1-c(a)),-27.6+8.92*c(a),.269,.269,.24,0xe5ac53)}
 for(let side of [-1,1]){
  for(let i=0;i<7;i++){
    let t=i/6;
    curve([[side*2.1,22+t*2,-21],[side*5.8,22.4+t*3.31,-22.15],[side*(10.5-t*1.4),23.34+t*3.13,-25.75],[side*(13.81-t*2.6),26.55+t*2.18,-26.63]],.55,i===6||i===0?warmGold:0x99794d,16,.23);
  }
  for(let i=0;i<5;i++){
   let x=side*(1.3+i*1.07);rod([x,21.16,-25],[x*1.28,30.29-.48*i,-26.9],.88,.13,i%2?0x847159:0xb09760)
  }
 }
 for(let [z,R,col] of [[-19.99,3.29,0x8b6f41],[-19.6,2.85,warmGold],[-19.21,2.36,0xb17a31],[-19.07,1.77,0xf4c56e],[-18.98,1.23,0xc39650],[-18.75,.68,0xffdc8a]])rod([0,23.8,z-.42],[0,23.8,z],R,R,col,36);
 for(let i=0;i<20;i++){let a=i*TAU/20;rod([1.35*c(a),23.8+1.35*s(a),-18.89],[2.22*c(a),23.8+2.22*s(a),-19.13],.15,.057,warmGold);oval(2.61*c(a),23.8+2.61*s(a),-19.36,.113,.11,.117,0xffde81)}


 // An inclined halfpipe with blue riding lanes and yellow dividers, not a usable layout.
 const P=q=>[-23.8+2.39*s(q*TAU*.91+.8),.78+19.9*(1-q)**1.49+1.38*s(q*TAU*2.1)*(1-q),-29.8+q*43.5];
 const posts=[];
 for(let lane of [-1,1]){
  let p=[],colors=[],index=[];
  const K=20,N=80;
  for(let i=0;i<=N;i++){
   let q=i/N,[X,Y,Z]=P(q),x=X+lane*1.38;
   for(let j=0;j<=K;j++){
    let a=(j/K-.5)*pi/1.14,k=p.length/3;
    p.push(x+1.379*s(a),Y+.94*(1-c(a)),Z);
    let shade=new T.Color((j===0||j===K)?0xffc434:j%5===0?0x13a6d9:0x058ed4).multiplyScalar(.9+.09*s(q*84));
    colors.push(shade.r,shade.g,shade.b);
    if(i&&j)index.push(k-K-2,k-1,k,k-K-2,k,k-K-1);
   }
   if(i%12===0){rod([x,Y-.19,Z],[x,-.69,Z],.164,.22,0x5a8590);rod([x-1.23,Y-.18,Z],[x+1.23,Y-.18,Z],.16,.16,0x1c5782)}
  }
  baked(p,index,colors);
 }
 for(let off of [-2.725,0,2.725]){
  let pts=Array.from({length:38},(_,j)=>{let [x,y,z]=P(j/37);return [x+off,y+.813,z]});
  curve(pts,.172,0xffc222,70);
 }
 const end=P(1);
 // Thick overhead tubes run along the side of the pool.
 for(let layer=0;layer<2;layer++){
  const path=new T.CatmullRomCurve3([[18+layer*3,14.8,-30],[24+layer*3,14.44,-24],[31+layer*3,12.18,-16],[26+layer*4,10.24,-10],[18+layer*4,8.2,-13],[21+layer*4,6.6,-18],[30+layer*3,4.79,-8.8],[30+layer*2.5,2.1,-.7],[24+layer*3.6,1.17,4]].map(a=>v(...a)));
  const pipe=new T.TubeGeometry(path,164,1.07,16,false);
  let obj=mesh(pipe,new T.MeshPhongMaterial({color:layer?0xf59421:0x0b9ad1,side:T.DoubleSide,shininess:36}));
  for(let i=0;i<26;i++){
   let q=i/25,u=path.getPointAt(q),n=path.getTangentAt(q),a=u.clone().addScaledVector(n,.083),b=u.clone().addScaledVector(n,-.083);
   rod(a.toArray(),b.toArray(),1.101,1.101,layer?0xf9c232:0x81d7de,16);
   if(i%4===0&&i>0&&i<24)rod([u.x,u.y-.8,u.z],[u.x,-.7,u.z],.139,.22,0x507079)
  }
  let tip=path.getPointAt(1),d=path.getTangentAt(1);rod(tip.clone().addScaledVector(d,.092).toArray(),tip.clone().addScaledVector(d,.101).toArray(),.98,.98,0x182f48,24);
 }
 // Recessed grotto mouths, and transparent moving sheets of spray broken by ledges.
 for(let side of [-1,1]){
  for(let j=0;j<3;j++){
   let x=side*(10.8+3.81*j);
   oval(x,1.42,-19.41,1.82,2.92,1.68,0x182d39);
   for(let k=0;k<9;k++){let a=k*pi/8;oval(x+2.15*c(a),1.45+2.97*s(a),-18.72,.72,.71,.81,pick(strata))}
  }
 }
 const fallMat=new T.ShaderMaterial({
  transparent:true,side:T.DoubleSide,uniforms,depthWrite:false,
  vertexShader:`varying vec2 a;uniform float clock;void main(){a=uv;vec3 p=position;p.z+=.037*sin(p.x*8.+p.y*.8+clock*5.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:`varying vec2 a;uniform float clock;void main(){float t=clock*3.5+9.*a.y;float m=.5+.3*sin(a.x*116.+1.1*sin(t+a.x*11.))+.21*sin(63.*a.x+2.*cos(t*1.65+a.x*14.));float rim=sin(3.14159*(.98*a.x+.01));float f=clamp(m+.15*cos(t*3.+sin(a.x*78.)),0.,1.);
   gl_FragColor=vec4(mix(vec3(.36,.74,.88),vec3(1.,1.,1.),f),(.38+.43*f)*smoothstep(.01,.26,rim));
   #include <colorspace_fragment>
  }`
 });
 let sprays=[],sprayGeometry=new T.BufferGeometry();
 function fall(x,y,z,w,d){
   const geo=new T.PlaneGeometry(w,y,27,26),pos=geo.attributes.position,uv=geo.attributes.uv;
   for(let i=0;i<pos.count;i++){
    let a=uv.getY(i),u=uv.getX(i)-.5;pos.setXYZ(i,x+w*u*(1.18-.18*a),y*a,z+d*Math.sqrt(1-a)+.066*c(63*u+a))
   }
   let flow=mesh(geo,fallMat);flow.renderOrder=2;
   for(let j=0;j<75;j++)sprays.push(x+r(-.61,.61)*w,r(0,1.6),z+d+r(-1,1.25));
 }
 for(let side of [-1,1]){
  fall(side*11.65,14.64,-25.1,3.81,9.83);fall(side*16.26,9.48,-24.2,4.36,9.4);
  fall(side*6.29,6.18,-20.73,3.1,3.76);
 }
 fall(end[0],.83,end[2],5.46,1.54);
 for(let x of [24,27.6])fall(x,1.26,4.12,1.86,1.94);
 sprayGeometry.setAttribute('position',new T.Float32BufferAttribute(sprays,3));
 scene.add(new T.Points(sprayGeometry,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
 vertexShader:`uniform float clock;varying float a;void main(){
   vec3 p=position;float t=fract(clock*(.65+.2*sin(p.x*86.))+p.y);a=(1.-t)*.83;p.y=.03+t*(.61+.52*sin(p.z*31.));p.z+=t*.88;
   vec4 q=modelViewMatrix*vec4(p,1.);gl_PointSize=clamp(110./(-q.z),1.8,13.);gl_Position=projectionMatrix*q;
 }`,fragmentShader:`varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.87,.99,1.,a*(1.-smoothstep(.07,.5,d)));}`})));
 const sea=mesh(new T.PlaneGeometry(78,61,180,111),new T.ShaderMaterial({uniforms,side:T.DoubleSide,
  vertexShader:`varying vec3 p;uniform float clock;
   void main(){p=vec3(position.x,0.,3.5-position.y);
   p.y=.095*sin(.97*p.z-clock*2.4+.17*sin(p.x))+.047*sin(.48*p.x-1.52*p.z+clock*1.69)+.028*sin(p.x*1.71+p.z*3.1-clock*2.6);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:`varying vec3 p;uniform float clock;
   void main(){vec2 uv=p.xz;float t=clock;
   float a=sin(2.73*uv.x+1.92*uv.y+.6*sin(1.79*uv.x+1.7*t)+t)+cos(2.95*uv.y-1.76*uv.x+.52*cos(uv.y*2.-t)+t);
   float b=sin(4.6*uv.x+uv.y+sin(2.*uv.y-t)+t*1.9)+cos(3.2*uv.y+3.7*uv.x-.48*sin(uv.y*4.4-uv.x)+t*.67);
   float glimmer=pow(max(.0,1.-abs(.42*(a+b))),19.);
   float foam=smoothstep(.096,.20,p.y+.028*a);
   vec3 col=mix(vec3(.004,.246,.44),vec3(.011,.697,.695),clamp(.49+.33*sin(.24*p.x+p.z*.22)+.14*a+.07*b,0.,1.));
   float dark=smoothstep(12.,25.,abs(p.x))*(1.-smoothstep(-6.,10.,p.z));
   col*=(1.-.48*dark);col+=.1*glimmer+.07*p.y;
   vec3 eye=normalize(cameraPosition-p);vec3 normal=normalize(vec3(-.058*b,1.,.12*a+.065*b));
   float fres=pow(1.-max(.08,dot(eye,normal)),4.);
   col=mix(col,vec3(.6,.89,.95),.65*fres);col+=.4*foam+vec3(.63,.91,1.)*pow(max(0.,dot(normal,normalize(eye+normalize(vec3(-.58,1.,-.85))))),94.);
   float bubble=smoothstep(.94,1.12,cos(p.z*.92-t*2.13+.2*sin(p.x))+.08*b+.11*a);
   col=mix(col,vec3(.91,1.,1.),.15*bubble);
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
  }`}));
 sea.frustumCulled=false;


 // Silhouettes along the rim: fan palms, fronds, low grass and perimeter paving.
 let F=[],leafIndices=[],C=[];
 function palm(x,y,z,h){
   let lean=r(-1.26,1.22),head=[x+lean,y+h,z+.24],a0=r(0,TAU);
   for(let m=0;m<9;m++){let a=m/9,b=(m+1)/9;rod([x+lean*a*a,y+h*a,z+.24*a],[x+lean*b*b,y+h*b,z+.24*b],h*(.028-.01*a),h*(.026-.01*b),pick([0x846740,0x9c7c54,0x755238]),8)}
   for(let j=0;j<11;j++){
    let a=a0+j*2.399,L=h*r(.34,.53),H=r(.15,.32)*h,M=r(.17,.44)*h;
    const dir=t=>[head[0]+s(a)*L*t,head[1]+H*(2*t-t*t)-M*t*t,head[2]+c(a)*L*t];
    const shade=new T.Color(pick([0x52864a,0x749436,0x477234,0x477757,0x357243]));
    for(let i=0;i<=14;i++){
      let t=i/14,W=.136*L*(.06+s(pi*t)**.56)*(i%2?.85:1),A=dir(t);
      for(let k=-1;k<=1;k++){
       let n=F.length/3;F.push(A[0]+k*W*c(a),A[1]-.39*W*Math.abs(k),A[2]-k*W*s(a));let color=shade.clone().multiplyScalar(1+.23*k+.06*i);C.push(color.r,color.g,color.b);
       if(i>0&&k>-1)leafIndices.push(n-4,n-3,n,n-4,n,n-1)
      }
    }
   }
 }
 for(let side of [-1,1]){
   box(side*45.5,-.33,2,13,.7,82,0xf2d39b);
   for(let i=0;i<7;i++)palm(side*r(38.44,41.7),.04,33-i*7.42,r(9,16));
  for(let i=0;i<14;i++)palm(side*r(12,54),-1,r(-45,-39),r(16.3,23.4));
   for(let i=0;i<22;i++){let z=31-i*2.4;oval(side*r(37,41),r(1.5,3),z,r(2,4),r(1.7,3.24),r(2.1,4.26),pick([0x357438,0x407749,0x6a933c]))}
   for(let i=0;i<6;i++)palm(side*(7.8+i*6.05),0,r(43,50),r(8.4,12.64));
 }
 baked(F,leafIndices,C);
 box(0,-.21,44,108,.52,20.3,0xe9cf9c);box(0,-.11,34.26,79,.54,.58,ivory);
 for(let j=-28;j<=28;j++)box(j*1.37,.072,44,.041,.03,18.59,0xb29678);
 for(let j=0;j<12;j++)box(0,.074,34.69+j*1.36,88,.035,.038,0xb69b74);
 for(let j=-6;j<=6;j++){let x=j*5.8;
  cyl(x,1.7,42.77,.061,.064,3.4,0x684052);cyl(x,3.05,42.77,.125,2.07,.82,j%2?0xeb982a:azure,12);
  for(let k=0;k<12;k++)rod([x,3.5,42.77],[x+2.09*s(k*pi/6),2.63,42.77+2.09*c(k*pi/6)],.022,.03,ivory);
  for(let dir of [-1,1]){box(x+dir*.75,.33,41.37,.74,.15,1.91,ivory);box(x+dir*.75,.78,42.51,.74,.15,1.07,j%2?0xd98348:azure,[-.91,0,0])}
 }
 // Small play structures by the edge, deliberately not placed as navigation landmarks.
 for(let i=0;i<3;i++){
  let x=26.5+i*3.37,z=19.23-i*3.22;
  cyl(x,1.04,z,.17,.23,2.19,[waterBlue,0xe95c39,0xffae1e][i]);
  cyl(x,2.29,z,.21,1.74,.65,[0xf4aa29,0x1967b6,0xdb4b34][i],20);
  cyl(x,2,z,1.734,1.734,.13,0xf5e28d,20);
  for(let j=0;j<13;j++){let a=j*TAU/13;rod([x+1.6*s(a),1.93,z+1.6*c(a)],[x+1.82*s(a),.1,z+1.82*c(a)],.019,.019,0xb8eeff)}
 }
 const floats=[];
 const hoop=new T.TorusGeometry(.51,.129,8,24);
 for(let i=0;i<25;i++){
  let x=r(-32,33),z=r(-10,27);if(Math.abs(x)<7||Math.abs(x)>18&&z<15)continue;
  let m=mesh(hoop,new T.MeshPhongMaterial({color:pick([0xf7c333,0xe45e21,0xf4ab20,0x076aa8]),shininess:31}));m.position.set(x,.135,z);m.rotation.x=pi*.5;
  floats.push([m,r(0,TAU)])
 }
 const base=new T.MeshLambertMaterial({color:0xffffff});
 for(const {g,arr} of buckets.values()){
  const m=new T.InstancedMesh(g,base,arr.length);arr.forEach(([mat,col],i)=>{m.setMatrixAt(i,mat);m.setColorAt(i,col)});scene.add(m)
 }
 const animate=t=>{uniforms.clock.value=t;for(let [m,a] of floats){let {x,z}=m.position;m.position.y=.131+.095*s(.97*z-t*2.4+.17*s(x))+.047*s(.48*x-1.52*z+t*1.69);m.rotation.x=pi/2-.106*c(z*.97-t*2.4);m.rotation.y=.036*s(t*1.7+a)}};
 const cue=(time,position,target,title,caption,cut=false)=>({time,position,target,title,caption,cut});
 const shots=[
  cue(0,[-8.74,20.6,39.53],[.2,8.42,-13.23],'Suối Tiên · Biển Tiên Đồng – Ngọc Nữ','Giữa khu du lịch văn hóa là một công viên nước lấy cảm hứng từ truyền thuyết Việt.'),
  cue(4.17,[.17,6.58,32.4],[1.92,7.14,-13.6],'Một bờ biển nhân tạo','Mặt nước được bao quanh bởi những dãy núi tạo hình.'),
  cue(8.1,[6.19,1.26,17.72],[.04,9.93,-22.13],'Từ mặt sóng nhìn lên','Phía trên là hình tượng Lạc Long Quân, gợi câu chuyện Lạc Long Quân và Âu Cơ.'),
  cue(12.5,[7.11,10.64,1.97],[-.16,16.27,-22.49],'Núi Lạc Long Quân','Vành mũ và gương mặt được tạo hình ngay trên vách núi nhân tạo.'),
  cue(16.1,[-4.13,16.6,-1.49],[-2.86,17.32,-22.71],'Giữa hai dải thác','Từ trên cao, nước đổ thành những vệt trắng giữa các khối đá.'),
  cue(19.93,[-11.53,5.82,-7.26],[-13.68,5.14,-20.94],'Bụi nước','Dòng thác vỡ thành từng hạt khi chạm mặt hồ.'),
  cue(20.32,[-32.27,15.18,19.97],[-23.91,7.36,-9.38],'Đường trượt đôi','Twin Race là một trong những trò chơi ở Biển Tiên Đồng – Ngọc Nữ.',true),
  cue(24.66,[-24.2,5.01,21.26],[-23.77,6.65,1.22],'Hai làn song song','Các đường trượt cùng hạ thấp dần khi đến gần mặt nước.'),
  cue(28.84,[-9.76,2.15,20.78],[.72,6.14,-15.24],'Khu tạo sóng','Từng đợt sóng nhân tạo lan qua hồ, giữa các cụm trò chơi nước.'),
  cue(33.27,[15.9,5.09,20.11],[23.66,5.57,-5.85],'Những đường cong','Bên cạnh đường đua đôi còn có các đường trượt uốn lượn.'),
  cue(38.5,[20.22,21.6,38.93],[-1.67,7.32,-10.68],'Nhìn lại từ trên cao','Đây là một góc Suối Tiên. Các trò chơi và khu vực khác nằm ngoài cảnh dựng.')
 ];
 return {id:'suoitien',title:'Suối Tiên',subtitle:'Biển Tiên Đồng – Ngọc Nữ · Công viên nước',scene,shots,animate,exposure:1.02,
  source:[
   {title:'Suối Tiên · Truyền thuyết, mặt nước và hệ thống hang động',url:'https://suoitien.vn/bien-tien-dong-suoi-tien-tai-xuat-cuc-chat-voi-duong-truot-dua-than-toc'},
   {title:'Suối Tiên · Khu tạo sóng và các đường trượt',url:'https://suoitien.vn/thong-bao-thang-11-bien-tien-dong-ngoc-nu-tro-lai-cuc-an-tuong'},
   {title:'Suối Tiên · Ảnh đường đua đôi',url:'https://suoitien.vn/kham-pha-duong-truot-dua-than-toc-cong-trinh-moi-day-thu-thach-tai-suoi-tien'},
   {title:'VietNamNet · Ảnh toàn cảnh núi và hồ',url:'https://vietnamnet.vn/en/suoi-tien-theme-park-where-fun-folklore-and-fantasy-collide-2373402.html'},
   {title:'Cổng du lịch TP.HCM · Khu du lịch văn hóa Suối Tiên',url:'https://hello.hochiminhcity.gov.vn/vi/discover/khu-du-lich-van-hoa-suoi-tien'}
  ],
  note:'Minh họa riêng khu Biển Tiên Đồng – Ngọc Nữ, không phải sơ đồ toàn Suối Tiên. Hình tượng núi, màu sắc, vị trí và độ dài đường trượt được giản lược từ ảnh ở các thời điểm khác nhau. Góc bay không phải lối đi của khách.',
  spots:[0,2,7].map(i=>{let {title,caption,position,target}=shots[i];return{title,caption,position,target}}),
  spawn:{position:[.12,1.69,36.78],target:[.13,11.52,-19.4]},
  bounds:{min:[-31,-9],max:[31,40]},
  allow(x,z,y){return Math.abs(x)<31&&z>34.78&&z<40.08||z<=34.78&&z> -9&&Math.abs(x)<16.8||x>-31&&x<-16.8&&z<=34.78&&z>16.92}
 };
}

