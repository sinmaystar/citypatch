"""Build Singapore-inspired single- and double-deck transit and delivery bodies.

Blender 5.x. Run from project root. During construction axes are +X right,
+Y up, -Z forward. The editable Blender file uses +Z up, +Y forward.
Glass, trim, lamps, slides, front/rear tyre groups and lettering sockets are
exported from the same mesh. No logos, imported CAD or downloaded geometry.
"""
from pathlib import Path
from math import pi,cos,sin,sqrt,hypot,ceil
import struct,gzip,json,base64
try:import bpy
except ImportError:bpy=None
OUT=Path(__file__).parent
TAU=2*pi
def bus(id,title,l,w,h,r,axles,doors,power,dd,nose):
 return dict(id=id,title=title,kind='bus',length=l,width=w,height=h,radius=r,
  frontZ=axles[0],rearZ=axles[-1],axles=axles,track=w-.346,doors=doors,power=power,double=dd,
  nose=nose,headX=w*.377,headY=.672,headZ=-l/2,tailX=w*.436,tailY=.791,tailZ=l/2)
def van(id,title,kind,l,w,h,r,axles,form):
 return dict(id=id,title=title,kind=kind,length=l,width=w,height=h,radius=r,
  frontZ=axles[0],rearZ=axles[-1],axles=axles,track=w-(.293 if kind=='pickup' else .274),form=form,
  headX=w*.375,headY=.72 if kind!='truck' else .694,headZ=-l/2,tailX=w*.384,tailY=.637,tailZ=l/2)
models=[
 bus('hill12','Harbour 12 · 双门低地台',11.95,2.55,3.104,.478,[-3.215,2.688],[-4.727,-.388],'diesel',False,0),
 bus('sun12','Sungei E · 三门纯电',12.,2.55,3.421,.488,[-3.315,2.68],[-4.799,-.126,4.591],'electric',False,1),
 bus('arc12','Arc Hybrid · 双门混动',12.,2.52,3.303,.482,[-3.244,2.754],[-4.795,.213],'hybrid',False,2),
 bus('straits','Straits 500 · 三门双层',12.5,2.55,4.3,.499,[-3.75,1.47,3.02],[-5.121,-.351,4.757],'diesel',True,3),
 bus('city95','Civic 95 · 三轴双层',12.022,2.5,4.409,.497,[-3.318,2.018,3.508],[-4.774,-.143],'diesel',True,4),
 van('west','West Coast · 短厢配送','van',5.14,1.928,1.93,.328,[-1.667,1.533],'cargo'),
 van('silk','Serangoon · 高顶物流','van',5.932,2.024,2.658,.352,[-1.976,1.689],'high'),
 van('link','Changi · 十四座接驳车','shuttle',5.38,1.88,2.285,.328,[-1.54,1.57],'commute'),
 van('gardener','Bedok · 双排皮卡','pickup',5.352,1.875,1.828,.378,[-1.701,1.519],'crew'),
 van('fresh','Jurong · 冷藏货柜','truck',6.314,2.207,3.223,.379,[-2.07,1.294],'chill'),
 van('canvas','Seraya · 帆布货车','truck',5.802,2.062,2.787,.36,[-1.843,1.319],'tarp'),
 van('quay','Keppel · 栏板货车','truck',5.171,1.917,2.105,.337,[-1.612,1.149],'dropside'),
 van('trail','Pioneer · 城市箱式货车','truck',8.778,2.418,3.681,.449,[-3.079,1.898],'parcel')]
# Vertex colour is linearized once at runtime. Named surface channels are
# identical to the passenger garage so every model uses one paint shader.
coat=0xf7f8f9;glass=0x223537;chrome=0xb8bfc5;stop=0xc11017;head=0xe4faff;amber=0xd57718;stamp=0xffffff
black=0x10171c;rubber=0x191d20;coal=0x293136;pale=0xa4adb1;tin=0x79878b;steel=0x42494d
slate=0x323d40;white=0xe8ebed;ivory=0xdce1e4;gold=0xebac32;grey=0x8e9899
blue=0x107796;marine=0x145972;leaf=0x557533;wine=0x80242b
treatment=[0,coat,glass,chrome,stop,head,amber,stamp]
palette=[];materials={}
def rgb(n):return tuple(((n>>j)&255)/255 for j in (16,8,0))
def material(c):
 if c in materials:return materials[c]
 name=['Paint','Solar glass','Chrome','Red brake','LED','Turn','Atlas'][treatment.index(c)-1] if c in treatment else f'{c:06x}'
 val=0x91c738 if c==coat and k.m['kind']=='bus' else c
 if val in materials:return materials[val]
 mat=bpy.data.materials.new(name)
 mat.diffuse_color=tuple(x**2.2 for x in rgb(val))+(.55 if c==glass else 1,)
 mat.metallic=.86 if c==chrome else .254
 mat.roughness=.12 if c in (glass,chrome) else .33
 if c in (glass,head):
  mat.use_nodes=True
  p=mat.node_tree.nodes.get('Principled BSDF')
  if c==glass:
   p.inputs['Roughness'].default_value=.074
   p.inputs['Alpha'].default_value=.46
   p.inputs['Base Color'].default_value=(.024,.056,.061,1)
  else:
   p.inputs['Emission Color'].default_value=(.8,.91,1,1)
   p.inputs['Emission Strength'].default_value=1.29
 materials[val]=mat
 return mat
def times(n):return range(n)
def lerp(a,b,t):return a+(b-a)*t
def unit(a):
 d=hypot(*a) or 1
 return tuple(x/d for x in a)
def cross(a,b):return a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]
def mix(a,b,t):return tuple(lerp(x,y,t) for x,y in zip(a,b))
class Body:
 def __init__(self,m,quality):
  self.m=m;self.level=quality;self.hi=quality==2;self.med=quality>0
  self.points=[];self.indices=[];self.skin=[];self.colors=[];self.pivot=0
  self.centres=[(0,0,0,0)];self.stamps=[];self.light=0
 def uv(self,p):
  if p not in self.centres:self.centres.append(p)
  self.pivot=self.centres.index(p)
 def vertex(self,p,c):
  i=len(self.points)
  self.points.append(p)
  key=(c,self.light) if self.light and c not in (glass,head,stamp) else c
  if key not in palette:palette.append(key)
  self.skin.append((palette.index(key),self.pivot))
  self.colors.append(c)
  return i
 def face(self,c,a,b,d,e=None):
  v=self.vertex(a,c)
  self.vertex(b,c);self.vertex(d,c)
  self.indices.append((v,v+1,v+2))
  if e is not None:self.vertex(e,c);self.indices.append((v,v+2,v+3))
 def tag(self,idx,a,b,c,d):
  self.stamps.extend([len(self.points),idx])
  self.face(stamp,a,b,c,d)
 def skinLoop(self,c,rings,cap=False,closed=True):
  rows=[[self.vertex(v,c) for v in row] for row in rings]
  for row,other in zip(rows,rows[1:]):
   n=len(row)
   for j in range(n if closed else n-1):
    a,b,d,e=row[j],other[j],other[(j+1)%n],row[(j+1)%n]
    self.indices.extend([(a,b,d),(a,d,e)])
  if cap:
   for row in [rings[0],rings[-1][::-1]]:
    start=len(self.points)
    for p in row:self.vertex(p,c)
    for j in range(1,len(row)-1):self.indices.append((start,start+j,start+j+1))
 def box(self,c,x,y,z,w,h,d):
  a=w*.5;b=h*.5;r=d*.5
  p=[(x+a*i,y+b*j,z+r*l) for j in (-1,1) for i,l in ((1,-1),(1,1),(-1,1),(-1,-1))]
  for i in times(4):
   j=(i+1)%4
   self.face(c,p[i],p[i+4],p[j+4],p[j])
  self.face(c,*p[:4]);self.face(c,*p[4:][::-1])
 def block(self,c,x,y,z,w,h,d,r=.036,soft=.021,n=None):
  if not self.med:return self.box(c,x,y,z,w,h,d)
  n=n or (4 if self.hi else 2)
  a=w*.5;b=h*.5;v=d*.5
  r=min(a*.991,v*.991,r);s=min(.78*r,soft,b*.86)
  rings=[]
  for t,q in ((-b,s),(-b+s,0),(b-s,0),(b,s)) if self.hi and s>.002 else ((-b,0),(b,0)):
   loop=[]
   for j,(sx,sz) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1))):
    for i in range(n+1):
     angle=pi*.5*(j+i/n)
     loop.append((x+sx*(a-r)+cos(angle)*(r-q),y+t,z+sz*(v-r)+sin(angle)*(r-q)))
   rings.append(loop)
  self.skinLoop(c,rings,True)
 def rod(self,c,a,b,r,n=6,taper=None):
  axis=unit(tuple(u-v for u,v in zip(b,a)))
  ref=(0,0,1) if abs(axis[2])<.88 else (1,0,0)
  u=unit(cross(axis,ref));v=unit(cross(u,axis));rings=[]
  for p,d in ((a,r),(b,r if taper is None else taper)):
   rings.append([tuple(p[j]+d*(u[j]*cos(TAU*i/n)+v[j]*sin(TAU*i/n)) for j in range(3)) for i in times(n)])
  self.skinLoop(c,rings,True)
 def line(self,c,pts,r=.012,n=5):
  for a,b in zip(pts,pts[1:]):self.rod(c,a,b,r,n)
 def panel(self,c,pts):
  # Simple convex inset, optionally wrapped around the nose by its caller.
  if len(pts)==4:return self.face(c,*pts)
  start=len(self.points)
  for q in pts:self.vertex(q,c)
  for i in range(1,len(pts)-1):self.indices.append((start,start+i,start+i+1))
 def label(self,row,side,x,y,z,w,h):
  if side==0:
   q=lambda u,v:(x+u*w*(1 if z>0 else -1),y+h*v,z)
  else:q=lambda u,v:(x,y+h*v,z-u*w*side)
  self.tag(row,q(-.5,-.5),q(.5,-.5),q(.5,.5),q(-.5,.5))
 def wheel(self,x,y,z,r,steer,width,bus=False):
  n=(28 if self.hi else 15 if self.med else 8)
  s=1 if x>0 else -1
  self.uv((x,y,z,2 if steer else 1 if z==self.m['rearZ'] else .75))
  def ring(t,f):
   return [(x+s*t*width,y+cos(TAU*i/n)*r*f,z+sin(TAU*i/n)*r*f) for i in times(n)]
  def shell(c,rows):self.skinLoop(c,[ring(u,v) for u,v in rows])
  if self.hi:
   shell(0x151a1c,[(-.48,.88),(-.421,.971),(-.324,.998),(-.197,1.),(-.181,.978),(-.166,1.),
     (.151,1.),(.172,.979),(.188,1.),(.319,.999),(.431,.977),(.492,.919),(.507,.837),(.476,.708),(.443,.651)])
   shell(0x33383a,[(.505,.883),(.511,.866)])
   shell(0x111517,[(.498,.774),(.514,.761)])
  else:shell(rubber,[(-.42,.96),(.31,1.),(.502,.884),(.486,.645)])
  shell(pale,[(.483,.681),(.504,.634),(.401,.61)])
  shell(tin,[(.402,.616),(.358,.343),(.442,.272)])
  shell(steel,[(.437,.289),(.512,.236)])
  shell(chrome if self.med else grey,[(.511,.244),(.528,.202),(.532,.002)])
  if self.hi:
   for i in range(9 if bus else 6):
    a=i*TAU/(9 if bus else 6);u=cos(a);v=sin(a)
    def hub(depth,l):return (x+depth*width*s,y+u*l*r,z+v*l*r)
    self.rod(0x1d2429,hub(.37,.488),hub(.39,.488),r*.105,9)
    self.rod(chrome,hub(.391,.328),hub(.472,.328),r*.047,6)
   shell(0x202628,[(.419,.599),(.422,.573)])
   shell(chrome,[(.468,.674),(.491,.674)])
  self.pivot=0
 def emit(self):
  n=len(self.points)
  assert 0<n<65535 and len(self.indices)>0
  base=len(blob)
  for j in range(3):
   prev=0
   for p in self.points:
    q=round(p[j]*2000)
    assert abs(q)<32767
    blob.extend(struct.pack('<H',(q-prev)&65535))
    prev=q
  for j in range(2):blob.extend(bytes(v[j] for v in self.skin))
  last=0
  for tri in self.indices:
   for i in tri:
    dx=i-last;last=i
    symbol=2*dx if dx>=0 else -1-2*dx
    while symbol>127:blob.append((symbol&127)|128);symbol>>=7
    blob.append(symbol)
  parts[self.m['id']+str(self.level)]=[base,n,3*len(self.indices),self.centres,self.stamps]
 def blender(self,col,index):
  name=f'{index+1:02} {self.m["title"]}'
  geom=bpy.data.meshes.new(name)
  geom.from_pydata([(x,-z,y) for x,y,z in self.points],[],self.indices)
  obj=bpy.data.objects.new(name,geom)
  col.objects.link(obj)
  obj.location=(4.91*(index%5-2),-15*(index//5),0)
  ids={}
  for tri in geom.polygons:
   c=self.colors[tri.vertices[0]]
   if c not in ids:
    ids[c]=len(ids);obj.data.materials.append(material(c))
   tri.material_index=ids[c];tri.use_smooth=True
  for j,(_,_,_,typ) in enumerate(self.centres):
   if not j:continue
   group=obj.vertex_groups.new(name=('Wheel' if typ>0 else 'Door')+' '+str(j))
   group.add([i for i,b in enumerate(self.skin) if b[1]==j],1,'REPLACE')
  for name in ['length','width','height','radius','frontZ','rearZ','kind']:
   obj[name]=self.m[name]
  geom.update()
  print(self.m['id'],'vertices',len(self.points),'triangles',len(self.indices))


def plate(side,y,z,width=.49):
 h=width*.227
 k.box(black,0,y,z,width+.044,h+.036,.021)
 k.label(int(side>0),0,0,y,z+.013*side,width,h)

def shoulder(color,a,b,w,d,top,base=.199,axles=None,hood=None):
 # The skirt is continuous above the wheel openings. The dark backing is
 # inset by at least half a tyre, including the steered front wheels.
 r=d['radius'];axles=d['axles'] if axles is None else axles
 bus=d['kind']=='bus';tyre=.285 if bus else .229
 k.block(black,0,.439,(a+b)*.5,(w-tyre-.023)*2,.482,b-a-.092,.081,.024,2)
 arch=r+(.068 if bus else .053)
 at=a
 for z in list(axles)+[b+arch]:
  x=z-arch
  if x>at+.011:
   q=min(x,b)
   l=q-at;mid=(q+at)*.5
   end=(at==a or q==b)
   R=min(l*.23,.148 if bus else .129) if end else .021
   first=len(k.points)
   k.block(color,0,(base+top)*.5,mid,2*w,top-base,l,R,.012,4)
   # A joint at the arch has a square end. Keep the corner radius only
   # where the outer bumper actually wraps onto the side of the vehicle.
   if k.med:
    for j in range(first,len(k.points)):
     X,Y,Z=k.points[j]
     if (at>a+.001 and Z<at+R+.001) or (q<b-.001 and Z>q-R-.001):
      if abs(X)>w-R-.001:X=(1 if X>=0 else -1)*(w-.0007)
     k.points[j]=(X,Y,Z)
   if k.med:
    k.block(0x293034,0,base+.029,mid,2*w+.023,.057,l+.002,R,.009,2)
    for s in [-1,1]:
     if not end and k.hi:
      k.box(steel,s*(w+.004),base+.115,mid,.014,.012,l)
     if l>.63:
      k.box(black,s*(w+.009),base+.193,at+.242,.012,.081,.129)
      k.box(amber,s*(w+.017),base+.194,at+.239,.008,.051,.081)
  if z>b:break
  for s in (-1,1):
   W=w*s
   rim=[]
   n=18 if k.hi else 10 if k.med else 7
   t=[(z-arch,base)]
   for j in range(n+1):
    a0=j*pi/n
    t.append((z-cos(a0)*arch,r+sin(a0)*arch))
   t.append((z+arch,base))
   for j in range(1,len(t)):
    l0,t0=t[j-1];l1,t1=t[j]
    if t1>t0 or t0>t1 or l1!=l0:
     k.face(color,(W,t0,l0),(W,t1,l1),(W,top,l1),(W,top,l0))
     k.face(rubber,(W,t0,l0),(W,t1,l1),(s*(w-tyre),t1,l1),(s*(w-tyre),t0,l0))
   if k.med:
    lines=[]
    for l,h in t:
     u=0 if h<=r else (h-r)/arch
     v=(l-z)/arch
     lines.append([(s*(w+.002),h,l),(s*(w+.022),h+u*.019,l+v*.019),(s*(w+.001),h+u*.043,l+v*.043)])
    k.skinLoop(coal if not bus else grey,lines,False,False)
   if k.hi:k.box(rubber,s*(w-tyre*.49),.226,z+arch+.033,tyre*.88,.286,.041)
  at=z+arch
 if hood is not None:
  for j,(X,Y,Z) in enumerate(k.points):
   if Z<a+hood and Y>top-.135:
    slope=max(.0,min(1.,1-(Z-a)/hood))
    k.points[j]=X,Y-.157*slope,Z
def wheels(d):
 r=d['radius'];w=d['width']*.5;bus=d['kind']=='bus'
 for j,z in enumerate(d['axles']):
  for s in (-1,1):
   width=.29 if bus else .237 if d['kind']=='pickup' else .218
   k.wheel((w-width*.5-.028)*s,r,z,r,j==0,width,bus)
   if k.hi and j>0 and d['kind']=='truck':
    k.rod(rubber,((w-width-.032)*s,r,z),((w-2*width-.025)*s,r,z),r*.976,17)

def wipers(front,low,w,lean=0):
 if not k.hi:return
 for i,s in enumerate((-1,1)):
  x=(.396*s-.059)*w
  p=lambda dx,y:(x+dx*w,low+y,front+y*lean-.037)
  k.rod(coal,p(0,.012),p(.313,.19),.011,5)
  k.rod(0x1b2024,p(.032,.156),p(.566,.209),.014,6)
  k.rod(black,p(0,0),p(0,.022),.029,8)
def mirror(w,front,height,modern=False):
 if not k.med:return
 for s in (-1,1):
  P=lambda x,y,z:(s*(w+x),height+y,front+z)
  k.rod(black,P(-.032,0,.351),P(.251,-.034,.181),.029 if modern else .038,7)
  if modern:
   k.block(steel,*P(.257,-.047,.181),.091,.089,.231,.045,.022,2)
   k.block(black,*P(.274,-.052,.308),.082,.057,.026,.012,.009,2)
  else:
   k.rod(steel,P(.246,-.026,.181),P(.273,-.417,.101),.022,7)
   k.block(coal,*P(.265,-.367,.113),.182,.364,.155,.061,.052,3)
   k.block(chrome,*P(.265,-.354,.196),.151,.258,.021,.01,.009,2)
   k.box(tin,*P(.265,-.501,.202),.148,.048,.021)
def split(begin,end,span):
 n=max(1,round((end-begin)/span));return [begin+(end-begin)*j/n for j in range(n+1)]

def glassBand(z0,z1,w,y,h,doors,deck,hybrid):
 # The windows and the dark ceramic frit have separate edges. Vertical
 # seat shadows break the reflection behind the film in the upper deck.
 if k.hi:
  # Open the actual glass envelope at street distance. The lower two
  # tiers keep a simple dark core behind the reflective panes.
  for s in [-1,1]:
   for z in [z0+.046,z1-.039]:
    k.box(black,s*(w-.039),y+h*.5,z,.071,h,.389)
 else:k.block(black,0,y+h*.5,(z0+z1)*.5,2*w-.038,h,z1-z0,.167,.014)
 for s in [-1,1]:
  zones=[(z0+.201,z1-.201)]
  if s<0:
   for door in doors:
    a,b=door-.706,door+.706
    rows=[]
    for u,v in zones:
     if a>u:rows.append((u,min(a,v)))
     if b<v:rows.append((max(b,u),v))
    zones=rows
  for x,X in zones:
   if X-x<.04:continue
   edges=split(x,X,1.347 if deck else 1.692)
   for a,b in zip(edges,edges[1:]):
    g=.039 if k.med else .05
    if b-a<g*2.1:continue
    pane=lambda u,h,d=0:(s*(w+d),y+h,u)
    mid=(a+b)*.5
    lo=.038;top=h-.041
    k.face(glass,pane(a+g,lo),pane(b-g,lo),pane(b-g,top),pane(a+g,top))
    if k.med:
     k.box(slate,s*(w+.003),y+.013,mid,.017,.039,b-a)
     k.box(0x1b2229,s*(w+.003),y+h-.061,mid,.014,.039,b-a)
    if k.hi:
     k.box(black,s*(w-.031),y+h*.5,a,.062,h,.087)
     k.box(black,s*(w-.031),y+h*.5,b,.062,h,.087)
    if k.med and b-a>.41:
     for j in range(0 if k.hi else 2 if b-a>1.39 else 1):
      q=lerp(a,b,.358+.355*j)
      k.face(0x263338,pane(q-.106,.041,.002),pane(q+.13,.041,.002),pane(q+.112,.176,.002),pane(q-.112,.194,.002))
     if b-a>1.274:
      k.box(0x222b2e,s*(w+.004),y+h*.788,mid,.018,.021,b-a-.083)
      k.box(0x354042,s*(w+.006),y+h*.878,mid+.028,.018,h*.178,.021)
   if hybrid and k.med:
    k.box(chrome,s*(w+.008),y+.014,(x+X)*.5,.016,.024,X-x)
def recessedDoor(z,w,h):
 # Clip the two side skins, skirt and tint backing to the actual opening.
 # Keep every original face outside the opening. No cap is visible through
 # the door because the stair lining and ceiling meet each cut edge.
 limits=[(2,-1,-z+.66),(2,1,z+.66),(1,-1,-.348),(1,1,h-.063),(0,1,-w+2.24)]
 indices=k.indices;k.indices=[]
 def splitPlane(poly,axis,sign,bound):
  keep=[];rest=[]
  a=poly[-1];u=a[axis]*sign-bound
  for b in poly:
   v=b[axis]*sign-bound
   if (v<0)!=(u<0):
    e=mix(a,b,u/(u-v))
    keep.append(e);rest.append(e)
   (keep if v<0 else rest).append(b)
   a=b;u=v
  return keep,rest
 for tri in indices:
  if k.colors[tri[0]]==stamp:
   k.indices.append(tri)
   continue
  poly=[k.points[j] for j in tri]
  if any(all(p[axis]*d>=edge for p in poly) for axis,d,edge in limits):
   k.indices.append(tri)
   continue
  for axis,d,edge in limits:
   poly,remain=splitPlane(poly,axis,d,edge)
   if len(remain)>=3:k.panel(k.colors[tri[0]],remain)
   if len(poly)<3:break

def busDoor(d,z,w,h,j):
 x=-w-.019
 # Front electronic fare reader and paired anti-slip edges. The sliding
 # door panels move independently of the handles and tread plate.
 if k.med:
  recessedDoor(z,w,h)
  k.light=14
  if not k.hi:k.box(0x17232b,x+2.231,(h+.322)/2,z,.062,h-.284,1.362)
  k.box(0x445058,x+1.577,.433,z,1.31,.062,1.352)
  k.box(0x515652,x+.495,.357,z,1.011,.044,1.341)
  k.box(0x686964,x+.776,.417,z,.531,.093,1.316)
  k.box(0xedbb53,x+.026,.382,z,.079,.011,1.326)
  k.box(0xc59943,x+.536,.468,z,.057,.007,1.287)
  k.box(0x777b80,x+1.113,h-.047,z,2.242,.054,1.342)
  k.box(head,x+.427,h-.077,z,.055,.016,.771)
  for a in (-1,1):
   if not k.hi:k.box(0x3b4146,x+1.095,(h+.289)/2,z+a*.657,2.262,h-.332,.046)
   else:k.box(0x3b4146,x+1.095,.742,z+a*.657,2.262,.803,.045)
   k.box(0x151b1f,x-.009,h*.5+.123,z+a*.664,.053,h-.272,.076)
   k.rod(gold,(x+.194,.394,z+a*.559),(x+.194,h-.081,z+a*.559),.022,7)
   k.rod(0xc99638,(x+.211,1.25,z+a*.553),(x+.88,1.25,z+a*.553),.018,6)
   if k.hi:
    for yy in (.43,1.23,h-.142):k.rod(steel,(x+.194,yy,z+a*.559),(x+.194,yy+.038,z+a*.653),.024,6)
  if k.hi:
   for kk in range(6):
    k.box(0x303534,x+.124+kk*.055,.383,z,.011,.006,1.285)
   k.box(0x46505a,x+2.249,1.473,z,.031,.911,.031)
   k.box(0x73797c,x+2.244,1.884,z,.031,.026,1.289)
   k.box(0x636b6c,x+2.114,.774,z,.223,.637,1.292)
   k.box(0x97a1a5,x+1.941,1.059 if not j else .587,z,.158,.038,1.288)
   for yy in (.497,.634):
    k.box(0x222932,x+1.989,yy,z,.032,.021,1.301)
   k.rod(0xf1b541,(x+.961,.472,z-.331),(x+.961,h-.079,z-.331),.021,8)
   k.rod(0xadb4b0,(x+.93,h-.123,z-.328),(x+1.928,h-.123,z-.328),.019,6)
   for n in (1.349,1.668):
    k.rod(steel,(x+n,h-.112,z-.328),(x+n,h-.229,z-.328),.013,5)
    k.line(0xeec268,[(x+n,h-.216,z-.329),(x+n-.06,h-.297,z-.329),(x+n+.061,h-.297,z-.329),(x+n,h-.216,z-.329)],.012,6)
   if j:
    # Inward-facing seats and high-contrast grab bar on the far side.
    seat=(0x1a7076,0x883d44,0x286783)[d['nose']%3]
    for m in (-1,1):
     zz=z+m*.277
     k.block(seat,x+1.786,.878,zz,.51,.134,.506,.062,.039,3)
     k.block(seat,x+1.974,1.173,zz,.126,.571,.493,.056,.049,3)
     k.block(0x39494d,x+1.81,.716,zz,.128,.271,.242,.045,.022,2)
     k.box(0xced59c,x+1.901,1.408,zz,.021,.031,.213)
    k.rod(0xeabd60,(x+1.438,.463,z+.541),(x+1.438,h-.07,z+.541),.023,7)
   else:
    # Protective driver's screen and fare cabinet in the first vestibule.
    k.block(0x455259,x+1.684,.711,z,.587,.497,1.051,.083,.056,3)
    k.block(0x214659,x+1.84,1.219,z+.394,.337,.644,.113,.047,.021,3)
    k.box(glass,x+1.389,1.476,z,.045,.991,1.015)
    for side in (-1,1):
     k.rod(0x969b98,(x+1.369,.877,z+side*.523),(x+1.369,h-.089,z+side*.523),.022,7)
    k.rod(0x92928e,(x+1.369,1.003,z-.521),(x+1.369,1.003,z+.521),.022,7)
   k.block(0x24455c,x+.182,1.34,z-.41,.154,.258,.217,.039,.021,3)
   k.light=15
   k.box(0x4ea9ca,x+.101,1.383,z-.409,.011,.095,.153)
   k.box(0xbbe6ec,x+.093,1.389,z-.415,.004,.016,.093)
   k.box(0x92cb60,x+.091,1.447,z-.406,.008,.013,.063)
   def reader(a,r):return (x+.098,1.271+cos(a)*r,z-.413+sin(a)*r)
   for b in range(10):
    k.face(0xdfe8dd,reader(b*TAU/10,.037),reader((b+1)*TAU/10,.037),reader((b+1)*TAU/10,.044),reader(b*TAU/10,.044))
 else:
  k.box(0x172224,x+.021,h*.5+.136,z,.036,h-.202,1.419)
  k.box(0x575c5a,x-.014,.386,z,.035,.058,1.418)
 k.light=0
 for s in (-1,1):
  k.uv((0,0,s,-1))
  if k.hi:
   y=h*.5+.141
   for edge in [-1,1]:
    k.box(black,x-.041,y,z+s*.341+edge*.307,.062,h-.311,.061)
    k.box(black,x-.041,y+edge*(h*.5-.206),z+s*.341,.062,.113,.622)
   p=lambda i,j:(x-.082,y+i*(h*.5-.25),z+s*.341+j*.284)
   k.face(glass,p(-1,-1),p(-1,1),p(1,1),p(1,-1))
  else:
   k.box(black,x-.041,h*.5+.123,z+s*.34,.062,h-.287,.67)
   k.box(glass,x-.078,h*.5+.141,z+s*.341,.017,h-.514,.563)
  if k.med:
   k.box(tin,x-.089,h-.099,z+s*.336,.016,.022,.58)
   k.box(0x263437,x-.091,.911,z+s*.338,.022,.073,.573)
   k.box(0x806e43,x-.091,h*.488,z+s*.143,.017,h-.723,.036)
   k.box(steel,x-.091,h-.215,z+s*.541,.012,.073,.096)
   k.box(0xe5ce63,x-.091,.321,z+s*.336,.011,.047,.579)
   if k.hi:
    for k0 in range(7):
     k.box(0x7d7160,x-.095,1.227,z+s*.27+(k0-3)*.062,.018,.027,.023)
  k.pivot=0
 k.box(black,x-.026,h+.095,z,.038,.222,1.416)
 k.label(7 if j==0 else 8,-1,x-.052,h+.099,z,.81,.14)
 if k.med and j==1:
   k.label(39,-1,x-.018,h-.417,z+.805,.174,.174)
def hvac(d,w,L):
 # Battery housings on electrics, lower radiators over the hybrid saloon.
 H=d['height'];electric=d['power']=='electric';hybrid=d['power']=='hybrid'
 roof=H-(.447 if electric else .353 if hybrid else .24)
 k.block(white,0,roof-.131,0,2*w-.096,.261,L-.104,.232,.092,4)
 if electric:units=[(-2.676,3.935,.345),(.725,2.274,.435),(3.294,2.761,.297)]
 elif hybrid:units=[(-1.473,4.821,.344),(3.636,2.42,.299)]
 else:units=[(.76,4.951,.219)]
 for z,l,h in units:
  k.block(0xc2c8c7,0,roof+h*.47,z,2*w-.351,h,l,.196,.059)
  if not k.med:continue
  k.block(0xd9dfdd,0,roof+h-.018,z,2*w-.479,.042,l-.113,.151,.018)
  for s in (-1,1):
   k.box(slate,s*(w-.171),roof+.44*h,z,.012,.316*h,l-.671)
   if k.hi:
    for i in range(8):k.box(0x9da5a5,s*(w-.162),roof+.46*h,z+(i-3.5)*(l-.718)/8,.022,.36*h,.028)
  if k.hi:
   for v in ([z-.537,z+.537] if l>3.5 else [z]):
    k.rod(0x778288,(0,roof+h,v),(0,roof+h+.02,v),.412,24)
    for j in range(-4,5):
     x=sqrt(.39**2-(j*.076)**2)
     k.box(0x3e494b,0,roof+h+.024,v+j*.076,x*2,.013,.029)


def windshield(d,a,w,base,top,upper=False):
 style=d['nose'];pitch=.023 if upper else .032 if style in (0,2) else .016
 # A broad laminated pane with shallow double curvature stays free of
 # the flat destination stencil, inset into its own rubber gasket above.
 def curve(u,h,dz=0):return (w*u,base+h,a+pitch*h+.047*u*u-.068+dz)
 q=curve
 n=16 if k.hi else 8 if k.med else 3
 left=.951 if k.med else .927
 high=top-base
 rows=[]
 for j in range(n+1):
  u=left*(-1.+2*j/n)
  rows.append([q(u,.063+(.076 if style==4 else .033)*u*u),q(u,high-.04-.026*u*u)])
 k.skinLoop(glass,rows,False,False)
 if k.med:
  for s in [-1,1]:
   k.rod(black,curve(.958*s,.017),curve(.958*s,high),.047,7)
  for j in range(n):
   u=left*(-1.+2*j/n);v=left*(-1.+2*(j+1)/n)
   k.face(0x232a2c,curve(u,high-.18,-.004),curve(v,high-.18,-.004),curve(v,high-.021,-.004),curve(u,high-.021,-.004))
 if not upper:wipers(a-.042,base+.096,w,pitch)

def frontlight(d,a,w):
 s0=d['nose'];roundL=s0 in (0,3)
 for side in (-1,1):
  x=lambda u:side*u
  q=lambda u,h,z=0:(x(u),h,a+z)
  if s0==1:
   points=[(.74,.542),(.932,.527),(1.18,.715),(1.217,.988),(.999,.844),(.79,.786)]
   k.panel(black,[q(u,h,-.019) for u,h in points])
   k.box(head,x(.962),.707,a-.029,.294,.076,.025)
   if k.med:
    k.line(head,[q(.823,.584,-.051),q(.988,.592,-.051),q(1.161,.749,-.049),q(1.189,.898,-.044)],.017,5)
    k.box(amber,x(1.081),.747,a-.043,.093,.043,.021)
  elif roundL:
   k.block(0x283133,x(.923),.638,a-.012,.535,.283,.073,.035,.027,3)
   for i in range(2):
    p=.808+.186*i
    k.rod(chrome,q(p,.65,-.051),q(p,.65,-.063),.088,14 if k.hi else 8)
    k.rod(head,q(p,.65,-.063),q(p,.65,-.072),.062,12 if k.hi else 7)
   k.box(amber,x(1.126),.661,a-.059,.052,.154,.024)
   if k.med:
    k.rod(black,q(.986,.384,-.004),q(.986,.384,-.018),.066,12)
    k.rod(white,q(.986,.384,-.019),q(.986,.384,-.026),.048,12)
  else:
   q0=[(.703,.761),(1.21,.783),(1.179,.523),(.859,.527)]
   k.panel(0x141d20,[q(u,h,-.009) for u,h in q0])
   k.panel(chrome,[q(u,h,-.014) for u,h in [(.763,.724),(1.16,.746),(1.131,.607),(.873,.589)]])
   k.box(head,x(.95),.677,a-.021,.237,.073,.027)
   k.box(amber,x(1.121),.678,a-.029,.073,.058,.019)
   if k.med:k.line(head,[q(.807,.746,-.042),q(1.139,.752,-.038),q(1.168,.707,-.039)],.012,4)
  if k.hi:
   k.box(tin,x(.72),.332,a-.023,.087,.021,.011)
   k.rod(black,q(1.016,.277,-.021),q(1.016,.277,-.029),.016,8)
def rear(d,b,w):
 style=d['nose'];double=d['double']
 top=d['height']-.087 if double else 2.801
 k.block(coat,0,(1.072+top)*.5,b-.171,w*2-.043,top-1.072,.361,.162,.026,4)
 k.block(black,0,top-.624,b+.01,2*w-.321,1.111,.071,.033,.015)
 if double or style==0:
  k.block(glass,0,top-.753,b+.053,2*w-.537,.712,.031,.012,.009)
 if double:
  k.block(black,0,2.058,b+.036,2*w-.411,1.041,.042,.017,.011)
  k.box(glass,0,1.939,b+.061,2*w-.641,.688,.022)
 # Rear window blind and a distinct display above the radiator grille.
 k.box(0x191e21,0,top-.317,b+.075,.828,.389,.042)
 k.label(63,0,0,top-.315,b+.101,.648,.298)
 if k.med:
  for s in (-1,1):
   k.box(stop,s*(w-.271),top-.063,b+.047,.228,.061,.038)
   k.box(black,s*(w-.123),.962,b+.019,.187,1.264,.065)
   if style in [0,3]:
    for i,col in enumerate([white,amber,stop,stop]):
     h=.548+i*.221
     k.rod(coal,(s*(w-.126),h,b+.046),(s*(w-.126),h,b+.078),.094,19 if k.hi else 9)
     k.light=12 if col==white else 0
     k.rod(col,(s*(w-.126),h,b+.076),(s*(w-.126),h,b+.083),.073,17 if k.hi else 8)
     k.light=0
   else:
    for h,q,c in [(.518,.094,white),(.693,.109,amber),(1.124,.648,stop)]:
     k.light=12 if c==white else 0
     k.block(c,s*(w-.13),h,b+.058,.122,q,.029,.013,.009,2)
     k.light=0
   k.box(wine,s*(w-.394),.296,b+.014,.236,.038,.018)
   k.box(steel,s*(w+.006),.279,b-.749,.022,.126,1.056)
  k.box(black,0,.779,b+.021,1.981,.58,.036)
  for i in range(9):
   k.box(steel,0,.542+i*.061,b+.046,1.904,.018,.018)
  if style!=1:
   k.box(black,0,1.215,b+.021,1.79,.187,.038)
   for i in range(3):k.box(tin,0,1.16+i*.056,b+.048,1.72,.022,.012)
  if k.hi:
   for x in [-.928,.758]:
    k.rod(white,(x,1.39,b+.037),(x,1.39,b+.051),.086,16)
   k.label(45,0,-.929,1.389,b+.059,.133,.098)
   k.label(44,0,.758,1.389,b+.058,.115,.106)
 else:
  for s in [-1,1]:k.box(stop,s*(w-.123),.951,b+.027,.162,.623,.07)
  k.box(coal,0,.637,b+.019,1.941,.578,.043)
 k.box(black,0,.364,b+.028,1.988,.048,.03)
 k.box(coal,0,1.412,b+.074,.488,.087,.028)
 if k.med:
    k.box(grey,0,1.412,b+.091,.278,.027,.016)
 plate(1,.651,b+.065,.551)

def transit(d):
 l=d['length'];a=-l/2;b=l/2;w=d['width']/2
 style=d['nose'];dd=d['double'];power=d['power'];doors=d['doors']
 height=d['height']
 roof=height-(.447 if power=='electric' else .353 if power=='hybrid' else .24)
 waist=1.132;belt=(2.421 if dd else roof-.041)
 shoulder(coat,a,b,w,d,waist)
 glassBand(a+.161,b-.229,w,waist,belt-waist,doors,False,style in (1,2))
 if dd:
  k.block(coat,0,2.557,.012,w*2,.402,l-.067,.183,.021)
  glassBand(a+.163,b-.267,w,2.747,height-2.964,[],True,style==4)
  k.block(coat,0,height-.138,0,2*w-.017,.249,l-.039,.181,.041)
  k.block(0xd1d8d8,0,height-.031,0,2*w-.321,.067,l-.511,.236,.028)
  if k.med:
   for u in (-3.227,.34,3.021):
    k.block(grey,0,height+.021,u,1.121,.049,.838,.073,.014)
  for s in (-1,1):
   if k.med:
    k.box(0xb5bdbc,s*(w+.007),2.727,0,.022,.027,l-.504)
    k.box(leaf,s*(w+.005),2.445,0,.025,.034,l-.418)
    if s<0:
     for z in ([-2.078,3.35] if style==3 else [-2.108]):
      q=lambda dz,y,offset=0:(-w-.028-offset,y,z+dz)
      k.panel(black,[q(-.531,1.931),q(.472,2.369),q(.605,3.211),q(-.489,2.861)])
      k.panel(glass,[q(-.462,2.028,.009),q(.411,2.406,.009),q(.518,3.122,.009),q(-.415,2.826,.009)])
      k.rod(0x897955,q(-.434,2.064,.015),q(.432,2.746,.015),.013,6)
   k.label(40,s,s*(w+.028),2.56,-.73,1.315,.213)
 else:hvac(d,w,l)
 headTop=2.036 if dd else 2.321
 if k.hi:
  for s in [-1,1]:
   x=s*(w-.072)
   k.block(black,x,(height+.846)*.5,a+.178,.144,height-1.241,.379,.067,.018)
   k.rod(black,(x,1.119,a-.056),(x,headTop,a-.023),.064,9)
  k.box(black,0,1.106,a,2*w-.114,.107,.212)
 if dd:
  # Black front mask joins the windscreens across the destination window.
  if not k.hi:k.block(black,0,2.622,a+.138,w*2-.063,3.021,.228,.098,.013)
  windshield(d,a-.037,w,2.549,height-.286,True)
  k.block(0x1f292c,0,2.346,a+.122,w*2-.086,.522,.328,.147,.013)
  k.box(black,0,2.584,a-.036,2*w-.101,.106,.118)
 else:
  if not k.hi:k.block(black,0,1.933,a+.124,2*w-.087,1.713,.22,.104,.017)
  else:k.block(black,0,2.736,a+.078,2*w-.026,.203,.203,.091,.018)
 windshield(d,a-.038,w,1.062,headTop)
 k.block(black,0,headTop+.179,a+.043,2*w-.111,.386,.156,.071,.027)
 k.label(31,0,0,headTop+.199,a-.052,2.166,.297)
 # Sill and lower fascia vary between the five designs.
 k.block(coat,0,1.012,a+.086,w*2-.031,.231,.199,.077,.041)
 k.block(black,0,.94,a+.047,2*w-.207,.251 if style==4 else .197,.169,.079,.013)
 k.block(steel,0,.294,a+.047,2*w-.23,.104,.123,.057,.015)
 k.block(black,0,.529,a+.019,1.242,.174,.113,.052,.026)
 if k.med:
  k.box(chrome,0,.875,a-.046,1.718,.023,.015)
  k.label(43,0,0,.964,a-.049,.69,.127)
  k.label(39,0,-.94,.943,a-.048,.13,.13)
  if style==1:k.line(chrome,[(-.516,.722,a-.034),(.0,.615,a-.036),(.516,.722,a-.034)],.019,6)
  if style==2:k.rod(chrome,(-.48,.912,a-.05),(.56,1.036,a-.05),.024,6)
  if style==3:k.rod(white,(-.638,.724,a-.041),(.638,.724,a-.041),.016,5)
  if style==4:
   k.box(black,0,.741,a-.02,1.522,.197,.058)
   k.box(chrome,0,.801,a-.064,1.315,.021,.041)
  for s in [-1,1]:
   k.box(amber,s*(w-.143),height-.231 if dd else headTop+.191,a-.023,.062,.071,.038)
   if not dd:
    k.box(chrome,s*(w+.013),2.696,.131,.023,.037,l-.716)
    k.box(0x44513c,s*(w+.009),1.112,0,.016,.023,l-.346)
   if k.hi:
    for z in split(a+.617,b-.457,1.408):
     if any(abs(z-q)<.638 for q in d['axles']) or s<0 and any(abs(z-q)<.776 for q in doors):continue
     k.box(0x445d30,s*(w+.007),.67,z,.018,.804,.013)
     k.box(steel,s*(w+.021),.911,z+.13,.031,.047,.091)
    k.box(steel,s*(w+.037),.874,b-1.346,.041,.085,.131)
   if s>0 and style in (0,2,4):
    k.box(steel,s*(w+.005),1.166,b-.84,.021,.941,1.172)
    for j in range(14 if k.hi else 6):
     z=b-1.377+j*1.076/(13 if k.hi else 5)
     k.box(tin,s*(w+.022),1.17,z,.027,.857,.026)
   k.label(40 if power=='diesel' else 41 if power=='electric' else 42,s,s*(w+.021),.804,-1.918 if s<0 else -.539,1.332,.288)
 frontlight(d,a,w);mirror(w,a,headTop+.266,style==1)
 plate(-1,.541,a-.069,.472)
 rear(d,b,w)
 for i,z in enumerate(doors):busDoor(d,z,w,2.127 if dd else 2.328,i)
 if k.hi:coachInside(d,a,b,w,belt,height,dd)
 k.block(black,-w+.043,1.921,-3.291,.14,.264,1.258,.028,.021,2)
 k.label(31,-1,-w-.031,1.921,-3.291,1.207,.237)
 wheels(d)


exec((OUT/'saloon.py').read_text())
exec((OUT/'rigid.py').read_text())
exec((OUT/'commercial.py').read_text())
exec((OUT/'assemble.py').read_text())
