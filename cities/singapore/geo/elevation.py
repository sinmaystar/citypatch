import math, subprocess,pathlib,concurrent.futures
from PIL import Image
import numpy as np
D=pathlib.Path('test/output/geo')
def xy(lon,lat):
 return (lon/360+.5)*4096,(.5-math.asinh(math.tan(math.radians(lat)))/(2*math.pi))*4096
x0,y0=map(int,xy(103.55,1.51))
x1,y1=map(int,xy(104.13,1.13))
def grab(pos):
 x,y=pos
 file=D/f'terrain{x}-{y}.png'
 if not file.exists():
  subprocess.run(['curl','--retry','2','--max-time','20','-fsSL',f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/{x}/{y}.png','-o',str(file)],check=True)
 im=np.array(Image.open(file),dtype=np.float32)
 return im[:,:,0]*256+im[:,:,1]+im[:,:,2]/256-32768
with concurrent.futures.ThreadPoolExecutor(6) as pool:
 dem=np.block([list(pool.map(grab,[(x,y) for x in range(x0,x1+1)])) for y in range(y0,y1+1)])
print(x0,y0,x1,y1,dem.shape,dem.min(),dem.max())
np.savez(D/'dem.npz',data=dem,x0=x0,y0=y0)
