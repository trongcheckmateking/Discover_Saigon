from playwright.sync_api import sync_playwright
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import base64,time,sys,os,json
from PIL import Image, ImageDraw, ImageFont
import io
p=Path(sys.argv[1] if len(sys.argv)>1 else 'first-integration.html').resolve()
out=Path(os.environ.get('TEASER_DIR','teaser-frames'));out.mkdir(exist_ok=True)
clips=[('tdtu',5.0,8.1,'TDTU · MẶT KÍNH INSPiRE'),('tdtu',25.,29.5,'TDTU · KHÔNG GIAN THƯ VIỆN'),('benthanh',25.1,30.,'CHỢ BẾN THÀNH · DÃY VẢI'),('nhahat',22.0,26.8,'NHÀ HÁT THÀNH PHỐ · KHÁN PHÒNG'),('buudien',17.5,22.5,'BƯU ĐIỆN · GIAN SẢNH VÒM'),('nguyenhue',26.1,31.8,'NGUYỄN HUỆ · CHUNG CƯ 42'),('hothiky',8.2,13.,'CHỢ HOA HỒ THỊ KỶ'),('zoo',7.0,12.3,'THẢO CẦM VIÊN · LỐI THAM QUAN'),('cangio',12,17.8,'CẦN GIỜ · RỄ ĐƯỚC BÁM BÙN')]
if os.environ.get('TEASER_CLIPS'):clips=json.loads(Path(os.environ['TEASER_CLIPS']).read_text())
fps=24; each=int(os.environ.get('TEASER_FRAMES','68'));cr=str(p.parent.parent/'browsers/chrome')
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',15)
sm=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',10)
def run(i):
 with sync_playwright() as w:
  b=w.chromium.launch(executable_path=cr,args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-zygote'])
  a=b.new_page(viewport={'width':760,'height':428},offline=True)
  a.goto(p.as_uri()+'#capture');a.locator('#status').wait_for(state='hidden',timeout=90000)
  match=a.evaluate('studio.titles()');id,start,end,caption=clips[i]
  print(i,id,a.evaluate('i=>studio.go(i)',match.index(id))['title'],flush=True)
  for j in range(each):
   f=out/f'{i*each+j:05}.jpg'
   if f.is_file():continue
   t=start+(end-start)*(j/(each-1))
   data=a.evaluate("t=>{studio.render(t);return studio.canvas.toDataURL('image/jpeg',.88).split(',')[1]}",t)
   im=Image.open(io.BytesIO(base64.b64decode(data))).convert('RGB')
   d=ImageDraw.Draw(im,'RGBA');d.rounded_rectangle((21,349,493,411),radius=9,fill=(8,23,26,222));d.text((35,360),'HẸN NHAU Ở SÀI GÒN · DỰNG 3D',font=sm,fill='#d9f2d9');d.text((35,378),caption,font=font,fill='#fff0d0')
   im.save(f,quality=87)
  print('done',i,flush=True)
with ThreadPoolExecutor(max_workers=4) as e:
 for _ in e.map(run, [int(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else range(len(clips))):pass
