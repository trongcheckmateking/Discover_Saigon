import * as T from 'three';
import {library,directory} from './registry.js';
const c=Object.fromEntries([...document.querySelectorAll('[id]')].map(e=>[e.id,e]));
const V=a=>new T.Vector3(...a), lim=T.MathUtils.clamp, f=x=>Math.floor(x/60).toString().padStart(2,'0')+':'+(Math.floor(x)%60).toString().padStart(2,'0');
const qa=location.hash==='#qa', q=location.hash==='#capture'||location.hash==='#film-export';
const exportMode=location.hash==='#film-export';
let r;try{r=new T.WebGLRenderer({antialias:!exportMode,powerPreference:'high-performance',preserveDrawingBuffer:qa||q})}catch(e){c.status.textContent='Trình duyệt này chưa chạy được WebGL 2. Thử Chrome hoặc xem MP4.';throw e}
r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.domElement.tabIndex=0;r.domElement.setAttribute('aria-label','Không gian 3D tương tác');c.viewport.append(r.domElement);
const cam=new T.PerspectiveCamera(58,1,.06,850),keys=new Set(),speed=new T.Vector3();
let d,idx=0,t=0,last=performance.now(),mode='paused',lite=false,tour=false,changing=false,fade=0,cut=0,ver=0,dirty=true,drag=null,yaw=0,pitch=0,floor=1.62,mf=-1,mt=-1,ms=0,spot=null;
const entry=i=>library[i], good=a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite), len=()=>d.shots.at(-1).time;
const labelsAlways=new Set(['benthanh','tdtu','suoitien','cangio']);
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e};
function size(w=innerWidth,h=innerHeight){r.setPixelRatio((qa||q)?1:Math.min(devicePixelRatio,lite?.82:(w<h?1.16:1.48)));r.setSize(w,h);cam.aspect=w/h;cam.fov=w<h?70:58;cam.updateProjectionMatrix();dirty=true}
function sh(t){let j=0;while(j+1<d.shots.length&&d.shots[j+1].time<=t)j++;return j;}
function path(t){
 const j=sh(t),a=d.shots[j],b=d.shots[j+1],prev=d.shots[j-1],next=d.shots[j+2];cut=0;
 if(!b||b.cut){cam.position.copy(V(a.position));cam.lookAt(V(a.target));if(b?.cut)cut=Math.max(0,1-(b.time-t)/.26);return}
 const u=lim((t-a.time)/(b.time-a.time),0,1),u2=u*u,u3=u2*u;
 function interp(k){const p=V(a[k]),w=V(b[k]),m=w.clone().sub(V((a.cut?null:prev)?.[k]??a[k])).multiplyScalar(.37),n=V((next?.cut?null:next)?.[k]??b[k]).sub(p).multiplyScalar(.37);
 return p.multiplyScalar(2*u3-3*u2+1).addScaledVector(m,u3-2*u2+u).addScaledVector(w,-2*u3+3*u2).addScaledVector(n,u3-u2)}
 cam.position.copy(interp('position'));cam.lookAt(interp('target'));if(a.cut)cut=Math.max(0,1-(t-a.time)/.34);
}
function move(point){cam.position.copy(V(point.position));cam.lookAt(V(point.target));let v=cam.getWorldDirection(new T.Vector3());yaw=Math.atan2(-v.x,-v.z);pitch=lim(Math.asin(v.y),-1.42,1.42);floor=cam.position.y}
function allowed(x,z){if(d.allow)return d.allow(x,z,floor);const [a,b]=d.bounds?.min??[-50,-50],[k,l]=d.bounds?.max??[50,50];return x>=a&&x<=k&&z>=b&&z<=l}
let uiCache='';
function ui(){
 if(!d)return;
 const j=sh(t),s=d.shots[j],m=entry(idx),on=mode==='walk',map=mode==='map'||mode==='transfer';
 c.seek.max=len();c.seek.value=t;const stamp=f(t)+' / '+f(len());if(c.stamp.textContent!==stamp)c.stamp.textContent=stamp;
 const key=[d.id,mode,j,mf,mt,tour,spot?.title,t>=len()].join('/');if(uiCache===key){dirty=true;return}uiCache=key;
 c.placeTitle.textContent=d.title;c.pill.textContent=m.area+' · '+(d.subtitle||m.subtitle);
 c.segNum.textContent=on?'TỰ KHÁM PHÁ':'ĐIỂM '+String(idx+1).padStart(2,'0')+' / '+library.length;
 c.stage.textContent=map?(mt>=0?entry(mf).title+' → '+entry(mt).title:'Sơ đồ địa lý'):(on?(spot?.title||'Tự khám phá'):s.title);
 c.caption.textContent=map?'Đường nối cảnh chỉ mang tính định hướng, không phải chỉ đường.':(on?(spot?.caption||'Mở Có gì ở đây? để tới từng góc tham quan.'):(s.caption||''));
 c.seek.max=len();c.seek.value=t;c.stamp.textContent=f(t)+' / '+f(len());c.timeline.hidden=on||map;c.pad.hidden=!on;
 c.play.textContent=mode==='film'?'⏸ Tạm dừng':t>=len()?'↻ Bay lại':'▶ Bay theo phim';c.all.textContent=tour?'Dừng tour':'▶ Tour liên tục';c.walk.setAttribute('aria-pressed',on);c.showMap.setAttribute('aria-pressed',map);
 for(const b of c.chapterList.querySelectorAll('button'))b.setAttribute('aria-current',String(+b.dataset.i===idx));
 dirty=true;
}
function directoryUI(){
 for(let i=0;i<library.length;i++){const m=entry(i),b=el('button','chapter'),s=el('span');b.dataset.i=i;s.append(el('strong','',m.title),el('p','',m.subtitle));b.append(el('small','',String(i+1).padStart(2,'0')),s,el('span','tag','3D'));b.onclick=()=>{hide();tour=false;load(i)};c.chapterList.append(b)}
 for(const x of directory)c.backlogList.append(el('li','',x));
}
function hide(){c.routeSheet.hidden=true;c.infoSheet.hidden=true}
function info(){
 if(!d)return;hide();c.infoSheet.hidden=false;c.infoTitle.textContent=d.title;c.fidelity.textContent=d.note??'Mô hình dựng tay, không phải bản quét đo đạc.';c.notesList.replaceChildren();c.sources.replaceChildren();
 for(const s of d.spots??[]){const b=el('button');b.append(el('strong','',s.title),el('p','',s.caption||'Xem góc này trong bản dựng.'));b.disabled=!good(s.position)||!good(s.target);b.onclick=()=>{hide();exitMap();tour=false;spot=s;mode='walk';move(s);speed.set(0,0,0);r.domElement.focus({preventScroll:true});ui()};c.notesList.append(b)}
 for(const s of d.source??[]){try{const u=new URL(s.url);if(!['http:','https:'].includes(u.protocol))continue;const l=el('li'),a=el('a','',s.title);a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';l.append(a);c.sources.append(l)}catch{}}
 c.infoSheet.querySelector('button').focus();
}
function trimCache(keep){
 const list=library.filter(m=>m.data&&m!==keep).sort((a,b)=>(a.used||0)-(b.used||0));const limit=(lite||innerWidth<700)?1:3;
 while(list.length>=limit){const m=list.shift(),geo=new Set(),mats=new Set(),tex=new Set();m.data.scene.traverse(o=>{if(o.geometry)geo.add(o.geometry);if(o.material)for(const a of Array.isArray(o.material)?o.material:[o.material])mats.add(a);if(o.isInstancedMesh)o.dispose?.()});
 for(const a of mats){for(const val of Object.values(a))if(val?.isTexture)tex.add(val);for(const u of Object.values(a.uniforms??{}))if(u.value?.isTexture)tex.add(u.value);a.dispose()}for(const q of geo)q.dispose();for(const q of tex)q.dispose();m.data=null;
 }
}
async function load(i,film=false){
 const ticket=++ver,m=entry(i);if(!m)return;changing=true;c.status.textContent='Đang mở '+m.title+'…';c.status.hidden=false;
 await new Promise(ok=>setTimeout(ok,32));if(ticket!==ver)return;
 try{if(!m.data){
  const x=await m.build({T});if(!x.scene?.isScene)throw Error('Thiếu cảnh 3D');
  x.shots=x.shots.filter(s=>good(s.position)&&good(s.target)&&Number.isFinite(s.time)).sort((a,b)=>a.time-b.time);
  if(x.shots.length<2)throw Error('Thiếu mốc máy quay');const start=x.shots[0].time;x.shots=x.shots.map(s=>({...s,time:s.time-start}));
  x.spawn=x.spawn??{position:x.shots[0].position,target:x.shots[0].target};m.data=x;
 }
 if(ticket!==ver)return;d=m.data;m.used=performance.now();trimCache(m);idx=i;t=0;exitMap();mode=film?'film':'paused';last=performance.now();fade=1;spot=null;keys.clear();speed.set(0,0,0);r.toneMappingExposure=d.exposure??1.13;path(0);changing=false;c.status.hidden=true;ui();
 }catch(e){if(ticket!==ver)return;c.status.textContent='Không mở được '+m.title+'. Bro thử chọn nơi khác.';changing=false;exitMap();console.error(e)}
}
function mp(m){return [80+(m.lng-106.645)*3860,62+(10.873-m.lat)*1095]}
function draw(progress=0){
 if(window.saigonMap){window.saigonMap(c.mapGraphic,{rows:library,idx,from:mf,to:mt,progress});return}
 let html='<svg viewBox="0 0 740 500" role="img" aria-label="Sơ đồ các cảnh 3D"><defs><pattern id="mapgrid" width="31" height="31" patternUnits="userSpaceOnUse"><path d="M31 0H0V31" fill="none" stroke="#afccb529"/></pattern></defs><rect width="740" height="500" rx="17" fill="#153733"/><rect width="740" height="500" rx="17" fill="url(#mapgrid)"/><path d="M389 2q175 30 84 81t41 107t70 79q-18 55 87 105t2 120" stroke="#62aeb6" stroke-width="17" opacity=".35" fill="none"/><text x="516" y="184" fill="#99cfd0" font-size="13">Sông Sài Gòn</text><text x="20" y="475" fill="#bed5cd" font-size="12">SƠ ĐỒ MINH HỌA · KHÔNG THEO TỈ LỆ</text><path d="M32 58v-27l-4 6m4-6 4 6" stroke="#e6f5dc" fill="none"/><text x="27" y="24" fill="#e6f5dc" font-size="12">B</text>';
 if(mt>=0){const [x,y]=mp(entry(mf)),[u,v]=mp(entry(mt)),a=(x+u)/2-42,b=(y+v)/2-40,p=lim(progress,0,1),g=1-p;
 html+='<path d="M'+x+' '+y+'Q'+a+' '+b+' '+u+' '+v+'" stroke="#fbd8a0" stroke-width="2" stroke-dasharray="6 6" fill="none"/><circle cx="'+(g*g*x+2*g*p*a+p*p*u)+'" cy="'+(g*g*y+2*g*p*b+p*p*v)+'" r="8" fill="#fbd8a0"/>';
 }
 const pins=new Set();for(let i=0;i<library.length;i++){const m=entry(i);const pk=m.lat+'/'+m.lng;if(pins.has(pk)&&i!==idx&&i!==mf&&i!==mt)continue;pins.add(pk);const [x,y]=mp(m),[dx,dy]=m.label??[14,5],color=i===idx?'#ffce87':'#9ff1c9';html+='<circle cx="'+x+'" cy="'+y+'" r="5" fill="'+color+'"><title>'+m.short+'</title></circle>'; if(!(i===idx||i===mf||i===mt||labelsAlways.has(m.id)))continue; html+='<path d="M'+x+' '+y+'l'+dx+' '+dy+'" stroke="'+color+'"/><text x="'+(x+dx+(dx>0?4:-4))+'" y="'+(y+dy+4)+'" text-anchor="'+(dx<0?'end':'start')+'" fill="'+color+'" stroke="#153733" stroke-width="3" paint-order="stroke" font-size="16" font-family="system-ui">'+m.short+'</text>';}
 c.mapGraphic.innerHTML=html+'</svg>';
}
function map(from=-1,to=-1){mf=from;mt=to;ms=performance.now();mode=to>=0?'transfer':'map';c.mapviz.hidden=false;c.routeHead.textContent=to>=0?'Đổi điểm trên hành trình':'Bản đồ hành trình';draw();ui()}
function exitMap(){if(mode==='map'||mode==='transfer')mode='paused';c.mapviz.hidden=true;mf=mt=-1}
function next(){if(idx+1>=library.length){tour=false;mode='paused';ui();return}const a=entry(idx),b=entry(idx+1);if(Math.hypot(a.lat-b.lat,a.lng-b.lng)<.00105){load(idx+1,true);return}map(idx,idx+1)}
c.openRoute.onclick=()=>{hide();c.routeSheet.hidden=false;c.routeSheet.querySelector('button').focus()};
c.openInfo.onclick=info;for(const b of document.querySelectorAll('.close'))b.onclick=hide;
c.play.onclick=()=>{if(!d||changing)return;exitMap();tour=false;if(mode==='film')mode='paused';else{if(t>=len())t=0;mode='film';last=performance.now()}ui()};
c.all.onclick=()=>{if(!d||changing)return;if(tour){tour=false;exitMap();mode='paused';ui();return}tour=true;if(idx!==0||t>=len()){load(0,true);return}exitMap();mode='film';last=performance.now();ui()};
c.walk.onclick=()=>{if(!d||changing)return;let prev=mode;exitMap();tour=false;keys.clear();speed.set(0,0,0);spot=null;if(prev==='walk')mode='paused';else{mode='walk';move(d.spawn);r.domElement.focus({preventScroll:true})}ui()};
c.showMap.onclick=()=>{if(!d||changing)return;tour=false;if(mode==='map'||mode==='transfer'){exitMap();ui()}else map()};
c.seek.oninput=()=>{if(!d||changing)return;exitMap();tour=false;t=+c.seek.value;mode='paused';path(t);ui()};
c.lite.onclick=()=>{lite=!lite;c.lite.setAttribute('aria-pressed',lite);size()};
const alias={ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'};
addEventListener('keydown',e=>{if(e.key==='Escape')hide();const k=alias[e.key]||e.key.toLowerCase();if(mode==='walk'&&['w','a','s','d'].includes(k)&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)){e.preventDefault();keys.add(k)}});
addEventListener('keyup',e=>keys.delete(alias[e.key]||e.key.toLowerCase()));
for(const b of c.pad.querySelectorAll('button')){b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(b.dataset.key)};for(const s of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(s,()=>keys.delete(b.dataset.key))}
r.domElement.onpointerdown=e=>{if(mode==='walk'){r.domElement.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}};
r.domElement.onpointermove=e=>{if(!drag||mode!=='walk')return;yaw-=(e.clientX-drag[0])*.004;pitch=lim(pitch-(e.clientY-drag[1])*.004,-1.42,1.42);drag=[e.clientX,e.clientY];dirty=true};
r.domElement.onpointerup=r.domElement.onpointercancel=r.domElement.onlostpointercapture=()=>drag=null;
addEventListener('blur',()=>{drag=null;keys.clear()});addEventListener('resize',()=>size());
document.addEventListener('visibilitychange',()=>{last=performance.now()});
function loop(st){
 const dt=Math.max(0,(st-last)/1000);last=st;
 if(d&&!changing){
  if(mode==='transfer'){const u=(st-ms)/2600;draw(u);if(u>=1)load(mt,true)}
  else if(mode!=='map'){
   if(mode==='film'){t=Math.min(len(),t+dt);if(t>=len()){if(tour)next();else mode='paused'}ui()}
   if(mode==='walk'){
    const f=+keys.has('w')-+keys.has('s'),g=+keys.has('d')-+keys.has('a'),s=Math.min(dt,.06);
    const v=new T.Vector3(-Math.sin(yaw)*f+Math.cos(yaw)*g,0,-Math.cos(yaw)*f-Math.sin(yaw)*g);if(v.lengthSq())v.normalize().multiplyScalar(d.walkSpeed??3);speed.lerp(v,1-Math.exp(-s*15));
    if(allowed(cam.position.x+speed.x*s,cam.position.z))cam.position.x+=speed.x*s;
    if(allowed(cam.position.x,cam.position.z+speed.z*s))cam.position.z+=speed.z*s;
    cam.position.y=floor;cam.rotation.set(pitch,yaw,0,'YXZ');cut=0;
   }else path(t);
   fade=Math.max(0,fade-dt*2.2);c.coverShade.style.opacity=String(Math.max(fade,cut)*.88);
   if(mode==='walk'||mode==='film'||dirty||fade>0){d.animate?.(mode==='walk'?st/1000:t);r.render(d.scene,cam);dirty=false}
  }
 }
 requestAnimationFrame(loop);
}
directoryUI();size();load(0);if(!q)requestAnimationFrame(loop);else document.querySelectorAll('#head,#panel').forEach(e=>e.hidden=true);
if(qa||q)window.studio={
 titles:()=>library.map(x=>x.id),async go(i){await load(i);return {title:d.title,shots:d.shots.map(s=>[s.time,s.title]),spots:d.spots?.length}},
 render(x,w,h){if(w&&h)size(w,h);t=x;path(t);d.animate?.(t);r.render(d.scene,cam);return {calls:r.info.render.calls,triangles:r.info.render.triangles,position:cam.position.toArray()}},
 cinemaInfo:()=>({title:d.title, area:entry(idx).area,id:d.id,shots:d.shots.map(({time,title,caption,cut})=>({time,title,caption,cut:!!cut}))}),
 cinemaJPEG(times){return times.map(frame=>{
   const render=(t)=>{path(t);d.animate?.(t);r.render(d.scene,cam)};
   if(typeof frame==='number'){render(frame);return r.domElement.toDataURL('image/jpeg',.87).split(',')[1]}
   const [x,y,p]=frame;const canvas=document.createElement('canvas');canvas.width=r.domElement.width;canvas.height=r.domElement.height;
   const image=canvas.getContext('2d',{alpha:false});render(x);image.drawImage(r.domElement,0,0);image.globalAlpha=p;render(y);image.drawImage(r.domElement,0,0);return canvas.toDataURL('image/jpeg',.90).split(',')[1]
 })},
 state:()=>({mode,time:t,title:d?.title,p:cam.position.toArray(),y:cam.rotation.y}),diagnostics:(t)=>d?.diagnostics?.(t),canvas:r.domElement
};
