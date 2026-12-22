"""Render a single flowing offline film from the 41 chapter cameras; no map cards."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw, ImageFont
from concurrent.futures import ProcessPoolExecutor
from functools import lru_cache
import argparse,base64,hashlib,io,json,math,os,subprocess as sp,time

ap=argparse.ArgumentParser()
ap.add_argument('html',type=Path)
ap.add_argument('output',type=Path)
ap.add_argument('--work',type=Path,default=Path('film-cache'))
ap.add_argument('--width',type=int,default=640)
ap.add_argument('--height',type=int,default=360)
ap.add_argument('--fps',type=int,default=16)
ap.add_argument('--workers',type=int,default=4)
ap.add_argument('--scale-time',type=float,default=.64)
ap.add_argument('--only',help='comma-separated chapter ids for a complete short test')
ap.add_argument('--chrome',default=os.environ.get('CHROME_BIN'))
def readargs():
 o=ap.parse_args()
 o.html=o.html.resolve();o.work=o.work.resolve();o.output=o.output.resolve()
 o.chrome=o.chrome or next((str(p.resolve()) for p in [Path('../browsers/chrome'),Path('/usr/bin/chromium'),Path('/usr/bin/google-chrome')] if p.is_file()),None)
 o.overlap=max(3,round(o.fps*.75))
 o.work.mkdir(exist_ok=True,parents=True)
 return o

def browser(p,o):
 b=p.chromium.launch(executable_path=o.chrome,args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-zygote','--num-raster-threads=1',
    '--disable-background-networking','--disable-background-timer-throttling','--disable-renderer-backgrounding'])
 a=b.new_page(viewport={'width':o.width,'height':o.height},offline=True); a.set_default_timeout(120000)
 errors=[];a.on('pageerror',lambda e: errors.append(str(e)))
 a.goto(o.html.as_uri()+'#film-export');a.locator('#status').wait_for(state='hidden')
 return b,a,errors

def curve(u):
 u=max(0,min(1,u));return u*u*(3-2*u)

def encode(path,o):
 return sp.Popen(['ffmpeg','-y','-hide_banner','-loglevel','error','-f','image2pipe','-framerate',str(o.fps),'-vcodec','mjpeg','-i','pipe:0',
  '-an','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-threads','1','-preset','veryfast','-crf','23',
  '-maxrate','850k','-bufsize','1700k','-profile:v','high','-level','3.1','-pix_fmt','yuv420p','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709',
  '-g',str(2*o.fps),'-bf','0','-video_track_timescale','24000','-f','mp4',str(path)],stdin=sp.PIPE)
def finish(p):
 p.stdin.close()
 if p.wait():raise RuntimeError('FFmpeg encode failed')

def decode(jpg):
 with Image.open(io.BytesIO(jpg)) as im:return im.convert('RGB')
def jpeg(im):
 s=io.BytesIO();im.save(s,format='JPEG',quality=90);return s.getvalue()

def wrap(d,text,font,width):
 lines=[];line=''
 for word in text.split():
  new=(line+' '+word).strip()
  if line and d.textlength(new,font=font)>width:lines.append(line);line=word
  else:line=new
 if line:lines.append(line)
 return lines
FONT=Path('/usr/share/fonts/truetype/dejavu')
@lru_cache(maxsize=250)
def caption(w,h,kicker,title,description):
 s=h/360
 fonts=[ImageFont.truetype(str(FONT/p),round(sz*s)) for p,sz in [
    ('DejaVuSans-Bold.ttf',10),('DejaVuSerif.ttf',26),('DejaVuSans.ttf',13)]]
 d=ImageDraw.Draw(Image.new('RGBA',(w,h)));des=wrap(d,description,fonts[2],w*.85)
 if len(des)>2:
  fonts[2]=ImageFont.truetype(str(FONT/'DejaVuSans.ttf'),round(12*s))
  des=wrap(d,description,fonts[2],w*.88)
 while d.textlength(title,font=fonts[1])>w*.91 and fonts[1].size>round(15*s):
  fonts[1]=ImageFont.truetype(str(FONT/'DejaVuSerif.ttf'),fonts[1].size-1)
 y0=round(h*.635)
 ov=Image.new('RGBA',(w,h-y0));d=ImageDraw.Draw(ov)
 for y in range(ov.height):
  a=round(201*(y/(ov.height-1))**.94)
  d.line((0,y,w,y),fill=(4,13,22,a))
 y=round(h*.78)-y0+(5*s if len(des)<2 else 0)
 for msg,font,dy,color in [(kicker,fonts[0],-20,'#f4cf91'),(title,fonts[1],0,'#fff3db')]+[(x,fonts[2],28+i*16,'#e2f1f6') for i,x in enumerate(des)]:
  d.text((w/2,y+dy*s),msg,font=font,anchor='mm',fill=color,stroke_width=round(s),stroke_fill='#101d26')
 return ov,(0,y0)
def overlay(frame,o,c):
 im=decode(frame);ov,xy=caption(o.width,o.height,*c);im.paste(ov,xy,ov)
 return jpeg(im)

def cinfo(info,idx,alln,t,opening=False):
 sh=next((k for k in reversed(info['shots']) if k['time']<=t+.025),info['shots'][0])
 prefix=f"{idx+1:02d}/{alln:02d}  ·  {info['area'].upper()}"
 return (prefix,info['title'] if opening else sh['title'],sh.get('caption') or '')
def choose_frames(shots,tm,ratio,fps):
 # A few original mini-sequences are separately modelled rooms. Keep camera movement on
 # both sides and overlap those points in the film rather than flying through unmodelled walls.
 for j,k in enumerate(shots[1:],1):
  if not k['cut']:continue
  at=k['time'];old=shots[j-1]['time'];future=shots[j+1]['time'] if j+1<len(shots) else at+2
  span=min(.58/ratio,max(.22,(future-at)*.35))
  if abs(tm-at)<=span/2:
   v=max(0,min(1,(tm-at)/span+.5))
   x=old-min(.6,old-shots[j-2]['time'] if j>1 else 0)*(1-v)
   y=at+min(.8,(future-at)*.27)*v
   return [max(0,x),y,curve(v)],(at if v>=.54 else old)
 return tm,tm

def chunk(arg):
 o,j,idx,total,x,info=arg
 name=f'{j:02d}-{info["id"]}'
 folder=o.work/name
 done=folder/'ready.json'
 if done.exists():return json.loads(done.read_text())
 folder.mkdir(exist_ok=True)
 for p in folder.glob('*.jpg'):p.unlink()
 tmp=folder/'body.partial.mp4'
 began=time.monotonic();span=info['shots'][-1]['time']
 run=max(12,min(34,span*o.scale_time+1.6))
 frames=max(2*o.overlap+1,round(run*o.fps))
 titles=[]
 with sync_playwright() as pw:
  b,a,errors=browser(pw,o)
  a.evaluate('i=>studio.go(i)',idx)
  a.locator('#status').wait_for(state='hidden')
  assert a.evaluate('studio.cinemaInfo().id')==info['id']
  p=encode(tmp,o)
  try:
   for start in range(0,frames,8):
    pack=[]
    for n in range(start,min(frames,start+8)):
     t=min(span,span*n/max(1,frames-round(1.65*o.fps)))
     camera,sub=choose_frames(info['shots'],t,run/max(.01,span),o.fps)
     pack.append((camera,cinfo(info,idx,total,sub,n<o.fps*2.7)))
    payload=a.evaluate('arr=>studio.cinemaJPEG(arr)',[x[0] for x in pack])
    for off,(v,(_,c)) in enumerate(zip(payload,pack,strict=True)):
     n=start+off;raw=base64.b64decode(v)
     if n<o.overlap or n>=frames-o.overlap:
      (folder/f'{n:04d}.jpg').write_bytes(raw)
     else:p.stdin.write(overlay(raw,o,c))
     if n==0 or n==frames-1:titles.append(list(c))
    if start and start%(8*25)==0:print(f'  {name} {start}/{frames}',flush=True)
   finish(p)
  except BaseException:
   p.kill(); p.wait(); raise
  finally:b.close()
  if errors:raise RuntimeError(errors)
 tmp.rename(folder/'body.mp4')
 meta={'name':name,'index':idx,'id':info['id'],'title':info['title'],'frames':frames,'titles':titles,'sourcesec':span,
   'elapsed':round(time.monotonic()-began,2),'original_jumps':sum(k['cut'] for k in info['shots'])}
 done.write_text(json.dumps(meta,ensure_ascii=False))
 print(f'✓ {name}: {frames} frames, {meta["elapsed"]} s render',flush=True)
 return meta

def bridge(o,out,fd0,ind0,cap0,fd1=None,ind1=None,cap1=None):
 p=encode(out,o)
 for k in range(o.overlap):
  raw=(fd0/f'{ind0+k:04d}.jpg').read_bytes();c=cap0
  if fd1 is not None:
   u=curve((k+.5)/o.overlap);v=(fd1/f'{ind1+k:04d}.jpg').read_bytes()
   raw=jpeg(Image.blend(decode(raw),decode(v),u))
   if u>=.5:c=cap1
  p.stdin.write(overlay(raw,o,c))
 finish(p)

def assemble(o,results):
 head=o.work/'head.mp4';r=results[0]
 bridge(o,head,o.work/r['name'],0,r['titles'][0])
 paths=[head]
 for j,r in enumerate(results):
  dr=o.work/r['name'];paths.append(dr/'body.mp4')
  out=o.work/f'join-{j:02d}.mp4'
  s=results[j+1] if j+1<len(results) else None
  bridge(o,out,dr,r['frames']-o.overlap,r['titles'][1],*( (o.work/s['name'],0,s['titles'][0]) if s else () ))
  paths.append(out)
 join=o.work/'join.ffconcat';join.write_text('ffconcat version 1.0\n'+''.join(f'file {p.relative_to(o.work).as_posix()}\n' for p in paths))
 framecount=sum(a['frames'] for a in results)-(len(results)-1)*o.overlap
 tmp=o.output.with_suffix('.partial.mp4')
 audio=o.work/'original-score.m4a'
 sp.run([os.sys.executable,str(Path(__file__).with_name('ambient-score.py')),str(framecount/o.fps),str(audio)],check=True)
 chapters=o.work/'chapters.ffmeta'
 offset=0; lines=[';FFMETADATA1','title=Hẹn nhau ở Sài Gòn – Hành trình 3D']
 for j,r in enumerate(results):
  n=r['frames']-o.overlap+(o.overlap if j==len(results)-1 else 0)
  title=r['title'].replace('\\','\\\\').replace('=','\\=').replace('#','\\#').replace(';','\\;')
  lines+=['[CHAPTER]',f'TIMEBASE=1/{o.fps}',f'START={offset}',f'END={offset+n}',f'title={title}']
  offset+=n
 chapters.write_text('\n'.join(lines)+'\n')
 cmd=['ffmpeg','-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',str(join),'-i',str(audio),'-i',str(chapters),
  '-map','0:v','-map','1:a','-map_metadata','2','-map_chapters','2','-c','copy','-movflags','+faststart',str(tmp)]
 sp.run(cmd,check=True);tmp.rename(o.output)
 fpsdata=json.loads(sp.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=nb_frames,codec_name,width,height,r_frame_rate,duration','-of','json',str(o.output)]))['streams'][0]
 assert int(fpsdata['nb_frames'])==framecount,(fpsdata,framecount)
 report={'chapters':results, 'file':o.output.name,'bytes':o.output.stat().st_size,'video':fpsdata,'map_cards':0,'chapter_joins':len(results)-1,'chapter_overlap_seconds':o.overlap/o.fps,
  'notes':'Continuous camera per surveyed module, overlapping moving pictures at disconnected modules or rooms; not a literal street-level one-take. No map, no black transitions or credits sections.'}
 o.output.with_suffix('.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
 print(json.dumps({k:v for k,v in report.items() if k!='chapters'},ensure_ascii=False),flush=True)

if __name__=='__main__':
 o=readargs()
 signature={'sha':hashlib.sha256(o.html.read_bytes()).hexdigest(),'render_version':hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),
 'width':o.width,'height':o.height,'fps':o.fps,'time_scale':o.scale_time,'only':o.only}
 mark=o.work/'configuration.json'
 if mark.exists() and json.loads(mark.read_text())!=signature:raise SystemExit('Input changed: choose a new --work cache directory')
 mark.write_text(json.dumps(signature))
 with sync_playwright() as p:
  b,a,errors=browser(p,o);ids=a.evaluate('studio.titles()')
  choices=o.only.split(',') if o.only else ids
  args=[]
  for j,id in enumerate(choices):
   idx=ids.index(id)
   info=a.evaluate('async i=>{await studio.go(i);return studio.cinemaInfo()}',idx)
   assert info['id']==id and len(info['shots'])>=2
   args.append((o,j,idx,len(ids),id,info))
  b.close()
  if errors:raise RuntimeError(errors)
 with ProcessPoolExecutor(o.workers) as ex:results=list(ex.map(chunk,args))
 assemble(o,results)
