"""Check MP4 coverage and sample every chapter for nonblank scenic video."""
import sys, subprocess, json
from pathlib import Path
from statistics import median
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageStat, ImageFont
import io
p=Path(sys.argv[1]).resolve()
report=json.loads(p.with_suffix('.json').read_text())
m=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_chapters','-of','json',str(p)]))
chap=m['chapters']
streams={x['codec_type']:x for x in m['streams']}
v=streams['video'];a=streams['audio']
assert len(chap)==len(report['chapters'])==41
assert a['codec_name']=='aac' and v['codec_name']=='h264'
assert abs(float(v['duration'])-float(a['duration']))<.06
assert int(v['nb_frames'])==int(report['video']['nb_frames'])
assert [z['tags']['title'] for z in chap]==[r['title'] for r in report['chapters']]
def frame(t):
 r=subprocess.check_output(['ffmpeg','-nostdin','-v','error','-ss',str(t),'-threads','1','-i',str(p),'-vf','scale=220:124','-frames:v','1','-threads','1','-c:v','mjpeg','-f','image2pipe','pipe:1'])
 return Image.open(io.BytesIO(r)).convert('RGB')
def check(c):
 b,e=float(c['start_time']),float(c['end_time'])
 times=[b+(e-b)*u for u in [.22,.53,.81]]
 data=[frame(t) for t in times]
 stat=[ImageStat.Stat(im.crop((0,0,220,100)).convert('L')) for im in data]
 assert all(s.mean[0]>7 and s.stddev[0]>9 for s in stat),(c,[s.mean[0] for s in stat])
 assert len(set(q.tobytes() for q in data))>1,c
 return data[1],round(median(s.mean[0] for s in stat),2)
with ThreadPoolExecutor(max_workers=5) as x:samples=list(x.map(check,chap))
w,h=1100,9*147
sheet=Image.new('RGB',(w,h),'#112632');d=ImageDraw.Draw(sheet);font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11)
for i,(im,s) in enumerate(samples):
 x=i%5*220;y=i//5*147;sheet.paste(im,(x,y));d.text((x+5,y+126),f'{i+1:02d} {chap[i]["tags"]["title"][:26]}',font=font,fill='#eef4ec')
sheet.save(p.with_name('phim-doi-chieu-41.jpg'),quality=89)
print(json.dumps({'duration':float(v['duration']),'chapters':len(chap),'sample_frames':len(samples)*3,'audio':'AAC','min_median_luma':min(x[1] for x in samples)},ensure_ascii=False))
