"""Continental hatchbacks, kei-inspired compacts, sliding-door MPVs."""
from detail import *

def optic(E,x,y,w,h,layers,e=.98,tilt=0,mod=0):
    """A domed light pod whose outer edge stays on the local bumper surface.
    Each layer is a radius fraction and a material looking through the lens."""
    ts=linspace(0,tau,E.N(8,16,32))
    for s in (-1,1):
       def p(angle,r):
          a=cos(angle);b=sin(angle)
          u=sign(a)*abs(a)**e*r;v=sign(b)*abs(b)**e*r
          return E.plus(s*(x+w*(u+tilt*v)),y+h*v,.018+mod+.019*(1-r*r))
       prior=0
       for radius,c in layers:
          E.k.grid(c,ts,[prior,radius],p,E.facing)
          prior=radius
def upright(B,u,lo,hi,w,c,tilt=0):
    slit(B,c,[(u-w,lo+.06,hi-.042),(u-w*.62,lo+.012,hi-.019),(u+w*.458,lo,hi),(u+w,lo+.073,hi-.012)],.018)
    fillet(B,red,[(u+w*.336,lo+.047),(u-w*.67,lo+.071),(u-w*.651,hi-.063),(u+tilt,hi-.031)],.024,.031)
    if B.mid:
       fillet(B,clear,[(u-w*.377,lo+.111),(u+w*.654,lo+.089)],.028,.032)
       fillet(B,amber,[(u-w*.368,lo+.151),(u+w*.732,lo+.129)],.021,.036)
def uprightRail(B,u,top,width,lamp=.018):
    # The upper part follows the quarter light, not an infinitely extruded
    # rear bumper. This allows the liftgate glass to taper in plan.
    m=B.m;h=B.h
    for side in (-1,1):
       def at(v,r):
          z=mix(m.d,m.v,v*top)
          a=h.tail(side*(u+r*width),B.top,.019)
          b=h.hood(z,side*(u+r*width))
          w=step(0,.272,v)
          return (mix(a[0],b[0],w),mix(a[1]-.003,b[1]+.005,w),mix(a[2],b[2]+.024,w)+lamp*(1-r*r))
       sweep=linspace(0,1,B.N(2,5,11))
       across=[-1,-.751,-.419,.419,.751,1]
       B.k.grid(lambda v,r:piano if abs(r)>.8 else red if abs(r)>.414 else lacquer,sweep,across,at,B.dir)
       if B.mid:
          for edge in (-1,1):
             B.k.grid(piano,sweep,[0,1],lambda v,r:add(at(v,edge),(-side*.006*r,-.012*r,-.056*r)),(side*edge,0,0))
          B.k.grid(graphite,across,[0,1],lambda v,r:add(at(1,v),(-side*.006*r,-.012*r,-.056*r)),UP)
def compact(F,B):
 m=F.m;ID=m.id;N=F.N
 if ID=='fit':
    # Split A pillar and broad upright eye, little upper intake.
    mouth(F,[(.241,.569),(.332,.542),(.45,.387)],'ribs')
    slit(F,piano,[(0,.583,.621),(.381,.607,.639),(.553,.613,.659)])
    slit(F,piano,[(.477,.642,.706),(.546,.579,.76),(.746,.594,.779),(.918,.676,.787),(.972,.762,.767)])
    pupil(F,.757,.711,1,.044)
    fillet(F,guide,[(.522,.71),(.554,.637),(.627,.614),(.749,.62),(.889,.689),(.932,.749)],.019,.032)
    fillet(F,amber,[(.794,.666),(.907,.715)],.011,.034)
    emblem(F,'crest',.668,.061)
    outlet(F,.786,.332,.119,.143,True);extra(F,.809,.329,.039)
    slit(B,redBack,[(.436,.809,.811),(.529,.823,.897),(.803,.766,.938),(.943,.782,.963),(.993,.837,.913)])
    fillet(B,red,[(.516,.842),(.781,.812),(.93,.824),(.959,.917),(.827,.922)],.026)
    if B.mid:fillet(B,clear,[(.591,.877),(.794,.858),(.916,.881)],.028,.037)
    emblem(B,'crest',.873,.056)
    trunk(B,.453,.693,.837,.074);lips(B,.179,.959,.083)
    fillet(B,lacquer,[(.857,.375),(.903,.371),(.926,.478)],.026,.022)
 elif ID=='golf':
    slit(F,piano,[(0,.619,.671),(.394,.622,.677),(.442,.589,.674),(.633,.561,.694),(.77,.562,.727),(.979,.676,.736)])
    fillet(F,bright,[(0,.683),(.48,.688),(.856,.733),(.973,.736)],.01)
    fillet(F,guide,[(0,.642),(.439,.646),(.515,.583),(.666,.591),(.913,.685)],.015)
    matrix(F,.577,.618,4,.063);emblem(F,'kite',.671,.074,.043,.068)
    mouth(F,[(.199,.961),(.244,.924),(.423,.763),(.501,.608)],'plain')
    for i in range(N(1,2,3)):
       y=.247+.07*i
       fillet(F,paint,[(0,y),(.612-i*.02,y),(.787-i*.023,y+.002),(.938-i*.056,y+.035)],.034,.025)
    fillet(F,piano,[(.717,.446),(.809,.453),(.916,.5)],.023,.021)
    extra(F,.812,.415,.026);fillet(F,amber,[(.833,.626),(.958,.677)],.013,.031)
    slit(B,lacquer,[(.373,.857,.876),(.46,.849,.931),(.751,.806,.964),(.925,.781,.991),(.99,.844,.961)])
    fillet(B,red,[(.431,.893),(.696,.929),(.913,.947),(.962,.917)],.019,.028)
    fillet(B,red,[(.644,.864),(.807,.854),(.912,.874)],.017,.031)
    if B.mid:fillet(B,clear,[(.54,.892),(.887,.907)],.014,.032)
    emblem(B,'kite',.866,.056,.036,.055);nameBadge(B,.755,4)
    trunk(B,.571,.605,.817,.119)
    lips(B,.183,.938,.097);fillet(B,bright,[(0,.262),(.662,.27),(.873,.301)],.014,.023)
    pipeback(B,.572,.242,.092,.036);returnLamp(B,.805,.467)
 elif ID=='swift':
    mouth(F,[(.274,.339),(.342,.445),(.529,.533),(.606,.39),(.62,.273)],'mesh',True)
    emblem(F,'slash',.552,.062,.046,.05)
    slit(F,piano,[(.522,.62,.625),(.626,.556,.644),(.839,.554,.734),(.936,.657,.749),(.984,.734,.739)])
    fillet(F,guide,[(.58,.613),(.696,.583),(.821,.592),(.902,.648),(.966,.733)],.018)
    pupil(F,.791,.656,1,.042);fillet(F,amber,[(.876,.692),(.958,.738)],.014,.039)
    outlet(F,.749,.334,.165,.163);extra(F,.787,.341,.041)
    lips(F,.169,.867,.04)
    upright(B,.844,.659,.989,.144,lacquer,.021)
    fillet(B,red,[(.895,.95),(.941,.908),(.934,.765)],.033,.029)
    emblem(B,'slash',.889,.05);trunk(B,.586,.614,.911,.075)
    lips(B,.15,.917,.169);returnLamp(B,.812,.299)
 elif ID=='mini':
    mouth(F,[(.292,.452),(.33,.549),(.525,.519),(.596,.45),(.627,.298)],'ribs',True)
    fillet(F,bright,[(0,.63),(.302,.629),(.465,.601)],.023)
    optic(F,.599,.69,.129,.127,[(.708,lens),(.837,guide),(.921,black),(1,bright)] if F.mid else [(.79,beam),(1,piano)],.971,.089)
    if F.mid:
       optic(F,.591,.688,.056,.052,[(.387,beam),(.736,lens),(1,machine)],mod=.018)
       fillet(F,amber,[(.656,.641),(.801,.639)],.016,.046)
    extra(F,.809,.395,.058);lips(F,.157,.896,.123)
    slit(F,void,[(0,.217,.281),(.42,.224,.269),(.506,.23,.24)],.023)
    emblem(F,'wing',.744,.063,.036,.061)
    optic(B,.608,.737,.098,.14,[(.766,lacquer),(.854,red),(.943,obsidian),(1,bright)] if F.mid else [(.87,red),(1,bead)],.53)
    if F.mid:
       for u in (-1,1):
          path=[(.729,.737),(.73+.086,.737+.077*u)]
          fillet(B,red,path,.015,.041)
       B.led(amber,.597,.737,.065,.014,.042)
       fillet(B,red,[(.71,.636),(.71,.837)],.019,.042)
    fillet(B,bright,[(0,.657),(.252,.657),(.313,.621)],.037,.025)
    emblem(B,'wing',.771,.041,.023,.049);trunk(B,.379,.49,.808,.091)
    lips(B,.169,.977,.116);returnLamp(B,.738,.323)
    if B.mid:
       for x in (.039,):
          B.ellipse(bright,x,.203,.038,.038,.029,n=18)
          B.ellipse(void,x,.203,.031,.031,.036,n=16)
 elif ID=='dolphin':
    slit(F,piano,[(0,.585,.75),(.483,.594,.756),(.787,.604,.776),(.986,.693,.781)])
    fillet(F,guide,[(0,.661),(.361,.661),(.479,.697),(.813,.722),(.962,.761)],.014)
    fillet(F,guide,[(.429,.697),(.566,.64),(.837,.653)],.017)
    matrix(F,.583,.659,4,.071)
    fillet(F,amber,[(.823,.679),(.963,.719)],.014,.033)
    emblem(F,'horizon',.666,.083,.042,.038)
    mouth(F,[(.239,.753),(.332,.679),(.418,.444)],'diamond')
    lips(F,.193,.919,.054)
    slit(F,piano,[(.636,.266,.282),(.8,.292,.518),(.902,.361,.555),(.982,.459,.501)])
    fillet(F,silver,[(.691,.307),(.828,.418),(.935,.556)],.025,.03)
    slit(B,piano,[(0,.858,1.009),(.447,.864,1.018),(.789,.864,1.037),(.985,.901,1.056)])
    fillet(B,red,[(0,.973),(.591,.967),(.883,.999),(.982,1.041)],.019)
    for k in range(3):
       curve=[(.302+.572*t,.918+.027*sin(t*5.864+k*1.082)+.024*t) for t in linspace(0,1,N(3,8,17))]
       B.stripe(red if k%2 else redBack,curve,.011,.031,1)
    nameBadge(B,.913,7);trunk(B,.628,.644,.862,.146)
    lips(B,.206,.941,.127);returnLamp(B,.808,.427,.071)
    if B.mid:
       fillet(B,clear,[(.527,.992),(.891,1.019)],.012,.032)
       fillet(B,silver,[(.437,.252),(.691,.288),(.875,.404)],.018,.032)
 elif ID=='sienta':
    # Soft rectangular headlamp and interrupted textured grille surround.
    mouth(F,[(.221,.545),(.258,.646),(.343,.689),(.561,.601),(.608,.547),(.643,.385)],'mesh')
    fillet(F,bright,[(0,.644),(.485,.645),(.669,.697)],.014)
    optic(F,.586,.732,.149,.087,[(.672,lens),(.793,guide),(1,piano)] if F.mid else [(.752,beam),(1,piano)],.483,.154)
    pupil(F,.731,.742,1,.044)
    fillet(F,amber,[(.768,.699),(.874,.714)],.015,.043)
    emblem(F,'kite',.721,.066)
    lips(F,.164,.959,.076)
    slit(F,graphite,[(.653,.226,.274),(.718,.225,.385),(.864,.236,.417),(.919,.262,.354)])
    extra(F,.801,.325,.044)
    upright(B,.841,.683,1.049,.12,piano,.064)
    uprightRail(B,.846,.561,.103)
    trunk(B,.432,.636,.917,.096);emblem(B,'kite',.959,.059)
    nameBadge(B,.855,6);lips(B,.166,.959,.119)
    slit(B,graphite,[(.681,.229,.256),(.732,.24,.493),(.893,.234,.477),(.953,.233,.359)])
    returnLamp(B,.803,.386)
 elif ID=='serena':
    mouth(F,[(.24,.549),(.38,.573),(.661,.64),(.874,.703),(.984,.922),(1.03,.983)],'horizontal')
    bars(F,(.332,.519,.953,.627),10,detail,.019)
    for j in range(N(2,3,5)):
       y=.502+j*.111
       u=.491+j*.04
       fillet(F,bright,[(u-.169,y),(u-.053,y),(u+.159,y+.054)],.016,.027)
       if F.hi:
          fillet(F,machine,[(u-.117,y-.032),(u-.04,y-.032),(u+.136,y+.001)],.008,.027)
    slit(F,piano,[(.561,.331,.858),(.666,.353,1.016),(.833,.427,1.036),(.96,.662,1.045)])
    fillet(F,guide,[(.664,.691),(.781,.837),(.975,.898)],.018,.034)
    fillet(F,guide,[(.623,.966),(.855,.984),(.992,1.027)],.024,.031)
    for y in (.843,.901):matrix(F,.731,y,3,.058)
    fillet(F,amber,[(.742,.778),(.924,.836)],.016,.031)
    extra(F,.704,.53,.034)
    fillet(F,bright,[(.477,.264),(.578,.501),(.668,.783),(.912,.939)],.021,.026)
    emblem(F,'kite',.868,.094,.042,.082)
    upright(B,.916,.783,1.156,.08,piano,.031)
    uprightRail(B,.898,.954,.08)
    B.wide(piano,1.029,1.158,.87,.893,.016)
    nameBadge(B,1.079,6);emblem(B,'kite',.944,.064,.041,.061)
    trunk(B,.414,.74,.886,.061)
    lips(B,.185,.946,.075);returnLamp(B,.806,.437);fillet(B,silver,[(0,.241),(.497,.25),(.875,.287)],.019,.028)
