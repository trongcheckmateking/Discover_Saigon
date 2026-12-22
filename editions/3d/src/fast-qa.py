from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json,sys
p=Path(sys.argv[1]).resolve(); report=Path(sys.argv[2] if len(sys.argv)>2 else 'release-test.json')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME_BIN',str(p.parent.parent/'browsers/chrome')),args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-zygote'])
 a=b.new_page(viewport={'width':640,'height':360},offline=True);errs=[];net=[]
 a.on('pageerror',lambda e:errs.append(str(e)));a.on('request',lambda e:net.append(e.url) if e.url.startswith('http') else None)
 a.set_default_timeout(90000)
 a.add_init_script('let n=performance.now(),cb;window.requestAnimationFrame=f=>{cb=f;return 1};window.drive=(dt=125)=>{n=Math.max(n,performance.now())+dt;if(cb)cb(n)}')
 a.goto(p.as_uri()+'#qa');a.locator('#status').wait_for(state='hidden')
 ids=a.evaluate('studio.titles()'); out=[]
 for i,id in enumerate(ids):
  g=a.evaluate('i=>studio.go(i)',i);a.locator('#status').wait_for(state='hidden')
  pts=[x[0] for x in g['shots']]+[(q[0]+w[0])/2 for q,w in zip(g['shots'],g['shots'][1:])]
  if os.environ.get('QUICK'):pts=sorted(set([0,g['shots'][len(g['shots'])//3][0],g['shots'][2*len(g['shots'])//3][0],g['shots'][-1][0]]))
  samples=a.evaluate("""ts=>ts.map(t=>studio.render(t))""",pts)
  assert all(x['calls']>2 and x['triangles']>100 for x in samples)
  if a.locator('#openFunctions').count(): a.locator('#openFunctions').click()
  a.locator('#openInfo').click(); n=a.locator('#sources a').count();assert n>=1
  s=a.locator('#notesList button:not([disabled])');assert s.count()>=1; s.first.click();assert a.evaluate("studio.state().mode")=='walk'
  out.append(dict(id=id,title=g['title'],stops=len(g['shots']),spots=g['spots'],seconds=g['shots'][-1][0],sources=n,samples=len(samples)))
  print(out[-1],flush=True)
 a.evaluate('studio.go(0)');a.locator('#all').click()
 a.evaluate("drive(60000)"); assert a.locator('#mapviz').is_visible()
 a.evaluate("drive(3200)");a.wait_for_function("studio.state().title!==document.querySelector('#chapterList button strong').textContent",polling=100)
 assert a.evaluate('studio.state().mode')=='film'
 a.locator('#all').click();a.locator('#openRoute').click();assert a.locator('#chapterList button').count()==len(ids)
 assert not errs and not net,(errs,net)
 report.write_text(json.dumps({'chapters':out,'errors':errs,'networkRequests':net,'autoplay_map':True,'userAgent':a.evaluate('navigator.userAgent')},ensure_ascii=False,indent=2))
 print('PASS',len(ids),flush=True)
