"""Terracotta and chengal eaves on the two wings at 37 Kerbau Road."""
from kerbau_joinery import *

def eave(e,length,y=7.58):
 e.use(0,'Teak eave')
 e.box(eaves,0,y-.089,-.232,length,.213,.594)
 e.box(col(teak,.77),0,y-.193,.022,length,.128,.086)
 e.use(2,'Batwan fascia')
 e.box(col(sienna,.67),0,y-.077,.067,length,.046,.057)
 e.box(col(sienna,.83),0,y-.445,.025,length,.038,.097)
 r=Random(int(length*71))
 n=round(length/.161)
 w=length/n
 for i in range(n):
    x=(i+.5-n/2)*w
    c=[skyblue,butter,blush,mint,'cbaea25',aqua][i%6]
    c=col(c,.86+.12*r.random())
    e.use(2,'Pierced bargeboard')
    e.box(c,x,y-.284,.052,w-.006,.358,.039,.006)
    e.use(4,'Scalloped fringe')
    # Interrupted shapes and through-cuts rather than printed fretwork.
    poly(e,c,x,.056,.031,[(a*w,y+b) for a,b in [(-.46,-.443),(-.46,-.48),(-.26,-.518),(-.15,-.557),(0,-.574),(.15,-.557),(.26,-.518),(.46,-.48),(.46,-.443)]])
    for sign in [-1,1]:
        e.rod(c,(x+sign*.059,.064,y-.465),(x+sign*.036,.068,y-.53),.012,4,.004)
    e.box(eaves,x,y-.481,.075,.023,.044,.01,.006)
    if i%2==0:
        e.box(eaves,x,y-.19,-.393,.096,.151,.621)
        e.box(iron,x,y-.161,.078,.011,.015,.014)

def roofTiles(f,x,b,y,w,d,h,top,side,c):
 # Convex hip roof with rolls and staggered ridges running down each pitch.
 hipped(f,x,b,y,w,d,h,top,side,c)
 for u,v,theta,l,t,L in [(0,d/2,0,w,(d-side)/2,top),(0,-d/2,pi,w,(d-side)/2,top),
                        (w/2,0,pi/2,d,(w-top)/2,side),(-w/2,0,-pi/2,d,(w-top)/2,side)]:
    e=f.sub(x+u,b+v,theta)
    eave(e,l,y)
    e.use(2,'Rolled clay tile caps')
    n=round(l/.215);r=Random(n)
    for i in range(n):
        U=((i+.5)/n-.5)*l
        z=min(1,(l-2*abs(U))/(l-L))
        a=(U,.083,y+.009)
        end=(U,-t*z,y+z*h)
        e.rod(col(c,.942+.274*r.random()),a,end,.051,7,.068)
        e.rod(eaves,(U,.082,y+.009),(U,.086,y+.009),.034,7)
    n=round(hypot(h,t)/.346)
    for i in range(1,n):
        span=(l+(L-l)*i/n)/2
        e.rod(col(c,.826),(-span,-t*i/n,y+h*i/n+.002),(span,-t*i/n,y+h*i/n+.002),.02,4)

def cap(f,x,b,y,body,wide=.387,background=milk):
 f.use(1,'Polychrome impost')
 for k,c in enumerate([teal,mango,madder,sunflower,peacock]):
    w=wide+.018+k*.035
    f.box(c,x,y+.036*k,b,w,.039,w,.017)
 f.use(2,'Lotus corbels')
 f.box(background,x,y-.156,b,wide+.032,.271,wide+.028,.009)
 f.box(body,x,y-.303,b,wide+.064,.047,wide+.081,.013)
 for i in range(4):
    e=f.sub(x,b,i*pi/2)
    e.use(4,'Corbel carvings')
    for j in [-1,0,1]:
        e.lathe(butter,.103*j,wide*.5+.012,[(y-.212,.018),(y-.185,.034),(y-.052,.031),(y-.029,.049)],6)
    rosette(e,0,wide*.5+.052,y-.148,.062,gilt,madder,5)

