"""Arrival garden, dining hall, soffit lighting and storefront repairs.

All fixed fittings below are editable geometry. Programme and signage
suggest the uses of the public areas. Individual shops, tables, prices
and menus are illustrative, not a cadastral survey of leased lots.
"""
from jewel_market import *
from jewel_forest import plant
from random import Random

fit=Kit('Jewel / colonnade and hawker windows',153)
hot=Kit('Jewel / plates, steaming baskets and tea tins',92,False)
fern=Kit('Jewel / pleated fan palms',119,False)
lace=Kit('Jewel / expanded grille and pendant shades',128,False)
# Cutlery, rims and the layers of a kaya sandwich are smaller than
# the half-island 7.8 mm grid. Give these their own local datum.
kopi=Kit('Jewel / breakfast ceramics and counter signs',63,False)
kopi.units=2048
custard=surface('Kitchen / egg yolk',0xEC9C14,0,.211,.031)
coconut=surface('Kitchen / coconut jam',0x8D9137,0,.364,.02)
toast=surface('Kitchen / bread crumb',0xEEC480,60,.677,.025)
crust=surface('Kitchen / caramelised crust',0xB77338,60,.619,.024)
brew=surface('Kitchen / kopi',0x482211,61,.108,.061)
oxblood=surface('Kitchen / red rim',0xB33124,61,.196,.038)
tin=surface('Kitchen / enamel green',0x0E5B50,61,.177,.064)
worktop=surface('Kitchen / cast terrazzo ledge',0xCAAC85,62,.272,.025)
fishball=surface('Kitchen / fish cake',0xEBD9B6,60,.463,.034)
scallion=surface('Kitchen / spring onion',0x57852D,0,.363,.013)
honeyStone=surface('Arcade / flush limestone',0xA4967C,26,.6,.057)
darkTile=surface('Arcade / charcoal ceramic',0x333937,37,.422,.183)
greenTile=surface('Arcade / speckled jade',0x326455,37,.28,.143)
whiteTile=surface('Arcade / crackle glaze',0xEDE2CF,37,.224,.152)
brick=surface('Arcade / sienna glaze',0x873E2C,37,.274,.063)
salmon=surface('Arcade / lacquered pot',0xBA5037,2,.332,.088)
charred=surface('Arcade / charred wood',0x3E3430,14,.502,.092)
board=surface('Arcade / menu',0x1A2A2B,0,.529,.034)
bouillon=surface('Kitchen / saffron broth',0xD48D3E,0,.372,.014)
creamDish=surface('Kitchen / cream porcelain',0xEBE6D3,61,.218,.017)
fresh=[surface('Forest / pleated leaf '+str(j),c,31,.436,.067) for j,c in enumerate([0x225931,0x416228,0x73883D,0x577733,0x6E8B47,0x4D7233])]
def vase(q,k,u,v,y,r=.081,h=.192):
    # A slip-cast vase or pot with its own lip and shadowed interior.
    for a,b,l,m,c in [(0.,.76,.5,1.,k),(.76,.96,1.,.824,k),(.96,1.,.824,.852,honey)]:
        hot.rod(c,q(u,y+a*h,v),q(u,y+b*h,v),r*l,r*m,7)
    hot.rod(ground,q(u,y+h*.911,v),q(u,y+h*.949,v),.792*r,sides=7,caps=True)
    for j in range(5):
        t=2.369*j
        w=r*.644
        x=u+r*1.876*cos(t)
        z=v+r*1.876*sin(t)
        top=y+h*(1.33+.6*noise(j+u))
        hot.polygon(vines,q(u,y+h*.911,v),q(x-w*sin(t),top-.041,z+w*cos(t)),q(x,top,z),q(x+w*sin(t),top-.024,z-w*cos(t)))

def bistroSetting(q,seed):
    # Each ceramic plate has an upturned rim, white rice, a piece of
    # roast, blanched greens and two separate chopsticks.
    for s in (-1,1):
        x=.147*s;z=.184*s;y=.866
        hot.rod(creamDish,q(x,y,z),q(x,y+.024,z),.111,.174,10,True)
        hot.rod(creamDish,q(x,y+.024,z),q(x,y+.029,z),.175,sides=10)
        hot.rod(creamDish,q(x+.031,y+.025,z),q(x+.031,y+.086,z),.078,.051,7,True)
        for i in range(4):
            hot.box(bouillon if i%2 else claret,x-.054+i*.021,y+.051,z-.049,.023,.042,.107,q)
            hot.box(fresh[2+i],x+.023-i*.014,y+.037,z+.071,.067,.019,.034,q)
        for t in (-1,1):
            hot.rod(chrome,q(x+s*(.197+t*.012),y+.008,z-.126),q(x+s*(.203+t*.009),y+.008,z+.137),.004,.007,4)
        u=x-s*.243
        hot.rod(creamDish,q(u,y,z),q(u,y+.119,z),.046,.058,7)
        hot.rod(darkOak,q(u,y+.103,z),q(u,y+.112,z),.055,sides=8,caps=True)
    vase(q,celadon,-.391,.024,.864,.074,.169)

def pendants(x,z,y,a):
    q=pivot(x,y,z,a)
    for i in range(-2,3):
        xx=1.027*i
        top=4.77
        drop=.216+.117*cos(2.*i)
        h=top-drop
        hot.rod(charcoal,q(xx,top,0),q(xx,h,0),.013)
        hot.rod(chrome,q(xx,h,0),q(xx,h-.087,0),.021,.05,7)
        # Woven skins remain open to the warm light of the central globe.
        for k in range(11):
            t=k*tau/11
            A=q(xx+.032*cos(t),h-.077,.032*sin(t))
            B=q(xx+.173*cos(t),h-.241,.173*sin(t))
            C=q(xx+.149*cos(t),h-.367,.149*sin(t))
            lace.rod(ash,A,B,.017)
            lace.rod(honey,B,C,.013)
        menu.rod(glow,q(xx,h-.131,0),q(xx,h-.351,0),.041,.119,9,True)
        hot.rod(chrome,q(xx,h-.367,0),q(xx,h-.384,0),.161,sides=10)
def layeredToast(p,x,y,z,width,half=0):
    # Extrude a softened, slightly uneven outline at each bread layer.
    # The sliced edge is pale, exposing a real, narrow seam of jam.
    outline=[(-1.,-1.),(.92,-1.),(-1.,.92)] if half else [(-1.,-1.),(1.,-1.),(1.,1.),(-1.,1.)]
    points=[]
    for j,(a,b) in enumerate(outline):
        before=outline[j-1];after=outline[(j+1)%len(outline)]
        for step in range(4):
            v=step/3
            smoothing=.197 if not half else .139
            dx=lambda k,c:c+(before[k]-c)*smoothing*(1-v)**2+(after[k]-c)*smoothing*v*v
            points.append((dx(0,a),dx(1,b)))
    levels=(.0,.005,.024,.032,.039,.058,.064)
    size=(.962,1.,1.,.936,.959,1.,.977)
    for i,h in enumerate(levels):
        row=[]
        for idx,(a,b) in enumerate(points):
            wobble=.995+.013*sin(11.1*a+6.12*b+31*x)
            elevation=y+h+.00123*(sin(a*8.476+11.432*z)+cos(b*6.531+3.773*x))
            amp=.5*width*size[i]*wobble*(half or 1)
            row.append(p(x+a*amp,elevation,z+b*amp))
        if i:
            for j in range(len(row)):
                food=(crust,toast,coconut,creamDish,toast,crust)[i-1]
                if i in (2,5) and (not half or j!=8):food=crust
                kopi.polygon(food,last[j-1],row[j-1],row[j],last[j])
        if i==0:kopi.polygon(crust,*row)
        if i==6:kopi.polygon(toast,*reversed(row))
        last=row

def breakfast(q,u,i,k):
    # Ridged ceramic plates, red or green enamel rims. Tea is served
    # separately from the soft eggs and kaya toast. All heights are
    # from the B1/B2 floor datum, including the glass case shelf.
    def ring(c,y,t,r,rr,x=u,z=.36,n=15,cap=False):
        kopi.rod(c,q(x,y,z),q(x,t,z),r,rr,n,cap)
    flavour=oxblood if k==1 else tin
    ring(honey,1.115,1.129,.141,.154,cap=True)
    ring(creamDish,1.129,1.144,.122,.192,cap=True)
    ring(flavour,1.144,1.147,.192,.193)
    ring(creamDish,1.147,1.151,.193,.188)
    ring(creamDish,1.151,1.144,.188,.141)
    if (k==1 and i in (0,1)):
        # Rolled, hollow bowl with twin yolks.
        ring(whiteTile,1.144,1.227,.073,.158)
        ring(tin,1.211,1.217,.144,.15)
        ring(whiteTile,1.227,1.231,.158,.151)
        ring(creamDish,1.231,1.199,.151,.113)
        ring(milk,1.191,1.204,.108,.128,cap=True)
        for s in (-1,1):
            ring(custard,1.201,1.221,.048,.039,u+.054*s,.36+.016*s,10)
            ring(custard,1.221,1.234,.039,.019,u+.054*s,.36+.016*s,10,True)
        for j in range(7):
            a=j*2.461
            ring(brew,1.204,1.206,.003,.003,u+.103*cos(a),.36+.103*sin(a),4,True)
    elif (k==1 and i in (2,3,4)) or (k==3 and i==5):
        # Rounded toast wedges with crisp edges, two separate slices,
        # a butter layer and a green seam of pandan kaya.
        for j in range(1 if i==2 else 2):
            turn=.154*j-.11+.227*(i%3)
            def p(x,y,z):
                return q(u+x*cos(turn)-z*sin(turn)+.012*j,y,.359+x*sin(turn)+z*cos(turn))
            for side in (-1.,1.):
                base=1.144+j*.064
                layeredToast(p,0,base,.0,.213,side)
        if i in (2,4):
            # Thin bamboo picks pin the plated halves together.
            for m in (-1,1):
                x,z=u+.067*m,.359+.045*m
                h=1.272 if i==4 else 1.208
                kopi.rod(honey,q(x,h-.019,z),q(x+.019*m,h+.058,z),.003,sides=5)
    else:
        # Kopi in a thick-walled cup with a patterned enamel foot, a
        # turned loop handle and a spoon lying across the saucer.
        ring(creamDish,1.144,1.157,.059,.059)
        ring(flavour,1.157,1.162,.059,.062)
        ring(creamDish,1.162,1.193,.062,.077)
        ring(creamDish,1.193,1.307,.077,.091)
        ring(flavour,1.307,1.312,.091,.091)
        ring(creamDish,1.312,1.315,.091,.083)
        ring(creamDish,1.315,1.269,.083,.075)
        ring(brew if i%3 else bouillon,1.278,1.291,.076,.080,cap=True)
        s=1 if i%2 else -1
        def h(j):return q(u+(.081+.057*sin(pi*j))*s,1.239+.046*cos(pi*j),.36)
        for j in range(7):kopi.rod(creamDish,h(j/7),h((j+1)/7),.012,sides=5)
        for j in range(7):
            a=(j-3)*.371
            kopi.rod(flavour,q(u+.081*sin(a-.12),1.211,.36-.081*cos(a-.12)),
                     q(u+.089*sin(a+.12),1.262,.36-.089*cos(a+.12)),.007,.003,4)
        kopi.rod(polished,q(u-.126,1.153,.242),q(u+.089,1.151,.24),.005,sides=4)
        ring(polished,1.149,1.16,.017,.024,u+.094,.243,7,True)

def laksa(q,u,i):
    # Seven plated variants in one case. The middle two are smaller
    # bowls. Their cut lip, broth and glazing are separate surfaces.
    scale=[1.,.963,.752,.81,1.03,.976,.925][i]
    angle=.43*i-.67
    v=.333+.049*sin(i*2.37)
    def p(x,y,z):
        X=x*scale;Z=z*scale
        return q(u+X*cos(angle)-Z*sin(angle),1.115+y*scale,v+Z*cos(angle)+X*sin(angle))
    def ring(c,y,h,r,b,cap=False):
        kopi.rod(c,p(0,y,0),p(0,h,0),r*scale,b*scale,20,cap)
    ink=(oxblood,tin,ash)[i%3]
    ring(whiteTile,0,.012,.092,.091,True)
    ring(creamDish,.012,.047,.084,.123)
    ring(creamDish,.047,.108,.123,.161)
    ring(ink,.108,.114,.161,.164)
    ring(creamDish,.114,.126,.164,.171)
    ring(ink,.126,.131,.171,.166)
    ring(whiteTile,.131,.101,.166,.148)
    ring([bouillon,salmon,darkOak][i//3],.102,.113,.147,.153,True)
    # A loose nest of noodles with two cut fish cakes.
    for j in range(4):
        for t in range(9):
            def noodle(t):
                a=t*.461+j*2.78
                r=.115-j*.012+.011*sin(a*5.1)
                return p(r*cos(a),.116+.003*sin(a*3.69),r*sin(a))
            kopi.rod(toast,noodle(t),noodle(t+1),.004*scale,sides=4)
    for j in range(2):
        a=.74*j-1.128
        x=.057*cos(a);z=.057*sin(a)
        kopi.rod(fishball,p(x,.114,z),p(x+.019,.158,z-.017),.046*scale,.037*scale,9,True)
        kopi.rod(crust,p(x+.017,.15,z-.015),p(x+.019,.155,z-.017),.04*scale,.039*scale,9)
    if i<4:
        # The red prawns curve over the rim. The tip tapers out into
        # a split tail with overlapping ivory and vermilion bands.
        for j in range(8):
            def prawn(t):
                a=.338*t+.133
                return p(.056+.074*cos(a),.138+.036*sin(a),.031+.063*sin(a))
            a=.026-.002*j
            kopi.rod(salmon,prawn(j),prawn(j+1),a*scale,(a-.002)*scale,7,True)
            kopi.rod(fishball,prawn(j+.78),prawn(j+.922),(a-.001)*scale,sides=7)
        for s in (-1,1):
            kopi.polygon(salmon,prawn(8),p(-.058,.146,.021+s*.034),p(-.054,.171,.026))
    # Half an egg and crisp red chilli in the shallow dishes.
    if i not in (1,4):
        kopi.rod(whiteTile,p(-.063,.108,.011),p(-.063,.162,.011),.038*scale,.065*scale,12,True)
        kopi.rod(custard,p(-.063,.162,.011),p(-.063,.166,.011),.038*scale,.035*scale,11,True)
    for j in range(17):
        a=j*2.367
        x=cos(a)*(.023+.006*j);z=sin(a)*(.023+.006*j)
        y=.157-.029*min(1,j/13)+.009*noise(i*31+j)
        if j>8:y=.117
        if x<-.032 and abs(z)<.053:y=.167 if i not in (1,4) else .118
        kopi.rod(scallion if j%6 else oxblood,p(x,y,z),p(x+.023*cos(a+1),y+.004,z+.023*sin(a+1)),.004*scale,sides=4)
    if i%3!=1:
        # Pair of chopsticks on a porcelain rest beside the bowl.
        x=u-.214
        kopi.box(tin,x,1.128,v+.092,.066,.026,.033,q)
        for side in (-1,1):
            a=x+.009*side
            kopi.rod(darkOak,q(a,1.119,v-.171),q(a+.005*side,1.156,v+.186),.003,.006,5)

def meal(q,u,k,i):
    # Sliced toast, individual skewers and toppings are visible through
    # the food case. Countertop heights and the rim share a datum.
    if k==0:
        laksa(q,u,i)
        return
    if k in (1,3):
        breakfast(q,u,i,k)
        return
    if k==2:
        hot.box(rings,u,1.15,.372,.382,.063,.461,q)
        for j in range(5):
            x=u+.066*(j-2)
            hot.rod(oak,q(x,1.197,.129),q(x,1.197,.589),.007)
            for m in range(4):
                c=[claret,ash,brick,honey][(i+j+m)%4]
                hot.box(c,x,1.212,.262+.077*m,.049,.048,.063,q)
        return
    hot.rod(creamDish,q(u,1.115,.36),q(u,1.239,.36),.094,.191,16,True)
    hot.rod(fresh[4] if i==2 else bouillon,q(u,1.241,.36),q(u,1.247,.36),.178,sides=16,caps=True)
    for j in range(6):
        A=tau*j/6+i
        x=u+.103*cos(A)
        z=.36+.103*sin(A)
        c=[salmon,oak,fresh[2],creamDish,fresh[5],claret][(i+j)%6]
        hot.rod(c,q(x,1.244,z),q(x+.018,1.262+.032*noise(i+j),z+.014),.053,.039,5,True)
    hot.rod(fishball,q(u-.026,1.241,.344),q(u+.004,1.297,.36),.074,.046,9)
    hot.rod(fishball,q(u+.004,1.297,.36),q(u+.009,1.309,.367),.046,.026,9,True)

def prep(q,k):
    # Two serving stations correspond to the hands of the B2 staff.
    # The thin stainless ledge is cantilevered off the back of the
    # showcase. The left hand steadies a plate, the right reaches
    # towards an independent dish of cut ingredients on its right.
    u,v=(-.595,.905) if k==1 else (.410,.861)
    kopi.box(stainless,u+.152,1.092,.866,.892,.046,.414,q)
    for j in (0,1):
        x=u+.318*j
        r=.156-.029*j
        kopi.rod(creamDish,q(x,1.115,v),q(x,1.149,v),r*.676,r,13,True)
        kopi.rod(tin,q(x,1.149,v),q(x,1.154,v),r,r,13,False)
        kopi.rod(creamDish,q(x,1.152,v),q(x,1.154,v),r*.995,sides=13,caps=True)
        if k==1:
            layeredToast(q,x,1.154,v,.164-.023*j)
        else:
            def dumpling(s,t):
                a=s*tau
                r=.0372*cos((t-.277)*1.938)
                return q(xx+r*cos(a),1.162+.04*t,z+r*sin(a))
            for m in range(4):
                xx=x+.054*cos(m*pi*.5)
                z=v+.054*sin(m*pi*.5)
                kopi.rod(fresh[2+m],q(xx,1.154,z),q(xx,1.168,z),.054,.039,6,True)
                kopi.patch(fishball,11,4,dumpling)
                kopi.rod(fishball,q(xx,1.199,z),q(xx,1.202,z),.009,.006,7,True)
                for n in range(3):
                    a=m*.453+n*1.817
                    kopi.rod(scallion,q(xx-.003,1.199,z),q(xx+.017*cos(a),1.2,z+.017*sin(a)),.003,sides=3)

def endPanel(q,angle,half,s,k,menuNames,name):
    # Recessed art panel on the return of each unshared end wall.
    # Its little brass-and-ceramic cup is relief, not a billboard.
    a=angle+s*pi*.5
    p=pivot(*q(s*half,0,1.483),a)
    for j in range(23):
        u=(j-11)*.131
        colour=(ash,honey,darkOak,oak,ash)[(3*j+k)%5]
        kopi.box(colour,u,1.995,-.031,.101,2.816,.063,p)
    kopi.box(chrome,0,2.079,-.073,1.822,2.381,.051,p)
    kopi.box(greenTile if k%2 else brick,0,2.079,-.106,1.744,2.308,.019,p)
    kopi.box(board,0,2.07,-.122,1.525,2.081,.023,p)
    for s2 in (-1,1):
        kopi.box(chrome,0,2.071+s2*.666,-.144,1.267,.014,.018,p)
        kopi.box(honey,s2*1.442,2.07,-.094,.049,2.617,.063,p)
        menu.box(glow,s2*1.411,2.07,-.098,.015,2.585,.021,p)
    sign(name,p(0,2.913,-.154),a,1.319,.173,'serif')
    sign('B R E A K F A S T' if k in (1,3) else 'S I N G A P O R E',
         p(0,1.247,-.155),a,1.282,.103,'transit')
    # Halo, hand-built steam tendrils, rim and saucer.
    kopi.rod(chrome,p(0,2.237,-.137),p(0,2.237,-.147),.406,sides=33,caps=True)
    kopi.rod(tin,p(0,2.237,-.147),p(0,2.237,-.156),.388,sides=33,caps=True)
    size=.183 if k in (1,3) else .277
    kopi.polygon(whiteTile,p(-size,2.282,-.164),p(size,2.282,-.164),
                 p(.111,2.056,-.164),p(-.111,2.056,-.164))
    kopi.box(chrome,0,2.016,-.164,size*2.352,.034,.016,p)
    if k in (1,3):
        def point(t):return p(.154+.086*sin(t),2.173+.068*cos(t),-.163)
        for j in range(7):
            kopi.rod(whiteTile,point(pi*j/7),point(pi*(j+1)/7),.014,sides=4)
    for x in (-.101,.0,.101):
        for j in range(8):
            def steam(t):return p(x+.019*sin(5.413*t+30*x),2.323+.172*t,-.169)
            kopi.rod(chrome,steam(j/8),steam((j+1)/8),.008,.007,4)
    sign(menuNames[2] if menuNames[1].upper()==name else menuNames[1],p(0,1.642,-.167),a,1.208,.196,'bakery')
    for s2 in (-1,1):
        kopi.box(darkOak,s2*1.279,3.368,-.17,.096,.068,.306,p)
        menu.box(glow,s2*1.279,3.331,-.251,.097,.014,.141,p)

def hawker(b,x,z,angle,w,name,k):
    y=levels[b]
    q=pivot(x,y,z,angle)
    half=w*.5
    trim=[brick,greenTile,darkTile][k%3]
    side=[whiteTile,honeyStone,sage][k%3]
    inside=[darkOak,celadon,ash][k%3]
    # Tiled back wall, stone inner returns and a framed front counter.
    fit.box(whiteTile,0,2.291,3.149,w-.037,4.581,.2,q)
    fit.box(darkOak,0,4.192,1.455,w+.044,1.134,3.393,q)
    for s in (-1,1):
        fit.box(side,s*(half-.091),1.871,1.482,.182,3.742,3.43,q)
        fit.box(trim,s*(half-.167),1.481,-.011,.343,2.962,.414,q)
        fit.box(chrome,s*(half-.321),1.48,-.226,.047,2.871,.078,q)
        fit.box(ash,s*(half+.014),.279,1.529,.044,.525,3.287,q)
        for v in (-.218,3.161):
            fit.box(chrome,s*(half-.027),1.777,v,.112,3.548,.126,q)
        fit.box(charcoal,s*(half+.017),3.567,1.532,.057,.259,3.272,q)
        for m in range(4):
            lace.box(rings,s*(half+.053),3.492+m*.048,1.532,.031,.022,3.184,q)
    fit.box(trim,0,3.737,-.031,w-.021,1.196,.677,q)
    fit.box(chrome,0,3.163,-.163,w+.044,.091,.497,q)
    fit.box(oak,0,4.379,-.187,w+.093,.163,.437,q)
    light.box(glow,0,4.481,-.269,w-.018,.034,.154,q)
    for i in range(22):
        a=(i-10.5)*(w-.057)/22
        lace.box(ash,a,4.518,-.146,.08,.37,.231,q)
    # Individual fittings, no flat window image. The serving counter
    # runs a metre in front of the illuminated menu panel.
    fit.box(charred,0,.52,.269,w-.392,1.028,.746,q)
    fit.box(worktop,0,1.041,.214,w-.326,.148,.927,q)
    fit.box(brick if k%2 else greenTile,0,.489,-.123,w-.733,.754,.096,q)
    fit.box(steel,0,.539,2.647,w-.38,1.076,.743,q)
    fit.box(stainless,0,1.097,2.591,w-.363,.067,.845,q)
    fit.box(steel,0,2.367,2.584,w-.464,.271,.996,q)
    light.box(led,0,2.195,2.14,w-.758,.05,.079,q)
    light.box(glow,0,.952,-.217,w-.628,.057,.072,q)
    fit.box(stainless,0,1.818,.336,w-.773,.118,.746,q)
    for s in (-1,1):
        fit.box(chrome,s*(half-.47),1.491,.035,.07,.714,.065,q)
        fit.box(stainless,s*(half-.663),1.482,.538,.04,.664,.044,q)
    glassKit.sheet(clear,-half+.511,half-.511,1.106,1.768,.04,q)
    menu.box(led,0,1.741,.218,w-1.18,.037,.145,q)
    sign(name,q(0,3.845,-.384),angle,w-.738,.602,'serif' if k%3 else 'way')
    sign(('SINGAPORE','FOOD  HALL','FRESH  DAILY')[k%3],q(0,3.392,-.386),angle,w-1.61,.169,'transit')
    # Service displays use a contrasting painted slate with individual
    # food names above shaped porcelain and bamboo serving bowls.
    food=[
        ('Prawn','Laksa','Fish cakes'),('Soft eggs','Kaya toast','Kopi'),
        ('Ketupat','Satay','Achar'),('Kopi O','Kopi C','Teh O'),
        ('Bee hoon','Clams','Prawn roll'),('Hokkien mee','Sotong','Prawn'),
        ('Roasted','Chicken rice','Steamed')]
    if k in (0,1):prep(q,k)
    if k in (0,1,3,5):
        endPanel(q,angle,half,-1 if k in (1,3) else 1,k,food[k],name)
    if k in (1,2,4,6):
        endPanel(q,angle,half,1 if k in (1,4) else -1,k,food[k],name)
    # Painted menu names, brass card clips, an indicative price.
    prices=[(7.8,6.5,3.2),(2.8,3.2,1.9),(2.5,7.8,2.5),
            (1.8,2.1,1.8),(5.2,8.2,3.2),(6.9,7.5,7.8),(6.2,5.8,6.2)]
    for j in range(3):
        dx=(w-.873)/3
        u=dx*(j-1)
        fit.box(board,u,2.674,.971,dx-.041,.748,.174,q)
        sign(food[k][j],q(u,2.782,.865),angle,dx-.106,.244,'light')
        sign('$%.2f'%prices[k][j],q(u,2.487,.865),angle,.596,.144,'transit')
        for side in (-1,1):
            kopi.box(chrome,u+side*dx*.308,2.481,.874,dx*.156,.012,.021,q)
            kopi.box(ash,u+side*dx*.407,2.983,.87,.046,.134,.034,q)
            kopi.box(chrome,u+side*dx*.478,2.674,.871,.019,.718,.026,q)
        kopi.box(ash,u,2.319,.87,dx-.064,.033,.033,q)
    for i in range(7):
        u=(w-1.647)*(i-3)/6
        meal(q,u,k,i)
        if i%3==0:
            # Stacked bamboo dim sum baskets, gaps between each ring.
            for j in range(5):
                y0=1.117+j*.128
                hot.rod(honey,q(u,y0,2.431),q(u,y0+.101,2.431),.156,sides=12,caps=True)
                hot.rod(oak,q(u,y0+.101,2.431),q(u,y0+.127,2.431),.161,sides=12)
            kopi.rod(chrome,q(u,1.735,2.431),q(u,1.768,2.431),.161,.133,12,True)
            kopi.rod(darkOak,q(u,1.763,2.431),q(u,1.805,2.431),.027,sides=7,caps=True)
        else:
            hot.rod(stainless,q(u,1.133,2.531),q(u,1.441,2.531),.196,sides=13,caps=True)
            hot.rod(steel,q(u,1.439,2.531),q(u,1.461,2.531),.207,.204,13,True)
            hot.rod(polished,q(u,1.461,2.531),q(u,1.527,2.531),.199,.132,13,True)
            kopi.rod(charcoal,q(u,1.524,2.531),q(u,1.577,2.531),.044,.052,9,True)
            for d in (-1,1):
                kopi.box(charcoal,u+d*.214,1.379,2.531,.076,.037,.114,q)
            # Squat sauce bottles with a tapering dispenser.
            for j in range(2 if (i+k)%2 else 1):
                x=u-.221+j*.089
                z=2.257
                c=[tin,oxblood,custard][(i+j+k)%3]
                h=1.274+.037*((i+j)%3)
                kopi.rod(c,q(x,1.131,z),q(x,h,z),.044,.041,8)
                kopi.rod(c,q(x,h,z),q(x,h+.024,z),.041,.027,8)
                kopi.rod(creamDish,q(x,h+.024,z),q(x,h+.042,z),.028,.027,8)
                kopi.rod(whiteTile,q(x,h+.042,z),q(x,h+.086,z),.023,.004,8,True)
    # Payment terminal, numbered collection plate and a pot of herbs.
    hot.box(charcoal,half-.89,1.338,-.162,.463,.292,.099,q)
    hot.box(dark,half-.89,1.348,-.217,.399,.246,.032,q)
    sign('0'+str(k+1),q(half-.89,1.364,-.24),angle,.287,.168,'transit')
    vase(q,celadon,-half+.734,-.079,1.116,.149,.247)
    solid(q,0,1.462,w,3.676,y,y+4.731)


def diningEnclosure(j):
    # The passage follows the curved core. Narrow vertical acoustic fins
    # step in and out over a dark backing, broken by a lit level marker.
    y=levels[j]
    start=-pi/2-.373
    n=22
    angle=1.352/n
    radius=37.786
    w=radius*2*sin(angle/2)
    for k in range(n):
        a=start+(k+.5)*angle
        x,z=polar(a,radius,radius)
        q=pivot(x,y,z,a-pi*.5)
        fit.box(darkTile,0,2.198,0,w+.003,4.40,.176,q)
        fit.box(ash,0,4.592,-.192,w+.015,.362,.654,q)
        fit.box(creamStone,0,.318,-.088,w+.01,.644,.137,q)
        menu.box(glow,0,4.43,-.476,w-.116,.044,.106,q)
        for i in range(14):
            u=(i-6.5)*w/14
            rise=1.638+.791*sin(a*12+u*.287)+.594*cos(a*4)
            lace.box([ash,chrome,oak,honey,ash][i%5],u,4.401-rise/2,-.184,.104,rise,.207,q)
        for i in [-1,1]:
            menu.rod(glow,q(i*w*.5,.159,-.339),q(i*w*.5,.169,-.339),.048,sides=7,caps=True)
    # Back-lit level marker in the return leg seen from the B1 landing.
    # Fastened to the exposed wall; corners remain outside the footpath.
    a=-pi*.5+.326
    x,z=polar(a,37.287,37.287)
    q=pivot(x,y,z,a-pi*.5)
    fit.box(ash,0,2.416,.116,4.963,4.711,.203,q)
    fit.box(board,0,2.366,-.063,4.866,4.427,.234,q)
    for i in [-1,1]:
        menu.box(glow,i*2.327,2.381,-.181,.027,4.204,.023,q)
    name='B1' if j else 'B2'
    sign(name,q(0,3.269,-.215),a-pi*.5,1.831,1.512,'transit')
    sign('D I N I N G' if j else 'F O O D   H A L L',q(0,2.113,-.216),a-pi*.5,3.083,.392,'way')
    sign('J E W E L    •    C H A N G I',q(0,1.234,-.217),a-pi*.5,2.891,.19,'way')
    menu.box(glow,0,1.527,-.182,3.671,.019,.023,q)
    # Slotted lamellae and recessed lights above the return passages.
    for z in [-34.523,-33.863,-33.203,-32.543,-31.883]:
        fit.box(clad,7.613,levels[j+1]-.465,z,11.497,.101,.201)
        for i in range(5):
            fit.box(ash,7.613,levels[j+1]-.572,z-.232+i*.111,11.538,.173,.057)
        for k in range(3):
            x=3.613+k*3.82
            cyl(lace,ash,x,z,.213,y+4.023,y+4.611,9)
            cyl(menu,glow,x,z,.18,y+4.004,y+4.032,9)

def foodStreet():
    # A paired row of counter-service stalls, each with an open kitchen.
    hawker(0,5.18,-27.14,pi*.5,5.44,'KAYA TOAST',1)
    hawker(0,14.981,-27.53,-pi*.5,5.271,'KATONG LAKSA',0)
    hawker(0,14.981,-22.18,-pi*.5,5.271,'SATAY',2)
    hawker(1,2.44,-27.43,pi*.5,5.326,'KOPI & TEH',3)
    hawker(1,2.44,-22.023,pi*.5,5.326,'BEE HOON',4)
    hawker(1,14.963,-27.43,-pi*.5,5.326,'HOKKIEN MEE',5)
    hawker(1,14.963,-22.023,-pi*.5,5.326,'CHICKEN RICE',6)
    for j in range(2):
        diningEnclosure(j)
        pendants(13.814,-27.44,levels[j],pi*.5)
        pendants(13.814,-22.14,levels[j],pi*.5)
        pendants(3.689 if j else 6.496,-27.42,levels[j],pi*.5)
        for k in range(12,33):
            a=tau*k/34
            if k%5==0 or (k+j*2)%4==1:continue
            x,z=polar(a,15.387,15.387)
            bistroSetting(pivot(x,levels[j],z,a),j*34+k)


def licuala(x,z,y,h,seed):
    # Ruffled fan palm. Each petiole terminates in a pleated, fluted
    # lamina. Individual tips bend behind the ridge and catch the light.
    rng=Random(seed)
    base=(x,y-.087,z)
    apex=(x+.071,y+.51*h,z-.112)
    fern.rod(vines,base,apex,.074,.043,6)
    for j in range(8):
        t=j/7
        a=j*2.39996+rng.uniform(0,.425)
        q=pivot(*apex,a)
        length=h*(.37-.031*t)
        arc=.53+.806*t
        stalk=length*.973
        U=stalk*cos(arc)
        V=stalk*sin(arc)
        p=q(U,V,0)
        fern.rod(fresh[4],apex,p,.016,.008)
        n=12
        beta=.945+rng.uniform(-.144,.192)
        mat=fresh[rng.randrange(6)]
        row=[]
        tilt=.079+rng.uniform(-.177,.177)
        for k in range(2*n+1):
            b=(k/n-1)*beta
            radius=length*(.976-.17*(b/beta)**2)*rng.uniform(.928,1.043)
            if k%2 and (k+j)%3:radius*=.846
            ridge=.021 if not k%2 else -.037
            def point(v):
                H=cos(b)*radius*v
                W=sin(b)*radius*v
                bow=H*H*.451+W*W*.417
                return q(U+H*cos(arc)+.381*bow,V+H*sin(arc)-bow+tilt*W+ridge*v,W)
            half=point(.576)
            end=point(1.)
            if row:
                mid,tip=row[-1]
                fern.polygon(mat,p,mid,half)
                fern.polygon(fresh[(j+2)%6] if not k%5 else mat,mid,tip,end,half)
            row.append((half,end))

def lounge(x,z,y,rx,rz,seed,h=1):
    def plan(outer):
        return [(x+(rx+outer)*cos(i*tau/24),z+(rz+outer)*sin(i*tau/24)) for i in range(24)]
    fit.shaft(charcoal,plan(-.15),y-.027,y+.154)
    fit.shaft(honeyStone,plan(.026),y+.116,y+.421)
    fit.shaft(ash,plan(.107),y+.409,y+.457)
    fit.shaft(honey,plan(.142),y+.463,y+.556,honey)
    fit.shaft(creamStone,plan(-.351),y+.547,y+.811,creamStone)
    fit.shaft(ground,plan(-.494),y+.809,y+.839,ground)
    obstacle(plan(.113),y,y+.815)
    for i in range(24):
        a=i*tau/24
        q=(i+1)*tau/24
        menu.rod(glow,(x+(rx+.04)*cos(a),y+.386,z+(rz+.04)*sin(a)),
                      (x+(rx+.04)*cos(q),y+.386,z+(rz+.04)*sin(q)),.022)
        r=rx-.719;s=rz-.742
        plant(x+r*cos(a),y+.841,z+s*sin(a),5,.46+.212*noise(seed+i),.377+.176*sin(a))
    licuala(x-.11,z,y+.812,h*2.32,seed)
    for i in [-1,1]:
        plant(x+.168*i,y+.824,z+.45*rz*i,17,.577,.509)
        plant(x-.461*i,y+.816,z+.43*rz*i,5,.652,.671)
        plant(x+.183*i,y+.808,z+.64*rz*i,20,.311,.303)
    if h>1:
        plant(x-.243,y+.575,z+.382*rz,3,.849,.613*h)

def winterGarden():
    # Maintain a clear 9m T1 arrival spine and cross aisle to the steps.
    # The long seats follow the island planters; branching stems above
    # the travellers frame the waterfall without screening the sightline.
    lounge(-8.772,-27.238,lobby,1.764,4.322,12)
    lounge(11.327,-24.886,lobby,1.521,4.233,17)
    for side in [-1,1]:
        lounge(side*8.214,-42.118,lobby,1.871,4.27,33+side,1.361)
        lounge(side*7.119,-56.311,lobby,1.702,4.106,96+side,1.22)
    # The upper galleries are visible through the canopy bridge. The
    # shops occupy the southern side of the stacked slabs. Behind them
    # five-metre-deep, lit displays are visible through the entrance.
    for i,z,names in [(3,46.06,['SILK   STUDIO','SUMMER   TEA']),
                      (4,51.31,['EVERGREEN','HOUSE  OF  TASTE']),
                      (5,55.82,['MARMALADE','ROASTER'])]:
        for j,x in enumerate([-3.656,3.656]):
            fitter(levels[i],x,z,0,levels[i+1],7.324,i,j+i*7,names[j])
        # A continuous inter-storey shadow line behind the upper balustrade.
        for side in [-1,1]:
            fit.box(ash,side*4.222,levels[i+1]-.753,z-.451,8.467,.518,.628)
            light.box(glow,side*4.222,levels[i+1]-.998,z-.584,8.338,.045,.265)

def build():
    foodStreet()
    winterGarden()
    arrivalsColonnade()


def arrivalsColonnade():
    # The ceiling drops over two arcades on either side of the exposed
    # arrival route. Short tapered columns carry the gallery. Each has
    # a coved transition behind the head rather than a loose column top.
    for side in [-1,1]:
        angle=-side*pi*.5
        labels=(['BOOKS','LEATHER','SCENTS','CHOCOLATE'] if side==1 else
                ['ROASTERY','APPAREL','TEA HOUSE','JOURNEY'])
        x=side*22.36
        for j,z in enumerate([-39.166,-31.48,-23.792,-16.107]):
            fitter(lobby,x,z,angle,levels[3],7.674,2,3*j+(side+1),labels[j])
            q=pivot(x,lobby,z,angle)
            for n in [-1,1]:
                fit.box(darkOak,n*3.49,5.199,-.763,.327,.614,1.523,q)
            # Oak battens are set below each concrete slab, keeping the
            # return behind the luminaire a different depth.
            for m in range(12):
                v=-.012-.64*m
                fit.box(ash if m%3 else oak,0,5.368,v,7.653,.227,.123,q)
            for m in [-1,0,1]:
                for v in [-5.872,-2.038]:
                    a=m*2.21
                    fit.rod(dark,q(a,5.317,v),q(a,5.517,v),.139,sides=8)
                    menu.rod(led,q(a,5.296,v),q(a,5.321,v),.114,sides=8,caps=True)
            fit.box(ash,0,5.286,-3.737,7.673,.19,.773,q)
            menu.box(glow,0,5.18,-3.927,7.513,.053,.092,q)
        for j,z in enumerate([-43.017,-35.328,-27.636,-19.948,-12.261]):
            x=side*(16.16 if j<4 else 18.412)
            q=pivot(x,lobby,z,angle)
            B=levels[3]-.431-lobby
            fit.rod(creamStone,q(0,.029,0),q(0,B-.296,0),.484,.551,14)
            fit.rod(chrome,q(0,.012,0),q(0,.234,0),.505,sides=14)
            fit.rod(anodised,q(0,B-.484,0),q(0,B-.222,0),.614,.794,14)
            fit.rod(ash,q(0,B-.302,0),q(0,B-.01,0),.739,1.244,14)
            menu.rod(glow,q(0,B-.446,0),q(0,B-.398,0),.68,.709,14)
            for i in range(8):
                a=i*tau/8
                lace.rod(honey,q(.482*cos(a),.226,.482*sin(a)),
                            q(.548*cos(a),B-.466,.548*sin(a)),.037,sides=4)
            obstacle([q(.486*cos(i*tau/9),0,.486*sin(i*tau/9))[::2] for i in range(9)],lobby,levels[3]-.439)
        # Back wall of the south gallery facing the Vortex. Side passage
        # remains clear behind the shops and to and from the exit doors.
        x=side*15.241
        z=52.328
        fitter(lobby,x,z,-side*.279,levels[3],11.55,2,7+side,'SWEETS' if side==1 else 'THE  ARCADE')
        if side<0:fitter(lobby,-25.661,49.087,.29,levels[3],7.866,2,1,'SAMSONITE')
        for level,labels in [(3,['JEWEL  CAFÉ','BOOKSHOP']),
                             (4,['PAPER  TRAIL','HOMEWARES']),
                             (5,['PLAY  SPACE','CAMERA'])]:
            fitter(levels[level],5.411*side,-71.438-(level-3)*2.94,
                   pi,levels[level+1],10.735,level,3*level+side,labels[int(side>0)])

