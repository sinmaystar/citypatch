"""Victoria Theatre & Victoria Concert Hall, 9 & 11 Empress Place.
OSM plan, monument and award record, NLB's 54m datum; elevations and
relief interpreted from photographs rather than a point cloud.
"""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).parent.resolve()))
from civic import *
clear()
random.seed(1905)
h,f=monument(140963,'Victoria',.968,-2.348)
gray='a19e9b'; wall='c3bebb';grey='afaaa5';white='f4f1e95';lead='8989892';green='557c762'
window='43505b1';cream='d4cfc65';shade='6e6b693';charcoal='3238392'
def podium(e,w,d,y=5.92):
 e.use(0,'Portico floors').box(gray,0,y+.293,0,w,.583,d)
 e.box(white,0,y+.606,0,w+.17,.174,d+.144)
 e.box(cream,0,y+.729,0,w+.244,.098,d+.233)
def panel(e,x,b,door=False,plate=False):
 # Lower level rusticated window with an arched shell, blocked openings
 # at the head of the Empress Place portico, stone quoins and transom.
 e.use(1,'Ground-storey surrounds')
 e.arch(cream,x,3.601,b+.084,1.346,1.188,.243,16,fill=True)
 e.arch(white,x,3.601,b+.18,1.431,1.243,.201,17,.138)
 e.box(white,x,3.601,b+.146,2.652,.189,.332)
 pane=window if not plate else 'aaa6a1'
 sash(e,x,b+.049,.078 if door else 1.02,1.981,3.419 if door else 2.419,white,pane,4 if not plate else 1,3 if not plate else 0,1)
 e.use(2,'Quoins')
 for j in range(6):
  for s in [-1,1]:
   e.box(white,x+s*1.083,1.204+j*.391,b+.218,.274+j%2*.252,.351,.239)
 e.box(cream,x,4.677,b+.205,.271,.406,.221)
 if door:
  for s in [-1,1]:e.rod(gold,(x+s*.176,b+.351,1.068),(x+s*.176,b+.351,1.486),.036)
def upper(e,u,b,blind=False,roundhead=True):
 sash(e,u,b,7.489,1.816,4.245,white,'b3aea95' if blind else window,1 if blind else 5,0 if blind else 3)
 e.use(2,'Classical surrounds')
 for j in range(6):
  for sign in [-1,1]:
   e.box(white,u+sign,7.872+j*.686,b+.18,.366+(j%2)*.269,.297,.254)
 pediment(e,u,b+.126,12.089,2.766,.725,.298,white,cream,False)
 if not roundhead:return
 e.use(1,'Oeil de boeuf windows')
 e.rod(window,(u,b+.034,14.36),(u,b+.21,14.36),.776,20)
 ring(e,white,u,14.36,b+.135,1.024,.286,.268,26)
 ring(e,limestone,u,14.36,b+.248,.848,.081,.128,24)
 e.use(2,'Round window flourishes')
 e.box(white,u,13.391,b+.218,.302,.421,.226)
 e.box(white,u,15.339,b+.206,.307,.302,.197)
 for i in range(4):
  t=pi*i/4;e.rod(cream,(u+.752*cos(t),b+.23,14.36+.752*sin(t)),(u-.752*cos(t),b+.23,14.36-.752*sin(t)),.031,4)
def facade(e,w,n,blank=False,outer=True,parapet=True):
 pitch=w/n
 e.use(0,'Rendered masonry')
 e.box(wall,0,11.441,-.273,w,10.248,.556)
 e.box('8f8b875',0,3.019,-.267,w,6.186,.552)
 e.use(1,'Rusticated podium')
 for j in range(13):e.box(col(gray,1+.012*math.cos(j*4)),0,.231+j*.473,.006,w,.441,.125)
 e.box(cement,0,.39,.065,w+.072,.82,.145)
 for y,d in [(5.72,.257),(6.258,.56),(16.136,.25),(16.72,.621),(17.31,.8)]:
  sill(e,0,.091,y,w+.079,white if y>6 else cream,d)
 e.use(0,'Entablatures')
 e.box(cream,0,16.566,0,w,1.609,.523)
 if parapet:balusters(e,0,.142,17.41,w,.852,plaster,.341,2)
 for j in range(n+1):
  u=w*(j/n-.5)
  e.use(1,'Pilasters')
  e.box(limestone,u,11.442,.117,.641,9.677,.318)
  e.box(plaster,u,6.88,.211,.87,.501,.435)
  for z in [15.688,16.002,16.248]:e.box(white,u,z,.251,.968,.206,.42)
  if parapet:e.box(white,u,17.874,.128,.677,.874,.562)
  if j==n:continue
  u+=pitch/2
  panel(e,u,.077,door=(not blank and (j%5==4)),plate=blank)
  upper(e,u,.045,False,outer)
  e.use(3,'Drainpipes and mounting brackets')
  if j%3==0:
   e.rod(lead,(u+1.711,.21,.102),(u+1.711,.21,16.145),.056,8)
   for k in range(6):e.box(gray,u+1.711,1.478+k*2.626,.156,.186,.09,.241)
def portico(u,b,name):
 e=f.sub(u,b)
 # Columns and deep continuous arcade. The front bays have the recessed
 # glazing of the restored porticos. The side doors are left open.
 e.use(0,'Far glazing')
 e.box('40515a1',0,11.26,-.986,14.94,9.565,.19)
 for s in [-1,1]:e.box(window,s*6.916,11.371,-3.473,.193,9.794,5.671)
 e.box(gray,0,.086,-3.662,15.008,.21,7.431)
 podium(e.sub(0,-3.529),15.45,7.069)
 e.use(0,'Entablature and sleeping arches')
 e.box(cream,0,16.938,-3.527,15.56,1.649,7.287)
 e.use(1,'Portico entablature')
 for z,t,d in [(16.087,.238,.54),(16.331,.12,.44),(17.437,.146,.455),(17.691,.233,.631)]:
  e.box(white,0,z,-3.536,15.5+d,t,7.257+d)
 e.box(limestone,0,16.934,.107,15.623,.924,.284)
 e.use(1,'Carved facade lettering')
 e.label('7362492',name,0,16.94,.268,12.71,.512,.049,1.41,serif())
 pediment(e,0,-3.55,17.873,15.845,3.627,7.281,white,'ded9ce')
 for i in [-1,0,1]:
  x=i*4.438
  arc(e,x,-.596,2.956,1.522,1.305,gray,5.984,1.621,white)
  # Ground windows are on a second line, inset behind voussoirs.
  e.use(1,'Inset portico glazing')
  e.box(glass,x,2.48,-1.588,3.292,4.857,.149)
  e.box('46555e1',x,11.376,-.8,4.22,9.651,.105)
  balusters(e,x,-.044,6.687,3.844,.822,white,.242)
  balusters(e,x,-.028,.279,3.135,.806,limestone)
  e.use(2,'Glazing stops')
  for j in range(1,6):
   e.box(charcoal,x,1+j*.631,-1.47,3.159,.048,.081)
   e.box(charcoal,x+(j-3)*.496,2.518,-1.452,.045,3.931,.08)
   e.box('8383832',x,6.771+j*1.566,-.722,4.198,.049,.061)
  for j in [-1,0,1]:e.box(charcoal,x+j*1.039,11.277,-.697,.051,9.414,.08)
 for k in [-1.5,-.5,.5,1.5]:
  x=4.438*k
  pier(e,x,-.606,.016,5.981,1.489,1.37,gray,grey,13)
  column(e,x,-.29,6.616,9.545,.443,white,False,'ionic')
 for side in [-1,1]:
  s=side
  e.use(0,'Corners')
  e.box(gray,7.351*s,3.029,-.514,.863,5.947,1.228)
  e.box(white,7.351*s,11.466,-.32,.822,9.611,1.208)
  t=e.sub(7.606*s,-3.693,s*pi/2)
  arc(t,0,-.397,2.956,1.831,1.054,gray,5.984,1.67)
  for sign in [-1,1]:
   pier(t,sign*2.618,-.521,.017,5.97,1.73,1.27,gray,grey,13)
  column(t,-s*2.268,-.456,6.616,9.545,.438,white,False,'ionic')
  t.use(0,'Corner casings')
  t.box(white,s*2.831,11.447,-.629,1.252,9.763,1.146)
  balusters(t,0,-.23,6.696,3.788,.824,white)
  # A continuous, patterned soffit is visible on approach.
 e.use(2,'Portico coffers')
 for x in [-5.78,-2.89,0,2.89,5.78]:
  for z in [-2.076,-4.509]:
   e.box(cream,x,5.742,z,2.682,.128,2.143)
   e.lathe('ffd49a4',x,z,[(5.631,.121),(5.719,.19)],10)
 if 'CONCERT' in name:
  for j,(label,body) in enumerate([('NOCTURNES','792f2d3'),('SYMPHONY','b887403')]):
   x=(2*j-1)*4.423
   e.use(1,'Exhibition banners')
   e.box(body,x,11.71,-.547,2.782,6.221,.069)
   e.use(2,'Exhibition banners')
   for y in [8.56,14.875]:e.rod(iron,(x-1.517,-.545,y),(x+1.517,-.545,y),.046)
   for n,ch in enumerate(label):
    e.label('f5dfb95',ch,x,14.062-.559*n,-.481,.348,.375,.028,1.1,serif())
def faceClock(e):
 # Clock, recessed XII-chapter dial, minute ring, hands and centre pin.
 z=37.62
 e.use(0,'Clock faces')
 e.rod('202c2d2',(0,.017,z),(0,.137,z),1.951,64)
 ring(e,cream,0,z,.061,2.166,.21,.303,56)
 e.use(1,'Clock rims')
 for r,w,b,c in [(1.953,.084,.157,charcoal),(1.845,.021,.181,limestone),(1.217,.026,.162,limestone),(.342,.042,.199,lead)]:ring(e,c,0,z,b,r,w,.062,56)
 def loc(a,r,d=0):return (r*sin(a)+d*cos(a),z+r*cos(a)-d*sin(a))
 numerals=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']
 for j in range(60):
  a=tau*j/60
  x,y=loc(a,1.746);xx,yy=loc(a,1.834)
  rake(e,cream,x,y,.171,xx,yy,.047 if j%5==0 else .021,.042)
  if j%5:continue
  letters=numerals[j//5]
  for i,m in enumerate(letters):
   # Rotate the stems with the dial, from the inner circle outwards.
   t=a+(i-(len(letters)-1)/2)*.129
   for sign in ([-1,1] if m!='I' else [0]):
    x,y=loc(t,1.286,sign*.094 if m=='X' else 0)
    xx,yy=loc(t,1.63,-sign*.097)
    rake(e,white,x,y,.184,xx,yy,.041,.037)
 # The standalone drawing is set to 1:47. In the live scene two
 # movable hands per dial track the Singapore sky clock (sg-victoria).
 e.h.live=True
 e.use(1,'Minute and hour hands')
 for t,L,W in [(tau*107/720,1.129,.079),(tau*47/60,1.679,.059)]:
  x,y=loc(t,L);rake(e,'d4b7772',-x*.231,z-(y-z)*.231,.232,x,y,W,.059)
 e.h.live=False
 e.use(1,'Clock rims')
 e.rod(bronze,(0,.16,z),(0,.29,z),.114,12)

def tower():
 e=f.sub(0,21.809)
 # 1905 link and belfry. Full opening under the clock in both directions.
 e.use(0,'Clock shaft')
 e.box(wall,0,13.848,0,9.434,16.196,8.698)
 e.box(limestone,0,31.242,0,8.432,19.858,8.122)
 e.box('524e472',0,43.711,0,5.623,5.892,5.547)
 e.use(0,'Tower cornices')
 for z,r,hgt,c in [(6.112,9.85,.448,cream),(16.724,9.987,.398,white),(17.382,10.193,.387,white),(21.328,8.94,.314,white),(40.51,8.896,.323,white),(40.987,9.384,.439,white),(46.653,8.81,.55,cream),(47.135,8.99,.338,white)]:
  e.box(c,0,z,0,r,hgt,r-.278,.044)
 for side in range(4):
  g=e.sub(0,4.063 if side==0 else 0) if not side else e.sub(0,0,side*pi/2).sub(0,4.207 if side%2 else 4.066)
  faceClock(g)
  g.use(2,'Tower rustication and slits')
  for j in range(40):
   y=21.687+j*.412
   length=8.353 if not side%2 else 8.097
   if 35.413<y<39.87:
    for s in [-1,1]:g.box(white,s*(length/2-1.012),y,.014,2.04,.377,.092)
   else:g.box(white,0,y,.004,length,.378,.065)
  g.box(charcoal,0,24.01,.066,.914,2.587,.09)
  g.box(cream,0,23.428,.144,.933,.118,.094)
  g.box(cream,0,24.015,.137,.086,2.544,.101)
  g.box(gray,0,30.14,.075,.273,1.018,.105)
  for s in [-1,1]:
   g.use(1,'Tower shoulders')
   g.box(white,s*3.799,36.939,.04,.642,7.111,.216)
   g.box(white,s*3.632,43.797,-.486,1.246,5.436,1.177)
   for i in range(8):g.box(cream,s*3.64,41.612+.653*i,.116,1.312,.592,.117)
  for j in range(4):column(g,(j-1.5)*1.616,-.563,41.184,5.257,.279,white,False,'ionic')
  balusters(g,0,-.428,41.138,5.964,.752,limestone,.249,2)
  pediment(g,0,-.285,47.271,8.218,1.272,1.161,white,cream,False)
  g.use(2,'Tower limestone dentils')
  for j in range(21):g.box(white,(j-10)*.413,40.143,.196,.178,.313,.443)
  if side in [0,2]:
   front=g.sub(0,.306)
   arc(front,0,-.401,2.957,2.533,.85,gray,5.903,2.363,white)
   for s in [-1,1]:
    pier(front,3.629*s,-.49,.002,5.874,2.216,1.104,gray,cream,13)
    for j in [3.102,4.173]:column(front,j*s,.171,6.451,9.906,.434,white,False,'ionic')
    front.use(2,'Arch springers')
    for angle in [.322,.816]:
     ax=s*cos(angle);ay=sin(angle)
     rake(front,white,2.549*ax,2.941+2.36*ay,.158,3.04*ax,2.941+2.898*ay,.328,.202)
    sash(front,.928*s,.127,13.466,1.185,2.06,limestone,gray,3,1)
   upper(front,0,.18,False,False)
   front.use(1,'Segmental hood')
   front.arch(cream,0,17.386,.147,4.644,2.596,.512,24,fill=True)
   for R,H,depth in [(4.84,2.813,.622),(4.506,2.511,.705)]:
    front.arch(white,0,17.386,.183,R,H,depth,26,.157)
   ring(front,white,0,18.463,.49,.725,.184,.214,20)
   for x in [-2.4,-1.67,-.94,.94,1.67,2.4]:ring(front,white,x,18.14,.466,.372,.109,.158,14)
 # Inner opening and vault.
 e.use(1,'Vault through to atrium')
 for s in [-1,1]:
  e.box('cdc6b9',3.718*s,2.916,0,2.312,5.949,7.761)
  for j in range(6):
   lamp=f.sub(2.436*s,18.481+j*1.318,pi/2)
   lamp.use(2,'Warm sconces')
   lamp.box(iron,0,2.51,0,.406,.66,.241)
   lamp.box('f3d9ab4',0,2.541,-s*.13,.341,.471,.231)
 e.box(cream,0,5.53,0,5.146,.52,7.489)
 # Copper dome. Crown, lead joints, lantern, finial.
 e.use(0,'Verdigris copper cupola')
 def dome(a):return 47.389+4.756*sin(a),max(.051,3.766*cos(a))
 profile=[dome(pi/2*j/16) for j in range(17)]
 e.lathe(green,0,0,profile,48)
 e.lathe('71918c2',0,0,[(47.203,3.918),(47.731,3.838),(47.83,3.74)],44)
 e.use(1,'Dome lead seams')
 for j in range(24):
  a=j*pi/12
  def at(p):return p[1]*cos(a),p[1]*sin(a),p[0]
  for i in range(14):e.rod('79978e2',at(profile[i]),at(profile[i+1]),.048,5)
 e.lathe(green,0,0,[(52.01,.571),(52.297,.574),(52.354,.637),(52.653,.499),(52.893,.227),(53.004,.302),(53.207,.171),(53.9,.036)],16)
 for j in range(8):
  a=j*pi/4
  e.rod(lead,(.571*cos(a),.571*sin(a),52.282),(.699*cos(a),.699*sin(a),52.863),.082,5,.027)
 e.lathe(gold,0,0,[(53.72,.057),(53.81,.169),(53.921,.153),(54,.036)],12)
def body():
 for s in [-1,1]:
  # The two halls are separate buildings. A pair of open glazed
  # passages now connects the foyers, with daylight along their spine.
  u=18.946*s
  e=f.sub(u,-.104)
  e.use(0,'Auditorium envelopes')
  e.box(wall,0,8.683,-1.25,28.603,17.466,53.991)
  e.box('aca398',0,17.429,-.68,29.329,.72,52.993)
  e.box(wall,s*0.0,8.268,5.443,28.681,16.511,39.617)
  e.box(wall,s*10.304,8.239,21.903,15.435,16.918,8.275)
  e.box(gray,s*7.261,8.721,-17.144,20.874,17.464,12.241)
  hipped(e,0,0,17.76,27.782,48.161,4.479,.68,31.6,'a4543d')
  hipped(e,s*6.078,-19.484,21.238,22.661,14.424,2.316,11.991,.371,'9b523e')
  e.use(0,'Rear fly towers')
  if s<0:
   e.box('c4bfb65',2.519,21.3,-13.391,22.119,10.937,19.53)
   e.box('b4afa55',2.519,26.817,-13.391,22.58,.331,19.959)
   for j in range(5):e.box('837c72',.33+1.51*j,27.403,-13.68,1.335,1.122,8.157)
  for i in range(2):
   hipped(e,s*13.677,[18.182,-17.206][i],17.651,9.515,14.742,2.587,1.191,6.7,'aa6346')
  facade(f.sub(9.141*s,26.096),8.888,2,True)
  facade(f.sub(33.304*s,26.357),7.477,2)
  facade(f.sub(37.054*s,21.99,s*pi/2),8.701,2)
  facade(f.sub(36.89*s,-16.903,s*pi/2),12.97,3)
  facade(f.sub(33.36*s,3.37,s*pi/2),28.425,7)
  facade(f.sub(18.958*s,-28.411,pi),28.802,7,False,False)
  portico(s*21.257,33.099+(.24 if s>0 else -.18),'VICTORIA THEATRE' if s<0 else 'VICTORIA CONCERT HALL')
  f.use(1,'Paving')
  f.box('bebbb6',s*21.26,.03,30.269,15.88,.111,7.522)
 tower()
body()

def passage():
 f.use(0,'Empress Place atrium')
 f.box('b6ada08',0,.048,1,9.271,.141,59.012)
 f.box('d2d2c58',0,.011,32.833,29.71,.073,13.757)
 f.box('ddd7cb8',0,.025,42.366,19.14,.081,6.756)
 # Enclosed cladding along the sides of the skylight; walking under
 # this bridge is possible from both public doors.
 for s in [-1,1]:
  e=f.sub(4.735*s,-5.442,-s*pi/2)
  e.use(0,'Auditorium side passage')
  e.box(limestone,0,8.045,.061,44.958,16.221,.509)
  e.box(cream,0,5.83,.954,45.25,.671,2.553)
  e.box(gray,0,15.918,.395,45.27,.834,1.032)
  for j in range(10):
   u=(j-4.5)*4.51
   if s>0:
    arc(e,u,1.27,2.753,1.709,.657,limestone,5.827,1.717,plaster,False,False)
    e.use(0,'Arcade piers')
    e.box(limestone,u-2.255,4.263,1.27,1.127,3.172,.697)
    e.box(white,u-2.255,2.774,1.271,1.237,.234,.824)
    column(e,u-2.255,1.297,.12,2.628,.294,white,False,'doric')
    if j==9:
     e.box(limestone,u+2.255,4.263,1.27,1.127,3.172,.697)
     e.box(white,u+2.255,2.774,1.271,1.237,.234,.824)
     column(e,u+2.255,1.297,.12,2.628,.294,white,False,'doric')
    for i in [-.917,.917]:sash(e,u+i,.341,7.009,1.14,5.732,white,'8174651',5,1,2)
   else:
    e.box('ece7dc',u-2.159,8,.523,.437,15.919,.872)
    sash(e,u,.395,6.958,3.71,7.377,white,glass,3,4)
   sash(e,u,.333,.187,3.167,4.015 if s<0 else 3.544,charcoal,'695e4f1',2,3)
   e.use(2,'Gallery doors')
   for k in [-1,1]:e.rod(bronze,(u+k*.121,.597,1.44),(u+k*.121,.597,.891),.033,6)
   e.box('ffda974',u,5.499,1.577,1.695,.115,.178)
   for y in [6.241,12.742]:sill(e,u,.604,y,4.497,plaster,.646)
  e.use(1,'Steel and glass atrium')
  for j in range(29):
   e.box('7e999d1',22.15-(j+.5)*1.578,16.252,2.34,1.54,.147,4.82)
   e.box(charcoal,22.15-j*1.578,16.148,2.34,.072,.3,4.89)
  for j in range(7):e.box('a3a59b2',0,16.116,.752*j,45.263,.127,.074)
 for b in [-20.21,-6.35,8.72]:
  f.use(1,'Gallery crossings')
  f.box('b5a99b',0,6.394,b,9.441,.69,3.169)
  for s in [-1,1]:
   f.box('7493991',0,7.205,b+s*1.477,9.142,1.286,.109)
   f.box(iron,0,7.871,b+s*1.477,9.342,.108,.081)
   for j in range(10):f.box(iron,(j-4.5)*.977,7.292,b+s*1.477,.055,1.182,.104)
 # Flush contrasting inlays and cane grille in the marble paving.
 for j in range(30):
  f.use(2,'Marble flooring')
  f.box('777068',0,.124,-27.21+j*1.853,8.923,.012,.037)
 for s in [-1,1]:
  for u in [2.617,2.811,3.116]:f.box('796c5c2',u*s,.124,.54,.054,.016,57.3)
passage()
def pool():
 # Low oval stone fountain and monument plinth on the lawn.
 u,b=1.951,52.124
 g=f.sub(u,b,-.046)
 g.use(0,'Perimeter promenade')
 g.box('bcb1a2',-1.876,.093,-7.486,13.794,.141,9.596)
 g.box('b6af9f8',-1.99,.064,-16.21,28.13,.111,13.742)
 g.use(2,'Granite setts')
 for k in range(15):
  g.box('887c71',-1.993,.126,-22.956+k*.937,28.124,.014,.023)
 for k in range(31):
  g.box('887c71',-16.034+k*.936,.126,-16.211,.029,.015,13.622)
 g.box('bcb1a2',0,.097,0,12.46,.169,9.785)
 for s in [-1,1]:g.lathe('bcb1a2',s*6.049,0,[(.043,4.934),(.181,4.934)],32)
 for j,(z,r,c) in enumerate([(.167,3.043,'837e77'),(.246,2.982,'c7bcaa'),(.427,2.812,'ccc6bb'),(.566,2.722,'e0dbce5'),(.592,2.437,'53938e6')]):
  g.use(1,'Empress Place fountain')
  # capsule-shaped retaining curb and still water
  n=17
  P=[(4.665+r*cos(pi*i/n-pi/2),r*sin(pi*i/n-pi/2)) for i in range(n+1)]+[(-4.665+r*cos(pi*i/n+pi/2),r*sin(pi*i/n+pi/2)) for i in range(n+1)]
  h.slab(c,.128 if j==0 else z-.215,z,pts=[g.p(x,t,0)[:2] for x,t in P[::-1]],name='Ovoid pool',level=1)
 for side in [-1,1]:
  g.box(plaster,0,.584,side*2.559,9.363,.122,.293)
  g.box('8a99986',0,.411,side*2.886,8.559,.312,.043)
  for k in range(18):
   x=side*(4.665+2.551*cos(pi*(k/18-.5)))
   b=side*2.551*sin(pi*(k/18-.5))
   g.rod(plaster,(x,b,.561),(side*(4.665+2.551*cos(pi*((k+1)/18-.5))),side*2.551*sin(pi*((k+1)/18-.5)),.561),.139,7)
 # Dark historical bronze, a static, anonymous silhouette.
 e=f.sub(.891,46.875)
 e.use(1,'Monument pedestal')
 for top,base,w,colr in [(.32,.093,3.506,cement),(.461,.32,3.17,limestone),(.791,.461,2.758,plaster),(.966,.791,2.859,white),(2.741,.966,2.429,plaster),(2.924,2.741,2.587,white),(3.09,2.924,2.84,plaster),(3.173,3.09,2.196,limestone)]:
  e.box(colr,0,(top+base)/2,0,w,top-base,w,.048)
 c='37433e2'
 e.box(c,0,3.242,0,1.492,.151,1.133,.142)
 e.box(c,0,1.872,1.232,1.013,.619,.063)
 e.use(2,'Oxidised bronze')
 e.label('9e91722','1819',0,1.861,1.281,.431,.154,.026,1.21,serif())
 for s in [-1,1]:
  e.box(c,s*.225,3.401,.13+s*.11,.321,.196,.646,.133)
  e.rod(c,(s*.225,s*.1,3.414),(s*.188,s*.16,4.008),.109,10,.194)
  e.rod(c,(s*.188,s*.16,4.008),(s*.206,0,4.519),.197,10,.241)
  e.rod(c,(s*.382,0,5.118),(s*.508,.21,4.743),.144,10,.129)
  e.rod(c,(s*.508,.21,4.743),(-s*.211,.319,4.99+s*.086),.127,10,.103)
 e.taper(c,0,4.004,-.22,.907,.952,.343,.591,.221)
 e.taper(c,0,4.352,0,.765,.827,.525,.877,.59)
 e.lathe(c,0,0,[(5.15,.323),(5.26,.136),(5.287,.145),(5.366,.184),(5.516,.213),(5.665,.173),(5.711,.067)],12)
 e.rod(c,(0,.161,5.472),(-.041,.277,5.456),.059,7,.032)
pool()
# Translucent etched panels and daylight bounce in the glass-roofed court.
for b in [-18,-4,10]:
 data=bpy.data.lights.new('Skylight • atrium','AREA')
 data.energy=2147;data.size=7;data.shape='DISK';data.color=(.924,.971,1.)
 lamp=bpy.data.objects.new('Skylight • atrium',data)
 bpy.context.scene.collection.objects.link(lamp)
 lamp.location=f.p(0,b,14.519)
save(h,'victoria',[
 ('grass',f.p(-2.669,98.288,2.626),f.p(-.654,26,19.89),31.2),
 ('portico',f.p(10,54,1.833),f.p(19,28.199,9.376),29),
 ('clock',f.p(33.106,59.53,39.511),f.p(0,21.809,39.455),40),
 ('atrium',f.p(-.676,18.485,2.266),f.p(.29,-4.199,7.816),24),
 ('air',f.p(-91,115,79),f.p(0,0,15),39)])

