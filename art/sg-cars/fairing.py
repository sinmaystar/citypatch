"""Panel tools. The side elevation defines the wheel shoulders and the roof.
The front and back lights are independently bowed pressings between their
header and sill. Near the centre the changes in curvature should remain
gentle enough to reflect one ceiling strip as one continuous curve.
"""
from skin import *

# Centre crown, forewing start/end and ridge height for the bonnet pressing.
# Terminal stations come from the body datum so cowl and fascia still meet.
_BONNET = {
    'altis': (.017,.52,.955,.005),
    'ioniq5': (.003,.64,.91,.018),
    'alphard': (.008,.58,.99,.003),
    'prius': (.010,.60,.96,.004),
    'rav4': (.019,.41,.86,.017),
    'gr86': (.023,.44,.95,.009),
}
_DEFAULT_BONNET = (.018,.44,.94,.007)

class Fairing:
 def __init__(self,m):
    self.m=m
    self.frontBow=.168 if m.van else .276 if m.id=='huracan' else .321
    self.tailBow=.058+.078*step(.054,.385,m.stop-m.d)
    self.frontReach=.44*self.frontBow
    self.tailReach=.382*self.tailBow
    self.topF=m.canopy(m.u);self.topR=m.canopy(m.v)
    self.shoulderF=m.atBelt(m.a);self.shoulderR=m.atBelt(m.d)
    # Gauge heights are independent of the elevation of the lower belt.
    # A coupé has a very low roof, and a van has an almost vertical back.
    self.hFront=m.atBelt(m.start)
    self.hRear=m.atBelt(m.stop)
    self.mcap=m.window[3]
    self.arc=.023 if m.van else .038 if m.high else .044 if m.sport else .036
    self.topDepth=max(.171,m.H-m.atBelt(m.b)-self.mcap)
    self.swell=(.021 if m.van else .043 if m.sport else .037)
    self.extent=max(m.b-m.a,m.d-m.b)
    self.tailRise={'carrera':.047,'prius':.016,'ioniq':.022,'model3':.051,
        'modely':.046,'huracan':.002,'amggt':.028,'gr86':.023,'gtr':.021}.get(m.id,.014 if m.estate else .027)
    self.screenRise={'carrera':.038,'huracan':.012,'mini':.019,'gr86':.037,
       'ioniq5':.021,'fit':.037,'prius':.019,'model3':.026}.get(m.id,.029 if not m.van else .025)
 @lru_cache(8192)
 def section(self,z):
    m=self.m
    if z<m.a or z>m.d:return self.m.atBelt(z),0,0
    if z<m.u:
       t=lin(m.a,m.u,z)
       # Three-point arc. The tangent changes continuously from the lower
       # trim to the roof. Tumblehome is applied in the shoulder frame.
       q=t*(1-t)*4
       y=mix(self.shoulderF,self.topF-self.mcap,t)+q*(.044 if m.van else .016 if m.id=='huracan' else .029)
       bow=mix(-self.frontBow,-self.frontReach,t)-.018*q
       top=mix(self.shoulderF+.035,self.topF,t)+q*self.screenRise
    elif z>m.v:
       t=lin(m.v,m.d,z);q=4*t*(1-t)
       y=mix(self.topR-self.mcap,self.shoulderR,t)+q*self.tailRise
       bow=mix(self.tailReach,self.tailBow,t)+.006*q
       top=mix(self.topR,self.shoulderR+.035,t)+q*self.tailRise
    else:
       u=lin(m.u,m.b,z) if z<=m.b else lin(m.b,m.v,z)
       bow=-self.frontReach*(1-smooth(u)) if z<=m.b else self.tailReach*smooth(u)
       top=m.canopy(z)
       y=top-self.mcap
    y=max(y,m.atBelt(z))
    return y,bow,top-y
 def life(self,z,p,f):
    m=self.m
    cap=(.039 if m.van else .078 if m.sport else .055)
    d2=((z-m.b)/self.extent)**2
    c=m.narrow-cap-self.swell*d2
    u=step(m.a-.328,m.a,z)*step(m.d+.247,m.d,z)
    # Do not imprint the fender crown and door cutlines into the glass.
    return mix(p,c,u*step(.785,.997,f))
 def hood(self,z,u,s,oz,x,y,tip,hatchScale):
    m=self.m;v=abs(u)
    t=lin(tip,m.a if s<0 else m.d,z)
    q=4*t*(1-t)
    e=1-v*v
    if s<0:
       # On the bonnet the central panel is stamped between the leading
       # rail and the windscreen tray. The wings arch above the wheels.
       level=self.hFront
       if m.id=='carrera':
          h=(1-step(.449,.726,v))
          y-=.094*h*(1-smooth(t))
          level-=.094*h
       crown,inner,outer,height=_BONNET.get(m.id,_DEFAULT_BONNET)
       # The ridge follows a wide clamshell on the EV and a short, wide
       # shoulder on the SUV. A broad sedan centre panel stays quiet.
       section=step(inner,outer,v)
       ridge=height*bell(v-mix(inner,outer,.73),.12)
       if m.id=='ioniq5':
          crease=mix(.79,.91,t)
          ridge=height*(step(crease-.11,crease,v)-step(crease,crease+.108,v))
       if m.id=='huracan':
          crown=.012
          ridge=.017*step(.42,.721,v)-.011*step(.721,.85,v)
          section=step(.513,.955,v)
       if 'power' in m.option:ridge+=.033*(1-step(.47,.703,v))
       centre=mix(level,self.shoulderF+.035,t)+q*crown
       # Blend back to the original transverse section at the windscreen
       # so the bonnet joins the same cowl and glass stations.
       section=mix(section,step(.396,.921,v),smooth(t))
       shape=mix(centre-.035*t*v*v,y+.035*t*e,section)+ridge*q
    else:
       ridge=.005*bell(v-.756,.078)
       if 'duck' in m.option:ridge+=.029*bell(t-.177,.182)*(1-v**3)*min(1,t*7.61)
       center=mix(self.hRear,self.shoulderR+.035,t)+q*.014
       shape=mix(center-.035*t*v*v,y+.035*t*e,step(.567,.964,v))+hatchScale*ridge*q
    return (x*u,shape,z+oz)

