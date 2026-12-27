"""Metric, low-relief sculpture tools for carved stone & casting.
Local coordinates are along a facade, away from the facade and up.
The loft rings, twisting stance and tapering ribbons remain actual geometry.
"""
from stonework import *
class Sculpt:
 def __init__(self,F,x,b,h,mirror=1,scale=1):
  self.F=F;self.x=x;self.b=b;self.h=h;self.sign=mirror;self.scale=scale
 def point(self,q):
  x,b,h=q;s=self.scale
  return self.F.p(self.x+x*s*self.sign,self.b+b*s,self.h+h*s)
 def strip(self,c,rings,n,cap=True):
  pts=[self.point(p) for row in rings for p in row];m=len(rings)
  faces=[]
  for i in range(m-1):
   for j in range(n):
    a=i*n+j;b=i*n+(j+1)%n
    faces.append((a,b,b+n,a+n))
  if cap:faces.extend([tuple(reversed(range(n))),tuple(range(n*m-n,n*m))])
  if self.sign<0:faces=[tuple(reversed(f)) for f in faces]
  self.F.part.piece(pts,faces,c)
 def loft(self,c,profile,n=12,phase=0,ripple=0):
  rings=[]
  for x,b,h,w,d in profile:
   row=[]
   for j in range(n):
    theta=tau*j/n+phase;r=1+(ripple if j%2 else 0)
    row.append((x+w*r*cos(theta),b-d*r*sin(theta),h))
   rings.append(row)
  self.strip(c,rings,n)
 def bulb(self,c,x,b,h,w,d,H,n=10):
  m=max(4,n//2)
  self.loft(c,[(x,b,h-H*cos(pi*i/m),max(.002,w*sin(pi*i/m)),max(.002,d*sin(pi*i/m))) for i in range(m+1)],n)
 def sweep(self,c,knots,n=7,flat=1,ref=None):
  rings=[];xaxis=Vector(ref) if ref else None
  for i,Q in enumerate(knots):
   begin=Vector(knots[max(0,i-1)][:3]);end=Vector(knots[min(len(knots)-1,i+1)][:3])
   normal=(end-begin).normalized()
   if xaxis is None:xaxis=normal.orthogonal()
   xaxis=(xaxis-normal*normal.dot(xaxis)).normalized()
   # Local basis is left handed.
   zaxis=xaxis.cross(normal)
   u=Vector(Q[:3]);r=Q[3]
   rings.append([tuple(u+r*(xaxis*cos(tau*j/n)+flat*zaxis*sin(tau*j/n))) for j in range(n)])
  self.strip(c,rings,n)
 def torus(self,c,x,b,h,a,d,r,n=15):
  self.sweep(c,[(x+a*cos(tau*j/n),b,h+d*sin(tau*j/n),r) for j in range(n+1)],6)
def guardian(f,x,b,h,sign):
 # Two individual gate keepers modelled in a counter-twist. The forward
 # foot faces out, the other follows the head's turn towards the opening.
 F=f.sub(x,b,-sign*.196)
 F.use(3,'Dvarapala • natural granite')
 S=Sculpt(F,0,0,h,sign,.938)
 stone='aeaa985';wash='bcb59f5';dull='878474';cool='686b5e';gold='d3aa572';leaf='ac8a4c2';dark='38392f'
 F.use(2,'Dvarapala • plinth')
 F.box(cool,0,h-.188,0,1.435,.352,1.348,.181)
 F.box(stone,0,h-.058,0,1.546,.133,1.396,.129)
 F.box(dull,0,h-.306,0,1.563,.112,1.393,.153)
 F.use(3,'Dvarapala • natural granite')
 S.loft(dull,[(0,0,0,.769,.65),(0,0,.18,.762,.584),(-.06,.028,.269,.712,.452),(.033,0,.33,.56,.39)],15,.137,.117)
 for t in range(9):
  a=t*tau/9
  S.bulb(stone,.557*cos(a),.402*sin(a),.209,.093+.045*sin(t+1),.119,.138,7)
 # Skirt, pleated baldric, limbs.
 for k in [-1,1]:
  X=k*.416;Y=.187 if k<0 else -.067
  limb=[(X,Y,.357,.079),(X,Y,.514,.093),(X*.92,Y+.004,.688,.148),(X*.89,Y+.041,.858,.123),(X*.753,Y+.027,1.091,.197),(.12*k,-.015,1.367,.184)]
  S.sweep(stone,limb,12,1.16)
  S.bulb(stone,X-(.106 if k<0 else 0),Y+.11,.371,.202 if k<0 else .125,.158 if k<0 else .225,.096)
  S.bulb(wash,X*.862,Y+.105,.857,.126,.093,.129)
  for j in range(5):
    S.bulb(wash,X+(.054*j-.105 if k>0 else -.261),Y+(.289 if k>0 else .008+j*.052),.36,.034,.054,.042,6)
 S.loft('9b98885',[(-.027,-.02,.754,.541,.301),(.021,0,1.074,.453,.317),(.061,0,1.366,.358,.263)],24,.073,.099)
 for j in range(8):
   a=(j-3.5)/8.5
   S.sweep(gold if j%4==0 else stone,[(a*1.27,.241-.92*a*a,.727,.017),(a*1.12,.327-.501*a*a,1.062,.02),(a*.825+.056,.27-.296*a*a,1.332,.019)],5)
 # Torso leans inwards. Subtle accent planes keep the features visible.
 S.loft(stone,[(.037,.032,1.149,.292,.224),(.042,.042,1.415,.331,.245),(.017,.052,1.554,.292,.218),(-.036,.064,1.926,.461,.251),(-.07,.018,2.091,.488,.241),(-.101,.12,2.166,.344,.187),(-.112,.156,2.241,.159,.146)],16)
 S.loft(gold,[(.068,.022,1.241,.409,.29),(.052,.042,1.311,.402,.297),(.052,.041,1.363,.373,.282)],18)
 S.bulb(leaf,-.028,.356,1.319,.102,.079,.108)
 for i in range(9):
   x=.654*(i/8-.5)
   S.sweep(stone,[(x*1.32-.112,.24-x*x,.721,.038),(x*1.48-.057,.303-1.74*x*x,.885,.075),(x*1.31+.018,.291-x*x,1.121,.061),(x+.071,.241-1.101*x*x,1.276,.049)],8)
 S.bulb(wash,-.032,.398,1.327,.063,.051,.077)
 for j in [-1,1]:
  S.bulb(wash,.201*j-.063,.229-.052*j,1.974,.259,.141,.159)
  for t in range(3):
   S.bulb(stone,.121*j+.013-.018*t,.255-j*.021,1.453+.145*t,.142,.082,.113,9)
  S.bulb(stone,.5*j-.081,.061-j*.082,2.016,.194,.178,.192)
  S.sweep(gold,[(.205*j-.086,.271,2.117,.021),(.066*j-.074,.354,1.864,.026),(-.074,.38,1.794,.023)],6)
 S.sweep(stone,[(-.575,.127,2.01,.185),(-.751,.152,1.858,.163),(-.804,.267,1.67,.119),(-.744,.424,1.722,.131),(-.561,.508,1.81,.087)],11)
 S.bulb(wash,-.544,.51,1.849,.119,.102,.153)
 pose=1 if sign>0 else -1
 S.sweep(stone,[(.414,-.012,2.01,.18),(.607,.021,1.952,.174),(.713,.151,1.853,.122),(.633,.345,1.869+.14*pose,.138),(.53,.483,1.883+.331*pose,.097)],11)
 S.bulb(stone,.512,.54,1.892+.347*pose,.124,.097,.119)
 for i in range(4):
   S.bulb(wash,-.626+i*.052,.576,1.879,.033,.047,.084 if sign>0 else .143-.011*i,7)
   S.bulb(wash,.432+i*.052,.603,1.91+.347*pose,.036,.052,.12 if sign>0 else .072,7)
 # Keep brows, face, eyelids, ears and individual fingers separate from
 # the main volumetric union to preserve the character of the relief.
 S.loft(stone,[(-.131,.133,2.103,.176,.137),(-.134,.139,2.247,.122,.097),(-.137,.156,2.345,.119,.092)])
 F.use(3,'Granite • detail')
 import base64
 raw=base64.b64decode((HOME.parent/'sg-people-head.js').read_text().split("export const male='")[1].split("'")[0])
 n=struct.unpack_from('<H',raw)[0]
 def sculpted(x,y,z):
   r=1.844
   s=.192
   cheek=math.exp(-((y+.029)/.019)**2-((abs(x)-.042)/.028)**2)*max(0,min(1,(-z-.04)/.032))
   front=-z*r+.016*cheek
   scaleX=1.988+.218*math.exp(-((y+.064)/.038)**2)
   u=x*scaleX
   return -.144+cos(s)*u-sin(s)*front,.172+cos(s)*front+sin(s)*u,2.409+r*y-.063*front
 pos=[];occ=[]
 for i in range(n):
   X,Y,Z,a=struct.unpack_from('<hhhB',raw,2+i*7)
   pos.append(S.point(sculpted(X/16384,Y/16384,Z/16384)));occ.append(a/255)
 facets={}
 for i in range(2+n*7,len(raw),6):
   q=struct.unpack_from('<HHH',raw,i)
   key=round(sum(occ[j] for j in q)*4)
   facets.setdefault(key,[]).append(q if sign==1 else tuple(reversed(q)))
 for j,faces in facets.items():
  used={v:k for k,v in enumerate(sorted({p for f in faces for p in f}))}
  F.part.piece([pos[i] for i in used],[[used[i] for i in f] for f in faces],col(stone,.436+.556*(j/12)**.65))
 for j in [-1,1]:
   a,b,h= sculpted(j*.033,.001,-.071)
   S.bulb(stone,a,b,h,.024,.024,.026,12)
   S.bulb('665f52',a-.008,b+.023,h+.002,.01,.005,.01,9)
   S.sweep('897f66',[(*sculpted(j*u,y,v),r) for u,y,v,r in [(.006,.006,-.093,.009),(.029,.016,-.094,.017),(.056,.032,-.077,.008),(.067,.031,-.061,.003)]],7)
   S.sweep(gold,[(-.151+.066*j,.32,2.496,.018),(-.124+.139*j,.268,2.633,.03),(-.106+.244*j,.165,2.76,.009)],6)
   S.torus(gold,-.134+.163*j,.171,2.238,.021,.043,.007)
 for i in range(15):
  a=tau*i/15
  S.sweep(dull,[(-.134+.174*cos(a),.163+.164*sin(a),2.465,.023),(-.137+.147*cos(a),.156+.133*sin(a),2.571,.026),(-.151+.076*cos(a),.136+.082*sin(a),2.631,.026)],9)
 S.bulb(cool,-.131,.146,2.532,.161,.177,.078,14)
 S.bulb(stone,-.131,.131,2.667,.117,.109,.111,12)
 S.bulb(gold,-.131,.136,2.618,.107,.103,.029,12)
 # Finger grooves and metallic bangles.
 for i in range(4):
    S.bulb('a49b865',-.626+i*.05,.607,1.871,.033,.044,.085 if sign>0 else .127-.011*i,10)
    S.bulb('a49b865',.432+i*.05,.628,1.91+.347*pose,.036,.052,.115 if sign>0 else .067,10)
 S.sweep(leaf,[(-.665,.44,1.764,.136),(-.624,.468,1.785,.125)],12)
 S.sweep(leaf,[(.555,.45,1.874+.281*pose,.125),(.532,.489,1.899+.301*pose,.112)],12)
 # Finely fluted drapery falls over the stone waistband.
 for i in range(10):
    u=i/9-.5
    S.sweep(stone,[(u*.641+.061,.261-.441*u*u,1.276,.022),(u*.749-.017,.334-.579*u*u,1.109,.041),(u*.836-.064,.365-.517*u*u,.932,.054),(u*.992-.065,.337-.463*u*u,.754+.018*cos(i),.033)],9,1.54)
    S.sweep(gold,[(u*.653+.021,.288-.496*u*u,1.276,.009),(u*.751-.057,.377-.586*u*u,1.099,.008),(u*.844-.107,.416-.52*u*u,.932,.008),(u*.994-.088,.377-.468*u*u,.76,.008)],6)
 S.bulb(gold,-.023,.422,1.298,.099,.042,.065)
 # Flowing ribbons and a gilt rim along the full silhouette.
 for j in [-1,1]:
   wave=[(.409*j,.165,.338,.022),(.59*j,.076,.57,.085),(.681*j,.081,.841,.049),(.546*j,.134,1.043,.08),(.418*j,.071,1.174,.062),(.367*j,.271,1.33,.031)]
   S.sweep(dull,wave,7,.519)
   S.sweep(gold,[(a,b+.028,y,r*.235) for a,b,y,r in wave],5)
   wave=[(.314*j,-.097,1.339,.049),(.712*j,-.23,1.813,.079),(.641*j,-.186,2.325,.112),(.421*j-.083,-.081,2.66,.066),(.251*j-.085,-.017,2.843,.041),(-.084,-.013,2.928,.047)]
   S.sweep(stone,wave,8,.82)
   S.sweep(gold,[(a,b+.055,y,r*.154) for a,b,y,r in wave],6)
 S.sweep(leaf,[(-.641,.517,1.228,.047),(-.513,.471,1.899,.036),(-.375,.446,2.453,.035),(-.366,.435,2.568,.091),(-.341,.409,2.692,.013)],8)

