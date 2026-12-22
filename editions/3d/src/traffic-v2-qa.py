"""Offline visual/behavior smoke test for the four rebuilt street fleets."""
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
import json, os, subprocess, sys
here=Path(__file__).resolve().parent
out=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else here/'qa-traffic-v2'
out.mkdir(parents=True,exist_ok=True)
entry="""import * as T from "three";
import {roadFleet} from "./road-vehicles.js";
import {build as leloi} from "./leloi.js";
import {build as leduan} from "./leduan.js";
import {build as nguyenhuutho} from "./nguyenhuutho.js";
import {build as dongkhoi} from "./dongkhoi.js";
import {build as binhkhanh} from "./binhkhanh.js";
import {build as hothiky} from "./hothiky.js";
const builds={leloi,leduan,nguyenhuutho,dongkhoi,binhkhanh,hothiky},cache=new Map();
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setSize(960,540);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.setClearColor(0xabbac5);
document.body.append(renderer.domElement);
const cam=new T.PerspectiveCamera(54,960/540,.08,420);
let fake;
window.test = {
 scene(name) {
  if(!cache.has(name))cache.set(name,builds[name]({T}));
  const a=cache.get(name);return {fleet:a.trafficStats?.(),shots:a.shots.map(s=>s.time)}
 },
 render(name,t) {
  test.scene(name);const f=cache.get(name);f.animate(t);let k=f.shots.findIndex(s=>s.time>t);
  let b=k===-1?f.shots.at(-1):f.shots[k],a=k<=0?b:f.shots[k-1],s=k<=0?0:(t-a.time)/(b.time-a.time);
  cam.position.fromArray(a.position).lerp(new T.Vector3(...b.position),s);
  cam.lookAt(new T.Vector3(...a.target).lerp(new T.Vector3(...b.target),s));
  renderer.render(f.scene,cam);return renderer.info.render;
 },
 diag(t){test.scene('leloi');return cache.get('leloi').diagnostics(t)},
 lineup(side) {
  if(!fake) {
   const s=new T.Scene();s.background=new T.Color(0xbdd5de);
   s.add(new T.HemisphereLight(0xe2f2ff,0xc3a993,2));
   const l=new T.DirectionalLight(0xffe6c0,3);l.position.set(4,9,6);s.add(l);
   const floor=new T.Mesh(new T.PlaneGeometry(100,100),new T.MeshLambertMaterial({color:0x65686c}));floor.rotation.x=-Math.PI/2;s.add(floor);
   const a=roadFleet(T,s);
   for(const [kind,i,x,z,yaw] of [['scooter',1,-3,2,.38],['scooter',5,-1.55,1.1,-.83],['scooter',12,-4.4,-.3,1.7],['car',4,1,1.3,-.53],['car',9,3.3,-.7,.51],['bus',7,-.6,-4,-1.44]]){
    Object.assign(a.add(kind,i),{x,z,yaw});
   }
   a.bake();a.step();fake=s;
  }
  cam.position.set(side*-5.8,4.49,side*9.9);cam.lookAt(.2,1,-.9);renderer.render(fake,cam);
 }
};"""
with TemporaryDirectory() as tmp:
 subprocess.run([str(here/'node_modules/.bin/esbuild'),'--bundle','--loader=js','--sourcefile=traffic-qa-entry.js',f'--outfile={tmp}/bundle.js'],
                input=entry,text=True,cwd=here,check=True)
 local=Path(tmp)/'qa.html'
 local.write_text('<body style="margin:0"><script type="module">'+(Path(tmp)/'bundle.js').read_text().replace('</script','<\\/script')+'</script>')
 with sync_playwright() as pw:
  br=pw.chromium.launch(executable_path=os.environ.get('CHROME_BIN',str(here.parent/'browsers/chrome')),
    args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-zygote'])
  pg=br.new_page(viewport={'width':960,'height':540},offline=True)
  err=[];pg.on('pageerror',lambda e:err.append(str(e)));pg.goto(local.as_uri())
  report={}
  for name,samples in {'leloi':[5,9,15,20], 'leduan':[9.7,15,23,30], 'nguyenhuutho':[5,11,18,26], 'dongkhoi':[3.7,10,17,26]}.items():
   status=pg.evaluate('name=>test.scene(name)',name)['fleet']
   assert status['vehicles']['scooter']>=10 and status['vehicles']['car']>=4
   assert status['drawCalls']<=24 and 'sedan-glass' in status['models']
   report[name]=status
   for t in samples:
    r=pg.evaluate('([n,t])=>test.render(n,t)',[name,t]);assert r['calls']>4 and r['triangles']>1000
    pg.screenshot(path=str(out/f'{name}-{t}.jpg'),quality=86)
   print(name,status,flush=True)
  for name,times in [('binhkhanh',[2,12,15,20,23,28,36]),('hothiky',[1,5,12,18])]:
   info=pg.evaluate('name=>test.scene(name)',name)
   report[name]=info
   for t in times:
    r=pg.evaluate('([n,t])=>test.render(n,t)',[name,t]);assert r['calls']>4 and r['triangles']>1000
    pg.screenshot(path=str(out/f'{name}-{t}.jpg'),quality=86)
  assert report['binhkhanh']['fleet'][2]['vehicles']=={'scooter':6}
  assert report['hothiky']['fleet']['vehicles']=={'scooter':6}
  for side in (1,-1):
   pg.evaluate('p=>test.lineup(p)',side);pg.screenshot(path=str(out/f'lineup-{side}.png'))
  assert pg.evaluate('test.diag(4).main')==0 and pg.evaluate('test.diag(10).main')==2 and pg.evaluate('test.diag(18).main')==1
  greens=pg.evaluate('[test.diag(5),test.diag(17)]')
  assert sum(v['axis']=='z' and v['p']>v['stop']+.5 for v in greens[1]['vehicles'])>sum(v['axis']=='z' and v['p']>v['stop']+.5 for v in greens[0]['vehicles'])
  assert not err,err
  (out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
