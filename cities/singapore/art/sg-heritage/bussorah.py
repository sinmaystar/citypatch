"""Bussorah Street, from the Muscat Street junction south, metres.
Ground, lights, movable racks and outdoor tables use one shared layout.
The player walks between the planters, alongside the two-sided terraces.
"""
from pathlib import Path
import sys,json
sys.path.insert(0,str(Path(__file__).resolve().parent))
from muscat import *
clear()
h=House('Bussorah')
h.x=-2496;h.z=-2953;h.data={'ground':8/3}
x=-2524.25;z=-2988.5;a=.62141634659676
f=Edge(h,(x-h.x,h.z-z),(x-h.x+cos(a),h.z-z+sin(a)))
rng=Random(564)
site=dict(origin=[x,z,a],pots=[],lamps=[],boxes=[])
slate='59595a8'
pale='bbb4aa8'
soot='292c302'
patina='9370462'
oxide='4940432'
umber='6845363'
nut='9165473'
sulphur='ffda914'
Y=.158
def paving():
    # Inlaid edge strips, four stone landing bands and diagonal clay setts.
    f.use(0,'Stretcher bed')
    f.box('8274708',.54,.052,44.21,11.094,.174,91.37)
    for i in (-1,1):
        for u,w,colr in [(3.259,.182,slate),(3.485,.245,pale),(3.751,.226,slate),(4.39,1.039,'aa9e928')]:
            f.box(colr,.54+i*u,.131,44.19,w,.048,91.323)
        for b in [0.318,3.281,33.983,49.129,72.869,88.334]:
            f.box('bcb3a88',.54+i*1.582,.132,b,3.156,.054,.331)
            f.box('6c67688',.54+i*1.582,.132,b+.217,3.155,.052,.106)
    # Small pavers are silhouette geometry at close range. Recess joints
    # in sections with different firing tones and a narrow edge course.
    f.use(1,'Fired clay pavers')
    for j in range(-4,402):
        b=.2235*j
        for i in range(-7,8):
            u=.54+.447*(i+(j%2)*.5)
            if abs(u-.54)>3.111 or b<.184:continue
            if min(abs(b-t) for t in (3.37,34.07,49.21,72.95,88.42))<.291: continue
            v=f.sub(u,b,pi/4)
            v.use(1,'Fired clay pavers')
            c=rng.choice(['ab6a518','98634e8','aa68508','b078608','9f68528','ac705d8'])
            v.box(c,0,.136,0,.302,.041,.302,.013)
    f.use(2,'Edge drainage')
    for j in range(86):
        for k in [-1,1]:
            f.box('7565658',.54+k*4.402,.154,j*1.044,1.09,.017,.014)
    for b in [1.74,17.63,34.8,52.67,70.15,86.87]:
        for s in [1,-1]:
            u=.54+s*3.491
            f.box(oxide,u,.161,b,.254,.027,.651)
            for i in range(11):f.box(iron,u,.184,b+.054*(i-5),.208,.021,.017)
    for b in [-.049,38.65,88.971]:
        for j in range(3):
            f.lathe([slate,pale,'90897a8'][j],.54,b,[(.113,1.54-.225*j),(.168+.011*j,1.54-.225*j)],40)
        f.lathe('7b70648',.54,b,[(.162,.448),(.194,.448)],24)
        for i in range(12):
            g=f.sub(.54,b,i*pi/6)
            g.use(2,'Compass')
            g.face('ad9e838',[(.12,.06,.201),(.12,-.06,.201),(.936,0,.201)])

def planter(u,b,k,lantern,scale):
    site['boxes'].append([u,b,1.227,2.545,.862])
    if not (b<6 and u<0 or 11<b<19 and u>0 or 27<b<29 and u<0):site['pots'].append([u,b,scale*.939])
    a=f.sub(u,b)
    a.use(1,'Planters')
    a.box('7e71658',0,.312,0,1.249,.374,2.559,.194)
    a.box('b2a58d8',0,.476,0,1.289,.09,2.599,.221)
    a.box('3a2b1c',0,.518,0,1.115,.053,2.436,.164)
    for s in (-1,1):
        a.box('42512c17',.289*s,.607,0,.426,.238,2.277,.111)
    # Each spray has a slightly different direction, crown height and tip.
    g=a.sub(0,0)
    g.use(2,'Ixora')
    for i in range(214):
        x=rng.uniform(-.53,.53)
        z=rng.uniform(-1.124,1.124)
        k=rng.uniform(.749,.917)-.072*(abs(x)+abs(z))
        p=rng.random()*tau
        for j in range(6):
            t=p+tau*j/6
            w=rng.uniform(.022,.049)
            l=rng.uniform(.073,.128)
            T=(x,z,k-.079)
            U=(x+l*cos(t),z+l*sin(t),k+.031*sin(7*t))
            R=(x+.53*l*cos(t),z+.53*l*sin(t),k+.004)
            c=rng.choice(['54713217','617e3617','7d932517','81884417','49582517','54623117'])
            for s in [-1,1]:
                V=(R[0]+s*w*sin(t),R[1]-s*w*cos(t),R[2]-.031)
                g.face(c,[T,V,U,R] if s==1 else [R,U,V,T])
        if i%11==0:
            g.taper('d35431',x,k-.05,z,.04,.091,.041,.071,.058)
    if lantern:lamp(u,b+1.007)

def lamp(x,z):
    a=f.sub(x,z,pi/2)
    a.use(1,'Lamp standard')
    a.lathe(soot,0,0,[(.46,.151),(.587,.192),(.693,.192),(.837,.12),(1.1,.117),(1.142,.142),(1.183,.12),(1.261,.084),(3.96,.064),(4.08,.117),(4.17,.078),(4.42,.022)],12)
    for y in [1.188,3.747,4.033]:a.lathe(patina,0,0,[(y,.099),(y+.046,.1)],12)
    for k in [-1,1]:
        u=.661*k
        a.rod(soot,(0,0,3.862),(u,0,3.862),.052,8)
        pts=[(.055,3.296),(.172,3.572),(.321,3.691),(.587,3.826)]
        for (x0,y0),(x1,y1) in zip(pts,pts[1:]):a.rod(soot,(x0*k,0,y0),(x1*k,0,y1),.031,7)
        a.lathe(soot,u,0,[(3.771,.036),(3.898,.097),(4.015,.119),(4.061,.158)],8)
        a.lathe(sulphur,u,0,[(4.049,.139),(4.401,.212)],8)
        a.lathe(soot,u,0,[(4.392,.216),(4.421,.267),(4.452,.277),(4.579,.087),(4.614,.062),(4.662,.073),(4.763,.021)],8)
        for i in range(4):
            c=cos(i*pi/2);s=sin(i*pi/2)
            a.rod(soot,(u+.14*c,.14*s,4.048),(u+.213*c,.213*s,4.414),.018,6)
    site['lamps'].append([x,z,4.204])

def luggage(a,x,z,front,s):
    tone=rng.choice(['992e31','a66a37','97864f','2c394e','265758','c49873','c8b692','aa453b','405c87','b5a397'])
    tape=rng.choice(['55371e3','d0b4843','352e293'])
    y=z-.199
    a.use(2,'Canvas tote')
    # An open folded pouch. Narrow at the stitching, pinched at the top,
    # with softer side folds and a rolled lip. Do not cap the opening.
    n=24
    prev=[]
    phase=17*x+3*z
    for j,(hh,w,d) in enumerate([(-.185,.14,.043),(-.167,.163,.06),(-.132,.175,.069),(-.101,.178,.066),(-.096,.176,.064),(-.057,.171,.065),(.064,.173,.059),(.133,.179,.049),(.154,.184,.043),(.17,.185,.044),(.171,.179,.039),(.105,.168,.03)]):
        ring=[]
        for l in range(n):
            theta=tau*l/n
            val=lambda t:(1 if t>0 else -1)*abs(t)**.51
            u=val(cos(theta))
            fold=.004*sin(6*theta+hh*9+phase)+.003*cos(15*theta+hh*3)
            v=val(sin(theta))
            ring.append((x+u*w+.004*cos(theta*3+hh*17),front+(d+fold)*v,y+hh+.007*u*sin(phase)+.004*sin(6*theta)+(.018*u*u-.014)*(j>5)))
        if prev:
            c=col(tone,.59) if j<4 else col(tone,1.12) if j==4 else tape if j in [9,10] else col(tone,.413 if j==11 else 1)
            for i in range(n):
                k=(i+1)%n
                a.face(c,[prev[i],prev[k],ring[k],ring[i]])
        else:a.face(ink,list(reversed(ring)))
        prev=ring
    a.box('30231f',x,y+.088,front,.28,.017,.068,.043)
    a.use(4,'Saddlery')
    for k in [-1,1]:
        b=front+.06*k
        a.box(col(tone,1.093),x,y-.056,b+.012*k,.199,.154,.013,.014)
        a.box(tape,x,y+.013,b+.017*k,.204,.011,.009)
        a.box(col(tone,.458),x,y+.05,b+.009*k,.061,.04,.013)
        for i in [-1,1]:
            a.box(tape,x+i*.114,y+.02,b+.009*k,.026,.303,.009)
            if k==1:
                for j in range(17):a.box('b79c73',x+i*.121,y-.121+.017*j,b+.014*k,.002,.008,.003)
            a.rod(patina,(x+.114*i,b,y+.142),(x+.114*i,b+.015*k,y+.142),.008,6)
        pts=[(-.114,.149)]+[(.117*sin((n/16-.5)*pi),.195+.203*sin(pi*n/16)**.75) for n in range(17)]+[(.114,.16)]
        for (x0,y0),(x1,y1) in zip(pts,pts[1:]):rake(a,tape,x+x0,y+y0,b+.009*k,x+x1,y+y1,.021,.012)
        a.box('d8c298',x+.095,y+.103,b+.016*k,.04,.064,.015)
        a.box('534536',x+.095,y+.107,b+.027*k,.029,.007,.006)

def rack(u,b,k,style):
    a=f.sub(u,b,k*pi/2+rng.uniform(-.049,.053))
    site['boxes'].append([u,b,.664,1.826,2.049])
    a.use(1,'Street drapers')
    a.box(soot,0,.334,0,1.68,.052,.553)
    for i in (-1,1):
        a.rod(soot,(i*.829,0,.296),(i*.829,0,2.113),.028,8)
        a.rod(iron,(i*.829,-.26,.367),(i*.829,.26,.367),.026,8)
        for j in [-.23,.23]:a.rod(dark,(i*.82,j,.228),(i*.865,j,.228),.065,9)
    for y in [.391,.852,1.485,2.086]:a.rod(soot,(-.831,0,y),(.831,0,y),.021,8)
    a.use(2,'Welded mesh')
    for j in range(-7,8):a.box(iron,j*.105,1.225,0,.017,1.658,.017)
    for j in range(13):a.box(iron,0,.445+j*.131,0,1.635,.019,.017)
    for i in range(4):
        for j in range(3):
            x=(i-1.5)*.408
            y=.758+j*.553
            if style==1 or (style==2 and j<2):
                if i==2 and j==1:continue
                a.use(2,'Display hooks')
                a.rod(iron,(x,.003,y+.104),(x,.186,y+.104),.009,6)
                a.rod(iron,(x,.186,y+.104),(x,.186,y+.14),.009,6)
                luggage(a,x,y-.077,.101,1)
            else:
                a.use(2,'Batik and silk')
                c=rng.choice(['a6504d','2a5f63','51384b','6c7ca3','d5be9c','cb9163','a22d31'])
                a.box(c,x,y-.117,.091,.352,.504,.131,.041)
                a.box(col(c,.658),x,y-.297,.097,.357,.053,.142,.036)
                a.box(col(c,1.26),x,y-.211,.093,.355,.042,.142,.021)
                for p in [-1,0,1]:
                    q=a.sub(x+p*.109,.166)
                    q.use(4,'Jacquard')
                    d=.031
                    poly(q,'dbc893',0,0,.012,[(-d,y-.079),(0,y-.116),(d,y-.079),(0,y-.024)])

def cafe(u,b,k):
    site['boxes'].append([u,b,1.076,2.191,1.046])
    a=f.sub(u,b,k*pi/2)
    a.use(2,'Kopi tables')
    a.lathe(soot,0,0,[(.171,.285),(.201,.311),(.25,.11),(.284,.067),(.834,.054),(.854,.22)],10)
    a.lathe(nut,0,0,[(.851,.399),(.877,.422),(.904,.418),(.913,.409)],48)
    for s in [-1,1]:
        chair=a.sub(.749*s,.045*rng.random(),-s*pi/2+rng.uniform(-.14,.12))
        chair.use(2,'Deck chairs')
        chair.box(nut,0,.598,0,.459,.057,.455,.074)
        for i in [-1,1]:
            for j in [-1,1]:
                chair.rod(soot,(i*.247,j*.241,Y),(i*.183,j*.166,.584),.021)
            chair.rod(iron,(i*.193,-.186,.527),(i*.193,-.261,1.036),.022)
        for j in range(3):chair.box(nut,0,1.021-.085*j,-.266+j*.013,.415,.072,.045,.011)
        cup=a.sub(.16*s,.087*s,k*.45+s*.71)
        cup.use(4,'Kopi • thick porcelain')
        cup.lathe(pearl,0,0,[(.914,.053),(.92,.071),(.93,.084),(.934,.087),(.937,.082),(.929,.069),(.922,.045)],24)
        cup.lathe(cream,0,0,[(.923,.027),(.931,.031),(.943,.032),(.961,.041),(.994,.047),(1.014,.048),(1.016,.045),(1.014,.044),(.997,.043)],24)
        cup.lathe('4364595',0,0,[(1.002,.048),(1.005,.048)],24)
        cup.lathe('422b141',0,0,[(.993,.042),(.999,.044)],24)
        handle=lambda t:(s*(.039+.032*sin(pi*t)+.005*t),0,.953+.048*t)
        for j in range(10):cup.rod(cream,handle(.1*j),handle(.1*j+.1),.007,6)
        cup.rod('9997912',(-.115,.036,.941),(.053,.059,.933),.003,6)
        cup.rod('938e872',(.028,.056,.933),(.06,.061,.932),.008,8)
    a.box('5935223',-.018,.991,-.176,.164,.177,.114,.013)
    a.box('eddeca',-.014,1.082,-.178,.145,.09,.082)
    a.use(4,'Folded fans')
    for i in range(13):
        for sign in [-1,1]:
            p=1.091+.053*cos(i*.237)
            s=i*.0065-.036
            a.face(['eaded0','fff6e2'][i%2],[(-.082,-.177+s,1.103),(.056,-.177+s,1.103),(.061,-.171+sign*s,1.16+.023*cos(i*.4)),(-.085,-.174+sign*s,1.158+.045*sin(i*.4))])

paving()
for j,b in enumerate([4.623,15.159,27.346,41.776,56.141,69.485,82.626]):
    for k in [-1,1]:
        u=(-2.533 if b<40 else -2.228) if k<0 else min(4.356,3.019+b*.021)
        planter(u,b+.224*k,k,(j+(k>0))%2==0,.858+.354*rng.random())
for u,b,k,t in [(-3.802,8.393,1,1),(-3.693,10.467,1,0),(-3.461,19.046,1,2),(-3.447,21.121,1,0),(4.803,22.936,-1,2),(-3.079,37.078,1,1),(5.911,46.891,-1,0),(5.929,49.27,-1,1),(-3.371,51.693,1,2),(-3.297,61.698,1,0),(6.035,75.633,-1,1)]:
    rack(u,b,k,t)
for u,b,k in [(4.18,8.721,-1),(4.257,11.216,-1),(4.876,17.937,-1),(-3.324,24.261,1),(-3.316,30.672,1),(-3.354,33.11,1),(5.359,30.441,-1),(5.459,33.225,-1),(5.773,42.457,-1),(5.891,53.326,-1),(-3.096,45.146,1),(-3.103,47.681,1),(5.697,59.624,-1),(5.855,62.018,-1),(5.856,64.501,-1)]:
    cafe(u,b,k)
(HOME/'bussorah.json').write_text(json.dumps(site,indent=1)+'\n')
def shot(title,u,b,y,X,B,Y,mm):
    return title,f.p(u,b,y),f.p(X,B,Y),mm
save(h,'bussorah',[
    shot('street',.152,13.418,1.79,-2.98,7.37,1.096,31),
    shot('bag',-1.795,7.467,1.347,-3.748,8.339,1.184,51),
    shot('rack',-2.427,9.366,1.521,-3.72,8.984,1.18,47),
    shot('walk',1.051,19.738,1.481,-.212,4.271,1.678,23),
    shot('kopi',2.691,8.618,1.39,4.243,8.687,.76,39)])

