"""Temporary wedding setting. The long central aisle stays clear."""
from math import pi,cos,sin
from random import Random

def ceremony(f):
 cane='bd91503';brass='be995c2';burnish='dab2762'
 silk='efede45';cloth='ede9da5'
 def chair(e,t):
  e.use(2,'Ceremony / seat frames')
  e.box(cane,0,t+.415,-.01,.445,.061,.438,.044)
  e.box(silk,0,t+.483,-.022,.434,.099,.425,.065)
  for s in (-1,1):
   e.rod(cane,(.207*s,-.218,t),(.19*s,-.194,t+.414),.018,5,.027)
   e.rod(cane,(.207*s,.189,t),(.19*s,.19,t+.416),.018,5,.027)
   e.rod(cane,(.194*s,.19,t+.415),(.201*s,.24,t+.944),.021,6,.026)
   e.rod(cane,(.195*s,-.2,t+.163),(.195*s,.191,t+.163),.013,5)
   e.lathe(burnish,.201*s,.24,[(t+.922,.032),(t+.977,.026),(t+.988,.01)],6)
  for a,r in [(.644,.016),(.86,.016),(.926,.028)]:
   b=.191+(a-.42)*.097
   e.rod(cane,(-.194,b,t+a),(.194,b,t+a),r,7)
  for u in (-.13,-.064,0,.064,.13):
   e.rod(cane,(u,.213,t+.646),(u,.232,t+.867),.012,5,.016)
 def bloom(e,z,r,key):
  # Individually placed stems and flared, low-poly petals group into
  # ivory garden roses, blush peonies and small sprays of eucalyptus.
  rng=Random(1700+key)
  e.use(2,'Ceremony / summer flowers')
  for i in range(21):
   a=i*2.399
   w=r*(.621+.53*rng.random())
   h=z+r*(.463+.841*rng.random());x=cos(a)*w;b=sin(a)*w
   c=rng.choice(['41573a','6b7751','596045','61715d'])
   e.rod(c,(0,0,z),(x,b,h),r*.025,3)
   g=e.sub(x,b,a)
   for j in [-1,1]:
    y=h+r*j*.137
    g.face(c,[(-.357*r,0,y),(.15*r,-.173*r*j,y+.056),(.51*r,.12*r*j,y+.033),(.09*r,.137*r*j,y+.015)])
    g.face(c,[(.51*r,.12*r*j,y+.033),(.15*r,-.173*r*j,y+.056),(-.357*r,0,y)])
  for i in range(13):
   a=i*2.399
   c=rng.choice(['f9f2e95','f6dfd65','fef6e95','dfb5a25','eac8ba5','f2ecdc5'])
   w=rng.random()**.533*r*.989
   x=w*sin(a);b=w*cos(a);h=z+r*(1.445+.379*rng.random())-.546*w
   R=(.162+.143*rng.random())*r
   e.lathe(c,x,b,[(h-.62*R,R*.466),(h,R),(h+.52*R,R*.896),(h+.746*R,R*.41)],5)
   for j in range(3):
    l=a+j*pi*2/3
    e.rod(c,(x,b,h),(x+R*.657*cos(l),b+R*.657*sin(l),h+R*.78),R*.383,4,R*.511)
 def stand(e,z,h,key):
  e.use(2,'Ceremony / stands')
  for s in [-1,1]:
   for j in [-1,1]:
    e.rod(brass,(.147*s,.147*j,z),(.093*s,.093*j,z+h),.0085,5)
  e.box(burnish,0,z+.014,0,.317,.021,.317,.02)
  e.box(brass,0,z+h,0,.22,.024,.22,.018)
  bloom(e,z+h,.231,key)
 for k in [-1,1]:
  for i in range(10):
   b=2.268+1.734*i
   for j in range(5):
    noise=.012*sin((i*5+j)*12.563+k)
    chair(f.sub((2.065+.56*j)*k,b+noise,.026*cos(j*19+i)),.884)
   if i%3==0:stand(f.sub(1.683*k,b-.29),.899,.837,k*(i+35))
  stand(f.sub(2.993*k,-5.649),1.555,1.113,51*k)
  stand(f.sub(2.437*k,-5.951),1.555,1.568,56*k)
  chair(f.sub(.541*k,-9.253,pi+k*.132),1.567)
 f.use(2,'Ceremony / registry desk')
 f.box(cane,0,2.283,-8.216,1.894,.089,.82,.036)
 f.box(silk,0,2.333,-8.216,1.943,.024,.856,.028)
 f.box(cloth,0,1.996,-7.812,1.926,.649,.051)
 for k in [-1,1]:
  for j in [-1,1]:
   f.rod(cane,(.839*k,-8.216+.311*j,1.549),(.791*k,-8.216+.292*j,2.248),.043,7,.064)
 for i in range(33):
  f.rod(silk,(-.932+.058*i,-7.787,1.677),(-.932+.058*i,-7.785,2.324),.023,5,.017)
 f.box('7964493',0,2.353,-8.377,.547,.02,.315)
 for k in [-1,1]:f.box(silk,k*.126,2.364,-8.377,.239,.013,.289)
 bloom(f.sub(0,-7.919),2.348,.19,74)
