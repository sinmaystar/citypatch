"""Hand-built furniture for the Grand Lobby. All dimensions in metres.
The table setting includes actual china profiles, saucers, tea surfaces,
curled handles, dessert stand, pastry colours and a folded linen napkin.
"""
from raffles_botany import *
linen='f5f1e65';cane='a984533';damask='cfbea116';putty='dfd7c616';palm='354635';bamboo='859158';silhouette='201b1b2'
pot='4460582';folio='ebe7db';tone='c5a86f2'
def arce(e,co,x,b,y,w,r,start,stop,n=9):
 route(e,co,[(x+w*cos(start+(stop-start)*j/n),b+w*sin(start+(stop-start)*j/n),y) for j in range(n+1)],r)
def armchair(e,variant=0,hero=False):
 color=[putty,damask,'b7a28916','bca67f16'][variant%4]
 dark=mahogany if variant%3 else ebony
 e.use(2,'Armchairs • frames')
 for s in [-1,1]:
   for t in [-1,1]:
     e.rod(dark,(.267*s,.277*t,step),(.231*s,.232*t,.943),.021,5,.036)
     if hero:e.rod(ball,(.267*s,.277*t,step),(.262*s,.272*t,step+.057),.028,5)
   e.rod(dark,(s*.303,.234,.977),(s*.32,.232,1.214),.028,5,.037)
   e.rod(dark,(s*.322,.274,1.214),(s*.337,-.249,1.297),.037,6)
   e.rod(color,(s*.318,.198,1.244),(s*.331,-.218,1.31),.039,7)
 e.box(dark,0,.888,0,.68,.106,.672,.132)
 e.box(color,0,.989,.019,.652,.144,.63,.138)
 e.box(col(color,1.041),0,1.046,.051,.587,.061,.545,.111)
 # Curved upholstered back follows the inside of the cane rail. A flat
 # cushion would intersect the frame at both sides.
 n=12 if hero else 8
 def cushion(j,z,d):
    a=pi*(.219+.562*j/n)
    return ((.287-d)*cos(a),-(.277-d)*sin(a)+.083-.074*z, .973+z*(.369+.127*sin(a)))
 for j in range(n):
    for d in [0,.11]:
       v=[cushion(j,0,d),cushion(j+1,0,d),cushion(j+1,1,d),cushion(j,1,d)]
       e.face(color,v if d else v[::-1])
    e.face(col(color,1.041),[cushion(j,1,0),cushion(j+1,1,0),cushion(j+1,1,.11),cushion(j,1,.11)])
    if hero:e.rod(col(color,.791),cushion(j,1,0),cushion(j+1,1,0),.009,5)
 for j in (0,n):e.face(color,[cushion(j,1,0),cushion(j,1,.11),cushion(j,0,.11),cushion(j,0,0)])
 def p(t,h):
    a=(-.19+1.38*t)*pi
    return (.336*cos(a),-.337*sin(a)-h*.014, .871+h*(.544+.122*sin(a)))
 e.use(3,'Chair backs • cane')
 n=27 if hero else 14
 for i in range(n):
    u=i/n;v=(i+1)/n
    e.face('ba965616',[p(u,0),p(v,0),p(v,1),p(u,1)])
    e.rod(dark,p(u-.006,1),p(v+.006,1),.026,8 if hero else 5)
    if hero:
       e.rod(dark,p(u,.047),p(v,.047),.034,6)
       e.rod('7857363',p(u,0),p(u,1),.014,4)
 if hero:
   e.box(col(color,1.1),0,.977,.035,.659,.018,.634,.142)
   for i in [-1,1]:e.rod(ebony,p(.5+.347*i,0),p(.5+.347*i,1),.028,6)
def stemware(e,x,b,h,r=.355,z0=step,brass=False):
 e.use(2,'Painted and lacquered pedestal tables')
 if brass:
   e.lathe(ball,x,b,[(z0,.62*r),(z0+.066,r*.59),(z0+.102,.112),(h-.11,.088),(h-.084,.823*r)],13)
 else:
   e.lathe(ebony,x,b,[(z0,.715*r),(z0+.061,.673*r),(z0+.128,.1),(h-.205,.097),(h-.073,r*.882)],14)
 e.lathe(mahogany,x,b,[(h-.119,.799*r),(h-.073,r),(h-.018,r)],42)
 e.lathe(linen if not brass else 'b3a39015',x,b,[(h-.041,r+.006),(h-.006,r+.006),(h,r+.003)],64)
 e.use(3,'Edge band').lathe(citrine,x,b,[(h-.058,r+.013),(h-.038,r+.012)],54)
def place(e,x,b,y,detail=True):
 e.use(3,'Porcelain • saucers')
 e.lathe(linen,x,b,[(y,.052),(y+.012,.078),(y+.023,.077)],24)
 e.lathe(linen,x,b,[(y+.02,.028),(y+.036,.037),(y+.043,.043),(y+.065,.049),(y+.092,.052)],24)
 e.lathe(citrine,x,b,[(y+.09,.054),(y+.096,.054)],24)
 e.lathe('7245291',x,b,[(y+.094,.048),(y+.097,.048)],24)
 if detail:
    route(e,linen,[(x+.048+.026*sin(pi*j/6),b,y+.089-.043*j/6) for j in range(7)],.007,5)
    e.rod(steel,(x-.059,b+.06,y+.025),(x+.075,b+.032,y+.03),.005,5)
    e.rod(steel,(x+.062,b+.036,y+.029),(x+.092,b+.03,y+.027),.01,5)
 e.box(folio,x+.135,y+.011,b+.021,.082,.02,.163)
 e.box(linen,x+.135,y+.025,b+.021,.069,.019,.159)
def service(e,x,b,h,hero):
 q=e.sub(x,b)
 q.use(3,'Afternoon tea • stand')
 q.rod(brush:=steel,(0,0,h),(0,0,h+.397),.011,6)
 if hero:ring(q,brush,0,h+.398,0,.043,.011,.009,13)
 for j,r in enumerate([.149,.122,.096]):
   z=h+.036+.134*j
   q.lathe(linen,0,0,[(z-.024,r*.643),(z-.011,r),(z+.001,r)],24)
   q.lathe(steel,0,0,[(z,r+.005),(z+.006,r+.005)],24)
   q.lathe(linen,0,0,[(z+.005,r-.001),(z+.007,r-.001)],24)
   for i in range(5-j):
      a=(2*pi*i+.677*j)/(5-j)
      x=r*.577*cos(a);b=r*.577*sin(a)
      if j==0:
         side=q.sub(x,b,a)
         side.use(3,'Sandwiches').box('e8d6ac',0,z+.024,0,.063,.041,.056)
         side.box('91a051',0,z+.021,0,.069,.01,.059)
      elif j==1:
         q.lathe('d6995416',x,b,[(z+.007,.033),(z+.028,.036),(z+.044,.031),(z+.05,.018)],11)
         q.lathe('f9dfa016',x,b,[(z+.022,.036),(z+.028,.038),(z+.032,.035)],11)
         q.lathe('ae3c3216',x,b,[(z+.052,.016),(z+.061,.008)],9)
         q.rod('f4d58316',(x-.011,b+.021,z+.039),(x+.015,b+.012,z+.051),.007,6)
      else:
         q.lathe('c49155',x,b,[(z,.023),(z+.034,.031)],7)
         q.lathe('f1ddbd16',x,b,[(z+.033,.032),(z+.045,.021)],12)
         q.lathe('b6292516',x,b,[(z+.044,.014),(z+.058,.02),(z+.07,.012),(z+.075,.006)],10)
 if not hero:return
 q.use(3,'Porcelain • pot')
 q.lathe(linen,-.22,.031,[(h+.001,.047),(h+.01,.059),(h+.024,.061),(h+.04,.079),(h+.067,.09),(h+.089,.089),(h+.124,.073),(h+.14,.045),(h+.15,.058)],27)
 q.lathe(tone,-.22,.031,[(h+.146,.058),(h+.153,.052),(h+.16,.026),(h+.164,.009),(h+.178,.015),(h+.181,.01)],18)
 q.rod(linen,(-.29,.031,h+.077),(-.351,.031,h+.142),.034,8,.012)
 route(q,linen,[(-.157+.049*sin(pi*j/7),.031,h+.128-.08*j/7) for j in range(8)],.012,5)
def afternoon(e,idx,hero=False):
 r=.451;h=step+.728
 stemware(e,0,0,h,r)
 e.use(2,'Table linen')
 # Individual folds of tablecloth with a weighted, scalloped hem.
 if idx%3!=1:
    n=72 if hero else 27
    def hem(i):
       a=tau*i/n;t=.513+.032*cos(9*a+.237)+.015*sin(18*a)
       return (t*cos(a),t*sin(a),h-.381+.052*sin(9*a))
    def rim(i):
       a=tau*i/n
       return (.466*cos(a),.466*sin(a),h-.009)
    for j in range(n):e.face('e9e4d55',[hem(j),rim(j),rim(j+1),hem(j+1)])
 for i,s in enumerate([-1,1]):
    a=pi*(i+.014*sin(idx*1.756))*1.01
    p=e.sub(.048*sin(idx),s*.777,a)
    # Both padded chairs face the table. Positive b is forward.
    armchair(p,i+idx,hero)
 e.h.live=hero
 if hero or idx%2==0:
    for s in [-1,1]:place(e,-s*.092,s*.312,h,hero)
    service(e,.084,.024,h,hero)
 else:flowers(e,0,-.04,h,.349,False)
 e.h.live=False
def flowers(e,x,b,y,r,large=False):
 p=e.sub(x,b)
 p.use(2,'Ceramic vases')
 s=.243 if large else .082
 p.lathe(pot,0,0,[(y,.613*s),(y+.145*r,s),(y+.336*r,s*.616),(y+.373*r,s*.702)],14)
 for z in [.145,.363]:p.lathe(ball,0,0,[(y+z*r,s*(1.018 if z<.35 else .754)),(y+(z+.02)*r,s*(1.017 if z<.35 else .741))],14)
 for j in range(31 if large else 7):
   a=j*2.399;b1=.433+.729*sin(j*6.628)**2
   x=r*.431*cos(a)*b1;b=r*.431*sin(a)*b1;z=y+r*(1.083-.547*b1*b1*.691+.127*sin(4.77*j))
   p.use(2,'Fresh flowers').rod(palm,(0,0,y+.192*r),(x,b,z),.011 if large else .005,4)
   if j%3==0:
      q=p.sub(x,b,a)
      q.use(3,'Foliage')
      q.face(bamboo,[(-.074*r,0,z),(0,.102*r,z+.287*r),(.072*r,0,z),(0,-.02*r,z-.099*r)])
      continue
   co=[linen,'b83249','f7b0a1','f7d3c3','f9e5ab','e7ddcf','c65163'][j%7]
   p.use(3,'Orchids')
   p.lathe(co,x,b,[(z-.065*r,.026*r),(z+.019*r,.081*r),(z+.066*r,.052*r)],6)
   if large:p.rod(col(co,1.139),(x,b,z+.047),(x+.029*cos(a),b+.043*sin(a),z+.101),.061,6,.026)
def readinglamp(e,u,b,h):
 e.use(2,'Milk glass shades')
 e.lathe(ball,u,b,[(h,.138),(h+.035,.148),(h+.092,.039),(h+.268,.04),(h+.31,.066),(h+.563,.037)],11)
 e.lathe('ffe1a54',u,b,[(h+.342,.197),(h+.631,.129)],24)
 e.use(3,'Silk edging')
 for z,r in [(.348,.202),(.627,.133)]:
    e.lathe(tone,u,b,[(h+z-.008,r),(h+z+.009,r)],15)


def fern(e,u,b,r,seed):
 q=e.sub(u,b,.791*seed)
 q.use(1,'Potted palms')
 q.lathe('64564715',0,0,[(step,.242),(step+.582,.363),(step+.657,.382)],12)
 q.lathe(ball,0,0,[(step+.674,.383),(step+.691,.38)],12)
 q.lathe('41342b',0,0,[(step+.668,.331),(step+.692,.323)],12)
 for j in range(12):
    f=q.sub(0,0,j*2.39996)
    f.use(2,'Howea • panicles')
    a=.52+j*.062;c=cos(a);s=sin(a);k=r*(1.022+.158*cos(j*1.978))
    def p(t):
      return (.018, .083+.61*k*s*t,1.248+k*t*(c+.42-.492*t))
    route(f,palm,[p(t*.25) for t in range(5)],.012,4)
    f.use(3,'Howea • bladelets')
    for i in range(11):
       t=.311+i*.062;w=.141*k*(1-(2*t-1.064)**2)
       x,b,z=p(t);xx,bb,zz=p(t+.046)
       for sign in [-1,1]:
         y=w*(.81+.191*cos(4.77*i+j))*sign
         point=(y,b+.15*k,z+(-.148+.034*sin(j+4*i))*k)
         center=(.62*y,b+.06*k,z+.017*sin(i*5.14))
         tone=[palm,'697637','43572e','375431'][j%4]
         f.face(tone,[(x,b,z),center,point])
         f.face(col(tone,1.139),[point,center,(xx,bb,zz)])
def tea(f):
 # Leave the two original carpet axes and the Palm Court cross-axis open.
 for s in [-1,1]:
    for j in range(5):
       b=postB[j]-2.26
       for i,u in enumerate([3.797,7.696,12.693]):
          if j==3 and i>0:continue
          if i==0 and j==3:continue
          if s<0 and i==1 and j in [1,2]:continue
          e=f.sub(u*s,b,.13367*sin(j*3.177+u))
          afternoon(e,(j+i+(0 if s<0 else 1))%5,i==0 and j in [1,2])
       if j not in [3,4]:
          x=5.469*s
          stemware(f,x,b,1.387,.327,brass=True)
          readinglamp(f,x,b,1.387)
       if j==3:continue
       e=f.sub(15.171*s,b,-s*pi/2)
       e.use(1,'Velvet banquettes')
       e.box(ebony,0,.763,.022,3.872,.338,.68,.141)
       e.box(damask,0,1.028,.047,3.919,.209,.783,.098)
       e.box(putty,0,1.382,-.327,3.909,.921,.31,.116)
       for j1 in [-1,0,1]:
          e.taper([damask,'a9a79a16',damask][j1+1],1.318*j1,1.083,-.124,1.241,.721,.333,1.247,.168,-.062)
    for k,b in enumerate([-8.023,-16.074,-26.292]):
       if k==1 and s<0:continue
       if k==0:continue
       fern(f,(7.521 if k!=0 else 9.619)*s,b,1.884+.12*k,k+17*s)
    for u in [3.456,7.239,10.924,14.469]:
       readinglamp(f,u*s,-31.303,1.571)
       flowers(f,(u-.583)*s,-31.322,1.572,.571)
    for j in range(2):fern(f,s*(8.067+5.426*j),-5.56,2.284,18+j)
    # Large planter urns and rolled brass rails beside the central post.
    for b in [-11.61,-16.13,-20.65,-25.17]:
       x=s*3.756
       stemware(f,x,b,1.323,.338,step,True)
       readinglamp(f,x,b,1.323)
       for sign in [-1,1]:
         f.use(2,'Brass screens')
         f.rod(tone,(s*4.381,b+sign*.061,.586),(s*4.381,b+sign*.061,1.644),.034,6)
         f.rod(ball,(s*4.387,b+sign*.061,1.617),(s*5.217,b+sign*.061,1.617),.036,6)
       for i in range(9):
         f.rod(tone,(s*(4.414+.087*i),b,.626),(s*(4.414+.087*i),b,1.595),.012,4)
    # Large fabric shades standing beside the walls.
    for b in [-10.177,-18.244,-28.086]:
       x=s*11.374
       f.use(2,'Standard lamps').lathe(onyx,x,b,[(step,.189),(.691,.139),(.743,.028),(1.817,.031)],9)
       readinglamp(f,x,b,1.717)
 stemware(f,0,centre,1.444,1.122,step,True)
 arrangement(f,0,centre,1.454,1.673)
 grand(f.sub(-7.882,-16.239,1.243))
 for j in range(8):
   a=tau*j/8
   e=f.sub(.817*cos(a),.817*sin(a),-a)
   e.use(2,'Side plates').lathe(linen,0,0,[(1.444,.126),(1.464,.16),(1.477,.159)],12)
   flowers(e,0,0,1.478,.431)
 # Hotel register and dark host stand between twin arches.
 e=f.sub(.093,-8.418,.0)
 e.use(1,'Host desk')
 e.box(ebony,0,1.057,0,.982,.955,.556,.113)
 e.box(teak,0,1.12,.209,.76,.774,.144,.051)
 e.box(lobbyFloor,0,1.58,0,1.191,.099,.594,.083)
 e.use(2,'Register').box('6447313',.161,1.647,-.123,.441,.039,.286)
 e.box(linen,.161,1.677,-.123,.417,.025,.266)
 e.box(tone,.161,1.695,-.123,.022,.027,.267)
 flowers(e,-.262,.017,1.633,.551)

