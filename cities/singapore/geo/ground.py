from read_sg import *
from scipy.ndimage import gaussian_filter,map_coordinates,distance_transform_edt
from PIL import Image,ImageDraw
# Grid pitch 8m. 1 texel gives the surface class, a second the ground level.
W=7680; H=5120; X=-37888;Z=-24576
coast=[];areas={i:[] for i in range(8)};streams=[]
for k,t,b in vectors():
 n=t.get('natural');u=t.get('landuse');l=t.get('leisure')
 if k=='W' and n=='coastline':coast.append(b)
 if k=='W' and t.get('waterway') in ('river','canal') and not t.get('tunnel'):streams.append(b)
 if k!='A':continue
 if n in ('water','bay') or t.get('water') or u in ('reservoir','basin'):areas[0].append(b)
 elif n in ('wood','scrub','wetland') or u=='forest' or l=='nature_reserve':areas[4].append(b)
 elif l in ('garden','park','playground','recreation_ground','golf_course','pitch') or u in ('grass','meadow','orchard','recreation_ground') or n=='grassland':areas[3].append(b)
 elif n in ('sand','beach'):areas[5].append(b)
 elif u in ('industrial','construction','brownfield','quarry','railway') or t.get('aeroway') in ('aerodrome','apron'):areas[2].append(b)
 elif u in ('residential','commercial','retail') or t.get('amenity') in ('parking','school','university'):areas[6].append(b)
print('land covers',{c:len(z) for c,z in areas.items()},flush=True)
def rings(g):
 a=np.asarray(g.coords)
 return list(map(tuple,((a-[X,Z])/8).round().astype(int).tolist()))
def raster(geo,i):
 for g in geo:
  for f in g.geoms:
   if f.area<30:continue
   draw.polygon(rings(f.exterior),fill=i)
   for h in f.interiors:draw.polygon(rings(h),fill=1)
im=Image.new('L',(W,H));draw=ImageDraw.Draw(im)
p=shapely.polygonize(project(coast))
for g in p.geoms:
 if g.area>15:draw.polygon(rings(g.exterior),fill=1)
# Two open coasts stop at the PBF clipping boundary north of Singapore.
# Mask in the neighbouring land behind the strait, retaining our own islands.
import gzip
coastfile=pathlib.Path('cities/singapore/geo/johor.wkb.gz')
if coastfile.exists():
 shore=shapely.from_wkb(gzip.decompress(coastfile.read_bytes()))
 for f in shapely.get_parts(shore):
  draw.polygon(rings(f.exterior),fill=1)
  for h in f.interiors:draw.polygon(rings(h),fill=0)
base=np.array(im)>0
for i in [6,2,3,4,5,0]:raster(project(areas[i]),i)
for l in project(streams):draw.line(rings(l),fill=0,width=1)
classes=np.array(im);classes[~base]=0
del im
# Satellite DEM is a surface model. Remove high frequency noise over dense blocks.
s=np.load(D/'dem.npz')
lon=np.arange(X,X+W*8,8)/111290+103.882
lat=1.275-np.arange(Z,Z+H*8,8)/110575
u=((lon/360+.5)*4096-s['x0'])*256-.5
v=((.5-np.arcsinh(np.tan(np.radians(lat)))/(2*np.pi))*4096-s['y0'])*256-.5
dem=gaussian_filter(np.clip(s['data'],0,165),2.25)
e=np.zeros((H,W),dtype=np.uint8)
for i in range(0,H,128):
 y,x=np.meshgrid(v[i:i+128],u,indexing='ij')
 h=map_coordinates(dem,[y,x],order=1,mode='nearest')
 # Most of the CBD and airport are flat reclaimed land.
 cx=((103.854/360+.5)*4096-s['x0'])*256-.5
 cy=((.5-np.arcsinh(np.tan(np.radians(1.285)))/(2*np.pi))*4096-s['y0'])*256-.5
 damper=np.clip((np.hypot(x-cx,y-cy)*38.2-1900)/1400,0,1)
 h=np.maximum(2.3,h-5)*damper+2.3*(1-damper)
 e[i:i+128]=np.clip((h*1.5).round(),3,255).astype(np.uint8)
# Prevent high banks along the coastline. Preserve graded banks along inland water.
for i in range(0,H,320):
 sl=slice(max(0,i-48),min(H,i+368));j=i-sl.start
 dist=distance_transform_edt(base[sl])[j:j+320]
 bank=distance_transform_edt(classes[sl]>0)[j:j+320]
 drop=np.minimum(2+dist*1.5+dist**2*.08,2+1.5*bank+.55*bank**2)
 e[i:i+320]=np.minimum(e[i:i+320],np.where(bank>0,np.clip(drop,0,255),0)).astype(np.uint8)
def pos(lon,lat):
 x=round(((lon-103.882)*111290-X)/8);z=round(((1.275-lat)*110575-Z)/8);return (x,z,classes[z,x],e[z,x])
print('km2 dry',np.count_nonzero(classes)*.000064,'SG',pos(103.882,1.275),'Hill',pos(103.776,1.3546),'CBD',pos(103.854,1.284))
def save(fn,img):Image.fromarray(img).save(str(D/f'{fn}.png'))
save('class',classes);save('height',e)
pal=np.array([[24,64,79],[151,172,134],[142,143,135],[87,137,80],[41,88,70],[213,194,154],[171,171,156]],dtype=np.uint8)
Image.fromarray(pal[classes]).resize((1440,960)).save(D/'preview.png')
