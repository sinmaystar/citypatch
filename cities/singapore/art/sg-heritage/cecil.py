"""Cecil Street, looking north-east from McCallum Street.
Control polygons in district.json, optical and section studies in
design/SG-LANDMARKS.md. All dimensions in m. No facade image planes.
"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from curtain import *
clear()
h=House('CecilStreet',D[145649])
h.x=-3862;h.z=-333
f=h.frame().sub(0,0,1.013)
def ctl(idx):
 return [((x-h.x)*f.dx-(z-h.z)*f.dy,(x-h.x)*f.dy+(z-h.z)*f.dx) for x,z in D[idx]['pts']]
def floorplate(idx,c,z,t,name):
 p=[f.p(x,b,0)[:2] for x,b in ctl(idx)]
 if sum(x*B-X*b for (x,b),(X,B) in pairs(p))<0:p.reverse()
 h.slab(c,z,t,pts=p,name=name)

def frasers():
 # Measured rotation of the western face. Local u points across the
 # street. The two wing tips taper in plan and retreat at the crown.
 e=f.sub(53.13,-30.81,-pi/2+.0227)
 def profile(y):
  t=min(1,max(0,(y-7)/219))
  w=24.825-2.871*t**1.46
  d=-.314-4.094*t**1.11
  r=54.871-2.19*t
  mid=2.471+16.55*max(0,1-(y-10)/56.71)**1.99
  return [(-w,-r),(-w,d-.187),(-mid,d+.77),(-mid+.64,d-1.023),(0,d-2.371),
          (mid-.64,d-1.023),(mid,d+.77),(w,d-.187),(w,-r),(.0,-r-.21)]
 levels=[10.35+i*(204.92/36) for i in range(37)]
 e.use(0,'Glazed lobby and service core')
 e.box('424e529',0,5.106,-29.621,43.88,10.528,49.976,.283)
 e.box('8880788',0,4.89,-35,18.55,10.55,27.37)
 for i,(y,z) in enumerate(zip(levels,levels[1:])):
  a=profile(y);b=profile(z)
  for j,((p,q),(P,Q)) in enumerate(zip(pairs(a),pairs(b))):
   if j in (2,5):
    e.use(0,'Folded silver reveals').face(chrome,[(*p,y),(*q,y),(*Q,z),(*P,z)])
    if j==2:
     shade(e,(*p,y),(*P,z),satin,.422,.317,0)
    else:shade(e,(*q,y),(*Q,z),satin,.422,.317,0)
    continue
   middle=j in (3,4)
   w=1.59 if j in (0,7,8,9) else 1.571
   cassette(e,p,q,P,Q,y,z,spacing=w,h=.357 if not middle else .236,vision='586e789' if not middle else '40535d9',opaque='4559689' if not middle else '2e393d9',bars='5360652',joints=True)
   if middle:
    shade(e,(*p,y+.17),(*q,y+.17),satin,.232,.875,0)
    if i<14:
     shade(e,(*p,y+.592),(*q,y+.592),aluminium,.132,.677,1)
   elif j in (1,6) or j in (0,7) and i<15:
    shade(e,(*p,y+.035),(*q,y+.035),anodised,.087,.321,1)
   elif j in (0,7):
    shade(e,(*p,y+.035),(*q,y+.035),anodised,.091,.298,1)
   if j in (0,7):
    x=p[0];X=P[0]
    # Slight vertical folds at the two stair cores on each long face.
    for b0 in [-19.712,-20.111,-34.66,-35.013]:
     shade(e,(x,b0,y),(X,b0,z),chrome,.321,.129,0)
 # The spandrel-like service level, divided parapet fins and crown cutout.
 for s in [-1,1]:
  e.use(0,'Split crown')
  e.box('4559669',s*12.265,224.761,-28.619,19.615,19.18,47.78)
  e.box('2f383e9',s*4.914,220.07,-28.3,9.847,9.69,45.898)
  e.box(satin,s*12.265,234.46,-28.619,19.821,.292,48.043)
  e.box(chrome,s*2.562,224.761,-4.517,.328,19.436,.612)
  e.use(1,'Crown fins')
  for j in range(14):e.box(aluminium,s*(3.011+j*1.426),225,-4.642,.154,19.03,.496)
  for j in range(31):e.box(anodised,s*22.118,225,-5.452-j*1.539,.204,18.39,.177)
  for j in range(16):e.box('6672772',s*12.267,215.871+j*1.168,-4.641,19.417,.239,.307)
  e.box('71787d2',s*11.55,234.57,-29,14.7,.593,31.7)
 e.use(0,'Roof garden and plant room')
 e.box('70777b2',0,222.692,-36,19.31,14.885,22.46)
 e.box('3c45472',0,215.218,-29.57,43.567,.7,45)
 # Recessed office entry and returned glazing on the street side.
 e.use(0,'Soffit').box('b2a5922',0,10.249,-27.627,49.62,.49,54.64,.412)
 for s in [-1,1]:
  for i in range(4):
   x=(4.786+i*5.695)*s
   e.use(0,'Great hall piers').lathe('b8b9b78',x,-2.711,[(-.08,.691),(.14,.776),(.447,.679),(9.996,.71)],16)
   e.use(1,'Bronzed casing').lathe(chrome,x,-2.711,[(.13,.791),(.25,.784),(.468,.725)],16)
 lobby(e,0,-4.48,.113,43.918,9.73,28,'4555599',3,chrome)
 for x in [-5.401,0,5.401]:doors(e,x,-4.379,.114,4.586,3.266)
 e.use(1,'Canopy underside')
 e.box('8e887c2',0,4.4,-.215,24.34,.26,8.585,.49)
 for i in range(24):
  e.box(chrome,0,4.293,-4.283+i*.354,23.741,.116,.081)
 e.box('fcf1d74',0,4.311,4.112,23.336,.072,.044)
 e.use(2,'Lobby name').label('f6e5b84','FRASERS TOWER',0,5.217,-4.269,9.381,.737)
 street=f.sub(82.09,-9.128)
 lobby(street,0,0,.099,49.841,9.811,31,'4259619',3,anodised)
 for j in range(8):
  street.use(0,'Great hall piers').lathe('b9b8b38',-24.415+j*6.98,1.043,[(-.02,.574),(9.95,.603)],16)
 for u in [-14.08,-1.81,9.301]:doors(street,u,.119,.115)
 f.use(0,'Terrace').box('aba9a28',79.711,.01,-29.629,65.618,.227,42.76)
 # Retail wing The Oasis is an independent irregular block behind the tower.
 floorplate(145645,'474b4a9',-.336,12.121,'The Oasis')
 for i,(a,b) in enumerate(pairs(ctl(145645))):
  q,w=facet(f,b,a)
  for y in (4.057,8.151,12.273):
   q.use(0,'Retail terraces').box('b1a7942',0,y,.019,w+.12,.55,.69)
   if w>1.741:q.use(1,'Retail fascia').box(satin,0,y-.17,.429,w,.111,.18)
  if w>4:
   lobby(q,0,.12,.01,w,3.775,max(2,round(w/1.66)),'4050529')
   hedge(q,0,-.145,12.399,w,.716,.81,1.119)
 for y in (4.06,8.261,12.296):
  floorplate(145645,'8f9390',y,y+.21,'Roof terraces')
def pavilion():
 path=ctl(145651)
 # The convex arcade bends back from Cecil Street into the pocket park.
 floorplate(145651,'393e3f9',-.01,6.261,'Park pavilion')
 centre=(29,-19)
 roof=[]
 for u,b in path:
  x=centre[0]+(u-centre[0])*1.166
  v=centre[1]+(b-centre[1])*1.29
  roof.append((x,v,8.132+.079*(x-32)+.061*(v+15)))
 for i,((a,b),(p,q)) in enumerate(zip(pairs(path),pairs(roof))):
  e,w=facet(f,a,b)
  if i in (5,6,7,8,9):
   e.use(0,'Zinc panels').box('7276762',0,3.058,.043,w,6.12,.206)
   for j in range(1,10):e.use(2,'Zinc seams').box('555a592',0,.605*j,.167,w,.038,.039)
  else:lobby(e,0,.086,.05,w,6.118,max(2,round(w/1.413)),'3947499',3,anodised)
  if i==3:doors(e,0,.165,.074,3.24)
  e.use(1,'Folded edge').box('625d542',w*.5,3.077,.281,.234,6.192,.293)
  f.use(0,'Projected metal fascia')
  P=(*p[:2],p[2]-.377);Q=(*q[:2],q[2]-.377)
  f.face('b5ad9d2',[P,Q,q,p])
  f.face('948d7f2',[p,q,(*centre,8.979)])
  f.face('8672583',[Q,P,(*a,6.017),(*b,6.017)])
  f.face('715c453',[(*b,6.017),(*a,6.017),(*centre,6.017)])
  f.use(2,'Fascia panel joints')
  n=max(1,round(w/1.253))
  for k in range(n):
   t=k/n
   start=(mix(*[v[0] for v in (a,b)],t),mix(a[1],b[1],t),6.027)
   end=(mix(p[0],q[0],t),mix(p[1],q[1],t),mix(P[2],Q[2],t))
   f.rod('776e5f2',start,end,.026,5)
 f.use(0,'Stone terraces')
 f.box('9e9c928',27.961,.018,-15.831,33.68,.145,12.531)
 f.box('77796b8',7.228,.299,-10.789,13.246,.614,2.467,.434)
 f.box('3a422d',7.228,.615,-10.789,12.917,.081,2.177,.159)
 f.use(1,'Root bed').box('443d2f',7.23,.653,-10.9,12.89,.105,1.77,.083)
 f.use(2,'Park name')
 f.box('5148383',7.08,1.024,-9.643,11.3,.131,.155)
 f.label('dfb36a2','FRASERS TOWER',7.228,1.098,-9.484,11.139,.745,.126,1.121)
 for u,w in [(20.415,10.807),(38.053,6.016),(71.261,12.156),(92.273,13.656)]:
  f.use(1,'Planting verge').box('5f6544',u,.101,-8.547,w,.22,1.777,.226)
def sbf():
 # Two intersecting office wings behind a curved, banded low podium.
 # Retain the public street front and a separate green setback at L9.
 w=57.834
 e=f.sub(50.79,16.173,pi)
 e.use(0,'Lobby plinth')
 e.box('ada9a18',0,.044,.497,w,.117,5.18)
 e.box('7778748',0,4.014,-13.911,w-.497,8.062,20.844)
 for j in range(8):
  u=-25.202+j*7.201
  e.use(0,'Lobby piers').box('666c6e2',u,4.196,-1.374,.71,8.397,1.141,.076)
  e.use(1,'Column caps').box(satin,u,.247,-1.374,.791,.45,1.236,.148)
 lobby(e,-5.398,-3.411,.13,46.596,7.517,29,'3747509',3,anodised)
 for x in [-20.146,-9.865,.336,11.162]:doors(e,x,-3.237,.14,3.472,3.29)
 e.use(1,'Ceiling ribbons')
 e.box('8f93912',-7.108,7.727,-1.44,w-14.216,.23,4.88)
 for i in range(13):e.box('434b4f2',-7.108,7.565,-3.483+i*.345,w-14.216,.137,.111)
 for i in range(8):
  e.box('e8e4c54',-25.262+i*7.235,7.506,-2.197,4.782,.054,.126)
 # Signage plane has a tapered leading edge at the right side of the lobby.
 e.use(0,'SBF entrance pylon')
 poly(e,'bcbdba10',0,.618,1.258,[(13.363,3.974),(28.77,3.974),(28.77,10.411),(17.661,10.411)])
 # Real joints and folded ends catch the light at walking distance. The
 # fine rolled profile has a filtered finish instead of 71 shadow casters.
 e.use(2,'Entrance sign returns')
 for j in range(1,9):
  z=3.974+j*.715
  u=13.363+(z-3.974)*.668
  e.box('959a9b2',(28.77+u)*.5,z,1.258,28.77-u,.019,.033)
 e.box('8a91942',28.721,7.177,.993,.107,6.405,.661)
 e.box('787b7c2',20.987,3.985,.137,15.61,.16,3.372)
 e.box('3234372',20.782,3.869,.022,14.818,.087,2.551)
 for x in [15.339,19.077,22.398,26.77]:
  e.box('ead4af4',x,3.819,.289,1.192,.079,.111)
 # Narrow portal under the sign; the shaded return is held by steel struts.
 lobby(e,21.637,-2.612,.14,14.021,3.68,8,'2a39419',2,anodised)
 doors(e,22.316,-2.444,.17,3.554)
 for x in (15.638,20.172,24.331,28.577):
  e.use(1,'Pylon supports').box('6c73742',x,1.984,-.128,.286,3.911,.886,.051)
  e.box('343c402',x,.381,-.128,.369,.537,.927,.048)
 e.use(1,'Folded pylon edge')
 rake(e,'aebac52',13.261,3.925,.376,17.57,10.412,.187,1.763)
 e.box('32373a2',23.34,10.484,.383,11.077,.156,1.719)
 e.label('15191b2','SBF',23.59,7.924,1.417,4.807,1.917,.241,1.028)
 e.label('1d20222','CENTER',23.831,6.467,1.415,4.236,.624,.24,1.109)
 e.box('4b3d302',10.875,3.916,-.487,5.836,.794,.207)
 e.label('f7efe04','GOOD EGG',10.875,3.913,-.309,4.741,.489,.079,1.146)
 e.box('81664b3',10.858,3.489,-.543,6.022,.078,.538)
 # A folded ribbon changes storey at the left side of the facade.
 levels=[7.83,12.244,16.84,21.436,26.032,30.362,34.625,38.808]
 for j,(y,t) in enumerate(zip(levels,levels[1:])):
  step=.016 if j<4 else -.267
  k=e.sub(0,-12.317+step)
  ring=fillet(w-.62 if j>=4 else w-.176,24.194,2.04 if j>=4 else .541,5)
  for a,b in pairs(ring):
   cassette(k,a,b,a,b,y,t,h=.259,vision='4859629' if j<4 else '6075839',opaque='3444509',spacing=1.481,bars='939b9e2')
  if j==0:terrace(k,'8185842',w,24.334,.877,y-.156,.228)
  if j>=4:
   terrace(k,satin,w+.762,25.414,2.36,t-.281,.516)
   terrace(k,chrome,w+.28,24.92,2.19,t-.374,.091,5,1)
  else:
   for s in [-1,1]:
    k.use(0,'Return bands')
    k.box(aluminium,s*28.861,t,0,.676,.627,23.619)
   k.box(aluminium,0,t,-12.199,w-.872,.627,.83)
 # Return the aluminium bands around the outside of the end wall.
 e.use(0,'Bent aluminium fascia')
 def capping(a,b,z,t):
  e.use(0,'Bent aluminium fascia')
  poly(e,satin,0,.103,1.103,[(a,z-.418),(b,t-.418),(b,t+.395),(a,z+.395)])
  e.use(1,'Natural aluminium reveal')
  poly(e,'7d85862',0,.048,.881,[(a,z-.512),(b,t-.512),(b,t-.397),(a,z-.397)])
  e.use(2,'Metal panel joints')
  n=max(1,round(hypot(b-a,t-z)/1.937))
  for i in range(n):
   x=mix(a,b,i/n);v=mix(z,t,i/n)
   e.box('878c8d2',x,v,.662,.029,.769,.026)
 for a,b,z,t in [(-28.92,-19.399,21.436,21.436),(-19.399,-12.703,21.436,12.244),(-12.703,28.911,12.244,12.244),(-28.91,12.273,26.032,26.032),(12.273,18.255,26.032,30.362),(-14.558,28.921,21.436,21.436),(-13.49,28.922,16.84,16.84),(18.618,28.923,25.962,25.962)]:
  capping(a,b,z,t)
 hedge(e,21.652,.085,26.252,11.79,1.114,1.139)
 e.use(0,'Shadow recess').box('2531369',22.314,-.034+27.837,.041,11.121,3.087,.792)
 for x in [-7.536,7.781,18.486,25.117]:
  e.use(0,'Foyer portal').box('aeb3b22',x,2.019,-1.726,.303,4.016,1.17)
 e.box('756f632',11.05,4.045,-2.264,7.413,.614,3.47)
 for j in range(5):
  e.use(2,'Shop interior').box('ffe2ac4',8.478+1.29*j,3.718,-1.04,.485,.082,.15)
 for j in range(7):
  e.box('7757373',8.65+j*.747,.61,-3.176,.686,1.117,.548)
  e.box('e6dac98',8.69+j*.747,1.176,-3.167,.744,.081,.612)
 for i in range(4):
  e.use(2,'Shop interior').box('8671563',10.133,1.746+.456*i,-3.242,3.79,.096,.347)
  for j in range(11):e.box(rng.choice(['80614a','7c8377','ccbea2','946b47','575b57']),8.379+j*.345,1.931+.456*i,-3.22,.278,.284,.214)
 # Rear parcel behind the main frontage is narrower.
 q=f.sub(38.165,62.801)
 q.use(0,'Returned retail volume')
 q.box('6565668',0,19.348,0,32.216,38.719,44.286,.849)
 for j in range(8):
  y=.337+4.74*j
  r=fillet(32.411,44.471,2.116)
  for a,b in pairs(r):
   cassette(q,a,b,a,b,y,y+4.74,h=.361,opaque='414f569',spacing=1.576,joints=True)
  terrace(q,chrome,33.095,45.053,2.332,y+4.579,.385)
 terrace(q,'acaca48',32.966,44.928,2.38,38.164,.591)
 # Open ninth floor. Slender structural columns lift 22 occupied floors.
 g=f.sub(51.468,26.616)
 g.use(0,'Pool deck transfer')
 g.box('6163648',0,41.069,2.344,27.25,5.374,6.444)
 for s in [-1,1]:
  for j in range(8):
   g.use(0,'Sky terrace columns').lathe('b5b6b32',-24.482+j*6.988,s*6.318,[(38.174,.58),(43.619,.582)],12)
  g.use(1,'Planter curbs').box('6d74722',0,39.358,s*9.041,54.811,.805,.901)
  hedge(g,0,s*9.223,39.661,54.493,.871,1.471,.733)
 terrace(g,'9496928',56.023,20.058,2.149,38.424,.679)
 g.use(1,'Pool facing the street').box('5686846',0,39.163,-4.118,33.9,.125,5.652)
 for j in range(15):
  u=-25.54+3.52*j;b=(-8.688 if j%3 else 8.687)
  g.use(1,'Roof garden trees')
  ht=rng.uniform(2.473,3.124)
  g.lathe('7768553',u,b,[(39,.11),(39+ht,.06)],7)
  for a in [0,2.38,4.571]:
   x=u+cos(a)*.564;v=b+sin(a)*.513
   g.rod('554c3a',(u,b,37.467+ht),(x,v,39.345+ht),.079,5,.041)
   hedge(g,x,v,38.634+ht,1.184,rng.uniform(.976,1.516),1.04,.426)
 q.use(0,'Returned garden wing supports')
 q.box('666b688',-2.917,41.248,-.3,9.72,5.38,20.532)
 for s in (-1,1):
  for j in range(4):
   q.box('b8b8b18',-3.156+s*7.963,40.984,-15.032+j*10.367,.918,5.229,.936)
 # Stepped back tower. Concave horizontal shadows between sunshades.
 for k,wid,dep,zMax in [(g,53.927,16.916,140.858),(f.sub(34.972,56.786),19.527,49.204,61.744)]:
  n=22 if zMax>90 else 4
  rise=(zMax-43.455)/n
  for i in range(n):
   y=43.455+rise*i;z=y+rise
   ring=fillet(wid,dep,2.066,6)
   for a,b in pairs(ring):
    cassette(k,a,b,a,b,y,z,h=.223,opaque='4356649',vision='6273809',spacing=1.492,bars='6670732')
   terrace(k,satin,wid+1.177,dep+1.177,2.715,y-.188,.396,7)
   terrace(k,anodised,wid+.582,dep+.582,2.366,y-.326,.138,7,1)
   terrace(k,aluminium,wid+.515,dep+.515,2.214,y+.965,.151,6,1)
  terrace(k,'aaaead2',wid+.855,dep+.855,2.442,zMax-.535,.592)
  k.use(1,'BMU rail').box(anodised,0,zMax+.141,0,wid-4.717,.251,dep-3.168,.928)
  k.box('8b8e8e2',0,zMax+.479,0,wid-8,.685,dep-6,.317)
from capital import capital,cecil_forecourt,garage
frasers()
sbf()
pavilion()
capital(f,floorplate,ctl)
cecil_forecourt(f)
garage(f)
h.group['Plans']='OpenStreetMap contributors 2026-12; DP Architects; sightline studies'
h.group['Heights']='Frasers ~235 m • SBF ~141 m. Facade geometry, podium colours and modules interpreted.'
save(h,'cecil',[
 ('capital',f.p(0,0,2.62),f.p(3.66,21.537,9.28),17.8),
 ('street',f.p(-1,.25,1.663),f.p(48,.45,21.437),13.647),
 ('canopy',f.p(-10.115,2.17,2.351),f.p(31.48,-11.03,6.913),29.3),
 ('sbf',f.p(44.79,-5.643,2.04),f.p(51.331,16.07,11.37),13.202),
 ('top',f.p(-198.43,-124.24,91.18),f.p(73,0,108.22),25.411)])
