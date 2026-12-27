"""Two-centred arches, hood moulds and leaded windows for the former chapel."""
from civic import *
from math import atan2
wall='ebe9e35'
dress='f3f0e95'
lime='e9e6de5'
chalk='faf8f25'
grey='b4b6b25'
slate='70757a2'
shutter='ddd5c23'
shadow='777d7b'
lead='44484d2'
brass='b999612'
stone='b2ada28'
# Material 12 is an illuminated glass pane. Lead cames, mullions and
# shutters are opaque geometry, on both sides of the window recess.
chroma=['27446812','4d6a9412','b4804912','782f3812','86453c12','54776012','64808e12','b5a07112']
def ogive(r,rise,n):
 k=(rise*rise-r*r)/(2*r)
 angle=atan2(rise,k)
 v=[(max(0,(r+k)*cos(j*angle/n)-k),(r+k)*sin(j*angle/n)) for j in range(n+1)]
 v[-1]=(0,rise)
 return [(-x,y) for x,y in v[:-1]]+v[::-1]
def lancet(e,c,u,b,z,r,rise,d,t=.116,n=9,fill=False):
 path=ogive(r,rise,n)
 if not fill:path+=ogive(max(r-t,.007),max(.008,rise-t*1.231),n)[::-1]
 # The outer profile runs from the left spring to the crown, then right.
 poly(e,c,u,b,d,[(x,z+y) for x,y in reversed(path)])
def spandrel(e,u,b,z,r,rise,h,d,c=wall,n=10):
 path=ogive(r,rise,n)+[(r,h-z),(-r,h-z)]
 poly(e,c,u,b,d,[(x,z+y) for x,y in path])
def jambs(e,u,b,bottom,spring,r,rise,t,d,mould=dress,steps=3,quality=2):
 H=spring-bottom
 for j in range(steps):
  R=r+.081*j;V=rise+.099*j;B=b+.042*j
  colour=[mould,lime,chalk,grey][j%4]
  e.use(min(quality,1+j),'Rebated archivolts')
  lancet(e,colour,u,B,spring,R+.116,V+.132,d-.036*j,.126 if j==0 else .082,9)
  for s in [-1,1]:
   e.box(colour,u+s*(R+.052),bottom+H/2,B,.132 if not j else .093,H,max(.058,d-.036*j))
   if j==0 and t>.125:
    e.lathe(mould,u+s*(R+.063),B+d/2,[(bottom,.071),(spring-.14,.066),(spring-.113,.106),(spring,.116)],8)
def roundel(f,c,u,b,z,r,n=16,d=.034):
 path=[(r*cos(tau*i/n),z+r*sin(tau*i/n)) for i in range(n)]
 poly(f,c,u,b,d,path)
def foil(f,u,b,z,r=.193,n=4,mould=chalk,dark=grey,level=2):
 # Extruded clover relief, a continuous edge around the four lobes.
 f.use(level,'Recessed quatrefoils')
 def path(R):
  for j in range(6*n):
   a=j*tau/(6*n)
   t=R*(.845+.155*cos(a*n-(pi/2)*n))
   yield (t*cos(a),z+t*sin(a))
 poly(f,dark,u,b,.044,list(path(r)))
 poly(f,mould,u,b+.026,.031,list(path(r*.731)))
def quatrefoil_band(f,a,b,z,r,n,c=wall,solid=False):
 count=max(1,n)
 for j in range(count):
  u=a[0]+(a[1]-a[0])*(j+.5)/count
  if solid:
   f.use(2,'Roundels').box(c,u,z,b-.137,r*2.436,r*2.223,.239)
  foil(f,u,b,z,r)
def tuft(e,x,b,z,scale,rich=False,base=wall):
 # Capitals have curved lobes and separate petal points with a turned lip.
 e.use(1,'Collars')
 e.lathe(base,x,b,[(z-.488*scale,.162*scale),(z-.435*scale,.19*scale),
     (z-.386*scale,.159*scale),(z-.269*scale,.169*scale),(z-.133*scale,.247*scale),
     (z-.071*scale,.251*scale),(z-.029*scale,.286*scale),(z+.012*scale,.284*scale)],10)
 e.use(2,'Foliate capitals')
 count=10 if rich else 7
 phase=sin(z*1.27+x*3.7)*.24
 for k in range(count):
  a=k*tau/count+phase
  e2=e.sub(x,b,a)
  l=scale*(.991+.037*cos(a*3.63+.45))
  def p(u,b,h):return (u*l,b*l,z+h*l)
  e2.rod(chalk,p(0,.14,-.411),p(0,.264,-.162),.037*l,5,.079*l)
  if rich:
   e2.rod(dress,p(0,.262,-.154),p(0,.334,-.233),.069*l,5,.021*l)
   for s in [-1,1]:
    e2.rod(lime,p(0,.164,-.36),p(.084*s,.277,-.239),.047*l,4,.024*l)
def colonette(e,x,b,y,top,r=.158,rich=False):
 e.use(1,'Engaged columns')
 e.lathe(dress,x,b,[(y,r*1.484),(y+r*.792,r*1.397),(y+r*.982,r*1.606),(y+r*1.213,r*1.34),
                    (y+r*1.416,r),(top-r*.691,r*.951)],10)
 tuft(e,x,b,top,r/.152,rich)
def finial(e,x,b,y,h,r,cross=False):
 e.use(1,'Gabled pinnacles')
 e.box(lime,x,y+h*.176,b,r*1.75,h*.361,r*1.75,.069)
 e.box(dress,x,y+h*.348,b,r*1.991,.123*h,r*1.991,.03)
 e.taper(chalk,x,y+.384*h,b,r*2.048,h*.54,r*2.048,.063,.062)
 e.lathe(brass if cross else dress,x,b,[(y+h*.861,.046),(y+.936*h,.087),(y+.981*h,.035),(y+1.03*h,.021)],7)
 if cross:
  e.box(brass,x,y+h*1.08,b,.041,h*.254,.049)
  e.box(brass,x,y+h*1.118,b,h*.131,.049,.042)
def shutters(e,x,b,y,w,h,n=2):
 # A pale opening stile, raised rails, a darker lower return and a
 # rolled (frequency-filtered) profile in each of the six louvred fields.
 e.use(1,'Recessed shutters')
 e.box('78766a',x,y+h/2,b-.044,w,h,.099)
 for j in range(n):
  xx=x+w*((j+.5)/n-.5)
  e.box(shutter,xx,y+h/2,b+.017,w/n-.024,h-.031,.066)
  for i in range(3):
   Y=y+h*(i+.5)/3
   e.use(2,'Louvre leaves')
   e.box('bfb8a610',xx,Y,b+.061,w/n-.116,h/3-.119,.056)
   for delta in [-1,1]:e.box('e3dcc93',xx+delta*(w/n-.071)/2,Y,b+.092,.065,h/3,.071)
   e.box('e7dfcc3',xx,Y-h/6+.045,b+.083,w/n-.029,.091,.086)
  e.box(lime,xx,y+h-.042,b+.063,w/n-.022,.093,.077)
def patterned(f,x,b,base,w,h,index=0):
 # Diamond quarries, narrow clear borders and small ruby bosses. The
 # flower/light ordering changes with each individual stained-glass lancet.
 f.use(1,'Leaded light')
 f.box('29426512',x,base+h/2,b,w,h,.051)
 f.use(2,'Glass quarries')
 n=max(3,round(h/(w*.657)))
 for j in range(n):
  z=base+h*(j+.5)/n
  t=h/n
  c=chroma[(j+index*3)%len(chroma)] if j%3 else '59708012'
  poly(f,c,x,b,.087,[(-w*.447,z),(0,z-t*.479),(w*.447,z),(0,z+t*.479)])
  if j%2:
   poly(f,'cf9b5512',x,b,.102,[(0,z-t*.297),(w*.198,z),(0,z+t*.289),(-w*.198,z)])
  if j%4==2:f.box(lead,x,z+t*.51,b,w,.047,.129)
 for s in [-1,1]:
  f.box('b99a6412',x+s*w*.433,base+h/2,b,.047,h,.099)
  f.box(lead,x+s*w*.498,base+h/2,b,.054,h,.137)
def tracery(e,x,b,y,r,rise,step=0):
 e.use(1,'Trefoiled fanlights')
 lancet(e,'26344112',x,b,y,r,rise,.116,n=10,fill=True)
 for s in [-1,1]:
  X=x+s*r*.493
  lancet(e,lime,X,b,y,.484*r,rise*.45,.217,.065,6)
  for j in [-1,1]:
   e.use(2,'Lead mullions')
   e.rod(lead,(X+j*r*.344,b+.067,y+.02),(X,b+.067,y+.466*rise),.019,5)
 e.use(2,'Rose mullions')
 R=min(.404*r,.239*rise)
 roundel(e,'50749412',x,b,y+.566*rise,R,16,.139)
 for s in [-1,1]:
  ring(e,dress,x,y+.566*rise,b+s*.089,R+.041,.061,.106,16)
  for j in range(4):
   a=pi*j/4
   X=R*cos(a);V=R*sin(a)
   e.rod(lead,(x-X,b+s*.074,y+.566*rise-V),(x+X,b+s*.074,y+.566*rise+V),.016,4)
def light(e,x,b,bottom,spring,r,rise,shut=False,step=0,thick=.42):
 jambs(e,x,b+thick/2-.047,bottom,spring,r,rise,.094,.249,steps=2)
 jambs(e,x,b-thick/2-.041,bottom,spring,r,rise,.106,.202,steps=1)
 e.use(1,'Raked sill')
 e.box(lime,x,bottom,b,2*r+.454,.177,thick+.269)
 e.box(grey,x,bottom-.111,b,2*r+.548,.098,thick+.313)
 tracery(e,x,b,spring,r,rise,step)
 if shut:shutters(e,x,b+.022,bottom+.017,2*r,spring-bottom)
 for s in [-1,1]:
  patterned(e,x+s*r*.473,b-.093,bottom+.046,.883*r,spring-bottom-.086,step+(1 if s>0 else 0))
  e.use(1,'Tracery stems')
  e.box(lime,x+s*r*.982,(bottom+spring)/2,b,.116,spring-bottom,.194)
 e.box(lime,x,(bottom+spring)/2,b,.097,spring-bottom,.213)
 e.box(dress,x,spring,b,2*r+.029,.121,.261)

