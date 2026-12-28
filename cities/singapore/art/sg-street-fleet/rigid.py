"""Lofted COE cabs, daylight openings, fascia inserts and coated fabric.

Axes are X toward driver's side, Z toward load deck. The cab line can
change independently of the frame, gear and wheelbase of each truck.
"""
def cabOver(d,a,b,w,top):
 r=d['radius'];big=d['form']=='parcel';slope=.188 if big else .141
 panel=d['form'] in ('parcel','tarp')
 waist=1.317 if big else 1.226
 side=waist-.054
 nose=waist-.132
 cap=top+.137
 d['cab']=dict(front=a,back=b,belt=waist,roof=top,height=cap)
 back=b-.174
 h=top-waist
 # A swept corner lets the pressed steel join the vertical door edge
 # exactly at the end of the intake panel. The bumper sits in front of
 # the wheel arch instead of being painted over a rectangular cab.
 shoulder(coat,a+.216,b,w,d,side,.295,d['axles'][:1])
 def face(u,y,t=0):
  arc=.027+.037*u*u+.141*abs(u)**12
  return (w*u,y,a+arc+t)
 def arc(c,u,v,l,h,t=0,N=0):
  n=N or (15 if k.hi else 8 if k.med else 4)
  k.skinLoop(c,[[face(lerp(u,v,j/n),y,t) for y in [l,h]] for j in range(n+1)],False,False)
 N=24 if k.hi else 14 if k.med else 8
 for low,high,color,dz in [(.278,.299,coal,-.057),(.299,.559,coat,-.056),(.559,.573,coal,-.038),(.573,waist-.015,coat,-.015)]:
  arc(color,-1.,1.,low,high,dz,N)
  for s in (-1,1):
   k.face(color,face(s,low,dz),face(s,high,dz),(w*s,high,a+.377),(w*s,low,a+.377))
 # These narrow shadow lines keep the pressings visible in sun, without
 # asking the fragment shader to approximate a bevel or a panel gap.
 if k.med:
  arc(0xcbd4d8,-.958,.958,.54,.554,-.058,N)
  arc(0x68777d,-.708,.708,.57,.592,-.024,N)
  arc(black,-.964,.964,nose+.131,waist+.047,-.024,N)
 for s in (-1,1):
  # The lamp recess narrows toward the top corner. Louvres meet that
  # recess along its sloping inboard edge.
  def lamp(t,v,p=0):
   u=.599+.051*v+(.336-.027*v)*t
   return face(s*u,.592+(.313 if panel else .362)*v+.027*t,-.03+p)
  def strip(color,tx,tX,ty,tY,dz):
   n=7 if k.hi else 3 if k.med else 2
   k.skinLoop(color,[[lamp(lerp(tx,tX,j/n),ty,dz),lamp(lerp(tx,tX,j/n),tY,dz)] for j in range(n+1)],False,False)
  strip(black,-.057,1.029,-.043,1.041,.0)
  strip(0x687176,-.017,1.002,-.014,1.013,-.003)
  strip(0xe5e8e7,.001,.974,.008,.974,-.006)
  strip(slate,.058,.932,.072,.744,-.009)
  strip(0xa5b3b9,.079,.915,.136,.686,-.011)
  strip(amber,.079,.938,.784,.94,-.012)
  if k.med:
   # Reflector rings, dipped optic, main beam and a fluted indicator.
   for u,q in [(.313,.066),(.706,.052)]:
    C=lamp(u,.414,-.019)
    def P(dy):return C[0],C[1],C[2]+dy
    k.rod(0x4e5a5c,P(.019),P(-.007),q+.019,14 if k.hi else 7)
    k.rod(chrome,P(-.007),P(-.009),q+.009,16 if k.hi else 7)
    k.rod(head,P(-.009),P(-.012),q*.781,14 if k.hi else 7)
   if k.hi:
    for j in range(5):strip(gold,.149+j*.142,.171+j*.142,.796,.92,-.014)
   strip(0xced4d7,.138,.816,.014,.067,-.015)
   k.rod(chrome,face(s*.767,.427,-.041),face(s*.767,.427,-.071),.056,12)
   k.rod(pale,face(s*.767,.427,-.071),face(s*.767,.427,-.075),.042,12)
   k.panel(amber,[(s*w,.895,a+.288),(s*(w+.015),.957,a+.286),
     (s*(w+.015),.979,a+.411),(s*w,.919,a+.411)])
  else:strip(head,.177,.734,.201,.596,-.017)
  if k.hi:
   p=face(s*.542,.398,-.067)
   k.box(0x3a4248,*p,.087,.036,.018)
   k.rod(black,face(s*.535,.398,-.072),face(s*.535,.398,-.081),.016,7)
 # Recessed grille. The width of each lip follows the lamp and has a
 # convex longitudinal section, with its own dark return and upper edge.
 arc(black,-.581,.581,.589,.924 if panel else .917,-.028,8)
 arc(0x192125,-.419,.419,.313,.521,-.064,6)
 count=2 if panel else 3
 for j in range(count):
  height=.105 if panel else .071
  y=.604+(.154 if panel else .105)*j
  n=(7 if k.hi else 4)
  span=.547+j*.013
  rings=[]
  for i in range(n+1):
   u=span*(2*i/n-1)
   z=y+.028*abs(u/span)**3
   rings.append([face(u,z,-.029),face(u*.989,z+height*.282,-.067),
     face(u*1.022,z+height*.794,-.064),face(u*1.037,z+height,-.029)])
  k.skinLoop(0xa9b2b6 if panel else 0x818d91,rings,False,False)
  if k.med:
   k.skinLoop(chrome if j else pale,[[face(u,y+.028*abs(u/span)**3+l,-.068) for l in [.023,.032]]
       for u in [span*(i*.25-1) for i in range(9)]],False,False)
 if k.med:
  arc(coal,-.382,.382,.327,.343,-.073,6)
  if k.hi:
   for y in [.361,.426,.492]:
    arc(0x4b5357,-.397,.397,y,y+.014,-.073,6)
   arc(steel,-.746,.746,.981,.987,-.021,12)
   for s in [-1,1]:
    k.rod(steel,face(s*.678,.996,-.028),face(s*.561,1.136,-.019),.005,4)
    k.box(tin,*face(s*.446,1.098,-.026),.13,.021,.011)
    for j in range(3):k.box(0x4d6064,*face(s*(.412+.027*j),1.098,-.034),.009,.017,.005)
 plate(-1,.444,a-.067,.462)
 # Three-quarter glass surface with an independent rubber surround.
 # Recess both wipers below the driver's principal sight line.
 n=30 if k.hi else 12 if k.med else 5
 def screen(u,v,o=0):
  x=w*u*(.932-.044*v)
  return (x,waist+h*v+.028*u*u-.02,a+.022+slope*v+.146*abs(u)**3-.029*sin(pi*v)+o)
 samples=[0,.09,.43,.82,1.] if k.hi else [0,.48,1.] if k.med else [0,1.]
 rows=[[screen(-1+2*j/n,v) for v in samples] for j in range(n+1)]
 k.skinLoop(glass,rows,False,False)
 for y,Y,c in [(0,.066,black),(.954,1.,black),(.839,.955,0x1f3038)]:
  if not k.med and y>.7:continue
  k.skinLoop(c,[[screen(-1+2*j/n,v,-.006) for v in [y,Y]] for j in range(n+1)],False,False)
 if k.med:
  for s in [-1,1]:
   t=s*.436-.06
   k.rod(black,screen(t,.026,-.029),screen(t+.112,.162,-.033),.009,6)
   k.line(coal,[screen(t-.157,.122,-.032),screen(t+.14,.164,-.032),
               screen(t+.359,.212,-.032)],.012,6)
 # Thin pressed headers, folded drip rail and wide rear corner fillets.
 # This is deliberately a cab cap, with no flat visor hanging over the glass.
 center=(b+a+.255)*.5
 k.block(coat,0,top+.049,center,w*1.931,.153,b-a-.224,.151,.065)
 k.block(coat,0,(side+top)*.5,b-.078,1.96*w,top-side,.156,.065,.034)
 if k.med:
  k.block(0x6d797e,0,top+.016,center,w*1.936,.016,b-a-.22,.152,.006)
  for dx in range(-3,4):
   if k.hi:k.block(0xb0b9bc,dx*.196,top+.126,center+.116,.046,.017,b-a-.752,.015,.006,2)
 for s in [-1,1]:
  # Door window has the dropped front corner of a cab-over, exposing
  # more of the kerb to the driver than the sweep of a panel van.
  def q(t,v,dz=0):return (s*(w-.038*v+dz),side+v*(top-side),t)
  L=a+.289;U=a+.237+slope
  H=side-.143
  low=(s*w,H,L)
  high=q(U,.991)
  row=[low,high,q(back,1),q(back,.058),q(back-.244,-.037)]
  if not k.hi:k.panel(coat,row)
  k.skinLoop(coat,[[screen(s,u),mix(low,high,u)] for u in samples],False,False)
  k.face(coat,screen(s,0),low,(s*w,side,L),face(s*.844,waist-.02,-.012))
  k.face(coat,(s*w,side,L),(s*w,side,back),row[-1],low)
  k.skinLoop(coat,[[q(back,v),q(b-.047,v,-.012)] for v in [0,1]],False,False)
  lip=[q(L+.012,-.136,.003),q(U+.012,.976,.008),q(back-.037,.966,.006),q(back-.028,.059,.004),q(back-.244,-.042,.011)]
  if not k.hi:k.panel(black,lip)
  inside=[q(L+.045,-.079,.017),q(U+.053,.935,.022),q(back-.093,.928,.017),
          q(back-.081,.088,.019),q(back-.256,.021,.021)]
  if k.hi:
   k.skinLoop(coat,[row,lip])
   k.skinLoop(black,[lip,inside])
  k.panel(glass,inside)
  if k.med:
   k.line(black,[screen(s,u,-.007) for u in samples],.011,5)
   k.line(0x3f4c52,lip,.009,5)
   k.rod(steel,inside[0],inside[-1],.011,6)
   k.rod(black,inside[2],inside[3],.014,6)
   k.rod(slate,q(back-.007,.0,.004),q(back-.007,.98,.004),.005,6)
   # Joins sit on the pressing, not behind the painted shell.
   K=lambda t,y,dx=.006:(s*(w+dx),y,t)
   Z=d['frontZ'];A=r+.053
   k.line(0x575f63,[K(L-.027,side-.093),K(L-.046,.616),K(Z-A-.046,.572)],.004,4)
   k.line(0x3d474b,[K(back-.017,side+.048),K(back-.001,.67),K(Z+A-.011,.511)],.004,4)
   if k.hi:k.line(0x8b999d,[K(L+.077,1.047),K(back-.092,side-.112)],.007,4)
   k.block(coal,*K(back-.149,side-.055),.019,.074,.151,.011,.008,2)
   k.box(0x636e72,*K(back-.155,side-.047,.019),.014,.024,.121)
   k.block(0x202729,*K(Z-A-.167,.394),.065,.19,.317,.024,.012,2)
   k.box(chrome,*K(Z-A-.166,.369,.053),.118,.044,.321)
   if k.hi:
    for j in range(5):k.box(steel,*K(Z-A-.259+.049*j,.398,.061),.069,.011,.019)
    k.rod(black,K(back-.228,side-.056,.005),K(back-.228,side-.056,.014),.014,9)
   k.rod(tin,K(U+.034,top-.042,.013),K(back-.091,top-.036,.011),.011,7)
  # Offset support and an outboard daylight mirror. Separate lower
  # convex mirror and blind-spot mirror on wider commercial bodies.
  out=.224 if s<0 else .186
  mirror=L-.157
  def P(t,y,D=0):return (s*(w+out+D),y,mirror+t)
  C=waist+h*.513
  k.line(black,[q(L+.067,.017),P(-.046,side+.05,-.029),P(-.036,C+.231),q(U+.058,.9)],.016,6)
  k.block(0x1a2225,*P(.034,C),.171,.316,.093,.041,.037,3)
  if k.med:
   k.block(pale,*P(.087,C),.151,.289,.014,.007,.006,2)
   k.block(black,*P(.036,C-.227),.176,.113,.076,.025,.023,3)
   k.box(chrome,*P(.079,C-.223),.149,.093,.018)
   if s<0:
    k.rod(black,P(-.032,C+.156),P(-.166,C+.207,-.042),.013,6)
    k.rod(black,P(-.163,C+.207,-.042),P(-.159,C+.178,-.042),.073,13)
    k.rod(chrome,P(-.159,C+.179,-.042),P(-.158,C+.17,-.042),.063,13)
 # Window backing and frames are geometrically behind the glass.
 if k.hi:
  driverCab(d,a,b,w,top,waist)
  k.box(0x293139,0,1.078,(back+a+.279)*.5,w*1.891,.161,back-a-.217)
 else:
  k.box(0x242b33,0,1.266,(back+a+.286)*.5,w*1.719,.653,back-a-.274)
  k.box(0x293139,0,1.158,(back+a+.279)*.5,w*1.91,.204,back-a-.217)


def tensionCloth(w,a,b,deck,top):
 # Two tension axes. The sew line sags between hoops, while the skirt
 # changes angle at the cords. The pleats fan out at the brass eyelets.
 cols=max(4,round((b-a)/.604))
 n=10 if k.hi else 3 if k.med else 1
 low=deck+.417
 def curve(t):
  return lerp(a+.061,b-.057,t/cols)
 def edge(s,t,u):
  p=t-int(t)
  g=4*p*(1.-p)
  span=.962*w+.051*(1-u)**3
  waist=(.023+.003*sin(11*t))*sin(4.1*pi*p+3*u)*g
  pleat=.028*cos(2*pi*u+3.3)*g
  H=lerp(low,top-.269,u)
  Y=H+(.037-.099*u)*g+.012*sin(3*t+1.3)*g
  return (s*(span+waist*sin(1.762*pi*u)+pleat),Y,curve(t))
 def section(t):
  p=t-int(t);g=4*p*(1.-p)
  side=9 if k.hi else 3
  v=[edge(-1,t,i/side) for i in range(side+1)]
  q=curve(t)
  v.extend([(x*w,top+y-(.067-.014*abs(x))*g,q) for x,y in 
      [(-.93,-.148),(-.81,-.058),(-.506,.029),(0,.066),(.506,.029),(.81,-.058),(.93,-.148)]])
  v.extend(edge(1,t,i/side) for i in range(side,-1,-1))
  return v
 if not k.med:
   k.skinLoop(0x214563,[section(0),section(cols)],False,False)
   k.panel(0x27425e,section(0))
   return
 for i in range(cols):
  rows=[section(i+t/n) for t in range(n+1)]
  k.skinLoop(0x274f71 if i%3 else 0x244969,rows,False,False)
  if i==0:k.panel(0x233e58,rows[0])
  if k.hi:
   for s in [-1,1]:
    band=[]
    for t in range(n+1):
     x,y,z=edge(s,i+t/n,0)
     band.append([(x+s*.011,y-.047,z),(x+s*.014,y+.009,z)])
    k.skinLoop(0x395f7a,band,False,False)
 # Galvanised bows inside the load bed. No exterior rods can poke
 # through the fabric or float in front of the driver.
 for i in range(cols+1):
   z=curve(i)+(.058 if not i else -.056 if i==cols else 0)
   for s in [-1,1]:
    k.rod(0x9aa6a8,(s*w*.895,deck+.024,z),(s*w*.895,top-.211,z),.019,6)
    if k.hi:
     k.box(0x49585f,s*w*.892,deck+.432,z,.056,.131,.055)
     x,y,t=edge(s,i,0)
     k.rod(0x986f39,(x,y,t),(x+s*.024,y,t),.022,8)
     k.rod(0x292e32,(x+s*.019,y,t),(x+s*.036,y,t),.009,6)
     bottom=(s*(w+.047),deck+.037,t+(.034 if i<cols else -.047))
     k.rod(0x1c282c,(x+s*.013,y-.035,t),bottom,.008,5)
     k.rod(0x394247,bottom,(s*(w+.043),deck+.099,bottom[-1]),.014,5)
     k.box(0x7d898c,s*(w+.034),deck+.009,bottom[-1],.042,.031,.072)
   if k.hi:
    k.line(tin,[(x*w,top+y,z) for x,y in [(-.895,-.211),(-.75,-.117),
        (-.569,-.033),(0,.011),(.569,-.033),(.75,-.117),(.895,-.211)]],.016,5)
 for s in [-1,1]:
  k.rod(0x6a7979,(s*w*.93,deck+.471,curve(0)),(s*w*.93,deck+.471,curve(cols)),.024,6)
  for r in range(3):
   k.box(0x93948e,s*(w-.061),deck+.109+r*.122,(a+b)*.5,.012,.103,b-a-.186)
 # Rolled flap with two straps and projecting roll at the open tail.
 q=curve(cols)
 rings=[]
 for j in range(13):
   u=j/6-1
   s=cos(u*pi*.5)
   r=.083+.007*sin(u*41)
   rings.append([(u*w*.934,top-.247-.077*s+r*sin(p*TAU/12),q+.019+r*cos(p*TAU/12)) for p in range(12)])
 k.skinLoop(0x315877,rings,True)
 for s in [-1,1]:
   k.box(0x161f26,s*w*.567,top-.217,q+.107,.04,.251,.017)
   k.box(0x7c8e9a,s*w*.567,top-.297,q+.121,.047,.033,.019)
   k.box(0xb0b3ae,s*w*.365,deck+.089,b+.037,w*.414,.056,.021)
   k.box(0xe68224,s*w*.313,deck+.089,b+.049,w*.127,.058,.007)
   for t in [.179,.334]:
    k.box(0xb7bdba,s*w*.491,deck+t,b+.022,w*.841,.011,.017)
   k.rod(0x646f75,(s*w*.911,deck+.302,b+.031),(s*w*.911,deck+.451,b+.031),.019,5)
 flap=[(x,y,q+.008) for x,y,z in section(cols)[9:-9]]
 # The sewn edge tucks behind the rolled flap and follows its crown.
 if k.hi:k.skinLoop(0x315375,[flap,[(x,top-.307-.038*cos(1.6*x),q+.013) for x,y,_ in flap]],False,False)
 else:k.box(0x315375,0,top-.137,q-.01,w*1.649,.194,.026)

