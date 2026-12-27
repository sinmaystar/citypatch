"""Cabin materials and a short-range hemispherical visibility bake.

Run in Blender for the final pack. The plain Python geometry preview uses
an analytical fill in the footwells and under the binnacle. Wheel and door
are separate trees to avoid baking a handle shadow onto stationary trim.
"""
from skin import *
try:
    from mathutils.bvhtree import BVHTree
    from mathutils import Vector
except ImportError:
    BVHTree=None

@lru_cache(256)
def finish(c):
    rgb,kind,name,rough,m=palette[c]
    # The runtime inside still uses the car's one material. The two byte
    # channels that would carry the plate UV store finish and occlusion.
    if kind in (8,9):return -1
    if 'LED' in name or 'Instrument markings' in name:return 6
    if 'eucalyptus' in name:return 3
    if 'Perforated rim' in name:return 7
    if 'leather' in name or 'aniline' in name or 'Nappa' in name:return 2
    if name in ('Gloss black','Black chrome'):return 5
    if m>.46:return 4
    if name in ('Intake','Satin black','Wheel well','Rubber gasket'):return 0
    return 1

def inside(k,m,count=32):
    wheel=m.coord('wheel')
    x,seat,z=m.coord('driverSeat')
    def ambient(v):
       px,y,pz=mul(v,.0001)
       fill=.53+.395*step(m.floor,seat+.31,y)
       # Upper door cards and the IP receive diffuse daylight from the
       # glass band. The lower dash and footwell pick up much less of it.
       fill+=.086*step(.64,m.narrow,abs(px))*step(seat-.1,seat+.42,y)
       if v[7]==3:fill=1.055
       return fill
    shade=bytearray(len(k.v))
    if BVHTree:
       # Sample the hemisphere with a cosine-weighted golden-angle spiral.
       # Half-width falloff favours seams and the backs of the spokes.
       F=tau*.38196601125
       samples=[(cos(i*F)*sqrt((i+.5)/count),sin(i*F)*sqrt((i+.5)/count),sqrt(1-(i+.5)/count)) for i in range(count)]
       a=[Vector(mul(p,.0001)) for p in k.v]
       vn=[Vector(mul(p[3:6],1/32767)) for p in k.v]
       for group in (0,3,4):
           tri=[k.i[i:i+3] for i in range(0,len(k.i),3) if k.v[k.i[i]][7]==group]
           if not tri:continue
           tree=BVHTree.FromPolygons(a,tri,all_triangles=True)
           ids=set(j for f in tri for j in f)
           radius=.087 if group==3 else .232
           for i in ids:
               n=vn[i]
               p=a[i]+.0018*n
               U=n.orthogonal().normalized()
               V=n.cross(U)
               occlusion=0
               for u,v,h in samples:
                   d=tree.ray_cast(p,U*u+V*v+n*h,radius)[3]
                   if d is not None:
                       t=1-d/radius
                       occlusion+=t*t*(2-t)
               shade[i]=round(127*(1-.847*occlusion/count))
    for i,v in enumerate(k.v):
        kind=finish(v[6])
        if kind<0:continue
        ao=clamp(round(ambient(v)*(shade[i] or 127)),19,154)
        k.v[i]=(*v[:8],round(255*kind/8),ao)

