import {roadFleet} from "./road-vehicles.js";
export function build({T}){
const scene=new T.Scene();
const V=(x,y,z)=>new T.Vector3(x,y,z);
scene.background=new T.Color('#645571'); scene.fog=new T.FogExp2('#635663',.025);
let seed=30825; const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296, spread=()=>rand()-.5, pick=a=>a[Math.floor(rand()*a.length)];
const img=(w,h,paint)=>{const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
function grit(base,a,b){
 return img(256,256,(c,w,h)=>{c.fillStyle=base;c.fillRect(0,0,w,h);for(let i=0;i<5200;i++){c.fillStyle=i%2?a:b;c.globalAlpha=.04+rand()*.2;c.fillRect(rand()*w,rand()*h,1+rand()*7,1+rand()*2)} c.globalAlpha=.21;for(let i=0;i<22;i++){c.fillStyle=i%2?a:b;c.fillRect(rand()*w,0,rand()*2,h)}});
}
const ms=new Map(); const matt=(col,e=0)=>{let k=col+':'+e;if(!ms.has(k))ms.set(k,new T.MeshStandardMaterial({color:col,roughness:.86,emissive:col,emissiveIntensity:e}));return ms.get(k)};
const concrete=grit('#c4b2a1','#402a28','#fae4bf'), roadTex=grit('#595454','#160f17','#c2a995'); roadTex.wrapS=roadTex.wrapT=T.RepeatWrapping;roadTex.repeat.set(2,13);
const road=new T.MeshStandardMaterial({color:'#c6aaa1',map:roadTex,metalness:.26,roughness:.6});
const plaster=['#807478','#ad8a74','#8b856b','#ae9881','#617d7d','#8a6e65','#898096'].map(color=>new T.MeshStandardMaterial({color,map:concrete,roughness:1}));
const box=new T.BoxGeometry(1,1,1), orb=new T.SphereGeometry(1,8,6), cyl=new T.CylinderGeometry(1,1,1,10), taper=new T.CylinderGeometry(1,.74,1,12), torus=new T.TorusGeometry(1,.135,8,18), plane=new T.PlaneGeometry(1,1), cone=new T.ConeGeometry(1,1,7);
const buckets=new Map(), temp=new T.Object3D(); let packedCount=0;
function put(g,m,x,y,z,a,b,c,rx=0,ry=0,rz=0){const key=g.id+':'+m.id;if(!buckets.has(key))buckets.set(key,{g,m,list:[]}); temp.position.set(x,y,z);temp.rotation.set(rx,ry,rz);temp.scale.set(a,b,c);temp.updateMatrix();buckets.get(key).list.push(temp.matrix.clone());packedCount++;}
const B=(m,x,y,z,a,b,c,rx=0,ry=0,rz=0)=>put(box,m,x,y,z,a,b,c,rx,ry,rz), O=(m,x,y,z,a,b,c,rx=0,ry=0,rz=0)=>put(orb,m,x,y,z,a,b,c,rx,ry,rz);
function rod(m,a,b,r=.018){const d=b.clone().sub(a),mid=a.clone().addScaledVector(d,.5);const k=cyl.id+':'+m.id;if(!buckets.has(k))buckets.set(k,{g:cyl,m,list:[]});temp.position.copy(mid);temp.scale.set(r,d.length(),r);temp.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());temp.updateMatrix();buckets.get(k).list.push(temp.matrix.clone());packedCount++;}
const unlit=(map,opacity=1)=>new T.MeshBasicMaterial({map,transparent:true,opacity,depthWrite:false,side:T.DoubleSide});
const glowtex=img(128,128,(c,w,h)=>{const a=c.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,'rgba(255,204,130,.61)');a.addColorStop(.3,'rgba(248,167,101,.23)');a.addColorStop(1,'rgba(230,134,87,0)');c.fillStyle=a;c.fillRect(0,0,w,h)});
const shadowtex=img(64,64,c=>{let g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(18,8,14,.67)');g.addColorStop(1,'rgba(18,8,14,0)');c.fillStyle=g;c.fillRect(0,0,64,64)});
const sm=unlit(shadowtex,.9), gm=unlit(glowtex,.92);
const doGlow=(x,z,w,d)=>put(plane,gm,x,.034,z,w,d,1,-Math.PI/2);
const groundShadow=(x,z,w,d)=>put(plane,sm,x,.042,z,w,d,1,-Math.PI/2);
const A=(g,m)=>{let q=new T.Mesh(g,m);scene.add(q);return q};
const signs=new Map();
function sign(text,sub,fg,bg){
 const k=[text,sub,fg,bg].join('|');
 if(!signs.has(k))signs.set(k,new T.MeshBasicMaterial({map:img(512,192,(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.strokeStyle=fg;c.globalAlpha=.62;c.lineWidth=3;c.strokeRect(13,13,w-26,h-26);c.globalAlpha=1;c.textAlign='center';c.fillStyle=fg;c.font='bold 49px sans-serif';c.fillText(text,w/2,89,w-36);c.font='24px sans-serif';c.fillText(sub,w/2,137,w-40)}),side:T.DoubleSide}));
 return signs.get(k);
}
const iron=matt('#302c35'), aluminum=matt('#9b9ba3'), wood=matt('#705346'), lightwood=matt('#9d7149'), dark=matt('#2b2229'), wire=matt('#2e242f'), glass=matt('#81909d',.1), green=matt('#4b6251'),leaf=matt('#667f54'), leafD=matt('#2b5239'), leafP=matt('#345e45'), rubber=matt('#242329'), skyWindow=matt('#dca06b',.46), bulb=matt('#ffa951',3.3);
const cloth=[matt('#8d3e43'),matt('#387772'),matt('#b49363'),matt('#626286'),matt('#ad6e5d')], stripe=matt('#d0aa83'), cream=matt('#d9bb9a');
scene.add(new T.HemisphereLight('#bbb8eb','#96705e',1.83));
const moon=new T.DirectionalLight('#d0d9fb',1.85);moon.position.set(-8,12,4);scene.add(moon);
const warm=(x,y,z,p,r)=>{const l=new T.PointLight('#ffb66c',p,r,1.85);l.position.set(x,y,z);scene.add(l)};
warm(-2.4,3.4,0,28,13); warm(2.2,3.3,-9,39,15); warm(-2.1,3.2,-21,33,14); warm(7,3.6,-30,44,13); warm(19,3.5,-31,44,12);

B(road,0,-.23,-11,8.7,.46,58);B(road,12,-.24,-30,18,.45,7.6);
for(const [x,z,w,d] of [[0,-35,8.7,5],[18,-30,5,8],[-2,15,12,14]])B(matt('#565059'),x,-.35,z,w,.5,d);
for(let i=0;i<106;i++){
 let branch=i>78;let x=branch?4+rand()*19:spread()*8,z=branch?-30+spread()*6:10-rand()*49;
 const p=matt(pick(['#696062','#524743','#7d6a60','#58555b','#625958']));
 B(p,x,.009,z,.13+rand()*.5,.013,.33+rand()*.9,0,spread());
 if(i%3===0){const puddle=matt('#80777a');put(orb,puddle,x,.023,z,.22+rand()*.44,.007,.35+rand()*.6)}
}
for(const s of [-1,1]){for(let z=12;z>=-38;z-=3.15){if(s===1&&z<=-26&&z>=-35)continue;B(matt('#797071'),s*3.93,.04,z,.5,.09,3.12);}}
function building(x,z,s,n,branch=false){
 let h=7.5+rand()*6,d=4.76,w=4.3,base=pick(plaster);
 const xx=(u,v)=>branch?x+v:x+s*u, zz=(u,v)=>branch?z+s*u:z+v, yaw=branch?0:Math.PI/2, 
 rect=(m,u,y,v,a,b,c)=>B(m,xx(u,v),y,zz(u,v),branch?c:a,b,branch?a:c);
 rect(base,2.25,h/2,0,w,h,d);rect(matt('#786a67'),2.25,h,.0,w+.12,.24,d+.08);rect(dark,-.02,1.5,0,.14,3.0,3.55);
 for(let j=1;j<Math.floor(h/2.7);j++){
 const y=1.65+j*2.45;
 for(let v of [-1.22,1.0]) {
  rect(cream,-.1,y,v,.23,1.53,1.13);rect(rand()>.61?skyWindow:glass,-.24,y,v,.10,1.33,.96);
  for(let k=-1;k<=1;k++)rect(iron,-.32,y,v+k*.21,.03,1.29,.023);
  rect(iron,-.33,y,v,.04,.05,.95);
 }
 if((j+n)%3!==0){
  rect(base,-.48,y-.89,0,1.06,.17,3.92);
  rect(iron,-.99,y-.2,0,.075,.09,3.86);
  for(let v=-1.81;v<1.95;v+=.26)rect(iron,-.99,y-.55,v,.04,.63,.035);
  if((n+j)%2===0){rect(green,-.68,y-.55,-1.32,.30,.24,.51);for(let k=0;k<4;k++)O(leaf,xx(-.74,-1.5+k*.14),y-.32,zz(-.74,-1.5+k*.14),.15,.24,.17)}
 }
 if((n+j)%4===0){rect(aluminum,-.09,y+.1,1.85,.32,.48,.73);rect(iron,-.28,y+.1,1.85,.06,.31,.52);}
 }
 for(let j=0;j<17;j++)rect(matt('#514a49'),-.16,.38+j*.11,-1.61,.06,.033,.65);
 rect(iron,-.11,3.35,-1.98,.10,6.7,.068);
 if(n%2===0)for(let j=0;j<3;j++)rect(pick(cloth),-.94,5.4,1.0+j*.34,.043,.57,.28);
 if(n%4===0)rect(green,2.3,h+.45,1.1,1.45,.91,1.39);
}
for(let z=12,i=0;z>=-38;z-=4.8,i++)for(let s of [-1,1]){ if(s===1&&z<-26&&z>-35)continue;building(s*4.38,z,s,i+Number(s>0));}
for(let x=6,i=0;x<=25;x+=4.8)for(let s of [-1,1])building(x,-30+s*3.9,s,i+3,true);
for(let i=0;i<26;i++){const x=spread()*65,z=spread()*22-46;const h=6+rand()*14;B(pick(plaster),x,h/2-1,z,3+rand()*3,h,4);}
for(let j=0;j<8;j++){
 const z=10-j*5.25;
 for(let i=0;i<8;i++){
 let x=-4.2+i*1.2;const y=5.9-.95*Math.sin(i*.45);
 rod(wire,V(x,y,z),V(x+1.2,5.9-.95*Math.sin((i+1)*.45),z),.016);
 if(i>0){rod(wire,V(x,y,z),V(x,y-.14,z),.012);O(bulb,x,y-.18,z,.043,.067,.043);}
 }
}
for(let j=0;j<15;j++){const a=V(-4.4,7.3+j%3*.4,15-j*3.5);const b=V(4.4,7+j%4*.32,11-j*3.4);const mid=a.clone().lerp(b,.5);mid.y-=.48;rod(wire,a,mid,.015);rod(wire,mid,b,.015);}
const palettes=[
 {name:'HỒNG',c:['#e35a78','#a63055','#f19da2'],t:0},{name:'LY',c:['#f5c8ac','#fff0ce','#ed927c'],t:1},
 {name:'CÚC',c:['#f9c753','#e99935','#ffdd67'],t:2},{name:'SEN',c:['#ed8eae','#fad3bc','#c95385'],t:3},
 {name:'LAN',c:['#bd80cf','#dba5df','#765aa1'],t:4},{name:'MIMOSA',c:['#edbb45','#fecf6a','#dca52f'],t:5},
 {name:'HƯỚNG DƯƠNG',c:['#f9c34f','#db9426','#ffe27a'],t:6}];
const flowerMid=[matt('#7e333a'),matt('#c58e40'),matt('#ad762c'),matt('#b7974a'),matt('#a15b84'),matt('#dbae47'),matt('#70412a')];
function flower(x,y,z,sz,p,angle){
 const chosen=matt(pick(p.c),.10), alt=matt(p.c[1],.08), tint=matt(p.c[2],.08);
 let count=[9,6,13,8,5,5,11][p.t];
 for(let i=0;i<count;i++){
  let theta=i/count*6.283+angle, r=sz*(p.t===1?.58:.47);
  const x1=x+Math.cos(theta)*r,z1=z+Math.sin(theta)*r;
  const yy=y+Math.sin(theta+angle)*sz*.25;
  O(i%4===0?tint:chosen,x1,yy,z1,sz*(p.t===2?.49:.6),sz*(p.t===3?.33:.21),sz*.29,0,-theta,i%2?-.19:.29);
  if((p.t===0||p.t===2||p.t===3)&&i%2===0)O(tint,x+Math.cos(theta)*r*.48,yy+sz*.24,z+Math.sin(theta)*r*.48,sz*.44,sz*.23,sz*.22,0,-theta,.45);
 }
 O(flowerMid[p.t],x,y+sz*.16,z,sz*.27,sz*.19,sz*.27);
}
const bucketsM=[matt('#336865'),matt('#6d8e86'),matt('#5d555a'),matt('#88817a'),matt('#41676d')];
function bouquet(x,y,z,p,n,sc=1){
 const b=pick(bucketsM), r=sc*.255, h=sc*.51;
 put(taper,b,x,y+h/2,z,r,h,r);put(cyl,iron,x,y+h+.004,z,r*.94,.018,r*.94);
 put(torus,aluminum,x,y+h,z,r*.93,r*.93,r*.49,-Math.PI/2);
 for(let i=0;i<n;i++){const a=rand()*6.283,skew=rand()*.34*sc,dx=Math.cos(a)*skew,dz=Math.sin(a)*skew,
 yy=y+h+(.23+rand()*.53)*sc;rod(leafD,V(x+dx*.18,y+h,z+dz*.18),V(x+dx,yy,z+dz),.009*sc);
 O(i%2?leaf:leafP,x+dx*.66+.05,yy-.15*sc,z+dz*.7,.135*sc,.035*sc,.055*sc,0,-a,.51);
 flower(x+dx,yy,z+dz,sc*([.105,.14,.09,.145,.10,.063,.16][p.t])*(.7+rand()*.33),p,a);
 }
}
function stand(pos,s,i,branch=false){
 const x=branch?pos:s*3.41,z=branch?-30+s*2.96:pos;
 const px=(u,v)=>branch?x+v:x+s*u, pz=(u,v)=>branch?z+s*u:z+v, 
 rect=(m,u,y,v,a,b,c,rx=0)=>B(m,px(u,v),y,pz(u,v),branch?c:a,b,branch?a:c,branch?rx:0,0,branch?0:-rx*s);
 const accent=cloth[i%cloth.length], shop=branch?['CHÈ CAMPUCHIA','XIÊN NƯỚNG','SÚP CUA','BÁNH TRÁNG'][i%4]:['HOA TƯƠI','HOA LY & HỒNG','HOA ĐÀ LẠT','GÓI HOA','HOA HỒ THỊ KỶ'][i%5];
 const sub=branch?'HỒ THỊ KỶ · PHỐ ẨM THỰC':'HỒ THỊ KỶ · SÀI GÒN';
 rect(wood,.13,.47,0,.88,.91,2.57);rect(lightwood,.13,.98,0,1.02,.115,2.73);
 for(let v=-1.23;v<1.3;v+=.133)rect(cream,-.324,.48,v,.033,.82,.023);
 for(const v of [-1.42,1.42]){
   rect(aluminum,-.65,1.57,v,.043,3.14,.043);rect(aluminum,1.02,1.57,v,.053,3.14,.043);
   rect(iron,-.2,3.0,v,1.89,.058,.049);
 }
 for(let j=0;j<16;j++)rect(j%4===0?stripe:accent,.18,3.01,-1.41+j*.188,1.91,.04,.193,-.105);
 rect(accent,-.79,2.86,0,.05,.19,2.94);
 const sa=branch?(s>0?Math.PI:0):(s>0?-Math.PI/2:Math.PI/2);
 put(plane,sign(shop,sub,'#f3d0a1',branch?'#66362b':'#284b45'),px(.31,0),3.47,pz(.31,0),2.74,.72,1,0,sa);
 rect(bulb,-.40,2.73,0,.09,.061,1.49);
 doGlow(px(-.68,0),pz(-.68,0),branch?3.6:2.8,branch?2.8:3.6);groundShadow(x,z,1.7,2.8);
 if(!branch){
   for(let j=0;j<7;j++){
    const u=j>=4?-1.06:-.207, v=j>=4?(j-5)*.89:(j-1.5)*.65;
    bouquet(px(u,v),j>=4?.06:1.04,pz(u,v),palettes[(i*2+j)%7],j>=4?5:6,j>=4?1.04:.83);
   }
   for(let j=0;j<4;j++)rect(pick([cream,lightwood,wood]),.65,.19+(j%2)*.28,-1.5+(j>=2?.5:0),.44,.27,.39);
 }else{
   for(let j=0;j<5;j++){
    const v=-.9+j*.45;
    put(taper,cream,px(-.13,v),1.065,pz(-.13,v),.125,.13,.125);
    put(cyl,matt(pick(['#ce924f','#b65e42','#d6b676','#8c7649'])),px(-.13,v),1.135,pz(-.13,v),.116,.018,.116);
    for(let k=0;k<3;k++)O(matt(pick(['#d88a38','#eee2b8','#6e8d4d'])),px(-.13+spread()*.12,v+spread()*.12),1.15,pz(-.13+spread()*.12,v+spread()*.12),.026,.021,.024);
   }
   rect(iron,-.1,1.42,1.12,.48,.69,.31);rect(cream,.65,1.87,0,.16,.04,1.8);
   for(let j=0;j<12;j++){put(taper,matt(j%2?'#cbb294':'#bc7c5a'),px(.65,-.82+.142*j),1.94,pz(.65,-.82+.142*j),.058,.13,.056);}
   const stool=matt(i%2?'#aa5049':'#577c77'); for(let j=0;j<2;j++){
    rect(stool,-.98,.42,(j-.5)*1.25,.32,.07,.35);for(let a of [-1,1])for(let b of [-1,1])rect(stool,-.98+a*.115,.19,(j-.5)*1.25+b*.13,.038,.38,.041);
   }
 }
}
for(let i=0;i<8;i++){const z=6-i*4.4;for(let s of [-1,1]){if(s===1&&z<-24)continue;stand(z,s,i+(s>0?0:2));}}
for(let i=0;i<4;i++)for(let s of [-1,1])stand(6.8+i*4.4,s,i+(s>0?0:1),true);
B(wood,0,4.35,5.3,5.63,.83,.16);put(plane,sign('CHỢ HOA HỒ THỊ KỶ','SÀI GÒN · MỘT HẺM HOA','#ffe0ae','#4f302b'),0,4.35,5.40,5.5,.77,1);
for(let s of [-1,1])B(wood,s*2.86,2.16,5.3,.105,4.35,.13);
B(wood,4.9,3.93,-30,.14,.78,5.46);put(plane,sign('PHỐ ẨM THỰC','HỒ THỊ KỶ · SÀI GÒN','#ffe3ac','#612d2a'),4.815,3.95,-30,5.23,.71,1,0,-Math.PI/2);

// The parked scooters use the same body proportions as the moving street fleet;
 // retain the market-specific flower crates mounted above the rear racks.
const fleet=roadFleet(T,scene);
let parkedIndex=0;
function scooter(x,z,yaw,color,flowers){
 const tx=(a,b)=>x+Math.cos(yaw)*a+Math.sin(yaw)*b,tz=(a,b)=>z-Math.sin(yaw)*a+Math.cos(yaw)*b;
 const sB=(m,a,y,b,w,h,d,rx=0)=>B(m,tx(a,b),y,tz(a,b),w,h,d,rx,yaw);
 const SV=(a,y,b)=>V(tx(a,b),y,tz(a,b));
 Object.assign(fleet.add('scooter',parkedIndex++*11,{parked:true,paint:new T.Color(color).getHex()}),
  {x,y:.012,z,yaw:yaw+Math.PI,lean:flowers?0:.066});
 if(flowers){
  sB(wood,0,.9,.57,.73,.16,.57);sB(green,0,1.026,.61,.69,.26,.53);
  for(let j=0;j<9;j++){const a=spread()*.63,b=.58+spread()*.47,y=1.32+rand()*.23;rod(leafD,SV(a,.98,b),SV(a,y,b),.012);flower(tx(a,b),y,tz(a,b),.115,palettes[j%4],j);}
 }

}
scooter(-.46,-5.55,.23,'#a9534d',true);scooter(2.15,-13.8,-.24,'#477b87',false);scooter(-2.22,2.55,.15,'#6f7892',false);scooter(2.63,-23.4,-.12,'#b48555',false);
scooter(14.2,-32.1,Math.PI/2,'#426c60',true);scooter(-2.1,9.9,.42,'#bfa696',true);
fleet.bake();fleet.step();
const people=[];
function person(x,z,yaw,shirt,size,sway=0){
 const g=new T.Group();scene.add(g);g.position.set(x,.05,z);g.rotation.y=yaw;g.scale.setScalar(size);
 const skin=matt('#b88b70'), pants=matt(pick(['#41414b','#625661','#464d53'])), top=matt(shirt), hair=matt('#2e2527'), shoes=matt('#322a30');
 const mk=(geo,mat,a,b,c,w,h,d,rx=0,rz=0,owner=g)=>{const m=new T.Mesh(geo,mat);m.position.set(a,b,c);m.scale.set(w,h,d);m.rotation.set(rx,0,rz);owner.add(m);return m};
 mk(orb,top,0,1.145,0,.236,.316,.139);
 mk(orb,skin,0,1.58,.013,.126,.157,.121);
 mk(orb,hair,0,1.66,-.043,.132,.119,.128);
 mk(orb,skin,0,1.55,.113,.037,.045,.037);
 mk(cyl,skin,0,1.42,0,.065,.13,.068);
 const limbs=[];
 for(let side of [-1,1]){
   const leg=new T.Group();leg.position.set(side*.105,.87,0);g.add(leg);limbs.push(leg);
   mk(orb,pants,0,-.3,0,.073,.346,.074,0,0,leg);mk(orb,shoes,0,-.72,.036,.079,.055,.123,0,0,leg);
   mk(orb,top,side*.23,1.18,.0,.085,.171,.083,0,side*.32);
   mk(orb,skin,side*.286,.98,.062,.052,.137,.057,-.43,side*.13);
 }
 if(sway===0&&rand()>.3)mk(cone,matt('#b29668'),0,1.77,.014,.239,.155,.239);
 if(sway!==0)mk(box,pick([cream,wood]),.31,.73,.056,.23,.22,.26,0,.08);
 groundShadow(x,z,.64,.62);people.push({g,x,z,sway,limbs,p:rand()*6});
}
person(1.94,-2.7,-.53,'#9e7469',.98,.38);person(-2.55,-10.2,1.27,'#724c68',.99);person(1.91,-16.9,.65,'#6f968c',.99,.22);
person(-2.6,-22.6,-.9,'#99634c',.95);person(2.14,2.05,-.65,'#829db2',.97);
person(8.6,-31.96,-.4,'#ab6154',.96,.3);person(15.7,-27.8,2.7,'#618b83',.99);
person(21,-31.2,1.65,'#987b65',1.03);person(13.35,-27.96,-2.45,'#ad8c64',.91);

for(const {g,m,list} of buckets.values()) {
 const ims=new T.InstancedMesh(g,m,list.length);
 list.forEach((matrix,i)=>ims.setMatrixAt(i,matrix));ims.instanceMatrix.needsUpdate=true;scene.add(ims);
}

const shots=[
{time:0,position:[.1,12.1,16],target:[-.45,3.4,4.9],title:'Mái nhà và lối vào',caption:'Một mạng hẻm dân cư ôm lấy khu chợ hoa. Vị trí từng quầy trong cảnh là minh họa.'},
{time:5,position:[.1,3.1,7.2],target:[.12,2,-1.6],title:'Xuống ngang tầm mắt',caption:'Hoa được xếp thành bó và đặt trong xô, thùng; những dãy sạp san sát nhau.'},
{time:9,position:[.6,1.61,-4.7],target:[-.46,1.36,-6.05],title:'Xe chở hoa trong hẻm',caption:'Hoa từ Đà Lạt và các tỉnh miền Tây về chợ; xe ngoài cảnh là bản dựng minh họa.'},
{time:13,position:[.20,1.57,-9.9],target:[-1.80,1.55,-12.3],title:'Cận cảnh một sạp hoa',caption:'Nhận diện hồng, ly, cúc, sen, lan, mimosa và hướng dương trong bản dựng.'},
{time:18,position:[-.2,1.61,-19.7],target:[0,1.65,-26.6],title:'Men theo hai hàng sạp',caption:'Hẻm hẹp là đặc trưng đã đối chiếu. Không dùng bản dựng này để tìm đúng vị trí một cửa hàng.'},
{time:23,position:[1.06,1.60,-28.9],target:[6.75,1.67,-30.33],title:'Rẽ sang khu ăn uống',caption:'Phần nối hai khu được nén để kể chuyện; không phải hướng dẫn rẽ tại một giao lộ thật.'},
{time:29,position:[9.33,1.56,-30.20],target:[12.89,1.58,-31.1],title:'Phố ẩm thực',caption:'Ghé các quầy nhỏ, xem ghế thấp và những món gợi nhớ khu chợ Campuchia.'},
{time:35,position:[14.5,1.68,-30.34],target:[17.4,1.3,-32.4],title:'Dừng lại bên quầy chè',caption:'Chè kiểu Campuchia là một điểm nhận diện; tên và bài trí quầy trong cảnh không chỉ một cửa hàng thật.'}
];
const note='Không gian minh họa dựa trên ảnh tư liệu về hẻm, sạp hoa và khu ẩm thực. Không phải bản quét, không gán sơ đồ, biển hiệu hoặc giờ bán cho quầy thật.';
return {id:'hothiky',title:'Chợ hoa Hồ Thị Kỷ',subtitle:'Hẻm hoa và khu ẩm thực',scene,shots,trafficStats:fleet.stats,note,source:[
 {title:'Ảnh phóng sự Báo Ảnh Việt Nam (TTXVN)',url:'https://vietnam.vnanet.vn/vietnamese/print/ho-thi-ky-cho-hoa-khong-ngu-o-thanh-pho-ho-chi-minh-468268.html'},
 {title:'VOH: khu phố hoa và ẩm thực Hồ Thị Kỷ',url:'https://voh.com.vn/radio/shopping-cuoi-tuan-am-610/trien-lam-quoc-te-nganh-luong-thuc-thuc-pham-foodex-2023-14230701000032167.html'},
 {title:'Visit HCMC: trải nghiệm ẩm thực đường phố',url:'https://visithcmc.vn/vi/thien-duong-am-thuc-duong-pho-tai-sai-gon/'}],
spawn:{position:[.3,1.65,3.4],target:[0,1.55,-2]},bounds:{min:[-2,-33],max:[20.4,13]},
allow:(x,z)=>((x>-1.97&&x<1.97&&z>-33&&z<13)||(x>-.28&&x<20.5&&z>-31.52&&z<-28.70))&&((x+.46)**2/.52**2+(z+5.55)**2/1.11**2>1),
spots:[{title:'Dãy sạp hoa',caption:'Hồng, ly, cúc; hoa đặt trong xô và bó.',position:[.1,1.65,-9],target:[-2.25,1.34,-11.6]},
{title:'Xe hoa',caption:'Góc sát xe để thấy thùng, giá chở và hai bánh tách nhau.',position:[.69,1.65,-4],target:[-.46,1.13,-5.58]},
{title:'Dãy ăn uống',caption:'Chè và quầy ăn nhỏ, không dựng cửa hàng cụ thể.',position:[9,1.65,-30.22],target:[14.2,1.4,-32.19]}],
animate(t){for(const {g,x,z,sway,limbs,p} of people){g.position.set(x+.1*Math.sin(t*.77+p),.05+.016*Math.sin(t*3.2+p),z+sway*Math.sin(t*.42+p));for(let i=0;i<2;i++)limbs[i].rotation.x=(sway?.24:.045)*Math.sin(t*2.75+p+i*Math.PI);}}
};
}
