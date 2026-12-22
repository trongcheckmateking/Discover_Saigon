/**
 * Ngoại cảnh Landmark 81 theo hồ sơ tác giả Atkins và ảnh Vinhomes.
 * +Z hướng ra công viên rồi sông. Dãy nhà và đường bờ là quan hệ tương đối.
 * Không dùng ảnh nhúng, bản đồ nền hoặc API ngoài.
 */
export function build({T}) {
  const scene=new T.Scene();
  scene.name='Landmark 81 · dọc theo bờ sông';
  const V=(x,y,z)=>new T.Vector3(x,y,z), pi=Math.PI, TAU=2*pi, cos=Math.cos,sin=Math.sin;
  let seed=4618109;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
  const one=a=>a[Math.floor(rand()*a.length)], jitter=n=>(rand()-.5)*n;
  
  scene.background=new T.Color('#e7aba2');scene.fog=new T.Fog('#d8a39c',396,747);
  const hemi=new T.HemisphereLight('#d8c6f9','#8d7fa2',1.07);scene.add(hemi);
  const sun=new T.DirectionalLight('#ffbc87',1.72);sun.position.set(-69,21,58);scene.add(sun);
  const rim=new T.DirectionalLight('#7ba8f0',.76);rim.position.set(54,14,-40);scene.add(rim);
  const cube=new T.BoxGeometry(1,1,1), cylinder=new T.CylinderGeometry(1,1,1,10), orb=new T.SphereGeometry(1,8,5), ball=new T.IcosahedronGeometry(1,1), disk=new T.CylinderGeometry(1,1,1,64), cone=new T.ConeGeometry(1,1,8), quad=new T.PlaneGeometry(1,1);
  const entries=new Map(), objet=new T.Object3D(), pal=new Map();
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
  const ao=new T.MeshBasicMaterial({map:canvas(64,64,c=>{const g=c.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'rgba(16,19,42,.62)');g.addColorStop(1,'rgba(27,18,46,0)');c.fillStyle=g;c.fillRect(0,0,64,64)}),transparent:true,depthWrite:false});
  function shade(x,z,w,d,y=.035){put(quad,ao,x,y,z,w,d,1,-pi/2)}
  function batch(group){
    for(const {g,m,a} of entries.values()){const mesh=new T.InstancedMesh(g,m,a.length);a.forEach((b,i)=>mesh.setMatrixAt(i,b));group.add(mesh)}
    entries.clear();
  }
  function tex(w,h,a,b,draw,emit=false){
    const t=canvas(w,h,draw);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(a,b);
    return emit?new T.MeshBasicMaterial({map:t,toneMapped:false,side:T.DoubleSide}):new T.MeshLambertMaterial({map:t});
  }
  function mottle(bg,ink,n=3000,w=4,h=2){return (c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.globalAlpha=.23;
    for(let i=0;i<n;i++){c.fillStyle=one(ink);c.fillRect(rand()*W,rand()*H,.5+rand()*w,.4+rand()*h)}
  }}
  const ivory='#e4dacc',gray='#9ba6af',ink='#354352',rail='#89919a',copper='#b4875f',glass='#56718a',warm='!#ffc98b',lumen='!#ffeecc';
  const lightTile=tex(256,256,18,23,(c,w,h)=>{mottle('#c9bdb3',['#fff3c1','#8e8987'],3300,2,2)(c,w,h);c.strokeStyle='#79746a';c.lineWidth=.78;c.globalAlpha=.5;
    for(let i=0;i<8;i++)for(let j=0;j<8;j++)c.strokeRect(i*32,j*32,32,32)});
  // Vòm trời bám theo máy quay, không dùng ảnh toàn cảnh.
  const sky=new T.Mesh(new T.SphereGeometry(753,40,21),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,toneMapped:false,
    vertexShader:`varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}`,
    fragmentShader:`varying vec3 d;void main(){
      vec3 u=normalize(d);float h=max(u.y,0.);
      vec3 A=mix(vec3(.93,.67,.603),vec3(.98,.793,.62),exp(-abs(u.y-.04)*9.));
      vec3 B=mix(A,vec3(.362,.407,.638),smoothstep(.015,.294,h));
      vec3 C=mix(B,vec3(.067,.162,.371),smoothstep(.12,.79,h));
      float q=max(dot(u,normalize(vec3(-.323,.273,-.96))),0.);
      C+=vec3(.27,.14,.036)*pow(q,25.)+vec3(.35,.55,.76)*pow(q,1900.);
      C+=vec3(.97,.571,.35)*.008*sin(u.y*113.+u.x*5.+sin(u.z*15.)*1.37)*(1.-smoothstep(.03,.42,h));
      C=mix(C,vec3(.864,.656,.657),smoothstep(-.02,.27,-u.y));
      gl_FragColor=vec4(C,1.);
    }`}));
  sky.frustumCulled=false;sky.renderOrder=-100;scene.add(sky);
  // Dải kính chia theo từng ô và theo cao độ; lớp kính phản sáng thay đổi khi camera vòng qua.
  const facade=new T.ShaderMaterial({toneMapped:false,vertexShader:`
    varying vec3 pointW,normalW;varying vec2 st;
    void main(){st=uv; normalW=normalize(mat3(instanceMatrix)*normal);
      vec4 p=instanceMatrix*vec4(position,1.);pointW=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}
    `,fragmentShader:`
    varying vec3 pointW,normalW;varying vec2 st;
    float hash(vec2 p){p=fract(p*vec2(345.36,63.343));p+=dot(p,p+24.31);return fract(p.x*p.y);}
    void main(){
      vec3 p=pointW;vec3 dir=normalize(cameraPosition-p);float horiz=abs(normalW.x)>.5?p.z:p.x;
      float f=(p.y-2.2)/4.72;
      float level=floor(f);
      vec2 pane=vec2(horiz/1.5,f);vec2 edge=abs(fract(pane)-.5);
      vec2 aa=max(vec2(.007),fwidth(pane)*.45);
      float vertical=smoothstep(.468-aa.x,.48+aa.x,edge.x);
      float horizontal=smoothstep(.395-aa.y,.455+aa.y,edge.y);
      float joint=smoothstep(.474-aa.y,.488+aa.y,edge.y);
      float q=hash(floor(pane));
      float glow=hash(vec2(floor(horiz/3.),level)+vec2(19.,13.));
      float bar=hash(vec2(floor(horiz/9.),100.));
      float ff=abs(dot(normalW,dir));
      vec3 c=mix(vec3(.086,.176,.286),vec3(.216,.37,.489),smoothstep(6.,300.,p.y));
      c+=vec3(.09,.046,.0)*(bar-.35)+vec3(.079,.06,.084)*(q-.5);
      c+=vec3(.15,.205,.20)*(1.-ff);
      c+=vec3(.07,.057,.027)*sin(p.y*.029+bar*.34);
      c=mix(c,vec3(.89,.60,.383),(.03+.335*max(0.,normalW.x))*exp(-abs(dir.y)*3.7));
      if(glow>.821&&p.y<389.){
        float mask=(1.-smoothstep(.226,.452,edge.y))*(1.-smoothstep(.39,.5,edge.x));
        c=mix(c,vec3(.989,.666+.15*q,.42+.26*q),(.14+mask*.49));
      }
      if(glow<.153)c*=.814;
      c=mix(c,vec3(.093,.158,.224),horizontal*.72);c=mix(c,vec3(.564,.705,.77),vertical*.43+joint*.32);
      if((p.y>148.&&p.y<151.)||(p.y>249.&&p.y<253.)||(p.y>319.&&p.y<323.))c*=.46;
      if(p.y>368.&&p.y<388.)c+=vec3(.166,.104,.028);
      float lamp=step(.947,hash(vec2(floor(horiz*2./3.),level+2.)));
      c+=lamp*vec3(.35,.17,.08)*(1.-smoothstep(.09,.23,abs(fract(f)-.32)));
      if(fract(f)<.024)c*=.612;
      float band=abs(fract(horiz/9.)-.5)*2.;
      c=mix(c,vec3(.792,.835,.869),smoothstep(.87,.99,band)*.77);
      c+=vec3(.39,.215,.047)*smoothstep(.927,.99,band);
      if(normalW.y>.51)c=vec3(.238,.253,.285);
      c=mix(c,vec3(.875,.644,.645),smoothstep(458.,880.,distance(cameraPosition,p))*.84);
      gl_FragColor=vec4(c,1.);
    }`});
  // Atkins: lưới 6 × 6, bước nhịp 9 m. Cao độ từng nhịp là ước lượng từ ảnh, không phải số liệu thi công.
  const H=[
    [127,173,193,208,182,142],
    [164,233,281,297,247,187],
    [214,284,389,399,301,210],
    [226,298,386,390,312,224],
    [182,247,267,281,245,169],
    [131,168,213,197,160,123]
  ];
  const cap='#929aa2',joint='!#c2d6df',ribs='#b1cbd1';
  for(let i=0;i<6;i++)for(let j=0;j<6;j++){
    const x=(i-2.5)*9,z=(j-2.5)*9,h=H[j][i];
    box(facade,x,h/2,z,8.988,h,8.988);
    box(cap,x,h+.28,z,8.98,.57,8.98);
    box('#586a78',x,h+.61,z,8.18,.16,8.18);
    for(let [a,b]of [[0,1],[1,0],[-1,0],[0,-1]]){
      const h0=H[j+b]?.[i+a]||17;if(h0>=h)continue;
      const delta=h-h0,xx=x+a*4.58,zz=z+b*4.58,cy=(h+h0)/2;
      for(let s of [-1,1]){
        const lx=xx+s*b*4.164,lz=zz+s*a*4.164;
        box(ribs,lx,cy,lz,.522,delta,.522);
        box((i+j)%3===1?warm:joint,lx+a*.238,cy,lz+b*.238,.265,delta,.265);
      }
      for(let k of [1.64,3.82,4.14])box(k>4?warm:ink,xx,h-k,zz,a?.22:8.46,.154,b?.22:8.46);
      box(rail,xx,h+.87,zz,a?.11:8.66,.12,b?.11:8.66);
      for(let s of [-1,0,1])box(rail,xx+b*s*4.03,h+.48,zz+a*s*4.03,.081,.79,.081);
    }
    if(h<381){
      box('#576f57',x,h+.73,z,5.96,.13,6.14);
      for(let s of [-1,1])for(let k=0;k<3;k++){
        const xx=x+s*2.5,zz=z+2.35*(k-1);
        box('#b3aaa1',xx,h+.97,zz,1.26,.53,1.88);
        put(ball,'#375d41',xx,h+1.69,zz,.88,.81,1.18);
      }
    }
  }
  // Mái kỹ thuật thu nhỏ dưới cột đỉnh. Không đồng nhất độ cao đỉnh với sàn quan sát.
  box('#758898',0,393.68,0,17.08,7.9,17.05);
  box('#a4b9c1',0,398.58,0,14.36,2.45,14.36);
  for(let k=0;k<6;k++)box(k%2?ink:'#849fb0',0,395+.73*k,0,17.6-.65*k,.28,17.6-.65*k);
  for(let s of [-1,1])for(let t of [-1,1])box(joint,s*7.95,393,t*7.95,.27,9.9,.27);
  for(let i=0;i<3;i++){
    const a=[399.5,419.8,446.45][i],b=[419.8,446.45,461.2][i],r=[6.89,5.94,5.23][i];
    box('#44596a',0,(a+b)/2,0,r,b-a,r);
    for(let s of [-1,1]){
      for(let k=-3;k<=3;k++){
        const c=k%3===0?lumen:'#a3bec8';
        box(c,s*r*.512,(a+b)/2,k*r*.16,.16,b-a,.13);
        box(c,k*r*.16,(a+b)/2,s*r*.512,.13,b-a,.16);
      }
    }
    for(let j=0;j<6;j++)box(j===0?warm:rail,0,a+(b-a)*j/6,0,r+.32,.18,r+.32);
  }
  box(lumen,0,461.19,0,5.95,.34,5.95);
  const beacon=new T.Mesh(orb,new T.MeshBasicMaterial({color:'#ff5d43',toneMapped:false}));beacon.position.set(0,461.97,0);scene.add(beacon);
  // Khối đế bậc thấp; biển chữ chỉ nhận diện trung tâm, không phải sơ đồ gian hàng.
  const shopglass=tex(512,128,1,1,(c,w,h)=>{
    c.fillStyle='#364f68';c.fillRect(0,0,w,h);
    for(let i=0;i<16;i++){c.fillStyle=one(['#876e5c','#a47c53','#675761','#49667d','#a6805c']);c.fillRect(i*32+1,1,30,124)}
    c.fillStyle='#ffe1ab';for(let i=0;i<8;i++)c.fillRect(i*64+9,22,46,3);
    c.fillStyle='#293446';c.fillRect(0,33,w,4);c.fillRect(0,111,w,3);
  },true);
  for(let i=0;i<5;i++){
    const y=2.4+i*4.52,w=133-i*6.02,d=116-i*4.36;
    box(shopglass,-5,y,4,w,4.82,d);
    box('#afa7a5',-5,y+2.25,4,w+2.13,.55,d+2.66);
    box(warm,-5,y+1.96,4,w+2.22,.103,d+2.64);
    for(let k=-8;k<=8;k++)box(gray,k*w/17-5,y,4+d/2,.184,4.55,.45);
  }
  box(lightTile,0,-.14,14,148,.28,136);
  box(ivory,1,5.23,64.5,37,.48,8.7);
  for(let i=-6;i<=6;i++){
    box('#293c55',i*2.07,2.28,62.16,1.97,4.57,.17);
    box('#d6c0a5',i*2.07+.937,2.11,62.35,.057,1.07,.159);
  }
  for(let i of [-1,1])for(let j of [-1,1])cy('#a1a8b3',i*16,2.6,64+j*2.9,.362,5.23);
  const retail=tex(768,128,1,1,(c,w,h)=>{
    c.fillStyle='#1d2937';c.fillRect(0,0,w,h);c.textAlign='center';c.textBaseline='middle';c.font='600 66px Arial';c.fillStyle='#ffefe4';c.fillText('VINCOM CENTER',w/2,h*.5);
  },true);put(quad,retail,1,6.51,68.227,17.46,2.44,1);box(ink,1,6.51,68.045,17.52,2.51,.30);
  shade(0,68,47,16,.02);
  batch(scene);
  // 17 volumes around the landmark, grouped by the developer's master plan, not cadastral footprints.
  const blocks=[
    [-453,-34,123,57,36,.14],[-391,-5,138,46,31,.23],[-430,31,118,46,34,.15],
    [-325,39,154,53,34,.18],[-259,47,153,55,34,.15],[-193,52,159,47,33,.10],[-123,48,147,55,32,.10],
    [-131,-76,143,49,36,.09],[-206,-61,162,57,34,.16],[-318,-85,146,51,32,.21],
    [122,29,176,53,32,.31],[143,-42,182,41,39,.23],[85,-113,166,43,36,.15],[16,-127,192,46,38,.09],
    [58,-199,164,48,32,.12],[145,-178,151,58,37,.17],[202,-110,167,44,33,.27]
  ];
  function towerGlass(seed){
    return tex(384,1024,1,1,(c,w,h)=>{
      c.fillStyle='#a99a9b';c.fillRect(0,0,w,h);
      for(let j=0;j<44;j++)for(let i=0;i<16;i++){
        const y=j*h/44,x=i*24;
        let lit=rand()<.19;
        c.fillStyle=lit?one(['#f4c28c','#f1dbc1','#c48958']):one(['#475269','#344960','#42475b','#3c4156','#656573','#637484']);
        c.fillRect(x+1,y+.5,23,20.5);
        c.fillStyle='#292f47';c.fillRect(x+10.5,y+1,1,20);c.fillRect(x+1,y+14,23,1);
        c.fillStyle='rgba(204,198,190,.55)';c.fillRect(x,y+17,24,2);
      }
      c.fillStyle=seed?'#b8adac':'#a5a4ab';for(let i of [0,91,188,284,377])c.fillRect(i,0,6,h);
      c.fillStyle='rgba(43,64,84,.7)';c.fillRect(140,0,50,h);c.fillRect(333,0,39,h);
      c.fillStyle='rgba(248,199,175,.27)';c.fillRect(0,0,36,h);
      const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(229,172,158,.09)');g.addColorStop(1,'rgba(46,53,79,.46)');c.fillStyle=g;c.fillRect(0,0,w,h)
    },true);
  }
  const ft=[towerGlass(0),towerGlass(1),towerGlass(2)];
  for(const [x,z,h,w,d,r] of blocks) {
    function block(col,a,y,b,u,v,k){box(col,x+cos(r)*a+sin(r)*b,y,z-sin(r)*a+cos(r)*b,u,v,k,0,r)}
    block(one(ft),0,h/2,0,w,h,d);
    for(let s of [-1,1]){
      block(one(ft),s*w*.32,h*.485,.28*d,w*.33,h*.97,.65*d);
      block(ink,s*w*.32,h*.972,.28*d,w*.33,.6,.65*d);
      block(gray,s*w*.32,h*.98,.28*d,w*.34,.73,.67*d);
      block(lumen,s*w*.32,h*.984,.28*d,w*.343,.11,.684*d);
      for(let k of [-1,1])block('#a9a7a7',(s*.32+k*.164)*w,h*.485,.607*d,.74,h*.97,.72);
    }
    block(gray,0,h,0,w+.84,1.33,d+.84);
    block(warm,0,h-.97,0,w+.88,.253,d+.91);
    block('#6f7783',0,h+1.6,-.8,w-.65,1.95,d-1.7);
    block(rail,0,h+4.55,-.8,w*.6,5,d*.61);
    block(ink,0,h+7.16,-.8,w*.6,.4,d*.61);
    block('#858796',0,5.72,0,w+4,11.52,d+6.8);
    for(let i=0;i<3;i++)block(warm,0,3.33+i*3.5,0,w+4.15,.13,d+6.95);
    shade(x,z,w*2.4,d*2.34,.04);
  }
  batch(scene);
  // Park, shoreline paths, and the opposite bank are purpose-built low reliefs.
  const bank=x=>271-.00017*x*x-(x>0?.305*x:.00016*x*x),farBank=x=>bank(x)+236+39*sin(x*.008);
  const riverMat=new T.ShaderMaterial({toneMapped:false,uniforms:{tick:{value:0}},
    vertexShader:`varying vec3 pointW;void main(){pointW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
    varying vec3 pointW;uniform float tick;
    float n(vec2 v){v=fract(v*vec2(123.45,198.74));v+=dot(v,v+29.13);return fract(v.x*v.y);}
    void main(){
      vec3 d=normalize(cameraPosition-pointW);float q=max(.002,d.y);
      float x=pointW.x,z=pointW.z;
      float w=.48*sin(z*2.05+x*.24+tick)+.25*sin(z*4.73+.435*x+tick*.45)+.22*sin(z*1.3-x*.16-tick*1.2);
      float v=x+8.*w;float dotH=n(vec2(floor(v*.14),floor(z*2.+tick*.28)));
      float face=smoothstep(.36,.86,1.-q);
      vec3 color=mix(vec3(.228,.366,.435),vec3(.39,.426,.519),face);
      float anchor=abs(v-cameraPosition.x*max(0.,z/max(1.,cameraPosition.z)));
      float edge=(1.-smoothstep(5.,23.,anchor));color=mix(color,vec3(.105,.21,.303),edge*.65*face);
      float glint=smoothstep(.44,1.05,dotH*abs(w)+.27)*(.55+.45*sin(v*.76));
      color+=vec3(.965,.596,.178)*glint*.45*face;
      color+=.034*w+.06*dotH;
      float horizon=smoothstep(547.,803.,distance(cameraPosition,pointW));
      gl_FragColor=vec4(mix(color,vec3(.89,.678,.61),horizon),1.);
    }`});
  const water=new T.Mesh(new T.PlaneGeometry(2600,2700),riverMat);water.position.y=-1.85;water.rotation.x=-pi/2;scene.add(water);
  function shore(fn,limit,y,col){
    const pts=[],n=160;
    for(let i=0;i<=n;i++){const x=i*13-1040;pts.push(new T.Vector2(x,-fn(x)))}
    pts.push(new T.Vector2(1040,-limit),new T.Vector2(-1040,-limit));
    const surface=new T.Mesh(new T.ShapeGeometry(new T.Shape(pts)),mat(col));surface.rotation.x=-pi/2;surface.position.y=y;scene.add(surface)
  }
  shore(bank,-1220,-.17,'#6c8855');shore(farBank,1250,-.13,'#526f58');
  function strip(curve,from,to,step,offset,height,width,col){
    let last=V(from,height,curve(from)+offset);
    for(let x=from+step;x<=to;x+=step){
      const next=V(x,height,curve(x)+offset),a=next.clone().sub(last);
      box(col,(last.x+x)*.5,height,(last.z+next.z)*.5,a.length()+.18,.23,width,0,-Math.atan2(a.z,a.x));last=next
    }
  }
  strip(bank,-575,475,7,-5.19,-.093,9.6,'#c3b7a5');
  strip(bank,-575,475,7,-.68,.16,1.17,'#e2d0b6');
  strip(bank,-575,475,7,-.91,-.52,1.72,'#7d7471');
  strip(farBank,-545,535,8,5,.01,9,'#99958e');
  for(let x=-520;x<445;x+=3.5){
    const y=bank(x)-.98,z=bank(x+3.5)-.98;
    cy(ink,x,.78,y,.055,1.27);
    link(rail,V(x,1.37,y),V(x+3.5,1.37,z),.058);
    if(x>-130&&x<124){
      link('#5d6768',V(x,.73,y),V(x+3.5,.73,z),.032);
      link('#5d6768',V(x,.48,y),V(x+3.5,.48,z),.03);
    }
  }
  const smallBuildings=['#877985','#9d8e89','#807985','#a49490','#667685','#73788c'],flatRoof=['#8f685c','#887c76','#a2918e','#959397'];
  for(let i=-22;i<=22;i++){
    for(let j=0;j<11;j++){
      const x=31*i+jitter(6),z=-231-j*36+jitter(8),h=11+rand()*29+(rand()>.92?rand()*119:0),w=17+rand()*11,d=14+rand()*16;
      box(one(smallBuildings),x,h/2,z,w,h,d);
      box(one(flatRoof),x,h,z,w+.12,1.27,d+.15);
      if(h>52)for(let k=0;k<5;k++)box(ink,x,(k+1)*h/6,z,w+.17,1.41,d+.19);
    }
    for(let j=0;j<6;j++){
      const x=29*i+jitter(7),z=farBank(x)+35+j*32+jitter(8),h=7+rand()*24+(rand()>.93?99*rand():0),w=13+rand()*12,d=14+rand()*12;
      box(one(smallBuildings),x,h/2,z,w,h,d);box(one(flatRoof),x,h,z,w+.33,.94,d+.29);
      if(h>54)for(let k=0;k<7;k++)box(k%3?ink:warm,x,(k+1)*h/8,z,w+.35,.6,d+.28);
    }
  }
  for(let i=0;i<9;i++)for(let j=0;j<5;j++){
    let x=160+i*21+j*3.5,z=-13+27*j;
    if(z>bank(x)-26)continue;
    box('#d2c5aa',x,6.37,z,13.8,12.78,16.3);
    box('#807975',x,12.9,z,14.36,.59,16.84);
    for(let k=1;k<4;k++)box('#54626f',x,k*3.61-1,z,11.49,1.75,16.46);
  }
  box('#4f5966',-68,-.104,90,710,.17,15.76);box('#968375',-64,-.11,100,667,.15,4.32);
  for(let j=-56;j<43;j++)box(ivory,6.63*j,.006,90,3,.04,.12);
  for(let k=-5;k<=5;k++)box(ivory,.96*k,.0,90,.4,.033,13.8);
  // Cầu xa chỉ dùng làm mốc thị giác ở phía bắc quần thể.
  box('#777a84',405,15,200,28.9,3.31,725);
  for(let z=-104;z<510;z+=42.5){
    for(let s of [-1,1])box('#8b8c8a',405+s*9,6.12,z,2.89,15.1,3.23);
    box('#888686',405,13.01,z,27.2,2.67,4);
    for(let s of [-1,1])box(warm,405+s*13.27,16.74,z,1,.25,43);
    for(let j=0;j<6;j++)box(rand()<.5?lumen:'!#f58058',405+jitter(17),17.17,z+rand()*42,1.66,.85,3);
  }
  batch(scene);
  // Bãi cỏ tròn với đường dạo vòng, nhánh cong và các dải ghế hướng sông.
  const green=tex(256,256,17,15,mottle('#77a44e',['#bee371','#779744','#477536'],18000,2,2));
  const lawn=[-39,186];
  const flat=(col,x,z,r,y,sh=1)=>put(disk,col,x,y-.121,z,r,.243,r*sh);
  const blade=(col,x,z,r,R,sh=1)=>{
    const surface=mat(col);surface.polygonOffset=true;surface.polygonOffsetFactor=-1;surface.polygonOffsetUnits=-3;
    const ring=new T.RingGeometry(r,R,80);
    put(ring,surface,x,.01,z,1,sh,1,-pi/2)
  };
  blade('#b3a68e',...lawn,57.2,59.7);blade('#e9d5b7',...lawn,53.53,57.2);
  blade('#657745',...lawn,50.71,53.53);blade(green,...lawn,0,50.71);
  blade('#b5a892',-227,161,33.8,39.15,.86);blade(green,-227,161,0,33.8,.86);
  blade('#9ba081',-290,144,27.4,31.95);blade(green,-290,144,0,27.4);
  function walk(a,b,w,col='#ccbca4',y=-.081){
    const dx=b[0]-a[0],dz=b[1]-a[1];box(col,(a[0]+b[0])/2,y-.069,(a[1]+b[1])/2,Math.hypot(dx,dz)+.29,.138,w,0,-Math.atan2(dz,dx));
  }
  for(let a of [.013,.79,1.41,2.1,3.07,3.85,4.69,5.47]){
    let X=lawn[0]+55*cos(a),Z=lawn[1]+55*sin(a);
    if(a<.1)walk([X,Z],[55,198],4.9);
    else if(a>2.96&&a<3.2)walk([X,Z],[-192,173],6.3);
    else if(a>5.13)walk([X,Z],[9,101],7.4);
    else walk([X,Z],[lawn[0]+95*cos(a),sin(a)>0?bank(X)-7:101],5.1);
  }
  function light(x,z,h=4.5){
    cy(ink,x,h*.5,z,.084,h);cy(ink,x,.26,z,.18,.68);
    cy('#606576',x,h,z,.44,.18);cy(lumen,x,h-.23,z,.315,.33);
    cy(ink,x,h-.39,z,.328,.075);
    shade(x,z,1.87,1.53,.052);
  }
  for(let i=0;i<40;i++){
    const a=i*pi/20,x=lawn[0]+54.4*cos(a),z=lawn[1]+54.4*sin(a);
    if(i%2===1)light(x,z,3.91);
    else cy(warm,x,.17,z,.27,.19);
  }
  for(let x=-460;x<261;x+=22.45)light(x,bank(x)-8.19,4.86);
  function bench(x,z,r){
    for(let j=0;j<4;j++){
      const a=(j-1.5)*.165;
      box('#ad7653',x+a*sin(r),.486,z+a*cos(r),2.46,.101,.136,0,r);
    }
    for(let j=0;j<3;j++)box('#905b40',x+.335*sin(r),.75+j*.153,z+.335*cos(r),2.44,.12,.088,0,r);
    for(let s of [-1,1]){
      box(ink,x+s*.929*cos(r),.194,z-s*.929*sin(r),.09,.57,.55,0,r);
      box(ink,x+s*.929*cos(r)+.346*sin(r),.746,z-s*.929*sin(r)+.346*cos(r),.09,.68,.086,0,r);
    }
    shade(x,z,3.75,1.51,.029);
  }
  for(let x=-183;x<144;x+=16.1)bench(x,bank(x)-8.76,pi);
  function tree(x,z,h,kind=0){
    const c=kind?['#447043','#5d8246','#709345']:['#375844','#4e723b','#608147'];
    const y=h*.48,r=h*.24;
    cy('#635047',x,y*.63,z,h*.024,y*1.34);
    for(let i=0;i<3;i++){
      let a=i*2.1+rand(),s=i===2?.15:.67;
      put(ball,c[i],x+r*s*cos(a),h*(i===2?.864:.62+rand()*.16),z+r*s*sin(a),r*1.1,r*.96,r,jitter(.27),a);
    }
    shade(x+.7,z,1.42*h,1.28*h,-.129);
  }
  function shrub(x,z,r){
    put(ball,one(['#6f932f','#6fa444','#638642','#91a642','#466a39']),x,.37*r,z,r,r*.62,.84*r,jitter(.17),rand());
  }
  for(let i=0;i<68;i++){
    const x=-395+i*8.57;
    if(Math.abs(x)<58||x>90)continue;
    tree(x,110+jitter(6),6.68+rand()*6.67);
    if(x<34)tree(x,bank(x)-15+rand()*2.3,5.6+rand()*6.54);
  }
  for(let i=0;i<57;i++){
    let x=-387+rand()*285,z=121+rand()*93;
    if(Math.hypot(x+227,z-161)<40)continue;
    tree(x,z,5.36+rand()*8.48,1)
  }
  for(let i=0;i<41;i++){
    const x=105+rand()*210,z=124+rand()*46;
    if(z>bank(x)-13)continue;
    tree(x,z,6.73+rand()*7.88,1);
  }
  for(let i=0;i<24;i++){
    const x=-110+i*10.1;
    if(Math.abs(x)<26)continue;
    tree(x,75+jitter(4),6.83+rand()*2.9);shrub(x+1,77,1.23);
  }
  for(let i=0;i<86;i++){
    const x=rand()*320-200,z=104+rand()*153;
    if(Math.hypot(x+39,z-186)<62||Math.hypot(x-61,z-181)<51||z>bank(x)-13||Math.abs(x)<12||z<111)continue;
    for(let j=0;j<3;j++){
      const xx=x+jitter(12),zz=z+jitter(12),h=3+rand()*3.72;
      put(ball,one(['#456737','#739346','#617f3f','#3f6141']),xx,h*.59,zz,h*.91,h*.88,h*.89,jitter(.31),rand()*TAU);
      shade(xx,zz,h*2.46,h*2.18,-.103);
    }
  }
  for(let i=0;i<48;i++){
    const a=i*TAU/48;
    if(i%6===0)continue;
    const x=lawn[0]+61.2*cos(a),z=lawn[1]+61.2*sin(a);
    if(i%3===1&&i>10)tree(x,z,6.8+rand()*4.84);
    else shrub(x,z,1.7+rand()*1.7)
  }
  batch(scene);
  // Một lát vườn kiểu Nhật: lạch có cầu đỏ, đá tảng, bụi cắt tròn và tùng tạo tán.
  const PX=62,PZ=183;
  const pool=new T.MeshPhongMaterial({color:'#5a8685',emissive:'#142f34',shininess:52,specular:'#a4baba'});
  const ripple=new T.TorusGeometry(1,.024,3,36);
  for(let i=0;i<11;i++){
    const z=188+rand()*13,x=57+jitter(8.61);
    put(ripple,one(['#91a8a0','#728f8b','#6a8a91']),x,.047,z,rand()*2.81+.7,.61,1,-pi/2);
  }
  for(const [x,z,w,d]of [[62,184,10.8,22],[67,167,17,13.2],[50,203,21.3,13.94],[76,193,8,12]]){
    flat('#696d56',x,z,w+.9,-.038,(d+.9)/(w+.9));flat(pool,x,z,w,.027,d/w);
  }
  const red='#e5442d',litRed='!#ea5c39',shadeRed='#852b26';
  const bridgeY=x=>.05+1.72*(1-((x-PX)/12.5)**2);
  for(let i=0;i<40;i++){
    let x=PX-12.5+i*.625,xx=x+.625,y=bridgeY(x),yy=bridgeY(xx),r=Math.atan2(yy-y,.625);
    box(i%3?'#b47a57':'#9c6141',.5*(x+xx),.5*(y+yy),PZ,.643,.186,3.94,0,0,r);
    for(let s of [-1,1]){
      const z=PZ+s*1.88;
      box(red,.5*(x+xx),.5*(y+yy)-.14,z,.68,.38,.25,0,0,r);
      for(let u of [.43,1.11])link(u>.6?litRed:red,V(x,y+u,z),V(xx,yy+u,z),.094);
      if(i%4===0){
        box(red,x,y+.597,z,.225,1.41,.225);
        cy('#433634',x,y+1.35,z,.144,.12);
        ell('#382b30',x,y+1.48,z,.091,.121,.091);
      }
    }
  }
  for(let s of [-1,1]){
    const x=PX+12.5,z=PZ+s*1.88;
    box(red,x,.59,z,.225,1.43,.225);cy('#433634',x,1.38,z,.137,.14);
  }
  for(let i=0;i<57;i++){
    const a=i*TAU/57,x=PX+15.7*cos(a)+jitter(4),z=PZ+26.8*sin(a)+jitter(1.3);
    if(Math.abs(z-PZ)<4.2||Math.abs(x-PX)<11||Math.hypot((x-50)/21.3,(z-203)/13.94)<1.125||Math.hypot((x-67)/17,(z-167)/13.2)<1.09)continue;
    put(ball,one(['#65635e','#8e8878','#515557']),x,.34,z,.66+rand()*1.6,1.18+.54*rand(),1.24,jitter(.4),i);
    shrub(x+1.24,z+1.73,1.5+rand()*1.36);
  }
  for(let i=0;i<130;i++){
    let x=34+rand()*57,z=148+rand()*70;
    if(Math.abs(z-PZ)<4.7||Math.hypot((x-62)/21,(z-184)/32)<1.28||Math.hypot((x-50)/21.3,(z-203)/13.94)<1.15||Math.hypot((x-67)/17,(z-167)/13.2)<1.08)continue;
    shrub(x,z,.7+rand()*1.67);
  }
  const bonsai=(x,z,h)=>{
    let a=V(x,-.1,z),b=V(x+.59,h*.42,z),c=V(x-.32,h*.67,z),d=V(x+.21,h*.91,z+.27);
    link('#524339',a,b,.214);link('#493936',b,c,.157);link('#614233',c,d,.121);
    for(let i=0;i<5;i++){
      const p=(i<2?b:c).clone(),q=V(x+(i===4?.21:(i%2?1:-1)*(2.21-.22*i)),h*(.53+i*.104),z+jitter(2));
      link('#5a483c',p,q,.083);
      for(let j=0;j<3;j++)ell(one(['#456938','#608737','#69843f']),q.x+jitter(1.74),q.y+jitter(.37),q.z+jitter(1.26),1.43,.55,1.24);
    }
    shade(x,z,6.1,4.2,-.053);
  };
  for(let [x,z,h]of [[44,175,6.91],[43,190,5.15],[81,177,7.54],[87,190,6.9],[38,195,5.64],[58,156,5],[81,208,8.6]])bonsai(x,z,h);
  for(let i=0;i<4;i++){
    const x=i%2?46.86:77.22,z=PZ+(i<2?2.92:-2.92);
    cy('#858379',x,.63,z,.25,1.47);box('#605f57',x,1.44,z,.88,.22,.88);
    box(warm,x,1.83,z,.58,.59,.58);put(cone,'#777267',x,2.32,z,.94,.48,.94,0,.45);
    ell('#847965',x,2.63,z,.12,.22,.12)
  }
  for(let s of [-1,1]){
    for(let i=0;i<7;i++){
      let z=185.6+i*1.33,x=s>0?85.6+(i-3)*.18:45.86-i*.67;
      put(ball,'#799434',x,.241,z,1.39,.514,1.04);
      for(let j=0;j<9;j++)ell(one(['#d4a953','#cf7a95','#fbad59']),x+jitter(2.18),.647+rand()*.27,z+jitter(1.51),.111,.146,.126);
    }
  }
  for(let i=0;i<90;i++){
    let a=rand()*pi*2,r=rand()**.5,xx=50+r*17.3*cos(a),zz=203+12.43*r*sin(a);
    put(cylinder,one(['#456039','#769552','#5f7c4a']),xx,.099,zz,.44,.032,.291,0,a);
    if(i%8===1)ell('#da8897',xx,.207,zz,.177,.134,.14);
  }
  walk([17,186],[49.6,183],4.1);walk([74,183],[103.1,183],4.1);
  walk([103,183],[136,bank(136)-6],3.8);
  // Nhân vật tỉ lệ và ánh đèn phản chiếu trên bờ.
  function person(x,z,y=.011,r=.16){
    const f=one(['#b97755','#deb490','#c99468']);
    const top=one(['#c49f69','#986797','#66859c','#e8c1a6','#d69a85','#c1c6d0']);
    for(let s of [-1,1]){
      const dx=cos(r)*s*.126,dz=-sin(r)*s*.126;
      box('#323643',x+dx,y+.437,z+dz,.156,.86,.179,0,r,.043*s);
      box('#262732',x+dx,y+.077,z+dz,.183,.15,.269,0,r);
      link(f,V(x+dx*1.86,y+1.28,z+dz*1.86),V(x+dx*2.11,y+.84,z+dz*2.11),.065);
    }
    box(top,x,y+1.161,z,.446,.676,.283,0,r);
    ell(f,x,y+1.635,z,.155,.188,.157);ell('#382e34',x,y+1.737,z,.169,.133,.168);
    shade(x,z,1.5,.99,y+.023);
  }
  for(let i=0;i<54;i++){
    let a=rand()*TAU,x=-39+56.82*cos(a),z=186+56.82*sin(a);
    person(x,z,.011,a)
  }
  for(let i=0;i<26;i++){
    let x=-136+rand()*266;person(x,bank(x)-4.12+jitter(1.9),.021,pi/2*(i%2?1:-1))
  }
  for(let i=0;i<12;i++)person(jitter(28),74+jitter(7),.051,jitter(2.1));
  person(58.1,PZ-.94,bridgeY(58.1)+.14,-pi*.42);
  person(57.42,PZ-.5,bridgeY(57.42)+.14,pi*.55);
  batch(scene);
  // Thuyền minh họa, không mô phỏng lộ trình vận tải.
  const boats=[];
  for(let i=0;i<4;i++){
    const g=new T.Group();scene.add(g);boats.push(g);
    box('#2e3c4a',0,.12,0,20.8,1.54,5.82);
    box(i%2?'#efa552':ivory,0,1,0,21.7,.77,5.88);box('#354451',-.4,2.12,0,17.7,1.92,4.96);
    for(let j=0;j<10;j++)for(let s of [-1,1])box(j%3===1?warm:'#78979f',1.67*j-7.87,2.24,s*2.511,1.43,1.18,.14);
    box(ivory,-.6,3.22,0,19.1,.424,5.44);box(lumen,7.94,3.6,0,.62,.53,.62);
    for(let s of [-1,1])for(let j=0;j<4;j++)box('!#adbcbb',-16.1-j*3.48,-.019,s*(3.43+1.38*j),7.62,.044,.57,0,.318*s);
    batch(g);
  }
  function animate(t=0){
    riverMat.uniforms.tick.value=t;
    beacon.scale.setScalar(.47+.417*Math.pow(.5+.5*cos(4.83*t),6));
    for(let i=0;i<boats.length;i++){
      const s=i%2===1?-1:1,x=(i*201.66+97+s*t*3.53+8500)%810-405;
      boats[i].position.set(x,-1.43+.098*sin(t*1.6+i),bank(x)+38+i*42);
      boats[i].rotation.y=(s>0?0:pi)-Math.atan((bank(x+.1)-bank(x-.1))/.2);
    }
  }
  animate();
  const shots=[
    {time:0,position:[-36,34,490],target:[-6,167,12],title:'Một đường chân trời bên sông',caption:'Từ sông Sài Gòn nhìn vào, qua công viên mới đến Landmark 81 và các khối căn hộ của Vinhomes Central Park.'},
    {time:5.25,position:[112,64,477],target:[0,178,0],title:'Bó tre bằng kính',caption:'Atkins lấy cảm hứng từ những thân tre đứng thành cụm. Mỗi khối dừng ở một độ cao, tạo nên đường viền giật cấp.'},
    {time:8.98,position:[46,52,308],target:[-21,13.6,169],title:'Khoảng xanh ven sông',caption:'Đường dạo ôm quanh bãi cỏ. Cả công viên rộng khoảng 14 ha.'},
    {time:11.25,cut:true,position:[58.6,3.39,201.05],target:[62.11,1.73,183.6],title:'Cầu đỏ và cây tỉa tán',caption:'Khu vườn kiểu Nhật có cầu cong sơn đỏ, mặt hồ và bonsai. Vị trí từng gốc cây trong cảnh chỉ là minh họa.'},
    {time:15.1,position:[70.3,2.78,193.12],target:[56.28,1.67,181.7],title:'Dưới chân cầu',caption:'Hai bên lạch là các bụi cây cắt tròn và đá trang trí.'},
    {time:17.1,cut:true,position:[23.24,11.33,117.5],target:[0,21.09,21.04],title:'Khối đế thương mại',caption:'Phía dưới tháp là trung tâm mua sắm. Phía trên có căn hộ, khách sạn rồi mới đến khu quan sát.'},
    {time:20.65,position:[36.25,47,97],target:[2.13,119,3.86],title:'Nhìn dọc mặt kính',caption:'Lưới thiết kế gồm 6 × 6 ô, mỗi ô vuông cạnh 9 m.'},
    {time:23.34,cut:true,position:[146.27,238.21,136.8],target:[1,244,2],title:'Những khoảng lùi',caption:'Càng lên cao, các khối ngoài lần lượt kết thúc. Mái thấp tạo khoảng sân bên khối cao hơn.'},
    {time:27.27,position:[-17.2,349.27,169.9],target:[0,379.8,0],title:'SkyView · tầng 79 đến 81',caption:'Tầng 79 có khu cà phê. SkyView còn có trải nghiệm mô phỏng nhảy dù bằng kính thực tế ảo.'},
    {time:30.68,position:[-98.7,413,103.08],target:[1.91,407.04,1.9],title:'Chóp tháp cao hơn đài quan sát',caption:'Đỉnh kiến trúc cao khoảng 461 m.'},
    {time:32.8,cut:true,position:[7.6,383,23.01],target:[-38.2,11.29,263.23],title:'Góc nhìn minh họa từ bên ngoài',caption:'SkyTouch ở ngoài trời trên tầng 81. Máy quay ảo đặt ở độ cao tương đương, không phải góc nhìn chính xác.'},
    {time:36.3,position:[23.6,382.93,21.02],target:[197.93,32.02,271],title:'Dải xanh và dòng sông',caption:'Từ trên cao, bãi cỏ và đường ven sông nằm giữa cụm nhà và mặt nước.'},
    {time:37.8,cut:true,position:[206.41,113.11,429.45],target:[1.78,195.17,0],title:'Landmark 81 lúc lên đèn',caption:'Công viên, khối đế và bó tháp nhìn từ sông.'},
    {time:40,position:[129.31,46.3,478],target:[0,176.8,0],title:'Ánh đèn trên sông',caption:'Đèn và ánh phản chiếu là hiệu ứng minh họa.'}
  ];
  const spots=[
    {title:'Bờ sông nhìn lên tháp',caption:'Đứng trên đường ven sông, kéo lên để nhìn tới chóp tháp.',position:[-29.73,1.76,264.72],target:[0,129.6,0]},
    {title:'Vườn Nhật · cầu đỏ',caption:'Đứng bên bờ lạch nhìn cây cầu và các tán bonsai. Không mô phỏng lộ trình vào công viên.',position:[61.14,1.73,217.61],target:[61.45,2.5,182.04]},
    {title:'Khối đế thương mại',caption:'Từ sân trước nhìn lên những nhịp chia mặt kính. Không dựng các cửa hàng bên trong.',position:[7.88,1.69,81.58],target:[-2.97,11.65,46.2]},
    {title:'Góc cao ngang SkyView',caption:'Máy quay ảo ngoài tòa tháp. Xoay để nhìn bờ sông hoặc quay lại ngắm đỉnh tháp.',position:[3.86,383,26.9],target:[-16,88,344.67]}
  ];
  return {id:'landmark',title:'Landmark 81',subtitle:'Vinhomes Central Park · cầu đỏ · SkyView',scene,shots,spots,animate,
    note:'Khối tháp dựng theo lưới 6 × 6 của Atkins, đối chiếu hình dáng với ảnh toàn cảnh. Cao độ từng bậc, đèn, bờ sông, vườn Nhật và các khối nhà lân cận được giản lược. Góc cao là máy quay ảo ngoài trời, không phải ảnh chụp từ SkyView. Không dựng mặt bằng căn hộ, khách sạn hay phòng quan sát. Không dùng mô hình để chỉ đường.',
    source:[
      {title:'Atkins · hồ sơ thiết kế gốc, trang 12–17',url:'https://www.atkinsrealis.com/~/media/Files/A/atkinsrealis/download-centre/en/case-study/landmark-case-study.pdf#page=12'},
      {title:'Vinhomes · sơ đồ khu đô thị và vị trí các cụm nhà',url:'https://vinhomes.vn/vi/landmark-5-vinhomes-central-park-co-phai-toa-can-ho-dep-nhat-tai-du-an'},
      {title:'Vinhomes · công viên, vườn và cầu đỏ',url:'https://vinhomes.vn/vi/cong-vien-landmark-81-dau-an-new-york-giua-long-sai-gon'},
      {title:'Vinpearl · SkyView và khu SkyTouch',url:'https://vinpearl.com/en/landmark-81-vietnam-discover-a-resort-paradise-in-the-clouds-in-saigon'},
      {title:'VinWonders · trải nghiệm ngắm cảnh và thực tế ảo',url:'https://vinwonders.com/en/wonderpedia/news/landmark-81-sai-gon/'},
      {title:'Mace · quy mô quần thể bên sông',url:'https://www.macegroup.com/en-us/projects/landmark-81/'}
    ],
    spawn:{position:[-33.79,1.72,264.01],target:[1,125,0]},bounds:{min:[-134,22],max:[110,271]},
    allow(x,z,y=1.72){
      if(y>350)return x>-9.45&&x<9.45&&z>22.24&&z<32.42;
      if(z<82.1)return Math.abs(x)<19.6&&z>69.4;
      if(z<219&&z>120)return x>53.47&&x<73.21&&z>208.17&&z<218.9&&Math.hypot((x-62)/10.8,(z-184)/22)>1.08&&Math.hypot((x-50)/21.3,(z-203)/13.94)>1.05&&Math.hypot((x-76)/8,(z-193)/12)>1.1;
      return x>-128&&x<98&&z>bank(x)-7.38&&z<bank(x)-1.82;
    }};
}
