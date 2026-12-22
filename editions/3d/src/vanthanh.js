// Văn Thánh, an illustrative walk from the garden to the lake, not a wayfinding plan.
// All geometry, textures, shade patterns and flowers are drawn at runtime.
export function build({T}) {
 const scene = new T.Scene();
 const V=(x,y,z)=>Array.isArray(x)?new T.Vector3(...x):new T.Vector3(x,y,z), PI=Math.PI,F=PI*2,sn=Math.sin,cs=Math.cos;
 const range=(a,b,t)=>a+(b-a)*t, sat=t=>Math.max(0,Math.min(1,t));
 let state=8425148;
 const random=()=>((state=Math.imul(1664525,state)+1013904223|0)>>>0)/4294967296;
 const choose=a=>a[(random()*a.length)|0], r=(a,b)=>range(a,b,random());
 const vecColor=x=>new T.Color(x);
 const photoSun=(x,y,z)=>.70+.18*sn(.58*x+.89*z+.33*y)+.14*cs(1.49*z-.34*x+y*.31)+.26*sn(.27*x-.61*z);
 scene.background=vecColor('#cfe8f5'); scene.fog=new T.FogExp2('#c7e3ed',.0083);
 const baseLight=new T.HemisphereLight(0xe9fdff,0xffdfc3,1.49), sun=new T.DirectionalLight(0xffe6ba,2.28);
 sun.position.set(-11,17,-8);scene.add(baseLight,sun);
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
 const wood=batch(),leaves=batch(),leaflets=batch();
 function stem(points,base,tip,col,n=6) {
  const C=vecColor(col), rr=Array.from({length:n},()=>r(.92,1.11)), shade=rr.map(()=>r(.78,1.17));
  let prev=-1,prevRight; const cr=new T.Vector3();
  for(let j=0;j<points.length;j++){
   const p=points[j],dir=points[Math.min(points.length-1,j+1)].clone().sub(points[Math.max(0,j-1)]).normalize();
   const right=prevRight||V(.32,.02,.947);right.addScaledVector(dir,-right.dot(dir)).normalize();
   if(right.lengthSq()<.01)right.set(1,0,0);
   const out=cr.crossVectors(dir,right).normalize(); prevRight=right.clone();
   const rad=range(base,tip,j/(points.length-1)),br=.52+.41*sat(p.y*.44)+.17*photoSun(p.x,p.y,p.z);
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
 const C=vecColor,rand=r,cos=cs,sin=sn,pick=choose;
 const clock={value:0},lakeLevel=-.54;
 const halo=paint(128,128,(c)=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(0,0,0,.94)');g.addColorStop(.39,'rgba(0,0,0,.78)');g.addColorStop(.88,'rgba(0,0,0,.21)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,128,128)});
 const matte=new T.MeshLambertMaterial(),lit=new T.MeshBasicMaterial({toneMapped:false});
 const boxes=new T.BoxGeometry(), round=new T.SphereGeometry(1,8,5), rods=new T.CylinderGeometry(1,1,1,6),tuft=new T.IcosahedronGeometry(1,0),pads=new T.PlaneGeometry();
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
 const shade=new T.MeshBasicMaterial({transparent:true,map:halo,depthWrite:false,color:0x050714,opacity:.82});
 function shadow(p,w,d){part(pads,shade,p,[w,d,1],0xffffff,[-PI/2,0,0])}
 function mottling(material,isWood){
   material.customProgramCacheKey=()=>isWood?'VT_WOOD':'VT_GROUND';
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
 const mat=opts=>new T.MeshLambertMaterial({side:T.DoubleSide,...opts});
 const colors=mat({vertexColors:true}),grass=mat({vertexColors:true});mottling(grass,false);
 const skyTexture=paint(512,512,(c,w,h)=>{
  let g=c.createLinearGradient(0,0,0,h);
  g.addColorStop(0,'#398bd8');g.addColorStop(.32,'#78b7e2');g.addColorStop(.43,'#e0e9dc');g.addColorStop(.5,'#f6e4c6');g.addColorStop(.64,'#789692');g.addColorStop(1,'#254f57');c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<140;i++){const x=r(0,w),y=r(139,228),w1=r(10,48),h1=r(1,6);c.fillStyle='rgba(255,255,255,.18)';c.beginPath();c.ellipse(x,y,w1,h1,0,0,F);c.fill()}
 });
 mesh(new T.SphereGeometry(426,36,32),new T.MeshBasicMaterial({map:skyTexture,side:T.BackSide,fog:false,depthWrite:false})).renderOrder=-3;
 // Lotus garden. The rim is a contiguous ring: never a water plane pasted over a lawn.
 const shore=batch(),pondZ=11.8;
 function rim(t){return [7.6*cs(t)*(1+.071*sn(3*t)),pondZ+4.67*sn(t)*(1+.04*cs(4*t))]}
 const green=()=>C(choose([0x8aab52,0x749f46,0x87aa4e,0x88bc55]));
 const face=(b,ps,c)=>b.strip(...ps.map(p=>b.add(V(p),C(c))));
 let prev;
 for(let i=0;i<=120;i++){
  const a=i*F/120,[x,z]=rim(a);
  const d=Math.min(14/Math.max(.0001,Math.abs(cs(a))),8.4/Math.max(.0001,Math.abs(sn(a))));let row=[];
  for(const [p,col] of [[[x*.967,-.87,pondZ+(z-pondZ)*.962],0x6a6e44],[[x,-.18,pondZ+(z-pondZ)],0x8a7b4e],[[x*1.04,-.029,pondZ+1.06*(z-pondZ)],green()],[[cs(a)*d,-.029,pondZ+sn(a)*d],green()]]){
    row.push(shore.add(V(p),C(col)))
  }
  if(prev)for(let j=0;j<3;j++)shore.strip(prev[j],row[j],row[j+1],prev[j+1]);prev=row;
  if(Math.abs(x)<1.43)continue;
  if(rand()<.68)orb([x,-.21,z],[r(.15,.42),r(.18,.28),r(.18,.30)],choose([0x9b866e,0x676a57,0x837866]));
  for(let j=0;j<4;j++){
   let p=V(x+r(-.22,.22),-.115,z+r(-.15,.15));
   for(let k=0;k<6;k++)bigLeaf(p,r(0,F),r(.17,.50),r(.37,2.15),choose([0x57a449,0x679545,0x568e39,0x779d43]));
  }
 }
 // Close the outer corners below the paths and give the far bank a visible face.
 face(shore,[[-69,-1,-87.33],[69,-1,-87.33],[69,.23,-87.33],[-69,.23,-87.33]],0x657347);
 for(const side of [-1,1]){
  const x=side*44.02;
  face(shore,[[x,-1,2.0],[x,-1,-89],[x,.13,-89],[x,.13,2.0]],0x606b41);
 }
 function meadow(x,z,w,h,y=-.031){
   const a=x-w*.5,b=x+w*.5,c=z-h*.5,d=z+h*.5;
   face(shore,[[a,y,c],[a,y,d],[b,y,d],[b,y,c]],green())
 }
 meadow(0,27.5,92,15);meadow(0,2.61,92,1.94);for(const side of [-1,1])meadow(side*29.75,12,32,17.8);
 meadow(0,-110,280,45);for(const s of [-1,1])meadow(s*90,-41,92,111);
 for(let i=0;i<38;i++){
  let x=-47.5+i*2.5;
  face(shore,[[x,0,1.73],[x+2.5,0,1.73],[x+2.5,-.96,1.48],[x,-.96,1.48]],0x817044);
  for(let j=0;j<5;j++)orb([x+j*.5,-.42,1.64],[.42,r(.24,.41),.34],choose([0x888276,0x69704d,0x8b845b]));
 }
 shore.make(grass);
 const ground=mat({color:0xffffff});mottling(ground,false);
 const stone=()=>choose([0xb9a486,0xbfa984,0xae9d8b,0xb9a992]);
 for(let i=-27;i<28;i++)for(let k=0;k<3;k++)box([i*.737+(k%2)*.37,-.041,4.01+k*.66],[.724,.084,.64],stone(),0,ground);
 for(let i=0;i<14;i++)for(let k=-1;k<2;k++)box([k*.789,-.039,16.55+i*.68],[.77,.082,.664],stone(),0,ground);
 for(let j=0;j<3;j++)for(let i=0;i<8;i++)box([-.77+.77*j,-.038,2.03+.59*i],[.76,.078,.57],stone(),0,ground);
 // Wooden garden bridge, weathered transverse planks and rails.
 const timber=mat({color:0xffffff});mottling(timber,true);
 const bark=()=>choose([0x855837,0x895b3f,0x74432d,0x855638]);
 const plank=()=>choose([0x9b683f,0x9c7351,0x9a7356,0xa8764a,0xbc8c64]);
 function planks(x,z,w,d,steps,side=false){
  for(let i=0;i<steps;i++){
   box([x,.0,z+d*((i+.5)/steps-.5)],[w,.11,d/steps-.009],plank(),0,timber);
  }
  for(const s of [-1,1])box([x+s*(w*.5-.14),-.113,z],[.17,.25,d],0x62482e);
 }
 planks(0,11.89,2.42,9.95,56);
 for(let s of [-1,1]){
  const x=s*1.125;
  for(let i=0;i<=8;i++){
   const z=6.94+i*1.237;
   box([x,.096,z],[.124,1.98,.124],bark(),0,timber);
   box([x,1.1,z],[.179,.062,.179],0xaf8054,0,timber);
   for(let h of [.58,.91])box([x,h,z+.071],[.038,.038,.02],0x685844);
  }
  for(let y of [.55,.936])box([x,y,11.89],[.093,.086,9.98],bark(),0,timber);
 }
 // Pink lotus blooms use a central seed head, cupped petals and unnotched, radiating leaves.
 const flora=batch(),flowers=batch();
 function pad(x,z,h,size,detail=false){
   let a0=r(0,F),n=detail?30:20,p=V(x,h,z),c=C(choose([0x639644,0x54813a,0x4e9651,0x668e3a,0x43815a]));
   rod([x+.046,lakeLevel-.035,z-.017],p.toArray(),.008,0x628045);
   let base=flora.add(p,c.clone().multiplyScalar(.73)),prev;
   for(let i=0;i<=n;i++){
    let a=F*i/n+ a0,R=size*(.99+.028*sn(7*a)),H=h+R*(.14+.12*cs(a-a0)+.061*sn(4*a)+.043*sn(7*a));
    let mid=V(x+.73*R*cs(a),h+.37*(H-h),z+.73*R*sn(a)),end=V(x+R*cs(a),H,z+R*sn(a));
    const row=[flora.add(mid,c.clone().multiplyScalar(1+.05*cs(6*a))),flora.add(end,c.clone().multiplyScalar(1.21))];
    if(prev){flora.tri(base,row[0],prev[0]);flora.strip(prev[0],row[0],row[1],prev[1])}prev=row;
    if(detail&&i%2===0){let tip=mid.clone().add(V(0,.002,0)),p0=p.clone().add(V(0,.002,0));rod(p0.toArray(),tip.toArray(),.00115,0x95b964)}
   }
 }
 function lotus(x,z,h,S,open,hero=false){
   let p=V(x,h,z),tip=V(x+.038,h-.27,z+.018);stem([V(x+.075,lakeLevel-.01,z),tip,p],.009*S,.006*S,0x639042,6);
   orb([x,h+.006*S,z],[.032*S,.011*S,.032*S],open>.65?0xf2bf40:0xd78572);
   const layers=hero?3:2;
   for(let ring=0;ring<layers;ring++){
    let count=hero?11-ring*2:8-ring;
    for(let k=0;k<count;k++){
     const a=k*F/count+ring*.589,axis=V(cs(a),0,sn(a)),adj=V(-sn(a),0,cs(a));
     let prev,layersV=hero?9:5,stepsH=hero?6:2;
     for(let j=0;j<=layersV;j++){
      let t=j/layersV;
      const width=(.001+Math.pow(Math.max(0,sn(t*PI)),.56)*(.040-.005*ring))*S;
      const radial=(.010+.113*open*t-.021*open*t*ring+.021*sn(t*PI)*(1.-open))*S;
      const dy=(.004*ring+t*(.153-.126*open+.022*ring*open)-.026*sn(PI*t))*S;
      const col=C(0xffefcc).lerp(C(0xfa7d94),t*.68).lerp(C(0xc8205c),Math.pow(t,4)*.78);
      const row=[];
      for(let j2=0;j2<=stepsH;j2++){
       let u=j2/stepsH*2-1;
       let pos=p.clone().addScaledVector(axis,radial-.35*width*u*u).addScaledVector(adj,width*u);
       pos.y+=dy+Math.abs(u)*width*.23;
       row.push(flowers.add(pos,col.clone().multiplyScalar(1.05-.12*Math.abs(u))));
      }
      if(prev)for(let j2=0;j2<stepsH;j2++)flowers.strip(prev[j2],prev[j2+1],row[j2+1],row[j2]);prev=row;
     }
    }
   }
   if(open>.6){
    orb([x,h+.043*S,z],[.024*S,.021*S,.024*S],0xffc031);
    if(hero)for(let k=0;k<10;k++){
      let a=k*F/10;
      orb([x+.013*S*cs(a),h+.060*S,z+.013*S*sn(a)],[.0029,.002,.0029],0xba7819)
    }
    if(hero)for(let k=0;k<23;k++){
     let a=k*F/23,X=x+cs(a)*.03*S,Z=z+sn(a)*.03*S,H=h+r(.050,.074)*S;
     rod([x,h+.01,z],[X,H,Z],.0015,0xe7a329);orb([X,H,Z],[.0022,.005,.0022],0xf7ce33)
    }
   }
 }
 const focus=[1.66,.34,11.27];
 lotus(focus[0],focus[2],focus[1],1.21,.94,true);lotus(1.917,10.895,.21,.83,.18,true);
 for(let j=0;j<240;j++){
  let a=r(0,F),d=Math.sqrt(rand(.04,.88)),x=7.43*cs(a)*d,z=pondZ+4.33*sn(a)*d;
  if(Math.abs(x)<1.27||Math.hypot(x-focus[0],z-focus[2])<.30)continue;
  let detail=Math.abs(x)<2.60;
  pad(x,z,r(-.52,-.05),r(.15,.355),detail);
  if(j%6===0)lotus(x,z,r(.041,.28),r(.73,1.21),j%18===0?.24:r(.57,.990),false);
 }
 flora.make(colors);flowers.make(colors);
 // Mature shade trees and bent coconut trunks. Fronds taper into individually folded leaflets.
 function palm(x,z,h,angle,detail=true){
   const pt=t=>V(x+cs(angle)*h*.21*t*t,h*t,z+sn(angle)*h*.21*t*t);
   const top=pt(1),base=pt(-.08);
   stem([base,pt(.12),pt(.53),pt(.8),top],.22,.116,0x807765,9);
   if(detail)for(let i=0;i<16;i++)stem([pt(.01+i*.062),pt(.014+i*.062)],.209-i*.0059,.209-i*.0059,0x827359,7);
   if(detail)for(let i=0;i<8;i++){
     let t=F*i/8;
     orb([top.x+.19*cs(t),h-.23+r(-.06,.06),top.z+.19*sn(t)],[.148,.18,.148],choose([0x7c8740,0x87903d,0x99853d]))
   }
   const count=detail?13:9;
   for(let j=0;j<count;j++){
     let a=2.405*j+angle,spread=h*r(.39,.56),tip=r(-.27,.16)*h;
     const leaf=t=>top.clone().add(V(spread*cs(a)*t,tip*t+.135*h*sn(t*PI),spread*sn(a)*t));
     const color=choose([0x418248,0x57933e,0x6e9238,0x356644,0x407745]);
     if(detail)stem([top,leaf(.29),leaf(.60),leaf(.85),leaf(1)],.036,.007,0x889245,4);
     const n=detail?22:10;
     for(let k=0;k<n;k++)for(let s of [-1,1]){
      const t=.04+.95*k/n,p=leaf(t),H=(.30+.70*sn(t*PI))*.091*h;
      const end=p.clone().add(V((cs(a)*.62-s*sn(a)*.83)*H,-.68*H,(sn(a)*.62+s*cs(a)*.83)*H));
      const v=leaf(Math.min(1.,t+.96/n)),c=C(color).multiplyScalar(r(.72,1.19));
      const crease=end.clone().lerp(v,.43);crease.y+=.096;
      const [i0,i1,i2,i3]=[p,v,crease,end].map(v=>leaflets.add(v,c));
      leaflets.tri(i0,i1,i2);leaflets.tri(i0,i2,i3);
     }
   }
   if(detail)shadow([x,.005,z],5.2,4.8);
 }
 function tree(x,z,h,detail){
   const root=V(x,-.46,z),trunk=V(x+.13,h*.41,z+.16);
   stem([root,V(x-.03,h*.19,z),trunk],h*.041,h*.025,0x65543d,7);
   for(let j=0;j<6;j++){
    const a=j*2.41+x/5;
    const mid=trunk.clone().add(V(.14*h*cs(a),h*r(.12,.21),.14*h*sn(a)));
    const top=V(x+.31*h*cs(a),h*r(.76,1.06),z+.31*h*sn(a));
    stem([trunk,mid,top],h*.022,.018,0x705b41,5);
    part(tuft,matte,top.toArray(),[h*.228,h*.196,h*.214],pick([0x518349,0x507b3d,0x426539,0x699648]),[r(.1,1),a,r(.15,.6)]);
    for(let k=0;k<(detail?23:10);k++){
      const p=top.clone().add(V(r(-.21,.21)*h,r(-.20,.19)*h,r(-.21,.21)*h));
      leafCard(p,r(.32,.58)*h,r(.35,.64)*h,r(0,F),r(-1.1,1.1),choose(crownColors))
    }
   }
   if(detail)shadow([x,.007,z],9.8,8.15)
 }
 for(const side of [-1,1]){
   tree(side*5.51,17.8,r(6.8,8.5),true);
   tree(side*11.82,10.22,r(7.3,9.6),true);
   tree(side*11,3.46,r(6.5,7.1),true);
   palm(side*8.29,14.4,r(5.8,8.23),side*.4-.4);
   palm(side*3.31,2.35,r(6.4,7.9),side<0?3.6:-.67);
   for(let j=0;j<12;j++)tree(side*r(15,33),r(2.36,26),r(6.6,11),false);
   for(let j=0;j<15;j++)tree(side*r(47,50),j*6-84,r(4.5,10),false);
   for(let j=0;j<6;j++)palm(side*r(44,46),-13*j+r(-5,4),r(9,14),1.5,false);
 }
 for(let i=-6;i<=6;i++)tree(i*4+r(-1.5,1.5),r(22,27),r(7,11),false);
 for(let j=-15;j<=15;j++)tree(j*4+r(-1,1),r(-94,-91),r(3.4,8.4),false);
 for(let j=-7;j<=7;j++)if(Math.abs(j)>1)palm(j*6+r(-1.4,1.4),-88,r(6,10),r(0,F),false);
 for(let i=-96;i<96;i++){
   let x=i*.195;
   if(Math.abs(x)<1.55||Math.abs(x+6)<1.48||Math.abs(x-7)<1.55||Math.abs(x+17.8)<1.5||Math.abs(x-18.9)<1.5)continue;
   for(let j=0;j<11;j++){
    let p=V(x,.02,2.103+r(-.33,.33));
    bigLeaf(p,r(0,F),r(.36,.94),r(.24,1.73),choose([0x407a32,0x678e3e,0x4b8c29,0x5a9849]));
   }
   if(i%4===0){
     const h=r(.54,.89);
     rod([x,0,2.1],[x,h,2.1],.015,0x3c6d3e);
     for(let k=0;k<5;k++)bigLeaf(V(x,h-.037*k,2.1),k*2.77,.13,.39,choose([0xf27a21,0xda341b,0xeb4a17]));
   }
 }
 // Low planting closes the far shore; keep the elevated line visible between the crowns.
 for(let j=-36;j<=36;j++){
  let x=j*1.38;
  part(tuft,matte,[x,.73,-88-r(0,2.33)],[r(1.33,2.42),r(1.2,3.02),1.67],pick([0x3e6736,0x627e3d,0x528147,0x476432]),[r(-.17,.14),x,r(-.12,.24)]);
  if(j>=-30&&j<=28)for(let s of [-1,1]){
    part(tuft,matte,[s*r(45.3,47),.85,j*1.44-42],[2.4,r(.9,2.02),r(2,3)],pick([0x537b3e,0x466337,0x438658]),[r(-.23,.20),x,r(-.15,.28)]);
  }
 }
 for(const s of [-1,1]){
   for(let i=0;i<68;i++){
     const x=s*r(1.24,7.3),z=r(17.0,18.84);
     if(z<16.93)continue;
     for(let j=0;j<6;j++)bigLeaf(V(x,-.036,z),r(0,F),r(.075,.21),r(.32,1.76),pick([0x6a9f39,0x95bc4b,0x529449]));
   }
 }
 // Close the garden with layers of green, rather than a bright artificial horizon.
 for(let i=-18;i<=18;i++){
  let x=i*2.48;
  part(tuft,matte,[x,1.25,r(23.9,25.9)],[3.24,r(1.75,2.45),2.7],pick([0x508c3b,0x577537,0x4b7228]),x);
  if(i%3===0)tree(x,r(28,32),r(8,14),false);
  for(let k=0;k<11;k++)leafCard(V(x+r(-1.7,1.7),r(1.35,3),r(21.7,25)),r(1.6,3.2),r(1.7,3.01),r(0,F),r(-.70,.51),pick(crownColors));
 }
 for(let j=0;j<6;j++)for(let s of [-1,1]){
    const x=s*r(14,35);shadow([x,.008,8+1.9*j],8,9.6);
 }
 // Thatch is built in successive shingle courses with visible eaves and a second inner roof.
 const thatchTex=paint(384,256,(ctx,w,h)=>{
  ctx.fillStyle='#b48c56';ctx.fillRect(0,0,w,h);
  for(let j=0;j<8;j++){
   for(let i=0;i<480;i++){
    const x=r(0,w),y0=j*32;
    ctx.strokeStyle=choose(['#6c472f','#c2955c','#92764a','#c5a571','#b69967','#875d35','#cbad77']);
    ctx.lineWidth=r(.48,1.72);ctx.beginPath();ctx.moveTo(x,y0-r(0,4));ctx.lineTo(x+r(-4,4),y0+r(20,43));ctx.stroke();
   }
   ctx.fillStyle='rgba(54,31,9,.31)';ctx.fillRect(0,j*32,w,2.5);
  }
 });
 thatchTex.wrapS=thatchTex.wrapT=T.RepeatWrapping;
 const roofBatch=batch(),under=batch(),roofMat=mat({map:thatchTex,vertexColors:true});
 const pillar=0x574531,disk=new T.CylinderGeometry(1,1,1,28);
 function hut(x,z,featured=false){
  planks(x,z,5.04,5.11,featured?28:11);
  const shoreZ=2.40,front=z+2.51;
  planks(x,(shoreZ+front)*.5,2.05,shoreZ-front,10);
  for(const s of [-1,1]){
    const post=x+2.20*s;
    for(let i of [-1,1]){
     box([post,1.021,z+2.17*i],[.201,3.87,.201],pillar,0,timber);
     box([post,.20,z+2.17*i],[.284,.47,.284],0x644a30,0,timber);
     rod([post,1.98,z+2.17*i],[post-.6*s,2.61,z+2.17*i],.068,pillar);
     rod([post,1.98,z+2.17*i],[post,2.61,z+1.57*i],.068,pillar);
    }
    box([post,2.66,z],[.16,.16,5.49],0x68462b,0,timber);
    box([x,2.66,z+2.17*s],[5.49,.16,.16],0x68462b,0,timber);
    for(const y of [.24,.84]){
      box([post,y,z],[.098,.092,4.37],pillar,0,timber);
      box([x,y,z-2.17],[4.43,.092,.098],pillar,0,timber);
      box([x+1.60*s,y,z+2.17],[1.2,.092,.098],pillar,0,timber);
    }
    for(let j=-8;j<9;j++){
     box([post,.535,z+j*.243],[.04,.59,.055],0x976943);
     if(s===1)box([x+j*.24,.535,z-2.17],[.055,.59,.04],0x976943);
    }
    const link=x+s*.92;
    for(const h of [.49,.91])box([link,h,(shoreZ+front)*.5],[.083,.073,shoreZ-front+.22],pillar,0,timber);
    for(const e of [shoreZ,front])box([link,.174,e],[.115,1.634,.115],pillar,0,timber);
  }
  const points=[[-2.97,-2.96],[2.97,-2.96],[2.97,2.96],[-2.97,2.96]];
  for(let side=0;side<4;side++){
   let prev;const [u,v]=points[side],[q,w]=points[(side+1)%4];
   const vertex=(a,t)=>V(x+range(u,q,a)*(1-t)+t*.12,2.57+1.79*t,z+range(v,w,a)*(1-t));
   for(let j=0;j<=6;j++){
    const t=j/6,c=C(j<1?0xdaa86e:0xfff5e5);
    const row=[roofBatch.add(vertex(0,t),c,t,0+t),roofBatch.add(vertex(1,t),c,2.-t,t)];
    if(prev)roofBatch.strip(prev[0],prev[1],row[1],row[0]);prev=row;
   }
   const e1=vertex(0,0),e2=vertex(1,0),e3=vertex(.5,1);
   face(under,[e1.toArray(),e2.toArray(),[e2.x,2.36,e2.z],[e1.x,2.36,e1.z]],0x604429);
   for(let k=0;k<12;k++){
     let a=k/12;
     rod(vertex(a,0).add(V(0,-.13,0)).toArray(),e3.clone().add(V(0,-.18,0)).toArray(),.039,0x66452b);
   }
   for(let j=0;j<(featured?124:42);j++){
    let p=vertex(r(0,1),0),e=p.clone().add(V(r(-.05,.05),-r(.13,.24),r(-.05,.05)));
    const id=under.add(e,C(0x694526)),l=under.add(p,C(0x8f6139)),k=under.add(p.clone().add(V(.038,0,.045)),C(0xa98457));
    under.tri(id,l,k);
   }
  }
  shadow([x,.059,z],7.51,7.41);
  if(featured){
   // The table is intentionally offset: the camera can enter without intersecting it.
   const tx=x-.72,tz=z-.18;
   part(disk,matte,[tx,.79,tz],[.82,.096,.82],0x7b461d);
   part(disk,matte,[tx,.84,tz],[.79,.015,.79],0x8d542e);
   part(disk,matte,[tx,.86,tz],[.283,.018,.283],0x58361f);
   shadow([tx,.066,tz],2.55,2.59);
   part(rods,matte,[tx,.43,tz],[.113,.73,.112],pillar);
   for(let j=0;j<5;j++){
    let a=j*1.18+1.07,dx=cs(a),dz=sn(a),cx=tx+dx*1.07,cz=tz+dz*1.07;
    part(disk,matte,[cx,.48,cz],[.218,.07,.218],0x875534);
    shadow([cx,.064,cz],.90,.96);
    for(const s of [-1,1]){
      box([cx+ .132, .265,cz+s*.128],[.033,.47,.041],pillar);
      box([cx- .132, .265,cz+s*.128],[.033,.47,.041],pillar);
    }
   }
   for(let i=0;i<4;i++){
    let X=tx+cs(i*1.57)*.52,Z=tz+sn(i*1.57)*.52;
    part(disk,matte,[X,.853,Z],[.096,.012,.096],0x22496b);
    part(disk,matte,[X,.86,Z],[.092,.009,.092],0xe0e6dc);
    part(disk,matte,[X,.904,Z],[.048,.088,.048],0xf1f2e7);
    part(disk,matte,[X,.936,Z],[.0487,.006,.0487],0x293f70);
    part(disk,matte,[X,.949,Z],[.043,.002,.043],0x874a17);
   }
   orb([tx,.946,tz],[.134,.108,.132],0xdbdac6);orb([tx,1.049,tz],[.075,.022,.075],0xd7dae0);
   part(disk,matte,[tx,.950,tz],[.134,.008,.134],0x2a4573);
   orb([tx,1.082,tz],[.022,.017,.022],0x24365c);
   for(let i=0;i<10;i++){
    const handle=t=>[tx-.090-.088*sn(t*PI),.951+.071*cs(t*PI),tz];
    rod(handle(i/10),handle((i+1)/10),.015,0xd7dfde)
   }
   rod([tx+.098,.928,tz],[tx+.22,1.03,tz],.027,0xd9d6c6);
   for(const s of [-1,1]){
     rod([x+s*1.49,3.048,z],[x+s*1.49,2.4,z],.008,0x37271f);
     orb([x+s*1.49,2.285,z],[.135,.18,.135],0xffcf77,lit);
     for(let i=0;i<8;i++){
      let a=i*F/8;
      rod([x+s*1.49+.145*cs(a),2.175,z+.145*sn(a)],[x+s*1.49+.071*cs(a),2.49,z+.071*sn(a)],.008,0x9c6f43);
     }
   }
  }
 }
 for(let x of [-29,-17.8,-6,7,18.9,30])hut(x,-2.57,x===-6);
 const roof=roofBatch.make(roofMat),underside=under.make(colors);
 const stems=wood.make(colors),fronds=leaflets.make(colors);
 const crown=leaves.make(mat({map:canopyTex,alphaTest:.42,vertexColors:true}));
 // The line is placed BEHIND the illustrated far bank, not on the garden footbridge.
 const viaductZ=-102;
 box([0,10.1,viaductZ],[430,1.25,7.62],0xaca9a0);
 box([0,10.74,viaductZ+3.68],[430,.63,.23],0xccccbe);
 for(let i=-8;i<=8;i++){
  const x=i*24;
  box([x,4.83,viaductZ],[1.55,9.98,1.73],0xbdbab0);
  box([x,9.14,viaductZ],[3.21,1.07,5.79],0xabaaa1);
  box([x,13.12,viaductZ-2.7],[.15,5.1,.15],0x5c6c72);
  box([x,15.58,viaductZ],[.14,.14,5.57],0x5a6874);
 }
 for(let i=-10;i<=10;i++){
   const h=r(11,53),x=i*17.5+r(-4,4),z=r(-195,-152);
   box([x,h*.5,z],[15,h,19],choose([0xa1aab0,0x97a8b5,0xc9c4bc]));
   for(let j=2;j<h-1;j+=3.4)box([x,j,z+9.6],[13.3,1.94,.09],0x6699aa);
 }
 const train=new T.Group();scene.add(train);
 const railRows=[];
 function rail(x,y,z,w,h,d,c){
   const mat=new T.Matrix4().compose(V(x,y,z),new T.Quaternion(),V(w,h,d));
   railRows.push([mat,C(c)])
 }
 for(let i=-1;i<=1;i++){
   const x=i*20.39;
   rail(x,12.44,0,20,3.08,2.95,0xd4e2ea);rail(x,12.81,1.488,19.88,1.22,.032,0x143354);
   rail(x,11.89,1.5,20,.35,.039,0x006eb1);rail(x,13.61,1.5,20,.136,.038,0x1f80c5);
   for(let j=-3;j<=3;j++)rail(x+j*2.68,12.82,1.51,.38,1.23,.03,0xc7e0ea);
   for(let j of [-6.5,-2.2,2.2,6.5]){
     rail(x+j,12.10,1.53,.09,2.09,.066,0x0777b8);
     rail(x+j+.82,12.10,1.535,.082,2.09,.066,0x0777b8)
   }
   if(i!==1)rail(x+10.22,12.34,0,.48,2.64,2.86,0x3e565e);
   if(i!==0)rail(x+10.07*i,12.48,0,.25,2.73,2.95,0x1385bd)
 }
 const trainMesh=new T.InstancedMesh(boxes,matte,railRows.length);
 railRows.forEach(([m,c],i)=>{trainMesh.setMatrixAt(i,m);trainMesh.setColorAt(i,c)});train.add(trainMesh);train.position.z=viaductZ+1.2;
 const reflect=m=>{
   // Only the upward-facing surroundings are mirrored. Clip explicitly at the waterline.
   const a=new T.MeshBasicMaterial({map:m.material.map,vertexColors:!!m.material.vertexColors,alphaTest:m.material.alphaTest,side:T.DoubleSide,color:0x788278});
   a.onBeforeCompile=s=>{
    s.uniforms.uTime=clock;
    s.vertexShader='varying float wy; uniform float uTime;\n'+s.vertexShader.replace('#include <project_vertex>',`
      vec4 vlocal=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        vlocal=instanceMatrix*vlocal;
      #endif
      wy=vlocal.y;
      vlocal.x+=min(1.,max(0.,wy+.54))*(.072*sin(wy*9.+vlocal.z*.41+uTime*2.3)+.039*cos(wy*23.+vlocal.x*4.-uTime*1.));
      vec4 mvPosition = modelViewMatrix*vlocal;
      gl_Position=projectionMatrix*mvPosition;
    `);
    s.fragmentShader='varying float wy;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nif(wy<-.54)discard;')
   };
   let duplicate;
   if(m.isInstancedMesh){duplicate=new T.InstancedMesh(m.geometry,a,m.count);duplicate.instanceMatrix=m.instanceMatrix;duplicate.instanceColor=m.instanceColor;scene.add(duplicate)}
   else duplicate=mesh(m.geometry,a);
   duplicate.scale.y=-1;duplicate.position.y=2*lakeLevel;
 };
 reflect(roof);reflect(underside);reflect(stems);reflect(crown);
 Object.values(batches).forEach(({g,m,rows})=>{
   const group=new T.InstancedMesh(g,m,rows.length);
   rows.forEach(([matrix,color],i)=>{group.setMatrixAt(i,matrix);group.setColorAt(i,color)});
   group.computeBoundingSphere();scene.add(group);
   if(g===boxes||g===tuft)reflect(group)
 });
 const noise=new Uint8Array(128*128);
 for(let i=0;i<noise.length;i++)noise[i]=rand(0,256);
 const grain=new T.DataTexture(noise,128,128,T.RedFormat);
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.generateMipmaps=true;grain.needsUpdate=true;
 grain.minFilter=T.LinearMipmapLinearFilter;grain.magFilter=T.LinearFilter;
 const water=new T.ShaderMaterial({uniforms:{uT:clock,g:{value:grain}},transparent:true,side:T.DoubleSide,depthWrite:false,
  vertexShader:'varying vec3 wp; void main(){ wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}',
  fragmentShader:`varying vec3 wp;uniform float uT;uniform sampler2D g;
  void main(){
    vec2 v=wp.xz;vec3 eye=normalize(cameraPosition-wp);
    float n=.58*sin(v.x*1.42+v.y*.56+uT*.75)+.77*cos(v.x*.66+v.y*2.07-uT*.54);
    float ripple=texture2D(g,v*vec2(.039,.098)+vec2(.006,.012)*uT).r-.5;
    n+=ripple*1.6;
    float w=sin(v.x*3.+v.y*11.8+uT*1.13+n*1.9)+.46*cos(v.x*7.+v.y*23.-1.13*uT+n*2.6)+.37*sin(v.y*36.+v.x*10.+1.96*uT+n);
    vec3 col=mix(vec3(.038,.115,.098),vec3(.176,.264,.195),.36+.31*n+.097*w);
    col+=vec3(.82,.78,.55)*pow(max(.0,w/1.84),14.)*.33;
    col+=vec3(.13,.18,.19)*pow(1.-max(.0,eye.y),2.8);
    float shade=smoothstep(7.,9.,v.y)*(1.-smoothstep(1.,2.,abs(v.x)));
    if(v.y>2.)col*=.64; col+=vec3(.076,.092,.084)*ripple;
    gl_FragColor=vec4(col*(1.-shade*.45),.56+.19*eye.y+.053*w+.19*ripple);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`});
 const plane=mesh(new T.PlaneGeometry(112,125),water);
 plane.position.set(0,lakeLevel,-37);plane.rotation.x=-PI/2;plane.renderOrder=2;
 const shot=(time,position,target,title,caption,cut=false)=>({time,position,target,title,caption,cut});
 const shots=[
  shot(0,[.21,2.68,21.62],[-.13,.64,10.7],'Trên lối vào vườn','Văn Thánh nằm bên con rạch cùng tên ở phường Thạnh Mỹ Tây. Ta bắt đầu từ khu vườn, không phải sân ga.'),
  shot(4,[.28,1.66,17.12],[.10,.54,11.6],'Cầu gỗ và ao sen','Cầu gỗ và ao sen là hai góc chụp ảnh ở Văn Thánh. Cảnh minh họa ghép chúng vào cùng một lối dạo.'),
  shot(7,[.21,1.63,13.65],focus,'Dừng lại bên tay vịn','Nhìn về bên phải, giữa những lá sen tròn nổi lên những bông màu hồng.'),
  shot(8,[1.34,.76,11.59],[1.66,.406,11.27],'Một bông sen trên mặt ao','Góc máy cận: cuống hoa vươn hẳn lên trên mặt nước. Các cánh ngoài xòe ra quanh gương sen vàng.',true),
  shot(11.7,[1.262,.751,11.446],[1.749,.373,11.179],'Bên cạnh là một nụ sen','Nhìn sang trái để thấy nụ còn khép, với sắc hồng đậm dần về phía đầu cánh.'),
  shot(12.5,[-.14,1.59,8.52],[-3.9,1.05,2.52],'Ra bờ hồ','Hết lối gỗ là khoảng sân vườn. Văn Thánh có bãi cỏ để dã ngoại và chỗ tổ chức sinh hoạt nhóm.',true),
  shot(16.5,[-5.04,1.60,4.68],[-6,1.34,-2.38],'Cụm chòi Thủy Tạ','Các nhà thủy tạ nằm ven hồ. Chòi mở ra nhiều phía, ngồi dưới mái vẫn nhìn được ra mặt nước.'),
  shot(20,[-5.84,1.56,.46],[-6.62,.95,-2.78],'Bên trong chòi','Một bàn trà nhỏ minh họa chỗ gặp gỡ bên hồ. Những nhóm khách cũng có thể dùng bữa tại khu du lịch.'),
  shot(22.35,[-5.46,1.52,-1.82],[-6.67,.91,-2.69],'Một góc nhìn gần','Từ bàn trà, chỉ cần ngẩng lên là thấy mặt hồ phía sau lan can.'),
  shot(25,[-5.09,1.61,-3.44],[-5.61,2.39,-17],'Qua mép mái lá','Từ cụm chòi có thể nhìn về phía tuyến metro số 1 trên cao. Đây là góc nhìn minh họa, không phải bản đồ đường ray.'),
  shot(28,[-5.19,1.59,-4.23],[2,10.06,-92],'Một đoàn tàu ngoài vườn','Ga Công viên Văn Thánh nằm gần khu du lịch. Cà phê Metro Văn Thánh ở cổng sau là một nơi có thể ngắm tàu.'),
  shot(30.5,[6.4,2.46,-14.15],[-6,1.39,-2.83],'Từ mặt hồ nhìn lại','Góc máy ảo hướng vào bờ để thấy các nhà thủy tạ nối với vườn qua những lối đi ngắn.',true),
  shot(34.5,[.51,3.29,-15.83],[-6,1.26,-2.87],'Giữa phố vẫn có vườn','Ngoài ao sen và nhà thủy tạ, Văn Thánh còn có hồ bơi, sân pickleball và khu nhà hàng. Những khu này không nằm trong cảnh.')
 ];
 const spots=[
  {title:'Trên cầu gỗ',caption:'Xoay sang hai bên để nhìn ao sen. Qua hết cầu, rẽ trái về chòi ven hồ.',position:[.12,1.62,14.35],target:[.85,.19,10.33]},
  {title:'Lối vào nhà thủy tạ',caption:'Đi dọc lối gỗ, lách qua bên phải bàn trà để nhìn ra hồ.',position:[-5.84,1.59,2.42],target:[-6,1.17,-2.54]},
  {title:'Ngắm tuyến metro',caption:'Đoàn tàu mô phỏng chạy trên cao phía ngoài khu vườn. Tần suất chỉ phục vụ minh họa.',position:[-5.03,1.62,-4.36],target:[0,10,-94]}
 ];
 return {id:'vanthanh',title:'Khu du lịch Văn Thánh',subtitle:'Ao sen · Cầu gỗ · Thủy tạ',scene,shots,spots,walkSpeed:1.87,
 note:'Một lát cắt minh họa của khu du lịch ở 48/10 Điện Biên Phủ, không phải mô hình ga Công viên Văn Thánh. Vị trí tương đối của cầu, ao, chòi, đường tàu cùng vật liệu và nội thất được giản lược; không dùng cảnh này để tìm đường hay xem giờ tàu.',
 source:[
  {title:'Làng du lịch Bình Quới · Ảnh và dịch vụ ở Văn Thánh',url:'https://binhquoi.vn/overview/khu-du-lich-van-thanh/'},
  {title:'Cổng du lịch thành phố · Ao sen, cầu gỗ và vị trí ga gần khu du lịch',url:'https://hello.hochiminhcity.gov.vn/vi/discover/khu-du-lich-van-thanh'},
  {title:'Đơn vị vận hành · Ngắm đường tàu từ cụm chòi Thủy Tạ',url:'https://binhquoi.vn/su-kien-khuyen-mai/'},
  {title:'Mực Tím · Ảnh góc nhìn từ cà phê ở cổng sau',url:'https://muctim.tuoitre.vn/len-lich-kham-pha-cac-quan-ca-phe-ngam-metro-tai-tphcm-101250209183009948.htm'},
  {title:'Ủy ban MTTQ thành phố · Đoàn tàu ba toa trên tuyến số 1',url:'https://ubmttq.hochiminhcity.gov.vn/tin-tuc/chitiet/6906/quan-1-to-chuc-hanh-trinh-thanh-pho-toi-yeu--tham-quan-trai-nghiem-tuyen-metro'}
 ],
 spawn:{position:[.10,1.67,18.92],target:[.06,.67,11.09]},bounds:{min:[-9,-4.6],max:[7,24]},
 allow(x,z){
   if(z>6.09&&z<23.6&&Math.abs(x)<.92)return true;
   if(z>2.96&&z<=6.75&&x>-8.32&&x<6.62)return true;
   if(z>-.61&&z<3.30&&Math.abs(x+6)<.71)return true;
   if(z<-.42&&z>-4.48&&Math.abs(x+6)<1.98&&Math.hypot(x+6.69,z+2.75)>1.41)return true;
   return false;
 },
 animate(t){t=Number.isFinite(t)?t:0;clock.value=t;train.position.x=(((t-27.8)*10.4+150)%300+300)%300-150;}
 };
}
