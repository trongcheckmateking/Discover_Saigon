from playwright.sync_api import sync_playwright
from pathlib import Path
from PIL import Image
import sys,json,os
fn=Path(sys.argv[1] if len(sys.argv)>1 else 'Hen-Nhau-O-Sai-Gon-3D.html').resolve()
out=Path(sys.argv[2] if len(sys.argv)>2 else 'qa');out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME_BIN',str(fn.parent.parent/'browsers/chrome')),args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-zygote'])
 a=b.new_page(viewport={'width':800,'height':450},offline=True);a.set_default_timeout(90000)
 errors=[];net=[];a.on('pageerror',lambda e:errors.append(str(e)));a.on('request',lambda e:net.append(e.url) if e.url.startswith('http') else None)
 a.add_init_script('let n=performance.now(),cb;window.requestAnimationFrame=f=>{cb=f;return 1};window.drive=(dt=125)=>{n=Math.max(n,performance.now())+dt;if(cb)cb(n)}')
 a.goto(fn.as_uri()+'#qa');a.locator('#status').wait_for(state='hidden');ids=a.evaluate('studio.titles()')
 assert ids and len(ids)==len(set(ids));data=[]
 for i,id in enumerate(ids):
  g=a.evaluate('i=>studio.go(i)',i);a.locator('#status').wait_for(state='hidden');assert g['shots'] and g['spots']>=1
  print(id,g,flush=True);data.append(g)
  tlist=[0]+[x[0] for x in g['shots'][1:]]+[(x[0]+y[0])/2 for x,y in zip(g['shots'][:-1],g['shots'][1:])]
  for j,t in enumerate(tlist):
   q=a.evaluate('s=>{const v=studio.render(s);document.querySelector("#coverShade").style.opacity=0;return v}',t)
   assert q['calls']>2 and q['triangles']>100,(id,t,q)
   if j<len(g['shots']): a.locator('canvas').screenshot(path=str(out/f'{id}-{j:02}.jpg'),type='jpeg',quality=77,timeout=90000)
  if a.locator('#openFunctions').count(): a.locator('#openFunctions').click()
  a.locator('#openInfo').click();assert a.locator('#infoSheet').is_visible() and a.locator('#sources a').count()>=1
  q=a.locator('#notesList button:not([disabled])').first;q.click()
  p0=a.evaluate('studio.state().y')
  a.mouse.move(351,211);a.mouse.down();a.mouse.move(415,202,steps=5);a.mouse.up();a.evaluate('drive()')
  assert a.evaluate('studio.state().mode')=='walk' and p0!=a.evaluate('studio.state().y')
 if a.locator('#openFunctions').count(): a.locator('#openFunctions').click()
 a.locator('#showMap').click();assert a.locator('#mapviz svg').is_visible();(a.locator('#mapClose') if a.locator('#mapClose').count() else a.locator('#showMap')).click();a.locator('#openRoute').click();assert a.locator('#chapterList button').count()==len(ids)
 a.close()
 mob=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,offline=True);mob.set_default_timeout(90000)
 mob.on('pageerror',lambda e:errors.append(str(e)));mob.goto(fn.as_uri()+'#qa');mob.locator('#status').wait_for(state='hidden')
 if 'tdtu' in ids:mob.evaluate('i=>studio.go(i)',ids.index('tdtu'))
 if mob.locator('#openFunctions').count(): mob.locator('#openFunctions').tap()
 mob.locator('#walk').tap();assert mob.locator('#pad').is_visible()
 sess=b.contexts[-1].new_cdp_session(mob);y0=mob.evaluate('studio.state().y')
 for n,ps in [('touchStart',[{'x':120,'y':305}]),('touchMove',[{'x':199,'y':307}]),('touchEnd',[])]:
  sess.send('Input.dispatchTouchEvent',{'type':n,'touchPoints':ps})
 assert mob.evaluate('studio.state().y')!=y0
 if mob.locator('#openFunctions').count(): mob.locator('#openFunctions').tap()
 mob.locator('#lite').tap();mob.screenshot(path=str(out/'mobile.jpg'),type='jpeg',timeout=90000)
 assert not errors,errors;assert not net,net
 (out/'report.json').write_text(json.dumps(data,ensure_ascii=False,indent=2));print('PASS',ids,flush=True)
