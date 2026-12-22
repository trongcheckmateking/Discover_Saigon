"""Sample rebuilt stair and interior views in offline Chrome with SwiftShader.

Usage: CHROME_BIN=/path/to/chrome python kiem-tra-noi-that-v2.py app.html report.json
Requires Python packages playwright and Pillow. No network access required.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image,ImageStat
import base64,io,json,os,sys

p=Path(sys.argv[1]).resolve()
report=Path(sys.argv[2]).resolve() if len(sys.argv)>2 else Path('noi-that-v2-kiem-tra.json')
scenes={
'centre':[12,18.1,21.8,25,26,30.9,33],
'crescent':[14.4,17,19,19.4,24,29,32,34],
'tdtu':[13.6,17.2,21,27.4,35.4,42.2],
'metro':[7.1,10,13.95,18.5,19.5,30],
'thaodien':[6,8,17,24,30],
'gavanthanh':[9.45,9.8,11,13,18,28],
'gadhqg':[22,25,29,32,35],
'nhahat':[20.64,24.81,29.19,32.62,37.494,44.73,57.46],
'dinh':[25,28.45,31.6,35.5,38.9],
'buudien':[16,21,27,33],
'benthanh':[22,27,31,36,41,46,50],
'binhtay':[19,23,28,34,39],
'phohoa':[15,20,23.4,34],
'comtam':[12.2,15.76,19.267,20.4,27.6],
'tandinh':[21.7,25.61,30.15,34.523],
'ussh':[24.8,29.204,34.526]
}
out=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ.get('CHROME_BIN',str(p.parent.parent/'browsers/chrome')),args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-zygote'])
    page=b.new_page(viewport={'width':512,'height':288},offline=True)
    errors=[];net=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
    page.on('request',lambda req:net.append(req.url) if req.url.startswith(('http:', 'https:')) else None)
    page.goto(p.as_uri()+'#capture')
    page.locator('#status').wait_for(state='hidden',timeout=50000)
    ids=page.evaluate('studio.titles()')
    for scene,pts in scenes.items():
      if scene not in ids:continue
      meta=page.evaluate('i=>studio.go(i)',ids.index(scene))
      samples=[]
      for t in pts:
        stats,jpeg=page.evaluate("t=>[studio.render(t),studio.canvas.toDataURL('image/jpeg',.79).split(',')[1]]",t)
        assert stats['calls']>2 and stats['triangles']>100 and all(k is not None for k in stats['position']), (scene,t,stats)
        im=Image.open(io.BytesIO(base64.b64decode(jpeg))).convert('L')
        s=ImageStat.Stat(im)
        assert s.stddev[0]>8 and s.mean[0]>12, (scene,t,s.stddev,s.mean)
        samples.append({'time':t,'triangles':stats['triangles'],'luma_stddev':round(s.stddev[0],1)})
      result={'scene':scene,'spots':meta['spots'],'frames':samples}
      out.append(result)
      print(scene,len(samples),'samples',meta['spots'],'spots',flush=True)
    b.close()
assert out and not errors and not net,(errors,net)
report.write_text(json.dumps({'out':out,'errors':errors,'network_requests':net},indent=2,ensure_ascii=False))
print('PASS',len(out),sum(len(x['frames']) for x in out))
