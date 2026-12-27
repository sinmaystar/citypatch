"""Coachwork primitives and run-time packing. Coordinates are x right, y up,
z rearward from the foremost bumper. Amounts are metres, sRGB paint samples.
The renderer and Blender receive the same indexed triangles and normals."""
from math import *
from pathlib import Path
from functools import lru_cache
import json,struct,gzip
from array import array
BASE=Path(__file__).resolve().parent
OUT=BASE.parent.parent/'test'/'output'/'sg-cars'
OUT.mkdir(exist_ok=True,parents=True)
palette=[]
def ink(rgb,surface=0,name='',rough=.41,met=.08):
    key=(rgb,surface,name,rough,met)
    if key not in palette:palette.append(key)
    return palette.index(key)
def shade(c,p):
    rgb,s,name,r,m=palette[c]
    return ink(sum(min(255,round(((rgb>>i)&255)*p))<<i for i in (0,8,16)),s,name+' / tone',r,m)
def mix(x,y,t):return x+(y-x)*t
def clamp(t,a=0,b=1):return a if t<a else b if t>b else t
def lin(a,b,t):return clamp((t-a)/(b-a))
def smooth(t):return t*t*(3-2*t)
def step(a,b,t):return smooth(lin(a,b,t))
def bell(x,r):return exp(-(x/r)**2)
def linspace(a,b,n):return [mix(a,b,i/n) for i in range(n+1)]
def dot(a,b):return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
def unit(v):
    d=dot(v,v)**.5
    return (v[0]/d,v[1]/d,v[2]/d) if d>1e-10 else (0.,0.,0.)
def sub(a,b):return (a[0]-b[0],a[1]-b[1],a[2]-b[2])
def mul(a,t):return (a[0]*t,a[1]*t,a[2]*t)
def add(a,b):return (a[0]+b[0],a[1]+b[1],a[2]+b[2])
def interp(a,b,t):return (mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t))
def cross(a,b):return (a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
def sign(x):return 1 if x>=0 else -1
def combine(*samples):
    out=[]
    for v in sorted(set(x for s in samples for x in s)):
        if not out or abs(v-out[-1])>.00002:out.append(v)
    return out
def spline(points,end=False):
    # Monotonic cubic Hermite for body sections without overshoot.
    x,y=zip(*points)
    h=[x[i+1]-x[i] for i in range(len(x)-1)]
    slope=[(y[i+1]-y[i])/s for i,s in enumerate(h)]
    scale=[slope[0] if end else 0]+[
        0 if b*a<=0 else (3*(h[i]+h[i+1]))/((2*h[i+1]+h[i])/a+(h[i+1]+2*h[i])/b)
        for i,(a,b) in enumerate(zip(slope,slope[1:]))]+[slope[-1] if end else 0]
    @lru_cache(4096)
    def at(q):
        if q<=x[0]:return y[0]
        if q>=x[-1]:return y[-1]
        j=0
        while x[j+1]<q:j+=1
        t=(q-x[j])/h[j]
        return mix(y[j],y[j+1],smooth(t))+h[j]*t*(1-t)*((1-t)*scale[j]-t*scale[j+1])
    return at
def plane(points,u):
    if u<=points[0][0]:return points[0][1]
    for (q,a),(v,b) in zip(points,points[1:]):
        if u<=v:return mix(a,b,(u-q)/(v-q))
    return points[-1][1]
def cubic(a,b,c,d,k):
    h=1-k
    return h**3*a+3*h*h*k*b+3*h*k*k*c+k**3*d

UP=(0,1,0);DOWN=(0,-1,0);FRONT=(0,0,-1);BACK=(0,0,1);RIGHT=(1,0,0);LEFT=(-1,0,0)
paint=ink(0xFFFFFF,1,'Pearlescent basecoat',.215,.61)
flank=shade(paint,.953)
sill=shade(paint,.813)
glaze=ink(0x1E313A,2,'Laminated solar glass',.112,.3)
privacy=ink(0x151E27,2,'Privacy glass',.122,.29)
bright=ink(0xBBC1C7,3,'Burnished brightwork',.208,.815)
machine=ink(0x9099A1,3,'Diamond cut alloy',.31,.735)
silver=ink(0x69727B,3,'Graphite alloy',.325,.68)
mirror=ink(0xB4D2DD,3,'Mirror',.058,.989)
enclosed=ink(0x9FB6C8,9,'Rear view mirror',.078,.957)
kerbside=ink(0xAEC6CB,10,'Passenger mirror',.067,.961)
offside=ink(0xB4D2DD,11,'Driver mirror',.067,.961)
red=ink(0xCC1224,4,'Stop lens',.237,.18)
redBack=ink(0x861121,4,'Outer stop lens',.19,.26)
beam=ink(0xD8E6EA,5,'Bi LED projector',.188,.26)
guide=ink(0xEAFAFF,5,'Running light pipe',.196,.051)
amber=ink(0xFA9D24,6,'Indicator',.161,.36)
plate=ink(0xFFFFFF,7,'Registration',.438,.092)
black=ink(0x0F1216,0,'Satin black',.526)
obsidian=ink(0x161A1E,3,'Black chrome',.21,.582)
piano=ink(0x12191E,0,'Gloss black',.129,.341)
bead=ink(0x181B1E,0,'Rubber gasket',.57)
liner=ink(0x0C0E10,0,'Wheel well',.827)
void=ink(0x070A0B,0,'Intake',.881)
detail=ink(0x393F44,0,'Inlaid graphite',.361,.337)
graphite=ink(0x252A2E,0,'Grained trim',.564,.153)
tyre=ink(0x222426,0,'Sidewall',.711,.033)
tread=ink(0x191B1D,0,'Tread',.784,.024)
ceramic=ink(0x4E5253,0,'Brake disc',.46,.48)
lens=ink(0x34454F,3,'Projector reflector',.18,.474)
lacquer=ink(0x681721,0,'Smoked reflector',.227,.248)
belt=ink(0x535D61,0,'Weather strip',.442,.372)
chalk=ink(0xC3C9C2,0,'Instrument markings',.481)
def ccw(a,b,c):return cross(sub(b,a),sub(c,a))
class Part:
    def __init__(self,name,level):
        self.name=name;self.level=level;self.v=[];self.i=[];self.map={};self.pivot=0
        self.pieces=[];self.last=0
    def use(self,label):
        if self.pieces and self.pieces[-1][0]==len(self.i):self.pieces.pop()
        self.pieces.append((len(self.i),label))
    def count(self,lo,mid,hi):return (lo,mid,hi)[self.level]
    def vertex(self,p,n,c,uv=(0.,0.)):
        if dot(n,n)<.1:n=UP
        q=tuple(round(x*10000) for x in p)+tuple(round(x*32767) for x in n)+(c,self.pivot,round(uv[0]*255),round(uv[1]*127))
        a=self.map.get(q)
        if a is None:
            a=len(self.v)
            self.v.append(q)
            self.map[q]=a
        return a
    def tri(self,a,b,c):
        if a!=b and a!=c and b!=c:self.i.extend((a,b,c))
    def face(self,c,pts,aim=None,uv=None):
        a,b,d=pts[:3]
        n=unit(ccw(a,b,d))
        if dot(n,n)<.1:n=unit(ccw(pts[0],pts[-2],pts[-1]))
        if dot(n,n)<.1:return
        flip=aim is not None and dot(n,aim)<0
        if flip:n=mul(n,-1)
        ix=[self.vertex(p,n,c,(0.,0.) if uv is None else uv[j]) for j,p in enumerate(pts)]
        if flip:ix.reverse()
        for i in range(1,len(ix)-1):self.tri(ix[0],ix[i],ix[i+1])
    def grid(self,c,U,V,f,aim=None,smooth=True,norm=None,uv=None,panel=None):
        # A patch uses analytic normals where stamped or cut away. Otherwise
        # use centred tangents, independent of triangle winding and diagonal.
        W=len(U);H=len(V)
        p=[[f(u,v) for u in U] for v in V]
        if smooth:
            normals=[]
            for y,row in enumerate(p):
                this=[]
                for x,pt in enumerate(row):
                    hint=aim(pt) if callable(aim) else aim
                    if norm is not None:n=norm(U[x],V[y])
                    else:
                        l=sub(pt,row[x-1]) if x>0 else (0,0,0)
                        r=sub(row[x+1],pt) if x<W-1 else (0,0,0)
                        b=sub(pt,p[y-1][x]) if y>0 else (0,0,0)
                        t=sub(p[y+1][x],pt) if y<H-1 else (0,0,0)
                        n=unit(cross(add(unit(l),unit(r)),add(unit(b),unit(t))))
                    if hint and dot(n,hint)<0:n=mul(n,-1)
                    if not dot(n,n):n=unit(hint) if hint else UP
                    this.append(n)
                normals.append(this)
        for j in range(H-1):
            for i in range(W-1):
                col=c((U[i]+U[i+1])*.5,(V[j]+V[j+1])*.5) if callable(c) else c
                if col is None:continue
                ids=((j,i),(j,i+1),(j+1,i+1),(j+1,i))
                pts=[p[y][x] for y,x in ids]
                hint=aim(pts[0]) if callable(aim) else aim
                if not smooth:
                    self.face(col,pts,hint);continue
                code=self.pivot
                if panel is not None:self.pivot=4 if panel((U[i]+U[i+1])*.5,(V[j]+V[j+1])*.5) else 0
                a,b,d,e=[self.vertex(p[y][x],normals[y][x],col,uv(U[x],V[y]) if uv else (0.,0.)) for y,x in ids]
                self.pivot=code
                if hint and dot(add(ccw(*pts[:3]),ccw(pts[0],pts[2],pts[3])),hint)<0:b,e=e,b
                self.tri(a,b,d);self.tri(a,d,e)
    def box(self,c,p,w,h,d,axes=(RIGHT,UP,BACK),mask=63):
        def corner(a,b,q):
            return add(add(p,mul(axes[0],a*w*.5)),add(mul(axes[1],b*h*.5),mul(axes[2],q*d*.5)))
        for j in range(3):
            for s in (-1,1):
                if mask&(1<<(j*2+(s>0))):
                    pts=[]
                    for a,b in ((-1,-1),(1,-1),(1,1),(-1,1)):
                        q=[s,a,b]
                        pts.append(corner(*q[-j:],*q[:-j]) if j else corner(*q))
                    self.face(c,pts,mul(axes[j],s))
    def pipe(self,c,A,B,r,rr=None,n=6,caps=False):
        if rr is None:rr=r
        axis=unit(sub(B,A))
        u=unit(cross(UP if abs(axis[1])<.85 else FRONT,axis))
        v=cross(axis,u)
        a=[add(mul(u,cos(t)),mul(v,sin(t))) for t in linspace(0,tau,n)]
        pa=[add(A,mul(p,r)) for p in a]
        pb=[add(B,mul(p,rr)) for p in a]
        if caps:self.face(c,pa[:-1],mul(axis,-1));self.face(c,pb[:-1],axis)
        ix=[(self.vertex(pa[i],t,c),self.vertex(pb[i],t,c)) for i,t in enumerate(a)]
        for (p,q),(a,b) in zip(ix,ix[1:]):
            self.tri(p,a,b);self.tri(p,b,q)
    def ellipsoid(self,c,p,w,h,d,n=10,m=5,axes=(RIGHT,UP,BACK)):
        def uv(u,v):return add(add(mul(axes[0],w*cos(v)*cos(u)),mul(axes[1],h*sin(v))),mul(axes[2],d*cos(v)*sin(u)))
        self.grid(c,linspace(0,tau,n),linspace(-pi/2,pi/2,m),lambda u,v:add(p,uv(u,v)),lambda q:sub(q,p))
    def seal(self):
        # Drop zero-area triangles created by clipping horizontal creases to
        # a curved wheel aperture. Keep individual flat and curved normals.
        out=[];self.spans=[]
        for j,(idx,label) in enumerate(self.pieces):
            end=self.pieces[j+1][0] if j+1<len(self.pieces) else len(self.i)
            start=len(out)
            for t in range(idx,end,3):
                a,b,d=self.i[t:t+3]
                n=ccw(self.v[a],self.v[b],self.v[d])
                if dot(n,n)>0:out.extend((a,b,d))
            if len(out)>start:self.spans.append((start,len(out),label))
        self.i=out
        assert self.i and len(self.v)<65535,(self.name,len(self.v))
    def packed(self,centre=0):
        n=len(self.v)
        fields=list(zip(*self.v))
        if centre:fields[2]=[x-round(centre*10000) for x in fields[2]]
        inp=b''.join(array('h' if j<6 else 'B',values).tobytes() for j,values in enumerate(fields))
        return struct.pack('<II',n,len(self.i))+inp+array('H',self.i).tobytes()

