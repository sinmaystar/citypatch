"""Build a metre-indexed four-storey obstruction field. Channels encode
top height, sky visibility, overhanging roof and relative leaf density.
Runtime lighting samples the field along the actual changing sun direction.
This is geometry data rather than a baked colour map.
"""
import gzip,numpy as np
from scipy.ndimage import gaussian_filter,distance_transform_edt
from rasterio.features import rasterize
from affine import Affine
from shapely.geometry import Polygon,Point
def bake(target,site,scene):
 W,H=640,1280
 transform=Affine(.26,0,-4612,0,.26,-363)
 plate=np.zeros((H*2,W*2,4),np.uint8)
 def grid(parts):
  if len(parts)==0:return np.zeros((H,W),np.float32)
  return rasterize(sorted(parts,key=lambda p:p[1]),out_shape=(H,W),transform=transform,dtype='float32',all_touched=False)
 def byte(g):return np.clip(np.rint(g),0,255).astype(np.uint8)
 for idx,(level,y) in enumerate(site['levels']):
  uprights,covers,shade,leaf=[],[],[],[]
  for y0,y1,pts in site['walls']:
   if y1<y+.146 or y0>y+4.57:continue
   poly=Polygon(list(zip(pts[::2],pts[1::2])))
   if not poly.is_valid:poly=poly.buffer(0)
   if y0<y+.52:
    uprights.append((poly,min(7.9,y1-y)))
    if y1-y>.766:shade.append((poly,1.))
   else:covers.append((poly,1))
  for x,h,z,k,a,w,s,tint,r in site['beds']:
   if h>y+1.41 or h<y-.417:continue
   if k not in [0,1,3,14,16,22,30]:continue
   radius=w*[8.1,8.9,0,3.12][k] if k<4 else w*{14:7.01,16:5.124,22:1.235,30:3.294}[k]
   for j in range(11):
    dx=radius*np.cos(a+j*2.41)*(.183+.061*j)
    dz=radius*np.sin(a+j*2.41)*(.183+.061*j)
    leaf.append((Point(x+dx,z+dz).buffer(radius*.377),.41+abs(np.sin(a+j*1.61))*.59))
  for k,parts in scene.items():
   if k not in ['gardens'+str(level),'promenade']:continue
   for p in parts:
    if p[0]!='B':continue
    _,m,(x,Y,z),w,h,d,(a,b),r=p
    if Y<y+2 or Y>y+4.8 or w<3:continue
    poly=Polygon([(x+u*a-v*b,z+u*b+v*a) for u,v in [(-w*.5,d*.5),(w*.5,d*.5),(w*.5,-d*.5),(-w*.5,-d*.5)]])
    covers.append((poly,1 if d>.45 else .73))
  heights=grid(uprights)
  solid=grid(shade)
  ao=gaussian_filter(np.clip(heights*1.241,0,1),.89)*.521+gaussian_filter(solid,4.179)*.43+gaussian_filter(solid,14.333)*.392
  ao=np.clip(np.rint(ao*21),0,21)/21
  roofs=gaussian_filter(grid(covers),.664)
  crowns=gaussian_filter(grid(leaf),.796)
  g=plate[(idx//2)*H:(idx//2+1)*H,(idx%2)*W:(idx%2+1)*W]
  g[:,:,0]=byte(heights*32)
  g[:,:,1]=byte(ao*255)
  g[:,:,2]=byte(roofs*255)
  g[:,:,3]=byte(crowns*255)
 target.write_bytes(gzip.compress(plate.tobytes(),compresslevel=8,mtime=0))
 print('Projected field',target.stat().st_size,'bytes')
