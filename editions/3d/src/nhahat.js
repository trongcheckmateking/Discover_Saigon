/* Procedural Lam Sơn theatre, hand-modeled against front and reverse views.
   Exterior, foyer and auditorium are separate vignettes, not an architectural survey. */
export function build(api) {
 const T=api.T,scene=new T.Scene(),p=Math.PI,V=(...q)=>new T.Vector3(...q);
 scene.background=new T.Color(0x9abcd3);scene.fog=new T.Fog(0xd8d4c8,45,110);
 scene.add(new T.HemisphereLight(0xfff4e5,0xb9a699,1.71));
 const sun=new T.DirectionalLight(0xffedcb,1.85);sun.position.set(-17,28,17);scene.add(sun);
 let zone=0;
 const levels=[new T.Group(),new T.Group(),new T.Group()];scene.add(...levels);
 levels[0].name='Công trường Lam Sơn';levels[1].name='Khán phòng';levels[2].name='Đại sảnh';
 const light=(x,y,z,v,d)=>{let l=new T.PointLight(0xffc582,v,d,2);l.position.set(x,y,z);levels[z<-50?2:z<-10?1:0].add(l)};
 for(let x of [-4.66,0,4.66])light(x,3.056,-65.154,23,8.16);
 for(let x of [-10.08,10.08])light(x,4.167,-65,18,6.86);
 light(0,7,-23,144,21);light(0,6,-32,136,18);light(0,5,-13,83,14);light(0,6,2,22,9);
 let seed=152;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const st=new T.MeshStandardMaterial({roughness:.86}),emit=new T.MeshBasicMaterial({toneMapped:false}),m=new T.Object3D(),instances=new Map(),cache=new Map();
 const cube=new T.BoxGeometry(1,1,1),orb=new T.SphereGeometry(1,10,7),small=new T.SphereGeometry(1,7,4),cyl=new T.CylinderGeometry(1,1,1,14),cone=new T.CylinderGeometry(.38,1,1,17);
 function store(g,c,mat){
  const k=zone+'-'+g.id+'-'+mat.id;if(!instances.has(k))instances.set(k,{g,mat,list:[],zone});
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
  if(!cache.has(id)){let q=new T.Shape();q.moveTo(1,0);q.absarc(0,0,1,0,p,false);if(r<w){let a=1-r/w;q.lineTo(-a,0);q.absarc(0,0,a,p,0,true)}q.closePath();cache.set(id,new T.ExtrudeGeometry(q,{depth:1,curveSegments:20,bevelEnabled:false}));}
  put(cache.get(id),c,x,y,z,w,h,dep,0,theta);
 }
 function ring(c,x,y,z,w,h,r,tilt=0){
  let k='ring'+Math.round(r/w*900);if(!cache.has(k))cache.set(k,new T.TorusGeometry(1,r/w,6,36));
  put(cache.get(k),c,x,y,z,w,h,w,tilt);
 }
 function bloom(c,x,y,z,r,n=7){
  for(let j=0;j<n;j++){let a=p*2*j/n;D(c,x+Math.cos(a)*r*.52,y+Math.sin(a)*r*.52,z,.49*r,.21*r,.18*r,0,0,a)}
  D(c,x,y,z,.3*r,.3*r,.29*r)
 }
 const sides=[-1,1], plaster=0xdbb8a2,pink=0xd3a995,cream=0xf1dfc8,white=0xf7ebd8,relief=0xe1cbb3,stone=0x967e6b,roof=0x47444d,
 iron=0x2e2930,glass=0x25303b,bronze=0x59433a,gold=0xbc8c4f,black=0x17171e;
 B(0x8d8174,0,-.25,0,180,.35,165);B(0x797770,0,-.062,17.2,82,.095,15.6);
 B(0xb4aa9c,0,-.09,4,70,.17,11);
 for(let x=-21;x<=21;x+=1.75)for(let z=0;z<9;z+=1.15)B([0xb9aca0,0xc2b5a7,0xc6b9a9,0xc1b5aa][Math.floor(rand()*4)],x,.003,z,1.739,.017,1.143);
 B(0xb5aa99,0,-.025,9.31,69,.12,.3);
 for(let x=-36;x<36;x+=4.7)B(0xd3cdb9,x,-.008,17,2.6,.012,.115);
 B(0xbaa99c,0,-.10,31,81,.21,12);B(0x86926f,0,-.06,41,104,.12,8);
 for(let i=0;i<11;i++){
  const w=21.7-.337*i,z=5.48-.35*i,y=(i+1)*.19;
  B(0x917e76,0,y/2,z-1.8,w,y,3.60);B(i%2?0xbbada0:0xc5b7aa,0,y,z-.187,w+.05,.059,.393);
  B(0x685956,0,y-.059,z-.017,w,.037,.016);
 }
 B(0xb4a699,0,2.082,-.51,18.3,.069,4.94);B(0x675049,0,1,-4.1,29.66,2,8.22);
 B(0xae8979,0,8.18,-7.31,29.22,15.91,6.89);
 for(const sx of sides)B(0xb59883,sx*14.15,7.95,-28.53,.34,14.5,34.3);
 B(roof,0,14.98,-28,28.65,1.16,35.5);
 for(const s of sides){
  for(let i=0;i<5;i++)B([stone,0x967c6c,0x9d8474,0xaa907c,0xc1ad98][i],s*12.3,.21+i*.418,.03,4.71,.405,.39);
  for(let i=0;i<4;i++)B(0xbfa997,s*7.14,.23+.481*i,.50,4.10,.47,1.08);
  B(pink,s*11.98,7.95,-2.19,5.75,11.80,4.37);
  B(plaster,s*6.87,7.9,-1.45,4.5,11.93,4.78);
  for(let j=0;j<4;j++){
   let y=[2.12,2.37,2.64,2.91][j],c=[cream,relief,white,cream][j];
   B(c,s*11.78,y,.06,6.26,j%2?.14:.23,.34);B(c,s*6.85,y,.99,4.58,j%2?.15:.24,.41);
  }
  for(let x of [9.28,14.26]){B(0xd0a58f,s*x,7.71,.19,.58,9.63,.32);for(let y of [3.1,11.97,12.19])B(cream,s*x,y,.25,.82,.18,.47)}
  const wx=s*11.86;
  B(stone,wx,6.91,.13,2.68,4.76,.26);arc(stone,wx,9.29,.05,1.34,1.49,1.34,.26);
  B(glass,wx,6.99,.307,2.32,4.59,.12);arc(glass,wx,9.27,.28,1.16,1.28,1.16,.12);
  for(let t of sides)B(cream,wx+t*1.3,6.89,.404,.19,4.8,.24);
  B(cream,wx,4.46,.397,3.09,.23,.31);B(relief,wx,4.26,.32,2.58,.11,.2);
  for(let j=0;j<4;j++)B(iron,wx,5.1+j*.98,.39,2.31,.067,.073);
  B(iron,wx,6.86,.41,.058,4.56,.07);
  for(let j=0;j<5;j++){let a=j*p/4;rod(iron,[wx,9.24,.413],[wx+1.12*Math.cos(a),9.24+1.26*Math.sin(a),.413],.036);}
  arc(white,wx,9.27,.327,1.47,1.59,.23,.24);arc(cream,wx,9.27,.5,1.28,1.40,.071,.055);
  bloom(white,wx,11,.47,.271);bloom(white,wx,4,.37,.315,6);
  for(let t of sides)rod(relief,[wx+t*1.05,4.31,.39],[wx+t*.18,3.90,.38],.054);
  const px=s*7.63;
  B(cream,px,7.47,1.088,2.18,8.92,.21);B(pink,px,7.58,1.218,1.91,8.54,.12);
  B(plaster,px,7.56,1.284,1.7,8.31,.026);
  for(let dy of sides)for(let dx of sides)bloom(relief,px+dx*.65,7.59+dy*3.95,1.326,.154,5);
  ring(cream,px,8.62,1.36,.54,.76,.072);ring(white,px,8.62,1.39,.40,.57,.032);
  for(let k=0;k<22;k++){let a=2*p*k/22;D(cream,px+Math.cos(a)*.68,8.62+Math.sin(a)*.91,1.395,.18,.082,.077,0,0,a+.56)}
  bloom(white,px,8.6,1.44,.29);
  for(let t of sides){rod(relief,[px+t*.19,7.75,1.37],[px+t*.48,6.69,1.36],.04);for(let j=0;j<8;j++)D(cream,px+t*(.56-.058*j),6.72+.105*j,1.4,.12,.055,.056,0,0,-t*.63)}
  B(cream,px,4.31,1.29,1.90,2.2,.10);B(pink,px,4.30,1.38,1.57,1.91,.094);
  ring(cream,px,4.57,1.46,.43,.63,.069);bloom(white,px,4.45,1.5,.37,8);
  for(let t of sides)bloom(cream,px+.51*t,3.84,1.48,.25);
  for(const cx of [4.69,5.86]){
   const xx=s*cx;
   B(cream,xx,2.52,1.45,1.15,.82,1.05);
   C(relief,xx,3.02,1.46,.642,.14);C(cream,xx,3.19,1.46,.56,.23);C(white,xx,7.63,1.46,.477,8.66);
   for(let i=0;i<8;i++){let a=p*i/7;C(relief,xx+.479*Math.cos(a),7.46,1.46+.479*Math.sin(a),.014,8.15)}
   for(let j=0;j<4;j++)C(j%2?white:relief,xx,11.87+j*.17,1.46,.50+j*.048,.15);
   for(let i=0;i<8;i++){let a=2*p*i/8;D(cream,xx+.52*Math.cos(a),12.18,1.46+.52*Math.sin(a),.109,.28,.14,0,a,.21*Math.sin(a))}
   B(cream,xx,12.67,1.36,1.32,.28,1.38);
  }
  for(const [cy,h,d,c] of [[12.21,.18,.49,white],[12.46,.14,.63,relief],[12.71,.18,.69,cream],[13.54,.42,.70,plaster],[13.83,.17,.89,white],[14.12,.24,.99,cream],[14.33,.11,1.08,relief],[14.49,.16,1.13,white]]){
   B(c,s*11.94,cy,.075,5.91,h,d);B(c,s*7.58,cy,1.00,3.17,h,d);
  }
  for(let i=0;i<15;i++)B(white,s*(9.24+i*.388),13.95,.45,.15,.30,.36);
  for(let t of sides)for(let i=0;i<7;i++)D(relief,wx+t*(.28+.152*i),13.14+Math.sin(i*.45)*.13,.305,.195,.074,.085,0,0,t*.32);
  bloom(white,wx,13.12,.34,.28);
  for(const [x0,x1,z] of [[6.07,9.06,1.27],[9.22,14.66,.38]]){
   B(cream,s*(x0+x1)/2,15.41,z,x1-x0+.37,.186,.32);
   for(let x=x0;x<=x1;x+=.275){C(relief,s*x,14.97,z,.052,.86);D(white,s*x,15.06,z,.087,.137,.087)}
  }
  B(roof,s*11.87,16.26,-.71,6.02,3.80,.38,-.42);
  for(let j=0;j<12;j++)B(iron,s*11.89,14.65+.28*j,.163-.125*j,6.06,.04,.10);
  B(black,s*11.88,18.06,-1.46,6.02,.168,.55);B(roof,s*11.88,16.22,-6,6.02,3.61,8.72);
  B(black,s*11.9,16.69,-.51,1.21,1.06,.49,-.38);
  arc(black,s*11.90,17.05,-.76,.67,.42,.67,.29);B(iron,s*11.90,16.75,-.25,.72,.83,.079);
  for(let k=0;k<8;k++){
   let zz=-6.3-k*4.72;
   B(plaster,14.66*s,6.05,zz,.26,11.64,4.68);
   B(cream,15.01*s,6.72,zz-2.04,.51,11.53,.48);B(cream,14.94*s,12.48,zz,.77,.38,4.85);
   B(glass,14.86*s,7,zz,.26,4.95,1.91);
   arc(glass,14.93*s,9.46,zz,.95,1.02,.95,.06,s*p/2);arc(cream,15.03*s,9.43,zz,1.16,1.23,.17,.14,s*p/2);
   for(let t of sides)B(cream,14.98*s,6.98,zz+t*1.04,.22,5.07,.16);
   B(cream,14.99*s,4.43,zz,.44,.19,2.34);
   for(let j=0;j<4;j++)B(iron,15.02*s,5.1+j*1.13,zz,.055,.05,1.91);
  }
 }
 for(let t of sides){
  B(roof,t*6.60,17.02,-1.03,4.76,5.92,.48,-.48);
  for(let j=0;j<18;j++)B(iron,t*6.60,14.58+j*.28,.404-.147*j,4.76,.041,.15);
  B(roof,t*6.60,17.03,-3.22,4.76,5.33,1.86);
 }
 B(roof,0,17.03,-8.03,17.96,5.33,7.95);B(iron,0,19.71,-2.31,18.1,.135,.49);
 B(roof,0,19.1,-2.94,8.65,1.18,2.42);
 B(0xb49580,0,15.44,-3.82,8.87,5.26,.15);
 for(const x of [-6.52,6.52])C(iron,x,21.03,-2.53,.025,2.89);
 B(0x806454,0,7.14,-3.86,9.01,10.66,.14);
 for(let x of [-2.73,0,2.73]){
  B(black,x,3.98,-3.761,2.43,3.69,.142);B(glass,x,8.9,-3.747,2.43,4.92,.16);
  for(let t of sides){
   B(bronze,x+1.2*t,7.07,-3.56,.115,9.75,.21);
   B(0x3e312c,x+t*.561,4.02,-3.652,1.042,3.54,.092);
   B(0x21232b,x+t*.56,4.43,-3.595,.82,2.24,.049);
   B(0x271f23,x+t*.56,2.81,-3.596,.83,.69,.056);
   B(0x775943,x+t*.077,3.49,-3.561,.036,.56,.069);
   S(gold,x+t*.11,3.49,-3.517,.061,.044,.052);
  }
  for(let j=0;j<=3;j++)B(bronze,x,7.08+1.1*j,-3.62,2.4,.086,.19);
  B(bronze,x,8.93,-3.61,.078,4.88,.15);arc(bronze,x,10.3,-3.6,1.12,.99,.044,.13);
 }
 B(white,0,6.14,-.71,8.97,.54,5.23);B(relief,0,5.80,1.72,8.97,.224,.51);
 for(let j=0;j<3;j++)B([cream,relief,white][j],0,6.04+j*.14,1.93,9.19,.089,.31+j*.055);
 for(let z of [1.89,-.44,-2.68])B(cream,0,5.75,z,9,.09,.17);
 for(let t of sides){B(cream,t*1.36,8.92,-3.19,.32,5.06,.34);B(white,t*1.36,11.4,-3.18,.56,.27,.59)}
 B(iron,0,7.38,1.89,9.06,.117,.148);B(bronze,0,6.52,1.86,9.01,.113,.107);
 for(let i=-17;i<=17;i++){B(iron,i*.252,6.94,1.86,.042,.86,.083);if(i%2===0)ring(iron,i*.252,6.94,1.87,.188,.322,.025)}
 for(const s of sides){
  let x=s*1.44,z=1.31;
  B(stone,x,2.5,z,1.13,.86,.93);B(relief,x,2.95,z,1.22,.15,1.08);B(cream,x,3.095,z,.79,.16,.68);
  put(cone,white,x+s*.044,3.86,z,.398,1.44,.288,0,0,s*.063);
  for(let i=0;i<6;i++){let a=.14+i*.55;rod(relief,[x+.35*Math.cos(a),3.18,z+.25*Math.sin(a)],[x+.144*Math.cos(a),4.45,z+.112*Math.sin(a)],.043)}
  S(cream,x,4.62,z,.237,.462,.23,0,0,.08*s);S(white,x,4.87,z,.308,.211,.208);
  S(white,x+.035*s,5.2,z+.03,.166,.22,.171);S(cream,x+.018*s,5.3,z-.02,.199,.166,.207);
  for(let t of sides){
   let a=[x+t*.235,4.92,z],b=[x+t*.443,5.27,z+.135],d=[x+t*.297,5.66,z+.102];
   rod(white,a,b,.098);rod(cream,b,d,.078);S(cream,...b,.107,.105,.097);S(white,...d,.09,.076,.112);
  }
  B(white,x,5.725,z,.97,.132,.86);B(relief,x,5.84,z,1.22,.123,1.1);
 }
 bloom(white,0,6.11,2.22,.27,8);
 arc(0x667b70,0,11.57,-3.711,4.22,4.05,4.22,.28);
 for(let j=0;j<5;j++)arc([relief,bronze,0xa76950,cream,0xa77348][j],0,11.58,-3.39,4.16-j*.26,4.01-j*.25,.08,.15);
 for(let j=0;j<17;j++){
  let a=j*p/16;
  rod(gold,[.021,11.62,-3.19],[3.57*Math.cos(a),11.62+3.42*Math.sin(a),-3.19],.035);
  bloom(j%2?plaster:0xc17c62,3.06*Math.cos(a),11.6+2.92*Math.sin(a),-3.19,.163,6);
 }
 arc(0x325e63,0,11.6,-3.11,1.91,1.77,1.91,.10);
 for(const s of sides)rod(gold,[-1.30*s,11.87,-2.98],[0,12.82,-2.98],.069);
 rod(cream,[-1.30,11.87,-2.98],[1.30,11.87,-2.98],.079);B(cream,0,11.59,-3.13,8.46,.17,.44);
 arc(0xb59381,0,12.63,-3.64,5.16,5.88,.93,5.06);
 for(let k=0;k<9;k++)arc(k%2?relief:0xb09682,0,12.63,-3.64+k*.549,4.35,4.985,.135,.09);
 for(let i=1;i<27;i++){let a=i*p/27;rod(cream,[4.21*Math.cos(a),12.63+4.87*Math.sin(a),-3.31],[4.21*Math.cos(a),12.63+4.87*Math.sin(a),1.36],.036)}
 for(let j=0;j<6;j++)arc([relief,white,cream,pink,white,relief][j],0,12.67,1.37+j*.088,6.22-.31*j,6.97-.359*j,.4,.46);
 arc(white,0,12.69,1.97,6.05,6.80,.089,.15);
 for(let j=0;j<37;j++){let a=(j+.5)*p/37;D(cream,5.44*Math.cos(a),12.66+6.03*Math.sin(a),2.106,.076,.078,.086)}
 for(let j=0;j<13;j++){let a=(j+.6)*p/13.2;bloom(white,5.64*Math.cos(a),12.7+6.27*Math.sin(a),2.08,.193,6)}
 S(cream,0,19.48,2.10,.83,.98,.44);ring(white,0,19.5,2.45,.66,.79,.093);bloom(white,0,19.45,2.55,.45);
 for(let s of sides){
  S(cream,s*.88,19.63,2.11,.322,.751,.317,0,0,-s*.32);S(white,s*.79,20.35,2.16,.198,.25,.231);
  for(let j=0;j<7;j++){let t=j/7;S(j%2?relief:white,s*(1.39+.51*t),19.51+.99*t,2.03,.735+.19*t,.126,.177,0,0,s*(.15+.72*t))}
  for(let j=0;j<4;j++)D(white,s*(1.04+.187*j),18.77-.095*j,2.17,.173,.111,.123,0,0,s*.32);
  rod(white,[0,21.32,1.79],[s*.521,20.05,1.91],.053);
 }
 C(white,0,20.34,1.86,.077,1.88);S(white,0,21.38,1.86,.097,.175,.12);
 // A restrained skyline and shaded trees frame the building, not landmark replicas.
 for(let s of sides){
  for(let i=0;i<4;i++){
   const x=s*(20+i*.7),z=3-i*8;
   C(0x594638,x,3.1,z,.165,6.2);
   for(let j=0;j<6;j++){
    let a=j*p/3,x1=x+Math.cos(a)*1.66,z1=z+Math.sin(a)*1.45,y=4.68+rand()*2.5;
    rod(0x685641,[x,2.5,z],[x1,y,z1],.08);
    S([0x627753,0x637248,0x78875e,0x526646][j%4],x1,y,z1,1.6,1.4,1.45);
   }
   S(0x728054,x,7.3,z,2.26,1.3,2.27);
  }
  for(let j=0;j<8;j++){
   const x=s*(25+rand()*7.5),z=-30+j*8.4,h=12+rand()*23;
   B([0xb8b6ac,0x77929b,0xa7b2b2,0x968f89][j%4],x,h/2,z,7,h,7.72);
   for(let yy=4;yy<h;yy+=2.2)B(0x657d87,x-s*3.52,yy,z,.13,.95,6.6);
  }
  for(let i=0;i<4;i++){
   let x=s*(16.2+i*4.1);
   C(iron,x,1.85,7,.075,3.70);C(iron,x,.28,7,.197,.56);lamp(x,3.89,7,.243);
  }
 }
 zone=1;
 // Auditorium: two galleries, red seating blocks and an open proscenium.
 const upholstery=0x9b2630,deepRed=0x5c1420,wood=0x885439,wall=0xe5c7a3;
 B(wood,0,-.055,-23.2,20,.12,23.6);
 for(let j=0;j<68;j++)B(j%3===0?0x996443:0x9f6b4a,0,.011,-11.62-j*.304,18.9,.011,.29);
 for(let z=-15;z>=-29;z-=2.6){
  for(let j=0;j<3;j++)for(let t of sides)B(bronze,.183*t,.029,z-.68*j,.515,.009,.032,0,t*.78);
 }
 B(wall,0,6.75,-11.52,20,13.49,.27);B(0xe4c092,0,12.12,-22.07,21,.26,22.2);
 for(let s of sides){
  B(wall,s*9.73,6.05,-22.7,.47,12.09,22.38);
  for(let dy of [0,3.63]){
   for(let j=0;j<7;j++){
    let z=-13.42-2.59*j;
    B(cream,s*9.46,dy+1.82,z,.26,2.56,1.97);
    B(0xb18565,s*9.31,dy+1.84,z,.157,2.13,1.47);
    for(let i=0;i<6;i++)B(i%2?0x99584b:0xb9785d,s*(9.208-.022*(i%2)),dy+1.84,z-.57+.23*i,.119,2.07,.231);
    B(white,s*9.27,dy+3.02,z,.45,.24,2.075);B(white,s*9.29,dy+.655,z,.421,.19,1.96);
    C(cream,s*9.35,dy+1.8,z-1.27,.119,3.51);lamp(s*9.06,dy+2.7,z-1.236,.092);
   }
  }
  for(let y of [3.41,3.72,7.07,7.52,10.41,11.81]){
   B(cream,9.35*s,y,-22.73,.54,.19,21.22);
   B(relief,9.22*s,y+.128,-22.73,.44,.08,21.22);
  }
  for(let i=0;i<6;i++){
   let z=-14.10-i*2.96;
   C(gold,7.65*s,11.88,z,.64,.052);C(0xf9ddb0,7.65*s,11.83,z,.496,.045);
   C(0xc69350,7.65*s,11.69,z,.038,.242);lamp(s*7.65,11.54,z,.148);
  }
  for(let k=0;k<5;k++)C(cream,s*8.89,5.68,-13.36-k*3.85,.119,11.36);
 }
 for(let r of [3.7,3.88,4.22,4.35])ring(r<4?cream:gold,0,11.82,-22.83,r,r*1.44,.065,p/2);
 for(let i=0;i<18;i++){
  let a=i*p/9;lamp(3.93*Math.cos(a),11.73,-22.8+5.66*Math.sin(a),.095);
 }
 C(0xcc9851,0,11.93,-22.8,.79,.084);C(gold,0,11.47,-22.8,.047,.91);
 S(0xf5d6a3,0,10.89,-22.8,.69,.25,.69);lamp(0,10.67,-22.8,.182);
 function chair(x,y,z,a){
  // The cushioned backs tilt away from the stage.
  const c=Math.cos(a),s=Math.sin(a);
  B(bronze,x,y+.32,z,.51,.58,.37,0,a);
  B(upholstery,x,y+.493,z-.053,.554,.135,.492,0,a);
  B(deepRed,x+.235*s,y+.705,z+.235*c,.568,.682,.125,.092,a);
  S(upholstery,x+.235*s,y+1.018,z+.235*c,.282,.098,.068,.09,a);
  for(let t of sides)B(wood,x+.287*t*c,y+.665,z-.287*t*s,.041,.077,.54,0,a);
 }
 for(let j=0;j<13;j++){
  let z=-28.74+j*.973;
  for(let side of sides)for(let k=0;k<11;k++){
   let x=side*(1.029+k*.648);chair(x,.022,z-.0115*x*x,.019*x);
  }
 }
 for(let tier=0;tier<2;tier++){
  let y=3.44+tier*3.65;
  B(wood,0,y-.20,-13.22,18.5,.38,3.44);
  for(let j=0;j<32;j++){
   const a=-p/2+(j+.5)*p/32;
   const x=8.30*Math.sin(a),z=-20.33+5.12*Math.cos(a)+tier*.27;
   const yaw=-Math.atan2(-5.12*Math.sin(a),8.3*Math.cos(a));
   let w=Math.hypot(8.30*Math.cos(a),5.12*Math.sin(a))*p/32+.023;
   B(cream,x,y+.194,z,w,.85,.193,0,yaw);
   for(let h of [-.19,.564])B(relief,x,y+h,z,w+.035,.102,.261,0,yaw);
   B(iron,x,y+.689,z,w+.04,.061,.099,0,yaw);
   B(wood,x+.49*Math.sin(yaw),y-.118,z+.49*Math.cos(yaw),w+.105,.234,1.09,0,yaw);
   if(j%2===0)D(gold,x-.094*Math.sin(yaw),y+.184,z-.094*Math.cos(yaw),.097,.115,.093);
  }
  for(let row=0;row<2;row++)for(let k=0;k<22;k++){
   const x=(k-10.5)*.623;
   chair(x,y+.072+row*.17,-14.34+row*.77-.022*x*x+tier*.22,.026*x);
  }
  for(let s of sides){
   B(cream,8.17*s,y+.156,-22.43,.31,.832,4.47);B(iron,8.17*s,y+.65,-22.43,.19,.091,4.48);
   B(wood,s*8.77,y-.151,-22.43,1.41,.245,4.58);
   for(let j=0;j<5;j++)chair(8.77*s,y+.015,-21.12-.7*j,s*1.3);
  }
  for(let j=-2;j<=2;j++){
   B(cream,j*3.58,y+1.50,-11.71,2.55,2.32,.23);
   B(j===0?glass:deepRed,j*3.58,y+1.52,-11.89,2.17,2,.19);
  }
 }
 for(let j=-2;j<=2;j++){
  B(cream,j*3.58,1.57,-11.7,2.59,3,.26);
  B(j%2?0xf5cc9c:deepRed,j*3.58,1.47,-11.91,1.82,2.72,.21);
 }
 // Stage opening with two white recessed boxes, folded valance and hem tassels.
 B(black,0,6.18,-41.95,19,12.38,.48);
 B(black,0,10.58,-36.62,16.14,.25,10.86);
 // Concert setup suggested by a photograph of orchestra rehearsal; not permanent furniture.
 for(let j=0;j<32;j++)B(j%3===0?0x5e443c:0x564038,0,1.278,-30.34-j*.36,15.45,.011,.355);
 for(const s of sides)for(let row=0;row<3;row++)for(let k=0;k<3;k++){
  let a=-s*(.34+k*.245-row*.066),c=Math.cos(a),t=Math.sin(a),x=s*(1.68+k*1.29+.28*row),z=-32.37-1.75*row+.187*k*k;
  B(iron,x,1.744,z,.478,.115,.458,0,a);B(0x262125,x-.216*t,2.06,z-.216*c,.497,.417,.095,-.105,a);
  for(let q of sides){
   let xx=x+q*.19*c,zz=z-q*.19*t;
   for(let back of sides){
    rod(0x6a5d54,[xx+back*.219*t,1.282,zz+back*.219*c],[xx+back*.143*t,1.711,zz+back*.143*c],.017);
   }
   rod(iron,[xx-.16*t,1.716,zz-.16*c],[xx-.21*t,2.15,zz-.21*c],.019);
  }
  let X=x+.675*t,Z=z+.675*c;
  C(iron,X,1.898,Z,.021,.978);
  for(let j=0;j<3;j++)rod(iron,[X,1.536,Z],[X+.294*Math.cos(j*2.094),1.284,Z+.294*Math.sin(j*2.094)],.018);
  B(0x24232a,X,2.371,Z,.637,.397,.048,.365,a);
  B(0x373436,X-.09*t,2.193,Z-.09*c,.667,.032,.127,.365,a);
  if((k+row)%2===0){
   B(0xd7c9b6,X-.038*t,2.382,Z-.038*c,.56,.369,.011,.365,a);
   for(let j=0;j<5;j++)B(0x8f8272,X-(.102-j*.023)*t,2.275+j*.054,Z-(.102-j*.023)*c,.5,.009,.011,.365,a);
  }
 }
 for(let z of [-34.1,-38.6]){
  B(iron,0,7.65,z,14.51,.104,.131);B(iron,0,7.92,z,14.51,.104,.131);
  for(let i=-8;i<=8;i++){
   let x=i*.758;
   rod(iron,[x,7.66,z],[x+.34,7.91,z],.022);
   B(0x3d373b,x,7.47,z,.284,.301,.385,.49);
   put(cyl,0xc5945f,x,7.311,z+.096,.105,.03,.105,-.62);
  }
 }
 for(let k=-23;k<=23;k++){
  B(k%2?0x211e25:0x1a181e,k*.319,4.74,-41.44+(k%2)*.06,.326,6.92,.17);
 }
 B(0x5b382f,0,.615,-35.93,16,1.226,11.55);
 B(0x332d2e,0,1.24,-35.92,15.92,.075,11.71);
 for(let j=-4;j<=4;j++){B(0x764438,j*.944,.65,-30.123,.891,1.085,.127);B(0x854e3c,j*.944,.638,-30.034,.744,.858,.051)}
 for(let s of sides){
  for(let i=0;i<6;i++){B(wood,s*5.67,.10+i*.195,-28.82-.279*i,1.49,.22,.32);B(bronze,s*5.67,.216+i*.195,-28.695-.279*i,1.53,.025,.048)}
  B(black,s*7.67,6.14,-36.63,.37,12,10.74);
  B(wall,s*7.98,5.9,-31.43,3.47,11.8,.99);
  B(0x835943,s*7.92,5.31,-30.82,1.47,6.59,.43);
  for(let yy of [2.1,5.7]){
   B(deepRed,s*7.86,yy,-30.57,1.71,1.97,.11);
   put(cyl,cream,s*7.79,yy-.33,-30.53,1.15,.74,1.05);
   C(relief,s*7.79,yy+.039,-30.53,1.19,.11);
  }
  for(let x of [6.57,8.95]){C(cream,s*x,4.96,-30.41,.278,9.56);C(relief,s*x,9.56,-30.41,.41,.31);C(cream,s*x,9.89,-30.41,.479,.23)}
  for(let j=0;j<6;j++)B(j%2?0x6e1926:0x460f1c,s*(6.1-j*.126),5.34,-31.06+j*.011,.135,8,.16);
 }
 B(wall,0,10.84,-31.87,19.38,2.7,1.02);
 B(deepRed,0,8.72,-31.06,12.64,2.23,.374);
 for(let j=0;j<60;j++)S(j%2?0x821a28:0x6b1521,-6.05+j*.205,8.73,-30.824,.162,1.11,.135);
 for(let j=0;j<10;j++){
  S(0x761927,-5.52+j*1.22,7.77,-30.71,.643,.34,.219);
  C(gold,-6.135+j*1.22,7.33,-30.63,.023,.37);
  put(cone,gold,-6.135+j*1.22,7.185,-30.63,.046,.129,.046);
 }
 for(let j=0;j<4;j++)arc(j%2?white:relief,0,8.86,-30.72-.26*j,6.89,2.41,.47,.327);
 for(let j=0;j<23;j++){let a=(j+.5)*p/23;D(gold,6.67*Math.cos(a),8.86+2.34*Math.sin(a),-30.335,.073,.073,.074)}

 // The reverse photograph shows arched ceiling ribs, golden swags across the balconies
 // and a line of stage luminaires above the rear gallery.
 for(let z of [-17.069,-28.065]){
  for(let s of sides){
   const x=5.784*s;
   if(z>-20){
    C(cream,x,8.556,z,.128,2.67);
    for(let k=0;k<4;k++)C(k%2?gold:cream,x,9.47+k*.09,z,.141+.029*k,.083);
   }
   B(relief,7.347*s,10.486,z,3.24,.187,.324);
   B(white,7.347*s,10.612,z,3.24,.119,.286);
  }
  for(let i=0;i<4;i++)arc([cream,white,relief,cream][i],0,9.581,z-.073*i,5.951-.105*i,2.342-.095*i,.144,.202);
 }
 for(let sx of sides){
  for(let i=0;i<4;i++){
   let z=-15.483-4.423*i;
   arc(cream,8.693*sx,9.833,z,2.186,1.893,.134,.202,-sx*p/2);
   arc(white,8.624*sx,9.833,z,2.074,1.806,.093,.194,-sx*p/2);
   C(cream,sx*8.72,8.541,z-2.128,.123,2.763);
  }
  for(let y of [2.1,5.7]){
   // Chairs behind the semicircular parapet, seen from the opposite gallery.
   for(let u of sides){
    let x=7.813*sx+u*.338;
    chair(x,y+.073,-30.167,sx*1.159);
   }
   for(let j=0;j<14;j++){
    const a=(j+.5)*p/14;
    const x=sx*7.79+1.117*Math.cos(a),z=-30.53+1.009*Math.sin(a);
    C(gold,x,y+.171,z,.017,.237);D(cream,x,y-.353,z,.039,.121,.032);
    if(j>0)rod(iron,[x,y+.27,z],[sx*7.79+1.117*Math.cos(a-p/14),y+.27,-30.53+1.009*Math.sin(a-p/14)],.023)
   }
   arc(cream,sx*7.86,y+.841,-30.479,1.011,1.071,.147,.157);
   arc(white,sx*7.86,y+.847,-30.37,.906,.991,.074,.068);
   for(let t of sides)C(white,sx*7.86+t*.955,y+.441,-30.353,.076,1.073);
  }
  for(let j=0;j<2;j++){
   let x=sx*6.87,z=-20.16-j*5.14;
   for(let k=0;k<3;k++)C([cream,relief,gold][k],x,11.923-.048*k,z,.852-.116*k,.052);
   C(wall,x,11.766,z,.454,.062);lamp(x,11.563,z,.116);
  }
 }
 for(let i=0;i<36;i++){
  let a=i*p/18,x=4.128*Math.cos(a),z=-22.8+5.923*Math.sin(a);
  D(i%3===0?gold:white,x,11.826,z,.153,.065,.085,0,-a+.67)
 }
 for(let j=0;j<12;j++){
  let a=j*p/6;
  D(cream,.976*Math.cos(a),11.797,-22.8+.976*Math.sin(a),.34,.117,.14,0,-a);
  D(gold,.799*Math.cos(a),11.742,-22.8+.799*Math.sin(a),.105,.086,.103)
 }
 for(let tier=0;tier<2;tier++){
  let y=3.44+tier*3.65;
  const P=(a,b)=>[8.139*Math.sin(a),y+b,-20.33+4.971*Math.cos(a)+tier*.27];
  for(let j=0;j<24;j++){
   let a0=-p/2+j*p/24;
   let A=P(a0,.412);D(white,...A,.081,.09,.067);
   for(let i=1;i<=5;i++){
    let t=i/5,Q=P(a0+t*p/24,.402-.183*Math.sin(t*p));
    rod(tier===0?0xcbac79:0xe2c39a,A,Q,.023);A=Q;
   }
  }
  for(let k=-2;k<=2;k++){
   for(let t of sides)B(gold,k*3.58+t*.817,y+1.538,-12.004,.043,1.94,.049);
   B(cream,k*3.58,y+2.625,-11.995,2.528,.188,.193);
  }
 }
 B(iron,0,9.862,-16.894,10.813,.07,.073);
 for(let j=-7;j<=7;j++){
  let x=.709*j;
  B(iron,x,9.691,-16.884,.03,.341,.031);
  B(black,x,9.538,-16.931,.23,.207,.314,-.35);
  put(cyl,0xa07849,x,9.46,-17.078,.076,.03,.076,1.138);
 }

 // Stand-alone foyer. Its arrangement is read along the long axis in Portcoast's survey photo 057.
 // Keeping a separate local set avoids inventing a passage to the stalls, stage or upper boxes.
 zone=2;
 const fz=-65,crimson=0x77121b,wine=0x510617,velvet=0x8b1523,ochre=0xb58049,oak=0x603725,
  fresco=0xe8d2ad,ivory=0xffebcf,satin=0xf4dbb0,fine=0xd2ae80,stucco=0xd2bb9a;
 const polished=new T.MeshStandardMaterial({roughness:.225,metalness:.11}),
  brass=new T.MeshStandardMaterial({roughness:.34,metalness:.33});
 const crystal=new T.OctahedronGeometry(1,0),disc=new T.CylinderGeometry(1,1,1,64);
 function gem(c,x,y,z,w,h,light=false){put(crystal,c,x,y,z,w,h,w,0,0,0,light?emit:polished)}
 function fBox(c,x,y,off,w,h,d,rx=0,ry=0,rz=0){B(c,x,y,fz+off,w,h,d,rx,ry,rz)}
 function brassPole(x,y,z,r,h){put(cyl,0xc39349,x,y,z,r,h,r,0,0,0,brass)}
 const rr=new T.TorusGeometry(1,.036,5,26),slim=new T.TorusGeometry(1,.024,4,27);
 // Polished stone borders remain visible alongside the red runner and the stair treads.
 fBox(0x6f5447,0,-.084,0,26,.16,8.55);
 for(let ix=-10;ix<=10;ix++)for(let iz=-5;iz<=5;iz++){
  let x=ix*.78,z=iz*.777;
  if(Math.abs(x)<6.91&&Math.abs(z)<2.4)continue;
  let c=[0xb89975,0xd2b795,0xc0a383,0xb79977][Math.floor(4*rand())];
  put(cube,c,x,.003,fz+z,.776,.029,.773,0,0,0,polished)
 }
 fBox(crimson,0,.033,-.257,14.59,.046,5.236);
 fBox(0xb08d60,0,.052,2.351,13.94,.019,.027);fBox(0xb08d60,0,.052,-2.858,13.94,.019,.024);
 const med=fz-.172;
 for(let [r,y,c] of [[1.65,.061,0x704825],[1.606,.069,0xe0b57b],[1.551,.077,0xefe1bd],[.415,.096,0xf5e8cd]])
  put(disc,c,0,y,med,r,.009,r,0,0,0,polished);
 const point=new T.Shape();point.moveTo(0,0);point.lineTo(1,0);point.lineTo(.343,.164);point.closePath();
 const half=new T.ShapeGeometry(point);
 const halfMirror=half.clone().scale(1,-1,1);
 const claret=new T.MeshStandardMaterial({roughness:.304,side:T.DoubleSide});
 for(let j=0;j<8;j++){
  let a=p*j/4;
  for(let s of sides){
   let m1=1.498,m2=1.498;
   m.position.set(0,.086,med);m.rotation.set(-p/2,0,a);m.scale.set(m1,m2,1);
   store(s<0?halfMirror:half,s<0?0xaa5331:0x673f30,claret);
  }
 }
 for(let t of sides){
  fBox(0xaf9674,0,3.62,4.89*t,26.751,7.35,.21);
  fBox(0xbca37d,13.19*t,3.57,0,.274,7.286,10.08);
  fBox(0xd0b38c,10.03*t,5.379,3.521,5.982,2.931,.427);
  fBox(0xe3c39a,10.03*t,5.379,-3.36,6.06,2.928,.397);
  fBox(0xb7a183,8.214*t,5.679,0,.123,1.633,7.618);
  for(let u of sides){
   fBox(cream,10.71*t,1.552,u*2.66,3.54,2.707,.231);
   fBox(0x812028,11.35*t,3.22,u*2.511,2.548,.109,.105);
   fBox(oak,12.068*t,4.113,u*1.227,.946,.056,.073);
   fBox(ochre,12.16*t,3.896,u*1.227,.752,.415,.047);
  }
 }
 fBox(0xcdb596,0,6.978,0,27.2,.18,10.46);
 fBox(fresco,0,2.48,-3.46,26,5.07,.36);
 fBox(fresco,0,2.61,4.313,26,5.49,.31);
 fBox(0xf7e6bf,0,4.94,.04,16.36,.27,7.713);
 for(let s of sides){
  // Paired pilasters and a fluted rail at the edge of each coffer.
  for(let [d,y,h,w,c] of [[2.96,4.77,.1,.187,ivory],[2.774,4.781,.067,.054,ochre],[3.18,4.601,.201,.174,ivory],[3.28,4.432,.087,.211,fine]]){
   fBox(c,0,y,d*s,15.31,h,w)
  }
  fBox(cream,0,.13,3.185*s,15.29,.221,.201);
  fBox(0xc3ab8b,0,.256,3.219*s,15.29,.071,.227);
  for(let t of sides){
   let x=t*5.622;
   fBox(cream,x,2.374,s*3.087,.913,4.571,.282);
   fBox(relief,x,2.386,s*2.904,.756,3.211,.078);
   fBox(white,x,2.395,s*2.855,.641,3.061,.074);
   for(let i=0;i<16;i++){
    let a=i*p/8;
    D(ivory,x+.26*Math.cos(a),2.412+.989*Math.sin(a),fz+2.752*s,.14,.116,.061,0,0,a*.73);
   }
   for(let j=0;j<3;j++)fBox(j%2?fine:ivory,x,4.214+j*.146,s*3.047,1.011+j*.064,.145,.553);
  }
 }
 // Dark glazed door leaves opposite the short flight of carpeted steps.
 for(let j=-1;j<=1;j++){
  let x=j*2.848;
  fBox(0x4b362e,x,1.803,-3.245,2.424,3.497,.174);
  for(let t of sides){
   let u=x+t*.552;
   fBox(0x271b22,u,1.762,-3.121,1.038,3.288,.132);
   fBox(0x483236,u,1.914,-3.044,.911,2.636,.065);
   put(cube,0x30212b,u,1.872,fz-2.998,.846,2.511,.022,0,0,0,polished);
   for(let i=0;i<2;i++)fBox(0x5d3e36,u+t*(.368-i*.024),1.931,-2.962,.012,2.163,.018);
   fBox(0x692530,u,1.07,-2.976,.798,.535,.018);
   fBox(oak,u,1.377,-2.948,.938,.076,.058);
   fBox(oak,u,2.756,-2.948,.938,.082,.056);
   fBox(oak,u,.422,-2.981,.928,.373,.072);
   brassPole(x+t*.142,1.277,fz-2.891,.027,.611);
   for(let y of [.986,1.548])rod(ochre,[x+t*.142,y,fz-2.891],[x+t*.142,y,fz-3.027],.021);
   for(let k=0;k<3;k++)fBox([satin,ivory,fine][k],x+t*(1.171+.073*k),1.868,-3.134+.046*k,.077,3.688,.181);
   for(let k=0;k<4;k++)fBox(k%2?fine:ivory,x+t*1.283,3.528+.084*k,-3.036,.327+.066*k,.083,.369);
  }
  for(let k=0;k<4;k++)fBox([ivory,fine,satin,ivory][k],x,3.552+.104*k,-3.067,2.659+.099*k,.107,.376+.06*k);
 }
 arc(cream,0,3.925,fz-3.218,1.15,.666,1.15,.294);
 arc(ivory,0,3.893,fz-2.971,1.221,.711,.124,.181);
 bloom(fine,0,4.209,fz-2.773,.296,8);
 for(let t of sides)for(let j=0;j<6;j++)D(ochre,t*(.251+.103*j),4.184-.029*j,fz-2.861,.119,.044,.053,0,0,t*.45);
 for(let i=0;i<5;i++){
  let z=2.103+.267*i,y=.059+.151*(i+1);
  fBox(wine,0,y/2,z,8.564,y,.292);
  fBox(velvet,0,y,z,8.483,.036,.291);
  for(let t of sides){
   put(cube,t>0?0xd1b088:0xb49575,t*4.337,y*.5+.069,fz+z,.298,y+.098,.307,0,0,0,polished);
  }
 }
 fBox(crimson,0,.796,3.746,8.726,.097,.998);
 // Deep arched reveals and square coffers around the entrance, as seen from the foyer.
 for(let j=-1;j<=1;j++){
  let x=2.791*j;
  fBox(0x53463d,x,2.267,4.083,2.28,2.917,.147);
  for(let t of sides){
   fBox(0x31282a,x+t*.52,2.311,3.967,.934,2.772,.069);
   fBox(0x584842,x+t*.51,2.517,3.906,.827,2.008,.064);
   fBox(gold,x+t*.115,1.97,3.837,.041,.448,.073);
   fBox(fresco,x+t*1.269,2.051,3.638,.412,2.514,1.011);
   fBox(cream,x+t*1.264,2.067,3.114,.515,2.51,.201);
   for(let i=0;i<5;i++){
    const y=1.119+i*.467;
    fBox(white,x+t*1.264,y,2.966,.431,.398,.095);
    put(cyl,satin,x+t*1.264,y,fz+2.889,.136,.068,.136,p/2);
   }
   fBox(cream,x+t*1.245,3.311,3.405,.571,.167,1.166);
  }
  for(let k=0;k<3;k++)arc([fresco,white,fine][k],x,3.292,fz+3.116-.094*k,1.439-.031*k,1.402-.029*k,k===0?.421:.088,k===0?.892:.113);
  for(let k=0;k<9;k++){
   const a=(k+.5)*p/9;
   put(cyl,ivory,x+1.232*Math.cos(a),3.31+1.206*Math.sin(a),fz+3.051,.118,.157,.118,p/2);
  }
 }

 // Relief and tiers of cut crystal: faceted drops, illuminated bands and brass stems.
 function chandelier(x,scale){
  let z=fz-.154,ceiling=4.769;
  const Y=v=>ceiling+v*scale;
  const pos=(a,r,h)=>[x+Math.cos(a)*r*scale,Y(h),z+Math.sin(a)*r*scale];
  for(let [r,h,c] of [[.666,-.007,ivory],[.468,-.053,fine],[.342,-.077,cream],[.168,-.129,ochre]]){
   put(disc,c,x,Y(h),z,r*scale,.057*scale,r*scale,0,0,0,brass);
  }
  for(let k=0;k<12;k++){
   let a=k*p/6;
   D(k%2?fresco:cream,...pos(a,.65,-.009),.23*scale,.062*scale,.105*scale,0,-a);
  }
  brassPole(x,Y(-.46),z,.038*scale,.781*scale);
  for(let i=0;i<7;i++){
   const a=i*2*p/7;
   put(cyl,0xffecbf,...pos(a,.091,-.383),.023*scale,.477*scale,.023*scale,0,0,0,polished)
  }
  for(let [r,h,count] of [[.249,-.588,14],[.462,-.731,18],[.341,-.802,14],[.464,-1.103,18],[.608,-1.204,24],[.704,-1.316,27],[.625,-1.429,24],[.489,-1.535,19],[.321,-1.634,14],[.154,-1.727,9]]){
   put(rr,ochre,x,Y(h),z,r*scale,r*scale,r*scale,p/2,0,0,brass);
   put(slim,0xffe3a1,x,Y(h-.023),z,(r+.012)*scale,(r+.012)*scale,(r+.012)*scale,p/2,0,0,emit);
   for(let k=0;k<count;k++){
    let a=2*p*k/count;
    gem(k%2?0xffe1a2:0xfff5d7,...pos(a,r-.009,h-.041),.044*scale,.089*scale,k%3!==1);
   }
  }
  for(let j=0;j<18;j++){
   let a=j*2*p/18;
   rod(ochre,pos(a,.251,-.748),pos(a,.475,-1.16),.011*scale);
   for(let k=0;k<4;k++)gem(k%2?0xffdb9b:0xffefbc,...pos(a,.239+.055*k,-.823-k*.096),.028*scale,.065*scale,k%3===0)
  }
  gem(0xffedc2,x,Y(-1.81),z,.094*scale,.159*scale,true);
 }
 for(let x of [-4.66,0,4.66]){
  for(let n=0;n<3;n++){
   for(let t of sides){
    let w=1.981-.116*n,h=2.757-.118*n,y=4.776+n*.007;
    fBox([fine,white,fine][n],x+t*w,y,-.124,.038,.067,2*h);
    fBox([fine,white,fine][n],x,y,-.124+t*h,w*2,.067,.038);
   }
  }
  for(let s of sides)for(let t of sides)for(let n=0;n<5;n++){
   let a=n*p*.125;
   D(n%2?fresco:fine,x+s*(1.623-.329*Math.sin(a)),4.731,fz-.123+t*(2.329-.295*Math.cos(a)),.122,.064,.075,0,-a)
  }
  chandelier(x,x===0?1.09:.811);
 }
 for(let x of [-7.16,-2.315,2.315,7.16]){
  fBox(fresco,x,4.57,0,.39,.362,6.59);
  for(let s of sides){
   fBox(cream,x+.196*s,4.461,0,.063,.087,6.55);
   fBox(ivory,x,4.33,s*2.933,.573,.354,.786);
   for(let j=0;j<4;j++)fBox(cream,x,4.032+.062*j,s*(3.129-j*.051),.436+.025*j,.081,.371+j*.062);
  }
 }
 for(let t of sides){
  let x=6.863*t;
  for(let s of sides){
   const z=fz+s*1.978;
   C(stucco,x,2.384,z,.222,4.48);
   for(let [h,r,w,c] of [[.126,.343,.147,ivory],[.248,.296,.095,fine],[.326,.268,.066,white],[4.192,.256,.078,cream],[4.371,.326,.214,fresco],[4.503,.407,.084,ivory]])
    C(c,x,h,z,r,w);
   for(let i=0;i<8;i++){
    let a=i*p/4;
    D(cream,x+.257*Math.cos(a),4.331,z+.257*Math.sin(a),.076,.129,.058,0,-a)
   }
   fBox(fresco,10.391*t,3.242,s*2.78,4.782,6.54,.226);
   fBox(white,9.81*t,2.494,s*2.619,3.84,.112,.152,0,0,t*.51);
   fBox(satin,11.54*t,4.251,s*2.37,1.213,4.023,.384);
   C(fine,8.118*t,2.141,fz+s*1.51,.123,4.224);
   lamp(8.319*t,1.798,fz+s*2.527,.105);
  }
  // The last visible stair tread is the limit of the model; no access is implied past it.
  fBox(0xcab493,12.706*t,3.715,0,.335,7.58,6.988);
  fBox(0xf5dcb0,t*10.244,6.59,0,5.638,.182,6.778);
  fBox(crimson,12.035*t,3.508,0,1.098,.174,2.731);
  let count=19;
  for(let k=0;k<count;k++){
   const x=t*(7.143+.24*k),y=.067+.183*(k+1),w=k===0?3.205:k===1?2.87:2.414;
   fBox(k%2?wine:0x620d17,x,y*.5,0,.248,y,w);
   fBox(velvet,x,y-.007,0,.261,.029,w+.023);
   fBox(0xb9272a,x-t*.122,y-.016,0,.025,.038,w+.028);
   for(let u of sides){
    if(k===0)continue;
    const z=fz+u*1.166;
    brassPole(x,y+.426,z,.021,.858);
    C(bronze,x,y+.077,z,.053,.163);
    put(rr,ochre,x,y+.504,z,.106,.191,.131,0,0,t*.475,brass);
    if(k%3===0)gem(0xeeb762,x,y+.773,z,.05,.08);
   }
  }
  for(let u of sides){
   let z=fz+u*1.165;
   const A=(i,j)=>[t*(7.383+.24*i),.433+.183*i+j,z];
   for(let k=0;k<9;k++){
    const x=t*(7.549+.481*k),h=.997+.363*k;
    put(slim,0xb07c3e,x,h,z,.153,.222,.183,0,0,t*.528,brass);
    gem(0xc79754,x,h,z,.045,.082);
    for(let v of sides){
     const posX=x+v*.116;
     put(rr,0xad7038,posX,h+t*v*.079,z,.067,.064,.071,0,0,0,brass);
    }
   }
   for(let h of [.067,.203,.75,.883])rod(h===.883?oak:ochre,A(0,h),A(17.83,h),h===.883?.046:.02);
   brassPole(7.381*t,.826,z,.078,.895);
   for(let [yy,r] of [[.464,.155],[.543,.121],[.778,.097],[1.143,.096],[1.254,.114]])C(ochre,7.381*t,yy,z,r,.068);
   S(0xc49751,7.381*t,1.352,z,.103,.128,.103);
  }
 }
 for(const {g,mat,list,zone} of instances.values()){
  const mesh=new T.InstancedMesh(g,mat,list.length);
  for(let i=0;i<list.length;i++){mesh.setMatrixAt(i,list[i][0]);mesh.setColorAt(i,new T.Color(list[i][1]))}
  mesh.instanceMatrix.needsUpdate=true;
  if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
  levels[zone].add(mesh);
 }
 // The camera cuts between independently documented views; don't draw the other rooms.
 scene.onBeforeRender=(_renderer,_scene,camera)=>{
  let k=camera.position.z<-50?2:camera.position.z<-10?1:0;
  for(let i=0;i<3;i++)levels[i].visible=k===i
 };
 const shot=(time,position,target,title,caption,cut=false)=>({time,position,target,title,caption,cut});
 const shots=[
  shot(0,[16,8.8,31.4],[0,9.45,-2.0],'Từ Công trường Lam Sơn','Nhà hát khánh thành năm 1900, cạnh đường Đồng Khởi.'),
  shot(5.7,[2.24,5.7,26.22],[0,9.8,.28],'Mặt tiền nhìn thẳng','Vòm lớn nhô ra giữa hai cánh đối xứng, nổi bật dưới mái dốc sẫm màu.'),
  shot(11.6,[-3.38,11.15,15.18],[.84,13.67,.17],'Ô cửa hình quạt','Phía sau lớp vòm nổi là ô trang trí hình quạt và ban công song sắt.'),
  shot(16.2,[-2.98,5.53,9.04],[.72,4.85,.80],'Tượng đỡ ban công','Hai tượng nữ giơ tay đỡ ban công ngay trên cửa vào.'),

  shot(19.56,[.12,3.68,4.97],[0,4.06,-3.12],'Ngưỡng cửa','Nhà hát cao hơn mặt đường khoảng 2 m. Hai lớp cửa giúp giảm tiếng xe vọng vào.'),
  shot(20.29,[-6.617,1.764,-65.034],[1.87,1.985,-65.127],'Đại sảnh · Từ đầu thang','Các ô cửa kính nằm bên trái. Phía đối diện, bậc thảm đỏ dẫn lên dãy cửa vòm.',true),
  shot(24.81,[-3.396,1.61,-64.237],[.496,2.913,-65.218],'Đèn chùm pha lê','Nhìn lên giữa những đường gờ nổi trên trần: các tầng pha lê thu dần về một giọt sáng ở đáy đèn.'),
  shot(29.19,[-1.805,1.812,-64.725],[.877,.696,-65.242],'Sảnh lát đá granite','Dưới đèn là thảm đỏ với họa tiết tám cánh. Viền đá đánh bóng vẫn lộ ra sát bậc thang.'),
  shot(32.62,[4.585,1.757,-65.254],[9.813,2.371,-64.996],'Chân cầu thang','Cầu thang ở hai đầu sảnh có tay vịn sẫm màu và lan can kim loại uốn hoa văn.'),
  shot(33.36,[.11,8.98,-14.11],[0,3.37,-26.06],'Lầu hai · Toàn khán phòng','Từ trên cao, hai khối ghế đỏ tách nhau bởi một lối đi thẳng hướng về sân khấu.',true),
  shot(37.494,[4.779,7.81,-16.798],[-4.478,5.624,-29.771],'Các lô hai bên','Để ý phần lan can trắng nhô ra sát rèm nhung, khác với dãy ghế chạy cong phía sau khán phòng.'),
  shot(40.65,[2.057,5.758,-19.291],[-.51,4.05,-30.1],'Khung sân khấu','Các tua màu vàng rủ dưới rèm đỏ. Hai bên mép sàn diễn có bậc lên xuống.'),
  shot(44.73,[.03,1.91,-22.38],[0,3.65,-31.3],'Từ lối đi giữa','Khán phòng hình bầu dục giúp hạn chế tiếng vang. Các dãy ghế tầng trệt hướng thẳng về sân khấu; hai tầng ban công ôm quanh.'),
  shot(47.66,[-.2,2.67,-26.15],[1.8,2.14,-32.9],'Giá nhạc trên sân khấu','Ghế và giá nhạc gợi cảnh chuẩn bị hòa nhạc. Cách bài trí thay đổi theo từng buổi diễn.'),
  shot(48.46,[.17,2.93,-36.39],[0,4.04,-15.39],'Từ sân khấu nhìn lại','Góc nhìn mô phỏng theo ảnh dàn nhạc. Đây không phải lối lên sân khấu dành cho khách.',true),
  shot(52.18,[1.37,3.65,-31.65],[-.83,5.1,-15.8],'Hai tầng ban công','Lan can uốn cong nối các dãy ghế bên hông. Các đường hoa văn chạy dọc gờ lan can.'),
  shot(57.46,[1.214,4.381,-28.382],[-.912,9.732,-19.744],'Vòm trần khán phòng','Các vòm ngang và đèn trần bao quanh ô trang trí lớn giữa khán phòng.')
 ];
 const spots=[1,2,3,5,6,8,9,12,14,16].map(i=>{const {title,caption,position,target}=shots[i];return {title,caption,position,target}});
 spots.splice(5,0,{title:'Hoa gió trên thảm',caption:'Nhìn chéo xuống họa tiết tám cánh giữa thảm và ngắm các vòm cửa từ phía đối diện.',position:[-2.084,1.841,-66.495],target:[.09,.623,-64.824]});
 spots.splice(8,0,{title:'Lầu một · Sát lan can',caption:'Từ cung cong lầu một, nhìn dọc dãy ghế bên hông về lô cạnh sân khấu.',position:[-5.18,5.095,-15.898],target:[.22,3.746,-29.5]});
 spots[11].position=[.021,1.845,-27.702];spots[11].target=[.09,11.061,-21.276];
 spots.push(
  {title:'Lối bên tầng trệt',caption:'Đứng cuối hàng ghế, nhìn ngang qua lối giữa để thấy dãy ghế hơi cong về phía sân khấu.',position:[-8.194,1.667,-21.615],target:[-.51,1.534,-24.891]},
  {title:'Chân cầu thang đại sảnh',caption:'Quan sát lan can uốn hoa văn và dải thảm nối các bậc đến chiếu nghỉ. Chọn điểm khán phòng để xem khu ghế; không có đường nối giả định trong mô hình.',position:[4.585,1.757,-65.254],target:[9.813,2.371,-64.996]},
  {title:'Lô cạnh sân khấu',caption:'Nhìn lên từ trước hàng ghế đầu: các lô có thành cong màu kem và thanh vịn tối màu.',position:[-3.17,1.692,-29.587],target:[-7.815,3.987,-30.257]}
 );
 return {id:'nhahat',title:'Nhà hát Thành phố',subtitle:'7 Công trường Lam Sơn · Đại sảnh, hai lầu và sân khấu',
 source:[
  {title:'Portcoast · khảo sát 3D, sàn granite và cửa cách âm',url:'https://www.portcoast.com.vn/vi/du-an/nha-hat-thanh-pho-ho-chi-minh'},
  {title:'Portcoast · ảnh đại sảnh, cầu thang và đèn chùm',url:'https://www.portcoast.com.vn/public/images/projects/saigon-opera-house/saigon-opera-house-057.jpg'},
  {title:'Portcoast · mở tour 360° để đối chiếu',url:'https://www.portcoast.com.vn/virtual-tour/sai-gon-opera-house'},
  {title:'Cổng du lịch TP.HCM · kiến trúc và tham quan',url:'https://hello.hochiminhcity.gov.vn/vi/discover/nha-hat-lon-thanh-pho'},
  {title:'Holidify · ảnh mặt tiền',url:'https://www.holidify.com/places/ho-chi-minh-city/saigon-opera-house-sightseeing-123436.html'},
  {title:'Viet Guide · góc nhìn từ ban công',url:'https://viet-guide.com/place/saigon-opera-house'},
  {title:'Saigoneer · khán phòng nhìn từ sân khấu',url:'https://saigoneer.com/saigon-music-art/16817-a-young-violist-s-take-on-performing-in-saigon-s-all-vietnamese-orchestra'}
 ],note:'Vào bên trong theo vé biểu diễn hoặc chương trình tham quan được xác nhận. Mô hình dựng từng không gian từ ảnh, không phải bản quét hay sơ đồ ghế. Góc sân khấu là góc máy minh họa; không dựng hậu trường hoặc đường nối chưa kiểm chứng.',
 scene,shots,spots,spawn:{position:[.2,1.69,24.39],target:[0,8.35,0]},bounds:{min:[-18,-68],max:[18,34]},
 allow(x,z,y){
  let u=Math.abs(x);
  if(z<-50)return u<6.835&&z>fz-2.522&&z<fz+1.736;
  if(z>5.78&&z<34)return u<18;
  if(y>4.261&&u<6.324&&z<-12.608){
   let edge=-20.33+5.12*Math.sqrt(1-x*x/(8.3*8.3))+(y>6.65?.27:0);
   return z>edge+.121&&z<edge+1.038;
  }
  return (u<.646&&z>-29.816&&z<-12.61)||(u<.94&&z>-36.9&&z<-30.42)||(u<4.461&&z<-29.283&&z>-29.826)||(u<8.468&&z>-16.309&&z<-15.04)||(u>7.946&&u<8.468&&z>-27.843&&z<-15.21)
 }};
}

