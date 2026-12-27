"""ESA WorldCover V200 / modified Copernicus Sentinel data (2021).
Use the annual median surface reflectance to extract a coarse vegetation
fraction and an illumination-neutral built-surface palette. Discard the
source pixel colours. The level still uses the full extruded footprint,
parking, road, pavement and tree geometry at street level.
https://esa-worldcover.org/en/data-access  CC BY 4.0.
"""
import json,struct,gzip,zlib,subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from math import floor,ceil
import numpy as np
from PIL import Image
D=Path('test/output/geo')
BASE='https://esa-worldcover-s2.s3.eu-central-1.amazonaws.com/rgbnir/2021/N01/ESA_WorldCover_10m_2021_v200_N01E'
def request(url,a,b):
 data=subprocess.check_output(['curl','--retry','3','--retry-delay','2','--max-time','120','-fsSL','--range',f'{a}-{b-1}',url])
 if len(data)!=b-a:raise IOError('Incomplete range response')
 return data
def download(tiles=None):
 jobs=[]
 for lon in [103,104]:
  url=BASE+str(lon)+'_S2RGBNIR.tif'
  buf=request(url,0,65536)
  assert buf[:4]==b'II*\x00'
  i=struct.unpack_from('<I',buf,4)[0];fields={}
  for j in range(struct.unpack_from('<H',buf,i)[0]):
   tag,t,n,a=struct.unpack_from('<HHII',buf,i+2+j*12)
   fields[tag]=struct.unpack_from('<'+'I'*n,buf,a) if tag in (324,325) else a
  assert (fields[256],fields[322],fields[284],fields[317])==(12000,1024,1,2)
  # Coverage of SG land including western reclamation and Pedra Branca's
  # neighbours up to the edge of the playable atlas.
  columns,rows=tiles[lon] if tiles else ((range(6,12) if lon==103 else range(2)),range(5,11))
  for i in columns:
   for j in rows:
    path=D/f's2-{lon}-{i}-{j}.z'
    if path.exists():continue
    n=i+j*12
    jobs.append((path,url,fields[324][n],fields[325][n]))
 def fetch(job):
  path,url,a,size=job
  z=request(url,a,a+size)
  assert len(zlib.decompress(z))==1024*1024*8
  path.write_bytes(z)
  print(path.name,size,flush=True)
 with ThreadPoolExecutor(max_workers=5) as ex:list(ex.map(fetch,jobs))
def sample():
 W,H=7680,5120
 x=np.arange(W)*8-37888;z=np.arange(H)*8-24576
 u=(103.882+x/111290-103)*12000
 v=(2-1.275+z/110575)*12000
 cover=np.asarray(Image.open(D/'class.png'))
 # Two adjacent products share a longitude boundary but have independent
 # internal tile indices. The colour encoding is a local material class,
 # separate from the OSM biome, roads and current water mask.
 data=np.zeros((H,W),dtype='uint8')
 for lon in [103,104]:
  for i in (range(6,12) if lon==103 else range(2)):
   for j in range(5,11):
    base=(lon-103)*12000
    I=np.nonzero((u>=base+1024*i)&(u<min(base+12000,base+1024*(i+1))))[0]
    J=np.nonzero((v>=1024*j)&(v<1024*(j+1)))[0]
    if not len(I) or not len(J):continue
    block=np.frombuffer(zlib.decompress((D/f's2-{lon}-{i}-{j}.z').read_bytes()),dtype='<u2').reshape(1024,1024,4)
    rgb=np.cumsum(block,axis=1,dtype=np.uint16)
    x=(u[I].astype(int)-base-i*1024)
    y=(v[J].astype(int)-j*1024)
    r,g,b,ir=np.moveaxis(rgb[np.ix_(y,x)].astype(np.float32),2,0)
    ndvi=(ir-r)/(ir+r+1)
    brightness=(r*.38+g*.48+b*.14)/10000
    # NDVI bins and roof brightness. These are used only as material
    # properties. Do not include any natural-image mosaic in the build.
    veg=np.round(np.clip((ndvi-.076)/.701,0,1)*15).astype('uint8')
    albedo=np.round(np.clip((brightness-.026)/.168,0,1)*15).astype('uint8')
    mat=(veg<<4)|albedo
    mat[(ir<104)|(brightness>.43)]=0
    data[np.ix_(J,I)]=mat
 data[cover==0]=0
 print('land cells',int((cover!=0).sum()),'with measurement',int((data>0).sum()),flush=True)
 with (D/'material.tmp').open('wb') as f:
  with gzip.GzipFile(fileobj=f,filename='',mode='wb',mtime=0,compresslevel=6) as z:z.write(data.tobytes())
 (D/'material.tmp').replace('cities/singapore/geo/material.gz')
if __name__=='__main__':download();sample()

