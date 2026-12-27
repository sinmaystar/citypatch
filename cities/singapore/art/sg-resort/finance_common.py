"""Facade, roof, lobby and planting tools for the Raffles Place towers.

All lengths in metres. Each mesh exported to the game is the same mesh
that is inspected in Cycles. The local origin is close to the quay.
"""
from workshop import *
from math import atan
from mathutils import Matrix
from collections import defaultdict
beachDistrict=os.environ.get('CITYPATCH_BEACH')=='1'
siteKey='beach' if beachDistrict else 'finance'
siteName='South Beach' if beachDistrict else 'Financial District'
letterSite='Beach Road' if beachDistrict else 'Raffles Place'
X,Z,Y=(-3000.,-2250.,2.) if beachDistrict else (-3400.,-860.,2.)
data={f['id']:f for f in json.loads((folder/(siteKey+'-map.json')).read_text())}
removed=set()
shots=[]
groups=[]
def point(x,z):return (x-X,z-Z)
def location(i):return point(data[i]['x'],data[i]['z'])
def ring(i):return clean([point(x,z) for x,z in data[i]['pts']])
def area(g):return sum(g[i-1][0]*b-z*g[i-1][1] for i,(z,b) in enumerate(g))*.5
def clean(g):
    out=[]
    for p in g:
        if not out or distance(out[-1],p)>.04:out.append(p)
    if distance(out[0],out[-1])<.04:out.pop()
    return out if area(out)>0 else out[::-1]
def distance(a,b):return hypot(b[0]-a[0],b[1]-a[1])
def mean(g):
    return tuple(sum(q)/len(q) for q in zip(*g))
def shape(p,pts):return clean([p(a,0,b)[::2] for a,b in pts])
def shrink(g,ratio,origin=None):
    x,z=origin or mean(g)
    return [(mix(x,a,ratio),mix(z,b,ratio)) for a,b in g]
def rect(p,w,d,x=0,z=0,bevel=0):
    a=x-w*.5;b=x+w*.5;c=z-d*.5;e=z+d*.5;r=bevel
    return shape(p,[(a+r,c),(b-r,c),(b,c+r),(b,e-r),(b-r,e),(a+r,e),(a,e-r),(a,c+r)])
def orient(k,theta=0):
    x,z=location(k)
    return pivot(x,0,z,theta)
def corner(p,dx,dz,a=0):
    x,_,z=p(dx,0,dz)
    u,_,v=p(dx+cos(a),0,dz+sin(a))
    return pivot(x,0,z,atan2(v-z,u-x))
def pairs(g):
    for j,a in enumerate(g):yield a,g[(j+1)%len(g)]
def edgePoint(a,b):
    x,z=a;u,v=b;w=hypot(u-x,v-z);theta=atan2(v-z,u-x)
    return pivot((x+u)*.5,0,(z+v)*.5,theta),w,theta
def faces(g,offset=0.):
    for a,b in pairs(g):
        p,w,theta=edgePoint(a,b)
        yield (p if not offset else corner(p,0,offset)),w,theta
def faceAt(g,a,limit=0.):
    return max((q for q in faces(g) if q[1]>=limit),key=lambda q:cos(q[2]-a))
def top(g,y):return [(x,y,z) for x,z in g]
def volume(g,y,b=0):
    if y-b<=.002:return
    assert len(g)>2
    barriers.append([round(b,3),round(y,3),[[round(x,3),round(z,3)] for x,z in g]])
def join(k,col,g,h,q,t):
    assert len(g)==len(q)
    for i,(a,b) in enumerate(pairs(g)):
        c=q[i];d=q[(i+1)%len(g)]
        k.polygon(col,(a[0],h,a[1]),(c[0],t,c[1]),(d[0],t,d[1]),(b[0],h,b[1]))
def wall(k,col,p,w,b,t,z=0.,x=0.):
    if t<=b or w<.016:return
    k.sheet(col,x-w*.5,x+w*.5,b,t,z,p)
def sill(k,col,p,w,y,depth,h,z=-.008,x=0.,end=False):
    # Visible three sides of a projecting spandrel extrusion.
    l=x-w*.5;r=x+w*.5
    if depth<=.016:
        wall(k,col,p,w,y-h*.5,y+h*.5,z,x)
        return
    v=z-depth;B=y-.5*h;T=y+.5*h
    wall(k,col,p,w,B,T,v,x)
    k.polygon(col,p(l,T,v),p(l,T,z),p(r,T,z),p(r,T,v))
    k.polygon(col,p(l,B,z),p(l,B,v),p(r,B,v),p(r,B,z))
    if end:
        for u in (l,r):k.polygon(col,p(u,B,v),p(u,T,v),p(u,T,z),p(u,B,z))
def mullion(k,col,p,x,l,h,w,d,z=-.018):
    u=x-.5*w;v=x+.5*w;t=z-d
    wall(k,col,p,w,l,h,t,x)
    if d>.012:
        for q in (u,v):k.polygon(col,p(q,l,t),p(q,h,t),p(q,h,z),p(q,l,z))
def lens(k,p,x,h,z,r=.11):
    k.rod(beacon,p(x,h,z),p(x,h+r*1.21,z),r,r*.763,6,True)
def rail(k,col,p,x1,x2,y,z,r=.039,posts=1.625):
    for h in (.638,1.137):k.rod(col,p(x1,y+h,z),p(x2,y+h,z),r)
    n=max(1,round(abs(x2-x1)/posts))
    seen=getattr(k,'railposts',None)
    if seen is None:k.railposts=seen=[]
    for j in range(n+1):
        q=mix(x1,x2,j/n)
        # Adjacent survey segments may share a terminal upright. This
        # includes corners where a small inboard offset leaves two posts
        # within one diameter, despite slightly different centre lines.
        if j==0 or j==n:
            a=p(q,y,z)
            if any(all(abs(t-s)<.081 for t,s in zip(a,b)) for b in seen):continue
            seen.append(a)
        k.rod(col,p(q,y,z),p(q,y+1.137,z),r)
def view(label,A,B,fov):
    shots.append((label,(A[0]-X,A[1]-Y,A[2]-Z),(B[0]-X,B[1]-Y,B[2]-Z),fov))

# Projection classes distinguish the cold laminated glass, externally
# shaded glazing, stone, metallic fins and the lettering at night.
smalt=surface('UOB / neutral insulated glazing',0x354752,51,.154,.447)
navy=surface('Maybank / indigo reflective units',0x244964,52,.119,.597)
shadow=surface('OCBC / recessed strip windows',0x262B2E,53,.238,.25)
silver=surface('OUB / silver blue glazing',0x536570,54,.13,.47)
quartz=surface('Republic / grey blue units',0x3D565C,55,.194,.418)
bottle=surface('Landscape / green edge glazing',0x375852,56,.186,.408)
dock=surface('Quay / cyan reflective units',0x236076,57,.146,.532)
cobalt=surface('MBFC / marine glazing',0x2E546F,58,.124,.611)
lobby=surface('Lobby / bronzed swing doors',0x2C3939,59,.101,.506)
onyx=surface('Shadow gap',0x21272B,60,.424,.084)
alba=surface('Off-white granite',0xD6D1C6,61,.54,.082)
warm=surface('Rosa granite',0xB9A397,61,.61,.061)
sandstone=surface('Concrete end walls',0xA59780,61,.725,.041)
granite=surface('Bush-hammered granite',0x8E8375,61,.642,.072)
panel=surface('Aluminium composite sheet',0xCDD3D6,62,.338,.407)
brightMetal=surface('Titanium frame',0xCED7D5,62,.296,.599)
glassFascia=surface('Spandrel glass',0x366376,62,.203,.532)
orange=surface('Red aviation paint',0xAE372B,62,.613,.059)
cover=surface('Inverted terrace paving',0x958F83,63,.774,.056)
charcoal=surface('Flat membrane',0x494B48,63,.727,.022)
beacon=surface('Aircraft obstruction beacon',0xF83317,64,.35,.091)
daylight=surface('Warm LED',0xFFD295,65,.331,.091)
whiteLed=surface('Cool profile',0xD6E9F3,65,.332,.08)
goldLeaf=surface('Golden sign box',0xF4BB37,66,.298,.072)
signRed=surface('Vermilion signage',0xD51E27,66,.271,.027)
signBlue=surface('Navy signage',0x0A3672,66,.253,.073)
grass=surface('Planted terrace',0x3F5935,67,.813,.053)
rim=surface('Brushed roof truss',0x909999,62,.451,.452)
basalt=surface('Stone parapet',0x64635E,61,.579,.132)
champagne=surface('Electrocoloured bronze',0xAB8A56,62,.31,.632)
basement=surface('Dark machine void',0x171F22,60,.498,.046)
slate=surface('Shadowbox',0x454D51,60,.351,.38)

def plant(P,x,y,z,k,s,h=None):
    a,b,c=P(x,y,z)
    palms.append([round(a,3),round(b,3),round(c,3),int(k),round(s,3),round(h if h is not None else s,3)])
def signs(text,P,y,z,w,h,x=0,style='way'):
    q=P(x,y,z)
    a=P(x+1,y,z)
    theta=atan2(a[2]-q[2],a[0]-q[0])
    lettering.append([text,[round(d,4) for d in q],round(theta,6),w,h,style])
def plantRoom(k,p,w,d,y,x=0,z=0,high=2.67):
    p=corner(p,x,z)
    k.box(slate,0,y+high*.5,0,w,high,d,p)
    k.box(rim,0,y+high+.164,0,w+.216,.313,d+.265,p)
    for u in (-1,1):
        for j in range(4):k.box(rim,0,y+.36+high*.223*j,u*d*.5,w,.156,.24,p)
    n=max(1,round(w/2.933));r=.369*min(d,w/n)
    for j in range(n):
        a=(j+.5)/n*w-w/2
        k.rod(basement,p(a,y+high+.301,0),p(a,y+high+.628,0),r,r*.922,12,True)
        k.rod(rim,p(a,y+high+.628,0),p(a,y+high+.698,0),r*.927,r*.916,12)
        k.rod(steel,p(a,y+high+.711,0),p(a,y+high+.745,0),r*.314,r*.319,9,True)
        for i in range(5):
            b=tau*i/5
            k.rod(steel,p(a,y+high+.691,0),p(a+r*.936*cos(b),y+high+.714,r*.936*sin(b)),.035)
def mask(core,extra=()):
    removed.update([core,*extra])
def nearby(core,r,rule=lambda f:True):
    return [k for k,v in data.items() if distance(location(core),location(k))<r and rule(v)]

# Floor courses share a Blender finish, but each riser has its own material
# index in the compact client. This keeps the interior and the blinds in
# register with the three-dimensional lintels irrespective of floor height.
courses={}
def glazing(finish,b,t,n):
    if not 51<=palette[finish][-1]<=59:return finish
    key=finish,round(b,3),round(t,3),n
    if key not in courses:
        i=len(materials);slot=72+len(courses)
        assert slot<=255 and i<=255
        materials.append(materials[finish]);names.append(names[finish])
        palette[i]=[*palette[finish][:3],slot]
        courses[key]=i
    return courses[key]
def floors():
    return [[palette[f][-1],b,round(n/(t-b),7)] for f,b,t,n in courses]

class Building:
    def __init__(self,name,core,extras=(),far=5400,trim=1570,detail=387):
        self.targets=sorted(set([core,*extras]))
        assert not removed.intersection(self.targets),name
        self.mark=len(barriers)
        mask(core,self.targets)
        self.k=Kit(name+' / silhouette',far)
        self.m=Kit(name+' / articulated facade',trim)
        self.f=Kit(name+' / closers',detail)
        self.name=name
    def end(self):
        layers=[self.k,self.m,self.f,*getattr(self,'extra',[])]
        for k in layers:k.finish()
        meshes=[k.name for k in layers if hasattr(k,'ob')]
        src=[{'key':i,'x':data[i]['x'],'z':data[i]['z'],'ground':data[i]['bed'],
              'height':data[i]['top'],'bot':data[i]['low']} for i in self.targets]
        shells=[[round(lo+Y,3),round(hi+Y,3),[[round(a+X,3),round(c+Z,3)] for a,c in g]]
                for lo,hi,g in barriers[self.mark:]]
        groups.append(dict(name=self.name,collection=self.name.split(' / ')[0],base=Y,meshes=meshes,
                           roof=max(h for _,h,_ in shells),source=src,volumes=shells))
    def skin(self,g,b,t,n,glass,spandrel,depth=.106,thick=1.03,bar=smoke,pitch=1.641,strip=.092,coverRoof=True,trim=True):
        for p,w,a in faces(g):
            self.curtain(p,w,b,t,n,glass,spandrel,depth,thick,bar,pitch,strip,trim)
        if coverRoof:self.k.cap(cover,g,t)
    def curtain(self,p,w,b,t,n,glass,spandrel,depth=.106,thick=1.03,bar=smoke,pitch=1.641,strip=.092,trim=True):
        h=(t-b)/n
        if h<.286 or w<.086:return
        wall(self.k,glazing(glass,b,t,n),p,w,b,t)
        if thick>0:
            for j in range(n):
                floor0=b+h*j
                sill(self.k,spandrel,p,w,floor0+thick*.5,depth,thick,-.021)
                if trim:wall(self.m,bar,p,w,floor0+thick,floor0+thick+.109,-depth-.042)
        if pitch>0:
            units=max(1,round(w/pitch))
            for j in range(1,units):
                x=w*(j/units-.5)
                mullion(self.m,bar,p,x,b,t,strip,min(.095,depth*.54+.018))
            mullion(self.m,bar,p,-w*.5+.041,b,t,.144,max(.093,depth))
    def roof(self,g,y,col=panel,depth=1.114,guard=False):
        self.k.cap(cover,g,y)
        for p,w,a in faces(g):
            self.k.box(col,0,y+depth*.5,.108,w+.129,depth,.265,p)
            self.m.box(rim,0,y+depth+.023,.107,w+.156,.095,.417,p)
            if guard and w>2.4:rail(self.f,brightMetal,p,-w*.5,w*.5,y+depth,.114)
    def base(self,g,b,t,glass=lobby,piers=panel,step=7.,doors=True,label='',depth=.473):
        for j,(p,w,a) in enumerate(faces(g)):
            wall(self.k,glass,p,w,b,t)
            sill(self.k,piers,p,w,t-.3,.281,.619)
            if w<1.:continue
            rows=max(1,round(w/step))
            door=doors and w>11.
            for i in range(rows+1):
                x=(i/rows-.5)*w
                if door and abs(x)<2.2:continue
                self.m.box(piers,x,(b+t)*.5,-.126,.483,t-b,depth,p)
            self.m.box(basalt,0,b+.382,-.014,w,.603,.194,p)
            for j in range(1,rows*4):
                x=w*(j/(rows*4)-.5)
                if door and abs(x)<2.36:continue
                mullion(self.f,brightMetal,p,x,b+.33,t-.581,.076,.073,-.041)
            for i in range(1,max(1,round((t-b)/2.59))):
                h=mix(b,t,i/max(1,round((t-b)/2.59)))
                self.f.box(rim,0,h,-.064,w,.087,.12,p)
            if not door:continue
            y=b+3.68
            self.m.box(steel,0,y,-1.421,6.72,.231,3.098,p)
            self.m.box(champagne,0,y+.051,-2.985,6.861,.194,.097,p)
            self.f.box(daylight,0,y-.138,-2.861,6.347,.048,.073,p)
            for i in range(4):
                x=1.042*(i-1.5)
                self.m.box(lobby,x,b+1.664,-.217,1.047,3.273,.23,p)
                self.m.box(brightMetal,x-.499,b+1.686,-.37,.051,3.301,.092,p)
                self.f.box(brass,x+(1 if i<2 else -1)*.417,b+1.209,-.432,.037,1.091,.069,p)
            if label:signs(label,p,y+.892,-.437,min(w*.82,10.645),1.036)
    def antenna(self,p,x,y,z,h=4.56):
        k=self.m
        k.rod(steel,p(x,y,z),p(x,y+h,z),.116,.055,6)
        lens(k,p,x,y+h,z,.117)
