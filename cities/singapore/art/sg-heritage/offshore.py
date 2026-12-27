"""Breakwater 17. A fictional training station clear of the Singapore coast.
The geometry and the collision schedule are made from the same dimensions."""
from pathlib import Path
import sys,random
sys.path.insert(0,str(Path(__file__).parent.resolve()))
from stonework import *
clear()
h=House('Breakwater-17')
f=h.frame()
R=random.Random(7819)
shell='727a78';cb='394143';gasket='262e30';ivory='e8dfc7';rust='a4643f2';stain='615147'
red='b5482a5';strobes='ec53264';glass='4c777f1';teal='3765655';amber='dcaa455';zinc='8b96912'
faces=[]
def solid(c,x,z,w,d,y,H,r=0):
 f.box(c,x,y+H/2,z,w,H,d,r);faces.append([x,z,w,d,y,y+H])
def rail(x,z,n,s=2.5,alongZ=False,b=0):
 f.use(2,'Galvanised handrails')
 dx,dz=(0,s) if alongZ else (s,0)
 for i in range(n+1):
  f.rod(zinc,(x+i*dx,z+i*dz,b),(x+i*dx,z+i*dz,b+1.136),.043,5)
 for y in [.487,1.139]:f.rod(zinc,(x,z,b+y),(x+n*dx,z+n*dz,b+y),.042,5)
def hoop(x,z,r,w,c,y=.035,n=62):
 for j in range(n):
  a=j*tau/n;b=a+tau/n
  f.face(c,[(x+cos(A)*t,z+sin(A)*t,y) for A,t in [(a,r),(a,r-w),(b,r-w),(b,r)]])
def deck():
 f.use(0,'Sea wall')
 f.box('666b67',0,-2.86,0,204.,5.65,168.,.41)
 f.box('3c4641',0,-3.286,0,204.12,2.31,168.12,.41)
 f.box('534c44',0,-1.84,0,204.11,.236,168.11,.41)
 f.box('969082',0,-.248,0,204.297,.444,168.281,.41)
 f.use(1,'Quay concrete slab')
 for i in range(17):
  for j in range(14):
   f.box(col('959088',R.uniform(.956,1.035)),(i-8)*12,-.067,(j-6.5)*12,11.967,.137,11.968)
 for s in [-1,1]:
  for i in range(-9,10):
   if s==1 and abs(i)<2:continue
   x=i*10.5
   f.box('30383b',x,-1.476,s*84.18,1.339,2.641,.286)
   f.box(gasket,x,-1.438,s*84.401,1.046,2.528,.368)
   f.box(amber,x,-.13,s*84.412,1.154,.27,.396)
   f.lathe(cb,x,s*82.772,[(0,.294),(.144,.335),(.211,.216),(.522,.238),(.579,.341),(.694,.327)],9)
   f.box('ceb876',x,.021,s*83.286,10.51,.04,.185)
  for i in range(-7,8):
   z=i*10.5
   f.box('30383b',s*102.207,-1.454,z,.372,2.808,1.165)
   f.box(gasket,s*102.436,-1.432,z,.33,2.585,.728)
   f.box(amber,s*102.446,-.161,z,.355,.248,.764)
   f.box(amber,s*101.327,.025,z,.198,.04,10.499)
  # A wide boat landing with a short stair up to the apron.
  f.box('6d6e67',s*9.2,-1.46,91,1.125,3.293,15.42)
  rail(s*9.2,84,6,2.345,True,.19)
 f.box(cb,0,-2.729,91.112,17.59,2.24,14.4)
 for j in range(10):
  z=84.281+j*.613;top=-.157*j
  f.box(shell,0,(top-2.52)*.5,z,17.536,2.52+top,.615)
  f.use(1,'Landing treads').box(amber,0,top-.013,z+.249,17.539,.046,.094)
 f.use(0,'Outer pier')
 f.box('989487',0,-1.95,94.251,17.575,.759,8.282)
 for i in [-1,1]:f.lathe(cb,i*5.918,97.748,[(-1.571,.347),(-1.451,.314),(-1.397,.198),(-1.037,.233),(-1.009,.303),(-.931,.303)],9)
 f.use(1,'Deck markings')
 for x in [-12.4,-12.12,12.12,12.4]:f.box(ivory,x,.024,3.876,.126,.039,154.849)
 for j in range(-6,7):f.box(amber,0,.024,j*11.449,.245,.041,4.972)
 for x in [-52,52]:
  for z in [-10,10]:f.box(ivory,x,.019,z,78.85,.03,.222)
  for k in range(-4,5):f.box(amber,x+k*9,.026,0,5.19,.034,.211)
 for j in range(15):
  x=-10.75+1.5*j
  f.box(ivory,x,.05,76,.871,.04,3.481)
 f.use(0,'VTOL pad')
 f.lathe('505e5a',59,48,[(-.026,19.594),(.058,19.594)],64)
 f.use(1,'Deck markings')
 hoop(59,48,18.406,.588,ivory,.09)
 hoop(59,48,14.971,.684,amber,.087)
 f.box(ivory,59,.079,48,7.11,.045,1.392)
 for s in [-1,1]:f.box(ivory,59+s*3.575,.085,48,1.476,.051,11.602)
 for i in range(24):
  a=tau*i/24;x=59+cos(a)*19.711;z=48+sin(a)*19.711
  f.lathe('ffe3984',x,z,[(0,.171),(.092,.15),(.125,.136)],7)
def cargo(x,z,c,k=1):
 for row in range(k):
  color=col(c,1-row*.066);y=row*2.648
  f.use(0,'Cargo stack')
  solid(color,x,z,12.19,2.432,y,2.613,.094)
  f.use(1,'Steel framing')
  for s in [-1,1]:
   v=z+s*1.219
   for edge in [.104,2.535]:f.box(col(color,.75),x,y+edge,v,12.181,.172,.119)
   for u in [-6.,6.]:f.box(col(color,.95),x+u,y+1.312,v,.18,2.612,.124)
   f.use(2,'Corrugated steel')
   for j in range(-15,16):f.box(col(color,.896),x+j*.372,y+1.32,v,.149,2.293,.114)
   f.use(1,'Steel framing')
   for j in [-.914,-.282,.282,.914]:
    f.rod(zinc,(x+6.138*s,z+j,y+.088),(x+6.138*s,z+j,y+2.495),.037,5)
    f.box('596260',x+6.166*s,y+.754,z+j,.088,.091,.381)
  f.use(2,'Container identifier')
  if k<3 or row==0:f.label('e8dac1','CP  /  %04d'%R.randrange(1000,9999),x-3.928,y+1.767,z+1.286,2.499,.431,.014)
def hangar(x,z,w,d,n):
 f.use(0,'Arched hangar')
 H=11.2
 for s in [-1,1]:solid('697470',x+s*(w*.5-.426),z,.853,d,0,H)
 solid('626f6c',x,z-d*.5+.4,w,.791,0,H)
 def profile(t):return x+cos(t)*w*.507,H+sin(t)*4.496
 for j in range(16):
  a,b=profile(pi*j/16),profile(pi*(j+1)/16)
  def q(u,s):return (u[0],z+s*d*.528,u[1])
  ps=[q(a,-1),q(a,1),q(b,1),q(b,-1)]
  f.face('a6aaa4',ps);f.face('485457',ps[::-1])
  for s in [-1,1]:
   f.face('899692',[q(a,s),q(b,s),(x,z+s*d*.528,H-.016)][::s])
  f.use(1,'Hangar ribs')
  for i in [-.528,-.22,.19,.528]:
   f.rod('5e6a66',q(a,i/.528),q(b,i/.528),.118,6)
  f.use(0,'Arched hangar')
 faces.append([x,z,w,d,H-.14,H+3.63])
 f.use(1,'Hangar cladding')
 for s in [-1,1]:
  u=x+s*w/2
  f.box(cb,u,1.058,z,.116,2.099,d)
  for j in range(10):
   v=z-.466*d+j*d*.103
   f.box(zinc,u,5.631,v,.182,11.212,.168)
   f.box(glass,u,8.839,v+d*.051,.112,1.818,d*.098)
  f.box(red,x+s*(w/2-.751),5.544,z+d*.511,1.547,11.114,.657)
  f.box(red,x+s*(w/2-.751),10.447,z+d*.509,2.852,1.295,.683)
  f.box(strobes,x+s*(w/2-.751),10.784,z+d*.532,.381,.361,.414)
 f.box('41494b',x,10.826,z+d*.51,w+1.31,.789,1.16)
 faces.append([x,z+d*.51,w,1.174,10.397,11.256])
 f.label(ivory,'BAY   '+n,x,12.671,z+d*.53,10.024,1.656,.08)
 f.use(1,'High bay')
 for t in [-.31,0,.31]:
  f.box(cb,x,10.858,z+t*d,w-.751,.472,.265)
  for a in [-1,0,1]:f.box('fff4cc4',x+w*.29*a,10.476,z+t*d,3.878,.264,.327)
 for s in [-1,1]:
  f.box(amber,x+s*w*.346,.031,z+.376*d,.156,.052,d*1.43)
  for i in range(7):f.box(amber,x+s*w*.416,.027,z-.365*d+i*.117*d,5.746,.044,.146)
def watch(x,z):
 f.use(0,'Signal tower')
 solid('9b9d93',x,z,10,10,0,20.73,.414)
 solid(teal,x,z,11,11,19.526,2.86)
 f.taper('535e5b',x,22.132,z,11.465,3.59,11.465,18.817,18.817)
 f.box(ivory,x,25.716,z,20.58,.541,20.58,.37)
 f.box(cb,x,26.166,z,16.171,.845,16.174)
 f.taper(glass,x,26.503,z,15.837,3.072,15.837,17.928,17.928)
 f.box('cbcabe',x,29.742,z,19.794,.396,19.794,.37)
 f.box('465454',x,30.141,z,13.176,.446,13.176,.24)
 faces.append([x,z,19.43,19.43,24.926,30.38])
 f.use(1,'Observation gallery')
 for i in range(4):
  side=f.sub(x,z,i*pi/2);side.use(1,'Observation gallery')
  for j in range(-4,5):
   side.rod(cb,(j*1.993,7.896,26.385),(j*2.237,9.004,29.64),.079,5)
  for j in range(-2,3):
   side.box('516060',j*1.689,13.517,5.024,1.374,10.117,.092)
   for t in range(4):side.box(glass,j*1.689,9.89+t*2.44,5.076,1.211,1.731,.056)
  side.box(red,0,2.139,5.03,9.511,.533,.109)
  side.label('eee5c9','17',0,6.024,5.071,3.083,2.73,.081)
 for s in [-1,1]:
  rail(x-9.754,z+s*9.896,10,1.95,False,25.923)
  rail(x+s*9.896,z-9.754,10,1.95,True,25.923)
 f.use(1,'Antenna field')
 f.lathe(zinc,x,z,[(30,.851),(39,.231),(44,.09)],10)
 for y in [33,35,37,39]:
  f.rod('aeb3ae2',(x-1.121,z,y),(x+1.121,z,y),.068)
  for s in [-1,1]:
   f.rod('b8bcb22',(x+s*1.067,z,y),(x+s*1.067,z,y+1.294),.053)
 f.lathe(strobes,x,z,[(44,.184),(44.369,.15)],8)
 for s in [-1,1]:
  f.lathe('dfded3',x+s*4.06,z+2.651,[(30,1.68),(31.4,1.68),(32.473,1.486),(33.034,.911),(33.384,.116)],12)
def portal(x,z):
 f.use(0,'Travelling crane')
 for s in [-1,1]:
  for t in [-1,1]:
   u=x+s*5.551;v=z+t*17.079
   solid(teal,u,v,2.296,3.836,0,2.191,.16)
   f.rod(teal,(u,v,1.047),(x+s*4.826,z+t*16.463,19.78),1.026,4,1.338)
   f.rod('81938b',(u,v,1.047),(x+s*4.826,z+t*8.205,19.78),.676,4,.514)
   faces.append([u,v,2.,2.,1.899,20])
   f.use(1,'Travelling crane')
   for j in [-1,1]:f.rod(cb,(u+.98,v+j,1),(u+1.297,v+j,1),.921,10)
   f.use(0,'Travelling crane')
  f.box(teal,x+s*4.896,20.06,z,1.641,2.397,42.5)
  f.box('e3dbca',x+s*4.879,21.384,z,1.877,.319,42.442)
  f.box(teal,x,18.474,z+s*16.756,10.68,1.269,1.762)
  f.label(ivory,'QUAY    17',x,18.474,z+17.691,6.818,.894,.065)
  rail(x+s*5.81,z-20.846,14,2.965,True,21.542)
 faces.append([x,z,12,42,18.003,21.3])
 f.box(amber,x,21.804,z+3,12.44,1.202,6.018)
 f.box('847461',x+3,18.227,z+3,2.061,3.312,3.54)
 f.box(glass,x+3,18.521,z+3,2.134,1.715,3.584)
 f.use(1,'Suspended spreader')
 for s in [-1,1]:
  for t in [-1,1]:
   a=x+s*1.082;b=z+3+t*2.63
   f.rod(cb,(a,b,21.137),(a,b,10.883),.045,5)
  f.box(amber,x,10.94,z+3+s*2.62,3.86,.576,1.034)
 f.box(amber,x,11.092,z+3,1.746,.361,8.848)
 faces.append([x,z+3,3.86,8.848,10.602,11.215])
def lamp(x,z):
 f.use(1,'Mast lamps')
 f.lathe(zinc,x,z,[(0,.288),(.525,.31),(.643,.19),(14,.084)],8)
 f.box(cb,x,13.956,z,3.69,1.103,.24)
 for j in range(-2,3):
  f.box('f2e4b94',x+j*.716,13.945,z+.136,.582,.859,.234)
 faces.append([x,z,.41,.41,0,14.5])
deck()
hangar(-55,-60,56,36,'02')
hangar(57,-60,54,36,'01')
watch(-26,46)
portal(-82,36)
for x,z,s in [(-55,-68,2),(46,-69,2),(-46,16,2),(-46,21,1),(-29,14,1),(-29,21,2),(26,18,2),(39,17,1),(83,19,1),(77,71,1),(-47,69,2),(-61,71,1),(-78,39,2),(-78,43,2),(-65,61,3),(-65,15,1),(-65,22,1),(-57,43,1),(-21,-29,2),(-35,-25,1),(21,-35,2),(35,-35,1),(20,-29,1),(-90,-2,2),(91,51,2),(92,-8,1),(13,65,1)]:
 cargo(x,z,R.choice(['a14532','344a52','8c897d','7d412f','53594b','475d69','2d5e5d']),s)
for x in [-94,-15,15,94]:
 for z in [-74,-12,12,74]:lamp(x,z)
for x in [-52,52]:
 for z in [-79,-76,77]:rail(x-28,z,14,4,False,0) if z!=-76 else None
h.bake();h.geo(HOME/'offshore.gz')
(HOME/'offshore.json').write_text(json.dumps(faces,separators=(',',':')))
studio(h,[('apron',(114,-182,72),(-2,0,9),36),('landing',(-4,-95,4.36),(-12,9,8),29)],'final' if '--fine' in sys.argv else 'preview')

