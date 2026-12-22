"""Original algorithmic background score. Not recordings of the locations."""
import sys,math,subprocess as sp
import numpy as np
N=int(float(sys.argv[1])*24000)
R=24000
rng=np.random.default_rng(5151)
wav=np.zeros((N,2),dtype=np.float32)
patterns=[
 (50,57,60,65,69), (46,53,57,60,65), (53,60,64,67,69),
 (48,55,59,62,67), (45,52,55,60,64), (46,53,57,62,65),
 (50,57,60,64,69), (48,55,57,62,65)]
notes=[
 (2,3,4,2,1),(3,4,2,3,1),(1,2,4,3,2),(2,4,3,2,1),
 (4,3,2,1,2),(2,3,4,3,2),(1,3,4,2,1),(2,4,3,1,2)]
def strike(t,n,d,g,pan,long=False):
 q=int(t*R);L=min(N-q,int(d*R))
 if q<0 or L<=0:return
 s=np.arange(L,dtype=np.float32)/R
 hz=440*2**((n-69)/12); x=2*np.pi*hz*s
 if long:
  u=(np.sin(x)+.14*np.sin(2*x+.21*np.sin(1.6*s))+.09*np.sin(3*x+.1))*np.minimum(s/.57,1)*np.maximum(0,1-s/d)**1.1
 else:
  u=(np.sin(x)*np.exp(-s*1.75)+.28*np.sin(2.001*x)*np.exp(-s*4.3)+.075*np.sin(3.997*x)*np.exp(-s*9.4))*np.minimum(s/.017,1)*np.minimum((d-s)/.13,1)
 wav[q:q+L,0]+=g*u*np.sqrt(.5*(1-pan));wav[q:q+L,1]+=g*u*np.sqrt(.5*(1+pan))
bar=4.65
for i in range(math.ceil(N/R/bar)):
 st=i*bar
 k=(i+(i//48)*2)%len(patterns);ch=patterns[k]
 amp=.69+.28*np.sin(i*.075)**2
 if i%4==0:amp*=.83
 strike(st+.05,ch[0]-12,7.8,.049*amp,-.03,True)
 for j,n in enumerate(ch[1:4]):strike(st+.21+j*.12,n,5.8,.014*amp,(-1)**j*.35,True)
 phrase=notes[(i+i//24)%8]
 for j,v in enumerate((.42,1.18,2.05,2.90,3.96)):
  if (i+j)%7==5 or (j==4 and i%3==1):continue
  octv=12 if i%11==5 and j<=2 else 0
  pos=st+v+float(rng.uniform(-.035,.035))
  gain=(.078 if j==0 else .046)*amp*float(rng.uniform(.78,1.1));pan=(-1)**(i+j)*.28
  strike(pos,ch[phrase[j]]+octv,2.5,gain,pan)
  strike(pos+.28,ch[phrase[j]]+octv,2.1,gain*.17,-pan)
  strike(pos+.56,ch[phrase[j]]+octv,1.7,gain*.075,pan)
edge=int(R*min(3.5,N/R/3));wav[:edge]*=np.linspace(0,1,edge,dtype=np.float32)[:,None]**.8
wav[-edge:]*=np.linspace(1,0,edge,dtype=np.float32)[:,None]**1.4
sp.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(R),'-ac','2','-i','pipe:0','-af','volume=12dB','-c:a','aac','-b:a','80k',sys.argv[2]],input=wav.tobytes(),check=True)
