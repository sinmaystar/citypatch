"""National Library along Middle Road.

References from the library, architect, builder and the National Heritage
Board are listed in SG-BUILDINGS. Programme and reference blocks face one
another across a fully walkable street.
"""
from beach_exhibition import *

def library_building():
    b=Building('National Library / The Pod',136511,trim=831,detail=226)
    k,m,f=b.k,b.m,b.f
    b.extra=[Kit('National Library / The Pod / glazing',972,False)]
    p=library()
    atrium_floor(b,p)
    publicWall(b,p)
    programme(b,p)
    collection(b,p)
    bridges(b,p)
    drawingroom(b)
    b.end()

def stripe(k,p,x1,x2,z,h=.163):
    k.box(basalt,(x1+x2)*.5,h,z,x2-x1,.017,.119,p)

def atrium_floor(b,p):
    k,m,f=b.k,b.m,b.f
    g=shape(p,[(-57.,-5.92),(-45.58,-19.05),(20.093,-18.931),(25.841,-24.816),
            (39.85,-24.673),(46.17,-15.1),(52.531,-11.15),(52.595,42.17),
            (38.17,66.84),(-39.118,66.51),(-39.98,31.),(-58.492,32.03)])
    k.shaft(cover,g,-.247,floorS,concrete)
    volume(g,floorS)
    # Internal street and the continuous line to the street corner.
    for z in (7.5,8.314,23.71,24.419):stripe(m,p,-56.,51.9,z)
    for x in (21.417,22.311,33.218,34.12):
        m.box(basalt,x,.163,-3.901,.112,.018,30.822,p)
    # Reinstated circular paving marker on the Victoria side.
    q=corner(p,-35.73,17.321)
    for radius,col in ((4.262,granite),(3.939,concrete),(3.74,basalt),(3.589,mosaic)):
        h=.176+(4.266-radius)*.034
        f.cap(col,circle(q,radius,44),h)
    for a in (.25*pi,-.25*pi):f.box(basalt,0,.212,0,6.41,.016,.293,corner(q,0,0,a))
    for x,z,w,d in ((-47.981,.931,4.927,8.352),(-47.873,28.293,4.575,5.173),
                    (-17.624,26.16,11.812,3.041),(17.4,26.12,9.122,3.461),(40.91,-4.47,3.729,8.774)):
        base=rect(p,w,d,x,z,.621)
        m.shaft(basalt,base,.142,.699,grass)
        volume(base,.699)
        for i in range(2):
            a=x+w*(.2-i*.4)
            plant(p,a,.674,z+.368,1 if i==0 and x< -44 else 3,.441,.513)
            for j in range(7):plant(p,a+.843*sin(j),.733,z+1.179*cos(j),17,.32+noise(x+j)*.189,.443)
        f.box(teak,x,.671,z-d*.5-.189,w-.754,.091,.482,p)
        for s in (-.35,.35):f.box(basalt,x+w*s,.412,z-d*.5-.131,.179,.518,.387,p)
    # Programme tower overhang leaves an open, sheltered ground floor.
    a=shape(p,[(-42.,-9.321),(-19.,-8.341),(12.76,-5.447),(12.76,3.993),(-41.57,5.71)])
    b.base(a,-.024,6.689,piers=panel,step=6.201,doors=True)
    volume(a,6.681)
    w=rect(p,5.71,15.92,37.93,-13.334,.732)
    b.base(w,.011,6.687,piers=china,step=4.62,doors=False)
    volume(w,6.69)
    for x,z in ((-43.,-13.192),(-34.217,-14.327),(-17.,-9.848),(11.6,-10.629),
                (18.33,-11.24),(18.17,.041),(42.76,-19.472),(42.787,.429)):
        m.rod(china,p(x,.106,z),p(x,6.798,z),.571,.683,12)
        volume(oval(corner(p,x,z),.59,.59,8),6.742)
        f.rod(steel,p(x,.126,z),p(x,.919,z),.627,sides=12)
    sillLift(b,corner(p,27.742,-20.908,pi),floorS,1)
    # Sign board above the sightline across the street. In the rear
    # sill, a low return glows on the floor beside the lift.
    for x,z,t,h,sz in ((27.7,-1.772,pi,4.233,7.816),(-26.651,7.406,-pi*.5,4.283,5.013)):
        r=corner(p,x,z,t)
        m.box(onyx,0,h,0,sz,.841,.351,r)
        for side in (-.432,.432):m.box(steel,side*sz,(6.831+h)*.5,0,.057,6.859-h,.061,r)
        signs('The Pod    /    Lift 7' if x>0 else 'Lift 7     >',r,h,-.194,sz-.684,.455,0,'transit')
        signs('The Plaza     /     Way out' if x>0 else 'Victoria St',corner(r,0,0,pi),h,-.194,sz-.463,.417,0,'way')
    for side in (-1.,1.):
        a=corner(p,side*46.4,13.652,side*pi*.5)
        z=-.718
        m.box(concrete,0,6.337,z,23.875,.446,8.956,a)
        m.box(steel,0,6.223,z-4.451,23.96,.226,.386,a)
        m.box(whiteLed,0,6.096,z-4.454,22.536,.043,.221,a)
        m.box(china,0,5.666,z-4.527,21.976,1.173,.306,a)
        signs('National Library Building',a,5.707,z-4.712,18.95,.913,0,'bank')
        for j in (-1.,1.):
            u=corner(a,j*10.713,z-3.539)
            m.box(panel,0,3.228,0,.297,6.209,.336,u)
            volume(rect(u,.305,.345),6.417)
            m.rod(panel,u(0,2.13,0),u(0,6.204,3.914),.105,sides=5)
    # A centre line of luminaires, held clear of the wayfinding panels.
    for i in range(5):
        x=22.34+i*2.639
        m.box(steel,x,6.403,-10.732,.236,.274,17.913,p)
        m.box(whiteLed,x,6.241,-10.732,.158,.056,17.673,p)
    view('libraryPortal',world(p,27.72,1.816,9.362),world(p,27.717,2.496,-20.679),67)
    view('liftSeven',world(p,26.587,1.768,-14.633),world(p,27.64,2.269,-20.894),60)
    view('libraryPlaza',world(p,-47.63,1.878,15.311),world(p,5.86,10.728,14.741),72)
    view('victoriaWalk',world(p,-74.337,1.786,1.161),world(p,-40.332,12.549,13.186),71)

def publicWall(b,p):
    """Glazed display shelves and the return wall beneath the Foyer."""
    m,f=b.m,b.f
    window=b.extra[0]
    # Painted wayfinding is mounted on solid extrusions, with the
    # bookcases and colour panels visibly set back behind the mullions.
    for n,x in enumerate((-33.23,-10.081,6.213)):
        q=corner(p,x,5.681-.0345*(42.+x),pi-.0345)
        w=10.864
        m.box(granite,0,1.942,-.355,w,3.651,1.23,q)
        m.box(cocoa,0,2.321,-.939,w-.32,2.759,.239,q)
        m.box(onyx,0,.532,-.872,w,.69,.657,q)
        m.box(signBlue,0,3.951,-.992,w,.876,.652,q)
        m.box(panel,0,4.491,-.688,w+.312,.229,2.273,q)
        m.box(daylight,0,4.35,-1.576,w-.071,.089,.057,q)
        signs(('Central Public Library','Drama Centre','Lee Kong Chian Reference Library')[n],q,3.983,-1.334,w-.591,.468)
        wall(window,clarity,q,w-.141,.849,3.506,-1.421)
        volume(rect(q,w+.142,1.649,0.,-.551),4.612)
        for i in range(6):
            u=(i-2.5)*1.752
            m.box(champagne,u-.841,2.168,-1.237,.089,2.665,.46,q)
            f.box(steel,u-.868,2.169,-1.437,.043,2.681,.115,q)
            if i in (1,4):
                f.box(china,u,2.142,-1.139,1.556,2.415,.207,q)
                f.box((greenLine,orange,dock)[n],u,2.543,-1.259,1.528,1.515,.04,q)
                signs(('B1','03','07')[n],q,2.558,-1.296,1.197,.862,u,'way')
                signs(('Return','Tickets','Reference')[n],q,1.493,-1.296,1.39,.231,u,'dark')
                signs(('Book Drop','Theatre','Collections')[n],q,1.194,-1.296,1.311,.166,u,'dark')
                continue
            for j in range(5):
                h=.916+.503*j
                f.box(teak,u,h,-1.182,1.666,.066,.474,q)
                # Hardbacks, archival boxes and thin paperbacks share
                # the same physical ledge. Deterministic length and tint.
                for k in range(10):
                    r=n*121+i*171+j*252+k
                    tall=.232+.219*noise(r+14.6)
                    paint=(pewter,teak,concrete,signBlue,shutters,alba,brick,darkBar,china,bronze)[int(noise(r)*9.999)]
                    x0=u+(k-4.5)*.144
                    f.box(paint,x0,h+.028+tall*.5,-1.249,.125,tall,.118+.083*noise(r+7),q)
                m.box(daylight,u,h+.46,-1.272,1.472,.026,.036,q)
        m.box(panel,-w*.5,2.175,-1.21,.131,2.689,.639,q)
        m.box(panel,w*.5,2.175,-1.21,.131,2.689,.639,q)
    q=corner(p,-36.771,29.155)
    m.box(signBlue,0,3.667,-.44,9.474,1.515,.944,q)
    signs('BOOK   DROP',q,3.744,-.932,7.597,.81,0,'way')
    for i in range(4):
        x=1.862*(i-1.5)
        m.box(panel,x,1.531,-.557,1.817,2.891,.913,q)
        f.box(signBlue,x,1.521,-1.039,1.719,2.576,.118,q)
        f.box(onyx,x,1.339,-1.119,1.196,.277,.139,q)
        f.box(brightMetal,x,1.195,-1.268,1.306,.097,.413,q)
        f.box(daylight,x,1.527,-1.127,.793,.026,.071,q)
        f.box(china,x,2.491,-1.141,.741,.329,.046,q)
        signs('0'+str(4-i),q,2.499,-1.177,.538,.266,x,'bank')
        signs('Return books',q,1.992,-1.134,1.412,.204,x)
        volume(rect(q,1.861,1.462,x,-.677),2.998)
    view('libraryBooks',world(p,-27.87,1.674,12.51),world(p,-33.78,2.565,4.946),57)
    view('bookDrop',world(p,-42.295,1.771,20.845),world(p,-35.916,2.036,28.751),64)

def programme(b,p):
    k,m,f=b.k,b.m,b.f
    # Concave north-east elevation. The colonnade follows an arc at the
    # kerb side. Each bay of glass sits behind, with an additional
    # set-back at the two sky spaces.
    def nose(x):return -14.718-13.36*(abs(x+1.871)/44.981)**2.18
    sillX=[-45.138,-35.391,-24.738,-13.86,-2.815,8.388,19.681,30.44,40.817]
    outer=[(x,nose(x)) for x in sillX]
    outer[0]=(-45.138,-27.348)
    outer[7]=(30.44,-28.215);outer[8]=(40.817,-27.331)
    rest=[(45.22,-21.495),(45.614,3.91),(36.171,6.914),(17.65,8.449),
          (-6.114,6.344),(-42.118,5.516),(-49.61,1.366),(-48.091,-20.179)]
    back=[(x,z+5.591) if 0<i<8 else (x,z+4.317) for i,(x,z) in enumerate(outer)]
    rear=[(43.689,-20.5),(43.441,2.661),(36.171,5.13),(17.65,7.041),
           (-6.114,5.568),(-41.971,4.636),(-47.551,1.076),(-46.891,-19.719)]
    g=shape(p,outer+rest)
    low=shape(p,back+rear)
    m.cap(alba,g,6.677)
    plate=[6.72,11.83,16.942,22.057,27.167,32.283,37.398,42.51,47.626,
           52.736,57.85,62.967,68.082,73.193]
    k.cap(cover,low,plate[-1])
    volume(low,plate[-1],6.553)
    window=glazing(quartz,plate[0],plate[-1],13)
    strips=list(faces(g))
    inner=list(faces(low))
    for i,((a,w,az),(q,d,at)) in enumerate(zip(strips,inner)):
        wall(k,window,q,d,plate[0],plate[-1])
        n=max(1,round(d/1.688))
        for j in range(n):
            mullion(m,steel,q,d*(j/n-.5),plate[0],plate[-1],.084,.174)
        for j,h in enumerate(plate):
            sill(k,china,q,d,h+.336,.247,.83)
            if j<len(plate)-1:
                sill(m,rim,q,d,h+3.804,.236,.097)
                wall(m,slate,q,d,h+.771,h+.917,-.158)
        if i<8:
            # The vertical braces span the windows, not the glazing rim.
            h=76.369+1.021*cos(i*.981)
            k.box(china,-w*.5,(6.013+h)*.5,.601,1.062,h-6.013,1.428,a)
            for j,dy in enumerate(plate):
                if (i in (3,4) and j in (4,5,9,10)) or (i in (0,1) and j in (3,5,7)):continue
                b0,d0,b1,d1=a(-w*.5,dy,-.252),a(w*.5,dy,-.252),q(-d*.5,dy,0.),q(d*.5,dy,0.)
                k.polygon(concrete,b0,d0,d1,b1)
                sill(k,china,a,w+.047,dy-.146,.321,.344,-.044)
                if i<6 and j!=13:
                    for off in (.583,.888):
                        sill(m,panel,a,w,dy+off,.252,.097,.085)
                    for x in (-.26,.26):m.box(panel,w*x,dy+.488,.009,.057,.934,.091,a)
            # Expressed tying beams at the 2-storey divisions.
            for h in (22.334,47.825,73.541):
                k.box(concrete,0,h,.052,w+.073,1.016,.594,a)
        else:
            for j,dy in enumerate(plate[:-1]):
                if 9<=i<=12 and j in (1,2,4,5,7,8,10,11):continue
                sill(k,china,a,w+.049,dy+.46,.82,1.186)
                for off in (1.321,1.57):sill(m,panel,a,w,dy+off,.654,.105)
    # Corner under the Pod is faceted instead of a full glass cylinder.
    a=shape(p,[(24.673,-26.231),(30.114,-28.011),(40.34,-27.686),
        (44.384,-23.564),(45.831,-15.812),(44.337,-7.821),(27.151,-8.351)])
    for j,(r,w,az) in enumerate(faces(a)):
        if j in (1,2,3,4):
            b.curtain(r,w,6.737,73.04,13,quartz,china,.506,1.581,rim,1.713,.113)
            for z in plate[:-1]:sill(m,china,r,w+.068,z+1.515,.533,.123)
    volume(a,78.987,6.689)
    k.shaft(china,shrink(a,.972),73.018,H-.987,concrete)
    g0=oval(podium(),10.543,8.929,28)
    k.shaft(alba,g0,75.284,H-.367,cover)
    volume(g0,H-.348,plate[-1])
    # Curved roof visor with perforated top, a solid inner service band
    # and a true courtyard void between the two wings.
    roof=shape(p,[(u,z-1.842) for u,z in outer]+[(47.461,-20.5),(47.461,5.311),
            (36.171,8.872),(17.65,10.375),(-6.114,8.454),(-42.118,7.738),
            (-50.931,1.866),(-48.83,-20.827)])
    h=76.68
    k.shaft(alba,shrink(low,.969),73.034,74.647,granite)
    volume(roof,h+.73,73.167)
    for j,((a,c),(d,e)) in enumerate(zip(pairs(roof),pairs(shrink(low,.821)))):
        u,w,t=edgePoint(a,c)
        k.box(china,0,h,.011,w+.164,.811,.419,u)
        n=max(1,round(w/1.549))
        for i in range(n):
            x=blend(a,c,i/n);z=blend(d,e,i/n)
            m.rod(panel,(x[0],h,x[1]),(z[0],h,z[1]),.134,sides=4)
        if j in (2,3,4,7,8,10):continue
        m.polygon(concrete,(a[0],h-.119,a[1]),(c[0],h-.119,c[1]),(e[0],h-.119,e[1]),(d[0],h-.119,d[1]))
    k.shaft(china,shrink(low,.819),h-.492,h+.103,panel)
    roofEquipment(b,corner(p,-27.,-5.),h+.096,16.464,5.661)
    view('libraryFront',world(p,6.,47.65,-91.88),world(p,.419,42.614,-4.863),68)
    view('library',world(p,73.479,1.904,-53.647),world(p,4.731,51.818,9.168),75)
    view('libraryAngle',world(p,82.74,48.65,-59.96),world(p,9.33,41.272,11.73),73)
    view('libraryNorth',world(p,71.132,2.05,17.414),world(p,12.7,57.915,.183),76)
    view('librarySky',world(p,128.596,124.36,-116.461),world(p,-2.18,45.07,17.77),45)

def collection(b,p):
    k,m,f=b.k,b.m,b.f
    g=shape(p,[(-40.,29.16),(24.77,29.16),(43.314,31.71),(44.486,63.51),
           (40.603,66.081),(-38.69,65.967),(-40.086,46.75)])
    b.base(g,-.324,6.764,glass=lobby,piers=china,step=7.37)
    volume(g,6.778)
    wallRing=shape(p,[(-45.22,26.14),(-7.2,24.518),(31.57,25.648),(44.793,32.719),
                      (44.817,65.479),(40.031,67.71),(-43.463,67.23),(-45.011,61.11)])
    b.skin(wallRing,6.744,73.178,13,quartz,china,.219,1.294,smoke,1.853,.104,False)
    b.roof(wallRing,73.184,china,1.187)
    volume(wallRing,74.361,6.685)
    for i,(a,w,az) in enumerate(faces(wallRing)):
        for j in range(14):
            if j in (4,9) and i in (0,1,3,7):continue
            y=6.744+j*5.11
            r=4.196 if i in (0,1,7) else 2.112
            sill(k,china,a,w+.193,y+.633,r,.376,end=True)
            for h in (.981,1.293,1.624):sill(m,concrete,a,w+.085,y+h,.39,.174,-r+.257)
            for n in range(max(1,round(w/3.218))):
                x=w*(n/max(1,round(w/3.218))-.5)
                m.box(rim,x,y+1.232,-r+.263,.076,1.089,.095,a)
        if i<2 or i==7:
            for j in (19.982,45.527):
                k.box(granite,0,j,-3.363,w,.872,6.168,a)
                m.box(grass,0,j+.451,-4.825,w-.248,.181,2.977,a)
                for t in range(max(1,round(w*.346))):
                    x=w*((t+.5)/max(1,round(w*.346))-.5)
                    plant(a,x,j+.513,-4.268,17,.57,.724)
                    if t%2:
                        plant(a,x,j+.521,-3.298,16,.151,.262)
                        creeper(m,a,x,-6.55,j+.767,2.11,1.728+noise(j+t),i*45+t)
    lip=shrink(wallRing,1.099)
    k.shaft(china,lip,75.548,76.09,panel)
    k.cap(pewter,shrink(lip,.84),76.128)
    volume(lip,76.174,75.496)
    for i in range(27):m.box(panel,-41.712+3.228*i,76.321,46.31,.21,.454,36.917,p)
    roofEquipment(b,corner(p,-26.31,48.674),76.387,23.74,13.828)
    for i in range(5):
        q=corner(p,-36.12+i*17.124,48.06)
        for j in (-14.3,14.3):
            m.rod(panel,q(0,73.204,j),q(0,75.604,j),.421,sides=6)
    view('libraryCourt',world(p,29.248,27.56,10.78),world(p,-4.,32.76,26.39),61)

def bridges(b,p):
    k,m,f=b.k,b.m,b.f
    for j,h in enumerate((16.777,32.126,47.467,62.813)):
        a=corner(p,35.,15.944,pi*.5)
        g=rect(a,27.514,12.141)
        k.shaft(alba,g,h-.471,h,concrete)
        m.cap(concrete,g,h-.472)
        volume(g,h,h-.479)
        for x,w in ((-5.965,1.),(5.965,-1.)):
            q=corner(a,0,x,pi if w<0 else 0)
            sill(m,china,q,27.626,h-.271,.454,.725)
            for i in range(6):sill(m,panel,q,27.626,h+.182+i*.187,.095,.08)
            for i in range(13):m.box(panel,(i-6)*2.136,h+.511,-.031,.099,1.307,.182,q)
            for s in (-1,1):m.rod(panel,q(s*12.51,h-.114,.118),q(-s*12.54,h+14.971,.118),.147,sides=6)
        m.box(steel,0,h-.547,0,27.37,.217,.74,a)
        m.box(daylight,0,h-.689,0,27.341,.102,.306,a)
        # Recessed bridges connect the stacks in the shaded central void.
        g=rect(p,6.47,24.641,-16.,15.197)
        k.shaft(concrete,g,h-1.618,h-.863)
        b.skin(g,h-.824,h+4.117,1,quartz,panel,.342,.933,brightMetal,2.144,.086)
        volume(g,h+4.118,h-1.611)
    # Roof and trusses allow daylight to reach the open street below.
    for j in range(12):
        x=-44.273+j*8.211
        m.box(panel,x,75.94,15.64,.282,.714,22.428,p)
        m.rod(panel,p(x,72.573,6.114),p(x,75.961,27.34),.156,sides=4)
        if j<11:
            for n in range(6):m.box(china,x+.683+n*1.367,76.378,15.61,.431,.209,21.721,p)
    volume(rect(p,91.112,21.564,.889,15.344),76.49,75.726)
def build():library_building()

