"""Changi landside control tower, commercial aircraft and apron kits.
The Blender and game roots use the Jewel survey frame, with Y up.
"""
from workshop import *
import numpy as np
from math import asin,acos
site=json.loads((folder/'airside-map.json').read_text())
heights=np.load(folder/'airside-dem.npz')
terrain=heights['values'].astype('float64')/1.5
cx,cz=heights['base']
X,Z,angle=map(site.get,['X','Z','yaw'])
c,s=cos(angle),sin(angle)
def ground(x,z):
    u=(X+c*x-s*z-cx)*.125;v=(Z+s*x+c*z-cz)*.125
    a=floor(u);b=floor(v);dx=u-a;dz=v-b
    if a<0 or b<0 or a>=terrain.shape[1]-1 or b>=terrain.shape[0]-1:return 3.33
    if dx+dz<=1:return terrain[b,a]*(1-dx-dz)+terrain[b,a+1]*dx+terrain[b+1,a]*dz
    return terrain[b+1,a+1]*(dx+dz-1)+terrain[b,a+1]*(1-dz)+terrain[b+1,a]*(1-dx)
def join(p,q):
    a,b=p;x,z=q
    return hypot(x-a,z-b),pivot(a,0,b,atan2(z-b,x-a))
def pathBox(p,x,z,w,d,lo,hi):
    rows=[p(x+i*w*.5,0,z+j*d*.5) for i,j in [(-1,-1),(-1,1),(1,1),(1,-1)]]
    volume([q[::2] for q in rows],lo,hi)
def volume(ring,y,h):
    barriers.append([round(float(y),3),round(float(h),3),[[round(float(a),3),round(float(b),3)] for a,b in ring]])
def ellipse(p,w,d,n=28):return [p(w*cos(j*tau/n),0,d*sin(j*tau/n))[::2] for j in range(n)]
def letteringAt(text,x,y,z,a,w,h,style='way'):
    lettering.append([text,[round(float(x),4),round(float(y),4),round(float(z),4)],round(a,6),w,h,style])
def signal(kit,col,p,r=.091,h=.111):
    x,y,z=p
    kit.rod(col,(x,y,z),(x,y+h,z),r,r*.783,6,True)
def pipe(kit,col,pairs,r=.039,sides=4):
    for p,q in zip(pairs[:-1],pairs[1:]):kit.rod(col,p,q,r,r,sides)
def sill(kit,col,x,z,r,b,t,n=22,u=None):
    kit.rod(col,(x,b,z),(x,t,z),r,r if u is None else u,n,True)

# Surface IDs travel with the Blender mesh, so windows, composite
# aircraft skins and concrete respond differently to lighting and rain.
linen=surface('Trowelled curtain concrete',0xD2C9B6,31,.65,.082)
precast=surface('Cyclone wall',0xA29B8C,31,.573,.053)
white=surface('Porcelain white',0xDEDFD9,31,.411,.125)
bright=surface('Chrome rail',0xB9BDBA,32,.251,.722)
nickel=surface('Galvanised steel',0x8D9598,32,.346,.562)
dark=surface('Graphite fascia',0x333C44,32,.429,.367)
seal=surface('Drain inspection gap',0x2A2D2D,33,.556,.08)
copper=surface('Copper anodised trim',0xAB805A,32,.364,.541)
ash=surface('Fluted screen',0x817663,31,.526,.131)
teal=surface('Sloped tower glazing',0x194A59,34,.14,.583)
azure=surface('Underside glazing',0x284958,34,.165,.523)
pool=surface('Lift shaft insulated unit',0x265C6B,34,.233,.423)
cool=surface('Reflective tinted panels',0x648082,34,.184,.492)
deck=surface('Textured bridge decking',0xA49B88,37,.743,.043)
strip=surface('Armoured lamps',0xF8DCA6,35,.32,.16)
ice=surface('Cool profile lamps',0xB5D8F8,35,.288,.184)
warn=surface('Obstruction red',0xFF342F,36,.148,.373)
orange=surface('Orange safety paint',0xDB612E,31,.615,.047)
turquoise=surface('Taxi glass blue',0x345FB7,35,.344,.167)
emerald=surface('Cyan guidance glow',0x31C591,35,.344,.196)
tread=surface('Chloroprene tyres',0x242729,33,.793,.086)
carbon=surface('Carbon underside',0x12171B,33,.496,.042)
enamel=surface('Metallic frost',0xF2F1E9,40,.241,.294)
pearl=surface('White composite',0xD9DBD9,40,.31,.208)
titanium=surface('Pure titanium',0x9BA6AA,32,.252,.634)
aluminium=surface('Silver composite',0xBCC4C3,40,.318,.276)
livery=surface('Southern blue livery',0x105774,41,.294,.261)
flash=surface('Aircraft gold detail',0xC9A15A,42,.271,.352)
windshield=surface('Laminated windshield',0x162635,43,.118,.656)
cabin=surface('Cabin pane',0x172430,44,.157,.338)
lampRed=surface('Wingtip port',0xF63722,35,.295,.15)
lampGreen=surface('Wingtip starboard',0x4BE99F,35,.295,.15)
asphalt=surface('Runway wearing course',0x676865,38,.758,.076)
concrete=surface('Apron concrete',0xA59F92,37,.746,.062)
taxi=surface('Taxiway asphalt',0x767572,38,.729,.077)
stripe=surface('Reflective yellow',0xE8B13B,39,.531,.103)
checker=surface('Ground marking white',0xE6E1CC,39,.584,.087)
brick=surface('Restricted stripe',0xAA4A38,39,.66,.081)

