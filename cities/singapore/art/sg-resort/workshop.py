"""Editable, metre-based Blender model of Marina Bay Sands.

The Three.js scene uses X along the pier, Y up and Z towards the Gardens.
Only the conversion at the Blender boundary changes coordinate systems.
The same evaluated meshes that Cycles renders go through pack().
"""
from pathlib import Path
from math import cos,sin,tan,pi,tau,sqrt,atan2,hypot,radians,ceil,floor,exp
import json,bpy,base64,struct,zlib,os,sys
from mathutils import Vector
from mathutils.geometry import tessellate_polygon
folder=Path(__file__).resolve().parent
out=folder.parents[3]/'test'/'sg-build-output'/'resort'
out.mkdir(exist_ok=True,parents=True)
survey=json.loads((folder/'survey.json').read_text())
def clamp(n,a=0,b=1):return min(b,max(a,n))
def mix(a,b,k):return a+k*(b-a)
def blend(p,q,t):return tuple(mix(x,y,t) for x,y in zip(p,q))
def noise(n):
    u=sin(315.417*n+72.66)*19432.937
    return u-floor(u)
def spline(p,k):
    a=k*(len(p)-1)
    i=min(len(p)-2,max(0,int(a)))
    t=a-i
    def value(A,B,C,D):return B+.5*t*(C-A+t*((2*A-5*B+4*C-D)+t*(3*(B-C)+D-A)))
    return tuple(map(value,p[max(0,i-1)],p[i],p[i+1],p[min(i+2,len(p)-1)]))
def identity(x,y,z):return (x,y,z)
def pivot(x,y,z,theta=0):
    a,b=cos(theta),sin(theta)
    return lambda u,h,v:(x+u*a-v*b,y+h,z+u*b+v*a)
def to_blender(p):return (p[0],-p[2],p[1])
def from_blender(p):return (p[0],p[2],-p[1])
def linear(x):return ((x/255+.055)/1.055)**2.4 if x>10 else x/3294.6
def color(code):return [linear((code>>i)&255) for i in (16,8,0)]
palette={};materials=[];names=[]
def surface(label,rgb,mat=0,rough=.51,metal=.02):
    i=len(materials)
    m=bpy.data.materials.new(label)
    m.diffuse_color=(*color(rgb),1);m.use_nodes=True
    shader=m.node_tree.nodes['Principled BSDF']
    shader.inputs['Base Color'].default_value=m.diffuse_color
    shader.inputs['Roughness'].default_value=rough
    shader.inputs['Metallic'].default_value=metal
    materials.append(m);names.append(label)
    palette[i]=[(rgb>>16)&255,(rgb>>8)&255,rgb&255,mat]
    return i

# Fine baffles, reflective fins, rolled edges and broad ceramic surfaces
# use distinct finishes. Hand-set colours are display sRGB in both engines.
bone=surface('Warm precast concrete',0xDBD6C9)
pearl=surface('Ivory fluoropolymer',0xF0EEE4,0,.33,.16)
ecru=surface('Warm porcelain',0xE3DDC9)
edge=surface('Polished stainless arris',0xC0C5C0,2,.21,.68)
cool=surface('Powder coated brackets',0xAAB6BC,2,.38,.42)
bright=surface('Bright extruded aluminium',0xD2D9D5,2,.26,.51)
sand=surface('Light champagne cladding',0xCCBEA4,2,.34,.48)
smoke=surface('Powder coated silver',0x869399,2,.28,.49)
steel=surface('Titanium grey',0x657680,2,.31,.61)
deep=surface('Fin bracket shadow',0x293640,6,.47,.31)
jamb=surface('Dark bronze window frame',0x394B53,2,.29,.55)
bronze=surface('Aged brass',0x987650,2,.32,.56)
brass=surface('Brass edge trim',0xD9B784,2,.25,.64)
cedar=surface('Smoked hardwood',0x855C40,3)
teak=surface('Oiled decking',0x957559,3)
pale=surface('Bleached teak',0xAB9075,3)
towel=surface('Folded linen',0xF6EEDD)
ruby=surface('Wine canvas',0xA42A28)
ochre=surface('Rust canvas',0xCE503A)
under=surface('Underside shadow',0x716D64)
cut=surface('Recess in facade',0x1C2D34,6)
shadow=surface('Under eaves',0x444847,6)
pebble=surface('Roof terrace gravel',0x929187,12)
slate=surface('Arcade brushed granite',0x8E8C82,13)
tile=surface('Sandstone paving',0xC4B9A5,13)
seal=surface('Silver-fin edge',0xAABEC1,11,.18,.61)
grate=surface('Charcoal louvre',0x485051)
zinc=surface('Standing seam zinc',0xB7B8B2,2,.37,.31)
fin=surface('Low iron reflective fin',0x80A4AF,8,.11,.67)
green=surface('Polished glass edge',0x63868D,8,.13,.56)
screen=surface('Low emissivity glass',0x32556A,1,.14,.57)
glass=surface('Cobalt curtain wall',0x234961,1,.14,.47)
balcony=surface('Recessed balcony glazing',0x133447,1,.17,.4)
frost=surface('Laminated frosted glass',0x6C9099,1,.19,.38)
mist=surface('Rain glass',0x51757C,1,.19,.42)
atrium=surface('Atrium glass',0x375D6A,1,.14,.49)
lake=surface('Infinity pool',0x15AABC,4,.09,.24)
vines=surface('Garden edge',0x455D30,5)
leaf=surface('Broadleaf planting',0x66873D,5)
sage=surface('Fan palm canopy',0x537538,5)
shade=surface('Shaded planting',0x2A4624,5)
lamp=surface('Warm lamp',0xFFF0BC,7,.44,.02)
west=[surface('Room glass • %d'%j,x,10,.13+.01*(j%3),.53)
      for j,x in enumerate([0x193A4D,0x1B4258,0x1F4A60,0x294E62,0x305365,0x375767,0x435D68,0x4D626B])]
seam=[surface('West spandrel • %d'%j,x,2,.34,.39)
      for j,x in enumerate([0x354E5F,0x3D596B,0x5A7585,0x698694])]
rib=[surface('SkyPark soffit panel • %d'%j,x,2,.4,.32)
     for j,x in enumerate([0xC9C2B2,0xD3CCBE,0xD8D5C8,0xE5E2D6,0xEBE9E0])]

scene=bpy.context.scene
for ob in list(scene.objects):bpy.data.objects.remove(ob,do_unlink=True)
batches=[];palms=[];barriers=[];lettering=[]
class Kit:
    def __init__(self,name,radius=0,cast=True,export=True):
        self.name=name;self.radius=radius;self.cast=cast;self.export=export
        self.verts=[];self.faces=[];self.mats=[];self.smooth=[]
        batches.append(self)
    def polygon(self,c,*p):
        k=len(self.verts)
        self.verts.extend(p);self.faces.append(tuple(range(k,k+len(p))))
        self.mats.append(c);self.smooth.append(False)
    def patch(self,c,n,m,fn,smooth=True):
        base=len(self.verts)
        for j in range(m+1):
            for i in range(n+1):
                self.verts.append(fn(i/n,j/m))
                if i*j:
                    k=len(self.verts)-1
                    self.faces.append((k-n-2,k-n-1,k,k-1))
                    self.mats.append(c((i-.5)/n,(j-.5)/m) if callable(c) else c)
                    self.smooth.append(smooth)
    def box(self,c,x,y,z,w,h,d,p=identity,caps=True):
        a,b=x-w*.5,x+w*.5;l,r=z-d*.5,z+d*.5
        Y,U=y-h*.5,y+h*.5
        pts=[p(a,Y,l),p(b,Y,l),p(b,Y,r),p(a,Y,r),p(a,U,l),p(b,U,l),p(b,U,r),p(a,U,r)]
        for k in range(4):
            q=(k+1)%4
            self.polygon(c,pts[k],pts[k+4],pts[q+4],pts[q])
        if caps:
            self.polygon(c,*pts[:4]);self.polygon(c,*pts[7:3:-1])
    def sheet(self,c,l,r,b,h,z,p=identity):
        self.polygon(c,p(l,b,z),p(l,h,z),p(r,h,z),p(r,b,z))
    def cap(self,c,xy,y):
        ring=[Vector((x,-z,y)) for x,z in xy]
        for tri in tessellate_polygon([ring]):
            self.polygon(c,*(from_blender(ring[i] if isinstance(i,int) else i) for i in tri))
    def shaft(self,c,xy,b,t,roof=None):
        for i,p in enumerate(xy):
            a=xy[i-1]
            self.polygon(c,(a[0],b,a[1]),(a[0],t,a[1]),(p[0],t,p[1]),(p[0],b,p[1]))
        self.cap(c if roof is None else roof,xy,t)
    def rod(self,c,a,b,r,end=None,sides=4,caps=False):
        if end is None:end=r
        delta=Vector(b)-Vector(a)
        if delta.length<.0001:return
        v=delta.normalized()
        u=Vector((v.z,0,-v.x))
        if u.length<1e-3:u=Vector((1,0,0))
        else:u.normalize()
        w=v.cross(u)
        base=len(self.verts)
        A=Vector(a);B=Vector(b)
        for i in range(sides):
            t=tau*(i+.5)/sides
            d=u*cos(t)+w*sin(t)
            self.verts.extend([tuple(A+d*r),tuple(B+d*end)])
        for i in range(sides):
            k=base+i*2;j=base+(i+1)%sides*2
            self.faces.append((k,j,j+1,k+1));self.mats.append(c);self.smooth.append(sides>4)
        if caps:
            self.faces.extend([tuple(base+i*2 for i in reversed(range(sides))),tuple(base+i*2+1 for i in range(sides))])
            self.mats.extend([c,c]);self.smooth.extend([False,False])
    def rail(self,c,n,r,fn,sides=4):
        a=fn(0)
        for i in range(1,n+1):
            b=fn(i/n)
            self.rod(c,a,b,r,sides=sides)
            a=b
    def finish(self):
        if not self.verts:return
        data=bpy.data.meshes.new(self.name)
        data.from_pydata([to_blender(p) for p in self.verts],[],self.faces)
        mats=sorted(set(self.mats))
        for i in mats:data.materials.append(materials[i])
        reverse={m:i for i,m in enumerate(mats)}
        data.polygons.foreach_set('material_index',[reverse[m] for m in self.mats])
        data.polygons.foreach_set('use_smooth',self.smooth)
        data.update()
        self.ob=ob=bpy.data.objects.new(self.name,data)
        coll_name=self.name.split(' / ')[0]
        coll=bpy.data.collections.get(coll_name)
        if not coll:
            coll=bpy.data.collections.new(coll_name)
            scene.collection.children.link(coll)
        coll.objects.link(ob)
        ob['Detail range']=self.radius
        ob['Realtime shadows']=self.cast
        self.lookup=mats
        self.verts.clear();self.faces.clear();self.smooth.clear();self.mats.clear()
    def pack(self):
        """Flat corners and continuous shell normals survive the round trip.
        Per-piece origins allow 7.8 mm resolution on a 590 m site."""
        data=self.ob.data;data.calc_loop_triangles()
        location=[from_blender(v.co) for v in data.vertices]
        origin=[round((min(c)+max(c))*.5) for c in zip(*location)]
        assert max(abs(p[j]-origin[j]) for p in location for j in range(3))<512
        scale=128 if max(abs(p[j]-origin[j]) for p in location for j in range(3))<255 else 64
        # Optional fine grid for small machined pieces viewed at arm's reach.
        if hasattr(self,'units'):
            scale=self.units
            assert max(abs(p[j]-origin[j])*scale for p in location for j in range(3))<32767
        coords=[tuple(round((p[j]-origin[j])*scale) for j in range(3)) for p in location]
        sn=lambda n:tuple(round(clamp(v,-1,1)*127) for v in from_blender(n))
        normals=[sn(v.normal) for v in data.vertices]
        faces=[sn(p.normal) for p in data.polygons]
        buf=bytearray();indices=[];used={}
        for t in data.loop_triangles:
            flat=None if t.use_smooth else faces[t.polygon_index]
            mat=self.lookup[t.material_index]
            tri=[]
            for i in t.vertices:
                key=(*coords[i],*(flat or normals[i]),mat)
                k=used.get(key)
                if k is None:
                    k=used[key]=len(used)
                    buf.extend(struct.pack('<hhhbbbB',*key))
                tri.append(k)
            if len(set(tri))==3:indices.extend(tri)
        count=len(used);wide=count>=65536
        encoded=struct.pack('<'+str(len(indices))+('I' if wide else 'H'),*indices)
        print('Build',self.name,count,len(indices)//3,'tris',end=' • ',flush=True)
        compact=zlib.compress(buf+encoded,6)
        print(len(compact)//1024,'KiB',flush=True)
        return [self.name,self.radius,self.cast,origin,scale,count,len(indices),base64.b64encode(compact).decode()]
def export(filename='sands',shading=None,extra=None,select=None):
    for kit in batches:kit.finish()
    content=[kit.pack() for kit in batches if kit.export and hasattr(kit,'ob') and (select is None or select(kit.name))]
    name=folder/(filename+'.js')
    tmp=name.with_suffix('.new')
    ao=shading() if shading else []
    with tmp.open('w') as fp:
        fp.write('// Generated in Blender by cities/singapore/art/sg-resort. Local coordinates in metres.\n')
        records=[('palette',list(palette.values())),('trees',palms),('volumes',barriers),('signs',lettering),('shading',ao),('geometry',content)]
        for key,value in records+list((extra or {}).items()):
            fp.write('export const '+key+'='+json.dumps(value,separators=(',',':'),ensure_ascii=False)+'\n')
    os.replace(tmp,name)
    print('Packed %s • %.2f MiB'%(name.name,name.stat().st_size/1048576),flush=True)
