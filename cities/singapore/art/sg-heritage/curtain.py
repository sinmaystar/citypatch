"""Unitised office facades. Frames are based on the measured floor perimeter.
A single wall slice is a pair of corresponding segments at adjacent floor
heights, possibly sloping. Each panel gets its own flat or bowed normal.
"""
from civic import *
from math import atan2, sqrt
aluminium='c4c6c62'
chrome='a3aaac2'
satin='dededc2'
anodised='565d632'
bronze_glass='4446469'
coated='6279879'
spandrel='4055679'
seal='252e342'
rng=random.Random(748257)
mix=lambda a,b,t:a+(b-a)*t
def facet(f,a,b):
 # A local frame along a plan edge, +b towards the observer.
 dx=b[0]-a[0];dy=b[1]-a[1]
 return f.sub((a[0]+b[0])/2,(a[1]+b[1])/2,atan2(-dy,dx)),hypot(dx,dy)
def shade(f,a,b,c=chrome,w=.09,d=.142,level=1):
 # Fold along a structural edge including sloped rolled-aluminium covers.
 v=Vector(b)-Vector(a)
 n=Vector((-v.y,v.x,0))
 if n.length<.01:n=Vector((0,1,0))
 n.normalize()
 k=v.cross(n).normalized()
 def vert(p,x,y):return f.p(*(Vector(p)+n*x*(d/2)+k*y*(w/2)))
 v=[vert(x,i,j) for x in (a,b) for i,j in [(1,-1),(-1,-1),(-1,1),(1,1)]]
 f.use(level,'Unitised cover caps').part.piece(v,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],c)
def cassette(f,a,b,A,B,y,t,n=None,h=.25,vision=coated,opaque=spandrel,joints=True,spacing=1.51,bars=anodised,level=1):
 # The spandrel is a separate panel, not painted into the vision glass.
 width=hypot(b[0]-a[0],b[1]-a[1])
 width2=hypot(B[0]-A[0],B[1]-A[1])
 if max(width,width2)<.09:return
 count=n or max(1,round(.5*(width+width2)/spacing))
 def v(x,q):
  return (mix(mix(a[0],b[0],x),mix(A[0],B[0],x),q),mix(mix(a[1],b[1],x),mix(A[1],B[1],x),q),mix(y,t,q))
 l=rng.choice([.99,1,1,1,1.02])
 f.use(0,'Spandrel panels')
 if h>0:f.face(col(opaque,l),[v(0,0),v(1,0),v(1,h),v(0,h)])
 if h>=1:return
 f.use(0,'Unitised glazing')
 lev=1
 for i in range(count):
  p=i/count;r=(i+1)/count
  if i==0 or rng.random()<.236:lev=rng.choice([.921,.977,.998,1.,1.031,1.071])
  f.face(col(vision,lev*rng.choice([.981,1.,1.,1.018])),[v(p,h),v(r,h),v(r,1),v(p,1)])
 if not joints:return
 f.use(level,'Mullions')
 # Narrow extruded fins are continuous over spandrels and glazing. Use
 # two folds with a different orientation for the edge of the profile.
 for i in range(1,count):
  u=i/count
  j=.027/max(.12,width)
  dx=-(b[1]-a[1])/max(width,.01);db=(b[0]-a[0])/max(width,.01)
  x,q,z=v(u,0);X,Q,Z=v(u,1)
  p=(x+dx*.063,q+db*.063,z)
  r=(X+dx*.063,Q+db*.063,Z)
  f.face(bars,[v(u-j,0),p,r,v(u-j,1)])
  f.face(col(bars,.811),[p,v(u+j,0),v(u+j,1),r])
 if h>0:
  shade(f,v(0,h),v(1,h),bars,.066,.134,level)
def fillet(w,d,r,k=5):
 # Plan is ordered towards +x on the front, then into the building at right.
 corners=[]
 for j in range(4):
  a=pi/2*(1-j);u=(1 if j<2 else -1)*(w/2-r);b=(1 if j in (0,3) else -1)*(d/2-r)
  corners+= [(u+r*cos(a-i*pi/(2*k)),b+r*sin(a-i*pi/(2*k))) for i in range(k+1)]
 return corners
def pairs(q):
 return zip(q,q[1:]+q[:1])
def terrace(f,c,w,d,r,z,h,k=5,level=0):
 f.use(level,'Terrace edge')
 plan=fillet(w,d,r,k)
 n=len(plan)
 pts=[f.p(x,b,y) for y in [z,z+h] for x,b in plan]
 tris=[tuple(reversed(range(n))),tuple(range(n,n+n))]
 tris+=[(j,(j+1)%n,(j+1)%n+n,j+n) for j in range(n)]
 f.part.piece(pts,tris,c)
def grilles(f,u,b,y,w,h,n,c=chrome,d=.21):
 f.use(1,'Shadow boxes').box('242b2d',u,y+h/2,b,w,h,.14)
 f.use(2,'Ventilation blades')
 for j in range(n):
  f.box(c,u,y+h*(j+.5)/n,b+.093,w,.451*h/n,d)
 for s in [-1,1]:f.box(c,u+s*w*.5,y+.5*h,b+.095,.091,h+.11,d+.052)
def lobby(f,u,b,z,w,h,n,pane='394c539',spacing=2,trim=anodised,bright=True):
 f.use(0,'Entrances').box(pane,u,z+h/2,b-.111,w,h,.21)
 f.use(1,'Double-height entries')
 for a in range(n+1):
  f.box(trim,u+w*(a/n-.5),z+h/2,b+.063,.095,h,.22)
 for q in range(spacing):
  f.box(trim,u,z+(q/spacing)*h+.052,b+.046,w,.133,.216)
 f.box(satin,u,z+h,b+.195,w,.18,.69)
 if bright:
  f.use(2,'Recessed downlights')
  for j in range(n):
   f.box('ffe2ad4',u+w*((j+.5)/n-.5),z+h-.082,b+.178,.168,.026,.112)
def doors(f,u,b,z,w=3.76,h=3.1,frame=chrome):
 f.use(1,'Thresholds')
 f.box('2733381',u,z+h/2,b+.04,w,h,.09)
 for s in [-1,0,1]:
  f.box(frame,u+s*w/2,z+h/2,b+.097,.094,h,.104)
 for y,d in [(0,.126),(h,.109),(h+.208,.09)]:f.box(frame,u,z+y,b+.11,w+.11,d,.144)
 f.use(2,'Door fittings')
 for s in [-1,1]:
  x=u+s*.208
  f.box(frame,x,z+1.22,b+.284,.039,1.063,.056)
  for a in [-1,1]:f.box(frame,x,z+1.22+.416*a,b+.214,.04,.037,.108)
  f.box('dddcd65',u+s*w*.25,z+1.387,b+.11,w*.5-.19,.037,.017)
def hedge(f,u,b,z,w,h,d,step=.44):
 # Loosely pruned multilayer clusters in a ground or suspended planter.
 # Different upper and lower blade sizes break up straight roof edges.
 f.use(1,'Planter shrubs')
 n=max(1,int(w/step))
 for i in range(n):
  x=u+w*((i+.5)/n-.5)
  a=rng.uniform(.74,1.14);c=rng.choice(['536735','677044','425334','485e3b','445437'])
  v=rng.uniform(-.119,.119)*d+b
  f.lathe(c,x,v,[(z,.09),(z+h*.419*a,d*.442),(z+h*.793*a,d*.414),(z+h*a,d*.149)],6)
 f.use(2,'Shrub leaves')
 for j in range(n*19):
  x=u+rng.uniform(-w/2,w/2)
  a=rng.uniform(.3,1.04)*h+z
  r=rng.uniform(.19,.467)*d
  k=rng.random()*tau;v=b+r*cos(k);x+=r*sin(k)
  clr=rng.choice(['596b3c','394c24','677c40','506739','7c894a','385333'])
  dx=.097*cos(k);db=-.097*sin(k)
  f.face(clr,[(x,v,a-.12),(x+dx,v+db,a+.04),(x+.193*sin(k),v+.193*cos(k),a+.149),(x-dx,v-db,a+.053)])
