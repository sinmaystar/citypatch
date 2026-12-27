"""Museum at Campbell Lane & Clive Street. Blender background entry point.

Based on the architect's site plan, first through fourth floor plans, upper
roof plan, south elevation and section B-B. Exhibit rooms are an original
interpretation of the architecture. The geometric mural and temporary show
are new work, not reproductions of IHC's artworks or exhibition material.
"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from baoli import *
clear()
h=House('Campbell')
h.data={'ground':10/3};h.x=-3321;h.z=-3387
a=-.577
f=Edge(h,(.4375,.125),(.4375+cos(a),.125+sin(a)))
route=[(-21.6,-7.6),(-3.9,-12.2),(33.3,-33.9),(24.9,-2.2),(22,0)]
walls=[(-18.7,-5.932),(-11.621,-5.932),(-8.328,-7.78),(.523,-7.78),(18.779,-17.218),(31.941,-26.021),(30.439,-26.762),(-3.847,-11.932),(-21.437,-7.462)]
terrace=[(-21.325,-1.015),(-18.57,-1.015),(-18.57,-.168),(16.763,-.168),(16.763,-6.182),(22.568,-6.182),(22.568,-10.023),(25.239,-10.023),(30.866,-29.602),(-3.838,-11.898),(-21.325,-7.456)]
def linear(f,a,b):
    dx,dz=b[0]-a[0],b[1]-a[1]
    return f.sub(a[0],a[1],math.atan2(-dz,dx)),hypot(dx,dz)
def gallery():
    # Long visitor galleries span the three breaks in the facade staircase.
    # Services beyond the dark gallery wall are left as one closed volume.
    for k in range(3):
        y=ys[k+1];right=15.624 if k==0 else 16.945
        f.use(0,'Long galleries')
        f.box('a5937b8',(-21.043+right)/2,y-.159,-4.805,right+21.059,.318,5.732)
        f.box(cream,-21.153,y+1.852,-4.616,.331,4.374,6.42)
        if k<2:f.box(coal,(-21.1+right)/2,y+3.639,-4.79,21.1+right,.176,5.511)
        f.box(ice,-19.201,y+1.666,-1.311,4.552,3.816,1.448)
        wallStrip(f,black,-21.152,13.29 if not k else 25.6,y,y+4.028,-7.687,.32)
        if not k:f.box('705f475',16.184,6.897,-4.049,1.151,3.994,5.277)
        if k:
            f.box(ice,16.986,y+1.96,-5.218,.212,4.215,6.983)
        if k==1:
            f.box('d4caba8',21.105,9.366,-6.463,8.194,.367,9.7)
            f.box('706b618',21.377,13.294,-6.664,9.061,.51,10.072)
            f.box('5551528',23.356,11.382,-9.263,4.097,4.346,3.979)
        # Gallery lighting and small recessed information cases. The room
        # tells a three-stage story of migration, trade and living streets.
        for i in range(7):
            x=-17.422+4.824*i
            f.use(2,'Snoots and tracks')
            f.box(iron,x,y+3.479,-5.863,4.812,.074,.071)
            for d in [-.545,.461]:
                f.rod(iron,(x+d,-5.859,y+3.446),(x+d,-5.96,y+3.213),.072,8)
                f.rod(light,(x+d,-5.96,y+3.245),(x+d,-5.977,y+3.204),.064,8)
            f.box(iron,x,y+3.402,-7.143,4.666,.114,.104)
            f.box(light,x,y+3.383,-7.124,4.493,.098,.078)
            if i!=6 or k:
                # Illuminated case with a physical recess and backed glass.
                f.use(1,'Travelling exhibition')
                f.box(battens,x,y+1.733,-7.492,3.727,3.318,.287,.044)
                f.box(['5a3e32','3d4748','3b4a3f'][k],x,y+1.705,-7.317,3.407,3.048,.085)
                f.box(wood,x,y+.291,-6.998,3.573,.416,.777)
                f.box(black,x,y+.553,-6.998,3.698,.105,.864)
                for j in [-1,1]:
                    f.box(steel,x+j*1.746,y+1.717,-6.602,.041,2.39,.043)
                f.box(black,x,y+2.966,-6.993,3.569,.126,.933)
                f.box(candle,x,y+2.89,-7.104,2.891,.026,.241)
                f.use(2,'Plinths')
                f.box(chalk,x-.361,y+.827,-6.973,1.879,.453,.547)
                f.box('7c593a3',x+.921,y+.761,-6.846,.516,.321,.413)
                for j in range(6):
                    f.box('c8b8905',x+.912,y+.684+.035*j,-6.628,.353-.12*int(j==5),.011,.023)
                f.label('f4cb8a4',str(k+2)+' / 0'+str(i+1),x+1.285,y+2.595,-7.236,.343,.089,.028)
                for j in [-1,0,1]:
                    # Individually profiled enamel and cast metal vessels.
                    u=x-.344+.499*j
                    H=.745+.206*sin(i+k+j*2.38)
                    r=.169+.038*cos(i-2*j)
                    f.use(2,'Study vessels')
                    f.lathe(['a678462','a459323','829d916','b99b622'][(i+k+j)%4],u,-6.994,[(y+1.061+a*H,t*r) for a,t in [(0,.646),(.083,.705),(.171,.632),(.31,.891),(.55,1.1),(.641,.982),(.774,.565),(.809,.48),(.951,.488),(.97,.693),(1,.655),(1,.543),(.93,.363),(.84,.353)]],16)
                    for v,r0 in [(.069,.736),(.551,1.146),(.825,.485)]:
                        b=y+1.061+v*H
                        f.lathe(gold,u,-6.994,[(b-.014,r*r0),(b+.016,r*r0)],14)
            # Baked light pools across the stone as well as spot lamps.
            f.use(1,'Mullion ribbons')
            f.box(zinc,x,y+.139,-2.199,4.807,.275,.053)
            f.box(light,x,y+.231,-2.233,4.781,.026,.016)
        f.use(1,'Service lining')
        f.box('473e358',-19.375,y+1.853,-4.303,3.332,4.138,5.222)
        f.use(2,'Exhibition title')
        t=f.sub(-17.688,-4.742,pi/2)
        t.use(2,'Exhibition title')
        t.label(light,['PASSAGE','TRADE','STREETS'][k],0,y+1.819,.036,2.489,.281,.023)
        t.label('c8bb9c2','CAMPBELL    /    0'+str(k+2),0,y+1.431,.031,1.213,.087,.021)
        f.use(3,'Wayfinding')
        for i in range(4):
            if k==0 and i==3 or k==2 and not i:continue
            u=X[i]
            f.box(black,u,y+2.528,-2.193,1.43,.396,.058)
            t=f.sub(u,-2.238,pi)
            t.use(3,'Inside wayfinding').label(light,'GALLERY   '+str(k+2),0,y+2.524,0,.867,.141,.034)
        if k:
            f.box(ice,14.748,y+2.813,-5.066,.313,1.546,5.82)
        if k==2:
            t=f.sub(16.843,-4.771,-pi/2)
            t.use(1,'Gallery door')
            t.box(wood,0,y+1.197,.034,1.98,2.397,.07)
            t.use(2,'Gallery door')
            for j in [-1,1]:
                t.box(battens,.483*j,y+1.18,.079,.936,2.323,.064)
                t.box(gold,.15*j,y+1.204,.161,.039,.573,.078)
            t.label(gold,'THE  TERRACE',0,y+2.709,.042,1.581,.149,.028)

def envelope():
    # Rear service core and its two side elevations follow the irregular
    # parcel. The stepped profile avoids projecting into Campbell Lane.
    plan(f,[(-21.63,-7.38),(-3.89,-12.13),(32.871,-33.164),(25.512,-10.29),(23.814,-7.419),(21.446,-5.79),(21.405,-15.415),(13.073,-15.415),(13.073,-8.05),(-15.81,-8.05)],'8684798',-.194,17.415)
    plan(f,[(-21.6,-6.367),(-18.657,-6.367),(-18.657,-.548),(-21.829,-.548)],'a39e988',-.092,17.453)
    f.use(0,'Service core')
    f.box('6c6e6a8',-1.328,12.897,-7.843,28.647,9.514,.688)
    f.box('746f688',15.858,13.359,-11.497,12.221,8.303,7.709)
    f.box('67696c8',22.624,3.863,-9.117,1.154,8.889,9.124)
    f.box(cream,15.607,8.956,-10.828,9.889,.357,8.682)
    f.box('4043452',21.531,16.893,-12.245,6.761,1.547,5.826)
    plan(f,terrace,'6561598',17.197,17.759)
    plan(f,[(-18.857,-2.42),(-18.853,-6.01),(-5.686,-6.804),(-2.888,-10.139),(11.774,-16.409),(13.769,-11.584),(9.327,-8.043),(17.014,-6.811),(17.014,-2.384)],'4042422',20.61,20.94)
    f.use(0,'Garden pavilion')
    f.box('4347472',-1.377,19.104,-4.656,31.48,2.861,2.482)
    f.box('4347472',18.545,15.309,-6.722,3.622,4.428,1.257)
    f.box('32393a2',19.92,17.483,-5.612,8.745,.286,5.344)
    for u in [17.402,20.558,23.835]:
        f.box('5558542',u,15.31,-3.42,.181,4.443,.183)
        f.box('5558542',u,15.31,-6.577,.181,4.443,.183)
    f.box('3940422',-1.212,20.768,-4.608,35.301,.448,4.819)
    f.box('dfddd38',23.371,12.118,-5.907,1.291,1.832,.361)
    f.box('2528312',23.91,11.954,-8.341,2.282,13.991,3.793)
    f.box('42494b10',23.979,11.944,-7.448,2.016,13.945,2.056)
    for j in range(13):
        x=-17.5+j*2.752
        f.use(2,'Canopy and mullions')
        f.box(steel,x,19.396,-3.214,.134,3.37,.175)
        f.box('2839449',x+1.374,19.148,-3.328,2.641,2.621,.041)
        f.box(light,x+1.295,20.481,-3.716,2.458,.036,.099)
    for i in range(10):
        u=17.374+.883*i
        for k in range(5):
            f.use(1,'Cantilever over the portal')
            f.box(['b4b1ac8','bdbbb78','b6b4b38'][(k+3*i)%3],u,8.922+k*.986,-1.946,.864,.972,.242,.009)
    f.use(0,'Cantilever soffit')
    f.box('aba9a08',21.317,8.563,-2.429,8.946,.314,1.248)
    f.box('c2c1b68',25.45,10.991,-5.432,.461,4.891,6.589)
    f.box('9491898',21.393,8.443,-5.001,8.96,.344,6.034)
    f.box('8685878',21.413,10.981,-2.591,8.826,4.934,.951)
    for j in range(6):
        f.use(1,'Parapet returns')
        for k in range(5):f.box(['bebcb98','bebcb58','bbb9af8'][(j+k)%3],25.748,8.923+k*.986,-2.368-.913*j,.241,.978,.895)
    f.use(0,'V columns')
    for j in [-1,1]:
        q=f.sub(21.964,-6.663,pi/2)
        q.use(0,'V columns')
        rake(q,'a09c948',-.012,1.173,.092,j*2.71,8.435,.492,.75)
    for k in range(53):
        f.use(1,'Perforated end')
        f.box(steel,-20.579,4.57+k*.249,-.548,2.789,.128,.084)
    # Backlit fins and diamond panels on both lane elevations.
    for A,B in [((25.051,-7.955),(31.11,-29.116)),((32.405,-32.988),(-3.906,-12.377)),((-3.906,-12.377),(-21.361,-7.822))]:
        g,d=linear(f,A,B)
        g.use(0,'Party walls').box('c1c0ba5',d*.5,11.251,-.086,d,12.438,.17)
        g.box('9994888',d*.5,2.44,-.12,d,5.41,.238)
        g.box(iron,d*.5,5.031,0,d,.293,.16)
        for j in range(-2,math.ceil(d/4.36)):
            x=j*4.36
            for k in range(6):
                y=5.093+2.051*k
                for u,v in [(x,x+1.046),(x+1.046,x+4.36)]:
                    if v<=.01 or u>=d-.01:continue
                    t=max(0,u);q=min(d,v)
                    g.use(2,'Exterior panel joints')
                    for s in [-1,1]:
                        z=y+1.015*(1-s)
                        slope=2.04*s/(v-u) if u>x else 0
                        rake(g,steel,t,z+(t-u)*slope,.025,q,z+(q-u)*slope,.024,.057)
    # Thermal plant and discrete rooftop planting boxes.
    for i in range(4):
        g=f.sub(16.182+3.193*i,-15.51-2.133*i,.514)
        g.use(1,'Rooftop condensers')
        g.box('8187872',0,18.504,0,3.108,1.461,3.386)
        g.box('61656510',0,18.563,1.701,2.941,1.369,.125)
        for j in [-1,1]:
            for k in [-1,1]:
                g.lathe(steel, j*.737,k*.751,[(19.159,.668),(19.383,.631)],12)
                g.lathe(black, j*.737,k*.751,[(19.384,.607),(19.412,.607)],12)
    for a,b,c in [(L,R,0), (16.938,25.153,-1.79)]:
        top=17.785 if c==0 else 13.344
        f.use(0,'Garden edge').box(black,(a+b)*.5,top+.207,c-.656,b-a,.419,1.201)
        for j in range(round((b-a)/1.824)):
            grove(f,a+1.068+j*1.783,c-.638,top+.417,1+j)
    for u,b in [(14,-9.317),(17.573,-10.879),(20.791,-13.055),(23.66,-14.796),(27.369,-19.827),(22.999,-22.466),(20.781,-22.863),(27.456,-25.16),(7.806,-9.062),(2.871,-8.71)]:
        grove(f,u,b,17.74,abs(round(100*b)))
def grove(g,u,b,y,s):
    rng=Random(s)
    def var():return rng.random()-.5
    for k in range(6):
        x,y0=y+1.519+var()*.88,y+.426
        a=k*2.395
        v=u+cos(a)*.42;w=b+sin(a)*.421
        g.use(1,'Garden branches')
        g.rod('7266573',(u+.112*var(),b+.137*var(),y-.079),(v,w,x),.046,5,.014)
        for i in range(11):
            p0=(v+.588*var(),w+.668*var(),x+.647*var())
            g.use(2,'Glossy frangipani')
            g.rod('8c8b613',(v,w,x),p0,.013,4,.006)
            for k in range(8):
                q=a+k*1.8173
                U=cos(q);B=sin(q);l=.159+.121*rng.random()
                t=.171*var()+.095
                def on(s,d=0):return (p0[0]+U*s*l-B*d,p0[1]+B*s*l+U*d,p0[2]+t*s-.036*s*s+.021*int(d==0))
                g.face(['28503719','4b6f3519','67853919','45662919','30543319'][rng.randrange(5)],[on(0),on(.551,.05),on(1),on(.547,-.05)])
                if i<2 and k==4:g.box('d6d2a75',*tuple([p0[0],p0[2],p0[1]]),.079,.071,.044,.021)


diagram(f)
stairs(f)
entrance(f)
lobby(f)
gallery()
envelope()
fieldwork(f)
lights(f)
h.group['Attribution']='OpenStreetMap contributors. Indian Heritage Centre. Robert Greg Shand Architects and URBNarc.'
h.group['Extents']='Front stair bays, long galleries, tribune and threshold walkable. Display objects are original studies.'
def view(key,x,b,z,X,B,Z,lens,shift=0):
 return key,f.p(x,b,z),f.p(X,B,Z),lens,shift
save(h,'campbell',[
 view('approach',34.64,23.621,1.731,11.113,-1.63,5.251,22.042,.108),
 view('elevation',2.394,44.156,2.611,0,0,5.64,28.613,.112),
 view('entry',16.891,6.55,1.618,19.042,-1.235,3.367,17.437,.065),
 view('lane',29.026,9.447,1.776,11.018,-1.831,4.106,21.121,.123),
 view('corner',-23.943,10.713,1.744,-12.5,-1.814,4.013,19.418,.159),
 view('flight',1.706,-1.039,7.257,5.326,-1.126,8.738,15.734,.086),
 view('high',-.11,-1.148,14.842,-7.018,-.612,11.841,16.24,.071),
 view('lobby',19.147,-3.479,2.442,10.426,-4.793,2.798,19.199),
 view('tribune',18.997,-2.665,2.561,19.238,-10.763,4.871,18.082,.049),
 view('gallery',14.054,-4.27,7.336,1.849,-5.318,7.433,19.523),
 view('carving',17.968,1.956,2.498,18.838,-1.054,3.736,23.153),
 view('garden',28.966,-1.672,22.56,20.216,-6.012,13.494,18.383),
 view('rear',38.415,-66.55,11.143,8.081,-11.467,7.412,32.967),
 view('drone',43.611,22.144,48.522,8.022,-6.049,7.761,33.716,.022)])

