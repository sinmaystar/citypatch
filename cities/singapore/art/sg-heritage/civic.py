"""Measured horizontal plans and construction details of the civic district.
Local facade frame u=plan right, b=outwards, z=elevation, all in metres.
"""
from stonework import *
import random
D={v['index']:v for v in json.loads((HOME/'district.json').read_text())}
def monument(index,title,angle,dx=0,db=0):
 h=House(title,D[index])
 f=Edge(h,(0,0),(cos(angle),sin(angle)))
 return h,f.sub(dx,db)

limestone='e2ddd15'
plaster='ede9de5'
grout='bcb6aa'
sandstone='d0cbbc'
cement='a9a69e'
coal='373b392'
iron='4949452'
bronze='9579552'
gold='c7a05d2'
roof='a75037'
glass='3741471'
def serif():
 fontpaths=['/System/Library/Fonts/Supplemental/Times New Roman.ttf','/usr/share/fonts/truetype/liberation2/LiberationSerif-Regular.ttf','C:/Windows/Fonts/times.ttf']
 for p in fontpaths:
  if Path(p).exists():return bpy.data.fonts.load(p,check_existing=True)
def poly(f,col,u,b,depth,face):
 n=len(face)
 verts=[f.p(u+x,b+y,z) for y in (depth/2,-depth/2) for x,z in face]
 faces=[tuple(range(n)),tuple(reversed(range(n,2*n)))]+[(k,k+n,(k+1)%n+n,(k+1)%n) for k in range(n)]
 f.part.piece(verts,faces,col)
def rake(f,c,u,z,b,v,h,w,d):
 n=hypot(v-u,h-z)
 x,y=-(h-z)*w/(n*2),(v-u)*w/(n*2)
 poly(f,c,0,b,d,[(u-x,z-y),(v-x,h-y),(v+x,h+y),(u+x,z+y)])
def ring(f,c,u,z,b,r,th,d,n=32):
 # Circular moulding. The moulding is hollow, with an inner reveal.
 pts=[f.p(u+R*cos(j*tau/n),b+offset,z+R*sin(j*tau/n)) for offset in [d/2,-d/2] for R in [r,r-th] for j in range(n)]
 faces=[]
 for j in range(n):
  k=(j+1)%n
  faces.extend([(j,k,k+n,j+n),(j,j+n*2,k+n*2,k),(j+n*2,j+n*3,k+n*3,k+n*2),(j+n,k+n,k+n*3,j+n*3)])
 f.part.piece(pts,faces,c)

def pier(f,u,b,y,h,w,d,body,cap=plaster,n=12,key=True):
 # Rustication joints reveal the darker aggregate behind.
 f.use(0,'Rusticated supports').box(col(body,.779),u,y+h/2,b,w-.077,h,d-.077)
 for j in range(n):
  step=h/n-.023
  f.use(2,'Coursed masonry').box(col(body,1+.014*cos(j*2.4+u)),u,y+h*(j+.5)/n,b,w,step,d,.041)
 for z,W,H,K in [(y+.16,.15,.31,body),(y+.374,.084,.12,body),(y+h-.162,.142,.168,cap),(y+h-.353,.073,.061,cap)]:
  f.use(1,'Imposts and bases').box(K,u,z,b,w+W,H,d+W,.038)
def arc(f,u,b,y,r,d,base,top,h,trim=plaster,key=True,decorate=True):
 # True barrel soffit cut through a spandrel, no painted shadow.
 f.use(0,'Barrel vaults')
 for part in range(2):
  s=-1 if not part else 1
  start,end=(0,pi/2) if s==1 else (pi/2,pi)
  face=[(r*cos(start+(end-start)*j/11),y+h*sin(start+(end-start)*j/11)) for j in range(12)]
  face += [(face[-1][0],top),(face[0][0],top)]
  poly(f,base,u,b,d,face)
 f.use(1,'Archivolts')
 f.arch(trim,u,y,b+d/2+.03,r+.175,h+.175,.166,n=18,wide=.21)
 if not decorate:return
 f.use(2,'Archivolts • key blocks')
 f.arch(centred:=col(trim,.84),u,y,b+d/2+.104,r+.221,h+.221,.079,n=20,wide=.06)
 if key:
  f.taper(trim,u,y+h-.146,b+d/2+.119,.244,.53,.246,.437,.247)
  f.box(centred,u,y+h+.28,b+d/2+.188,.355,.068,.16)
def column(f,u,b,start,h,r,body=plaster,fluted=True,order='corinthian',detail=2):
 # Taper and entasis. The lower order is a separate stone plinth.
 base=start+.49*r;high=start+h
 top=high-(1.81 if order=='corinthian' else 1.28)*r
 f.use(0,'Colonnade')
 f.box(body,u,start+.213*r,b,2.92*r,.426*r,2.92*r,.055)
 if fluted:
  f.lathe(body,u,b,[(base-.089*r,r),(base+.769*r,1.035*r),(base+.42*(top-base),.991*r),(top,.841*r)],40,.093)
 else:f.lathe(body,u,b,[(base-.096*r,1.035*r),(top,.859*r)],16)
 f.box(body,u,high-r*.114,b,2.94*r,r*.23,2.94*r,.033)
 f.use(1,'Bases and capitals')
 f.lathe(body,u,b,[(base-r*.087,1.29*r),(base+.011*r,1.395*r),(base+.19*r,1.40*r),(base+.31*r,1.26*r),(base+.45*r,1.17*r),(base+.62*r,1.231*r),(base+.735*r,1.19*r),(base+.813*r,r)],16)
 f.lathe(body,u,b,[(top-.045*r,.83*r),(top+.077*r,1.013*r),(top+.235*r,r),(top+.3*r,.859*r),(high-.572*r,1.073*r),(high-.411*r,1.323*r),(high-.216*r,1.42*r)],16)
 f.use(detail,'Sculpted foliate capitals')
 if order!='doric':
  for j in range(8):
   a=tau*j/8
   inner=f.sub(u,b,a)
   v=1.37 if j%2 else 1.17
   inner.rod(body,(0,.85*r,top+.16*r),(0,v*r,high-.51*r),.133*r,6,.284*r)
   if order=='corinthian':
    inner.rod(body,(0,v*r,high-.54*r),(0,(v+.26)*r,high-.67*r),.24*r,6,.134*r)
    for s in [-1,1]:
     inner.rod(col(body,.964),(.044*r*s,.95*r,top+.329*r),(.305*r*s,1.252*r,top+.79*r),.09*r,5,.178*r)
def sill(f,u,b,z,w,colr,depth=.27):
 f.use(1,'Continuous strings').box(colr,u,z,b,w,.205,depth)
 f.use(2,'Drip courses')
 for y,t,d in [(.149,.091,.131),(-.161,.089,.057),(-.273,.046,.033)]:
  f.box(colr,u,z+y,b+.024,w+.035,t,depth+d)
def balusters(f,u,b,z,w,high=.76,color=plaster,gap=.283,lod=2,bar=False):
 # The bars cast individual shadows when viewed through an arch.
 f.use(1,'Balustrades')
 for h,t,d in [(0,.14,.291),(high-.071,.142,.299)]:
  f.box(color,u,z+h,b,w,t,d)
 n=max(1,int(w/gap))
 f.use(lod,'Balustrades • spindles')
 for i in range(n):
  x=u+w*((i+.5)/n-.5)
  if bar:f.box(color,x,z+.5*high,b,.043,high,.042)
  else:f.lathe(color,x,b,[(z+.057,.075),(z+.219,.08),(z+.36,.061),(z+high-.142,.039),(z+high-.119,.078)],6)
def pediment(f,u,b,z,w,h,d,c=plaster,under=limestone,ornament=True):
 f.use(0,'Pediments')
 poly(f,under,u,b,d,[(-w/2,z),(w/2,z),(0,z+h)])
 f.box(c,u,z-.19,b,w+.395,.424,d+.45)
 f.use(1,'Raking cornices')
 for s in (-1,1):
  for t,delta,D in [(.211,.036,.532),(.09,-.161,.327),(.098,-.267,.181)]:
   rake(f,c,u+s*(w/2+.08),z+delta,b,u,z+h+delta,t,d+D)
 f.use(2,'Dentil course')
 n=int(w/.298)
 for j in range(n):
  x=w*((j+.5)/n-.5)
  f.box(c,u+x,z+h*(1-2*abs(x)/w)-.267,b+d/2+.114,.144,.103,.154)
 if ornament:
  # Decorative relief in the field. Sculpted rings and foliage.
  f.use(2,'Pediment relief')
  y=z+h*.398;R=h*.182
  ring(f,c,u,y,b+d/2+.048,R+.124,.123,.19)
  poly(f,c,u,b+d/2+.13,.118,[(-R*.78,y+R*.56),(-R*.741,y-R*.11),(0,y-R*.745),(R*.743,y-R*.11),(R*.781,y+R*.56)][::-1])
  for s in [-1,1]:
   for j in range(11):
    A=j/10
    x=u+s*h*(.178+A*.549)
    l=z+h*(.244+.057*math.cos(A*5.18))
    f.rod(c,(x,b+d/2+.091,l),(x+s*.151,b+d/2+.146,l+h*(.052+.089*(1-A))),.082,5,.047)
def sash(f,u,b,z,w,h,finish=plaster,pane=glass,squares=3,bars=2,level=1,under=grout):
 f.use(level,'Window reveals')
 f.box(under,u,z+h/2,b+.012,w+.273,h+.249,.171)
 f.box(pane,u,z+h/2,b+.112,w,h,.076)
 for s in [-1,1]:f.box(finish,u+s*(w/2+.053),z+h/2,b+.099,.132,h+.15,.247)
 f.box(finish,u,z+h+.068,b+.126,w+.32,.134,.251)
 f.box(finish,u,z-.055,b+.177,w+.423,.154,.301)
 f.use(min(3,level+1),'Joinery')
 for j in range(1,bars+1):
  f.box(finish,u+w*(j/(bars+1)-.5),z+h/2,b+.161,.075 if j*2==bars+1 else .039,h,.06)
 for j in range(1,squares):
  f.box(finish,u,z+h*j/squares,b+.17,w,.047,.06)
def hipped(f,u,b,y,w,d,rise,topw=.5,topd=.5,color=roof,level=0):
 f.use(level,'Hipped roofs')
 f.taper(color[:6]+'7',u,y,b,w,rise,d,topw,topd)
 f.use(min(level+1,3),'Ridge tiles')
 for s in [-1,1]:
  f.rod(col(color,1.16),(u-w*.5*s,b-d*.5,y),(u-topw*.5*s,b-.5*topd,y+rise),.111,7)
  f.rod(col(color,1.16),(u-w*.5*s,b+d*.5,y),(u-topw*.5*s,b+.5*topd,y+rise),.111,7)
 f.rod(col(color,1.19),(u-topw/2,b,y+rise),(u+topw/2,b,y+rise),.119,8)
def save(h,slug,views):
 h.bake();h.geo(HOME/(slug+'.gz'))
 studio(h,views,'final' if '--fine' in sys.argv else 'preview')

