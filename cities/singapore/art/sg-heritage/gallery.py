"""National Gallery Singapore • Old City Hall and Old Supreme Court.
A single construction datum preserves the common cornice. Survey includes
separately tagged cylindrical drums and the rotunda at the rear.
"""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).parent.resolve()))
from civic import *
clear()
random.seed(1929)
h,f=monument(139959,'National-Gallery',1.055)
cream='e2dace5';stone='c4bcb05';course='a69d92';damp='918a83';chalk='d7d1c75';gran='b6ada18';walk='b6ad9d8'
light='d3cec35';mortar='a09990';pewter='86827b2';rect='bdb4a95';pale='d5d1c55'
pane='564f461';wood='4d42383';iron='3b41442';patina='6990872';darkpatina='5778742'
alloy='c6ad792';honey='d6b97c2';black='272b292';green='557143'
def wall(e,w,lo,hi,n,openings=True,warm=False,front=False):
 e.use(0,'Courtyard wall')
 e.box('b4ac9f',0,(hi+lo)*.5,-.334,w,hi-lo,.665)
 step=w/n
 for j in range(n):
  u=step*(j+.5-n*.5)
  if not openings:continue
  for y in range(3):
   edge=j==0 or j==n-1
   broad=n<=6
   z=lo+.642+y*(hi-lo)/3
   W=min(2.127 if not broad else 2.379,step*.561)
   H=(hi-lo)/3-.982
   opening=front and not y
   sash(e,u,.054,z if not opening else lo+.003,W if not opening else W+.471,H if not opening else H+.733,stone,random.choice(['5855501','5e64651','5661671','605b541','5f54451','7b68594' if warm else '5f63611']),4,3,2 if not front else 1)
   if not opening:continue
   e.use(2,'Teak entrance reveals')
   e.box(wood,u,lo+H+.933,.241,W+.846,.178,.439)
   for s in [-1,1]:
    e.box(wood,u+s*(W/2+.341),lo+H*.5+.411,.22,.259,H+.898,.323)
    e.box(wood,u+s*.062,lo+H*.5+.311,.26,.08,H+.799,.154)
    e.rod(bronze,(u+s*.209,.359,lo+1.092),(u+s*.209,.359,lo+1.508),.033)
  if not front:continue
  # Individual facing courses and the shallow recessed panels.
  for sign in [-1,1]:
   for tile in range(16):
    e.use(2,'Granite face joints')
    z=lo+(hi-lo)*(tile+.5)/16
    e.box(col(rect,.995+.036*random.random()),u+step*.375*sign,z,.074,step*.251-.016,(hi-lo)/16-.014,.146)
  e.use(2,'Cross wall')
  e.box(stone,u,(hi+lo)*.5,.107,step*.566,.391,.193)
def lower(e,w,height,n,grille=True):
 e.use(0,'Lower band')
 e.box('958e85',0,height*.5-.075,-.442,w,height+.15,.859)
 for j in range(8):e.use(1,'Ashlar course').box(col(course,1.+.019*sin(j*12+e.dx)),0,(j+.5)*height/8,-.164,w,height/8-.016,.488)
 e.box(stone,0,height-.148,.068,w+.104,.233,.419)
 e.box(damp,0,.378,.035,w+.09,.816,.265)
 if grille:
  for j in range(n):
   x=w*((j+.5)/n-.5)
   W=min(2.094,w/n*.596)
   sash(e,x,.088,.662,W,height-1.421,'dad4c65','544d481',2,3,2)
   if w/n<3.6:continue
   e.use(3,'Diagonal bronze screens')
   for a in [-1,1]:
    for y in [.679,.679+(height-1.421)*.5]:
     e.rod(chalk,(x-W/2*a,.326,y),(x+W/2*a,.326,y+(height-1.421)/2),.035,4)
def crown(e,w,top=20.76,guard=True):
 for z,t,r,c in [(17.401,.293,.38,stone),(17.859,.416,.689,pale),(18.359,.63,.395,rect),(18.907,.217,.802,light),(19.21,.286,1.205,stone),(19.536,.223,1.463,stone)]:
  e.use(0 if t>.3 else 1,'Architraves')
  e.box(c,0,z,-.017,w+r*.616,t+.044,r+.416)
 e.box(stone,0,18.475,-.386,w,.974,.886)
 n=int(w/.292)
 for i in range(n):e.use(2,'Modillions').box(chalk,w*((i+.5)/n-.5),19.035,.437,.178,.229,.654)
 if not guard:return
 e.use(1,'Roof coping')
 e.box(course,0,20.649,.026,w,.186,.709)
 e.box(chalk,0,20.781,.026,w+.103,.082,.806)
 e.box(course,0,19.741,.016,w,.177,.705)
 n=max(1,int(round(w/4.746)))
 pitch=w/n
 for j in range(n+1):
  x=(j-.5*n)*pitch
  e.box(stone,x,20.178,-.023,.51,.816,.606)
  if j==n:continue
  e.use(2,'Balustrade lattice')
  for k in range(4):
   a=x+.231+k*(pitch-.465)/4;d=(pitch-.465)/4
   for s in [-1,1]:
    rake(e,stone,a,20.17-.371*s,.012,a+d,20.17+.371*s,.095,.253)
   e.box(stone,a,20.17,.013,.097,.768,.23)
def lamps(e,u,b,z):
 e.use(1,'Former City Hall lanterns')
 e.lathe(iron,u,b,[(z,.361),(z+.204,.363),(z+.388,.271),(z+.516,.178),(z+1.212,.133),(z+1.333,.191),(z+1.411,.142),(z+1.511,.182),(z+1.776,.064),(z+2.121,.052)],12)
 for j in range(5):
  a=tau*j/4
  d=.451 if j<4 else 0
  x=u+d*cos(a);y=b+d*sin(a)
  Y=z+(1.844 if d else 2.281)
  e.use(2,'Cast iron lyres')
  e.rod(iron,(u,b,z+1.321),(x,y,Y-.183),.045)
  e.lathe(iron,x,y,[(Y-.218,.083),(Y-.091,.18),(Y-.017,.194)],8)
  e.lathe('ffe5b24',x,y,[(Y-.061,.181),(Y+.22,.266),(Y+.359,.171),(Y+.422,.043)],12)
  e.lathe(iron,x,y,[(Y+.352,.178),(Y+.435,.142),(Y+.497,.057)],8)
  for a in [pi*.3,pi*1.24]:e.rod(iron,(x+.168*cos(a),y+.168*sin(a),Y-.079),(x+.186*cos(a),y+.186*sin(a),Y+.362),.026)
def stair(e,w=22.932,n=25,centre=True):
 # Two landings and a broad flared toe. Step tops match runtime heights.
 for j in range(n):
  b=.399*j+(1.619 if j>=14 else 0)
  height=(n-j)*.167
  d=2.031 if j==13 else .428
  width=w+(12.243+.244*(j-14) if j>=14 else .084*j)
  e.use(1,'City Hall ceremonial steps' if centre else 'Court steps')
  e.box(col('b8afa3',.967+.048*random.random()),0,height/2,b+d/2,width,height,d)
  e.use(2,'Stone treads')
  e.box('d6cdbf8',0,height-.031,b+d/2+.018,width+.026,.063,d+.022)
  e.use(3,'Flagstone joints')
  blocks=int(width/2.342)
  for i in range(blocks):
   off=(i+.629-.51*(j%2))/blocks-.5
   e.box('998e84',width*off,height-.074,b+d-.006,.016,.155,.073)
 for s in [-1,1]:
  e.use(1,'Solid limestone newels')
  x=s*(w/2+1.391)
  e.box(stone,x,3.077,4.542,2.433,3.912,2.247)
  for y,c,r in [(4.732,rect,.194),(5.021,chalk,.318),(5.146,stone,.137)]:e.box(c,x,y,4.569,2.664,r,2.533)
  lamps(e,x,4.633,5.231)
  e.use(2,'Stair rails')
  for j in range(5):
   l=.165+j*1.244
   e.rod(iron,(s*(w/2-.273),l,4.068-.418*l),(s*(w/2-.273),l,5.047-.418*l),.041)
  e.rod(iron,(s*(w/2-.273),-.187,5.155),(s*(w/2-.273),5.659,2.719),.051)
  e.use(1,'Plinth cheekwalls')
  e.box(course,x,2.381,1.556,2.517,4.569,3.992)
def facade():
 # Set back the street wall to create a real five metre-deep loggia.
 e=f.sub(3.577,14.381)
 w=81.897
 e.use(0,'City Hall wings')
 e.box('aba69d',0,10.129,-13.87,w+.233,20.392,14.526)
 e.box('cac3b68',0,2.031,-3.993,w+.172,4.281,8.354)
 lower(e,w,4.16,17)
 e.use(1,'Porch paving')
 e.box(walk,0,4.149,-3.388,w+.167,.062,7.103)
 e.box(stone,0,18.866,-3.178,w+.6,2.463,7.543)
 wall(e.sub(0,-6.609),w,4.165,17.787,17,True,True,True)
 stair(e)
 crown(e,w)
 pitch=(w-2.061)/17
 for k in range(18):
  u=(k-8.5)*pitch
  column(e,u,-.797,4.184,13.544,.746,stone,True,'corinthian')
  if k<17 and (k<6 or k>=11):
   balusters(e,u+pitch/2,-.633,4.237,pitch-1.233,.966,iron,.191,2,True)
  if k in (3,5,11,13):
   e.use(1,'Textile exhibition banners')
   x=u+pitch*.5
   C='883e323' if k in (5,11) else '8156423'
   e.box(C,x,12.196,-.601,2.918,8.583,.07)
   e.box('3237363',x,8.906,-.557,2.928,2.097,.071)
   for y in [7.885,16.517]:e.rod(pewter,(x-1.926,-.605,y),(x+1.926,-.605,y),.067)
   e.use(2,'Exhibition lettering')
   for j,txt in enumerate(['NATIONAL','GALLERY','SINGAPORE']):
    e.label('ffdfae5',txt,x,13.531-j*.494,-.533,2.108,.288,.035,1.1,serif())
   for j in range(5):
    e.rod('b594602',(x-1.045,-.502,8.306+j*.105),(x+1.035,-.502,9.531-j*.095),.017,4)
 e.use(1,'Central balcony')
 e.box(damp,0,9.37,-5.733,22.493,.183,1.91)
 balusters(e,0,-4.801,9.446,22.401,.972,iron,.16,2,True)
 for j in range(7):e.box(iron,-10.6+j*3.533,9.157,-5.846,.192,.33,1.934)
 e.use(1,'Inscribed upper parapet')
 e.box(rect,22.375,20.134,.181,28.768,.774,.472)
 e.label('dcb9732','NATIONAL GALLERY SINGAPORE',22.411,20.197,.488,26.413,.495,.106,1.29,serif())
 e.rod(pewter,(0,-.132,19.479),(0,-.132,28.529),.067,8,.043)
 # Solid wings either side and the two internal courts.
 for s,u,w in [(-1,-47.391,19.923),(1,53.125,17.17)]:
  g=f.sub(u,16.208)
  g.use(0,'Paired entrance wings')
  g.box('b5ab9f',0,10.187,-13.049,w,20.402,21.233)
  wall(g.sub(0,-2.367),w,4.173,17.894,4,True,False,False)
  lower(g,w,4.173,4)
  for i in [-1.5,-.5,.5,1.5]:column(g,(w-2.747)/3*i,-.633,4.134,13.673,.747,stone,True)
  for sign in [-1,1]:g.box(stone,(w/2-.611)*sign,11.121,-1.429,1.225,13.856,2.8)
  crown(g,w)
  g.box(stone,0,18.839,-2.431,w,2.342,4.643)
 f.use(0,'West and rear galleries')
 f.box('aba499',2.348,10.251,-40.603,118.765,20.751,12.414)
 for u,w in [(-51.297,12.324),(2.44,17.856),(54.92,13.379)]:f.box('b3aca0',u,10.355,-19.803,w,20.933,30.772)
 f.box('cdbfa98',2.661,.08,-19.848,118.549,.33,31.573)
 rear=f.sub(2.265,-46.794,pi)
 wall(rear,118.939,4.151,17.759,25)
 lower(rear,118.939,4.151,25);crown(rear,118.942)
 side=f.sub(61.783,-15.353,pi/2)
 wall(side,62.971,4.134,17.626,13)
 lower(side,62.971,4.134,13);crown(side,62.971)
 for s in [-1,1]:
  for j in range(4):
   g=f.sub(2.041+s*25.869,-19.915,j*pi/2)
   w,d=(34.14,14.449) if j%2==0 else (28.734,17.071)
   wall(g.sub(0,-d),w,.242,20.12,8,True,False)
facade()

def courtRelief(e):
 # An architectural tympanum relief with robed figures and a central
 # balance. All figures are broad carved forms in shallow relief.
 e.use(2,'Relief • pediment')
 e.box(chalk,0,20.354,.215,23.718,.134,.293)
 for j in range(-6,7):
  a=abs(j);s=1 if j<=0 else -1
  x=1.714*j
  scale=1.0-(a/7.98)**1.121
  def P(dx,y,d=.201):return (x+dx*s*scale,.306+d,20.364+scale*y)
  def rod(ab,cd,r1,r2=None):e.rod(chalk,P(*ab),P(*cd),scale*r1,7,scale*(r2 if r2 is not None else r1))
  for side in [1,-1]:
   rod((side*.31,.96),(-.482+side*.229,.282,.294),.224,.134)
   rod((side*.297,1.968),(side*.627,1.411),.171,.116)
   rod((side*.627,1.411),(side*.846,1.884 if a%2==1 else 1.285,.326),.116,.091)
   rod((side*.139,1.712),(side*.428,.155,.417),.196,.253)
  rod((0,.827),(0,1.895),.408,.387);rod((0,1.449),(0,2.275),.253,.135)
  rod((0,2.126),(.033,2.406),.237,.173)
  for k in [-1,0,1]:rod((k*.129,1.475,.451),(k*.338,.113,.533),.052)
  if not a:
    e.rod(cream,(.822,.571,21.401),(.851,.571,23.196),.052,6)
    e.rod(cream,(.171,.572,23.132),(1.462,.572,23.132),.054,6)
    for x in [.217,1.384]:
     e.rod(cream,(x,.574,23.105),(x,.574,22.561),.031)
     e.lathe(cream,x,.574,[(22.462,.053),(22.593,.312)],8)
def dome(e):
 e.use(0,'Drum of the former court')
 e.lathe(course,0,0,[(19.985,9.783),(21.466,9.783),(21.939,9.197),(27.121,9.197),(27.818,9.73),(28.234,9.483)],48)
 for z,r,t in [(22.308,9.42,.233),(22.791,9.57,.082),(26.618,9.691,.263),(27.035,9.774,.158),(27.794,9.986,.31),(28.21,9.68,.193)]:
  e.lathe(stone,0,0,[(z-t,r),(z,r)],48)
 for i in range(20):
  g=e.sub(0,0,tau*(i+.5)/20).sub(0,9.182)
  g.use(1,'Drum windows and paired columns')
  g.box('7c7469',0,24.641,.091,1.657,3.983,.188)
  g.box('594f461',0,24.723,.161,1.087,2.774,.184)
  g.arch('594f461',0,26.103,.161,.543,.36,.182,10,fill=True)
  g.arch(chalk,0,26.103,.265,.739,.544,.23,12,.169)
  g.box(stone,0,23.308,.213,1.481,.209,.302)
  for s in [-1,1]:column(g,s*.961,.142,22.689,4.031,.178,stone,False,'doric')
  g.use(2,'Drum rails')
  for j in range(4):g.box(stone,0,23.477+.606*j,.259,1.082,.045,.055)
  g.box(stone,0,24.701,.256,.063,2.633,.064)
 def section(a):return (28.32+8.05*sin(a),max(1.055,9.061*cos(a)))
 profile=[section(i*pi/36) for i in range(18)]
 e.use(0,'Copper dome')
 e.lathe(patina,0,0,profile,80)
 e.lathe(darkpatina,0,0,[(28.091,9.397),(28.323,9.378),(28.642,9.093)],64)
 e.use(1,'Dome ribs')
 for i in range(40):
  a=i*pi/20
  def at(k):
   z,r=profile[k];return r*cos(a),r*sin(a),z
  for k in range(17):e.rod('537c762',at(k),at(k+1),.074 if i%2 else .103,5)
 for k in [3,6,10,13]:
  z,r=profile[k];e.lathe('6089842',0,0,[(z-.046,r+.081),(z+.052,r+.03)],64)
 e.use(0,'Cupola')
 e.lathe(darkpatina,0,0,[(35.989,1.593),(36.318,1.512),(36.759,1.262),(37.061,1.315),(37.186,1.446)],20)
 for i in range(8):
  a=i*pi/4;column(e,1.052*cos(a),1.052*sin(a),37.155,2.17,.143,darkpatina,False,'doric')
 e.use(0,'Cupola')
 e.lathe(darkpatina,0,0,[(39.28,1.387),(39.486,1.451),(39.707,1.25),(40.07,1.105),(40.325,.78),(40.512,.276),(40.753,.22),(40.793,.31),(41.07,.177),(41.555,.073),(42.016,.039)],24)
def court():
 e=f.sub(-108.376,5.292)
 e.use(0,'Old Supreme Court • central rotunda')
 e.box('b1a798',0,10.113,-1.217,24.565,20.46,21.565)
 e.box(stone,0,18.522,10.106,27.197,3.143,10.40)
 e.box(stone,0,2.031,9.401,27.246,4.238,11.681)
 g=e.sub(0,15.242)
 lower(g,27.184,4.177,6,False)
 g.use(0,'Former Supreme Court portico')
 g.box(walk,0,4.152,-3.183,27.364,.066,6.646)
 wall(g.sub(0,-5.646),26.954,4.183,17.674,5,True,True,True)
 for i in range(6):
  column(g,4.861*(i-2.5),-.914,4.18,13.419,.769,stone,True)
  if i in (0,4):balusters(g,4.861*(i-2.),-.914,4.208,3.51,.87,iron,.169,2,True)
 stair(g,11.056,25,False)
 crown(g,27.709,20.12,False)
 g.use(1,'Former Supreme Court entablature')
 g.label('9285732','S U P R E M E    C O U R T',0,18.529,.326,16.997,.478,.087,1.078,serif())
 pediment(g,0,-2.831,20.006,28.241,4.784,6.298,light,course,False)
 courtRelief(g)
 for s in [-1,1]:
  a=f.sub(-108.376+s*25.321,16.01)
  a.use(0,'Former Supreme Court • side wings')
  a.box('c4bcae',0,10.206,-13.003,25.407,20.418,17.931)
  wall(a.sub(0,-4.029),25.32,4.216,17.902,6)
  lower(a,25.344,4.193,6)
  a.use(0,'Former Supreme Court • side wings')
  a.box('b7ab9a8',0,2.013,-2.079,25.32,4.314,4.249)
  a.box(stone,0,18.971,-1.923,25.4,2.691,4.335)
  crown(a,25.51)
  for j in [-1.5,-.5,.5,1.5]:
   x=j*4.642
   column(a,x,-.968,4.174,13.593,.745,stone,True,'ionic')
   if j<1.5:balusters(a,x+2.321,-.945,4.244,3.399,.879,iron,.173,2,True)
  for j in [-1,1]:
   a.use(0,'Pilasters')
   a.box(stone,10.697*j,11.047,-2.082,3.957,13.787,4.164)
  a.use(1,'Pilasters')
  a.box(rect,-11.861,10.767,-1.633,.93,13.187,4.432)
  a.box(rect,11.861,10.767,-1.633,.93,13.187,4.432)
  # Four blocks enclose the smaller cupola.
  f.use(0,'Former Supreme Court • perimeter galleries')
  f.box('b4ab9f',-108.277+32.893*s,10.177,-20.561,10.188,20.426,30.76)
  rear=f.sub(-108.334+s*32.813,-20.158,s*pi/2)
  wall(rear.sub(0,5.246),29.188,0,20.324,6,True)
 f.use(0,'Former Supreme Court • perimeter galleries')
 f.box(course,-108.238,10.143,-40.771,76.181,20.439,12.599)
 rear=f.sub(-108.217,-47.145,pi)
 wall(rear,76.067,3.943,17.529,15);lower(rear,76.064,3.943,15);crown(rear,76.052)
 side=f.sub(-146.338,-15.34,-pi/2)
 wall(side,62.943,4.155,17.629,12);lower(side,62.91,4.155,12);crown(side,62.932)
 e.use(0,'Rotunda')
 e.box('b7ad9b8',0,19.195,-25.342,56.13,2.08,29.92)
 e.lathe(stone,0,-25.368,[(19.99,9.765),(20.461,9.561),(21.175,8.861)],48)
 e.lathe('7e968b2',0,-25.368,[(20.983+5.171*sin(i*pi/26),max(.529,8.771*cos(i*pi/26))) for i in range(14)],48)
 dome(e)
court()

def canopy():
 # The original courthouse and hall are separated by a pedestrian slot.
 # Two slender bridges and a tree-like steel grid carry the curving veil.
 e=f.sub(-64.1,0)
 e.use(0,'Padang Atrium')
 e.box('b8af9e8',0,.034,-8.392,14.105,.131,77.144)
 for sign in [-1,1]:
  t=e.sub(sign*6.257,-15.395,-sign*pi/2)
  wall(t,62.484,0,19.944,14,True,True)
  t.use(1,'Atrium colonnades')
  for j in range(15):
   t.box(stone,(j-7)*4.486,10.044,.327,.536,20.31,.867)
  for z in [4.416,8.566,13.079,17.883,20.225]:t.box(light,0,z,.456,62.481,.474,.898)
 for y,b in [(9.036,-2.418),(17.733,-22.331)]:
  e.use(1,'Link bridges')
  e.box('514e462',0,y,b,12.617,.651,4.252)
  for s in [-1,1]:
   e.box('5569661',0,y+.896,b+2.041*s,12.716,1.218,.114)
   e.box(honey,0,y+1.527,b+2.03*s,12.762,.097,.072)
 # Steel ribs collect into clusters above split, inclined trunks.
 for root,dx in [(-35.119,1),(-13.286,-1),(7.663,1)]:
  x=3.723*dx
  e.use(1,'Branching steel columns')
  for j in range(5):
   a=j*tau/5
   A=(x+cos(a)*.481,root+sin(a)*.516,.056)
   B=(x*.61+cos(a)*.782,root-.562+sin(a)*.777,10.624+1.318*cos(3*a))
   C=(x*.46+3.302*cos(a),root-.801+4.320*sin(a),20.709)
   e.rod('645c4e2',A,B,.187,8,.168)
   e.rod('71614e2',B,C,.173,8,.114)
   for r in [-1,1]:
    D=(C[0]+1.313*cos(a+r*1.28),C[1]+2.146*sin(a+r*1.28),25.761)
    e.rod('8b775a2',C,D,.122,7,.069)
 e.use(1,'Entry glazing')
 for b in [-45.441,15.213]:
  e.box('5b64681',0,11.782,b+.16,12.444,17.966,.097)
  for j in range(7):e.box(pewter,(j-3)*1.946,11.486,b+.262,.073,17.713,.122)
  for y in [3.187,7.999,12.794,17.419]:e.box(iron,0,y,b+.205,12.284,.116,.138)
  for sign in [-1,1]:
   e.box('4956591',3.935*sign,1.501,b,4.327,3.031,.138)
   e.box('443d352',1.897*sign,1.493,b+.073,.095,3.067,.153)
   e.rod(bronze,(2.059*sign,b+.25,.79),(2.059*sign,b+.25,1.649),.041)
 def drape(a):
  return -46.688+60.821*a+16.571*a**4,26.496-.28*(1-a)-19.461*(a**7.581)
 def slab(t0,t1):
  b,y=drape(t0);z,h=drape(t1)
  inset=.271
  return [(b,y-.138),(z,h-.138),(z,h+.109),(b,y+.109)]
 g=e.sub(0,0,-pi/2)
 for j in range(54):
  s=slab(j/54,(j+1)/54)
  g.use(0,'Draped canopy')
  poly(g,'aa93692',0,0,11.4,s)
  g.use(1,'Canopy ribs')
  b,y=drape((j+.5)/54)
  e.use(1,'Curved lattice')
  e.rod('786c552',(-5.721,b,y-.267),(5.721,b,y-.267),.094,6)
  for side in [-1,1]:poly(g,honey,0,side*5.637,.23,[(B,H+.311*k) for k,(B,H) in zip([-1,-1,1,1],s)])
 # Perforated strips at the entrance. The underlying bronze is still
 # present at middle distances where the perforations would shimmer.
 g.use(2,'Woven veil')
 for j in range(18):
  s=slab((j+36)/54,(j+37)/54)
  c=random.choice([honey,'c0ab852','decda02','ae97772'])
  for k in range(26):
   x=(k-12.5)*.422+.104*(j%2)
   poly(g,c,0,x,.302,[(B,H+.171) for B,H in s])
   poly(g,'b09a702',0,x,.196,[(B,H-.171) for B,H in s])
 e.use(1,'Wayfinding')
 e.box('3b38312',0,4.684,15.436,11.695,.916,.161)
 e.label('e1c2862','NATIONAL GALLERY SINGAPORE',0,4.692,15.552,10.121,.421,.065,1.145,serif())
 f.use(0,'Terra cotta and bronze roof-fins')
 for u,b,w,d in [(-108.44,-21.836,74.209,45.473),(-138.163,7.7,19.908,11.622),(-83.226,8.413,17.336,11.894),(-23.394,-15.247,69.792,51.611),(32,-14.947,41.286,52.113)]:
  f.use(0,'Glass roof')
  f.box('968e731',u,25.697,b,w,.38,d)
  f.use(1,'Roof louvres')
  n=max(1,round(w/.941))
  for j in range(n):
   x=u+w*((j+.5)/n-.5)
   f.box(random.choice(['c6af882','b9a17b2','c3ad8a2']),x,26.101,b,.664,.427,d+.014)
  for i in range(5):
   f.box('625d512',u,25.328,b+d*(i/5-.4),w,.279,.234)
  for i in [-1,1]:
   for j in [-1,1]:
    x=u+(w/2-3.324)*i;z=b+(d/2-3.491)*j
    f.rod('7a755f2',(x,z,17.21),(x,z,23.169),.198,7)
    for k in range(4):
     a=k*tau/4
     f.rod('746c582',(x,z,23.1),(x+cos(a)*2.858,z+sin(a)*3,25.489),.135,6,.086)
canopy()
def landscaped():
 f.use(0,'Forecourt')
 for u,w in [(-110,80),(-40.911,46.713),(36.975,45.617)]:
  f.box('c9beaa8',u,.015,24.086,w,.129,16.327)
 f.box('c7bcac8',3.577,.017,28.917,47.227,.144,8.907)
 # Twin-planter edges, lighting bollards and the outdoor gallery frieze.
 for u in [-39.644,43.475]:
  f.use(1,'Granite planters')
  f.box('b7aa998',u,.349,23.249,33.856,.674,2.367)
  f.box('667243',u,1.041,23.177,33.556,.876,2.059,.109)
  f.box('bcb3a28',u,.297,26.878,32.371,.539,1.118)
  f.box('565f3e',u,.733,26.895,31.994,.517,.79)
  f.use(2,'Planter borders')
  for k in range(43):
   x=u+(k-21)*.748;z=1.304+.149*random.random()
   f.box(random.choice(['5c703b','667242','667039','64753b']),x,z,23.251,.76,.196+random.random()*.254,2.15,.128)
  for j in range(10):f.lathe('b1a7952',u+(j-4.5)*3.433,30.014,[(.079,.205),(.778,.155),(.82,.169),(.91,.093)],10)
 f.use(1,'Freestanding gallery letters')
 f.label('beaa7c2','NATIONAL GALLERY SINGAPORE',-40.327,1.577,26.957,28.031,1.128,.171,1.13)
 for j in range(13):
  f.lathe('a598832',-64.201+(j-6)*1.41,30.674,[(.068,.151),(.921,.141),(.986,.103)],12)
landscaped()
save(h,'gallery',[
 ('padang',f.p(-62.923,182.141,18.138),f.p(-42.816,0,15.734),26),
 ('steps',f.p(-5,45.416,1.784),f.p(7,10.05,10.468),25.7),
 ('justice',f.p(-84,75,8),f.p(-106,10.31,19.114),38),
 ('veil',f.p(-56.28,41.196,2.884),f.p(-64.6,10,9.598),28),
 ('aerial',f.p(-238,156,149.911),f.p(-47,-22,19),32)])

