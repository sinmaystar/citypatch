"""Steering controls, dashboard bezels and HVAC modules.

Column parts use coordinates relative to the tilted handwheel axis. Fixed
screens use the driver's eye point and the same meter and route UV layout.
"""
from skin import *
rimBlack=ink(0x292B2D,0,'Nappa rim',.518)
rimGrey=ink(0x54595A,0,'Grey Nappa',.597)
rimGrip=ink(0x242428,0,'Perforated rim',.591)
carbon=ink(0x2D2D31,0,'Woven carbon',.385)
pearl=ink(0xDDDCD8,0,'Warm porcelain',.434)
outline=ink(0x9A9EA3,3,'Satin bezel',.341,.623)
alloy=ink(0x777D83,3,'Tinted bezel',.337,.69)
band=ink(0x852D25,0,'Wheel marker',.463)
lamp=ink(0xB4C3C6,0,'Instrument markings',.258)
hot=ink(0xE35646,0,'Amber LED',.318)
ice=ink(0x4D9CB4,0,'Cool LED',.266)
gold=ink(0x938369,3,'Satin bronze',.327,.562)
maple=ink(0xA18066,0,'Brushed eucalyptus',.518)

def pad(k,c,p,axes,w,h,d,roundness=.399,n=16,cut=None):
    # Bevels of the wheel boss and recessed screens. The final cap is
    # planar so emissive displays lie a fraction of a millimetre above it.
    X,Y,Z=axes
    r=min(w,h)*.091
    def sample(t,j):
        s,b=cos(t),sin(t)
        off,surf=[(r*.883,-1),(0,-.634),(0,.294),(.315*r,.741),(r,1)][j]
        x=sign(s)*abs(s)**roundness*(w-off)
        y=sign(b)*abs(b)**roundness*(h-off)
        if cut:x,y=cut(x,y)
        return add(p,add(mul(X,x),add(mul(Y,y),mul(Z,d*surf))))
    us=linspace(0,tau,n)
    k.grid(c,us,range(5),sample,lambda a:sub(a,p))
    k.face(c,[sample(t,4) for t in us[:-1]],Z)
    k.face(c,[sample(t,0) for t in us[:-1]],mul(Z,-1))

def wheelGear(k,m,loc,X,Y,Z,C,r):
    wheel=m.id
    dual=wheel in ('ioniq5','fit','kona','evoque')
    track=wheel in ('huracan','amggt','gtr','gr86')
    ferrule=gold if wheel in ('es','alphard','e200') else alloy if wheel in ('altis','camry','prius','sienta','civic') else outline
    centre=wheel in ('mini','amggt','carrera','bmw3','e200','mazda3','cx5','gtr')
    pair=wheel in ('carrera','amggt','levorg','bmw3','cx5','golf','gr86','e200','es')
    shade=rimGrey if wheel in ('ioniq5','dolphin') else rimBlack
    def shape(t,v,slip=0):
        c,s=cos(t),sin(t);a=cos(v);b=sin(v)
        # The radial section and finger contact height are set by the
        # same 16.2 mm welt used as a hand target in the animator.
        flare=.0022*bell(abs(s)-.586,.106)
        y=(r+a*.0162)*s
        if track or dual or wheel in ('golf','seal','atto3'):
           floor=-r*(.878 if track else .911)-.0162*a
           y=.5*(floor+y+sqrt((floor-y)**2+.000086))
        x=(r+a*(.0162+flare))*c
        return loc(x,y,(.0162+flare*.547)*b+slip)
    def normal(t,v):
        return unit(cross(sub(shape(t+.002,v),shape(t-.002,v)),sub(shape(t,v+.002),shape(t,v-.002))))
    def leather(t,v):
        if track and abs(t-.5*pi)<.056:return band
        if .53<abs(cos(t)) and not dual:return rimGrip
        return shade
    k.use('Wheel rim / perforated leather and welt')
    k.pivot=3
    angles=combine(linspace(0,tau,56),[pi*.5-.048,pi*.5+.048] if track else [])
    k.grid(leather,angles,linspace(0,tau,10),shape,norm=normal)
    # A light, shallow edge catches the first-person highlight inside.
    for t in (0,pi):
       k.grid(carbon if not track else band,linspace(t-1.14,t+1.14,19),[2.36,2.459],
          lambda u,v:shape(u,v,.00067),Z,norm=normal)
    k.use('Airbag / bevel / horn and command pads')
    axes=(X,Y,Z)
    def bar(col,a,b,w,count=5):
       k.pipe(col,loc(*a),loc(*b),w,n=count)
    def box(col,x,y,z,w,h,d):
       k.box(col,loc(x,y,z),w,h,d,axes)
    def center(x,y):return (x*(.914+.129*step(-.057,.037,y)),y)
    w=.065 if centre else .077
    pad(k,shade,loc(0,-.004,.001),axes,w,.061,.028,.933 if centre else .494,20,None if centre else center)
    if wheel=='ioniq5':
       for j in (-1.5,-.5,.5,1.5):
          k.pipe(lamp,loc(.012*j,0,.028),loc(.012*j,0,.031),.0025,n=8,caps=True)
    elif wheel in ('model3','modely','civic','fit','vezel','evoque'):
       for j in range(4):
           box(ferrule,(j-1.5)*.012,-.002,.03,.008,.0028,.0019)
    else:
       # Neutral medallions keep manufacturer artwork out of the model.
       k.pipe(ferrule,loc(0,-.003,.0285),loc(0,-.003,.031),.020,.018,22,True)
       k.pipe(piano,loc(0,-.003,.03),loc(0,-.003,.0317),.015,n=18,caps=True)
       if m.sport or centre:
          for s in (-1,1):bar(gold if m.sport else ferrule,(-s*.009,.004,.032),(s*.003,-.012,.032),.0015)
       else:
          for s in (-1,1):bar(ferrule,(s*.012,.001,.032),(0,-.007,.032),.0015)
    # Swept spokes widen at both roots, leaving room for thumbs at 10:2.
    for s in (-1,1):
       for j in (0,1):
          if j and dual:continue
          if j and not pair and s<0:continue
          def spoke(t,u):
             d,c=[(-1,-.018),(-1,.001),(-.924,.008),(-.799,.012),(.748,.013),(.882,.011),(1,.002),(1,-.018),(-1,-.018)][u]
             if not j:
                y=mix(-.012,-.017 if not track else -.009,t)
                return loc(s*mix(.052,r-.003,t),y+d*(.032-.014*sin(t*pi)-.004*t),c-.008*t)
             x=s*mix(.046,.016,t) if pair else 0
             w=.012+.008*cos(2*pi*t)+(.013 if not pair else 0)
             return loc(x+w*d,-mix(.037,r*(.878 if track else .935),t),c-.01*t)
          k.grid(lambda t,u: ferrule if (2<u<3 or j and 4<u<5) else carbon if j else rimBlack,[0,.216,.583,.861,1],range(9),spoke,Z)
       x=s*.107
       pad(k,piano,loc(x,-.013,.012),axes,.035,.0185,.0045,.338,8)
       if wheel in ('model3','modely'):
          bar(ferrule,(x-.013,-.014,.015),(x+.013,-.014,.015),.0062,10)
       else:
          for a in (-1,1):
             box(detail,x+s*.008,-.013+.0073*a,.017,.027,.011,.0023)
             box(lamp,x+s*.007,-.013+.0073*a,.0184,.006,.00135,.0009)
             if a==1:box(lamp,x+s*.007,-.013+.0073*a,.0184,.00135,.006,.0009)
          box(ferrule,x-s*.016,-.012,.018,.008,.018,.0038)
          for n in (-1,0,1):
             box(black,x-s*.016,-.012+.0039*n,.0202,.006,.0012,.001)
       if track or pair:
          k.pivot=0
          pad(k,ferrule,loc(.119*s,.046,-.052),axes,.013,.044,.006,.516,8)
          box(black,.119*s,.065,-.045,.011,.002,.001)
          if s>0:box(black,.119*s,.065,-.045,.002,.011,.001)
          k.pivot=3
    k.pivot=0

def controls(m,k,top,ztip,x,wy,wz,tft):
    # Driver display is fitted relative to the projected rim, so the hub
    # does not obscure the current speed at the driver's eye position.
    unit=m.id
    eye=m.coord('eye')
    X=RIGHT;Y=UP;Z=BACK
    q=ztip+.036
    dial=eye[1]+(wy+.098-eye[1])*(eye[2]-q-.029)/(eye[2]-wz)
    screens=[]
    width=m.narrow-.073
    def screen(x,y,z,w,h,theta,channel,case=obsidian,bezel=piano):
       axes=(X,(0,cos(theta),-sin(theta)),(0,sin(theta),cos(theta)))
       o=(x,y,z)
       pad(k,case,o,axes,w*.5+.017,h*.5+.017,.019,.265,12)
       pad(k,bezel,add(o,mul(axes[2],.022)),axes,w*.5+.011,h*.5+.011,.004,.25,12)
       k.face(tft,[add(add(add(o,mul(axes[2],.0275)),mul(X,a*w*.5)),mul(axes[1],b*h*.5)) for a,b in ((-1,-1),(1,-1),(1,1),(-1,1))],
         axes[2],[(a,b+channel) for a,b in ((0,0),(1,0),(1,1),(0,1))])
       screens.append((x,y,z-m.z0,w,h,theta))
    def band(c,W,offset,h,d=.007):
       def stripe(u,v):
          return (u,top+offset+v*h-.008*abs(u),ztip+d-.038*(1-(u/width)**2))
       k.grid(c,linspace(-W,W,26),[-.5,.5],stripe,BACK)
    def box(c,a,b,d,w,h,l):
       k.box(c,(a,b,d),w,h,l)
    def vent(x,y,z,w,h=.054):
       box(black,x,y,z,w,h,.038)
       for i in (-1,0,1):box(alloy,x,y+.25*h*i,z+.022,w-.01,.0031,.008)
       box(machine,x,y,z+.028,.023,.009,.011)
    def radial(x,y,z,r):
       # Recessed radial vanes, lip and a central thumb lever.
       def ring(t,v):
           a,b=[(1,0),(1,.012),(.947,.016),(.791,.015),(.764,-.003)][v]
           return (x+a*r*cos(t),y+a*r*sin(t),z+b)
       k.grid(lambda t,v: carbon if v<1 else alloy if v>3 else outline,
          linspace(0,tau,16),range(5),ring,BACK)
       k.face(void,[ring(t,4) for t in linspace(0,tau,14)[:-1]],BACK)
       for t in linspace(0,tau,7)[:-1]:
          a=(x+.141*r*cos(t+.397),y+.141*r*sin(t+.397),z+.011)
          b=(x+.79*r*cos(t),y+.79*r*sin(t),z-.002)
          k.pipe(alloy,a,b,.00175,n=3)
       k.pipe(outline,(x,y,z+.003),(x,y,z+.022),.007,.005,9,True)
    def switches(y,z,span=.286,knobs=True):
       pad(k,piano,(0,y,z),(X,Y,Z),span*.53,.026,.006,.31,8)
       for j in range(-3,4):
          a=span*.097*j
          box(rimBlack,a,y,z+.009,.023,.025,.007)
          box(lamp if j else hot,a,y+.002,z+.013,.009,.0019,.001)
       for s in (-1,1):
          a=span*.423*s
          if knobs:
             k.pipe(outline,(a,y,z+.004),(a,y,z+.026),.021,.019,12,True)
             k.pipe(detail,(a,y,z+.024),(a,y,z+.027),.016,n=12,caps=True)
             box(hot if s>0 else ice,a,y+.011,z+.0278,.002,.006,.0017)
          else:box(outline,a,y,z+.009,.021,.022,.007)
    def binnacle():
       def f(t,v):
          # Padded eyebrow over the dials, with a separate sewn seam.
          return (x+.156*t,dial+.061-.033*abs(t)**4-.008*v, q+.011-.105*v-.018*abs(t)**2)
       us=linspace(-1,1,22)
       k.grid(rimBlack,us,[0,.066,.495,1],f,UP)
       k.grid(alloy,us,[0,.0037],lambda u,v:add(f(u,0),(0,-v,0)),BACK)
       k.grid(black,us,[0,.032],lambda u,v:add(f(u,1),(0,-v,0)),FRONT)
    k.use('Instruments / route and driver displays')
    centre=unit in ('model3','modely')
    linked=unit in ('ioniq5','e200','kona','bmw3','evoque')
    silver=unit=='ioniq5'
    turbine=unit in ('e200','amggt')
    if centre:
       band(maple,width-.009,-.066,.044,.029)
       band(black,width-.009,-.084,.016,.023)
       band(outline,width-.009,-.097,.004,.022)
       screen(.025,top-.041,ztip+.061,.364,.223,.259,1)
    elif linked:
       case=pearl if silver else piano
       h=.114
       # One long backing, with continuous satin surrounds common to the
       # two individual displays. Recess the lower row of vent controls.
       c=(x*.53,dial,q-.011)
       axes=(X,(0,cos(.216),-sin(.216)),(0,sin(.216),cos(.216)))
       pad(k,case,c,axes,.382,.084,.023,.29,16)
       screen(x,dial,q,.256,.097,.216,0,case,case)
       screen(.032,dial,q,.297,h,.216,1,case,case)
    else:
       screen(x,dial,q,.233,.094,.216,0)
       binnacle()
       if unit=='mini':
          p=(.014,top-.027,ztip+.012)
          A=(0,cos(.227),-sin(.227));B=(0,sin(.227),cos(.227))
          def circle(a,k):
             b,t=[(.158,-.01),(.157,.011),(.151,.025),(.144,.027),(.14,.018),(.094,.018)][k]
             return add(p,add(mul(X,b*cos(a)),add(mul(A,b*sin(a)),mul(B,t))))
          k.grid(lambda t,v: rimBlack if v<2 else outline if v<3 else ice if v<4 else piano,
           linspace(0,tau,32),range(6),circle,B)
          screen(.014,top-.02,ztip+.038,.216,.106,.227,1)
       elif unit=='carrera':
          screen(.006,top-.028,ztip+.043,.269,.112,.176,1,piano)
       elif unit in ('seal','atto3','dolphin'):
          screen(.012,top-.007,ztip+.039,.334,.189,.219,1,alloy)
       elif unit=='alphard':
          screen(.004,top-.027,ztip+.052,.329,.179,.258,1,piano)
       elif unit=='huracan':
          screen(.011,top-.041,ztip+.081,.218,.173,.337,1,piano)
       else:
          screen(.014,top+.013,ztip+.018,.289,.13 if m.ev else .161,.253,1)
    k.use('Air registers / climate / switchbank')
    if turbine:
       y=top-.199 if linked else top-.116
       for i in (-1.5,-.5,.5,1.5):radial(.092*i,y,ztip+.017,.042)
       for t in (-1,1):radial(t*(width-.098),top-.102,ztip+.025,.048)
       band(gold,width-.012,-.089,.004,.027)
       switches(y-.072,ztip+.022,.369,False)
    elif unit=='mini':
       for s in (-1,1):
          radial(.22*s,top-.059,ztip+.016,.043)
          radial(s*(width-.102),top-.076,ztip+.022,.045)
       switches(top-.197,ztip+.041,.321)
    elif unit=='huracan':
       for s in (-1,1):
          vent(s*(width-.116),top-.088,ztip+.013,.135)
          vent(s*.171,top-.081,ztip+.019,.079)
       switches(top-.178,ztip+.046,.262,False)
    elif centre:
       for s in (-1,1):vent(s*(width-.112),top-.143,ztip+.006,.183)
    elif linked:
       band(ice if not silver else outline,width-.012,-.077,.0043,.024)
       band(black,width-.026,-.109,.021,.014)
       for s in (-1,1):vent(s*(width-.126),top-.096,ztip+.011,.173)
       switches(dial-.137,ztip+.039,.332,False)
    elif unit=='civic':
       band(black,width-.009,-.107,.038,.025)
       band(alloy,width-.009,-.091,.004,.028)
       band(outline,width-.009,-.127,.003,.027)
       for a in (-.666,-.132,.113,.69):
          box(alloy,a,top-.112,ztip+.033,.006,.043,.036)
       switches(top-.184,ztip+.041,.312)
    else:
       offset=top-(.152 if unit=='carrera' or unit=='alphard' else .109)
       for s in (-1,1):
          vent(s*.099,offset,ztip+.001,.185,.038 if unit=='carrera' else .05)
          vent(s*(width-.136),top-.109,ztip+.014,.161)
       switches(offset-.064,ztip+.023,.346,unit not in ('carrera','alphard'))
       if unit=='carrera':
          band(alloy,width-.031,-.021,.009,.026)
          band(rimBlack,width-.034,-.039,.016,.016)
       elif m.high:band(gold if m.van else alloy,width-.023,-.063,.005,.011)
    m.spec['displays']=screens

