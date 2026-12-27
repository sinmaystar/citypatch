"""Vehicle-specific bumper stampings. The common tools project each insert
onto its own double-curved nose, including lights that wrap around a corner."""
from skin import *
from detail import hybrid,clear,mouth
from saloonfaces import saloon
from smallfaces import compact
from utilityfaces import utility
from sportfaces import sport
class End:
 def __init__(self,h,s):
    self.h=h;self.m=m=h.m;self.k=h.k;self.N=h.N;self.s=s
    self.dir=(0,0,s)
    self.hi=h.hi;self.mid=h.mid
    self.top=m.atBelt(h.tip(s))
 def pos(self,u,y,z=.015):return self.h.face(self.s,u,y,z)
 def plus(self,x,y,z=.015):return self.pos(x/self.h.side(self.h.tip(self.s),y),y,z)
 def facing(self,q):return unit((q[0]**5*6,0,self.s))
 def quad(self,c,a,b,y0,y1,A=None,B=None,d=.016,n=1,v=1,mirror=True):
    if A is None:A=a
    if B is None:B=b
    def at(s,u,t):return self.pos(s*mix(mix(a,b,u),mix(A,B,u),t),mix(y0,y1,t),d)
    for s in ((-1,1) if mirror else (1,)):
        self.k.grid(c,linspace(0,1,n),linspace(0,1,v),lambda u,t:at(s,u,t),self.facing)
 def blade(self,c,pts,d=.019,steps=1,v=1,mirror=True):
    # Each station stores horizontal fraction, lower and upper elevations.
    # Keep the measured end of the outer lens. The quarter-panel light
    # will pick this up as its start point for a continuous body wrap.
    if self.s>0 and pts[-1][0]>.874 and c in (redBack,lacquer,red,piano):
        u,low,high=pts[-1]
        if min(low,high)>.651 and high-low<.242:
            score=u-.165*abs(self.m.face[3]-(low+high)*.5)+(.023 if c!=piano else 0)
            if score>getattr(self.h,'returnScore',0):
                self.h.returnScore=score
                self.h.returnEnd=(u,(low+high)*.5,clamp((high-low)*.5,.014,.066),d,c)
    U=[p[0] for p in pts]
    if steps>1:
        U=combine(*[linspace(a[0],b[0],steps) for a,b in zip(pts,pts[1:])])
    base=[(q[0],q[1]) for q in pts]
    top=[(q[0],q[-1]) for q in pts]
    def at(s,u,t):return self.pos(s*u,mix(plane(base,u),plane(top,u),t),d)
    for s in ((-1,1) if mirror else (1,)):
        self.k.grid(c,U,linspace(0,1,v),lambda u,t:at(s,u,t),self.facing)
 def stripe(self,c,pts,th=.018,d=.022,steps=1,mirror=True):
    curves=[]
    for j,((a,b),(e,f)) in enumerate(zip(pts,pts[1:])):
        for t in linspace(0,1,steps)[:-1]:curves.append((mix(a,e,t),mix(b,f,t)))
    curves.append(pts[-1])
    def stroke(s,i,q):
        ax,ay=curves[max(0,i-1)]
        bx,by=curves[min(len(curves)-1,i+1)]
        rx,ry=by-ay,ax-bx
        dist=max(.001,hypot(rx,ry))
        x,y=curves[i]
        return self.pos(s*clamp(x+q*rx/dist,-1,1),y+q*ry/dist,d)
    for s in ((-1,1) if mirror else (1,)):
        self.k.grid(c,range(len(curves)),[-th*.5,th*.5],lambda i,q:stroke(s,i,q),self.facing)
 def wide(self,c,y0,y1,w,W=None,d=.017,n=0,v=1):
    self.quad(c,0,w,y0,y1,0,w if W is None else W,d,n or self.N(2,5,10),v)
 def ellipse(self,c,x,y,w,h,d=.021,mirror=True,n=12,ring=0):
    for s in ((1,-1) if mirror else (1,)):
        def p(a,b):
            return self.plus(s*(x+cos(a)*(w+b)),y+sin(a)*(h+b),d)
        if ring:self.k.grid(c,linspace(0,tau,n),[-ring,0],p,self.dir)
        else:self.k.face(c,[p(t,0) for t in linspace(0,tau,n)[:-1]],self.dir)
 def led(self,c,x,y,w,h,d=.028,r=.005,mirror=True):
    for s in ((-1,1) if mirror else (1,)):
        self.k.face(c,[self.plus(s*X,Y,d) for X,Y in ((x-w+r,y-h),(x+w-r,y-h),(x+w,y-h+r),(x+w,y+h-r),(x+w-r,y+h),(x-w+r,y+h),(x-w,y+h-r),(x-w,y-h+r))],self.dir)
 def symbol(self,x,y,w,d=.03,h=None):
    if not self.mid:return
    if h is None:h=.716*w
    marks={'altis':'kite','alphard':'crest','ioniq5':'horizon'}
    style=marks.get(self.m.id,getattr(self.m,'badge','kite'))
    if style=='none':return
    if style=='horizon':
       self.quad(obsidian,-w,w,y-h*.67,y+h*.67,d=d,n=3,mirror=False)
       for i in (-3,-1,1,3):self.led(bright,x+w*.212*i,y,.006,.005,d+.005,.001,False)
       return
    if style=='crest':
       def crest(w,h,t,c):
          points=[(-1,.85),(-.781,-.43),(0,-1),(.781,-.43),(1,.85)]
          self.k.face(c,[self.plus(x+a*w,y+b*h,t) for a,b in points],self.dir)
       crest(w*.786,h,d,bright);crest(w*.702,h*.814,d+.003,obsidian)
       self.stripe(bright,[(.00,y-h*.431),(.051,y+h*.092)],.007,d+.009,2)
       return
    if style=='wing':
       self.blade(bright,[(0,y-h*.435,y+.007),(.041,y-h*.348,y+.011),(.112,y+h*.345,y+h*.412)],d,3)
       return
    if style=='slash':
       self.ellipse(bright,x,y,w,h,d,False,16,.005)
       self.k.face(machine,[self.plus(x+a*w,y+b*h,d+.006) for a,b in ((-.47,-.6),(-.069,-.6),(.53,.66),(.18,.69))],self.dir)
       return
    self.ellipse(obsidian,x,y,w,h,d,False,self.N(6,10,20))
    self.ellipse(bright,x,y,w,h,d+.004,False,self.N(6,10,20),.005)
    if self.hi:
       for j in (-1,1):
          pts=[(0,.445),(j*.536,-.152),(j*.296,-.247),(0,.015)]
          self.k.face(bright,[self.plus(x+a*w,y+b*h,d+.007) for a,b in pts],self.dir)
 def plate(self,y,d=.04,width=.433,height=.143):
    s=self.s
    x=width*.5;r=height*.5
    z=self.pos(0,y,d)[2]
    if self.mid:
       self.k.box(bead,(0,y,z-s*.0135),width+.028,height+.028,.027)
       if self.hi:self.k.box(graphite,(0,y,z-s*.036),width+.013,height+.022,.037)
    self.k.face(plate,[(a*x,y+b*r,z+s*.0028) for a,b in [(-s,-1),(s,-1),(s,1),(-s,1)]],
        self.dir,[(u,v+(s>0)) for u,v in [(.016,.053),(.984,.053),(.984,.947),(.016,.947)]])
 def rib(self,c,y,w,d=.027,h=.006,steps=6):
    self.stripe(c,[(0,y),(w,y)],h,d,self.N(2,4,steps))
 def pixels(self,x0,x1,y,rows,count,c=red,d=.029,r=.016):
    for j in range(rows):
       for i in range(count):
          x=mix(x0,x1,(i+.5)/count)
          self.quad(c,x-(x1-x0)/count*.43,x+(x1-x0)/count*.43,y+(j-(rows-1)*.5)*r*2.4-r,y+(j-(rows-1)*.5)*r*2.4+r,d=d)

def corolla(F,B):
 m=F.m;hi=F.hi;mid=F.mid;N=F.N
 mouth(F,[(.214,.71),(.259,.732),(.419,.659),(.513,.475)],'mesh')
 F.wide(piano,.484,.538,.511,.409,.012,N(2,4,9))
 F.wide(black,.535,.552,.411,.367,.013,N(2,5,9))
 F.wide(piano,.657,.712,.621,.74,.015)
 F.stripe(bright,[(0,.638),(.107,.667),(.466,.683),(.775,.702)],.014,.022,N(1,2,4))
 F.blade(piano,[(.393,.596,.611),(.479,.57,.69),(.774,.592,.708),(.946,.665,.727),(.981,.718,.72)],.014,N(1,2,5),N(1,2,3))
 F.stripe(guide,[(.44,.59),(.572,.598),(.729,.613),(.858,.671),(.953,.711)],.015,.027,N(1,2,3))
 F.stripe(bright,[(.434,.575),(.772,.597),(.901,.677)],.009,.023,N(1,2,4))
 F.stripe(piano,[(.657,.547),(.825,.504),(.888,.391),(.904,.274),(.871,.231),(.665,.217)],.025,.016,N(1,2,4))
 if mid:
    F.blade(graphite,[(.481,.623,.641),(.772,.632,.701),(.934,.69,.712)],.017,N(1,2,5))
    F.blade(beam,[(.472,.613,.629),(.616,.626,.641),(.687,.648,.678),(.739,.663,.682)],.018)
    F.blade(lens,[(.654,.638,.661),(.768,.634,.685),(.878,.675,.69)],.025,N(1,2,3))
    F.stripe(amber,[(.878,.682),(.956,.71)],.008,.032,2)
    F.stripe(detail,[(0,.214),(.708,.215),(.732,.259),(.659,.419),(.475,.513)],.01,.021,N(2,3,4))
    F.blade(graphite,[(.723,.234,.244),(.845,.243,.339),(.895,.273,.347)],.022,2)
    F.ellipse(piano,.68,.297,.043,.045,.029,n=12)
    F.ellipse(lens,.68,.297,.031,.029,.032,n=8)
    F.wide(graphite,.18,.204,.633,.706,.01)
    F.quad(piano,0,.079,.557,.706,0,.14,.02,2,4)
    F.symbol(0,.63,.076,.047)
 if hi:
    F.ellipse(piano,.579,.656,.035,.032,.031,n=20)
    F.ellipse(silver,.579,.656,.029,.027,.034,n=16)
    F.ellipse(lens,.579,.656,.024,.022,.036,n=16)
    F.ellipse(beam,.579,.656,.012,.011,.04,n=10)
    F.ellipse(beam,.68,.297,.018,.017,.038,n=8)
    F.stripe(piano,[(0,.716),(.573,.721),(.908,.724),(.979,.726)],.004,.007,6)
    F.stripe(machine,[(.71,.54),(.839,.5),(.905,.356),(.906,.252),(.864,.224),(.688,.208)],.01,.022,4)
 B.blade(piano,[(.307,.795,.805),(.412,.779,.858),(.746,.753,.928),(.927,.758,.941),(.996,.829,.914)],.015,N(1,2,4),N(1,2,3))
 B.blade(redBack,[(.328,.801,.806),(.506,.786,.854),(.779,.766,.914),(.946,.768,.92),(.994,.834,.906)],.021,N(1,2,5),N(1,2,3))
 B.stripe(red,[(.395,.808),(.716,.802),(.92,.812),(.981,.851)],.026,.027,N(1,2,3))
 B.stripe(bright,[(0,.813),(.532,.824),(.79,.865)],.022,.024,N(1,2,4))
 B.wide(graphite,.187,.267,.795,.709,.017)
 if mid:
    B.blade(lens,[(.483,.835,.838),(.751,.838,.894),(.938,.85,.898)],.026,3)
    B.blade(chalk,[(.513,.844,.847),(.73,.846,.873),(.772,.85,.876)],.029)
    B.stripe(amber,[(.805,.861),(.944,.874)],.015,.03,2)
    B.stripe(lacquer,[(.754,.349),(.953,.368)],.031,.017,3)
    B.stripe(bead,[(0,.521),(.563,.522),(.682,.557),(.734,.672),(.736,.761)],.006,.013,4)
    B.symbol(0,.839,.067,.042)
 if hi:
    B.stripe(red,[(.739,.896),(.942,.913),(.988,.882)],.016,.032,5)
    B.stripe(detail,[(0,.286),(.62,.299),(.876,.352)],.009,.019,6)
    for x in (.297,.673):B.ellipse(graphite,x,.442,.012,.012,.013,n=10,ring=.0035)
    for j in range(7):B.led(bright,.269+j*.019,.721,.0064,.009,.027,.001,False)

def pixels(F,B):
 m=F.m;hi=F.hi;mid=F.mid;N=F.N
 # Full-width black optic bar with four independent pixel boxes.
 F.blade(piano,[(0,.697,.799),(.488,.705,.806),(.871,.713,.815),(.986,.743,.838)],.014,N(1,3,6),N(1,2,4))
 F.blade(machine,[(0,.63,.682),(.44,.641,.686),(.727,.651,.702),(.925,.704,.724)],.01,N(1,2,5))
 F.stripe(lens,[(0,.696),(.678,.703),(.912,.716)],.013,.019,N(1,2,5))
 F.blade(graphite,[(0,.231,.342),(.657,.221,.335),(.917,.232,.409),(.987,.29,.459)],.012,N(1,3,4),2)
 F.stripe(black,[(0,.311),(.496,.312),(.631,.387),(.967,.386)],.03,.021,N(1,3,6))
 F.blade(silver,[(0,.341,.42),(.625,.372,.421),(.721,.419,.43)],.021,N(1,3,4))
 F.blade(black,[(0,.348,.394),(.55,.362,.417),(.637,.402,.415)],.026,N(1,2,4))
 if mid:
    F.symbol(0,.827,.055,.022,.021)
    F.stripe(graphite,[(0,.661),(.01,.686)],.012,.022)
    for y in linspace(.479,.571,N(1,2,5)):F.rib(machine,y,.449,.011,.0053,6)
    F.stripe(silver,[(.687,.379),(.83,.375),(.927,.383),(.987,.451)],.011,.027,4)
    F.stripe(amber,[(.886,.716),(.958,.747)],.009,.026,3)
 for x in (.591,.786):
    if mid:
       F.quad(lens,x-.087,x+.087,.731,.805,d=.02,n=N(1,2,4))
       F.quad(guide,x-.086,x+.085,.733,.746,d=.025,n=N(1,2,4))
       for q in (x-.085,x+.071):F.quad(guide,q,q+.014,.739,.801,d=.024,n=1)
       F.quad(piano,x-.066,x+.061,.751,.803,d=.024,n=3)
    else:F.quad(beam,x-.073,x+.073,.728,.765,d=.027)
    if hi:
       for j in range(2):
          a=x-.057+j*.065
          F.quad(lens,a,a+.046,.762,.795,d=.027,n=3)
          F.quad(beam,a+.01,a+.036,.768,.786,d=.031,n=2)
 B.wide(piano,.838,1.041,.938,.959,.014,N(2,5,12),N(1,2,4))
 B.wide(obsidian,1.038,1.06,.957,.965,.013)
 B.stripe(detail,[(0,.781),(.618,.782),(.949,.826)],.008,.016,N(1,2,4))
 B.wide(graphite,.232,.431,.974,.939,.015,N(2,6,11),N(1,2,4))
 B.stripe(silver,[(0,.399),(.528,.401),(.613,.34),(.739,.314),(.978,.34)],.053,.027,N(1,3,4))
 B.stripe(black,[(0,.369),(.568,.37),(.677,.29),(.961,.282)],.033,.036,N(1,3,5))
 B.stripe(lacquer,[(.657,.513),(.888,.521),(.962,.549)],.036,.018,N(1,2,4))
 for x in (.526,.752):
    B.quad(redBack,x,x+.18,.926,.983,d=.024,n=N(1,2,5))
    if hi:
       for y in (.936,.969):
          B.pixels(x,x+.18,y,1,7,d=.028,r=.007)
       B.quad(red,x,x+.02,.94,.969,d=.027,n=1)
    else:
       for y in (.939,.968):
          B.quad(red,x,x+.18,y-.006,y+.006,d=.027,n=N(1,2,4))
 if mid:
    B.stripe(amber,[(.819,.887),(.944,.892)],.013,.025,3)
    for y in linspace(.473,.509,N(1,2,4)):B.stripe(detail,[(.612,y),(.921,y)],.005,.024,3)
    B.stripe(piano,[(0,.615),(.564,.616),(.646,.637),(.656,.828)],.006,.017,4)
    if hi:
       for i in range(7):B.led(silver,-.198+.058*i,.952,.008,.018,.025,.003,False)
       B.ellipse(detail,.668,.628,.013,.012,.017,n=8,ring=.004)


def vip(F,B):
 m=F.m;hi=F.hi;mid=F.mid;N=F.N
 # Swept intake. Each alternating row tilts into its own dark reveal.
 F.wide(obsidian,.275,1.064,.433,.835,.013,N(3,6,11),N(3,5,11))
 F.stripe(bright,[(.386,.263),(.459,.291),(.653,.709),(.79,.935),(.843,1.059)],.024,.021,N(1,3,5))
 if mid:
    for i in range(7):
       y=.303+i*.107
       w=.412+.0497*i
       v=w+.048
       F.wide(void,y,y+.017,w,w+.008,.022,N(1,3,6))
       if hi:
          count=6
          for j in range(count):
             a=j/count;b=(j+1)/count
             x0=w*a+.009;x1=w*b;z0=v*a+.005;z1=v*b-.005
             F.quad(obsidian,x0,x1,y+.022,y+.078,z0,z1,.025,2,2)
             F.quad(detail,x0,x1,y+.018,y+.035,z0,z1,.030,2)
             F.quad(silver,z0+.002,z1-.006,y+.072,y+.086,z0+.006,z1-.013,.031,2)
       else:F.rib(silver,y+.076,w,.025,.009,5)
 F.blade(piano,[(.389,1.063,1.064),(.558,.877,1.071),(.771,.892,1.073),(.948,.914,1.08),(.994,.962,1.074)],.022,N(1,2,5),N(1,2,3))
 F.stripe(guide,[(.571,.911),(.716,.945),(.963,.965)],.021,.036,N(1,2,4))
 F.stripe(guide,[(.556,.887),(.723,.921),(.916,.939)],.017,.037,N(1,2,4))
 if mid:
    F.blade(lens,[(.504,1.022,1.031),(.578,.981,1.058),(.946,.991,1.068)],.031,3)
    for j in range(4):
       a=.602+.083*j
       F.quad(beam if j%2 else machine,a,a+.061,.991,1.048,a+.011,a+.078,.035,N(1,1,3))
    F.stripe(amber,[(.83,.973),(.991,.995)],.012,.042,4)
    F.blade(piano,[(0,.862,1.068),(.151,.886,1.066),(.193,1.041,1.07)],.039,3)
    F.symbol(0,.963,.106,.056)
 F.blade(piano,[(.767,.705,.709),(.808,.442,.656),(.901,.33,.568),(.938,.287,.495)],.018,N(1,2,3),N(1,2,3))
 F.stripe(bright,[(.744,.73),(.865,.643),(.944,.56),(.954,.318)],.036,.03,N(1,3,5))
 if mid:
    F.ellipse(lens,.712,.501,.033,.037,.034,n=8)
    F.ellipse(beam,.712,.501,.017,.021,.036,n=8)
    F.stripe(bright,[(0,.254),(.583,.248),(.92,.229)],.014,.013,4)
 B.blade(piano,[(0,.733,1.16),(.273,.722,1.163),(.478,.882,1.17),(.87,.921,1.167),(.993,.987,1.143)],.015,N(1,3,7),N(1,2,4))
 B.stripe(bright,[(0,1.084),(.393,1.099),(.692,1.147),(.916,1.164),(.995,1.148)],.017,.023,N(1,2,4))
 B.blade(redBack,[(.32,.953,.957),(.469,.967,1.098),(.771,.994,1.124),(.928,1.022,1.128),(.998,1.097,1.114)],.027,N(1,2,4),N(1,2,4))
 B.stripe(red,[(.407,.984),(.638,1.043),(.967,1.067)],.025,.032,N(1,2,3))
 B.stripe(lacquer,[(.876,.35),(.902,.452),(.9,.517)],.033,.022,N(1,2,3))
 if mid:
    B.stripe(chalk,[(.392,.913),(.526,.94),(.858,.972)],.024,.031,3)
    B.stripe(amber,[(.813,1.033),(.932,1.062)],.009,.033,3)
    B.symbol(0,1.079,.07,.038)
    B.stripe(black,[(0,.532),(.665,.53),(.769,.564),(.82,.622),(.85,.95)],.008,.013,5)
    B.wide(detail,.226,.254,.856,.841,.011)
 if hi:
    for i in range(3):
       for j in range(6):
          x=.405+j*.074+i*.033
          y=.977+.044*i+.044*(x-.381)
          B.quad(red,x,x+.061,y,y+.022,x+.016,x+.078,.035,2)
    for i in range(8):B.led(bright,-.255+.071*i,.994,.011,.014,.036,.002,False)
    B.stripe(detail,[(0,.641),(.76,.638),(.982,.643)],.006,.01,6)
    B.ellipse(detail,.62,.48,.013,.013,.012,n=10,ring=.003)

def fascia(h):
 m=h.m
 F=End(h,-1);B=End(h,1)
 h.k.use('Optic housings / heat exchangers / bumpers')
 vehicle={'altis':corolla,'ioniq5':pixels,'alphard':vip,'prius':hybrid,'e6':hybrid,'ioniq':hybrid,'noah':hybrid}
 vehicle.update(dict.fromkeys('camry civic mazda3 bmw3 e200 model3 seal es'.split(),saloon))
 vehicle.update(dict.fromkeys('fit golf swift mini dolphin sienta serena'.split(),compact))
 vehicle.update(dict.fromkeys('vezel rav4 kona atto3 modely levorg cx5 evoque'.split(),utility))
 vehicle.update(dict.fromkeys('carrera amggt huracan gr86 gtr'.split(),sport))
 vehicle[m.id](F,B)
 if h.mid:
    points=[v for v in h.k.v if v[6]==clear and v[0]>0 and v[2]>m.z0*10000]
    if points:
       x,y,z=[sum(q[j] for q in points)*.0001/len(points) for j in range(3)]
    else:
       h.k.use('Reversing light and bevel')
       y=min(B.top-.073,m.face[3]-.066)
       x=m.face[2]*(.866 if m.estate else .817)
       z=B.plus(x,y,.042)[2]
       B.ellipse(obsidian,x,y,.072,.019,.037,n=B.N(4,8,14))
       B.ellipse(clear,x,y,.062,.013,.044,n=B.N(4,8,16))
    m.spec['reverse']=[x,y,z-m.z0]
 h.k.use('Plate recesses')
 F.plate(m.face[4],.048)
 B.plate(m.face[5],.047)

