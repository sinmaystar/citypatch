"""The stone square, letter bed, frangipani walk and café terraces.
The architecture and detail bands are common to Blender and the game.
Only the library of instanced trees is placed by each renderer separately.
"""
from lancet import *
import random
sys.path.insert(0,str(HOME.parents[3]/'art/sg-flora'))
from trees import Grove

def forecourt(e):
 # The dark joints remain visible in full sun. Avoid putting a disjoint
 # paving mesh on a separate LOD, where surfaces would swap underfoot.
 P=random.Random(202107)
 e.use(0,'Granite square • mixed courses')
 w=47.972/60;d=27.711/37
 for j in range(37):
    i=0
    while i<60:
       n=2 if i<59 and P.random()<.225 else 1
       c=P.choice(['7d7c7e','838285','89888a','818083','808084','858486','777678','848384','727274','818083','858485','807e7e','838284','6a696b'])
       if P.random()<.043:c=P.choice(['616064','565659','66666b','5b5a5e'])
       u=.557+w*(i+.5*n-30);b=42.485+(j-18)*d
       r=.5*n*w-.006;k=.5*d-.006
       e.face(c,[(u-r,b+k,.124),(u+r,b+k,.124),(u+r,b-k,.124),(u-r,b-k,.124)])
       i+=n
 # Cast iron inspection covers, two floor drains, slot dividers and lugs.
 e.use(2,'Courtyard drain covers')
 for x,b in [(-5.398,37.247),(4.166,37.247),(8.14,46.96),(-12.556,44.791),(20.97,37.26)]:
    e.box('605f60',x,.132,b,.427,.018,.411)
    e.box('25272b',x,.147,b,.384,.015,.371)
    for i in range(8):
       e.box('6868662',x+(i-3.5)*.047,.158,b,.025,.016,.38)
    for i in [-1,0,1]:e.box('5556522',x,.157,b+i*.147,.383,.019,.022)
 for x,b in [(-10.05,34.723),(-19.873,47.03)]:
    e.lathe('4d4e51',x,b,[(.122,.483),(.14,.483),(.147,.431)],32)
    for i in range(10):
       r=.397*sqrt(1-((i-4.5)*.19)**2)
       e.box('6162652',x,.155,b+(i-4.5)*.073,2*r,.015,.021)
 # Raised letters and the white posts under the glazed link to the portico.
 e.use(1,'CHIJMES • stand-off lettering')
 x=-15.496;b=37.232
 e.box('56595b2',x,.184,b,4.362,.126,.361)
 e.label('c098512','CHIJMES',x,.64,b+.034,4.114,.834,.124,1.051)
 e.use(1,'Garden beds at the carriage entrance')
 for x,b,w,d in [(-15.496,35.601,6.83,3.157),(21.7,35.242,4.21,4.121)]:
    e.box('88898b8',x,.201,b,w,.164,d,.526)
    e.box('463f3517',x,.274,b,w-.173,.067,d-.173,.527)
 g=e.sub(-15.359,32.224)
 for i in [-1,1]:
    for j in [-1,1]:
       g.use(1,'Steel portico')
       g.box('d5d4d15',i*2.655,2.06,j*3.562,.203,3.932,.193)
       g.box('eeeeea5',i*2.655,.436,j*3.562,.319,.621,.319)
    g.box('9d9d992',i*2.755,4.042,0,.111,.336,7.293)
 for i in range(13):
    g.box('b5b6b12',0,4.021,(i-6)*.599,5.531,.17,.062)
 g.use(1,'Porte-cochère glass')
 g.box('7485811',0,4.109,0,5.528,.041,7.358)
def iron(e,x,a,b):
 ink='2b2b2c2'
 e.use(1,'Garden railing')
 e.rod(ink,(x,a,1.179),(x,b,1.179),.028,7)
 for t in (a,b):
    e.rod(ink,(x,t,1.179),(x,t,.932),.024,7)
 n=round((b-a)/1.56)
 for i in range(n+1):
    v=a+(b-a)*i/n
    for d in [-1,1]:
       k=v+.067*d
       e.rod(ink,(x,k,.127),(x,k,1.174),.017,5)
       e.rod(ink,(x,k,.851),(x,v,1.032),.012,4)
    e.box(ink,x,1.089,v,.049,.045,.185)
    e.box(ink,x,.164,v,.115,.096,.219)
    e.use(2,'Forged iron eyes')
    for j in range(10):
       def rim(k):return x,v+.059*cos(tau*k/10),1.018+.059*sin(tau*k/10)
       e.rod(ink,rim(j),rim(j+1),.011,4)
    e.use(1,'Garden railing')
def parterre(e):
 for s in [-1,1]:
    iron(e,13.113*s,-1.667,23.147)
    # Round vents with pierced grilles in a tall ring of precast stone.
    x=11.29*s
    for b in [3.661,16.143]:
       e.use(1,'Ventilator rims')
       e.lathe('aaa8a08',x,b,[(.559,.652),(.755,.672),(1.099,.679),(1.133,.65)],23)
       e.lathe('2226282',x,b,[(1.129,.548),(1.146,.542)],24)
       e.use(2,'Garden gratings')
       for i in range(-6,7):
          w=.539*sqrt(1-(i/6.56)**2)
          e.box('373b3d2',x,1.161,b+.083*i,2*w,.026,.021)
          e.box('373b3d2',x+.083*i,1.155,b,.021,.025,2*w)
 # Glazed terracotta crossing, with a darker border.
 e.use(1,'Fired-clay garden walk')
 e.box('5351538',15.201,.096,10.926,4.124,.088,26.713)
 for j in range(40):
    for i in range(5):
       e.box(['9e6654','a36959','9b5e4c','a56954','9f6351'][(i+j*7+j*j)%5],13.921+i*.641,.144,-1.463+j*.641,.629,.028,.628)

def cafe(e):
 f=e.sub(22.792,10.814)
 f.use(0,'Café terrace')
 f.box('634c393',0,.069,0,9.16,.182,25.534)
 for i in range(52):
    f.use(2,'Teak strips')
    f.box('392e2b3',-4.546+i*.176,.164,0,.011,.014,25.531)
 for j in range(6):
    b=(j-2.5)*4.203
    q=f.sub(.462,b,-pi/2)
    q.use(1,'Fluted awning')
    for a in [-1,1]:
       q.rod('5853542',(a*2.046,3.14,.159),(a*2.046,3.14,3.583),.066)
    for t in range(12):
       k=-2.113+t*.352
       # Understructure and valance follow the same scalloped section.
       for m in range(5):
          def P(i,w):return k+i*.0704,w,4.585-.257*w-.118*sin(pi*i/5)
          c=['535052','6b6564','72706e','706968','595452'][m]
          q.face(c,[P(m,-3.59),P(m+1,-3.59),P(m+1,3.584),P(m,3.584)])
    q.rod('5c51492',(2.101,-3.11,5.163),(2.101,3.559,3.411),.051,6)
    q.rod('4344472',(2.081,2.742,.158),(2.081,2.742,3.864),.074,7)
    q.rod('3437382',(2.081,2.742,3.677),(-2.08,2.742,3.677),.076)
    for t in range(4):
       x=(t-1.5)*1.037
       q.rod('4643402',(x,2.742,3.651),(x,2.742,3.224),.017)
       q.lathe('f6e7bf4',x,2.742,[(3.01,.071),(3.134,.163),(3.211,.091)],8)
       q.lathe('5b564d2',x,2.742,[(3.18,.186),(3.313,.06)],9)
 for row in [0,1]:
    for i in range(8):
       b=-10.905+i*3.025
       q=f.sub(row*3.615-2.136,b,.077*cos(i*3.886+row))
       q.use(1,'Terrace tables')
       q.box('2b27263',0,1.011,0,1.083,.057,.816,.033)
       q.rod('2f302f2',(0,0,.177),(0,0,1.009),.062,7)
       q.box('3d3b392',0,.192,0,.527,.043,.48)
       q.use(2,'Place settings')
       q.lathe('eaddd05',0,0,[(1.045,.066),(1.158,.054),(1.193,.044)],8)
       for s in [-1,1]:
          u=s*.339
          q.lathe('ded8c85',u,0,[(1.043,.093),(1.076,.13),(1.081,.121),(1.056,.106)],10)
          q.box('ad9f8d3',u,1.06,-.204,.104,.03,.191)
          a=q.sub(.094*sin(i+s*.71),.736*s,(pi if s<0 else 0)+.167*sin(i*6.74+s))
          a.use(2,'Steel café chairs')
          a.box('4d504c3',0,.638,0,.464,.063,.451)
          for side in [-1,1]:
             for leg in [-1,1]:
                a.rod('3536382',(side*.214,leg*.233,.159),(side*.21,leg*.191,.643),.023,5)
             a.rod('4343402',(side*.212,.187,.631),(side*.214,.279,1.151),.021,5)
          a.box('4547483',0,1.037,.26,.461,.216,.04)
 # Two shaded air coolers sit on the deck, with intake holes on one face.
 for b in [6.817,16.194]:
    x=18.827
    e.use(1,'Evaporative coolers')
    e.box('b2b4b45',x,1.009,b,.842,1.676,.972,.122)
    e.box('3537372',x-.414,1.517,b,.061,.482,.713)
    e.box('7777752',x,1.102,b+.477,.681,1.216,.035)
    e.box('acaeaf2',x,1.1,b+.474,.65,1.175,.057)
    e.box('3e41412',x,1.45,b+.509,.621,.34,.021)
    for k in range(6):e.box('b4b5b32',x,1.289+k*.06,b+.529,.643,.024,.025)
    e.box('5a5b572',x+.246,1.189,b+.52,.042,.117,.031)
    e.lathe('7677772',x,b,[(1.832,.337),(1.863,.359)],22)
    e.lathe('373834',x,b,[(1.86,.308),(1.875,.306)],21)
    for i in range(8):
       e.use(2,'Cooler louvres')
       e.box('acaca92',x-.443,1.298+i*.057,b,.043,.028,.713)
def landscape(f):
 forecourt(f)
 parterre(f)
 cafe(f)
 if '--bare' in sys.argv:return
 # The renderer uses the same tropical species as the live court.
 plants=Grove(kinds=(0,1,2,4,5,7,16,22,23,24),link=False)
 garden=bpy.data.collections.new('CHIJMES • courtyard planting')
 bpy.context.scene.collection.children.link(garden)
 def add(k,u,b,z,r,h=None):
    x,y,w=f.p(u,b,z)
    plants.plant(k,x,w,-y,(u*.971+b*4.412)%tau,r,h,garden)
 for s in [-1,1]:
    for i in range(4):
       add(1,12.37*s,.663+6.875*i,.556,.208+.022*sin(2.47*i),.291+.039*cos(i*2.5))
    for i in range(42):
       b=-1.226+i*.594
       add(5,11.476*s+.409*sin(i*13.104),b,.589,.64,.316)
       for j in [-1,1]:
          if i%2==0:add(23 if i%3 else 4,11.58*s+j*1.056,b,.576,.629,.54)
 for u,b,k,r in [(25.9,-44.708,1,.767),(24.63,-22.777,2,.754),(-18.024,-24.246,1,.778),(7.707,-50.437,1,.881),(-20.21,-41.25,1,.988),(-9.633,-49.181,2,.88),(-28.29,-11.643,1,.827)]:
    add(k,u,b,.16,r)
 for u,b,k,r,h in [(-17.56,35.53,16,.237,.398),(-13.345,35.43,16,.183,.369),(21.671,35.061,0,.274,.412)]:
    add(k,u,b,.289,r,h)
 for x,b,n in [(-15.496,35.601,8),(21.7,35.242,5)]:
    for i in range(n):
       for j in [-1,0,1]:
          u=x+.747*(i+.5-n/2)
          add(5,u,b+j*.877,.302,.574,.456+.036*sin(14.23*i))
          add(23,u,b+1.209*j,.302,.618,.611)
 for i in range(7):add(22,25.935,32.65+i*1.7,.142,.455,.373)
