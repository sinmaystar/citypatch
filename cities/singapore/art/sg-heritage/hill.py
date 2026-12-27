"""Old Hill Street Police Station, Singapore. Metric exterior study.
The Street and River Valley facades follow the surveyed plan. Window counts
on unseen rear walls are inferred, constrained by MDDI's 927 total. The
interior footprint and rooflights are interpretive, not construction drawings.
"""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).parent.resolve()))
from civic import *
clear()
random.seed(1934)
h,f=monument(139956,'HillStreet',.262)
white='ebe9e45';paint='dedbd75';chalk='f5f0e85';dressed='dbd9d55'
under='bab6ae5';ash='9292875';metal='7a817f2';steel='b4b9b62'
teal='5484793';glass='435d591';recess='303d43'
hues=['c4464f3','e597523','e9cd563','62b5763','45a9863','45aeb73','487fc13','4b60a83','8c64a93','b5659a3']
rows=[(.947,3.24),(5.209,3.239),(10.864,3.061),(15.051,3.071),(19.212,3.092),(23.711,2.313)]
windows=0
# Local frames follow the perimeter counterclockwise, keeping their
# positive b axis pointed out into the street.
def frame(i,j):
 e=h.frame(i,j);return e.sub(e.length*.5,0),e.length

def shutter_paint(shade,storey):
 # MDDI describes equal intensity below the projecting upper galleries.
 # Increase chroma towards the top while retaining the brightest channel.
 channels=rgb(shade)
 peak=max(channels)
 chroma=(1.,1.,1.,1.,1.093,1.173)[storey]
 return ''.join('%02x'%max(0,round(peak-(peak-value)*chroma)) for value in channels)+shade[6:]

def pane(e,u,b,y,w,H,shade,k,openleaf=True,rich=True,blind=False):
 global windows
 windows+=1
 sillZ=y
 arch=k==5
 tint=shutter_paint(shade,k)
 rim=col(tint,.894)
 light=col(tint,1.123)
 cell=col(glass,random.choice([.933,.992,1.09,1.057,1.033]))
 # Window well with a full footprint, a deep transom, and carved sill
 # returns. The closed shutters on the ground level sit behind iron bars.
 e.use(0,'Coloured jambs')
 e.box(rim,u,y+H/2,b-.167,w,H,.184)
 e.use(1,'Raised sashes')
 e.box(under if blind else cell,u,y+H/2,b-.064,w-.139,H-.116,.047)
 if arch:
  e.use(0,'Fanlights').arch(tint,u,y+H,b-.151,w*.5,w*.484,.215,9,fill=True)
  e.use(1,'Arched heads').arch(cell,u,y+H,b-.045,w*.5-.069,w*.484-.079,.04,9,fill=True)
  e.arch(paint,u,y+H,b+.043,w*.5+.106,w*.484+.108,.239,10,.088)
  e.use(2,'Wedge keystones').taper(white,u,y+H+w*.489-.053,b+.119,.169,.36,.14,.222,.18)
  for j in [1,2,3]:
   a=j*pi/4
   e.rod(tint,(u,b-.016,y+H),(u+cos(a)*w*.478,b-.016,y+H+sin(a)*w*.467),.019,4)
 else:
  e.use(1,'Lintels')
  e.box(white,u,y+H+.062,b+.065,w+.109,.135,.191)
  if rich:
   e.use(2,'Lintel facets')
   e.box(chalk,u,y+H+.176,b+.105,w+.167,.066,.262)
   e.box(under,u,y+H+.014,b+.067,w+.118,.047,.169)
 e.use(1,'Transoms')
 e.box(rim,u,y+H-.029,b-.003,w,.077,.072)
 e.box(col(tint,1.04),u,y+.044,b-.016,w,.096,.089)
 e.box(tint,u,y+H*.5,b-.012,.071,H,.115)
 sub=H if arch else H-.642
 if not arch:
  e.box(tint,u,y+sub,b,w,.098,.109)
  e.use(2,'Transom grilles')
  e.box(tint,u,y+H-.312,b,w,.039,.087)
  for i in [-1,1]:e.box(tint,u+i*w*.287,y+H-.315,b,.041,.56,.066)
 if rich and k<2:
  e.use(2,'Lower relief panels')
  e.box(white,u,y-.476,b+.006,w+.029,.859,.121)
  e.box(under,u,y-.462,b+.077,w-.163,.597,.062)
  e.box(paint,u,y-.452,b+.114,w-.219,.502,.056)
 if blind:return
 # Narrow double leaves use independent hinge axes. An open value
 # close to a right angle is particularly legible from street level.
 closed=k==0 or not openleaf
 for side in [-1,1]:
  a=0 if closed else random.uniform(.814,1.335)
  g=e.sub(u+side*(w*.5-.032),b+.027,side*a)
  face=-side*(w*.25-.018)
  width=w*.5-.067;v=sub-.123
  g.use(1,'Operable shutters')
  g.box(rim,face,y+.047+v*.5,0,width,v,.043)
  g.use(2,'Shutter rails')
  for z in [.132,v-.09,v-.484]:
   if z>0:g.box(light,face,y+.047+z,.031,width,.064,.058)
  for end in [-1,1]:g.box(light,face+end*(width*.5-.036),y+.047+v*.5,.036,.061,v,.037)
  g.box(teal,face,y+v-.174,.033,width-.164,.357,.023)
  if rich:
   g.use(3,'Ventilator blades')
   g.box(tint,face,y+v-.177,.051,.034,.388,.022)
   g.box(tint,face,y+v-.188,.051,width-.102,.032,.024)
   span=v-.703
   n=max(1,round(span/.089))
   low=face-(width-.137)*.5;high=face+(width-.137)*.5
   for j in range(n):
    z=y+.219+j*span/n
    # Lower lips stand proud of the leaf. At grazing angles the
    # recessed paint between the lips stays visible.
    far=(.023,z+.058);nose=(.061,z+.024);drip=(.057,z+.006)
    for c,a,b0 in [(tint,far,nose),(rim,nose,drip)]:
     g.face(c,[(low,*b0),(high,*b0),(high,*a),(low,*a)])
  if k==0 and rich:
   e.use(3,'Window guards')
   for q in [.13,.33]:e.box(iron,u+side*w*q,y+H/2,b+.16,.023,H,.022)
 if k==0 and rich:
  e.box(iron,u,y+.607,b+.158,w,.028,.039)
  e.box(iron,u,y+H-.673,b+.158,w,.028,.039)

def bracket(e,u,y,reach):
 # Recurved soffit consoles like the cast supports below the last storey.
 outline=[(0,0),(reach,0),(reach,-.191),(reach-.131,-.242)]
 for j in range(9):
  a=pi*.5*j/8
  outline.append((.198+(reach-.346)*(1-sin(a)),-.241-1.838*(1-cos(a))))
 outline.extend([(.172,-2.224),(-.021,-2.224)])
 g=e.sub(u,.044,-pi/2)
 g.use(1,'Scalloped consoles')
 poly(g,white,0,0,.304,[(p,y+h) for p,h in reversed(outline)])
 g.use(2,'Console returns')
 for j in range(1,10):
  p=outline[j+2];q=outline[j+3]
  rake(g,paint,p[0],y+p[1],0,q[0],y+q[1],.143,.395)
 e.box(white,u,y-.041,reach-.053,.446,.164,.514)
 e.box(white,u,y-2.143,.172,.433,.117,.344)

def balcony(e,x,length,y,depth,pier=True):
 e.use(0,'Cantilevered galleries')
 e.box(dressed,x,y-.229,depth*.5-.02,length,.462,depth+.07)
 e.use(1,'Drip moulds')
 for z,t,b in [(.066,.107,.079),(-.113,.109,.052),(-.409,.081,.101)]:
  e.box(white,x,y+z,depth+b,length+.132,t,.182)
 if pier:bracket(e,x,y-.457,depth-.31)
def courses(e,width,main=False,porch=False,tall=True):
 e.use(0,'Limestone friezes')
 sill(e,0,.16,9.621,width,white,.698)
 e.use(1,'Cornice soffits')
 e.box(paint,0,9.213,.129,width,.639,.369)
 e.box(white,0,8.805,.158,width,.183,.398)
 n=round(width/.871)
 for j in range(n):
  x=width*((j+.5)/n-.5)
  e.use(2,'Lower dentils').box(white,x,9.374,.384,.276,.136,.466)
  e.box(dressed,x,9.059,.308,.141,.369,.042)
  e.box(dressed,x+.193,9.059,.308,.053,.369,.044)
 e.use(1,'Plinth')
 e.box(under,0,.107,.067,width,.227,.349)
 if tall:
  d=.33 if main else 2.397
  e.use(0,'Gallery eaves')
  e.box(white,0,27.335,d-.262,width+.099,.803,.639)
  e.box(white,0,27.794,d-.203,width+.288,.167,.902)
  e.use(2,'Dentil cap')
  for j in range(round(width/.378)):
   x=width*((j+.5)/round(width/.378)-.5)
   e.box(under,x,27.525,d+.12,.153,.144,.181)
def strip(e,width,tint,n,level,y,H,*,rich=True,blind=False,apron=0):
 gap=width/n;w=min(gap*.883,1.407 if n==2 else 1.285)
 for i in range(n):
  u=(i-(n-1)*.5)*gap
  pane(e,u,0,y+apron,w,H-apron,tint,level,rich=rich,blind=blind)
  if i<n-1:e.use(0,'Window mullions').box(paint,u+.5*gap,y+.5*H,-.084,gap-w,H,.357)
  if apron:
   e.use(1,'Panelled masonry below the central sills')
   e.box(dressed,u,y+.5*apron-.219,.027,w+.018,apron+.443,.205)
   e.box(paint,u,y+.5*apron-.193,.125,w-.178,apron+.147,.081)
   e.box(chalk,u,y+apron-.043,.072,w+.102,.106,.289)
 if apron:return
 if 2<=level<=5:
  e.use(1,'Perforated masonry').box(ash,0,y-.224,-.014,width,.343,.092)
  e.box(white,0,y-.036,.068,width,.091,.153)
  if rich:
   e.use(2,'Ventilation slots')
   for j in range(round(width/.162)):
    x=width*((j+.5)/round(width/.162)-.5)
    e.box(paint,x,y-.186,.057,.091,.267,.092)
 else:e.use(1,'Lower window sills').box(chalk,0,y-.081,.02,width,.137,.26)


def bay(e,width,hue,mid=False,skinny=False,porch=False,wing=0,ledge=False,side=False):
 left=abs(width)*.5
 rich=True
 for k,(y,H) in enumerate(rows):
  cat=3 if k in [0,1,5] or mid or k==4 and ledge else 2
  if mid and k==0 or side and k==0:continue
  if porch and k==0 and not skinny:cat=2
  if skinny:cat=1
  b=2.061 if not porch and (k==5 or k==4 and ledge) else 0
  tint=hues[hue]
  # Back of the masonry recess. A modelled wall at the returns means
  # there is no sliver of sky when looking nearly parallel to a window.
  g=e.sub(0,b)
  inn=width-(.728 if not skinny else .579)
  if b:
   g.use(0,'Gallery wall').box(white,0,y+1.083,-.435,width,4.097,.372)
   g.box(white,0,y-.166,-.093,width,.445,.259)
   if k==4:g.box(white,0,y+H+.345,-.103,width,.725,.273)
  strip(g,inn,tint,cat,k,y,H,apron=.436 if porch and 2<=k<=4 else 0)
  if k<=1 and not mid:
   pier(e,-left,.069,y-.884,H+.914,.638,.306,dressed,paint,6,False)
  if k==5 and not porch:
   bracket(e,-left,22.541,1.92)
  g.use(1,'Pilaster bands')
  if k>1:g.box(paint,-left,y+.892,.014,.701,4.131,.211)
  if k==5:
   g.box(chalk,-left,y+3.041,.106,.782,.144,.239)
   g.box(white,-left,y+2.886,.111,.726,.109,.218)
  if k==2:
   g.box(dressed,-left,y-.584,.094,.837,.688,.327)
  if 1<k<5:
   g.use(1,'Panel fields')
   g.box(dressed,0,y-.711,.001,inn,.311,.127)
   g.box(white,0,y-.516,.078,inn,.114,.202)
 if ledge:
  balcony(e,0,width,18.759,2.222,False)
  bracket(e,-left,18.289,1.929)
  e.use(0,'Balcony cheeks')
  for s in [-1,1]:
   e.box(white,left*s,20.719,1.037,.157,4.248,2.138)

def portico():
 e,width=frame(3,4)
 # Frame is 27.68 m across. The deep, banded drums of the first two
 # storeys line up with the edges of the five central bays.
 pitch=(width-4.003)/5
 for s in [-1,1]:
  bay(e.sub(s*(width*.5-1.0),0),1.997,2,skinny=True,porch=True)
 for j in range(-2,3):
  g=e.sub(j*pitch,0)
  bay(g,pitch,abs(j),mid=not j,porch=True)
  g.use(1,'Panelled piers')
  for x in [-.5,.5]:g.box(dressed,pitch*x,16.057,.062,.834,12.536,.204)
  g.box(white,pitch*.5,22.555,.118,.924,.236,.263)
  g.box(white,pitch*.5,10.036,.143,.946,.328,.292)
 for x in [-5,-3,-1,1,3,5]:
  u=x*pitch/2
  radius=.466 if abs(x)>1 else .549
  e.use(0,'Banded Doric portico')
  e.lathe(dressed,u,.356,[(.029,radius+.11),(.381,radius+.121),(.48,radius+.035),(.57,radius),(8.32,radius*.91),(8.393,radius+.061),(8.657,radius+.077)],14)
  e.use(2,'Stone drums')
  for j in range(12):
   z=.602+j*.648;r=radius*(1-j*.006)+.046
   e.lathe(white,u,.356,[(z,r-.022),(z+.035,r),(z+.597,r),(z+.624,r-.016)],14)
  for y,w,h in [(8.535,1.166,.236),(8.723,1.285,.153),(.251,1.199,.169)]:
   e.box(chalk,u,y,.35,w,h,w,.033)
 courses(e,width,True)
 e.use(0,'Balcony over entrance')
 e.box(dressed,0,9.11,.565,width,.588,1.22)
 e.box(paint,0,9.618,.699,width+.211,.249,1.385)
 e.use(2,'Portico stone consoles')
 for j in range(31):e.box(white,(j-15)*.91,9.41,1.149,.284,.18,.442)
 e.box(white,0,22.873,.046,width,.298,.741)
 pediment(e,0,.705,10.037,8.444,1.15,1.75,chalk,dressed,False)
 e.use(2,'Recessed entrance and inscription')
 for s in [-1,1]:
  e.box(under,1.788*s,2.338,-1.914,.41,4.377,4.052,.077)
  e.box(dressed,2.137*s,2.418,.037,.862,4.728,.482)
  e.box(ash,2.135*s,1.951,.292,.632,1.811,.083)
  e.box(white,2.135*s,1.951,.344,.592,1.779,.088)
  for j,word in enumerate(['OLD HILL','STREET','POLICE','STATION'] if s<0 else ['140','HILL','STREET']):
   e.label(iron,word,2.135*s,2.366-j*.164,.399,.48,.109,.019,.9)
 e.box(white,0,4.552,-1.851,3.62,.301,4.226)
 e.box(glass,0,2.159,-3.622,3.5,4.32,.15)
 for i in [-1.602,0,1.602]: e.box(steel,i,2.238,-3.528,.091,4.447,.051)
 for i in [1,2,3]:
  e.box('f3cd864',0,4.384,-i,1.151,.071,.168)
 e.use(1,'Roof parapet')
 e.box(white,0,27.986,-.538,width+.16,1.011,1.47)
 e.box(white,0,28.568,-.449,width+.561,.186,1.739)
 e.use(1,'Flagstaff').rod(metal,(0,-1.818,27.84),(0,-1.818,33.082),.075,7,.035)
 # Draped cloth at the mast rather than a hovering rectangle.
 for j in range(8):
  def pt(t,k):
   a=j+t
   return (-.045-.026*a-.044*k,-1.836-.064*sin(a*.8+k),32.973-a*.175-.337*k)
  e.face('c537423',[pt(0,0),pt(0,1),pt(1,1),pt(1,0)])
  e.face(white,[pt(0,1),pt(0,2),pt(1,2),pt(1,1)])
 e.use(1,'Flagstaff')
 e.rod(white,(0,-1.818,27.84),(0,-1.818,33.082),.054,7,.027)
 e.use(0,'Entrance court')
 e.box('948c7e',0,.055,2.788,28.531,.093,5.781)
 e.box('817971',0,.054,5.026,2.592,.121,10.981)
 # Forecourt planting in long narrow beds. The snapped ends follow
 # the slant of the roadway, leaving a gap for people to reach the path.
 for sign in [-1,1]:
  for i in range(3):
   width=10.665-i*.35
   e.use(1,'Planted edge').box('8c887c',sign*(2+width*.5),.166,2.006+i*1.52,width+.072,.16,1.163)
   e.use(1,'Clipped privet').box(['425426','56652a','6e772c'][i],sign*(2+width*.5), .513-.031*i,2.006+i*1.52,width,.674-.099*i,1.128)
   e.use(3,'Leaf clusters')
   for j in range(47):
    x=sign*(2+(j+.5)*width/47)
    for s in range(4):
     e.box(random.choice(['56632a','607134','596c2c','84913e']),x,.809-.079*i+random.uniform(-.025,.032),1.563+i*1.52+s*.289,.276,.147,.339,.034)
 e.use(2,'Vertical bronze installation')
 for j in range(26):
  a=j*tau/26
  y=3.212+.427*cos(a*4)+.235*cos(a*7)
  g=e.sub(7.201+1.69*cos(a),3.256+1.131*sin(a),a)
  g.use(2,'Vertical bronze installation')
  g.box('75472a2',0,1.415,.0,.178,1.973,.117)
  g.box('90664b2',0,y-.634,0,.196,1.67,.191)

def canopy(e,width,at,opening):
 # Finely framed steel/glass walkway with suspended stays and a small
 # covered kerb entrance at the middle of Hill Street.
 e.use(1,'Walkway canopy')
 e.box('a7c4c31',0,4.628,1.472,width,.055,2.966)
 for b in [.128,1.674,2.713]:
  e.box(metal,0,4.436,b,width,.076,.083)
 for i in range(round(width/2.58)+1):
  u=width*(i/round(width/2.58)-.5)
  e.use(2,'Steel stays')
  e.rod(metal,(u,.014,4.234),(u,2.966,4.535),.062)
  e.rod(metal,(u,.015,4.51),(u,2.966,4.548),.042)
  if i%2==0:
   e.rod(steel,(u,.028,7.841),(u,2.734,4.565),.022)
   e.rod(metal,(u,.021,7.841),(u,.277,7.634),.053)
  e.box(steel,u,4.669,1.473,.021,.016,2.949)
  for t in [.816,2.476]:
   e.box(metal,u,4.63,t,.065,.125,.068)
 e.use(2,'Pedestrian flags')
 for i in range(round(width/.779)):
  u=width*((i+.5)/round(width/.779)-.5)
  for j in range(6):
   e.box(random.choice(['8e8b81','85877f','93928d','a5a29d']),u,.072,.459+.576*j,width/round(width/.779)-.02,.083,.561)
 if opening:
  e.use(2,'Side doorway')
  e.box(recess,at,2.228,-.074,3.337,4.198,.129)
  for s in [-1,1]:
   e.box(paint,at+1.814*s,2.224,.087,.479,4.181,.364)
   for j,label in enumerate((['MINISTRY OF','DIGITAL DEVELOPMENT','AND INFORMATION'] if s>0 else ['MINISTRY OF','CULTURE, COMMUNITY','AND YOUTH'])):
    e.label(coal,label,at+2.321*s,2.447-.174*j,.197,.858,.12,.018,.786)
   e.lathe('7f4f35',at+1.552*s,.517,[(.097,.226),(.662,.361),(.714,.381),(.759,.326)],9)
   for i in range(15):
    a=i*tau/15
    e.rod('455d2b',(at+1.552*s,.526,.729),(at+1.552*s+.43*sin(a),.526+.43*cos(a),1.448+.256*sin(5*a)),.076,4,.024)


def mass(e,width,portal=False,top=27.35):
 e.use(0,'Loadbearing external walls')
 # Keep the return behind the hinge plane. At the portico pull the
 # back wall through the lower two storeys only up to the entrance.
 if portal:
  for side in [-1,1]:e.box(dressed,side*(width+3.65)/4,2.101,-.619,(width-3.65)*.5,4.732,.713)
  e.box(dressed,0,(top+4.459)/2,-.613,width,top-4.459,.706)
 else:
  e.box(dressed,0,top/2-.103,-.629,width+.216,top+.245,.765)
 e.box(chalk,0,27.029,-.382,width,.31,1.103)
 for s in [-1,1]:
  e.box(dressed,s*(width*.5-.093),13.429,-.434,.196,27.38,1.046)
def sides():
 for i,j in [(3,4),(0,1),(6,7),(1,2),(5,6)]:
  e,w=frame(i,j)
  mass(e,w,i==3)
  if i==3:portico();continue
  if i in [1,5]:
   # Short green return on either side of the yellow centre.
   for k,off in enumerate([-.394,0,.394]):
    length=(.211 if k!=1 else .578)*w
    bay(e.sub(w*off,0),length,3,skinny=not k%2)
  else:
   # Rainbow sequence repeats at the two raised groups on each
   # long side, as seen looking up from under the sheltered walkway.
   series=[6,7,8,7,6,5,4,3,2,1,0,1,2] if i==6 else [1,2,3,4,5,6,7,8,7,6,5,5]
   n=len(series);pitch=w/n
   door=(6 if i==6 else 5)
   for k,hue in enumerate(series):
    u=(k+.5-n/2)*pitch
    shadow=door==k
    g=e.sub(u,0)
    bay(g,pitch,hue,ledge=k in [2,3,n-4,n-3],side=shadow)
    if shadow and i==0:
     g.use(1,'Blue side door')
     g.box(hues[6],0,1.616,-.088,1.777,3.232,.266)
     g.box(under,0,3.479,-.068,2.07,.434,.261)
     for m in [-1,1]:g.box(white,m*.947,1.668,-.067,.165,3.338,.377)
   canopy(e,w,(door+.5-n/2)*pitch,i==6)
  balcony(e,0,w,23.079,2.229,False)
  courses(e,w)
 # Staircase enclosure patches on the short shoulders of the main block.
 for i in [2,4]:
  e,w=frame(i,i+1);mass(e,w)
def back():
 # The courtyard-facing fenestration is allocated proportionately to the
 # exposed length of each wall. No archival rear elevation was available.
 work=[]
 for i in range(7,17):
  e,w=frame(i,(i+1)%17)
  mass(e,w)
  if w<7:continue
  e.use(0,'Rear string course')
  e.box(white,0,9.448,.228,w,.626,.693)
  e.box(white,0,23.106,.063,w,.267,.426)
  e.box(under,0,27.228,.016,w,.321,.506)
  for k,(y,H) in enumerate(rows):
    work.append((e,w,i,k,y,H))
 goal=927-windows
 span=sum(v[1] for v in work)
 x=0;a=0
 for e,w,i,k,y,H in work:
   x+=w
   n=round(x*goal/span)-a;a+=n
   if n<=0:continue
   for j in range(n):
    m=(j+.5)*w/n-w/2
    shade=hues[(j//3+i)%9]
    pane(e,m,0,y+.156,1.214,H-.36,shade,k,rich=False)
   e.use(1,'Rear sills')
   e.box(dressed,0,y+.024,.029,w,.151,.272)
def crown():
 # The irregular concrete perimeter follows the OSM cutbacks, including
 # the shorter River Valley return. Recess the barrel skylight in the court.
 h.slab('97978e',26.478,26.731,name='Upper deck')
 # Close the parapet and balcony returns at each change of direction.
 for i,j in [(0,1),(1,2),(5,6),(6,7)]:
  edge,length=frame(i,j)
  edge.use(0,'Balcony returns')
  edge.box('b8b6ac',0,26.904,.958,length+.274,.483,2.206)
  for side in [-1,1]:
   edge.box(dressed,side*(length/2),25.106,1.002,.242,4.49,2.376)
  edge.box(paint,0,23.288,.922,length+.142,.348,2.234)
 for i in [1,6]:
  a,w=frame(i-1,i)
  b,_=frame(i,i+1)
  for y,t,r,c in [(22.565,.59,2.29,dressed),(23.031,4.08,1.951,white),(26.802,1.08,2.417,paint)]:
   pts=[a.p(w*.5,.005,0),a.p(w*.5,r,0),b.p(0,r,0)]
   # b's origin is the midpoint of the following edge.
   b0=h.frame(i,i+1)
   pts[2]=b0.p(0,r,0)
   tip=((pts[1][0]+pts[2][0]-2*pts[0][0])*.6+pts[0][0],(pts[1][1]+pts[2][1]-2*pts[0][1])*.6+pts[0][1])
   h.slab(c,y,y+t,pts=[pts[0][:2],pts[1][:2],tip,pts[2][:2]],name='Mitered gallery corners')
 h.slab('88877e',-.912,.026,name='Footing')
 for i,j in [(0,1),(6,7),(3,4),(7,8)]:
  e,w=frame(i,j)
  e.use(0,'Flat roof and copings')
  e.box('a8a796',0,26.843,-5.34,w-2.3,.314,10.315)
  e.box(under,0,27.031,-10.51,w-2.12,.489,.228)
  e.box(dressed,0,27.327,-10.504,w-2.071,.131,.272)
  for j in range(int(w/9)):
   u=4.514+j*9-w*.5
   e.use(1,'Air handling')
   e.box('a3a49c',u,27.55,-7.819,4.901,1.157,2.475)
   for s in [-1,1]:
    e.lathe('575e5e',u+s,-7.814,[(28.137,.916),(28.26,.917)],12)
    e.lathe('6c7572',u+s,-7.814,[(28.251,.736),(28.339,.72)],12)
    e.use(2,'Roof extractors')
    for m in range(10):e.box('898c88',u+s,28.36,-8.424+.136*m,.966,.038,.056)
 # Lightweight lantern and grid above the enclosed former parade ground.
 e=f.sub(7.15,6.351,-.7418)
 e.use(0,'Rooflight over inner court')
 e.box('7297961',0,27.15,-.794,15.06,.939,22.58)
 for i in range(9):
  b=(i-4)*2.78-.794
  e.use(1,'Atrium lattice')
  e.box(white,0,27.733,b,15.061,.193,.151)
 for i in range(10):
  e.box(steel,(i-4.5)*1.668,27.656,-.794,.097,.114,22.514)
sides()
print('Street-facing apertures',windows,flush=True)
back()
assert windows==927,windows
crown()
h.group['Windows • total']=windows
h.group['Source']='MDDI • 2026; rear distribution and roof inferred'
save(h,'hill',[
 ('front',f.p(1.06,82.422,3.58),f.p(1.18,36,13.822),24.8),
 ('hill',f.p(70,29,2.861),f.p(44,14,14.334),18.7),
 ('pavement',f.p(-49,20,1.941),f.p(-41,13,6.536),20.3),
 ('aerial',f.p(99,135,83),f.p(0,-5,11.517),38)])
