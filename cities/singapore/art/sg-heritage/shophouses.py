"""Six original shophouse bays. A 6 x 20 m plan is fitted in WebGL to the
individual OSM parcel. Front faces local -Y in Blender. Structural portions
and decorative portions use separate viewing distances.
"""
from pathlib import Path
import sys,random
sys.path.insert(0,str(Path(__file__).parent.resolve()))
from stonework import *
clear()
styles=[
# lime wash, raised trim, shutters, tile, awning, gate
 ('e9e0cd','f7eedb5','82322b3','a54c32','9f3931','6933293'),
 ('e1a168','efd2a65','677e893','a24c2c','4b524c','8155383'),
 ('a6c3c6','d5ded85','e2cf8c3','a55339','524742','49605d3'),
 ('edddae','fff2db5','27504c3','984932','8c4139','7246353'),
 ('cc9f89','f2d7c25','523c353','944532','bb945a','412a2c3'),
 ('dfd7cd','f2e9da5','5368743','ae5435','526210','49473b3')
]
def shopfront(f,index,gate,trim,sills,rng):
 # Frame the same covered pavement with partial shutters, paired casements,
 # or a matching side door and shop window. All cases use the fitted parcel.
 brass='b7945d2'
 centres=[-.88,.94,-.71,0,.92,-.97]
 middle=centres[index]
 rails=[-2.573,middle-.66,middle+.66,2.573]
 f.use(1,'Shop threshold and returns')
 for x in (rails[0],rails[-1]):
  f.box(sills,x,1.524,-1.89,.262,2.922,.473)
  f.box(col(sills,.65),x,.204,-1.64,.278,.268,.058)
 f.box('817568',0,.102,-1.79,5.17,.18,.536)
 f.box('61584d',0,.142,-1.508,5.15,.107,.104)
 for x in (-2.14,2.14):
  f.box(col(sills,.69),x,.067,-1.236,1.19,.024,.379)
 f.box(col(trim,.8),0,2.977,-1.88,5.37,.191,.382)
 f.box(col(gate,.78),0,2.584,-1.926,5.27,.105,.286)
 f.box(col(gate,.54),0,2.766,-2.024,5.14,.344,.061)
 for x in rails[1:3]:
  f.box(gate,x,1.449,-1.929,.119,2.53,.208)

 shutter=index in (1,5)
 service=index==3
 for i in (0,2):
  a,b=rails[i]+.097,rails[i+1]-.097
  if shutter and b-a>1.84:
   f.box('7b817710',(a+b)*.5,1.389,-1.958,b-a,2.445,.103)
   f.box('5c625e2',(a+b)*.5,2.635,-1.885,b-a+.118,.185,.197)
   for x in (a,b):f.box('646b662',x,1.403,-1.87,.067,2.474,.082)
   continue
  is_counter=service and i==2
  plank=.996 if is_counter else .527
  frame='4755582' if index in (1,2) else gate
  f.box(col(gate,.67),(a+b)*.5,(plank+.191)*.5,-1.936,b-a,plank-.191,.212)
  if is_counter:
   f.box('9a795b',(a+b)*.5,1.048,-1.785,b-a+.13,.106,.569)
   f.box('6660522',(a+b)*.5,1.907,-2.005,(b-a)*.97,1.211,.076)
   f.box('e5c9914',(a+b)*.5,2.492,-1.941,b-a-.12,.047,.089)
  else:
   glass='4b64651' if index in (2,4) else '4351541'
   f.box(glass,(a+b)*.5,(plank+2.53)*.5,-1.995,b-a,2.53-plank,.12)
   f.box(frame,(a+b)*.5,plank+.064,-1.895,b-a+.032,.084,.193)
   if b-a>1.6:
    f.box(frame,(a+b)*.5,1.538,-1.913,.067,1.973,.141)
   if index==0 or index==4:
    f.use(2,'Display joinery')
    width=min(1.09,(b-a)*.47)
    x=a+width*.54 if i==0 else b-width*.54
    f.box(col(gate,.74),x,.776,-1.606,width,.347,.294)
    f.box(col(gate,1.14),x,.965,-1.563,width+.063,.054,.385)
    for j in range(3):
     c=rng.choice(['bc5a35','d0ad5d','d7cbb4','863833','518478'])
     f.box(c,x+(j-1)*width*.271,1.122+(j%2)*.054,-1.57,width*.174,.299+(j%2)*.106,.174)
    f.use(1,'Shop threshold and returns')
 for side in (-1,1):
  u=middle+side*.293
  f.box(gate,u,.448,-1.904,.566,.513,.154)
  f.box('263a3c1',u,1.642,-1.958,.526,1.815,.097)
  f.box(gate,u+side*.24,1.509,-1.882,.072,2.49,.151)
  f.box(gate,u-side*.24,1.509,-1.882,.057,2.49,.147)
  f.box(gate,u,1.092,-1.868,.554,.066,.131)
  f.use(2,'Door ironmongery')
  f.box(brass,middle+side*.109,1.264,-1.788,.039,.375,.072)
  f.use(1,'Shop threshold and returns')
 if index in (0,3,4):
  f.box('e4c6894',middle,3.407,-1.249,1.02,.052,.124)

def build(index):
 rng=random.Random(803+index)
 paint,trim,teak,tile,awning,gate=styles[index]
 H=House('Shophouse-%02d'%index)
 f=H.frame()
 sills=col(paint,.84)
 iron='3d45412';gutter='6d68602';clay='a56848'
 # Slightly chamfered pilasters and a continuous passage under the first floor.
 f.use(0,'Street volume')
 f.box(col(paint,.84),0,1.14,-11.1,6.,5.76,17.8)
 f.box(paint,0,7.295,-10.,6.,7.21,20.)
 f.box('3f43411',0,1.68,-2.144,5.48,3.47,.132)
 f.box(col(paint,.72),0,3.656,-1.061,6.012,.367,2.308)
 f.box(sills,0,3.824,.091,6.08,.351,.24)
 for s in [-1,1]:
  f.box(trim,s*2.809,1.606,-.169,.384,3.855,.511)
 # Pitched clay roof and the raised party-wall cap.
 f.use(0,'Tiled roof')
 f.taper(tile+'7',0,10.843,-10,6.172,1.635,21.63,6.172,.37)
 f.box(col(tile,.83),0,10.866,.669,6.224,.19,.471)
 for s in [-1,1]:
  f.taper(col(tile,.73),s*2.977,10.911,-10,.142,1.712,21.68,.142,.362)
 # Three shuttered openings per storey. Shallow reveals at middle distance.
 for l in range(2):
  z=4.588+l*3.098
  f.use(0,'Window rhythms')
  for k in [-1,0,1]:
   x=k*1.65
   f.box(col(teak,.67),x,z+1.016,.086,1.285,1.963,.177)
  f.box(trim,0,z-.16,.075,6.054,.172,.337)
  f.use(1,'Transoms and beams')
  f.box(trim,0,z-.414,.106,6.045,.138,.213)
  f.box(sills,0,z+2.489,.034,5.97,.195,.22)
  for k in [-1,0,1]:
   x=k*1.65
   f.box('293d431',x,z+1.004,.194,1.121,1.687,.073)
   f.box(trim,x,z+1.932,.165,1.358,.072,.199)
   f.box(trim,x,z-.042,.197,1.47,.12,.351)
   for s in [-1,1]:f.box(trim,x+s*.665,z+.988,.175,.083,2.084,.223)
   if index in [0,2,3,4]:
    f.use(1,'Fanlights')
    f.arch('3d53581',x,z+1.993,.136,.678,.391,.116,9,.094,True)
    f.use(2,'Archivolts')
    f.arch(trim,x,z+1.99,.237,.776,.513,.184,12,.102)
    for a in [pi/4,pi/2,pi*3/4]:
     f.rod(trim,(x,.248,z+1.98),(x+cos(a)*.667,.249,z+1.993+sin(a)*.398),.024,4)
    f.taper(col(trim,.93),x,z+2.313,.287,.138,.27,.113,.24,.161)
   else:
    f.use(2,'Transoms').box('3547501',x,z+2.169,.091,1.24,.347,.166)
    for j in range(-2,3):f.box(trim,x+j*.238,z+2.179,.18,.037,.36,.055)
   # Some pairs are open at a shallow angle. The silhouettes are modelled;
   # the dark blades of each louver are separate tilted slats up close.
   for s in [-1,1]:
    f.use(1,'Shutters')
    open=(k+1==index%3 and l==1 and index%2==1) or (k==-1 and index==2 and l==0)
    e=f.sub(x+s*.593,.248,s*(.813 if open else 0))
    e.use(1,'Shutters')
    u=-s*.301
    e.box(col(teak,.82),u,z+.997,.011,.587,1.902,.079)
    e.use(2,'Panel frames')
    for t in [-1,1]:e.box(teak,u+t*.255,z+.992,.063,.067,1.871,.062)
    for j in [0,.912,1.786]:e.box(teak,u,z+.105+j,.069,.548,.105,.059)
    e.use(3,'Louver blades')
    for j in range(17):
     hh=z+.184+j*.101
     c=col(teak,rng.uniform(1.055,1.184))
     e.face(c,[(u-.215,.103,hh),(u+.215,.103,hh),(u+.215,.067,hh+.078),(u-.215,.067,hh+.078)])
    for j in [.294,1.66]:
     e.box('7054332',-.043*s,z+j,.111,.062,.109,.037)
   f.use(2,'Parapet relief')
   if index in [0,2,5]:
    f.box(iron,x,z+.33,.445,1.39,.049,.062)
    for j in range(-3,4):f.box(iron,x+j*.201,z+.15,.45,.031,.415,.028)
   else:
    f.box(trim,x,z+.37,.447,1.37,.091,.163)
    for j in range(-2,3):f.box(col(trim,.92),x+j*.253,z+.173,.429,.145,.387,.149)
   f.box(sills,x,z-.29,.176,1.235,.213,.177)
   f.use(3,'Embossed plaster panels')
   for j in range(-1,2):
    f.box(trim,x+j*.334,z-.29,.276,.206,.115,.051)
    f.box(col(teak,1.12),x+j*.334,z-.291,.307,.081,.082,.017)
 f.use(1,'Shaped cornice')
 for h,t,d,c in [(3.61,.135,.415,trim),(4.169,.203,.163,trim),(10.408,.17,.413,sills),(10.612,.093,.531,trim),(10.761,.164,.689,trim)]:
  f.box(c,0,h,d*.461,6.012,t,d)
 for s in [-1,1]:
  f.box(col(trim,.92),s*2.739,7.331,.17,.452,6.22,.372)
  for h in [4.262,7.386,10.246]:f.box(trim,s*2.739,h,.243,.635,.208,.479)
  f.use(2,'Stucco pilasters')
  f.box(trim,s*2.742,7.216,.389,.237,5.58,.096)
  for z in [7.163,10.06]:
   f.taper(trim,s*2.742,z,.29,.38,.241,.271,.63,.552,.03)
  f.use(1,'Stucco pilasters')
 # Gutter, spouts, brackets and domestic details.
 f.use(1,'Tiled roof')
 f.box(col(tile,1.212),0,12.478,-10,6.08,.204,.399)
 f.box(gutter,0,10.765,.91,6.192,.139,.221)
 f.use(2,'Rainwater')
 f.rod('c1b6a95',(2.923,.279,0),(2.923,.279,10.36),.077,7)
 f.rod('c1b6a95',(2.923,.279,10.36),(2.923,.895,10.78),.077,7)
 for h in [1.367,4.645,7.612,9.669]:
  f.lathe('89867f2',2.923,.279,[(h,.094),(h+.071,.094)],7)
 for j in range(15):
  f.box(col(gate,.81),-2.846+j*.406,10.663,.543,.114,.156,.68)
 f.use(2,'Clay eaves')
 for j in range(25):
  x=-2.921+j*.244
  f.rod(col(tile,1.131),(x,.906,10.955),(x,-9.94,12.523),.058,5)
  f.rod(col(tile,1.073),(x,-9.94,12.523),(x,-20.85,10.955),.058,5)
 if index%3!=1:
  x=2.01 if index in [2,3] else -2
  f.use(1,'Compressor grille')
  f.box('cbcbc0',x,4.684,.538,1.088,.681,.563)
  f.use(2,'Compressor grille')
  f.rod('7277742',(x-.124,.817,4.681),(x-.124,.846,4.681),.244,13)
  for j in range(7):f.box('b4b3a92',x-.119,4.466+j*.069,.864,.52,.022,.034)
  for j in [-.441,.44]:f.box('827e702',x+j,4.292,.419,.061,.083,.872)
 # Rear of the shop is recessed by two metres. Leave the edge of the
 # covered walkway open so neighbouring lots connect.
 f.use(1,'Five foot way')
 f.box('967768',0,-.267,-1.03,6.025,.67,2.351)
 f.box('99938a',0,-.214,.096,6.012,.689,.231)
 for s in [-1,1]:
  x=s*2.801
  for z,h,w,d,c in [(.231,.468,.473,.669,sills),(.61,.142,.49,.666,trim),(2.996,.202,.551,.72,trim),(3.173,.146,.617,.796,sills),(3.42,.252,.871,.828,trim)]:
   f.box(c,x,z,-.147,w,h,d)
 shopfront(f,index,gate,trim,sills,rng)
 f.box('251f1a',0,3.327,.201,5.121,.516,.248)
 f.use(2,'Folding awning')
 if index not in (1,2):
  depth=(1.08,0,0,1.39,.78,.94)[index]
  for j in range(8):
   x=-2.512+j*.628
   c=('e2d9c4' if j%2==0 and index==5 else awning)
   v=[(x,.25,3.041),(x+.635,.25,3.041),(x+.635,depth,2.637),(x,depth,2.637)]
   f.face(c,v);f.face(c,v[::-1])
   f.box(col(c,.935),x+.315,2.555,depth,.637,.17,.043)
  for s in [-2.382,2.382]:f.rod('a69f942',(s,.17,2.411),(s,depth,2.63),.038,5)
 if index%3:
  f.use(1,'Edge hanging sign')
  f.box('282c2c2',2.554,5.071,.693,.063,.112,1.471)
  f.box('2f302d',2.55,4.269,1.036,.174,1.596,.711)
  for y in [3.495,5.026]:f.box('a6926e2',2.551,y,1.036,.195,.062,.76)
 # Reserve the very fine level for a limited radius.
 f.use(3,'Edge details')
 for j in range(-7,8):f.box('6f5b4f',j*.401,.074,-.973,.011,.009,2.07)
 for j in range(5):f.box('6e5b4e',0,.074,-.218-j*.4,5.977,.009,.016)
 H.bake();H.geo(HOME/('house%d.gz'%index))
 return H
for j in range(6):
 h=build(j)
 for o in h.group.objects:o.location.x=(j-2.5)*6.024
studio(h,[('terrace',(19,-31,6.91),(.05,2.63,5.2),35),('shutters',(-14,-9.3,6.26),(-6,.05,6.31),42),('walk',(-9,-7.3,1.36),(-5.,.31,1.894),32)],'final' if '--fine' in sys.argv else 'preview')

