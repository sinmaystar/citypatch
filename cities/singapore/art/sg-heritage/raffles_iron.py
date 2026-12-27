"""Cast ironwork, ridge filigree, gate lanterns and the street canopy."""
from raffles_shell import *
from math import atan2
verdigris='65716c2';spool='4a51502';grey='898f892'
canopyPaint='b7af9a5'
canopyWeb='8e8b7e5'
def route(f,c,path,r=.018,n=5):
 for a,b in zip(path,path[1:]):f.rod(c,a,b,r,n)
def cyma(e,c,u,b,z,r,s,flip=1,n=11):
 def p(t):
   a=flip*(t*1.87*pi-.218)
   return (u+s*(r*(1-.81*t))*cos(a),b,z+r*(1-.81*t)*sin(a))
 route(e,c,[p(j/n) for j in range(n+1)],.019 if r>.142 else .013,4)
def crest(e,u,b,z,w,detail=2,colour=wire):
 e.use(detail,'Crest rail')
 for y in [z,z+.512]:e.box(colour,u,y,b,w,.037,.046)
 n=round(w/.711)
 e.use(3,'Crest lace')
 for j in range(n):
   x=u+w*(j/n-.5)
   e.rod(colour,(x,b,z-.077),(x,b,z+.58),.024,5)
   for s in [-1,1]:
     e.rod(colour,(x,b,z+.116),(x+s*.269,b,z+.437),.017,4)
     cyma(e,colour,x+s*.151,b,z+.133,.104,s,1,5)
   if j%3==0:
     tip(e,x,b,z+.505,.305,colour)
def tip(e,u,b,z,h,c):
 e.lathe(c,u,b,[(z,.035),(z+.4*h,.047),(z+.68*h,.089),(z+h,.011)],7)
def lattice(e,u,b,z,w,rail):
 for y in [0,.194]:e.box(rail,u,z+y,b,w,.031,.04)
 n=round(w/.241)
 for i in range(n):
    x=u+w*((i+.5)/n-.5)
    e.rod(rail,(x-.11,b,z),(x+.11,b,z+.199),.018,4)
    e.rod(rail,(x-.11,b,z+.199),(x+.11,b,z),.018,4)
def shield(f,x,b,z):
 f.use(2,'Porch shields')
 ring(f,spool,x,z,b,.259,.054,.061,14)
 ring(f,bronze,x,z,b+.011,.194,.029,.048,14)
 # Enamel escutcheons flanking the gap between the stanchions.
 poly(f,'4c74642',x,b,.034,[(0,-.143+z),(.134,-.014+z),(.128,.116+z),(-.131,.116+z),(-.132,-.029+z)])
 f.rod('ceae672',(x-.104,b+.029,z+.065),(x+.081,b+.026,z-.086),.035,4)
 f.rod('86282b2',(x+.112,b+.024,z+.102),(x-.085,b+.024,z-.066),.046,4)
 for s in [-1,1]:
    cyma(f,spool,x+s*.303,b,z+.066,.082,s,-1,6)
    f.rod(spool,(x+s*.246,b,z-.086),(x+s*.488,b,z+.131),.024,4)
def brace(e,s):
 # Bracket falls from the eave into a quarter arc and double scroll.
 e.use(1,'Cantilever webs')
 a=.873
 pts=[(s*(a-a*cos(j*pi/24)),0,3.446+a*sin(j*pi/24)) for j in range(13)]
 route(e,canopyWeb,pts,.034,6)
 e.use(3,'Pierced acanthus')
 route(e,canopyPaint,[(s*(a-(a-.074)*cos(j*pi/24)),.024,3.446+(a-.071)*sin(j*pi/24)) for j in range(13)],.018,4)
 for j in range(1,12):
    bx=cos(j*pi/24);by=sin(j*pi/24)
    e.rod(grey,(s*(a-a*bx),0,3.446+a*by),(s*(a-(a-.076)*bx),0,3.446+(a-.076)*by),.016,4)
 cyma(e,spool,.193*s,0,4.107,.205,s,1,13)
 cyma(e,spool,.094*s,0,3.861,.077,s,-1,7)
 cyma(e,spool,.424*s,0,4.21,.089,s,1,7)
def post(f,x,b,l=0):
 f.use(1,'Cast iron veranda')
 f.lathe(canopyPaint,x,b,[(.119,.19),(.161,.178),(.198,.143),(.346,.137),(.391,.116),
                    (1.092,.101),(1.112,.124),(1.154,.128),(1.218,.084),(3.486,.076),
                    (3.651,.109),(3.772,.106),(4.111,.141),(4.259,.166),(4.335,.152)],12)
 f.use(2,'Flared brass collars')
 for z,r in [(.263,.147),(1.268,.101),(3.427,.085),(3.489,.119),(4.079,.148)]:
    f.lathe(grey,x,b,[(z-.021,r),(z+.015,r+.011),(z+.044,r)],10)
 f.box(canopyPaint,x,4.336,b,.319,.151,.332,.022)
 for a in [0,pi/2]:
    e=f.sub(x,b,a)
    for s in [-1,1]:
       if l and a==0 and s==-l:continue
       if a!=0 and b<6.257 and s==1:continue
       brace(e,s)
def canopy(f):
 # In plan the roof softens both corners with a 45-degree clipped eave.
 profile=[(-8.716,-.04),(-8.716,4.718),(-6.423,7.066),
          (6.423,7.066),(8.716,4.718),(8.716,-.04)]
 upper=[(-6.328,-.251),(-6.328,3.714),(-5.22,4.696),
        (5.22,4.696),(6.328,3.714),(6.328,-.251)]
 v=f.use(0,'Canopy roof')
 v.face('dfd3bc3',[(x,b,4.369) for x,b in profile[::-1]])
 v.face(terra,[(x,b,5.546) for x,b in upper])
 for j in range(5):
    x,b=profile[j];X,B=profile[j+1]
    y,d=upper[j];Y,D=upper[j+1]
    v.use(0,'Canopy roof')
    v.face(terra,[(x,b,4.439),(X,B,4.439),(Y,D,5.546),(y,d,5.546)])
    v.rod('ad6b477',(x,b,4.477),(y,d,5.551),.079,7)
    span=hypot(X-x,B-b)
    e=f.sub(.5*(x+X),.5*(b+B),atan2(b-B,X-x))
    e.use(0,'Canopy fascias').box(canopyPaint,0,4.359,0,span+.017,.163,.24)
    e.use(1,'Drip moulding').box('c0b7a65',0,4.492,.063,span+.089,.092,.182)
    e.use(2,'Iron lace')
    lattice(e,0,.031,4.527,span,canopyWeb)
    e.use(3,'Scalloped valance')
    for l in range(round(span/.197)):
       a=((l+.5)/round(span/.197)-.5)*span
       route(e,canopyWeb,[(a-.104,0,4.3),(a,0,4.198),(a+.104,0,4.3)],.018,4)
 # Iron ties sit below the boarded soffit, apart from the tile shell.
 f.use(1,'Canopy structural ties')
 for x in [-6.386,-2.081,0,2.081,6.386]:
    f.box('6f6b5a2',x,4.348,3.477,.142,.11,6.887,.014)
 f.use(2,'Porte cochere boarding')
 for j in range(1,30):
    b=j*.231
    half=min(8.66,6.37+(7.06-b)*.982)
    f.box('b6a9903',0,4.368,b,2*half,.019,.019)
 f.use(0,'Canopy ridge closes')
 f.face('a798803',[(upper[-1][0],-.25,5.546),(upper[0][0],-.25,5.546),
                    (profile[0][0],-.25,4.369),(profile[-1][0],-.25,4.369)])
 # Thin, bright glazed ribs create texture at pedestrian distance.
 f.use(2,'Barrel tile edges')
 for i in range(83):
   u=(i-41)/41
   f.rod('bd754f7',(u*6.427,7.068,4.466),(u*5.218,4.689,5.565),.036,5)
 for i in [-1,1]:
   for x,b,j in [(6.246,6.742,0),(8.392,4.534,0),(8.392,.346,0),(2.427,6.742,1),(1.859,6.742,-1)]:
     post(f,i*x,b,i*j)
     f.use(2,'Portico finials')
     if j<0:continue
     f.lathe(spool,i*x,b,[(4.433,.159),(4.714,.143),(4.761,.188),(4.837,.101),(4.928,.036)],10)
   shield(f,i*2.144,6.834,4.057)
   e=f.sub(i*2.144,6.742)
   e.use(2,'Plinth panel')
   for z in [.251,1.005]:e.box(spool,0,z,0,.596,.055,.056)
   for j in range(3):e.box(wire,(j-1)*.131,.627,0,.024,.76,.037)
   ring(e,grey,0,.652,0,.145,.034,.046,12)
 for j in [0,1,2]:lantern(f,(-4.32+j*4.32),2.711,3.967,.539,False)
def lantern(f,u,b,z,h=.941,arm=True):
 v=f.sub(u,b)
 v.use(2,'Blackened lanterns')
 if arm:
   v.box(coal,0,z,-.264,.144,.524,.089)
   v.rod(coal,(0,-.289,z-.187),(0,0,z-h*.34),.037,6)
 v.lathe(wire,0,0,[(z-.46*h,.036),(z-.264*h,.18*h),(z-.224*h,.188*h)],6)
 v.lathe(warm,0,0,[(z-.242*h,.166*h),(z+.17*h,.222*h)],6)
 v.lathe(coal,0,0,[(z+.157*h,.271*h),(z+.212*h,.243*h),(z+.409*h,.056),(z+.513*h,.021)],6)
 for i in range(6):
    x=cos(tau*i/6);y=-sin(tau*i/6)
    v.rod(coal,(x*.173*h,y*.173*h,z-.256*h),(x*.233*h,y*.233*h,z+.17*h),.015,5)
def rooftop(f):
 ridge=BEACH_RIDGE+.044
 ironwork='d7d0bd3'
 crest(f,0,-3.639,ridge,18.28,colour=ironwork)
 for i in [-1,1]:
   for x in ([0,9.026] if i==1 else [9.026]):
      e=f.sub(i*x,-3.639)
      e.use(2,'Pinnacles')
      tip(e,0,0,ridge+.388,.912,ironwork)
      for t in [-1,1]:
         cyma(e,ironwork,t*.137,0,ridge+.757,.123,t)
   crest(f.sub(9.11*i,-7.379,i*pi/2),0,0,ridge,7.562,colour=ironwork)
   lantern(f,4.163*i,.596,3.307)
   lantern(f,8.327*i,.596,3.307)
   e=f.sub(i*16.643,-.641,-i*pi/4)
   e.use(1,'Corner finials')
   tip(e,0,0,CORNER_RIDGE,1.206,ironwork)
 f.use(1,'Flagstaff').rod('b4bab72',(0,-3.725,BEACH_RIDGE),(0,-3.725,25.462),.049,9,.026)
 f.lathe(ball,0,-3.725,[(25.395,.063),(25.445,.084),(25.537,.024)],9)

