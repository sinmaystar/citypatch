"""Front pair of door edges, painted reveals and weather seal channels."""
from skin import *
def aperture(h):
    if not h.hi:return
    for facing in (-1,1):doorway(h,facing)
def doorway(h,facing):
    m=h.m;k=h.k
    name='Front right' if facing>0 else 'Front left'
    d0,d1=m.hinge,m.latch
    side=[z for z in h.stations if d0-.00001<=z<=d1+.00001]
    def base(z):return mix(m.y0,h.waist(z),m.drop)
    def inner(z,u):return m.narrow-mix(.128,.104,u)-.019*sin(pi*u)
    def edge(z,u):return mix(base(z),h.waist(z),u)
    def sill(z,t,offset=0):
        y=base(z)
        return (facing*mix(h.side(z,y)-.002,inner(z,0)-.024,t),y+offset+.005*t,z)
    def reveal(z,u,t,offset=0):
        y=edge(z,u)
        return (facing*mix(h.side(z,y)-.002,inner(z,u)-.009,t),y-.015*t*u,z+offset)
    def frame(u,v):
        z=mix(d0,d1,u)
        y=h.waist(z)
        return (facing*mix(h.side(z,y),inner(z,1)-.001,v),y-.015*v,z)
    ts=[0,.187,.537,.752,1]
    vs=[0,.153,.347,.575,.771,.898,1]
    k.use(name+' • seal channel and painted jamb')
    k.grid(lambda z,t:sillpaint if t<.506 else graphite,side,ts,lambda z,t:sill(z,t,-.003),UP)
    for offset,z,n in ((-.014,d0,BACK),(.014,d1,FRONT)):
        k.grid(lambda u,t:flank if t<.403 else graphite,vs,ts,lambda u,t:reveal(z,u,t,offset),n)
        for i in range(len(vs)-1):
            k.pipe(bead,reveal(z,vs[i],.631,offset),reveal(z,vs[i+1],.631,offset),.007,n=5)
    k.box(machine,(facing*(m.narrow-.087),base(d1)+.423,d1+.01),.037,.065,.034)
    for y in [.093,.379]:
        k.box(detail,(facing*min(m.narrow-.098,h.side(d0,base(d0)+y)-.052),base(d0)+y,d0-.013),.036,.082,.064)
    for a,b in zip(side,side[1:]):
        k.pipe(graphite,sill(a,.84),sill(b,.84),.009,n=5)
    # All parts below share the glass, outer skin and inside pull's hinge.
    k.pivot=4
    k.use(name+' • return hems, latch and card capping')
    for offset,z,n in ((.003,d0,FRONT),(-.003,d1,BACK)):
        k.grid(lambda u,t:sillpaint if t<.479 else graphite,vs,ts,lambda u,t:reveal(z,u,t,offset),n)
        for i in range(len(vs)-1):
           k.pipe(bead,reveal(z,vs[i],.879,offset),reveal(z,vs[i+1],.879,offset),.005,n=5)
    k.grid(graphite,side,ts,lambda z,t:sill(z,t,.004),DOWN)
    k.grid(lambda u,t:bead if t<.077 or t>.547 else graphite,linspace(0,1,13),[0,.05,.474,.8,1],frame,UP)
    k.box(void,(facing*(m.narrow-.081),base(d1)+.419,d1-.005),.037,.068,.016)
    k.box(redBack,(facing*(m.narrow-.142),base(d1)+.124,d1-.109),.024,.03,.087)
    for i in range(3):
        k.box(silver,(facing*(m.narrow-.078),base(d1)+.349+i*.068,d1+.001),.008,.008,.007)
    k.pivot=0
sillpaint=shade(paint,.61)
