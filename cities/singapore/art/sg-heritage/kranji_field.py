"""The rising sward and memorial gardens. Rows follow the measured
breaks in the planting. None of these markers is a genealogical record."""
from kranji_gate import *
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[4]/'art/sg-flora'))
import trees
def lawn(f):
 us,bs,h=site['us'],site['bs'],site['lawn']
 n=len(us)
 points=[f.p(u,b,h[j][i]) for j,b in enumerate(bs) for i,u in enumerate(us)]
 faces=[]
 for i in range(n-1):
  for j in range(len(bs)-1):
   k=i+j*n
   faces.extend([(k,k+n,k+1),(k+n,k+n+1,k+1)])
 f.use(0,'Mown slope • site section').part.piece(points,faces,'6a824320')
def marker(f,x,b,y):
 # Low-arched top and small hand-dressed chamfers to both edges.
 a=.192
 z=y+.767+.027*sin(49.38*x+b*.881)
 q=[(-a,b,y-.149),(a,b,y-.149),(a,b,z-.021),(.103,b,z+.007),(0,b,z+.017),(-.103,b,z+.007),(-a,b,z-.021)]
 vs=[f.p(p+x,v+d,h) for d in (.068,-.068) for p,v,h in q]
 m=len(q)
 faces=[list(reversed(range(m,m*2)))]+[(j,j+m,(j+1)%m+m,(j+1)%m) for j in range(m)]
 f.use(1,'Memorial markers • rounded Portland stone')
 c=('dad6c7','d2cbb7','e3decd','e1dac8','d1cdbd','e6e1d2')[rng.randrange(6)]
 f.part.piece(vs,faces,c)
 # Dress the face itself. Adjacent fields share edges. Even at grazing
 # angles there is no stand-off distance, z fighting or floating text.
 def patch(tint,uv,dy=0):
   f.face(tint,[(x+u,b+.068,z+v+dy) for u,v in uv])
 patch(c,[(-a,-.054),(a,-.054)]+[(t,h-z) for t,_,h in q[2:]])
 y0=-.141
 rim=[(-a,0),(-a,-.087),(0,-.087),(a,-.087),(a,0),(a,.087),(0,.087),(-a,.087)]
 shape=rng.random()
 radius=.046+.016*shape
 ring=[(radius*cos(pi+i*pi/4),radius*sin(pi+i*pi/4)) for i in range(8)]
 inner=[(.825*u,.825*v) for u,v in ring]
 for k in range(-1,7):
   patch(c,[rim[k],rim[k+1],ring[k+1],ring[k]],y0)
   patch(col(c,.79+.059*sin(k*1.13)),[ring[k],ring[k+1],inner[k+1],inner[k]],y0)
 patch(col(c,.953),inner,y0)
 # Abstract engraving rhythm only. Never invent names, units or dates.
 bottom=-.228
 for i in range(4):
   w=[.106,.227,.167,.112][i]*rng.uniform(.733,1.09)/2
   high=-.25-i*.034
   patch(c,[(-a,high),(a,high),(a,bottom),(-a,bottom)])
   low=high-.012
   for l,r,k in [(-a,-w,c),(-w,w,col(c,.745+.11*shape)),(w,a,c)]:
     patch(k,[(l,low),(r,low),(r,high),(l,high)])
   bottom=low
 patch(c,[(-a,y-.149-z),(a,y-.149-z),(a,bottom),(-a,bottom)])
def blades(f,x,b,y,H,w,n=13,L=3):
 f.use(L,'Botanical borders • strappy leaves')
 rand=rng.random
 for j in range(n):
   t=j*2.397+rand()*.421
   h=H*(.51+.49*rand())
   r=w*(.232+.767*rand())
   sx,sz=cos(t),sin(t)
   u,v=x+sx*.031,b+sz*.031
   c=['536a3319','47553119','61764319','78864a19','70814c19','52693119'][rng.randrange(6)]
   l=rng.uniform(.041,.09)*min(.326,H)
   a=(u-sz*l,v+sx*l,y)
   d=(u+sz*l,v-sx*l,y)
   p=(u+sx*r*.47,v+sz*r*.47,y+h*.791)
   q=(u+sx*r,v+sz*r,y+h)
   if n<19:
     f.face(c,[a,d,q])
   else:
     l*=.72
     e=(p[0]+sz*l,p[1]-sx*l,p[2]+l)
     r=(p[0]-sz*l,p[1]+sx*l,p[2]+l*1.4)
     f.face(c,[a,d,e,r])
     f.face(col(c,.868),[r,e,q])
def flower(f,x,b,y,i):
 h=rng.uniform(.157,.329)
 f.use(3,'Bedding • blooms')
 f.rod('46572e19',(x,b,y),(x+.059,b-.044,y+h),.007,3,.005)
 f.rod(['b75532','dbb37e','cfa764','a44553','ac3531','d2b784'][i%6],(x+.061,b-.043,y+h-.031),(x+.074,b-.019,y+h+.029),.041,5,.035)
def gardenRows(f):
 for x,b,n,d,s,a,heights in site['lines']:
   f.use(2,'Flower beds')
   for j,y in enumerate(heights):
    u,v=x+j*s*d,b+j*d*a
    if j+1<n:
     p,r=u+s*d,v+d*a
     h=heights[j+1]
     f.use(1,'Mulch ribbons')
     loop=[(u,v-.157,y+.013),(u,v+.221,y+.013),(p,r+.221,h+.013),(p,r-.157,h+.013)]
     f.face('433f2e',loop if s==1 else loop[::-1])
    marker(f,u,v,y)
    leaves=rng.randint(7,12)
    blades(f,u+s*.413,v+.044,y-.011,.236+rng.random()*.143,.237,leaves)
    blades(f,u+.047,v+.205,y-.006,.123,.147,5)
    if rng.random()<.517:flower(f,u+s*.312,v+.087,y,rng.randrange(11))
def hedge(f,x,b,y,w,d,h):
 # The clipped rows have one continuous canopy above the slope. Keep the
 # surveyed edge and carry the leaf surface around the rounded ends.
 R=min(w,d)*.368
 outline=[]
 arcs=[]
 for i,(u,v) in enumerate([(1,-1),(-1,-1),(-1,1),(1,1)]):
   arcs.append([(u*(w*.5-R)+R*cos(-pi*(i+j/6)/2),
                 v*(d*.5-R)+R*sin(-pi*(i+j/6)/2)) for j in range(7)])
 for i,arc in enumerate(arcs):
   a,b0=arc[-1];p,q=arcs[(i+1)%4][0]
   n=max(1,math.ceil(hypot(p-a,q-b0)/.283))
   outline.extend(arc+[(a+(p-a)*j/n,b0+(q-b0)*j/n) for j in range(1,n)])
 profile=[(-.284,.84),(.145,.941),(.517,1.),(.746,.977),(.889,.897),(.977,.693)]
 rings=[]
 for j,(z,k) in enumerate(profile):
   rings.append([(x+u*k,b+v*k,y+z*h+.024*sin(i*1.923+x+j*.41))
                 for i,(u,v) in enumerate(outline)])
 f.use(1,'Clipped duranta • continuous crowns')
 palette=['364e2517','435b2b17','516a3617','526f3817','58743d17']
 for j,(lo,hi) in enumerate(zip(rings,rings[1:])):
   for i,next_point in enumerate(hi):
      k=(i+1)%len(hi)
      tint=col(palette[j],1.+.071*cos(i*.217+b)+.038*sin(i*2.68+j))
      f.face(tint,[lo[i],lo[k],hi[k],next_point])
 f.face(palette[-1],rings[-1])

 f.use(2,'Clipped duranta • folded leaves')
 branch=random.Random(round(x*1037+b*4951))
 for lo,hi in zip(rings[2:],rings[3:]):
   for i,(u,v,z) in enumerate(lo):
      k=(i+1)%len(lo)
      a,p,_=lo[k]
      length=hypot(a-u,p-v)
      C=(a-u)/length;S=(p-v)/length
      for j in range(max(2,round(length*31))):
         t=branch.random();s=branch.random()
         u0=u+(a-u)*t+(hi[i][0]-u)*s
         v0=v+(p-v)*t+(hi[i][1]-v)*s
         z0=z+(hi[i][2]-z)*s
         L=branch.uniform(.031,.077);lift=branch.uniform(.008,.032)
         tint=col('58703b19',branch.uniform(.80,1.19))
         def leaf(k,n,t):
            return u0+L*C*k-S*n,v0+L*S*k+C*n,z0+t*L
         base=leaf(-.49,.005,-.3);tip=leaf(.49,lift,.362)
         centre=leaf(0,lift+.006,.052)
         sides=[leaf(-.091,lift*.65,.361),leaf(.074,lift*.55,-.351)]
         f.face(tint,[base,sides[0],centre]);f.face(tint,[centre,sides[0],tip])
         f.face(col(tint,1.079),[base,centre,sides[1]]);f.face(col(tint,1.079),[centre,tip,sides[1]])
def yucca(f,x,b,y,s):
 f.use(1,'Specimen planting • yucca')
 f.lathe('39492317',x,b,[(y-.086,1.569*s),(y+.092,1.574*s),(y+.267,1.391*s)],22)
 f.lathe('6452383',x,b,[(y,.242*s),(y+1.373*s,.188*s),(y+1.794*s,.209*s)],12)
 for j in range(32):
   f.use(2,'Retained leaf bases')
   t=j*2.397
   f.rod('604d35',(x+.176*s*cos(t),b+.176*s*sin(t),y+(.334+.039*j)*s),(x+.273*s*cos(t),b+.273*s*sin(t),y+(.398+.039*j)*s),.074*s,5,.056*s)
 for j in range(206):
   t=j*2.397
   c=rng.choice(['61743f19','50683919','848b5219','73834819','65793919'])
   alpha=.811-(j/206)*2.267
   r=s*(1.03+rng.uniform(-.17,.16))
   w=.038*s
   def p(u,k):
      return x+r*u*cos(t)*cos(alpha)-w*k*sin(t),b+r*u*sin(t)*cos(alpha)+w*k*cos(t),y+s*(1.701+.17*j/206)-u*r*sin(alpha)+w*k*k
   f.use(2 if j%2==1 else 1,'Spiky leaf rosettes')
   f.face(c,[p(0,-.5),p(.46,-1.),p(1,0),p(.46,.85),p(0,.5)])
def backdrop(f):
 lush=trees.Grove(kinds=(0,1,3,4,7,20,22,23),link=False)
 group=bpy.data.collections.new('Mature trees • boundaries and avenues')
 bpy.context.scene.collection.children.link(group)
 for u,y,b,t,a,w,h,k,R in site['beds']:
    X,Y,z=f.p(u,b,y)
    if t==21:
       # The full game builds these from individual flexing blades.
       continue
    lush.plant(t,X,z,-Y,a,s=w,h=h,collection=group)
 for i,(u,b,t,s,y) in enumerate(site['woodland']):
    X,Y,z=f.p(u,b,y)
    lush.plant(t,X,z,-Y,(u*.971+b*4.42)%tau,s=s,h=s*(.979+.172*cos(i*3.23)),collection=group)
 for s in [-1,1]:
   for i in range(11):
    u=(-67.1+i*12.4)*s;b=-31.844 if s>0 else 173.546
    X,Y,z=f.p(u,b,-.148 if s>0 else -8.642)
    lush.plant(i%2,X,z,-Y,i*7.1,s=.892+.28*cos(i),h=.658+.223*cos(i*4.871),collection=group)
def surrounds(f):
 for s in [-1,1]:
    hedge(f,12.527*s,32.271,-.678,14.81,.871,.628)
    hedge(f,11.246*s,22.484,-.663,16.691,.762,.52)
    hedge(f,s*19.362,27.423,-.784,.831,10.58,.653)
    hedge(f,s*3.19,16.725,1.319,1.291,4.981,.686)
    hedge(f,s*3.19,21.39,.543,1.291,4.223,.769)
    hedge(f,s*8.679,110.92,-5.978,4.267,1.213,.939)
    hedge(f,s*23.581,116.793,-5.828,25.312,1.567,1.438)
    yucca(f,s*11.577,27.433,-.613,.986)
    for j in range(5):
      blades(f,s*(11.731+j*.222),18.081,.17,1.617,1.092,51,2)
    for b,x,z in [(33.719,3.569,.148),(103.449,3.655,-3.782),(118.902,4.497,-5.308)]:
      for j in [-1,0,1]:
       blades(f,s*x,b+j*.539,z,.793,.523,39,2)
       for i in range(7):flower(f,s*x+rng.random()*.62-.31,b+j*.524+.171*cos(i*3.7),z+.292,i)
    # Retaining wall in two tangent runs, a resting seat at each end.
    g=f.sub(s*5.966,13.467-s*.193,s*.119)
    wall(g,s*14.744,0,-.683,29.482,.273,1.884,'Terrace revetment')
    g.use(1,'Coping').box('a4a0988',s*14.744,1.235,0,29.636,.098,.379)
    g=f.sub(s*4.651,13.707,0)
    g.use(1,'Resting seat')
    g.box('aaa99d8',0,1.312,-.106,2.267,.129,.579)
    for j in [-1,0,1]:g.box('9c9c92',j*.872,1.045,-.104,.137,.444,.487)
    g.use(2,'Copings').box('a6a3978',0,1.325,.437,2.86,.108,.321)
    hedge(g,0,.571,1.315,2.714,.811,.691)
    # Freestanding side tablets. Exact letters beyond the sourced
    # inscription have intentionally been left as plain stone.
    x=-39.716 if s<0 else 46.754
    b=-1.101 if s<0 else 3.714
    g=f.sub(x,b,s*-pi/2)
    g.use(1,'Side tablet plinth')
    g.box(stone,0,.358,0,7.372,2.191,3.391,.406)
    g.box(face,0,1.427,0,7.647,.148,3.49,.463)
    wall(g,0,0,1.462,6.918,.741,3.984,'Side memorial')
    g.use(1,'Side tablet')
    g.box(lim,0,3.503,.402,5.978,3.003,.13)
    g.box('c4c2b4',0,5.541,0,7.092,.229,.926)
 for x,b in [(-17.04,6.431),(18.222,6.397)]:
    hedge(f,x,b,.887,9.041,1.322,1.036)
 for i in range(65):blades(f,-1.721+3.391*rng.random(),6.35,.65+A,.322,.264,14)

