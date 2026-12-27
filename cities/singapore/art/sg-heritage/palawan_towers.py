"""Open-sided timber viewing towers, Palawan Beach islet.
The central gallery passes over the path. The two surveyed square
footprints are staggered 2.85 m across the shore, not mirror images.
"""
from palawan_span import *
origin=(-6749.25,2985.625,-.68)
dark='4333333'
post='4d39363'
fascia='5a433e3'
lap='72554f3'
trim='8d64513'
slat='9065453'
light='af8d723'
zinc='6963612'
shingle='674e433'
charcoal='3c302c3'
rng=Random(8338)
low=2.357
rise=.176
high=low+26*rise
crown=high+26*rise
W=4.289
U=9.323
B=.183
R=1.846

def slab(e,x,b,w,d,y,edge=True):
    n=max(3,round(d/.162))
    e.use(0,'Deck boxes')
    e.box(fascia,x,y-.197,b,w,.339,d)
    e.use(1,'Timber floors')
    for i in range(n):
        c=rng.choice(['8566543','90725f3','8c6d593','9178643','896f5f3','90715d3'])
        e.box(c,x,y-.035,b+(i+.5-n*.5)*d/n,w,.069,d/n-.011)
    if not edge:return
    e.use(2,'Soffit battens')
    for i in range(n):
        e.box(dark,x,y-.379,b+(i+.5-n*.5)*d/n,w,.039,d/n-.018)
def skirt(e,w,y,inset=0):
    for j in range(4):
        a=e.sub(0,0,pi*j*.5)
        a.use(0,'Fascia')
        a.box(dark,0,y-.353,w*.5,w,.677,.11)
        a.use(1,'Weatherboards')
        for k in range(5):
            a.taper(lap if k%2 else fascia,0,y-.692+.132*k,w*.5+.069,w+.117,.131,.083,w+.103,.068,-.047)

def rail(e,u,b,w,y,delta=0,knee=False):
    a=e.sub(u,b)
    a.use(1,'Guard frames')
    # intermediate posts, round cap, lead chamfer, ochre splats
    n=max(1,round(w/1.413))
    for j in range(n+1):
        x=-w*.5+j*w/n;z=y+delta*j/n
        a.box(fascia,x,z+.532,0,.139,1.131,.141,.018)
        a.taper(post,x,z+1.095,0,.154,.083,.161,.077,.077)
    a.rod(dark,(-w*.5,0,y+1.05),(w*.5,0,y+delta+1.05),.071,11)
    rake(a,post,-w*.5,y+.107,0,w*.5,y+delta+.107,.103,.074)
    for j in range(n):
        q=max(1,round(w/n/.235))
        for l in range(1,q):
            s=(j+l/q)/n
            a.box(trim if l%3 else slat,(s-.5)*w,y+.558+delta*s,0,.104,.978,.062,.009)
    a.use(2,'Guard pressings')
    for i in range(n+1):
        x=-w*.5+i*w/n;z=y+delta*i/n
        for k in [.179,.972]:a.rod(zinc,(x,-.082,z+k),(x,.085,z+k),.021,6)
def run(f,x,b,w,y,h,axis=0):
    a=f.sub(x,b,axis)
    rail(a,0,0,w,y,h)

def flights(f,y):
    for i in [0,1]:
        s=1-2*i
        a=f.sub(0,0,i*pi)
        # Ascending in local +b. Second half returns toward the landing.
        z=y+13*rise*i
        x=-.791
        tread=R*2/13
        a.use(1,'Open risers')
        for j in range(13):
            b=-R+(j+.5)*tread
            y1=z+(j+1)*rise
            a.box(rng.choice(planks),x,y1-.048,b,1.448,.096,tread+.033,.014)
            a.box('b899773',x,y1-.029,b-tread*.5,1.452,.031,.039)
            a.box(fascia,x,y1-.089,b+tread*.32,1.413,.153,.054)
        for k in [-1,1]:
            u=x+k*.688
            rake(a.sub(u,0,-pi/2).use(1,'Stair stringers'),post,-R-.163,z-.142,0,R+.108,z+13*rise-.013,.303,.134)
            run(a,u,0,R*2,z,13*rise,-pi/2)
    slab(f,0,2.668,3.055,1.647,y+13*rise)
    run(f,0,3.449,2.982,y+13*rise,0)
    for s in [-1,1]:run(f,s*1.467,2.656,1.637,y+13*rise,0,-pi/2)
def gallery(e,y,base=False,top=False):
    if base:
        slab(e,0,0,W*2,W*2,y)
        e.use(0,'Pavilion')
        e.box('b7a8998',0,y-.405,0,W*2+.018,.612,W*2+.018)
    else:
        slab(e,0,-(W+R)*.5,2*W,W-R,y)
        slab(e,0,(W+2.415)*.5,2*W,W-2.415,y)
        for s in (-1,1):
            slab(e,s*(W+1.582)*.5,.2845,W-1.582,R*2+.569,y)
            run(e,s*1.569,.2845,R*2+.569,y,0,-pi/2)
        run(e,0,2.517,3.152,y,0)
        if top:run(e,-.756,-R,1.487,y,0)
        skirt(e,W*2,y)
def hip(e,w0,w1,y0,y1,upper=False):
    for j in range(4):
        f=e.sub(0,0,j*pi/2)
        f.use(0,'Roof planes')
        def side(w,y):return [(-w,w,y),(w,w,y)]
        # Open core, no solid face through the upper stairs.
        base=side(w0,y0)+side(w1,y1)[::-1]
        q=[f.p(x,b,y) for x,b,y in base]+[f.p(x,b,y-.198) for x,b,y in base]
        f.part.piece(q,[(0,1,2,3),(7,6,5,4),(4,5,1,0),(5,6,2,1),(6,7,3,2),(7,4,0,3)],shingle)
        f.box(dark,0,y0-.161,w0,2*w0+.03,.247,.116)
        f.use(1,'Shingle caps')
        f.rod('8c68503',(-w0,w0,y0),(-w1,w1,y1),.063,7)
        f.box(trim,0,y0-.102,w0+.044,2*w0+.026,.048,.095)
        n=round((w0-w1)/.164)
        f.use(2,'Hand-split shingles')
        for r in range(n):
            a0,a1=r/n,min(1,(r+1.14)/n)
            p0=w0*(1-a0)+w1*a0;p1=w0*(1-a1)+w1*a1
            h0=y0*(1-a0)+y1*a0+.044;h1=y0*(1-a1)+y1*a1+.02
            count=round((p0+p1)/.289)
            for k in range(count):
                u=-1+2*k/count;v=-1+2*(k+1)/count
                c=rng.choice(['7858493','664e473','67514b3','644b433','805f4b3','7a594a3'])
                f.face(c,[(u*p0,p0,h0),(v*p0-.005,p0,h0),(v*p1-.005,p1,h1),(u*p1,p1,h1)])
            f.rod(fascia,(-p0,p0,h0-.016),(p0,p0,h0-.016),.02,5)
        if upper:
            f.use(1,'Copper ridge vents')
            f.box(dark,0,y1+.208,w1-.16,w1*2,.619,.225)
            for i in range(5):f.box(fascia,0,y1+.112+i*.072,w1+.014,2*w1,.036,.299)
            for k in range(-5,6):f.box(iron,.238*k,y1+.221,w1+.157,.041,.471,.048)
            f.box(fascia,0,y1+.551,0,3.397,.174,3.397)
    if upper:e.use(0,'Apex').taper(shingle,0,y1+.634,0,3.662,.619,3.662,.062,.062)
def canopy(f,side):
    for i in [-1,1]:
        for j in [-1,1]:
            x=i*2.086;b=j*2.092
            f.use(0,'Heartwood columns')
            f.lathe(post,x,b,[(low-.053,.238),(high-.282,.236),(high+.284,.21),(crown-.097,.209),(crown+.282,.167),(14.478,.163)],16)
            f.lathe(charcoal,x,b,[(low,.305),(low+.146,.305),(low+.23,.256)],16)
            f.use(1,'Column straps')
            for y in [low+.261,5.18,high+.219,10.65,crown+.071,13.86]:
                f.lathe(zinc,x,b,[(y,.233),(y+.089,.233)],16)
    for j in range(4):
        a=f.sub(0,0,j*pi/2)
        a.use(0,'Crown beams')
        a.box(post,0,14.291,2.101,8.428,.322,.317)
        a.box(fascia,0,5.534,2.101,8.421,.361,.313)
        a.use(1,'Lamp brackets')
        a.rod(iron,(2.078,2.139,4.899),(2.078,2.681,4.901),.038,8)
        a.lathe(iron,2.078,2.664,[(4.557,.217),(4.64,.149),(4.697,.085),(4.917,.063)],10)
        a.lathe('ffdd974',2.078,2.664,[(4.48,.078),(4.578,.131)],12)
        for k in range(-6,7):
            a.rod(fascia,(k*.654,4.461,14.19),(k*.185,1.29,15.858),.049,6)
            a.rod(fascia,(k*.772,5.262,5.171),(k*.402,2.656,6.136),.054,5)
    hip(f,5.362,2.647,5.329,6.637)
    hip(f,4.654,1.383,14.346,15.943,True)

def point(e,x,b,z):
    face=e.sub(x,b,pi)
    face.use(1,'Timber sign')
    for k in [-1,1]:
        face.box(dark,1.047*k,z+1.016,0,.132,2.046,.132,.014)
        face.rod(iron,(.832*k,0,z+1.873),(.832*k,0,z+1.557),.018,7)
    face.box(dark,0,z+1.848,0,2.472,.125,.152)
    face.box(lap,0,z+1.281,0,1.896,.72,.105,.063)
    face.use(2,'Hand-cut lettering')
    for i,(line,w) in enumerate([('THE SOUTHERNMOST',1.646),('POINT OF',.889),('CONTINENTAL ASIA',1.434)]):
        face.label('ecdfc75',line,0,z+1.49-.205*i,.062,w,.122,.018,1.085)
def landing(f):
    # Sea-side landing, an independent OSM pier and not a third tower.
    a=f.sub(1.436,16.102,.017)
    slab(a,0,0,7.59,3.051,2.106)
    for s in [-1,1]:
        for i in [-1,1]:
            a.use(1,'Jetty piles')
            a.lathe('5149443',i*3.487,s*1.212,[(-2.771,.173),(2.023,.179)],10)
        run(a,2.494*s,-1.438,2.405,2.106,0)
        run(a,3.72*s,0,2.889,2.106,0,-pi/2)
    run(a,0,1.478,7.456,2.106,0)
    q=f.sub(.68,11.642,-.097)
    slab(q,0,0,2.211,6.333,2.108)
    for s in [-1,1]:
        run(q,s*1.059,0,6.16,2.106,0,-pi/2)

def lookouts(f):
    for k in [-1,1]:
        a=f.sub(k*U,B-1.425*k)
        gallery(a,low,True)
        gallery(a,high)
        gallery(a,crown,False,True)
        flights(a,low);flights(a,high)
        canopy(a,k)
        for z in (low,high,crown):
            for j in (-1,1):run(a,0,j*(W-.085),W*2-.167,z,0)
            run(a,k*(W-.085),0,W*2-.167,z,0,-pi/2)
            if z==crown:run(a,-k*(W-.085),0,W*2-.167,z,0,-pi/2)
            else:
                for s in (-1,1):
                    u=1.425*k+s*(.844 if z==high else 1.067)
                    v=s*(W-.085)
                    run(a,-k*(W-.085),(u+v)*.5,abs(v-u),z,0,-pi/2)
        a.use(1,'Entry thresholds')
        a.box('c3b5a48',-k*4.553,2.031,k*1.425,.569,.295,2.165,.018)
        for i in [-1,1]:
            v=2.498
            a.box(lap,3.429*i,2.811,v,.63,.094,1.496,.047)
            for j in [-1,1]:a.box(post,3.429*i,2.53,v+j*.527,.38,.521,.17)
    # Transverse link, same orientation as surveyed 8.1 by 1.6 m opening.
    bridge=f.sub(0,B,pi/2)
    slab(bridge,0,0,1.706,10.137,high)
    for s in [-1,1]:run(f,0,B+.835*s,10.286,high,0)
    point(f,-.814,-12.896,2)
    landing(f)

