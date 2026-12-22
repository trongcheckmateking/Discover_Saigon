/* Công xã Paris · an exterior architectural interpretation.
   Field photographs: December 2026 works + an older view of the apse.
   No embedded photographs, inferred private rooms, or downloadable assets. */
export function build(api) {
 const T=api.T,scene=new T.Scene(),p=Math.PI,V=(...q)=>new T.Vector3(...q);
 scene.background=new T.Color(0xaacbe5);scene.fog=new T.Fog(0xd4dbe1,72,198);
 scene.add(new T.HemisphereLight(0xfff7e7,0xc3b19b,1.65));
 const sun=new T.DirectionalLight(0xffe8bf,2.23);sun.position.set(22,33,15);scene.add(sun);
  let seed=152;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const st=new T.MeshStandardMaterial({roughness:.86}),emit=new T.MeshBasicMaterial({toneMapped:false}),m=new T.Object3D(),instances=new Map(),cache=new Map();
 const cube=new T.BoxGeometry(1,1,1),orb=new T.SphereGeometry(1,10,7),small=new T.SphereGeometry(1,6,4),cyl=new T.CylinderGeometry(1,1,1,12),cone=new T.CylinderGeometry(.38,1,1,17);
 function store(g,c,mat){
  const k=g.id+'-'+mat.id;if(!instances.has(k))instances.set(k,{g,mat,list:[]});
  m.updateMatrix();instances.get(k).list.push([m.matrix.clone(),c]);
 }
 function put(g,c,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0,mat=st){
  m.position.set(x,y,z);m.rotation.set(rx,ry,rz,'YXZ');m.scale.set(w,h,d);store(g,c,mat);
 }
 const B=(...v)=>put(cube,...v),S=(...v)=>put(orb,...v),D=(...v)=>put(small,...v),C=(c,x,y,z,r,h)=>put(cyl,c,x,y,z,r,h,r),
 lamp=(x,y,z,r)=>put(orb,0xffe4a3,x,y,z,r,r,r,0,0,0,emit);
 function rod(c,a,b,r=.035){
  a=V(...a);b=V(...b);let dir=b.clone().sub(a);
  m.position.copy(a).lerp(b,.5);m.scale.set(r,dir.length(),r);m.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize());store(cyl,c,st);
 }
 function arc(c,x,y,z,w,h,r,dep,theta=0){
  const id='arc'+Math.round(r/w*1500);
  if(!cache.has(id)){let q=new T.Shape();q.moveTo(1,0);q.absarc(0,0,1,0,p,false);if(r<w){let a=1-r/w;q.lineTo(-a,0);q.absarc(0,0,a,p,0,true)}q.closePath();cache.set(id,new T.ExtrudeGeometry(q,{depth:1,curveSegments:9,bevelEnabled:false}));}
  put(cache.get(id),c,x,y,z,w,h,dep,0,theta);
 }
 function ring(c,x,y,z,w,h,r,tilt=0){
  let k='ring'+Math.round(r/w*900);if(!cache.has(k))cache.set(k,new T.TorusGeometry(1,r/w,5,24));
  put(cache.get(k),c,x,y,z,w,h,w,tilt);
 }
 function bloom(c,x,y,z,r,n=7){
  for(let j=0;j<n;j++){let a=p*2*j/n;D(c,x+Math.cos(a)*r*.52,y+Math.sin(a)*r*.52,z,.49*r,.21*r,.18*r,0,0,a)}
  D(c,x,y,z,.3*r,.3*r,.29*r)
 }

 const sides=[-1,1], brick=0xb96c4e, seam=0xa6543c, cream=0xe3c69d, trim=0xd8b087,dark=0x563e33, glass=0x2e343e,zinc=0x899aaa,tile=0x9b4836,iron=0x3d474f,white=0xe3e5dc;
 const angle=Math.PI/2,stone=0x876457,gold=0xf3b640,scaf=0x566273,plate=0xa5acb1;
 const pointed=new T.CylinderGeometry(.025,1,1,8),cone12=new T.CylinderGeometry(.035,1,1,12);
 const bx=new T.BufferGeometry(); // low-cost, metrically tiled, procedural brick elevations
 let tex=new Uint8Array(256*256*4);
 for(let row=0;row<32;row++)for(let col=0;col<8;col++){
  let bias=rand()*27-13.5;
  for(let i=0;i<8;i++)for(let j=0;j<32;j++){
   const index=((row*8+i)*256+((col*32+j+16*(row%2))%256))*4;
   let n=bias+rand()*18-9;
   const mortar=(i===0||j===0);
   tex[index]=mortar?191:178+n;tex[index+1]=mortar?136:89+n;tex[index+2]=mortar?102:54+n;
   tex[index+3]=255;
  }
 }
 let map=new T.DataTexture(tex,256,256,T.RGBAFormat);
 map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.minFilter=T.LinearMipmapLinearFilter;
 map.magFilter=T.LinearFilter;map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true;
 let xyz=[],uv=[];
 function face(a,b,c,d,w,h){
  for(const v of [a,b,c,a,c,d])xyz.push(...v);
  w/=2.84;h/=4.24;uv.push(0,0,w,0,w,h,0,0,w,h,0,h)
 }
 function wall(x,y,z,w,h,d){
  let u=x-w/2,v=x+w/2,l=y-h/2,r=y+h/2,a=z-d/2,b=z+d/2;
  face([u,l,b],[v,l,b],[v,r,b],[u,r,b],w,h);face([v,l,a],[u,l,a],[u,r,a],[v,r,a],w,h);
  face([v,l,b],[v,l,a],[v,r,a],[v,r,b],d,h);face([u,l,a],[u,l,b],[u,r,b],[u,r,a],d,h);
  face([u,r,b],[v,r,b],[v,r,a],[u,r,a],w,d);
 }
 function panel(x,z,r,h,a,n){
  let nx=Math.sin(a),nz=Math.cos(a),rr=r*Math.cos(p/n)+.007,hw=r*Math.sin(p/n);
  const pt=(t,y)=>[x+rr*nx+t*hw*nz,y,z+rr*nz-t*hw*nx];
  face(pt(-1,0),pt(1,0),pt(1,h),pt(-1,h),hw*2,h)
 }
 function beam(c,a,b,r=.041){
  a=V(...a);b=V(...b);let dir=b.clone().sub(a);
  m.position.copy(a).lerp(b,.5);m.scale.set(r,dir.length(),r);m.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize());store(cube,c,st);
 }
 const tri=new T.Shape();tri.moveTo(-.5,0);tri.lineTo(.5,0);tri.lineTo(0,1);tri.closePath();
 const gable=new T.ExtrudeGeometry(tri,{bevelEnabled:false,depth:1,curveSegments:1});
 // Each feature below is oriented by the outward normal of its wall.
 function W(x,y,z,w,h,a=0,color=glass,slats=false){
  const dx=Math.cos(a),dz=-Math.sin(a),nx=-dz,nz=dx;
  const pos=(u,v)=>[x+u*dx+nx*v,z+u*dz+nz*v];
  function bar(c,u,v,k,b,h,d){const [xx,zz]=pos(u,k);B(c,xx,v,zz,b,h,d,0,a)}
  let radius=w*.5,t=radius*.21;
  bar(color,0,y,0,w,h,.14);
  arc(color,x,y+h/2,z,radius,radius,radius,.074,a);
  for(let s of sides)bar(trim,(radius+t*.5)*s,y,.075,t,h,.22);
  bar(cream,0,y-h/2,.095,w+t*3.1,t*1.3,.332);
  arc(cream,x,y+h/2,z,radius+t,radius+t,t,.19,a);
  if(slats)for(let j=0;j<10;j++)bar(0x9c978c,0,y-h*.43+j*h*.102,.112,w*.934,.116,.139);
  else {
   bar(iron,0,y,.091,.07,h,.056);
   for(let j=0;j<3;j++)bar(iron,0,y+h*(j-1)*.32,.09,w,.061,.048)
  }
 }
 function rose(x,y,z,r,a=0){
  let nx=Math.sin(a),nz=Math.cos(a),dx=nz,dz=-nx;
  put(cyl,glass,x,y,z,r,.15,r,angle,a);
  put(cyl,trim,x+.04*nx,y,z+.04*nz,r*.28,.19,r*.28,angle,a);
  for(let j=0;j<3;j++){
   let q=r*[1.074,.974,.88][j],id='rose'+j;
   if(!cache.has(id))cache.set(id,new T.TorusGeometry(1,[.081,.042,.028][j],6,32));
   put(cache.get(id),j===1?dark:cream,x+nx*.148,y,z+nz*.148,q,q,q,0,a);
  }
  let key='rosepetal';if(!cache.has(key))cache.set(key,new T.TorusGeometry(1,.132,4,14));
  for(let i=0;i<8;i++){
   let t=p*i/4,h=Math.cos(t)*.567*r,b=Math.sin(t)*.567*r;
   put(cache.get(key),trim,x+dx*h+nx*.13,y+b,z+dz*h+nz*.13,r*.222,r*.222,r*.222,0,a);
   beam(cream,[x+nx*.151,y,z+nz*.151],[x+nx*.151+dx*h*1.62,y+b*1.62,z+nz*.151+dz*h*1.62],.053*r)
  }
 }
 function longRoof(x,y,z,w,h,length,yaw=0){
  const roofwidth=Math.hypot(w*.5,h),rotation=Math.atan2(h,w*.5);
  let f=Math.cos(yaw),g=Math.sin(yaw);
  for(let s of sides){
   B(tile,x+s*w*.25*f,y+h*.50,z-s*w*.25*g,roofwidth,.27,length,0,yaw,-s*rotation);
   for(let j=0;j<24;j++){
    let t=(j+.5)/24;
    B(j%3?0xac5339:0xb65d40,x+s*w*.5*f*t,y+h*(1-t)+.167,z-s*w*.5*g*t,.125,.137,length+.04,0,yaw,-s*rotation);
   }
   B(iron,x+s*w*.5*f,y-.06,z-s*w*.5*g,.23,.31,length+.239,0,yaw);
  }
  B(iron,x,y+h+.16,z,.16,.165,length+.27,0,yaw);
  for(let t=-length*.5;t<length*.5;t+=1.13){
   B(iron,x+t*g,y+h+.49,z+t*f,.078,.688,.063,0,yaw);
   D(iron,x+t*g,y+h+.873,z+t*f,.08,.166,.08)
  }
  B(iron,x,y+h+.63,z,.045,.071,length+.12,0,yaw);
 }

 // The nave steps down to arcaded aisles. A cross-gable and the polygonal apse close the rear.
 wall(0,11.47,-40.15,13.94,22.93,71.50);
 wall(0,7.82,-40.15,23.06,15.64,70.28);
 wall(0,4.47,-40.25,30.37,8.94,70.45);
 longRoof(0,22.98,-40.23,14.47,6.35,71.55);
 wall(0,11.48,-54.23,34.18,22.96,13.75);
 longRoof(0,22.97,-54.23,14.19,6.39,34.60,angle);
 for(let s of sides){
  let a=s*angle;
  for(const [x,y,w,h] of [[9.25,16.52,4.87,1.88],[13.47,9.98,4.43,2.19]]){
   B(tile,x*s,y,-40.18,Math.hypot(w,h),.23,70.28,0,0,-s*Math.atan2(h,w));
   for(let j=0;j<11;j++)B(0xb25c3d,(x-w*.5+w*j/11)*s,y+h*.5-h*j/11+.133,-40.18,.112,.131,70.28,0,0,-s*.39);
   B(iron,(x+w*.5)*s,y-h*.5,-40.18,.235,.19,70.33);
  }
  for(let [x,y] of [[7.07,22.82],[11.56,15.43],[15.23,8.81],[15.23,.77],[11.58,11.68],[7,17.92]]){
   for(let j=0;j<2;j++)B(j?trim:seam,x*s,y-j*.219,-40.21,.315,j?.074:.266,70.14);
  }
  for(let z of [-13,-19.24,-25.48,-31.72,-37.96,-44.2,-64.2,-70.44]){
   for(let u of sides){
    W(15.223*s,4.77,z+u*.769,1.19,3.21,a);
    W(7.004*s,19.74,z+u*1.71,1.23,2.92,a,0x9b5139);
   }
   W(7.02*s,19.74,z,1.37,2.92,a,0x605954);
   rose(11.58*s,13.58,z,1.056,a);
   for(let [x,y,h] of [[15.34,4.4,8.8],[11.64,13.58,5.48],[7.07,20.22,5.11]]){
    B(trim,x*s,y,z-3.14,.473,h,.45);B(cream,x*s,y+h*.5,z-3.14,.7,.24,.64);
    B(0x70655b,(x+.29)*s,y,z-3.39,.093,h,.09);
   }
   for(let j=0;j<14;j++)B(0x944739,15.31*s,8.19,z-3.13+.448*j,.189,.279,.213);
  }
  put(gable,brick,17.08*s,22.9,-54.23,13.77,6.41,.14,0,a);
  for(let t of sides){
   let z=-54.23+t*6.28;
   B(trim,17.21*s,11.53,z,.58,23.11,.79);for(let y of [1.14,7.3,14.29,22.49,23.14])B(cream,17.23*s,y,z,.78,.287,.96);
   beam(trim,[17.31*s,22.97,-54.23+6.7*t],[17.31*s,29.11,-54.23],.334);
   W(17.14*s,3.35,-54.23+t*2.22,3.05,5.82,a,0x4b3029);
   arc(trim,17.19*s,6.26,-54.23+t*2.22,2.04,2.06,.145,.23,a);
   for(let j=-1;j<=1;j++)W(17.1*s,10.72,-54.23+t*2.49+j*1.54,1.148,3.28,a,0x8e4738);
  }
  rose(17.17*s,17.29,-54.23,4.13,a);
  arc(dark,17.215*s,16.59,-54.23,5.57,6.44,.23,.28,a);
  arc(cream,17.22*s,16.59,-54.23,5.14,6.06,.181,.32,a);
  rose(17.21*s,24.85,-54.23,1.096,a);
  for(let j=0;j<6;j++)W(s*(1.375+2.019*j),19.91,-47.27,1.59,2.88,0,j%3?0x934633:glass);
 }
 for(let [radius,h,roofH] of [[14.11,9.4,3.1],[11.12,15.55,3.6],[7.2,22.91,6.39]]){
  put(new T.CylinderGeometry(1,1,1,12),brick,0,h*.5,-75.49,radius,h,radius);
  put(cone12,tile,0,h+roofH*.5,-75.49,radius+.25,roofH,radius+.25);
  for(let j=-3;j<3;j++){
   let a=p+(j+.5)*p/6,nx=Math.sin(a),nz=Math.cos(a);
   const rr=radius*.967;
   panel(0,-75.49,radius,h,a,12);
   const m=a+p/12;
   beam(dark,[(radius+.22)*Math.sin(m),h+.05,-75.49+(radius+.22)*Math.cos(m)],[0,h+roofH+.08,-75.49],.131);
   for(let i=1;i<18;i++){
    const v=i/18,d=(radius+.25)*v,b=h+roofH*(1-v)+.056;
    beam(0xaa5237,[d*Math.sin(m-p/6),b,-75.49+d*Math.cos(m-p/6)],[d*Math.sin(m),b,-75.49+d*Math.cos(m)],.092);
   }
   B(trim,radius*Math.sin(a+p/12),h*.50,-75.49+radius*Math.cos(a+p/12),.389,h,.39,0,a);
   B(dark,nx*(rr+.065),h-.12,-75.49+nz*(rr+.065),radius*.535,.221,.199,0,a);
   if(h>10&&h<20)rose(nx*rr,h-2.125,-75.49+nz*rr,1.13,a);
   else W(nx*rr,h-3.168,-75.49+nz*rr,1.66,3.85,a);
  }
 }
 for(let i=-2;i<=2;i++){
  let a=p+i*.536,nx=Math.sin(a),nz=Math.cos(a),x=13.3*nx,z=-75.49+13.3*nz;
  put(pointed,tile,x,10.24,z,4.066,2.75,4.066);
  put(new T.CylinderGeometry(1,1,1,8),brick,x,4.46,z,3.987,8.92,3.987);
  for(let k of [-1,0,1]){
   let t=Math.round(a/(p/4))*p/4+(k+.5)*p/4;
   panel(x,z,3.987,8.92,t,8);
   W(x+Math.sin(t)*3.705,4.61,z+Math.cos(t)*3.705,1.51,3.47,t);
   const b=t+p/8;
   beam(dark,[x+4.09*Math.sin(b),8.9,z+4.09*Math.cos(b)],[x,11.62,z],.124);
   B(iron,x+3.8*Math.sin(t),8.873,z+3.8*Math.cos(t),3.136,.166,.108,0,t);
   B(trim,x+4.006*Math.sin(b),4.337,z+4.006*Math.cos(b),.286,8.674,.30,0,b);
  }
 }
 // Twin bell towers and rose window, partially screened by the restoration scaffold.
 wall(0,11.94,-5.16,14.18,23.88,9.93);
 put(gable,brick,0,23.82,-10.16,14.34,6.78,10.06);
 for(let t of sides){
  beam(cream,[7.11*t,23.87,.108],[0,30.64,.108],.32);
  W(3.73*t,3.26,-.142,2.81,5.16,0,0x392c27);
  for(let j of [0,1,2]) W(t*(.99+j*1.83),10.8,-.159,1.322,3.61,0,0x7e4137);
 }
 W(0,3.26,-.136,3.7,5.16,0,0x4f2e28);
 rose(0,18.11,-.086,4.16);
 put(cyl,cream,0,25.31,.09,1.54,.23,1.54,angle);ring(dark,0,25.31,.24,1.53,1.53,.142);
 for(let i=0;i<12;i++)B(dark,1.203*Math.cos(i*p/6),25.31+1.203*Math.sin(i*p/6),.207,.178,.052,.06,0,0,i*p/6);
 rod(dark,[0,25.31,.262],[.93,25.79,.262],.047);rod(dark,[0,25.31,.254],[-.44,25.84,.254],.073);
 for(let s of sides){
  let x=10.55*s,cz=-4.48;
  wall(x,16.97,cz,8.6,33.94,9.01);
  for(let [y,h,c,w] of [[.75,1.49,stone,9.01],[9.1,.25,cream,8.83],[9.65,.15,trim,8.89],[22.41,.32,cream,8.91],[23.04,.31,trim,8.79],[33.68,.34,cream,9.09],[34.09,.28,dark,9.33]])
   B(c,x,y,cz,w,h,w+.41);
  for(let k=0;k<4;k++){
   let a=k*angle,nx=Math.sin(a),nz=Math.cos(a),xx=x+4.334*nx,zz=cz+4.527*nz;
   for(let u of sides){
    W(xx+nz*1.56*u,27.46,zz-nx*1.56*u,2.18,6.64,a,glass,true);
    W(xx+nz*1.07*u,14.24,zz-nx*1.07*u,1.78,5.55,a);
    B(trim,xx+nz*u*3.975,11.62,zz-nx*u*3.975,.433,21.12,.298,0,a);
   }
   arc(cream,xx,15.51,zz,3.39,4.39,.299,.24,a);rose(xx,18.16,zz,.736,a);
   W(xx,3.42,zz,3.18,5.72,a,0x503629);
   for(let j=-5;j<=5;j++)B(trim,xx+.717*j*nz,33.2,zz-.717*j*nx,.301,.517,.277,0,a);
  }
  put(pointed,zinc,x,45.21,cz,4.66,21.99,4.66);
  for(let i=0;i<8;i++)beam(0xbdc3bb,[x+4.666*Math.sin(i*p/4),34.26,cz+4.666*Math.cos(i*p/4)],[x,56.23,cz],.106);
  for(let u of sides)for(let v of sides)put(pointed,white,x+3.69*u,36.89,cz+3.73*v,.618,5.72,.618);
  S(gold,x,56.25,cz,.24,.24,.24);B(gold,x,58.05,cz,.203,3.73,.184);B(gold,x,58.64,cz,1.85,.174,.155);
 }
 bx.setAttribute('position',new T.Float32BufferAttribute(xyz,3));bx.setAttribute('uv',new T.Float32BufferAttribute(uv,2));bx.computeVertexNormals();
 scene.add(new T.Mesh(bx,new T.MeshStandardMaterial({map,roughness:.94})));

 // A simplified silhouette of the December 2026 worksite, not a construction plan.
 const fabric=new T.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.74,depthWrite:false,roughness:1});
 function rails(x,z,a,length,low,high,count,levels,skirt){
  const c=Math.cos(a),s=Math.sin(a),step=length/count,h=(high-low)/levels;
  const pt=(u,v,k=0)=>[x+c*u+s*k,v,z-s*u+c*k];
  for(let j=0;j<=count;j++)B(scaf,...pt(j*step-length*.5,(low+high)*.5),.078,high-low,.078,0,a);
  for(let k=0;k<=levels;k++){
   const y=low+h*k;
   B(scaf,...pt(0,y),length+.124,.084,.084,0,a);
   if(k===levels)break;
   B(0x677081,...pt(0,y+.91),length,.055,.055,0,a);
   if(k%2===0)B(0x808990,...pt(0,y,-.57),length,.083,1.2,0,a);
   if(skirt&&((k<9&&k%2===1)||k===10||k===13))put(cube,0xbec6cb,...pt(0,y+.78,.064),length,1.55,.031,0,a,0,fabric);
   if(skirt){
    B(0x565f67,...pt(0,y+.38,.08),length,.183,.078,0,a);
    B(plate,...pt(0,y+1.512),length,.069,.066,0,a);
    if(k%2===0)for(let l=0;l<count;l++){
     const u=l*step-length*.5;
     beam(scaf,pt(u+.327,y+.983,.11),pt(u+step*.74,y+1.988,.11),.064);
    }
   }
   for(let j=0;j<count;j+=3){
    const l=j*step-length*.5;
    beam(plate,pt(l,y,.088),pt(l+step,y+h,.088),.077);
    if(j+2<=count)beam(scaf,pt(l+step,y+h),pt(l+step*2,y),.064);
   }
  }
 }
 rails(0,2.56,0,33.29,.17,36.61,14,16,true);
 rails(0,1.29,0,32.171,.17,36.61,17,16,false);
 for(let i=0;i<8;i++){
  const x=-14.2+i*4.072;
  B(0x6a7680,x,18.13,2.72,.17,36.26,.145);
  B(0x505862,x+.195,18.13,2.72,.076,36.26,.067);
 }
 for(let x of [-14.24,-9.47,9.47,14.24]){
  put(cube,0x939da5,x,9.093,2.631,2.09,17.79,.055,0,0,0,fabric);
 }
 for(let t of sides){
  for(let j=0;j<6;j++){
   let off=2.83+j*.234;
   beam(0x646b74,[10.56*t+off-3.28,60.929,-2.03],[16.45*t+off-3.28,36.6,.614],.024);
  }
 }
 for(let t of sides){
  rails(16.72*t,-4.17,t*angle,13.7,.17,36.61,6,16,true);
  rails(9.11*t,-11.03,p,15.13,.17,34.3,7,15,false);
  let x=10.55*t;
  for(let j=0;j<4;j++){
   const a=j*angle;
   for(let [l,y1,y2,count,n] of [[9.83,34.36,40.53,4,3],[7.28,40.53,47.79,3,4],[5.28,47.79,53.67,3,3],[3.23,53.67,61.23,2,4]]){
    rails(x+Math.sin(a)*l*.5,-4.48+Math.cos(a)*l*.5,a,l,y1,y2,count,n,false)
   }
  }
  rails(t*17.01,-15.99,t*angle,9.21,.17,13.79,4,6,false);
  rails(t*17.9,-63.74,t*angle,4.09,.17,18.27,2,8,false);
  B(0x467871,t*18.27,1.046,-46.59,.16,2.13,103.48);
  for(let j=0;j<27;j++){
   B(0x486761,t*18.38,1.15,4.58-j*3.87,.156,2.3,.135);
   B(0x899389,t*18.39,2.16,2.66-j*3.87,.14,.115,3.89);
  }
 }
 B(0xcdc6b4,0,1.16,4.644,36.68,2.31,.192);
 for(let j=-6;j<=6;j++){
  B(0x467875,j*2.791,1.15,4.76,2.69,1.96,.055);
  B(0xbbc7be,j*2.79,1.16,4.79,2.56,1.66,.037);
 }
 // Square, verges and park around the marble monument.
 B(0x777872,0,-.193,-6,420,.365,380);
 B(0xa99c88,0,-.029,-45.6,40.11,.095,104.02);
 for(let s of sides){
  B(0xb5ab99,20.03*s,.055,-46.91,.24,.187,107.06);
  B(0xb8ab98,44.58*s,.065,-11.6,14.7,.2,199.88);
  for(let j=0;j<27;j++)B(0xd7d1b9,29.43*s,.001,-102+j*7.51,.178,.013,3.48);
  for(let j=0;j<11;j++)B(0xd6cdb7,s*29.05,.007,9.67+j*.76,16.35,.013,.413);
 }
 for(let i=-4;i<=4;i++)B(0xe0d8bf,4.32*i,.006,12.87,2.08,.014,.136);
 B(0x979e7d,0,.043,59,40.08,.19,75.42);
 B(0x76974d,0,.127,59.1,39.38,.11,74.71);
 for(let j=0;j<31;j++)for(let k=0;k<3;k++){
  B([0x9d9a91,0x9f9c92,0xa9a597,0xb0aea5][(j*37+k*13)%4],(k-1)*1.877,.172,22.55+j*2.38,1.86,.08,2.366);
 }
 const park=43.75;
 for(let j=0;j<15;j++){
  const z=23.64+4.54*j;
  for(let s of sides)B(0xc6bca4,s*2.986,.199,z,.163,.056,4.547);
 }
 for(let j=0;j<25;j++){
  const x=(j-12)*1.453;
  B(0x94958f,x,.236,park,.043,.01,3.67);
 }

 put(cyl,0xaaa89e,0,.141,park,13.49,.17,13.49);
 B(0xa6a59d,0,.173,park,39.76,.12,3.77);
 put(cyl,0x89877c,0,.289,park,5.94,.14,5.94);
 put(cyl,0x507235,0,.366,park,5.71,.16,5.71);
 for(let j=0;j<65;j++){
  let a=j*2*p/65;
  D([0x45662e,0x4c7239,0x638141][j%3],Math.cos(a)*5.21,.563,park+Math.sin(a)*5.21,.665,.322,.659);
  D([0xdf6573,0xf3ce93,0xf5e5bb][j%3],Math.cos(a)*5.22,.838,park+Math.sin(a)*5.25,.132,.104,.12);
 }
 for(let j=0;j<24;j++){
  let a=j*2*p/24;
  D(0x446d37,Math.cos(a)*2.13,.775,park+Math.sin(a)*2.13,.74,.596,.66);
  D(0xd27066,Math.cos(a)*2.15,1.29,park+Math.sin(a)*2.12,.151,.155,.135);
 }
 for(let [r,y,h,c] of [[1.57,.58,.44,stone],[1.37,.996,.4,0x774936],[1.13,1.22,.15,stone],[.98,2.022,1.56,0x844d3e],[1.091,2.79,.201,0x583f35],[1.21,3.01,.23,0xaa7964],[1.025,3.2,.163,0x6d4b3c],[.809,3.37,.176,white]])
  C(c,0,y,park,r,h);
 S(white,0,3.54,park,.675,.37,.69);
 put(new T.CylinderGeometry(.71,.52,1,16),white,0,5.059,park,1,2.796,.88);
 S(white,0,6.43,park,.639,.657,.484);
 S(0xd2d8d2,0,6.97,park-.049,.409,.588,.381);
 S(0xf3ebdb,0,7.016,park+.177,.253,.345,.238,.12);
 for(let s of sides){
  for(let j=0;j<4;j++){
   const dx=(.075+.145*j)*s;
   rod(j%2?0xd7ddd7:white,[dx*.73,3.72,park+.397-j*.035],[dx,6.22,park+.416-j*.05],.073);
  }
  rod(white,[s*.46,6.59,park],[s*.66,6.06,park+.135],.189);
  rod(white,[s*.66,6.06,park+.135],[s*.061,6.34,park+.538],.158);
  S(0xf2eddf,s*.068,6.46,park+.568,.109,.222,.093);
  rod(white,[s*.32,7.219,park+.089],[s*.551,6.593,park+.264],.122);
 }
 // Street trees and skyline are visual context, not a measured street map.
 for(let s of sides){
  for(let j=0;j<15;j++){
   let x=s*(43.57+rand()*2.38),z=81.71-j*12.04,y=7.7+rand()*2.62;
   C(0x614f3f,x,y*.395,z,.284,y*.79);
   put(cyl,0x8d8777,x,.17,z,3.76,.015,4.623);
   for(let k=0;k<6;k++){
    let A=k*1.047+.564*j,X=x+2.75*Math.cos(A),Z=z+2.75*Math.sin(A),Y=y+rand()*2.09;
    rod(0x685747,[x,4.61,z],[X,Y,Z],.14);
    D([0x506849,0x618254,0x496743,0x63845a][k%4],X,Y,Z,3.61,2.77,3.41);
   }
   D(0x73905e,x,y+2.8,z,4.42,2.455,4.426);
  }
  for(let k=0;k<8;k++){
   let x=s*(55+rand()*4.6),z=70.65-k*23,h=10+rand()*19.4;
   B([0xadafa7,0xd4bb90,0xc6c6bb][k%3],x,h/2,z,15.62,h,22.46);
   for(let i=0;i<Math.floor((h-1.5)/3.8);i++){
    B(0x686e70,x-s*7.83,2.48+3.8*i,z,.132,1.93,20.6);
    B(0xb2a794,x-s*7.93,1.42+3.8*i,z,.29,.193,21.37);
   }
   for(let j=0;j<8;j++)B(0xc9baa6,x-s*8.01,h*.5,z-9.99+j*2.87,.37,h,.39);
  }
  for(let j=0;j<4;j++){
   let x=s*19.48,z=5.3-j*27;
   C(iron,x,4.99,z,.082,9.98);
   for(let t of sides){
    beam(iron,[x,9.73,z],[x+t*2.55,10.68,z],.115);
    B(iron,x+t*2.86,10.66,z,.81,.171,.243);
   }
  }
 }
 B(0x5c9d99,31.13,26.5,-128.96,25.61,53,26.85);
 for(let i=0;i<17;i++)B(0x61918f,31.13,2.76+3.01*i,-115.48,25.94,.238,.339);
 B(0x7ca5a2,31.13,53.02,-129,26.15,.53,27.41);
 for(let j=0;j<14;j++){
  let t=j*2.12+1.294,r=8.0+rand()*4.5;
  let x=r*Math.cos(t),z=park+r*Math.sin(t);
  if(Math.abs(x)<2.36)continue;put(cyl,0x7d7b70,x-.29,.246,z-.27,.47,.012,.25,0,-.52);
  let skin=[0xad7659,0xd3a585,0x9b6545][j%3],shirt=[0xeadcc1,0x6a8994,0xe4c4aa,0x995f56][j%4];
  for(let s of sides){rod(0x3a434b,[x+s*.13,.251,z],[x+s*.104,1.02,z+.035*s],.092);
   rod(skin,[x+s*.22,1.438,z],[x+s*.306,1.061,z-.102],.055)}
  D(shirt,x,1.254,z,.273,.391,.188);D(skin,x,1.743,z,.151,.196,.144);D(0x342b29,x,1.835,z+.015,.165,.139,.164);
 }

 for(let j=-4;j<=4;j++){
  let x=j*22.36,z=-125.6,h=12.5+rand()*21.7;
  if(j===1||j===2)continue;
  B(j%2?0xbdc4c4:0xafa89e,x,h*.5,z,22.02,h,18.61);
  for(let i=0;i<h-3;i+=3.8)B(0x899699,x,2.32+i,z+9.37,20.88,1.68,.18);
 }
 for(let j=-6;j<=6;j++){
  let x=j*7.795,z=-106.31;
  C(0x645447,x,4.57,z,.195,9.14);
  for(let t=0;t<3;t++)D(0x547457,x+rand()*3.01,9.44+rand()*1.84,z+rand()*1.84,4.53,3.43,4.46)
 }
 for(const {g,mat,list} of instances.values()){
  const mesh=new T.InstancedMesh(g,mat,list.length);
  for(let i=0;i<list.length;i++){mesh.setMatrixAt(i,list[i][0]);mesh.setColorAt(i,new T.Color(list[i][1]))}
  mesh.instanceMatrix.needsUpdate=true;
  if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
  scene.add(mesh);
 }
 const shot=(time,position,target,title,caption,cut=false)=>({time,position,target,title,caption,cut});

 const shots=[
  shot(0,[-15.09,7.44,78.78],[0,24.34,0],'Công trường Công xã Paris','Từ công viên nhìn về nhà thờ gạch đỏ xây trong giai đoạn 1877–1880. Hai tháp chuông cao gần 60 m.'),
  shot(5.2,[.20,2.89,64.32],[0,23.29,-.91],'Hai đỉnh tháp','Hai thánh giá mạ vàng được lắp lại ngày 19/3/2026. Giàn giáo vẫn bao quanh mặt tiền vào tháng 12.'),
  shot(10.42,[8.46,4.43,53.58],[-.43,6.63,42.56],'Đức Mẹ Hòa Bình','Tượng đá cẩm thạch ở công viên phía trước nhà thờ, trên trục nhìn giữa hai tháp.'),
  shot(15.52,[24.62,12.97,32.4],[0,21.8,-2.45],'Mặt tiền đang trùng tu','Công trình trùng tu bắt đầu năm 2017. Việc tham quan bên trong còn hạn chế; hành trình này chỉ đi phía ngoài.'),
  shot(20.63,[33.08,17.78,6.29],[9.8,17.31,-12.55],'Qua góc tháp chuông','Sau giàn giáo là các tầng tường gạch để trần. Vòm cửa màu sáng nổi rõ ở mặt hông.'),
  shot(25.87,[33.67,12.78,-22.44],[11.82,13.61,-34.59],'Nhịp cửa mặt bên','Cửa vòm đôi ở dưới, ô tròn ở giữa và dãy vòm cao sát mái. Bên trong nhà thờ có cửa kính màu.'),
  shot(30.01,[36.13,15.18,-47.64],[1.9,15.46,-53.14],'Cánh ngang','Ô cửa hoa hồng lớn nằm giữa mảng tường hồi, phía dưới là các cửa vòm nhỏ.'),
  shot(34.84,[36.78,15.58,-92.79],[.43,13.68,-65.35],'Phần hậu cung','Mái ngói hạ dần qua các lớp tường đa giác. Những khối nhỏ hơn quây lấy phần hậu cung.')
 ];
 const spots=[shots[1],shots[2],shots[5]].map(({title,caption,position,target})=>({title,caption,position,target}));
 return {id:'ducba',title:'Nhà thờ Đức Bà',subtitle:'1 Công xã Paris · Ngoại thất trong thời gian trùng tu',
  source:[
   {title:'Cổng du lịch TP.HCM · lịch sử, kiến trúc và giới hạn tham quan',url:'https://hello.hochiminhcity.gov.vn/vi/discover/nha-tho-duc-ba'},
   {title:'Tuổi Trẻ · ảnh giàn giáo và mặt bên ngày 8/12/2026',url:'https://tuoitre.vn/nha-tho-duc-ba-sai-gon-trung-tu-den-dau-sau-hon-9-nam-100261208140334498.htm'},
   {title:'Tổng Giáo phận Sài Gòn · công trình trùng tu, 9/12/2026',url:'https://tgpsaigon.net/bai-viet/tgp-sai-gon-mung-le-duc-maria-vo-nhiem-nguyen-toi-va-thap-sang-nha-tho-chinh-toa-duc-ba-94236'},
   {title:'TomW712 · ảnh mặt hậu từ đường Lê Duẩn',url:'https://commons.wikimedia.org/wiki/File:Saigon_Notre-Dame_Basilica_from_L%C3%AA_Du%E1%BA%A9n_St.jpg'}
  ],
  note:'Ngoại thất mô phỏng theo ảnh trùng tu tháng 12/2026 và ảnh tư liệu mặt hậu. Gạch, tượng, giàn giáo và phố xung quanh đã giản lược; không tái dựng nội thất hoặc tuyến tham quan thực tế.',
  scene,shots,spots,spawn:{position:[2.68,1.87,67.8],target:[0,21.7,0]},bounds:{min:[-37,-96],max:[37,84]},
  allow(x,z){return (z>7.53||Math.abs(x)>20.81)&&Math.hypot(x,z-park)>6.12}
 };
}

