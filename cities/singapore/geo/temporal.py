"""Open Buildings 2.5D / June 2023, via the public Cloud Optimized GeoTIFF
release. Cache the presence and height bands at their effective 4 m scale.
Sources https://sites.research.google/gr/open-buildings/temporal/
        https://developers.google.com/earth-engine/datasets/catalog/GOOGLE_Research_open-buildings-temporal_v1
ODbL 1.0. Includes modified Copernicus Sentinel-2 data, 2023.
"""
from pathlib import Path
import sys,json,struct,subprocess,tempfile,concurrent.futures
from math import ceil
import numpy as np
import pyproj,rasterio
D=Path('test/output/geo')
FOLDER=D/'temporal'
FOLDER.mkdir(exist_ok=True)
BUCKET='https://storage.googleapis.com/open-buildings-temporal-data/v1'
PROJ=pyproj.Transformer.from_crs(4326,32648,always_xy=True)
def fetch(url,a=None,b=None):
 args=['curl','--retry','3','--retry-delay','2','--max-time','90','-fsSL']
 if a!=None:args+=['--range',f'{a}-{b-1}']
 raw=subprocess.check_output([*args,url])
 if a!=None and len(raw)!=b-a:raise OSError(('short read',a,b,len(raw)))
 return raw
def sources():
 manifest=D/'sg-manifest.json'
 if not manifest.exists():manifest.write_bytes(fetch(BUCKET+'/manifests/31_EPSG_32648_2023_06_30.json'))
 a=json.loads(manifest.read_bytes())
 prefix=a['uriPrefix'].replace("gs://","https://storage.googleapis.com/")
 lo,bt=PROJ.transform(103.585,1.192);hi,tp=PROJ.transform(104.095,1.484)
 center=PROJ.transform(103.851,1.290)
 tiles=[]
 for t in a['tilesets'][0]['sources']:
  u=t['affineTransform']['translateX'];v=t['affineTransform']['translateY']
  w=t['dimensions']['width']*.5;h=t['dimensions']['height']*.5
  if u+w<lo or u>hi or v<bt or v-h>tp:continue
  tiles.append((u,v,prefix+t['uris'][0]))
 return sorted(tiles,key=lambda t:(t[0]+6250-center[0])**2+(t[1]-6250-center[1])**2)
def offsets(buf):
 assert buf[:4]==b'II*\x00'
 i=struct.unpack_from('<I',buf,4)[0];overview=-1
 while i>0:
  fields={}
  k=struct.unpack_from('<H',buf,i)[0]
  for j in range(k):
   tag,t,n,a=struct.unpack_from('<HHII',buf,i+2+j*12)
   if tag in (324,325):fields[tag]=struct.unpack_from('<'+'I'*n,buf,a)
   else:fields[tag]=a
  if overview==-1:width=fields[256]
  if fields[256]==ceil(width/8):
   n=len(fields[324])//3
   start=fields[324][n];stop=max(o+b for o,b in zip(fields[324][n:],fields[325][n:]))
   return overview,start,stop,fields[256]
  i=struct.unpack_from('<I',buf,i+2+k*12)[0]
  overview+=1
 raise ValueError('No 4m overview')
def cache(tile):
 u,v,url=tile
 target=FOLDER/(Path(url).stem+'.npz')
 if target.exists():return
 header=fetch(url,0,131072)
 level,a,b,n=offsets(header)
 if b-a>112*1024*1024:raise ValueError('Unexpected overview size')
 with tempfile.TemporaryDirectory(dir=D) as folder:
  tif=Path(folder)/'range.tif'
  with tif.open('wb') as f:
   f.write(header)
   for i in range(a,b,4*1024*1024):
    f.seek(i);f.write(fetch(url,i,min(i+4*1024*1024,b)))
  with rasterio.open(tif,overview_level=level) as src:
   height,presence=src.read([2,3])
   assert height.shape[1]==n and abs(src.transform.a-4)<.002
   assert np.isclose(src.transform.c,u,atol=.01) and np.isclose(src.transform.f,v,atol=.01)
   mask=np.isfinite(presence)&(presence>.067)&np.isfinite(height)&(height>1)
   h=np.where(mask,np.clip((height*10).round(),0,4000),0).astype('uint16')
   conf=np.where(mask,np.clip((presence*255).round(),0,255),0).astype('uint8')
   print(target.stem,u,v,'KiB',(b-a)//1024,'pixels',mask.sum(),'max',h.max()/10,'strong',(conf>170).sum(),flush=True)
   np.savez_compressed(Path(folder)/'cached.npz',u=u,v=v,height=h,confidence=conf,source=url)
  (Path(folder)/'cached.npz').replace(target)
if __name__=='__main__':
 t=sources()
 print(len(t),'tiles',flush=True)
 if 'pilot' in sys.argv:
  cache(t[0])
 else:
  with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:list(ex.map(cache,t))

