"""Kerbau Road. Sashes, turned balusters, fanlights and fretwork.
The windows are seen nearly edge-on from the lane. The splayed timber
leaves have two faces and a solid rebate, with daylight between the slats.
"""
from civic import *
from math import radians
from random import Random

milk='e5e1d55'
frost='f1eee05'
tile='ba64467'
sienna='9a5d353'
pine='6e452b3'
teak='8354363'
sepia='3e2a243'
port='773d383'
eaves='5436293'
sunflower='eab8445'
butter='eed2895'
mint='a6c08c5'
viridian='31745b5'
emerald='367d705'
peacock='2378875'
cerulean='517eb05'
denim='3358835'
cornflower='799dc45'
skyblue='93b5c45'
lemon='e3d56b5'
madder='ba443a5'
paprika='d259455'
rust='b842323'
mango='ef98555'
lime='c9cc795'
blush='e0a8a35'
lilac='b9afc65'
navy='1e40575'
ink='171d235'
mustard='cca1473'
plum='8949595'
gilt='dfb95f2'
teal='4077745'
aqua='89c4be5'
lantern='f9e2ad4'

# Trim / panel / lower field / highlight. Hinge angle and outer reveal
# belong to each opening, not to individual boards.
schemes=[
 (viridian,cerulean,cornflower,viridian),
 (madder,skyblue,peacock,lime),
 (paprika,plum,madder,paprika),
 (cerulean,mint,emerald,cerulean),
 (sunflower,denim,cerulean,butter),
 (aqua,mango,'d78e565',emerald),
 (port,madder,paprika,sepia),
 (madder,lemon,butter,paprika),
 (mango,paprika,madder,mango),
 (cerulean,milk,mint,navy),
 (lilac,mint,madder,viridian),
 (plum,blush,paprika,lemon),
 (aqua,blush,viridian,aqua),
 (teal,mango,'de95685',emerald),
 (emerald,cerulean,cerulean,denim),
 (madder,sepia,'7236335',paprika),
 (cerulean,lemon,lemon,mint)
]
def rosette(f,u,b,z,r,body=gilt,hub=rust,n=6):
 f.use(4,'Perforated flowers')
 ring(f,body,u,z,b,r,.013,.019,12)
 for j in range(n):
    t=tau*j/n
    x,y=cos(t),sin(t)
    def at(a,d):return (u+r*(a*x-d*y),z+r*(a*y+d*x))
    poly(f,body,0,b,.014,[at(.12,0),at(.624,-.128),at(.937,0),at(.62,.128)])
 f.box(hub,u,z,b+.007,.41*r,.41*r,.019,.009)

def railing(f,x,b,z,w,h=.708,quality=2):
 f.use(quality,'Saloon balustrades')
 f.box(pine,x,z+h,b,w,.063,.085,.011)
 f.box(gilt,x,z+h+.028,b,w,.017,.091)
 f.box(teak,x,z+.057,b,w,.094,.131,.016)
 count=max(2,round(w/.189));step=w/count
 for i in range(count):
    u=x+step*(i+.5-count/2)
    f.use(quality,'Carved ebony spindles')
    f.lathe(sepia,u,b,[(z+a*h,r) for a,r in [(0,.024),(.133,.039),(.27,.026),(.35,.045),(.46,.032),(.5,.047),(.64,.023),(.78,.036),(.868,.026),(1,.03)]],6)
    f.use(4,'Gilded spindle collars')
    for a in [.18,.829]:
        f.rod(gilt,(u,b,z+a*h-.017),(u,b,z+a*h+.017),.043,7,.036)
    for a in [.34,.68]:
        f.rod(gilt,(u,b+.032,z+h*a),(u,b+.056,z+h*a),.04,9)
        for k in range(4):
            f.box(sepia,u+.015*cos(k*pi*.5),z+h*a+.015*sin(k*pi*.5),b+.055,.011,.011,.008)
    f.rod(gilt,(u,b+.039,z+h*.508),(u,b+.059,z+h*.508),.034,4)

def panel(f,x,b,z,w,h,line,body,trim):
 f.use(1,'Framed panels')
 f.box(body,x,z,b,w,h,.046,.009)
 f.use(2,'Mortise and tenon')
 for sign in [-1,1]:
    f.box(line,x+sign*(w*.5-.028),z,b+.006,.052,h,.059,.004)
    f.box(line,x,z+sign*(h*.5-.039),b+.006,w-.102,.078,.059,.004)
    f.use(4,'Moulded panel beading')
    f.box(trim,x+sign*(w*.5-.062),z,b+.025,.017,h-.162,.016)
    f.box(trim,x,z+sign*(h*.5-.084),b+.025,w-.107,.013,.016)
    f.use(2,'Mortise and tenon')

def leaf(f,x,depth,z,w,h,sign,choice,amount,louvers=True,rainbow=False,light=False):
 # At the left jamb (sign=-1), the leaf starts by pointing to +u.
 # Positive rotation in the shop frame moves the sheet toward negative b.
 a=radians(amount)
 e=f.sub(x,depth,a*sign)
 u=-sign*w/2
 col1,col2,col3,trim=schemes[choice%len(schemes)]
 if light:col1,col2,col3,trim=milk,butter,mango,denim
 main=h*.492 if louvers else h*.5
 panel(e,u,0,z+main*.5,w,main,col1,col3,trim)
 if not louvers:
    panel(e,u,0,z+main+(h-main)*.5,w,h-main,col1,col2,trim)
    return
 low=z+main+.07
 high=z+h-.084
 e.use(1,'Louvred shutters')
 for j in [-1,1]:
    e.box(col1,u+j*(w*.5-.034),(low+high)*.5,0,.068,h-main,.064,.009)
    e.box(col1,u,low-.028 if j<0 else high+.036,0,w-.135,.081,.064,.006)
 if not rainbow:
    for t in [-.029,.029]:e.box(col1,u,z+.492*h,t,w,.071,.022)
    for t in [-.042,.042]:e.box(col1,u,(high+low)*.5,t,.025,(high-low)*.934,.02)
 # Narrow tilted boards. Leave a dark sight line at the leading edge.
 count=max(8,round((high-low)/.052))
 increment=(high-low)/count
 e.use(2,'Ventilating slats')
 for i in range(count):
    y=low+increment*i
    slat=[madder,sunflower,emerald,cornflower,lemon,port][i%6] if rainbow else col(col2,.915+.075*cos(i*6.39))
    # Cross section in depth and height, closed on the underside too.
    P=[(.031,y),(.037,y+.011),(-.024,y+increment+.012),(-.033,y+increment+.003)]
    pts=[e.p(u+j*(w*.5-.057),t,r) for j in [-1,1] for t,r in P]
    e.part.piece(pts,[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],slat)
 e.use(4,'Brass catches')
 for v in [.131,main-.11,main+.142,h-.14]:
    e.rod('826d472',(0,0,z+v-.06),(0,0,z+v+.061),.016,7)
    e.box('987f472',-sign*.052,z+v,.033,.102,.04,.009)
 if rainbow:
    panel(e,u,.02,z+main*.5,w-.086,main-.094,trim,milk,col1)
    for side in [-1,1]:
        for k in range(5):
            y=z+.19+k*.126
            e.rod(mustard,(u,.063,y-.018),(u+side*.082,.063,y+.053),.014,4,.028)
            e.rod(viridian,(u+side*.082,.064,y+.053),(u+side*.021,.065,y+.101),.015,4,.003)

def lunette(e,u,k,z,r):
 # Recessed stained transom and lotus tracery separate from the windows.
 rise=r*.769
 e.use(1,'Semicircular transoms')
 e.arch('323f3a1',u,z,-.069,r,rise,.075,23,.05,True)
 e.box(teak,u,z,-.041,r*2,.081,.143)
 for j,c in enumerate([pine,butter,'d3c59b5',madder,teal]):
    a=r+.018+j*.039
    e.arch(c,u,z,.01+.012*j,a,rise+a-r,.162-.016*j,25,.043)
 e.use(4,'Lead cames')
 for j in range(9):
    t=(j+.5)*pi/9
    dx,dy=cos(t),sin(t)
    def at(m,v):return ((m*dx-v*dy)*r,z+(m*dy+v*dx)*rise)
    poly(e,[plum,peacock,madder,sunflower][(k+j)%4],u,-.025,.021,[at(.15,0),at(.66,-.092),at(.933,0),at(.66,.092)])
    P=lambda m,v:(u+at(m,v)[0],-.002,at(m,v)[1])
    R=[P(.255,0),P(.662,-.102),P(.923,0),P(.662,.102)]
    for i in range(4):e.rod(gilt,R[i],R[(i+1)%4],.014,4)
    q=P(.72,0)
    ring(e,col(gilt,.924),q[0],q[2],.012,.04,.01,.016,8)
 rosette(e,u,.025,z+.133,.116,gilt,madder,8)
 e.use(4,'Black porcelain light sockets')
 p=None
 for i in range(17):
    t=i*pi/16
    q=(u+(r+.252)*cos(t),.082,z+(rise+.251)*sin(t))
    e.rod(iron,q,(q[0]+.043*cos(t),.151,q[2]+.053*sin(t)),.014,5,.01)
    e.box('bd9e654',q[0]+.041*cos(t),q[2]+.049*sin(t),.151,.019,.02,.03,.005)
    if p:e.rod(sepia,p,q,.008,4)
    p=q

def high(e,x,k,angle,r=.594,openRoom=False,sill=4.268,transom=6.388):
 # Exterior extends to b=0. All rebates are behind the face of the wall.
 e.use(0,'Timber window cheeks')
 for j in [-1,1]:
    e.box(teak,x+j*(r+.024),(transom+sill)/2,-.072,.093,transom-sill+.019,.239,.013)
    e.box(milk,x+j*(r+.095),(transom+sill)/2,-.123,.096,transom-sill+.035,.243)
 e.box(eaves,x,sill-.038,-.067,r*2+.102,.104,.262)
 e.box(milk,x,transom+.431,-.163,2*r+.279,.862,.215)
 lunette(e,x,k,transom,r)
 if not openRoom:
    e.use(1,'Timber wall behind the shutters')
    e.box('a193845',x,(sill+transom)/2,-.83,r*2+.17,transom-sill+.128,.126)
    e.box('5144393',x,transom-.037,-.46,r*2+.14,.063,.787)
    e.box('6649363',x,sill-.01,-.38,r*2+.13,.071,.719)
    for j in [-1,1]:e.box('b29b815',x+j*(r+.046),(sill+transom)/2,-.486,.126,transom-sill,.57)
 railing(e,x,-.125,sill+.023,r*2-.037,.69)
 for j in [-1,1]:
    leaf(e,x+j*(r-.012),.055,sill+.03,r-.015,transom-sill-.066,j,k,angle[j>0] if isinstance(angle,tuple) else angle,True,k in [1,9,10,11,12,13])

def low(e,x,k,amount=145,r=.478,above=2.561):
 e.use(1,'Segmental fanlight')
 e.box(sepia,x,1.663,.031,2*r+.132,1.789,.066)
 e.arch('36455a1',x,above,.064,r,.156,.076,n=16,fill=True)
 e.box('3939351',x,above-.132,.062,2*r,.288,.081)
 for j in range(-2,3):
    t=j*r*.392;y=.154*sqrt(1-(t/r)**2)
    e.box(frost,x+t,above-.138+y*.5,.116,.025,.29+y,.031)
 for s in [-1,1]:
    e.box(teak,x+s*(r+.044),1.721,.078,.091,1.807,.116)
 e.arch(frost,x,above,.099,r+.023,.196,.05,17,.032)
 e.box(frost,x,above-.157,.12,2*r,.032,.035)
 e.box(teak,x,above-.296,.107,2*r+.038,.087,.091)
 for j in range(-3,4):
    e.box('b47a513',x+j*r*.253,1.551,.115,.035,1.373,.036)
 for j,c in enumerate([teak,butter,emerald]):
    e.box(c,x,.813-j*.037,.109,2*r+.155+j*.074,.039,.212)
 # A shaped, projecting, weathered plaster hood.
 e.use(2,'Ogee eyebrow hoods')
 for q,c in enumerate([butter,madder,sunflower,viridian]):
    v=[(-.732,0),(-.545,.017),(-.242,.118),(0,.153),(.242,.118),(.545,.017),(.732,0)]
    y=above+.221+.036*q
    edge=[(u,y+t) for u,t in v]
    poly(e,c,x,.115,.212+.039*q,edge+[(u,t+.038) for u,t in reversed(edge)])
 for j in [-1,1]:
    leaf(e,x+j*(r+.028),.144,.841,r+.023,1.36,j,k,amount,False,False,k==9)


def carving(e):
 # Siew Song as described in the NHB trail. Hand-drawn strokes, slightly
 # raised and tapering toward the brush-off, arranged right to left.
 e.use(4,'Siew Song')
 for u,chains in [
    (.212,[
    [(30,91,5),(18,85,4),(-26,80,2)],
    [(-43,67,3),(-4,70,3),(41,72,4)],
    [(1,81,4),(-1,45,3)],
    [(-6,68,3),(-20,53,4),(-48,42,1)],
    [(7,69,3),(24,56,4),(47,49,2)],
    [(-30,39,3),(19,43,3),(11,28,3),(31,30,4),(25,13,4),(17,4,4),(6,11,1)],
    [(-8,40,4),(-12,24,4),(-21,13,3),(-39,5,1)]]),
    (-.212,[
    [(-46,65,4),(-9,68,3)],
    [(-28,92,4),(-29,4,3)],
    [(-28,64,3),(-36,44,4),(-49,29,1)],
    [(-27,60,3),(-12,44,3)],
    [(9,84,4),(1,66,4),(-11,51,1)],
    [(22,90,3),(30,72,4),(46,59,2)],
    [(17,56,4),(6,37,4),(-8,16,3),(34,21,4)],
    [(23,40,2),(39,11,4)]])]:
    for path in chains:
        def here(i):return u+i[0]*.003,.172,3.018+i[1]*.002692
        for p,q in zip(path,path[1:]):e.rod('fadc894',here(p),here(q),p[2]*.00284,7,q[2]*.00283)
 for j in [-1,1]:
    rosette(e,j*.514,.179,3.152,.072,'dec06b2',teak)
    for i in [-1,1]:e.box(gilt,j*.464,3.15+i*.109,.176,.263,.009,.018)
    # Recessed carving on the panels of the paired pintu pagar.
    u=.341*j
    for z in [.85,1.578,2.306]:
        e.use(2,'Relief surrounds')
        for i in [-1,1]:
            for k in [-1,1]:
                x=u+.191*i;y=z+.219*k
                e.box('b87c453',x,y,.141,.122,.028,.019)
                e.box('b87c453',x+.05*i,y-.06*k,.141,.024,.146,.022)
                e.box(gilt,x+.05*i,y,.156,.042,.04,.015)
        rosette(e,u,.148,z,.161,'c98c503',sienna,8)
    e.use(4,'Ring pull')
    ring(e,gilt,j*.103,1.512,.222,.067,.014,.024,18)
    e.rod(gilt,(j*.103,.166,1.571),(j*.103,.223,1.571),.023,9)

def hall(f):
 # Give the street an actual view through the upper gallery. The return
 # lot exhibits the opposite fanlight through the first open pair.
 f.use(0,'Hall of the portico')
 f.box('d9d3c35',0,7.077,-4.69,7.96,.188,9.297)
 f.box('c4a4823',0,3.991,-4.702,7.913,.046,9.312)
 f.box('d1c2ab5',0,5.547,-9.228,7.639,3.207,.133)
 for j in [-1,1]:
    f.box(milk,2.714*j,5.619,-9.124,2.232,3.549,.146)
    f.box(pine,1.633*j,5.188,-9.047,.186,2.289,.216)
    for x in [1.256,2.531,3.824]:
        f.use(2,'Ceiling coffers')
        f.box('a690763',j*x,6.953,-4.59,.019,.046,9.112)
 f.use(1,'Screens')
 f.box(teak,0,6.643,-9.11,3.461,.666,.161)
 for j in range(10):f.box('9458323',(j-4.5)*.298,5.041,-9.066,.047,2.307,.079)
 for b in [-1.923,-5.716]:
    f.use(2,'Ceiling fan')
    f.rod(iron,(.022,b,6.974),(.022,b,6.314),.017,8)
    f.lathe('b5b1972',.022,b,[(6.142,.045),(6.199,.135),(6.31,.131),(6.381,.043)],12)
    for j in range(4):
        v=f.sub(.022,b,tau*j/4+.51*b)
        v.box('c7bea95',.417,6.249,0,.695,.047,.137,.058)
        v.box(mustard,.77,6.247,0,.022,.052,.104)
 for j in [-1,1]:
    f.use(1,'Ceiling panel joints')
    f.box('c2b5993',0,6.966,-4.588+2.046*j,7.842,.038,.015)

