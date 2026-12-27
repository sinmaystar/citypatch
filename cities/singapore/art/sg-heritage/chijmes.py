"""The former convent on Victoria Street.

The convent's footprint and orientation are measured, the sections and
ornament are reconstructed from public views. The central passage through the
chapel, side courts and cloisters stay open in the game.
"""
from pathlib import Path
import sys,random
sys.path.insert(0,str(Path(__file__).resolve().parent))
from lancet import *
clear()
random.seed(1904)
h,site=monument(137852,'CHIJMES',-2.17)
f=site.sub(-.268,0)
floor=.878
plinth='d8d7d15'
soffit='d9d7cf5'
alabaster='eee6da5'
granite='aaa4998'
portalStone='f3efe55'
portalTrim='f4f0e85'
portalOak='392e263'
glint='efdfb04'
dark='5d61632'
oak='ba894f3'
pitch=4.08
start=-2.29
span=7*pitch
end=start+span
def relief(e,u,b,y,R,blossom=False):
 e.use(2,'Stone rosettes')
 roundel(e,'d8d1c55',u,b,y,R,24,.052)
 ring(e,portalTrim,u,y,b+.023,R,.051,.074,24)
 foil(e,u,b+.043,y,R*.717,5 if blossom else 4,lime,'bab3a45')
 if blossom:roundel(e,'c7bfb35',u,b+.092,y,R*.143,9)
def towerRose(e,u,b,z,r,outer=False):
 tint=lambda c:c if not outer else ''.join('%02x'%round(.284*v+(.716*w)) for v,w in zip(rgb(c),(41,47,54)))+'1'
 # Petal rings follow a trefoil outline and meet the hub without an image.
 e.use(0,'West rose window')
 roundel(e,'27334612',u,b,z,r,46,.142)
 for i in range(3):ring(e,[lime,dress,chalk][i],u,z,b+.035*i,r+.184-i*.088,.105,.169,48)
 e.use(1,'Radial stone ribs')
 for j in range(12):
  angle=j*tau/12
  X,Y=cos(angle),sin(angle)
  def point(a,v):return u+X*a-Y*v,z+Y*a+X*v
  a=j%6
  e.use(2,'Radial glass')
  for k in range(3):
   y0=.218+k*.153;y1=y0+.148
   faces=[point(y0*r,0),point((y0+y1)*.5*r,-.087*r),point(y1*r,0),point((y0+y1)*.5*r,.087*r)]
   poly(e,tint(chroma[(k+a)%8]),0,b,.214,faces)
  x,y=point(.762*r,0)
  roundel(e,tint(chroma[(j+4)%8]),x,b,y,.159*r,12,.208)
  ring(e,lime,x,y,b,.187*r,.037,.289,13)
  foil(e,x,b+.111,y,.116*r,3,tint('d3b06e12'),tint('7e465912'))
  x,y=point(.218*r,0)
  U,V=point(.575*r,0)
  e.rod(grey,(x,b+.084,y),(U,b+.084,V),.026,6)
  t=angle+pi/12;X=cos(t);Y=sin(t)
  e.use(1,'Radial stone ribs')
  e.rod(lime,(u+.201*r*X,b,z+.201*r*Y),(u+.916*r*X,b,z+.916*r*Y),.039,7,.064)
  e.use(2,'Interlocked rose cusps')
  for side in [-1,1]:
   xx,yy=point(.453*r,0)
   U,V=point(.65*r,side*.109*r)
   e.rod(dress,(xx,b+.144,yy),(U,b+.144,V),.027,5)
 e.use(1,'West rose centre')
 roundel(e,tint('9e503912'),u,b,z,r*.197,24,.248)
 ring(e,lime,u,z,b,r*.228,.073,.323,24)
 roundel(e,tint('d2a54512'),u,b,z,r*.119,12,.301)
def porch():
 # Five steps recede towards the three front openings; two smaller
 # porches at the base of the flying buttresses return towards the walks.
 for j in range(5):
  w=12.973-j*.671;b=34.397-.427*j
  y=.068+(j+1)*.162
  f.use(0,'Stone steps')
  f.box(granite,0,(y-.114)/2,(b+31.611)/2,w,y+.114,b-31.611)
  f.use(2,'Step nosings')
  f.box('c4beb28',0,y-.016,b+.016,w+.045,.031,.093)
  for k in range(1,7):
   f.box('8b847a',w*(k/7-.5),y+.003,b-.185,.016,.009,.371)
 f.use(0,'Porch landing')
 f.box('bfb7a58',0,.429,29.473,10.796,.916,5.701)
 for s in [-1,1]:
  for j in range(4):
   b=30.597-j*.413;y=.082+(j+1)*.199
   f.box(granite,s*7.176,y/2,b,3.644,y,.507)
  f.box(granite,s*7.12,.407,27.698,3.795,.927,2.149)
  f.box(wall,s*4.821,3.766,30.025,.637,6.374,3.412)
  f.box(soffit,s*6.782,6.553,27.649,3.846,.551,3.763)
  # Local box above leaves a real side opening into the entrance hall.
 # Central three pointed arch soffits and deeply moulded returns.
 for i in [-2,-1,0,1,2]:
  a=abs(i);s=1 if i>=0 else -1
  x=[0,3.501,6.971][a]*s
  r=[1.513,1.213,1.172][a]
  b=[31.416,31.416,28.49][a]
  spring=[4.032,3.665,3.75][a]
  top=[7.456,7.456,6.649][a]
  rise=[2.292,1.651,1.52][a]
  f.use(0,'Portico spandrels').part.ambient_bake=.32
  spandrel(f,x,b,spring,r,rise,top,.618,portalStone,n=18)
  jambs(f,x,b+.271,floor,spring,r,rise,.201,.261,dress,3)
  for j in [-1,1]:
   f.use(0,'Porch piers')
   R=x+j*(r+.178)
   f.box(lime,R,(spring+floor)/2,b,.481,spring-floor,.604)
   f.box(portalStone,R,(spring+top)/2,b,.492,top-spring,.617)
   f.box(plinth,R,1.231,b+.121,.543,.818,.984)
   colonette(f,x+j*(r+.092),b+.472,1.532,spring,.133,a!=2)
  if a>0:
   relief(f,x,b+.346,spring+rise+.868,.411 if a==1 else .316,True)
  # Two restrained bands between the arches and the upper wall.
  sill(f,x,b+.341,top-.127,2*r+.715,lime,.386)
  for k in [-1,0,1]:
   relief(f,x+k*.741,b+.338,top-.675,.251)
 for j in [-1,1]:
  for x in [1.93,5.086,8.618]:
   b=31.579 if x<5.2 else 28.681
   z=7.541 if x<5.2 else 6.812
   f.use(0,'Relieving buttresses').part.ambient_bake=.34
   f.box(wall,j*x,z*.5+.24,b,.64,z-.48,.866,.046)
   f.box(lime,j*x,1.481,b+.117,.812,1.41,1.154,.067)
   f.box(chalk,j*x,2.154,b+.121,.856,.16,1.173)
   f.box('d6d0c55',j*x,2.253,b+.121,.83,.052,1.087)
   f.box(lime,j*x,z-.103,b+.093,.896,.221,1.141)
   f.box(dress,j*x,z+.052,b+.096,1.019,.096,1.26)
   f.use(1,'Plinth rondels')
   roundel(f,'dcd3c55',j*x,b+.699,1.692,.232,24,.052)
   ring(f,'c3baaa5',j*x,1.692,b+.733,.219,.029,.04,24)
   f.use(2,'Blind gables')
   lancet(f,chalk,j*x,b+.455,5.217,.228,.375,.166,.061,7)
   for k in [-1,1]:f.box(chalk,j*x+k*.205,3.677,b+.451,.051,3.091,.149)
  f.use(0,'Porch roofs')
  f.box(lime,2.54*j,6.964,29.114,5.08,.827,4.781)
  # The recessed side lights flank the open centre portal.
  x=j*3.126
  f.box(portalStone,x,3.873,26.773,2.739,6.051,.66)
  side_light(x)
  f.use(0,'Porch lintels')
  f.box(portalStone,j*2.053,3.744,26.796,.934,6.63,.862)
  f.box(dress,j*2.067,5.91,29.159,.624,.478,4.76)
 west_portal()
 porch_paving()


def side_light(x):
 b=27.17
 sill(f,x,b+.067,1.19,1.628,portalStone,.281)
 jambs(f,x,b,1.29,3.73,.665,.943,.155,.24,portalTrim,steps=2)
 f.use(0,'West aisle glass')
 f.box('3334315',x,2.51,b+.009,1.329,2.443,.134)
 lancet(f,'292b295',x,b+.038,3.73,.665,.943,.122,n=14,fill=True)
 f.use(2,'West aisle leads')
 for i in range(13):
  y=1.4+.177*i
  for side in [-1,1]:
   f.rod('514d443',(x+side*.583,b+.096,y),(x,b+.108,y+.092),.011,5)
   f.rod('514d443',(x,b+.108,y+.092),(x+side*.583,b+.096,y+.178),.011,5)
 for i in [-1,0,1]:
  f.box('6b655a2',x+i*.581,2.516,b+.136,.025,2.44,.03)


def west_portal():
 # The front arch shades a vaulted passage over four metres deep.
 # Its smaller timber door and fanlight stand at the inner stone head.
 stations=[
  (31.15,1.513,4.057,2.303,'ddd5c75'),
  (29.79,1.468,3.973,2.166,'c9c0af5'),
  (28.43,1.347,3.79,1.948,'bbb19f5'),
  (27.36,1.164,3.605,1.575,'b4a8985'),
 ]
 f.use(0,'Vaulted west passage')
 for (b,r,y,h,colour),(back,R,Y,H,_) in zip(stations,stations[1:]):
  outer=ogive(r,h,18)
  inner=ogive(R,H,18)
  for i in range(len(outer)-1):
   A,B=outer[i:i+2];C,D=inner[i:i+2]
   f.face(colour,[(A[0],b,y+A[1]),(C[0],back,Y+C[1]),(D[0],back,Y+D[1]),(B[0],b,y+B[1])])
  for sign in [-1,1]:
   wallFace=[(sign*r,b,floor),(sign*r,b,y),(sign*R,back,Y),(sign*R,back,floor)]
   f.face(col(colour,1.027),wallFace if sign<0 else wallFace[::-1])
 for b,r,y,h,colour in stations[1:3]:
  f.use(1,'Inner arch courses')
  lancet(f,col(colour,1.039),0,b+.041,y,r+.061,h+.071,.137,.096,n=18)
  for sign in [-1,1]:
   f.box(col(colour,1.034),sign*(r+.025),(y+floor)/2,b+.052,.1,y-floor,.208,.024)
 f.use(0,'West portal lintel')
 spandrel(f,0,26.843,3.592,1.157,1.583,7.01,.74,c=portalStone,n=18)
 jambs(f,0,27.204,floor,3.592,1.145,1.583,.189,.286,portalTrim,steps=2)
 for sign in [-1,1]:
  f.use(0,'West portal cheeks')
  f.box('c6bcaa5',sign*1.388,(floor+3.592)/2,26.845,.515,3.592-floor,.74,.038)
  f.use(0,'Open oak doorway')
  f.box(portalOak,sign*1.1,2.159,26.961,.136,2.558,.43,.022)
  f.box(portalOak,sign*1.146,2.192,26.532,.143,2.559,.928,.023)
  f.box('5946363',sign*1.112,2.154,26.598,.067,2.473,.722,.012)
  for z in [1.125,1.866,2.67,3.168]:
   f.box('6751413',sign*1.081,z,26.586,.046,.061,.768,.012)
  f.use(2,'Door fittings')
  f.rod('aa89602',(sign*1.036,26.375,1.873),(sign*1.036,26.375,2.12),.022,8)
  for z in [1.281,2.881]:
   f.lathe('68523c2',sign*1.06,26.936,[(z-.062,.028),(z+.062,.028)],8)
 f.use(0,'Oak transom')
 f.box(portalOak,0,3.421,26.986,2.26,.177,.263,.026)
 f.box('73604a3',0,3.479,27.088,2.243,.042,.105,.012)
 f.use(1,'Veiled entrance fanlight')
 lancet(f,'302e2b5',0,26.914,3.506,1.119,1.566,.125,n=18,fill=True)
 f.use(2,'Entrance fanlight tracery')
 for sign in [-1,1]:
  lancet(f,'a290755',sign*.513,27.008,3.541,.505,.643,.084,.051,n=12)
  f.rod('6059532',(sign*.925,27.022,3.657),(sign*.384,27.022,4.109),.015,5)
 ring(f,'af9d855',0,4.373,27.018,.367,.058,.093,24)
 roundel(f,'4545405',0,27.012,4.373,.299,24,.091)
 for i in range(8):
  a=i*tau/8
  f.rod('625d502',(0,27.067,4.373),(.297*cos(a),27.067,4.373+.297*sin(a)),.014,5)
 f.use(0,'West plaque')
 roundel(f,'754b393',-1.915,32.055,2.54,.191,24,.042)
 ring(f,'8b674a2',-1.915,2.54,32.085,.178,.019,.028,24)


def porch_paving():
 # Small quarry tiles stop at the worn stone sill before the nave inlay.
 rng=random.Random(295)
 f.use(0,'West vestibule paving')
 f.box('988c798',0,.856,29.046,3.287,.055,4.909)
 tones=['ad9479','b6a082','b6a58d','bca68b','c3ae91','ba9e7e']
 f.use(1,'West quarry tiles')
 # The nave inset ends at end + .3045. Leave a mortar joint on
 # the porch side so the two tiled surfaces cannot quantise together.
 for row in range(21):
  b=end+.454+.233*row
  for i in range(14):
   x=(i-6.5)*.231
   f.face(rng.choice(tones),[(x-.11,b+.108,.896),(x+.11,b+.108,.896),
                              (x+.11,b-.108,.896),(x-.11,b-.108,.896)])
 f.use(0,'Worn stone threshold')
 f.box('a89b838',0,.894,26.946,2.142,.027,.354,.015)
 f.use(1,'Sill edge')
 f.box('c5b69b8',0,.91,27.105,2.122,.021,.051,.007)


def west_screen():
 # Lay out the painted fields around the tracery. Baking one wall
 # polygon behind the rose had sampled the wall in its deepest shadow.
 depth=4.629
 front=29.306+depth/2
 # These large, continuous painted faces receive live sun and shadow.
 # Keep the near-field bake on the surrounding carved stone and glass.
 f.use(0,'West screen field').part.ambient_bake=.14
 def field(left,right,bottom,top,colour=portalStone):
  f.box(colour,(left+right)/2,(bottom+top)/2,front-depth/2,
        right-left,top-bottom,depth)
 field(-4.9545,4.9545,7.36,8.48)
 field(-4.9545,4.9545,13.16,13.564)
 for sign in [-1,1]:
  def side(a,b,y,z):
   field(min(a*sign,b*sign),max(a*sign,b*sign),y,z)
  side(1.60,2.67,8.48,13.16)
  side(4.30,4.9545,8.48,13.16)
  side(2.67,4.30,8.48,8.87)
  spandrel(f,sign*3.485,front-.134,11.149,.815,1.524,13.16,.268,portalStone,n=18)
  # Backing is behind the leaded glass in the recess.
  f.box('a9a49a5',sign*3.485,10.775,29.142,1.63,3.81,4.301)
 f.box(portalStone,0,10.486,29.087,3.2,4.68,4.181)
 # The joints in the curved stone reveal follow the rose's circumference.
 for j in range(48):
  a=j*tau/48;b=(j+1)*tau/48
  def point(angle,r):return (r*cos(angle),10.486+r*sin(angle))
  def edge(angle):return 1/max(abs(cos(angle))/1.6,abs(sin(angle))/2.34)
  for shade,lo,hi in [(portalStone,1.496,None),('ded5c55',1.398,1.496)]:
   RA,RB=(edge(a),edge(b)) if hi is None else (hi,hi)
   poly(f,shade,0,front-.048,.096,[point(a,lo),point(a,RA),point(b,RB),point(b,lo)])


def facade():
 # Broad square tower. Four smaller stair piers alternate between
 # octagonal plinths and pointed hoods, with the bell cage set back.
 f.use(0,'West screen')
 west_screen()
 f.use(0,'West screen')
 f.box(wall,0,14.524,29.211,4.807,2.749,4.674)
 f.box(wall,0,14.878,25.878,8.819,1.029,4.646)
 for s in [-1,1]:
  x=s*3.456
  f.use(0,'Stepped west wall')
  f.box(wall,x,13.577,29.429,2.754,.842,4.491)
  f.use(0,'West buttress fields').part.ambient_bake=.26
  f.box(portalStone,s*5.224,10.387,29.389,.779,6.13,4.489)
  f.box(lime,s*2.078,10.419,31.641,.456,6.453,.566)
  f.box(dress,s*5.028,10.654,31.618,.581,6.664,.674)
  f.box(wall,s*4.947,8.696,27.323,1.996,3.778,2.927)
  f.box(lime,s*6.866,6.849,27.479,3.908,.782,2.85)
  f.box(wall,s*7.163,7.296,26.99,3.981,.439,2.449)
  for n in range(6):
   u=s*(5.463+n*.571)
   f.use(1,'Blind arcatelle')
   lancet(f,dress,u,28.423,7.577,.271,.423,.186,.065,5)
   for p in [-1,1]:f.box(chalk,u+p*.236,7.39,28.427,.064,.396,.197)
  f.box(dress,s*6.923,8.091,28.371,3.822,.185,.356)
  # Stone bridge from the outer turret to the central facade.
  f.use(0,'Flying buttresses')
  for j in range(12):
   p=j/12;q=(j+1)/12
   def arcAt(t):return 8.547-3.45*(1-cos(t*pi/2)),7.977+3.666*sin(t*pi/2)
   X,Y=arcAt(p);U,V=arcAt(q)
   rake(f,lime,s*X,Y,27.924,s*U,V,.254,.492)
  rake(f,dress,s*8.547,8.032,27.956,s*5.211,12.382,.435,.577)
  rake(f,chalk,s*8.463,8.584,27.989,s*5.349,12.53,.143,.669)
  f.box(wall,s*8.612,7.827,28.578,.762,2.484,.756)
  finial(f,s*8.612,28.578,9.038,1.727,.39,True)
  for x,r,z in [(5.018,.391,13.677),(2.077,.239,13.435)]:
   for y in [8.07,11.864,z-.067]:f.box(lime,s*x,y,31.624,r*2.406,.119,r*2.466)
   if x>4:finial(f,s*x,31.606,z,2.873,r,True)
  light(f,s*3.487,31.731,8.867,11.149,.823,1.524,False,1,.214)
  # Exterior guards cut reflection from the detailed stained-glass
  # panels. The inner skin is seen from the nave, through the arches.
  f.use(2,'West quarries and leads')
  for k in [-1,1]:
   x=s*3.487+k*.388
   f.box('3d42491',x,10.021,31.733,.675,2.109,.031)
   for t in range(9):
    y=9.077+.231*t
    f.box('68655e2',x,y,31.769,.679,.021,.019)
    for j in [-1,1]:
     f.rod('8885792',(x-.301*j,31.766,y-.111),(x+.301*j,31.766,y+.111),.009,4)
   for i in [-1,0,1]:f.box('5c5f612',x+.182*i,10.021,31.754,.026,2.121,.027)
  sill(f,s*3.482,31.724,13.158,3.137,lime,.497)
  for j in range(4):relief(f,s*(2.411+.623*j),31.736,8.179,.246)
  for j in range(3):foil(f,s*(2.681+j*.812),31.719,13.617,.203)
 sill(f,0,31.737,8.493,4.123,dress,.459)
 towerRose(f,0,31.853,10.486,1.448,True)
 for s in [-1,1]:
  for j in [-1,1]:foil(f,1.618*s,31.792,10.504+j*1.565,.23,4,lime,'b1b3ae2')
 for j in range(10):
  x=(j-4.5)*.374
  f.use(1,'Balcony tracery')
  lancet(f,grey,x,31.645,8.039,.184,.29,.116,n=5,fill=True)
  f.box(grey,x,7.804,31.643,.348,.467,.116)
  lancet(f,dress,x,31.792,8.06,.201,.298,.234,.069,5)
  f.box(chalk,x+.17,7.809,31.79,.068,.59,.262)
 f.use(1,'Ornamental frieze')
 f.box('ad78483',0,13.372,31.756,4.09,1.174,.167)
 f.box('ac683d5',0,13.372,31.848,3.887,.974,.046)
 f.label('f1dfbf5','IHS',0,13.43,31.921,1.432,.708,.073,1.02,font=serif())
 for j in [-1,1]:
  for k in range(4):
   foil(f,j*(1.006+k*.233),31.912,13.416+.158*sin(1.95*k),.152,4,'f0d28b2','f4e5b05')
 # Louvered belfry, then a setback above an articulated cornice.
 for j in range(4):
  g=f.sub(0,29.243,pi*j/2)
  g.use(0,'Campanile')
  if not j:
   for base,top in [(13.933,15.15),(15.15,18.463),(18.463,19.662)]:
    for x,w in [(-1.733,1.297),(0,2.169),(1.733,1.297)]:
     g.box(portalStone,x,(base+top)/2,0,w,top-base,4.785)
   for base,top in [(19.5245,20.394),(20.394,23.1),(23.1,24.7175)]:
    for x,w in [(-1.551,1.245),(0,1.857),(1.551,1.245)]:
     g.box(portalStone,x,(base+top)/2,0,w,top-base,4.266)
  for s in [-1,1]:
   g.box(lime,s*2.243,16.971,2.368,.422,5.495,.512)
   g.box(lime,s*1.972,22.172,2.089,.364,5.016,.449)
   g.box(lime,s*1.958,18.973,2.416,.631,.266,.534)
   g.box(chalk,s*1.966,23.776,2.202,.58,.224,.453)
   x=s*.836
   jambs(g,x,2.517,15.167,17.368,.552,1.073,.117,.182,steps=2)
   shutters(g,x,2.456,15.147,1.116,2.262,1)
   lancet(g,shadow,x,2.457,17.389,.56,1.076,.107,n=8,fill=True)
   foil(g,x,2.516,17.729,.277,3)
   g.use(0,'Belfry')
   g.box('b5b4ac10',s*.404,21.542,2.181,.561,1.978,.147)
   g.arch(lime,s*.404,22.529,2.242,.392,.489,.241,12,.086)
   colonette(g,s*.774,2.294,20.393,22.596,.089)
   finial(g,s*1.977,2.014,24.896,2.092,.323,True)
  for y,w,b in [(14.124,5.582,2.418),(14.822,5.424,2.491),(19.618,5.276,2.387),(20.267,4.81,2.183),(24.232,4.779,2.124),(24.901,4.964,2.194)]:
   sill(g,0,b,y,w,lime,.441)
  for k in range(9):foil(g,(k-4)*.449,2.402,14.497,.158)
  g.use(1,'Belfry hoods')
  g.arch(lime,0,22.475,2.229,1.066,1.12,.26,16,.133)
  foil(g,0,2.224,23.116,.256,4)
  for k in range(14):
   g.use(2,'Belfry crockets').box(chalk,(k-6.5)*.308,24.551,2.225,.134,.361,.17)
  g.box(chalk,0,21.558,2.268,.148,2.295,.176)
 f.use(0,'Slate spire').lathe('7179822',0,29.243,[(24.862,2.324),(25.067,2.284),(25.793,1.839),(35.289,.085)],8)
 for j in range(8):
  a=j*pi/4
  f.use(1,'Standing seams').rod('c5c4bc2',(2.275*cos(a),29.243+2.275*sin(a),24.986),(0,29.243,35.438),.041,6,.022)
 f.use(0,'Finial cross')
 f.lathe(brass,0,29.243,[(35.082,.067),(35.392,.158),(35.669,.071),(37.016,.053)],8)
 f.box('dbcead2',0,36.195,29.243,1.346,.139,.132)
 f.box(chalk,0,36.098,29.243,.132,1.783,.137)
 for s in [-1,1]:
  f.box(brass,s*.611,36.19,29.243,.063,.319,.063)


def finish():
 h.group['Sources']='OpenStreetMap contributors; CHIJMES Heritage Trail; URA restoration plans'
 h.group['Status']='Metric study. Inferred elevations, stained glass, furnishings and surrounding garden.'
 save(h,'chijmes',[
   ('square',f.p(-1.438,51.27,1.824),f.p(-2.591,28.84,3.536),20.174,.111),
   ('approach',f.p(-12.7,51.881,1.637),f.p(-6.37,29.20,3.183),28.61,.113),
   ('sign',f.p(-11.42,40.569,1.199),f.p(-15.014,35.862,.926),31.671,.041),
   ('arcade',f.p(17.497,22.916,1.754),f.p(15.725,8.77,2.37),23.13,.088),
   ('tower',f.p(8.137,55.848,2.017),f.p(0,27.58,6.451),17.143,.159),
   ('portal',f.p(.57,34.681,1.779),f.p(.033,26.843,3.07),24.51),
   ('side',f.p(18.886,-3.862,2.028),f.p(9.776,12.651,4.236),22.564,.096),
   ('vault',f.p(.579,23.521,2.584),f.p(.084,-4.343,6.671),18.169),
   ('apse',f.p(3.163,5.651,2.564),f.p(-.247,-10.331,5.953),17.163),
   ('choir',f.p(-.357,-7.321,3.253),f.p(-.111,20.274,6.453),17.543),
   ('capital',f.p(3.481,4.246,4.776),f.p(5.378,5.87,5.29),39.255),
   ('aerial',f.p(-114.45,114.81,87),f.p(-7.608,-10.82,4.12),30.449)])



def arc_wire(e,c,path,r,n=6):
 for A,B in zip(path,path[1:]):e.rod(c,A,B,r,n)
def chandeliers():
 # The venue photographs show two rows of crystal baskets beside the
 # aisle columns. The centre of the vault is open between the bosses.
 for j in range(7):
  for side in [-1,1]:
   yield side*4.928,start+j*pitch+.069

def crystal(e,x,b):
 e=e.sub(x,b)
 rim=4.729
 radius=.519
 e.use(1,'Crystal basket • brass')
 e.lathe(brass,0,0,[(6.031,.064),(6.166,.031),(8.715,.021)],10)
 e.lathe('b99c693',0,0,[(4.286,.027),(4.326,.103),(4.382,.154),(4.439,.135)],13)
 for z,r in [(rim,radius),(rim+.079,radius*.981)]:
  hoop=[(r*cos(tau*k/28),r*sin(tau*k/28),z) for k in range(29)]
  arc_wire(e,brass,hoop,.019,5)
 for j in range(28):
  g=e.sub(0,0,tau*j/28)
  g.use(1,'Cut crystal • basket')
  tint=['f0dfb94','dfd7c51','e7dfcc4','d9d4c51'][j%4]
  arc_wire(g,tint,[(0,.138,4.399),(0,.315,4.429),(0,.46,4.524),(0,radius,rim)],.024,5)
  g.lathe(tint,0,radius-.011,[(rim+.011,.024),(rim+.071,.044),(rim+.19,.034),(rim+.234,.012)],5)
  if j%4==0:
   g.use(2,'Crystal basket • suspension')
   g.rod(brass,(0,.043,6.043),(0,radius-.018,rim+.083),.012,5)
   g.lathe('ceaf753',0,radius*.864,[(rim+.078,.036),(rim+.178,.036)],6)
   g.lathe('faedd64',0,radius*.864,[(rim+.171,.02),(rim+.309,.032),(rim+.369,.014)],6)
  if j%2==0:
   g.use(2,'Cut crystal • lower pendants')
   g.lathe('e9e2cd1',0,radius*.688,[(4.362,.014),(4.41,.041),(4.471,.027)],6)
def rib_vault(e,b):
 # Four webs meet at the crown. The liernes follow the same equation
 # as the masonry, so a walk below reveals no detached crossing ribs.
 g=e.sub(0,b)
 R,D=5.376,pitch/2
 def vertex(x,t,d=0):
  xx=abs(x);tt=abs(t)
  q=max(xx,tt)
  if q<.0001:return (0,0,14.381-d)
  if xx>=tt:
   H=12.357-3.524*(1-sqrt(max(0,1-(tt/q)**1.82)))
  else:H=14.273-5.44*(1-sqrt(max(0,1-(xx/q)**1.694)))
  return x*R,t*D,14.381-q**1.874*(14.381-H)-d
 radial_steps,across_steps=12,20
 # The web steepens at the diagonal ribs. Bias samples there without
 # crowding the first ring below the game mesh's centimetre precision.
 linear=[2*j/across_steps-1 for j in range(across_steps+1)]
 across=[(5*t-t**3)/4 for t in linear]
 # The pale plaster takes a soft contact shadow at the raised stonework.
 g.use(0,'Rib vault webs').part.ambient_bake=.30
 # Twisted quads put the ambient-light sample behind their own triangles.
 for s in [-1,1]:
  for k in [0,1]:
   def web(i,j):
    q=i/radial_steps;t=across[j]*q
    return vertex(t,q*s) if k else vertex(q*s,t)
   for i in range(radial_steps):
    for j in range(across_steps):
     inner,outer,next_outer=web(i,j),web(i+1,j),web(i+1,j+1)
     triangles=[(inner,outer,next_outer)]
     if i:triangles.append((inner,next_outer,web(i,j+1)))
     for face in triangles:
      g.face('e4ded15',face[::-1] if (s==1)!=(k==0) else face)
   g.use(1,'Pointed ribs')
   pts=[vertex(s*i/12,(-1 if k else 1)*i/12,.051) for i in range(13)]
   arc_wire(g,alabaster,pts,.113,8)
   arc_wire(g,dress,[(x,t,z-.107) for x,t,z in pts],.052,6)
   g.use(0,'Rib vault webs')
  g.use(1,'Transverse arches')
  for dim in range(2):
   pts=[vertex(i/12,s,.081) if dim else vertex(s,i/12,.059) for i in range(-12,13)]
   arc_wire(g,alabaster,pts,.136 if dim else .091,7)
  arc_wire(g,lime,[vertex(i*s/12,0,.043) for i in range(13)],.084,6)
  g.use(0,'Rib vault webs')
 g.use(1,'Keystones')
 g.lathe(lime,0,0,[(14.117,.112),(14.226,.281),(14.418,.316)],9)
 g.lathe(brass,0,0,[(14.046,.095),(14.139,.149)],9)
 g.box(lime,0,14.308,0,.138,.116,pitch+.013)
def chapel_wall(g,step):
 # Wall cut right through at every lancet. Returns are seen from
 # the shuttered garden facade and again from the aisle.
 base=1.476;spring=4.281;r=.833;rise=1.376
 w=pitch/2
 g.use(0,'Nave aisle')
 g.box(wall,0,.708,0,pitch,1.574,.568)
 for s in [-1,1]:
  g.box(wall,s*(r+w)/2,(7.862+base)/2,0,w-r+.007,7.862-base,.568)
 spandrel(g,0,0,spring,r,rise,7.862,.568)
 light(g,0,0,base,spring,r,rise,True,step,.566)
 g.use(1,'Deep hoods')
 lancet(g,'bfbfb95',0,.317,spring,1.117,1.759,.184,.108,10)
 for s in [-1,1]:g.box('c4c4bf5',s*1.068,(spring+1.114)/2,.313,.124,spring-1.114,.164)
 g.box('c4c4bf5',0,1.114,.314,2.256,.158,.166)
 g.box(soffit,0,6.011,.296,pitch,.084,.127)
 for j in range(6):foil(g,(j-2.5)*.621,.304,6.586,.186,4,lime,'aaa9a3')
 sill(g,0,.262,7.121,pitch,dress,.383)
 for j in range(9):
  x=(j-4)*.455
  g.use(2,'Gallery parapet')
  g.box(grey,x,7.411,.314,.31,.451,.089)
  lancet(g,lime,x,.369,7.561,.201,.265,.156,.063,4)
  g.box(lime,x-.178,7.37,.379,.086,.433,.15)
 g.use(0,'Aisle ceiling')
 g.box(soffit,0,7.136,-1.515,pitch,.444,3.098)
 g.face('80736d2',[(-w,.058,7.67),(w,.058,7.67),(w,-3.127,8.994),(-w,-3.127,8.994)])
 g.use(1,'Ribs in side aisle')
 g.box(lime,0,6.744,-1.541,.234,.337,3.189)
 g.box(lime,0,6.81,-1.28,pitch,.159,.144)
 g.lathe('cdb4894',0,-1.576,[(6.243,.069),(6.389,.147),(6.547,.182),(6.641,.089)],8)
 # Clerestory above the side aisle with clear fanlights and no shutters.
 top=g.sub(0,-2.889)
 top.use(0,'Clerestory walls')
 top.box(wall,0,8.376,0,pitch,1.942,.624)
 for s in [-1,1]:
  top.box(wall,s*1.531,11.402,0,1.019,4.272,.623)
 spandrel(top,0,0,10.981,1.031,1.217,13.538,.623)
 light(top,0,0,9.287,10.981,1.028,1.219,False,step+4,.621)
 top.use(0,'Transverse arches')
 spandrel(top,0,0,5.337,1.809,1.827,7.443,.579)
 for s in [-1,1]:
  top.use(0,'Transverse arches').box(wall,s*1.946,6.273,0,.228,2.419,.621)
  jambs(top,0,s*.311,.914,5.313,1.793,1.898,.094,.129,dress,2)
 sill(top,0,-.312,7.587,pitch,alabaster,.443)
 sill(top,0,.339,13.029,pitch,chalk,.441)


def nave():
 L=end-start;B=(end+start)/2
 f.use(0,'Nave floor')
 f.box('c9b68c14',0,.358,B,17.18,1.041,L+.661)
 f.use(1,'Aisle inlay')
 f.box('dec79c14',0,.889,B,3.298,.019,L+.609)
 for s in [-1,1]:
  f.box('7149373',s*1.757,.882,B,.163,.026,L+.271)
  f.box('c49c562',s*1.896,.883,B,.078,.028,L+.278)
  f.box('87683d3',s*5.413,.883,B,.167,.028,L+.271)
  f.box('bfbab18',s*9.202,.356,B,1.412,1.043,L+1.164)
  f.use(0,'Slated roof')
  poly(f,'7b79772',0,B,L+.341,[(0,17.354),(-5.917,13.226),(-5.917,12.893),(0,17.061)] if s<0 else [(0,17.061),(5.917,12.893),(5.917,13.226),(0,17.354)])
  f.use(1,'Roof seams')
  for j in range(42):
   b=start+.732*j
   f.rod('9e9b972',(0,b,17.344),(5.892*s,b,13.25),.034,6)
  for bay in range(8):
   b=start+bay*pitch
   g=f.sub(s*8.289,b,s*pi/2)
   g.use(0,'Nave buttresses')
   g.box(lime,0,3.791,.295,.69,7.193,.861)
   g.box(grey,0,2.036,.684,.552,2.51,.114)
   g.taper(lime,0,7.121,.364,.814,1.411,.823,.462,.555,-.118)
   g.box(lime,0,1.063,.427,.917,1.109,.95)
   for v in [1.693,6.296,7.233,8.434]:g.box(dress,0,v,.413,.83,.143,.908)
   finial(g,0,.461,8.47,1.592,.293)
   g.use(0,'Flying buttresses')
   # Bridge across the aisle on an arch, tangent at the outer pier.
   q=f.sub(s*5.5,b)
   for i in range(6):
    a=i/6*pi/2;A=(i+1)/6*pi/2
    rake(q,wall,s*(.114+2.936*cos(a)),8.206+2.984*sin(a),0,s*(.114+2.936*cos(A)),8.206+2.984*sin(A),.262,.372)
   rake(q,dress,s*3.062,8.366,0,0,11.884,.311,.475)
   g.use(1,'Rainwater goods')
   g.lathe('b7b9b62',-.459,.351,[(.662,.068),(7.136,.068)],8)
   for v in [1.423,4.337,6.866]:g.box('afb2ae2',-.465,v,.296,.194,.055,.278)
   e=f.sub(s*5.378,b)
   e.use(0,'Aisle columns')
   e.lathe(lime,0,0,[(floor,.49),(1.551,.438),(1.796,.281),(5.044,.278),(5.372,.451)],12)
   e.box(wall,0,6.631,0,.483,2.676,.591)
   e.box(lime,0,5.379,0,.833,.184,.869,.137)
   e.use(1,'Compound shafts')
   for j in range(6):
    t=j*pi/3
    colonette(e,.286*cos(t),.286*sin(t),floor,5.296+(j%2)*.003,.111,j%3==0)
   # Seat the three upper shafts into a bearing block. Their original
   # shared base plane floated 39 mm above the abacus and intersecting
   # bottom caps read as black shards from underneath.
   e.use(1,'Bearing blocks')
   e.box(lime,-s*.366,5.467,0,.592,.147,.791,.053)
   for j in range(3):colonette(e,-s*(.324+.106*cos(j*pi/2-pi/2)),(j-1)*.173,5.48+j*.003,8.817+j*.002,.113)
   e.use(0,'Clerestory supports')
   e.box(lime,0,10.226,0,1.043,6.368,.389,.166)
   if bay%2==0:
    e.box('ffe8b74',-s*.511,4.111,0,.133,.353,.264)
  for j in range(7):chapel_wall(f.sub(8.289*s,start+pitch*(j+.5),s*pi/2),j)
 f.use(1,'Ridge roll')
 f.rod('8384812',(0,start,17.323),(0,end,17.323),.114,9)
 for j in range(7):
  b=start+(j+.5)*pitch
  rib_vault(f,b)
 for x,b in chandeliers():crystal(f,x,b)
 # Close both ends under the ridge.
 for g in [f.sub(0,end),f.sub(0,start,pi)]:
  g.use(0,'Gable walls')
  poly(g,wall,0,0,.787,[(-5.527,12.227),(5.527,12.227),(5.527,13.286),(0,17.312),(-5.527,13.286)])
  for j in [-1,1]:g.box(wall,j*6.959,4.016,0,3.434,7.747,.689)
 f.use(0,'West gallery')
 f.box(wall,0,9.658,end,10.633,5.946,.738)
 # Luminous rose window seen from the central aisle.
 towerRose(f.sub(0,end-.591,pi),0,0,10.261,1.866)
 f.use(0,'Choir loft')
 f.box(lime,0,5.021,24.774,10.972,.393,3.509)
 balusters(f,0,23.054,5.226,10.645,1.131,alabaster,.323,2)
 for x in [-3.601,3.601]:column(f,x,23.287,.887,4.021,.269,lime,False,'corinthian',2)


def choir():
 # Seven faceted bays. The choir fills the return behind the nave and is
 # set three shallow steps up, with a level central aisle to the first riser.
 e=f.sub(0,start,pi)
 e.use(0,'Choir arch')
 spandrel(e,0,0,7.664,4.387,4.531,13.418,.778)
 for s in [-1,1]:e.box(wall,4.934*s,6.985,0,1.177,12.902,.796)
 jambs(e,0,-.497,.878,7.651,4.391,4.413,.291,.247,dress,4)
 for s in [-1,1]:
  column(e,s*4.518,-.647,.882,6.816,.295,alabaster,False)
  e.use(1,'Gilded soffit')
  if s>0:lancet(e,brass,0,-.714,7.69,4.427,4.526,.093,.068,17)
  for x in [4.163,4.815]:e.box(alabaster,x*s,4.328,-.192,.277,6.83,1.434)
 for k in range(3):
  e.use(0,'Sanctuary steps')
  e.box('e9dbbd8',0,.491+.096*k,1.331+k*.524,8.511,1.132+.192*k,.534)
  e.use(1,'Amber nosings').box('97784f2',0,1.042+k*.192,1.074+k*.524,8.537,.053,.053)
 R=4.849;B=8.583
 e.use(0,'Sanctuary stage')
 e.box('cab39114',0,.762,B*.5+1.357,R*2,1.58,B-2.613)
 e.lathe('d3b99414',0,B,[(.0,R),(1.523,R)],20)
 for s in [-1,1]:
  e.use(0,'Sanctuary')
  e.box(lime,s*5.184,5.341,B/2,.718,10.929,B+.314)
  e.box('e7e3da5',s*4.729,4.911,1.679,.647,9.722,3.033)
  for n in range(2):
   g=e.sub(s*4.796,3.179+3.413*n,pi*s/2)
   light(g,0,-.116,2.351,6.549,.918,1.572,False,n+3,.631)
  e.use(0,'Chancel roof')
  poly(e,'8e87812',0,4.291,B,[(0,13.496),(-5.581,10.432),(-5.581,10.138),(0,13.228)] if s<0 else [(0,13.228),(5.581,10.138),(5.581,10.432),(0,13.496)])
  for i in range(11):
   b=i*.839
   e.rod('b6aca42',(0,b,13.533),(s*5.503,b,10.454),.037,6)
 n=7
 rad=5.367
 # The chancel's ridge sits below the main nave. A continuous intrados
 # bridges the two gables. Its end cross-section meets the seven apse fans
 # exactly at the springing, even when looking straight up from the dais.
 def ceiling(u,b):return (u,b,11.744-2.157*abs(u)/rad)
 e.use(0,'Chancel soffits')
 # The Gothic head of the opening is higher than the sanctuary vault.
 # Return the vault up to the reveal instead of leaving an open slit.
 poly(e,'e9e4d95',0,.451,.194,[(-4.856,9.666),(0,11.672),(4.856,9.666),(4.856,10.551),(0,13.113),(-4.856,10.551)])
 for s in [-1,1]:rake(e,dress,s*4.786,9.684,.313,0,11.703,.193,.21)
 for s in [-1,1]:
  pts=[ceiling(0,-.219),ceiling(s*rad,-.219),ceiling(s*rad,B),ceiling(0,B)]
  e.face('efe8dc5',pts if s>0 else list(reversed(pts)))
  for b in (1.04,4.792,B):
   e.use(1,'Chancel ribbing')
   a=[(s*rad*i/12,b,11.66-2.157*(i/12)**.994-.18*(i/12)**6) for i in range(13)]
   arc_wire(e,dress,a,.102,7)
   arc_wire(e,'cfbe9c5',[(x,y,z-.104) for x,y,z in a],.031,5)
   e.rod(alabaster,(s*4.698,b,2.318),(s*4.698,b,9.836),.123,9)
   e.lathe(dress,s*4.698,b,[(8.329,.117),(8.479,.214),(8.58,.272),(8.701,.243)],9)
  for j in range(2):
   lo=(1.04,4.792)[j];hi=(4.792,B)[j]
   for t in [-1,1]:
    a=[(s*rad*i/12,(hi+lo)*.5+t*(hi-lo)*i/24,11.646-2.157*i/12-.229*(i/12)**5) for i in range(13)]
    arc_wire(e,alabaster,a,.074,6)
 e.rod(dress,(0,0,11.684),(0,B,11.684),.073,7)
 for j in range(n):
  a=pi*(j+.5)/n-pi/2;radMid=rad*cos(pi/(2*n))
  g=e.sub(radMid*sin(a),B+radMid*cos(a),a)
  g.use(0,'Polygonal apse')
  w=2*rad*sin(pi/(2*n))+.127
  g.box(wall,0,1.352,0,w,2.851,.664)
  g.box(wall,0,9.755,0,w,1.601,.648)
  for s in [-1,1]:g.box(wall,s*(w/4+.359),5.914,0,w*.5-.713,6.512,.652)
  spandrel(g,0,0,7.691,.726,1.277,9.016,.688)
  light(g,0,0,2.673,7.698,.721,1.277,False,j,.658)
  for s in [-1,1]:
   colonette(g,s*(w/2-.128),-.491,1.452,7.924,.13,True)
   g.use(1,'Apse buttresses')
   g.box(wall,s*(w/2-.18),4.912,.471,.329,9.919,.618)
   finial(g,s*(w/2-.18),.483,9.786,1.195,.167)
  # Independent roof planes, fanned vault soffit and small boss.
  U=rad*sin(a-pi/(2*n));u=rad*sin(a+pi/(2*n))
  V=B+rad*cos(a-pi/(2*n));v=B+rad*cos(a+pi/(2*n))
  e.use(0,'Polygonal roof')
  e.face('827e792',[(U,V,10.344),(u,v,10.344),(0,B,13.444)])
  e.face(alabaster,[(u,v,9.587),(U,V,9.587),(0,B,11.744)])
  e.rod('a9a59f2',(U,V,10.38),(0,B,13.476),.066)
  e.use(1,'Chancel ribbing')
  arc_wire(e,dress,[(U*.88,V-.378,7.65),(U*.892,V-.391,9.331),(U*.599,(V-B)*.623+B,10.579),(0,B,11.658)],.132)
 e.use(1,'Gilt inlay')
 e.lathe(brass,0,B,[(1.538,2.211),(1.579,2.218)],40)
 e.lathe('e1d4b014',0,B,[(1.55,1.956),(1.597,1.956)],40)
 e.lathe(brass,0,B,[(11.527,.072),(11.579,.147),(11.694,.183)],9)
def lighting():
 # Panel lights stand in for the transmitted, diffuse sky at the windows.
 # Kept separate from the architectural collection for simple re-lighting.
 rig=bpy.data.collections.new('Chapel illumination')
 bpy.context.scene.collection.children.link(rig)
 def lamp(name,loc,watts,colour,r,target=None,height=None):
  kind='AREA' if target else 'POINT'
  data=bpy.data.lights.new(name,kind);data.energy=watts;data.color=colour
  obj=bpy.data.objects.new(name,data)
  rig.objects.link(obj);obj.location=f.p(*loc)
  if target:
   obj.rotation_euler=(Vector(f.p(*target))-Vector(obj.location)).to_track_quat('-Z','Y').to_euler()
   data.shape='RECTANGLE';data.size=r;data.size_y=height or r
  else:data.shadow_soft_size=r
 for x,b in chandeliers():
  lamp('Crystal basket',(x,b,4.956),164,(1,.909,.742),.521)
 for j in range(7):
  b=start+(j+.5)*pitch
  for s in [-1,1]:
   lamp('Raked daylight',(s*4.809,b,10.062),197,(.871,.933,1),1.565,(s*2.052,b,4.418),2.648)
   lamp('Aisle daylight',(s*7.654,b,3.633),103,(1,.946,.825),1.536,(s*5.054,b,3.224),2.337)
   if j%2==0:lamp('Wall light',(s*4.621,start+j*pitch,4.118),92,(1,.74,.432),.378)
 lamp('Apse',(0,-8.104,6.873),832,(1,.815,.569),1.011)
 lamp('Apse wash',(0,-7.026,7.918),546,(1,.931,.843),3.531,(0,-9.622,11.56))
 lamp('Choir arch',(0,-3.423,6.661),236,(1,.949,.884),3.281,(0,-4.53,10.341))
 lamp('Portal glass wash',(0,27.531,3.016),26,(1,.859,.691),.633,(0,26.578,2.279))
 lamp('Transmitted rose',(0,25.176,10.271),356,(.942,.935,1),2.707,(0,18.457,6.162))
 lamp('Choir stall',(0,24.218,4.474),116,(1,.859,.663),.411)
from ceremony import ceremony
from cloister import caldwell,courts
from cloister_garden import landscape
def complete():
 porch()
 facade()
 nave()
 choir()
 ceremony(f)
 caldwell(f)
 courts(f)
 landscape(f)
 lighting()
 finish()
complete()

