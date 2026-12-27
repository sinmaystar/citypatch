"""Public retail arcades, lower food hall and navigation. The programmed
depth of a shopfront is real. Its inset doorway, displays, counter and
adjoining partitions share one local frame with the door collision.
"""
from jewel_common import *
from random import Random
ash=surface('Olive ash wall panels',0x896C53,14,.543,.07)
milk=surface('Sand-coloured lacquer',0xE2D8C1,2,.386,.09)
darkOak=surface('Fumed oak',0x543D32,14,.414,.05)
claret=surface('Cherry lacquer',0x8B412C,2,.37,.113)
celadon=surface('Celadon tile',0x39736B,27,.338,.13)
sage=surface('Grey jade marble',0xA7B5AB,27,.301,.116)
creamStone=surface('Carved sandstone',0xC2AA84,27,.454,.067)
chrome=surface('Hairline champagne',0xAE8562,2,.302,.294)
pooled=surface('Cove light glass',0xEEB879,7,.334,.075)
glassKit=Kit('Glass / recessed store windows',293,False)
lobbyLam=Kit('Stores / baffle soffit',351)
lobbyLam.units=256
seats=Kit('Stores / chairs and bistro tables',163,False)
menu=Kit('Lamps / display cases',186,False)

jetStone=surface('B2 / polished charcoal seat',0x2C3134,2,.205,.28)
inkStone=surface('B2 / polished black-brown seat',0x322D2A,2,.239,.21)
pin=surface('B2 / recessed seat foot',0x202221,0,.79,.025)
bedStone=surface('B2 / brushed basalt edging',0x53524C,0,.575,.062)
soil=surface('B2 / moist planting soil',0x403528,0,.873,.013)
twigWood=surface('B2 / sheltered sapling twigs',0x62513A,0,.66,.03)
saplingBark=[
    surface('B2 / young bark '+str(i+1),t,0,.711,.025)
    for i,t in enumerate((0x9C8868,0x82725A,0xA79A80))
]
saplingLeaf=[
    surface('B2 / narrow wax leaf '+str(i+1),t,5,.392,.038)
    for i,t in enumerate((0x405730,0x556D36,0x6B7D39,0x788A4A,0x384B2B))
]
pebbles=Kit('Jewel / B2 polished pebble seats',68)
beds=Kit('Jewel / B2 planting beds',68)
saplings=Kit('Jewel / B2 slender garden trees',68)
b2Seats={'public':[], 'guests':[]}
# Directory categories occupy the intervening bays; exact tenant
# partitions and movable fixtures are not assumed to match on site.
shops=[
 ['Food Republic','KOPI','Toast Box','LAKSA','ROASTS','SOUVENIRS','PASTRIES','DINING','BAKERY','SUSHI','FRESH JUICE'],
 ['BAKERY','TEA  BAR','LIFESTYLE','COFFEE','BEAUTY','SOUVENIRS','SNACKS','EYEWEAR','HANDMADE','GELATO','CHOCOLATE'],
 ['LUGGAGE','LEATHER','TIMEPIECES','FLOWERS','CONCIERGE','JEWELLERY','TRAVEL','EYEWEAR','WELLNESS','GIFTS','FRAGRANCE','FASHION'],
 ['LIFESTYLE','Starbucks','CLOTHING','BEAUTY','Shake Shack','SNEAKERS','SKINCARE','AUDIO','JEWELLERY','PHOTOGRAPHY','WATCHES','SPORTS'],
 ['CAFÉ','FOOTWEAR','Soup Restaurant','BOOKS','KITCHEN','HOME','TRAVEL','LEATHER','MUSIC','DINING','TEA BAR','SPORTS'],
 ['PLAY','STUDIO','TRAVEL','GALLERY','CHANGI','LOUNGE','READING ROOM','TICKETS','DISCOVERY','CAFÉ','EXHIBITION','GIFTS']]
def sign(text,p,a,w,h,style='way'):
    lettering.append([text,list(p),a,round(w,3),h,style])
def fitter(y,a,b,span,top,L,k,kind,name):
    # Tangent x runs from right to left for the approaching visitor.
    # Positive z runs into the volume. Side reveals turn down the spine.
    p=pivot(a,y,b,span)
    seed=17*L+1031*k
    w=min(14.36,max(4.46,L-.257));hw=w/2
    h=top-y-.492;d=3.473+noise(seed)*1.823
    H=min(3.678,h-1.128);awning=H+.821
    v=kind%6
    base=[claret,darkOak,celadon,anodised,creamStone,clad][v]
    wood=[honey,ash,darkOak,oak,creamStone,chrome][v]
    style=['serif','bakery','light','way','dark','dining'][v]
    jamb=[darkOak,ash,sage,precast,milk,polished][v]
    tray=kind%4 in (1,3) or k==0
    glassOpen=.424 if v%2 else .827
    retail.box(darkOak,0,h*.5,d,w,h,.183,p)
    for s in (-1,1):
        X=s*hw
        retail.box(jamb,X,h*.5,d*.496,.217,h,d+.109,p)
        retail.box(wood,X,H*.5,.124,.384,H,.536,p)
        retail.box(steel,X,.127,-.105,.394,.245,.174,p)
        nearby.box(chrome,X+s*.116,H*.5,-.173,.039,H,.062,p)
        nearby.box(silicone,X-s*.111,H*.5,-.176,.064,H,.037,p)
        # Each jamb, cabinet, and door portal carries its own shadow.
        light.box(glow,X-.207*s,H*.5,-.071,.034,H-.148,.055,p)
    # The header returns to the slab rather than leaving a false wall.
    retail.box(wood,0,(h+awning)*.5,1.922,w+.222,h-awning,4.09,p)
    retail.box(base,0,(H+awning)*.5,.411,w+.277,awning-H,1.711,p)
    retail.box(chrome,0,H-.033,-.137,w+.241,.087,.647,p)
    nearby.box(dark,0,awning+.043,-.131,w+.261,.052,.199,p)
    light.box(glow if v!=4 else led,0,awning+.068,-.225,w-.089,.029,.065,p)
    sign(name,p(0,(awning+H)*.5,-.487),span,min(.75*w,7.418),min(.655,.085*w),style)
    # Narrow soffit reveal makes the light strip appear recessed.
    retail.box(cream,0,H+.047,d*.49,w-.232,.163,d-.106,p)
    for j in range(max(2,round(w/2.28))):
        x=w*((j+.5)/max(2,round(w/2.28))-.5)
        menu.box(led,x,H-.047,d*.54,.763,.034,.142,p)
    # Set back the glazed entrance between two furnished display bays.
    portal=min(1.393,w*.17)
    for s in (-1,1):
        x=hw*s;u=portal*s;length=hw-portal
        glassKit.sheet(clear,min(x,u),max(x,u),.169,H-.12,glassOpen,p)
        retail.box(base,(x+u)*.5,.112,glassOpen,length,.213,.163,p)
        nearby.box(chrome,u,H*.5,glassOpen,.078,H,.099,p)
        nearby.box(clad,x*.5+u*.5,H*.5,glassOpen,.049,H,.091,p)
        glassKit.sheet(clear,0,glassOpen,H*.046,H-.084,0,
            lambda a,r,v:p(u,r,glassOpen+a))
        nearby.box(charcoal,u,H*.5,glassOpen*2,.085,H,.084,p)
        nearby.box(led,(x+u)*.5,H-.112,glassOpen,length,.081,.064,p)
        glassKit.sheet(clear,min(u,0),max(u,0),.041,H-.12,2*glassOpen,p)
        accents.rod(polished,p(.116*s,.926,2*glassOpen-.098),p(.116*s,1.658,2*glassOpen-.098),.034,sides=5)
        # Recess and furniture depth remain visible from oblique angles.
        xx=(x+u)*.5
        h0=.816+.181*s
        nearby.box(wood,xx,h0*.5,glassOpen+.931,length-.386,h0,.729,p)
        nearby.box(milk,xx,h0-.011,glassOpen+.917,length-.279,.086,.812,p)
        accents.box(darkOak,xx,.119,glassOpen+.526,length-.479,.114,.104,p)
        count=max(2,int((length-.271)/.578))
        for j in range(count):
            X=xx+(length-.613)*((j+.5)/count-.5)
            h1=.127+.383*noise(seed+s+j)
            col=[celadon,ash,chrome,claret,milk,sage][int(noise(seed-71+j)*5.999)]
            if tray:
                # Glass counter, cartons and an illuminated menu rail.
                accents.box(col,X,h0+.043+h1*.5,glassOpen+.926,.338,h1,.293,p)
            else:
                accents.box(col,X,h0+.078+h1*.5,glassOpen+.957,.372,h1,.227,p)
                accents.rod(chrome,p(X-.069,h0+.054+h1,glassOpen+.957),p(X+.069,h0+.054+h1,glassOpen+.957),.027)
    # Keep the two display areas and closed glazed door authoritative.
    solid(p,0,(d+glassOpen)*.5,w+.153,d-glassOpen,y,y+h)
    for s in (-1,1):solid(p,hw*s,.044,.374,.185,y,y+H)
    if tray:
        for j in range(3):
            x=w*.273*(j-1)
            nearby.box(charcoal,x,H-.685,d-.388,w*.244,.918,.168,p)
            for z in (-1,1):
                accents.box(sage if j==0 else oak,x,H-.63+z*.18,d-.486,w*.152,.046,.031,p)
        nearby.box(base,0,.575,d-.952,w*.637,1.15,.711,p)
        accents.box(milk,0,1.182,d-.923,w*.668,.106,.818,p)
    else:
        for j in range(4):
            y0=.562+j*.632
            nearby.box(wood,0,y0,d-.328,w-.612,.087,.457,p)
            menu.box(glow,0,y0-.058,d-.491,w-.84,.033,.057,p)
        for j in range(8):
            x=(j-3.5)*w*.103
            h1=.618+.488*noise(seed+1.1+j)
            accents.box([sage,honey,celadon,milk,chrome][j%5],x,.623+h1*.5,d-.502,w*.068,h1,.228,p)

def gallery(i,n,rx,rz,dz):
    placed=0
    for j in range(n):
        a=tau*j/n;b=tau*(j+1)/n
        p,q=polar(b,rx,rz,dz),polar(a,rx,rz,dz)
        x,z=blend(p,q,.5)
        if i<=1:
            if x>1.2 and z>10.51:continue
            if abs(x)<3.44 and z>0:continue
            if 1.73<x<14.74 and z<-10.117:continue
        else:
            if abs(x)<(16 if z<0 else 11.13):continue
            if -10.4<z<9.54:continue
            if i==3 and z>6.57 and abs(x)>42:continue
            if i==4 and -28<z<-6.4:continue
            if i==2 and x>5 and z>21 and x<30:continue
        names=shops[i]
        label=names[placed%len(names)]
        ang=atan2(q[1]-p[1],q[0]-p[0])
        fitter(levels[i],x,z,ang,levels[i+1],hypot(p[0]-q[0],p[1]-q[1]),i,j+i*3,label)
        placed+=1
    print('Jewel',decks[i]['name'],'shops',placed)

def dining(x,z,i,a,table):
    y=levels[i];p=pivot(x,y,z,a)
    seats.box(creamStone,0,.827,0,1.14,.071,.811,p)
    seats.rod(charcoal,p(0,.008,0),p(0,.817,0),.074,.062,6)
    seats.box(charcoal,0,.058,0,.621,.094,.584,p)
    for s in (-1,1):
        seats.box(honey,0,.466,.597*s,.482,.112,.489,p)
        seats.box(honey,0,.727,.82*s,.481,.446,.057,p)
        for k in [-1,1]:
            seats.rod(darkOak,p(.214*k,0,.722*s),p(.183*k,.884,.811*s),.026)
            seats.rod(darkOak,p(.209*k,0,.436*s),p(.172*k,.471,.484*s),.024)
    solid(p,0,0,1.061,1.672,y,y+.898)
    if i==0 and table in (12,14,18,19,22,23,27,28,31,32):
        # An occupied chair is always modelled on the same local frame
        # as its table and the porcelain placed by jewel_arcade.
        for side in (-1,1) if table in (12,19,23,28,31) else (1,):
            seating(p(0,0,.602*side),a+(pi if side<0 else 0),.522,group=table,reply=side,dining=True)

def seating(point,yaw,height,*,group=None,reply=None,dining=False,stand=None):
    row={'at':[rounded(x) for x in point], 'yaw':round(yaw%tau,4), 'height':height}
    if stand is None:
        row.update(group=group,reply=reply,dining=dining)
        b2Seats['guests'].append(row)
    else:
        row['stand']=[rounded(x) for x in stand]
        b2Seats['public'].append(row)

def pebbleSeat(a,r,width,depth,j):
    x,z=polar(a,r,r)
    p=pivot(x,low,z,a+pi/2+.19*sin(j*7.9))
    top=.439+.018*sin(j*6.8)

    def shell(t,rise,k):
        # A cast, slightly asymmetric pebble. The flat seat merges into
        # the curved shoulder and the base draws back toward the floor.
        angle=-tau*t
        wobble=1+.051*sin(angle*2+j)+.027*sin(angle*3+.66*j)
        return p(k*wobble*width*cos(angle),rise,k*wobble*depth*sin(angle))
    profile=[(.002,.64),(.036,.814),(.091,.954),(.181,1.013),(.278,1.009),
             (.349,.935),(top-.054,.795),(top-.021,.584),(top-.005,.286),(top,0.)]
    def body(t,v):
        row=min(len(profile)-2,int(v*(len(profile)-1)))
        rise,k=blend(profile[row],profile[row+1],v*(len(profile)-1)-row)
        return shell(t,rise,k)
    pebbles.patch(inkStone if j%3==2 else jetStone,56,len(profile)-1,body)
    obstacle([shell(i/20,0.,1.017)[::2] for i in range(20)],low,low+top)
    return x,z,top

def gardenBed(a,r,span,width,seed):
    from jewel_forest import plant
    x,z=polar(a,r,r)
    p=pivot(x,low,z,a+pi/2)
    border=[(.004,.938),(.057,1.),(.219,1.005),(.257,.971),(.274,.904),(.265,.864),(.217,.848)]

    def edge(t,rise,k):
        angle=-tau*t
        outline=1+.041*cos(angle*3+seed)+.034*sin(angle*2)
        return p(k*outline*span*cos(angle),rise,k*outline*width*sin(angle))
    for i,(rise,k) in enumerate(border[:-1]):
        high,q=border[i+1]
        beds.patch(pin if i==0 else bedStone,44,1,lambda a,b:edge(a,mix(rise,high,b),mix(k,q,b)))
    beds.patch(soil,44,1,lambda a,b:edge(a,.229,.868*(1-b)))
    obstacle([edge(j/24,0.,1.004)[::2] for j in range(24)],low,low+.268)
    rng=Random(seed)
    for i in range(18):
        angle=i*2.399+rng.uniform(-.24,.24)
        radius=.83*sqrt((i+.5)/18)
        u,h,v=edge(angle/tau,.223,radius)
        species=(5,5,7,5,20,4)[i%6]
        scale=rng.uniform(.27,.44)
        plant(u,h,v,species,scale,rng.uniform(.36,.67)*(.78 if species==20 else 1.))
    x,y,z=p(-.19*span,.231,0)
    thinTree(x,y,z,seed)
    if span>1.65:
        x,y,z=p(.64*span,.229,.082)
        thinTree(x,y,z,seed+73,.82)

def thinTree(x,y,z,seed,size=1.):
    rng=Random(seed)
    height=size*rng.uniform(3.18,3.81)
    reach=size*rng.uniform(.83,1.08)
    bend=rng.uniform(-.15,.15)
    p=pivot(x,y,z,rng.uniform(0,tau))
    leader=[(0.,-.019,0.),(-.025,.18,.018),(bend*.53,height*.36,-.062),
            (bend,height*.63,.019),(-bend*.79,height*.87,.075),(.057,height,.106)]
    radii=[.084,.066,.053,.034,.018,.004]
    for i,(a,b) in enumerate(zip(leader,leader[1:])):
        saplings.rod(saplingBark[i%3],p(*a),p(*b),radii[i]*size,radii[i+1]*size,9)

    def leaf(tip,angle,length,rise,tone):
        u,v,w=tip
        width=length*rng.uniform(.101,.163)
        pitch=rng.uniform(-.037,.071)
        ox,oz=cos(angle),sin(angle)
        def blade(s,t,h):
            return p(u+length*s*ox-width*t*oz,v+h+rise*s+pitch*t,w+length*s*oz+width*t*ox)
        stem=blade(0,0,0)
        ridge=blade(.48,0,.013)
        left=blade(.427,1,.003)
        right=blade(.439,-.96,-.005)
        end=blade(1,0,-.049)
        saplings.polygon(tone,stem,left,ridge)
        saplings.polygon(tone,left,end,ridge)
        saplings.polygon(tone,ridge,end,right)
        saplings.polygon(tone,stem,ridge,right)

    for i in range(11):
        t=(i+.64)/11
        angle=i*2.399+rng.uniform(-.26,.26)
        stem=spline(leader,.475+.396*t)
        extension=reach*(.652+.442*sin(pi*t))*rng.uniform(.896,1.285)
        tip=(stem[0]+extension*cos(angle),stem[1]+height*rng.uniform(.145,.24),stem[2]+extension*sin(angle))
        knot=blend(stem,tip,.47)
        knot=(knot[0]+.092*sin(angle),knot[1]-.063,knot[2]-.072*cos(angle))
        gauge=size*(.028-.017*t)
        saplings.rod(saplingBark[1],p(*stem),p(*knot),gauge,gauge*.66,6)
        saplings.rod(twigWood,p(*knot),p(*tip),gauge*.66,gauge*.29,5)
        for j in range(7):
            u=j/7
            leafRoot=blend(knot,tip,u) if j>=2 else blend(stem,knot,.48+.19*j)
            heading=angle+(-1 if j%2 else 1)*rng.uniform(.718,1.606)
            limb=(.319+.302*rng.random())*reach*(1.07-.367*u)
            twig=(leafRoot[0]+limb*cos(heading),leafRoot[1]+rng.uniform(.034,.246),leafRoot[2]+limb*sin(heading))
            middle=blend(leafRoot,twig,.463)
            saplings.rod(twigWood,p(*leafRoot),p(*twig),.0062*size,.0012*size,4)
            for k in range(9):
                root=blend(middle if k>1 else leafRoot,twig,.11+.102*k)
                swing=(-1 if k%2 else 1)*rng.uniform(.363,1.7)
                length=rng.uniform(.112,.217)*size*(1-.042*k)
                leaf(root,heading+swing,length,rng.uniform(-.075,.125)*size,rng.choice(saplingLeaf))
        for j in range(3):
            leaf(tip,angle+(j-1)*.758,.152*size,.094*size,rng.choice(saplingLeaf))

def b2Promenade():
    # The inner aisle remains a continuous walk outside the trough.
    # Small raised gardens frame the western arrival without blocking
    # the broad southeast connection to the escalator and dining.
    for i,(angle,r,span,width,offsets) in enumerate([
            (103,10.96,1.71,.83,(-22,-14,14,22)),(166,10.12,1.78,.83,(-23,-15,15,23)),
            (212,11.44,1.61,.84,(-22,-13,13,22)),(266,10.88,1.40,.73,(-21,-12,12,21)),
            (323,12.18,1.77,.884,(-21,-12,12,21)),(16,10.15,1.502,.79,(-22,-13,14))]):
        a=radians(angle)
        gardenBed(a,r,span,width,4175+113*i)
        watchers=[]
        for j,offset in enumerate(offsets):
            b=a+radians(offset)
            q=r+(.18 if j in (0,3) else -.041)
            x,z,top=pebbleSeat(b,q,.594+.13*noise(8.2*i+j),.36+.093*noise(9.5*i-j),i*4+j)
            direction=b-pi/2
            outer=j==0 or j==len(offsets)-1
            if not outer:
                watchers.append((x,z,top))
                continue
            # This end seat has another island in its standing space.
            if (i,j)!=(2,0):
                u,v=polar(b,q-.985,q-.985)
                seating((x,low,z),direction,round(top,3),stand=(u,low,v))
        # Leave a small group of genuine empty seats among the visitors.
        for j,(x,z,top) in enumerate(watchers if i<3 else watchers[:1]):
            seating((x,low,z),atan2(-x,z)+(.49 if j==0 else -.48),
                    round(top,3),group=i,reply=1 if j else -1)
    layout['b2Seats']=b2Seats

def overpass(x,z,a,y,h,name,w=4.8,style='transit',opposite=''):
    p=pivot(x,y,z,a)
    nearby.box(charcoal,0,0,0,w,.742,.216,p)
    nearby.box(chrome,0,.384,0,w,.064,.246,p)
    menu.box(glow,0,-.388,0,w-.256,.036,.106,p)
    for s in (-1,1):
        nearby.rod(charcoal,p(s*w*.37,.213,0),p(s*w*.37,h-y,0),.035)
    sign(name,p(0,-.016,-.137),a,w-.42,.438,style)
    if opposite:sign(opposite,p(0,-.016,.137),a+pi,w-.42,.438)
def tower(x,z,a,y,labels,w=1.428):
    p=pivot(x,y,z,a)
    nearby.box(anodised,0,1.223,0,w,2.446,.227,p)
    nearby.box(steel,0,.115,0,w+.182,.231,.641,p)
    nearby.box(charcoal,0,1.32,-.127,w-.136,2.052,.051,p)
    for j,q in enumerate(labels):
        sign(q,p(0,2.001-j*.292,-.173),a,w-.183,.164,'transit' if not j else 'way')
    menu.box(glow,0,2.459,0,w-.044,.038,.226,p)
    solid(p,0,0,w,.381,y,y+2.476)
def foodHall():
    for j in range(2):
        # Dark brass fins in concentric coves break up the broad ceiling
        # of the lower two galleries. Geometric returns survive close-ups.
        r0=6.993 if j==0 else 7.293
        top=levels[j+1]-.431
        if j==0:
            # The pale splayed ring below the first gallery catches
            # grazing light from narrow warmer channels.
            rim(lobbyLam,clad,6.959,top-.078,.287,.171,96)
            rim(lobbyLam,milk,7.783,top-.101,1.285,.158,96)
            rim(lobbyLam,precast,8.876,top-.038,.759,.092,96)
            rim(lobbyLam,anodised,9.377,top-.038,.253,.101,96)
            rim(light,glow,9.382,top-.097,.086,.025,96)
            rim(lobbyLam,cream,9.545,top-.077,.277,.139,96)
        else:
            for i in range(14):
                r=r0+i*.157
                rim(lobbyLam,ash if i%3 else chrome,r,top-.152,.061,.213+.074*cos(2*i),84)
            rim(light,glow,r0+2.394,top-.144,.132,.192,88)
            rim(lobbyLam,darkOak,r0+2.669,top-.151,.351,.28,83)
        for k in range(52):
            a=tau*k/52
            x,z=polar(a,12.733,12.733)
            cyl(lobbyLam,anodised,x,z,.178,top-.083,top-.036,9)
            cyl(light,led,x,z,.114,top-.106,top-.084,8)
            if k%2==0:
                x,z=polar(a,16.071,16.071)
                cyl(lobbyLam,charcoal,x,z,.024,top-1.342,top+.016,6)
                cyl(lobbyLam,ash,x,z,.311,top-1.683,top-1.333,12)
                cyl(light,glow,x,z,.254,top-1.749,top-1.687,10)
        y=levels[j]
        for k in range(34):
            a=tau*k/34
            x,z=polar(a,15.387,15.387)
            if -0.14<a<1.93 or k%5==0 or k==33:continue
            dining(x,z,j,a,k)
        # B1 keeps timber seating. B2 uses small stone islands.
        if j==0:
            b2Promenade()
            continue
        for k in (5,8,10,12,14,16,18):
            a=tau*k/20
            x,z=polar(a,11.6,11.6)
            if x>-.257 and z>3.71:continue
            p=pivot(x,y,z,a-pi*.5)
            nearby.box(darkOak,0,.193,0,2.468,.386,.426,p)
            nearby.box(honey,0,.452,0,2.691,.131,.606,p)
            menu.box(glow,0,.327,-.216,2.227,.054,.029,p)
            solid(p,0,0,2.635,.596,y,y+.527)
def wayfinding():
    overpass(14.246,31.754,pi,7.896,9.713,'B1   ↓   B2    Dining',6.617,opposite='Dining   ↓   B2')
    overpass(4.633,25.226,-pi*.5,2.352,3.786,'↓    B2    Food Hall',5.051,opposite='↑   L1    Rain Vortex')
    overpass(20.921,25.718,pi*.5,-2.874,-1.385,'↑    B1   /   L1',4.743,opposite='Dining     →')
    tower(7.921,30.931,pi,lobby,['JEWEL   L1','RAIN VORTEX','↓   B2    Dining','↑   L5    Canopy Park'])
    tower(7.265,24.637,0,lobby,['JEWEL   L1','B1    ↓    B2','Food  Hall','Dining','Shopping'])
    tower(6.326,-48.248,0,lobby,['JEWEL   L1','Rain Vortex  ↑','Forest Valley  ↑','Canopy Park  ↑','Terminal 1  ↓'])
    for side in (-1,1):
        for j in (2,3,4,5):
            x=side*(layout['voids'][j+1][0]-13.281)
            # Set the pylon beside the low end of the planter, facing
            # visitors from the bridges. Keep both stair exits clear.
            px,pz,a=(x,3.126,-side*pi/2) if j==2 else (side*(layout['voids'][j][0]+2.973),4.564,pi)
            tower(px,pz,a,levels[j],['L'+str(j-1)+'     JEWEL','↑   Forest Valley','↑   L5   Canopy','↓   L1   T1'])
        overpass(side*77.612,20.34,-side*pi/2,13.927,15.597,'T'+('2' if side>0 else '3')+'   →    Link',4.335,opposite='↑    Forest Valley')
        tower(side*27.761,-44.775,pi,levels[-1],['L5   CANOPY','Canopy Bridge','Foggy Bowls','Discovery Slides'])
def arrivals():
    from jewel_forest import plant
    # The two public link bridges reach the back of the oval retail
    # spine. Leave a trolley-width turn at both ends and a view down
    # the gallery toward the warm lighting of Forest Valley.
    y,top=levels[3:5]
    soffit=top-.431
    for side in (-1,1):
        terminal='T2' if side>0 else 'T3'
        titles=['TRAVEL','WATCHES','SKINCARE','CHOCOLATE','LUGGAGE','COFFEE','BOOKS']
        for j in range(4):
            x=side*(48.573+j*8.211)
            fitter(y,x,12.716,pi,top,8.195,3,12+j+side,titles[j])
            if j<3:fitter(y,x,21.896,0,top,8.195,3,15+j+side,titles[j+4])
        # Continue through the return toward the garden with a recessed
        # edge, brushed bronze base and fluted timber ceiling.
        left,right=42.371,80.237
        axis=17.295
        mid=side*(left+right)*.5
        span=right-left
        lobbyLam.box(ash,mid,soffit-.048,axis,span,.096,9.837)
        for j in range(81):
            x=side*(left+(j+.5)*span/81)
            lobbyLam.box(milk if j%4 else creamStone,x,soffit-.153,axis,.377,.122,9.811)
        for v in [13.985,16.414,18.176,20.605]:
            lobbyLam.box(chrome,mid,soffit-.228,v,span,.057,.152)
            menu.box(led,mid,soffit-.267,v,span,.029,.086)
        for k in [-1,1]:
            z=axis+k*3.895
            # The trim crosses the slab. Keep its underside below the
            # terrazzo and leave one full packed vertex step above it.
            # A 4 mm trim rounded onto the floor and flickered on foot.
            accents.box(darkOak,mid,y,z,span,.021,.144)
            accents.box(chrome,mid,y,z+.142*k,span,.021,.043)
        # An illuminated directory, slatted end panel and pocket of
        # ferns close the return of the first shop beside the link.
        p=pivot(69.113*side,y,24.407,side*pi*.5)
        retail.box(ash,0,2.588,0,5.214,5.176,.164,p)
        for k in range(29):
            u=(k-14)*.176
            accents.box(creamStone,u,2.587,-.113,.118,5.17,.081,p)
        nearby.box(charcoal,0,2.243,-.183,3.58,2.839,.132,p)
        for k,label in enumerate(['JEWEL    L2','↑   Rain Vortex','↑   Forest Valley','↓   B2  Dining']):
            sign(label,p(0,3.296-.489*k,-.264),side*pi*.5,3.254,.342,'transit' if not k else 'way')
        for q in (-1,1):
            menu.box(led,1.844*q,2.238,-.248,.035,2.833,.032,p)
        retail.box(celadon,0,.334,-.562,5.092,.668,1.141,p)
        lobbyLam.box(honey,0,.702,-.976,5.254,.081,.489,p)
        menu.box(glow,0,.601,-1.139,4.857,.033,.04,p)
        solid(p,0,-.562,5.17,1.164,y,y+.791)
        for k in range(9):
            x,Y,z=p((k-4)*.492,.641,-.444)
            plant(x,Y,z,5,.523,.921)
            if k in (0,8):plant(x,Y,z,7,.773,1.076)
        # A second, lower sign is visible at the turn from both
        # travel directions, beyond the last display window.
        overpass(side*42.618,14.437,pi,13.909,soffit,
                 '↑     Forest Valley',3.132,opposite=terminal+'    Link Bridge')
        overpass(side*55.47,axis,-side*pi*.5,13.856,soffit,
                 terminal+'  →    Link Bridge',5.184,opposite='↑    Rain Vortex     •     L2')
        overpass(side*38.81,5.914,-side*pi*.5,13.931,soffit,
                 terminal+'    Link Bridge',3.915,opposite='↑    Forest Valley')

def build():
    for i,params in enumerate([
        (14,20.883,20.883,0),(15,22.164,22.164,0),
        (30,44.731,48.845,-8.773),(34,55.621,54.173,-9.36),
        (36,68.433,58.739,-10.486),(40,78.163,62.487,-11.97)]):
        gallery(i,*params)
    foodHall();wayfinding();arrivals()
    print('Jewel directory panels',len(lettering))

