"""Reconstruct the linked blocks and traversable terraces from the OSM survey.
Render input is exported to Blender, which owns triangulation, joinery and
all of the linked residential bay objects. All dimensions here are metres.
See design/SG-PINNACLE.md. Python 3 with shapely 2.
"""
from pathlib import Path
from math import sin,cos,atan2,hypot,pi,sqrt,ceil,floor
from random import Random
import json
from shapely.geometry import Point,Polygon,LineString,box
from shapely.ops import unary_union
from shapely import get_parts
HERE=Path(__file__).resolve().parent
TEMP=Path('test/output/sg-street/pinnacle')
survey=json.loads((TEMP/'osm.json').read_text())
B={b['i']:b for b in survey['b']}
W={w['i']:w for w in survey['w']}
def coords(f):
 return list(zip(f['pts'][::2],f['pts'][1::2]))
def shape(idx):return Polygon(coords(B[idx]))
def dist(a,b):return hypot(a[0]-b[0],a[1]-b[1])
def norm(a):
 m=hypot(*a)
 return (a[0]/m,a[1]/m)
def sub(a,b):return a[0]-b[0],a[1]-b[1]
def pairs(items):return zip(items,items[1:])
def ring(poly):return list(poly.exterior.coords)[:-1]
def strip(a,b,w,extend=0):
 dx,dz=norm(sub(b,a))
 return [(x+sx*dx-u*dz,z+sx*dz+u*dx) for (x,z),sx,u in [
     (a,-extend,w*.5),(b,extend,w*.5),(b,extend,-w*.5),(a,-extend,-w*.5)]]
def flatten(points):return [i for p in points for i in p]
def compact(a):
 if isinstance(a,dict):return {k:compact(v) for k,v in a.items()}
 if isinstance(a,(tuple,list)):return [compact(v) for v in a]
 if isinstance(a,float):return round(a,4)
 return a
def rounded(points,r=.235):
 return Polygon(points).buffer(-r,join_style=2).buffer(r,quad_segs=3)
def xyz(p,y):return p[0],y,p[1]
def line(a,b,t=.5):return a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])
seed=Random(774190)
rnd=seed.random
A,B3,C26,D50=2.09,8.44,81.06,158.06
LEVELS=[(1,A),(3,B3),(26,C26),(50,D50)]
ids=[145249,145250,145248,146435,146436,146433,146434]
deckids=[145381,145382,145383,146462,146459,146458,146460,146461]
hide=ids+deckids+[145379]+list(range(145376,145379))+list(range(145380,145381))+list(range(145384,145387))+list(range(146447,146451))+list(range(146463,146468))
# Each sky crossing fills the gap between adjacent *real* skewed end walls.
# Preserve the two outer cantilevers as well as the six links.
SKY=unary_union([shape(i) for i in ids+deckids]).buffer(.08,join_style=2).buffer(-.08,join_style=2).simplify(.012)
LOW=unary_union([SKY,shape(145379).intersection(box(-4660,-334.16,-4400,-1))]).buffer(.17,join_style=2).buffer(-.17,join_style=2).simplify(.09)
assert SKY.geom_type==LOW.geom_type=='Polygon' and not SKY.interiors
WALLS,PLANTS,SEATS,LAMPS,STAIRS,NOTES=[],[],[],[],[],[]
SCENE={}
FACADE=[]
def group(name):
 global G
 G=SCENE.setdefault(name,[])
def cube(mat,ctr,w,h,d,axis=(1,0),radius=0):
 G.append(['B',mat,ctr,w,h,d,axis,radius])
def slab(mat,poly,y0,y1):
 if isinstance(poly,Polygon):poly=ring(poly)
 G.append(['S',mat,poly,y0,y1])
def bar(mat,a,b,r,n=8):
 G.append(['R',mat,a,b,r,n])
def panel(mat,a,b,y0,y1,repeat=1,v=1):
 G.append(['Q',mat,a,b,y0,y1,repeat,v])
def wall(poly,y0,y1):
 if isinstance(poly,Polygon):poly=ring(poly)
 WALLS.append([y0,y1,flatten(poly)])
def lamp(p,y,m=.65):LAMPS.append([*xyz(p,y),m])
def plant(p,y,k,s,h,reach):
 PLANTS.append([*xyz(p,y),k,rnd()*2*pi,s,h,seed.randrange(5),reach])
def sign(a,b,y,h,txt,fg='e9ede8',bg='294443',accent=''):
 NOTES.append([*a,*b,y,h,txt,fg,bg,accent])
class Grid:
 def __init__(self,o,u=(1,0)):
  self.o=o
  self.u=norm(u)
 def p(self,u,v=0):
  x,z=self.o
  a,b=self.u
  return x+u*a-v*b,z+u*b+v*a
 def rect(self,u,v,w,d):
  return [self.p(u+a*w/2,v+b*d/2) for a,b in [(1,1),(-1,1),(-1,-1),(1,-1)]]
 def bx(self,mat,u,v,y,w,d,h,r=0):
  cube(mat,xyz(self.p(u,v),y),w,h,d,self.u,r)
 def beam(self,mat,a,b,r,n=8):
  bar(mat,xyz(self.p(*a[:2]),a[2]),xyz(self.p(*b[:2]),b[2]),r,n)
 def barrier(self,u,v,w,d,y0,y1):wall(self.rect(u,v,w,d),y0,y1)
 def facia(self,mat,u,v,y,w,h,side=1,nu=1,nv=1):
  panel(mat,self.p(u-side*w/2,v),self.p(u+side*w/2,v),y-h/2,y+h/2,nu,nv)
 def tag(self,u,v,y,w,h,txt,fg='ebefe5',bg='445850',accent='',side=1):
  sign(self.p(u-side*w/2,v),self.p(u+side*w/2,v),y,h,txt,fg,bg,accent)
class Tower(Grid):
 def __init__(self,i,idx):
  pts=coords(B[idx])
  x,z=shape(idx).centroid.coords[0]
  aimed=sub(shape(ids[min(6,i+1)]).centroid.coords[0],shape(ids[max(0,i-1)]).centroid.coords[0])
  a,b=max(zip(pts,pts[1:]+pts[:1]),key=lambda q:dist(*q))
  vx,vz=sub(b,a)
  if vx*aimed[0]+vz*aimed[1]<0:vx,vz=-vx,-vz
  # average opposing bearings, preserving the actual measured width
  opposite=pts[(pts.index(a)+2)%4],pts[(pts.index(b)+2)%4]
  ox,oz=sub(*opposite)
  if ox*vx+oz*vz<0:ox,oz=-ox,-oz
  super().__init__((x,z),(vx+ox,vz+oz))
  self.id=idx
  self.name='1'+chr(65+i)
  self.w=(dist(a,b)+dist(*opposite))*.5
  self.d=shape(idx).area/self.w
  self.x,self.z=x,z
  self.i=i
 def record(self):
  a,b=self.u
  spots=[]
  for l,y in LEVELS:
   x,z=self.p(0,1.426)
   spots.append(dict(x=x,z=z,y=y,yaw=atan2(b,a),fx=b,fz=-a,level=l))
  return dict(name=self.name,x=self.x,z=self.z,id=self.id,ux=a,uz=b,w=self.w,d=self.d,landings=spots)
ts=[Tower(i,n) for i,n in enumerate(ids)]
path=[t.p(t.w*u) for t in ts for u in (-.373,.373)]
route=LineString(path)
assert SKY.covers(route.buffer(1.5))
print('Deck areas',LOW.area,SKY.area,'route',route.length)
print([[t.name,round(t.w,2),round(t.d,2),*[round(a,3) for a in t.u]] for t in ts])


# Material numbers shared by Blender and the runtime. IDs 20+ use local UVs.
# X,Y basis = horizontal, up. The sign's third axis points to the reader.
STEEL,CHARCOAL,PEARL,CONC,CLAD,MICA,SILVER,WOOD,SOIL,MOSS=range(10)
STONE,TILE,GLASS,RUN,WHITE,LIGHT,METAL,DARK,AQUA,RED=range(10,20)
LOUVRE,GRILL,GLAZE,WINDOW,UNDER,JOINT,BARS,COOL,CHROME,LEAF=range(20,30)
BRICK,PLAY_BLUE,WHITE_GRILL=range(30,33)
def ledge(poly,y0,y1,mat,scale=1):
 for a,b in pairs(list(poly.exterior.coords)):
  panel(mat,a,b,y0,y1,dist(a,b)*scale)
def plate(poly,y,n):
 group('structure')
 slab(CONC,poly,y-(.44 if n==3 else 1.751),y-.022)
 ledge(poly.buffer(.036,join_style=2),y-(.44 if n==3 else 1.746),y-.096,JOINT,1/2.597)
 slab(TILE,poly,y-.022,y)
 wall(poly,y-(.44 if n==3 else 1.751),y)
 if n!=3:
  # Enclosed service belt below the open terrace including louvred soffits,
  # paired silver leading edges and precast end flashings.
  subform=poly.buffer(-.302,join_style=2)
  slab(CHARCOAL,subform,y-3.858,y-1.74)
  ledge(subform.buffer(.013,join_style=2),y-3.82,y-1.757,LOUVRE,1/2.632)
  for bottom,h in [(-3.851,.123),(-1.89,.146),(-.112,.057)]:
   slab(SILVER,poly.buffer(.081,join_style=2),y+bottom,y+bottom+h)
  wall(subform,y-3.858,y-1.627)
def stairs(a,b,w,run,risers=38,covered=False):
 group('promenade')
 d=dist(a,b)
 g=Grid(a,sub(b,a))
 # The first flight begins at grade. Finish with a flat landing (the
 # north stair also carries an intermediate level rest on each flight).
 n=risers//2
 t=.5*run/n
 start=2.004 if a[1]< -120 else A
 dh=(B3-start)/risers
 landing=(d-run)*.62
 ranges=[]
 for i in range(risers):
  x=i*t+(landing if i>=n else 0)
  nx=x+t+(landing if i==n-1 else d-landing-run if i==risers-1 else 0)
  h=start+(i+1)*dh
  ranges.append([nx,h])
  if covered:
   g.bx(CONC,(x+nx)/2,0,h-.291,nx-x+.002,w,.582)
   g.barrier((x+nx)/2,0,nx-x+.001,w,h-.582,h)
  else:g.bx(CONC,(x+nx)/2,0,(start+h)/2-.037,nx-x+.001,w,h-start+.074)
  g.bx(WHITE,x+.037,0,h+.001,.069,w-.023,.004)
  if i in (0,n-1,n,risers-1):g.bx(RED,x+.104,0,h+.003,.06,w-.022,.006)
 for side in (-1,1):
  v=side*(w/2-.094)
  g.bx(MICA,d*.5,v,start+.114,d,.239,.231)
  g.bx(STEEL,d*.5,v,start+.249,d,.253,.067)
  for x0,x1,h0,h1 in [(0,t*n,A,A+n*dh),(t*n,t*n+landing,A+n*dh,A+n*dh),(t*n+landing,t*risers+landing,A+n*dh,B3),(t*risers+landing,d,B3,B3)]:
   if covered:
    g.beam(MICA,(x0,v,h0-.39),(x1,v,h1-.39),.126,7)
    for dv in [-.261,-.782,-1.203]:
     g.beam(PEARL,(x0,v+dv*side,h0+2.737),(x1,v+dv*side,h1+2.737),.314,8)
    g.beam(CHARCOAL,(x0,v,h0+2.658),(x1,v,h1+2.658),.112,8)
    g.beam(STEEL,(x0,v,h0-.186),(x0,v,h0+2.651),.063,8)
    g.beam(METAL,(x0,v,h0-.14),(x1,v,h1-.14),.053,7)
   count=max(1,ceil((x1-x0)/1.34))
   for j in range(count):
    x=x0+(x1-x0)*j/count
    y=h0+(h1-h0)*j/count
    g.beam(STEEL,(x,v,y-.03),(x,v,y+1.038),.037)
   for off in (.407,.741,1.046):
    g.beam(SILVER,(x0,v,h0+off),(x1,v,h1+off),.029)
   g.barrier((x1+x0)/2,v,x1-x0+.01,.09,h0-.564 if covered else A-.075,h1+1.059)
 if covered:
  for x in [d*.446,d*.929]:
   y_top=next(hi for end,hi in ranges if end>=x)-.53
   g.bx(MICA,x,0,(y_top+A)*.5, .335,1.606,y_top-A)
   g.barrier(x,0,.335,1.606,A,y_top)
 else:g.facia(GLAZE,d*.74,.5*w,A+.924,1.745,.534)
 wall(g.rect(d*.5,0,d-.03,w-.02),A-.16,A-.085)
 STAIRS.append([*a,*g.u,d,w/2,ranges])
 return Polygon(g.rect((d+.7)/2,0,d+3.25,w+.074))
def rails(poly,y,n,missing=None):
 group('guards'+str(n))
 wire=poly.buffer(-.163,join_style=2).boundary
 if missing is not None:wire=wire.difference(missing)
 for chain in get_parts(wire):
  for a,b in pairs(list(chain.coords)):
   length=dist(a,b)
   if length<.125:continue
   g=Grid(a,sub(b,a))
   g.bx(MICA,length/2,0,y+.129,length+.04,.307,.257)
   g.bx(PEARL,length/2,0,y+.285,length+.02,.331,.069)
   rail=PEARL if n==50 else CHARCOAL
   g.bx(rail,length/2,0,y+.384,length+.05,.11,.067)
   g.bx(rail,length/2,0,y+1.213,length+.025,.108,.074)
   g.beam(METAL,(0,0,y+1.304),(length,0,y+1.304),.042,10)
   # Continuous outer guard fins. Geometric mid-rails and round posts
   # hold the infill, which is filtered in the shader beyond arm's reach.
   count=max(1,round(length/1.728))
   for j in range(count):
    x=j*length/count
    g.bx(PEARL if n==50 else STEEL,x,0,y+.774,.066,.116,1.051)
    g.bx(METAL,x,0,y+.376,.131,.164,.127)
   panel(WHITE_GRILL if n==50 else GRILL,a,b,y+.403,y+1.201,length)
   if n==50:g.bx(SILVER,length/2,-.057,y+.831,length,.018,.027)
   wall(strip(a,b,.148,.025),y-.04,y+1.332)
def tower(t):
 h,d=t.w/2,t.d/2
 group('structure')
 # Pilotis spanning the void deck, landscaped promenade and both sky parks.
 # Paired L-shaped corner frames read strongly from Cantonment Road.
 for side in (-1,1):
  for end in (-1,1):
   u,v=end*(h-.608),side*(d-.498)
   for x,z,w,r in [(u-end*1.438,v,3.55,.429),(u,v-side*1.507,.472,3.426)]:
    # Southern entrance to the sky plaza is a measured OSM stair.
    # Its cantilever is carried from a beam above the upper landing.
    footing=B3+2.946 if t.i==6 and end==1 and side==1 else A
    t.bx(PEARL,x,z,(D50+footing)/2,w,r,D50-footing)
    t.barrier(x,z,w,r,footing,D50)
   footing=max(B3,footing)
   t.bx(CHARCOAL,u-end*.217,v+side*.247,(D50+footing)/2,.142,.13,D50-footing)
 for x in (-.49*h,.49*h):
  for sign in (-1,1):
   for y,top in [(A,11.908),(C26,C26+3.872)]:
    t.bx(CONC,x,sign*(d-4.04),(y+top)/2,.848,.985,top-y)
    t.barrier(x,sign*(d-4.04),.846,.982,y,top)
 # 6 flats per level, 44 apartment storeys. Steel service belts and roof
 # core occupy the space between each set of 22 modules and the next garden.
 for block,(base,y1) in enumerate([(11.935,C26-3.823),(C26+3.883,D50-3.823)]):
  height=y1-base
  rise=height/22
  t.bx(CHARCOAL,0,0,(base+y1)/2,t.w-2.049,t.d-2.049,height)
  t.bx(PEARL,0,0,base-.157,t.w-.157,t.d-.127,.417)
  t.bx(SILVER,0,0,base-.398,t.w-.692,t.d-.375,.099)
  t.bx(UNDER,0,0,base-.493,t.w-.975,t.d-.574,.101)
  t.barrier(0,0,t.w-.087,t.d-.102,base-.542,y1+.012)
  for side in (-1,1):
   for face in (0,1):
    axis=Grid(t.o,(side*t.u[0],side*t.u[1]) if not face else (-side*t.u[1],side*t.u[0]))
    W,H=(t.d,t.w) if face else (t.w,t.d)
    # Full-depth traffic-grey service slit and long vertical white blades;
    # interrupted only where the six bridges meet.
    n=(6 if face else 10)
    width=(W-1.2)/n
    group('distance')
    axis.facia(WINDOW,0,H/2-.032,(base+y1)/2,W-.982,height,1,n,22)
    group('structure')
    for j in range(n+1):
     u=(j-n/2)*width
     major=j in (0,n,n//2)
     if not major and j%2:continue
     axis.bx(PEARL if major else STONE,u,H/2-.328,(base+y1)/2,
         .348 if major else .151,1.43 if major else .866,height+.127)
     if major:
      axis.bx(MICA,u+.238,H/2-.209,(base+y1)/2,.117,1.051,height+.025)
    # Deep stainless service risers and an offset, insulated return
    # separate the darker corridor zone from pale apartment spandrels.
    for j in ([0] if face else [-2,2]):
     u=j*width+(.386 if face else .187)*width
     r=.827 if face else 1.083
     axis.bx(CHARCOAL,u,H*.5+.079,(base+y1)*.5,r,.627,height+.048)
     axis.facia(LOUVRE,u,H*.5+.458,(base+y1)*.5,r-.096,height-.278,1,1,22.)
     for s in [-1,1]:
      axis.bx(PEARL,u+s*(r*.5+.123),H*.5+.158,(base+y1)*.5,.244,.864,height)
     for j2 in range(11):
      axis.bx(MICA,u,H*.5+.467,base+(j2+.871)*rise*2,r,.119,.203)
    FACADE.append([*axis.o,*axis.u,H/2-1.052,base,width,rise,n,t.i*4999+side*311+face*17+block*239])
def elevator(t,l,y):
 group('landing'+str(l))
 cap=3.446 if l!=50 else 6.971
 side=1
 # Main lift bank, rejected-riser recess, three stainless-steel reveals.
 t.bx(MICA,0,5.515,y+cap/2,10.774,4.775,cap)
 if l==50:
  # White precast wall fins and ribbed panels around the plant room.
  for side in [-1,1]:
   g=Grid(t.p(side*5.425,5.49),(-side*t.u[1],side*t.u[0]))
   g.facia(LOUVRE,0,-.064,y+4.537,3.491,3.812,-1,4,3)
   for u in [-2.262,2.262]:
    g.bx(PEARL,u,.042,y+3.395,.353,.409,6.79)
   for j in range(8):
    g.bx(SILVER,0,-.015,y+2.597+.511*j,4.513,.161,.054)
 t.barrier(0,5.506,10.805,4.943,y,y+cap)
 t.bx(TILE,0,3.029,y+1.445,10.784,.195,2.89)
 t.bx(STEEL,0,2.832,y+2.868,10.938,.814,.193,.024)
 t.bx(SILVER,0,2.404,y+2.866,10.93,.048,.096)
 t.bx(LIGHT,0,2.638,y+2.743,9.924,.076,.034)
 t.bx(CHARCOAL,0,2.928,y+.103,10.772,.044,.206)
 if l==50:
  for u in [-2.266,2.266]:
   # Reader pedestals stop short of the shared access lane.
   t.bx(MICA,u,2.281,y+.526,.231,.832,1.052,.041)
   t.bx(CHARCOAL,u,2.278,y+1.073,.241,.84,.065,.051)
   t.bx(AQUA,u,1.852,y+.917,.193,.023,.203)
   t.bx(LIGHT,u,1.836,y+.933,.076,.022,.023)
   t.bx(SILVER,u,2.179,y+.064,.297,.826,.115)
   t.barrier(u,2.281,.248,.844,y,y+1.116)
 lamp(t.p(0,2.461),y+2.661,.776)
 for i,u in enumerate([-3.471,0,3.471]):
  t.bx(CHARCOAL,u,2.911,y+1.259,1.689,.088,2.518)
  t.bx(CHROME,u,2.858,y+1.277,1.568,.054,2.444)
  for s in (-1,1):
   t.bx(METAL,u+s*.34,2.809,y+1.155,.667,.058,2.266)
   t.bx(STEEL,u+s*.745,2.774,y+1.17,.052,.119,2.336)
  t.bx(DARK,u,2.744,y+2.445,.498,.098,.152)
  t.bx(STEEL,u-.976,2.807,y+1.285,.111,.198,.443)
  t.bx(LIGHT,u-.976,2.695,y+1.304,.055,.026,.055)
  t.bx(METAL,u,2.714,y+.009,1.426,.422,.02)
  t.tag(u,2.69,y+2.441,.433,.115,chr(65+i)+'  '+('%02d'%l),'ffb666','171919',side=-1)
 for x in [-1.698,1.698]:
  t.tag(x,2.904,y+1.853,1.102,.489,t.name+'  /  '+('%02d'%l),'f0f3ec','475653','d08e54',side=-1)
  t.tag(x,2.902,y+1.491,1.102,.214,{1:'CANTONMENT RD',3:'GARDEN PLAZA',26:'SKY TRACK',50:'SKY GARDEN'}[l],'eae6d4','38484c',side=-1)
 if l!=50:return
 # Rooftop service cores. Pairs of metallic flues, dark louvers and
 # cellular sunshades alternate with pale white ventilation blocks.
 t.bx(PEARL,0,5.485,y+6.923,11.23,5.176,.249)
 t.bx(PEARL,0,5.485,y+3.28,10.829,4.968,.462)
 t.facia(LOUVRE,0,3.081,y+5.293,10.787,2.981,-1,5)
 t.facia(LOUVRE,0,7.946,y+4.121,10.761,4.993,1,5)
 for u in (-5.21,-2.73,.01,2.739,5.231):
  t.bx(PEARL,u,3.046,y+5.176,.225,.335,3.467)
 for u in [-6.421,-7.887]:
  t.beam(SILVER,(u,5.455,y),(u,5.455,y+5.492),.647,24)
  t.beam(STEEL,(u,5.455,y+5.436),(u,5.455,y+5.789),.585,20)
  t.beam(SILVER,(u,5.455,y+5.79),(u,5.455,y+5.901),.711,24)
  for dy in [.447,3.047,5.343]:t.beam(CHROME,(u,5.455,y+dy),(u,5.455,y+dy+.117),.692,24)
  t.barrier(u,5.455,1.312,1.312,y,y+5.5)


def seat(g,u,v,y,width=2.64,facing=-1):
 # Dark stone end blocks, eight separately chamfered hardwood planks.
 g.bx(STEEL,u,v,y+.367,width-.061,.507,.091)
 for s in (-1,1):
  g.bx(CONC,u+s*(width*.5-.184),v,y+.178,.276,.517,.357,.018)
 for j in range(7):g.bx(WOOD,u,v+.083*(j-3),y+.441,width,.076,.071,.009)
 g.barrier(u,v,width,.562,y,y+.479)
 x,z=g.p(u,v)
 a,b=g.u
 SEATS.append([x,y,z,atan2(-b*facing,-a*facing)])
def bed(g,u,v,y,w,d,h=.559,kind=22,plants=4,reach=90):
 edge=rounded(g.rect(u,v,w,d),min(.442,w*.39,d*.36))
 # Keep paving open even at the sharp bends where the tower axes turn.
 if y>76 and not SKY.buffer(-.614).covers(edge):return
 slab(STONE,edge,y,y+h)
 slab(PEARL,edge.buffer(.039,join_style=2),y+h-.036,y+h+.052)
 slab(SOIL,edge.buffer(-.168,join_style=2),y+h+.052,y+h+.062)
 wall(edge,y,y+h+.052)
 if kind is not None:
  k=kind
  s=.79+rnd()*.223
  if k==22:
   k=16 if g.o[0]<-4501 else 14
   s*=.337 if k==14 else .478
  elif k in (1,14):s*=.573
  if k==3:s*=.68
  plant(g.p(u,v),y+h+.024,k,s,s*((1.036 if y>76 else .813)+rnd()*.147),126 if y>76 else 158)
 # Groundcover conceals the soil, then individual rosettes break the rim.
 if y>76:
  slab(MOSS,edge.buffer(-.208,join_style=2),y+h+.06,y+h+.129)
  for j in range(2*plants):
   a=u+w*((j+.61)/(2*plants)-.5)*.89
   b=v+(1 if j%2 else -1)*d*(.283+.035*rnd())
   plant(g.p(a,b),y+h+.112,23,.868+.345*rnd(),.669+.259*rnd(),58)
 for j in range(plants):
  a=(u-w*.379+w*.758*(j+.5)/plants)
  b=v+d*.234*(2*rnd()-1)
  plant(g.p(a,b),y+h+.045,seed.choice((7,23,23,9,23,29)),.831+.27*rnd(),.663+.26*rnd(),reach)
def pergola(g,u,v,y,l=7.016,d=3.2):
 # The canopy slats form a slight double pitch at the crown. The
 # separately supported open ends keep the planted terrace permeable.
 for side in [-1,1]:
  for end in [-1,1]:
   x=u+end*(l*.5-.394)
   z=v+side*(d/2-.419)
   g.bx(METAL,x,z,y+1.667,.173,.169,3.334)
   g.bx(MICA,x,z,y+.237,.253,.263,.474)
   g.barrier(x,z,.223,.223,y,y+3.245)
  g.bx(CHARCOAL,u,v+side*(d/2-.418),y+3.19,l,.122,.165)
  g.bx(LIGHT,u,v+side*(d/2-.42),y+3.091,l-.843,.064,.033)
 for j in range(22):
  dv=(j/21-.5)*d
  h=y+3.299+.162*cos(pi*dv/d)
  g.bx(SILVER,u,v+dv,h,l,.092,.155)
 for j in range(4):
  x=u+(j/3-.5)*(l-.54)
  for i in range(6):
   a=(i/6-.5)*d
   b=((i+1)/6-.5)*d
   g.beam(METAL,(x,v+a,y+3.223+.162*cos(pi*a/d)),(x,v+b,y+3.223+.162*cos(pi*b/d)),.069)
 lamp(g.p(u,v),y+3.038,.866)
def lounger(g,u,v,y,l=3.322):
 # Curved timber bench carried on two rolled steel stringers.
 for j in range(26):
  t=j/25
  x=u+l*(t-.5)
  h=.488+.283*(2*t-1)**2+.15*cos((t-.21)*pi*2)+.072*t
  g.bx(WOOD,x,v,y+h,l*.035,1.277,.079,.012)
  for s in [-.422,.422]:
   g.bx(CHARCOAL,x,v+s,y+h-.077,l*.043,.062,.093)
   if j in [4,18]:g.bx(METAL,x,v+s,y+h*.5-.05,.098,.079,h-.104)
 g.barrier(u,v,l,1.18,y,y+.619)
def overlookFinish(t):
 # The exposed city-facing terrace alternates warm brick, a blue play
 # surface beside the rail, and a gently tapered lawn. They share the
 # existing level and leave the central link and lift access intact.
 y=D50
 deck=SKY.buffer(-.24).intersection(Polygon(t.rect(0,-7.81,31.5,7.53)))
 def finish(mat,shape,offset):
  for patch in get_parts(deck.intersection(shape)):
   if patch.area>.025:
    assert not patch.interiors
    slab(mat,patch,y+offset-.002,y+offset)
 finish(BRICK,deck,.009)
 blue=Polygon([t.p(u,v) for u,v in [
  (-14.1,-11.91),(12.85,-11.91),(12.5,-10.62),(10.76,-9.91),
  (6.92,-9.51),(1.22,-9.11),(-4.45,-8.87),(-8.22,-8.99),
  (-11.78,-9.36),(-13.51,-10.2)]])
 finish(PLAY_BLUE,blue.buffer(.331,join_style=1),.013)
 lawn=Polygon([t.p(u,v) for u,v in [
  (-10.35,-4.13),(4.77,-4.13),(7.65,-4.42),(7.02,-5.87),
  (3.22,-6.76),(-4.03,-7.16),(-8.63,-6.7),(-10.79,-5.5)]])
 finish(MOSS,lawn.buffer(.089,join_style=1),.017)
 # Continuous moulded seats face the skyline. Keep their plinths and
 # swept edges outside the main promenade.
 for u in [-6.33,-2.95,.43,3.81]:
  v=-5.76
  profile=[(.0,.566),(.23,.472),(.46,.342),(.72,.293),(.98,.322),
           (1.24,.399),(1.50,.429),(1.71,.407),(1.93,.349)]
  center=tuple(xyz(t.p(u,v+.96-s),y+h) for s,h in reversed(profile))
  G.append(['C',PEARL,center,t.u,.692,.043])
  t.bx(DARK,u,v-.04,y+.126,.36,1.07,.23,.053)
  t.barrier(u,v,.70,1.94,y,y+.577)
def signage(g,u,v,y,l,side):
 g.bx(CHARCOAL,u,v,y+1.215,.769,.131,2.43,.02)
 g.bx(SILVER,u,v,y+2.394,.791,.149,.113)
 g.bx(LIGHT,u,v,y+2.321,.651,.152,.047)
 g.barrier(u,v,.811,.178,y,y+2.42)
 for s in [-1,1]:
  g.tag(u,v+s*.072,y+2.046,.723,.388,g.name,'f3efeb','4b6364','d39857',s)
  g.tag(u,v+s*.072,y+1.719,.724,.194,'LEVEL  '+str(l),'d9a156','27353a',side=s)
  g.tag(u,v+s*.072,y+1.439,.723,.289,'LIFTS   '+(' >' if s*side<0 else ' <'),'f4ead3','27353a',side=s)
  g.tag(u,v+s*.072,y+1.12,.723,.235,{3:'PARK',26:'TRACK',50:'SKYBRIDGE'}[l],'f4ead3','324244',side=s)
  g.tag(u,v+s*.072,y+.388,.723,.158,'PINNACLE','babaad','27353a',side=s)
def skyfurnish(t,l,y):
 group('gardens'+str(l))
 depth=t.d/2
 signs=1 if t.i%2 else -1
 signage(t,-8.823,2.775,y,l,1)
 if l==50:
  # Joggers and lookouts remain clear along the central link and both edges.
  bed(t,11.406,5.95,y,6.221,2.771,kind=22 if t.i%2 else 30)
  bed(t,-12.32,5.95,y,5.196,2.771,kind=22)
  seat(t,11.119,4.091,y)
  if t.i in [0,3,5]:
   pergola(t,-2.26,-5.683,y)
   seat(t,-2.28,-6.316,y,width=4.716,facing=1)
   bed(t,9.13,-5.74,y,6.121,2.596,kind=22)
   seat(t,9.2,-3.89,y,width=3.115,facing=1)
  elif t.i in (1,4,6):
   bed(t,-3.311,-5.874,y,7.719,2.472,kind=22)
   lounger(t,5.667,-4.944,y)
   lounger(t,10.567,-4.944,y)
   seat(t,-3.516,-3.919,y,width=4.336,facing=1)
  else:
   bed(t,10.88,-6.132,y,5.974,2.842,kind=22)
   seat(t,-3.167,-3.983,y,width=3.514,facing=-1)
  bed(t,-11.61,-5.931,y,5.784,2.367,kind=22 if t.i%3 else 30)
  if t.i==2:overlookFinish(t)
  if t.i in (0,2,4):
   for u in (-9.91,12.621):
    t.beam(MICA,(u,-8.91,y),(u,-8.91,y+1.333),.071)
    t.beam(LIGHT,(u,-8.91,y+1.249),(u,-8.91,y+1.371),.095)
    t.beam(STEEL,(u,-8.91,y+1.361),(u,-8.91,y+1.391),.096)
 else:
  for side in (-1,1):
   seat(t,side*12.617,3.458,y)
  bed(t,12.023,7.168,y,3.698,1.681,kind=None,plants=3)
  for u in [-8.56,8.56]:
   t.bx(LIGHT,u,.285,y+3.272,6.122,.097,.039)
   lamp(t.p(u,.274),y+3.212,.516)
  if t.i in (0,2,4,6):
   for i in range(3):
    u=i*4.366-4.31
    for sign in (-1,1):
     x=u+sign*.978
     t.beam(METAL,(x,-5.464,y),(x,-5.464,y+1.314),.053)
     t.beam(AQUA,(x,-5.464,y+1.319),(x,-5.464,y+1.383),.063)
     t.barrier(x,-5.464,.128,.128,y,y+1.41)
    t.beam(STEEL,(u-.979,-5.464,y+1.258),(u+.979,-5.464,y+1.258),.04)
    t.beam(RED,(u-.36,-5.464,y+1.258),(u+.36,-5.464,y+1.258),.045)
  else:
   bed(t,.466,-5.378,y,7.089,1.642,kind=None)
   seat(t,.361,-4.119,y,width=5.482,facing=1)
def roofGarden():
 # Larger exposed links become sheltered outdoor rooms.
 for level,y in [(26,C26),(50,D50)]:
  group('gardens'+str(level))
  for i in [2,4]:
   c=shape(deckids[i+1])
   v=LineString([path[2*i+1],path[2*i+2]])
   m=v.interpolate(.5,normalized=True).coords[0]
   g=Grid(m,sub(path[2*i+2],path[2*i+1]))
   for sign in [-1,1]:
    for u in (-6.012,5.779):
     bed(g,u,sign*5.992,y,5.785,2.464,kind=22)
   if c.covers(Polygon(g.rect(0,-5.441,6.456,3.31))):
    pergola(g,0,-5.441,y,l=5.722,d=2.966)
    seat(g,0,-6.33,y,facing=1)
 group('gardens50')
 # The gallery changes from pale granite to a narrower flamed slate
 # promenade. Individual expansion strips trace each directional change.
 slab(STONE,route.buffer(1.918,quad_segs=9),D50+.001,D50+.007)
 for side in [-1,1]:
  edge=route.offset_curve(1.576*side,quad_segs=10)
  slab(CHARCOAL,edge.buffer(.049),D50+.011,D50+.014)
  edge=route.offset_curve(1.693*side,quad_segs=10)
  slab(STEEL,edge.buffer(.019),D50+.011,D50+.014)
 group('gardens26')
 # Red oxide jogging ribbon. At each joint trim both rails to the same
 # bisector before meshing. A turn around each end gives a complete lap.
 main=route.simplify(.03)
 for y,r,m in [(C26+.006,1.552,RUN),(C26+.011,.028,WHITE)]:
  ribbon=main.buffer(r,quad_segs=12)
  slab(m,ribbon,y-.003,y)
 for sign in [-1,1]:
  edge=main.offset_curve(sign*1.405,quad_segs=8)
  slab(WHITE,edge.buffer(.031),C26+.009,C26+.012)
 for i in range(10,int(main.length)-4,15):
  a,b=[main.interpolate(i+s).coords[0] for s in (0,1)]
  g=Grid(a,sub(b,a))
  for side in [-1,1]:
   for dx in [-1,1]:
    p=g.p(0,side*.7+dx*.2)
    q=g.p(side*.394,side*.7)
    slab(WHITE,strip(p,q,.047),C26+.009,C26+.012)
def forecourt():
 group('promenade')
 # The sheltered western apron has a clear run from Cantonment Road into
 # the ground-floor lift bank at 1G, next to the staffed visitor window.
 t=ts[-1]
 apron=Polygon(t.rect(11.816,8.079,14.285,19.414))
 slab(TILE,apron,A-.096,A)
 wall(apron,A-.096,A)
 t.bx(MICA,11.262,12.896,A+2.945,10.965,5.784,.295)
 t.bx(SILVER,11.242,12.881,A+3.113,11.145,5.867,.074)
 t.bx(LIGHT,11.242,14.852,A+2.789,10.224,.066,.024)
 t.tag(11.32,15.819,A+2.973,9.07,.268,'THE  PINNACLE   @   DUXTON     /     1G    CANTONMENT   ROAD','f4efe1','384342','dfa76d')
 for u in [6.449,16.124]:
  t.bx(PEARL,u,14.612,A+1.468,.269,.269,2.931)
  t.barrier(u,14.612,.298,.298,A,A+2.894)
 lamp(t.p(12.391,14.732),A+2.731,.857)
 t.bx(MICA,11.934,8.068,A+1.345,4.709,2.837,2.689)
 t.barrier(11.934,8.068,4.71,2.841,A,A+2.74)
 t.bx(STONE,11.934,8.142,A+2.756,5.191,3.73,.217)
 t.facia(GLAZE,11.934,9.522,A+1.634,4.478,1.275,1,4)
 t.bx(METAL,11.934,9.764,A+1.002,4.769,.614,.073)
 t.tag(11.934,9.521,A+2.493,4.681,.313,'SKYBRIDGE    /    VISITOR   CENTRE','f4efe1','223a3e','c27947')
 t.tag(11.934,9.524,A+.55,4.632,.718,'<   LIFT  LOBBY      1G','dde1dd','3d5448')
 t.bx(CHARCOAL,7.561,10.804,A+.797,.669,.63,1.595,.052)
 t.tag(7.561,11.124,A+1.284,.572,.447,'TICKETS','e1e6df','2e555c','b9884c')
 t.barrier(7.561,10.804,.685,.66,A,A+1.612)
 # Recessed counter glazing and backlit fare board, with a low green
 # planter at the stair foot guiding the approach from the pavement.
 for x in [9.824,10.924,12.029,13.132,14.196]:
  t.bx(METAL,x,9.577,A+1.651,.062,.112,1.255)
 t.bx(LIGHT,11.87,9.738,A+2.316,4.476,.027,.026)
 t.bx(CHARCOAL,11.236,9.781,A+1.168,1.342,.478,.331,.02)
 t.bx(METAL,11.236,9.811,A+1.363,1.283,.409,.048)
 t.bx(MICA,13.581,9.641,A+1.687,.812,.079,1.042)
 for i,r in enumerate(['SKYBRIDGE','50TH LEVEL','LIFTS  A  B','VISITORS']):
  t.tag(13.581,9.687,A+2.02-.216*i,.779,.198,r,'e5e7d6','21454b')
 for s in [-1,1]:
  t.bx(STEEL,7.549+s*.291,11.141,A+1.054,.037,.028,.887)
 t.bx(METAL,7.552,11.149,A+.918,.443,.101,.085)
 t.bx(AQUA,7.367,11.156,A+.799,.088,.068,.091)
 t.bx(CHARCOAL,7.556,11.164,A+.742,.094,.081,.075)
 t.bx(MICA,7.416,15.688,A+1.064,1.508,.337,2.123,.024)
 t.barrier(7.416,15.688,1.521,.342,A,A+2.134)
 t.tag(7.416,15.871,A+1.53,1.49,.892,'1 G','fcf7e8','304345')
 t.tag(7.416,15.871,A+.951,1.49,.244,'CANTONMENT ROAD','ccb075','303d3d')
 t.tag(7.416,15.871,A+.642,1.49,.315,'SKYBRIDGE   >','e0e7db','324749')
 t.tag(7.416,15.871,A+.326,1.49,.262,'1A — 1F    <','e0e7db','324749')
 for u,v,w,d in [(5.124,14.174,1.667,4.069),(15.366,12.338,1.48,3.783),(-1.574,10.527,7.671,1.817)]:
  bed(t,u,v,A,w,d,.446,kind=None,plants=9)
 for u,v in [(2.709,15.998),(-6.384,12.646),(-11.837,13.371)]:
  plant(t.p(u,v),A-.079,3,.671,.668,148)
  t.barrier(u,v,.248,.244,A,A+6.114)
 # Independently articulated square columns and a flat parking slab just
 # inside the OSM base, away from all surveyed drive aisles and gates.
 drivable=unary_union([LineString(coords(q)).buffer(q['h']/2+.276)
   for q in W.values() if q['type']<=19 and len(q['pts'])>=4])
 court=shape(145379).difference(SKY).intersection(LOW).buffer(-1.1)
 y=A
 for i in range(12):
  for j in range(13):
   p=(-4588+7.979*i+1.228*j,-310+9.228*j)
   if not court.covers(Point(p).buffer(1.063)) or drivable.contains(Point(p)):continue
   for mat,r,lo,hi in [(CONC,.619,y,B3-.291),(CHARCOAL,.622,y,y+.274),(RED,.628,y+1.066,y+1.443)]:
    cube(mat,(*p[:1],(lo+hi)/2,p[1]),r,hi-lo,r)
   wall(Grid(p).rect(0,0,.648,.648),y,B3-.288)
   cube(LIGHT,xyz((p[0]+.719,p[1]),B3-.536),.153,.08,1.507)
 # Outlying individual parking aisles whose OSM layer is below the plaza.
 for f in W.values():
  if f['type']!=19 or not f['flags']&2:continue
  ll=LineString(coords(f)).intersection(LOW)
  for lane in get_parts(ll):
   if lane.length<.51:continue
   for a,b in pairs(list(lane.coords)):
    if dist(a,b)>.072:slab(DARK,strip(a,b,f['h']),A-.039,A-.027)
 # At-grade arrival aprons
 for t in ts:
  slab(TILE,t.rect(0,0,t.w-.931,t.d-.961),A-.085,A-.006)
  t.bx(RED,0,3.843,A+.296,11.029,.272,.479)
  t.bx(PEARL,0,4.411,A+2.976,11.295,7.672,.278)
  t.facia(JOINT,0,8.081,A+1.455,10.719,2.797,1,4)
  t.tag(0,8.104,A+1.492,6.469,1.445,t.name+'     CANTONMENT RD','ede9dd','3a4b4a','a05d32')
  t.barrier(0,4.416,11.295,7.67,A+2.828,A+3.125)
  signage(t,-7.842,3.527,B3,3,1)



def cantonment():
 """OSM 663306737 and 663306739 share a covered upper landing.
 Step #481596154 was omitted by the generic line importer, while the
 second flight remains in the source as scene way 259497. The old deck
 slopes would have clipped traffic in both directions on Cantonment Rd.
 """
 group('promenade')
 west,east=(-4580.75,-34.75),(-4548.5,-41.5)
 g=Grid(west,sub(east,west))
 d=dist(west,east);end=d+12.779
 half=1.448
 openings=[]
 for u,foot,run in [(d,(-4551.438,-55.675),10.97),(0,(-4583.5,-49.375),11.412)]:
  stairs(foot,g.p(u,-half+.13),2.562,run,38,True)
  openings.append(Polygon(g.rect(u,-half,2.653,1.3)))
 axis=g.p(end+.186,0)
 surface=Polygon(g.rect((end-1.44)/2,0,end+1.44,2*half))
 slab(TILE,surface,B3-.398,B3)
 wall(surface,B3-.397,B3)
 for side in [-1,1]:
  g.bx(CONC,(end-1.44)/2,side*.699,B3-.587,end+1.44,.358,.431)
  g.barrier((end-1.44)/2,side*.699,end+1.44,.361,B3-.807,B3-.318)
  g.bx(STEEL,(end-1.44)/2,side*1.461,B3-.112,end+1.44,.061,.119)
  g.bx(SILVER,(end-1.44)/2,side*1.462,B3-.269,end+1.44,.068,.076)
 for x in [-.166,15.475,33.14]:
  for sign in [-1,1]:
   g.bx(CONC,x,sign*.728,4.638,.662,.576,5.36,.046)
   g.bx(MICA,x,sign*.728,2.397,.698,.632,.837,.06)
   g.barrier(x,sign*.728,.703,.626,2.,7.665)
  g.bx(CONC,x,0,7.443,1.098,2.896,.671)
  g.barrier(x,0,1.098,2.891,7.097,7.687)
 g.bx(CHARCOAL,15.475,1.482,8.146,5.164,.115,.514)
 g.tag(15.475,1.547,8.143,5.135,.473,'CANTONMENT   ROAD','f1f4f0','345849')
 g.bx(CHARCOAL,15.475,-1.482,8.146,5.164,.115,.514)
 g.tag(15.475,-1.547,8.143,5.135,.473,'CANTONMENT   ROAD','f1f4f0','345849',side=-1)
 rails(surface,B3,3,unary_union(openings+[Polygon(g.rect(end,0,1.,4.))]))
 group('promenade')
 # Paired grey gutters, circular tube purlins and a shallow curved crown.
 for s in [-1,1]:
  g.bx(CHARCOAL,22.171,s*1.535,B3+2.643,47.421,.121,.162)
  g.bx(SILVER,22.171,s*1.545,B3+2.736,47.441,.166,.054)
  for x in [-1.285,1.434,5.218,9.097,12.858,16.827,20.643,24.483,28.332,31.533,34.421,38.252,42.386,45.058]:
   g.beam(STEEL,(x,1.309*s,B3),(x,1.309*s,B3+2.661),.061,8)
   g.beam(STEEL,(x,1.305*s,B3+2.116),(x,.646*s,B3+2.795),.036,7)
   g.beam(METAL,(x,1.309*s,B3+.05),(x,1.309*s,B3+.291),.098,8)
   g.barrier(x,1.309*s,.128,.137,B3,B3+2.697)
 for i in range(21):
  v=(i-10)*.15
  g.bx(PEARL,22.082,v,B3+2.738+.219*cos(v*1.061),47.43,.165,.113)
 for i in range(8):
  u=i*5.897+1.186
  g.bx(MICA,u,0,B3+2.796,1.958,.181,.098)
  g.bx(LIGHT,u,0,B3+2.728,1.807,.126,.045)
  lamp(g.p(u,0),B3+2.624,.659)
 # Surface strips break the long grey passage into longitudinal bands
 # as on the photographed sheltered walkways. They follow the local
 # bearing, remain flush and stop clear of both stair mouths.
 for v,m in [(-1.07,STONE),(-.74,CONC),(.74,CONC),(1.07,STONE)]:
  slab(m,g.rect(22.147,v,42.16,.252),B3+.002,B3+.006)
 wall(surface,B3+2.68,B3+3.024)
 return surface,Polygon(g.rect(end-.066,0,2.435,3.37))


def terrace():
 group('gardens3')
 for t in ts:
  for sign in (-1,1):
   seat(t,11.252,sign*3.894,B3,facing=-sign)
   bed(t,-11.573,sign*5.438,B3,4.326,2.52,kind=None)
 # Courts are built from the game's shared modelling and physics library.
 g=Grid((-4541,-250),(.986,-.166))
 y=B3
 for a,b,w,d in [(0,-27.7,30,6),(0,26.1,29,6),(-27.465,0,9,38),(29.867,4.214,4,24)]:
  turf=rounded(g.rect(a,b,w,d),1.269)
  if not LOW.covers(turf):continue
  slab(STONE,turf,y,y+.263)
  slab(MOSS,turf.buffer(-.166,join_style=2),y+.262,y+.327)
  wall(turf,y,y+.326)
  n=round(max(w,d)/7)
  for j in range(n):
   x=a+(j-(n-1)/2)*w/n if w>d else a
   z=b+(j-(n-1)/2)*d/n if w<d else b
   plant(g.p(x,z),y+.264,seed.choice((0,1,3,14)),.624,.567,193)
   for i in range(7):plant(g.p(x+rnd()*3-1.5,z+rnd()*3-1.5),y+.276,seed.choice((23,9,7,29)),1,.947,78)
 for side in [-1,1]:
  for j in range(3):seat(g,(j-1)*8,side*20.982,y,width=5.135,facing=-side)
  for j in [-1,1]:
   pergola(g,j*16.268,side*12.176,y,l=6.742,d=5.242)
   seat(g,j*16.268,side*12.729,y,width=4.264,facing=-side)
  for j in range(3):
   bed(g,side*15.226,(j-1)*6.228,y,4.76,4.747,.641,kind=14 if j%2 else 3)
 return [*g.o,atan2(g.u[1],g.u[0]),y]
def export():
 for l,y in LEVELS[1:]:plate(LOW if l==3 else SKY,y,l)
 for t in ts:
  tower(t)
  for l,y in LEVELS:
   elevator(t,l,y)
   if l>=26:skyfurnish(t,l,y)
 roofGarden()
 forecourt()
 court=terrace()
 crossing,south=cantonment()
 north=stairs((-4531.132,-359.206),(-4531.132,-333.786),3.386,17.144)
 for l,y in LEVELS[1:]:
  rails(LOW if l==3 else SKY,y,l,north.union(south) if l==3 else None)
 M=dict(omit=hide,levels=LEVELS,towers=[t.record() for t in ts],route=path,
     clear=flatten(ring(LOW.buffer(1.788,join_style=2))),
     crossing=flatten(ring(crossing)),podium=flatten(ring(LOW)),sky=flatten(ring(SKY)),stairs=STAIRS,
     court=court,walls=WALLS,beds=PLANTS,lamps=LAMPS,seats=SEATS,
     entry=dict(x=-4540.9624,y=A,z=-46.0555,yaw=1.09),
     view=dict(x=-4481.4648,y=D50,z=-273.2556,yaw=1.014,pitch=-.103))
 print('Groups', {k:len(v) for k,v in SCENE.items()})
 print('Colliders, garden, seats, lighting',len(WALLS),len(PLANTS),len(SEATS),len(LAMPS))
 (HERE/'site.json').write_text(json.dumps(compact(M),separators=(',',':'))+'\n')
 (HERE/'details.json').write_text(json.dumps(compact(dict(fronts=FACADE,signs=NOTES)),separators=(',',':'))+'\n')
 from skyfield import bake
 bake(HERE/'skyfield.gz',M,SCENE)
 (TEMP/'input.json').write_text(json.dumps(dict(parts=SCENE,site=M,notes=NOTES,fronts=FACADE)))
if __name__=='__main__':export()

