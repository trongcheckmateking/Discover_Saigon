// 141 Nguyễn Huệ. Facade and fifth-floor garden studies after Rex public photographs.
// This is original mesh work, not a terrestrial scan. No photos or hotel assets embedded.
export function build({T}){
 const scene=new T.Scene(), PI=Math.PI,cos=Math.cos,sin=Math.sin, C=c=>new T.Color(c);
 const tick={value:0},V=p=>new T.Vector3(...p);
 const H=21, F=2*PI, A=Math.SQRT1_2, corner=4.61;
 let seed=141521;function rand(a=0,b=1){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a+(b-a)*seed/4294967296}
 const pick=a=>a[Math.floor(rand(0,a.length))];
 scene.fog=new T.FogExp2(0x394664,.0058);scene.background=C('#243f70');
 scene.add(new T.HemisphereLight(0xc7d8ff,0xce9576,1.23));
 const sun=new T.DirectionalLight(0xffd2a8,1.20);sun.position.set(-12,14,6);scene.add(sun);
 const moon=new T.DirectionalLight(0x8db2fc,.83);moon.position.set(15,14,-18);scene.add(moon);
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
  vec3 col=mix(vec3(.164,.116,.189),vec3(.018,.047,.149),smoothstep(-.02,.20,y));
  col=mix(col,vec3(.002,.007,.032),smoothstep(.03,.59,y));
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
 const shade=new T.MeshBasicMaterial({transparent:true,map:halo,depthWrite:false,color:0x050714,opacity:.82});
 function shadow(p,w,d){part(pads,shade,p,[w,d,1],0xffffff,[-PI/2,0,0])}
 const ivory=0xf5dbb3,cream=0xeed5af,warm=0xffedca,stone=0xcdb79b,bronze=0x503a28,steel=0x434954;
 const roundBar=new T.CylinderGeometry(1,1,1,24),sphere=new T.SphereGeometry(1,18,11);
 const post=(p,r,h,c,m=matte)=>part(roundBar,m,p,[r,h,r],c);
 const paint=new T.MeshPhongMaterial({color:0xffffff,specular:0xc6b285,shininess:34});
 const ivoryLit=new T.MeshStandardMaterial({color:0xffefd2,emissive:0xf9c675,emissiveIntensity:.57,roughness:.78});
 const incandescent=new T.MeshBasicMaterial({color:0xfff2c3,toneMapped:false});
 function textFace(s,p,w,h,color,flip=false,sans=false,shadow=0){
   let t=make(1536,256,(ctx,W,H)=>{
    ctx.font=(sans?'bold 172px sans-serif':'bold 181px Georgia, serif');
    ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillStyle=color;
    if(shadow){ctx.shadowBlur=shadow;ctx.shadowColor='#ffd284'}
    ctx.save();ctx.translate(W/2,H/2+13);ctx.scale(1455/ctx.measureText(s).width,1);ctx.fillText(s,0,0);ctx.restore()
   });
   const obj=draw(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.055,depthWrite:false,toneMapped:false}));
   obj.position.set(...p);if(flip)obj.rotation.y=PI;obj.renderOrder=3;
 }
 function prism(points,top,bottom,c,material){
   const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
   const geo=new T.ExtrudeGeometry(shape,{depth:top-bottom,bevelEnabled:false});
   const o=draw(geo,material||new T.MeshLambertMaterial({color:c}));
   o.rotation.x=-PI/2;o.position.y=bottom;return o;
 }
 const floorTex=make(512,512,(ctx,w,h)=>{
  ctx.fillStyle='#7e7160';ctx.fillRect(0,0,w,h);
  for(let k=0;k<16;k++){
   const u=k%4,v=Math.floor(k/4);
   const b=rand(119,156)|0;
   ctx.fillStyle='rgb('+(b+6)+','+(b+4)+','+(b-4)+')';ctx.fillRect(128*u+1,128*v+1,126,126);
  }
 });
 const paved=new T.MeshPhongMaterial({map:floorTex,shininess:24,color:0xcac3b8,specular:0x353547});
 floorTex.repeat.set(13,13);
 const half=32.62;
 function plot(corner,d=0){
  return [[-corner,d],[corner,d],[half+d,-half+corner+d],[half+d,-46],[-half-d,-46],[-half-d,-half+corner+d]]
 }
 box([0,-.28,0],[550,.45,550],0x343546);
 prism(plot(corner+1.76,3.17),.09,-.06,0x9e9787);
 prism(plot(corner-.24,-.29),H-.075,.07,0xac9784);
 const mosaic=make(512,512,(ctx,w,h)=>{
   ctx.fillStyle='#c5b39e';ctx.fillRect(0,0,w,h);
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    let x=128*i,y=128*j;
    ctx.fillStyle='#9b7c5c';ctx.fillRect(x+.5,y+.5,127,127);
    ctx.fillStyle='#af906f';ctx.fillRect(x+2,y+2,124,124);
    const t=rand(.54,1);
    for(let k=0;k<430;k++){
      let a=rand(0,128),b=rand(0,128),rr=Math.min(a,b,128-a,128-b);
      ctx.fillStyle=pick(['#806c57','#85725a','#ad9b79','#d2b791','#b59e80','#dcc9ae']);
      ctx.beginPath();ctx.ellipse(x+a,y+b,Math.min(rr,rand(2,7)),Math.min(rr,rand(1.6,4)),rand(0,3),0,F);ctx.fill();
    }
   }
 });
 // Regular XY world mapping permits scale continuity across the chamfered corner.
 const deck=prism(plot(corner,0),H,H-.38,0xffffff,new T.MeshPhongMaterial({map:mosaic,specular:0x555153,shininess:22}));
 const attr=deck.geometry.attributes;for(let k=0;k<attr.uv.count;k++)attr.uv.setXY(k,attr.position.getX(k)*.27,attr.position.getY(k)*.27);
 const side=(s,t,y,out=0)=>[s*(corner+(t+out)*A),y,(-t+out)*A];
 const glassPalette=[0x444458,0x2c3a48,0x404e61,0x576277,0xbda17e,0x354450,0x425060];
 // The light-coloured corner is clipped back from Lê Lợi and Nguyễn Huệ.
 box([0,10.53,-.406],[9.27,20.93,.79],ivory);
 box([0,2.57,.036],[8.80,4.92,.10],0xe2d3c3);
 box([0,2.24,.11],[3.36,4.14,.12],0x383a43);
 box([0,1.93,.185],[3.04,3.41,.042],0xc6a381,0,lit);
 // Small unbranded shop display behind the glazing at the clipped corner.
 for (let j=0;j<3;j++){
   const x=(j-1)*.87;
   box([x,.48,.217],[.77,.384,.07],0x654639);
   box([x,.68,.225],[.79,.04,.074],0xf3cf9d,0,lit);
   for(let sign of [-1,1])rod([x+sign*.125,.711,.264],[x+sign*.078,1.59,.271],.051,0x4f413c);
   orb([x,1.868,.264],[.226,.384,.056],[0x364055,0xf4d8b3,0x443130][j]);
   orb([x,2.388,.266],[.123,.165,.058],0x765744);
   rod([x,2.109,.26],[x,2.291,.26],.052,0x93644c);
   for(let sign of [-1,1])rod([x+sign*.173,2.082,.258],[x+sign*.286,1.55,.249],.04,0x544035);
   gleam([x,3.489,.26],.846,.925,0xffcf88);
 }
 for(let x of [-1.36,1.36])box([x,1.944,.29],[.036,3.406,.045],0xf7d6b4,0,lit);
 box([0,3.53,.262],[2.72,.054,.053],0xffefcb,0,lit);
 for(const x of [-3,-1.69,1.69,3])box([x,2.5,.116],[.026,4.71,.023],0xbebcaa);
 for(const y of [1.4,3.75])box([0,y,.137],[8.76,.022,.037],0x9a9998);
 const rib=(p,w,h,d,c=cream,m=matte)=>box(p,[w,h,d],c,0,m);
 const storeys=[6.92,10.6,15.1,18.61];
 for(let i=0;i<4;i++){
   const y=storeys[i],h=i===1?2.08:2.46;
   box([0,y,.047],[4.52,h,.101],0x655f5a);
   for(let j=0;j<4;j++){
     const x=(j-1.5)*1.07;
     box([x,y,.108],[.985,h-.24,.046],pick(glassPalette),0,lit);
     for(const v of [-1,1])rib([x+v*.512,y,.16],.053,h-.1,.08,0xd0c3ae);
     rib([x,y+.04,.179],1.06,.052,.059);
   }
   rib([0,y-h/2+.03,.23],4.87,.14,.35);
   for(let j=-12;j<=12;j++)rib([j*.176,y-h/2+.536,.362],.024,1,.028,0xbdb5ae);
   rib([0,y-h/2+.97,.38],4.36,.064,.062,0xb9b0a2);
   for(const s of [-1,1])for(let dy of [-.27,.28])orb([s*3.41,y+dy,.105],[.089,.143,.072],0x957a47);
 }
 for(let i=-1;i<=1;i++)rib([i*1.073,12.96,.33],.088,15.91,.36,0xfaf3de);
 for(const s of [-1,1]){
   box([s*3.4,12.92,.021],[2.13,15.5,.075],0xfff4d8,0,ivoryLit);
   box([s*4.58,13.08,.028],[.19,16,.26],0xfff0cc);
 }
 const B=4.4;
 for(const s of [-1,1]){
  const ang=s*PI/4;
  const bb=(t,y,out,w,h,d,c,m=matte)=>box(side(s,t,y,out),[w,h,d],c,ang,m);
  for(let j=0;j<9;j++){
   const t=(j+.5)*B;
   bb(t,2.38,-.11,B-.15,4.36,.30,0x584c43);
   bb(t,2.14,.046,3.45,3.87,.063,pick([0x886a52,0xe7ccb2,0xb7a481,0x66564e,0xb8aca0]),lit);
   for(const u of [-1,1])bb(t+u*1.77,2.24,.109,.112,4.21,.19,0xb3a78b);
   bb(t,2.24,.11,.084,4.15,.063,bronze);
   bb(t,4.50,.016,3.62,.55,.098,0x645646);
   bb(t,4.30,.119,3.52,.031,.033,warm,lit);
   bb(t,5.11,1.03,B,.125,2.38,0x5e797c);
   bb(t,5.045,2.19,B,.123,.083,0xcab698);
   for(let k of [-1,0,1])bb(t+k*1.44,5.10,.99,.051,.18,2.38,0x5a5047);
   bb(t,13,-.22,B,15.74,.30,0xb29e8d);
   for(let f=0;f<4;f++){
     const y=storeys[f],h=f===1?1.97:2.36;
     if(f===1&&j>=3&&j<=6){bb(t,y,.19,3.62,2.73,.66,0xd2bda3);continue}
     bb(t,y,-.041,3.65,h+.12,.13,0x756d66);
     const color=pick(glassPalette);
     for(const q of [-1,0,1]){
       bb(t+q*1.11,y,.055,1.016,h,.063,color,lit);
       bb(t+q*1.11+.515,y,.118,.055,h+.15,.073,ivory);
     }
     bb(t,y+.26,.081,3.39,.057,.067,0xc6b6a9);
     bb(t,y-h/2-.09,.407,3.86,.21,1.04,0xe2cdad);
     bb(t,y-h/2+.83,.844,3.67,.068,.059,0xc7bdac);
     for(let v=-8;v<=8;v++)bb(t+v*.212,y-h/2+.42,.853,.026,.89,.033,0xb9b09d);
   }
   bb(t-B/2,13.19,.762,.68,15.62,.93,cream);
   bb(t-B/2,13.19,1.246,.52,15.57,.048,warm,ivoryLit);
   bb(t-B/2,20.96,.75,.83,.24,1.12,0xf2d7a9);
   bb(t-B/2,5.36,1.21,.57,.10,.22,0xffedb2,lit);
   gleam(side(s,t-B/2,5.44,1.33),1.78,3.3,0xffc381);
   bb(t,21,.33,B,.25,1.02,ivory);
   bb(t,20.91,.934,B,.055,.06,warm,lit);
   bb(t-B/2,2.46,.21,.612,4.84,.74,ivory);
   bb(t-B/2,2.05,.635,.20,1.27,.13,0xffd885,lit);
   gleam(side(s,t-B/2,2.04,.78),.59,1.48,0xffbd73);
   bb(t,21.98,-.15,B,.073,.078,0x27262e);
   for(let k=0;k<19;k++)bb(t-B/2+k*B/19,21.52,-.15,.035,1.02,.035,0x383741);
   if(j>0&&j<7){
     const u=side(s,t,21.03,-.67);post([u[0],21.34,u[2]],.33,.65,0x554942);
     orb([u[0],22.06,u[2]],[.58,.61,.60],0x396349);
     for(let i=0;i<12;i++)part(tuft,matte,[u[0]+rand(-.49,.49),22.08+rand(-.51,.55),u[2]+rand(-.45,.44)],[.34,.27,.35],pick([0x397040,0x477f42,0x739542]),rand(0,4))
   }
  }
 }
 box([0,5.08,1.02],[9.99,.14,2.26],0x667578);box([0,5.02,2.16],[10.01,.123,.092],0xbad1d0);
 box([0,H+.667,0],[9.31,1.59,.67],ivory,0,ivoryLit);
 box([0,H+1.49,.055],[9.56,.105,.77],warm);
 box([0,H-.111,.055],[9.56,.114,.79],warm);
 // Standard lettering, not a copied logo image.
 textFace('REX HOTEL',[0,H+.72,.378],9.08,1.66,'#48331b');
 // Arched glass canopy on the Lê Lợi side visible in Rex facade photographs.
 const canopy=new T.MeshPhongMaterial({color:0x8cb3bd,transparent:true,opacity:.68,specular:0xb8d8e5,side:T.DoubleSide,depthWrite:false});
 for(const off of [2.6,4.72]){
  const pos=t=>side(-1,9+10*t,3.36-.013*(t*10-4.6)**2-1.05*t*t,off);
  for(let i=0;i<16;i++){
   const a=pos(i/16),b=pos((i+1)/16);
   rod(a,b,.083,0xa7bbb8);
   if(i%3===0)rod([a[0],.64,a[2]],a,.044,0x8fa6a1);
   box([a[0],(a[1]+.57)/2,a[2]],[.66,a[1]-.57,.051],0x9eafb7,-PI/4,canopy);
   if(off>4)box(side(-1,9+10*i/16,a[1]-.056,3.66),[.668,.088,2.14],0x96adb1,-PI/4,canopy);
  }
  box(side(-1,14,.373,off),[10.31,.62,.15],0xa69a85,-PI/4);
 }
 // Garden stage sits just behind the corner sign. Inverted viewpoints
 // let the viewer see the same crown from the pavement and the terrace.
 const gp=(x,y,z)=>[x,H+y,z];
 const rb=(x,y,z,w,h,d,c,a=0,m=matte)=>box(gp(x,y,z),[w,h,d],c,a,m);
 const disc=(x,y,z,r,h,c,m=matte)=>post(gp(x,y,z),r,h,c,m);
 const brass=0xba8746;
 const prismGold=new T.MeshStandardMaterial({color:0xeac378,metalness:.26,emissive:0xffcd68,emissiveIntensity:.31,roughness:.38});
 const lampBlue=0xa1dfff;
 const plant=(x,z,y,S,mode=0)=>{
   const p=(a,b,c)=>[x+a*S,y+b*S,z+c*S];
   const pot=mode===0?0xf0e7cf:0xe1c9aa;
   part(rods,matte,p(0,.184,0),[.274*S,.37*S,.274*S],pot);
   part(rods,matte,p(0,.32,0),[.308*S,.07*S,.308*S],pot);
   const stem=mode?.80:.37;
   if(mode)rod(p(0,.32,0),p(0,1.36,0),.034*S,0x573524);
   for(let k=0;k<(mode?26:13);k++){
    const a=2.4*k,b=rand(.14,.30)*(mode?1.38:1);
    part(tuft,matte,p(b*cos(a),stem+rand(.045,mode?.66:.28),b*sin(a)),[.196*S,.207*S,.203*S],pick([0x35532c,0x4d7731,0x729440,0x759849]),[a,.53*a,.7]);
   }
   shadow([x,y+.009,z],1.41*S,1.41*S)
 };
 rb(0,.203,-3.31,7.84,.394,4.11,0xd7c7ad);
 rb(0,.413,-3.31,7.94,.055,4.15,0x34343e,0,paint);
 for(let j=0;j<3;j++)rb(0,.061+j*.133,-6.104+j*.31,2.23,.137,.33,0xc5c7cb);
 for(let i=-7;i<=7;i++)if(Math.abs(i)>2)plant(i*.52,-5.66,H+.04,.74);
 for(let x of [-1,1]){
  rb(x*2.65,.346,-5.413,2.52,.031,.06,lampBlue,0,lit);
  rb(x*3.24,.622,-4.779,.54,.428,.56,0x151820,0);
  gleam(gp(x*2.4,.471,-4.96),2.83,3.31,0x656db2,true);
 }
 const cz=-1.09;
 rb(0,1.05,cz,5.92,2.11,.56,ivory);
 rb(0,1.39,cz-.324,3.27,.90,.073,0x954d18);
 textFace('REX',gp(0,1.44,cz-.38),2.91,1.25,'#ffedb4',true,false,7);
 for(let i=-2;i<=2;i++){
   const x=i*.36;
   const shape=new T.Shape();
   for(let j=0;j<10;j++){
    let a=PI/2+PI*.2*j,r=j%2?.047:.112;
    j?shape.lineTo(cos(a)*r,sin(a)*r):shape.moveTo(cos(a)*r,sin(a)*r);
   }
   const star=draw(new T.ShapeGeometry(shape),new T.MeshBasicMaterial({color:0xffcd60,side:T.DoubleSide}));star.position.set(x,H+1.969,cz-.312);
 }
 const ring=new T.TorusGeometry(1,.039,7,52),gold=0xe8bb70;
 function crownRing(y,r){part(ring,lit,gp(0,y,cz),[r,r,r],0xffdf9d,[PI/2,0,0])}
 disc(0,2.165,cz,1.08,.265,0xffffff,prismGold);
 part(sphere,prismGold,gp(0,2.823,cz),[1.32,.754,1.32],0xffdcad);
 for(let [y,r] of [[2.09,1.12],[2.31,1.14],[2.49,1.39],[2.575,1.42],[3.547,.356]])crownRing(y,r);
 const arc=(points,r,c,m=matte,steps=8)=>{
  const line=new T.CatmullRomCurve3(points.map(V));let prev=points[0];
  for(let i=1;i<=steps;i++){let b=line.getPoint(i/steps).toArray();rod(prev,b,r,c,m);prev=b}
 };
 for(let i=0;i<12;i++){
  const a=i*F/12,p=(r,y,o=0)=>gp(r*cos(a+o),y,cz+r*sin(a+o));
  arc([p(1.22,2.45),p(1.359,2.85),p(1.17,3.22),p(.62,3.501),p(.076,3.693)],.028,0xffefcf,lit,9);
  arc([p(1.10,2.26),p(1.345,2.541,.117),p(1.43,2.64,.262),p(1.345,2.54,.405),p(1.10,2.26,.5236)],.033,0xffe8af,lit,8);
  orb(p(1.35,2.914,.2618),[.087,.147,.085],0xa66f46,paint);
  part(boxes,paint,p(1.077,2.172,.2618),[.14,.14,.14],0x8f7759,[.71,a,.06]);
 }
 disc(0,3.76,cz,.13,.308,0xffedaf,lit);
 for(let s of [-1,1])arc([gp(0,3.83,cz),gp(s*.155,4.00,cz),gp(s*.272,3.982,cz)],.042,warm,lit,6);
 orb(gp(0,4.02,cz),[.094,.253,.078],0xfff0c8,lit);
 gleam(gp(0,3.79,cz),2,2,0xffdf86);
 // Original stylised grey elephant sculptures, facing inwards at either side of the stage.
 function elephant(s){
  const skin=0x9499ae,tint=0x82889c;
  const P=(a,y,b)=>gp(s*(4.268-a),y,b-3.30),o=(x,y,z,w,h,d,c=skin)=>orb(P(x,y,z),[w,h,d],c);
  disc(s*4.33,.174,-3.31,.851,.33,0x70654f);
  disc(s*4.33,.375,-3.31,.845,.082,0x536b36);
  part(sphere,matte,P(-.051,1.252,0),[.588,.782,.53],skin,[.055,.024,-s*.36]);
  o(.27,1.927,-.012,.432,.488,.431);
  o(.19,2.12,0,.36,.33,.38);
  for(let a of [-1,1]){
    o(.128,1.935,.424*a,.38,.42,.113,tint);
    o(.121,1.966,.48*a,.298,.332,.083,skin);
    o(.611,2.043,.24*a,.035,.038,.032,0x2e354b);
    rod(P(-.14,.95,.239*a),P(-.298,.508,.28*a),.179,skin);
    o(-.298,.471,.282*a,.226,.127,.193,tint);
    rod(P(.139,1.49,.255*a),P(.61,1.141,.335*a),.16,skin);
    o(.61,1.134,.335*a,.172,.144,.171,tint);
    const v=[P(.57,1.74,.175*a),P(.79,1.675,.213*a),P(1.024,1.73,.257*a),P(1.144,1.83,.287*a)];
    for(let k=0;k<3;k++)rod(v[k],v[k+1],.053-k*.018,0xffefd5);
   }
   const path=[P(.554,1.926,0),P(.828,1.843,-.066),P(1.117,1.931,-.083),P(1.235,2.123,-.12),P(1.161,2.314,-.11),P(1.298,2.414,-.083)];
   const curve=new T.CatmullRomCurve3(path.map(V));
   let prev=path[0];for(let i=1;i<=15;i++){
     const next=curve.getPoint(i/15).toArray(),r=.162-i*.0068;
     rod(prev,next,r,skin);orb(next,[r,r,r],skin);prev=next
   }
   arc([P(-.54,1.24,0),P(-.758,.937,.05),P(-.965,.834,.08)],.027,tint,matte,5)
 }
 elephant(-1);elephant(1);
 for(const x of [-1.76,1.81]){
   disc(x,.478,-3.96,.224,.063,0x343131);
   rod(gp(x,.49,-3.96),gp(x,1.746,-3.96),.019,0x292835);
   rod(gp(x,1.739,-3.96),gp(x+.207,1.917,-3.96),.019,0x37373f);
   orb(gp(x+.215,1.926,-3.96),[.052,.052,.057],0x23232f);
 }
 for(let s of [-1,1])rod(gp(-2.087+.26*s,.463,-2.947),gp(-2.087-.32*s,1.27,-2.956),.028,0x322e2a);
 rb(-2.087,1.327,-2.94,1.45,.136,.466,0x171724);
 for(let k=0;k<35;k++){
  rb(-2.087+(k-17)*.038,1.4,-3.038,.033,.01,.209,0xe7e6de);
  if(k%7!==0&&k%7!==3)rb(-2.087+(k-17)*.038-.018,1.417,-2.983,.018,.035,.13,0x252736)
 }
 // Outdoor dining: tight basket weave, dark slatted tables, white bud vases and green floor insets.
 const cane=make(256,256,(c,w,h)=>{
   c.fillStyle='#201c1b';c.fillRect(0,0,w,h);
   for(let i=0;i<30;i++)for(let j=0;j<22;j++){
    let x=8.56*i+(j%2)*4.25,y=11.64*j;
    c.fillStyle=pick(['#453732','#563f38','#504339','#574c40']);c.fillRect(x,y,7.7,10);
    c.fillStyle='#7b6253';c.fillRect(x,y,7.6,2);
    c.fillStyle='#392a21';c.fillRect(x,y+6,7.6,2)
   }
 });
 const weave=new T.MeshPhongMaterial({map:cane,specular:0x473425,shininess:22});
 const gloss=new T.MeshPhongMaterial({color:0xffffff,specular:0xdac6a4,shininess:22});
 const grass=make(256,256,(c,w,h)=>{
   c.fillStyle='#334930';c.fillRect(0,0,w,h);
   for(let i=0;i<3700;i++){c.strokeStyle=pick(['#66843b','#677741','#374718','#4c5d34','#374528','#506b43']);
      let x=rand(0,w),y=rand(0,h);c.beginPath();c.moveTo(x,y);c.lineTo(x+rand(-6,6),y+rand(-6,6));c.stroke()}
 });
 const turf=new T.MeshLambertMaterial({map:grass});
 const tables=[];
 function dining(x,z,outside=true){
   tables.push([x,z]);
   shadow(gp(x,.039,z),2.97,2.46);
   if(outside)rb(x,.011,z,2.28,.021,2.22,0xa9b786,0,turf);
   const oak=outside?0x38261c:0x75472a;
   for(const a of [-1,1])for(const b of [-1,1])rb(x+a*.394,.373,z+b*.395,.071,.711,.071,oak);
   for(let k=-3;k<=3;k++)rb(x,.764,z+k*.136,.984,.086,.131,oak,0,gloss);
   const flower=[x-.188,z+.09];
   const fx=flower[0],fz=flower[1];
   orb(gp(fx,.90,fz),[.099,.091,.099],0xf6e7d0,gloss);
   disc(fx,.963,fz,.069,.034,0x284f42);
   for(let k=0;k<7;k++){
     const p=gp(fx+cos(2.4*k)*.072,1+rand(.05,.16),fz+sin(2.4*k)*.074);
     rod(gp(fx,.918,fz),p,.0052,0x4c7142);
     orb(p,[.034,.025,.034],pick([0xffb536,0xc24938,0xdf9b35,0xffcf8d]))
   }
   rb(x+.282,.96,z-.16,.186,.289,.035,brass,.28);
   rb(x+.291,.966,z-.139,.152,.25,.014,0xddd19f,.28);
   rb(x+.284,.829,z-.162,.243,.039,.14,brass,.28);
   for(let i=0;i<4;i++){
    const a=i*PI/2,q=(u,y,v)=>gp(x+u*cos(a)+(.85+v)*sin(a),y,z-u*sin(a)+(.85+v)*cos(a));
    for(const u of [-1,1])for(const v of [-1,1])box(q(u*.212,.26,v*.21),[.036,.469,.032],oak,a);
    box(q(0,.492,0),[.493,.115,.493],outside?0xb7a599:0x8a6744,a);
    box(q(0,.779,.242),[.508,.556,.051],outside?0xefddcc:oak,a,outside?weave:gloss);
    for(const k of [-1,1]){
      rod(q(.245*k,.472,-.15),q(.245*k,.675,-.183),.023,oak);
      rod(q(.245*k,.675,-.183),q(.245*k,.704,.208),.022,0xb58553)
    }
   }
 }
 for(const s of [-1,1]){
  for(const x of [4.17,7.52])for(const z of [-8.06,-11.60])dining(s*x,z);
  for(const x of [10.65,13.96])dining(s*x,-12.08);
  if(s<0)for(const x of [5.4,9.15,12.88])dining(-x,-18.73,false);
  for(const t of [7,11.6,16.5,20.9]){let q=side(s,t,H,-1.24);plant(q[0],q[2],H+.04,1.01,1)}
 }
 // Bar under the colonnade. Motifs and colours follow the hotel photography;
 // seating and stock are representative, no claim to the current menu.
 const blueTile=make(384,128,(c,w,h)=>{
   c.fillStyle='#86a2af';c.fillRect(0,0,w,h);
   for(let i=0;i<40;i++)for(let j=0;j<12;j++){
     c.fillStyle=pick(['#04649b','#164475','#172d6c','#123e71','#225278','#25497f','#204c89']);c.fillRect(i*9.6+.5,j*10.66+.4,8.9,9.91)
   }
 });
 const blueMosaic=new T.MeshPhongMaterial({map:blueTile,color:0xced7fa,emissive:0x153667,specular:0x52ccff,shininess:51});
 const indoors=make(512,512,(c,w,h)=>{
   c.fillStyle='#957455';c.fillRect(0,0,w,h);
   for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    const x=i*64,y=j*64;
    c.fillStyle='#855a33';c.fillRect(x+1,y+1,62,62);c.fillStyle='#d8ba8f';
    for(let k=0;k<4;k++){c.beginPath();c.arc(x+32+cos(k*PI*.5)*8,y+32+sin(k*PI*.5)*8,7,0,F);c.fill()}
   }
 });indoors.repeat.set(9,2);
 rb(0,.027,-19.31,32,.041,9.67,0xffffff,0,new T.MeshPhongMaterial({map:indoors,specular:0xffdfb5,shininess:22}));
 rb(0,2.04,-23.79,35,4.1,.82,0xf6dfb3);rb(0,2.18,-32.5,28,4.39,17.33,0xcebfae);
 rb(0,3.92,-19.34,34,.46,10.44,0x846743);
 rb(0,4.28,-14.19,34.2,.71,.39,ivory);
 for(let y of [3.97,4.589])rb(0,y,-13.973,34.2,.052,.08,0xffefc8,0,lit);
 const archShape=new T.Shape();
 archShape.moveTo(-2.5,3.97);archShape.lineTo(2.5,3.97);archShape.lineTo(2.5,2.565);
 archShape.quadraticCurveTo(0,4.18,-2.5,2.565);archShape.closePath();
 const archGeo=new T.ExtrudeGeometry(archShape,{depth:.36,bevelEnabled:false});
 for(let i=-3;i<=3;i++){
   const x=i*5;
   if(i!==3)part(archGeo,matte,gp(x+2.5,0,-14.835),[1,1,1],ivory);
   for(const z of [-14.61,-22.44]){
    disc(x,1.55,z,.18,2.68,0xe5c28d);
    rb(x,.416,z,.592,.831,.592,ivory);
    for(const [y,r,h] of [[.155,.361,.095],[.838,.32,.119],[.973,.255,.123],[2.54,.217,.091],[2.633,.269,.093],[2.74,.321,.105]])
      disc(x,y,z,r,h,ivory);
    rb(x,2.836,z,.67,.146,.67,cream);
   }
   if(i!==3){
    const cx=x+2.5,cz=-16.3;
    rod(gp(cx,3.801,cz),gp(cx,2.83,cz),.013,bronze);
    disc(cx,2.67,cz,.165,.383,0xffe6ae,lit);
    for(const y of [2.467,2.868])disc(cx,y,cz,.183,.024,bronze);
    for(const u of [-1,1])for(const v of [-1,1])rb(cx+.113*u,2.664,cz+.113*v,.019,.394,.019,bronze);
    gleam(gp(cx,2.68,cz),1.14,1.23,0xffdf8c);
    gleam(gp(cx,.064,cz),5,4.5,0xa57843,true);
    for(let k=0;k<2;k++){
     const z=-16.7-k*4.52;
     rb(cx,3.617,z,4.76,.154,4.26,0xb79063);
     for(const side of [-1,1]){
      rb(cx+2.309*side,3.528,z,.063,.048,4.23,0xffdb8f,0,lit);
      rb(cx,3.528,z+2.106*side,4.71,.048,.061,0xffdb8f,0,lit)
     }
    }
   }
 }
 const counterX=6.90;
 rb(counterX,.61,-19.18,9.27,1.1,1.08,0xffffff,0,blueMosaic);
 rb(counterX,1.206,-19.18,9.61,.131,1.31,0x161327,0,gloss);
 rb(counterX,1.132,-18.532,9.56,.045,.055,0x9ceaff,0,lit);
 rb(counterX,.106,-18.627,9.39,.133,.084,0x254877);
 gleam(gp(counterX,.074,-18.29),10,2.25,0x204982,true);
 rb(counterX,1.829,-23.15,10.35,3.58,.39,0x3b4633);
 for(let j=0;j<3;j++){
  const x=counterX+(j-1)*3.31;
  part(ring,lit,gp(x,2.19,-22.899),[1.145,1.145,.82],0xffe1c5);
  for(let k=0;k<3;k++){
    const y=1.46+.547*k;
    rb(x,y,-22.71,2.19,.048,.44,0xc6c1b1);
    for(let b=-2;b<=2;b++){
     const bx=x+b*.34,h=rand(.17,.311);
     const tint=pick([0x668655,0xa36935,0x9e986b,0x3b5532,0x7d5332]);
     disc(bx,y+.023+h*.5,-22.661,.063,h,tint,paint);
     disc(bx,y+.06+h,-22.661,.031,.10,tint,paint);
     disc(bx,y+.151,-22.661,.065,.084,0xe4d6aa);
    }
  }
 }
 for(let i=0;i<9;i++){
    const x=rand(2.81,10.92);
    disc(x,1.365,-18.95,.053,.175,pick([0xc8e4ee,0xd5b77b,0xe59e62]));
    disc(x,1.453,-18.95,.059,.012,0xfffaee)
 }
 for(let x of [-13.48,-9.87,-6.29,6.17,10.3,13.46]){
  if(x>0&&x<11)continue;
  plant(x,-14.15,H+.054,1.24,1)
 }
 // Warm festoon bulbs run above the open edge. No clock or opening-hours assumption.
 for(let s of [-1,1]){
  let p=t=>gp(s*(1.66+t*13.04),3.33-.39*sin(PI*t),-1.53-t*11.24);
  for(let i=0;i<19;i++){
   let q=p(i/19);rod(q,p((i+1)/19),.014,0x292735);
   orb(q,[.049,.069,.05],0xffe9ae,lit);gleam(q,.48,.53,0xffd187)
  }
  rod(p(1),gp(s*14.70,0,-12.77),.027,steel);
  rod(p(0),gp(s*1.66,1.85,-1.53),.024,steel)
 }
 rb(3.78,5.75,-18.26,7.60,2.22,.095,0x22314a);
 textFace('REX HOTEL',gp(3.78,6.237,-18.19),7.16,1.126,'#ffc65e',false,false,6);
 textFace('ROOFTOP GARDEN BAR',gp(3.78,5.34,-18.18),7.13,.733,'#f3f6f9',false,true,4);
 for(let x of [.09,3.72,7.45])rb(x,5.35,-18.31,.05,2.97,.047,steel);
 // Street context below the hotel, with a planted approach and the upper floors
 // of adjacent buildings simplified into a non-navigable silhouette.
 const walls=make(512,512,(c,w,h)=>{
   c.fillStyle='#1c2b42';c.fillRect(0,0,w,h);
   for(let i=0;i<12;i++)for(let j=0;j<16;j++){
     const x=i*w/12,y=j*32;
     c.fillStyle=pick(['#24344a','#18233c','#26384e','#31405b','#677382','#c38655','#eab66a','#1b2d41','#364452','#62758f','#1e314b','#20324a','#23384e']);
     c.fillRect(x+4,y+4,34,23);c.fillStyle='rgba(21,31,40,.53)';c.fillRect(x+21,y+4,1.5,23);
     c.fillStyle='#46556c';c.fillRect(x,y+30,42,1)
   }
 });
 const wallMat=new T.MeshBasicMaterial({map:walls});
 for(let j=0;j<24;j++){
  let a=j*F/24,r=rand(125,170),x=cos(a)*r,z=sin(a)*r,h=rand(20,50);
  if(z>59&&Math.abs(x)<49)h*=.4;
  box([x,h/2,z],[rand(17,29),h,20],0x8293aa,a+.34,wallMat)
 }
 for(const [x,z,h,w,a] of [[-55,71,42,19,-.23],[26,99,52,22,.19],[3,97,18,19,.24],[-71,3,49,19,-.2],[69,21,33,24,.4]]){
  box([x,h/2,z],[w,h,20],0xa7b4d1,a,wallMat);box([x,h-.17,z],[w+.3,.27,20.3],0xdfb479,a,lit);
  box([x,h+1.26,z],[w*.78,2.46,13],0x54667b,a);
  if(x===26||x===-71){
    for(let j=1;j<=8;j++)box([x,h*j*.123,z],[w+.37,.137,20.34],j===8?0xcd8d65:0x576886,a,lit);
    for(let j=-4;j<=4;j++){
     const v=j*w/9,u=-10.23;
     box([x+v*cos(a)+u*sin(a),.51*h,z-v*sin(a)+u*cos(a)],[.12,.972*h,.147],j%2?0x5b7493:0x304567,a,lit);
    }
    const k=x===26?7:-6;
    box([x+k,h+2.11,z],[6,5.4,7.13],0x69758a,a,wallMat);rod([x+k,h+4.8,z],[x+k,h+11,z],.113,0x9f9790);
    orb([x+k,h+11,z],[.226,.226,.226],0xff4948,lit)
  }
 }
 for(let s of [-1,1]){
  for(const k of [0,1]){
   const r=5.6+k*8.5;
   box(side(s,24,-.041,r),[47,.015,.094],0xcececd,s*PI/4);
  }
  for(let i=2;i<=11;i++){
    if(i>=0&&i<2)continue;
    box(side(s,i*4.24,-.039,9.65),[2.14,.017,.142],0xc2bcae,s*PI/4);
  }
  for(let i=0;i<8;i++){
   box(side(s,3.88,-.049,5.61+1.04*i),[3.36,.018,.57],0xe3e1d9,s*PI/4);
  }
 }
 const sidewalk=(x,z,w,d,a)=>box([x,.009,z],[w,.096,d],0xbbbab8,a,paved);
 sidewalk(37.8,2.8,85,11,.7854);sidewalk(-38.7,4.1,81,8,-.7854);
 function tree(p,h){
  const [x,,z]=p;
  rod([x,.04,z],[x,h,z],.128,0x483429);
  for(let k=0;k<10;k++){
   let a=2.4*k,b=h*rand(.15,.29),u=[x+b*cos(a),h*rand(.78,1.1),z+b*sin(a)];
   rod([x,.53*h,z],u,.046,0x4a3d2d);
   part(tuft,matte,u,[h*.224,h*.265,h*.208],pick([0x365740,0x405c31,0x203b32,0x4f693f]),[a,.53,.4])
  }
  shadow([x,.12,z],4,4);
 }
 for(let k=0;k<8;k++){
   tree(side(1,7.94+5.10*k,0,3.74),rand(5.94,8.43));
   tree(side(1,7.62+5.43*k,0,17.75),rand(4.78,7.92))
 }
 for(const s of [-1,1])for(let j=0;j<4;j++){
   let [x,,z]=side(s,2.86+j*10,0,15.07);
   rod([x,0,z],[x,6.86,z],.072,steel);rod([x,6.86,z],[x-.61*s,7.23,z-.66],.044,steel);
   orb([x-.61*s,7.194,z-.66],[.235,.057,.232],warm,lit);
   gleam([x-.61*s,7.17,z-.66],2.59,2.61,0xffd28d);gleam([x,.109,z],6,5,0xa06f43,true)
 }
 for(const sign of [-1,1]){
  for(let j=0;j<4;j++){
    const p=side(sign,1.63+j*2.12,.47,4.12);
    post(p,.103,.741,steel);
    post([p[0],.765,p[2]],.104,.038,0xf8d68c,lit);
  }
  for(let j=0;j<2;j++)plant(sign*(5.72+j*.67),-2.38-j*.72,H+.024,1.06+j*.13,1);
 }
 // Soft warm illumination in the public garden, folded into the material palette
 // except for two local lights in the bar and performance area.
 const stageLight=new T.PointLight(0xbcc3ff,29,10,2);stageLight.position.set(0,H+3.5,-5.65);scene.add(stageLight);
 const barLight=new T.PointLight(0xffce83,34,10,2);barLight.position.set(5.53,H+2.97,-18.07);scene.add(barLight);
 for(const {g,m,rows} of Object.values(batches)){
  const inst=new T.InstancedMesh(g,m,rows.length);
  rows.forEach(([matrix,color],i)=>{inst.setMatrixAt(i,matrix);inst.setColorAt(i,color)});
  inst.computeBoundingSphere();if(m===glow)inst.renderOrder=4;scene.add(inst)
 }
 const shot=(time,position,target,title,caption,cut=false)=>({time,position,target,title,caption,cut});
 const shots=[
  shot(0,[-7.63,6.73,32.17],[0,11.36,-1.48],'Rex Hotel Saigon','Ở góc Nguyễn Huệ và Lê Lợi, mặt tiền khách sạn Rex vát chéo, với tên khách sạn ngay bên dưới chiếc vương miện.'),
  shot(4,[.03,3.12,26.95],[.12,11.27,-.78],'141 Nguyễn Huệ','Các trụ sáng màu chia mặt đứng thành từng nhịp hẹp. Sau hàng trụ là những ô cửa và lan can nhỏ.'),
  shot(8,[3.42,14.21,18.66],[0,19.51,-.44],'Từ mặt phố nhìn lên','Nhìn lên dải cây xanh và lan can ở mép mái. Đó là nơi có Vườn Thượng Uyển, còn gọi là Rooftop Garden Bar.'),
  shot(11,[.28,21.96,12.34],[0,22.51,-.41],'Dấu hiệu nhận ra Rex','Vương miện nhô lên khỏi tấm biển ở góc nhà. Từ sân thượng, ta sẽ thấy mặt còn lại của biểu tượng ấy.'),
  shot(12,gp(.16,1.65,-13.79),gp(0,1.45,-2.88),'Vườn Thượng Uyển · Tầng 5','Chuyển thẳng sang khu bàn ngoài trời. Góc nhìn này hướng từ trong sân thượng ra phía sân khấu.',true),
  shot(16,gp(1.04,1.58,-9.25),gp(.37,1.65,-2.99),'Hai bên sân khấu','Hai tượng voi quay vào giữa, bên dưới là cây cảnh. Phía sau vị trí biểu diễn là vương miện sáng đèn.'),
  shot(19,gp(2.04,1.52,-7.09),gp(3.65,1.52,-3.39),'Sân khấu ngoài trời','Ảnh tư liệu của Rex cho thấy các buổi biểu diễn tại đây. Nhạc cụ trong cảnh chỉ là minh họa, không phải thông báo lịch diễn.'),
  shot(20,gp(2.15,1.64,-13.43),gp(6.53,1.54,-19.07),'Dưới hàng vòm','Sau khu bàn ngoài trời là phần có mái che, với cột tròn, vòm thấp và đèn thả ánh vàng.',true),
  shot(24,gp(5.83,1.62,-16.55),gp(7.12,1.38,-19.24),'Quầy bar ốp gạch xanh','Các ô gạch nhỏ phản chiếu dải sáng dưới mặt quầy. Tại đây khách có thể dùng món ăn nhẹ hoặc gọi đồ uống.'),
  shot(28,gp(-2.55,1.62,-17.94),gp(-.47,1.42,-5.4),'Nhìn từ dưới mái hiên','Từ khu có mái che, hàng vòm mở về phía khu bàn và đường chân trời trung tâm thành phố.',true),
  shot(33,gp(-2.04,1.68,-10.57),gp(-1.32,1.58,-1.79),'Từ sân thượng nhìn ra phố','Ở độ cao này, các tòa nhà xung quanh vẫn vượt hẳn lên trên vương miện của Rex.')
 ];
 const spots=[
  {title:'Góc Nguyễn Huệ và Lê Lợi',caption:'Ngước lên mặt tiền vát góc. Chọn điểm tầng 5 để lên sân thượng, không có lối qua phòng khách.',position:[0,1.67,24.8],target:[0,11.42,-1.13]},
  {title:'Tầng 5 · Sân khấu và vườn',caption:'Đi giữa hai dãy bàn để nhìn gần cặp tượng voi và vương miện.',position:gp(0,1.65,-12.3),target:gp(0,1.42,-2.77)},
  {title:'Tầng 5 · Quầy bar',caption:'Quan sát lớp gạch xanh, rồi quay lại phía vòm sáng để nhìn ra sân khấu.',position:gp(4.17,1.62,-16.21),target:gp(6.48,1.45,-19.8)}
 ];
 return {id:'rex',title:'Rex Rooftop Garden Bar',subtitle:'141 Nguyễn Huệ · Vườn Thượng Uyển',scene,shots,spots,
   note:'Mô hình dựng từ ảnh công khai của Rex: mặt tiền và Vườn Thượng Uyển ở tầng 5. Hai khu chuyển bằng điểm xem, không mô phỏng lộ trình trong khách sạn. Tỉ lệ, chỗ đặt bàn, nhạc cụ, ánh sáng, cửa hàng tầng trệt và phông phố là minh họa, không phải hiện trạng theo thời gian thực.',
   source:[
    {title:'Rex Hotel Saigon · Địa chỉ và ảnh mặt tiền ban ngày, ban đêm',url:'https://www.rexhotelsaigon.com/vi/'},
    {title:'Rex · Ảnh và giới thiệu Rooftop Garden Bar',url:'https://www.rexhotelsaigon.com/vi/dining/rooftop-garden-bar/'},
    {title:'Saigontourist Group · Vườn Thượng Uyển ở tầng 5',url:'https://saigontourist.com.vn/tin-tuc/109-khach-san-rex-sai-gon-gioi-thieu-chuong-trinh-happy-hour-uu-dai-moi-them-niem-vui-moi'}
   ],walkSpeed:2.64,spawn:spots[0],bounds:{min:[-16,-22],max:[16,36]},
   allow(x,z,y){
    if(y<H)return z>15.8&&z<34.5&&Math.abs(x)<10.87;
    if(z< -21.42||z> -6.68||Math.abs(x)>13.61||Math.abs(x)>corner-z-1.6)return false;
    if(x>1.83&&z< -18.16)return false;
    if((Math.abs(z+14.61)<.58||Math.abs(z+22.44)<.58)&&Math.abs(x-5*Math.round(x/5))<.63)return false;
    return !tables.some(([cx,cz])=>Math.hypot(x-cx,z-cz)<1.219)
   },
   animate(t){tick.value=Number.isFinite(t)?t:0;stageLight.intensity=28+3.8*sin(tick.value*.52)}
 };
}
