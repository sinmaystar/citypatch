"""Body in white, shut lines, trim, side glazing and roof.
The shoulder, roof and each wheel arch meet along shared boundaries."""
from skin import *
from fairing import Fairing

class Hull:
 def __init__(self,m,k):
    self.m=m;self.k=k;self.N=k.count
    self.hi=k.level==2;self.mid=k.level>=1
    self.rockX=m.W/2-.037
    self.flare='flare' in m.option or m.family in ('crossover','suv')
    self.bow=m.window[2]
    self.band=self.curveStyle(m)
    self.fold='line' in m.option
    self.fair=Fairing(m)
    self.waist=m.atBelt
    self.cx=m.narrow
    self.frontProfile=self.contour(-1)
    self.rearProfile=self.contour(1)
 def curveStyle(self,m):
    # crease height, local hollow, belt curvature, front and rear taper
    if 'sculpt' in m.option:return .733,.008,.012,.048,.045
    if 'shoulder' in m.option:return .862,.008,.011,.037,.037
    if 'flow' in m.option:return .726,.012,.005,.052,.052
    if m.van:return .805,.005,.003,.026,.019
    if m.ev:return .815,.007,.007,.042,.055
    if m.sport:return .77,.015,.022,.068,.046
    return .781,.01,.007,.045,.042
 def ratio(self,z,y):return clamp((y-self.m.y0)/(self.waist(z)-self.m.y0))
 def line(self,z):return .742*(1-lin(self.m.a,self.m.R,z))+.199*lin(self.m.a,self.m.R,z)
 def side(self,z,y):
    m=self.m;f=self.ratio(z,y)
    nz=(z-m.F)/(m.R-m.F)
    # Crown across both wheel centres. A narrow lower waist and a negative
    # return under the glass give grazing reflections a double curvature.
    flare=bell(z-m.F,.36)+bell(z-m.R,.37)
    hh,dip,rise,front,rear=self.band
    ends=front*(1-step(m.start,m.F,z))+rear*step(m.R,m.stop,z)
    p=m.narrow-ends-.013+.013*flare
    p-=m.sill*(1-step(.0,.383,f))
    p-=.008*bell(f-.212,.095)*(1-flare)
    cap=.052 if not m.sport else .075
    if m.van:cap=.04
    if self.fold:
        p-=.039*max(0,1-abs((f-self.line(z))/.41))*bell(z-(m.b-.021),1.223)
        p-=.012*step(.75,.858,f)
    else:
        angle=hh+.023*cos(nz*4.83)
        if 'sculpt' in m.option:
            angle-=.334*bell(nz-.438,.278)
            p-=.013*bell(nz-.59,.369)*bell(f-.46,.184)
        if 'flow' in m.option:angle-=.112*bell(nz-.617,.186)
        p+=rise*bell(f-(angle-.067),.129)*max(0,1-flare)
        p-=dip*bell(f-angle,.13 if 'sculpt' in m.option else .068 if not m.van else .081)
    p-=cap*step(.837,1.045,f)
    if m.sport:
        p-=.035*bell(z-m.b,.489)*bell(f-.465,.327)
        if 'wide' in m.option:p-=.052*(1-flare)*bell(z-(m.b-.312),.859)
    return self.fair.life(z,p,f)
 @lru_cache(6144)
 def edges(self,z):
    m=self.m;y=self.waist(z)
    e,_,_=self.fair.section(z)
    x=self.side(z,y)
    lift=(e-y)/self.fair.topDepth
    # Tangential tumblehome. Avoid a chord line at peak roof height.
    return y,e,x,x-m.window[2]*lift
 def window(self,s,z,v,add=0):
    y,e,x,w=self.edges(z)
    bulge=(e-y)*(.032 if self.m.van else .053)
    return (s*(mix(x,w,v)+bulge*4*v*(1-v)+add),mix(y,e,v),z)
 def windowNormal(self,s,p):
    x,y,z=p
    def sample(y,z):
       a,b,u,v=self.edges(z)
       t=(y-a)/max(.017,b-a)
       return mix(u,v,t)+(b-a)*(.032 if self.m.van else .053)*4*t*(1-t)
    a=max(self.m.a+.014,z-.0025)
    b=min(self.m.d-.014,z+.0025)
    if b<=a:return unit((s,.33,0))
    return unit((s,(sample(y-.003,z)-sample(y+.003,z))/.006,(sample(y,a)-sample(y,b))/(b-a)))
 def light(self,s,z,v,d=0):
    # Plan-view cut through the rear quarter pane. Three samples give
    # the lower edge setback, upper edge setback and intermediate bow.
    # Keep the roof rail and folding window of both front doors fixed.
    m=self.m
    rear=m.d-m.window[1]
    gap=rear-m.latch
    if m.latch<z<m.d and gap>.06:
       profile={
         'altis':(.045,.146,.031),'civic':(.079,.123,.045),'city':(.041,.093,.018),
         'camry':(.028,.212,.041),'bmw3':(.122,.18,.123),'e200':(.069,.158,.046),
         'mazda3':(.212,.293,.077),'es':(.021,.161,.036),'seal':(.058,.149,.022),
         'model3':(.016,.153,.031),'modely':(.058,.199,.049),'prius':(.019,.108,.021),
         'ioniq':(.058,.194,.053),'ioniq5':(.097,.204,.027),'vezel':(.069,.201,.022),
         'carrera':(.043,.128,.026),'gr86':(.047,.272,.033),'amggt':(.041,.114,.032),
         'huracan':(.036,.067,.023),'gtr':(.081,.096,.038),'mini':(.014,.037,.016),
         'swift':(.116,.118,.021),'golf':(.08,.222,.03),'cx5':(.104,.278,.054),
         'levorg':(.051,.113,.023),'rav4':(.041,.057,.017),'fit':(.072,.132,.041),
         'evoque':(.035,.131,.024),'kona':(.034,.186,.022),'atto3':(.037,.158,.044),
         'dolphin':(.043,.193,.067)}
       lo,hi,bow=profile.get(m.id,(.039,.022,.015))
       t=lin(.031,.889,v)
       excess=.77*(mix(lo,hi,t)-sin(pi*t)*bow)
       near=step(max(m.latch,rear-max(.451,hi*2.11)),rear,z)
       if z>rear:near*=1-step(rear,m.d,z)
       z-=near*excess*step(0,.042,v)*step(1,.86,v)
    return self.window(s,z,v,d)
 def contour(self,s):
    # Ridge around the plate, counter-curve at the splitter. Values are
    # offsets from the tangent plane of the bumper at each fraction of height.
    if s>0 and self.m.sport:
        return spline([(0,.126),(.17,.051),(.245,.015),(.391,.003),(.546,.036),(.755,.019),(1,.048)])
    if s>0 and self.m.van:
        return spline([(0,.069),(.12,.017),(.209,.005),(.292,.011),(.364,.027),(.718,.037),(.824,.045),(1,.083)])
    if s>0:
        return spline([(0,.094),(.112,.053),(.231,.006),(.342,.002),(.473,.035),(.62,.06),(.802,.05),(.938,.043),(1,.046)])
    if self.m.van:return spline([(0,.023),(.041,.049),(.092,.073),(.242,.047),(.45,.012),(.657,.017),(.886,.03),(1,.061)])
    if self.m.sport:return spline([(0,.054),(.106,.002),(.207,.058),(.31,.061),(.487,.022),(.688,.063),(.814,.091),(1,.156)])
    if 'shoulder' in self.m.option:return spline([(0,.033),(.106,.046),(.302,.013),(.465,.033),(.543,.009),(.818,.038),(1,.064)])
    if self.m.ev:return spline([(0,.07),(.092,.031),(.251,.004),(.342,.013),(.51,.037),(.762,.047),(.881,.045),(1,.062)])
    return spline([(0,.055),(.072,.042),(.138,.057),(.34,.027),(.548,.004),(.609,.003),(.78,.056),(.899,.073),(1,.072)])
 def tip(self,s):return self.m.start if s<0 else self.m.stop
 def depth(self,s):return self.m.ends[0] if s<0 else self.m.ends[1]
 def power(self,s):return (4.9 if self.m.van else 3.45 if self.m.ev else 2.93) if s<0 else 3.8 if self.m.estate else 3.08
 def face(self,s,u,y,t=.0):
    q=self.tip(s);dep=self.depth(s)
    h=self.ratio(q,y)
    bh=(self.frontProfile if s<0 else self.rearProfile)(h)
    # Rounded bumper wraps to the wheel arch on the outside, with a
    # nearly planar central stamping for the grille and plate.
    z=q+s*(dep-bh)*max(0,1-abs(u)**self.power(s))**.527
    offset=0
    if s<0 and self.m.id=='carrera':
       offset=-.094*(1-step(.449,.726,abs(u)))*step(.39,.991,h)
    return u*(self.side(q,y)+t*abs(u)**4),y+offset,z+s*t*(1-.622*abs(u)**8)
 def front(self,u,y,i=0):return self.face(-1,u,y,i)
 def tail(self,u,y,i=0):return self.face(1,u,y,i)
 def hood(self,z,u):
    m=self.m
    y,e,x,w=self.edges(z)
    v=abs(u)
    edge=1-v*v
    if m.a<=z<=m.d:
       _,oz,crown=self.fair.section(z)
       return (w*u,e+crown*edge,z+oz*edge)
    s=-1 if z<m.a else 1
    tip=self.tip(s)
    t=lin(tip,m.a if s<0 else m.d,z)
    hatchScale=step(.065,.42,m.stop-m.d)
    f=self.face(s,v,self.waist(tip))
    bow=(-self.fair.frontBow if s<0 else self.fair.tailBow)*edge
    blend=mix(1-t,(1-t)**1.52,1 if s<0 else hatchScale)
    # The central stamping is nearly planar in profile. The outer corners
    # pick up the tangent at the headlamp brow instead of the grille.
    blend=mix(1-t,blend,step(.387,.86,v))
    oz=(f[2]-tip)*blend+bow*(1-blend)
    return self.fair.hood(z,u,s,oz,w,y,tip,hatchScale)
 def hoodNormal(self,u,z,lo,hi):
    a=max(-1,u-.0031);b=min(1,u+.0031)
    c=max(lo,z-.0031);d=min(hi,z+.0031)
    return unit(cross(sub(self.hood(d,u),self.hood(c,u)),sub(self.hood(z,b),self.hood(z,a))))
 def cuts(self,s):
    m=self.m
    z0=m.F if s<0 else m.R
    arc=[(z0-m.arch*cos(t),m.height+m.arch*sin(t)) for t in linspace(0,pi,self.N(7,14,26))]
    if 'angular' in m.option:
       arc=[(z0+m.arch*a,m.height+m.arch*b) for a,b in ((-1,0),(-.967,.469),(-.634,.93),(-.394,1.023),(.411,1.023),(.647,.948),(.971,.5),(1,0))]
    return [(z0-m.arch-.011,m.y0),*arc,(z0+m.arch+.011,m.y0)]
 def lamps(self,s):
    m=self.m;x,y=(m.face[0],m.face[1]) if s<0 else (m.face[2],m.face[3])
    u=x/self.side(self.tip(s),y)
    x,y,z=self.face(s,u,y,.023)
    name='head' if s<0 else 'tail'
    for j,k in enumerate('XYZ'):m.spec[name+k]=[x,y,z-m.z0][j]
 def body(self):
    m=self.m;k=self.k;N=self.N
    front=self.cuts(-1);rear=self.cuts(1)
    start,end=m.start,m.stop
    stations=combine([start,end],linspace(front[-1][0],rear[0][0],N(3,10,25)),
       linspace(start,front[0][0],N(1,3,6)),linspace(rear[-1][0],end,N(1,3,6)),[a for a,b in front+rear])
    def bottom(z):return max(plane(front,z),plane(rear,z))
    def levels(z,v):
        y=m.y0+(self.waist(z)-m.y0)*v
        return max(bottom(z),y)
    def border(z,w):
        return max(a for a in (levels(z,w),bottom(z)))
    hs=([0,.461,.837,1] if not self.mid else [0,.097,.314,.548,.774,.839,.925,1] if not self.hi else
        [0,.045,.148,.218,.372,.516,.648,.743,.793,.82,.848,.884,.931,.963,1])
    if self.hi:
        stations=combine(stations,[m.hinge,m.latch])
        hs=combine(hs,[m.drop])
    stations=combine(stations,[m.a,m.d])
    self.stations=stations
    self.sideHeights=hs
    self.bottom=bottom
    k.use('Side pressing / rocker to shoulder')
    for s in (-1,1):
        def side(z,w):
            y=border(z,w)
            return (s*self.side(z,y),y,z)
        def normal(z,w):
            y=levels(z,w)
            a=(self.side(z+.008,y)-self.side(z-.008,y))/.016
            b=(self.side(z,y+.007)-self.side(z,y-.007))/.014
            return unit((s,-b,-a))
        k.grid(lambda z,w:sill if w<.08 else paint,stations,hs,side,(s,0,0),norm=normal,panel=lambda z,v:self.hi and m.hinge<z<m.latch and v>m.drop)
    # Bumper caps use the same height stations as the adjacent fenders.
    ends=([0,.588,.896,1] if not self.mid else [0,.294,.53,.683,.824,.913,.964,.993,1] if not self.hi else [0,.119,.248,.362,.467,.556,.641,.705,.776,.834,.873,.916,.947,.969,.984,.993,.998,1])
    self.ends=ends
    self.ws=ws=[-x for x in ends[1:][::-1]]+ends
    k.use('Colour keyed bumper covers')
    for s in (-1,1):
        k.grid(lambda i,h:graphite if self.flare and h<.112 else paint,ws,hs,
               lambda i,v:self.face(s,i,levels(self.tip(s),v)),lambda p:unit((p[0]*.803,0,s)))
        self.lamps(s)
    k.use('Arch lips and wheel wells')
    for s in (-1,1):
        for pts in (front,rear):
            mid=(pts[0][0]+pts[-1][0])*.5
            def pt(i,v):
                z,y=pts[i];rad=unit((z-mid,y-m.height,0)) if y>=m.height else (sign(z-mid),0,0)
                if v<0:
                    return (s*(self.side(z,y)+v),y,z)
                z+=rad[0]*v;y+=rad[1]*v
                bump=(.007+.014*bell(v-.012,.023)) if self.flare else .004+.006*bell(v-.011,.009)
                return (s*(self.side(z,y)+bump),y,z)
            days=range(len(pts))
            inc=([0,.047] if self.flare else [0,.021])
            if self.hi:inc=[0,.011,.039,.065,.07] if self.flare else [0,.008,.023]
            if self.mid or self.flare:k.grid(graphite if self.flare else paint,days,inc,pt,(s,0,0))
            if self.mid:
                k.grid(liner,days,[-.318,-.016,0],pt,lambda p:unit((-.235*s,m.height-p[1],mid-p[2])))
                k.face(liner,[pt(i,-.318) for i in days],(s,0,0))
            else:k.face(liner,[pt(i,-.049) for i in days],(s,0,0))
        for points in ((start,front[0][0]),(front[-1][0],rear[0][0]),(rear[-1][0],end)):
            k.grid(graphite if self.flare else sill,linspace(*points,N(1,2,5)),[0,1],lambda z,t:(s*mix(self.side(z,m.y0),self.cx-.262,t),m.y0,z),DOWN)
        k.grid(graphite if self.flare else sill,ws,[0,1],
          lambda u,t:interp(self.face(s,u,m.y0),(u*(self.cx-.177),m.y0,self.tip(s)-s*.035),t),DOWN)
    k.box(liner,(0,m.y0+.036,m.z0),m.W-.535,.068,m.L-.35)
 def pane(self,s,z,v,d=0):
    # The window channel and the rubber side splits use the same
    # physical ordinate as the opening. Fixed percentage strips would
    # stick out of the narrower rear windows on a fastback.
    y,w,_,_=self.edges(z)
    h=w-y
    margin=min(.055,h*.28)
    lower=min(.021,h*.166)
    yy=mix(lower,h-margin,clamp((v-.05)/.792))
    if v<.05:yy=lower*v/.05
    if v>.842:yy=h-margin+margin*(v-.842)/.158
    return self.light(s,z,yy/max(.00001,h),d)
 def greenhouse(self):
    m=self.m;k=self.k;N=self.N
    start=m.a;end=m.d;winL=m.a+m.window[0];winR=m.d-m.window[1]
    b=m.b;bol=.061 if m.van else .054
    uprights=[(b,bol)]
    for j,z in enumerate(m.doors[2:]):
        if not m.dual and not j and z:z=m.latch
        if z and winL+.032<z<winR-.032:uprights.append((z,.023 if j else .034 if not m.dual else .046 if m.van else .021))
    if not m.dual:uprights=uprights[1:]
    self.posts=uprights
    lines=[m.a,m.u,b,m.v,m.d]
    if self.hi:lines+= [s for s,y in m.roof]
    zs=combine(lines,[winL,winR],linspace(m.a,m.u,N(1,3,7)),linspace(m.u,m.v,N(2,4,11)),
          linspace(m.v,m.d,N(1,3,7)),[x+r*s for x,r in uprights for s in (-1,1)])
    if self.hi:zs=combine(zs,[m.upper,m.latch,m.a+.022,m.u-.019,m.v+.018,m.d-.026],linspace(winR,m.d,3),linspace(winR-.303,winR,4))
    zs=[q for q in zs if start<=q<=end]
    self.cabinStations=zs
    k.use('Side lights / outer pressings and reveal')
    for s in (-1,1):
        def cap(z,v):return self.pane(s,z,v)
        def col(z,v):
            if z<=winL or z>=winR:return piano if z>=winR and 'floating' in m.option else paint
            if v<.842 and any(abs(z-q)<r for q,r in uprights):return piano
            if v<.05:return piano if 'line' in m.option or m.sport or m.id=='mini' or self.hi else bright
            if v>.864:return piano if 'twotone' in m.option else paint
            if v>.842:return bead
            return privacy if z>m.b and m.estate else glaze
        vs=[0,.842,1] if not self.mid else [0,.05,.842,.864,1] if not self.hi else [0,.05,.27,.619,.842,.864,.969,1]
        if not self.mid:
            k.grid(lambda z,v:(paint if v>.842 else col(z,v)),zs,vs,cap,(s,0,0))
        else:k.grid(col,zs,vs,cap,(s,0,0),norm=(lambda z,v:self.windowNormal(s,cap(z,v))) if self.hi else None,panel=lambda z,v:self.hi and m.upper<z<m.latch and v<.864)
    # Body, glazing, roof and rear hatch run on common seams. No hidden
    # paint plane is allowed behind the aperture of a working windscreen.
    k.use('Scuttle / hood / boot')
    width=[0,.702,1] if not self.mid else [0,.357,.694,.91,.959,1] if not self.hi else [0,.102,.213,.318,.421,.512,.606,.685,.749,.816,.862,.902,.934,.956,.977,1]
    width=[-v for v in width[1:][::-1]]+width
    pre=linspace(m.start,m.a,N(2,4,9))
    post=linspace(m.d,m.stop,N(1,3,6))
    for lines,tip,s in ((pre,m.start,-1),(post,m.stop,1)):
        k.grid(paint,self.ws,lines,lambda u,z:self.hood(z,u),UP,norm=(lambda u,z:self.hoodNormal(u,z,lines[0],lines[-1])) if self.hi else None)
    k.use('Roof / bonnet rail / laminated screens')
    def pane(u,z):
        if m.u<=z<=m.v and 'contrast' in m.option:return chalk
        if m.u<=z<=m.v:return piano if 'panorama' in m.option and abs(u)<.9 or 'twotone' in m.option else paint
        if abs(u)>.959:return paint
        if abs(u)>.902:return piano
        if z<m.u:
            if self.hi and (z<m.a+.026 or z>m.u-.02):return piano
            return glaze
        return privacy if m.estate else glaze
    zroof=zs
    if not self.mid:
        def pane(u,z):return paint if m.u<=z<=m.v else glaze
    if self.hi:
        for start,end in ((m.a,m.u),(m.u,m.v),(m.v,m.d)):
            k.grid(pane,width,[z for z in zroof if start-.00001<=z<=end+.00001],lambda u,z:self.hood(z,u),UP,norm=lambda u,z:self.hoodNormal(u,z,start,end))
    else:k.grid(pane,width,zroof,lambda u,z:self.hood(z,u),UP)
    self.windWidth=width
    # Pair unequal station sets along the sill and glass. Bridge each run
    # in ascending order so every edge belongs to a surface on either side,
    # including the rear corner where the shoulder rolls inward fastest.
    def seam(a,b,p,q,aim,c):
       i,j=0,0
       while i+1<len(a) or j+1<len(b):
          l=p(a[i]);r=q(b[j])
          if j+1>=len(b) or i+1<len(a) and a[i+1]<=b[j+1]:
             i+=1;third=p(a[i])
          else:
             j+=1;third=q(b[j])
          k.face(c,[l,r,third],aim)
    k.use('Closed seams / belt line and glass reveals')
    for s in (-1,1):
       def profile(z):return (s*self.side(z,self.waist(z)),self.waist(z),z)
       seam(self.stations,combine(pre,zs,post),profile,profile,(s,.227,0),paint)
       seam(self.ws,width,lambda u:self.hood(m.a if s<0 else m.d,u),
                    lambda u:self.hood(m.a if s<0 else m.d,u),UP,bead)
    if self.hi:
       # Sealed lip across the shallow valley at the base of the backlight.
       for s in (-1,1):
          z=m.a if s<0 else m.d
          row=linspace(-.966,.966,28)
          k.grid(bead,row,[-.006,.006],lambda u,v:add(self.hood(z,u),(0,.002,v)),UP)
 def make(self):
    self.body()
    self.greenhouse()

