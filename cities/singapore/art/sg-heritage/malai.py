"""A garland shop on the north side of Campbell Lane. The 12.1 m parcel
follows OSM. Street goods and shop identity are an original interpretation
of the flower sellers in the heritage trail. For real flower heads and the
live bench, see cities/singapore/places/heritage/malai*.js. Their stems line up with the wood rack.
"""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from baoli import *
from kerbau_roof import roofTiles
from kerbau_joinery import leaf
clear()
h=House('Malai')
x=-3320.5625;z=-3387.125
a=-.577
x+=-31.429*cos(a)+.034*sin(a);z+=31.429*sin(a)+.034*cos(a)
h.data={'ground':10/3};h.x=round(x);h.z=round(z)
a-=.0385
f=Edge(h,(x-h.x,h.z-z),(x-h.x+cos(a),h.z-z+sin(a)))
white='e2dfd05'
yellow='dcb3695'
sun='f3cd744'
green='3b70525'
jade='20483b5'
red='a541345'
warm='e5b5804'
blackened='2927282'
navy='2637415'
clay='9655317'
char='3b2a203'
tile='bb794e7'
leafGreen='4f723919'
def building():
    f.use(0,'The flower shop')
    f.box('aa88728',0,1.806,-6.664,12.082,4.263,10.865)
    f.box('cabc998',0,.044,-.511,12.076,.278,3.161)
    f.box('8e67503',0,3.705,-.818,12.126,.423,1.471)
    for i in range(14):f.box('a8805f3',i*.871-5.62,3.43,-.636,.142,.19,1.906)
    f.box(white,0,3.866,-5.944,12.161,.315,12.211)
    f.box(yellow,0,5.807,-6.088,12.093,3.728,11.995)
    for j in [-1,1]:
        f.box('a082675',j*5.923,1.841,-.664,.257,3.884,1.544)
        f.box(white,j*5.821,1.912,-.129,.428,3.818,.486)
        for y in [.351,3.62]:f.box(white,j*5.818,y,-.125,.563,.443,.562)
    # Closely spaced three-leaf upper shutters and recessed vents.
    for i in range(5):
        u=(i-2)*2.267
        for j in [-1,1]:
            f.use(1,'Stucco pilasters')
            f.box(white,u+j*1.128,5.693,.016,.278,3.587,.403)
            f.box(cream,u+j*1.128,6.941,.066,.378,.244,.481)
            f.box(white,u+j*1.128,4.509,.065,.365,.454,.479)
        f.use(1,'Quartet vents')
        f.box(jade,u,5.71,.001,1.879,2.364,.175)
        f.box(white,u,6.707,.141,1.815,.349,.199)
        for k in range(13):
            x=u+(k-6)*.133
            f.box(jade,x,6.695,.248,.081,.237,.025)
            f.box(cream,x,6.71,.265,.027,.249,.029)
        for j in [-1,1]:leaf(f,u+j*.861,.184,4.51,.858,2.016,j,0 if i%3 else 6,0 if i!=0 else 12)
        f.use(1,'Window sill').box('e5d6b65',u,4.474,.153,1.966,.157,.366,.023)
        for j in range(10):
            f.use(2,'Cornice modillions').box(white,u+(j-4.5)*.214,7.047,.273,.158,.239,.307)
    f.use(0,'Roof trim')
    f.box(white,0,7.222,.162,12.146,.251,.783)
    f.box('e3bf865',0,7.417,.375,12.188,.189,.506)
    roofTiles(f,0,-5.911,7.453,12.318,13.531,1.975,.083,.693,'ae58357')
    f.use(0,'Timber shelving')
    f.box('4737273',0,1.594,-1.122,11.218,2.798,.42)
    for i in range(16):
        u=(i-7.5)*.687
        f.box('8556333',u,1.627,-.834,.055,2.891,.551)
    for j in range(4):
        f.box('a473423',0,.57+j*.623,-.667,10.877,.049,.681)
    for u in [-5.456,-.032,5.476]:
        f.use(1,'Shop piers')
        f.box('77736a8',u,1.891,.107,.231,3.629,.309)
    f.box(navy,0,3.576,.272,10.89,.876,.492)
    f.box(gold,0,3.949,.532,10.876,.024,.014)
    f.box(gold,0,3.188,.532,10.876,.024,.014)
    f.use(2,'Enamel shop letters')
    f.label('f2d1994','MALAR',-3.021,3.566,.535,3.322,.501,.069,1.363,serif())
    f.label('d6c09e5','F L O W E R S   &   G A R L A N D S',2.49,3.613,.55,4.671,.207,.045,1.168)
    f.label('cf95635','C A M P B E L L      L A N E',2.456,3.338,.555,2.592,.082,.049,1.334)
    for j in [-1,1]:
        x=2.763*j
        f.use(2,'Rolled shutters')
        f.rod(iron,(x-2.622,.453,3.061),(x+2.622,.453,3.061),.097,9)
        for i in range(4):
            f.box(iron,x,2.957+i*.065,.343,5.248,.062,.064,.019)
        f.box(iron,x,2.814,1.171,4.313,.071,.099)
        f.box(light,x,2.775,1.171,4.14,.044,.072)

def canopy():
    # A sloped awning, fabric seams, scalloped valance and tension rods.
    for j in range(2):
        u=(j-.5)*5.956
        f.use(1,'Carriage')
        f.rod(steel,(u-2.903,.309,3.033),(u+2.913,.309,3.033),.066,8)
        f.rod(zinc,(u-2.922,3.249,2.518),(u+2.921,3.249,2.517),.051,8)
        for k in [-1,1]:
            X=u+2.763*k
            for i in [2.429,3.009]:
                f.rod(silver,(X,.217,i),(X,3.226,2.514),.036,8)
            f.box(steel,X,2.41,.206,.075,.296,.271)
        for i in range(31):
            x=u+(i-15)*.191
            c=[jade,'366e5b3','316a593','2d624b3','3469553','ede4c55','ca982b5'][(i+2)%7]
            f.use(1,'Sewn awning')
            def cloth(a,b):
                return (x+a,.249+3.047*b,3.127-.539*b-.063*sin(b*pi)-.022*cos(a*32))
            f.use(1,'Cloth weave')
            for k in range(6):
                for q in [-1,0]:
                    P=[cloth(q*.096,k/6),cloth((q+1)*.096,k/6),cloth((q+1)*.096,(k+1)/6),cloth(q*.096,(k+1)/6)]
                    f.face(c,P)
                    f.face(c,[(x,b,y-.013) for x,b,y in reversed(P)])
            f.use(1,'Sewn awning')
            poly(f,c,x,3.291,.023,[(-.095,2.587),(-.095,2.387),(-.047,2.351),(.041,2.349),(.095,2.384),(.095,2.587)])
    for j in [-1,1]:
        x=5.521*j
        for b in [.611,1.61]:
            f.use(1,'Garland dowels')
            f.rod(bronze,(x-.4,b,2.412),(x+.384,b,2.412),.041,8)
            f.rod(iron,(x,b,2.41),(x,.412,2.928),.011,6)
    for l,r,b in [(-5.323,-2.385,2.091),(.174,5.341,2.108),(-3.418,.067,.832)]:
        f.use(1,'Garland dowels')
        for u in [l,r]:f.rod(iron,(u,b,2.326),(u,b,2.859),.015,6)
        f.rod('9c77452',(l,b,2.341),(r,b,2.343),.031,10)
        for i in range(round((r-l)/.266)+1):
            u=l+i*.266
            f.use(3,'Garland hooks')
            f.rod('b7905e2',(u,b,2.388),(u,b,2.227),.007,6)
            f.rod('b7905e2',(u,b,2.237),(u+.042,b,2.232),.009,6)
    for j in range(5):
        f.use(2,'Hanger cord')
        f.rod(steel,(j*2.422-5.146,1.183,2.811),(j*2.422-5.146,1.184,2.383),.009,5)

def trim():
    rng=Random(7142)
    # Sun-faded boxes stacked to the eaves.
    for j in range(4):
        for i in range(15):
            x=(i-7)*.687
            n=rng.randint(3,6)
            for l in range(n):
                c=['e9dfae5','cfa25e5','395f595','7f23355','e6a83f5','cb4a255','ae68263'][rng.randrange(7)]
                y=.6+j*.623
                y1=y+rng.uniform(.053,.096)
                length=rng.uniform(.329,.537)
                x0=x+(l+.5-n*.5)*.621/n
                f.use(2,'Paper cones and incense packets')
                f.box(c,x0,y+length/2,-.554,.597/n,length,.282,.013)
                f.box('b6984b2',x0,y1,-.412,.58/n,.042,.031)
                f.box(cream,x0,y1+.204,-.418,.47/n,.086,.023)
    # Fruit trays, newspaper bundles and enamel buckets.
    for k in range(8):
        x=(k-3.5)*1.352
        if k in (2,3):continue
        f.use(1,'Counters')
        f.box(['5c52393','8257383','32513c3'][k%3],x,.576,2.264,1.346,1.066,.777)
        f.box(steel,x,1.089,2.281,1.381,.059,.921,.016)
        for i in range(13):f.box('9760383',x+(i-6)*.102,.617,2.65,.092,.882,.071,.011)
        f.box(wood,x,.208,2.684,1.341,.131,.095,.018)
        f.box(wood,x,1.017,2.679,1.343,.147,.088,.018)
        for d in [-1,1]:
            u=x+.327*d
            f.use(2,'Crates')
            f.box('8559333',u,1.13,2.493,.626,.082,.508)
            for a in [-1,1]:
                f.box('b483483',u+.314*a,1.248,2.482,.032,.176,.53)
                f.box('b287553',u,1.219,2.49+a*.237,.598,.093,.025)
                f.box(wood,u,1.307,2.49+a*.237,.598,.033,.025)
            for m in range(4):
                f.box('b1a28c5',u+.114,1.228,2.733,.151-.016*m,.01,.014)
        if k!=4:
            f.use(2,'Stands')
            f.lathe(['5869612','9f49292','3050452'][k%3],x,1.832,[(1.124,.144),(1.451,.169),(1.462,.189),(1.524,.175)],11)
            f.lathe(iron,x,1.832,[(1.52,.152),(1.523,.153)],13)
    f.use(1,'Worktable')
    f.box(wood,-1.352,.876,2.46,2.427,.226,.917,.028)
    f.box('76502c3',-1.352,.52,2.463,2.212,.69,.511,.043)
    for j in [-1,1]:
        for b in [2.119,2.813]:
            f.box(char,-1.352+j*1.089,.48,b,.088,1.045,.088,.017)
    for i in range(7):
        f.box(['9568383','a373423','9659323','88512b3'][i%4],-1.352,1.003,2.46+.137*(i-3),2.508,.056,.135,.013)
    f.box('ad7c403',-1.352,.924,2.938,2.511,.151,.052,.017)
    f.use(2,'Worktable front')
    f.box('294c412',-1.352,.778,2.971,2.02,.371,.056,.014)
    f.label('f0d2a04','GARLAND MAKING',-1.352,.81,3.01,1.717,.149,.033,1.135,serif())
    f.label('e3d2ae5','CAMPBELL   LANE',-1.352,.676,3.021,.881,.063,.021,1.168)
    for j in [-1,1]:
        u=-1.352+j*.914
        for i in range(3):
            f.use(2,'Reels of twine')
            X=u+.112*(i-1)
            z=2.315+.129*sin(i*2.18)
            f.lathe(wood,X,z,[(1.034,.055),(1.055,.063),(1.211,.033),(1.219,.064),(1.244,.063)],13)
            for k in range(17):
                y=1.058+k*.009
                f.lathe('dac0973',X,z,[(y,.044),(y+.004,.052),(y+.011,.044)],10)
def view(label,u,b,y,U,B,Y,mm,t=0):return label,f.p(u,b,y),f.p(U,B,Y),mm,t
building()
canopy()
trim()
from florist import botanicals
for u in [-2.763,2.763]:
    bulb=bpy.data.lights.new('Counter fluorescent','AREA')
    bulb.shape='RECTANGLE';bulb.size=4.14;bulb.size_y=.067
    bulb.color=(1.,.981,.934);bulb.energy=96
    ob=bpy.data.objects.new('Shop light',bulb)
    bpy.context.scene.collection.objects.link(ob)
    ob.location=f.p(u,1.171,2.739)
    ob.rotation_euler.z=a

botanicals(h,f,OUT/'florist.json')
h.group['Source']='OSM outline, interpreted shophouse. Original flower bench. Living garlands use instancing.'
save(h,'malai',[
 view('store',4.074,11.412,1.515,.379,1.344,3.181,21.01,.116),
 view('shop',-3.241,6.044,1.593,-.528,1.792,1.657,24.712),
 view('thread',-1.46,2.817,1.644,-1.38,2.46,1.035,30.913),
 view('bud',-1.312,2.842,1.211,-1.397,2.504,1.087,49.715),
 view('stall',1.781,4.317,1.612,-1.428,2.238,1.464,21.037),
 view('eaves',5.672,6.777,1.791,2.554,1.821,5.019,22.417)])

