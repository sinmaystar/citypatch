"""Shut lines follow the underlying door and wing including return bends."""
from skin import *
from wipers import wipers
def trim(h):
 m=h.m;k=h.k;N=k.count
 hi=h.hi;mid=h.mid
 front,end,q,split=m.doors
 plain='flush' in m.option or m.ev
 swing='slide' in m.option
 bar='visor' in m.option
 wide='floating' in m.option
 def side(s,x,y,d):return (s*(h.side(x,y)+d),y,x)
 def seam(s,c,path,w=.0058,d=.0036,n=1):
    pts=[]
    for j,((a,b),(e,f)) in enumerate(zip(path,path[1:])):
        if hi and abs(a-e)<.0001 and abs(b-f)>.184:
            # Catch every abrupt crease in the pressed metal, or the
            # interpolated straight line can sink into the side of a door.
            ys=[mix(m.y0,h.waist(a),v)for v in h.sideHeights]
            ys=sorted((y for y in ys if min(b,f)+.001<y<max(b,f)-.001),reverse=b>f)
            pts.append((a,b));pts.extend((a,y)for y in ys)
        else:
            for t in linspace(0,1,n)[:-1]:pts.append((mix(a,e,t),mix(b,f,t)))
    pts.append(path[-1])
    def mark(i,v):
        a,b=pts[max(0,i-1)];u,y=pts[min(len(pts)-1,i+1)]
        q,z=pts[i];t=v/(hypot(u-a,y-b)+.000001)
        return side(s,q+(y-b)*t,z-(u-a)*t,d)
    # Cappings and diagonal creases follow the opening door. Split paths
    # crossing the hinge or latch at that exact station.
    if hi and w<.047 and d<.016:
       j=0
       while j+1<len(pts):
          z,y=pts[j];a,b=pts[j+1]
          for cut in (m.hinge,m.latch):
             if (a-cut)*(z-cut)<-.00000001:
                pts.insert(j+1,(cut,mix(y,b,(cut-z)/(a-z))))
                break
          j+=1
    def patch(i,v):
       if not hi or w>=.047 or d>=.016:return k.pivot==4
       a,b=pts[int(i)];c,f=pts[int(i)+1]
       z=(a+c)*.5
       return m.hinge+.001<z<m.latch-.001 and (b+f)*.5>mix(m.y0,h.waist(z),m.drop)+.006
    k.grid(c,range(len(pts)),[-w*.5,w*.5],mark,(s,0,0),panel=patch)
 def aft(s,c,a,b,v,z,n,d=.004):
    stops=linspace(a,b,n)
    if hi:stops=combine(stops,[q for q in (m.hinge,m.latch) if a<q<b])
    k.grid(c,stops,[v,z],lambda i,t:h.light(s,i,t,d),(s,0,0),panel=lambda q,r:hi and m.hinge<q<m.latch)
 def handle(s,z):
    y=h.waist(z)-(.124 if not m.van else .196)
    length=m.L*.019
    W=.031 if swing else .026
    if not mid:return
    k.pivot=4 if hi and m.hinge<z<m.latch else 0
    if k.pivot==4:
       # Position is the centre of the outer handle, relative to the
       # body origin. A flush handle is pressed rather than wrapped.
       m.spec['handle']=(h.side(z,y)+(.008 if plain else .047),y+.003,z-m.z0)
       m.spec['recessed']=plain
    if plain:
       seam(s,obsidian,[(z-length,y-.002),(z+length,y+.008)],.028,.0051,2)
       seam(s,sill,[(z-length+.004,y-.003),(z+length-.005,y+.007)],.021,.007,2)
    elif hi:
       p=side(s,z,y,.005)
       k.ellipsoid(shade(paint,.683),p,.006,W*1.408,length*.676,12,5)
       # A straight grip band eases into two cast feet. Roll each ring
       # with the local tangent so the foot goes fully into the pressed
       # metal, including on the shoulder line of the tall vans.
       path=[(.042,.438,.0154),(.042,.57,.0154),(.038,.719,.0156),
          (.03,.825,.0161),(.017,.905,.0172),(.005,.923,.018),(-.013,.924,.0184)]
       forms=[(x,-t,r) for x,t,r in reversed(path)]+[(.042,0,.0154)]+path
       joints=[add(p,(s*x,.003,length*t))for x,t,_ in forms]
       def normal(i,a):
           delta=unit(sub(joints[min(14,i+1)],joints[max(0,i-1)]))
           return (s*delta[2]*cos(a),sin(a),-s*delta[0]*cos(a))
       def shell(i,a):return add(joints[i],mul(normal(i,a),forms[i][2]))
       def ahead(v):
           origin=min(joints,key=lambda q:dot(sub(q,v),sub(q,v)))
           return sub(v,origin)
       k.grid(lambda t,a:machine if abs(t-7)>6 else bright if swing else paint,
          range(15),linspace(0,tau,10),shell,ahead,norm=normal)
       k.box(piano,add(joints[8],(s*.0158,0,.001)),.0019,.0052,.011)
    else:seam(s,bright if swing else sill,[(z-length,y),(z+length,y+.011)],.023,.013,2)
    k.pivot=0
 k.use('Sills / doors / fender shut lines')
 for s in (-1,1):
    y=m.y0+.082
    L=m.F+m.arch+.044;R=m.R-m.arch-.033
    if mid:
       zb=m.b+.014
       # Conventional rear doors follow the radius of the rear arch. Sliding
       # doors keep a vertical seam above the rail and paired pull handles.
       if m.dual:
          path=[(m.b,h.waist(m.b)),(zb,h.waist(m.b)-.141),(zb-.014,y+.106),(m.b-.028,y)]
          if hi:path=[(m.latch,h.waist(m.latch)),(m.latch, mix(m.y0,h.waist(m.latch),m.drop))]
          seam(s,black,path,.0064,.009,N(1,3,8))
       z0=max(L,front-.028)
       z1=min(R-.077,end-.16)
       path=[(front,h.waist(front)),(front-.022,h.waist(front)-.132),(z0,y+.168),(z0+.011,y+.024),(z0+.044,y),(z1,y)]
       if end>m.R-m.arch:
          path.extend([(z1+.046,y+.031),(max(z1+.057,m.R-m.arch-.089),m.r+.061),
            (m.R-m.arch-.027,m.r+.216),(end-.126,max(m.r+m.arch+.04,h.waist(end)-.22)),
            (end-.037,h.waist(end)-.122),(end,h.waist(end))])
       else:path.extend([(z1+.067,y+.018),(end,h.waist(end)-.191),(end,h.waist(end))])
       if hi:
          base=lambda z:mix(m.y0,h.waist(z),m.drop)
          path=[(m.hinge,h.waist(m.hinge)),(m.hinge,base(m.hinge)),(m.latch,base(m.latch))]+(path[5:] if m.dual else [(m.latch,h.waist(m.latch))])
       seam(s,black,path,.0065,.0083,N(1,3,6))
       if swing:
          handle(s,m.b-.139);handle(s,m.b+.138)
          seam(s,graphite,[(end+.081,h.waist(end+.081)-.081),(m.stop-.085,h.waist(m.stop)-.076)],.013,.005,5)
       else:
          handle(s,m.b-.172 if m.dual else end-.161)
          if 'secret' in m.option:aft(s,piano,m.doors[2]-.021,m.doors[2]+.068,.253,.399,2,.009)
          elif m.dual:handle(s,end-.162)
       # Every join ends on a window post. On the front quarter the
       # pressing terminates in the mirror plinth instead.
       trim=obsidian if plain or m.sport else bright
       endG=m.d-m.window[1];startG=m.a+m.window[0]
       if not hi:aft(s,trim,startG,endG,.01,.039,N(1,10,27))
       if hi:
          for z,r in h.posts:
             for e in (-1,1):
                centre=z+e*r
                k.grid(bead,[centre-.003,centre+.003],[.049,.27,.619,.842],
                    lambda q,v:h.pane(s,q,v,.0037),(s,0,0),panel=lambda q,v:m.upper<q<m.latch)
          for i,j in zip(h.cabinStations,h.cabinStations[1:]):
             if i<startG-.001 or j>endG+.001:continue
             def channel(z,r):return h.pane(s,z,r,.0033)
             k.grid(trim if not wide else graphite,[i,j],[.833,.86],channel,(s,0,0),panel=lambda z,r:m.upper<z<m.latch)
             k.grid(trim,[i,j],[.029,.054],channel,(s,0,0),panel=lambda z,r:m.upper<z<m.latch)
          # Small round charge or fuelling door, its side varies by model.
          if s==(1 if m.ev else -1):
             fx=m.R+.235;fy=h.waist(fx)-.145
             if m.ev:fx=m.stop-.183
             def lid(u,v):
                a=cos(u);b=sin(u)
                return side(s,fx+sign(a)*abs(a)**.55*(.092+v),fy+sign(b)*abs(b)**.62*(.077+v),.006)
             k.grid(graphite,linspace(0,tau,20),[0,.004],lid,(s,0,0))
          if h.fold:
             p0=(front+.02,h.waist(front)-.097);p1=(m.R-m.arch-.162,m.y0+.179)
             seam(s,shade(paint,.82),[p0,p1],.006,.014,27)
             seam(s,machine,[(front-.009,h.waist(front)-.103),(m.R-.039,h.waist(m.R)-.119)],.009,.007,29)
          if m.sport:
             seam(s,flank,[(L,.273),(m.b,.316),(R,.44)],.037,.008,11)
       if h.flare:
          seam(s,graphite,[(L-.044,m.y0+.047),(R+.041,m.y0+.047)],.096,.01,8)
          seam(s,silver if h.fold else detail,[(L-.039,m.y0+.117),(R+.041,m.y0+.132)],.028,.009,10)
       else:seam(s,flank,[(L,y-.04),(R,y-.04)],.023,.009,8)
       if hi and 'slats' in m.option:
          for j in range(6):seam(s,detail,[(L-.031,m.y0+.056+.011*j),(R+.026,m.y0+.096+.011*j)],.004,.016,15)
          for z in (m.F,m.R):
            for j in range(17):
               a=mix(.193,pi-.191,j/16)
               P=z+.423*cos(a);Y=m.height+.423*sin(a)
               zz=z+.461*cos(a+.031);yy=m.height+.461*sin(a+.031)
               seam(s,silver,[(P,Y),(zz,yy)],.004,.012)
    if hi:
       if not m.ev:
          seam(s,graphite,[(m.start+.005,h.waist(m.start)-.028),(m.start+.087,h.waist(m.start)-.125),(m.F-m.arch-.016,m.height+.083)],.0056,.007,6)
       seam(s,graphite,[(m.stop,h.waist(m.stop)-.211),(m.R+m.arch+.069,m.height+.161),(m.R+m.arch-.003,m.height+.135)],.005,.007,7)
       for u,v in ((m.a,m.u),(m.v,m.d)):
          k.grid(bead,linspace(u,v,7),[.943,.953],lambda z,x:add(h.hood(z,s*x),(s*.004,.004,0)),UP)
 k.use('Mirrors / stalks / repeaters')
 for s in (-1,1):
    k.pivot=4 if hi else 0
    z=max(m.a+.214,front+.122)
    y=h.waist(z)+.095
    x=h.side(z,y)+(.128 if m.van else .116)
    if m.van:z+=.091;y+=.039
    anchor=side(s,z-.043,y-.142,.001)
    offset=(s*(x-.032),y-.026,z+.012)
    k.pipe(bead,anchor,offset,.036,.026,n=N(3,6,9))
    if not mid:
       k.box(flank,(s*x,y,z),.193,.103,.098)
       continue
    if hi:
       def cast(a,j):
          width,height,offset,lift,roll=[(.073,.046,-.09,-.007,.003),(.104,.063,-.068,-.003,.007),(.128,.068,-.025,.001,.004),(.125,.065,.029,.003,.002),(.112,.062,.046,0,0)][j]
          u=sign(cos(a))*abs(cos(a))**.773
          v=sign(sin(a))*abs(sin(a))**.737
          return (s*(x+u*width+offset*.06),y+v*height+lift+roll*u,z+offset+.026*u)
       ts=linspace(0,tau,16)
       k.grid(lambda a,j:bead if sin(a)<-.29 or j>3 else paint,ts,range(5),cast,lambda pt:sub(pt,(s*x,y,z)))
       k.face(flank,[cast(a,0) for a in ts[:-1]],FRONT)
       k.face(bead,[cast(a,4) for a in ts[:-1]],BACK)
       def reflected(a,r):
          u=sign(cos(a))*abs(cos(a))**.773*r
          v=sign(sin(a))*abs(sin(a))**.66*r
          return (s*(x+.104*u),y+v*.054,z+.051+.026*u+.003*(1-r))
       def mapping(a,r):
          return (.5+.508*s*sign(cos(a))*abs(cos(a))**.773*r,.5+.508*sign(sin(a))*abs(sin(a))**.66*r)
       k.grid(offside if s>0 else kerbside,ts,[0,.96],reflected,BACK,uv=mapping)
       k.pipe(amber,cast(-.131,1),cast(-.131,3),.0049,.0054,n=5)
       k.pipe(bead,side(s,z-.077,y-.142,.002),offset,.039,.024,n=9,caps=True)
       continue
    k.ellipsoid(black,(s*x,y-.031,z),.124,.051,.079,N(4,7,13),N(3,3,5))
    k.ellipsoid(paint,(s*x,y+.003,z-.013),.124,.068,.082,N(4,8,14),N(3,4,6))
    k.ellipsoid(bead,(s*x,y-.009,z+.039),.119,.07,.039,N(4,7,12),N(3,3,4))
    k.ellipsoid(mirror,(s*x,y-.006,z+.063),.107,.06,.021,N(4,7,11),N(3,3,5))
    if hi:
       k.pipe(amber,(s*(x+.04),y-.006,z-.086),(s*(x+.119),y-.003,z-.022),.006,.004,n=5)
 k.pivot=0
 k.use('Lamp returns and side reflectors')
 if mid:
    for s in (-1,1):
       # Pick up the end of the lens before the cap rounds the corner,
       # then continue the same ribbon along the tangent of the wing.
       if hasattr(h,'returnEnd') and 'upright' not in m.option:
          u,Y,W,off,c=h.returnEnd
          rise=.027 if m.estate else .039
          reach={'altis':.143,'noah':.185,'alphard':.189,'ioniq':.191,'model3':.144}.get(m.id,.149)
          def lamp(t,v):
             y=Y+rise*step(.23,1,t)+v*W*mix(1,.118,step(.381,1,t))
             d=off+.0025
             if t<=.5:return h.face(1,s*mix(u-.005,1,1-(1-t*2)**2),y,d)
             return side(s,m.stop+d*.378-reach*(t-.5)*2,y,mix(d,.006,(t-.5)*2))
          k.grid(lambda t,v:redBack if abs(v)>.527 else red,linspace(0,1,N(2,4,10)),[-1,-.468,.468,1],lamp,(s,0,.093))
       if hi:
          if 'shoulder' in m.option:
             seam(s,shade(paint,.884),[(m.F,h.waist(m.F)-.128),(m.b,h.waist(m.b)-.102),(m.R,h.waist(m.R)-.126)],.005,.007,23)
 k.use('Roof blade / release hinges')
 if mid:
    if not m.sport:
       z=m.v-.189
       def P(x,y,t):return (x,h.hood(z+t,0)[1]-.006+y,h.hood(z+t,0)[2])
       for s in (-1,1):
          k.face(piano if "twotone" in m.option else chalk if "contrast" in m.option else paint,[P(s*.023,0,-.083),P(s*.012,.042,-.021),P(s*.009,.067,.054),P(s*.021,0,.053)],(s,0,0))
       k.face(piano if "twotone" in m.option else chalk if "contrast" in m.option else flank,[P(-.021,0,.054),P(.021,0,.054),P(.009,.067,.054),P(-.009,.067,.054)],BACK)
    if hi:
       for s in (-1,1):
          k.grid(bead,linspace(m.u,m.v,22),[.917,.926],lambda z,u:add(h.hood(z,u*s),(0,.003,0)),UP)
          k.grid(graphite,linspace(m.start+.092,m.a,12),[.764,.773],lambda z,u:add(h.hood(z,u*s),(0,.003,0)),UP)
       k.grid(bead,h.ws,[-.002,.005],lambda u,z:add(h.hood(m.start,u),(0,.0015,z)),UP)
       wipers(h)
 if bar:
    # The roof extension projects appreciably behind the backlight seam.
    root=m.v-.047
    colour=piano if 'twotone' in m.option else chalk if 'contrast' in m.option else paint
    end=min(m.v+.345,m.stop-.021)
    def flap(u,v):
        b=h.hood(root,u)
        return (b[0]+u*.012*v,b[1]+.006+.013*sin(pi*v)-.052*v-.009*u*u*v,
                mix(b[2],end-.042*u*u,v))
    k.grid(colour,linspace(-1,1,N(4,10,16)),[0,.24,.643,.871,1],flap,UP)
    k.grid(graphite,linspace(-1,1,N(4,10,16)),[0,1],lambda u,v:add(flap(u,0),(0,-.047*v,0)),FRONT)
    k.grid(piano,linspace(-1,1,N(4,8,16)),[0,1],lambda u,v:add(flap(u,v),(0,-.042,0)),DOWN)
    k.grid(paint,linspace(-1,1,N(4,8,16)),[0,1],lambda u,v:add(flap(u,1),(0,-.042*v,0)),BACK)
    for s in (-1,1):
       k.grid(colour,[0,.24,.643,.871,1],[0,1],lambda a,b:add(flap(s,a),(0,-.042*b,0)),(s,0,0))
       k.grid(piano,[.939,.974],[0,.235,.461],lambda a,b:interp(add(flap(s*a,b),(0,-.039,0)),h.hood(m.v+b*.274,s*a),b*2.16),(s,0,0))
    k.grid(red,linspace(-.36,.36,N(2,5,9)),[0,1],lambda u,v:add(flap(u,1),(0,-.018*v-.026,.003)),BACK)

