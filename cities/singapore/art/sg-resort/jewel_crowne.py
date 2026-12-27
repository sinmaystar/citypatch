"""WOHA's two separate hotel volumes, beside the T3 public connector.

The main wing spans the approach roads. The 2016 wing is much shorter
in plan and deeper in section. The batik sunscreen has actual twisted
ribbons and the smaller building has rows of displaced metal fins. No
hotel photographs, logos or room plans are embedded.
"""
from jewel_common import *
from jewel_market import sign
from jewel_terminals import facade,lites,oxide,shale,creamStone,backlit

# Separate the high-frequency metal lattice from the massing. It is
# screened by Jewel's mezzanine floors while the player is in the atrium.
plinths=Kit('Apron / T3 Crowne Plaza and Jewel Wing',2641)
layers=Kit('Apron / T3 guest suites and tropical decks',787,False)
lace=Kit('Apron / T3 folded aluminium batik screen',631,False)
close=Kit('Apron / T3 petal ribs and planter hangers',225,False)
cove=Kit('Lamps / T3 Crowne Plaza letters and lights',506,False)
reception=Kit('Apron / T3 brass and millwork',96,False)
reception.units=2048
silverSkin=surface('Hotel / folded satin aluminium',0xC4C4BB,56,.38,.372)
meshDark=surface('Hotel / deep oxidised mesh',0x584C44,57,.352,.297)
louver=surface('Hotel / powder coated corridor blades',0x433F3C,57,.432,.151)
goldFoil=surface('Hotel / gold anodised reveals',0xB78243,57,.374,.296)
smoked=surface('Hotel / low emissivity panes',0x2E4854,58,.149,.667)
poolTile=surface('Hotel / dark turquoise lap pool',0x1C6867,59,.18,.386)
maroon=surface('Hotel / magenta tile',0x862653,57,.36,.108)
beige=surface('Hotel / bronze balustrade trim',0xAA8767,57,.407,.186)
teal=surface('Hotel / pool garden edging',0x21473C,57,.733,.005)
lavender=surface('Hotel / glazed violet ceramic',0x5F5263,57,.29,.183)
rose=surface('Hotel / accent planting',0xB75156,57,.634,.02)
fabrics=[charcoal,lavender,beige,slate,silver,meshDark]
velour=surface('Hotel / merlot mohair',0x773147,63,.668,.026)
denim=surface('Hotel / aubergine weave',0x635462,63,.749,.011)
cord=surface('Hotel / satin welting',0xAA7281,63,.446,.083)
wallnut=surface('Hotel / veneered walnut',0x713C23,64,.431,.054)
creamWare=surface('Hotel / matt ceramic',0xCED3C4,65,.538,.073)
darkTea=surface('Hotel / ebonised door',0x402920,64,.448,.073)
reed=surface('Hotel / golden teak',0x8B5734,64,.396,.086)
capiz=surface('Hotel / satin shell',0xDBD1B2,65,.342,.106)
enamel=surface('Hotel / patinated leaf',0x215246,65,.342,.161)
leafBronze=surface('Hotel / aged bronze',0xA67744,65,.283,.482)
galleryStone=[surface('Hotel / polished stone '+str(i+1),c,66,.325,.101)
              for i,c in enumerate((0xBCA588,0xB49C82,0xAE9987,0xCAB798,0x8D795F))]
P=pivot(-115.932,0,221.444,.02322)
E=pivot(-120.439,0,110.371,.0235)
y0=13.287
y1=39.923

def offset(p,x,z,turn=0):
    u,_,v=p(x,0,z)
    a,_,b=p(x+1,0,z)
    return pivot(u,0,v,atan2(b-v,a-u)+turn)
def letteringAt(p,label,h,z,w,H,x=0,style='way'):
    a=p(x,h,z);b=p(x+1,h,z)
    sign(label,a,atan2(b[2]-a[2],b[0]-a[0]),w,H,style)
def cladBlock(p,x,z,w,d,b,t,col,roof=None):
    plinths.box(col,x,(b+t)*.5,z,w,t-b,d,p)
    solid(p,x,z,w,d,b,t)
    if roof:plinths.box(roof,x,t+.037,z,w+.262,.069,d+.232,p)
def sprout(p,x,h,z,kind,sx,sy):
    pt=p(x,h,z)
    palms.append([round(r,3) for r in pt]+[kind,round(sx,3),round(sy,3)])

def blade(g,p,col,x,y,dx,dy,rad=.204,curl=1.):
    # Twist the blade about its own axis. The short polished faces
    # catch light independently as the player travels past the screen.
    L=hypot(dx,dy)
    def section(t,s):
        w=(.024+rad*sin(pi*t)**.764)*(s-.5)
        a=.011+curl*(t-.509)*3.174
        turn=w*cos(a)
        return p(x+t*dx-dy*turn/L,y+t*dy+dx*turn/L,-.067+w*sin(a))
    g.patch(col,4,1,section,True)

def lacework(q,w,openings):
    n=round(w/1.938)
    rows=14
    pitch=w/n;rise=(y1-y0)/rows
    eyes=[]
    for x,y,rx,ry,a in openings:
        c,s=cos(a),sin(a)
        eyes.append((x,y,rx,ry,c,s))
        def contour(t,side):
            u=rx*t
            v=side*ry*(1.-t*t)*(.941+.059*cos(t*pi))
            return q(x+c*u-s*v,y+s*u+c*v,-.088)
        for side in [-1,1]:
            layers.rail(meshDark,23,.098,lambda t:contour(t*2-1,side))
            lace.rail(polished,23,.043,lambda t:tuple(a0+b0 for a0,b0 in zip(contour(t*2-1,side),(0,.061,0))))
    def clear(x,y):
        for X,Y,rx,ry,c,s in eyes:
            u=((x-X)*c+(y-Y)*s)/rx
            if abs(u)>=1:continue
            v=((y-Y)*c-(x-X)*s)/ry
            if abs(v)<(1.-u*u)*(.941+.059*cos(pi*u)):return False
        return True
    def cut(x,y,X,Y):
        a=clear(x,y);b=clear(X,Y)
        if not a and not b:return None
        if a and b:return (x,y,X,Y)
        u=0.;v=1.
        for k in range(7):
            m=.5*(u+v)
            if clear(mix(x,X,m),mix(y,Y,m))==a:u=m
            else:v=m
        dx=mix(x,X,u);dy=mix(y,Y,u)
        if a and hypot(dx-x,dy-y)>.026:return (x,y,dx,dy)
        if b and hypot(dx-X,dy-Y)>.026:return (dx,dy,X,Y)
        return None
    def tie(u,v,x,y):
        span=cut(u,v,x,y)
        if not span:return
        a,b,X,Y=span
        close.rod(seal,q(a,b,.021),q(X,Y,.021),.026,sides=3)
    for i in range(n):
        U=-w/2+(i+.5)*pitch
        for j in range(rows):
            h=y0+(j+.5)*rise
            for dx,dz in [(-1,-1),(-1,1),(1,-1),(1,1)]:
                edge=cut(U,h,U+dx*pitch*.5,h+dz*rise*.5)
                if edge:
                    x,y,X,Y=edge
                    blade(lace,q,silverSkin,x,y,X-x,Y-y,.351,dx*dz)
            if i<n-1:
                edge=cut(U,h,U+pitch,h)
                if edge:
                    x,y,X,Y=edge
                    blade(lace,q,silverSkin,x,y,X-x,Y-y,.247,(-1)**j)
            if not j%2:tie(U-.5*pitch,h-.5*rise,U+.5*pitch,h-.5*rise)
            if not i%2:tie(U-.5*pitch,h-.5*rise,U-.5*pitch,h+.5*rise)
    for s in (-1,1):
        plinths.box(silverSkin,s*w*.5,(y0+y1)*.5,0,.119,y1-y0,.168,q)
    for h in (y0,y1):plinths.box(silverSkin,0,h,0,w,.114,.176,q)

def facadeRow(q,w,n):
    # One reveal and a pair of staggered slats per room. Glass is
    # recessed far enough to read through the outer perforated layer.
    plinths.sheet(smoked,-w*.5,w*.5,y0-.081,y1,-.117,q)
    for j in range(n+1):
        x=(j/n-.5)*w
        plinths.box(goldFoil if j%3 else bronze,x,26.583,-.098,.396,26.55,.219,q)
        layers.box(charcoal,x+.218,26.577,-.099,.053,26.487,.342,q)
        if j<n:layers.box(steel if j%3 else oxide,x+.5*w/n,26.562,-.091,.081,26.417,.119,q)
    for i in range(8):
        h=mix(y0,y1,i/7)
        plinths.box(shale,0,h,-.168,w,.261,.373,q)
        layers.box(oxide,0,h+.121,-.358,w,.066,.037,q)

def passage(q,w,n):
    # The open-air galleries face the pool court. Their flower boxes use
    # alternating glazed ceramic panels under a thin silver top rail.
    plinths.sheet(smoked,-w*.5,w*.5,y0+.011,y1-.127,1.616,q)
    for j in range(n):
        x=((j+.5)/n-.5)*w
        for k in range(7):
            y=mix(y0,y1,k/7)
            layers.box(louver,x,y+1.348,1.489,1.142,2.709,.265,q)
            layers.box(honey if noise(j*251+k)>.164 else wallnut,x,y+1.312,1.336,1.013,2.608,.123,q)
            close.box(brass,x+.317,y+1.113,1.243,.108,.303,.074,q)
            close.box(stainless,x+.248,y+1.11,1.198,.17,.048,.029,q)
            # A recessed suite window and woven screen face each
            # open-air corridor. The bronze front plate shields glare.
            layers.box(shale,x+1.131,y+1.769,1.528,.76,1.238,.12,q)
            layers.box(louver,x+1.131,y+1.755,1.448,.64,1.113,.077,q)
            for m in [-1,0,1]:
                close.box(silver,x+1.131,y+1.761+m*.314,1.384,.686,.053,.119,q)
            cove.box(glow,x-.785,y+1.963,1.427,.149,.345,.117,q)
            close.box(bronze,x-.786,y+1.963,1.363,.086,.417,.067,q)
            layers.box(fabrics[(j*7+k*5)%6],x,y+.191,-.128,w/n-.015,.688,.618,q)
            if (k+j)%3==1:
                sprout(q,x,y+.594,-.113,5,1.28,.643)
                close.box(teal,x,y+.617,-.111,w/n,.194,.536,q)
        if j%2==0:
            layers.rod(charcoal,q(x+.697,y0,-.042),q(x+.697,y1,-.042),.181,sides=7)
    for i in range(8):
        h=mix(y0,y1,i/7)
        plinths.box(cream,0,h-.108,.827,w,.227,2.38,q)
        if i==7:break
        layers.box(stainless,0,h+1.156,-.317,w,.084,.079,q)
        close.box(honey,0,h+.617,-.276,w,.057,.08,q)
        for j in range(n):
            x=((j+.5)/n-.5)*w
            layers.box(steel,x-.703,h+.851,-.366,.061,.733,.086,q)
            layers.box(anodised,x-.711,h+.638,-.345,.13,.125,.092,q)
            close.box(led,x,h+2.831,1.11,.697,.089,.076,q)
    solid(q,0,-.01,w,.225,y0,y1+.181)

def plantRoom(p,w,d,Y,x,z):
    plinths.box(shale,x,Y+.827,z,w,1.621,d,p)
    plinths.box(oxide,x,Y+1.663,z,w+.213,.151,d+.238,p)
    for k in (-1,1):
        for y in (.374,.778,1.163):
            layers.box(meshDark,x,Y+y,z+k*d*.5,w-.077,.221,.161,p)
    n=max(2,round(w/2.681))
    for j in range(n):
        u=x+((j+.5)/n-.5)*w
        layers.rod(charcoal,p(u,Y+1.726,z),p(u,Y+1.813,z),.824,sides=10,caps=True)
        layers.rod(steel,p(u,Y+1.819,z),p(u,Y+1.918,z),.37,sides=8,caps=True)
    solid(p,x,z,w,d,Y,Y+1.911)


def originalWing():
    # Preserve a vehicle channel below the guest-room deck. T3
    # Departure Drive enters under the NE overhang and exits on the east.
    cladBlock(P,-19.978,-23.317,8.367,60.277,3.316,12.929,meshDark)
    for i in range(124):
        z=-53.164+i*.4818
        h=8.164
        layers.box(goldFoil if i%4==0 else louver,-15.672,h,z,.294,9.262,.112,P)
        if i%9==4:
            layers.box(anodised,-15.463,9.537,z,.187,.986,.312,P)
            cove.box(glow,-15.338,9.53,z,.092,.77,.075,P)
    for y in (4.713,6.628,11.788):
        layers.box(stainless,-15.491,y,-23.319,.193,.11,60.23,P)
    # A real opening leads into the ground floor reception room.
    vestibule()
    for i in (-1,1):
        for j in range(11):
            if i>0 and j<5:continue
            x=20.742*i;z=-51.651+j*10.074
            plinths.rod(shale,P(x,3.378,z),P(x,12.937,z),.327,.626,8,True)
            solid(P,x,z,.815,.813,3.368,12.835)
    # Column clearances are checked against the surveyed traffic envelope.
    for i in range(21):
        x=-24.+i*1.921
        if abs(x+4.486)<3.281:continue
        if -13.296<x< -7.94:
            layers.box(goldFoil,x,6.426,53.364,.117,4.557,.368,P)
        else:
            layers.box(goldFoil,x,8.319,53.364,.117,8.407,.368,P)
    plinths.box(anodised,-4.,9.86,53.734,39.194,.193,.932,P)
    for sign0 in (-1,1):
        plinths.box(anodised,-4.485+sign0*11.362,6.38,53.734,17.097,.193,.932,P)
    plinths.box(honey,-4.486,9.116,53.577,39.936,1.791,.421,P)
    letteringAt(offset(P,-1.942,53.912,pi),'C H A N G I   A I R P O R T',9.169,-.179,9.9,.699)
    # Level 3 restaurant deck and central open-air pool.
    cladBlock(P,0,0,50.384,110.463,12.946,y0,shale,slate)
    for i in range(42):
        z=-53.381+i*2.569
        layers.box(cream,0,12.892,z,50.299,.146,.356,P)
        if i%4==0:cove.box(led,9.278,12.818,z,12.677,.043,.241,P)
    for x,z,w,d in [(-18.139,.191,9.969,106.157),(18.058,15.973,10.169,74.729),
                    (18.059,-48.15,10.14,9.75),(0.,48.733,26.304,9.417),
                    (0.,-48.356,26.437,9.778)]:
        cladBlock(P,x,z,w,d,y0+.067,y1-.173,shale,oxide)
    for s in (-1,1):
        x=s*23.142
        q=offset(P,x,0,s*pi*.5)
        if s<0:
            facadeRow(q,106.511,25)
            passage(offset(P,-11.372,0,pi*.5),88.247,21)
            lacework(offset(P,-25.19,0,-pi*.5),110.456,[(-34.631,27.371,12.778,5.992,-.282),
                      (26.318,24.56,17.478,6.719,.184)])
        else:
            facadeRow(offset(q,15.973,0),74.729,18)
            facadeRow(offset(q,-48.15,0),9.75,2)
            passage(offset(P,11.116,10.951,-pi*.5),64.649,15)
            lacework(offset(P,25.19,0,pi*.5),110.459,[(25.977,27.91,18.524,3.419,.211),
                 (-32.549,25.82,16.246,8.886,-.257),(-48.354,34.117,5.851,4.298,.437)])
        facadeRow(offset(P,0,53.581*s,pi if s>0 else 0),46.419,11)
        lacework(offset(P,0,55.245*s,pi if s>0 else 0),50.369,[(3.68,28.171,15.41,4.94,-.259)])
        passage(offset(P,0,41.408*s,0 if s>0 else pi),22.116,6)
        x=s*19.183
        for j in range(3):
            z=j*17.432-6.592
            plantRoom(offset(P,x,z,pi*.5),7.711,3.46,y1,0,0)
    plinths.box(oxide,18.441,y1-.088,-32.445,9.612,.573,22.117,P)
    for j in range(7):
        y=y0+j*(y1-y0)/7
        plinths.box(silver,17.241,y-.141,-32.281,3.447,.299,22.364,P)
        layers.box(fabrics[j%6],19.132,y+.239,-32.233,.398,.757,22.18,P)
        layers.box(stainless,19.107,y+1.25,-32.233,.051,.071,22.341,P)
        if j%2==0:
            for z in (-41.,-33.,-25.):sprout(P,19.127,y+.648,z,5,1.17,.736)
    for z in (-41.31,-25.153):
        plinths.rod(shale,P(18.865,y0,z),P(18.865,y1,z),.323,sides=8)
    # A planted lap pool between the inward-facing room galleries.
    plinths.box(quartz,1.214,13.419,-4.67,16.47,.142,53.814,P)
    # The coping sits 58 mm above the water. A narrow gutter runs
    # between two limestone strips along the long edge.
    plinths.box(poolTile,1.217,13.533,-4.669,15.214,.107,52.506,P)
    for s in (-1,1):
        x=1.217+s*7.731
        layers.box(creamStone,x,13.533,-4.669,.25,.222,52.795,P)
        layers.box(louver,x+s*.187,13.532,-4.669,.114,.053,52.795,P)
        layers.box(creamStone,x+s*.361,13.529,-4.669,.238,.197,52.941,P)
        layers.box(creamStone,1.217,13.537,-4.669+s*26.378,15.214,.207,.25,P)
    for i in range(7):
        z=(i-3)*7.827-4.692
        for s in (-1,1):
            x=3.994*s+.884
            if (i+s)%3:continue
            plinths.rod(quartz,P(x,13.468,z),P(x,13.821,z),1.628,sides=11,caps=True)
            layers.rod(teal,P(x,13.795,z),P(x,13.858,z),1.503,sides=10,caps=True)
            sprout(P,x,13.828,z,3,.617,.861+noise(i+79)*.241)
            sprout(P,x+.623,13.84,z,17,.813,.641)
        for x in (-8.471,9.833):
            for d in (-1,1):
                layers.box(wallnut,x+.407*d,13.541,z,.067,.392,2.578,P)
            layers.box(honey,x,13.715,z,.937,.122,2.784,P)
            layers.box(cream,x,13.863,z+.451,.892,.183,1.862,P)
            recline=.683+.233*noise(x+z)
            neck=lambda u,h,v:P(x+u,13.846+cos(recline)*h-sin(recline)*v,z-.461+sin(recline)*h+cos(recline)*v)
            layers.box(honey,0,-.114,-.471,.938,.082,.927,neck)
            layers.box(cream,0,0,-.471,.89,.151,.925,neck)
            layers.box(silver,0,.115,-.798,.824,.111,.231,neck)
    for i in range(8):
        z=(-1 if i<4 else 1)*(31.993+(i%4)*2.637)
        x=8.443*(2*noise(78+i)-1)
        sprout(P,x,13.376,z,3,.618,1.198)
        for j in range(7):sprout(P,x+noise(85+i*7+j)*3.-1.5,13.378,z+noise(85+j)*2.-1.,5,.971,.961)
    # Simple illuminated lettering within the cut-out at the north end.
    q=offset(P,25.34,-48.071,pi*.5)
    plinths.box(backlit,0,34.527,0,7.811,5.327,.212,q)
    for i,label in enumerate(('CROWNE','PLAZA')):
        letteringAt(q,label,34.971-i*1.713,-.148,7.463,1.708,0,'serif')
    layers.box(maroon,0,36.789,-.111,7.812,.694,.071,q)

def extension():
    b,t=8.673,45.556
    # The ten-storey wing floats above a dark, recessed transfer storey.
    cladBlock(E,0,0,30.646,14.379,3.643,b,louver)
    for i in (-1,1):
        for x in (-11.713,-3.295,4.769,11.378):
            a=E(x,4.008,i*5.174)
            c=E(x,b-.134,i*6.344)
            plinths.rod(meshDark,a,c,2.178,3.516,5,True)
        q=offset(E,0,i*10.58,pi if i>0 else 0)
        layers.box(charcoal,0,6.346,1.311,9.627,1.739,.154,q)
        letteringAt(q,'C R O W N E   P L A Z A',6.313,1.159,8.79,.816)
    cladBlock(E,0,0,38.117,18.011,b,t-1.817,smoked,oxide)
    for i,(w,x,z,a,n) in enumerate([(41.012,0,-10.414,0.,11),(21.038,20.451,0,.5*pi,6),
                      (41.017,0,10.414,pi,11),(21.028,-20.464,0,-pi*.5,6)]):
        q=offset(E,x,z,a)
        # Fins are independent, not flat stripes. The long east and
        # west faces expose the inner screen in the gap between blades.
        for j in range(n+1):
            u=w*(j/n-.5)
            pitch=w/n
            for sign0 in (-1,1):
                if sign0==1 and j==n or sign0==-1 and not j:continue
                h=t+.911*noise(j+17*i+11*sign0)
                x1=u+sign0*(.387 if i%2==1 else .571)
                plinths.box(meshDark,x1,(h+b)*.5,.57,.106,h-b,1.364,q)
                layers.box(goldFoil if j%4==2 else shale,x1,(h+b)*.5,-.125,.125,h-b,.079,q)
                if i%2==0 and sign0<0:
                    for k in range(9):
                        if noise(k*251+87*j+391*i)<.682:continue
                        y=b+.297+k*3.48
                        layers.box(teal,u,y,.22,1.119,.284,.713,q)
                        sprout(q,u,y+.141,.129,5,.646,.613)
                        for m in range(5):
                            layers.box(rose if m%3==0 else teal,u+.192*(m-2),y+.491,.082,.149,.197,.137,q)
            if j==n:continue
            layers.box(louver,u+.51*pitch,(t+b)*.5,.993,.174,t-b,.557,q)
            if i%2==1:
                for k in range(8):
                    x2=u+(k+.5)*pitch/8
                    close.sheet(shale,x2-.046,x2+.046,b,t-.62,.174,q)
        for j in range(11):
            h=mix(b,t-1.852,j/10)
            plinths.box(louver,0,h,.754,w,.234,1.366,q)
            layers.box(anodised,0,h+.141,.328,w,.061,.176,q)
        plinths.box(meshDark,0,t-1.294,.634,w,1.393,1.578,q)
        layers.box(stainless,0,b-.176,.209,w,.064,.338,q)
    plantRoom(E,9.451,5.728,t-1.642,-7.497,0)
    plantRoom(E,8.947,5.723,t-1.634,6.457,0)
    # Enclosed, elevated cross connection over the vehicle ramps.
    u=-134.062
    cladBlock(identity,u,143.31,4.418,45.925,12.692,16.432,lites,stainless)
    for x in (-1,1):
        plinths.box(beige,u+2.21*x,13.116,143.28,.2,.894,45.951)
        for j in range(19):layers.box(steel,u+2.22*x,14.901,121.4+j*2.431,.117,3.143,.144)

def build():
    originalWing()
    extension()


def vestibule():
    """Ground floor entry facing T3. Timber mosaic and varied granite
    courses are a study of WOHA's hotel imagery. Furniture layout is
    purpose-built for free walking and a continuous accessible route.
    """
    q=offset(P,-4.485,53.363,pi)
    H=4.18
    cladBlock(q,0,31.733,39.963,30.458,3.016,12.93,lites)
    for s in (-1,1):
        if s<0:
            cladBlock(q,s*15.461,8.249,9.056,16.516,3.013,12.91,lites)
        else:
            # The other side contains a public stair from T3 L2.
            hotelLink(q,H)
        # Bronze fins frame the entrance. Two low glass panels are
        # outside a 5.5 m clear opening.
        cladBlock(q,s*6.84,.096,8.151,.171,4.01,8.419,smoked)
        layers.box(brass,s*2.771,6.283,.048,.139,4.169,.419,q)
        layers.box(charcoal,s*6.881,5.731,.511,8.217,.114,.811,q)
        for j in range(5):
            layers.box(polished,s*(2.784+j*1.989),6.246,.084,.088,4.12,.332,q)
    cladBlock(q,0,8.267,21.986,16.533,8.431,10.101,seal)
    cladBlock(q,-4.277,8.269,13.437,16.533,10.101,12.893,lites)
    cladBlock(q,0,.097,5.644,.161,7.283,8.431,lites)
    # Mitre the arrival-floor stone at the surveyed T3 door line.
    # A straight, continuous level avoids a 91 mm step at the junction.
    cladBlock(q,-.171,8.249,22.288,16.498,2.973,H,quartz)
    cladBlock(q,.165,-3.962,21.874,7.924,2.783,H,slate)
    a,b=q(2.9755,0,-7.924),q(9.2865,0,-7.924)
    atDoor=lambda p:(p[0]-(292.573-p[2])*tan(.02322),292.573)
    path=[a[::2],b[::2],atDoor(b),atDoor(a)]
    plinths.shaft(slate,path,2.754,H)
    obstacle(path,2.754,H)
    for x in (3.141,9.113):
        layers.box(anodised,x,H+.019,-12.964,.073,.032,10.077,q)
        layers.box(cream,x+.155,H+.019,-12.964,.197,.032,10.077,q)
    for j in range(3):
        z=-17.761+j*.114
        layers.box(stainless,6.131,H+.011,z,5.06,.021,.069,q)
    for i in range(3):
        y=4.009-i*.171
        x=-.128+i*.353
        cladBlock(q,x,-8.347-i*.398,6.243-i*.713,.391,3.151,y,slate)
    # Floating rain canopy and the outer row of silver louvres.
    plinths.box(louver,0,7.452,-2.594,14.458,.263,5.429,q)
    plinths.box(anodised,0,7.517,-5.324,14.537,.811,.23,q)
    letteringAt(q,'C R O W N E   P L A Z A',7.512,-5.468,9.442,.678)
    for i in range(19):
        x=(i-9)*.746
        layers.box(honey,x,7.261,-2.591,.571,.128,5.361,q)
        if i%3==1:
            cove.box(led,x,7.172,-2.936,.113,.031,4.452,q)
    for s in [-1,1]:
        x=s*6.911
        plinths.rod(steel,q(x,H,-4.757),q(x,7.464,-4.757),.165,sides=8)
        solid(q,x,-4.757,.311,.329,H,7.487)
        for j in range(3):
            x=s*(5.163+j*1.49)
            p=offset(q,x,-1.216)
            reception.rod(darkTea,p(0,H,0),p(0,H+.089,0),.414,.425,23,True)
            reception.rod(anodised,p(0,H+.083,0),p(0,H+.818,0),.424,.562,23)
            reception.rod(leafBronze,p(0,H+.819,0),p(0,H+.849,0),.564,.557,23)
            reception.rod(anodised,p(0,H+.849,0),p(0,H+.884,0),.557,.53,23)
            reception.rod(darkTea,p(0,H+.817,0),p(0,H+.864,0),.523,.553,23,True)
            sprout(q,x,H+.854,-1.216,17,.717,.801)
            # Lobed understory leaves hide the pruned stems behind
            # the rim and break up the silhouette from the driveway.
            for k in range(13):
                a=k*2.4+x
                L=.536+.218*noise(k*7.031+x)
                Y=.441+.163*noise(k+x*23)
                def leaf(t,w):
                    r=.267+L*t*.714
                    width=(w-.5)*.263*sin(pi*t)**.778
                    h=H+.857+Y*(.837*sin(pi*t*.921)+.127*t)-abs(width)*.341
                    return p(r*cos(a)+width*sin(a),h,r*sin(a)-width*cos(a))
                reception.patch(enamel if k%3 else teal,6,2,leaf)
            solid(q,x,-1.216,.967,.977,H,H+.875)
    # Polished strip floor. The collision plane is one level
    # across every stone, below the thin daylight and grout strips.
    for j in range(61):
        z=(j+.5)*.268
        n=5+j%2
        for i in range(n):
            x=-10.841+(i+.5)*21.682/n
            k2=int(9*noise(j*112+i))
            col=(slate,seal,plinth,plinth,bronze,slate,quartz,quartz,quartz)[k2]
            close.box(col,x,H+.013,z,21.682/n-.011,.009,.261,q)
    # Hanging brass-lined timber baffles and wall-mounted leaf shapes.
    for i in range(26):
        x=(i-12.5)*.813
        layers.box(charcoal,x,8.372,8.16,.784,.136,16.299,q)
        if i%5==0:cove.box(led,x,8.264,8.16,.067,.093,15.667,q)
    for s in (-1,1):
        wall=offset(q,s*10.767,8.229,-s*pi*.5)
        for i in range(0 if s<0 else 16,89):
            u=(i-44)*.182
            layers.box(reed if i%5 else wallnut,u,6.171,.022,.179,4.017,.094,wall)
        for i in range(0 if s<0 else 1,5):
            frondInlay(wall,-6.411+i*3.206,5.247,2.971,.642,1 if i%2 else -1)
            frondInlay(wall,-6.411+i*3.206,6.972,2.971,.642,-1 if i%2 else 1)
            reception.box(leafBronze,-6.411+i*3.206,4.311,-.051,3.204,.038,.044,wall)
        for i in range(3):
            # Small waiting alcoves with a long seat, brass table
            # and dropped circular reading fixture.
            a=offset(q,s*7.92,3.469+i*4.445,-s*pi*.5)
            banquette(a,H)
            solid(a,0,0,3.131,.949,H,H+1.24)
            close.rod(brass,a(0,H,-1.583),a(0,H+.573,-1.583),.079,sides=8)
            reception.rod(darkTea,a(0,H,-1.583),a(0,H+.051,-1.583),.238,.214,sides=17,caps=True)
            reception.rod(leafBronze,a(0,H+.527,-1.583),a(0,H+.579,-1.583),.379,.492,sides=21)
            layers.rod(quartz,a(0,H+.557,-1.583),a(0,H+.631,-1.583),.493,sides=21,caps=True)
            reception.rod(leafBronze,a(0,H+.578,-1.583),a(0,H+.59,-1.583),.497,sides=21)
            solid(a,0,-1.583,.936,.912,H,H+.632)
            posy(a,H+.631,-1.58)
            layers.rod(backlit,a(0,H+2.94,-1.57),a(0,8.404,-1.57),.029)
            layers.rod(leafBronze,a(0,H+2.726,-1.57),a(0,H+3.027,-1.57),.427,.108,22,True)
            reception.rod(capiz,a(0,H+2.733,-1.57),a(0,H+2.787,-1.57),.429,.371,22)
            reception.rod(darkTea,a(0,H+3.024,-1.57),a(0,H+3.086,-1.57),.112,.098,12,True)
            cove.rod(led,a(0,H+2.71,-1.57),a(0,H+2.734,-1.57),.383,sides=20,caps=True)
    layers.box(rail,0,6.244,16.317,21.934,4.263,.325,q)
    for i in range(86):
        x=(i-42.5)*.251
        close.box(reed if i%7 else wallnut,x,6.244,16.112,.218,4.227,.099,q)
        if i%10==2:
            reception.box(leafBronze,x-.121,6.244,16.054,.011,4.018,.028,q)
    for y in (4.438,8.034):
        reception.box(leafBronze,0,y,16.031,21.637,.022,.036,q)
        cove.box(glow,0,y-.023,16.034,21.473,.009,.026,q)
    letteringAt(q,'C R O W N E     P L A Z A',6.842,15.998,6.841,.646)
    letteringAt(q,'C H A N G I   A I R P O R T',6.282,15.991,3.498,.208)
    # Raised front ledge for travellers. The operating surface behind
    # it is lower, with clear space to stand at each of three terminals.
    layers.box(louver,0,H+.553,12.534,8.734,1.023,.891,q)
    layers.box(wallnut,0,H+1.076,12.184,8.807,.198,.218,q)
    layers.box(creamStone,0,H+1.157,12.211,8.909,.106,.468,q)
    layers.box(reed,0,H+.985,12.972,8.838,.096,.971,q)
    layers.box(darkTea,0,H+.133,12.067,8.711,.223,.149,q)
    reception.box(leafBronze,0,H+.219,11.979,8.737,.023,.018,q)
    cove.box(glow,0,H+.934,12.017,8.772,.019,.041,q)
    layers.box(brass,0,H+1.067,11.998,8.817,.046,.027,q)
    solid(q,0,12.716,8.846,1.492,H,H+1.21)
    for i in range(28):
        x=(i-13.5)*.305
        reception.box(leafBronze,x,H+.572,12.043,.062,.824,.084,q)
    for x in [-2.635,0.,2.635]:
        # The outer monitors angle towards the operator so the guest
        # has a clear sightline. Keyboards remain square to the desk.
        direction=1 if x>0 else -1 if x<0 else 0
        monitor=offset(q,x+.375*direction,12.714,direction*pi*.1)
        reception.box(shale,0,H+1.405,0,.587,.384,.061,monitor)
        reception.box(steel,0,H+1.174,-.016,.084,.215,.126,monitor)
        reception.box(anodised,0,H+1.065,-.024,.314,.064,.215,monitor)
        reception.box(charcoal,x,5.237,13.319,.461,.044,.171,q)
        reception.box(darkTea,x+.316,5.218,13.294,.151,.008,.218,q)
        def mouse(s,t):
            h=sin(.5*pi*t)
            d=cos(.5*pi*t)
            return q(x+.316+.038*cos(tau*s)*d,5.222+.044*h,13.317+.06*sin(tau*s)*d)
        reception.patch(louver,11,4,mouse)
        reception.rod(steel,q(x+.316,5.259,13.288),q(x+.316,5.265,13.306),.005,sides=5)
        reception.rail(louver,8,.0037,lambda t:q(x+.056*sin(2*tau*t),5.227+.017*sin(pi*t),12.764+.491*t),4)
        reception.box(darkTea,x,5.24,13.205,.44,.022,.064,q)
        reception.box(louver,x-.02,5.262,13.22,.129,.019,.032,q)
        for j in range(4):
            for d in range(13):
                reception.box(seal,x+(d-6)*.034,5.259,13.319+(j-1.5)*.038,.027,.014,.029,q)
        # Teal header, two arrival cards and a slim status bar are
        # visible when looking over the shoulder from the stair.
        reception.box(creamWare,0,H+1.404,.037,.543,.318,.012,monitor)
        reception.box(teal,0,H+1.543,.045,.547,.064,.011,monitor)
        for j in range(5):
            reception.box(louver,.111,H+1.489-j*.036,.055,.261,.012,.009,monitor)
        reception.box(goldFoil,-.156,H+1.404,.053,.111,.211,.011,monitor)
        reception.box(creamWare,0,H+1.362,-.034,.103,.018,.011,monitor)
        reception.box(leafBronze,x,H+1.239,12.216,.493,.053,.123,q)
        reception.box(darkTea,x,H+1.259,12.211,.354,.024,.094,q)
    for x in (-3.824,3.824):posy(offset(q,x,0),H+1.21,12.279,1.594)
    reception.box(creamWare,.877,H+1.303,12.209,.702,.177,.087,q)
    letteringAt(q,'CHECK IN',H+1.305,12.143,.65,.112,.877,'dark')
    # Supporting the overhang above eye level keeps raycasts out
    # of the slab at the southern approach.
    solid(q,0,-2.594,14.43,5.417,7.226,7.595)


def frondInlay(p,x,y,w,depth,direction):
    # Relief veneers on the timber screen. Two curled half-leaves
    # meet at a fine bronze rib, with sweat-fitted veins on each side.
    def leaf(t,f):
        s=max(.0,sin(pi*t))
        r=x+w*(t-.5)
        h=y+s*.157*direction+f*depth*s**.831
        return p(r,h,-.054-s*.112*(1.-abs(f)*.779))
    for side in (-1,1):
        col=enamel if side*direction<0 else teal
        reception.patch(col,14,2,lambda t,v:leaf(t,side*v))
        for i in range(1,8):
            a=i/9
            reception.rod(leafBronze,leaf(a,0),leaf(a+.077,side*.895),.006,.003,3)
    reception.rail(leafBronze,14,.011,lambda t:leaf(t,0),5)

def cushion(p,col,x,h,z,w,d,t,r=.052,backrest=False):
    """A tucked cushion with continuously turning corner highlights.
    The flat top and bottom share perimeter samples with the rolled edges.
    """
    def ring(u,v):
        # Backrest interchanges the local height/depth axes. Reverse
        # the other loops so the curled sides keep outward normals.
        sample=round((u if backrest else -u)*16)%16
        k=sample//4
        a=(k+(sample%4)/3)*pi*.5
        radius=r*(.18+.822*sin(pi*v)**.36)
        dx=(1 if k in (0,3) else -1)*(.5*w-r)+radius*cos(a)
        dz=(1 if k<2 else -1)*(.5*d-r)+radius*sin(a)
        return p(x+dx,h+.5*t*sin(pi*(v-.5)),z+dz)
    reception.patch(col,16,4,ring,True)
    if backrest:
        for i in range(16):
            reception.rod(cord,ring(i/16,.129),ring((i+1)/16,.129),.004,sides=4)
    # Use fans for the planar caps: the packed game mesh and Cycles
    # both see a flat face with no spurious shading across seams.
    for v in (0.,1.):
        cap=p(x,h+t*(v-.5),z)
        for i in range(16):
            a,b=ring(i/16,v),ring((i+1)/16,v)
            if not v:a,b=b,a
            reception.polygon(col,cap,a,b)

def banquette(p,H):
    layers.box(wallnut,0,H+.221,0,3.037,.168,.841,p)
    layers.box(denim,0,H+.306,0,3.104,.081,.879,p)
    for k in (-1,1):
        for j in (-1,1):
            reception.rod(brass,p(k*1.345,H,j*.343),p(k*1.311,H+.158,j*.32),.032,.048,sides=6)
        cushion(p,denim,k*1.445,H+.533,.003,.213,.963,.457)
    layers.box(velour,0,H+.543,.338,2.916,.409,.221,p)
    for i in (-1,0,1):
        u=.887*i
        seat=offset(p,u,0)
        cushion(seat,denim,0,H+.432,-.088,.887,.774,.191)
        # Backrest tilts seven degrees away from the seat. Tuck
        # the cover around three small fabric buttons.
        lean=.14
        back=lambda x,y,z:seat(x,H+.791+z*cos(lean)-y*sin(lean),.351+y*cos(lean)+z*sin(lean))
        cushion(back,velour,0,0.,0.,.876,.697,.216,.081,True)
        for k in (-1,0,1):
            reception.rod(velour,back(k*.234,-.105,.063),back(k*.234,-.118,.063),.037,.016,8,True)
            reception.rod(cord,back(k*.234,-.117,.063),back(k*.234,-.122,.063),.017,.012,7,True)
        reception.rod(beige,seat(-.39,H+.453,-.474),seat(.39,H+.453,-.474),.008,sides=4)

def posy(q,H,z,scale=1.):
    p=lambda x,y,v:q(x*scale,H+y*scale,z+v*scale)
    for i,(h,r) in enumerate([(.0,.067),(.024,.073),(.093,.098),(.128,.091),(.161,.068),(.189,.05)]):
        if i:reception.rod(creamWare,p(0,h0,0),p(0,h,0),r0*scale,r*scale,15,False)
        h0,r0=h,r
    reception.rod(leafBronze,p(0,.187,0),p(0,.196,0),.051*scale,sides=15,caps=False)
    reception.rod(darkTea,p(0,.176,0),p(0,.187,0),.048*scale,sides=15,caps=True)
    for i in range(6):
        a=i*2.399
        x=cos(a)*.085;v=sin(a)*.085
        y=.294+.115*noise(i*31.1)
        reception.rod(teal,p(0,.172,0),p(x,y,v),.006*scale,sides=3)
        for j in range(5):
            b=tau*j/5+a
            col=(rose if j%2 else maroon) if i%3 else towel
            u=x+.044*cos(b);w=v+.044*sin(b)
            reception.polygon(col,p(x,y-.032,v),p(u+.019*sin(b),y+.005,w-.019*cos(b)),
                              p(u,y+.023,w),p(u-.019*sin(b),y+.005,w+.019*cos(b)))
        reception.rod(goldFoil,p(x,y-.019,v),p(x,y+.006,v),.009*scale,.013*scale,5,True)
        reception.polygon(teal,p(x*.526,.2,v*.526),p(1.11*x-.042,.278,1.11*v),
                 p(1.771*x,.316,1.771*v),p(1.11*x+.037,.26,1.11*v))

def hotelLink(q,H):
    """Two-level link from T3 and an internal stair between levels.
    The flight follows the same dimensions as its game collision and
    stair-motion metadata. Side walls close off the service area.
    """
    top=10.101
    b=2.437;e=13.587
    inner=10.973
    outer=14.411
    width=outer-inner
    U=.5*(outer+inner)
    # L2 lobby / landing pocket. The timber wall hides the inaccessible
    # plenum above reception. Flights face the check-in hall at L1.
    cladBlock(q,17.198,8.249,5.587,16.516,3.013,12.91,lites)
    cladBlock(q,U,(16.503+e)*.5,width,16.503-e,2.873,H,quartz)
    cladBlock(q,U,b*.5,width,b,3.015,top,quartz)
    cladBlock(q,U,.096,width,.217,top,12.92,smoked)
    cladBlock(q,inner,(e+1.979)*.5,.117,e-1.979,3.998,12.906,wallnut)
    # The gap between this wall and the upper entrance must be wide
    # enough to turn a baggage trolley into the stair.
    cladBlock(q,inner,.907,.117,1.973,3.998,9.937,wallnut)
    cladBlock(q,3.351,.112,1.835,.184,top,12.911,smoked)
    cladBlock(q,9.669,.112,2.733,.184,top,12.911,smoked)
    # The L1 wall is concealed by a full-height timber screen.
    for x in (4.291,8.243):
        layers.box(anodised,x,11.487,.092,.088,2.78,.304,q)
        cove.box(glow,x,11.482,-.09,.034,2.642,.039,q)
    for j in range(73):
        z=.182+j*.223
        layers.box(reed if j%6 else wallnut,2.509,11.465,z,.182,2.699,.214,q)
        layers.box(reed if j%4 else wallnut,14.385,8.332,z,.151,8.912,.207,q)
        if j<13:continue
        y=mix(top,H,clamp((z-b)/(e-b)))+1.042
        if j%5==0:
            reception.box(darkTea,11.039,(y+11.67)*.5,z,.019,13.761-y,.031,q)
            reception.box(leafBronze,11.051,(y+11.67)*.5,z,.006,13.761-y,.009,q)
        if j%6==4:
            layers.box(brass,14.233,y+.416,z,.177,.759,.164,q)
            cove.box(glow,14.073,y+.412,z,.156,.581,.067,q)
    for i in range(12):
        for j in range(23):
            x=2.498+(i+.5)*.702
            z=j*.714
            k=int(3.99*noise(j+31*i)) if i not in (1,9) else 4
            reception.sheet(galleryStone[k],-.351,.351,0,.714,0,
                  lambda a,v,b:q(x+a,top+.009,z+v))
    for x in (3.201,3.906,8.813,9.528):
        reception.box(leafBronze,x,top+.012,8.221,.013,.006,16.409,q)
    # Details based on the guest wing lattice, reworked as three
    # discrete cast-metal wall reliefs above the gallery's dado.
    for index,z in enumerate((5.641,9.479,13.317)):
        panel=offset(q,2.648,z,pi*.5)
        reception.box(leafBronze,0,11.558,0,2.397,1.734,.072,panel)
        reception.box(darkTea,0,11.558,-.039,2.327,1.669,.019,panel)
        reception.box(enamel,0,11.558,-.053,2.223,1.552,.013,panel)
        for j in range(3):
            for k in range(2):
                x=(j-1)*.689
                h=11.558+(k-.5)*.693
                mat=(leafBronze,creamWare,capiz)[(j+2*k+index)%3]
                for t in range(6):
                    a=t*tau/6+index*.276
                    blade(reception,offset(panel,0,-.056),mat,x,h,.327*cos(a),.322*sin(a),.092,(-1)**t)
        reception.box(darkTea,0,12.496,-.13,1.317,.074,.26,panel)
        cove.box(glow,0,12.452,-.227,1.242,.023,.048,panel)
    reception.box(darkTea,2.614,10.227,8.264,.077,.209,16.481,q)
    reception.box(leafBronze,2.628,10.344,8.264,.087,.027,16.481,q)
    cove.box(glow,2.606,12.721,8.258,.051,.044,16.452,q)
    # Arrival lounge seating runs along a screen of live interior palms.
    for z in (5.618,10.832):
        a=offset(q,8.756,z,-pi*.5)
        banquette(a,top)
        solid(a,0,0,3.153,.972,top,top+1.147)
        layers.box(meshDark,9.812,top+.324,z,1.183,.621,4.371,q)
        layers.box(teal,9.812,top+.651,z,1.041,.084,4.159,q)
        solid(q,9.812,z,1.191,4.337,top,top+.655)
        for j in range(4):
            sprout(q,9.816,top+.694,z+j-1.456,17,.409,.514)
        table=offset(a,0,-1.663)
        layers.rod(brass,table(0,top,0),table(0,top+.441,0),.123,.056,7)
        layers.rod(creamWare,table(0,top+.428,0),table(0,top+.503,0),.457,sides=21,caps=True)
        reception.rod(leafBronze,table(0,top+.438,0),table(0,top+.458,0),.461,sides=21)
        reception.rod(darkTea,table(0,top+.01,0),table(0,top+.051,0),.269,.196,17,True)
        solid(table,0,0,.876,.881,top,top+.506)
        posy(table,top+.503,0)
    for j in range(3):
        x=2.914+j*2.713
        layers.box(louver,x,12.747,8.261,.188,.146,16.141,q)
        cove.box(led,x,12.664,8.262,.081,.037,15.49,q)
    # Header over the upper stair. Looking through the hotel door, +X
    # is to the left, and the return route to Jewel is on the right.
    r=offset(q,U,b+.067)
    layers.box(anodised,0,12.423,0,width-.144,.524,.163,r)
    letteringAt(r,'↓    Reception   •   L1',12.418,-.094,2.841,.293,0,'transit')
    layers.box(wallnut,6.773,11.594,16.376,8.381,2.865,.261,q)
    reception.box(leafBronze,6.768,11.119,16.225,4.167,.023,.022,q)
    letteringAt(q,'C R O W N E   P L A Z A',11.747,16.207,6.791,.464,6.767)
    letteringAt(q,'C H A N G I    A I R P O R T',11.354,16.207,3.279,.217,6.767)
    # The lower viewer initially sees the reverse of the upper sign.
    rear=offset(q,U,b-.01,pi)
    letteringAt(rear,'←    T3    •    Jewel',12.418,-.192,2.863,.296,0,'transit')
    r=offset(q,3.113,1.83,pi*.5)
    layers.box(anodised,0,11.425,.483,2.629,.93,.244,r)
    letteringAt(r,'Reception    ←',11.564,.327,2.379,.326,0,'transit')
    letteringAt(r,'Level 1',11.232,.327,1.596,.228)
    N=35
    run=(e-b)/N
    for j in range(N):
        z=e-(j+.5)*run
        y=mix(H,top,(j+1)/N)
        cladBlock(q,U,z,width+.008,run+.002,3.593,y,quartz)
        layers.box(steel,U,y+.008,z+.104,width-.035,.013,.037,q)
        if j%3==0:cove.box(led,U,y-.051,z+.169,width-.154,.025,.024,q)
    for x in (inner+.187,outer-.21):
        layers.rod(brass,q(x,top+1.066,b),q(x,H+1.084,e),.052,sides=7)
        for j in range(8):
            t=(j+.5)/8
            z=mix(e,b,t)
            y=mix(H,top,t)
            layers.rod(brass,q(x,y,z),q(x,y+1.073,z),.038,sides=6)
    steps=layout['forecourt']['steps']
    steps.append([*q(U,0,e)[::2],*q(U,0,b)[::2],N,width,H,top])
    # Glass-sided second-floor bridge. It shelters most of the arrival
    # path below without touching the road or the Jewel–T3 bridge.
    present=6.131
    deckEnd=18.313
    cladBlock(q,present,-deckEnd*.5,5.613,deckEnd,9.592,10.099,quartz)
    cladBlock(q,present,-deckEnd*.5,5.967,deckEnd,13.377,13.62,stainless)
    for x in [3.432,8.836]:
        for j in range(8):
            z=-deckEnd*(j+.5)/8
            layers.box(anodised,x,11.726,z-.994,.132,3.312,.132,q)
            if j>1:
                layers.box(steel,x,6.805,z-.994,.149,5.563,.149,q)
                solid(q,x,z-.994,.164,.166,H,9.584)
        arail(q(x,0,-.023)[::2],q(x,0,-18.063)[::2],10.099)
        layers.box(louver,x,13.281,-9.151,.183,.226,18.294,q)
        cove.box(glow,x,13.173,-9.14,.083,.04,18.218,q)
        cove.box(glow,x,9.542,-9.14,.083,.04,18.218,q)
    for x in [4.14,8.14]:
        layers.box(stainless,x,10.141,-9.028,.117,.069,17.993,q)
    # Inner wayfinding gives a clear "down one floor" cue.
    r=offset(q,10.831,14.837,-pi*.5)
    layers.box(anodised,0,6.973,0,2.642,.517,.129,r)
    letteringAt(r,'↑   Jewel   •   T3',6.971,-.075,2.386,.29,0,'transit')

