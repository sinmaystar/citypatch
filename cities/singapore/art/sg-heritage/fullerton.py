"""Former Fullerton Building, using Singapore OSM plan, measurements from
the monument record and proportions from aerial and pedestrian photographs.
Build with Blender 5 --background --factory-startup --python .../fullerton.py
"""
from pathlib import Path
import sys,random
sys.path.insert(0,str(Path(__file__).parent.resolve()))
from stonework import *
clear()
H=House('Fullerton',S['The Fullerton Hotel'])
random.seed(1928)
ash='c6bbab';trim='e5dcc95';under='81796f';mould='d4c9bb5';sand='bdb3a6';white='ece3d25'
joint='a29688';base='968f85';slate='756e63';wood='523f313';teak='724f363';iron='3939312';gold='aa81452';dark='3b45471'
glass=['4058621','44535e1','43525b1','4659651','454f511','52616b1','73736a1','5362691','3549541']
# Slight value shifts separate the precast stone courses in reflected light.
def window(f,x,b,y,w,h,shutters=False,atrium=False):
 z=y+h/2
 f.use(1,'Recessed casements').box('695f55',x,z,b+.056,w+.34,h+.32,.14)
 f.box(random.choice(glass),x,z,b+.169,w,h,.097)
 f.use(2,'Cills and window returns')
 for s in [-1,1]:
  f.box(trim,x+s*(w*.5+.088),z,b+.235,.164,h+.4,.24)
  f.box(wood,x+s*w*.472,z,b+.241,.102,h+.04,.085)
  f.box(wood,x,z+s*h*.494,b+.244,w,.105,.09)
 f.box(white,x,y-.134,b+.267,w+.66,.164,.49,.045)
 f.box(under,x,y-.229,b+.15,w+.48,.064,.22)
 f.box(mould,x,y+h+.144,b+.235,w+.54,.19,.42,.038)
 f.box(wood,x,y+h*.75,b+.246,w,.112,.093)
 f.box(wood,x,z,b+.248,.108,h,.095)
 if shutters:
  f.use(2,'Teak panels')
  for s in [-1,1]:
   xx=x+s*w*.37
   f.box('6a4d3b3',xx,z,b+.234,w*.226,h-.1,.096)
   f.use(3,'Louver blades')
   for k in range(15):f.box('8c68503',xx,y+.184+k*(h-.26)/15,b+.292,w*.203,.062,.096)
 if atrium:return
 f.use(3,'Glazing beads')
 for s in [-1,1]:
  f.box('49382b3',x+s*w*.224,z,b+.24,.041,h,.061)
 f.box('5d48373',x,y+h*.397,b+.23,w,.045,.063)
 # Occasional timber curtains and catches, in real depth.
 if random.random()>.61:
  s=random.choice([-1,1])
  f.box('ac9a813',x+s*w*.32,y+h*.363,b+.221,w*.23,h*.66,.016)

def balusters(f,u,z,b,w,d=0):
 f.use(1,'Overlooking terraces')
 f.box(mould,u,z+.102,b,w,.21,.64)
 f.box(trim,u,z+1.05,b,w,.19,.58,.054)
 f.use(2,'Balustrade')
 n=max(1,round(w/.48))
 for j in range(n):
  x=u-w/2+(j+.5)*w/n
  f.box(ash,x,z+.568,b,.16,.789,.232)
  f.use(3,'Baluster shoulders')
  f.taper(mould,x,z+.247,b,.208,.27,.276,.145,.22)
  f.box(trim,x,z+.828,b,.21,.107,.281)
  f.use(2,'Balustrade')

def column(f,u,b=1.74):
 f.use(1,'Doric order')
 f.box(ash,u,6.227,b,2.36,1.072,2.13,.115)
 f.box(trim,u,6.807,b,2.425,.164,2.23,.1)
 f.lathe(white,u,b,[(6.88,1.07),(7.13,1.07),(7.42,.941),(7.66,.96)],20)
 f.lathe('d2c8b95',u,b,[(7.54,.908),(14.83,.842),(19.3,.754)],20)
 f.lathe(mould,u,b,[(19.17,.77),(19.33,.889),(19.48,.927),(19.68,1.054),(19.83,1.18)],20)
 f.box(trim,u,19.971,b,2.56,.331,2.43,.039)
 f.use(2,'Abacus and echinus')
 for z,r in [(7.04,1.13),(7.23,1.03),(7.53,.991),(18.72,.857),(18.9,.847),(19.15,.871),(19.57,1.092)]:
  f.lathe(trim,u,b,[(z-.068,r-.075),(z,r),(z+.069,r-.07)],24)
 # Twenty real flutes. A pair of strips catch the rim; central crease is recessed.
 f.use(2,'Twenty flutes')
 for j in range(20):
  a=tau*j/20
  for s in [-1,1]:
   angle=a+s*.124
   v=[]
   for z,r in [(7.57,.922),(14.83,.857),(18.7,.775)]:
    y=u+r*cos(angle);q=b-r*sin(angle)
    v.extend([f.p(y,q,z),f.p(u+(r+.037)*cos(angle+s*.028),b-(r+.037)*sin(angle+s*.028),z)])
   faces=[(0,1,3,2),(2,3,5,4)]
   if s<0:faces=[face[::-1] for face in faces]
   f.part.piece(v,faces,'e8decb5' if s==1 else '9d9688')

def order(f,bays,covered,niche=False):
 w=f.length;b=w*.5;t=w/bays
 f.use(0,'Ground rustication').box('aaa194',b,2.742,.087,w+.06,6.12,.255)
 f.box(ash,b,12.856,.032,w,14.445,.092)
 f.box(sand,b,22.29,.014,w,4.67,.076)
 f.use(1,'Ground rustication')
 for j in range(8):
  z=.37+j*.64
  f.box(col('b7ae9f',.99+.04*random.random()),b,z,.243,w,.596,.137)
  for i in range(bays):
   if j%2==1 and i==0:continue
   x=(i+(.5 if j%2==0 else 0))*t
   f.use(3,'Stone joints').box('827a70',x,z,.313,.038,.585,.009)
   f.use(1,'Ground rustication')
 # Projected street cornices step back above the full-height columns.
 for y,h,d,c in [(.16,.42,.43,base),(5.22,.78,.68,mould),(5.73,.19,.92,trim),(5.935,.167,.98,white),
                 (20.39,.75,.6,trim),(21.12,.76,.77,ash),(21.67,.32,1.02,mould),(21.905,.157,1.16,white),
                 (24.72,.37,.7,under),(25.21,.74,1.063,trim),(25.78,.266,1.3,white)]:
  d+=2.27 if covered and y>=5 else 0
  f.use(0 if y in (5.22,20.39,25.21) else 1,'Classical entablature')
  f.box(c,b,y,d/2,w+.27,h,d,.05)
 for i in range(bays):
  x=(i+.5)*t
  if t>1.89:
   window(f,x,.31,.69,min(2.26,t*.57),3.43,False,True)
   # Ground-floor lintel, upper fanlight and monolithic key
   f.use(2,'Rusticated lintels')
   f.taper(white,x,4.255,.64,.61,.636,.38,.87,.47)
  if t>2.43:
   ww=min(2.53,t*.56)
   for j in range(3):
    y=6.82+4.36*j
    window(f,x,.095,y,ww,3.262,j==2 and not covered)
    f.use(2,'Storey belts').box(col(sand,.92),x,y-.497,.158,t-.084,.278,.291)
   if covered:
    f.use(1,'Loggia')
    for z in [10.81,15.17]:
     f.box(mould,x,z,.87,t,.28,1.74)
     f.use(2,'Balcony ironwork')
     f.box(iron,x,z+1.06,1.59,t,.061,.089)
     for k in range(1,int(t/.29)):f.box(iron,x-t*.5+k*.29,z+.58,1.57,.039,.886,.038)
     f.use(1,'Loggia')
    balusters(f,x,5.94,2.31,t)
   elif not niche:
    f.use(1,'Corner pilasters')
    for s in [-1,1]:
     q=x+s*t*.437
     f.box(trim,q,13.1,.226,.61,13.93,.465,.027)
     f.box(mould,q,19.85,.359,1.108,.42,.726)
   # Squared attic windows, spaced tightly between deep corbels.
   for k in [-1,1]:
    q=x+k*t*.208
    f.use(1,'Frieze').box(dark,q,23.295,.266+(2.27 if covered else 0),min(t*.269,1.34),1.41,.095)
    f.use(2,'Corbels').box(trim,q+t*.18,23.26,.364+(2.27 if covered else 0),.41,1.918,.447)
    f.taper(white,q+t*.18,24.,.455+(2.27 if covered else 0),.45,.59,.533,.591,1.006,.17)
  if covered:
   column(f,i*t)
 if covered:column(f,w)
 if w>3.6 and not covered:
  balusters(f,b,25.91,.51,w)
 if covered:
  balusters(f,b,25.91,2.82,w)
  for j in range(bays+1):f.use(1,'Belvedere piers').box(white,t*j,26.604,2.82,.89,1.37,.88,.047)

# The main 1928 block follows the river bends. Several long elevations are
# recessed behind the order; short projections remain solid corner pavilions.
H.slab(ash,-1.45,25.741)
H.slab('a09689',25.742,25.938,1.005)
H.slab('84786b',25.94,26.053,.961)
H.slab('b2a796',26.05,30.53,.851,(-.4,-.6))
H.slab('d8cdbc5',30.46,30.89,.874,(-.4,-.6))
H.slab('696763',30.89,31.412,.821,(-.4,-.6))
H.slab('948979',31.37,34.86,.73,(-.42,-.81))
H.slab('e0d6c35',34.82,35.17,.759,(-.42,-.81))
H.slab('9a998c',35.15,35.61,.705,(-.42,-.81))
# The aerial photographs show a central raised glass atrium, not a flat roof.
f=H.frame().sub(-4,-8,.016)
f.use(0,'Atrium light well')
f.box('b5af9d',0,35.87,0,36.7,1.08,54,.23)
f.box('6775711',0,36.5,0,32.19,.23,49.13)
for s in [-1,1]:
 f.use(1,'Atrium skylights')
 f.taper('3d555a1',0,36.62,s*11.84,31,2.7,21.47,26,14.5)
 for j in range(-7,8):
  u=j*2.13
  f.rod('a9aba25',(u,s*11.84-10.9,36.84),(u*.865,s*11.84-7.29,39.43),.064)
  f.rod('b9b7aa5',(u*.865,s*11.84-7.29,39.431),(u*.865,s*11.84+7.29,39.431),.061)
 for j in range(5):
  f.box('a09f985',0,39.42,s*11.84-7.29+j*3.642,26.471,.11,.16)
 f.box('d5c8ae',s*16.637,36.94,0,.497,1.743,52.3)
 for j in range(7):
  f.use(2,'Rooftop ventilation')
  c=s*17.12
  f.box('9c988c',c,37.09,-18+j*5.27,2.16,1.7,3.29,.066)
  f.lathe('50514e',c,-18+j*5.27,[(37.941,.65),(38.021,.65)],12)

columns={3:7,8:3,13:5,24:4,28:3,30:7}
for i in range(len(H.plan)):
 f=H.frame(i)
 if f.length<5.12:
  # Incised quoins and wrap-around bands continue across narrow returns.
  for y,h,d,c in [(2.39,5.24,.29,sand),(5.33,.83,.716,mould),(5.87,.218,.96,white),(20.48,.84,.65,trim),(21.47,.76,.823,mould),(21.96,.24,1.086,trim),(24.78,.48,.692,under),(25.24,.648,1.08,mould),(25.793,.293,1.308,white)]:
   f.use(1,'Corner returns').box(c,f.length*.5,y,d*.5,f.length+.077,h,d)
  for j in range(23):f.use(2,'Quoins').box(trim if j%2 else ash,f.length*.5,6.37+j*.596,.129,min(f.length,1.176+j%2*.36),.575,.315)
  if f.length>2.91:
   for j in range(3):window(f,f.length*.5,.104,6.92+j*4.36,1.78,3.16)
  continue
 n=columns.get(i,round(f.length/5.41))
 curved=i in (17,18,19,20)
 order(f,max(1,2 if curved else n),i in columns,curved)
 # Two lifted, narrower storeys are behind the stone balustrade.
 for band,(s,z) in enumerate([(.851,26.36),(.73,31.56)]):
  a,b=H.plan[i],H.plan[(i+1)%len(H.plan)]
  dy=-.81 if band else -.6;dx=-.42 if band else -.4
  e=Edge(H,(a[0]*s+dx,a[1]*s+dy),(b[0]*s+dx,b[1]*s+dy))
  n=max(1,round(e.length/4.38))
  for j in range(n):
   w=e.length/n;x=(j+.5)*w
   e.use(1,'Setback suites').box('49555b1',x,z+1.58,.081,w*.82,2.84,.199)
   e.use(2,'Upper loggias')
   for t in [-.41,0,.41]:e.box('6250433',x+w*t,z+1.59,.202,.108,2.913,.114)
   e.box('ddd1bc5',x,z+1.13,.74,w,.133,.158)
   for s1 in [-.38,-.19,0,.19,.38]:
    e.box('55514b2',x+w*s1,z+.55,.75,.052,1.13,.063)
# Bowed east front: two tiers of curved radial colonnades.
for i in (17,18,19,20):
 f=H.frame(i);w=f.length
 for j in range(2):column(f,(j+.18)*w*.5,1.97)
 for y,h,d,c in [(5.27,.95,3.18,trim),(5.92,.17,3.43,white),(20.24,.55,3.16,trim),(21.08,1.21,3.23,ash),(21.876,.296,3.62,white),(23.26,2.47,2.86,sand),(24.93,.748,3.46,white),(25.61,.51,3.88,trim)]:
  f.use(0,'Rotunda belt').box(c,w*.5,y,d/2,w+1.39,h,d)
 for j in range(4):f.use(1,'Rotunda frieze').box('3443461',(j+.5)*w/4,23.24,2.89,w*.128,1.24,.145)
 balusters(f,w/2,25.9,3.049,w+.67)
# Lantern and restaurant at the east end, with three stacked copper roofs.
f=H.frame(18).sub(H.frame(18).length*.64,-6.18)
for z,r,h in [(26.12,9.63,3.78),(30.02,7.68,3.01),(33.26,5.37,3.42)]:
 f.use(0,'Rooftop lantern')
 f.lathe('4f62681',0,0,[(z,r),(z+h,r)],24)
 f.lathe(trim,0,0,[(z+h-.3,r+.54),(z+h+.09,r+.54)],24)
 f.use(1,'Lantern mullions')
 for j in range(28):
  a=j*tau/28;f.lathe(trim,r*cos(a),r*sin(a),[(z,.169),(z+h,.174)],8)
f.use(0,'Rooftop lantern').lathe('b2a894',0,0,[(36.72,5.91),(37.73,4.95),(38.31,3.65),(38.56,1.94),(38.67,.9)],32)
f.lathe('90826b2',0,0,[(38.62,.46),(41.17,.087)],12)
# Signs are actual extruded lettering. No photographs on facades.
for i in [3,8,13,24,28,30]:
 e=H.frame(i)
 e.use(1,'Hotel lettering').label('5849362','THE FULLERTON HOTEL',e.length*.5,21.095,3.088,min(24.7,e.length*.876),.628,.076,1.28)
# Flagpoles above the entry portico.
f=H.frame(8)
for j in range(3):
 x=(j+.5)*f.length/3
 f.use(1,'Flagpoles').rod('dbdcdc2',(x,2.65,26.17),(x,2.65,32.8),.075,8,.038)
 f.lathe(gold,x,2.65,[(32.78,.094),(32.88,.115),(32.96,.041)],8)
 for m in range(8):
  p=lambda n,t:(x+.034+n*.316,2.62+.223*sin(n*.87+j+t*.54),32.71-t*1.48-.174*sin(n*.26))
  for t,c in enumerate((['be3742','f7eddb'] if j==1 else ['ebe1cc','d4c5ab'])):
   verts=[p(m,t/2),p(m,(t+1)/2),p(m+1,(t+1)/2),p(m+1,t/2)]
   f.face(c,verts);f.face(c,verts[::-1])
# Stone portico on the southern arrival court.
f.use(0,'South portico').box(trim,f.length/2,5.285,4.57,16.57,.82,8.99,.231)
f.box('8d8478',f.length/2,5.814,4.57,16.77,.36,9.29,.2)
for s in [-1,1]:
 for v in [3.46,7.99]:
  x=f.length/2+s*7.45
  f.use(1,'Plinth').box(base,x,-.058,v,1.412,.681,1.452,.082)
  f.use(1,'Entrance piers').box(sand,x,2.46,v,1.076,4.93,1.11,.119)
  for h in [.42,4.41]:f.box(trim,x,h,v,1.38,.52,1.42,.078)
for j in range(3):
 x=(j+.5)*f.length/3
 f.use(1,'Entrance doors').box('473c303',x,2.21,.762,3.196,4.47,.43)
 f.box('3246501',x,1.965,1,2.77,3.99,.144)
 for s in [-1,1]:
  f.use(2,'Entrance hardware').box(gold,x+s*.047,2.021,1.11,.065,4.063,.077)
  f.box(gold,x+s*.316,1.463,1.22,.054,.806,.057)
 f.use(1,'Entrance hardware').box('f2c9844',x,4.464,1.225,1.84,.12,.23)
f.use(2,'Hotel lettering').label('6651322','THE FULLERTON HOTEL',f.length/2,5.232,9.15,12.089,.422,.051,1.36)

# Terrace pool on the Singapore River side.
f=H.frame(30)
f.use(0,'Infinity edge').box('afa798',f.length/2,4.002,4.99,29.93,3.68,7.33,.524)
f.box('3e8a906',f.length/2,5.876,4.99,27.038,.117,5.89,.37)
for s in [-1,1]:
 f.use(1,'Infinity edge').box(white,f.length/2,5.913,4.99+s*3.08,28.054,.19,.47)
 f.box(white,f.length/2+s*13.665,5.913,4.99,.642,.19,6.38,.079)
H.bake()
H.geo(HOME/'fullerton.gz')
studio(H,[('river',(-123,104,56),(-5,12,16),36),('east',(116,-9,34),(0,1,16),28),('door',(-33,-94,4),(-9,-55,13),29),('order',(55,43,6),(22,19,14),34)],'final' if '--fine' in sys.argv else 'preview')

