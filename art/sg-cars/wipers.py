"""Right-hand-drive parallel pantograph. The packed blade channels describe
the sag corresponding to the curved screen, measured on the windscreen
actually on the car, rather than a second, flat wiper plane.
"""
from skin import *
INTERVALS=10
def cubicBasis(points):
    # Least-squares polynomial in blade distance. The four rows are the
    # normal equations for levels u^3, u^2, u and 1 on the rubber strip.
    mat=[[sum(u**(6-j-i) for u,y in points) for j in range(4)]+[sum(y*u**(3-i) for u,y in points)] for i in range(4)]
    for i in range(4):
       row=mat[i]
       mat[i]=[x/row[i] for x in row]
       for j in range(4):
          if i==j:continue
          mat[j]=[a-mat[j][i]*b for a,b in zip(mat[j],mat[i])]
    return [row[-1] for row in mat]
def interpolate(curves,u,t):
    tt=t*INTERVALS
    a=min(INTERVALS-1,int(tt))
    f=tt-a
    def calc(i):
       p=curves[clamp(i,0,INTERVALS)]
       return ((p[0]*u+p[1])*u+p[2])*u+p[3]
    l=calc(a);r=calc(a+1)
    d=(r-calc(a-1))*.5 if a else r-l
    e=(calc(a+2)-l)*.5 if a<INTERVALS-1 else r-l
    return mix(l,r,smooth(f))+f*(1-f)*(d*(1-f)-e*f)

def wipers(h,check=None):
    m=h.m;k=h.k
    if not h.hi:return
    def at(z,x):
        return h.hood(z,x/h.edges(z)[3])
    def curve(x,tangent,t):
        lo,high=m.a,m.u
        for _ in range(12):
           z=(lo+high)*.5
           if dot(at(z,x),tangent)<t:lo=z
           else:high=z
        return at((lo+high)*.5,x)
    def local(v):return (v[0],v[1],v[2]-m.z0)
    glass=[local(h.hood(z,u)) for z in linspace(m.a+.022,m.u-.019,8) for u in linspace(-.902,.902,12)]
    height=sum(dist(glass[i*13+6],glass[i*13+19]) for i in range(8))
    m.spec['screen']=dict(grid=glass,corners=[glass[j] for j in (0,12,116,104)],width=glass[12][0]*2,height=height)
    records=[]
    for arm in (0,1):
        half=h.edges(m.a)[3]
        px=half*(.765 if arm else -.012)
        hi=at(m.u,px*.596);low=at(m.a,px*.596)
        T=unit(sub(hi,low));N=(0,T[2],-T[1])
        A=add(at(m.a+.014,px),mul(N,.016))
        sweep=1.495 if arm else 1.286
        q=px-.051
        span=min(.614 if arm else .575,(half*.773 if arm else half*.766),dot(sub(hi,low),T)*.904)
        if arm:span=min(span,px+.062)
        if m.id=="mini":span*=.847 if arm else .937
        X=q-span
        records.append({'pivot':[px,A[1],A[2]-m.z0],'axis':N,'sweep':sweep})
        def target(x):
            # Slip a little across the sweep line to follow the lower
            # moulding. A thin metal spine carries a rubber contact edge.
            z=m.a+.054+.006*arm+.013*lin(X,q,x)
            return at(z,x)
        @lru_cache(None)
        def travel(u):
            dest=target(mix(X,q,u))
            v=sub(dest,A);spin=cross(N,v);height=dot(v,N)
            lift=mul(N,height)
            def sample(t):
               xy=add(A,add(lift,add(mul(sub(v,lift),cos(t*sweep)),mul(spin,sin(t*sweep)))))
               foot=curve(xy[0],T,dot(xy,T))
               return dot(sub(foot,xy),N)
            return sample
        us=linspace(0,1,12)
        curves=[[0,0,0,0]]+[cubicBasis([(u,travel(u)(t)) for u in us]) for t in linspace(0,1,INTERVALS)[1:]]
        records[-1]['curve']=curves
        if check is not None:
           for u in us:
              for t in linspace(0,1,24):
                 check.append((round(interpolate(curves,u,t)-travel(u)(t),5),m.id,arm,round(u,3),round(t,3)))
        def uv(u,v=0):return (u,1)
        def point(u,r=0,d=0):
            seat=.00013*step(.914,1,u)+.00018*step(.098,0,u)
            return add(target(mix(X,q,u)),add(mul(T,r),mul(N,d+seat)))
        guide=[local(point(u,0,.00118)) for u in us]
        records[-1].update(tip=guide[0],heel=guide[-1],guide=guide)
        k.use('Wiper pedestal')
        k.pipe(bead,add(A,mul(N,-.028)),add(A,mul(N,.004)),.024,.021,10,True)
        k.pivot=6+arm
        k.use(('Driver' if arm else 'Passenger')+' / heated wiper and blade')
        section=[(-.001,.00118),(.001,.00118),(.003,.011),(.009,.013),(.004,.022),(-.003,.0225),(-.008,.013),(-.003,.011),(-.001,.00118)]
        k.grid(lambda u,j: liner if j<2 or j>6 else bead if j<4 or j>5 else graphite,us,
            range(len(section)),lambda u,j:point(u,*section[j]),uv=uv)
        for u in (0,1):
            k.face(black,[point(u,*pair) for pair in section[:-1]],LEFT if u==0 else RIGHT,[uv(u)]*8)
        # A carrier links to the spindle; its root stays on the pivot
        # and the middle of the blade follows the measured glass sag.
        centre=point(.539,-.004,.031)
        def sectionAt(r,j):
            t,v=[(-.008,-.004),(.008,-.004),(.008,.004),(-.008,.004),(-.008,-.004)][j]
            p=interp(A,centre,r)
            return add(p,add(mul(T,t-.025*sin(r*pi)),mul(N,v+.023*sin(pi*r)+.005)))
        k.grid(graphite,[0,.124,.27,.753,.919,1],range(5),sectionAt,uv=lambda r,j:(.539,r))
        k.grid(black,[.472,.49,.603,.619],range(5),lambda u,j:point(u,*[(-.012,.016),(.011,.016),(.011,.037),(-.012,.037),(-.012,.016)][j]),uv=uv)
        k.pivot=0
    m.spec['wipers']=records
if __name__=='__main__':
    from cars import models
    from coat import Hull
    errors=[]
    for m in models:wipers(Hull(m,Part('',2)),errors)
    print('Glass offsets',min(errors),max(errors))
    for row in sorted(errors,key=lambda v:abs(v[0]),reverse=True)[:14]:print(row)
