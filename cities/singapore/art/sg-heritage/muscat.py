"""Architectural kit for 3 Muscat Street. u east-southeast toward the
street, b south-southwest, y up. Units are metres. See SG-GELAM.md.
"""
from civic import *
from random import Random
cream='f4eee05'
pearl='e7e2d45'
dove='a29b925'
umber='54464d5'
mauve='62515a5'
base='8773748'
dark='30262c5'
saffron='ae76312'
gilt='d5a8492'
lattice='5f46333'
cinnamon='a478543'
pine='ba926e3'
ink='281e1d3'
glass='372e2a1'
lead='423b402'
jet='2d30302'
gold='e1bd7124'
floorY=1.01

def facet(e,col,uv,z,h,r,n=8,r2=None):
    u,b=uv
    corners=[]
    for R,t in [(r,z),(r2 if r2!=None else r,z+h)]:
        for i in range(n):
            a=tau*(i+.5)/n
            corners.append(e.p(u+R*cos(a),b-R*sin(a),t))
    e.part.piece(corners,[tuple(reversed(range(n))),tuple(range(n,n+n))]+[(j,(j+1)%n,(j+1)%n+n,j+n) for j in range(n)],col)

def line(e,c,a,b,y,depth,w):
    rake(e,c,a[0],a[1],y,b[0],b[1],w,depth)

def ogive(r,spring,rise,style,dx=0):
    # Start at right spring and trace the ornamental soffit up and over.
    outline=[]
    n=16 if style!='foil' else 28
    for i in range(n*2+1):
        t=(i/n-1)
        a=abs(t)
        v=.695*a+.305*sin(a*pi/2)
        x=-(1 if t>0 else -1)*r*sin(v*pi*.5)
        y=spring+rise*(1-v)**.762
        if style=='foil':
            y+=rise*.079*abs(sin(a*pi*4))
            x*=1+.051*abs(sin(a*pi*4))
        if style=='bulb':
            x=x*(1+.111*sin(a*pi*1.27))
            y=spring+rise*(.73*sin((1-a)*pi/2)+.27*(1-a))
        outline.append((x+dx,y))
    return outline

def ribbon(e,c,u,b,front,back,d):
    # Pointed reveal. Generate the inner return faces too, so light catches
    # the underside instead of outlining a painted border.
    N=len(front)
    verts=[e.p(u+x,b+off,y) for off in [d*.5,-d*.5] for group in [front,back] for x,y in group]
    polys=[]
    for j in range(N-1):
        k=j+1
        polys.extend([(j,k,N+k,N+j),(2*N+j,3*N+j,3*N+k,2*N+k),
                     (j,j+2*N,k+2*N,k),(N+k,3*N+k,3*N+j,N+j)])
    polys.extend([(0,N,3*N,2*N),(N-1,3*N-1,4*N-1,2*N-1)])
    e.part.piece(verts,polys,c)

def pointed(e,c,x,b,r,y,h,d,w,style='spear'):
    ribbon(e,c,x,b,ogive(r,y,h,style),ogive(r-w,y,h-w,style),d)
def opening(e,x,b,r,y,h,ceiling,depth,style='spear',color=cream):
    arc=ogive(r,y,h,style)
    ribbon(e,color,x,b,[(a,ceiling) for a,Y in arc],arc,depth)

def tracery(e,x,b,y,r,h,accent):
    e.use(2,'Moongate transoms')
    path=[(x+u,z) for u,z in ogive(r,y,h,'spear')]
    for j,(X,Y) in enumerate(path):
        if j%5==0 and Y>y+.123:
            e.rod(accent,(X,b,y),(X,b,Y),.032,5)
    for k in [-1,1]:
        line(e,accent,(x,y+h*.555),(x+r*.51*k,y),b,.047,.061)
        line(e,accent,(x+k*r*.762,y+.261*h),(x+.47*r*k,y+.797*h),b,.047,.053)
    e.box(accent,x,y,b,r*2,.089,.101)

def latticework(e,x,b,y,w,h,c,n=7):
    e.use(2,'Crossed balusters')
    e.box(c,x,y+h-.042,b,w,.084,.094)
    e.box(c,x,y+.065,b,w,.092,.073)
    for j in range(n):
       X=x+w*((j+.5)/n-.5);p=w/(2*n)
       for k in [-1,1]:
           line(e,c,(X-k*p,y+.081),(X+k*p,y+h-.042),b,.061,.052)

def casement(e,x,b,bottom,w,spring,rise,wood=cinnamon,openingAngle=0,low=False,style='spear',light=False):
    r=w/2
    face='5942313' if light else '2922233'
    h=spring-bottom
    e.use(1,'Pointed teak casements')
    e.box(face,x,bottom+h/2,b+.039,w,h,.084,.018)
    poly(e,face,x,b+.039,.084,ogive(r,spring,rise,style))
    e.box(dove,x,bottom-.076,b+.18,w+.295,.166,.436,.041)
    for k in [-1,1]:
       e.box(umber,x+k*(r+.047),bottom+h/2,b+.105,.118,h,.177)
       e.box(wood,x+k*(r-.037),bottom+h/2,b+.102,.091,h,.108)
    pointed(e,umber,x,b+.108,r+.103,spring,rise+.097,.176,.136,style)
    e.use(2,'Fanlight moulds')
    pointed(e,wood,x,b+.152,r-.028,spring,rise-.036,.135,.077,style)
    if low:
        tracery(e,x,b+.139,spring,r-.033,rise-.06,wood)
        e.use(2,'Tempered panes and grille')
        for k in [-1,0,1]:e.box(wood,x+w*k/4,bottom+h/2,b+.128,.075,h,.097)
        for z in [.433,.729]:e.box(wood,x,bottom+h*z,b+.126,w,.069,.091)
        if w>3:
            latticework(e,x,b+.329,bottom-.012,w,.856,lead,10)
            e.box(lead,x,bottom+.842,b+.326,w,.089,.15)
    else:
        # The perforated fanlight and shutter blades remain separate from
        # the dark reveal. Both leaves rotate around their own hinge.
        tracery(e,x,b+.127,spring,r-.031,rise-.017,wood)
        for k in [-1,1]:
            a=openingAngle*(1 if k>0 else .876)
            frame=e.sub(x+k*(r-.055),b+.17,k*a)
            X=-k*(r-.067)*.5
            frame.use(2,'Paired timber shutters')
            frame.box(wood,X,bottom+h*.5,0,r-.046,h-.045,.084,.012)
            frame.box(col(wood,.677),X,bottom+.348*h,.055,r-.223,h*.583,.027)
            for side in [-1,1]:
                frame.box(lattice,X+side*(r-.064)*.459,bottom+.505*h,.041,.044,h-.017,.045)
            for j in range(4):
                for l in range(2):
                    frame.box(col(wood,.504),X+(l-.5)*(r-.161)*.46,bottom+h*(.735+.061*j),.051,(r-.228)*.421,.042*h,.046)
            frame.use(3,'Shutter slats')
            for j in range(max(1,round(h*.512/.123))):
                frame.box(col(wood,1.071),X,bottom+h*.113+j*.123,.073,r-.232,.087,.052)
            frame.box(gilt,X+k*(r-.212)*.41,bottom+h*.448,.099,.047,.156,.056)

def crossband(e,x,b,y,span,horizontal,count,wide,depth=.073):
    e.use(2,'Nested lozenges')
    pitch=span/count
    def uv(w,z):return (x+z,y+w) if horizontal else (x+w,y+z)
    for i in range(count):
       offset=pitch*(i+.5)
       for j in [-1,1]:
           V=[uv(0,offset-pitch*.629),uv(j*wide,offset-pitch*.243),
             uv(j*wide,offset+pitch*.243),uv(0,offset+pitch*.629)]
           for first,second in zip(V,V[1:]):line(e,umber,first,second,b,depth,.133)

def arrow(e,x,b,z,r=.239):
    points=[(-.327,0),(.327,0),(.299,.266),(.821,.38),(.698,.702),(0,1.601),(-.698,.702),(-.821,.38),(-.299,.266)]
    poly(e,mauve,x,b,.179,[(u*r,z+y*r) for u,y in points])
def crest(e,x,b,z,w):
    e.use(1,'Parapet and merlons')
    e.box(umber,x,z,b,w,.169,.334,.021)
    e.box(mauve,x,z+.143,b,w,.148,.431,.022)
    n=round(w/.736)
    for j in range(n):arrow(e,x+w*((j+.5)/n-.5),b,z+.192,.354)

def pinnacle(e,x,b,y,r=1):
    e.use(1,'Roof spires')
    facet(e,pearl,(x,b),y-.06,1.724*r,.204*r,8,.133*r)
    e.lathe(umber,x,b,[(y+r*u,r*v) for u,v in [(1.591,.16),(1.618,.246),(1.716,.235),(1.811,.157),(1.885,.191),(1.972,.139),(2.061,.169),(2.143,.143),(2.523,.022)]],10)

def crescent(e,x,b,y,r):
    # Two arcs set out from their intersections. No flags or image cards.
    p=[(r*cos(pi*.283+pi*1.434*j/23),y+r*sin(pi*.283+pi*1.434*j/23)) for j in range(24)]
    q=[(r*(.334+.84*cos(pi*.381+pi*1.238*j/23)),y+r*.84*sin(pi*.381+pi*1.238*j/23)) for j in range(24)]
    q[0]=(.98*p[0][0],p[0][1]-.021);q[-1]=(.98*p[-1][0],p[-1][1]+.021)
    ribbon(e,gilt,x,b,p,q,.108)
    poly(e,gilt,x+r*.384,b,.097,[(r*R*cos(t*pi*.2+pi/2),y+r*R*sin(t*pi*.2+pi/2)) for t in range(10) for R in [.435 if t%2==0 else .222]])

def golden(e,u,b,y,r,main=False):
    e.use(0,'Spun gold' if main else 'Gilded kiosks')
    # Slightly full onion profile, with a separate apron, flexed shoulder,
    # crown, turned lotus ring and the crescent on its own metal spindle.
    P=[(0,.786),(.057,.83),(.165,.893),(.279,.95),(.402,.985),(.536,1),(.681,.996),(.792,.976),
       (.905,.934),(1.029,.864),(1.122,.788),(1.209,.683),(1.296,.557),(1.362,.419),(1.409,.271),(1.431,.107)]
    e.lathe(gold,u,b,[(y+h*r,rad*r) for h,rad in P],116 if main else 24)
    e.use(1,'Turned roof finials')
    z=y+1.413*r
    e.lathe(gilt,u,b,[(z+h*r,rad*r) for h,rad in [(0,.173),(.046,.159),(.079,.136),(.099,.098),(.137,.047),(.157,.029),(.184,.062),(.213,.061),(.252,.028),(.307,.022),(.353,.019)]],24 if main else 10)
    if main:
        crescent(e,u,b,z+r*.439,.095*r)
    else:e.rod(gilt,(u,b,z+.327*r),(u,b,z+.677*r),.046,7,.017)

def kiosk(e,x,b,z,r,n=8,top=False):
    e.use(1,'Chhatri arcades')
    facet(e,pearl,(x,b),z,.338*r,r*1.048,n)
    facet(e,ink,(x,b),z+.326*r,1.341*r,.458*r,n)
    for i in range(n):
        q=e.sub(x,b,tau*i/n)
        m=r*cos(pi/n)
        u=r*sin(pi/n)
        q.use(1,'Chhatri arcades')
        q.box(cream,-u,z+.818*r,m,.179*r,1.256*r,.201*r,.027)
        q.box(mauve,-u,z+.979*r,m,.247*r,.116*r,.284*r)
        q.use(2,'Cusped kiosk openings')
        opening(q,0,m,u-.059*r,z+1.056*r,.412*r,z+1.687*r,.108*r,'foil')
        if top:latticework(q,0,m+.052,z+.268*r,u*1.814,.43*r,lead,3)
    e.use(0,'Chhatri eaves')
    facet(e,cream,(x,b),z+1.562*r,.22*r,1.071*r,n,1.152*r)
    facet(e,umber,(x,b),z+1.775*r,.072*r,1.167*r,n)
    golden(e,x,b,z+1.817*r,.827*r)

def minaret(e,u,b):
    e.use(0,'Octagonal towers')
    facet(e,cream,(u,b),-.327,12.047,1.682)
    for y,d,c in [(.768,.429,base),(6.31,.079,gilt),(6.465,.192,saffron),(6.58,.084,gilt),(7.138,.116,umber),(11.03,.278,pearl)]:
        facet(e,c,(u,b),y,d,1.756)
    facet(e,cream,(u,b),11.44,.694,1.68,8,2.492)
    facet(e,umber,(u,b),12.092,.131,2.519)
    facet(e,cream,(u,b),12.217,10.526,1.461)
    for j in range(8):
        q=e.sub(u,b,j*pi/4)
        q.use(1,'Turret brackets')
        for d in [-1,1]:
           q.rod(pearl,(d*.497,1.443,11.316),(d*.717,2.205,12.004),.116,5,.178)
           arrow(q,.445*d,2.216,12.221,.398)
        q.use(2,'Minaret vents')
        q.box(dark,0,20.452,1.353,.197,.482,.055)
        q.box(cream,0,20.192,1.357,.287,.041,.177)
    e.use(0,'Octagonal towers')
    facet(e,dove,(u,b),22.608,.181,1.522)
    facet(e,cream,(u,b),22.781,.902,1.514,8,2.173)
    facet(e,pearl,(u,b),23.672,.144,2.179)
    # Open lantern over the gallery with a low gilded parasol and needle.
    n=8
    for j in range(n):
       q=e.sub(u,b,tau*j/n)
       q.use(1,'Balcony braces')
       q.rod(pearl,(0,1.364,22.668),(0,1.819,23.627),.08,6,.149)
       q.box(cream,-.742,24.836,1.796,.316,2.447,.262,.048)
       q.box(cream,-.741,24.148,1.767,.438,.774,.391,.057)
       q.use(2,'Balcony soffits')
       opening(q,0,1.786,.64,25.034,.626,26.026,.238,'spear')
       latticework(q,0,1.981,23.813,1.391,.847,lead,4)
    e.use(0,'Lantern core')
    facet(e,dove,(u,b),23.767,2.362,.594)
    facet(e,cream,(u,b),25.984,.168,2.289)
    facet(e,umber,(u,b),26.145,.225,2.417)
    facet(e,gilt,(u,b),26.352,.783,2.321,8,.464)
    e.lathe(gilt,u,b,[(27.098,.301),(27.291,.182),(27.38,.229),(27.63,.134),(28.68,.032)],12)

def drum(e,u,b):
    e.use(0,'Drums')
    e.lathe('82716a5',u,b,[(16.611,4.944),(18.649,4.944),(18.783,5.103)],80)
    e.lathe('3228249',u,b,[(18.187,5.024),(18.963,5.024)],88)
    e.use(2,'Amber glass bottle bases')
    for j in range(3):
       for i in range(139):
          a=tau*(i+.5*(j%2))/139
          p=e.sub(u,b,a)
          y=18.33+.228*j
          p.rod(['4e32271','36221f9','39211a1'][(i+j*2)%3],(0,4.962,y),(0,5.079,y),.102,8)
          p.rod('251b191',(0,5.069,y),(0,5.087,y),.064,8)
    golden(e,u,b,18.867,5.953,True)

