"""Estimate missing massing from confident 4 m Open Buildings pixels.
Run from the project directory after temporal.py. Retain the tagged heights,
levels, and the data.gov.sg housing match as authoritative observations.
Never infer a missing height for a sub-volume or a canopy from the main roof.
"""
from read_sg import D, Counter
import numpy as np,struct,shapely,pyproj,sys,json
from PIL import Image,ImageDraw
from temporal import FOLDER,PROJ,sources
from pathlib import Path
def field():
 a=FOLDER/'sg-heights.npy';b=FOLDER/'sg-confidence.npy'
 if not a.exists() or not b.exists():
  elevation=np.zeros((10900,15625),'uint16')
  confidence=np.zeros(elevation.shape,'uint8')
  for _,_,url in sources():
   file=FOLDER/(Path(url).stem+'.npz')
   with np.load(file) as tmp:
    assert url==str(tmp['source'])
    x=(int(tmp['u'])-337920)//4;z=(166524-int(tmp['v']))//4
    h=tmp['height'];c=tmp['confidence']
    sl=np.s_[z:z+h.shape[0],x:x+h.shape[1]]
    m=c>confidence[sl]
    np.copyto(elevation[sl],h,where=m)
    np.copyto(confidence[sl],c,where=m)
  np.save(a,elevation);np.save(b,confidence)
 return np.load(a,mmap_mode='r'),np.load(b,mmap_mode='r')
def records(binary):
 n=struct.unpack_from('<I',binary)[0];p=8
 entries=[]
 for _ in range(n):
  typ,flags,wh,bot,id,k,x,z=struct.unpack_from('<BBHHHHii',binary,p)
  if typ<16 and not flags&3 and not bot and typ!=5 and k>=3:
   pts=np.empty((k,2),dtype='int32')
   pts[0,:]=(x,z);pts[1:,:]=np.frombuffer(binary,'<i2',count=2*k-2,offset=p+18).reshape(-1,2)
   pts=np.cumsum(pts,axis=0)*.125
   entries.append((p,typ,flags,wh,id,pts))
  p+=18+4*(k-1)
 return entries
def sample(binary):
 elevation,confidence=field()
 buildings=records(binary)
 pts=np.vstack([a[-1] for a in buildings])
 east,north=PROJ.transform(pts[:,0]/111290+103.882,1.275-pts[:,1]/110575)
 grid=np.column_stack([(east-337920)*.25,(166524-north)*.25])
 assert len(pts)==len(grid)
 start=0;out=[]
 for p,typ,flags,wh,id,pts in buildings:
  corners=grid[start:start+len(pts)];start+=len(pts)
  x,z=np.floor(corners.min(axis=0)).astype(int)
  u,v=np.ceil(corners.max(axis=0)).astype(int)
  if min(x,z)<0 or v>=elevation.shape[0] or u>=elevation.shape[1]:continue
  w=u-x;h=v-z
  if h*w==0 or w*h>200000:continue
  heights=elevation[z:v,x:u];conf=confidence[z:v,x:u]
  if np.max(conf)<120:continue
  # Fractional area at the lot boundaries, then an inner-region preference.
  m=Image.new('L',(w*4,h*4))
  ImageDraw.Draw(m).polygon(((corners-[x,z])*4).astype(np.int32).reshape(-1).tolist(),fill=255)
  fill=np.asarray(m.resize((w,h),Image.Resampling.BOX))
  ok=(fill>=84)&(conf>=107)&(heights>13)
  if ok.sum()<2:continue
  weights=conf[ok].astype(float)*fill[ok]
  total=weights.sum()
  certainty=total/(fill.sum()*255.)
  values=heights[ok]*.1
  order=values.argsort()
  pct=np.cumsum(weights[order]*weights[order]);pct=pct/pct[-1]
  q1,median,q3=values[order][pct.searchsorted([.24,.52,.78])]
  out.append((p,typ,flags,wh*.1,id,round(pts[:,0].mean(),2),round(pts[:,1].mean(),2),round(fill.sum()/255*16),len(values),round(certainty,3),round(q1,1),round(median,1),round(q3,1)))
 return np.asarray(out)
def predict(data):
 p,typ,flags,known,name,x,z,area,n,c,q1,q2,q3=data.T
 allow=(c>.33)&(n>=3)&(q2>=2.45)&(q2<99.9)&(q3-q1<np.maximum(5.5,q2*.7))
 # A median is resistant to a taller neighbour in an adjacent lot. The
 # upper quartile offsets the low values where a narrow roof borders trees.
 measured=q2*.67+.33*q3
 return measured,allow
def compare(data):
 p,typ,flags,known,name,x,z,area,n,c,q1,q2,q3=data.T
 measured,allow=predict(data)
 valid=((flags.astype(int)&4)!=0)&allow
 print('Sampled',len(data),'eligible',allow.sum(),'with reference',valid.sum())
 for a,b in [(0,4),(4,8),(8,12),(12,16),(16,24),(24,32),(32,45),(45,60),(60,80),(80,120),(120,400)]:
  m=valid&(known>=a)&(known<b)
  if m.sum():print(a,b,m.sum(),'predicted',np.percentile(measured[m],[10,50,90]).round(1),'MAE',round(np.abs(known[m]-measured[m]).mean(),2))
 print('Observations by predicted height')
 for a,b in [(0,5),(5,9),(9,14),(14,20),(20,30),(30,45),(45,62),(62,77),(77,100)]:
  m=valid&(measured>=a)&(measured<b)
  if m.sum():print(a,b,m.sum(),np.percentile(known[m],[10,50,90]).round(1))
if __name__=='__main__':
 p=FOLDER/'samples.npy'
 if not p.exists() or 'new' in sys.argv:np.save(p,sample((D/'vector.bin').read_bytes()))
 compare(np.load(p))


def calibrated(data):
 from sklearn.ensemble import HistGradientBoostingRegressor
 from threadpoolctl import threadpool_limits
 p,typ,flags,h,name,x,z,area,n,c,q1,q2,q3=data.T
 measured,ok=predict(data)
 tagged=(flags.astype(int)&4)!=0
 train=tagged&ok
 # Every fifth (512 m)^2 cell goes to evaluation. Adjacent flats in one
 # block must not leak from training into the comparison.
 split=(((x//512).astype(int)*271^(z//512).astype(int)*919)%5)==0
 badged=ok&tagged&split
 new=ok&~tagged
 cbd=np.hypot((x+3330)*1.1,z+1160)
 features=np.column_stack([measured,q3-q1,(q2-q1)/(q3-q1+.1),np.log(area+1),c,n/(area+1),cbd,typ==2,typ==3,typ==4,typ==6])
 estimates=np.zeros(len(data))
 def fit(mask,target):
  model=HistGradientBoostingRegressor(loss='absolute_error',max_iter=101,learning_rate=.09,max_leaf_nodes=19,min_samples_leaf=37,random_state=721,early_stopping=False,monotonic_cst=[1]+[0]*(features.shape[1]-1))
  model.fit(features[mask],h[mask])
  estimates[target]=model.predict(features[target])
 with threadpool_limits(limits=3):
  fit(train&~split,badged);fit(train,new)
 # Relative to replaying the baked no-height rule on the same test set.
 # Floor counts are proxies, not measured metres.
 rnd=(np.abs(x*1253+z*1177).astype(int)%12347)/12347.
 base=np.where(typ==1,np.where(area>70,3+3.1*np.floor(1+rnd*2),3.6),
   np.where(typ==2,np.where(area>310,(8+np.floor(rnd*9))*3.1,8.2),
   np.where(typ==3,11+np.floor(rnd*4)*3.2,np.where(typ==4,7+8*rnd,12))))
 def stats(mask):
  def err(guess):return round(float(np.mean(np.abs(guess[mask]-h[mask]))),2)
  return {'n':int(mask.sum()),'proceduralReplayMAE':err(base),'rawMAE':err(measured),'calibratedMAE':err(estimates)}
 metrics={'eligible':int(ok.sum()),'labelled':int(train.sum()),'inferred':int(new.sum()),'test':stats(badged),'testAbove100m':stats(badged&(h>100))}
 print(json.dumps(metrics,indent=2),flush=True)
 return estimates,new,metrics

def augment(binary,stats,values=None):
 data=sample(binary) if values is None else values
 estimates,select,metrics=calibrated(data)
 raw=bytearray(binary)
 for (p,t,flag,observed,name,x,z,area,*_),height in zip(data[select],estimates[select]):
  p=int(p)
  assert raw[p]==t and raw[p+1]==flag and abs(observed-int.from_bytes(raw[p+2:p+4],'little')*.1)<.001
  # Preserve typology. Attach evidence bit 8 to separate these predictions
  # from the OSM/Singapore directly tagged elevations (bit 4).
  if height>27 and t==1:raw[p]=3 if -4600<x<-2420 and -2920<z<0 else 2
  raw[p+1]|=8
  struct.pack_into('<H',raw,p+2,round(float(np.clip(height,2.8,159.4))*10))
 stats['openBuildingsInferred']=metrics['inferred']
 stats['typologyOnly']=stats['estimated']-metrics['inferred']
 Path('cities/singapore/geo/accuracy.json').write_text(json.dumps(metrics,indent=2)+'\n')
 return raw
if __name__=='__main__' and 'apply' in sys.argv:
 s=json.loads(Path('cities/singapore/geo/stats.json').read_text());p=D/'vector.bin'
 raw=p.read_bytes()
 if not (D/'unadjusted.bin').exists():(D/'unadjusted.bin').write_bytes(raw)
 result=augment((D/'unadjusted.bin').read_bytes(),s,np.load(FOLDER/'samples.npy'))
 p.write_bytes(result)
 Path('cities/singapore/geo/stats.json').write_text(json.dumps(s,indent=2)+'\n')
