"""Roof-to-tail details, extraction ducts, deeply cut front treatments."""
from detail import *
from saloonfaces import bladeMark
from smallfaces import optic

def arch(h,side,c,rows,d=.009):
    k=h.k
    path=[x for x,y,b in rows]
    lo=[(x,y) for x,y,b in rows];high=[(x,b) for x,y,b in rows]
    def panel(z,r):
       y=mix(plane(lo,z),plane(high,z),r)
       return (side*(h.side(z,y)+d),y,z)
    if h.hi:
       path=combine(path,linspace(path[0],path[-1],max(6,ceil((path[-1]-path[0])/.027))))
    else:
       path=combine(path,linspace(path[0],path[-1],5))
    bulge=max(u-y for z,y,u in rows)
    k.grid(c,path,linspace(0,1,max(3,ceil(bulge/(.051 if h.hi else .117)))),panel,(side,0,0))
def frontDuct(h,s,x0,z0,w,d):
    k=h.k
    def p(z,v):
       a=lin(0,1,z)
       return add(h.hood(z0+a*d,s*(x0+v*w*(.242+a*.729)+.03*a)),(0,.007+.018*(1-z),0))
    k.grid(piano,linspace(0,1,h.N(1,3,7)),[-1,0,1],p,UP)
    if h.hi:
       for r in (-1,1):
          k.grid(detail,linspace(0,1,7),[r*.87,r*1.09],lambda z,v:add(p(z,v),(0,.003,0)),UP)
       k.grid(silver,[.95,1.01],[-1,1],p,UP)
def engine(h):
    k=h.k;m=h.m
    if not h.mid:return
    k.use('Louvers / intakes / splitters')
    for s in (-1,1):
       if m.id=='carrera':
          # Eleven vertical fins on the short rear deck, with an inset
          # high mount stop and a gloss-black transom below.
          for i in range(11):
             a=.049+i*.042
             def flap(z,u):return add(h.hood(z,s*u),(0,.016+.002*sin(u*32),.003))
             k.grid(piano,linspace(3.519,3.989,h.N(1,3,8)),[a,a+.036],flap,UP)
             if h.hi:
                k.grid(detail,linspace(3.519,3.989,8),[a,a+.007],lambda z,u:add(flap(z,u),(0,.005,0)),UP)
          k.grid(red,linspace(3.607,3.969,6),[s*.012,s*.027],lambda z,u:add(h.hood(z,u),(0,.019,0)),UP)
       elif m.id=='amggt':
          arch(h,s,piano,[(1.44,.57,.604),(1.535,.471,.668),(1.86,.546,.685),(1.888,.67,.677)])
          for j in range(2):
             dy=j*.067
             arch(h,s,machine,[(1.464,.575+dy,.581+dy),(1.674,.526+dy,.55+dy),(1.849,.543+dy,.549+dy)],.017)
          frontDuct(h,s,.398,1.052,.076,.394)
          if h.hi:
             for i in range(4):
                z=1.118+i*.084
                k.grid(graphite,[z,z+.018],[.375,.472],lambda z,u:add(h.hood(z,s*u),(0,.022,0)),UP)
       elif m.id=='huracan':
          # Contrasting wedge ahead of rear wheel, high and low feeds.
          arch(h,s,piano,[(2.776,.151,.167),(2.909,.176,.231),(3.19,.171,.528),(3.263,.2,.691)])
          arch(h,s,detail,[(2.887,.18,.184),(3.112,.222,.296),(3.182,.253,.379)],.016)
          arch(h,s,black,[(2.891,.79,.792),(3.103,.724,.832),(3.268,.687,.877),(3.344,.753,.854)])
          for j in range(5):
             z=2.787+.176*j
             def lid(u,v):return add(h.hood(z+.127*v,s*(u-.169*v*u)),(0,.008+.04*v,.052*u))
             k.grid(piano,linspace(0,.753,h.N(1,3,7)),[0,.82,1],lid,UP)
             k.grid(silver,linspace(0,.739,h.N(1,3,7)),[.957,1],lambda u,v:add(lid(u,v),(0,.003,0)),UP)
       elif m.id=='gr86':
          arch(h,s,black,[(1.184,.569,.58),(1.216,.421,.691),(1.312,.46,.697),(1.358,.642,.693)])
          arch(h,s,graphite,[(1.208,.49,.523),(1.278,.513,.538),(1.302,.534,.54)],.012)
       elif m.id=='gtr':
          frontDuct(h,s,.487,1.061,.116,.31)
          arch(h,s,piano,[(1.324,.354,.511),(1.438,.375,.791),(1.586,.711,.761)])
          arch(h,s,bright,[(1.394,.407,.42),(1.443,.477,.565),(1.506,.64,.695),(1.576,.704,.726)],.016)
          def support(v,u):
             return (s*(.519+v*.063),1.057+.159*v,4.178+.087*v+.118*u)
          k.grid(sill,[0,.8,1],[0,1],support,(s,0,0))
          k.grid(paint,[0,.8,1],[0,1],lambda v,u:add(support(v,u),(-.033*s,0,0)),(-s,0,0))
    if m.id=='gtr':
       def foil(u,v):
          return (u*.804,1.184+.041*abs(u)**3+.019*sin(v*pi)+.022*v,4.171+.214*v-.096*u*u)
       k.grid(paint,linspace(-1,1,14),[0,.376,.761,1],foil,UP)
       k.grid(sill,linspace(-1,1,14),[0,1],lambda u,v:add(foil(u,v),(0,-.026,0)),DOWN)
       for t in [0,1]:
          k.grid(graphite if t else paint,linspace(-1,1,14),[0,1],lambda u,v:add(foil(u,t),(0,-.026*v,0)),BACK if t else FRONT)
       k.grid(red,linspace(-.296,.296,5),[0,1],lambda u,v:add(foil(u,1),(0,-.016*v-.005,.004)),BACK)
def extractor(B,y,w=.981):
    lips(B,y,w,.143)
    if B.mid:
       for i in range(4):
          x=.117*i+.055
          p=B.plus(x,y+.057,.011)
          for s in (-1,1):
             k=B.k
             k.box(detail,(x*s,p[1]-.019,p[2]-.063),.017,.074,.191)
def roundExhaust(B,x,y,r):
    if not B.mid:return
    for side in (-1,1):
       c=B.plus(side*x,y,0)
       def p(t,s):
          r0,d=[(.56,-.039),(.803,.05),(.88,.058),(1,.047),(.989,-.033)][s]
          return add(c,(r*r0*cos(t),r*r0*sin(t),d+side*.21*r*r0*cos(t)))
       ts=linspace(0,tau,B.N(6,10,20))
       B.k.grid(lambda t,s:void if s<1 else machine if s<3 else graphite,ts,range(5),p)
       B.k.face(void,[p(a,0) for a in ts[:-1]],BACK)
def carreraLamp(F,s):
    # Round, inclined headlamps rise above each side of the nose. The
    # lens follows the fender crown and carries four projection modules.
    h=F.h;k=F.k
    def project(u,v,e):
       arc=.023*max(0,1-u*u-v*v)+e
       return (s*(.608+.123*u+.003*v),.709+.107*v-.011*u+arc*.488,.193+.096*v+.047*u-arc*.888)
    def pt(a,r):return project(r*cos(a),r*sin(a),0)
    ts=linspace(0,tau,F.N(10,18,32))
    layers=[0,.569,.782,.861,.921,.975,1] if F.mid else [0,.794,1]
    def color(a,r):
       if r<.74:return lens
       return silver if r<.8 else guide if r<.884 else piano if r<.974 else machine
    k.grid(color,ts,layers,pt,(.306*s,.7,-.65))
    if F.mid:
       def shroud(a,t):
          u,v=cos(a),sin(a)
          edge=project(u,v,0)
          lip=project(u*1.101,v*1.107,-.026)
          foot=h.front(s*(.737+.178*u),.653+.1*v,-.013)
          back=add(h.hood(.573+.302*v,s*(.759+.2*u)),(0,-.016,0))
          target=interp(foot,back,step(-.761,-.038,v))
          return tuple(cubic(a0,b,b+.627*(c-b),c,t) for a0,b,c in zip(edge,lip,target))
       k.grid(lambda a,t:bead if t<.109 else paint,ts,[0,.056,.151,.304,.654,1],shroud,lambda pt:sub(pt,(s*.61,.695,.288)))
       for u,v in ((-.327,.286),(.327,.286),(-.296,-.267),(.296,-.267)):
          def piece(a,r):return project(u+.195*r*cos(a),v+.23*r*sin(a),.009)
          k.grid(lambda t,r:beam if r<.58 else machine,linspace(0,tau,F.N(4,7,12)),[0,.568,1],piece,(.279*s,.62,-.78))
    p=project(0,0,.016)
    if s>0:F.m.spec.update(headX=p[0],headY=p[1],headZ=p[2]-F.m.z0)
def sport(F,B):
    m=F.m;ID=m.id;N=F.N
    engine(F.h)
    if ID=='carrera':
       k=F.k;h=F.h
       mouth(F,[(.201,.964),(.326,.89),(.429,.624)],'plain')
       bars(F,(.238,.888,.368,.69),4,detail,.021)
       fillet(F,guide,[(.607,.388),(.883,.396),(.97,.423)],.016)
       fillet(F,amber,[(.843,.411),(.98,.436)],.009,.034)
       F.quad(black,.511,.561,.185,.427,.559,.621,.037,2,3)
       lips(F,.137,.965,.061)
       for s in (-1,1):carreraLamp(F,s)
       bladeMark(F,'shape',.59,.026)
       B.wide(piano,.712,.842,.985,.982,.015,N(3,8,16),N(1,3,6))
       fillet(B,red,[(0,.809),(.781,.805),(.951,.813),(.996,.841)],.027,.024)
       fillet(B,redBack,[(.587,.773),(.887,.762),(.987,.785)],.016,.026)
       if B.mid:fillet(B,clear,[(.671,.746),(.954,.749)],.012,.031)
       nameBadge(B,.762,7)
       lips(B,.146,.968,.207)
       returnLamp(B,.807,.339);roundExhaust(B,.629,.253,.082)
    elif ID=='amggt':
       bands=[(.315,.396),(.359,.524),(.466,.582),(.617,.531),(.659,.443)]
       mouth(F,bands,'plain',True)
       fillet(F,bright,[(0,.663),(.442,.664)],.016)
       if F.mid:
          for j in range(8):
             u=.029+j*.067
             F.quad(machine,u,u+.019,.336+max(0,u-.37)*.32,.657-max(0,u-.416)*.316,u-.016,u+.003,.029,1,9 if F.hi else 5)
             if F.hi:F.quad(bright,u+.01,u+.016,.336+max(0,u-.37)*.32,.657-max(0,u-.416)*.316,u-.006,u,.031,1,9)
       slit(F,piano,[(.571,.615,.622),(.663,.556,.657),(.811,.552,.692),(.941,.63,.712),(.988,.698,.704)])
       fillet(F,guide,[(.626,.641),(.812,.678),(.941,.717),(.968,.685)],.019)
       pupil(F,.767,.616,1,.043)
       fillet(F,amber,[(.804,.582),(.927,.634)],.013,.032)
       emblem(F,'kite',.534,.086,.051,.086)
       slit(F,void,[(.56,.212,.232),(.713,.193,.405),(.917,.226,.466),(.98,.266,.439)])
       fillet(F,silver,[(.627,.222),(.79,.308),(.944,.322)],.022)
       lips(F,.131,.968,.063)
       slit(B,lacquer,[(.417,.765,.766),(.594,.732,.819),(.837,.744,.829),(.987,.762,.804)])
       fillet(B,red,[(.487,.798),(.818,.807),(.933,.81),(.961,.776),(.717,.758),(.537,.759)],.017,.033)
       if B.mid:
          B.pixels(.539,.928,.781,1,18,d=.033,r=.008)
          fillet(B,clear,[(.644,.747),(.927,.758)],.009,.032)
       trunk(B,.688,.524,.779,.023);emblem(B,'kite',.759,.059,.032,.059)
       extractor(B,.133);returnLamp(B,.801,.373)
       pipeback(B,.654,.238,.119,.041)

    elif ID=='huracan':
       # Deep Y-shaped aero channels, lower lip and high air-box outlets.
       mouth(F,[(.15,.496),(.211,.452),(.348,.268)],'mesh')
       slit(F,void,[(.316,.349,.352),(.578,.176,.376),(.922,.176,.439),(.984,.197,.351)])
       fillet(F,graphite,[(.303,.356),(.643,.361),(.805,.151)],.031,.024)
       fillet(F,paint,[(.416,.221),(.476,.248),(.734,.286),(.921,.427)],.035,.03)
       lips(F,.116,.982,.035)
       slit(F,piano,[(.448,.483,.485),(.728,.442,.578),(.932,.501,.596),(.988,.567,.578)])
       fillet(F,guide,[(.537,.485),(.735,.534),(.938,.583)],.013,.031)
       fillet(F,guide,[(.732,.53),(.837,.474)],.018,.031)
       if F.mid:matrix(F,.739,.541,3,.062)
       fillet(F,amber,[(.872,.497),(.972,.541)],.011,.027)
       bladeMark(F,'shape',.493,.026)
       B.wide(void,.457,.821,.967,.949,.014,N(2,6,16),N(1,3,6))
       slit(B,lacquer,[(.326,.782,.794),(.583,.702,.803),(.935,.727,.827),(.989,.768,.797)],.024)
       fillet(B,red,[(.336,.785),(.611,.77),(.752,.726),(.959,.791)],.021,.031)
       fillet(B,red,[(.741,.732),(.659,.803)],.019,.032)
       if B.hi:
          for i in range(4):
             bars(B,(.485+i*.056,.869,.51+i*.057,.862),2,detail,.009)
       fillet(B,paint,[(0,.414),(.337,.429),(.779,.316),(.953,.446)],.044,.022)
       nameBadge(B,.757,8);roundExhaust(B,.483,.611,.085)
       extractor(B,.123);returnLamp(B,.828,.334)
    elif ID=='gr86':
       mouth(F,[(.188,.546),(.293,.653),(.463,.546),(.509,.376)],'mesh')
       slit(F,piano,[(.445,.569,.637),(.527,.514,.658),(.756,.551,.703),(.89,.619,.724),(.964,.699,.71)])
       fillet(F,guide,[(.504,.634),(.576,.558),(.796,.578),(.947,.697)],.017)
       fillet(F,amber,[(.838,.625),(.962,.69)],.015,.033)
       pupil(F,.743,.64,1,.044)
       slit(F,piano,[(.67,.205,.254),(.772,.206,.421),(.892,.249,.445),(.94,.388,.414)])
       fillet(F,detail,[(.718,.264),(.838,.321),(.906,.395)],.022,.026)
       lips(F,.143,.918,.044);emblem(F,'kite',.634,.059)
       slit(B,piano,[(0,.766,.839),(.521,.759,.842),(.771,.711,.91),(.959,.739,.915),(.984,.844,.9)])
       slit(B,lacquer,[(.442,.81,.824),(.654,.749,.851),(.849,.732,.899),(.989,.834,.889)],.023)
       fillet(B,red,[(.517,.821),(.713,.838),(.84,.888),(.93,.872),(.937,.798),(.759,.771)],.028,.034)
       if B.mid:fillet(B,clear,[(.624,.795),(.883,.816)],.018,.036)
       emblem(B,'kite',.807,.059);trunk(B,.419,.63,.817,.087)
       extractor(B,.146);roundExhaust(B,.582,.241,.071)
       fillet(B,redBack,[(0,.274),(.136,.277)],.028,.027)
    elif ID=='gtr':
       mouth(F,[(.246,.51),(.392,.497),(.551,.423),(.712,.444)],'mesh')
       fillet(F,machine,[(0,.495),(.276,.496),(.464,.724)],.033,.032)
       F.wide(black,.393,.491,.497,.479,.024)
       slit(F,piano,[(.544,.617,.627),(.627,.535,.649),(.822,.582,.749),(.956,.701,.775),(.99,.749,.755)])
       pupil(F,.746,.649,2,.035,.089)
       fillet(F,guide,[(.604,.589),(.741,.61),(.933,.724),(.975,.769)],.021)
       fillet(F,amber,[(.823,.651),(.933,.721)],.013,.031)
       slit(F,void,[(.549,.2,.217),(.718,.248,.392),(.952,.273,.448)])
       fillet(F,guide,[(.66,.372),(.769,.403),(.933,.426)],.016,.033)
       emblem(F,'crest',.629,.072,.041,.064);lips(F,.15,.981,.061)
       optic(B,.458,.851,.09,.09,[(.422,lens),(.582,red),(.716,lacquer),(.851,red),(1,piano)] if F.mid else [(.837,red),(1,piano)])
       optic(B,.694,.839,.118,.117,[(.377,piano),(.614,lacquer),(.795,red),(.894,redBack),(1,piano)] if F.mid else [(.812,red),(1,piano)])
       if B.mid:
          optic(B,.458,.851,.035,.036,[(.821,clear),(1,bead)],mod=.011)
          optic(B,.694,.839,.047,.045,[(.538,clear),(1,piano)],mod=.014)
       emblem(B,'kite',.852,.061,.033,.061)
       extractor(B,.147);roundExhaust(B,.568,.284,.069);roundExhaust(B,.736,.281,.069)
       trunk(B,.703,.491,.859,.022)
       returnLamp(B,.816,.492)

