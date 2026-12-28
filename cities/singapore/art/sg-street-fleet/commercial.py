"""Cab-over, long-roof, panel delivery, refrigerated, tarp and pickup pressings."""
def blade(p,s,span):
 return [(s*x,h,z) for x,h,z in p]
def tradeLamp(d,front,w):
 pickup=d['kind']=='pickup'
 for s in (-1,1):
  q=lambda u,h,v=0:(s*u*w,h,front+v)
  # Chrome reflector, black housing and projector share the curvature
  # and height stations, eliminating a detached triangle at the wrap.
  rise=.011 if pickup else -.021 if d['kind']=='shuttle' else .0
  def lamp(t,h,dz):
   tx=.527+t*.431
   low=.626+.026*t+.029*t*t+rise
   high=.754+.077*t+.054*t*t+rise
   arc=-.051+.064*t*t*t+.103*t**8
   return q(tx,lerp(low,high,h),arc+dz)
  def band(c,i,j,a,b,dz):
   n=12 if k.hi else 5 if k.med else 3
   k.skinLoop(c,[[lamp(lerp(i,j,z/n),a,dz),lamp(lerp(i,j,z/n),b,dz)] for z in range(n+1)],False,False)
  band(black,0.,1.,0,1.,.0)
  band(0x687478,.033,.986,.079,.933,-.004)
  band(chrome,.059,.803,.166,.81,-.007)
  band(slate,.109,.771,.179,.733,-.01)
  band(chrome,.607,.776,.211,.723,-.012)
  band(amber,.825,.961,.193,.652,-.011)
  if k.med:
   band(head,.04,.854,.812,.943,-.013)
   band(black,.066,.912,.071,.124,-.013)
   for i in (.272,.483):
    k.rod(chrome,lamp(i,.442,-.006),lamp(i,.442,-.021),.047,11)
    k.rod(head,lamp(i,.442,-.021),lamp(i,.442,-.027),.029,12)
   k.block(coal,*q(.765,.398,-.008),.249,.139,.049,.021,.015,3)
   k.block(white,*q(.761,.412,-.035),.119,.051,.014,.006,.005,2)
  else:band(head,.153,.637,.371,.704,-.019)
def cabGlass(d,front,w,lo,top,rake,door):
 # Swept screen and curved roof shoulders. The cap slopes rearward on the
 # minibus and cargo van. Rigid cab-over trucks use their own pressings.
 corner=.94*w;span=top-lo
 topW=.851*w
 f=lambda u,y:(u*lerp(corner,topW,y),lo+span*y,front+y*rake+.147*abs(u)**3-.047*sin(pi*y))
 n=24 if k.hi else 12 if k.med else 6
 rows=[[f(2*j/n-1,y) for y in (0,.18,.46,.75,1) if k.med or y in (0,1)] for j in range(n+1)]
 k.skinLoop(glass,rows,False,False)
 for j in range(n):
  u=2*j/n-1;v=2*(j+1)/n-1
  if k.med:
   for h in [0,.964]:
    def b(a,l):
     x,y,z=f(a,l)
     return x,y,z-.005
    k.face(black,b(u,h),b(v,h),b(v,h+.035),b(u,h+.035))
 if k.hi:
  for i in (-1,1):
   a=i*.381+.061
   def r(u,h):
    x,y,z=f(u,h)
    return x,y,z-.019
   k.rod(black,r(a,.052),r(a+.106,.241),.01,6)
   k.rod(coal,r(a-.211,.131),r(a+.327,.247),.016,6)
 for s in (-1,1):
  A=f(s,0);B=f(s,1)
  L=(s*w,lo-.011,front+.271);U=(s*(w-.058),top+.013,front+rake+.235)
  C=[lerpPoint for lerpPoint in (f(s,.0),f(s,.18),f(s,.46),f(s,.75),f(s,1))]
  k.skinLoop(coat,[[p,mix(L,U,t)] for t,p in zip((0,.18,.46,.75,1),C)],False,False)
  if k.med:k.line(black,C,.014,6)
  back=door-.036
  if back-U[2]<.276:back=U[2]+.297
  q=lambda z,y,x=0:(s*(w-.056*y+x),lo+(top-lo)*y,z)
  k.panel(black,[L,U,q(back,1),q(back,0)])
  k.panel(glass,[q(front+.302,.047,.009),q(front+rake+.271,.945,.011),q(back-.048,.944,.01),q(back-.048,.056,.009)])
  if k.med:
   k.rod(coal,q(front+.289,.012),q(back,.012),.019,6)
   k.rod(coal,q(back,.012),q(back,.986),.036,6)
   k.box(black,s*(w+.009),lo-.129,back-.159,.026,.056,.181)
   k.box(tin,s*(w+.025),lo-.125,back-.153,.019,.027,.144)
   k.box(steel,s*(w+.006),lo-.195,back+.018,.014,.321,.012)
  k.rod(black,q(front+.408,.136),q(front+.519,.125,.183),.027,6)
  k.block(coat,*q(front+.486,.148,.177),.21,.126,.167,.063,.046,3)
  if k.med:k.block(chrome,*q(front+.576,.152,.179),.172,.091,.014,.006,.006,2)
 # The cab interior remains dark at the seam between the side windows.
 k.box(0x1b2326,0,(top+lo)*.5,(door+front+rake)*.5,w*1.704,top-lo,door-front-rake-.242)

def nose(d,a,w,hood,waist,top,door,rake):
 pickup=d['kind']=='pickup'
 start=a+hood
 # Stamped bonnet with a centre crown, ogee shoulder and rising seam.
 # The front edge laps over the bumper, side faces converge on pillars.
 sections=[]
 n=24 if k.hi else 14 if k.med else 6
 for j in range(n+1):
  u=2*j/n-1
  h=waist-.141-.029*u*u-.014*u**6
  z=a-.025+.051*u**4+.119*u**16
  small=min(hood*.474,.072)
  sections.append([(w*.986*u,h-.102,z+.021),(w*.987*u,h-.047,z),(w*.982*u,h-.007,z+.011),
      (w*.982*u,h+.017,z+small),(w*.982*u,waist+.023-.028*u*u,start-.026+.183*u**4)])
 k.skinLoop(coat,sections,False,False)
 for s in [-1,1]:
  base=sections[-1 if s>0 else 0]
  k.skinLoop(coat,[[p,(s*w,p[1]-.053,p[2]+.133)] for p in base],False,False)
  if k.med:
   q=lambda u,h,v:(s*u*w,h,a+v)
   k.line(0x596268,[q(.826,waist-.149,.043),q(.792,waist-.124,.121),q(.761,waist-.001,hood+.073)],.004,4)
 k.block(coat,0,waist-.024,(door+start)*.5+.064,w*2,.119,door-start+.027,.081,.027)
 k.block(coal,0,.261,a+.036,1.87*w,.133,.153,.067,.027)
 k.block(black,0,.637,a+.012,w*1.136,.434,.09,.038,.027,3)
 if pickup:
  k.box(chrome,0,.828,a-.043,1.161,.062,.039)
  k.box(chrome,0,.537,a-.048,1.163,.061,.049)
 if k.med:
  for j in range(4 if pickup else 6):k.box(steel,0,.563+j*.046,a-.045,w*.99,.023,.022)
  k.block(chrome,0,.777,a-.056,w*1.076,.041,.037,.017,.016,3)
  k.block(black,0,.359,a+.019,w*.939,.104,.081,.036,.019)
 plate(-1,.483,a-.071,.427)
 tradeLamp(d,a,w)
 cabGlass(d,start-.031,w,waist,top,rake,door)
def tail(d,b,w,base=.253):
 pickup=d['kind']=='pickup';van=d['kind'] in ('shuttle','van')
 k.block(black,0,base+.053,b-.006,2*w-.206,.118,.123,.059,.033,3)
 for s in (-1,1):
  x=w*.857*s
  if van:
   k.block(wine,x,1.169,b-.014,.14,.891,.124,.051,.033,3)
   for i,(h,t,c) in enumerate([(.872,.188,stop),(1.016,.081,white),(1.131,.086,amber),(1.369,.34,stop)]):
    k.light=12 if c==white else 0
    k.box(c,x,h,b+.053,.127,t,.022)
    k.light=0
   if k.hi:
    for j in range(7):k.box(wine,x,1.212+j*.044,b+.067,.109,.014,.006)
  else:
   k.box(black,x,.747,b,.151,.387,.043)
   k.box(stop,x,.796,b+.029,.122,.239,.038)
   k.box(amber,x,.608,b+.029,.122,.071,.04)
   k.light=12
   k.box(white,x,.904,b+.061,.114,.043,.019)
   k.light=0
  if k.med:k.box(wine,s*w*.669,base+.064,b+.063,.164,.035,.017)
 plate(1,.661,b+.033,.449)
def delivery(d):
 a=-d['length']*.5;b=-a;w=d['width']*.5;H=d['height'];r=d['radius']
 pickup=d['kind']=='pickup';people=d['kind']=='shuttle';tall=d['form']=='high'
 waist=1.036 if pickup else 1.013 if people else 1.041
 top=H-(.324 if tall else .249 if people else .124)
 splitAt=a+(2.21 if tall else 1.979 if people else 2.136)
 hood=.842 if pickup else .147 if people else .498 if tall else .477
 rake=.563 if pickup else .357 if people else .53
 cabEnd=splitAt+1.038 if pickup else b
 shoulder(coat,a,b,w,d,waist,.24 if pickup else .198,hood=hood)
 nose(d,a,w,hood,waist,top,splitAt,rake)
 # Rear box, rounded roof gutter and side-door sweeps.
 end=cabEnd-.026
 start=a+hood+rake-.041
 k.block(coat,0,(top+H)*.5,(end+start)*.5,w*2-.119,H-top+.015,end-start+.021,.213,.082,4)
 k.block(coat,0,(top+waist)*.5,(end+splitAt)*.5,w*2-.089,top-waist+.042,end-splitAt+.06,.081,.027,3)
 if k.med:
  for s in (-1,1):
   k.box(slate,s*(w-.022),top+.016,(end+start)*.5,.01,.019,end-start-.321)
   k.box(0x5c6569,s*(w+.002),waist-.198,(end+splitAt)*.5,.013,.043,end-splitAt-.281)
  for i in [-2,-1,0,1,2]:
   k.block(0xb2baba,i*.241,H+.008,(start+end)*.5,.028,.021,end-start-.593,.011,.006,2)
 if pickup or people:
  for s in (-1,1):
   edges=split(splitAt+.008,cabEnd-.187,1.072)
   for u,v in zip(edges,edges[1:]):
    y=waist+.021
    pen=lambda z,h,t=0:(s*(w-.016-.051*h+t),y+h*(top-y),z)
    k.panel(black,[pen(u,0,.061),pen(u,1,.061),pen(v,1,.061),pen(v,0,.061)])
    k.panel(glass,[pen(u+.051,.039,.076),pen(u+.052,.931,.076),pen(v-.049,.924,.076),pen(v-.051,.041,.076)])
    if k.med:
     k.box(tin,s*(w+.014),waist-.132,u+.196,.04,.034,.226)
     k.box(black,s*(w+.003),waist-.356,u,.015,.663,.011)
  k.block(black,0,(waist+top)*.5,cabEnd-.011,w*1.498,top-waist-.029,.064,.029,.023)
  k.block(glass,0,(waist+top)*.5,cabEnd+.027,w*1.409,top-waist-.149,.027,.013,.011)
  k.box(stop,0,top+.033,cabEnd+.013,.333,.038,.024)
  if people:
   k.label(46,0,0,top-.13,cabEnd+.045,.749,.133)
   if k.med:
    for s in [-1,1]:k.box(blue,s*(w+.007),.957,-.022,.024,.068,b*2-.744)
 else:
  for s in (-1,1):
   center=(b+splitAt)*.5;span=b-splitAt
   k.block(0xb8bdbc,s*(w-.032),top-.41,center,.033,.686,span-.262,.016,.011,2)
   if k.med:
    # Real panel recess and the sliding-door guide below it.
    k.block(coat,s*(w-.019),top-.405,center,.022,.647,span-.299,.011,.008,2)
    k.box(coal,s*(w+.011),waist-.083,center+.351,.024,.022,span-.946)
    k.box(steel,s*(w+.016),waist-.133,splitAt+.161,.031,.048,.168)
    k.box(slate,s*(w-.017),waist-.157,splitAt+1.29,.064,.291,.012)
    k.label(47 if tall else 48,s,s*(w+.004),top-.374,center,1.656,.272)
  k.box(steel,0,waist+.082,b-.006,.021,top-.411,.023)
  k.box(black,.287,1.005,b+.014,.238,.057,.056)
  k.box(stop,0,top+.014,b+.015,.298,.041,.022)
  if k.med:
   k.label(47 if tall else 48,0,0,top-.351,b+.023,.991,.184)
   for s in (-1,1):
    for h in [.708,1.513]:
     k.box(tin,s*(w-.161),h,b+.024,.081,.042,.038)
 if pickup:
  lo=.719;d0=cabEnd+.039;l=b-d0;z=(d0+b)*.5
  k.box(0x22292b,0,1.049,z,2*w-.238,.063,l-.081)
  k.block(coat,0,1.06,b-.036,2*w-.024,.266,.072,.034,.022)
  k.box(black,0,1.049,b+.013,.285,.062,.022)
  for s in (-1,1):
   k.block(coat,s*(w-.071),1.037,z,.14,.284,l,.053,.019,3)
   k.box(steel,s*(w-.064),1.193,z,.116,.034,l)
   if k.hi:
    k.line(chrome,[(s*.671,1.162,d0+.624),(s*.621,1.506,d0+.16),(s*.538,1.543,d0+.096),(0,1.543,d0+.096)],.038,8)
  if k.med:
   for i in range(-6,7):k.box(0x323b40,i*.107,1.092,z,.063,.028,l-.183)
 tail(d,b,w,.261 if pickup else .196)
 wheels(d)


def tray(d,w,a,b,deck):
 form=d['form'];H=d['height'];l=b-a;z=(a+b)/2
 top=H-(.051 if form=='dropside' else .094)
 d['cab']['cargoHeight']=deck+.463 if form=='dropside' else top
 k.block(0x485257,0,deck-.076,z,2*w,.159,l,.053,.035)
 if form in ('parcel','chill'):
  reefer=form=='chill'
  k.block(0xd5dddf if reefer else 0xb1b7b8,0,(top+deck)*.5,z,w*2-.016,top-deck,l-.084,.083,.031)
  k.block(white if reefer else ivory,0,top+.018,z,2*w+.011,.076,l,.069,.021)
  if reefer:
   k.block(white,0,H-.319,a-.211,1.114,.419,.432,.126,.069,3)
   k.box(coal,0,H-.299,a-.433,.884,.226,.041)
   if k.med:
    for i in range(9):k.box(grey,(i-4)*.09,H-.314,a-.465,.039,.242,.027)
  for s in (-1,1):
   x=w*s
   edge=lambda h: k.box(pale,x,h,z,.047,.082,l-.028)
   edge(top);edge(deck+.029)
   for t in [a+.083,b-.083]:k.block(chrome,x,(deck+top)*.5,t,.058,top-deck,.094,.023,.01,2)
   if k.med:
    for t in split(a+.245,b-.242,.618 if reefer else .268):
     k.box(0xc1cbcf if reefer else 0x79868d,x,(top+deck)*.5,t,.03,top-deck-.091,.028)
    for t in split(a+.291,b-.296,.631):
     k.box(0xcb633a,s*(w+.036),deck+.02,t,.023,.027,.265)
   k.box(0x256178 if reefer else 0x2d4755,s*(w+.042),deck+.437,z,.018,.256,l-.256)
   k.box(0x4fa7b1 if reefer else 0xd6a149,s*(w+.043),deck+.249,z,.018,.067,l-.256)
   if k.med:
    k.label(49 if reefer else 50,s,s*(w+.054),top-.697,z,l*.658,.498)
    k.label(53,s,s*(w+.061),deck+.432,z,1.731,.144)
   k.box(ivory,.499*w*s,(top+deck)*.5,b-.011,.961*w,top-deck-.023,.068)
   k.box(tin,.981*w*s,(top+deck)*.5,b+.029,.063,top-deck,.032)
   if k.med:
    for u in [.216,.746]:
     k.rod(chrome,(s*u*w,deck+.084,b+.059),(s*u*w,top-.071,b+.059),.023,8)
     k.box(black,s*u*w,deck+.639,b+.082,.112,.066,.022)
     k.box(tin,s*(u-.098)*w,deck+.646,b+.091,.22,.023,.027)
    for h in [deck+.269,top-.28,deck+.847]:
     k.box(grey,s*(w-.076),h,b+.059,.126,.041,.064)
    k.box(stop,s*(w-.071),H-.127,b+.068,.081,.061,.027)
  k.label(49 if reefer else 50,0,0,top-.446,b+.089,1.14,.26)
 elif form in ('dropside','tarp'):
  tarp=form=='tarp'
  k.box(0x655c4b,0,deck+.027,z,2*w-.124,.054,l-.128)
  if k.med:
   for i in times(12):k.box(0x78644f,(i-5.5)*w*.142,deck+.067,z,w*.131,.031,l-.141)
  for s in (-1,1):
   q=lambda h: k.box(tin,s*(w-.022),h,z,.062,.042,l)
   k.box(coat,s*(w-.023),deck+.231,z,.061,.463,l)
   for v in [.06,.251,.428]:q(deck+v)
   for t in [a+.068,b-.048,z-.171]:
    k.box(steel,s*(w+.009),deck+.211,t,.034,.463,.083)
    if k.med:k.box(chrome,s*(w+.039),deck+.088,t,.044,.121,.056)
   if not tarp:
    for j in range(2):k.box(0x9b8357,s*.474,deck+.216+j*.269,a+.533,.768,.253,.693)
    if k.hi:
     for j in range(2):k.box(0x826e51,s*.474,deck+.249+j*.269,a+.532,.773,.068,.718)
    k.rod(tin,(s*(w-.063),deck,a+.054),(s*(w-.063),H-.081,a+.054),.051,7)
   for x in [-.683,.696]:k.box(steel,x,deck+.162,b+.019,.104,.212,.063)
  k.box(coat,0,deck+.221,b-.031,2*w-.062,.441,.079)
  k.box(tin,0,deck+.448,b+.013,2*w,.033,.041)
  if not tarp:
   k.box(steel,0,H-.089,a+.048,2*w,.098,.122)
   for s in [-1,1]:k.rod(tin,(s*w*.486,deck,a+.041),(s*w*.486,H-.089,a+.043),.043,6)
  else:
   tensionCloth(w,a,b,deck,top)
 k.box(steel,0,deck-.261,b-.071,2*w-.133,.216,.099)
 for s in (-1,1):
  p=lambda x,y,t=0:(w*s*x,y,b+t)
  k.box(black,*p(.766,deck-.255),.486,.194,.061)
  k.box(stop,*p(.749,deck-.254,.049),.197,.118,.021)
  k.box(amber,*p(.888,deck-.254,.048),.092,.121,.021)
  k.light=12
  k.box(white,*p(.616,deck-.255,.049),.071,.097,.021)
  k.light=0
  k.box(wine,*p(.468,deck-.051,.024),.288,.034,.02)
  if k.med:
   k.box(steel,*p(.468,.388,-.126),.073,.316,.076)
   k.box(grey,*p(.422,.311,-.049),.863,.082,.129)
 plate(1,deck-.264,b+.029,.499)
def truck(d):
 a=-d['length']*.5;b=-a;wide=d['width']*.5
 w=min(wide-.029,1.158)
 r=d['radius'];deck=2*r+.163;H=d['height']
 cab=a+1.881 if d['form']!='parcel' else a+2.279
 top=2.254 if d['form']=='parcel' else 1.949
 cabOver(d,a,cab,w,top)
 if d['form'] in ('parcel','chill'):
  # Wind deflector narrows above the crew cab.
  cap=H-.26 if d['form']=='parcel' else H-.814
  front=a+.068
  rows=[]
  for j in range(9 if k.hi else 4):
   u=j/(8 if k.hi else 3)
   y=top+.081+(cap-top-.081)*u
   reach=front+.341+(cab-front-.46)*(1.-(1.-u)**.624)
   W=w-.032-.124*u
   rows.append([(-W,y,cab),(-W,y,reach),(-W*.713,y+.049*u,reach-.104),
               (W*.713,y+.049*u,reach-.104),(W,y,reach),(W,y,cab)])
  k.skinLoop(white,rows,False,False)
 k.box(black,0,.639,(a+b)*.5,1.387,.317,b-a-.406)
 rear=d['rearZ']
 for s in (-1,1):
  k.box(rubber,s*(wide-.236),.376,rear+r+.069,.452,.467,.047)
  if k.med:
   k.line(coal,[(s*(wide-.221),.575,rear-r-.048),(s*(wide-.221),deck-.081,rear-r),
    (s*(wide-.221),deck-.039,rear+r),(s*(wide-.221),.566,rear+r+.05)],.06,5)
   for h in [.413,.621]:
    k.box(tin,s*(wide-.05),h,(cab+rear-r)*.5,.049,.071,max(.124,rear-r-cab-.149))
   k.block(grey,s*(wide-.43),.598,cab+.532,.471,.353,.762,.078,.061,3)
   for dz in [.159,.591]:k.box(steel,s*(wide-.184),.597,cab+dz,.019,.369,.047)
   k.box(steel,s*(wide-.073),.635,cab+.082,.119,.471,.131)
 tray(d,wide,cab+.082,b,deck)
 wheels(d)

def commercial(d):
 if d['kind']=='truck':truck(d)
 else:delivery(d)

