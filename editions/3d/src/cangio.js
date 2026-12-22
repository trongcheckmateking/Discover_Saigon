/*
 * Rạch đước · Cần Giờ
 * A field-guide vignette, not a surveyed cruise. All meshes, canopy cut-outs and ripples
 * are generated here; no photography, GIS tiles, external files or services at runtime.
 */
export function build({T}) {
 const scene = new T.Scene();
 const V=(x,y,z)=>new T.Vector3(x,y,z), PI=Math.PI,F=PI*2,sn=Math.sin,cs=Math.cos;
 const range=(a,b,t)=>a+(b-a)*t, sat=t=>Math.max(0,Math.min(1,t));
 let state=7196849;
 const random=()=>((state=Math.imul(1664525,state)+1013904223|0)>>>0)/4294967296;
 const choose=a=>a[(random()*a.length)|0], r=(a,b)=>range(a,b,random());
 const vecColor=x=>new T.Color(x);
 const center=z=>3.45*sn(z*.099)+1.20*sn(z*.188);
 const half=z=>4.65+.38*cs(z*.173)+.12*sn(.54*z);
 const bank=(z,s)=>center(z)+s*half(z);
 const tide=(x,z)=>Math.abs(x-center(z))-half(z);
 const terrain=(x,z)=>{
    const d=tide(x,z);
    // Smooth mud flat meeting water at d=-.7; trunks terminate inside this same surface.
    return -.54+.83*sat((d+2.27)/2.46) +.022*sn(x*5.8+z*6.3)+.019*sn(x*1.21+z*1.76)+.037*sn(x*.82-z*.68);
 };
 const photoSun=(x,y,z)=>.70+.18*sn(.58*x+.89*z+.33*y)+.14*cs(1.49*z-.34*x+y*.31)+.26*sn(.27*x-.61*z);
 scene.background=vecColor('#c3d9cb'); scene.fog=new T.FogExp2('#acc4ad',.048);
 const baseLight=new T.HemisphereLight(0xf3ffe7,0xc9b893,1.62), sun=new T.DirectionalLight(0xffe5af,2.3);
 sun.position.set(-11,17,-8);scene.add(baseLight,sun);
 const material=(color,roughness=.84,other={})=>new T.MeshStandardMaterial({color,roughness,...other});
 const mesh=(g,m,group=scene)=>{const a=new T.Mesh(g,m);group.add(a);return a;};
 // Use indexed tapered rings rather than hundreds of disconnected cylinder segments.
 function batch(){
  const positions=[], indices=[],colors=[], uv=[];
  function add(p,c,u=0,v=0){positions.push(p.x,p.y,p.z);colors.push(c.r,c.g,c.b);uv.push(u,v);return positions.length/3-1;}
  function tri(a,b,c){indices.push(a,b,c);}
  function strip(a,b,c,d){tri(a,b,c);tri(a,c,d)}
  function make(mat,group=scene){
   if(!indices.length)return null;
   const g=new T.BufferGeometry();
   for(const [key,arr,n] of [['position',positions,3],['color',colors,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(arr,n));
   g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();
   return mesh(g,mat,group);
  }
  return {add,tri,strip,make};
 }
 const wood=batch(),bankMesh=batch(),leaves=batch(),leaflets=batch(),litter=batch(),groundDabs=batch(),skyline=batch();
 function stem(points,base,tip,col,n=6,profile=null) {
  const C=vecColor(col), rr=Array.from({length:n},()=>r(.92,1.11)), shade=rr.map(()=>r(.78,1.17));
  let prev=-1,prevRight; const cr=new T.Vector3();
  for(let j=0;j<points.length;j++){
   const p=points[j],dir=points[Math.min(points.length-1,j+1)].clone().sub(points[Math.max(0,j-1)]).normalize();
   const right=prevRight||V(.32,.02,.947);right.addScaledVector(dir,-right.dot(dir)).normalize();
   if(right.lengthSq()<.01)right.set(1,0,0);
   const out=cr.crossVectors(dir,right).normalize(); prevRight=right.clone();
   const rad=profile?profile[j]*base:range(base,tip,j/(points.length-1)),br=.52+.41*sat(p.y*.44)+.17*photoSun(p.x,p.y,p.z);
   let st=-1;
   for(let q=0;q<n;q++){
     const a=q*F/n,wide=rad*rr[q],pos=p.clone().addScaledVector(right,wide*cs(a)).addScaledVector(out,wide*sn(a));
     const id=wood.add(pos,C.clone().multiplyScalar(br*shade[q]));if(q===0)st=id;
   }
   if(prev>=0)for(let q=0;q<n;q++)wood.strip(prev+q,prev+(q+1)%n,st+(q+1)%n,st+q);
   prev=st;
  }
 }
 function paint(w,h,callback){
   const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
   callback(canvas.getContext('2d'),w,h);const tex=new T.CanvasTexture(canvas);
   tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;return tex;
 }
 // Branch structure and opposite, elliptic leaf pairs in one small alpha-cut foliage atlas.
 const canopyTex=paint(256,256,c=>{
  function limb(x,y,a,length,level){
   const dx=cs(a),dy=sn(a),ex=x+dx*length,ey=y+dy*length;
   c.lineWidth=level===2?3:1.45;c.lineCap='round';c.strokeStyle=level===2?'#6d7357':'#7d895f';
   c.beginPath();c.moveTo(x,y);c.lineTo(ex,ey);c.stroke();
   for(let i=0;i<5;i++){
    let pos=(.3+.17*i);
    for(const sign of [-1,1]){
     const ax=x+dx*length*pos,ay=y+dy*length*pos;
     if(level>0 && (i===0||i===2||i===4))limb(ax,ay,a+sign*r(.49,1.19),length*r(.38,.55),level-1);
     else if(level===0){
      c.save();c.translate(ax,ay);c.rotate(a+sign*r(.45,1.32));
      const l=r(7.3,16.4),width=l*r(.36,.5);c.fillStyle=choose(['#a3b976','#b3c47d','#f3ecac','#d8e795','#acbb8a','#748958','#879463']);
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(l*.3,-width*.65,l*.7,-width*.77,l,0);c.bezierCurveTo(l*.73,width*.64,l*.23,width*.73,0,0);c.fill();
      c.strokeStyle='rgba(245,255,184,.27)';c.lineWidth=.56;c.beginPath();c.moveTo(0,0);c.lineTo(l*.87,0);c.stroke();c.restore();
     }
    }
   }
  }
  for(let i=0;i<7;i++) limb(128,150,-1.57+(i-3)*.77,r(55,84),2);
 });
 function leafCard(p,w,h,a,tilt,color){
  const u=V(cs(a)*w/2,0,sn(a)*w/2),v=V(-sn(a)*sn(tilt),cs(tilt),cs(a)*sn(tilt)).multiplyScalar(h/2);
  const c=vecColor(color).multiplyScalar(.77+.23*photoSun(p.x,p.y,p.z)),dark=c.clone().multiplyScalar(.68);
  const q=(us,vs)=>p.clone().addScaledVector(u,us).addScaledVector(v,vs);
  leaves.strip(leaves.add(q(-1,-1),dark,0,0),leaves.add(q(1,-1),dark,1,0),leaves.add(q(1,1),c,1,1),leaves.add(q(-1,1),c,0,1));
 }
 const crownColors=['#82ae72','#8dc169','#8abe78','#b4d980','#649457','#97c581','#a3bf66','#98b157'];
 function bigLeaf(p,angle,length,slant,c,b=leaflets){
  const d=V(cs(angle),slant,sn(angle)).normalize(),s=V(-sn(angle),r(-.1,.1),cs(angle));
  const col=vecColor(c);const base=b.add(p,col.clone().multiplyScalar(.69)),tip=b.add(p.clone().addScaledVector(d,length),col.clone().multiplyScalar(1.13));
  const mid=p.clone().addScaledVector(d,length*.46),crease=mid.clone();crease.y+=length*.059;
  const vein=b.add(crease,col),a=b.add(mid.clone().addScaledVector(s,length*.238),col),v=b.add(mid.clone().addScaledVector(s,-length*.214),col);
  b.tri(base,a,vein);b.tri(a,tip,vein);b.tri(tip,v,vein);b.tri(v,base,vein);
 }
 function twig(p,a,len){
   const dir=V(cs(a),r(-.2,.5),sn(a)).normalize(),end=p.clone().addScaledVector(dir,len);
   stem([p,end],.015,.005,'#705543',4);
   for(let j=0;j<6;j++)for(const s of [-1,1]){
      const c=choose(['#84a64e','#3e7048','#508044','#598443','#4c8939']);
      bigLeaf(p.clone().lerp(end,.13+.158*j),a+s*r(.88,1.27),r(.125,.215),r(.02,.6),c);
   }
 }
 // Mudbanks have uneven, shaded natural profiles. No modelled sea walls.
 for(const s of [-1,1]){
  let prev=null;
  for(let i=0;i<=186;i++){
   const z=-46+i*.5,now=[];
   for(const off of [-2.27,-1.85,-1.42,-.94,-.63,-.25,0,.35,.80,1.4,2.2,3.6,6,11,17,30,52]){
    const x=bank(z,s)+s*off,y=terrain(x,z),c=vecColor(choose(['#6a6050','#6d624e','#524b3f','#675b49','#5e5346']));
    c.multiplyScalar(Math.max(.26,(.78+photoSun(x,y,z)*.32)*(off>2?.68:1)));
    now.push(bankMesh.add(V(x,y,z),c));
   }
   if(prev)for(let j=0;j<now.length-1;j++){
     const l=prev[j],m=prev[j+1],n=now[j+1],o=now[j];if(s===1)bankMesh.strip(l,o,n,m);else bankMesh.strip(l,m,n,o);
   }prev=now;
  }
 }
 const bankSurface=bankMesh.make(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
 function mottling(material,isWood){
   material.customProgramCacheKey=()=>isWood?'CG_WOOD':'CG_MUD';
   material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 fieldPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfieldPos=position;\n');
    shader.fragmentShader=`varying vec3 fieldPos;
      float cgHash(vec2 p){
       vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
       q+=dot(q,q.yzx+33.33);
       return fract((q.x+q.y)*q.z);
      }
      float cgNoise(vec2 p){
       vec2 a=floor(p),b=fract(p); b=b*b*(3.-2.*b);
       return mix(mix(cgHash(a),cgHash(a+vec2(1.,0.)),b.x),mix(cgHash(a+vec2(0.,1.)),cgHash(a+vec2(1.,1.)),b.x),b.y);
      }
     `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 p=fieldPos;
      float dapple=.52+.23*cos(p.x*3.43+p.z*5.28)+.12*cos(p.z*8.6-p.x*5.4)+.22*sin(p.z*1.8+p.y*3.1+p.x*2.3);
      vec2 grain=${isWood?'vec2(asin(sin(p.x*19.3+p.z*22.1)),p.y*.87)':'p.xz*2.4'};
      float v1=cgNoise(grain*4.6);
      float v2=cgNoise(grain*64.1);
      float m=.52+.45*v1+.30*v2;
      diffuseColor.rgb*=max(.39,min(.98,.61+dapple*.38))*m;
      diffuseColor.rgb+=vec3(.17,.12,.045)*smoothstep(.83,1.05,dapple)*.63;
    `);
   };
 }
 mottling(bankSurface.material,false);
 const barks=['#5a5045','#6b5d4c','#534d46','#48443b','#61584f','#64513c'];
 function tree(x,z,scale,near,hero=false){
   const tiltX=r(-.14,.14),tiltZ=r(-.11,.11),baseHeight=terrain(x,z),height=r(8.6,14)*scale;
   const bendY=Y=>V(x+tiltX*Y+.12*sn(Y*.73),baseHeight+Y,z+tiltZ*Y+.13*sn(Y*.6)),trunk=choose(barks);
   // No exposed root meshes. A continuous trunk widens only at the mud line;
   // its first ring is buried 32 cm. No arches, hanging roots, or detached tips.
   const trunkPoints=[-.32,-.025,.048,.136,.39,1.65,3,height*.55,height*.78,height].map(bendY);
   stem(trunkPoints,.162*scale,.032*scale,trunk,near?10:6,[1.34,1.34,1.24,1.02,.96,.89,.79,.58,.38,.19]);
   const phase=random()*F;
   if(near){
     // No separate collar or base pad: the trunk intersects the sampled bank directly.
     if(hero){
       for(let i=0;i<16;i++){
        const a=phase+i*2.4,fall=r(.31,.72),X=x+fall*cs(a),Z=z+fall*sn(a);
        const h=terrain(X,Z);
        if(h>.06)bigLeaf(V(X,h+.013,Z),a+r(-.55,.55),r(.078,.146),r(-.13,.06),choose(['#bb9234','#8e6b27','#a89f4c','#9f8242']),litter);
       }
     }
   }
   const branches=near?6:4;
   for(let q=0;q<branches;q++){
     const ang=phase+q*2.40,frac=.48+(q/branches)*.46,stem0=bendY(height*frac),l=r(1.1,2.76)*scale;
     const top=stem0.clone().add(V(cs(ang)*l,r(.9,3.12)*scale,sn(ang)*l)),mid=stem0.clone().lerp(top,.57);mid.y-=r(.18,.56);
     stem([stem0,mid,top],.068*scale,.014*scale,trunk,5);
     // Opaque mini-crowns break up distant views behind the fine cutout foliage.
     const main=choose(crownColors);
     if(!near||fractionHigh(q,branches)){
       const shade=vecColor(main).multiplyScalar(near?.42:.50);
       if(Math.abs(x)>12)makeLoft(skyline,top,V(l*.94,l*.78,l*.90),shade);
     }
     const times=near?4:2;
     for(let j=0;j<times;j++){
       const pos=top.clone().add(V(r(-.58,.58),r(-.53,.63),r(-.64,.64)));
       leafCard(pos,r(3.1,4.5)*scale,r(3.3,4.4)*scale,ang+j*1.26,r(-1.4,1.4),choose(crownColors));
     }
   }
   if(near&&Math.abs(z)<27){
     const s=x>center(z)?-1:1,h=hero?3.4:r(3.1,5.60),pt=bendY(h);
     const lowAx=pt.clone().add(V(s*r(.7,1.88),r(-.16,.59),r(-.54,.87)));
     stem([pt,pt.clone().lerp(lowAx,.47).add(V(.05,.14,.12)),lowAx],.035,.014,trunk,5);
     for(let k=0;k<4;k++) twig(lowAx,phase+k*1.63,r(.48,.83));
     for(let k=0;k<3;k++)leafCard(lowAx.clone().add(V(r(-.22,.22),.16,r(-.31,.31))),2.2,1.8,phase+k*1.2,r(.08,1.56),choose(crownColors));
   }
 }
 function fractionHigh(i,count){return i>=count-2}
 const core=new T.IcosahedronGeometry(1,0).attributes.position;
 function makeLoft(buf,pos,sz,c){
   for(let j=0;j<core.count;j+=3){
    const a=[];
    for(let k=0;k<3;k++){
      const v=V(core.getX(j+k),core.getY(j+k),core.getZ(j+k));
      a.push(buf.add(v.clone().multiply(sz).add(pos),c.clone().multiplyScalar(.81+v.y*.37)));
    }buf.tri(...a);
   }
 }
 const trunkZ=7;
 for(const s of [-1,1]){
  for(let row=0;row<6;row++){
    const dense=row===0, step=dense?2.48:3.25;
    for(let z=-43+r(0,step);z<42;z+=step+r(-.52,.69)){
      if(row===0&&s===-1&&Math.abs(z-trunkZ)<1.65)continue;
      if(row===0&&s===1&&Math.abs(z+12)<1.72)continue;
      tree(bank(z,s)+s*((dense?.48:2.65*row)+r(-.22,.43)),z,r(.72,1.19),dense||row===1&&Math.abs(z)<19);
    }
  }
 }
 tree(bank(trunkZ,-1)-.3,trunkZ,1.24,true,true);
 for(let i=0;i<146;i++){
    const z=r(-53,55),x=choose([-1,1])*r(17,44),c=vecColor(choose(crownColors)).multiplyScalar(.36);
    makeLoft(skyline,V(x,r(7,12),z),V(r(3,7),r(2,5),r(3,7)),c);
 }
 for(const z of [-46,46])for(let i=0;i<16;i++)makeLoft(skyline,V(-22+i*3,7+r(0,4),z),V(4,4,5),vecColor(choose(crownColors)).multiplyScalar(.31));
 for(let i=0;i<46;i++){
   const x=r(-12,10),z=choose([-1,1])*r(38,44);
   const y=r(1,8);
   stem([V(x,-.3,z),V(x+r(-.4,.4),y,z)],r(.03,.18),.05,choose(barks),5);
   for(let j=0;j<2;j++)leafCard(V(x,y-1+j*1.4,z),r(3.2,6),r(3.4,4.8),r(0,F),r(-.85,.85),choose(crownColors));
 }
 for(let i=0;i<90;i++){
   const x=choose([-1,1])*r(10,19),z=r(-38,38);
   leafCard(V(x,r(1.1,5.6),z),r(2.2,5.1),r(2,4.2),r(0,F),r(-.9,.9),choose(crownColors));
 }
 const skyMesh=skyline.make(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
 const bark=wood.make(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));mottling(bark.material,true);
 const crown=leaves.make(new T.MeshLambertMaterial({map:canopyTex,alphaTest:.36,side:T.DoubleSide,vertexColors:true}));
 leaflets.make(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
 // Contact shading in the muddy intertidal zone, plus tiny patches of fallen leaves.
 for(let i=0;i<500;i++){
   const z=r(-27,28),s=choose([-1,1]),x=bank(z,s)+s*r(-1.02,1.74),t=terrain(x,z);
   if(t<.009)continue;
   const a=r(.016,.071),b=r(.02,.099);
   makeLoft(groundDabs,V(x,t-.014,z),V(a,r(.014,.039),b),vecColor(choose(['#6d6757','#4f483b','#554936','#907b51'])));
   if(i%4===0)bigLeaf(V(x,t+.024,z),r(0,F),r(.08,.20),r(-.07,.23),choose(['#a7863c','#8b6439','#7a8336']),litter);
 }
 for(let i=0;i<108;i++){
   const z=r(-35,32),x=center(z)+r(-.76,.76)*half(z);
   bigLeaf(V(x,.022,z),r(0,F),r(.054,.15),r(-.02,.085),choose(['#c3a650','#b78c47','#6f8148','#b7bc6f']),litter);
 }
 groundDabs.make(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
 const drifting=litter.make(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
 // Only foliage reflected across y=0. Slight ripple displacement approximates
 // moving water without any screen-space texture or render-target requirements.
 const clock={value:0};
 function mirror(m){
   const material=m.material.clone();material.customProgramCacheKey=()=>m===crown?'cg:m:crown':m===bark?'cg:m:bark':'cg:m:far';
   material.color.multiplyScalar(.57);material.side=T.DoubleSide;
   material.onBeforeCompile=s=>{
     s.uniforms.uT=clock;
     s.fragmentShader='varying float reflectHeight;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nif (reflectHeight < 0.) discard;\n');
     s.vertexShader='uniform float uT; varying float reflectHeight;\n'+s.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\n reflectHeight=position.y;transformed.x+=min(1.,max(0.,position.y))*(.043*sin(position.y*8.+position.z*3.+uT*1.4)+.024*cos(position.y*21.+position.x*4.-uT*.7));\n');
   };
   const ghost=mesh(m.geometry,material);ghost.scale.y=-1;ghost.position.y=-.01;
 }
 mirror(crown);mirror(skyMesh);
 const water=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uT:clock},
   vertexShader:`varying vec3 vWorld;
     void main(){vec4 wp=modelMatrix*vec4(position,1.);vWorld=wp.xyz; gl_Position=projectionMatrix*viewMatrix*wp;}`,
   fragmentShader:`varying vec3 vWorld;uniform float uT;
   void main(){
    vec2 v=vWorld.xz;vec3 eye=normalize(cameraPosition-vWorld);
    float jitter=sin(v.x*.95+v.y*2.4+uT*.14)+cos(v.x+v.y*4.32-uT*.34);float wave=sin(v.x*2.2+v.y*12.+1.15*uT+jitter*1.9)+.6*cos(v.x*7.1-v.y*23.-1.3*uT+jitter*3.4)+.32*sin(v.y*34.+v.x*12.+1.6*uT+jitter);
    float side=abs(v.x-3.45*sin(v.y*.099)-1.20*sin(v.y*.188));
    float edge=smoothstep(2.,5.1,side);
    float spot=.48+.23*sin(v.x*.74+v.y*.55)+.2*sin(v.y*1.3-v.x*.22)+wave*.042;
    vec3 silt=mix(vec3(.068,.075,.049),vec3(.235,.249,.164),clamp(spot,0.,1.));
    silt*=1.-.48*edge;
    vec3 hilite=vec3(.9,.84,.59)*pow(max(.0,wave/1.92),11.)*(.16+.39*spot)*(1.-edge);
    vec3 farLight=vec3(.29,.34,.32)*pow(1.-max(.0,eye.y),2.6);
    float alpha=.45+.16*max(.0,eye.y)+.038*wave;
    gl_FragColor=vec4(silt+hilite+farLight,alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`});
 const surface=mesh(new T.PlaneGeometry(40,91),water);surface.rotation.x=-PI/2;surface.renderOrder=2;
 // Timber sampan with tapering plank hull, thwarts, lacquered sheer, paddle and a spare vest.
 const boat=new T.Group();scene.add(boat);
 const hull=batch(),timber=material('#a97a47'),teak=material('#805334'),jade=material('#2a7468'),ink=material('#353630'),pfd=material('#f07428');
 const cube=new T.BoxGeometry(1,1,1);
 function plank(group,m,x,y,z,w,h,d,ax=0,ay=0,az=0){
    const o=mesh(cube,m,group);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(ax,ay,az);return o;
 }
 function connect(group,a,b,rad,m,tip=rad){
   const d=b.clone().sub(a),q=mesh(new T.CylinderGeometry(tip,rad,d.length(),8),m,group);
   q.position.copy(a).lerp(b,.5);q.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return q;
 }
 const boatZ=-4.8,boatX=center(boatZ)+1.76;
 boat.position.set(boatX,.03,boatZ);boat.rotation.y=.45;
 const shape=u=>{let v=Math.abs(u); return {w:.58*Math.pow(Math.max(.004,1-v*v),.68),y:.36+.28*v**3,z:u*2.18};};
 let previous;
 for(let i=0;i<=24;i++){
   const s=shape(i/12-1),w=s.w,h=s.y,z=s.z;
   const section=[[-w,h],[-w*.79,.08],[-w*.55,-.09],[w*.55,-.09],[w*.79,.08],[w,h]].map(([x,y])=>V(x,y,z));
   if(previous)for(let j=0;j<5;j++){
     const c=vecColor(['#5d8170','#7c5032','#62412d','#835135','#65907c'][j]);
     hull.strip(hull.add(previous[j],c),hull.add(previous[j+1],c),hull.add(section[j+1],c),hull.add(section[j],c));
     if(j===0||j===4){
      const edge=j===0?0:5;
      const rails=vecColor('#cd945b');
      const offset=v=>v.clone().add(V((j===0?.06:-.06),-.03,0));
      hull.strip(hull.add(previous[edge],rails),hull.add(section[edge],rails),hull.add(offset(section[edge]),rails),hull.add(offset(previous[edge]),rails));
     }
   }
   previous=section;
 }
 hull.make(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),boat);
 for(let i=-3;i<=3;i++)plank(boat,teak,i*.079,.037,0,.075,.042,2.97);
 for(let i=-2;i<=2;i++){
   const z=i*.67,s=shape(z/2.18);
   plank(boat,timber,0,s.y-.087,z,s.w*1.94,.045,.192);
 }
 const paddle=connect(boat,V(-.16,.54,-1.7),V(-.47,.43,.84),.021,teak);
 plank(boat,timber,-.505,.425,1.17,.15,.037,.71,.037,-.13,.09);
 for(let s of [-1,1])plank(boat,pfd,.15+s*.105,.36,.65,.176,.11,.43,.11,0,s*-.1);
 for(let z of [.56,.78])plank(boat,ink,.15,.414,z,.384,.017,.041);
 for(let i=0;i<5;i++) {
   const ring=mesh(new T.TorusGeometry(.107+i*.013,.013,5,25),timber,boat);
   ring.rotation.x=Math.PI/2;ring.position.set(.08,.39,-1.33);
 }
 // Mudskipper detail at the exposed bank. No captive animals or invented bat colony.
 const fz=-12,fx=bank(fz,1)-.37,fy=terrain(fx,fz)+.026;
 const fish=new T.Group();scene.add(fish);fish.position.set(fx,fy,fz);
 const sphere=new T.SphereGeometry(1,11,8);
 const fishSkin=material('#5c6a61',.51),chin=material('#a9a280'),iris=material('#c29546'),pupil=material('#15181d'),fin=material('#718c85'),dot=material('#93d4cd',.38);
 function o(g,m,x,y,z,a,b,c){let q=mesh(sphere,m,g);q.position.set(x,y,z);q.scale.set(a,b,c);return q;}
 o(fish,fishSkin,0,.037,.026,.040,.043,.117);
 o(fish,fishSkin,-.011,.051,.098,.053,.043,.066);
 o(fish,chin,-.014,.031,.111,.049,.026,.056);
 for(const s of [-1,1]){
   o(fish,fishSkin,s*.018-.015,.085,.117,.018,.020,.019);
   o(fish,iris,s*.018-.022,.090,.125,.014,.014,.014);
   o(fish,pupil,s*.018-.028,.09,.132,.009,.009,.008);
   o(fish,fin,s*.052,.025,.043,.023,.012,.036).rotation.z=s*-.61;
   o(fish,fin,s*.063,.015,.034,.029,.008,.012);
 }
 const tail=o(fish,fishSkin,.014,.027,-.094,.022,.023,.097);tail.rotation.y=-.16;
 o(fish,fin,.038,.027,-.18,.012,.032,.051).rotation.y=-.34;
 for(let k=0;k<5;k++){
  const z=-.055+k*.021;
  o(fish,fin,.005,.068,z,.004,.021+k*.003,.009).rotation.x=-.48;
 }
 for(let i=0;i<25;i++){
   const a=r(.15,1.45),z=r(-.064,.12);
   o(fish,dot,-.034*cs(a)-.006,.044+.033*sn(a),z,.0023,.0024,.0024);
 }
 const fishMud=material('#645945',.86);mottling(fishMud,false);o(fish,fishMud,0,-.041,0,.178,.052,.231);
 const soft=paint(128,128,ctx=>{const g=ctx.createRadialGradient(64,64,2,64,64,64);g.addColorStop(0,'rgba(22,18,10,.84)');g.addColorStop(.50,'rgba(20,18,13,.66)');g.addColorStop(1,'rgba(18,15,8,0)');ctx.fillStyle=g;ctx.fillRect(0,0,128,128)});
 const shadow=new T.MeshBasicMaterial({map:soft,transparent:true,depthWrite:false,opacity:.92});
 const fishContact=mesh(new T.PlaneGeometry(.23,.41),shadow,fish);
 fishContact.rotation.x=-PI/2;fishContact.position.set(.015,.013,0);
 const paddleShade=mesh(new T.PlaneGeometry(1.5,5.33),shadow,scene);
 paddleShade.rotation.order='YXZ';paddleShade.rotation.x=-PI/2;paddleShade.rotation.y=boat.rotation.y;
 paddleShade.position.set(boatX,.007,boatZ);paddleShade.renderOrder=3;
 const reflection=boat.clone();
 reflection.traverse(o=>{if(o.material){o.material=o.material.clone();o.material.side=T.DoubleSide;o.material.color.multiplyScalar(.30)}});
 reflection.scale.y=-1;reflection.position.y=-.11;scene.add(reflection);
 
 for(let i=0;i<7;i++)o(fish,ink,r(-.05,.18),.004,r(-.25,.25),.010,.003,.011);
 // Metadata: centreline positions on the water ensure navigable space remains around the banks.
 const point=(z,height,offset=0)=>[center(z)+offset,height,z];
 const mudLook=[bank(trunkZ,-1)-.3,.61,trunkZ],boatTarget=[boatX,.33,boatZ];
 const fishLook=[fx,fy+.050,fz+.01],fishCam=[fx-.35,fy+.209,fz+.198];
 const shots=[
   {time:0,position:point(27,5.5,.1),target:point(6,1.7),title:'Rừng ngập mặn Cần Giờ',caption:'Các lạch nước chia cắt thảm rừng ven biển ở phía đông nam thành phố. Đây là một lạch minh họa.'},
   {time:5,position:point(20,3.43,.04),target:point(8,1.25),title:'Đường vào Vàm Sát',caption:'Một lối đến Cần Giờ là qua phà Bình Khánh, theo đường Rừng Sác. Cảnh này bắt đầu trong rừng, không mô phỏng đoạn đường bộ.'},
   {time:9,position:point(13,2.3,-.1),target:point(6,1.20,-2.2),title:'Hạ xuống giữa hai bờ đước',caption:'Đước đôi (Rhizophora apiculata) là một trong các loài cây được UNESCO ghi nhận ở Cần Giờ.'},
   {time:14,position:point(8.6,1.18,-1.86),target:mudLook,title:'Dưới bóng tán đước',caption:'Trên bãi bùn là những chiếc lá rụng quanh gốc. Ngoài tự nhiên, đước có thể mọc nhiều rễ chống; cảnh này đã lược bỏ phần rễ lộ thiên.'},
   {time:18,position:point(4.5,1.13,-.60),target:point(-3,1.04,.55),title:'Quan sát từ mặt nước',caption:'Nhìn dọc hai bờ, bạn sẽ thấy dải bùn thấp sát mép nước. Phần bãi lộ ra thay đổi theo thủy triều.'},
   {time:23,position:point(-1.15,1.38,-1.09),target:boatTarget,title:'Chiếc xuồng gỗ',caption:'Ở Vàm Sát, du khách có thể theo xuồng chèo để tìm hiểu rừng đước. Đến Đầm Dơi cần giữ yên lặng để không quấy nhiễu đàn dơi.'},
   {time:27,position:point(-6,1.28,-.62),target:point(-12,.85,1.84),title:'Khi lộ bãi bùn',caption:'Mép nước là nơi có thể gặp cá thòi lòi. Hãy nhìn sát nền bùn để nhận ra chúng.'},
   {time:30,position:fishCam,target:fishLook,title:'Cận cảnh · Cá thòi lòi',caption:'Hai mắt nhô cao và đôi vây ngực nổi bật giúp nhận ra loài cá di chuyển được cả trên bùn. Cảnh cận được dựng riêng.',cut:true},
   {time:34,position:[fx-.33,fy+.145,fz+.014],target:fishLook,title:'Màu da lẫn với bùn',caption:'Những đốm ánh xanh trên da rất nhỏ. Con cá mô phỏng được đặt ở mép lạch để tiện quan sát.'},
   {time:36,position:point(-13.8,1.44,-.37),target:point(-25,1.78),title:'Theo đường cong của lạch',caption:'Ngoài trải nghiệm đi xuồng, Vàm Sát còn có khu bảo tồn chim nước và tháp quan sát Tang Bồng. Hai nơi này không nằm trong cảnh.',cut:true},
   {time:42,position:point(-22.5,2.93,.13),target:point(-32,1.55),title:'Sau khúc ngoặt',caption:'Giữ lại khoảng yên tĩnh cho rừng. Sơ đồ lạch và vị trí xuồng đã giản lược, không dùng để định vị.'}
 ];
 const spots=[
   {title:'Gốc đước dưới tán lá',caption:'Nhìn sát chân cây để thấy bãi bùn và những chiếc lá vàng rụng quanh gốc.',position:point(8.6,1.18,-1.86),target:mudLook},
   {title:'Góc ngồi xuồng',caption:'Di chuyển trong lòng lạch, không đi xuyên vào đước hoặc bãi bùn.',position:point(-1.11,1.33,-.65),target:boatTarget},
   {title:'Cá thòi lòi',caption:'Góc quan sát sát bờ, để thấy mắt lồi và đôi vây ngực.',position:fishCam,target:fishLook},
   {title:'Góc rộng trên lạch',caption:'Nét uốn của lạch là minh họa địa hình tự nhiên, không phải một tuyến ca nô cụ thể.',position:point(27,5.5,.1),target:point(6,1.7)}
 ];
 return {id:'cangio',title:'Rừng ngập mặn Cần Giờ',subtitle:'Vàm Sát · Tán đước, xuồng chèo và bãi bùn',scene,shots,spots,walkSpeed:1.72,
   note:'Mô phỏng một lạch đước đặc trưng ở Cần Giờ, không phải bản quét hay bản đồ thực địa của Đầm Dơi. Phần rễ lộ thiên đã được lược bỏ để khung cảnh thoáng hơn. Đường cong của lạch, từng cây, cá và chiếc xuồng là minh họa; không khẳng định vị trí hay lộ trình thực. Chế độ khám phá di chuyển ở góc quan sát trên mặt nước.',
   source:[
    {title:'UNESCO · Hệ sinh thái và những loài cây ở Cần Giờ',url:'https://www.unesco.org/en/mab/can-gio-mangrove?hub=66925'},
    {title:'NParks · Hình thái rễ chống của Rhizophora apiculata',url:'https://www.nparks.gov.sg/florafaunaweb/flora/3/2/3265'},
    {title:'Cổng du lịch thành phố · Đi xuồng và tham quan Vàm Sát',url:'https://hello.hochiminhcity.gov.vn/vi/discover/khu-du-lich-sinh-thai-vam-sat'},
    {title:'Vàm Sát · Hướng đi qua đường Rừng Sác',url:'https://vamsat.vn/duong-di-vam-sat/'},
    {title:'Vàm Sát · Giữ yên lặng ở Đầm Dơi Nghệ',url:'https://vamsat.vn/dam-doi-nghe/'},
    {title:'Vàm Sát · Cá thòi lòi trên bãi bùn',url:'https://vamsat.vn/ca-thoi-loi/'}
   ],
   spawn:{position:point(12.4,1.37),target:point(5.5,1.17,-1.18)},bounds:{min:[-10,-31],max:[10,30]},
   allow(x,z,y=1.37){if(y<.9)return Math.hypot(x-fishCam[0],z-fishCam[2])<.19;return z>-30&&z<29&&Math.abs(x-center(z))<half(z)-2.1&&((x-boatX)**2/1.07**2+(z-boatZ)**2/2.61**2)>1;},
   animate(time){const t=Number.isFinite(time)?time:0;clock.value=t;boat.position.y=.034+.014*sn(1.21*t);boat.rotation.z=.021*sn(.78*t);boat.rotation.x=.01*cs(.61*t);reflection.rotation.z=-boat.rotation.z;reflection.rotation.x=-boat.rotation.x;drifting.position.y=.0033*sn(t*.51);tail.rotation.y=-.16+.041*sn(t*2.3)}
 };
}
