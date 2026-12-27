"""The drive and garden on Beach Road. Paving, clipped hedges and traveller's palms."""
from raffles_tea import *
sand='c1b8a88';asphalt='a499858';edge='d7d3c58';lawn='6c733c16'
grass='414b2416';leaf='47714216';red='9e644913';stone='a7a7a48';granite='9c9d928'
def flag(f):
 # Two equally deep red and white fields, with a five-star ring. The renderer
 # also advects the actual tessellated cloth. No texture or second surface.
 e=f.sub(0,-3.725,.148)
 def cloth(u,h,r=0):
    d=u/1.5
    return (.037+u*1.414,-.097*u+d*.222*sin(7.858*u+h*1.976)+r,
         25.357-h*1.471-.159*u+.113*u*sin(4.671*u+h*.357))
 e.use(0,'Flag • double cloth')
 fabric='d7142c18'
 for i in range(24):
    for j in range(6):
       pts=[cloth((i+m)*.0625,(j+n)/6) for m,n in [(0,0),(0,1),(1,1),(1,0)]]
       e.face(fabric if j<3 else 'f9f9f318',pts)
       e.face(fabric if j<3 else 'f9f9f318',pts[::-1])
 e.use(1,'Flag • crescent and stars')
 for t in [-1,1]:
    def p(u,b):return cloth(u,b,t*.021)
    for j in range(17):
       def moon(i,k):
          a=(i/17-.5)*4.071
          b=cos(a)
          if k:return p(.347-.223*cos(a*.729),.252-.219*sin(a*.729))
          return p(.252-.207*b,.252-.207*sin(a))
       pts=[moon(j,0),moon(j+1,0),moon(j+1,1),moon(j,1)]
       e.face('f8f8f418',pts if t>0 else pts[::-1])
    for j in range(5):
       a=tau*j/5
       u=.359+.115*sin(a);d=.251-.115*cos(a)
       def star(i):
          a=tau*i/10;r=.045 if i%2==0 else .019
          return p(u+r*sin(a),d-r*cos(a))
       for i in range(10):
          pts=[p(u,d),star(i+1),star(i)]
          e.face('f8f8f418',pts if t>0 else pts[::-1])
def gate(e,u,b,w=1.036,h=2.361,sign=0):
 e.use(0,'Compound wall piers')
 e.box(white,u,h/2,b,w,h,w,.077)
 e.box(pearl,u,.344,b,w+.128,.489,w+.124,.026)
 e.use(1,'Gate weather cap')
 e.box(chalk,u,h-.043,b,w+.25,.124,w+.241)
 e.taper(pearl,u,h+.013,b,w+.199,.173,w+.198,w*.851,w*.851)
 e.box(white,u,h-.208,b,w+.138,.119,w+.141)
 e.use(2,'Gate rebates')
 for s in [-1,1]:
    e.box(shade,u,h*.555,b+s*w*.497,w*.671,h*.488,.024)
    e.box(white,u,h*.555,b+s*w*.517,w*.598,h*.459,.034)
 if sign:
    e.use(2,'Nameplate')
    e.box(tone,u,h*.585,b+w*.563,w*.816,.556,.111,.026)
    e.box(ebony,u,h*.585,b+w*.609,w*.756,.499,.054)
    e.label(tone,'RAFFLES',u,h*.607,b+w*.638,w*.648,.117,.017,1.091,serif())
    e.label(tone,'SINGAPORE',u,h*.536,b+w*.638,w*.574,.052,.014,1.163,serif())
def railing(e,x,b,n=6,span=4.892):
 e.use(0,'Street boundary')
 w=n*span
 e.box('e7e3d35',x,.398,b,w,.686,.293)
 e.box(pearl,x,.258,b,w,.271,.436)
 e.box(snow,x,.715,b,w,.111,.428)
 for i in range(n+1):
    j=x+(i-.5*n)*span
    if i not in [0,n]:gate(e,j,b,.533,1.628)
    if i==n:continue
    u=j+span*.5
    e.use(1,'Double garden rails')
    for h in [1.372,1.456,.839]:e.box(coal,u,h,b,span-.271,.042,.076)
    for k in range(22):
       p=u+(k-10.5)*.191
       e.box(coal,p,1.171,b,.026,.804,.031)
       if k%2:
          e.use(2,'Spear railheads')
          e.lathe(verdigris,p,b,[(1.476,.016),(1.544,.039),(1.65,.009)],5)
def standinglamp(f,x,b,k):
 e=f.sub(x,b,-k*.802)
 e.use(1,'Tall lamps')
 e.lathe(wire,0,0,[(.123,.231),(.449,.192),(.511,.151),(.972,.147),(1.12,.089),(3.955,.067),(4.052,.092),(4.178,.116),(4.262,.068)],12)
 for i in [-1,1]:
    e.use(1,'Lamp arms')
    path=[(i*u,0,h) for u,h in [(0,3.56),(.229,3.762),(.32,3.829),(.429,3.845),(.611,3.758),(.68,3.622)]]
    route(e,wire,path,.044,6)
    lantern(e,i*.684,0,3.271,.751,False)
    e.use(2,'Scrolled arms')
    cyma(e,wire,i*.271,0,3.571,.138,i,1,9)
    e.rod(grey,(0,0,3.247),(i*.573,0,3.736),.023,5)
 for h in [1.104,1.181,3.142,3.206,3.561,4.115]:
    e.use(2,'Metal collars')
    e.lathe(grey,0,0,[(h-.05,.094),(h,.117),(h+.042,.093)],10)
 e.lathe(ball,0,0,[(4.261,.037),(4.391,.072),(4.486,.017)],8)
def leaves(e,u,b,z,r,co,seed=165):
 # Irrregular folded tips sit proud of a clipped hedge. Use groups of
 # differently lit branches, not a perfectly solid green cylinder.
 rng=random.Random(seed)
 e.use(2,'Pruned growth')
 for j in range(int(618*r)):
    a=rng.random()*tau
    R=r+rng.uniform(-.315,.063)
    x=u+R*cos(a);v=b+R*sin(a);h=z+rng.uniform(-.198,.074) if R>r-.119 else z+rng.uniform(-.07,.049)
    c=col(co,rng.uniform(.829,1.339))
    L=rng.uniform(.054,.127)
    d=a+rng.uniform(-1.354,1.354)
    a0=(x,v,h-L*.948)
    a1=(x+L*cos(d),v+L*sin(d),h+.512*L)
    a2=(x+.5*L*cos(d)+.515*L*sin(d),v+.48*L*sin(d)-.515*L*cos(d),h+.473*L)
    a3=(x+.7*L*cos(d)-.426*L*sin(d),v+.693*L*sin(d)+.426*L*cos(d),h+.53*L)
    e.face(c,[a2,a1,a0])
    e.face(col(c,1.18),[a0,a1,a3])
def roundabout_leaves(e,u,b,z,r,co,seed):
 rng=random.Random(seed)
 e.use(2,'Pruned growth')
 for j in range(round(1140*r)):
    a=j*2.399963+rng.uniform(-.045,.045)
    arc=rng.uniform(.03,1.535)
    R=r-.173+.189*sin(arc)
    x=u+R*cos(a);v=b+R*sin(a)
    h=z-.137+.138*cos(arc)+rng.uniform(-.018,.023)
    c=col(co,rng.uniform(.84,1.2))
    length=rng.uniform(.043,.092)
    width=rng.uniform(.192,.387)
    d=a+rng.uniform(-1.8,1.8)
    def p(t,k,offset):
       return (x+length*(t*cos(d)-k*sin(d)),
               v+length*(t*sin(d)+k*cos(d)),
               h+length*offset)
    base=p(-.49,0,-.19);tip=p(.51,0,.32)
    crease=p(.017,0,.207)
    edge1=p(-.018,width,.008);edge2=p(.061,-width,-.056)
    e.face(c,[base,edge1,crease]);e.face(c,[crease,edge1,tip])
    e.face(col(c,1.082),[base,crease,edge2]);e.face(col(c,1.082),[crease,tip,edge2])
def centerpiece(f):
 e=f.sub(.202,18.479)
 e.use(0,'Roundabout')
 e.lathe(granite,0,0,[(.089,6.387),(.224,6.392),(.263,6.355)],63)
 e.lathe(edge,0,0,[(.256,6.294),(.272,6.288)],61)
 e.lathe(lawn,0,0,[(.272,6.188),(.29,6.163)],62)
 for j in range(73):
    q=e.sub(0,0,tau*j/73)
    q.use(2,'Kerbing • joints')
    q.box('877c6f8',0,.262,6.283,.014,.012,.224)
    q.box('877c6f8',0,.204,6.384,.014,.112,.018)
 for i,(r,z,c) in enumerate([(5.496,.592,'687a3717'),(5.048,.795,'536a3117'),(4.486,1.038,'485e2f17')]):
    e.use(1,'Clipped plantings')
    e.lathe(c,0,0,[(z-.255,r-.109),(z-.158,r),
        (z-.104,r-.021),(z-.036,r-.074),(z-.009,r-.191)],92)
    roundabout_leaves(e,0,0,z,r,c,7513+i)
 for j in range(12):
    a=tau*(j+.415)/12
    roundabout_leaves(e,3.449*cos(a),3.449*sin(a),1.062,.831,'4c643617',441+j)
def graniteSetts(f):
 # The owner's Beach Road view shows a close-laid grey driveway, with
 # small irregular setts. The original grade and turning island stay put.
 rng=random.Random(1887)
 palette=['c7c1b8','c9c6bb','b9b6ae','bfc0b7','cdc9c0','c3c1b8','bdb8ad']
 w,d=38.582,28.077
 f.use(1,'Beach Road • granite setts')
 for j in range(145):
    step=d/145
    front=15.329-d/2+(j+1)*step
    back=front-step
    left=-w/2
    pitch=.114 if j%2==0 else .216
    while left<w/2-.08:
       right=min(w/2,left+pitch)
       x=(left+right)/2;b=(front+back)/2
       if (x-.202)**2+(b-18.479)**2>6.18**2:
          inset=rng.uniform(.005,.012)
          y=.15+rng.uniform(-.005,.006)
          tint=rng.choice(palette)
          f.face(tint,[(left+inset,front-inset,y),(right-inset,front-inset,y),
                       (right-inset,back+inset,y),(left+inset,back+inset,y)])
       left=right
       pitch=rng.uniform(.177,.259)

def driveway(f):
 f.use(0,'Granitic drive')
 f.box('aaa69b',0,.004,15.329,38.582,.266,28.077)
 graniteSetts(f)
 f.use(0,'Granite at the portico')
 f.box('9d927e8',0,.066,1.32,28.372,.142,4.708)
 f.use(1,'Striated setts')
 for u in [-18.682,18.682]:
    f.box('dfdec68',u,.109,15.438,.293,.212,27.538)
 for j in range(10):
    f.use(2,'Tactile strips').box('a29c8d8',0,.14,2.062+j*.33,8.113,.011,.052)
 for x in [-4.107,4.107]:
    f.box('bba9948',x,.121,3.386,.109,.06,3.714)
 f.use(1,'Porte cochere landing')
 for s in [-1,1]:
    f.box('ccbfa88',s*8.812,.127,2.452,9.571,.179,1.051)
    f.box('9b29233',s*2.089,.167,1.548,2.561,.059,.292)
    f.box('dcd6c88',s*15.663,.119,15.049,2.434,.05,24.043)
    for j in range(4):
       f.box('dfdabe8',s*15.652,.142,7.327+j*5.692,2.509,.027,.098)
    f.box('bdb4a08',s*18.374,.093,15.583,3.755,.219,24.501)
    for b in [7.371,10.827,14.272,17.694,21.118,24.547]:f.box('8b85728',s*18.322,.206,b,3.643,.014,.022)
    standinglamp(f,s*17.784,11.48,s)
    standinglamp(f,s*16.47,25.43,s)
 # Parallel to Beach Road. Openings either side of the central chain.
 e=f.sub(.29,29.337,.034)
 e.use(0,'Boundary pavers')
 e.box('b3846513',0,.033,1.626,92.774,.242,2.868)
 e.box(asphalt,0,.054,-.31,20.26,.192,1.813)
 e.box(pearl,0,.108,3.053,91.338,.147,.143)
 for z in [-1,1]:
    edgeframe=e.sub(z*9.099,0)
    gate(e,z*9.099,0,1.021,2.4,z)
    gate(e,z*41.416,0,1.139,2.021)
    railing(e,z*25.287,0,7,4.601)
    for xf in [2.263,8.798]:
       e.use(1,'Drive returns')
       e.box('b7a48a8',z*xf,.114,3.29,.118,.1,2.087)
    e.use(1,'Drive crossing').box(asphalt,z*5.45,.091,3.668,6.591,.103,1.711)
    # Broken-contrast edges emulate the granite separator at the ramp.
    for i in range(8):e.box('605f5a8',z*5.45,.148,3.081+i*.157,5.814,.014,.029)
    for j in ([0,1] if z<0 else [1]):
       b=1.911*j*z
       e.use(1,'Entrance bollards')
       e.lathe(coal,b,0,[(.137,.136),(.278,.151),(.334,.103),(.817,.078),(.857,.103),(.952,.116),(1.044,.068),(1.067,.014)],10)
       if j==0:continue
       e.use(2,'Sway chains')
       route(e,coal,[(b*k/13,0,.875-.384*sin(k*pi/13)) for k in range(14)],.025,5)
       e.lathe(ball,b,0,[(.885,.119),(.913,.119)],11)
 centerpiece(f)
 flag(f)


def ravenala(f,u,b,rot,h,seed):
 # The leaf bases form a fan in a single plane. Slits along the margins
 # and the central costa are explicit in near views, down to the torn tips.
 e=f.sub(u,b,rot)
 rng=random.Random(seed)
 e.use(1,'Ravenala • sheath')
 e.lathe('7267443',0,0,[(.101,.283),(.68,.246),(.161*h,.219),(.221*h,.28),(.24*h,.188)],10)
 for i in range(17):
    a=(i-8)*.131+rng.uniform(-.078,.083)
    ht=rng.uniform(.824,1.079)
    t=e.sub(.216*sin(a),rng.uniform(-.133,.133),rng.uniform(-.261,.243))
    q=h*ht*.8
    def v(time,k=0):
       width=(sin(pi*max(0,min(1,(time-.526)/.474)))**.435)*q*(.067-.014*abs(a))
       x=q*(.77*time*sin(a)+max(0,time-.23)**2*.217*a)
       z=h*.216+time*q*(.927*cos(a)+.124)-q*(time**3)*.211*abs(a)
       b=.136*time*rngvalue+.69*time**3*sin(2.52*i)
       return (x+k*width*cos(a)+width*.303*sin(6*time+a), b+width*(.219*k*rngvalue+abs(k)*.377),z-width*k*sin(a)-abs(k)*.344*width)
    rngvalue=rng.uniform(-1.,1.)
    t.use(1,'Ravenala • leaf stalk')
    c=col('79863819',rng.uniform(.66,1.029))
    t.rod(c,v(0),v(.554),.089,6,.041)
    hue=col('3d553519',rng.uniform(.578,1.097)) if abs(a)<1.01 else col('87723e19',rng.uniform(.702,1.059))
    for j in range(22):
       a0=.526+.473*j/22;a1=a0+.473/22
       t.use(2,'Ravenala • vein').rod(c,v(a0),v(a1),.018,4,.013)
       for s in [-1,1]:
          k=s*rng.uniform(.891,1.116);step=rng.choice([0,0,0,0,.002,.007,.008,.011])
          t.use(1,'Ravenala • lamina')
          color=col(hue,1+s*.137+rng.uniform(-.037,.037))
          pts=[v(a0),v(min(1,a0+.009),k),v(min(1,a1+.009-step),k),v(a1)]
          t.face(color,pts)
          t.face(col(color,1.056),pts[::-1])
          t.use(2,'Ravenala • lateral ribs')
          if j%3==1 and j<20:t.rod(col(color,1.229),v(a0),v(min(1,a0+.009),k),.007,4,.002)
def frontplanting(f):
 # Public verge and the denser gardens just inside the perimeter.
 for s in [-1,1]:
    f.use(0,'Garden edging')
    f.box('69633520',s*33.62,.147,13.731,29.673,.121,27.864)
    f.box('bdb4a38',s*19.113,.15,12.384,.271,.184,30.231)
    ravenala(f,s*20.463,14.836,s*.193,7.594,132+s)
    ravenala(f,s*24.661,11.725,s*.775,9.119,133+s)
    ravenala(f,s*16.35,28.047,s*.223,5.511,749+s)
    ravenala(f,s*21.846,23.921,s*1.199,6.019,374+s)
    for j in range(22):
       x=s*(20.723+(j//11)*.952+.36*sin(13.914*j));b=6.822+(j%11)*1.935+.32*cos(2.33*j)
       h=.861+sin(j*2.35+x)*.254
       f.use(1,'Shrub layer')
       f.lathe(col('425a2b17',.924+.164*cos(b*x)),x,b,[(.128,.634),(.45,1.016),(h,.781),(h+.113,.538)],9)
    # Small, fine basal leaves break up the wall of green at eye height.
    rng=random.Random(35+s)
    f.use(2,'Verge • lilies')
    for j in range(270):
       b=rng.uniform(4.67,27.869);u=rng.uniform(19.128,20.39)*s
       v=f.sub(u,b,rng.random()*tau)
       v.use(2,'Verge • lilies')
       for k in range(4):
          L=rng.uniform(.238,.727)
          x=rng.uniform(-.18,.18)
          co=col('657b3417',rng.uniform(.813,1.431))
          v.face(co,[(0,0,.224),(x-.065,L*.518,.32+L*.623),(x,L,.221+L),(x+.064,L*.411,.257+L*.716)])

