/**
 * NGUYỄN HUỆ — chiều từ công viên Tượng đài ra sông.
 * +Z follows the street towards Bạch Đằng. Distances along Z are compressed.
 * All geometry, signs, ornament and textures are drawn for this model.
 */
export function build({T}) {
  const scene=new T.Scene();
  scene.name='Nguyễn Huệ · giờ lên đèn';
  const V=(x,y,z)=>new T.Vector3(x,y,z), pi=Math.PI, TAU=2*pi, cos=Math.cos,sin=Math.sin;
  let seed=400742;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
  const one=a=>a[Math.floor(rand()*a.length)], jitter=n=>(rand()-.5)*n;
  const mix=(a,b,f)=>a+(b-a)*f;
  scene.background=new T.Color('#94afcb');scene.fog=new T.FogExp2('#adc1d3',.0057);
  const hemi=new T.HemisphereLight('#fff4df','#9187a8',1.87);scene.add(hemi);
  const sun=new T.DirectionalLight('#ffcd96',2.03);sun.position.set(-43,64,33);scene.add(sun);
  const rim=new T.DirectionalLight('#9bcefc',.72);rim.position.set(54,14,-40);scene.add(rim);
  const cube=new T.BoxGeometry(1,1,1), cylinder=new T.CylinderGeometry(1,1,1,14), orb=new T.SphereGeometry(1,9,6), ball=new T.IcosahedronGeometry(1,1), disk=new T.CylinderGeometry(1,1,1,64), cone=new T.ConeGeometry(1,1,8), quad=new T.PlaneGeometry(1,1);
  const entries=new Map(), objet=new T.Object3D(), pal=new Map(), bills=new Map();
  function mat(c){if(typeof c!=='string')return c;if(!pal.has(c))pal.set(c,c.startsWith('!')?new T.MeshBasicMaterial({color:c.slice(1),toneMapped:false}):new T.MeshLambertMaterial({color:c}));return pal.get(c)}
  function put(g,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    const m=mat(color), key=g.id*65536+m.id;
    let q=entries.get(key);if(!q){q={g,m,a:[]};entries.set(key,q)}
    objet.position.set(x,y,z);objet.scale.set(w,h,d);objet.rotation.set(rx,ry,rz);objet.updateMatrix();q.a.push(objet.matrix.clone());
  }
  const box=(col,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>put(cube,col,x,y,z,w,h,d,rx,ry,rz);
  const ell=(col,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>put(orb,col,x,y,z,w,h,d,rx,ry,rz);
  const cy=(col,x,y,z,r,h,geom=cylinder)=>put(geom,col,x,y,z,r,h,r);
  function link(col,a,b,r) {
    const mid=a.clone().lerp(b,.5), delta=b.clone().sub(a), len=delta.length();
    const qq=new T.Quaternion().setFromUnitVectors(V(0,1,0),delta.normalize()),rot=new T.Euler().setFromQuaternion(qq);
    put(cylinder,col,mid.x,mid.y,mid.z,r,len,r,rot.x,rot.y,rot.z);
  }
  function canvas(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex}
  function texture(txt,fg,bg){
    const key=[txt,fg,bg].join(' ');
    if(!bills.has(key))bills.set(key,new T.MeshBasicMaterial({side:T.DoubleSide,map:canvas(384,96,(c,w,h)=>{
      c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.font='700 53px Arial, sans-serif';c.fillText(txt,w/2,h/2+4,w-18);
      c.globalAlpha=.7;c.strokeStyle=fg;c.lineWidth=1.3;c.strokeRect(5,5,w-10,h-10);
    })}));
    return bills.get(key)
  }
  const ao=new T.MeshBasicMaterial({map:canvas(64,64,c=>{const g=c.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'rgba(16,19,42,.62)');g.addColorStop(1,'rgba(27,18,46,0)');c.fillStyle=g;c.fillRect(0,0,64,64)}),transparent:true,depthWrite:false});
  function shade(x,z,w,d,y=.035){put(quad,ao,x,y,z,w,d,1,-pi/2)}
  const stone='#ece0c4',cream='#ffe9b6',yellow='#dfad68',light='#fff0db',gold='#c79b52',gray='#958678',iron='#384556',bronze='#6f5646',black='#424047',red='#ae5743',ox='#7f4039';
  // The geometry is not georeferenced: connected public-space model, not a road map.
  box('#6f7885',0,-.45,93,159,.68,235);
  const paving=canvas(512,512,(c,w,h)=>{
    c.fillStyle='#a99f9c';c.fillRect(0,0,w,h);
    for(let u=0;u<8;u++)for(let v=0;v<8;v++){
      const val=157+Math.floor(rand()*18);c.fillStyle='rgb('+val+','+(val+3)+','+(val+5)+')';c.fillRect(u*64+1,v*64+1,62.7,62.7);
      c.strokeStyle='#99969a';c.lineWidth=.6;c.strokeRect(u*64+.8,v*64+.8,62.3,62.3);
    }
    c.globalAlpha=.20;for(let j=0;j<10000;j++){c.fillStyle=rand()>.5?'#dae3e7':'#625967';c.fillRect(rand()*w,rand()*h,rand()*2+.5,rand()*2+.5)}
  });
  paving.wrapS=paving.wrapT=T.RepeatWrapping;paving.repeat.set(4,21);
  const ground=new T.MeshStandardMaterial({map:paving,roughness:.67});
  box(ground,0,-.09,94,33,.18,176);
  for(const s of [-1,1]){
    box('#5a6472',s*21.3,-.101,93,9.5,.16,176);
    box('#989a9c',s*29,-.10,93,5.9,.2,176);
    box('#decec4',s*16.4,.024,94,.22,.07,176);
    box('#ebe2d0',s*25.9,.024,94,.15,.055,176);
    box('#756b76',s*9.28,.003,94,.15,.008,176);
    for(let z=10;z<180;z+=5.4)box('#ddd3c2',s*21.1,.005,z,.11,.025,2.48);
  }
  box('#646b74',0,-.03,4.8,123,.055,9.7);
  box('#6d727d',0,-.025,188.5,147,.05,14.1);
  box('#a0a4a7',0,-.04,203,147,.075,15.5);
  for(let x=-2.5;x<=2.5;x+=.66)box('#efebdc',x,.009,188,.35,.018,12.5);
  for(let z of [14,29,47,85,100,115,130,145,160,175])box('#8d8e94',0,.009,z,32.3,.017,.22);
  // Five consecutive gates and a central colonnade, from the Department of Culture photo set.
  const archShape=new T.Shape();archShape.moveTo(-1,0);archShape.lineTo(-1,1);archShape.absarc(0,1,1,pi,0,true);archShape.lineTo(1,0);archShape.closePath();
  const arch=new T.ExtrudeGeometry(archShape,{depth:1,bevelEnabled:false,curveSegments:12});
  const triS=new T.Shape();triS.moveTo(-1,0);triS.lineTo(0,1);triS.lineTo(1,0);triS.closePath();
  const tri=new T.ExtrudeGeometry(triS,{depth:1,bevelEnabled:false});
  function portal(x,y,z,w,h,col,withBars=true){
    put(arch,stone,x,y,z,w*.58,h*.53,.20);
    put(arch,col,x,y+.12,z+.204,w*.475,(h-.24)*.495,.08);
    box(cream,x,y+.15,z+.22,w*1.28,.18,.56);
    box(cream,x,y+h*.5,z+.14,w*1.24,.15,.42);
    if(withBars){for(let j=-2;j<=2;j++)box(iron,x+w*.145*j,y+h*.40,z+.296,.056,h*.72,.063);}
    box(gold,x,y+h*1.04,z+.19,.24,.32,.23);
  }
  const roofG=new T.CylinderGeometry(.48,1,1,4,1,false,pi/4);
  function cap(x,y,z,w,h,d){
    put(roofG,red,x,y+h/2,z,w*.72,h,d*.72);
    for(const e of [-1,1])link(ox,V(x+e*w*.5,y,z+d*.5),V(x+e*w*.24,y+h,z+d*.24),.115);
    box(ox,x,y+h+.01,z,w*.47,.16,d*.45);
  }
  box(yellow,0,6.25,-8.65,88,12.5,15.2);
  box(cream,0,5.26,-.78,88,.46,1.1);box(cream,0,12.23,-.78,88,.55,1.05);
  box(stone,0,.34,-.70,88,.70,1.04);
  for(const s of [-1,1]){
    let cx=s*25.4;
    cap(cx,12.38,-8.4,36,2.25,15.9);
    for(let j=0;j<7;j++){
      let x=s*(11.55+j*4.6), front=-1.015;
      portal(x,.44,front+.01,2.03,4.03,'#605754',false);
      portal(x,6.1,front+.02,2.26,4.8,'#576069');
      for(let a of [-1,1]){box(cream,x+a*1.61,8.68,front+.18,.23,5.69,.40);box(cream,x+a*1.63,5.96,front+.24,.37,.42,.54)}
      box(cream,x,11.6,front+.31,3.9,.17,.68);
      if(j%2===0){put(tri,cream,x,12.52,-.5,1.9,1.24,.47);put(tri,yellow,x,12.57,.015,1.3,.83,.11);}
    }
    for(let x of [s*14.2,s*36.2]) {
      box(yellow,x,6.47,-6.48,9.3,12.92,14.8);
      box(cream,x,12.8,.90,10,.56,.79);
      cap(x,13.0,-6.25,10.28,2.55,15.1);
      put(tri,cream,x,12.96,1.08,5.1,2.60,.51);put(tri,yellow,x,13.05,1.62,4.1,1.86,.08);
      ell(stone,x,13.75,1.78,.60,.51,.15);
      for(let u=-1;u<=1;u++){
        portal(x+u*2.77,.38,1.0,1.77,4.37,'#675447');
        portal(x+u*2.77,6.07,1.0,1.62,4.93,'#59616a');
      }
      for(let a of [-1,1]){box(cream,x+a*4.52,6.52,1.22,.51,12.8,.65);cy(cream,x+a*4.55,13.48,1.39,.26,1.21)}
    }
  }
  box(yellow,0,6.8,-5.77,20.8,13.6,15.6);
  box(cream,0,.28,2.05,21.15,.54,.9);box(cream,0,5.21,2.0,21.05,.61,1.0);
  for(let i=-2;i<=2;i++){
    portal(i*3.64,.29,2.07,2.86,4.58,'#56483d');
    portal(i*3.64,6.04,2.07,2.39,5.54,'#556878');
    box(cream,i*3.64,12.12,2.02,3.44,.28,.59);
    for(let j=-3;j<=3;j++)box(iron,i*3.64+j*.43,6.09,3.0,.067,1.12,.066);
  }
  box(cream,0,5.42,2.37,21.4,.32,1.88);box(iron,0,6.64,3.06,20.3,.11,.1);
  for(let i=-2.5;i<3;i++){
    let x=i*3.64;
    cy(stone,x,9,2.83,.35,6.67);cy(cream,x,12.25,2.83,.52,.50);cy(cream,x,5.91,2.83,.54,.67);
    for(let j=-1;j<=1;j++)ell(stone,x+j*.31,12.19,3.19,.21,.33,.16,0,0,j*.51);
  }
  box(cream,0,13,1.97,21.6,.56,2.57);cap(0,13.3,-5.39,21.7,4.05,15.35);
  // Circular clock, louvers, flank ornaments and the raised crown.
  box(yellow,0,17.45,-2.07,7.52,10.61,7.77);
  for(let h of [13.39,15.58,19.42,22.58])box(cream,0,h,-2.05,8.45,.37,8.77);
  for(let s of [-1,1]){box(stone,s*3.34,18.17,1.95,.46,8.56,.68);portal(s*1.54,19.67,1.92,1.34,2.7,'#555465',false);
    for(let j=0;j<5;j++)box(iron,s*1.54,19.93+j*.33,2.24,1.03,.062,.09);
    put(tri,cream,s*6.45,13.37,2.56,2.86,3.22,.42);ell(stone,s*6.53,14.41,3.1,.76,.75,.25);
    cy(cream,s*7.68,14.39,2.32,.24,1.83);ell(cream,s*7.68,15.52,2.32,.37,.43,.37);
  }
  put(disk,iron,0,17.52,2.14,1.67,.24,1.67,pi/2);
  put(disk,'!#fff1c8',0,17.52,2.34,1.49,.22,1.49,pi/2);
  for(let j=0;j<12;j++){let a=j*TAU/12;box(iron,1.27*sin(a),17.52+1.27*cos(a),2.49,.10,.28,.065,0,0,-a);}
  link(iron,V(0,17.52,2.55),V(-.69,18.21,2.55),.072);link(iron,V(0,17.52,2.56),V(.93,18.04,2.56),.044);
  put(tri,cream,0,22.75,2.14,4.23,1.58,.39);put(tri,yellow,0,22.86,2.66,3,1.06,.20);
  cap(0,22.74,-2.18,7.8,3.62,7.64);
  cy(iron,0,28.22,-1.83,.057,4.58);
  box('!#bd3040',1.18,29.16,-1.83,2.34,1.5,.037);
  const starS=new T.Shape();
  for(let i=0;i<=10;i++){let t=i*pi/5,r=i%2?.17:.42;starS[i?'lineTo':'moveTo'](sin(t)*r,cos(t)*r)}
  const star=new T.ShapeGeometry(starS);put(star,new T.MeshBasicMaterial({color:'#ffdc63',side:T.DoubleSide}),1.18,29.20,-1.80,1,1,1);
  // Public monument represented only by the plinth and a wayfinding label.
  for(const [y,w,h,col] of [[.19,7.6,.38,'#ae8b78'],[.51,6.1,.28,'#b17f66'],[.82,4.82,.37,'#a86350'],[1.44,4.16,.91,'#ba8d77']])box(col,0,y,34,w,h,w*.67);
  put(quad,texture('KHU TƯỢNG ĐÀI','#fce2b0','#925750'),0,1.42,35.408,3.85,.82,1);
  for(const side of [-1,1]){
    let x=side*10.56;
    box(cream,x,.13,31,5.42,.27,36);box('#62815d',x,.31,31,5.18,.26,35.77);
    for(let j=0;j<27;j++) for(let a of [-1,1]){let xx=x+a*2.22,zz=14+j*1.32;
      put(ball,one(['#598052','#718c51','#517d51']),xx,.55,zz,.53,.43,.81);
      for(let n=0;n<3;n++) put(ball,one(['#f2ae49','#e65b57','#f9d576']),xx+jitter(.74),.84+rand()*.15,zz+jitter(.89),.13,.14,.12);
    }
  }
  // Shallow, low-profile lotus and a ring of water jets beside Lê Lợi.
  const fz=70;
  cy('#948d86',0,.16,fz,9.68,.30,disk);cy('#e9d7c5',0,.34,fz,9.37,.15,disk);
  const basin=new T.MeshStandardMaterial({color:'#33849a',metalness:.23,roughness:.23,emissive:'#18627a',emissiveIntensity:.22});
  cy(basin,0,.419,fz,8.93,.058,disk);cy('#557f8c',0,.62,fz,2.45,.43,disk);
  const petalGeom=new T.BufferGeometry(), pv=[],pt=[];
  for(let j=0;j<=10;j++)for(let k=0;k<=6;k++){
    let t=j/10,u=k/3-1;
    pv.push((.07+.48*Math.pow(sin(pi*t),.88))*u,t*t*.27+t*.59+.15*u*u*sin(pi*t), t*(.55+.22*t));
    if(j>0&&k>0){let i=j*7+k;pt.push(i-8,i-7,i,i-8,i,i-1)}
  }
  petalGeom.setAttribute('position',new T.Float32BufferAttribute(pv,3));petalGeom.setIndex(pt);petalGeom.computeVertexNormals();
  const petals=['#d3527e','#f991a9','#ffe1b9'].map(color=>new T.MeshPhongMaterial({color,side:T.DoubleSide,shininess:45,emissive:color,emissiveIntensity:.23}));
  for(let ring=0;ring<3;ring++){
    let n=12-ring*2,r=1.28-ring*.39,s=3-ring*.26;
    for(let j=0;j<n;j++) {
      const a=TAU*j/n+ring*.34;
      const petalscale=ring===0?.74:ring===1?.95:1.29; const rise=.53+ring*.19;
      put(petalGeom,petals[ring],sin(a)*r,rise,fz+cos(a)*r,s*.72,s*petalscale,s,0,a,0);
      const vtx=(t,u)=>{const du=(.07+.48*Math.pow(sin(pi*t),.88))*u*s*.72,dv=r+t*(.55+.22*t)*s;
        return V(dv*sin(a)+du*cos(a),rise+(t*t*.27+t*.59+.15*u*u*sin(pi*t))*s*petalscale,fz+dv*cos(a)-du*sin(a));};
      for(let j=1;j<=6;j++)for(let u of [-1,1]) link('!#ffd8d5',vtx((j-1)/6,u),vtx(j/6,u),.011);
      if(!ring)for(let j=1;j<=6;j++)link('!#ff94b3',vtx((j-1)/6,0),vtx(j/6,0),.017);

    }
  }
  const ripple=new T.TorusGeometry(1,.006,4,36);
  for(let rad of [4.46,4.61,4.87,5.28,7.81])put(ripple,'#6cc8cf',0,.45,fz,rad,rad,.72,-pi/2);
  const shine=new T.MeshBasicMaterial({color:'#a2e6ee',transparent:true,opacity:.58,depthWrite:false});
  const jetGeo=new T.TubeGeometry(new T.QuadraticBezierCurve3(V(0,.46,8.33),V(0,3.86,6.6),V(0,.46,4.77)),16,.041,4,false);
  const sprinklers=[];
  for(let i=0;i<36;i++) {
    const a=TAU*i/36;
    put(jetGeo,shine,0,0,fz,1,1,1,0,a,0);
    cy(iron,sin(a)*8.34,.46,fz+cos(a)*8.34,.125,.1);
    cy('!#ccf4fb',sin(a)*8.33,.53,fz+cos(a)*8.33,.073,.039);
    sprinklers.push(a);
  }
  const beads=new T.InstancedMesh(orb,new T.MeshBasicMaterial({color:'#d4f6ff'}),108);beads.frustumCulled=false;scene.add(beads);
  // The nine levels use a bright concrete balcony lattice; signs indicate categories, not tenancies.
  const cz=129, bg=['#584043','#327275','#923646','#332d3c','#a4643d','#5a6886','#364d44','#242737'];
  const panels=['!#f9d4ab','!#e1b577','!#c6d6d3','#597586','#486479','#617b89','#464d60'];
  const signs=[['CÀ PHÊ','#f5e7bd','#4d5346'],['TRÀ','#ffd7ed','#7d425f'],['CÀ PHÊ','#e3fdf5','#224752'],['BOUTIQUE','#efd49b','#422c2b'],['CAFÉ','#ebc5ad','#53383c']];
  box('#cbc5b5',39,15.26,cz,15,30.52,31.8);box('#efebdf',31.39,15.41,cz,1.35,30.77,31.96);
  box('#525962',30.45,1.91,cz,.32,3.79,31.23);
  for(let j=0;j<6;j++){
    const z=cz-12.61+5.03*j;
    box('#243643',30.19,1.60,z,1,2.95,4.72);
    box(one(panels),29.66,1.49,z,.12,2.31,4.56);
    for(let u of [-1,0,1])box('#665443',29.54,1.6,z+u*1.45,.105,2.38,.068);
    box(cream,29.47,3.19,z,.77,.16,4.89);
    box(one(bg),29.56,3.55,z,.65,.42,4.75);
  }
  for(let j=0;j<8;j++){
    const y=4+j*3.33;
    box(light,30.28,y,cz,2.51,.29,31.93);
    for(let i=0;i<6;i++){
      const z=cz-12.66+i*5.04;
      box(one(bg),30.84,y+1.63,z,.27,3.22,4.72);
      box(one(panels),30.60,y+1.58,z,.29,2.63,4.35);
      for(let k=-2;k<=2;k++)box('#383843',30.39,y+1.58,z+k*.865,.14,2.71,.073);
      box(stone,30.22,y+1.54,z-2.45,2.4,3.27,.25);
      box(light,29.15,y+.29,z,.23,.48,4.84);
      box(iron,29.12,y+1.02,z,.07,.072,4.68);
      for(let k=-8;k<=8;k++)box(iron,29.12,y+.697,z+k*.272,.039,.63,.038);
      if(rand()<.65){
        const t=one(signs);put(quad,texture(t[0],t[1],t[2]),29.012,y+.685,z+jitter(.48),2.75,.71,1,0,-pi/2);
      }
      const isAwning=rand()<.38;
      if(isAwning)box(one(bg),29.59,y+2.72,z,1.47,.10,4.67,0,0,.20);
      if(rand()<.69){
        const branch=one([-1,1]);
        box('#b79b79',29.54,y+.37,z+branch*1.88,.36,.34,.62);
        for(let k=0;k<3;k++)put(ball,one(['#568657','#405943','#72944b']),29.55+jitter(.16),y+.81+rand()*.36,z+branch*1.84+jitter(.65),.31,.53,.32);
      }
      if(rand()>.55)for(let a of [-1,1]){
        box('#393444',29.72,y+.66,z+a*1.01,.38,.08,.42);
        box('#473c49',29.72,y+.50,z+a*1.01,.064,.32,.068);
      }
    }
  }
  box(light,30.22,17.39,cz+15.05,2.39,26.99,.33);box(light,30.20,30.65,cz,2.51,.39,31.34);
  box(cream,29.14,31.23,cz,.50,.84,31.97);
  put(quad,texture('42   NGUYỄN HUỆ','#fff2c4','#184642'),28.81,3.45,cz,7.58,.84,1,0,-pi/2);
  // Glass volumes, planters, lamps and pedestrians give the street scale.
  const fac=['#828d9d','#748b9c','#928783','#9ba4a3','#a3a3a3','#b0a192'],glazing=['#4d6c80','#52697e','#406078','#667c94'];
  function skyline(side,z,width,height,dist){
    const x=side*(dist+8), col=one(fac), pane=one(glazing);
    box(col,x,height/2,z,16,height,width);
    for(let v=1;v<height-1;v+=3.47){
      box(pane,side*(dist-.055),v+1.07,z,.16,2.78,width-.47);
      box('#b6aa9b',side*(dist-.06),v-.46,z,.31,.13,width-.09);
      for(let j=-width/2+1.8;j<width*.47;j+=3.65){
        if(rand()>.78)box(one(panels),side*(dist-.19),v+1.04,z+j,.13,2.35,2.65);
      }
    }
    for(let j=-width/2+.39;j<width*.49;j+=3.65)box(iron,side*(dist-.25),height/2,z+j,.19,height,.085);
    box(cream,side*(dist-.44),4.05,z,1.51,.24,width);
    for(let j=0;j<Math.floor(width/4.53);j++)box(one(bg),side*(dist-.60),3.12,z-width/2+2.3+j*4.53,.68,.60,4.11);
    box('#788a94',x,height+1.18,z,8.12,2.36,width*.6);
  }
  for(let s of [-1,1]){
    for(let [z,w,h] of [[24,25,18.1],[48,21,22],[92,20,35.7],[108,10.3,16.5],[128,28,30],[158,22,49],[172,11,20]]){
      if(s>0&&z===128)continue;
      skyline(s,z,w,h,32.24);
    }
    for(let i=0;i<5;i++)skyline(s,i*42-8,32+rand()*7,31+rand()*53,56+rand()*16);
  }
  // Architecture framing only: do not label background silhouettes as other landmarks.
  for(let j=0;j<18;j++){
    const x=-120+j*14,h=17+rand()*45; const z=-32+rand()*12;
    box(one(fac),x,h/2,z,11.3,h,14);
    for(let n=4;n<h-2;n+=4)box(glazing[j%glazing.length],x,n,z+7.1,10.7,2.78,.23);
    for(let n=0;n<3;n++)box('#9eabad',x+(n-1)*3.1,h/2,z+7.25,.19,h,.15);
    box('#798491',x,h+.7,z,6,1.45,7);

  }
  const foliage=['#367255','#467c4d','#577a40','#69924e','#437554'];
  function tree(x,z,s){
    const a=3.8+rand()*1.3;
    cy('#705949',x,a/2,z,.19*s,a);
    for(let j=0;j<5;j++){
      let u=TAU*j/5;
      link('#615042',V(x,a*.66,z),V(x+cos(u)*s*.78,a+.41,z+sin(u)*s*.78),.073);
      put(ball,one(foliage),x+cos(u)*s*.94,a+.78+rand(),z+sin(u)*s*.94,s*1.38,s*1.30,s*1.39,j*.15,u);
    }
    put(ball,one(foliage),x,a+1.92,z,s*1.76,s*1.4,s*1.6);
    shade(x,z,5.7,5.5,.041);
  }
  function lamp(x,z) {
    cy(iron,x,2.84,z,.073,5.72);cy(iron,x,.26,z,.17,.51);
    for(let j of [-1,1]){
      link(iron,V(x,4.76,z),V(x,5.4,z+j*.67),.056);
      cy(iron,x,5.43,z+j*.67,.25,.12);
      ell('!#fff0b8',x,5.65,z+j*.67,.22,.25,.22);
    }
    ell('!#fff4d1',x,5.96,z,.28,.30,.28);
  }
  for(let side of [-1,1]){
    for(let i=0;i<17;i++){
      const z=10+i*10.2;
      if(Math.abs(z-70)<13)continue;
      const x=side*14.05;
      box('#c3c0ad',x,.235,z,3.16,.47,4.77);
      box('#53805a',x,.496,z,2.8,.21,4.21);
      tree(x,z,.86+rand()*.22);
      if(i%2===1)lamp(side*12.22,z+2.9);
      if(i>7) for(let j of [-1,1]){
        box('#856451',x,.56,z+j*2.48,2.72,.11,.38);
        for(let t of [-1,1])box(iron,x+.82*t,.29,z+j*2.45,.079,.50,.22);
      }
    }
    for(let i=0;i<8;i++)tree(side*(6.6+i*7.6),201,1.12);
  }
  // Simple street life, deliberately separate from the civic memorial.
  const people=[];
  function human(x,z,r,h,walking){
    const top=one(['#635279','#d89457','#78a9a5','#be6d5c','#435573','#e4cfb0','#597eab']), trouser=one(['#363b4d','#3e535c','#475a75']),skin=one(['#c28567','#e0ac87','#b78165']);
    if(!walking){
      ell(top,x,h*.625,z,h*.125,h*.21,h*.092,0,r);
      ell(skin,x,h*.892,z,h*.077,h*.093,h*.071);
      ell(iron,x,h*.94,z,h*.078,h*.055,h*.074);
      for(let u of [-1,1]){
        const a=u*.056*h;
        link(trouser,V(x+a*cos(r),h*.48,z-a*sin(r)),V(x+a*cos(r),.08,z-a*sin(r)),.062*h);
        link(skin,V(x+u*h*.125*cos(r),h*.69,z-u*h*.125*sin(r)),V(x+u*h*.14*cos(r),h*.47,z-u*h*.14*sin(r)),h*.028);
      }
      shade(x,z,1.08,.70);return;
    }
    const g=new T.Group();g.position.set(x,.035,z);scene.add(g);
    const cast=(geo,col,X,Y,Z,a,b,c)=>{const m=new T.Mesh(geo,mat(col));m.position.set(X,Y,Z);m.scale.set(a,b,c);g.add(m);return m};
    cast(orb,top,0,.625,0,.125,.21,.087);cast(orb,skin,0,.89,0,.074,.092,.069);
    cast(orb,iron,0,.945,0,.077,.054,.071);
    const legs=[];
    for(let d of [-1,1]){
      legs.push(cast(orb,trouser,d*.055,.245,0,.048,.235,.056));
      cast(orb,skin,d*.134,.577,0,.033,.157,.033);
    }
    const darkSpot=new T.Mesh(quad,ao); darkSpot.rotation.x=-pi/2;darkSpot.scale.set(.78,.55,1);darkSpot.position.y=.007;g.add(darkSpot);
    g.rotation.y=r;g.scale.setScalar(h);people.push({g,legs,z,x,p:rand()*6,r});
  }
  for(let i=0;i<78;i++){
    const x=jitter(22),z=44+rand()*134;
    if(Math.hypot(x,z-fz)<11||Math.abs(x)<2)continue;
    human(x,z,TAU*rand(),1.50+rand()*.32,false);
  }
  for(let i=0;i<9;i++)human((i%2?1:-1)*(2.32+rand()*6),86+i*10.6,i%2?pi:0,1.57+.20*rand(),true);
  // A few seated figures and guitars mark a gathering without identifying a person.
  const xg=-5.74,zg=109.7;
  human(xg,zg,.3,1.7,false);
  link(iron,V(xg+.51,.01,zg+.42),V(xg+.51,1.48,zg+.42),.021);
  link(iron,V(xg+.51,1.48,zg+.42),V(xg+.02,1.51,zg+.25),.024);
  ell('#704433',xg-.03,.88,zg+.17,.29,.25,.09);
  ell('#b17243',xg+.12,.95,zg+.18,.22,.21,.08);
  ell(black,xg+.09,.95,zg+.27,.082,.082,.013);
  link('#674538',V(xg+.15,.98,zg+.21),V(xg+.64,1.31,zg+.21),.047);
  box(black,xg-.62,.22,zg+.21,.52,.44,.39);
  for(let i=0;i<6;i++)human(xg+Math.cos(i*.44)*2.8,zg+Math.sin(i*.44)*2.8,i*.44,1.43+rand()*.38,false);
  // Ton Duc Thang crossing and the outer bank; no invented connection across the river.
  box('#709cb2',0,-.55,283,520,.59,145);
  for(let i=0;i<141;i++)box(one(['#99c4ca','#9bb4cf','#b7c7cd']),jitter(244),-.233,211.1+rand()*116,rand()*7+.40,.019,.15+rand()*.38);
  for(let x=-58;x<58;x+=3){cy('#7f858d',x,.55,210,.053,1.12);box('#84929b',x,.95,210,3.8,.077,.077);}
  for(let j=0;j<17;j++){
    let h=7+rand()*43;box(one(fac),j*18-144,h/2,349,15,h,15);
  }
  for(const {g,m,a} of entries.values()){
    const mesh=new T.InstancedMesh(g,m,a.length);for(let i=0;i<a.length;i++)mesh.setMatrixAt(i,a[i]);scene.add(mesh);
  }
  function animate(t=0){
    for(let j=0;j<108;j++){
      const f=(j/36*.33+t*1.076+j*.385)%1, a=sprinklers[j%36],r=8.33-3.56*f,y=.46+6.8*f*(1-f);
      objet.position.set(r*sin(a),y,r*cos(a)+fz);objet.scale.set(.055,.087,.055);objet.rotation.set(0,0,0);objet.updateMatrix();beads.setMatrixAt(j,objet.matrix);
    }
    beads.instanceMatrix.needsUpdate=true;
    for(const {g,legs,z,x,p,r} of people){
      const off=sin(t*.31+p),dir=cos(t*.31+p)>0?0:pi;
      g.position.set(x,.04+.025*Math.sin(t*7+p),z+2.4*off*cos(r));g.rotation.y=r+dir;
      legs.forEach((leg,i)=>leg.rotation.x=.34*sin(4*t+i*pi+p));
    }
  }
  animate(0);
  const shots=[
    {time:0,position:[-13,20,72],target:[0,10,9],title:'Phía đầu phố · nhìn về trụ sở',caption:'Khối giữa nhô cao, tháp đồng hồ và hai cánh mái ngói tạo nên trục đối xứng nổi bật của trụ sở UBND TP.HCM.'},
    {time:5,position:[-5,9,44],target:[0,9,2],title:'Năm cổng vòm',caption:'Mặt ngoài có năm cửa vòm nối nhau, cột tròn và nhiều lớp trang trí. Khu tượng đài được ký hiệu bằng bệ, không dựng chân dung.'},
    {time:9,position:[5.5,6.2,30],target:[0,9.7,1.4],title:'Bên trong trụ sở có gì?',caption:'Theo Sở Văn hóa và Thể thao, sảnh lớn nối với cầu thang, các phòng có trần trang trí và kính màu. Cảnh chỉ mô phỏng ngoại thất.'},
    {time:10.4,cut:true,position:[-5.3,5.45,49.8],target:[0,1.5,70],title:'Đổi hướng · đi về phía sông',caption:'Từ công viên Tượng đài, đi dọc trục Nguyễn Huệ về bến Bạch Đằng. Khoảng cách trong cảnh đã rút ngắn.'},
    {time:15,position:[-11.5,3.2,64],target:[0,1.79,70],title:'Đài sen ở giao lộ Lê Lợi',caption:'Những tia nước từ vòng ngoài hướng vào cụm cánh sen cách điệu đặt thấp ở tâm hồ.'},
    {time:19,position:[-11.7,4.5,77],target:[0,2.31,73.9],title:'Vành tròn nhìn từ phía bên',caption:'Màu cánh sen và tia nước được diễn giải bằng mô hình 3D; không mô phỏng chương trình nhạc nước.'},
    {time:23,position:[-6.2,5.25,92],target:[16,6,126],title:'Cao ốc và những ban công cũ',caption:'Trên trục phố lát đá, mặt dựng kính đan xen những tòa nhà cũ có nhiều ban công hướng về quảng trường.'},
    {time:29,position:[-.9,12.2,119],target:[30.1,15.7,129],title:'Chung cư 42 Nguyễn Huệ',caption:'Khối nhà chín tầng nổi bật nhờ lưới ban công. Màu sáng của mặt tiền tham khảo ảnh sau đợt chỉnh trang đầu năm 2026.'},
    {time:34,position:[18.4,16.43,133.2],target:[29.6,16.24,130.3],title:'Bên trong số 42',caption:'Nhiều căn hộ chuyển thành quán cà phê, quán trà và cửa hàng thời trang; vẫn có người ở. Ký hiệu ở ban công chỉ minh họa loại hình.'},
    {time:35.4,cut:true,position:[8.1,10.81,145.7],target:[0,4.3,190],title:'Xuôi trục phố về Bạch Đằng',caption:'Cuối phố là trục đường Tôn Đức Thắng, phía bên kia mới đến khu bến và bờ sông Sài Gòn.'},
    {time:41,position:[.2,9.4,191.2],target:[-4,2.55,218],title:'Khoảng mở bên sông',caption:'Góc nhìn định hướng từ phố đi bộ ra bến Bạch Đằng; cảnh quan bờ sông và đường chân trời chỉ mang tính gợi ý.'}
  ];
  const spots=[
    {title:'Mặt tiền trụ sở',caption:'Tìm năm cổng vòm, hàng cột và đồng hồ tròn trên tháp giữa.',position:[2.7,1.7,29],target:[0,9,0]},
    {title:'Cụm sen và tia nước',caption:'Góc nghiêng sát hồ, nhìn về phía trụ sở.',position:[-7.96,1.66,77.78],target:[0,1.61,70]},
    {title:'Nhìn lên chung cư 42',caption:'Các ban công riêng biệt nhìn ra quảng trường; không dựng các phòng bên trong.',position:[6,1.68,128.4],target:[29.8,14.3,129.1]},
    {title:'Hướng về Bạch Đằng',caption:'Băng qua đường Tôn Đức Thắng mới tới bờ sông. Mô hình không phải chỉ dẫn giao thông.',position:[.25,1.72,179.2],target:[0,1.75,207]}
  ];
  return {id:'nguyenhue',title:'Phố đi bộ Nguyễn Huệ',subtitle:'Trụ sở thành phố · đài sen · chung cư 42 · hướng Bạch Đằng',scene,shots,spots,
    note:'Tái dựng ngoại thất theo ảnh, nén chiều dọc trục phố để nối các điểm (không theo tỷ lệ đo đạc). Khu tượng đài chỉ dùng bệ ký hiệu. Số 42: lưới ban công, màu và biển mô tả loại hình, không xác nhận vị trí từng quán. Khối nền, người và bờ sông là minh họa. Không mô phỏng nội thất hoặc chỉ đường thực tế.',
    source:[
      {title:'Hello HCMC · trục phố và các điểm dừng',url:'https://hello.hochiminhcity.gov.vn/vi/discover/pho-di-bo-nguyen-hue'},
      {title:'Sở Văn hóa và Thể thao TP.HCM · trụ sở và ảnh chi tiết',url:'https://svhtt.hochiminhcity.gov.vn/tin-chi-tiet/-/chi-tiet/di-tich-kien-truc-nghe-thuat-tru-so-uy-ban-nhan-dan-thanh-pho-ho-chi-minh-phuong-ben-nghe-quan-1-thanh-pho-ho-chi-minh-23054-1.html'},
      {title:'VnExpress · đài phun nước hoa sen tại Lê Lợi',url:'https://vnexpress.net/tp-hcm-xay-lai-dai-phun-nuoc-tren-pho-di-bo-nguyen-hue-3897267.html'},
      {title:'Du lịch Việt Nam · chung cư cà phê 42 Nguyễn Huệ',url:'https://vietnam.travel/things-to-do/11-cool-cafes-try-hcmc/'},
      {title:'Thanh Niên · ảnh sau khi chỉnh trang (02/2026)',url:'https://thanhnien.vn/chung-cu-nguyen-hue-thay-ao-moi-binh-thuong-da-dep-nay-con-dep-hon-185260213160728181.htm'},
      {title:'Thanh Niên · đời sống của cư dân chung cư',url:'https://thanhnien.vn/nguoi-o-chung-cu-ngay-dat-kim-cuong-pho-di-bo-nguyen-hue-song-don-gian-binh-yen-185230303105831925.htm'}
    ],spawn:{position:[-5.5,1.7,81],target:[0,1.8,70]},bounds:{min:[-12.37,10.8],max:[12.37,180.2]},
    allow:(x,z)=>Math.abs(x)<12.36&&z>10.8&&z<180.2&&Math.hypot(x,z-fz)>9.97&&(!(z<50&&z>11.8&&Math.abs(x)>7.28))&&(!(Math.abs(x)<4.25&&Math.abs(z-34)<3.1)),
    animate};
}
