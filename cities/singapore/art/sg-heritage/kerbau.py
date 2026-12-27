"""Former House of Tan Teng Niah, 37 Kerbau Road, Singapore.

Horizontal source OSM, local x=-3454.4 z=-3548.5 angle 2.496 rad. The
front portico and rear veranda follow opposite sides of the measured T.
Elevations and joinery reconstructed from the NHB trail and comparisons on
Kerbau Road in 2019, 2024 and 2026. Furnishings and passage details inferred.
"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from kerbau_roof import *
clear()
h=House('Kerbau')
h.data={'ground':10/3};h.x=-3454;h.z=-3549
a=2.496
f=Edge(h,(-.4,-.5),(cos(a)-.4,sin(a)-.5))
stone='ada6988'
limewash='abc5885'
lightBlue='759ac05'
faded='dad6ca5'
wall='e9e6dc5'
red='bc47405'
brick='af735c7'
tan='e0bf895'
lilac='a59db75'
ink='2737482'

def string(e,L,z=3.806):
 e.use(1,'Stringcourse with tuck pointing')
 for j,(c,w,t) in enumerate([(denim,.114,.028),(sunflower,.161,.046),(madder,.191,.064),(viridian,.218,.042)]):
    e.box(c,0,z+t/2,.009,L,t,w)
    z+=t

def post(e,u,b,base,shaft,aside,capital,top=7.47,w=.322,returnWall=False):
 e.use(0,'Full height pilasters')
 e.box(shaft,u,1.978,b,w,3.752,w,.014)
 e.box(base,u,.317,b,w+.054,.426,w+.058,.026)
 for y in [.542,3.613]:
    e.use(1,'Column collars')
    for k,c in enumerate([madder,butter,viridian]):
        v=w+.082-.018*k
        e.box(c,u,y+k*.036,b,v,.044,v,.009)
 cap(e,u,b,3.704,shaft,w,capital)
 e.use(0,'Full height pilasters')
 e.box(aside,u,(3.876+top)/2,b,w*.872,top-3.876,w*.871,.014)
 cap(e,u,b,7.182,aside,w*.882,capital)
 e.use(3,'Porcelain sockets')
 for j in range(13):
    z=6.01+j*.074
    for k in [-1,1]:
        x=u+k*w*.45
        e.rod(ink,(x,b+w*.36,z),(x+.028*k,b+.203,z+.012),.01,4)
        e.box('d9b6862',x+.028*k,z+.012,b+.203,.014,.019,.029)
 
def highWall(e,L,cases,openRoom=False,r=.573,sill=4.242):
 e.use(0,'Lime plaster')
 e.box(wall,0,4.027,-.108,L,sill-3.831,.211)
 e.box(wall,0,7.31,-.097,L,.598,.187)
 e.box('cfc6b65',0,7.194,.046,L,.042,.138)
 start=-L*.5
 for pos,k,t in cases:
    left=pos-r-.078
    e.use(0,'Lime plaster').box(wall,(start+left)/2,5.602,-.117,left-start,2.833,.233)
    high(e,pos,k,t,r,openRoom,sill)
    start=pos+r+.078
 end=L*.5
 e.use(0,'Lime plaster').box(wall,(start+end)/2,5.602,-.117,end-start,2.833,.233)
 string(e,L,7.212)
 string(e,L)

def shutterRow(e,side):
 # Five registers on each long return. The rear interval is the outdoor stair.
 colors=[red,sunflower,'c69a885',mint,skyblue] if side>0 else [lightBlue,teal,red,sunflower,'cb84635']
 colors=colors if side<0 else list(reversed(colors))
 pilasters=[(cerulean,peacock),(viridian,madder),(butter,mint),(teal,lemon),(mango,viridian),(cerulean,viridian)]
 L=12.613
 W=(L-.247)/5
 cases=[]
 for i in range(5):
    x=(i-2)*W
    e.use(0,'Colour-blocked infill')
    e.box(colors[i],x,1.799,-.164,W,4.094,.328)
    low(e,x,([8,9,10,3,0] if side>0 else [8,10,5,7,9])[i],[155,143,174,146,167][i])
    cases.append((x,[1,12,10,4,8][i],[(0,0),(0,0),(0,0),(110,149),(136,118)][i]) if side>0
                 else (x,[5,4,13,7,10][i],[(158,107),(115,155),(0,0),(133,99),(104,136)][i]))
 highWall(e,L,cases)
 for i,(p,q) in enumerate(pilasters):
    x=(i-2.5)*W
    post(e,x,.007,'703f335',p,q,butter,w=.308)
 if side>0:
    x=W
    # Compressor and frame cantilevered into the service lane.
    e.use(2,'Cantilevered compressor')
    e.box('c9c9bb2',x,4.594,.46,1.03,.724,.449,.027)
    for i in range(22):e.box('7b7f7b2',x-.089,4.282+.029*i,.691,.722,.014,.016)
    for x0 in [x-.381,x+.344]:
        e.box(iron,x0,4.19,.353,.048,.054,.731)
        e.rod(iron,(x0,.12,3.847),(x0,.648,4.18),.023,6)
    for x0 in [x-.516,x+.516]:
        for j in range(11):e.box(iron,x0,4.395+.038*j,.435,.019,.017,.273)
 
def entrance(e,L,J):
 # The surviving two-sided carriage gate. The spandrel is cut through.
 p=L/2-1.492
 if J>0:p=-p
 q=1.065
 c=limewash if J>0 else lightBlue
 e.use(0,'Passage walls')
 left=-L/2
 for start,end in [(left,p-q),(p+q,L/2)]:e.box(c,(start+end)/2,1.818,-.184,end-start,4.041,.368)
 arc(e,p,-.181,2.355,q,.366,red,3.872,.704,butter,False,False)
 e.use(1,'Gate bands')
 for i,color in enumerate([red,butter,teal]):
    e.arch(color,p,2.355,.119,q+.055+.044*i,.753+.044*i,.069,19,.053)
    for j in [-1,1]:
        e.box(color,p+j*(q+.027+.046*i),1.254,.107,.053,2.206,.093)
        e.box(red,p+j*(q+.084),1.24,-.184,.166,2.229,.384)
 for j in (-1,1):
    e.box(teal,p+j*(q+.187),.391,-.042,.439,.519,.462)
    e.box(sunflower,p+j*(q+.187),.624,-.041,.484,.058,.512)
    e.box(madder,p+j*(q+.187),.685,-.041,.493,.067,.518)
 # Central shop sashes on the sides of the narrow stem.
 keys=[16,15,14,4] if J>0 else [10,6,3,1]
 angles=[(125,114),(124,119),(129,140),(107,119)] if J>0 else [(118,134),(129,104),(145,129),(128,139)]
 highWall(e,L,[(j*(L-.632)/4,keys[i],angles[i]) for i,j in enumerate([-1.5,-.5,.5,1.5])],r=.579,openRoom=True)
 if J>0:
    e.use(2,'Heritage trail marker')
    e.box('211f492',1.13,.916,.92,.371,1.844,.101,.021)
    for k in range(3):
        for i in range(5):
            x=1.13+(i-2)*.066
            for o,colr in enumerate([teal,lemon,red,plum]):
                y=.555+.511*k+.057*o
                e.rod(colr,(x-.028,.986,y),(x,.99,y+.035),.017,4)
                e.rod(colr,(x,.99,y+.035),(x+.028,.986,y),.017,4)
    e.box(mustard,1.13,.262,.973,.326,.451,.015)
    e.label(frost,'LITTLE INDIA',1.13,1.43,.975,.274,.035,.008)
    e.label(butter,'HERITAGE  TRAIL',1.13,1.365,.976,.271,.022,.009)
    for i in range(9):e.box(milk,1.124,1.246-.035*i,.972,.262 if i%3 else .217,.009,.016)
    for j in [-1,1]:e.box(col(madder,.86),1.13+.141*j,.742,.975,.021,.366,.017)
 else:
    e.use(1,'Hose reel')
    e.box('bc38302',-.364,.667,.29,1.21,1.167,.59,.033)
    for j in [-1,1]:
        e.box('9b33292',-.364+j*.282,.678,.59,.528,.968,.028)
        e.box('a69e832',-.364+j*.078,.689,.623,.037,.156,.041)
    e.label(frost,'HOSE REEL',-.364,1.082,.612,.582,.054,.014)

def pairedDoors(e,x,z=1.578):
 e.use(1,'Double-leaf doors')
 e.box('512f233',x,z,0,1.63,2.771,.145)
 for j in [-1,1]:
    e.box(sienna,x+j*.737,z,.08,.117,2.676,.194,.009)
    u=x+j*.341
    for k in range(3):
        panel(e,u,.103,z+(k-1)*.728,.665,.728,teak,'9062393',gilt)
    e.use(4,'Carved door stops')
    e.box(gilt,x+j*.092,z,.175,.041,.237,.037)
    e.rod(iron,(x+j*.092,.188,z-.066),(x+j*.092,.188,z+.066),.025,8)
 e.use(1,'Cornice')
 e.box(teak,x,z+1.237,.077,1.653,.187,.172)
 e.box(teak,x,z-1.362,.082,1.771,.121,.308)
 
def gateway():
 portico=f.sub(-.428,9.337)
 front=portico.sub(0,-2.559)
 front.use(0,'Entrance hall')
 front.box(madder,0,1.809,-.229,7.94,4.175,.458)
 pairedDoors(front,0)
 # Siew Song over the door. Recessed enamel within a gilt-edged frame.
 front.use(1,'Entrance cartouche')
 for i,(c,w,d) in enumerate([(sienna,1.374,.456),(gilt,1.311,.402),(navy,1.252,.341)]):
    front.box(c,0,3.149,.065+.028*i,w,d,.091,.015)
 carving(front)
 for x in [-1.787,1.787]:
    low(front,x,7,0,.495,2.391)
    front.use(2,'Side overdoor').arch(viridian,x,2.823,.056,.578,.347,.156,12,.029,True)
    rosette(front,x,.164,2.968,.126,gilt,madder,7)
 highWall(portico,8.203,[(x,k,t) for x,k,t in [(-2.91,1,0),(-1.008,9,0),(1.008,10,0),(2.91,14,(99,85))]],r=.646,openRoom=True)
 for s in [-1,1]:
    post(portico,s*3.916,-.183,'783c2e5',cerulean if s<0 else viridian,butter if s<0 else lightBlue,milk,w=.421)
    post(portico,s*3.436,-.073,'7845375',sunflower if s<0 else mint,emerald,blush,w=.174)
 portico.use(0,'Portico soffit')
 portico.box('d6c3975',0,3.772,-1.382,8.183,.219,2.765)
 portico.box('b858407',0,.036,-1.298,8.183,.331,2.645)
 for x in range(-3,4):
    portico.use(2,'Carriage ceiling joists').box(pine,x,3.619,-1.322,.118,.14,2.54)
    portico.use(4,'Floor grout').box('7844338',x,.202,-1.32,.014,.005,2.561)
 for j in range(20):
    x=-3.681+j*.386
    portico.use(2,'Cabochons').box(mustard,x,3.776,.084,.142,.117,.057,.012)
 for j in [-1,1]:
    u=2.555*j
    portico.use(2,'Globe lamps')
    portico.rod(iron,(u,-1.263,3.371),(u,-1.263,3.686),.021)
    portico.lathe(lantern,u,-1.263,[(3.204,.03),(3.253,.138),(3.42,.123),(3.474,.052)],10)
 for x in [-1.21,1.21]:
    portico.use(1,'Dressed entry step').box('b27b567',x,.056,.165,2.424,.123,.349)
 portico.use(0,'Upper floor')
 portico.box('8567453',0,3.851,-4.609,8.204,.272,9.395)
 # Two-storey volume meeting the taller rear block.
 hall(portico)
 entrance(f.sub(3.674,4.678,pi/2),9.357,1)
 entrance(f.sub(-4.529,4.678,-pi/2),9.357,-1)

def crosswing():
 # The two short walls are recessed behind the main entrance.
 for j,x in [(-1,-6.047),(1,5.378)]:
    p=f.sub(x,.019)
    p.use(0,'Crosswing')
    p.box('e7d7ac5' if j>0 else 'bfd0d55',0,1.922,-.221,3.186,4.064,.442)
    pairedDoors(p,0)
    highWall(p,3.201,[(0,3 if j==1 else 12,(85,96))],r=.623)
    # Red canvas valance and a triangular pair of brackets.
    if j==1:
        p.use(2,'Canvas awning')
        p.face('9624313',[(-1.437,.126,3.501),(-1.437,1.135,3.048),(1.437,1.135,3.048),(1.437,.126,3.501)])
        p.box('9127333',0,2.931,1.136,2.913,.24,.029)
        for s in [-1,1]:
            p.rod('c9c7bf2',(1.398*s,.205,2.686),(1.398*s,1.131,3.039),.026,6)
    else:
        p.use(2,'Painted fascia').box(butter,0,3.171,.371,3.128,.272,1.16)
        for i in range(17):
            p.box(teak,(i-8)*.17,3.014,.32,.136,.08,1.118)
        for s in [-1,1]:
            p.rod(sunflower,(s*.92,.648,.042),(s*.92,.648,.94),.047,8)
 shutterRow(f.sub(7.033,-6.252,pi/2),1)
 shutterRow(f.sub(-7.555,-6.252,-pi/2),-1)
 f.use(0,'Wing bracing')
 f.box('ab835b3',-.255,3.89,-6.256,14.517,.314,12.542)
 f.box(wall,-.255,5.52,-12.298,14.31,3.876,.462)
 f.box(butter,-.255,1.897,-12.298,14.31,3.911,.462)
 f.box(faded,-.255,2.,-6.492,.393,4.48,11.624)
 f.box(faded,-.255,5.64,-6.492,.393,3.585,11.624)
 f.box(wall,-.399,5.594,-.153,8.735,3.637,.422)


def veranda():
 # A dog-leg around the back wall would not fit. The diagonal stringer
 # runs parallel to the gallery, leaving 1.48 m of landing behind it.
 e=f.sub(-.259,-15.409,pi)
 e.use(0,'Rear service terrace')
 e.box('ad72527',0,.015,-1.55,14.636,.34,3.105)
 for x in [-5.398,-2.692,.084,3.275,5.796]:
    t=e.sub(x,-2.804)
    pairedDoors(t,5.436)
    if x>1:pairedDoors(t,1.571)
 # Open the slab at the top of the staircase.
 e.use(0,'Veranda floor')
 e.box('ad91703',0,3.943,-.648,14.641,.201,1.416)
 e.box('b1875b3',-5.101,3.943,-2.107,4.43,.201,1.57)
 e.box('b1875b3',5.102,3.943,-2.107,4.445,.201,1.57)
 e.use(2,'Floorboards')
 for k in range(9):e.box(pine,0,4.044,-1.261+k*.136,14.582,.01,.012)
 pos=[-7.062,-3.534,0,3.534,7.062]
 for i,v in enumerate(pos):
    post(e,v,-.054,'673d345',[mint,lightBlue,skyblue,mango,lightBlue][i],frost,skyblue,w=.386)
    if i==0:continue
    x=(pos[i-1]+v)/2
    e.use(0,'Painted aprons')
    e.box(skyblue,x,4.24,-.096,3.217,.91,.289)
    e.box(teal,x,4.711,-.096,3.316,.075,.356,.013)
    e.box(madder,x,4.652,-.096,3.316,.045,.361)
    e.box(butter,x,4.59,-.096,3.32,.074,.369)
    for j in range(3):
        u=x+(j-1)*1.04
        panel(e,u,.075,4.219,.994,.631,paprika,butter,viridian)
        e.use(2,'Apron medallions')
        e.box(milk,u,4.212,.118,.824,.406,.03,.026)
        rosette(e,u,.15,4.207,.175,[emerald,lightBlue,paprika][j],gilt,7)
    # Square joists carrying each bay and a hanging lamp.
    for j in range(5):
        e.use(2,'Underside of landing')
        e.box(eaves,x+(j-2)*.67,3.776,-.701,.097,.176,1.402)
    e.use(2,'Pendant lights')
    e.rod(teak,(x,-1.372,7.576),(x,-1.372,6.912),.018)
    e.lathe(gilt,x,-1.372,[(6.756,.112),(6.875,.088),(6.935,.056)],7)
    e.lathe(lantern,x,-1.372,[(6.577,.054),(6.662,.148),(6.769,.138)],10)
 for j in [-1,1]:
    railing(e.sub(7.086*j,-1.504,j*pi/2),0,-.013,4.022,2.859,.824)
    e.use(1,'Timber parapet')
    e.box(teak,7.086*j,4.884,-1.511,.123,.075,2.922)
 # Along local axis U from -4.235 to 2.895. Top and bottom connect to
 # solid landings. Narrow back rail returns around the floor opening.
 stair=e.sub(0,-2.028)
 for k in range(23):
    x=-4.235+(k+.5)*.31
    y=.181+(k+1)*.168
    stair.use(1,'Teak gallery stair')
    stair.box(col(teak,.915+.082*sin(k*41.17)),x,y-.048,0,.34,.096,1.274,.012)
    stair.box('a073473',x,y-.037,0,.314,.072,1.314,.013)
    stair.box(bronze,x-.144,y+.002,0,.029,.009,1.269)
    stair.box('5d35263',x+.128,y+.039,0,.051,.146,1.213)
    if k%2==0:
        stair.use(2,'Turned newel posts')
        stair.lathe(pine,x,.616,[(y,.041),(y+.099,.049),(y+.163,.043),(y+.392,.034),(y+.494,.059),(y+.604,.038),(y+.864,.048)],7)
 for j in [-1,1]:
    rake(stair,pine,-4.301,.097,.58*j,2.921,4.016,.21,.114)
    if j==1:
        stair.rod(teak,(-4.291,.616,1.106),(2.973,.616,5.041),.052,9)
        railing(e,1.408,-1.287,4.047,2.844,.883)
        railing(e,-1.412,-1.287,4.047,2.862,.883)
        railing(e.sub(-2.879,-2.016,-pi/2),0,0,4.047,1.373,.883)
 # An open, low gallery onto the service courtyard. The balustrade
 # occupies the western section only, as seen from the loading lane.
 e.use(0,'Rear porte cochère')
 e.box(milk,-3.709,3.34,1.886,6.772,.206,3.654)
 for i in [-6.878,-.512]:
    e.box('e1dbd05',i,1.757,3.539,.438,3.392,.46)
    e.box(mint,i,.27,3.539,.54,.486,.562)
    cap(e,i,3.539,3.116,butter,.434,skyblue)
 for i in range(17):e.use(2,'Portico teeth').box(sienna,-6.847+i*.404,3.217,3.541,.112,.145,.264)
 e.use(1,'Side fence')
 e.box(cerulean,-3.708,3.769,3.55,6.802,.69,.266)
 e.box(emerald,-3.708,4.137,3.55,6.866,.104,.313)
 e.box(sunflower,-3.708,4.073,3.55,6.866,.054,.323)
 for k in [-1,1]:
    for j in range(3):e.box(milk,-3.708+1.555*k+(j-1)*.747,3.761,3.692,.643,.397,.034)

def plinth():
 f.use(0,'Floors and eaves')
 f.box('a781603',-.434,7.509,4.52,8.294,.154,9.769)
 f.box('9e80623',-.254,7.507,-7.81,14.67,.14,15.627)
 roofTiles(f,-.233,-7.727,7.596,15.921,16.699,3.036,.066,.844,'bf653e7')
 roofTiles(f,-.427,4.84,7.53,9.47,10.158,1.947,.077,.785,'bc5b427')
 f.use(0,'Courtyard paving')
 f.box(stone,-.21,-.069,4.855,16.939,.239,9.622)
 f.box(stone,-.258,-.058,-6.968,15.998,.237,13.951)
 # Physical planter by the information panel, with a small group of
 # unglazed flowerpots, painted lip and the symmetrical rubber plant.
 for side in [-1,1]:
    x=5.343 if side>0 else -6.051
    f.use(1,'Back steps')
    f.box('a9a1968',x,.095,.409,2.557,.234,.616,.031)
    f.box('b7afa48',x,.067,.801,2.62,.08,.226,.034)
 for x,b,s in [(4.247,1.913,1.38),(4.476,2.464,.81),(4.361,3.032,.65),(-5.08,1.87,.638),(-5.581,1.968,.57)]:
    f.use(2,'Unglazed pots')
    f.lathe('ac754b7',x,b,[(.058,.162*s),(.298*s,.219*s),(.371*s,.236*s),(.382*s,.267*s),(.442*s,.266*s)],13)
    f.lathe('3c3427',x,b,[(.448*s,.221*s),(.451*s,.224*s)],12)
    f.rod('7057373',(x,b,.45*s),(x+.071*s,b-.037*s,1.952*s),.027,7,.012)
    for i in range(24):
        a=i*2.412
        z=(.63+.055*i)*s
        v=.093+.116*sin(.123*i+.15)
        p=x+.00193*i*s;q=b-.00081*i*s
        e=f.sub(p,q,a)
        e.use(2,'Ficus blades')
        u=.199*s
        e.rod('85684b3',(0,0,z),(u*.773,0,z+v*.69),.009,5,.006)
        for j in [-1,1]:
            c=['325833','41613c','27462c'][i%3]
            for d in range(4):
                def leafpoint(t,r):
                    K=t/4
                    return (u*(.246+1.648*K),r*j*s*.116*(.08+.93*sin(K*pi)),z+(.15+.85*K)*v+(.042-.037*r)*s*sin(K*pi))
                e.face(c,[leafpoint(d,0),leafpoint(d,1),leafpoint(d+1,1),leafpoint(d+1,0)][::j])

gateway()
crosswing()
veranda()
plinth()
h.group['Attribution']='OpenStreetMap contributors; National Heritage Board Little India Heritage Trail'
h.group['Model']='Tan Teng Niah. Interpreted elevations and paint, rebuilt joinery. Commercial interiors not surveyed.'
def view(label,x,b,z,X,B,Z,mm,shift=0):
 return (label,f.p(x,b,z),f.p(X,B,Z),mm,shift)
save(h,'kerbau',[
 view('porch',8.13,16.44,1.636,1.176,6.314,3.051,22.019,.139),
 view('street',14.312,8.61,1.527,3.52,.609,3.369,19.797,.098),
 view('south',-13.861,3.79,1.613,-5.538,-.113,2.977,17.73,.124),
 view('berth',10.038,-18.839,1.857,3.337,-10.014,3.779,19.533,.049),
 view('stair',1.11,-15.07,5.386,5.72,-12.916,5.631,19.171),
 view('trim',4.512,4.982,1.638,3.754,6.238,5.946,17.29),
 view('door',-2.356,11.926,1.781,-.416,6.85,1.981,25.43,.028),
 view('flower',6.976,4.024,5.443,3.676,4.017,5.721,41.04,.035),
 view('aerial',10.51,6.17,33.477,-.183,-1.627,2.346,26.219),
 view('centre',-.081,22.61,1.783,-.169,4.887,3.694,25.521,.127)])

