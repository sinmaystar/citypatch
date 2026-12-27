"""Two-storey suite verandas around Palm Court and the courtyard garden."""
from raffles_beach import *
pine='3e4c412';copper='846f532';weather='bcb19f5';timber='72482f3';reed='9b805e3'
def louvre(e,x,b,z,w,h,tint):
 e.use(1,'Wooden shutters')
 e.box(col(tint,.793),x,z+h*.5,b,w,h,.094)
 for i in [-1,1]:e.box(tint,x+i*(w*.5-.042),z+.5*h,b+.042,.084,h,.056)
 e.use(2,'Louvre transoms')
 for j in [0,.341,.658,1]:e.box(tint,x,z+j*h,b+.057,w,.072,.085)
 e.use(3,'Sloping shutter blades')
 for j in range(round(h/.104)):
    e.box(tint,x,z+(j+.5)*.104,b+.076,w-.114,.039,.082)
def sashdoor(e,x,b,z,w,h,open=True,cream=False):
 tint='ede5d23' if cream else '79513b3'
 e.use(1,'Teak casements')
 e.box(ebony,x,z+h*.5,b,w+.155,h+.209,.163)
 e.box('493c2e1',x,z+h*.5,b+.082,w,h,.033)
 for i in [-1,1]:
    e.box(ivory,x+i*(.5*w+.077),z+.5*h,b+.119,.153,h+.174,.188)
    if open:
       louvre(e,x+i*(.5*w+.436),b+.083,z,w*.39,h,tint)
       e.use(2,'Door rails')
       for j in range(3):e.box(ivory,x+i*(j+.5)*.162*w,z+h*.489,b+.122,.037,h,.056)
    else:louvre(e,x+i*(.251*w),b+.154,z,w*.473,h,tint)
 e.box(ivory,x,z+h+.063,b+.13,w+.219,.135,.215)
 e.use(2,'Ventilating transom')
 if open:
    for j in range(1,5):e.box(ivory,x,z+.2*j*h,b+.124,w,.047,.077)
 e.box(ebony,x,z+h+.369,b+.084,w+.141,.444,.145)
 for j in range(13):e.box(cane,x+(j-6)*w/13,z+h+.362,b+.176,.043,.444,.051)
 e.box(pearl,x,z+h+.643,b+.159,w+.386,.157,.271)
def corbel(e,u,b,z,s):
 e.use(2,'Arcade • brackets')
 e.box(white,u+.131*s,z-.233,b,.322,.521,.197)
 e.box(white,u+.316*s,z-.077,b,.682,.166,.261)
 e.rod(white,(u+.087*s,b,z-.534),(u+.654*s,b,z-.118),.073,6)
 e.use(3,'Corbel • perforations')
 ring(e,ivory,u+.237*s,z-.256,b,.16,.046,.159,10)
def cord(e,u,b,z,w,h):
 e.use(1,'Veranda fence')
 for i in [0,.13,h-.062,h+.007]:e.box(pine,u,z+i,b,w,.049,.068)
 n=round(w/.235)
 for j in range(n+1):
   x=u+(j/n-.5)*w
   e.use(2,'Veranda fence • turned posts')
   e.box(pine,x,z+h*.5,b,.036,h,.036)
   if j%3==1:
     e.box(grey,x,z+.161,b,.066,.091,.068)
     e.box(grey,x,z+h-.178,b,.066,.091,.068)
   if j==n:continue
   e.use(3,'Veranda fence • pickets')
   X=x+.5*w/n
   for s in [-1,1]:
      e.rod(pine,(X,b,z+.175),(X+s*w/n*.49,b,z+.47),.012,4)
      e.rod(pine,(X,b,z+h-.134),(X+s*w/n*.49,b,z+.47),.012,4)
def veranda(e,n,w,d=3.086,third=False,base=True,gap=-1):
 # Axis +b towards the garden. One corridor wraps the corner on each floor.
 a=w/n
 for level in range(3 if third else 2):
    z=step+level*5.267
    e.use(0,'Garden loggias')
    e.box('d3c8b78',0,z-.204,d*.416,w+.091,.407,d+.93)
    e.box(pearl,0,z+4.976,d*.48,w+.066,.371,d+.638)
    if level==0:e.box(pearl,0,z-.393,d*.47,w+.107,.416,d+.59)
    fascia(e,0,d-.015,z+5.06,w+.147,True)
    for j in range(n+1):
       x=(j-n*.5)*a
       e.use(0,'Cast pillars')
       if level==0:
          e.box(white,x,z+2.274,d-.143,.529,4.742,.612)
          e.use(1,'Garden piers')
          e.box(alabaster,x,z+.219,d-.146,.647,.429,.731)
          e.box(ivory,x,z+.557,d-.146,.591,.199,.684)
          e.box(white,x,z+3.737,d-.139,.741,.241,.813)
          e.box(white,x,z+4.337,d-.143,.558,1.091,.626)
       else:
          e.box(white,x,z+2.343,d-.123,.241,4.732,.253)
          e.use(1,'Veranda post bases')
          e.box(white,x,z+.641,d-.137,.483,1.192,.489)
          e.box(pearl,x,z+1.219,d-.134,.536,.127,.542)
          e.box(white,x,z+4.574,d-.119,.323,.281,.326)
          if j>0:corbel(e,x-.12,d-.122,z+4.652,-1)
          if j<n:corbel(e,x+.12,d-.122,z+4.652,1)
       if j==n:continue
       u=x+.5*a
       if not (j==gap and not level) and base:
         sashdoor(e,u,-.027,z+.131,1.84,2.94,(j+level)%4!=1,not third)
       if level==0:
          # Shallow segmental, not a row of identical Roman arches.
          e.use(0,'Segmental arches')
          r=(a-.526)*.5
          for k in range(8):
             def h(i):return z+4.312-.506*(i/4-1)**2
             x0=u+(k/4-1)*r;x1=x0+r*.25
             poly(e,white,0,d-.143,.591,[(x0,h(k)),(x1,h(k+1)),(x1,z+4.797),(x0,z+4.797)])
          e.use(1,'Arch • neck moulding')
          e.arch(white,u,z+3.814,d+.13,r+.07,.604,.203,12,.097)
          if j%2==1:
             e.use(2,'Hanging lights')
             e.rod(coal,(u,d*.486,z+4.238),(u,d*.486,z+4.866),.014,4)
             lantern(e,u,d*.486,z+3.928,.722,False)
       else:
          cord(e,u,d-.125,z+.151,a-.348,.97)
          e.use(2,'Rattan blind')
          rise=.441+((j+level*2)%5==3)*1.19
          e.box(reed,u,z+4.559-rise/2,d-.281,a-.419,rise,.073)
          e.box(teak,u,z+4.547-rise,d-.259,a-.359,.099,.113)
          for s in [-1,1]:
             e.box(mahogany,u+s*(.292*a),z+4.529-rise*.5,d-.217,.031,rise+.207,.042)
             e.box(pearl,u+s*1.447,z+.473,d-1.27,.596,.856,.61,.079)
             e.box(white,u+s*1.447,z+.882,d-1.51,.693,.527,.167,.049)
 e.use(1,'Rainwater')
 for k in range(-1,n,3):
   if k<0:continue
   x=(k-.5*n)*a
   e.rod(grey,(x+.169,d+.238,.43),(x+.169,d+.238,10.898),.055,7)
   for j in range(4):e.box(white,x+.169,1.124+3.044*j,d+.228,.148,.061,.213)
def suites(e,n,L,D,bar=False,roofline=True):
 # Full width of the wing includes the street arcades.
 e.use(0,'Hotel wings')
 e.box(white,0,5.417,0,L,10.915,D-6.201)
 if roofline:
    hipped(e,0,0,10.836,L+.915,D+.563,2.571,max(1.126,L-D*.527),3.142,'9f4e307')
    e.box('6e55443',0,10.733,0,L+.711,.219,D+.559)
    for i in [-1,1]:
       e.use(1,'Veranda roof vents')
       e.box(wire,i*(L*.5-2.377),12.319,0,.687,1.825,.788)
       e.box(grey,i*(L*.5-2.377),13.237,0,.922,.18,1.021)
 for s in [-1,1]:
    edge=e.sub(0,s*(D/2-3.11),pi if s<0 else 0)
    veranda(edge,n,L,3.041,False,True)
    end=e.sub(s*L*.5,0,s*pi/2)
    for j in range(max(1,round((D-6.2)/5.181))):
       u=5.177*(j-(max(1,round((D-6.2)/5.181))-1)/2)
       for z in [1.469,6.846]:
          window(end,u,0,z,1.534,2.236,True,2,4,ivory,'5549361')
    if bar:
       end.use(0,'Corner parapets')
       end.box(white,0,11.206,-.213,D+.135,1.033,.429)
       pediment(end,0,-.153,11.571,D+.113,1.897,.349,white,pearl,False)
def palms(f):
 for s in [-1,1]:
    e=f.sub(16.888*s,-24.633,s*pi/2)
    veranda(e,8,36.596,2.961,True,False)
    for j in range(8):
       u=(j-3.5)*4.574
       for z in [.846,6.87,12.132]:
          if z<1 and abs(u*s+1.37)<2.43:continue
          sashdoor(e,u,0,z+.022,2.127,2.791,j%3==1,True)
    e.use(0,'Side fascia')
    e.box(white,0,16.723,1.371,37.176,.921,3.29)
    e.box(pearl,0,17.236,1.519,37.386,.16,3.42)
 # The paired low wings and the smaller museum/administration house.
 suites(f.sub(69.051,-24.264,-pi/2),13,77.916,19.67,True)
 suites(f.sub(38.219,-52.267),8,42.18,19.334)
 suites(f.sub(-33.651,-52.338),7,33.834,18.449)
 suites(f.sub(-36.817,-96.285,-pi/2-.043),11,57.063,20.201)
 suites(f.sub(-41.217,-3.866,pi/2-.043),7,33.444,21.487,True)
 # The main building contracts behind the suites at the pool courtyard.
 e=f.sub(.448,-86.483)
 e.use(0,'Main wing • suites')
 e.box(white,0,4.747,0,23.671,9.594,56.041)
 for s in [-1,1]:
    e.box(white,s*11.481,11.041,0,.674,3.652,56.041)
    e.box('b0a1868',0,10.249,s*19.263,20.631,1.65,16.151)
 e.box(white,0,7.811,25.719,33.452,15.805,7.068)
 for s in [-1,1]:
    veranda(e.sub(11.766*s,0,s*pi/2),10,49.037,3.002,False)
 for s in [-1,1]:hipped(e,s*12.776,0,11.173,4.647,53.524,1.034,.433,49.163,terra)
 e.use(0,'Portico • suites')
 for s in [-1,1]:e.box(white,s*12.774,11.174,0,4.501,.243,53.491)
 e.box(render,0,5.313,-29.668,8.735,10.826,8.913)
 for s in [-1,1]:
    wall=e.sub(s*9.569,-28.112,pi)
    for j in [-1,1]:
       for z in [.729,6.619]:
          sashdoor(wall,j*2.37,0,z,2.285,2.971,True)
 e.box('9480618',0,10.637,-30.013,9.216,.546,9.391)
 for u in [-1,0,1]:
    window(e.sub(0,-34.081,pi),u*2.734,0,6.513,1.37,2.603,True,2,4)
 # Low cross passage to the east garden. A separate opening in the colonnade
 # carries a full step-free path at lobby height.
 for s in [-1,1]:
    f.use(0,'Court crossings')
    f.box('dad4c08',s*19.342,.219,-23.261,6.263,.706,4.392)
    for j in range(3):
       f.box('c3b9a98',(22.613+j*.334)*s,.429-j*.133,-23.261,.35,.182,4.403)
    f.box('d3c9af8',s*14.991,.013,-21.44,12.376,.203,43.034)
def garden(f):
 f.use(0,'Court gardens')
 f.box('aaa0878',39.424,-.021,-13.442,45.887,.318,59.129)
 f.box('c2b29a8',39.933,.092,-23.295,40.623,.159,4.373)
 f.box('c0b4958',38.728,.078,-14.078,2.797,.176,55.359)
 f.box('75804720',39.842,.118,-7.631,33.091,.065,26.681)
 f.box('78804420',40.024,.12,-32.684,33.169,.061,13.541)
 f.box('c1b5998',39.298,.163,-11.026,2.752,.046,52.636)
 for u in [23.27,56.971]:
    f.box(edge,u,.167,-7.547,.147,.064,26.876)
    f.box(edge,u,.167,-32.588,.147,.064,13.701)
 f.box('b3a78c8',-24.935,-.011,-4.57,11.941,.29,73.788)
 f.box('b7a88a8',-23.988,.098,-23.289,12.787,.167,4.479)
 # Raised fern and rhapis beds in the shade of the arcades.
 for u,n in [(23.221,7),(56.626,7),(-23.617,7)]:
    for j in range(n):
       b=1.527-j*5.815
       if -26.5<b< -19:continue
       e=f.sub(u,b)
       e.use(1,'Potted palms')
       e.lathe('d7d4be15',0,0,[(.128,.359),(.377,.441),(.756,.633),(.878,.607)],14)
       e.lathe('53402b',0,0,[(.866,.586),(.882,.565)],13)
       e.lathe('b9b3a55',0,0,[(.627,.675),(.681,.694),(.733,.664)],13)

