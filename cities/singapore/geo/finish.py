"""Separate offshore depth from land elevation. Generate the overview map
from the same line directions and widths used by driving and pathfinding."""
from read_sg import *
from scipy.ndimage import distance_transform_edt, gaussian_filter
from PIL import Image,ImageDraw
import struct
land=np.asarray(Image.open(D/'class.png'));h=np.array(Image.open(D/'height.png'))
H,W=land.shape
for i in range(0,H,320):
 sl=slice(max(0,i-42),min(H,i+362));j=i-sl.start
 shore=distance_transform_edt(land[sl]==0)[j:j+320]
 water=shore>0
 h[i:i+320][water]=np.minimum(172,shore[water]*10+2).astype('uint8')
# Fill the reservoir edges with gentler slopes. Avoid terrain noise from
# planes and terminals in the digital surface model at Changi.
z,x=np.ogrid[:H,:W]
east=np.clip((x*8-37888-9200)/2200,0,1)*np.clip((11600-np.abs(z*8-24576+8000)*2)/3800,0,1)
h=np.where(land!=0,(h*(1-east)+np.minimum(6,h)*east).round(),h).astype('uint8')
from henderson import refine
refine(h)
Image.fromarray(h).save(D/'depth.png')
# Satellite-scale colour relief. Each road remains a separate physical mesh
# in the playable foreground. This mask is only for distant surfaces.
strips=[[] for k in range(H//512)]
roofs=[]
foot=Image.new('L',(W,H));footdraw=ImageDraw.Draw(foot)
features=Counter();a=(D/'vector.bin').read_bytes();n=struct.unpack_from('<I',a)[0];pos=8
for i in range(n):
 t,flags,wh,bot,name,k,x,z=struct.unpack_from('<BBHHHHii',a,pos);pos+=18
 features[t]+=1
 step=4*(k-1)
 if not (t>=16 and (flags&2 or t==20 or t==19)):
  pts=[((x+303104+32)/64,(z+196608+32)/64)]
  for dx,dz in struct.iter_unpack('<hh',a[pos:pos+step]):
   x+=dx;z+=dz;pts.append(((x+303104+32)/64,(z+196608+32)/64))
  if t<16:
   if t!=5:roofs.append((min(255,wh//4),pts))
  else:
   # Four times the DEM density before filtering. A motorway and a narrow
   # residential lane must retain different widths when seen from the air.
   ya=min(v for u,v in pts);yb=max(v for u,v in pts)
   for j in range(max(0,int((ya-6)//512)),min(len(strips),int((yb+6)//512)+1)):
    strips[j].append((wh,pts))
 pos+=step
print(features,flush=True)
for h,pts in sorted(roofs,key=lambda a:a[0]):footdraw.polygon(pts,fill=h)
mask=np.zeros_like(land)
for j,batch in enumerate(strips):
 road=Image.new('L',(W*4,512*4));draw=ImageDraw.Draw(road)
 for wh,pts in batch:
  draw.line([(round(x*4),round((z-j*512)*4)) for x,z in pts],fill=249,width=max(1,round(wh/20)),joint='curve')
 mask[j*512:(j+1)*512]=np.asarray(road.resize((W,512),Image.Resampling.BOX))
mat=land.copy()
mat[(mask>55)&(land!=0)]=8;mat[(mask>206)&(land!=0)]=9
Image.fromarray(np.where(land!=0,mask,0).astype('uint8')).save(D/'aerial.png')
# A plan-view relief map for the map screen.
pal=np.array([[19,51,70],[75,104,97],[80,91,98],[62,120,86],[40,93,75],[161,147,114],[85,102,108],[0,0,0],[126,150,155],[195,185,151]],dtype=np.uint8)
rgb=pal[mat]
def small(data):return Image.fromarray(data).resize((2880,1920),Image.Resampling.LANCZOS)
small(rgb).save('cities/singapore/geo/atlas.jpg',quality=94,subsampling=0)
foot.save(D/'footprints.png')
print('surface area',np.count_nonzero(land)*64/1e6, 'extent',W,H)
