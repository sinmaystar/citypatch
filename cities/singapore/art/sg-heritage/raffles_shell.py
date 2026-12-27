"""Beach Road. White stucco, cut stone, fanlights and the paired iron porch."""
from civic import *
white='edece65';pearl='e5e3dc5';shade='c7c7bd5';chalk='f7f4ee5';render='e4e3dc'
band='d7d4cc5';sable='302e2c3';mahogany='5738293';ivory='ede3cc3';coal='2a302e2'
glass='433c331';teak='8357373';sableglass='342e291';ball='c4a9732'
wire='555c5d2';bronze='9578582';vein='ada7975';cyan='4d77662'
terra='a2583c7';warm='ffdd9c4';shadow='3c423f'
frontPlaster='f7f3e85'
sashIvory='dfd2b43'
porchStone='cfbfaa8'
carpet='903f373'
tile='e8e5d68';basalt='88857c8'
step=.568;bay=4.162
BEACH_RIDGE=21.826
CORNER_RIDGE=19.744

def fascia(f,u,b,z,w,thin=False,external=False):
 f.use(0,'Beach Road cornices' if external else 'Slab and cornice')
 if external:f.part.ambient_bake=.41
 f.box(frontPlaster if external else pearl,u,z-.116,b,w,.489,.561)
 f.use(1,'Projecting mouldings').box(white,u,z+.128,b+.091,w+.103,.122,.645)
 f.box(chalk,u,z+.213,b+.164,w+.15,.076,.66)
 f.box(white,u,z-.371,b+.033,w+.018,.071,.473)
 if not thin:
    f.use(2,'Bed mouldings').box(shade,u,z-.098,b+.169,w+.084,.086,.298)
    f.box(white,u,z-.029,b+.179,w+.108,.061,.332)
    f.box(chalk,u,z-.472,b+.069,w+.041,.091,.322)
    f.box(pearl,u,z-.602,b,w,.056,.346)
    f.use(3,'Cornice dentils')
    n=int(w/.277)
    for i in range(n):f.box(white,u+w*((i+.5)/n-.5),z-.244,b+.298,.144,.187,.137)

def fanlight(f,u,b,z,r=1.,h=None,colour=ivory,pane=sableglass,n=8,lod=1):
 h=r if h is None else h
 f.use(lod,'Glazed lunette')
 f.arch(pane,u,z,b,r,h,.104,n=n*2,fill=True)
 f.arch(colour,u,z,b+.054,r+.059,h+.059,.128,n=n*2,wide=.119)
 f.use(min(3,lod+1),'Radial glazing bars')
 f.arch(colour,u,z,b+.071,r*.466,h*.466,.059,n=n+1,wide=.042)
 for j in range(1,n):
    a=pi*j/n
    f.rod(colour,(u+.061*cos(a),b+.068,z+.061*sin(a)),(u+r*cos(a),b+.068,z+h*sin(a)),.021,4)
 f.box(colour,u,z+.035,b+.06,r*2,.092,.132)

def window(f,u,b,z,w,h,lunette=False,n=1,sub=4,trim=ivory,pane=glass,level=1,reveal=False):
 # Sashes are recessed within their masonry surrounds, with transoms
 # standing proud of the glass and returning into the opening.
 f.use(level,'Rebates')
 if reveal:
   f.box(col(trim,.839),u,z+.5*h,b-.071,w+.168,h+.152,.069)
 else:
   f.box(col(trim,.719),u,z+.5*h,b+.014,w+.282,h+.292,.113)
 f.box(pane,u,z+h*.5,b+.092,w,h,.052)
 for side in (-1,1):
   f.box(trim,u+side*(w*.5+.045),z+h*.5,b+.134,.111,h+.132,.165)
   f.box(white,u+side*(w*.5+.132),z+h*.5,b+.182,.101,h+.242,.234)
 f.box(chalk,u,z-.076,b+.209,w+.386,.129,.315,.017)
 f.box(trim,u,z+h,b+.133,w+.093,.114,.132)
 f.use(min(3,level+1),'Timber sashes')
 for k in range(1,n+1):
   f.box(trim,u+w*(k/(n+1)-.5),z+.5*h,b+.127,.087 if k*2==n+1 else .039,h,.064)
 for j in range(1,sub):
   f.box(trim,u,z+h*j/sub,b+.134,w,.071 if j*2==sub else .042,.061)
 if lunette:
   r=w/2
   rise=r*.959
   fanlight(f,u,b+.079,z+h,r,rise,trim,pane,8 if w>1.14 else 4,level)
   f.use(level,'Moulded eyebrows').arch(white,u,z+h,b+.144,r+.208,rise+.224,.271,n=13,wide=.148)
   f.use(min(3,level+1),'Eyebrow key')
   f.taper(white,u,z+h+rise+.081,b+.222,.133,.287,.201,.219,.19)
   f.box(chalk,u,z+h+rise+.359,b+.184,.325,.074,.267)
 else:f.use(level,'Sash crowns').box(chalk,u,z+h+.125,b+.132,w+.399,.163,.229)

def panel(f,u,b,z,w,h,sill=True):
 f.use(1,'Plaster fillets')
 for i in [-1,1]:
   f.box(white,u+i*(w/2-.048),z+h*.5,b,.096,h,.112)
   if i>0 or sill:f.box(white,u,z+h*(i+1)*.5,b,w,.087,.117)
def front_sash(e,opening,u,z,w,h,lunette,n,rows):
 opening.append((u,z,w+.026,h,w*.4795 if lunette else 0))
 window(e,u,-.114,z,w,h,lunette,n,rows,sashIvory,'51473b1',reveal=True)


def front_light(e,x,z,tier,order,opening):
 def sash(u,w,h,lunette,n,rows):
   front_sash(e,opening,u,z,w,h,lunette,n,rows)
 if order=='central':
    sash(x,1.235,2.712,False,3,5)
    for i in [-1,1]:sash(x+1.31*i,.357,2.712,False,0,4)
    pediment(e,x,.031,z+3.241,3.071,.685,.238,white,pearl,False)
 elif tier==2:
    for i in [-1,0,1]:sash(x+i*1.074,.777,2.041,True,1,4)
    e.use(2,'Engaged string').box(white,x,z+2.049,.184,3.672,.112,.121)
 elif order=='normal':
    sash(x,1.631,2.089,True,3,4)
    for i in [-1,1]:
      sash(x+i*1.433,.379,1.976,False,0,4)
      e.use(2,'Fanlight side louvres')
      for j in range(5):
         w=.131*j
         e.box(ivory,x+i*(1.279+w),z+2.69,.101,.055,.698,.13)
    e.use(2,'Palladian imposts')
    for i in [-1,1]:e.box(chalk,x+i*1.486,z+2.135,.256,1.055,.13,.241)
    e.box(pearl,x,z+3.188,.109,3.851,.16,.286)
 else:
    sash(x,1.513,2.731,False,3,5)
    e.use(1,'Raised transoms').box(white,x,z+2.204,.212,1.708,.114,.105)


def painted_bay(e,left,right,bottom,top,depth,opening):
 # Solid returns wrap the sashes. The exterior paint no longer shares
 # a single baked shadow sample with the cornice across the whole hotel.
 e.use(0,'Punched stucco walls').part.ambient_bake=.13
 front=.045
 b=front-depth/2

 def panel(a,c,y,z):
   if c>a and z>y:
     e.box(frontPlaster,(a+c)/2,(y+z)/2,b,c-a,z-y,depth)

 cursor=left
 for u,z,w,h,rise in sorted(opening):
    r=w/2
    lo,hi=u-r,u+r
    mid=z+h
    panel(cursor,lo,bottom,top)
    panel(lo,hi,bottom,z)
    panel(lo,hi,mid+rise,top)
    if rise:
       for a,beta in [(0,pi/2),(pi/2,pi)]:
          points=[(r*cos(beta-(beta-a)*j/12),mid+rise*sin(beta-(beta-a)*j/12)) for j in range(13)]
          if not a:points.append((r,mid+rise))
          else:points.insert(0,(-r,mid+rise))
          poly(e,frontPlaster,u,b,depth,points)
    cursor=hi
 panel(cursor,right,bottom,top)


def pilaster(e,u,y,h,w=.39):
 e.use(1,'Pilasters').box(pearl,u,y+h*.5,.193,w,h,.262)
 e.use(2,'Entablature')
 for along,thick,expand in [(0,.181,.193),(.238,.085,.087),(h-.272,.236,.132),(h-.392,.071,.094),(h-.086,.112,.286)]:
    e.box(chalk,u,y+along,.224,w+expand,thick,.361)
 for j in [-1,0,1]:
    e.rod(white,(u+.083*j,.344,y+h-.363),(u+.137*j,.468,y+h-.169),.048,5,.071)
def upperwall(e,n,depth=.537):
 w=6*bay
 for i in [-3,-2,-1,0,1,2,3]:
    u=i*bay
    if abs(i)<2:
      for j in range(2):
        base=6.229+j*5.324
        e.use(0,'Colonnade pedestals').box(white,u,base+.397,.369,.671,.858,.592,.041)
        column(e,u,.468,base+.812,4.104,.236,white,False,'corinthian')
    else:
      for base in [6.096,11.431]:pilaster(e,u,base+.313,4.508)
 for i in range(6):
    u=(i-2.5)*bay
    for tier,z,bottom,top in [(1,7.24,5.415,11.346),(2,12.638,11.346,17.04)]:
      opening=[]
      front_light(e,u,z,tier,'central' if i in (2,3) else 'normal',opening)
      painted_bay(e,u-bay/2,u+bay/2,bottom,top,depth,opening)
 for z in [5.971,11.344,16.734]:fascia(e,0,.194,z,w+.174,external=True)
 for z in [5.975,11.34,16.73]:fascia(e,0,.554,z,2*bay+.828,external=True)
 # Pale inset field. Lettering is separate raised metal type.
 e.use(0,'Main sign').box(white,0,17.094,.67,8.77,.884,.624)
 e.use(1,'Beach Road lettering').label(coal,'RAFFLES   HOTEL',0,17.112,1.024,7.832,.39,.087,1.592)
 pediment(e,0,.542,17.804,9.014,2.661,1.019,chalk,pearl,False)
 for i in [-1,1]:
    for j in [1.5,2.5]:balusters(e,i*j*bay,.075,17.151,bay-.149,.883,'6764552',.226,2)
    for j in [1,2,3]:e.use(0,'Terrace plinths').box(white,i*j*bay,17.552,.021,.483,1.058,.593)
def passage(e,u,b,y=step,h=4.986,w=.721,d=.762):
 e.use(0,'Porch piers').part.ambient_bake=.39
 e.box(frontPlaster,u,y+h*.5,b,w,h,d,.017)
 for z,hh,plus in [(.253,.464,.164),(.596,.19,.119),(.749,.059,.135),(h-2.018,.114,.114),(h-1.812,.213,.203),(h-.215,.227,.118)]:
   e.use(1,'Porch blocks').box(white,u,y+z,b,w+plus,hh,d+plus,.026)
 e.use(2,'Porch trim').box(pearl,u,y+1.757,b,w+.119,1.683,d+.112,.06)
def foot_arcade(e):
 for j in range(-3,4):passage(e,j*bay,-.187,w=.803 if not j else .756)
 for j in range(6):arc(e,(j-2.5)*bay,-.187,3.759,(bay-.751)*.5,.78,white,5.715,.762)
 e.use(0,'Veranda ceiling').box('c9bda95',0,5.413,-2.19,25.406,.663,4.153)
 e.use(1,'Veranda beams')
 for i in range(-3,4):
    e.box('d9cfbe5',i*bay,5.05,-2.2,.191,.119,4.029,.027)
 e.use(0,'Entrance plinth').box('dccfc08',0,.256,-1.813,28.722,.618,4.873)
 # The central wall divides two red carpet entries, matching the porte cochere.
 for s in [-1,1]:
    u=s*bay*.5
    for j in range(4):
       b=1.469-j*.305
       y=.191+j*.112
       e.use(0,'Porch treads').box(porchStone,u,y,b,3.768,.112,.342,.019)
       e.use(1,'Porch runners').box(carpet,u,y+.06,b,2.572,.014,.341)
       e.box(carpet,u,y+.003,b+.175,2.572,.112,.015)
       for sign in [-1,1]:
         e.box('bd865c3',u+sign*1.207,y+.078,b,.031,.012,.304)
    e.use(1,'Long carpets').box(carpet,u,.581,-2.801,2.573,.026,6.361)
    for sign in [-1,1]:
      e.box('bd865c3',u+sign*1.207,.597,-2.801,.031,.011,6.3)
    for j in [1.5,2.5]:balusters(e,s*j*bay,.147,step+.123,bay-.65,.953,white,.223,2)
    e.use(0,'Porch plinth').box('ccc2b48',s*9.132,.309,1.172,9.597,.566,1.657)

def wing(f,s):
 # The end pavilions turn 45 degrees. Their short sides therefore
 # frame the central block from the porte cochere as well as the road.
 e=f.sub(s*3*bay,0,-s*pi/4)
 q=e.sub(s*2.881,0)
 r=e.sub(s*5.762,-4.141,s*pi/2)
 g=f.sub(s*17.451,-.891,-s*pi/4)
 g.use(0,'Corner rooms').box(render,0,11.188,0,5.691,11.376,8.203)
 g.use(0,'Veranda deck').box(white,0,5.407,0,5.843,.512,8.327)
 g.box('d1cabc8',0,.254,0,5.859,.623,8.331)
 for side,w in [(q,5.762),(r,8.282)]:
    for z in [5.971,11.344,16.734]:fascia(side,0,.063,z,w+.064,external=True)
    for k in [-1,1]:
       passage(side,k*(w*.5-.107),-.25,w=.617,d=.711)
       pilaster(side,k*(w*.5-.291),6.336,4.481,.424)
       pilaster(side,k*(w*.5-.291),11.652,4.567,.432)
    n=1 if w<6 else 2
    if n==2:passage(side,0,-.25,w=.576,d=.613)
    for j in range(n):
      x=((j+.5)/n-.5)*w
      arc(side,x,-.25,3.715,(w/n-.697)*.5,.652,pearl,5.771,.813)
      balusters(side,x,.121,.69,w/n-.653,.958,white,.244,2)
    lower=[];upper=[]
    if n==1:
       for j in [-1,1]:front_light(side,1.174*j,7.24,1,'end',lower)
       for j in [-1,0,1]:front_sash(side,upper,j*1.456,12.637,.887,2.123,True,1,4)
    else:
       for j in [-1,1]:
          front_sash(side,lower,j*w*.25,7.243,1.943,2.765,False,3,5)
          front_light(side,j*w*.25,12.649,2,'normal',upper)
       side.use(1,'Pavilion name').label(coal,'RAFFLES HOTEL',0,17.224,.327,5.924,.386,.063,1.34)
    painted_bay(side,-w/2,w/2,5.544,11.346,.866,lower)
    painted_bay(side,-w/2,w/2,11.346,17.064,.866,upper)
    side.use(1,'Roof coping').box(white,0,17.204,-.036,w,.758,.556)
    balusters(side,0,-.034,17.584,w,.718,'8c947c3',.235,2)
    for i in [-1,1]:side.use(0,'Parapet').box(white,w*.467*i,17.737,.01,.361,1.231,.51)
 hipped(g,0,0,18.447,6.174,8.587,CORNER_RIDGE-18.447,1.017,3.653,terra)
 g.use(1,'Vent').box('4637283',0,18.01,0,5.251,.842,7.416)
 g.box('805b433',0,18.384,0,6.084,.151,8.359)

