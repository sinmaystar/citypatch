"""Section stations are authored from bumper to bumper. Dimensions, wheel
centres and wheelbase have priority over secondary landmarks estimated from
the reference elevations. See design/SG-CARS.md for sources and deviations."""
from skin import *
from dataclasses import dataclass
models=[]
@dataclass
class Car:
    id:str
    title:str
    family:str
    dim:tuple     # length, width without mirrors, height, WB, front overhang
    rubber:tuple  # diametral radius, tyre width, track, rim inches
    ends:tuple    # length of rounded corners, sill ground clearance, minimum setback
    hard:tuple    # A bottom, A crown, B-pillar, C crown, backlight foot
    shoulder:list # horizontal belt and sill, in real metres
    roof:list     # changes in the centreline between windscreen and backlight
    window:tuple  # glass start offset, rear glass extension (from rear foot), inset, crown
    doors:tuple   # leading seam, trailing seam, rear quarter cut, optional front quarter
    face:tuple    # head and tail X Y, registration heights, tint
    alloys:tuple  # spoke count, alloy pattern, exterior reference colour
    seat:tuple    # seated hip Z, seat surface above ground, grip height, wheel tilt
    taxi:bool=False
    option:tuple=()
    def __post_init__(self):
        self.L,self.W,self.H,self.wb,self.F=self.dim
        self.R=self.F+self.wb
        self.r,self.tire,self.track,self.rim=self.rubber
        self.a,self.u,self.b,self.v,self.d=self.hard
        self.start=self.ends[0];self.stop=self.L-self.ends[1]
        self.z0=self.L*.5
        self.y0=self.ends[2]
        assert self.start<self.a<self.u<self.b<self.v<self.d<self.stop+.001,self.id
        assert self.F-self.start>self.r+.036 and self.stop-self.R>self.r+.036,self.id
        self.atBelt=spline(self.shoulder,True)
        self.canopy=spline([(self.a,self.atBelt(self.a)),*self.roof,(self.d,self.atBelt(self.d))],True)
        self.extra=lambda z:max(0,self.canopy(z)-self.atBelt(z)) if self.a<z<self.d else 0
        self.sport=self.family in ('coupe','sports')
        self.van=self.family in ('mpv','van')
        self.high=self.family in ('suv','crossover','van','mpv')
        self.estate=self.family in ('estate','hatch','mpv','van','suv','crossover','compact')
        self.ev='ev' in self.option
        self.arch=self.r+(.054 if self.high else .029 if self.sport else .038)
        self.height=self.r+(.01 if self.high else 0)
        self.narrow=self.W*.5
        self.sill=self.ends[3]
        self.floor=max(self.y0+.033,.297 if self.van else .246 if self.high else .156)
        self.dual='pair' not in self.option
        self.hinge=max(self.doors[0]-.012,self.F+self.arch+.051)
        self.latch=(self.b if self.dual else self.doors[1])-.008
        self.drop=.109
        self.upper=max(self.hinge,self.a+self.window[0])
        self.spec=self.meta()
        models.append(self)
    def meta(self):
        hx,hy,tx,ty,py,qy,hue=self.face
        sz,sy,wy,tilt=self.seat
        wh=.18 if self.high else .172
        wx=min(.448,self.W*.231)
        wz=sz-.523
        scale=min(1,max(.883,(self.H-sy-.112)/.961))
        ey=sy+.766*scale
        rz=(self.u*.55+self.v*.45)
        return dict(id=self.id,title=self.title,kind='estate' if self.estate else 'saloon',category=self.family,
          length=self.L,width=self.W,height=self.H,wheelbase=self.wb,radius=self.r,track=self.track,
          frontZ=self.F-self.z0,rearZ=self.R-self.z0,taxi=self.taxi,ev=self.ev,paint=self.alloys[2],
          headX=hx,headY=hy,headZ=-self.z0+.081,tailX=tx,tailY=ty,tailZ=self.z0-.077,
          roofY=self.H-.007,roofZ=rz-self.z0,doorX=self.narrow+.018,doorY=.613*self.atBelt(sz),doorZ=sz-.132-self.z0,
          eye=[wx,ey,sz-.132-self.z0],driverSeat=[wx,sy,sz-self.z0],floor=self.floor,
          hinge=[self.narrow-.044,.633,self.hinge-self.z0],latch=self.latch-self.z0,
          handle=[self.narrow+.008,self.atBelt(self.latch-.161)-(.196 if self.van else .124),self.latch-.161-self.z0],
          wheel=[wx,wy,wz-self.z0],wheelTilt=tilt,wheelRadius=wh,
          grip=[wx+wh*.978,wy+wh*.209*cos(tilt),wz-wh*.209*sin(tilt)-self.z0])
    def coord(self,data):
        x,y,z=self.spec[data]
        return x,y,z+self.z0

Car('altis','Toyota Corolla Altis','sedan',
    (4.630,1.780,1.435,2.700,.935),(.316,.205,1.535,16),(.337,.307,.167,.053),
    (1.368,2.234,2.554,3.122,3.956),
    [(.337,.728),(.62,.78),(1.04,.834),(1.368,.872),(1.863,.887),(2.69,.917),(3.374,.954),(3.82,.983),(4.09,.985),(4.323,.962)],
    [(1.807,1.191),(2.043,1.311),(2.234,1.373),(2.51,1.424),(2.735,1.435),(3.122,1.388),(3.331,1.322),(3.753,1.073)],
    (.078,.176,.161,.043),(1.586,3.568,3.343,1.812),
    (.592,.638,.622,.825,.429,.626,.8),(5,'split',0xa0aab9),(2.188,.433,.796,.348))

Car('ioniq5','Hyundai IONIQ 5','crossover',
    (4.635,1.890,1.647,3.000,.845),(.367,.255,1.63,20),(.323,.295,.224,.046),
    (1.264,2.018,2.556,3.406,4.213),
    [(.323,.857),(.868,.938),(1.264,.987),(2.06,1.035),(2.78,1.051),(3.753,1.087),(4.34,1.061)],
    [(1.715,1.324),(2.018,1.504),(2.235,1.595),(2.775,1.647),(3.406,1.636),(3.632,1.581),(4.103,1.196)],
    (.12,.355,.137,.047),(1.352,3.786,3.389,0),
    (.653,.798,.628,.943,.516,.502,.74),(5,'aero',0x93a49f),(2.219,.557,.929,.341),False,('ev','line','visor','slats'))

Car('alphard','Toyota Alphard','mpv',
    (4.995,1.850,1.935,3.000,.990),(.352,.225,1.605,18),(.291,.184,.196,.029),
    (1.007,1.763,2.448,4.517,4.801),
    [(.291,1.096),(.803,1.154),(1.091,1.135),(1.687,1.126),(2.242,1.147),(2.413,1.266),(2.57,1.235),(3.957,1.163),(4.811,1.184)],
    [(1.31,1.498),(1.563,1.729),(1.763,1.859),(2.183,1.919),(3.092,1.935),(4.517,1.872),(4.601,1.79),(4.72,1.421)],
    (.063,.001,.099,.044),(1.429,3.804,3.836,1.752),
    (.673,1.008,.672,1.031,.548,.892,.67),(10,'fan',0xf3ede3),(2.054,.702,1.082,.491),True,('visor','floating','slide'))


for study in ('hybrids','sedans','compact','utility','sports'):
    exec(compile((BASE/(study+'.py')).read_text(),study+'.py','exec'))
