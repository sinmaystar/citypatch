"""North Bridge Road, at the Cashin and Carver Street drop-off.
The five bays of the former theatre bridge the access drive. Survey
details and dates are recorded in design/SG-LANDMARKS.md.
"""
from raffles_palm import *
warming='ffefc54';jade='2853423'; slat='e1d5b73';paving='b7ac998'
def vent(e,x,b,y,w,h):
    e.use(1,'Air vents')
    e.box('7166573',x,y+h*.51,b,w,h,.104)
    for i in [0,1]:
       e.box('f0e1c13',x,y+h*i,b+.049,w+.06,.086,.145)
    n=round(w/.831)
    for i in range(n+1):
       e.box(ivory,x+(i/n-.5)*w,y+h*.5,b+.056,.068,h,.121)
    e.use(2,'Ivory louvre blades')
    for j in range(9):
       t=y+(j+.5)*h/9
       e.taper(slat,x,t,b+.065,w-.029,.064,.033,w-.029,.081)
def parapet(e,u,b,z,w,c=jade):
    balusters(e,u,b,z+.093,w,.762,c,.22,2)
    e.use(1,'Balcony • coping')
    e.box(white,u,z+.081,b,w+.171,.211,.413)
    e.box(white,u,z+.84,b,w+.194,.133,.394)
    e.box(chalk,u,z+.981,b,w+.133,.167,.452)
def found(e,x,z,b):
    # Rusticated piers with a carved leaf course at the springing.
    e.use(0,'Ballroom piers')
    e.box(white,x,z+2.263,b,1.249,4.576,1.291,.026)
    e.use(1,'Pier plinths')
    e.box(pearl,x,z+.419,b,1.493,.801,1.559,.038)
    e.box(white,x,z+.852,b,1.568,.145,1.639,.021)
    for y,R,t in [(1.133,1.318,.204),(2.021,1.402,.481),(2.266,1.537,.076),(1.794,1.502,.075),(3.988,1.39,.132),(4.134,1.534,.173),(4.334,1.568,.084)]:
       e.box(white,x,y+z,b,R,t,R+.048)
    e.use(2,'Pier rustication')
    for y in [1.021,1.321,1.621,2.473,2.784,3.095,3.406,3.717]:
       e.box('bdbcb35',x,y+z,b,1.251,.031,1.293)
    for j in range(5):
       u=x+(j-2)*.264
       e.arch(chalk,u,z+1.948,b+.736,.117,.153,.044,6,.049)
       e.lathe(chalk,u,b+.763,[(z+1.914,.016),(z+1.974,.046),(z+2.054,.019)],6)
def archway(e,x,b,w,y):
    # Shallow, almost flat Tudor arch under the centre bays.
    e.use(0,'Ballroom • entrance openings')
    def profile(j):
        h=j/16
        return x+(h-.5)*w,y+.453*(1-abs(h*2-1)**1.62)
    for j in range(16):
        p,q=profile(j),profile(j+1)
        poly(e,pearl,0,b,1.208,[p,q,(q[0],y+.998),(p[0],y+.998)])
    for step,r in [(0,.082),(.162,.036),(.223,.044)]:
       e.use(1,'Ballroom • archivolts')
       route(e,white,[(profile(j)[0],b+.638,profile(j)[1]+step) for j in range(17)],r,6)
    e.taper(chalk,x,y+.626,b+.691,.305,.521,.182,.397,.176)
def flower(e,u,z,b,w):
    # Two shallow plaster scrolls and central drop set into the tympanum.
    e.use(2,'Jubilee • plasterwork')
    for s in [-1,1]:
       for j in range(8):
          t=(j+.32)/9
          p=u+s*w*t*.394
          y=z+.596-.473*t*t
          for k in ([-1,1] if j<5 else [-1]):
             dx=s*.093;dz=k*(.211-.104*t)
             poly(e,chalk,p,b,.064,[(0,y),(.058*s,y+dz*.751),(dx*1.514,y+dz),(.127*s,y+dz*.428)] if s*k<0 else [(.127*s,y+dz*.428),(dx*1.514,y+dz),(.058*s,y+dz*.751),(0,y)])
       route(e,chalk,[(u+s*w*j*.0281,b+.019,z+.591-.482*(j/14)**2) for j in range(15)],.017,4)
    e.lathe(white,u,b,[(z+.112,.021),(z+.322,.117),(z+.532,.073),(z+.756,.016)],9)
def crest(e,u,b,z,w,label):
    e.use(0,'Split segmental pediments')
    e.box(pearl,u,z-.574,b,w+.169,1.446,.716)
    def point(j):
       a=pi*(1-j/23)
       return (u+w*.49*cos(a),z+.996*sin(a))
    for j in range(23):
       p,q=point(j),point(j+1)
       poly(e,white,0,b,.642,[(p[0],z-.061),(q[0],z-.061),q,p])
    e.use(1,'Segmental cornice')
    for h,d,c in [(1.061,.134,pearl),(.935,.084,chalk),(.784,.044,white)]:
       e.arch(c,u,z,b+.297,w*.514,h,.259,24,d)
    e.box(chalk,u,z+.003,b+.111,w+.278,.153,.976)
    e.box(white,u,z-.145,b+.169,w+.216,.119,.857)
    e.box(chalk,u,z-1.187,b+.115,w+.179,.154,.711)
    e.label('29262b2',label,u,z-.703,b+.378,2.632 if label=='JUBILEE' else 1.682,.446,.093,1.087)
    flower(e,u,z+.026,b+.359,w)
def gallery(e,n,w,base=4.676,level=4.418,breast=False,flank=False,well=False):
    a=w/n
    for k in range(3):
       h=base+level*k
       fascia(e,0,-.274,h,w+.971,True)
       e.use(0,'Arcade • gallery floor')
       if well and k==0:
          e.box(pearl,0,h-.14,-6.957,w+.919,.309,2.362)
       elif not flank:e.box(white,0,h-.039,-4.32,w+1.094,.393,8.38)
       if k!=2 or breast:continue
       friezeHeight=h+.219
       for j in range(n):
          parapet(e,(j+.5-.5*n)*a,-.319,friezeHeight,a-.851)
    for i in range(n+1):
       x=w*(i/n-.5)
       e.use(0,'Ballroom • verticals')
       e.box(white,x,base+level-.099,-.502,1.17,level*2+.031,1.219)
       if breast:
          column(e,x,.117,base+1.373,2*level-1.631,.299,white,True,'corinthian')
       for k in range(2):
          z=base+level*k
          e.use(1,'Porch • surrounds')
          e.box(pearl,x,z+.537,-.542,1.351,1.226,1.327)
          e.box(white,x,z+1.088,-.565,1.429,.144,1.464)
          e.box(pearl,x,z+level-.504,-.531,1.548,.728,1.387)
          e.box(white,x,z+level-.919,-.517,1.465,.154,1.398)
          if not breast:
             e.taper(chalk,x,z+level-.597,.166,.547,.692,.186,.938,.252)
          if i==n:continue
          u=x+a*.5
          parapet(e,u,-.513,z+.169,a-1.052)
          vent(e,u,-.688,z+level-1.681,a-1.087,1.07)
          e.use(1,'Pendant opal glass')
          e.rod(wire,(u,-2.41,z+level-1.541),(u,-2.41,z+level-.176),.016,4)
          e.lathe(warming,u,-2.41,[(z+level-1.741,.012),(z+level-1.686,.107),(z+level-1.521,.159),(z+level-1.432,.091)],11)
          e.lathe(wire,u,-2.41,[(z+level-1.454,.169),(z+level-1.38,.053)],10)
       e.use(1,'Coped pilasters')
       for y,d,t in [(0,1.456,.674),(.483,1.298,.582),(.921,1.409,.342),(1.158,1.581,.163),(1.293,1.371,.11)]:
          e.box(white,x,base+2*level+y,-.483,d,t,1.263)
def stairs(e,side):
    # Splayed entry off the loading loop. Dog-leg to the first gallery.
    start=2.833*side
    for u in [0,1]:
       e.use(1,'Return stairs and landing')
       depth=2.944+1.919*u
       x=start*(-1 if u else 1)
       dx=-2*x/14
       for j in range(14):
          y=.31+(14*u+j+1)*.1531
          e.box(paving,x+dx*(j+.5),y-.191,-depth,abs(dx)+.01,.383,1.86)
          e.box(white,x+dx*(j+.5),y-.109,-depth+.949,abs(dx),.222,.17)
          e.use(2,'Stair spindles')
          e.lathe(jade,x+dx*(j+.5),-depth+.951,[(y,.078),(y+.38,.081),(y+.549,.047),(y+.837,.064)],6)
       e.use(1,'Stair handrails')
       e.rod(white,(x,-depth+.952,1.245+2.143*u),(-x,-depth+.952,3.388+2.143*u),.095,7)
       e.rod(pearl,(x,-depth+.952,.241+2.143*u),(-x,-depth+.952,2.384+2.143*u),.179,7)
       e.box(white,-x-dx*1.594,2.319+2.143*u,-3.89,1.344,.298,3.82)
       e.use(1,'Railing • returns')
       for j in range(13):
          e.lathe(jade,-x-dx*3.083,-2.081-j*.293,[(2.462+2.143*u,.078),(2.821+2.143*u,.083),(3.011+2.143*u,.054),(3.339+2.143*u,.068)],7)
       e.box(white,-x-dx*3.083,3.397+2.143*u,-3.892,.174,.155,3.867)
    e.use(0,'Staircase • foyer')
    e.box(paving,0,.197,-3.359,8.911,.213,5.719)
    e.box(pearl,0,6.699,-8.122,9.175,12.897,.646)
    e.box(white,0,2.595,-6.388,8.873,4.08,.782)
    for j in range(3):
       sashdoor(e,(j-1)*2.673,-7.63,4.807,1.286,2.641,True,True)
       sashdoor(e,(j-1)*2.673,-7.63,9.013,1.286,2.811,True,True)
def jubilee(e,flatglass,frieze):
    w=21.004
    a=w/5
    e.use(0,'North Bridge Road • porte cochère')
    # A car can pass across the whole frontage on the mapped lane.
    e.box(white,0,2.333,-8.853,21.839,4.691,3.719)
    e.box('e2dbd08',0,.18,-6.24,23.671,.268,1.463)
    e.box('e5e1d85',0,10.048,-17.683,21.596,10.978,20.912)
    gallery(e,5,w,4.879,4.922,True)
    for i in range(6):
       x=(i-2.5)*a
       found(e,x,.127,-.754)
       if i==5:continue
       u=x+.5*a
       if 0<i<4:archway(e,u,-.748,a-1.083,3.617)
       else:e.use(0,'Lintel').box(white,u,4.226,-.751,a-1.141,.814,1.189)
       flatglass(e,u,.352,-7.003,2.995,3.429,4,True)
       for z in [5.185,10.131]:flatglass(e,u,z,-7.207,3.066,3.541,3)
       lantern(e,u,-5.894,3.798,.914,False)
       if i in (1,3):
          crest(e,u,-.302,16.061,a-.559,'JUBILEE' if i==1 else 'HALL')
       else:
          e.use(0,'North Bridge Road • cornice')
          e.box(white,u,15.102,-.509,a-.461,.523,.619)
          parapet(e,u,-.366,15.291,a-1.089)
    for s in [-1,1]:
       wall=e.sub(s*w*.5,-3.911,s*pi/2)
       gallery(wall,1,6.461,4.879,4.922,False,True)
       close=e.sub(s*10.686,-7.348,s*pi/2)
       close.use(0,'Gallery • back wall').box(pearl,0,9.834,-.213,3.107,10.441,.269)
       e.use(0,'Pediment return')
       e.box(white,s*10.027,15.219,-4.671,.921,.89,7.214)
       side=e.sub(s*15.327,-8.779)
       for j in [-1,0,1]:
          found(side,j*4.404,.082,-.715)
       gallery(side,2,8.808,4.676,4.184,well=True)
       stairs(side,s)
       e.use(0,'Arcade • return')
       e.box('a49f978',s*15.217,.146,-10.618,9.675,.291,4.317)
       for j in [-1,1]:
          archway(side,j*2.202,-.717,3.447,3.424)
    e.use(0,'Ballroom • lead roof')
    e.box('7c7d793',0,15.49,-8.438,21.141,.153,14.391)
def outside(e,n,w,flatglass,returns=False):
    """Triple-height arcades alongside the entrance, including skew returns."""
    gallery(e,n,w,4.611,4.187)
    a=w/n
    for j in range(n+1):
       x=a*(j-.5*n)
       found(e,x,.056,-.681)
       if j==n:continue
       u=x+a/2
       archway(e,u,-.689,a-1.083,3.351)
       for y in [.39,4.82,9.08]:
          flatglass(e,u,y,-3.289,3.535,3.306,4,y<2)
       if j%2:lantern(e,u,-2.456,3.483,.752,False)
    e.use(0,'Arcade • granite paving')
    e.box('c7ad8e8',0,.08,-1.666,w+.537,.404,3.711)
    e.box('e5e2dd5',0,8.824,-7.232,w-.564,8.168,7.916)
    e.box('e7e2dc5',0,12.933,-5.966,w+.129,.471,11.53)
    if returns:hipped(e,0,-5.927,13.167,w+.493,11.884,2.348,2.267,4.378,terra)
def northGardens(f):
    # The roadside strip is interrupted twice by the mapped drop-off.
    # Angle of the local y axis here follows the surveyed road edge.
    e=f.sub(46.638,-159.337,-.0527)
    e.use(0,'North Bridge • planters')
    for x,w in [(0,35.017),(-54.847,62.763),(52.494,45.782)]:
       e.box('afab9f8',x,.028,0,w,.347,3.114)
       e.box('6e804220',x,.17,0,w-.206,.104,2.895)
       for i in range(round(w/1.088)):
          e.box('d0c6ae8' if i%2==0 else '3536328',x+w*.5-(i+.5)*w/round(w/1.088),.122,-1.536,w/round(w/1.088),.184,.154)
    for x,b,r,c,seed in [(15.866,-.247,.264,8.493,37),(-15.772,-.212,-.193,7.521,211),
                            (-31.895,.191,.424,6.304,137),(33.619,.154,-.184,7.914,447)]:
       ravenala(e,x,b,r,c,seed)
       ravenala(e,x+.426,b+.579,r+1.384,c*.59,seed+29)
       ravenala(e,x-.889,b+.484,r-.533,c*.741,seed+419)
       for i in range(6):
          t=tau*i/6
          leaves(e,x+1.343*cos(t),b+.592*sin(t),.651+.153*sin(1.49*i),.594,'344d2017',i*74+seed)
          e.use(1,'Low leaf clumps').lathe('384e1c17',x+1.343*cos(t),b+.592*sin(t),[(.177,.376),(.469,.596),(.644+.135*sin(1.49*i),.454)],10)
    for x,b,n in [(.018,.827,46),(-34.7,.736,22),(42.9,.712,32)]:
       e.use(1,'Plumbago • parterre')
       e.box('53653217',x,.584,b,n*.506,.984,.934,.19)
       for j in range(n):
          u=x+(j+.5-n*.5)*.509
          co=col('49612f17',.923+.081*sin(j*1.8))
          leaves(e,u,b,1.053+.024*cos(3.381*j),.434,co,seed=1824+j)
       for i in range(2*n):
          u=x+(i+.5-n)*.261
          b1=b-.718+.194*sin(3.051*i)
          e.use(2,'Bromeliads • roadside')
          for j in range(11):
             a=j*2.39996+i
             r=.321+.072*sin(a*7.362)
             t=.539+.118*cos(a*5.371)
             co=col('56713119',1+.225*sin(7.32*a))
             def l(rad,k,h):
                return (u+rad*cos(a)-k*sin(a),b1+rad*sin(a)+k*cos(a),h)
             b0=l(0,0,.223);p=l(r*.484,-.049,t);q=l(r*.461,.063,t+.012)
             tip=l(r,0,t-.127)
             e.face(co,[b0,p,q]);e.face(col(co,.867),[p,tip,q])
def dropoff(f):
    # Bend of the OSM access lane under the covered entrance.
    path=[(30.081,-158.502),(31.363,-151.803),(36.217,-150.197),(57.787,-148.52),
          (63.482,-147.793),(65.191,-148.387),(66.514,-149.647),(72.163,-156.612)]
    path[:1]=[(27.787,-156.319),(29.232,-153.521)]
    f.use(0,'Coach road')
    def v(j,w):
       x,b=path[j]
       p=path[max(j-1,0)]
       q=path[min(j+1,len(path)-1)]
       dx=q[0]-p[0];dy=q[1]-p[1]
       n=sqrt(dx*dx+dy*dy)
       return x-dy*w/n,b+dx*w/n,.173
    for j in range(len(path)-1):
       f.face('68685f8',[v(j,-2.303),v(j,2.303),v(j+1,2.303),v(j+1,-2.303)])
       for s in [-1,1]:
          f.face('c3b9a88',[v(j,2.313*s),v(j,2.512*s),v(j+1,2.512*s),v(j+1,2.313*s)])
