"""Blender-native architecture for The Pinnacle @ Duxton.
Run in Blender background mode, after layout.py, from the game directory.
Use '-- lite' to export runtime mesh data only. Cycles uses the same solids,
with linked instances for the 44 floors, the promenade and sky gardens.
"""
import bpy,bmesh,sys,json,math,struct,gzip
import numpy as np
from mathutils import Vector,Matrix
from mathutils.geometry import tessellate_polygon
from math import pi,sin,cos
from pathlib import Path
HERE=Path(__file__).resolve().parent
TEMP=Path('test/output/sg-street/pinnacle')
DATA=json.loads((TEMP/'input.json').read_text())
palette=json.loads((HERE/'materials.json').read_text())
S=bpy.context.scene
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
origin=(-4530,0,-190)
lite='lite' in sys.argv
def objgroup(name,parent=None):
 c=bpy.data.collections.new(name)
 (parent or S.collection).children.link(c)
 return c
BASE=objgroup('Pinnacle | layered concrete and steel')
def color(rgb):
 def lin(v):return v/12.92 if v<.04045 else ((v+.055)/1.055)**2.4
 return [lin(int(rgb[i:i+2],16)/255) for i in [0,2,4]]+[1.]
MAT=[]
BRICK,PLAY_BLUE,WHITE_GRILL=range(30,33)
def brick_axes():
 tower=DATA['site']['towers'][2]
 return tower['x'],tower['z'],tower['ux'],tower['uz']

def material(name,rgb,id):
 m=bpy.data.materials.new('Duxton / '+name)
 m.diffuse_color=color(rgb)
 m.use_nodes=True
 tree=m.node_tree
 N=tree.nodes.new
 L=tree.links.new
 b=tree.nodes.get('Principled BSDF')
 p=b.inputs
 p['Base Color'].default_value=m.diffuse_color
 p['Roughness'].default_value=.71
 if id in [0,1,4,6,16,20,21,26,28]:
  p['Metallic'].default_value=.58
  p['Roughness'].default_value=.316
 if id in [12,22,23]:
  p['Metallic'].default_value=.714
  p['Roughness'].default_value=.098
  p['Coat Weight'].default_value=.681
  p['Coat Roughness'].default_value=.094
 if id in [15,27]:
  p['Emission Color'].default_value=m.diffuse_color
  p['Emission Strength'].default_value=6.
 if id in [2,3,5,7,8,9,10,11,13,24,25,PLAY_BLUE]:
  tex=N('ShaderNodeTexCoord')
  tex.location=(-750,-200)
  noise=N('ShaderNodeTexNoise');noise.location=(-519,-211)
  noise.inputs['Scale'].default_value=21 if id!=9 else 4
  noise.inputs['Detail'].default_value=3
  bump=N('ShaderNodeBump');bump.location=(-227,-33)
  bump.inputs['Strength'].default_value=.268
  bump.inputs['Distance'].default_value=.0026 if id!=9 else .032
  L(tex.outputs['Object'],noise.inputs['Vector']);L(noise.outputs['Fac'],bump.inputs['Height'])
  L(bump.outputs['Normal'],p['Normal'])
 if id==BRICK:
  tex=N('ShaderNodeTexCoord')
  stagger=N('ShaderNodeTexBrick')
  stagger.inputs['Scale'].default_value=1.
  stagger.inputs['Brick Width'].default_value=.238
  stagger.inputs['Row Height'].default_value=.117
  stagger.inputs['Mortar Size'].default_value=.002
  stagger.inputs['Mortar Smooth'].default_value=.012
  stagger.inputs['Color1'].default_value=m.diffuse_color
  stagger.inputs['Color2'].default_value=color('a98470')
  stagger.inputs['Mortar'].default_value=color('756659')
  L(tex.outputs['UV'],stagger.inputs['Vector'])
  L(stagger.outputs['Color'],p['Base Color'])
 if id in [21,26,WHITE_GRILL]:
  # UV.x in each fence infill is a physical distance in metres.
  t=N('ShaderNodeTexCoord');t.location=(-815,-120)
  xyz=N('ShaderNodeSeparateXYZ');xyz.location=(-609,-120)
  L(t.outputs['UV'],xyz.inputs[0]);x=xyz.outputs[0]
  for j,(op,value) in enumerate([('MULTIPLY',8.45),('FRACT',0),('LESS_THAN',.177)]):
   v=N('ShaderNodeMath');v.operation=op;v.location=(-459+j*155,-120)
   L(x,v.inputs[0]);v.inputs[1].default_value=value;x=v.outputs[0]
  L(x,p['Alpha'])
 return m
for i,(name,rgb) in enumerate(palette):MAT.append(material(name,rgb,i))
def convert(v):
 x,y,z=v
 return x,-z,y
def polygon_area(pts):
 return sum(a*d-b*c for (a,b),(c,d) in zip(pts,pts[1:]+pts[:1]))*.5
class Builder:
 def __init__(self):
  self.vertices=[]
  self.faces=[]
  self.materials=[]
  self.uv=[]
 def face(self,m,pts,nu=1,nv=1,ix=None):
  start=len(self.vertices)
  if ix is None:
   self.vertices.extend(convert(p) for p in pts)
   self.faces.append(tuple(range(start,start+len(pts))))
  else:self.faces.append(ix)
  self.materials.append(m)
  n=len(self.faces[-1])
  if n==4:self.uv.extend([(0,0),(nu,0),(nu,nv),(0,nv)])
  elif n==3:self.uv.extend([(0,0),(nu,0),(nu,nv)])
  else:self.uv.extend([(0,0)]*n)
 def panel(self,m,a,b,y0,y1,u=1,v=1):
  self.face(m,[(a[0],y0,a[1]),(b[0],y0,b[1]),(b[0],y1,b[1]),(a[0],y1,a[1])],u,v)
 def solid(self,m,pts,y0,y1):
  if len(pts)<3:return
  if polygon_area(pts)<0:pts=pts[::-1]
  n=len(pts)
  st=len(self.vertices)
  self.vertices.extend((x,-z,y) for y in [y0,y1] for x,z in pts)
  for i in range(n):
   j=(i+1)%n;self.face(m,None,ix=(st+i,st+n+i,st+n+j,st+j))
  self.face(m,None,ix=tuple(range(st,st+n)))
  self.face(m,None,ix=tuple(reversed(range(st+n,st+2*n))))
  if m==BRICK:
   # UVs in metres for the left/right sweep of the 1C wing.
   x0,z0,ux,uz=brick_axes()
   self.uv[-n:]=[((x-x0)*ux+(z-z0)*uz,(z-z0)*ux-(x-x0)*uz) for x,z in reversed(pts)]
 def shell(self,m,center,axis,width,thickness):
  # Analytic rectangles swept along a sculpted seat profile. The
  # taper rounds the lip and side edges while keeping the shell thin.
  knots=[Vector(p) for p in center]
  outline=[]
  for i,(b,c) in enumerate(zip(knots,knots[1:])):
   a=knots[max(0,i-1)]
   d=knots[min(len(knots)-1,i+2)]
   for t in (0,1/3,2/3):
    outline.append(b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*b-a-3*c+d))))
  outline.append(knots[-1])
  rows=[]
  for i,(x,y,z) in enumerate(outline):
   w=width/2*min(1.,.79+.133*min(i,len(outline)-1-i))
   a,b=axis
   rows.append([(x+a*u,y-h,z+b*u) for u,h in [
    (-w,thickness),(-w,0),(w,0),(w,thickness)]])
  self.face(m,rows[0])
  for a,b in zip(rows,rows[1:]):
   for i in range(4):
    j=(i+1)%4
    self.face(m,[a[j],a[i],b[i],b[j]])
  self.face(m,rows[-1][::-1])
 def box(self,m,o,w,h,d,axis=(1,0),r=0):
  a,b=axis;x,y,z=o
  hw,hd=w/2,d/2
  r=min(r,hw*.84,hd*.84)
  if r>.001:
   # Packed assets use two straight chamfers at each exposed corner.
   ll=[]
   for i in range(4):
    cx=(hw-r)*(1 if i in [0,3] else -1);cz=(hd-r)*(1 if i<2 else -1)
    for j in range(3):
     t=(i+j/2)*pi*.5
     ll.append((cx+r*cos(t),cz+r*sin(t)))
  else:ll=[(-hw,-hd),(hw,-hd),(hw,hd),(-hw,hd)]
  self.solid(m,[(x+a*u-b*v,z+b*u+a*v) for u,v in ll],y-h/2,y+h/2)
 def pipe(self,m,a,b,r,n):
  if n<3 or (Vector(b)-Vector(a)).length<1e-4:return
  start=len(self.vertices)
  direction=Vector(b)-Vector(a)
  ux=direction.orthogonal().normalized()*r
  uy=direction.normalized().cross(ux)
  for p in (a,b):
   for i in range(n):
    t=i*2*pi/n
    self.vertices.append(convert(Vector(p)+ux*cos(t)+uy*sin(t)))
  for i in range(n):
   j=(i+1)%n
   self.face(m,None,ix=(start+i,start+j,start+n+j,start+n+i))
  self.face(m,None,ix=tuple(reversed(range(start,start+n))))
  self.face(m,None,ix=tuple(range(start+n,start+2*n)))
 def make(self,name,coll=None,bevel=0):
  mesh=bpy.data.meshes.new('Duxton | '+name)
  mesh.from_pydata(self.vertices,[],self.faces)
  mesh.update()
  for m in MAT:mesh.materials.append(m)
  mesh.polygons.foreach_set('material_index',np.asarray(self.materials,dtype=np.int32))
  uv=mesh.uv_layers.new(name='Elevation')
  uv.data.foreach_set('uv',np.asarray(self.uv,dtype=np.float32).ravel())
  if bevel>0:
   bm=bmesh.new();bm.from_mesh(mesh)
   edges=[e for e in bm.edges if e.is_manifold and e.calc_face_angle()>.75]
   if edges:bmesh.ops.bevel(bm,geom=edges,offset=bevel,segments=2,affect='EDGES',profile=.51,clamp_overlap=True)
   bm.to_mesh(mesh);bm.free()
  mesh.calc_loop_triangles()
  obj=bpy.data.objects.new(name,mesh)
  if coll:coll.objects.link(obj)
  return obj
# Linked modular bay library. Each bay is 3.8 x 3 metres before fitting to
# its surveyed face. Positive game Z is exterior. Primary window recesses
# persist into mid LOD. Rails, extruded mullions and open casements layer on
# top of the exact same glass in the high-detail instanced set.
def bay(n):
 m=Builder();j=Builder()
 w=3.8;r=.304 if n in [2,4,7,8] else .068
 tint=[3,10,2,5,2,0,2,2,3,2][n]
 sill=[.701,.497,.261,.994,.211,.194,.706,.343,.556,.472][n]
 depth=[.655,.833,1.025,.422,.887,.446,.686,1.096,1.012,.711][n]
 top=2.733
 if n==3:top=2.276
 overhang=1.07 if n in [0,2,3,4,6,8] else 1.221 if n==7 else .861
 m.box(tint,(0,1.5,depth/2-.114),3.789,2.995,depth+.036)
 m.panel(22,(-1.786,depth),(1.786,depth),sill,top,4,1)
 # Glazing projects 96 mm forward of the concrete stop. A chamfered
 # aluminium reveal at each jamb catches sun when viewed along a wall.
 for side in [-1,1]:
  u=1.786*side
  m.panel(0,(u+side*.097,depth-.109),(u,depth),sill,top)
 if n in [0,1,3,5,7,8,9]:m.box(tint,(0,2.872,(depth+overhang)*.5),3.78,.258,max(.133,overhang-depth+.111))
 if n in [1,2,4,6,7,8]:m.box(2 if n!=6 else 5,(0,sill-.062,(depth+overhang)*.5),3.792,.134,max(.078,overhang-depth+.051))
 if n in [4,5,7,8]:
  m.panel(26,(-1.664,overhang+.066),(1.664,overhang+.066),.113,1.118,3.328)
  m.box(0,(0,1.108,overhang+.066),3.368,.052,.058)
 if n in [3,6]:
  m.panel(20,(.008,overhang+.063),(1.843,overhang+.063),.185,1.496,1)
  for jm in range(11):j.box(6,(.932,.22+jm*.119,overhang+.086),1.831,.037,.084)
  j.box(2,(.943,1.496,overhang-.069),1.88,.115,.332)
 for i in range(5):
  x=(i-2)*.893
  j.box(0,(x,(sill+top)*.5,depth+.023),.051,top-sill+.03,.069)
 for y in [sill,top,sill+(top-sill)*.275,sill+(top-sill)*.808]:
  j.box(16,(0,y,depth+.044),3.589,.042,.058)
 if n in [1,2,5,7]:
  x0=-1.786 if n in (1,2) else .893
  j.panel(12,(x0,depth+.106),(x0+.881,depth+.106),sill+(top-sill)*.285,top-.018)
  for x in [x0,x0+.881]:j.box(0,(x,(top+sill)*.5+.192,depth+.123),.053,(top-sill)*.765,.052)
 if n in (0,2,4,5,7,8):
  for s in [-1,1]:
   j.box(tint,(s*1.814,1.493,overhang-.127),.14,2.961,.268)
 if n in (3,4,5,7):
  j.box(16,(-.312,1.139,overhang+.127),.722,.033,.044)
 return m.make('bay%02d'%n),j.make('join%02d'%n,bevel=.0041)


def bake_piece(obj):
 m=obj.data
 verts=np.empty(len(m.vertices)*3,dtype=np.float32)
 m.vertices.foreach_get('co',verts)
 verts=verts.reshape((-1,3))[:,[0,2,1]]
 verts[:,2]*=-1
 pos=np.rint(verts*1000).astype(np.int32)
 n=len(m.loops);t=len(m.loop_triangles)
 ids=np.empty(n,dtype=np.int32)
 m.loops.foreach_get('vertex_index',ids)
 uv=np.empty(n*2,dtype=np.float32)
 m.uv_layers[0].data.foreach_get('uv',uv)
 # Store one UV pair per triangle corner only where nontrivial.
 uv=np.clip(np.rint(uv.reshape((-1,2))*238),-32768,32767).astype('<i2')
 tri=np.empty(t*3,dtype=np.int32)
 m.loop_triangles.foreach_get('loops',tri)
 tri=tri.reshape((-1,3))
 normals=np.empty(t*3,dtype=np.float32)
 m.loop_triangles.foreach_get('normal',normals)
 normals=normals.reshape((-1,3))[:,[0,2,1]]
 normals[:,2]*=-1
 normals=np.clip(np.rint(normals*127),-127,127).astype('i1')
 kind=np.empty(t,dtype=np.int32);m.loop_triangles.foreach_get('material_index',kind)
 kind=kind.astype('u1')
 use=np.repeat(np.isin(kind,[20,21,22,23,25,26,BRICK,WHITE_GRILL]),3)
 ll=tri.ravel()
 valid=np.where(use[:,None],uv[ll],0).astype('<i2')
 alln=np.repeat(normals,3,axis=0)
 code=np.column_stack((pos[ids[ll]],alln,np.repeat(kind,3),valid))
 # Keep discontinuous normals and UV seams but weld identical positions.
 unique,index=np.unique(code,axis=0,return_inverse=True)
 index=index.ravel()
 count=len(unique)
 record=[obj.name,count,len(index)]
 data=unique[:,:3].astype('<i4').tobytes()+unique[:,3:7].astype('i1').tobytes()+unique[:,7:].astype('<i2').tobytes()
 data+=index.astype('<u2' if count<65536 else '<u4').tobytes()
 return record,data+b'\0'*(-len(data)%4)
parts=[];bays=[]
for name,commands in DATA['parts'].items():
 builder=Builder()
 methods={'B':builder.box,'R':builder.pipe,'Q':builder.panel,'S':builder.solid,'C':builder.shell}
 for op,*args in commands:methods[op](*args)
 obj=builder.make(name,BASE if name!='distance' else None)
 parts.append(bake_piece(obj))
for i in range(10):
 a,b=bay(i)
 bays.append((a,b))
 parts.extend([bake_piece(a),bake_piece(b)])
header=json.dumps([p[0] for p in parts],separators=(',',':')).encode('utf8')
header+=b' '*(-len(header)%4)
payload=struct.pack('<I',len(header))+header+b''.join(d for _,d in parts)
(HERE/'duxton.gz').write_bytes(gzip.compress(payload,compresslevel=8,mtime=0))
print('Exported',len(parts),'sections,',sum(p[0][-1] for p in parts)//3,'triangles,',len(payload),'raw bytes, gzip', (HERE/'duxton.gz').stat().st_size,flush=True)
def bayKind(seed,i,j):
 v=(i*157+j*67+seed)%193
 if i in (2,7) and v%5!=2:return 3 if j%3 else 6
 return [2,0,1,5,8,6,7,1,2,9,4,0,8][(v*v+7*j)%13]
def assemble():
 sys.path.insert(0,str(HERE))
 from terrace import install as installCourt
 installCourt(DATA['site'],Builder,MAT,material,objgroup('L3 | basketball court'))
 linked=objgroup('Facades | linked apartments')
 polish=objgroup('Facades | close joinery')
 for x,z,ux,uz,off,y,w,h,n,seed in DATA['fronts']:
  for j in range(22):
   for i in range(n):
    kind=bayKind(seed,i,j)
    u=(i+.5-n/2)*w
    origin=(x+ux*u-uz*off,y+j*h,z+uz*u+ux*off)
    for template,coll in zip(bays[kind],[linked,polish]):
     inst=bpy.data.objects.new(template.name,template.data)
     inst.location=convert(origin)
     inst.rotation_euler.z=-math.atan2(uz,ux)
     inst.scale=(w/3.8,1,h/3)
     coll.objects.link(inst)
 garden=objgroup('Botanical terraces')
 sys.path.insert(0,str(HERE.parents[3]/'art/sg-flora'))
 from trees import Grove
 beds=DATA['site']['beds']
 grove=Grove(kinds=sorted(set(row[3] for row in beds)),link=True)
 for x,y,z,k,a,w,h,t,reach in beds:
  grove.plant(k,x,y,z,angle=a,s=w,h=h,collection=garden)
 # Editable 3D lettering. In the browser a single generated sign atlas
 # is shared by the seven lift banks on all four levels.
 labels=objgroup('Lettering | block numbers and wayfinding')
 inks={}
 for i,(x,z,a,b,y,h,txt,fg,bg,accent) in enumerate(DATA['notes']):
  dx=a-x;dz=b-z;w=math.hypot(dx,dz)
  if w<.001:continue
  dx/=w;dz/=w
  for shade in (fg,bg):
   if shade not in inks:inks[shade]=material('sign '+shade,shade,0)
  panel=Builder()
  panel.panel(0,(x,z),(a,b),y-h/2,y+h/2)
  obj=panel.make('facia',labels)
  obj.data.materials[0]=inks[bg]
  curve=bpy.data.curves.new('wayfinding',type='FONT')
  curve.body=txt;curve.align_x='CENTER';curve.align_y='CENTER'
  curve.size=min(h*.83,w/max(2,len(txt)*.707))
  curve.extrude=.001;curve.resolution_u=2
  curve.materials.append(inks[fg])
  o=bpy.data.objects.new(txt,curve)
  labels.objects.link(o)
  o.location=convert(((x+a)*.5-dz*.005,y,(z+b)*.5+dx*.005))
  o.rotation_euler=(pi/2,0,-math.atan2(dz,dx))
 bpy.context.preferences.filepaths.save_version=0
 bpy.ops.wm.save_as_mainfile(filepath=str(HERE/'Duxton.blend'),compress=True,relative_remap=True)
if not lite:assemble()

