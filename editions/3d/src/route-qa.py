from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,os
p=Path(sys.argv[1]).resolve()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME_BIN',str(p.parent.parent/'browsers/chrome')),args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-zygote'])
 a=b.new_page(viewport={'width':380,'height':680},is_mobile=True,has_touch=True,offline=True);errs=[];a.on('pageerror',lambda e:errs.append(str(e)))
 a.goto(p.as_uri()+'#qa');a.locator('#status').wait_for(state='hidden',timeout=60000)
 start=a.evaluate('studio.state().title')
 a.locator('#seek').evaluate("el=>{el.value=Number(el.max)-.38;el.dispatchEvent(new Event('input'))}")
 a.locator('#all').tap()
 a.locator('#mapviz').wait_for(state='visible',timeout=20000)
 assert a.locator('#mapviz svg').count()==1
 a.wait_for_function('title=>studio.state().title!==title',arg=start,timeout=60000,polling=150)
 assert a.evaluate('studio.state().mode')=='film';a.locator('#all').tap()
 a.locator('#openRoute').tap(); assert a.locator('#chapterList button').count()==a.evaluate('studio.titles().length')
 a.locator('#routeSheet .close').tap()
 if a.locator('#openFunctions').count(): a.locator('#openFunctions').tap()
 a.locator('#walk').tap(); assert a.locator('#pad').is_visible()
 session=b.contexts[0].new_cdp_session(a);y=a.evaluate('studio.state().y')
 for name, pts in [('touchStart',[{'x':124,'y':259}]),('touchMove',[{'x':172,'y':266}]),('touchEnd',[])]:session.send('Input.dispatchTouchEvent',{'type':name,'touchPoints':pts})
 assert a.evaluate('studio.state().y')!=y and not errs
 print('PASS: tour maps, stage change, menu and touch; latest',a.evaluate('studio.state().title'),flush=True)
