"""Optical flow diagnostics for continuous real-time render captures.
Run separately from game builds with opencv-python-headless, numpy.
A reversal may be legitimate motion (specular spray, droplets, etc.).
Inspect the frames too. Numbers are comparisons within the same shot.
"""
import argparse,cv2,json,numpy as np,re
from pathlib import Path
p=argparse.ArgumentParser()
p.add_argument('root',type=Path)
p.add_argument('pattern')
p.add_argument('--cut',type=float,default=36)
p.add_argument('--limit',type=int,default=0)
p.add_argument('--vortex',action='store_true')
p.add_argument('--skytrain',action='store_true')
args=p.parse_args()
cv2.setNumThreads(2)
files=sorted(args.root.glob(args.pattern),key=lambda x:[int(n) if n.isnumeric() else n for n in re.split(r'(\d+)',x.name)])
if args.limit:files=files[:args.limit]
assert len(files)>=3
read=lambda f:cv2.imread(str(f),cv2.IMREAD_GRAYSCALE)
h,w=read(files[0]).shape
y,x=np.indices((h,w),dtype=np.float32)
flow=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_FAST)
flow.setFinestScale(1)
def align(a,b):
    d=flow.calc(a,b,None)
    return cv2.remap(b,x+d[...,0],y+d[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
zones={'all':[0,0,1,1]}
if args.vortex:
    zones.update(weir=[.424,.035,.577,.193],middle=[.459,.213,.539,.621],mist=[.383,.673,.613,.898],side=[.048,.327,.318,.717])
if args.skytrain:
    zones.update(roof=[.00,.27,.99,.39],trees=[.05,.34,.31,.79],palms=[.71,.43,.963,.78],spray=[.444,.31,.60,.91],cab=[.032,.003,.97,.226])
out={k:[] for k in zones}
prev,now=read(files[0]),read(files[1])
for file in files[2:]:
    after=read(file)
    a=align(now,prev).astype(np.int16)
    b=align(now,after).astype(np.int16)
    d1,d2=now-a,now-b
    diff=np.abs(d1)
    flip=((d1>args.cut)&(d2>args.cut))|((d1< -args.cut)&(d2< -args.cut))
    detail=np.abs(cv2.Laplacian(now,cv2.CV_16S))
    for name,(x0,y0,x1,y1) in zones.items():
        roi=np.s_[int(y0*h):int(y1*h),int(x0*w):int(x1*w)]
        out[name].append([diff[roi].mean(),flip[roi].mean()*100,detail[roi].mean()])
    prev,now=now,after
summary={}
print('Region        Δ aligned   flip %   peak %   detail   peak frame')
for name,series in out.items():
    z=np.array(series)
    err,spike,detail=z.mean(axis=0)
    peak=z[:,1].argmax()
    print(f'{name:<12s} {err:8.3f} {spike:8.3f} {z[peak,1]:8.3f} {detail:8.3f}   {files[peak+1].name}')
    summary[name]=dict(error=err,spike=spike,peak=z[peak,1],detail=detail,frame=files[peak+1].name)
(args.root/(files[0].stem.split('-f')[0]+'-motion.json')).write_text(json.dumps(dict(n=len(files),size=[w,h],cut=args.cut,summary=summary,frames=out),indent=2))
