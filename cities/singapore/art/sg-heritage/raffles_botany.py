"""Small foliage studies for extremely close viewpoints in the hotel."""
from raffles_hall import *
def petals(e,x,b,z,R,hue,id):
 # A fitted corolla viewed along the blossom axis, a pale central lip
 # and pair of curved lateral sepals. L/R halves catch opposite light.
 a=id*4.471
 c=cos(a);s=sin(a);h=.426+.249*cos(id*5.152)
 def p(U,V,H):
    return (x+R*(c*U+s*(H+.62*V)),b+R*(-s*U+c*(H+.62*V)),z+R*(V-H*h))
 for j in range(5):
    A=(id*.631+j)*tau/5;u=cos(A);v=sin(A);l=1.12-.147*cos(2*A)
    points=[p(.021,.047,.02),p(.482*u-.33*v,.482*v+.33*u,.113),p(.878*l*u-.22*v,.877*l*v+.22*u,.337),
          p(l*u,l*v,.379+.09*sin(A)),p(.877*l*u+.24*v,.877*l*v-.24*u,.312),p(.481*u+.283*v,.481*v-.283*u,.079)]
    mid=p(.623*u,.623*v,.121)
    for k in range(6):e.face(col(hue,.937+.132*(k%2)),[points[k],mid,points[(k+1)%6]])
 e.rod('deb049',p(0,0,-.11),p(0,-.092,.473),.14*R,5,.091*R)
def arrangement(e,u,b,z,R):
 g=e.sub(u,b)
 g.use(1,'Blown glass and brass')
 g.lathe('283b351',0,0,[(z,.197),(z+.072,.209),(z+.111,.252),(z+.231,.299),(z+.325,.289),(z+.537,.201),(z+.578,.213)],24)
 for v,r in [(.125,.273),(.362,.285),(.546,.221)]:
    g.lathe(ball,0,0,[(z+v-.014,r),(z+v+.012,r)],22)
 for j in range(69):
    a=2.39996323*j
    s=sin(a);c=cos(a);r=.647*(.226+sqrt((j%17)/17))*(.879+.118*sin(5.4*j))
    h=1.562-.62*r+.186*sin(j*1.21)+.074*cos(j*5.33)
    x=r*c;b=r*s
    p=g.sub(.04*c,.04*s,-a)
    if j%2==0:
       p.use(2,'Philodendron')
       L=.38+.521*(.5+.5*cos(j*3.867))
       start=.592+.138*cos(j*4.792)
       for i in range(8):
          def pt(t,k):
             width=sin(pi*t)*(.12+.065*sin(j))
             y=z+start+L*(t*1.275-t*t*.945)-abs(k)*width*.42
             return (t*L,k*width,y+.032*sin(t*5.971+j))
          for side in [-1,1]:
             co=['4f602c','62753f','274c36','39543a'][j%7%4]
             p.face(col(co,1+.066*side),[pt(i/8,0),pt(i/8,side),pt((i+1)/8,side),pt((i+1)/8,0)])
    q=g.sub(0,0,-a);q.use(2,'Orchid stems')
    path=[]
    for i in range(6):
       t=i*.2
       path.append((r*(.12+.896*t**1.754),.058*sin(t*4.12+j),z+.526+(h-.526)*t))
    route(q,'5e693b',path,.008,4)
    q.use(3,'Dendrobium')
    for k in [2,3,4,5]:
       if k==2 and j%5!=0:continue
       x,vb,y=path[k]
       co=['f6e6d9','d6807d','feece0','f0bea7','c66166','f4dbc5','f9f4e8','f1edde','e4cead'][j%9]
       petals(q,x,vb,y,.083+.022*cos(j*8.14+k),co,j*51+k)
def grand(e):
 # The piano's rim is laid out from a swept soundboard plan. Keyboard,
 # fallboard and brass sustain pedals remain separate from the case.
 dark='1916162'
 outline=[(-.768,.649),(.769,.649),(.762,-.054),(.643,-.237),(.452,-.383),(.39,-.717),(.371,-1.079),(.277,-1.324),(.136,-1.486),(-.045,-1.557),(-.284,-1.57),(-.59,-1.481),(-.76,-1.32)]
 def pt(p,t):
    return (p[0],p[1],1.403+t)
 e.use(2,'Piano • soundboard')
 e.face('8447283',[pt(p,.078) for p in outline])
 for i,p in enumerate(outline):
    q=outline[(i+1)%len(outline)]
    e.face(dark,[pt(p,-.176),pt(q,-.176),pt(q,.144),pt(p,.144)])
    e.rod(dark,pt(p,.148),pt(q,.148),.041,6)
 e.use(2,'Piano • case')
 for s,t in [(-.62,.512),(.629,.512),(-.247,-1.408)]:
    e.rod(dark,(s,t,.639),(s,t,1.334),.052,7,.11)
    e.rod(ball,(s,t,.59),(s,t,.75),.083,8,.074)
 # Lid is open and hinged along the long bass side.
 def at(u,b):return (u,b,1.563+.54*(u+.743))
 e.face(dark,[at(*p) for p in outline])
 for i,p in enumerate(outline):e.rod(dark,at(*p),at(*outline[(i+1)%len(outline)]),.031,5)
 e.rod(dark,(.665,.101,1.471),at(.426,-.114),.025,6)
 e.box(dark,0,1.236,.718,1.568,.147,.367,.031)
 e.box('c9a86a2',0,1.372,.701,.351,.022,.019)
 e.box(dark,0,.782,1.181,.716,.391,.291,.028)
 e.box('4135353',0,1.061,1.181,.783,.131,.397,.069)
 for j in range(52):
    x=(j-25.5)*.027
    e.use(3,'Ivories').box('fffbed5',x,1.331,.763,.024,.047,.222)
    if j%7 not in [1,4] and j!=51:e.box(onyx,x+.013,1.356,.718,.014,.079,.172)
    if j%3==0:e.rod(ball,(-.614,.517-j*.018,1.498),(-.071,-.641-j*.012,1.494),.008,4)
 for j in [-1,0,1]:
    e.rod(ball,(.063*j,.605,.633),(.063*j,.605,1.339),.013,6)
    e.rod(ball,(.063*j,.603,.643),(.063*j,.842,.626),.027,6)

