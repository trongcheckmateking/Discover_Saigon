/* Bùi Viện: street-level, weekend pedestrian vignette.
   Public-facing storefronts only. All shop signs identify categories, not businesses. */
export function build(api){
 const T=api.T,scene=new T.Scene(),p=Math.PI,R=p*.5,cs=Math.cos,sn=Math.sin,V=(...a)=>new T.Vector3(...a);
 let seed=61782;const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const pick=q=>q[Math.floor(random()*q.length)],sides=[-1,1];
 scene.background=new T.Color(0x21192e);scene.fog=new T.FogExp2(0x352248,.0219);
 scene.add(new T.HemisphereLight(0xc5cbff,0xb28aa1,1.135));
 let rim=new T.DirectionalLight(0xffdcbe,.748);rim.position.set(4,10,3);scene.add(rim);
 const violet=0xad77ff,ice=0x76e8ff,red=0xff4852,orange=0xff9051,pink=0xfa52aa,gold=0xffdf74,mint=0x56feb1,white=0xffedcc;
 const dark=0x17131e,black=0x151323,iron=0x343647,wood=0x9f5d43,glass=0x24223c,skin=[0xd29b7b,0xf0b783,0xb07152,0xdfab8e,0x965f43];
 const lights=[];
 function light(c,x,y,z,k,d){
  const l=new T.PointLight(c,k,d,2);l.position.set(x,y,z);scene.add(l);lights.push([l,k])
 }
 light(0xffd686,.6,4.19,.5,67,12);light(0xfe4695,-2.68,3.16,-8.9,74,11);
 light(0x68deff,2.71,3.36,-15.48,82,12);light(0xffbd71,-2.69,2.83,-22.87,66,11);
 light(0x9b7cff,2.84,3.05,-28.91,98,12);light(0xff467a,-2.77,3.45,-36.71,89,13);
 light(0x6edaff,1.83,3.21,-46.71,89,13);
 const cube=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,9),stick=new T.CylinderGeometry(.81,1,1,6),
  orb=new T.SphereGeometry(1,8,5),low=new T.SphereGeometry(1,6,4),panel=new T.PlaneGeometry(1,1),m=new T.Object3D();
 const matte=new T.MeshStandardMaterial({roughness:.766}),lit=new T.MeshBasicMaterial({toneMapped:false});
 const groups=new Map(),moves=[],walkers=[];let actor=null,limb=0;
 const strum={foot:0,lift:0,dz:0},vocal={foot:0,lift:0,dz:0};
 function add(geo,col,mat){
  const k=geo.id+'|'+mat.id;
  if(!groups.has(k))groups.set(k,{geo,mat,list:[]});m.updateMatrix();
  groups.get(k).list.push({matrix:m.matrix.clone(),col,actor,limb});
 }
 function put(geo,col,x,y,z,w,h,d,rx=0,ry=0,rz=0,mat=matte){
  m.position.set(x,y,z);m.rotation.set(rx,ry,rz,'YXZ');m.scale.set(w,h,d);add(geo,col,mat)
 }
 const B=(...q)=>put(cube,...q),D=(...q)=>put(low,...q),S=(...q)=>put(orb,...q),
 C=(c,x,y,z,r,h)=>put(cyl,c,x,y,z,r,h,r),
 lamp=(c,x,y,z,r)=>put(low,c,x,y,z,r,r,r,0,0,0,lit),
 neon=(c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>put(cube,c,x,y,z,w,h,d,rx,ry,rz,lit);
 function line(c,A,E,r=.025,mat=matte,shape=stick){
  let a=V(...A),b=V(...E),v=b.clone().sub(a);
  m.position.copy(a).lerp(b,.5);m.scale.set(r,v.length(),r);m.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());add(shape,c,mat);
 }
 const soft=new Uint8Array(64*64*4);
 for(let y=0;y<64;y++)for(let x=0;x<64;x++){
  const i=4*(y*64+x),f=Math.max(0,1-Math.hypot((x-31.5)/31.5,(y-31.5)/31.5));
  soft[i]=soft[i+1]=soft[i+2]=255;soft[i+3]=Math.round(255*f*f)
 }
 const texture=new T.DataTexture(soft,64,64,T.RGBAFormat);texture.magFilter=texture.minFilter=T.LinearFilter;texture.needsUpdate=true;
 const haze=new T.MeshBasicMaterial({map:texture,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false,opacity:.58,side:T.DoubleSide});
 const shade=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,toneMapped:false,opacity:.87,side:T.DoubleSide});
 const glow=(c,x,y,z,w,h,a=0,t=0,mat=haze)=>put(panel,c,x,y,z,w,h,1,t,a,0,mat);
 // One locally drawn lettering atlas keeps all bilingual and Vietnamese signs in a single call.
 const tags=[],atlas=[],tu=[];
 const names=['CÀ PHÊ','NHẠC SỐNG','BÁNH MÌ','NƯỚC ÉP','BBQ','HỦ TIẾU','LIVE MUSIC','TRÀ ĐÁ','PHỞ','ĂN KHUYA','COFFEE','GIẢI KHÁT','TOUR','KHÁCH SẠN','MENU','BÚN BÒ','NHÀ HÀNG','FOOD'];
 const palette=[gold,pink,orange,mint,red,white,ice,gold,red,pink,ice,mint,gold,violet,pink,white,orange,mint];
 let page=typeof document!=='undefined'?document.createElement('canvas'):null;
 if(page){
  page.width=2048;page.height=1024;let ctx=page.getContext('2d');
  const css=n=>'#'+n.toString(16).padStart(6,'0');
  function cell(id,x,y,w,h,bg){
   tags[id]=[x+2,y+2,w-4,h-4];ctx.fillStyle=bg;ctx.fillRect(x,y,w,h);ctx.shadowBlur=0
  }
  function text(s,x,y,size,color,max,face='Arial',weight=800){
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=weight+' '+size+'px '+face+',sans-serif';
   ctx.fillStyle=color;ctx.shadowColor=color;ctx.shadowBlur=size*.124;ctx.fillText(s,x,y,max);ctx.shadowBlur=0;
  }
  cell('gate',0,0,1216,202,'#786441');
  text('PHỐ ĐI BỘ BÙI VIỆN',608,69,105,'#ffed72',1171);
  text('BUI VIEN WALKING STREET',608,157,59,'#ffe57a',989);
  for(let i=0;i<2;i++){
   let x=1216+416*i;cell(i?'de':'bv',x,0,416,202,'#0b519c');
   ctx.strokeStyle='white';ctx.lineWidth=4;ctx.strokeRect(x+7,7,402,188);
   text('ĐƯỜNG',x+208,48,34,'white',346);
   text(i?'ĐỀ THÁM':'BÙI VIỆN',x+208,124,64,'white',382);
  }
  for(let j=0;j<18;j++){
   let x=(j%3)*512,y=204+Math.floor(j/3)*136,c=css(palette[j]);
   cell('h'+j,x,y,512,136,['#20112b','#301027','#36121a','#101c2d','#131220'][j%5]);
   ctx.lineWidth=3.5;ctx.strokeStyle=c;if(j%3)ctx.strokeRect(x+10,y+8,492,120);
   text(names[j].normalize('NFC'),x+256,y+72,j===6?76:81,c,464,j%4===0?'Georgia':'Arial');
  }
  for(let j=0;j<8;j++){
   const x=1536+(j%4)*128,y=204+Math.floor(j/4)*410,c=css([pink,white,gold,ice,red,mint,pink,orange][j]);
   cell('v'+j,x,y,128,410,'#160f24');
   const word=['HOTEL','CAFÉ','LIVE','TOUR','BBQ','FOOD','BAR','PUB'][j];
   const h=364/word.length;
   for(let i=0;i<word.length;i++)text(word[i],x+64,y+24+h*(.5+i),Math.min(86,h*.87),c,102);
   ctx.strokeStyle=c;ctx.lineWidth=4;ctx.strokeRect(x+5,y+5,118,400)
  }
 }
 function tag(name,x,y,z,w,h,a=0,rx=0){
  if(!page)return;
  const [u,v,width,height]=tags[name];
  for(const [i,j] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
   let q=(i-.5)*w,l=(j-.5)*h;
   atlas.push(x+cs(a)*q+sn(a)*sn(rx)*l,y+cs(rx)*l,z-sn(a)*q+cs(a)*sn(rx)*l);
   tu.push((u+width*i)/2048,1-(v+height*(1-j))/1024);
  }
 }

 // Facing along Bùi Viện from Đề Thám. Narrow pavement strips border the carriageway.
 const streetMat=new T.MeshStandardMaterial({color:0x5a5367,roughness:.385,metalness:.187});
 put(cube,0xffffff,0,-.108,-29,149,.207,178,0,0,0,streetMat);
 for(let s of sides){
  B(0x635964,5.03*s,.065,-39.2,3.036,.14,82.77);
  B(0x9a9296,3.532*s,.08,-39.22,.159,.161,82.79);
  for(let j=0;j<123;j++)B(0x4a4557,4.776*s,.14,1.824-.664*j,2.396,.01,.014);
  for(let k=0;k<4;k++)B(0x948289,s*(3.86+.566*k),.141,-39.21,.012,.013,82.74);
  B(0x5f5767,14.01*s,.077,.95,16.018,.152,2.96);
  B(0x827a81,14.12*s,.071,11.89,16.89,.144,1.77);
  for(let x=0;x<5;x++)B(0xc1b8b6,s*(.43+x*.741),.001,2.461,.366,.012,1.832);
  for(let k=0;k<3;k++)B(0xc6bdad,s*(8.82+k*.68),.001,6.868,.343,.01,7.176);
  for(let j=0;j<5;j++){
   let xx=(8.77+4.632*j)*s,h=11.14+random()*9.42;
   for(let zz of [-3.975,16.23]){
    B(pick([0x625970,0x856967,0x393851]),xx,h/2,zz,4.598,h,8.174);
    const a=zz<0?0:p;
    let z=zz+4.109*cs(a);
    for(let row=0;row<4;row++)for(let k of sides)B(0x302c44,xx+k*1.018,5.66+row*2.697,z,1.37,1.86,.12);
    neon(pick([pink,ice,orange,mint]),xx,3.51,z,4.24,.138,.146)
   }
  }
 }
 const ivory=0xf4cb84,copper=0x986334;
 B(0xc5aa7d,0,5.969,0,10.18,1.205,.328);
 neon(white,0,6.595,.026,10.308,.084,.413);
 neon(0xffdfa5,0,5.334,.012,8.55,.053,.365);
 tag('gate',.31,5.96,.192,4.672,.778);
 tag('gate',-.31,5.96,-.196,4.672,.778,p);
 for(let s of sides){
  let x=4.707*s;
  B(0xc4a473,x,2.871,0,.679,5.42,.398);
  neon(0xd3b279,x,2.73,.213,.538,5.02,.061);
  for(let t of sides)neon(white,x+t*.312,2.733,.231,.041,5.22,.076);
  for(let j=0;j<6;j++){
   line(copper,[x-.147,.725+.72*j,.269],[x+.096,1.006+.72*j,.269],.032);
   line(copper,[x+.096,1.006+.72*j,.269],[x+.174,.911+.72*j,.269],.032)
  }
  for(let j=0;j<14;j++){
   const a=j*p/28,b=(j+1)*p/28;
   const px=t=>s*(3.461+.913*cs(t)),py=t=>4.444+.918*sn(t);
   let mid=.5*(a+b);
   neon(ivory,px(mid),.5*(5.392+py(mid)),.041,.013+Math.abs(px(b)-px(a)),.024+5.392-py(mid),.309);
   line(white,[px(a),py(a),.244],[px(b),py(b),.244],.036,lit);
  }
  for(let i=0;i<24;i++){
   let k=i/24,q=(i+1)/24;
   const r=t=>[s*t*5.04,5.378+.946*t*t,.24];
   line(copper,r(k),r(q),.049);line(white,[s*k*5.04,5.449+.946*k*k,.239],[s*q*5.04,5.449+.946*q*q,.239],.022,lit);
  }
 }
 // Stylised nón lá on the left of the bilingual gateway.
 const hat=new T.ConeGeometry(1,1,36,1,true);
 const hatmat=new T.MeshBasicMaterial({side:T.DoubleSide,color:0xffffff,toneMapped:false});
 put(hat,0xffd46e,-2.691,6.142,.369,1.354,1.22,.547,.061,0,.592,hatmat);
 // An oblique narrow rim fitted to the stylised hat.
 const rimPt=a=>[-2.356+1.142*cs(a),5.641+.757*cs(a)+.062*sn(a),.329+.551*sn(a)];
 for(let i=0;i<36;i++)line(0xf7ab43,rimPt(i*p/18),rimPt((i+1)*p/18),.053,lit);
 glow(gold,-2.41,6.08,1.16,4.884,2.947);
 glow(orange,0,.017,-.84,11.52,8.874,0,-R);
 C(iron,-5.29,1.859,1.587,.055,3.438);B(0x354967,-5.29,3.273,1.586,1.549,.525,.087);
 tag('bv',-5.29,3.273,1.635,1.542,.51);B(0x354967,-5.288,2.683,1.591,1.502,.52,.079,0,.945);
 tag('de',-5.25,2.683,1.629,1.494,.513,.945);
 C(iron,4.131,1.676,1.358,.049,3.043);
 put(cyl,0xd82f3c,4.131,3.16,1.357,.322,.08,.322,R);
 B(0xf0e2d1,4.131,3.16,1.409,.465,.078,.018);

 // Public facades that turn the corner on Đề Thám.
 for(let s of sides){
  const x=8.922*s,colour=s>0?red:orange;
  B(0x362842,x,1.796,.422,5.911,3.211,.236);
  for(let n=0;n<5;n++){
   const xx=(6.561+n*1.17)*s;
   B(s>0?0x8e6c55:0x283655,xx,1.658,.591,1.068,2.833,.046);
   B(iron,xx+s*.563,1.658,.634,.083,2.934,.115);
   for(let k=0;k<4;k++){
    let y=.71+k*.469;
    B(dark,xx,y,.646,.984,.057,.111);
    for(let i=0;i<6;i++){
     const h=.18+((k*3+i*7)%5)*.033;
     B([0xc57352,0xddbf78,0x79a07f,0x705266][(n+i+k)%4],xx-.399+.16*i,y+.035+h*.5,.643,.106,h,.058);
    }
    neon(s>0?0xffd9ac:0xff7970,xx,y-.037,.714,1.079,.027,.033)
   }
   B(iron,xx,2.778,.649,1.078,.059,.082)
  }
  B(black,x,3.587,.594,5.916,1.035,.387);tag(s>0?'h11':'h4',x,3.645,.799,4.796,.895);
  B(0x42314c,x,3.014,.893,6.035,.187,1.24,.068);
  neon(colour,x,3.037,1.533,5.928,.084,.048);
  glow(colour,x,2.983,1.591,7.18,2.632);
  glow(colour,x,.179,1.594,6.85,4.91,0,-R);
  for(let j=0;j<3;j++){
   for(let n=0;n<3;n++){
    const xx=x+(n-1)*1.697,y=5.604+3.11*j;
    B(0x211f38,xx,y,.409,1.501,1.914,.137);
    B(iron,xx,y,.529,.058,1.971,.073);B(iron,xx,y+.44,.529,1.49,.062,.067);
    if((n+j)%2===0)neon(0x5e4548,xx+.391,y-.177,.504,.608,1.296,.038);
   }
   B(0x59455e,x,4.54+j*3.11,.498,5.98,.217,.539);
  }
  for(let j=0;j<6;j++)lamp(white,(6.47+j*1.013)*s,2.869,1.462,.047);
 }

 const shirts=[0xe4a989,0x425375,0xf6d8c4,0x363344,0x5da3a7,0xbd6071,0xce803d,0x6175ac,0x4f3044,0xeeb8c3,0xcce6d7];
 function person(x,z,a=0,sit=false,walking=false,base=0,bag=false,player=0){
  const h=.89+random()*.17,c=cs(a),s=sn(a);
  const point=(u,v,d)=>[x+h*(u*c+d*s),base+h*v,z+h*(d*c-u*s)];
  const top=pick(shirts),bottom=pick([0x273650,0x37333b,0x323766,0x6e5c54]),tone=pick(skin),hair=pick([0x362027,0x181622,0x251c23,0x5f4339,0x9a6b41]);
  const lean=sit?-.412:0,reach=random()<.27,long=random()<.37;
  if(walking){
   actor={z,phase:p*random()*2,rate:3.3+random()*.83,speed:c*(.29+random()*.17)};
   walkers.push(actor);
  }
  glow(0x03020a,x,base+.018,z,.88,1.05,a,-R,shade);
  const at=(u,v,d)=>point(u,v+lean,d);
  put(stick,top,...at(0,1.166,0),.236*h,.541*h,.151*h,0,a);
  D(top,...at(0,1.344,0),.255*h,.131*h,.148*h,0,a);
  C(tone,...at(0,1.48,0),.077*h,.165*h);
  if(player===2)actor=vocal;D(tone,...at(0,1.624,.013),.132*h,.181*h,.136*h,0,a);
  D(hair,...at(0,1.718,-.033),.149*h,.123*h,.154*h,0,a);
  D(hair,...at(0,long?1.523:1.647,-.081),.142*h,(long?.246:.117)*h,.093*h,0,a);
  D(tone,...at(0,1.608,.145),.023*h,.033*h,.028*h,0,a);
  for(let t of sides){
   if(player===2)actor=vocal;
   D(0x3b2529,...at(.053*t,1.644,.129),.014*h,.009*h,.011*h,0,a);
   if(player===2)actor=null;
   let shoulder=at(.203*t,1.349,0),elbow=at(.27*t,1.092,sit?.16:.042),hand=at(.225*t,sit?1.064:reach?1.23:.869,sit?.399:reach?.31:.081);
   if(player===2&&t===1){elbow=at(.278,1.185,.148);hand=[4.811,1.889,z+.044]}
   if(Math.abs(player)===1){
    let chord=t===-player;
    elbow=at(.306*t,1.099,.141);
    hand=chord?[4.879,1.66,z-player*.407]:[4.831,1.48,z-player*.045];
   }
   limb=-.29*t;line(top,shoulder,elbow,.085*h);
   if(Math.abs(player)===1&&t===player)actor=strum;
   limb=-t*.68;line(tone,elbow,hand,.058*h);D(tone,...hand,.057*h,.079*h,.055*h);
   if(player)actor=null;
   if(t===1&&reach&&!sit&&!player)B(0x2a2632,...at(.229,1.29,.32),.106,.189,.024,.21,a);
   let hip=at(.124*t,.928,0),knee=point(.131*t,.486,sit?.372:.038),shoe=point(.118*t,.111,sit?.343:0);
   limb=t*.236;line(bottom,hip,knee,.107*h);limb=t*.697;line(bottom,knee,shoe,.082*h);
   limb=t;B(pick([0xb9aca1,0x2c2935]),...point(.119*t,.067,sit?.41:.056),.154*h,.112*h,.285*h,0,a);
  }
  limb=0;
  if(bag){
   B(0x60464a,...at(0,1.152,-.184),.345*h,.471*h,.166*h,0,a);
   B(0x392d3d,...at(0,1.095,-.296),.246*h,.186*h,.083*h,0,a);
   for(let t of sides)line(0x51394a,at(.146*t,1.434,.078),at(.153*t,1.23,-.188),.041);
  }
  actor=null;
 }
 function sidewalk(s,z,occupied,menu=true){
  const x=4.087*s;
  const seat=pick([0xa43c46,0x2d5592,0x874339,0x3e8065]);
  for(let t of sides){
   let zz=z+t*.343;
   for(let u of sides){
    line(0x7b737b,[4.69*s,.16,zz+u*.198],[5.12*s,.592,zz+u*.196],.024);
    line(0x7b737b,[5.12*s,.16,zz+u*.198],[4.69*s,.591,zz+u*.196],.024);
   }
   B(seat,4.906*s,.559,zz,.43,.084,.422);
   B(seat,5.1*s,.826,zz,.078,.535,.432,0,0,-s*.117);
   if(occupied&&t===1)person(4.91*s,zz,-s*R,true,false,.151);
  }
  for(let t of sides)for(let u of sides)line(iron,[x+s*t*.236,.17,z+u*.398],[x-s*t*.216,.675,z+u*.398],.021);
  B(wood,x,.689,z,.648,.068,1.04);
  B(0xbfa87e,x-s*.043,.728,z+.251,.314,.014,.367);
  C(0xe4c195,x-s*.076,.812,z-.316,.069,.178);
  C(0x5a8279,x+s*.119,.856,z-.184,.058,.25);C(0x52776c,x+s*.119,1.01,z-.184,.029,.112);
  C(white,x-s*.134,.748,z-.071,.122,.027);
  if(menu){
   B(dark,s*3.681,.389,z,.638,.46,.039,-.26,-s*R);
   tag('h14',3.646*s,.403,z,.608,.192,-s*R,-.26);
   for(let j=0;j<6;j++)neon(j%2?pink:ice,3.582*s,.248,z-.221+j*.091,.012,.077,.047);
  }
 }
 function cart(s,z){
  let x=4.227*s;
  for(let u of sides){
   put(cyl,black,x,.38,z+.566*u,.254,.1,.254,0,0,R);
   put(cyl,0xad9f92,x-s*.049,.38,z+.566*u,.168,.041,.168,0,0,R);
  }
  B(0x998f8b,x,.821,z,.745,.776,1.764);B(0xbe5936,x-s*.389,.782,z,.041,.579,1.656);
  tag('h2',x-s*.417,.862,z,1.519,.419,-s*R);
  B(0xb08865,x,1.191,z,.82,.077,1.917);
  for(let t of sides)for(let u of sides)B(0xe3ac77,x+s*t*.331,1.686,z+u*.864,.044,.984,.045);
  B(0xb72c38,x,2.241,z,.942,.177,1.933);
  neon(0xffda7b,x,2.133,z,.889,.037,1.797);
  for(let j=0;j<5;j++){
   let zz=z-.642+.219*j;
   D(0xffb057,x-.025*s,1.295,zz,.214,.087,.085,0,.047,.124);
   for(let u=-1;u<2;u++)B(0xc7803c,x-.023*s+.078*u,1.378+.009*u,zz,.012,.009,.065,0,-.28);
  }
  for(let j=0;j<3;j++){
   C([0x689549,0xb54d2f,0xe5b657][j],x+.2*s,1.397,z+.206+j*.198,.077,.306);
   C(white,x+.2*s,1.576,z+.206+j*.198,.045,.085)
  }
  person(s*5.103,z,-s*R,false,false,.15);glow(orange,x-s*.39,1.614,z,3.21,1.765,-s*R);
 }
 function band(s,z){
  B(black,s*5.328,.267,z,1.366,.266,4.617);
  for(let t of sides){
   B(black,s*4.87,.792,z+t*1.917,.409,.792,.492);
   for(let y of [.67,.996])put(cyl,0x373147,s*4.65,y,z+t*1.917,.132,.035,.132,0,0,R);
   person(s*5.253,z+t*1.206,-s*R,false,false,.412,false,t);
   D(t>0?0xdb692e:0xac424b,4.936*s,1.444,z+t*1.13,.087,.229,.236);D(t>0?0xdb692e:0xac424b,4.936*s,1.535,z+t*.946,.081,.152,.173);
   D(0x29202f,4.851*s,1.452,z+t*1.13,.02,.079,.073);
   line(0xe0aa6e,[4.943*s,1.45,z+t*1.11],[4.949*s,1.788,z+t*.47],.054);
   line(0xe4c18e,[4.868*s,1.45,z+t*1.11],[4.872*s,1.795,z+t*.47],.009);
   B(0xd9b780,4.924*s,1.799,z+t*.428,.082,.104,.154,.49*t);
   for(let k=0;k<3;k++)D(iron,4.867*s,1.758+k*.032,z+t*(.486-k*.052),.014,.014,.014);
  }
  person(s*5.111,z,-s*R,false,false,.409,false,2);
  C(iron,4.766*s,1.16,z,.021,1.475);
  line(0xbab6bc,[4.714*s,1.883,z],[4.906*s,1.938,z],.033);
  D(iron,4.913*s,1.942,z,.067,.054,.054);
  for(let j=0;j<10;j++){
   let zz=z-2.005+j*.449;
   B(black,4.788*s,2.986,zz,.247,.306,.219);
   lamp([ice,pink,gold][j%3],4.651*s,2.869,zz,.089);
  }
  for(let u=-8;u<=8;u++){
   const h=.423+Math.abs(sn(u*2.02+.38))*1.169;
   neon(u%2?pink:violet,5.531*s,.78+h*.5,z+.224*u,.032,h,.075)
  }
  glow(violet,5.494*s,2.12,z,6.11,4.15,-s*R);
 }

 const plan=[[11,0,1,4,2,17,13,16,7,9,8,3,10,15,0,11],[12,3,13,17,10,6,8,9,5,4,12,8,16,2,3,5]];
 for(let s of sides){
  const side=s===1?1:0,a=-s*R;
  for(let j=0;j<16;j++){
   const z=-2.219-j*5.09,kind=plan[side][j],colour=palette[kind],depth=5.824+random()*.284;
   let floors=2+Math.floor(4.2*random()),h=4.228+floors*3.115;
   const wall=pick([0x86737b,0x734a49,0x48465e,0xa98d76,0x696585,0x644857]);
   B(wall,s*(depth+3.49),h*.5,z,6.98,h,5.065);
   B(black,s*(depth-.059),1.941,z,.159,3.622,4.836);
   for(let k=0;k<4;k++){
    const zz=z-1.804+1.21*k;
    B(pick([0x392231,0x271831,0x362c34,0x412630]),s*(depth-.156),1.626,zz,.073,2.827,1.122);
    B(iron,s*(depth-.199),1.652,zz-.585,.078,2.92,.065);
    if((j+side)%3===1)neon(colour,s*(depth-.232),1.94,zz-.524,.065,2.46,.058);
   }
   for(let t of sides){
    B(0x56465a,s*(depth-.283),1.966,z+t*2.426,.447,3.699,.202);
    neon(colour,s*(depth-.515),1.934,z+t*2.41,.046,3.24,.053);
   }

   // Street-edge details: signage, grille slats and shelves visible from the pavement.
   let front=s*(depth-.268);
   if((j+side)%3===0&&kind!==6){
    for(let k=-1;k<=1;k++){
     const zz=z+k*1.14;
     neon(0x765045,front,1.795,zz,.047,1.976,1.029);
     for(let n=0;n<3;n++){
      B(wood,front-.122*s,1.12+n*.497,zz,.252,.053,1.094);
      for(let i=0;i<5;i++){
       let hue=[0x55785a,0xae7738,0x795354,0x4b7d7a,0x738765][(i+n+k+1)%5];
       B(hue,front-.141*s,1.313+n*.497,zz-.397+.199*i,.124,.305,.128);
       B(hue,front-.141*s,1.497+n*.497,zz-.397+.199*i,.055,.114,.056);
       B(0xdbc497,front-.208*s,1.317+n*.497,zz-.397+.199*i,.016,.076,.113);
      }
     }
     neon(0xfdb478,front-.179*s,2.68,zz,.07,.067,1.075)
    }
   }else if((j+side)%3===2&&kind!==6){
    for(let n=0;n<17;n++)B(n%2?0x523748:0x75453e,front,1.417,z-2.001+n*.25,.12,2.246,.161);
    for(let t of sides){
     const zz=z+t*1.056;
     B(0x312438,front-.101*s,1.925,zz,.081,1.534,1.257);
     tag('h14',front-.156*s,2.369,zz,1.115,.302,a);
     for(let i=0;i<6;i++){
      const wid=.612+.203*sn(i*3.78+2);
      neon(i%3?0xc58e70:0xf6cab0,front-.15*s,2.057-i*.125,zz,.016,.029,wid)
     }
    }
   }
   if((j+side)%4===0){
    for(let t of sides){
     let zz=z+1.944*t;
     C(0x674545,s*5.606,.48,zz,.195,.69);
     for(let i=0;i<5;i++)D(i%2?0x497855:0x335945,s*(5.638+.148*cs(i*1.257)),.952+.034*i,zz+.267*sn(i*1.257),.133,.375,.157,i*.458,0,.41)
    }
   }
   if(kind===6){
    for(let k=-7;k<=7;k++)B(k%2?0x291a41:0x34244e,s*(depth-.223),1.832,z+k*.296,.215,2.766,.303);
   }
   // Street-facing awnings and warm dotted light strips.
   const shelter=(j+side)%3===0?0x702938:0x2f2744;
   B(shelter,s*(depth-.604),3.192,z,1.52,.116,4.99,0,0,s*.182);
   B(shelter,s*(depth-1.335),3.017,z,.117,.216,4.981);
   for(let n=0;n<12;n++){
    let zz=z-2.279+n*.414;
    lamp(n%3?white:colour,s*(depth-1.42),2.931-.085*sn(n*p/11),zz,.054);
   }
   B(black,s*(depth-.532),3.814,z,.356,1.073,4.863);
   tag('h'+kind,s*(depth-.717),3.819,z,4.532,.964,a);
   neon(colour,s*(depth-.766),4.378,z,.079,.067,4.874);
   glow(colour,s*(depth-.774),3.943,z,7.92,3.34,a);
   glow(colour,3.239*s,.02,z,5.718,5.059,0,-R);
   glow(colour,4.853*s,.167,z,4.718,5.779,0,-R);
   // A fine shadow line under the projecting rows of balconies.
   for(let level=0;level<floors;level++){
    let y=4.38+level*3.115;
    B(0x2a243f,s*(depth-.068),y+.053,z,.37,.182,4.95);
    for(let u of sides){
     const zz=z+1.147*u;
     B(glass,s*(depth-.066),y+1.548,zz,.122,2.034,1.839);
     if(random()<.24)neon(pick([0x725137,0x764764,0x353d65,0x7d5851]),s*(depth-.145),y+1.544,zz,.037,1.844,1.676);
     B(0x3a3545,s*(depth-.182),y+1.557,zz,.093,2.161,.061);
     B(0x59516b,s*(depth-.162),y+.564,zz,.115,.066,1.946);
    }
    if((j+side)%2===0||level===0){
     B(wall,s*(depth-.41),y+.276,z,.923,.184,4.862);
     for(let i=0;i<10;i++)B(iron,s*(depth-.845),y+.698,z-2.159+.481*i,.048,.799,.041);
     B(iron,s*(depth-.861),y+1.082,z,.087,.082,4.537);
     if(j%3===1)neon(colour,s*(depth-.896),y+1.117,z,.042,.051,4.63);
    }
    if(level===1&&j%2){
     B(0x8a8384,s*(depth-.28),y+1.361,z+1.83,.53,.684,.957);
     put(cyl,0x47414d,s*(depth-.566),y+1.349,z+1.838,.234,.059,.234,0,0,R);
    }
   }
   B(0x353447,s*(depth+2.99),h+.094,z,6.48,.229,5.063);
   if(j%5===2){
    // Geometric concert lighting mounted above a shopfront.
    B(black,s*(depth-.964),6.093,z,.173,3.05,4.84);
    for(let n=0;n<3;n++){
     let zz=z+n*1.428-1.425;
     for(let t of sides)for(let u of sides)
      line(t>0?colour:ice,[(depth-1.136)*s,6.092+1.295*t,zz],[(depth-1.136)*s,6.092,zz+.693*u],.029,lit,cube);
    }
   }
   if((j+side)%4!==3){
    const zz=z+.866+random()*.977;
    const x=4.42*s,y=5.721+random()*1.13,id=(j*3+4*side+1)%8;
    B(black,x,y,zz,.825,2.838,.186);
    B(iron,5.144*s,y+1.088,zz,1.524,.093,.083);
    tag('v'+id,x,y,zz+.101,.77,2.771);tag('v'+id,x,y,zz-.101,.77,2.771,p);
    glow([pink,white,gold,ice,red,mint,pink,orange][id],x,y,zz+.129,2.154,5.544);
   }
   // Items below are examples photographed at the public street edge, not interior plans.
   if(s<0&&(j===4||j===11))cart(s,z);
   else if(s>0&&j===5)band(s,z);
   else if(j<10&&j!==0){
    sidewalk(s,z-1.103,j%2===0||s===1);
    sidewalk(s,z+.857,j%3===2,j%2===0);
   }else if(j<13)sidewalk(s,z,false);
   if(j===1||j===7||j===10){
    for(let k=0;k<6;k++){
     let q=z-1.9+k*.756;
     line(iron,[4.593*s,2.93,q],[4.593*s,2.61,q],.023);
     put(orb,k%2?0xff556e:0xffc571,4.593*s,2.531,q,.157,.215,.157,0,0,0,lit);
     B(orange,4.593*s,2.309,q,.039,.134,.054);
    }
   }
   // Small colored highlights broken up by the asphalt texture.
   for(let k=0;k<6;k++){
    let x=s*(.14+random()*3.13);
    glow(colour,x,.022,z+random()*2.27,random()*.19+.042,.25+random()*1.179,0,-R);
   }
  }
 }
 // The uninterrupted perspective runs beyond the part open to walking.
 B(0x382c4c,0,10.55,-85.49,42.8,21.05,5.98);
 for(let j=0;j<8;j++)neon(j%3?ice:pink,2.68,3.58+j*2.34,-82.39,9.981,.067,.083);
 for(let s of sides){
  for(let j=0;j<12;j++){
   const z=-1.774-j*3.714+random()*.722;
   if(s===1&&z<-23&&z>-32||s===-1&&z<-18&&z>-25)continue;
   person((2.585+random()*.438)*s,z,pick([R*s,-R*s,.545,2.48]),false,false,0,j%3===0);
  }
  for(let j=0;j<13;j++){
   // Pedestrians move in separate lanes without crossing the tour camera.
   const x=s*(1.38+.61*(j%2)+random()*.093),z=-2.12-j*4.18+random()*.86;
   if(s>0&&z<-19&&z>-31||s<0&&z<-15&&z>-25)continue;
   person(x,z,j%2?p:0,false,true,0,j%3===0);
  }
  for(let k=0;k<2;k++)person(s*(2.41+k*.727),1.18+k*.741,p+.2,false,false,0,true);
 }
 for(let side of sides){
  for(let j=0;j<8;j++){
   let z=-5.21-4.795*j;
   if((side<0&&z<-17&&z>-26)||(side>0&&z<-19&&z>-30))continue;
   person(side*(2.136+.311*sn(j*2.51)),z,-side*.889,false,false,0,j%5===1)
  }
 }
 for(let j=0;j<32;j++){
  let x=(j%5-2)*1.21+random()*.41,z=-43.5-Math.floor(j/5)*2.56-random()*1.87;
  person(x,z,random()*2*p,false,false,0,j%4===2);
 }
 for(let j=0;j<33;j++){
  let x=random()*6.34-3.17,z=-62.4-random()*17;
  B(pick(shirts),x,.946,z,.483,1.187,.315);D(pick(skin),x,1.68,z,.159,.185,.142);
 }

 if(page){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(atlas,3));g.setAttribute('uv',new T.Float32BufferAttribute(tu,2));
  const map=new T.CanvasTexture(page);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  scene.add(new T.Mesh(g,new T.MeshBasicMaterial({map,side:T.DoubleSide,toneMapped:false})))
 }
 const dynamic=new Set();
 for(let {geo,mat,list} of groups.values()){
  const mesh=new T.InstancedMesh(geo,mat,list.length);
  for(let i=0;i<list.length;i++){
   const q=list[i];mesh.setMatrixAt(i,q.matrix);mesh.setColorAt(i,new T.Color(q.col));
   if(q.actor){dynamic.add(mesh);moves.push({mesh,i,matrix:q.matrix,actor:q.actor,limb:q.limb,y:q.matrix.elements[13],z:q.matrix.elements[14]})}
  }
  scene.add(mesh);
 }
 for(let mesh of dynamic)mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
 function animate(sec=0){
  let t=Number.isFinite(sec)?sec:0;
  strum.lift=.041*sn(12.53*t);vocal.dz=.019*sn(4.5*t);vocal.lift=.016*sn(6.41*t);
  for(let w of walkers){
   let a=w.phase+t*w.rate;
   w.dz=((((w.z+w.speed*t)+61)%61+61)%61)-61-w.z;
   w.foot=.152*sn(a);w.lift=.026*Math.abs(cs(a));
  }
  for(let item of moves){
   const el=item.matrix.elements,w=item.actor;
   el[13]=item.y+w.lift;el[14]=item.z+w.dz+item.limb*w.foot;
   item.mesh.setMatrixAt(item.i,item.matrix)
  }
  for(let mesh of dynamic)mesh.instanceMatrix.needsUpdate=true;
  for(let [i,[l,k]] of lights.entries())l.intensity=k*(1+.069*sn(t*1.47+i*2.11));
 }
 animate(0);
 const shot=(time,position,target,title,caption)=>({time,position,target,title,caption});
 const shots=[
  shot(0,[1.67,2.08,13.63],[0,3.35,-.81],'Bùi Viện × Đề Thám','Từ góc Đề Thám, nhìn qua cổng chào có hình nón lá và dòng chữ song ngữ.'),
  shot(4.8,[.14,1.87,8.62],[-.18,3.57,-.28],'Dưới vành nón lá','Đêm cuối tuần, đoạn từ Đề Thám về phía Đỗ Quang Đẩu dành cho người đi bộ.'),
  shot(9.3,[.07,1.84,1.17],[.1,2.28,-8.96],'Dãy phố sau cổng','Bảng đèn treo dọc trên mặt nhà hẹp. Ở dưới là hàng ăn, quán nhạc và điểm đặt tour.'),
  shot(14.2,[-.13,1.75,-6.68],[2.29,1.71,-13.55],'Góc ngồi bên đường','Ghế xếp kê sát nhau ngoài hiên. Từ bàn thấp, khách có thể nhìn dòng người qua lại.'),
  shot(18.7,[.25,1.77,-14.36],[-1.29,2.32,-22.09],'Đèn trên phố','Đèn dọc mái hiên hắt xuống mặt đường. Phía trên các biển hiệu vẫn thấy ban công và cửa sổ.'),
  shot(22.8,[-.32,1.71,-20.19],[-4.19,1.62,-22.72],'Xe bánh mì','Bên trái là xe bánh mì dưới mái hiên. Mặt quầy nhỏ vừa đủ bày bánh và các chai sốt cho khách mua mang đi.'),
  shot(25.72,[.07,1.83,-23.23],[1.54,1.91,-29.19],'Qua dòng người','Đi tiếp về phía Đỗ Quang Đẩu, để ý khoảng sân khấu thấp ngay dưới bảng đèn xanh bên phải.'),
  shot(29.48,[.37,1.68,-26.28],[4.89,1.741,-27.71],'Nhạc sống sát hiên','Ở một số quán, ban nhạc chơi ngay sát mặt phố. Người qua đường có thể đứng xem từ bên ngoài.'),
  shot(33.84,[.14,1.78,-31.58],[.32,2.54,-39.29],'Phố Tây về đêm','Các quán ăn, nơi lưu trú và điểm vui chơi chen nhau trên cùng một con phố.'),
  shot(37.73,[-.22,2.02,-37.82],[.1,2.47,-48.47],'Giữa những dãy đèn','Bùi Viện mở phố đi bộ vào năm 2017. Góc cuối nhìn dọc theo hàng biển hiệu và dòng khách.')
 ];
 const spots=[shots[1],shots[5],shots[7]].map(({title,caption,position,target})=>({title,caption,position,target}));
 return {id:'buivien',title:'Phố đi bộ Bùi Viện',subtitle:'Góc Đề Thám · Đêm đi bộ cuối tuần',scene,animate,shots,spots,
  source:[
   {title:'Cổng du lịch TP.HCM · đoạn phố và hoạt động đêm',url:'https://hello.hochiminhcity.gov.vn/vi/discover/pho-tay-bui-vien'},
   {title:'Pháp Luật TP.HCM · cổng chào ở góc Đề Thám',url:'https://tuoitre.vn/plo/can-canh-pho-di-bo-bui-vien-truoc-ngay-khai-truong-109449041.htm'},
   {title:'Đầu tư Chứng khoán · ảnh cổng về đêm',url:'https://www.tinnhanhchungkhoan.vn/kinh-te-dem-tphcm-dong-luc-tang-truong-moi-can-chien-luoc-dong-bo-va-ban-sac-rieng-post389355.html'},
   {title:'Tuổi Trẻ · ảnh biển dọc, bàn hè và nhạc sống',url:'https://tuoitre.vn/du-khach-quoc-te-pho-bui-vien-soi-dong-va-gia-phai-chang-100261014135908117.htm'},
   {title:'VnExpress · các hàng ăn trên hè',url:'https://vnexpress.net/pho-tay-o-sai-gon-2962568.html'},
   {title:'Báo Chính phủ · khai trương phố đi bộ',url:'https://baochinhphu.vn/tphcm-chinh-thuc-khai-truong-pho-di-bo-bui-vien-102225752.htm'}
  ],
  note:'Mô phỏng một đoạn gần đầu Đề Thám theo ảnh nhiều thời điểm. Bề rộng, người, vị trí xe đẩy, sân khấu và biển dịch vụ chỉ mang tính minh họa; không dựng bên trong quán.',
  spawn:{position:[.14,1.78,10.66],target:[0,3.41,0]},bounds:{min:[-3.26,-39.5],max:[3.26,14.97]},
  allow(x,z){return Math.abs(x)<3.23&&z>-39.41&&z<14.93}
 };
}

