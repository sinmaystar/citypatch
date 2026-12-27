"""Shared right wheel mesh in axle-local space, deployed on all four hubs."""
from skin import *
smoke=ink(0x41454A,3,'Graphite forging',.31,.763)
titanium=ink(0x787D83,3,'Brushed forged wheel',.27,.74)
bronze=ink(0x817460,3,'Satin bronze',.293,.741)
stopred=ink(0xC2281A,0,'Red ceramic caliper',.255,.31)
acid=ink(0xD6B722,0,'Yellow ceramic caliper',.257,.39)
def brake(k,m,a,H,p):
    # Drilling marks are part of the disc and spin with it. The cast
    # caliper turns with the upright and stays fixed relative to the axle.
    k.use('Vented rotor')
    for i in range(9):
       t=tau*i/9
       for j in range(3):
          y,z=H*(.536+.079*j),t+j*.096
          q=p(a-.0378,y,z)
          k.face(void,[add(q,p(0,.0044,t+i*tau/6)) for i in range(6)],RIGHT)
    k.use('Stationary four-piston caliper')
    k.pivot=5
    c=acid if m.id in ('huracan','amggt') else stopred
    def jaw(t,j):
        c=.049*step(.49,1,abs(t))
        r,x=[(.511+c,.048),(.553+c,.027),(.611+c,.017),(.784-c,.016),(.861-c,.028),(.843-c,.061)][j]
        return p(a-x,H*r,pi/2+t*.594+.21)
    steps=linspace(-1,1,8)
    k.grid(c,steps,range(6),jaw,RIGHT)
    for t in (-1,1):k.face(c,[jaw(t,i) for i in range(6)])
    for j in range(5):
       t=pi/2+.21+.064*(j-2)
       k.face(chalk,[p(a-.0154,H*r,t+z) for r,z in ((.645,-.017),(.704,-.017),(.704,.015),(.645,.015))],RIGHT)
    k.pivot=0
def wheel(m,k):
 n=k.count(10,18,34)
 hi=k.level==2;mid=k.level>=1
 W=m.tire*.5
 R=m.r
 H=m.rim*.0127
 spokes,pattern,_=m.alloys
 def p(x,r,a):return (x,r*cos(a),r*sin(a))
 def ring(col,profile,res=n):
    pts=linspace(0,tau,res)
    def at(u,v):return p(*profile[v][:2],u)
    def coat(u,v):return profile[int(v)][2] if len(profile[int(v)])>2 else col
    # Ordered from inboard bead to outer face. radial then spherical normals.
    k.grid(coat,pts,range(len(profile)),at)
 k.use('Radial tyre / profile')
 if hi:
    ring(tyre,[(-W*.71,H),(-W*.994,H+.025),(-W,R-.039),(-W*.888,R-.012),(-W*.783,R,tread),
        (-W*.46,R,tread),(-W*.41,R-.004,liner),(-W*.39,R-.005),(-W*.352,R),(-.002,R,tread),
        (.003,R-.006,liner),(.005,R-.006),(.009,R),(.36*W,R),(.40*W,R-.005,tread),
        (.45*W,R-.005),(.49*W,R),(.701*W,R),(.877*W,R-.007),(.961*W,R-.018),
        (W,R-.034),(W*1.017,mix(H,R,.51)),(W*1.011,mix(H,R,.214)),(W*.957,H+.006),(W*.94,H)])
    # Sidewall bead, relief ribs and an alternating lateral tread on
    # each shoulder. These features rotate with the tyre.
    rr=mix(H,R,.487)
    ring(tread,[(W*1.016,rr+.008),(W*1.026,rr+.005),(W*1.022,rr)])
    ring(tread,[(W*1.012,H+.021),(W*1.02,H+.019),(W*1.014,H+.016)])
    for j in range(38):
       u=j*tau/38;v=u+.026
       for s in (-1,1):
          k.face(liner,[p(W*.494*s,R+.00042,u),p(W*.75*s,R-.0001,u+.049),p(W*.753*s,R-.0001,v+.049),p(W*.495*s,R+.00042,v)],p(0,1,u))
          k.face(tread,[p(W*.75*s,R-.0001,u+.049),p(W*.942*s,R-.012,u+.057),p(W*.94*s,R-.012,v+.057),p(W*.75*s,R-.0001,v+.049)],p(.27*s,1,u))
 elif mid:
    ring(tyre,[(-W*.823,H),(-W,R-.034),(-W*.81,R,tread),(W*.789,R),(W*.978,R-.022),(W,H+.021),(W*.957,H)])
 else:ring(tyre,[(-W*.793,R),(W*.839,R),(W*.944,H)])
 k.use('Alloy rim')
 if not mid:
    ring(machine,[(W*.944,H),(W*.948,H*.838,graphite),(W*.951,H*.24,machine),(W*.951,.0)])
    return
 a=W*.946
 if pattern=='aero':
    # The 20-inch touring wheel has five broad turbine faces. Openings
    # between them reveal the barrel without adding another wheel layer.
    ring(smoke,[(a-.03,H),(a,H+.003),(a+.004,H*.958),(a-.018,H*.924),
                (a-.032,H*.774),(a-.031,H*.392),(a-.012,0)])
    k.use('Five machined aero blades')
    for j in range(5):
       theta=tau*j/5
       def blade(u,v):
          r=H*mix(.21,.95,v)
          angle=theta+mix(-.19,.24,v)+u*mix(.22,.379,v)
          return p(a+.006-.016*abs(u)-.014*sin(pi*v),r,angle)
       k.grid(lambda u,v:machine if u<.39 else titanium,
              [-1,-.67,.39,1],[0,.64,1] if hi else [0,1],blade,RIGHT)
       k.grid(detail,[0,1],[0,1],lambda v,t:add(blade(1,v),(-.025*t,0,0)),RIGHT)
    ring(titanium,[(a-.022,H*.28),(a+.011,H*.222),(a+.014,H*.151,smoke),
                   (a+.012,0)],16 if hi else 10)
    return
 if hi:
    ring(black,[(a-.137,H*.95),(a-.016,H),(a,H+.003,machine),(a+.004,H,machine),(a+.004,H-.009,bright),(a-.003,H-.015,obsidian),(a-.027,H-.018,graphite),(a-.13,H-.018)])
    ring(ceramic,[(a-.042,H*.937),(a-.041,H*.891,black),(a-.04,H*.777,ceramic),(a-.039,H*.473,silver),(a-.015,H*.36,black),(a-.014,0)],24)
    ring(machine,[(a-.027,H*.229),(a+.004,H*.193,bright),(a+.007,H*.112,obsidian),(a+.009,H*.094,graphite),(a+.009,0)],16)
 else:
    ring(machine,[(a,H),(a,H-.015,graphite),(a-.022,H*.709,ceramic),(a-.019,H*.259,silver),(a-.006,0)])
 if hi and m.sport:brake(k,m,a,H,p)
 tone={'gtr':smoke,'carrera':titanium,'huracan':smoke,'gr86':smoke,'amggt':bronze}.get(m.id)
 k.use('Directional spokes / centre medallion')
 for j in range(spokes):
    theta=tau*j/spokes
    for s in ((-1,1) if hi and pattern in ('split','pixels','fork','blade') else (1,)):
       split=pattern in ('split','fork')
       curve=.21 if pattern in ('pixels','blade','swept') else .05 if pattern=='fan' else 0
       ang=(.208*s if split else .124*s if pattern in ('blade','pixels') else 0)+curve
       thin=.046 if pattern=='pixels' else .067 if split else .146 if pattern=='fan' else .138
       if not hi and spokes<=6:thin=.213
       shift=.021*s
       def q(t,v,d=0):
          h=H*mix(.182,.969,v)
          b=theta+mix(shift,ang,v)+t*mix(.162,thin,v)
          return p(a+mix(.001,.004,v)-d-.006*sin(pi*v),h,b)
       if hi:
          k.grid(lambda t,v:(obsidian if t<-.604 else tone if t<.124 or s<0 else titanium) if tone else detail if t<-.601 else machine if s<0 else bright,[-1,-.612,.232,1],[0,.56,1],lambda t,v:q(t,v,.004*max(0,-t)+.002*abs(t)),RIGHT)
          if pattern=='pixels':
             a0=theta+.051*s
             k.face(graphite,[p(a-.009,H*l,a0+alpha) for l,alpha in ((.37,-.15),(.749,-.043),(.758,.133),(.442,.186))],RIGHT)
          for t in (-1,1):
             k.face(detail,[q(t,0),q(t,1),q(t,1,.023),q(t,0,.027)])
       else:
          k.face(tone or machine,[q(-1,0),q(-1,1),q(1,1),q(1,0)],RIGHT)
 if hi:
    for i in range(5):
       t=tau*i/5+.09
       k.pipe(detail,p(a,H*.154,t),p(a+.007,H*.154,t),.0074,n=6,caps=True)

