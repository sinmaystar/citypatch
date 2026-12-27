"""A visitor's view of the Sultan Mosque. Publicly photographed elements.
Patterns are geometric. No recreated sacred text or simulated worship."""
from gelam_front import *
sage='7491745'
fern='4a64495'
green='314e3b5'
water='88a2895'
mat='69703825'
wine='8c3b2d25'
weft='be984c25'
white='e7dcb525'
mahogany='482f213'
ebony='31241d3'

def prayer_mat(f):
    f.use(4,'Woven floor')
    f.box(mat,3.159,1.002,0,37.791,.042,32.616)
    for j in range(30):
        u=-15.55+j*1.286
        f.box(wine,u,1.019,0,.168,.014,32.591)
    f.box(weft,3.129,1.021,.0,37.79,.014,.306)
    f.use(4,'Inlaid carpet rosettes')
    for j in range(29):
        u=-15.55+j*1.286
        for k in range(-15,15):
            b=(k+.5)*1.057
            # Each field is set out in the local qibla frame. Raised fibres
            # are kept just above the fill and inset from the traffic strips.
            star=[(u+.643+r*cos(t*pi/8),b-r*sin(t*pi/8),1.026) for t in range(16) for r in [.401 if t%2==0 else .29]]
            f.face(weft if (k+j)%3 else 'b5995525',star)
            for t in range(7):
               U=u+.643+(.228*cos(t*pi/3) if t<6 else 0)
               B=b+(.228*sin(t*pi/3) if t<6 else 0)
               f.face(white,[(U+.062*cos(n*pi/3),B-.062*sin(n*pi/3),1.029) for n in range(6)])
            for l in [0,.23,.46]:
                f.face(white,[(u+.062*cos(n*pi/3),b+l-.074*sin(n*pi/3),1.03) for n in range(6)])

def lamp(f,u,b,high,low,r):
    f.use(2,'Suspended brass')
    f.rod(gilt,(u,b,high),(u,b,low+.361*r),.023*r,7)
    f.lathe(saffron,u,b,[(low+.073*r,.132*r),(low+.238*r,.535*r),(low+.429*r,.531*r),(low+.472*r,.432*r),(low+.53*r,.361*r),(low+.604*r,.175*r)],23)
    f.lathe(gilt,u,b,[(low+.017*r,.037*r),(low+.19*r,.15*r),(low+.199*r,.231*r)],11)
    n=10 if r>.6 else 6
    for i in range(n):
        e=f.sub(u,b,tau*i/n)
        e.use(2,'Lamp pendants')
        e.rod(gilt,(0,.141*r,low+.221*r),(0,.848*r,low+.328*r),.041*r,6)
        e.rod(gilt,(0,.779*r,low+.344*r),(0,.047*r,low+1.595*r),.014*r,4)
        z=low+.304*r
        e.lathe('ffe5b94',0,.818*r,[(z,r*.089),(z+.531*r,.126*r),(z+.789*r,.11*r)],8)
        e.lathe(gilt,0,.818*r,[(z+.759*r,.153*r),(z+.841*r,.137*r),(z+1.093*r,.021*r)],8)
        e.lathe('f8d08a4',0,.416*r,[(low-.299*r,.037*r),(low+.086*r,.084*r),(low+.25*r,.063*r)],8)
        e.rod(gilt,(0,.367*r,z),(0,.379*r,low-.295*r),r*.023,5)

def ceiling_fan(f,u,b,y,angle):
    f.use(3,'Westinghouse fans')
    f.rod(cream,(u,b,y),(u,b,y-.468),.046,6)
    f.lathe(dove,u,b,[(y-.537,.099),(y-.509,.194),(y-.417,.194),(y-.39,.09)],12)
    for k in range(3):
        q=f.sub(u,b,angle+tau*k/3)
        q.use(3,'Westinghouse fans')
        q.taper(cream,.616,y-.488,0,.87,.064,.184,.881,.184,.045)

def mihrab(e):
    # Uprights, pointed ribs, recessed niche, fretted timber panels and
    # stair with brass nosings. The visitor path stops before the prayer wall.
    e.use(0,'Niche')
    e.box(sage,0,6.593,0,16.226,11.96,.873)
    e.box(green,0,5.921,.441,5.251,9.809,.231)
    poly(e,green,0,.441,.231,ogive(2.621,10.666,1.716,'spear'))
    for i in [-1,1]:
        for k in range(2):
            x=i*(6.515-k*2.964)
            e.use(1,'Sage window reveals')
            e.box(fern,x,6.098,.518,2.655,9.934,.11)
            poly(e,fern,x,.517,.11,ogive(1.328,10.946,1.293,'spear'))
            e.box(water,x,6.08,.568,2.434,9.924,.124)
            poly(e,water,x,.568,.124,ogive(1.215,10.938,1.186,'spear'))
            e.box(sage,x,5.704,.644,2.39,8.891,.119)
            e.use(2,'Floral tempera')
            ring(e,mahogany,x,4.081,.789,.353,.062,.063,23)
            for t in range(8):
                q=t*tau/8
                e.rod(gilt,(x,.782,4.078),(x+cos(q)*.287,.782,4.078+sin(q)*.287),.025,5)
        for X in [2.703,5.121,7.866]:
            e.use(1,'Mihrab piers')
            facet(e,water,(X*i,.692),.991,9.991,.334)
            facet(e,pearl,(X*i,.692),1.003,.816,.423)
            facet(e,gilt,(X*i,.692),9.171,.099,.367)
            facet(e,sage,(X*i,.692),9.212,.566,.382,8,.594)
        for X,C in [(2.199,gilt),(2.347,fern),(2.472,gilt),(2.604,green)]:
            e.box(C,X*i,5.552,.732,.125,9.149,.192)
    for r,c in [(2.754,green),(2.526,gilt),(2.371,fern),(2.221,gilt)]:
        e.use(1,'Niche archivolts')
        pointed(e,c,0,.727,r,10.061,r*.932,.238,.149,'spear')
    e.use(1,'Inlaid screen')
    # The half vault sweeps back behind the timber screen. The ribs and
    # the crown have their own depths, even in a view down a side aisle.
    e.box(ebony,0,7.998,.811,4.224,1.947,.242)
    opening(e,0,.811,1.336,5.417,1.617,7.202,.241,'foil',ebony)
    for sign in (-1,1):
        e.box(ebony,sign*1.695,4.103,.811,.844,6.146,.242)
    e.use(1,'Recessed mihrab')
    arc=ogive(1.33,5.417,1.612,'foil')
    def shell(i,j):
        a=i/(len(arc)-1)
        x,y=arc[i]
        v=[1.028,1.288,3.661,4.813,5.427,y][j]
        b=1.016-.387*sin(pi*a)**.96
        return x,b+(1.016-b)*[0,0,0,.02,.093,1][j],v
    for i in range(len(arc)-1):
        for j in range(5):
            col=['bea4705','decc985','e6d4a05','d7b77f5','f0d9975'][j]
            e.face(col,[shell(i+1,j),shell(i,j),shell(i,j+1),shell(i+1,j+1)])
        for j in [1,3,4]:
            x,b,z=shell(i,j);xx,bb,zz=shell(i+1,j)
            e.rod(gilt,(x,b+.017,z),(xx,bb+.017,zz),.021,6)
    e.use(2,'Vault moulding and pendant')
    for i in range(3,len(arc)-3,5):
        x,b,z=shell(i,3);X,B,Z=shell(i,4);xx,bb,zz=shell(i,5)
        e.rod(saffron,(x,b+.021,z),(X,B+.022,Z),.022,6)
        e.rod(gilt,(X,B+.022,Z),(xx,bb+.021,zz),.021,6)
    for s in [-1,1]:
        for i in range(4):
            e.box(fern,s*(2.763+.321*i),6.337,.797,.229,.279,.077)
            e.box(cream,s*1.578,5.162+i*.794,1.009,.377,.051,.074)
        for k in [2.126,2.401]:
            e.box(saffron,s*k,4.894,1.055,.071,7.681,.096)
    e.rod(saffron,(0,.955,4.964),(0,.955,6.707),.019,6)
    e.lathe(gilt,0,.955,[(4.281,.017),(4.518,.124),(4.583,.278),(4.936,.193),(5.03,.028)],8)
    e.lathe('f5dc964',0,.955,[(4.624,.27),(4.889,.222)],8)
    for j in range(8):
        a=tau*j/8
        e.rod(ebony,(.27*cos(a),.955+.27*sin(a),4.601),(.214*cos(a),.955+.214*sin(a),4.912),.019,6)
    # Small, repeated eightfold relief, conformed to the shell. Keep
    # the varying setback from the arc mesh clear of the lamp and trim.
    def radius(x):
        for a,b in zip(range(len(arc)-1),range(1,len(arc))):
            u,v,h=shell(a,2);s,t,_=shell(b,2)
            if s<=x<=u:return (v+(t-v)*(x-u)/(s-u))+.017
        return 1.
    e.use(3,'Pierced eightfold inlay')
    for j in range(10):
        z=1.476+j*.323
        for i in range(-3,4):
            x=i*.336
            r=radius(x)
            def emboss(x,y):return x,radius(x),y
            for k in range(8):
                a=k*pi/4
                e.face('bf95545',[emboss(x+.154*cos(a),z+.154*sin(a)),
                                 emboss(x+.058*cos(a+.3927),z+.058*sin(a+.3927)),
                                 emboss(x+.045*cos(a),z+.045*sin(a)),
                                 emboss(x+.058*cos(a-.3927),z+.058*sin(a-.3927))])
                if not k%2:
                    e.rod('aa82552',(x+.096*cos(a),r+.022,z+.096*sin(a)),
                      (x+.167*cos(a),radius(x+.167*cos(a))+.009,z+.167*sin(a)),.008,4)
            ring(e,'a677395',x,z,r+.009,.058,.012,.022,8)
    for i in [-1,1]:
        for x in [1.445,1.849,1.984]:
            e.box(gilt,x*i,4.631,1.032,.023,6.994,.057)
        for j in range(9):
            x=i*6.46
            # The narrow bars are set back into the plaster reveal.
            for u in ([-.475,.475] if j==0 else []):
                e.box(fern,x+u,5.899,.711,.034,8.32,.042)
            e.box(fern,x,1.79+.857*j,.712,1.996,.026,.047)
    for s in [-1,1]:
        e.box(gilt,s*1.326,3.215,1.048,.143,4.392,.125)
        facet(e,pearl,(s*1.259,1.049),1.047,3.359,.106)
        e.use(2,'Carved jambs')
        for j in range(19):
            for k in [-1,1]:
                z=1.313+j*.38
                line(e,saffron,(s*1.644,z-.21),(s*1.644+.179*k,z),1.,.089,.058)
                line(e,gilt,(s*1.644+.179*k,z),(s*1.644,z+.211),1.,.089,.062)
    for r,c in [(1.385,gilt),(1.53,saffron)]:
        pointed(e,c,0,1.071,r,5.372,r*1.168,.163,.086,'foil')
    for z in [8.562,9.316,9.624]:e.box(gilt,0,z,.941,4.199,.108,.119)
    for z in [7.84,10.423]:
        e.use(2,'Carved rosettes')
        ring(e,gilt,0,z,.988,.676,.059,.113)
        for i in range(8):
            a=i*pi/4
            ring(e,saffron,.356*cos(a),z+.356*sin(a),1.047,.186,.048,.089,12)
    for j in range(9):
        W=3.613-.309*j
        e.use(2,'Timber steps')
        e.box(mahogany,4.029,1.083+.128*j,W,1.377,.222+.256*j,.361)
        e.box(gilt,4.029,1.19+.257*j,W+.176,1.388,.047,.049)
    for k in [-1,1]:
        x=4.03+.659*k
        for j in range(8):
            e.box(mahogany,x,1.604+j*.258,3.608-.309*j,.074,.871,.083)
        for b,z in [(1.111,3.123),(3.631,1.109)]:
            facet(e,mahogany,(x,b),z,1.184,.106)
            e.lathe(gilt,x,b,[(z+.991,.122),(z+1.092,.079),(z+1.251,.058),(z+1.358,.014)],8)
        e.rod(mahogany,(x,3.879,1.921),(x,1.084,4.25),.071,8)
        e.rod(gilt,(x,3.869,1.995),(x,1.067,4.322),.019,6)

def enter(f):
    prayer_mat(f)
    e=f.sub(-13.826,0,pi/2)
    mihrab(e)
    for s in [-1,1]:
        f.use(0,'Mezzanine')
        f.box(sage,3.514,5.971,s*12.133,38.432,.378,8.48)
        f.box(pearl,3.514,5.922,s*12.133,38.591,.333,8.732)
        # Ribbons of painted plaster and ivory on the balcony fascia.
        f.box(fern,3.653,6.178,s*7.807,38.639,.971,.254)
        f.box(water,3.653,6.177,s*7.701,38.571,.841,.146)
        f.box(cream,3.653,6.177,s*7.612,38.551,.622,.05)
        for j in range(6):
            u=-15.64+7.565*j;b=7.886*s
            f.use(0,'Octagonal aisle piers')
            facet(f,pearl,(u,b),1.021,10.334,.546)
            facet(f,dove,(u,b),1.021,.772,.721)
            facet(f,cream,(u,b),1.586,.374,.688,8,.596)
            for z in [5.649,6.517,9.451]:
                facet(f,fern,(u,b),z,.174,.601)
            facet(f,sage,(u,b),9.602,.674,.602,8,.953)
            f.use(2,'Pillar lanterns')
            f.box(gilt,u,5.292,b-s*.516,.286,.421,.181)
            f.box('ffdf8c4',u,5.323,b-s*.637,.174,.339,.118)
            if j==5:break
            q=f.sub(u+3.781,b,pi if s>0 else 0)
            q.use(1,'Arcade ribs')
            opening(q,0,0,3.349,9.672,1.974,12.232,.722,'spear',cream)
            pointed(q,sage,0,.347,3.418,9.672,2.029,.179,.173)
            balcony(q,0,.071,6.546,7.451,True)
            ceiling_fan(f,u+3.789,13.64*s,5.789,j*.749)
            ceiling_fan(f,u+3.79,11.84*s,11.576,j*.791)
            lamp(f,u+.043,12.248*s,5.715,4.199,.463)
            f.use(1,'Lateral openings')
            for i in range(2):
                X=u+1.896+3.783*i
                B=b*1.939
                f.box('f7f6ec4',X,2.621,B,2.91,3.209,.128)
                poly(f,'e6dcc94',X,B,.132,ogive(1.453,4.206,1.417,'spear'))
                pointed(f,ink,X,B-.092*s,1.531,4.206,1.501,.141,.094)
                tracery(f,X,B-.131*s,4.206,1.464,1.404,ink)
                f.use(2,'Rebated shutters')
                for dx in [-.681,0,.681]:
                    f.box(ink,X+dx,2.619,B-.126*s,.051,3.131,.069)
                for dy in [1.793,2.614,3.396,4.171]:
                    f.box(umber,X,dy,B-.113*s,2.862,.063,.069)
                for m in [-1,1]:
                    for n in range(13):
                        z=1.113+.231*n
                        f.box(fern if n%4 else green,X+1.061*m,z,B-.108*s,.677,.221,.072,.014)
                        f.box(water,X+1.061*m,z+.093,B-.151*s,.687,.046,.052)
                for d in [-1,1]:f.box(ink,X+1.464*d,2.637,B-.08*s,.094,3.236,.127)
        for j in range(3):
            u=-13.166+3.362*j
            f.use(2,'Book racks')
            f.box(mahogany,u,1.768,15.15*s,3.257,1.488,.837)
            for k in range(3):
                for b in range(14):
                    f.box([green,saffron,pearl,umber,dove][(b+j*4+11*k)%5],u+(b-6.5)*.215,1.316+k*.427,s*14.718,.195,.361,.219)
    for j in range(6):
        g=f.sub(-15.657+j*7.564,0,pi/2)
        g.use(1,'Transverse vaults')
        pointed(g,sage,0,0,7.78,9.68,2.289,.716,.317)
        pointed(g,pearl,0,.36,7.626,9.682,2.166,.067,.133)
        if j<5:lamp(f,-11.876+j*7.567,0,11.862,8.273,1.394 if j==1 else 1.04)
    # The vestibule opens to a visitor gallery. No colliders on the
    # carpets or between the sightline and the decorative west end.
    f.use(0,'Entrance transom')
    f.box(cream,22.196,9.176,0,.471,6.099,16.283)
    for s in [-1,1]:f.box(cream,22.135,3.32,6.494*s,.549,6.467,3.149)
    for j in range(10):
        f.box(pearl,3.211,11.826,(j-4.5)*1.543,38.059,.182,.122)
    for j in range(15):f.box(pearl,3.214+(j-7)*2.518,11.836,0,.127,.143,15.487)
    f.box(cream,3.223,11.949,0,38.469,.188,15.94)

def softboxes(f):
    import bpy
    for i in range(5):
        for s in [-1,1,0]:
            xx=-11.93+i*7.531
            light=bpy.data.lights.new('Lantern pool','AREA')
            light.energy=428 if s else (545 if i==0 else 726)
            light.specular_factor=.289
            light.shape='DISK';light.size=3.611
            light.color=(1.,.955,.871)
            ob=bpy.data.objects.new('Prayer room indirect',light)
            ob.visible_glossy=False
            bpy.context.scene.collection.objects.link(ob)
            ob.location=f.p(xx,s*12.041,4.83 if s else 7.886)
    for s in [-1,1]:
        for j in range(3):
            w=bpy.data.lights.new('Courtyard light','AREA')
            w.energy=696;w.color=(.862,.935,1);w.size=4.7
            ob=bpy.data.objects.new('Diffuse daylight',w)
            bpy.context.scene.collection.objects.link(ob)
            ob.location=f.p(-9.5+12.323*j,s*15.174,3.74)
            ob.rotation_euler=(Vector(f.p(-9.5+12.323*j,s*3.774,1.342))-ob.location).to_track_quat('-Z','Y').to_euler()
    light=bpy.data.lights.new('Visitor threshold','AREA')
    light.energy=420;light.shape='DISK';light.size=2.84;light.color=(1.,.865,.697)
    ob=bpy.data.objects.new('Vestibule',light);bpy.context.scene.collection.objects.link(ob)
    ob.location=f.p(27.213,0,6.041)

