"""North Bridge Road. Ballroom, terraces, courtyard entrances and the arcade."""
from raffles_palm import *
basement='c4b9aa8';warming='ffefc54'
def flatglass(e,u,z,b,w,h,n=2,green=False):
    # Dark shadow behind a white frame. Half-height glass, raised timber panels.
    c=pine if green else ivory
    e.use(1,'Arcade shopfronts')
    e.box(mahogany,u,z+.5*h,b+.061,w+.12,h+.226,.111)
    e.box('3e39331',u,z+.569*h,b+.141,w-.108,h*.864,.071)
    for s in [-1,1]:
       e.box(c,u+s*w*.5,z+h*.506,b+.193,.123,h+.251,.174)
    e.box(c,u,z+h+.101,b+.191,w+.272,.172,.184)
    e.box(c,u,z+.131,b+.207,w+.115,.342,.227)
    e.use(2,'Arcade casements')
    for k in range(n-1):
       e.box(c,u+((k+1)/n-.5)*w,z+h*.512,b+.215,.067,h,.091)
    for k in [.343,.741]:e.box(c,u,z+k*h,b+.206,w,.042,.082)
def frieze(e,x,b,z,w):
   e.use(0,'Capped arcade parapet')
   e.box(white,x,z+.397,b,w,.676,.417)
   e.use(1,'Arcade stringcourse')
   e.box(pearl,x,z+.773,b,w+.064,.171,.542)
   e.box(ivory,x,z+.378,b+.151,w,.237,.179)
   e.box(white,x,z+.091,b,w+.134,.148,.519)
def roundarch(e,x,b,z,r,h,t,d,coat=pearl,level=0):
    e.use(level,'Arcaded walk • spandrels')
    for i in range(10):
       def at(j):
          a=pi*(10-j)/10
          return (x+r*cos(a),z+h*sin(a))
       p,q=at(i),at(i+1)
       poly(e,coat,0,b,d,[p,q,(q[0],t),(p[0],t)])
    e.use(level+1,'Arcaded walk • surround')
    e.arch(white,x,z,b+.51*d,r+.118,h+.139,.171,13,.146)
    e.taper(white,x,z+h-.081,b+.118+.5*d,.228,.453,.131,.418,.186)
def shopping(e,n,w,z=0):
 a=w/n
 for i in range(n+1):
    x=w*(i/n-.5)
    e.use(0,'Giant order')
    e.box(white,x,z+4.99,-.331,.721,9.688,.912,.047)
    for level in range(2):
       base=z+.294+level*4.875
       e.use(1,'Imposts')
       e.box(pearl,x,base+.273,-.345,.939,.591,1.057)
       e.box(white,x,base+.659,-.349,.866,.149,1.017)
       e.box(white,x,base+3.285,-.33,.964,.163,1.117)
       e.box(ivory,x,base+3.158,-.337,.817,.145,.979)
       if i==n:continue
       u=x+.5*a
       roundarch(e,u,-.335,base+3.281,(a-.72)*.5,.936,base+4.961,.832)
       flatglass(e,u,base+.062,-3.299,3.212,3.254,4,not level)
       if level:
           e.use(1,'Balcony timber')
           e.box(mahogany,u,base+.637,-.26,a-.733,1.111,.263)
           e.box(ebony,u,base+1.176,-.249,a-.534,.105,.349)
           e.use(2,'Balcony panels')
           for k in range(6):
             e.box(teak,u+(k-2.5)*(a-.731)/6,base+.698,-.112,(a-.864)/6-.056,.82,.044)
       else:
           e.use(2,'Hanging sign')
           e.box(mahogany,u,base+3.563,-3.16,3.278,.429,.381)
           e.box(ball,u,base+3.758,-2.961,3.236,.044,.036)
           if i%2:lantern(e,u,-1.984,base+3.776,.764,False)
 for y in [5.041,9.891]:
    fascia(e,0,.014,y,w+.688,True)
    e.use(0,'Arcade floor')
    e.box(white,0,y-.032,-1.476,w+.49,.364,3.798)
 e.box(basement,0,.111,-1.658,w+.589,.361,3.838)
 frieze(e,0,-.037,10.051,w+.48)
 for i in range(n+1):
    x=w*(i/n-.5)
    e.use(1,'Arcade battlements')
    e.box(white,x,10.597,-.071,.938,1.085,.709)
    e.box(pearl,x,11.139,-.083,1.013,.144,.838)
    if i==n:continue
    if i%2==0:
       x+=.5*a
       e.use(0,'Arcade attic')
       e.box(pearl,x,11.162,-.941,2.916,2.118,.461)
       pediment(e,x,-.746,12.086,3.573,.863,.366,pearl,white,False)
       for s in [-1,1]:flatglass(e,x+s*.603,10.973,-.666,.887,.796,2)
def walk(e,n,w,d,h=13.831,both=True,north=False):
 apex=13.133 if north else 10.467
 e.use(0,'Arcade • shops').box('dcd9ce5',0,apex/2,0,w,apex,d-6.61)
 e.box('665e553',0,apex-.307,0,w,.553,d-1.176)
 hipped(e,0,0,apex,w+.689,d-.844,2.784 if north else h-10.301,abs(w-d*.719),max(.61,d-15.692),terra)
 for s in [-1,1]:
    if north and s==1:outside(e.sub(0,s*d*.5),n,w,flatglass)
    elif both or s==1:shopping(e.sub(0,s*d*.5,0 if s==1 else pi),n,w)
    if north and (w>50 and s==-1 or w<50 and s==1):continue
    end=e.sub(s*w*.5,0,s*pi/2)
    nEnd=max(1,int((d-6.476)/4.555))
    for i in range(nEnd):
       x=(i+.5-nEnd*.5)*(d-6.476)/nEnd
       for y in [.414,5.441]:flatglass(end,x,y,0,2.073,3.167,3)
    for h1 in [5.041,9.891]:fascia(end,0,.071,h1,d+.524,True)
    frieze(end,0,0,10.051,d+.56)
from raffles_north import jubilee,outside,northGardens,dropoff
def complex(e):
 walk(e.sub(-7.761,-143.411,pi-.029),12,58.917,21.929,14.322,True,True)
 walk(e.sub(94.612,-141.989,pi-.029),10,47.841,20.58,14.274,True,True)
 outside(e.sub(23.278,-149.363,pi-.809),2,10.318,flatglass,True)
 outside(e.sub(70.341,-149.142,pi+.805),2,10.208,flatglass,True)
 walk(e.sub(45.436,-93.034),8,41.132,15.47,12.982)
 walk(e.sub(32.198,-117.374,-pi/2+.027),7,34.491,15.617,13.416,False)
 walk(e.sub(58.421,-117.117,pi/2+.027),7,33.693,15.121,13.243,False)
 walk(e.sub(93.823,-116.517,-pi/2-.039),9,47.181,16.442,13.719,True)
 walk(e.sub(95.429,-82.842),9,45.937,18.437,13.37)
 for x,z in [(-35.287,-128.694),(71.524,-111.421),(46.139,-116.418),(110.705,-133.429),(-37.359,-144.616)]:
    e.use(0,'Interior flats')
    e.box(pearl,x,6.826,z,16.028,13.815,13.408)
    hipped(e,x,z,13.593,16.893,14.391,1.862,6.111,.818,terra)
 e.use(0,'Ballroom and long bar')
 e.box(render,45.159,9.396,-116.228,34.728,17.261,35.024)
 hipped(e,45.233,-115.895,17.74,37.712,38.166,2.657,22.616,21.022,terra)
 e.use(0,'Attic')
 e.box(pearl,46.384,6.144,-134.039,51.041,12.333,3.339)
 jubilee(e.sub(47.031,-152.665,pi-.0453),flatglass,frieze)
 e.use(0,'Rear court')
 e.box('b2ac998',38.496,-.17,-101.48,163.606,.614,105.254)
 e.box('aea38e8',46.498,.079,-153.414,51.707,.167,12.123)
 dropoff(e)
 northGardens(e)
 # The courtyard lawn is open to the arcade and overlooked by both
 # dining terraces. Lift the edges a few millimetres above the brick.
 e.box('74874220',41.836,.148,-72.672,38.012,.055,15.833)
 for s in [-1,1]:
    e.box('c4bca78',41.831,.181,-72.672+s*8.039,38.202,.057,.214)
    e.box('c4bca78',41.836+s*18.853,.181,-72.672,.241,.057,16.122)
 for s in [-1,1]:
    for j in range(4):
       u=24.211+j*11.691
       b=-72.745+s*10.21
       standinglamp(e,u,b,s)
       gate(e,u,b,.479,1.113)

