"""Near-tier passenger compartment and pilot. The coordinates of the
cushions and wheel rim are exported to the live city guest skeletons."""
def steering(d,seat,wheel,r,tilt):
 x,y,z=seat
 X,Y,Z=wheel
 d['pilot']=[x,y,z,X,Y,Z,r,tilt]
 k.light=14
 k.block(0x24353a,x,y-.052,z,.473,.104,.439,.073,.043,3)
 k.block(0x29383c,x,y+.243,z+.246,.47,.602,.121,.058,.032,3)
 k.block(0x314548,x,y+.603,z+.236,.262,.182,.111,.051,.033,3)
 def point(a,t,l=0):
  return (X+t*cos(a)*r,Y+t*sin(a)*cos(tilt)*r+l*sin(tilt),
     Z-t*sin(a)*sin(tilt)*r+l*cos(tilt))
 k.rod(black,point(0,0,-.416),point(0,0,-.078),.091,8,.056)
 k.rod(steel,point(0,0,-.063),point(0,0),.068,10)
 for j in [0,pi,-pi*.5]:
  k.rod(black,point(j,.166),point(j,.996),.029,5,.022)
 k.line(black,[point(t*TAU/18,1) for t in range(19)],.017,5)
 k.light=0
def coachInside(d,a,b,w,band,top,dd):
 seats=d['saloon']=[]
 k.light=14
 box=k.box
 seat=0x2f6778 if d['nose'] in (0,2,4) else 0x8a393d
 positions=[]
 for upper in range(1+dd):
  x=w-.061
  low,high=(2.448,top-.221) if upper else (.448,band-.068)
  # Shadow line and handrail recess under the window.
  sill=2.881 if upper else 1.155
  for s in [-1,1]:
   # The low horizontal sill terminates on both jambs. Continuation
   # through the aperture would put a bar directly across the entrance.
   prev=a+.257
   for edge in (d['doors'] if not upper and s<0 else [])+[b+.403]:
    q=edge-.685
    if q>prev:box(0x40464c,s*x,sill,(q+prev)*.5,.079,.082,q-prev)
    prev=edge+.685
   box(0x596062,s*x,high,.0,.112,.106,b-a-.437)
   box(0x9f9b84,s*(x-.181),high-.014,.0,.281,.041,b-a-.517)
   k.light=15
   box(0xa7977a,s*(x-.279),high-.036,.0,.041,.009,b-a-.523)
   k.light=14
   if upper:
    box(0x3c4a4e,s*.827,2.574,0,.79,.131,b-a-.411)
   else:
    box(gold,s*.633,high-.112,0,.028,.034,b-a-.711)
  if not upper:
   for s in [-1,1]:
    for z in split(a+2.421,b-1.005,1.733):
     if any(abs(t-z)<.869 for t in d['doors']):continue
     k.rod(0xc0a056,(s*.596,.907,z),(s*.596,high-.118,z),.022,6)
     box(0xb3b3a8,s*.596,1.229,z,.046,.101,.049)
     for p in [.422,.748]:
      box(0x96958e,s*.629,high-.229,z+p,.019,.217,.031)
      box(gold,s*.629,high-.337,z+p,.018,.027,.135)
  # The lower aisle has the full footprint of the entrance doors. The
  # upper aisle leaves the paired stair openings clear on the Enviro.
  for i,z in enumerate(split(a+(.944 if upper else 2.454),b-1.031,.773)):
   if not upper and any(abs(t-z)<1.037 for t in d['doors']):continue
   for s in [-1,1]:
    if s<0 and upper and abs(z+2.067)<.978:continue
    if s<0 and upper and d['nose']==3 and abs(z-3.24)<.972:continue
    y=low+.455+(.247 if not upper and z>.02 else .045)
    if not upper:y=max(y,1.143)
    for level in [0,1]:
      x=s*(.916-.421*level)
      box(seat,x,y-.065,z,.406,.13,.391)
      # Chamfered seat shell with a rounded corner to catch light through
      # the door. The carry handle follows the seat rather than the glass.
      def P(u,v):return x+u,y+v,z+.185+.089*v
      ring=[P(-.202,-.047),P(.202,-.047),P(.202,.427),P(.168,.497),P(-.168,.497),P(-.202,.427)]
      k.skinLoop(seat,[ring,[(u,v,w+.074) for u,v,w in ring]],True)
      box(0xbba766,x,y+.531,z+.263,.233,.029,.037)
      for side in [-1,1]:box(0x979986,x+.103*side,y+.503,z+.263,.029,.063,.037)
      if level==0 and (i+upper)%3==(1 if s==1 else 0):
       positions.append([x,y,z])
 if dd:
   box(0x5a5b56,0,2.917,a+.186,2.25,.074,.391)
   box(0xc4ac79,0,3.143,a+.408,2.238,.039,.039)
   for s in [-1,1]:box(0xaba797,s*1.078,3.045,a+.409,.039,.244,.039)
 # A wide dashboard, feet and indicator pedestal are behind the curved
 # screen. The caller installs the active fare reader and direction blind.
 z=d['doors'][0]+.136
 box(0x323f46,0,1.129,a+.346,2.266,.131,.746)
 box(0x42505b,.594,1.241,a+.334,.778,.232,.474)
 box(steel,.618,1.231,a+.631,.534,.206,.135)
 box(0x758185,.687,1.231,a+.713,.298,.113,.066)
 box(0x394a4c,-.619,1.254,a+.696,.441,.173,.142)
 steering(d,(.616,.951,z),(.616,1.364,z-.486),.199,.619)
 # Keep the actor list small and longitudinally distributed.
 seats.extend(positions[::max(1,len(positions)//7)][:8])
def driverCab(d,a,b,w,top,waist):
 z=a+(1.127 if d['form']=='parcel' else 1.067)
 k.light=14
 k.box(0x344047,0,waist-.056,a+.281,1.867*w,.211,.366)
 k.block(0x2e3539,w*.503,waist+.033,a+.351,.553,.184,.291,.048,.049,3)
 k.block(0x344e56,-w*.441,waist+.048,z+.247,.491,.583,.119,.051,.037,3)
 k.block(0x283b47,-w*.441,waist+.39,z+.236,.267,.167,.122,.053,.044,3)
 y=waist-.284
 steering(d,(w*.471,y,z),(w*.471,y+.352,z-.444),.184,.461)

