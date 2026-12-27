"""Original rail vehicles and station fittings, in metres.
Blender 5.x --background --factory-startup --python cities/singapore/art/sg-rail/build.py
The .blend and the runtime buffers are made from the same mesh datablocks.
"""
import bpy,math,base64,os,struct,json,gzip
from pathlib import Path
from math import sin,cos,pi,sqrt
from mathutils import Vector
ROOT=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
DATA=bytearray();PARTS={}
METAL=1;GLASS=2;LIGHT=3;CLEAR=4;RUBBER=5;FLOOR=6;SEAT=7;LED=8;SIGN=9;TINT=10;ROOF=11
shell=0xc9d0ce;white=0xf1f3ed;ink=0x182527;dark=0x1d2224;mid=0x4c5558;rub=0x1c2120
rim=0xa2aaac;steel=0x8c969b;shine=0xbbc7ca;alu=0xc1cac8;black=0x192021
red=0xc1283c;green=0x079748;gold=0xf0cf50;mint=0x39b886;blue=0x167986;stone=0xe5e5d9
DOORS=[-8.517,-2.839,2.839,8.517];C=23.11
mats={}
def material(c,k):
 if (c,k) in mats:return mats[c,k]
 m=bpy.data.materials.new(('%02d'%k)+' · '+('%06X'%c))
 m.diffuse_color=tuple((((c>>i)&255)/255.)**2.2 for i in (16,8,0))+(.18 if k==CLEAR else 1.,)
 m.metallic=.68 if k==METAL else .1
 m.roughness=.17 if k in (METAL,GLASS,CLEAR) else .38 if k==SEAT else .57
 if k==LIGHT:
  m.use_nodes=True
  n=m.node_tree.nodes.get('Principled BSDF');n.inputs['Emission Color'].default_value=m.diffuse_color;n.inputs['Emission Strength'].default_value=2.5
 mats[c,k]=m;return m
class Kit:
 def __init__(self,name):
  self.name=name;self.pts=[];self.faces=[];self.attrib=[];self.slide=0;self.side=0
 def face(self,c,pts,k=0):
  if len(pts)<3:return
  self.faces.append(tuple(range(len(self.pts),len(self.pts)+len(pts))))
  self.pts.extend([(x,-z,y) for x,y,z in pts])
  self.attrib.append((c,k,self.slide,self.side))
 def box(self,c,p,s,k=0):
  x,y,z=p;a,b,d=[v*.5 for v in s]
  q=[(x+i*a,y+j*b,z+l*d) for l in (-1,1) for j in (-1,1) for i in (-1,1)]
  for r in ((0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)):
   self.face(c,[q[i] for i in r],k)
 def join(self,c,A,B,k=0,closed=False):
  for i in range(0 if closed else 1,len(A)):
   self.face(c,[A[i-1],A[i],B[i],B[i-1]],k)
 def rod(self,c,a,b,r,k=0,n=7,end=None,cap=False):
  a,b=Vector(a),Vector(b)
  t=(b-a).normalized()
  if t.length<.1:return
  u=t.orthogonal().normalized()
  v=t.cross(u)
  q=[u*cos(i*2*pi/n)+v*sin(i*2*pi/n) for i in range(n)]
  A=[tuple(a+t*r) for t in q];B=[tuple(b+t*(r if end is None else end)) for t in q]
  self.join(c,A,B,k,True)
  if cap:self.face(c,A[::-1],k);self.face(c,B,k)
 def tube(self,c,p,r,k=0,n=6):
  for a,b in zip(p,p[1:]):self.rod(c,a,b,r,k,n)
 def profile(self,c,points,z,Z,k=0,caps=False):
  a,b=([(x,y,t) for x,y in points] for t in (z,Z))
  self.join(c,a,b,k,caps)
  if caps:self.face(c,a[::-1],k);self.face(c,b,k)
 def faceX(self,c,x,y,z,h,d,k=0,r=0):
  if r<=0:
   self.face(c,[(x,y+h/2,z-d/2),(x,y+h/2,z+d/2),(x,y-h/2,z+d/2),(x,y-h/2,z-d/2)],k);return
  q=[]
  for j in range(4):
   a=(d/2-r)*(1 if j in (0,3) else -1)
   b=(h/2-r)*(1 if j<2 else -1)
   for t in range(4):
    u=(j+t/3)*pi*.5
    q.append((x,y+b+sin(u)*r,z+a+cos(u)*r))
  self.face(c,q,k)
 def save(self,off,hidden=False):
  o=bpy.data.meshes.new(self.name)
  o.from_pydata(self.pts,[],self.faces);o.update();o.calc_loop_triangles()
  ob=bpy.data.objects.new(self.name,o)
  bpy.context.scene.collection.objects.link(ob);ob.location=off;ob.hide_render=hidden
  if hidden:ob.hide_set(True)
  # Keep station fittings and door leaves as selectable/paintable faces.
  slots={}
  for i,(c,k,m,side) in enumerate(self.attrib):
   if (c,k) not in slots:
    slots[c,k]=len(o.materials)
    o.materials.append(material(c,k))
   o.polygons[i].material_index=slots[c,k]
  for glass in (0,1):
   idx={};verts=bytearray();tris=bytearray()
   for tri in o.loop_triangles:
    c,k,m,side=self.attrib[tri.polygon_index]
    if (k==CLEAR)!=glass:continue
    for j in tri.vertices:
     x,a,y=o.vertices[j].co
     q=(round(x*1000),round(y*1000),round(-a*1000),c>>16,(c>>8)&255,c&255,k,m,side)
     if q not in idx:
      idx[q]=len(idx);verts.extend(struct.pack('<hhhBBBBbb',*q))
     tris.extend(struct.pack('<H',idx[q]))
   if not idx:continue
   key=self.name+('_glass' if glass else '')
   PARTS[key]=[len(DATA),len(idx),len(tris)//2]
   DATA.extend(verts);DATA.extend(tris)
   print(key,len(idx),'v',len(tris)//6,'tri')
  return ob
def rolling(k,high):
 for v in [-1,1]:
  c=v*7.886
  k.box(0x2d3333,(0,-.575,c),(2.37,.556,3.08))
  for u in [-1,1]:
   z=c+u*1.169
   k.rod(0x313738,(-1.16,-.725,z),(1.16,-.725,z),.1,METAL,8)
   for s in [-1,1]:
    k.rod(0x434b4f,(s*.682,-.725,z),(s*.802,-.725,z),.402,METAL,14 if high else 8,cap=True)
    if not high:continue
    k.rod(steel,(s*.799,-.725,z),(s*.824,-.725,z),.262,METAL,12,cap=True)
    k.box(dark,(s*1.049,-.634,z),(.372,.416,.435))
    k.rod(mid,(s*1.22,-.725,z),(s*1.312,-.725,z),.151,METAL,8,cap=True)
    k.rod(rim,(s*1.29,-.725,z),(s*1.334,-.725,z),.091,METAL,8,cap=True)
    for i in range(4):
     k.rod(steel,(s*1.153,-.44+i*.051,z),(s*1.153,-.418+i*.051,z),.129,METAL,8)
    k.rod(mid,(s*1.177,-.608,z),(s*1.177,-.403,c),.052,METAL,6)
    k.rod(rub,(s*.904,-.55,c+.377*u),(s*.904,-.211,c+.377*u),.243,RUBBER,8)
  for s in [-1,1]:
   k.box(dark,(1.084*s,-.504,c),(.213,.248,2.482))
 k.box(mid,(0,-.509,0),(2.37,.529,10.994))
 for s in [-1,1]:
  k.box(dark,(1.315*s,-.241,0),(.294,.227,21.91))
  if high:
   for j in range(5):
    z=-4.493+j*2.249
    k.box(0x475355,(1.218*s,-.496,z),(.137,.478,2.109),METAL)
    for f in range(5):k.faceX(dark,1.291*s,-.618+f*.052,z,.029,1.863)
def window(k,s,y,z,w,h,high):
 # Actual opening through both aluminium skins. The reveal, rubber seal,
 # inset glass, sill and lower drainage channel are distinct surfaces.
 for i in [-1,1]:
  p=z+i*w*.5
  k.box(rub,(s*1.537,y,p),(.133,h+.04,.044),RUBBER)
  k.box(rub,(s*1.537,y+i*h*.5,z),(.133,.044,w),RUBBER)
  if high:
   k.box(white,(s*1.471,y,p+i*.045),(.048,h+.071,.061))
   k.box(alu,(s*1.477,y+i*(h*.5+.063),z),(.039,.09,w+.081),METAL)
   k.box(shine,(s*1.5945,y+i*(h*.5+.024),z),(.018,.014,w+.026),METAL)
 k.faceX(0x5b9d9b,s*1.553,y,z,h-.011,w-.011,CLEAR)
def opening(k,s,center,high):
 q=center
 for j in [-1,1]:
  k.slide=j;k.side=s
  # Twin plug leaves with separate upper and lower skins. They slide
  # away from the doorway into a pocket between the seat bulkheads.
  z=q+j*.372
  k.box(0xa2adaf,(s*1.534,.441,z),(.075,.864,.728),METAL)
  k.box(alu,(s*1.534,1.927,z),(.075,.254,.728),METAL)
  for t in (-1,1):k.box(alu,(s*1.534,1.338,z+t*.323),(.075,.936,.084),METAL)
  k.faceX(0x5c9393,s*1.547,1.338,z,.95,.585,CLEAR)
  k.box(rub,(s*1.528,1.017,z-j*.359),(.118,2.039,.035),RUBBER)
  k.box(green,(s*1.574,.329,z),(.019,.129,.721))
  k.box(red,(s*1.574,.47,z),(.019,.09,.721))
  if high:
   for t in (-1,1):
    k.box(ink,(s*1.539,1.337,z+t*.279),(.095,.946,.023),RUBBER)
    k.box(ink,(s*1.539,1.337+t*.459,z),(.095,.027,.574),RUBBER)
   k.box(gold,(s*1.489,1.179,z-j*.32),(.025,1.644,.026))
   k.faceX(0xb2392e,s*1.484,1.809,z,.091,.409)
   for a in range(3):k.faceX(0xf3e4db,s*1.482,1.787+.019*a,z,.006,.313-a*.033)
  k.slide=k.side=0
 for j in (-1,1):
  k.box(0x657173,(s*1.53,1.008,q+j*.757),(.155,2.034,.044),METAL)
 k.box(0x52595c,(s*1.571,.02,q),(.162,.033,1.521),METAL)
 if high:
  for j in range(3):k.box(0x232c2f,(s*(1.513+.042*j),.04,q),(.019,.011,1.429))
  k.box(white,(s*1.454,2.103,q),(.115,.188,1.577))
  for j in (-1,1):
   k.box(ink,(s*1.394,2.094,q+j*.551),(.014,.093,.159),RUBBER)
   k.box(0xffdb73,(s*1.385,2.097,q+j*.551),(.017,.046,.087),LED)
def bench(k,s,z,n=6):
 # Seats are extruded, doubly curved shells. Each has an independent
 # rolled front edge, lumbar curve and raised lip at the back.
 for j in range(n):
  Z=z+(j-(n-1)/2)*.477
  c=0x6896b5 if n==2 else 0x28ae9c
  last=None
  for i in range(7):
   r=(i-3)/3
   h=.018*r*r
   shape=[(.932,.392),(.922,.432+h),(.954,.458+h),(1.026,.468+h),(1.233,.445+h),(1.315,.443+h),(1.364,.477+h),(1.381,.531),(1.401,.721),(1.435,.843),(1.429,.867),(1.392,.863),(1.359,.677),(1.322,.499),(1.263,.401),(.943,.369)]
   v=[(s*(x-(.033*r*r if y>.5 else 0)),y,Z+r*.236) for x,y in shape]
   if last:k.join(c,last,v,SEAT,True)
   if i in (0,6):k.face(c,v,SEAT)
   last=v
 k.box(0xc5cdcb,(s*1.197,.301,z),(.43,.168,n*.478-.026),METAL)
 k.box(0x656e6c,(s*1.289,.124,z),(.23,.201,n*.478-.211))
 for side in (-1,1):
  b=z+side*(n*.238+.051)
  k.box(0x8db8b4,(s*1.152,1.051,b),(.508,1.216,.031),CLEAR)
  k.tube(shine,[(s*1.371,.403,b),(s*.931,.403,b),(s*.839,.471,b),(s*.823,.593,b),(s*.823,1.657,b),(s*.871,1.733,b),(s*1.365,1.733,b)],.022,METAL,8)
  k.rod(shine,(s*.823,1.415,b),(s*.823,2.181,b),.019,METAL,8)
  k.rod(shine,(s*1.365,1.733,b),(s*1.365,.405,b),.021,METAL,8)
  for h in (.487,1.697):
   k.box(steel,(s*1.361,h,b),(.071,.049,.084),METAL)
  k.rod(alu,(s*.826,1.985,b),(s*.826,2.147,b),.028,METAL,8)
  k.rod(steel,(s*.826,2.124,b),(s*.826,2.15,b),.059,METAL,8)
  k.box(0x5aa584,(s*.827,1.213,b),(.047,.368,.045))
def straphangers(k,s,z):
 k.rod(shine,(s*.826,1.966,z-1.915),(s*.826,1.966,z+1.915),.021,METAL,9)
 for j in range(6):
  b=z+(j-2.5)*.513
  k.rod(blue,(s*.826,1.967,b-.033),(s*.826,1.967,b+.033),.041,0,7,cap=True)
  k.box(0x126d63,(s*.826,1.887,b),(.021,.131,.054))
  p=[(s*.826,h,b+t) for t,h in [(0,1.837),(-.033,1.819),(-.072,1.736),(-.067,1.711),(-.042,1.704),(.042,1.704),(.067,1.711),(.072,1.736),(.033,1.819),(0,1.837)]]
  k.tube(0x15aa94,p,.013,0,6)
def body(k,high):
 rolling(k,high)
 k.box(steel,(0,-.129,0),(3.167,.231,22.116),METAL)
 k.box(0x646d6e,(0,-.014,0),(2.974,.028,22.144),FLOOR)
 section=[(-1.581,2.098),(-1.557,2.229),(-1.508,2.337),(-1.336,2.469),(-1.194,2.493),(0,2.52),(1.194,2.493),(1.336,2.469),(1.508,2.337),(1.557,2.229),(1.581,2.098)]
 k.profile(alu,section,-11.049,11.049,METAL)
 k.box(0xcad0cd,(0,2.316,0),(2.969,.147,22.09))
 for z in [-6.712,6.712]:
  k.box(steel,(0,2.556,z),(2.013,.233,5.497),METAL)
  if high:
   for t in [-1,1]:
    k.box(mid,(0,2.674,z+t*1.244),(1.653,.034,1.833))
    for i in range(14):k.box(rim,(0,2.699,z+t*1.244+(i-6.5)*.127),(1.679,.029,.066),METAL)
 for s in (-1,1):
  k.box(alu,(s*1.535,2.134,0),(.112,.172,22.129),METAL)
  k.box(0x545d61,(s*1.569,2.237,0),(.036,.083,22.124))
  for a,b in zip([-11.06]+[q+.768 for q in DOORS],[q-.768 for q in DOORS]+[11.06]):
   z=(a+b)*.5;l=b-a
   k.box(shell,(s*1.528,.451,z),(.134,.949,l),METAL)
   k.box(ink,(s*1.528,1.966,z),(.136,.188,l),GLASS)
   k.box(green,(s*1.597,.329,z),(.012,.129,l))
   k.box(red,(s*1.597,.47,z),(.012,.09,l))
   if l<2:
    k.box(ink,(s*1.528,1.395,z),(.135,1.061,l),GLASS)
    if high:
     k.box(white,(s*1.444,1.45,z),(.049,1.319,l-.011))
     k.box(0xd7dfdc,(s*1.426,1.425,z),(.071,.882,.741))
     k.faceX(0x3e8182,s*1.388,1.671,z,.217,.634)
     for i in range(5):k.faceX(0x637878,s*1.388,1.19+i*.063,z,.024,.454)
    continue
   width=l-.389
   for t in (-1,1):
    k.box(ink,(s*1.528,1.395,z+t*(l*.5-.096)),(.135,1.075,.193),GLASS)
   window(k,s,1.396,z,width,.958,high)
   if high:
    k.box(white,(s*1.436,.438,z),(.043,.854,l-.008))
    k.box(white,(s*1.433,1.986,z),(.047,.239,l-.012))
    bench(k,s,z);straphangers(k,s,z)
   else:k.box(0x38a394,(s*1.177,.422,z),(.536,.151,2.921),SEAT)
  for z in DOORS:opening(k,s,z,high)
  if high:
   k.box(white,(s*.993,2.202,0),(.719,.115,22.03))
   k.box(0xc1cbcb,(s*.632,2.214,0),(.244,.087,22.06),METAL)
   for x in [.81,1.202]:k.box(0xfbf9e4,(s*x,2.137,0),(.107,.021,22.006),LIGHT)
   for i in range(6):k.box(mid,(s*(.541+.036*i),2.166,0),(.013,.012,21.96))
   for i in range(12):k.box(0x89949a,(s*.987,2.126,(i-5.5)*1.819),(.573,.016,.024),METAL)
   for z in DOORS:
    k.box(gold,(s*1.349,.005,z),(.054,.008,1.487))
    k.box(0x89918f,(s*1.348,2.04,z),(.052,.248,.837))
    k.box(ink,(s*1.319,2.052,z),(.017,.19,.79))
   k.box(0x757e7f,(s*.422,2.228,0),(.069,.01,22.08))
 for z in [-5.678,0,5.678]:
  if high:
   for s in [-1,1]:
    x=s*.349
    k.rod(alu,(x,0,z),(x,2.205,z),.021,METAL,10)
    k.rod(mint,(x,.984,z),(x,1.584,z),.023,0,9)
    for h in [.012,2.17]:k.rod(shine,(x,h,z),(x,h+.041,z),.061,METAL,9,cap=True)
   k.rod(shine,(-.349,2.132,z),(.349,2.132,z),.028,METAL,9)
 for s in [-1,1]:
  for t in [-1,1]:
   k.box(0xe1e7df,(s*1.129,1.078,t*11.011),(.762,2.18,.102))
   k.box(ink,(s*.783,1.067,t*11.198),(.113,2.19,.307),RUBBER)
  k.box(0xc6d1d2,(0,2.173,s*11.012),(1.59,.127,.12))
def gangway(k):
 k.box(steel,(0,-.046,0),(1.602,.092,1.171),METAL)
 for j in range(9):
  w=1.246+(j%2)*.08
  q=(j-4)*.126
  k.box(dark,(0,2.248,q),(w*2,.227,.142),RUBBER)
  for s in [-1,1]:
   k.box(0x313838,(s*(w-.264),1.044,q),(.532,2.232,.142),RUBBER)
   k.box(0x424b4c,(s*(.748-.015*(j%2)),1.052,q),(.106,2.103,.132),RUBBER)
  k.box(rim,(0,.002,q),(1.413,.009,.019),METAL)
def cab(k,high):
 # Front surround is lofted through seven transverse sections, with
 # windscreen return, shoulder fairing, lip and recessed coupler.
 levels=[(-.652,1.154,-11.404),(-.571,1.314,-11.543),(-.378,1.49,-11.621),(-.12,1.548,-11.719),(.324,1.571,-11.733),(.426,1.589,-11.739),(.761,1.593,-11.776),(.997,1.605,-11.778),(1.694,1.599,-11.619),(2.11,1.547,-11.498),(2.344,1.381,-11.352),(2.48,1.145,-11.207)]
 prev=None
 for j,(y,w,z) in enumerate(levels):
  hoop=[]
  for i in range(-12,13):
   t=i/12.;l=abs(t)
   hoop.append((w*sin(t*pi*.5),y,z+(-11.019-z)*l**2.96))
  if prev:
   c=[black,ink,dark,0x202c2e,0x303639,green,red,0x20292b,0x122527,0x102326,0x1f3031,0xcbcfca][j]
   k.join(c,prev,hoop,GLASS if j in (8,9,10) else 0)
  prev=hoop
 k.box(0x334146,(0,1.055,-10.932),(2.843,2.422,.167))
 k.box(0x89a1a8,(0,1.417,-10.839),(1.123,.773,.033),GLASS)
 for s in [-1,1]:
  k.tube(0xcad2d1,[(s*.589,-.021,-11.696),(s*.593,.969,-11.756),(s*.563,2.106,-11.486),(s*.481,2.232,-11.411)],.029,METAL)
  k.rod(dark,(s*1.017,.23,-11.498),(s*1.017,.23,-11.707),.171,RUBBER,12,cap=True)
  k.rod(0xfff5cf,(s*1.017,.23,-11.692),(s*1.017,.23,-11.722),.115,LIGHT,12,cap=True)
  k.rod(0xcc4d38,(s*1.244,.17,-11.508),(s*1.244,.17,-11.627),.058,LED,10,cap=True)
  if high:
   k.rod(0x303a3b,(s*1.137,.099,-11.642),(s*1.162,.022,-11.664),.061,RUBBER,7)
   k.rod(0x738180,(s*.881,.038,-11.727),(s*1.145,.068,-11.671),.012,METAL,6)
   k.rod(0xbecac6,(s*.626,.122,-11.748),(s*.626,.911,-11.79),.021,METAL)
   k.rod(black,(s*.676,1.104,-11.745),(s*1.018,1.694,-11.571),.021,RUBBER)
   k.rod(black,(s*.696,1.423,-11.663),(s*1.287,1.878,-11.483),.017,RUBBER)
 k.box(0x202828,(0,-.32,-11.635),(1.196,.476,.231))
 k.box(mid,(0,-.422,-11.885),(.348,.227,.493),METAL)
 k.box(dark,(0,-.413,-12.138),(.427,.247,.102))
 k.box(rim,(0,-.058,-11.747),(1.154,.061,.116),METAL)
 k.box(black,(0,2.021,-11.557),(.96,.183,.092),RUBBER)
 if high:
  k.box(0x262d30,(0,.079,-11.717),(.781,.134,.068))
  for j in range(3):k.box(steel,(0,.048+j*.034,-11.755),(.668,.011,.014),METAL)
  k.rod(steel,(-.384,-.495,-11.774),(.384,-.495,-11.774),.026,METAL,7)
  for side in (-1,1):
   k.box(black,(side*.347,-.323,-11.756),(.183,.104,.063),RUBBER)
   k.rod(steel,(side*.356,-.388,-11.784),(side*.356,-.516,-11.784),.016,METAL,6)
   k.box(steel,(side*.509,.233,-11.724),(.039,.151,.062),METAL)
def distant(k):
 k.box(0x8d999b,(0,-.371,0),(2.754,.57,21.612))
 k.box(shell,(0,.35,0),(3.177,1.111,22.501))
 k.box(ink,(0,1.475,0),(3.177,1.147,22.501),GLASS)
 k.box(rim,(0,2.199,0),(3.124,.35,22.487),METAL)
 for s in [-1,1]:
  k.faceX(red,s*1.592,.47,0,.124,22.49);k.faceX(green,s*1.592,.312,0,.19,22.49)
  for z in DOORS:k.faceX(alu,s*1.593,1.447,z,1.173,1.52,METAL)

def station(k,timber=False,details=True):
 # 11.555 m prefabricated canopies. The alternate clerestory profile
 # is used for the pitched Malay-inspired roof over Eunos station.
 A=C/4
 def eave(u):
  return 4.167+3.471*(1-abs(u)) if timber else 3.909+2.819*sqrt(max(.002,1-u*u*.975))
 def cover(u,z,h=0):return (u*11.946,eave(u)+h,z)
 N=16 if timber else 40
 roofBorder=0xaf5439 if timber else 0xa5aaa3
 tint=0xd9d4c5 if not timber else 0xc69867
 frame=0x664735 if timber else 0xe7e6d9
 for i in range(N):
  a=i*2/N-1;b=(i+1)*2/N-1
  k.face(roofBorder if timber else 0xe0e1d9,[cover(a,-A),cover(b,-A),cover(b,A),cover(a,A)],ROOF)
  k.face(tint,[cover(a,-A,-.163),cover(b,-A,-.163),cover(b,A,-.163),cover(a,A,-.163)])
  for v in (A,-A):
   k.face(0xb4b6aa,[cover(a,v),cover(b,v),cover(b,v,-.163),cover(a,v,-.163)],METAL)
  for u in [a,b] if i==N-1 else [a]:
   k.box(0x79857f if not timber else 0x713c28,cover(u,0,.013),(.052,.046,A*2),METAL)
  if details:
   k.rod(frame,cover(a,0,-.31),cover(b,0,-.31),.145,0,8)
   k.rod(frame,cover(a,0,-.604),cover(b,0,-.604),.073,0,7)
   if i%2==0:k.rod(frame,cover(a,0,-.31),cover(b+2/N,0,-.604),.037,0,5)
   else:k.rod(frame,cover(a,0,-.604),cover(b,0,-.31),.033,0,5)
 for s in (-1,1):
  k.box(frame,cover(s,0,-.157),(.186,.402,2*A),METAL)
  k.box(steel,cover(s,0,-.327),(.294,.154,2*A),METAL)
  if details:
   for t in (.155,.522,.776,.93):k.box(frame,cover(t*s,0,-.226),(.132,.193,A*2))
   k.box(0x506061,(s*4.005,3.653,0),(.212,.144,2*A),METAL)
   k.box(0xfff8d4,(s*4.005,3.565,0),(.182,.072,2*A-.096),LIGHT)
   for j in [-1,1]:k.rod(steel,(s*4.005,3.63,j*A*.57),(s*4.005,eave(.33)-.11,j*A*.57),.025,METAL)
   k.box(frame,(s*2.653,2.136,0),(.334,4.271,.355))
   k.box(0x717677,(s*2.653,.463,0),(.382,.926,.409))
   k.box(0x707d7b,(s*2.653,1.017,0),(.403,.084,.431),METAL)
   k.box(frame,(s*2.653,4.053,0),(.473,.458,.465))
   k.rod(frame,(s*2.653,4.011,0),cover(s*.527,0,-.576),.194,0,8)
   k.rod(frame,(s*2.653,4.011,0),cover(s*.052,0,-.576),.139,0,8)
   k.rod(frame,(s*2.653,4.011,0),cover(s*.25,0,-.498),.138,0,8)
   k.rod(frame,(s*2.653,4.011,0),(s*4.005,3.699,0),.055,0,7)
  else:k.box(frame,(s*2.653,2.863,0),(.39,5.726,.424))
def platformDoor(k,full=False):
 # Offset from platform edge. +X is towards the track. Leaf motion and
 # platform gate motion are keyed to the same dwell cycle in the game.
 span=5.678;w=.91;top=2.658 if full else 1.434
 for j in (-1,1):
  q=j*(w+span*.5)*.5
  k.box(0x858f8d,(0,.23,q),(.139,.46,span*.5-w),METAL)
  k.box(0xced4ce,(0,.447,q),(.149,.071,span*.5-w),METAL)
  k.box(0x5e686e,(0,top-.08,q),(.149,.124,span*.5-w),METAL)
  k.faceX(0x5d927f,0,(top+.38)*.5,q,top-.536,span*.5-w,CLEAR)
  for z in [j*.941,j*2.793]:k.box(0x555e5d,(0,top*.5,z),(.193,top,.097),METAL)
  k.box(gold,(0,top,j*1.208),(.198,.065,.532))
  k.box(black,(-.109,top-.176,j*1.267),(.043,.213,.476))
  k.box(0x047d5d,(-.137,top-.162,j*1.445),(.024,.081,.063),LIGHT)
  k.box(0xe09c26,(-.137,top-.162,j*1.321),(.025,.081,.068),LED)
  k.slide=j;k.side=1
  k.box(steel,(-.128,.138,j*.456),(.081,.266,.909),METAL)
  k.box(gold,(-.128,top-.082,j*.456),(.087,.143,.914))
  k.faceX(0x83aba1,-.126,top*.5,j*.456,top-.303,.899,CLEAR)
  k.box(black,(-.128,top*.5,j*.044),(.093,top-.081,.08),RUBBER)
  k.box(0xc3c9c0,(-.128,top*.5,j*.878),(.081,top-.128,.061),METAL)
  k.faceX(0xd23236,-.171,.846,j*.126,.082,.159)
  k.slide=k.side=0
 if full:
  k.box(0x294143,(-.042,2.918,0),(.334,.568,span))
  k.box(0xf3f6e6,(-.218,2.8,0),(.022,.411,3.411),LIGHT)
def seatBank(k):
 for j in (-1,0,1):
  q=j*.581
  k.profile(0x8a9ca1,[(-.27,.418),(-.257,.476),(.071,.431),(.166,.474),(.175,.477),(.229,.754),(.262,.763),(.22,.414),(.07,.383),(-.241,.413)],q-.266,q+.266,METAL,True)
  for t in range(8):k.box(0x475759,(-.117+.028*t,.461-t*.002,q),(.014,.008,.358))
 k.box(steel,(0,.331,0),(.151,.122,1.64),METAL)
 for s in (-1,1):
  k.box(steel,(0,.174,s*.524),(.153,.341,.121),METAL)
  k.box(steel,(0,.021,s*.524),(.43,.046,.217),METAL)
  k.tube(shine,[(-.113,.426,s*.842),(-.162,.568,s*.842),(-.132,.634,s*.842),(.233,.658,s*.842)],.024,METAL)
def make(name,fn,location=(0,0,0),hidden=False):
 k=Kit(name);fn(k);return k.save(location,hidden)
def railPreview():
 make('saloon',lambda k:body(k,True),(-8.3,0,0))
 make('front',lambda k:cab(k,True),(-8.3,0,0))
 make('vestibule',gangway,(-8.3,-11.555,0))
 make('commuter',lambda k:body(k,False),(-8.3,-C,0))
 make('pilot',lambda k:cab(k,False),(-8.3,-C,0),True)
 make('distance',distant,(-8.3,-C*2,0),True)
 make('vault',station)
 make('pavilion',lambda k:station(k,True),(35,0,0))
 make('canopy',lambda k:station(k,False,False),(0,-C,0),True)
 make('gable',lambda k:station(k,True,False),(35,-C,0),True)
 make('screen',platformDoor,(6.55,0,0))
 make('wall',lambda k:platformDoor(k,True),(35,-7,0))
 make('seating',seatBank,(2.03,0,0))
 k=Kit('concourse')
 k.box(0xc4bdad,(0,-5.5,0),(13.054,.772,35.2))
 k.box(0xe7ce67,(-5.953,-5.5,.394),(.492,.028,35.2))
 k.box(0xe7ce67,(5.953,-5.5,.394),(.492,.028,35.2))
 k.save((0,0,-.411))
 scene=bpy.context.scene
 scene.world=bpy.data.worlds.new('Quay light');scene.world.color=(.46,.53,.61)
 bpy.ops.object.light_add(type='SUN',location=(-7,-21,19))
 sun=bpy.context.object;sun.data.energy=3.;sun.rotation_euler=(.29,-.28,-.38)
 bpy.ops.object.camera_add(location=(1.16,16.08,1.64))
 cam=bpy.context.object;cam.rotation_euler=(Vector((-3.12,-2,1.39))-cam.location).to_track_quat('-Z','Y').to_euler()
 cam.data.lens=28;scene.camera=cam
 for s in bpy.context.screen.areas:
  if s.type=='VIEW_3D':s.spaces.active.shading.color_type='MATERIAL';s.spaces.active.region_3d.view_perspective='CAMERA'
 bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'EastWest.blend'),compress=True)
 city_parts={'vault','pavilion','canopy','gable','seating','concourse'}
 repository=ROOT.parents[3]
 for target,scenery in [(ROOT/'parts.js',True),(repository/'plugins/rail/parts.js',False)]:
  packed=bytearray()
  index={}
  for name,(offset,count,size) in PARTS.items():
   if (name.removesuffix('_glass') in city_parts)!=scenery: continue
   index[name]=[len(packed),count,size]
   packed.extend(DATA[offset:offset+count*12+size*2])
  data=base64.b64encode(gzip.compress(bytes(packed),6,mtime=0)).decode('ascii')
  target.write_text('// Generated by Blender from cities/singapore/art/sg-rail/build.py\nexport const parts='+json.dumps(index,separators=(',',':'))+'\nexport const bytes="'+data+'"\n')
  print('Packed runtime geometry',target,len(packed),len(data))
railPreview()
