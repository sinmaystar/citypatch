"""Atrium and afternoon tea. Brass, plaster, marble, mahogany and cane."""
from raffles_iron import *
alabaster='edede85';snow='f6f5ed5';ebony='3828233';onyx='201b192'
lobbyFloor='eae3ce15';border='5140368';jade='4662595';claret='8738323'
steel='8889852';silk='ddcba4';citrine='d6c1792';sparkle='fff4dc4'
centre=-18.392
postB=[-7.09-j*4.52 for j in range(6)]
def chandelier(f):
 # Independent tiered crystal design, bounded by the luminaire's near
 # 5 m span. Black sentinels and crystal droplets create a dark silhouette
 # against the white galleries even if a light is below pixel size.
 e=f.sub(0,centre)
 e.use(1,'Chandelier • suspension')
 e.rod(onyx,(0,0,10.192),(0,0,16.512),.054,8)
 e.lathe(bronze,0,0,[(15.893,.104),(16.136,.184),(16.253,.521),(16.305,.751)],20)
 e.lathe(steel,0,0,[(6.238,.062),(6.679,.183),(7.431,.353),(7.781,.218),(8.141,.249),(8.38,.404),(8.593,.432),(8.821,.271),(9.329,.144),(9.611,.272),(10.11,.139),(10.295,.064)],20)
 for y,r in [(6.953,.35),(7.116,.529),(7.303,.631),(8.149,.39),(8.443,.512),(9.012,.443),(9.538,.363),(10.02,.277)]:
   e.lathe(onyx,0,0,[(y-.057,.694*r),(y-.012,r),(y+.06,r),(y+.106,.707*r)],20)
 def crystal(v,x,b,z,height,r,c='dad7c92'):
   v.lathe(c,x,b,[(z-height,.007),(z-height*.387,r),(z-height*.195,.829*r),(z,.011)],5)
 def beadlink(v,a,b,sag,N,pearls=True):
   def at(t):
     x,z,y=[l*(1-t)+r*t for l,r in zip(a,b)]
     return x,z,y-4*sag*t*(1-t)
   v.use(2,'Chandelier • swags')
   route(v,steel,[at(j/7) for j in range(8)],.018,4)
   if pearls:
     v.use(3,'Chandelier • octagon drops')
     for i in range(N):
        x,bp,z=at((i+.5)/N)
        crystal(v,x,bp,z+.045,.092,.044,'dedbd32' if i%4 else sparkle)
 for tier,(n,r,height,z,sag) in enumerate([(18,2.292,1.422,7.069,.542),(12,1.602,1.331,8.027,.431),(9,.952,1.077,8.961,.253)]):
   for j in range(n):
      a=tau*(j+tier*.243)/n
      v=e.sub(0,0,a)
      Y=z+height
      arm=[(.232,.061,.229),(.46,.025,.347),(.596,.018,.421),(.718,-.043,.357),(.78,-.062,.27),(.801,-.078,.166),(.872,-.088,.166),(.95,-.083,.225),(.983,-.079,.444),(1,-.061,.77)]
      v.use(1,'Chandelier • blown glass arms')
      route(v,steel,[(u*r,b,z+l*height) for u,b,l in arm],.029,5)
      v.lathe(onyx,r,-.061,[(Y-.341,.045),(Y-.278,.142),(Y-.241,.13),(Y-.211,.061),(Y-.152,.047)],10)
      v.lathe(sparkle,r,-.061,[(Y-.155,.046),(Y+.103,.041),(Y+.218,.009)],6)
      v.use(2,'Chandelier • onyx trimmings')
      crystal(v,.818*r,-.085,z+.201*height,.332,.061,onyx if j%3 else steel)
      crystal(v,r,-.061,Y-.29,.29,.052,steel)
      beadlink(v,(.17,0,10.049),(r,-.061,Y-.259),sag,14,j%2==0)
      t=tau/n
      beadlink(v,(r,-.061,Y-.213),(r*cos(t),-r*sin(t)-.061,Y-.213),.231,7)
      beadlink(v,(.051,0,6.591),(.786*r,-.083,z+.236),.145,11,tier==0)
 for i in range(26):
    v=e.sub(0,0,tau*i/26)
    v.use(2,'Chandelier • centre')
    crystal(v,.449,.0,7.141,.539,.054)
    crystal(v,.217,.0,6.844,.483,.061,onyx)
 e.use(2,'Chandelier • drop')
 crystal(e,0,0,6.587,.433,.147,steel)
def gallery(edge,span,n,h):
 # Panels of dark timber turned balustrades. White column shafts carry the
 # architrave independently of the teak handrails and spindle bases.
 for i in range(n):
    u=(i-(n-1)/2)*span
    balusters(edge,u,0,h+.128,span-.196,.963,mahogany,.161,2)
    edge.use(1,'Teak landings')
    edge.box(ebony,u,h+1.109,.026,span-.147,.132,.239)
    edge.box(sable,u,h+.333,.01,span-.177,.079,.174)
    edge.use(3,'Brass inlays').box(ball,u,h+1.107,.147,span-.124,.026,.033)
def entrance(f):
 f.use(0,'Polished marble').box(lobbyFloor,0,.194,-29.774,33.493,.748,52.55)
 f.use(1,'Marble runners')
 for i in [-1,1]:
    for u in [1.815,2.11,4.127,4.579,6.335,11.621]:
       f.box(border,i*u,.568,-19.033,.061 if u%1<.6 else .143,.014,29.314)
    for j in [0,1,2,3,4,5]:
       f.box('745a428',i*4.225,.567,postB[j],4.38,.011,.102)
 f.use(2,'Inlaid diamonds')
 for i in range(-7,8):
   for j in range(33):
     u=.793*i;b=-5.75-.836*j
     if abs(u)<1.722 and i!=0:continue
     if abs(u)>2.11 and (i+j)%2:continue
     f.sub(u,b,pi/4).use(2,'Inlaid diamonds').box('7365518',0,.566,0,.116,.016,.116)
 # The original tiled threshold rises three shallow treads. Both portals
 # use physical openings so the two red carpet paths enter the same hall.
 f.use(0,'Door head').box(alabaster,0,11.113,-4.523,12.648,12.27,.556)
 for s in [-1,1]:
   f.use(0,'Grand entry').part.ambient_bake=.42
   f.box('e5dbca5',s*10.212,2.835,-4.472,13.746,4.961,.473)
   f.use(0,'Door head')
   f.box(white,s*2.087,4.787,-4.424,2.793,1.072,.528)
   f.box(pearl,s*.415,2.776,-4.448,.834,4.922,.545)
   f.use(0,'Stepped lobby sill')
   f.box('b4a68f8',s*2.081,.589,-4.247,2.302,.04,.387,.019)
   f.use(1,'Lobby sill edging')
   for b in [-4.113,-4.38]:
      f.box('9b805e2',s*2.081,.611,b,2.284,.011,.027)
   for a in [0,pi]:
     e=f.sub(0,-4.45,a)
     fanlight(e,s*2.08,.301,3.86,1.332,1.026,sashIvory,'5040321',11)
     e.use(1,'Arched entry')
     e.arch(white,s*2.08,3.885,.293,1.473,1.224,.337,n=20,wide=.149)
     e.box(ivory,s*2.08,3.878,.337,2.807,.138,.187)
     for i in [-1,1]:e.box(white,s*2.08+i*1.292,2.176,.309,.137,3.467,.271)
     for x in [6.418,10.273,14.132]:
       window(e,s*x,.235,.819,2.19,2.866,True,3,5,ivory,'6656441')
   for i in [-1,1]:
      e=f.sub(s*2.082+i*1.224,-4.362,-i*1.491)
      hung_door(e,i)
   for u in [2.042,6.273]:
     for z in [7.112,12.542]:window(f.sub(0,-4.782,pi),u*s,0,z,1.912,2.772,True,3,5,ivory,'7267481')
 f.use(1,'Lintel detail').box(white,0,5.181,-4.793,13.499,.187,.428)
 for u in [-4.165,0,4.165]:
    f.use(1,'Threshold sconces').box('3937322',u,3.091,-4.106,.093,.611,.128)
    lantern(f,u,-3.776,3.328,.923)
def hung_door(edge,hinge):
 # The fixed leaves fold back against the returns. Both sides read
 # as joinery when the player turns around in the vestibule.
 x=hinge*.584
 edge.use(0,'Open teak leaves')
 for u in [x-.5,x+.5]:
    edge.box('79533a3',u,2.249,0,.168,3.217,.112,.021)
 for z,h in [(.776,.273),(1.535,.117),(3.728,.26)]:
    edge.box('9366493',x,z,0,.91,h,.115,.019)
 edge.box('67452e3',x,1.155,0,.879,.591,.097,.022)
 edge.box('514f461',x,2.591,0,.886,2.092,.038)
 for sign in [-1,1]:
    edge.use(1,'Teak raised panels')
    edge.box('a176513',x,1.149,sign*.067,.723,.464,.065,.031)
    edge.box('8260473',x,1.144,sign*.111,.598,.338,.035,.027)
    for y in [1.623,2.116,2.639,3.162,3.606]:
       edge.box('a27a543',x,y,sign*.041,.892,.049,.061,.011)
    edge.box('a27a543',x,2.602,sign*.041,.046,2.023,.061,.01)
    edge.use(2,'Brass pulls')
    edge.box('8d6c472',hinge*1.059,1.822,sign*.091,.059,.386,.042,.012)
    edge.rod(ball,(hinge*1.055,sign*.126,1.694),(hinge*1.055,sign*.126,1.973),.027,8)


def lobby(f):
 entrance(f)
 for s in [-1,1]:
    # Five tall bays on each side. The cross axis at the far end opens
    # into both garden wings. Doors under the balcony lead to lounges.
    x=5.337*s
    for j,b in enumerate(postB):
       column(f,x,b,step,4.719,.276,alabaster,False,'corinthian')
       column(f,x,b,5.951,5.041,.203,alabaster,False,'corinthian')
       column(f,x,b,11.266,4.817,.203,alabaster,False,'corinthian')
       for t in [-1,1]:
         if j in [0,5] or (j==2 or j==3) and t==s:column(f,x+t*.746,b,step,4.744,.239,alabaster,False,'corinthian')
       f.use(2,'Timber post caps')
       for h in [6.163,11.47]:
          f.box(mahogany,x,h+.405,b,.364,.988,.358,.048)
          f.box(ebony,x,h+.854,b,.482,.126,.463)
    e=f.sub(x,centre,-s*pi/2)
    for level in [5.958,11.268]:
       fascia(e,0,0,level-.15,23.939)
       gallery(e,4.52,5,level)
       e.use(1,'Mahogany fretwork')
       for j in range(5):
          u=(j-2)*4.52
          e.box(mahogany,u,level-.953,-.036,4.416,.104,.199)
          e.use(2,'Veranda soffit')
          for i in range(15):
             e.box(ebony,u+(i-7)*.254,level-.808,-.092,.089,.313,.142)
    fascia(e,0,-.036,16.271,24.421)
    f.use(0,'Salons').box(render,s*16.645,2.966,-12.658,.529,4.956,16.397)
    f.box(render,s*16.645,2.966,-41.721,.529,4.956,32.126)
    f.box(band,s*10.777,5.489,centre,10.882,.628,27.892)
    # Framed fanlights beyond the reading lounges. No artificial
    # curtains across the lateral passage leading into Palm Court.
    for i in range(6):
       b=postB[i]
       if -25.6<b< -20.714:continue
       column(f,s*10.121,b,step,4.684,.228,white,False,'ionic')
       e=f.sub(s*16.367,b,-s*pi/2)
       window(e,0,0,.947,2.162,2.776,True,3,5,ivory,'5760581')
    for j in range(5):
      e=f.sub(s*5.779,centre,-s*pi/2)
      x=(j-2)*4.52
      for z in [7.223,12.529]:window(e,x,0,z,1.651,2.658,True,3,5,ivory,'5b4f431')
    for i in [-1,1]:
       f.use(0,'Plaster coffer').box(pearl,s*2.86,16.071,centre+i*11.713,5.871,.57,.747)
 # Transverse balconies. A wider opening leads to the rear reception.
 for s in [-1,1]:
    e=f.sub(0,centre+s*11.339,pi if s==1 else 0)
    for z in [5.968,11.274]:
       fascia(e,0,.158,z-.128,11.129)
       gallery(e,3.463,3,z)
       for j in [-1,1]:column(e,j*1.734,.04,z,4.704,.206,snow,False,'corinthian')
    for j in [-1,1]:
       x=j*2.373
       arc(e,x,.069,3.722,1.783,.536,white,5.348,.958)
       column(e,j*4.467,.079,step,4.689,.197,snow,False,'ionic')
       column(e,j*.349,.074,step,4.689,.211,snow,False,'ionic')
    e.use(1,'Mahogany ceiling beam').box(mahogany,0,4.631,-.288,10.813,.251,.373)
 # Overhead rectangular coffers and the central rosette.
 f.use(1,'Coffered ceiling').box(snow,0,16.186,centre,11.329,.346,24.788)
 for x in [-4.917,-4.647,4.647,4.917]:
   f.box(white,x,15.928,centre,.112,.288,22.16)
 for j in range(6):
   f.box(pearl,0,15.985,postB[j],9.441,.229,.155)
 for j in range(5):
   b=(postB[j]+postB[j+1])*.5
   for s in [-1,1]:
     f.box('c9bba03',s*2.537,15.991,b,3.911,.031,3.941)
     f.box('e2d7c35',s*2.537,15.947,b,3.653,.071,3.703)
     f.use(2,'Diffusing panels')
     f.box('fff8e44',s*2.537,15.87,b,3.239,.093,3.291)
     for k in range(-2,3):
        f.box(pearl,s*(2.537+.632*k),15.805,b,.052,.064,3.362)
        f.box(ivory,s*2.537,15.807,b+k*.645,3.293,.069,.039)
 f.lathe(white,0,centre,[(15.824,.72),(15.846,1.414),(15.966,1.749),(16.131,1.773)],29)
 chandelier(f)


def reception(f):
 # Set back the high tea lounge and the end gallery behind the axial opening.
 # The hotel has a pair of interior corridors. The public crossing here stays open.
 f.use(0,'Services • pantry').box(white,0,8.629,-46.501,32.86,17.081,23.724)
 f.box(pearl,0,11.097,-32.918,11.713,11.723,4.488)
 f.box(alabaster,0,11.338,-6.263,11.713,11.834,1.156)
 f.box(ivory,0,5.435,-31.836,32.794,.607,6.871)
 f.box(ivory,0,5.384,-5.602,11.164,.649,2.45)
 for s in [-1,1]:
    for u in [s*3.456,s*7.239,s*10.924,s*14.469]:
       window(f,u,-34.54,.862,2.439,2.729,True,3,4,'ede6d33','51483e1')
       e=f.sub(u,-31.34,0)
       e.use(1,'End cabinets').box(mahogany,0,1.061,0,2.871,.964,.862,.087)
       e.box(lobbyFloor,0,1.531,.035,2.996,.081,.976,.033)
       e.box(ebony,0,.714,.049,2.976,.157,.921)
       for i in range(5):
         x=.557*(i-2)
         e.box(teak,x,1.132,.452,.465,.483,.053)
         e.box(mahogany,x,1.134,.474,.382,.397,.028)
         e.use(2,'Brass handles').box(ball,x,1.269,.502,.132,.029,.05)
 for b,ang in [(-30.538,0),(-6.923,pi)]:
   e=f.sub(0,b,ang)
   for z in [6.236,11.499]:
      for i in [-1,0,1]:
         u=i*3.472
         window(e,u,0,z+.742,2.113,2.772,True,3,5,ivory,'7460451')
         e.use(1,'Teak jalousie').box(mahogany,u,z+3.497,.199,2.279,.211,.252)
         for s in [-1,1]:
            e.box('a39a7a3',u+s*1.25,z+2.343,.15,.228,2.785,.179)
   if b< -20: continue
   e.use(1,'Clock • teak')
   e.box(ebony,0,5.206,.993,1.348,1.782,.36,.133)
   z=5.338
   ring(e,ball,0,z,1.243,.77,.127,.176,39)
   e.rod('f7edcb4',(0,1.2,z),(0,1.313,z),.673,36)
   e.use(2,'Clock • pointers')
   for j in range(12):
      a=tau*j/12
      e.rod(onyx,(.531*sin(a),1.329,z+.531*cos(a)),(.614*sin(a),1.329,z+.614*cos(a)),.022,5)
   for a,r in [(-1.134,.37),(.977,.511)]:e.rod(onyx,(0,1.355,z), (r*sin(a),1.355,z+r*cos(a)),.029,6,.011)
   e.rod(onyx,(0,1.34,z),(0,1.383,z),.076,9)
 # A mahogany dado and panelled skirting around the open archways.
 for s in [-1,1]:
    for b,w in [(-12.661,16.273),(-30.132,8.871)]:
       x=s*16.361
       f.use(1,'Gallery skirting')
       f.box(teak,x,.937,b,.231,.72,w)
       for z in [.651,1.333]:f.box(mahogany,x,z,b,.314,.107,w+.057)
       for j in range(round(w/.951)):
          f.box(ebony,x-.121*s,.974,b-w*.5+.898*j,.071,.628,.076)

def illumination(f):
 rig=bpy.data.collections.new('Inside • light through the clerestory and diffusers')
 bpy.context.scene.collection.children.link(rig)
 def lamp(name,loc,watts,colour,r,target=None,height=None):
   data=bpy.data.lights.new(name,'AREA' if target else 'POINT');data.energy=watts*.379;data.color=colour
   obj=bpy.data.objects.new(name,data)
   rig.objects.link(obj);obj.location=f.p(*loc)
   if target:
      obj.rotation_euler=(Vector(f.p(*target))-Vector(obj.location)).to_track_quat('-Z','Y').to_euler()
      data.shape='RECTANGLE';data.size=r;data.size_y=height or r
   else:data.shadow_soft_size=r
 gold=(1,.751,.43);cream=(1,.919,.81);sky=(.884,.942,1)
 lamp('Chandelier',(0,centre,8.866),1234,gold,1.796)
 for s in [-1,1]:
    for b in postB[1:5]:lamp('Reading lamp',(s*3.756,b,1.751),13.7,gold,.246)
 for j in range(6):
   a=tau*j/6
   lamp('Bracket',(2.125*cos(a),centre+2.125*sin(a),8.671),149,gold,.422)
 for b in [-11.077,-18.382,-25.237]:
    lamp('Indirect',(0,b,7.246),431,cream,4.392,(0,b,14.443),4.563)
    if b!= -18.382:lamp('Overhead',(0,b,15.759),243,cream,3.383,(0,b,.764))
 for s in [-1,1]:
   for j in range(5):
      b=postB[j]-2.26
      for z in [8.923,14.175]:
         lamp('Balcony lantern',(s*5.197,b,z),143 if z<11 else 128,cream,1.847,(s*1.193,b,z-2.37),2.732)
      lamp('Transmitted sky',(s*15.893,b,3.182),232,sky,2.277,(s*10.203,b,2.833),3.212)
      if not j%2:lamp('Lounge',(s*10.37,b,4.943),331,cream,3.677,(s*9.744,b,.827))
      lamp('Arcade',(s*5.022,b,4.217),115,gold,.562)
      lamp('Coffer',(s*2.3,b,15.6),126,cream,1.932,(s*4.913,b,14.851))
   for y in [8.513,14.355]:
      lamp('Clerestory',(0,centre+s*10.962,y),638,sky,7.837,(0,centre+s*6.177,y-3.13),3.171)
   lamp('Teahouse',(s*3.012,-31.751,4.963),187,cream,3.197,(s*2.971,-30.551,1.53))
   lamp('Entrance',(s*2.04,-4.89,2.682),188,sky,2.255,(s*2.037,-9.331,2.275),3.444)
   lamp('Porch lantern bounce',(s*2.09,-1.386,3.396),95,cream,1.674,
        (s*2.09,-4.242,.605),1.508)

