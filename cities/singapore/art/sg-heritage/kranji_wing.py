"""Singapore Memorial. Local +v looks downhill. The two swept wings,
colonnade and fin share one frame with a 2.95 degree offset to the lawn."""
from civic import *
site=json.loads((HOME/'kranji-site.json').read_text())
rng=random.Random(19570302)
A=site['pad']
B=site['top']
face='c0beb38'
lim='e2ddcc5'
edge='cacabc'
jade='45553417'
stone='a6a59a'
shade='8c8b80'
light='d6d4c95'
grey='9b9a92'
cr='e5e1d65'
names='d0cdbf21'
dark='5f5e56'
def profile(f,ring,z,t,c,cap=None):
 # Closed contour in clockwise local plan order. +v = south in the plane.
 n=len(ring)
 vs=[f.p(u,v,y) for y in (z,t) for u,v in ring]
 sides=[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
 f.part.piece(vs,[tuple(reversed(range(n)))]+sides,c)
 f.part.piece(vs[n:],[tuple(range(n))],cap or c)
def wingShape(u,r,d,n=18):
 a=math.atan2(r-d,u)
 points=[(0,r)]
 for side in (1,-1):
  points.extend([(side*u+d*cos((0 if side>0 else -pi)+pi/2-a-(pi-2*a)*j/n),d*sin((0 if side>0 else -pi)+pi/2-a-(pi-2*a)*j/n)) for j in range(n+1)])
  if side==1:points.append((0,-r))
 return points
def edgeBlocks(f,q,z0,z1,c,L=1.1):
 for (u,b),(v,d) in zip(q,q[1:]+q[:1]):
  w=hypot(v-u,d-b)
  if w<.002:continue
  h=f.sub((u+v)/2,(b+d)/2,math.atan2(b-d,v-u))
  h.use(2,'Hand set edge courses')
  n=math.ceil(w/L)
  for j in range(n):
   h.box(col(c,[1,1.052,.968,1.012,.993][(j+n)%5]),w*((j+.5)/n-.5),(z0+z1)*.5,.002,w/n-.009,z1-z0,.033)
def roof(f):
 for j,(offset,h,d,base,color) in enumerate([(0,.232,0,4.425,edge),(.082,.057,.098,4.378,'9f9e92'),(.162,.104,.242,4.297,'c3beb3'),(.251,.065,.334,4.241,'ccc8ba')]):
  contour=wingShape(28.213,6.165-d,3.604-d)
  f.use(0 if j==0 else 1,'Curved concrete wing sections')
  profile(f,contour,A+base,A+base+h,color,'b7b4ab' if j==0 else color)
  if j==0:
   edgeBlocks(f,contour,A+base+.012,A+base+h,edge,2.11)
 # Raised rain lip, patches of exposed aggregate and scuppers.
 f.use(1,'Parapet and weathered membrane')
 profile(f,wingShape(28.213,5.112,2.743),A+4.664,A+4.706,'7f7d78','7a7774')
 for s in [-1,1]:
  for i in range(3):
   u=s*(i+.5)*8.812
   for side in [-1,1]:
    q=f.sub(u,side*(6.183-.0924*abs(u)),side*s*.0919+(0 if side==1 else pi))
    q.use(1,'Drip edges')
    q.box(['d4d0c55','bcb9ad','d2cec25'][i],0,A+4.559,0,8.858,.262,.109)
    q.use(2,'Drip shadow').box('857e74',0,A+4.421,.047,8.839,.018,.045)
   f.use(2,'Roof inspection covers')
   f.lathe('565654',u,.686,[(A+4.706,.229),(A+4.789,.174)],10)
   f.lathe('bfbdb75',u,.686,[(A+4.792,.206),(A+4.832,.213)],10)
 for s in [-1,1]:
  for j in range(3):
   u=s*(8.852*(j+1))
   f.use(1,'Movement joints')
   f.box('aaa59e',u,A+4.715,0,.194,.039,(6.131-.0923*abs(u))*2)
def supportingWalls(f):
 for s in (-1,1):
  for j in range(6):
   u=s*(site['pier']+j*site['rib'])
   length=(6.065-abs(u)*.0911)*2-.536
   half=length/2
   q=f.sub(u,0,pi/2)
   q.use(0,'Twelve granite bearing walls')
   q.box('959389',0,A+2.156,0,length,4.325,.438,.063)
   for i in range(2):
    e=f.sub(u,0,(2*i-1)*pi/2)
    e.use(1,'Name panel surrounds')
    e.box('a7a69c',0,A+.248,.223,length-.033,.496,.048)
    e.box('a8a79d',0,A+4.062,.223,length-.033,.553,.048)
    n=max(6,math.ceil((length-.985)/1.113))
    w=(length-.983)/n
    for side in [-1,1]:
     e.box('aaa99f',side*(half-.243),A+2.137,.223,.47,3.261,.047)
    e.use(1,'Recessed limestone registers')
    for k in range(n):
     x=(k-(n-1)*.5)*w
     e.box(names,x,A+2.123,.214,w-.011,3.228,.036)
    e.use(2,'Dressed blocking courses')
    for k in range(1,13):
     y=A+4.292*k/13
     for t in [-1,1]:
      e.box('79786c',t*(half-.239),y,.249,.444,.014,.015)
      e.box('aead9d',t*(half-.239),y+.016,.248,.444,.011,.014)
   for side in (-1,1):
    e=f.sub(u,side*half,0 if side==1 else pi)
    e.use(2,'Porphyry on exposed leading edges')
    for k in range(13):
     e.box(['a09f93','a8a598','93918a','a6a294'][(k+j*3)%4],0,A+4.291*(k+.5)/13,.012,.418,4.291/13-.011,.064,.019)
def dais(f):
 # A stepped terrace wraps the concave commemorative wall. The two
 # profiles overlap below their reveals, never at matching elevations.
 for j in range(3):
  r=j*.392
  contour=wingShape(25.99,6.012+r,4.124+r)
  f.use(0 if j==0 else 1,'Platform steps')
  top=A-.15*j
  profile(f,contour,top-.169 if j<2 else top-.539,top,'8f8e85',face if j==0 else 'b7b6ab')
  edgeBlocks(f,contour,top-.116,top-.019,'a8a79c',.86)
  f.use(1,'Circular apron')
  f.lathe('aead9f',0,5.825,[(top-.166,3.35+r),(top-.052,3.35+r),(top-.037,3.386+r),(top+.014,3.386+r)],54)
 # Fans of granite radiating outwards from the raised tablet.
 f.use(2,'Cut granite wedges')
 for row,base,last,n in [(0,.329,1.311,9),(1,1.311,2.379,14),(2,2.379,3.342,19)]:
   for i in range(n):
     a=pi*i/n+.003;b=pi*(i+1)/n-.003
     f.use(4,'Radial cut granite wedges')
     for k in range(4):
        t=a+(b-a)*k/4;j=a+(b-a)*(k+1)/4
        f.face(['b6b2a6','b7b1a1','bfb9ac'][(i+row)%3],[(cos(t0)*r,5.825+sin(t0)*r,A+.019) for t0,r in [(t,base+.004),(j,base+.004),(j,last-.004),(t,last-.004)]])
def dedication(f):
 # The screen is hollow towards the visitor. Its base and planting bed
 # follow the same arc as the stonework.
 def curve(u):return 5.812+.0641*u*u
 def block(width,b,start,H,D,col,N=18):
  for j in range(N):
   a=width*(j/N-.5)
   d=a+width/N
   x=(a+d)/2
   y=b+curve(x)
   angle=math.atan2(curve(a)-curve(d),d-a)
   e=f.sub(x,y,angle).use(1,'Curved memorial screen')
   e.box(col,0,A+start+H/2,0,(d-a)/cos(angle)+.052,H,D)
 block(4.829,0,-.048,.539,.596,'aaa99d')
 block(4.757,0,.483,2.648,.307,'ada89b')
 for j in range(6):
  for k in range(5):
   x=(k-2)*.948
   e=f.sub(x,curve(x),-math.atan(.1282*x))
   e.use(4,'Commemorative panel • limestone')
   w=.946/cos(math.atan(.1282*x))
   e.box(['d7d2c4','d1cdbe','d8d5c6','d3d0c1'][(j+3*k)%4],0,A+.487+.44*(j+.5),.176,w-.003,.434,.092)
 block(3.593,.518,.069,.139,.764,'959286')
 block(3.692,.519,.197,.238,.789,'aaa79d')
 block(3.771,.517,.412,.092,.862,'c7c4b7')
 block(3.581,.526,.486,.223,.636,'3b4a2c17')
 # Only short inscriptions legible in multiple public photographs.
 # All remaining rows indicate carving density without inventing names.
 for txt,z,w,H in [('1939   –   1945',2.853,.741,.106),('THEY DIED FOR ALL FREE MEN',1.628,2.474,.103)]:
    for k,ch in enumerate(txt):
     if ch==' ':continue
     x=w*((k+.5)/len(txt)-.5)
     e=f.sub(x,curve(x),-math.atan(.1282*x))
     e.use(4,'Incised dedication')
     if ch=='–':
        e.box('7b776b',0,A+z,.227,.094,.009,.012)
     else:e.label('756f64',ch,0,A+z,.226,w/len(txt)*(.396 if ch in '1I' else .79),.084 if z>2 else H,.006,1.,serif())
 for k in range(12):
   z=2.641-.124*k
   if abs(z-1.628)<.146:continue
   width=[2.791,3.65,3.827,3.913,3.798,3.51,2.792,2.983,2.783,2.883,2.246,2.797][k]
   x=-width/2
   while x<width/2-.099:
     ln=min(rng.uniform(.081,.239),width/2-x)
     q=x+ln*.5
     e=f.sub(q,curve(q),-math.atan(.1282*q))
     e.use(4,'Incisions • typographic measure')
     slices=round(ln/.013)
     for j in range(slices):
       dz=rng.uniform(.007,.019)
       e.box(rng.choice(['999488','aba69b','afa999','a19986']),ln*((j+.5)/slices-.5),A+z+dz*.5,.224,ln/slices-.003,dz,.006)
     x+=ln+.034
 for j in range(3):
   x=(j-1)*.442
   e=f.sub(x,curve(x)+.989,-.066*x)
   y=A+.268-.021*(j%2)
   e.use(2,'Laid wreaths')
   ring(e,'303a21',0,y,.004,.218,.132,.134,43)
   # Folded poppy petals form two staggered rows around a darker felt
   # centre. Vary the opening angle and turn each face into the light.
   for i in range(39):
     a=i*2.399963+j*.811
     r=.157+.042*cos(i*pi)+rng.uniform(-.013,.013)
     u,v=r*cos(a),y+r*sin(a)
     b=.068+rng.uniform(.005,.045)-(v-y)*.181
     e.use(4,'Remembrance poppies')
     size=rng.uniform(.029,.054)
     tilt=.26*cos(i*12.54+j)+rng.uniform(-.16,.23)
     tx=.146*sin(a*1.63)
     point=lambda x,z,d:(u+x-tx*d,b+d+tx*x+tilt*z,v+z-tilt*d)
     e.rod('293923',point(0,0,-.068),point(0,0,-.005),.008,5,.013)
     for p0 in [-1,1]:
        e.face('334f2119' if p0>0 else '2d3b2219',[point(0,0,-.046),point(.033*p0,-.033,-.04),point(.057*p0,-.037,-.043),point(.031*p0,.003,-.02)])
     for petal in range(4):
       t=a+petal*pi*.5+.064*sin(i*9.)
       def pet(x,z,d):
         return point(size*(x*cos(t)-z*sin(t)),size*(x*sin(t)+z*cos(t)),d*size)
       c=['ad1728','a51a22','bb2522','991722','c0292f','d5332b','9e212a'][rng.randrange(7)]
       p1=pet(.053,.054,-.12)
       rim=[pet(x,z,d) for x,z,d in [(.16,-.176,0),(.5,-.646,.074),(.871,-.566,.154),(1.026,-.144,.34),(.964,.026,.331),(1.066,.24,.427),(.926,.527,.362),(.652,.665,.267),(.323,.515,.066),(.169,.212,-.021)]]
       for aa,cc in zip(rim,rim[1:]):
          e.face(col(c,rng.uniform(.893,1.059)),[p1,aa,cc])
     e.rod('411825',point(0,0,-.009),point(0,0,.006),size*.256,9,.191*size)
     e.rod('28171b',point(0,0,.004),point(0,0,.008),size*.149,7,.134*size)
   if j!=1:
      e.use(4,'Letter pinned to the wreath')
      e.box('ddd3b7',-.012,y+.13,.168,.099,.106,.006)
      e.rod('a18764',(-.012,.17,y+.163),(-.012,.175,y+.163),.005,9)
 # Clumps of low planting in the curved bed. Vary leaf profiles so the
 # edge reads as vegetation at half a metre, including when crouched.
 for i in range(275):
   x=rng.uniform(-1.763,1.763)
   b=curve(x)+rng.uniform(.29,.841)
   f.use(4,'Confederate jasmine • leaves')
   z=A+.666
   for j in range(7):
     a=2.399963*j+i
     def leaf(u,v,h):return (x+u*cos(a)-v*sin(a),b+u*sin(a)+v*cos(a),z+h)
     c=rng.choice(['3b5d3119','5b733d19','4f642d19','45633719','61793e19'])
     h=rng.uniform(.079,.191);L=rng.uniform(.036,.123)
     w=rng.uniform(.013,.033)
     p,t,m=leaf(0,0,-.008),leaf(L,.003,h),leaf(.53*L,0,h*.683)
     f.face(c,[p,leaf(.47*L,-w,h*.625),t,m])
     f.face(col(c,1.076),[p,m,t,leaf(.52*L,w,.621*h)])

def fin(f):
 # The upright member reads as a thin blade in elevation. The rounded
 # leading edge meets the parapet, with a displaced trailing edge behind.
 f.use(0,'Fin • central structural wall')
 f.box('9e9b92',0,A+2.163,-1.086,1.087,4.386,11.736,.119)
 for k in range(13):
  f.use(2,'Fin • granite joints')
  f.box(col('aaa79d',1+.042*sin(k*2.412)),0,A+(k+.5)*.329,-1.086,1.146,.317,11.816,.126)
 def outline(y,front,back,w):
  return [f.p(.48*w*cos(t),b+.48*w*sin(t),y) for b,ang in [(front,pi),(back,0)] for t in [ang-j*pi/12 for j in range(13)]]
 rows=[(A+4.279,5.081,-9.131,1.752),(A+6.14,5.11,-9.131,1.711),(A+11.976,4.87,-7.257,1.554),
       (A+11.994,4.963,-7.397,1.663),(A+18.609,4.44,-2.87,1.371),(A+20.588,4.18,-1.991,1.287)]
 f.use(0,'Tapered central pylon • 22 m')
 for j,(l,q) in enumerate(zip(rows,rows[1:])):
  n=max(1,math.ceil((q[0]-l[0])/.697))
  for i in range(n):
   st,nd=[[a+(b-a)*d/n for a,b in zip(l,q)] for d in [i,i+1]]
   v=outline(*st)+outline(*nd)
   for k in range(26):
    r=(k+1)%26
    f.part.piece(v,[(k,r,26+r,26+k)],col('a09d96',.958+.073*rng.random()))
   if i+1<n:
    f.use(2,'Fin • panel joints')
    v=outline(*nd)+outline(nd[0]+.008,nd[1]+.002,nd[2]-.002,nd[3]+.005)
    f.part.piece(v,[(k,(k+1)%26,26+(k+1)%26,26+k) for k in range(26)],'88867d')
    f.use(0,'Tapered central pylon • 22 m')
 f.part.piece(outline(*rows[-1]),[tuple(range(26))],'aaa9a3')
 # Rounded cap and openwork lantern.
 y=A+20.595
 f.use(0,'Lantern and gilded star')
 f.lathe('c8c6bb2',0,3.99,[(y-.111,.624),(y+.072,.667),(y+.116,.59)],28)
 f.lathe('4e625c1',0,3.99,[(y+.12,.516),(y+.366,.492),(y+.57,.338),(y+.689,.104)],28)
 for j in range(10):
  a=tau*j/10
  pts=[(r*cos(a),3.99+r*sin(a),y+h) for r,h in [(.593,.06),(.54,.372),(.375,.591),(.082,.709)]]
  for a,b in zip(pts,pts[1:]):f.rod('c4b99b2',a,b,.033)
 f.lathe('d3a5482',0,3.99,[(y+.622,.134),(y+.793,.182),(y+.912,.093),(y+1.195,.056)],18)
 z=y+1.555
 for j in range(4):
  e=f.sub(0,3.99,j*pi/4).use(0,'Gilded eight-point star')
  size=.654 if j%2==0 else .471
  for s in [-1,1]:
     p=[e.p(0,0,z-.173),e.p(0,.171,z),e.p(0,0,z+.173),e.p(0,-.171,z),e.p(s*size,0,z)]
     for k in range(4):e.part.piece(p,[(k,(k+1)%4,4) if s<0 else ((k+1)%4,k,4)],['a979302','e8bc562','d8b2602','a87e3b2'][k])
 f.rod('dab0542',(0,3.99,z-.526),(0,3.99,z+.557),.128,8,.013)
 f.rod('d0a4522',(0,3.99,z+.044),(0,3.99,z-.574),.117,8,.017)
def cross(g):
 # Octagonal base of the Cross of Sacrifice, bevelled shaft, bronze sword.
 f=g.sub(0,27.118,pi/8)
 y=site['cross']
 f.use(0,'Cross of Sacrifice • stone')
 f.lathe('e4e0d15',0,0,[(y-.21,2.213),(y+.042,2.213),(y+.084,2.123),(y+.084,1.746),(y+.662,1.746),(y+.726,1.667),(y+.726,1.221),(y+1.028,1.221),(y+1.136,1.177),(y+1.136,.971),(y+1.956,.971),(y+2.085,.939),(y+2.085,.555),(y+2.518,.509),(y+2.653,.403),(y+6.936,.292),(y+6.998,.311),(y+7.037,.28)],8)
 f=g.sub(0,27.118).use(0,'Cross arms and stepped chamfers')
 f.box('e6e1cf5',0,y+6.13,0,1.512,.371,.416,.05)
 for s in (-1,1):f.box(cr,s*.726,y+6.13,0,.061,.408,.451,.029)
 f.use(1,'Cast bronze sword')
 poly(f,'4e49402',0,.377,.041,[(-.025,y+3.89),(.049,y+4.271),(.069,y+6.097),(-.069,y+6.097),(-.051,y+4.271)])
 f.box('544f432',0,y+6.158,.369,1.238,.082,.08,.023)
 f.box('59503c2',0,y+6.467,.373,.091,.561,.083,.018)
 f.lathe('544f452',0,.376,[(y+6.658,.093),(y+6.773,.067)],10)
def wingedMemorial(f):
 e=f.sub(0,0,site['wing'])
 dais(e);supportingWalls(e);roof(e);fin(e);dedication(e)
 cross(f)

