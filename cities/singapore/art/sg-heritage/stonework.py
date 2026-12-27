"""Small, metric architectural modelling kit for the game's heritage district.
Run via Blender 5 background mode. Mesh objects are grouped by craft and
distance band. The compressed representation contains only geometry, face
colour and finish indexes. The same evaluated mesh feeds Cycles and WebGL.
"""
import os,sys,struct,gzip,math,json
from pathlib import Path
from math import sin,cos,tau,pi,hypot,sqrt
from mathutils import Vector, Matrix
import bpy
from finishes import surface_material,visibility,measured_finish,finish_uv
HOME=Path(__file__).resolve().parent
OUT=Path.cwd()/'test/output/sg-heritage'
sites=json.loads((HOME/'sites.json').read_text())
OUT.mkdir(exist_ok=True,parents=True)
S={v['name']:v for v in sites}
def clear():
 bpy.ops.wm.read_factory_settings(use_empty=True)
 bpy.context.scene.unit_settings.system='METRIC'
 bpy.context.scene.render.film_transparent=False
 bpy.context.preferences.edit.use_global_undo=False
 bpy.context.preferences.filepaths.save_version=0

def rgb(c):
 if isinstance(c,str):
  return tuple(bytes.fromhex(c[:6]))
 return tuple(c)
def lin(c):return tuple((v/255/12.92 if v<=10 else ((v/255+.055)/1.055)**2.4) for v in rgb(c))
def col(c,n):return ''.join('%02x'%min(255,max(0,round(k*n))) for k in rgb(c))+c[6:]
def finish(c):
 # 0 powder, 1 glass, 2 aluminium, 3 timber, 4 warmth, 5 trim,
 # 6 water, 7 roof tile, 8 granite, 9 coated vision glass, 10 ribbed aluminium
 return 0 if len(c)==6 else int(c[6:])
def material(name,cache):
 if name in cache:return cache[name]
 m=bpy.data.materials.new(name)
 m.diffuse_color=(*lin(name),1)
 k=finish(name)
 m.metallic=[.0,.39,.76,.09,.1,.055,.26,.006,.067,.592,.418,.025,.212,.028,.013,.025,.014,.0,.0,.011,.012,.019,.025,.068,.874,.013][k]
 m.roughness=[.78,.145,.31,.55,.47,.47,.11,.79,.537,.106,.459,.338,.179,.472,.246,.18,.717,.748,.636,.421,.872,.697,.099,.572,.284,.841][k]
 m.use_nodes=True
 p=m.node_tree.nodes.get("Principled BSDF")
 p.inputs['Base Color'].default_value=m.diffuse_color
 p.inputs['Roughness'].default_value=m.roughness
 p.inputs['Metallic'].default_value=m.metallic
 if k==22:
  # Thin architectural glazing. Reflections remain angle dependent
  # while the lattice and the galleries receive real daylight.
  nt=m.node_tree;n=nt.nodes.new;link=nt.links.new
  tran=n('ShaderNodeBsdfTransparent')
  tran.inputs['Color'].default_value=(.775,.887,.925,1)
  mix=n('ShaderNodeMixShader');fresnel=n('ShaderNodeFresnel')
  fresnel.inputs['IOR'].default_value=1.81
  face=n('ShaderNodeNewGeometry')
  normal=n('ShaderNodeMath');normal.operation='MULTIPLY_ADD'
  normal.inputs[1].default_value=-.908;normal.inputs[2].default_value=1.
  link(face.outputs['Backfacing'],normal.inputs[0])
  fac=n('ShaderNodeMath');fac.operation='MULTIPLY'
  link(normal.outputs[0],fac.inputs[0]);link(fresnel.outputs[0],fac.inputs[1])
  link(fac.outputs[0],mix.inputs[0])
  link(tran.outputs[0],mix.inputs[1]);link(p.outputs[0],mix.inputs[2])
  link(mix.outputs[0],nt.nodes.get('Material Output').inputs['Surface'])
 if k in (4,12,23):
  p.inputs['Emission Color'].default_value=m.diffuse_color
  p.inputs['Emission Strength'].default_value=.172 if k==23 else .676 if k==12 else .69
 if name=='54adba6':
  p.inputs['Transmission Weight'].default_value=.824;p.inputs['IOR'].default_value=1.333
  p.inputs['Roughness'].default_value=.033;p.inputs['Metallic'].default_value=.057
  nt=m.node_tree;noise=nt.nodes.new('ShaderNodeTexNoise');bump=nt.nodes.new('ShaderNodeBump')
  uv=nt.nodes.new('ShaderNodeTexCoord');nt.links.new(uv.outputs['Object'],noise.inputs['Vector'])
  noise.inputs['Scale'].default_value=3.231;noise.inputs['Detail'].default_value=2.766
  bump.inputs['Strength'].default_value=.169;bump.inputs['Distance'].default_value=.042
  nt.links.new(noise.outputs['Fac'],bump.inputs['Height']);nt.links.new(bump.outputs['Normal'],p.inputs['Normal'])
 if k==21:
  # Fine, unnamed registers in a cut stone panel. No fictional casualty
  # names or retouched photographs are used in this study.
  nt=m.node_tree;n=nt.nodes.new;link=nt.links.new
  q=n('ShaderNodeTexCoord');scale=n('ShaderNodeVectorMath');scale.operation='MULTIPLY'
  scale.inputs[1].default_value=(19.,7.,97.)
  link(q.outputs['Object'],scale.inputs[0])
  noise=n('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=1.64;noise.inputs['Detail'].default_value=.92
  link(scale.outputs[0],noise.inputs[0])
  stripes=n('ShaderNodeTexWave');stripes.bands_direction='Z';stripes.inputs['Scale'].default_value=5.53
  link(q.outputs['Object'],stripes.inputs[0])
  fade=n('ShaderNodeMath');fade.operation='MULTIPLY'
  link(stripes.outputs[0],fade.inputs[0]);link(noise.outputs[0],fade.inputs[1])
  ramp=n('ShaderNodeValToRGB');a,b=ramp.color_ramp.elements;a.position=.28;b.position=.62
  a.color=(*lin(name),1.);b.color=(*[k*.62 for k in lin(name)],1.)
  link(fade.outputs[0],ramp.inputs[0]);link(ramp.outputs[0],p.inputs['Base Color'])
  bump=n('ShaderNodeBump');bump.inputs['Distance'].default_value=.002
  link(fade.outputs[0],bump.inputs['Height']);link(bump.outputs[0],p.inputs['Normal'])
 elif k==15:
  # Polished marble. A broad stone figure and finer vein run through
  # the whole floor independently from the square set-out of the inlay.
  nt=m.node_tree; n=nt.nodes.new; link=nt.links.new
  tc=n('ShaderNodeTexCoord'); a=n('ShaderNodeTexNoise');a.inputs['Scale'].default_value=.41
  a.inputs['Detail'].default_value=7;a.inputs['Distortion'].default_value=1.5
  link(tc.outputs['Object'],a.inputs['Vector'])
  ramp=n('ShaderNodeValToRGB');ramp.color_ramp.elements[0].position=.313
  ramp.color_ramp.elements[1].position=.703
  for e,g in [(ramp.color_ramp.elements[0],.984),(ramp.color_ramp.elements[1],1.),(ramp.color_ramp.elements.new(.521),.944),(ramp.color_ramp.elements.new(.555),.742),(ramp.color_ramp.elements.new(.597),.941)]:
    e.color=(*[v*g for v in lin(name)],1.)
  link(a.outputs['Fac'],ramp.inputs[0]);link(ramp.outputs[0],p.inputs['Base Color'])
  p.inputs['Coat Weight'].default_value=.291;p.inputs['Coat Roughness'].default_value=.158
 elif k==20:
  # Real-scale, vertically projected grass, with a second rotated layer.
  nt=m.node_tree;n=nt.nodes.new;link=nt.links.new
  tc=n('ShaderNodeTexCoord');mapping=n('ShaderNodeMapping')
  mapping.inputs['Scale'].default_value=(.382,.382,.382)
  mapping.inputs['Rotation'].default_value[2]=.556
  link(tc.outputs['Object'],mapping.inputs[0])
  tex=n('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(HOME.parent/'sg-ground/leafy_grass.jpg'),check_existing=True)
  if not tex.image.packed_file:tex.image.pack()
  link(mapping.outputs['Vector'],tex.inputs[0])
  mix=n('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=.84
  mix.inputs[2].default_value=(.379,.821,.395,1.) if name=='6a824320' else (.62,.763,.421,1.)
  link(tex.outputs['Color'],mix.inputs[1])
  shade=n('ShaderNodeTexNoise');shade.inputs['Scale'].default_value=.19
  shade.inputs['Detail'].default_value=7.33;shade.inputs['Roughness'].default_value=.727
  link(tc.outputs['Object'],shade.inputs['Vector'])
  ramp=n('ShaderNodeValToRGB')
  a,b=ramp.color_ramp.elements
  a.position=.277;b.position=.714
  a.color=(.388,.581,.457,1.);b.color=(1.487,1.189,1.237,1.)
  link(shade.outputs['Fac'],ramp.inputs[0])
  tint=n('ShaderNodeMixRGB');tint.blend_type='MULTIPLY';tint.inputs[0].default_value=.829
  link(mix.outputs[0],tint.inputs[1]);link(ramp.outputs[0],tint.inputs[2]);link(tint.outputs[0],p.inputs['Base Color'])
  bump=n('ShaderNodeBump');bump.inputs['Distance'].default_value=.104;bump.inputs['Strength'].default_value=.571
  link(tex.outputs['Color'],bump.inputs['Height']);link(bump.outputs['Normal'],p.inputs['Normal'])
 elif k==19:
  p.inputs['Roughness'].default_value=.457
  nt=m.node_tree;n=nt.nodes.new;link=nt.links.new
  tc=n('ShaderNodeTexCoord');a=n('ShaderNodeTexNoise');a.inputs['Scale'].default_value=2.684
  a.inputs['Detail'].default_value=6.756
  link(tc.outputs['Object'],a.inputs['Vector'])
  ramp=n('ShaderNodeValToRGB')
  e,t=ramp.color_ramp.elements;e.position=.322;t.position=.679
  e.color=(*[v*.745 for v in lin(name)],1.);t.color=(*[v*1.335 for v in lin(name)],1.)
  link(a.outputs['Fac'],ramp.inputs[0]);link(ramp.outputs[0],p.inputs['Base Color'])
  tr=n('ShaderNodeBsdfTranslucent');link(ramp.outputs[0],tr.inputs['Color'])
  mix=n('ShaderNodeMixShader');mix.inputs[0].default_value=.339
  link(p.outputs[0],mix.inputs[1]);link(tr.outputs[0],mix.inputs[2])
  link(mix.outputs[0],nt.nodes.get("Material Output").inputs[0])
 elif k==17:
  nt=m.node_tree;n=nt.nodes.new;link=nt.links.new
  tc=n('ShaderNodeTexCoord');a=n('ShaderNodeTexNoise');a.inputs['Scale'].default_value=19.75
  a.inputs['Detail'].default_value=2.15
  link(tc.outputs['Object'],a.inputs['Vector'])
  ramp=n('ShaderNodeValToRGB')
  e,t=ramp.color_ramp.elements;e.position=.35;t.position=.65
  e.color=(*[v*.321 for v in lin(name)],1.);t.color=(*[v*1.883 for v in lin(name)],1.)
  link(a.outputs['Fac'],ramp.inputs[0]);link(ramp.outputs[0],p.inputs['Base Color'])
  bump=n('ShaderNodeBump');bump.inputs['Distance'].default_value=.091
  bump.inputs['Strength'].default_value=.651
  link(a.outputs['Fac'],bump.inputs['Height']);link(bump.outputs['Normal'],p.inputs['Normal'])
 elif k in (7,8):measured_finish(m,p,k,lin(name))
 else:surface_material(m,p,1 if k in (9,12) else 2 if k==10 else 0 if k>=11 else k,lin(name))
 cache[name]=m
 return m

class Batch:
 def __init__(self,lot,level,name):
  self.lot=lot;self.name=name;self.level=level
  self.verts=[];self.faces=[];self.keys=[]
  # Broad painted faces can use less baked contact shade. Direct light stays live.
  self.ambient_bake=1.0
 def piece(self,points,faces,shade):
  n=len(self.verts)
  self.verts.extend(points)
  for face in faces:
   self.faces.append(tuple(i+n for i in face))
   self.keys.append(shade)
 def add(self,mesh,colour):
  self.piece([tuple(v.co) for v in mesh.vertices],[list(p.vertices) for p in mesh.polygons],colour)
 def apply(self):
  if not self.verts:return None
  me=bpy.data.meshes.new(self.name)
  me.from_pydata(self.verts,[],self.faces)
  me.update()
  me.validate(verbose=False)
  table={}
  for c in self.keys:
   if c not in table:
    table[c]=len(table);me.materials.append(material(c,self.lot.cache))
  me.polygons.foreach_set('material_index',[table[c] for c in self.keys])
  if any(finish(c) in (7,8) for c in table):finish_uv(me)
  if self.name=='Pool • living canopy':
   me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
  if self.name in ('Spun gold','White chain pendants','Spliced hawser','Sailmakers knots','Knotted side ropes','Net lines','Tension cables'):
   for p in me.polygons:p.use_smooth=len(p.vertices)==4
  ob=bpy.data.objects.new(self.name,me)
  ob['band']=self.level
  if self.ambient_bake!=1:ob['ambient_bake']=self.ambient_bake
  self.lot.group.objects.link(ob)
  self.verts.clear();self.faces.clear();self.keys.clear()
  return ob
class House:
 def __init__(self,name,data=None):
  self.name=name;self.data=data
  self.group=bpy.data.collections.new(name)
  bpy.context.scene.collection.children.link(self.group)
  self.parts={};self.cache={}
  if data:
   self.x=round(data['x']);self.z=round(data['z'])
   self.plan=[(x-self.x,self.z-z) for x,z in data['pts']]
  else:self.x=self.z=0;self.plan=[]
 def part(self,level,name):
  if getattr(self,'live',False):name='Live • '+name
  k=(level,name)
  if k not in self.parts:self.parts[k]=Batch(self,level,name)
  return self.parts[k]
 def frame(self,i=None,j=None):
  if i==None:return Edge(self,(0,0),(1,0))
  a=self.plan[i];b=self.plan[(i+1)%len(self.plan) if j==None else j]
  return Edge(self,a,b)
 def slab(self,c,z0,z1,scale=1,d=(0,0),pts=None,name='Main footprint',level=0):
  p=pts or self.plan
  path=[(x*scale+d[0],y*scale+d[1]) for x,y in p]
  n=len(path)
  verts=[(x,y,h) for h in (z0,z1) for x,y in path]
  faces=[list(reversed(range(n))),list(range(n,2*n))]
  faces+=[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
  self.part(level,name).piece(verts,faces,c)
 def surface(self,level,name,v,f,c):self.part(level,name).piece(v,f,c)
 def bake(self):
  for part in self.parts.values():part.apply()
 def geo(self,target):
  if '--render-only' in sys.argv:return
  # local x east, z south, y height. Centimetre quantisation prevents
  # precision loss and z-fighting several kilometres from the origin.
  file=bytearray()
  things=[ob for ob in self.group.objects if not ob.name.startswith('Live • ')]
  shade=visibility(things) if '--bake' in sys.argv or '--fine' in sys.argv else None
  batches=[]
  micro=getattr(self,'microOrigin',None)
  # Close-up relief stays on the district transform. Band 4 uses
  # millimetre vertices inside the central 65 m and streams with band 3.
  for level in range(5):
   scale=1000 if level==4 else 100
   origin=micro if level==4 else None
   pos={};faces=[];bounds=[]
   for ob in things:
    if ob['band']!=level:continue
    me=ob.data;me.calc_loop_triangles()
    mats=[(rgb(m.name.split('.')[0]),finish(m.name.split('.')[0])) for m in me.materials]
    verts=[]
    ao=shade(me) if shade else None
    ambient=ob.get('ambient_bake',1.0)
    for v in me.vertices:
     x,y,z=ob.matrix_world @ v.co;p=(round(x*scale),round(z*scale),round(-y*scale))
     if origin:p=tuple(round(k-scale*b) for k,b in zip(p,origin))
     if not all(-32768<e<32768 for e in p):raise ValueError((self.name,ob.name,p))
     if p not in pos:pos[p]=len(pos)
     verts.append(pos[p])
    for t in me.loop_triangles:
     i,j,k=(verts[v] for v in t.vertices)
     if len({i,j,k})<3:continue
     colour,kind=mats[t.material_index]
     if ao and kind not in (4,12,24):
      a=1+(ao[t.polygon_index]-1)*ambient if ambient!=1 else ao[t.polygon_index]
      colour=tuple(min(255,round(u*a)) for u in colour)
     faces.append((i,j,k,*colour,kind))
     if ob.name=='Pool • living canopy':
      # Blender displays both sides. Only emit the lighter underside
      # in the front-face-only game stream.
      faces.append((k,j,i,*(round(v*s) for v,s in zip(colour,(1.087,1.059,1.028))),kind))
   if not faces:continue
   n=len(pos)
   print(self.name,level,n,'verts,',len(faces),'faces')
   def write_piece(vertices,triangles):
    nn=len(vertices)
    batches.append((level,nn,len(triangles)))
    vertex=struct.Struct('<3h')
    for p in vertices:file.extend(vertex.pack(*p))
    fmt=struct.Struct('<3H4B' if nn<65536 else '<3I4B')
    for tri in triangles:file.extend(fmt.pack(*tri))
   # Smaller buffers also allow sub-64k index tables on the large compounds.
   # Split by centroid. Never cut triangles or quantise a shared edge twice.
   if 0<level<4 and len(faces)>99000 and (self.name=='Raffles' or '--spatial' in sys.argv):
      span=(0,7100,3900,3025)[level]
      coords=list(pos)
      chunks={}
      for t in faces:
         a,b,c=coords[t[0]],coords[t[1]],coords[t[2]]
         key=((a[0]+b[0]+c[0]+span*1.5)//(span*3),(a[2]+b[2]+c[2]+span*1.5)//(span*3))
         pv,pt=chunks.setdefault(key,({},[]))
         pt.append((pv.setdefault(a,len(pv)),pv.setdefault(b,len(pv)),pv.setdefault(c,len(pv)),*t[3:]))
      for pv,pt in chunks.values():write_piece(pv,pt)
      chunks.clear()
   else:write_piece(pos,faces)
  head={'name':self.name,'x':self.x,'z':self.z,'batches':batches,'ground':self.data['ground'] if self.data else 0}
  if micro:head['microOrigin']=micro
  temp=target.with_suffix('.tmp')
  temp.write_bytes(gzip.compress((json.dumps(head,ensure_ascii=True)+'\n').encode()+file,compresslevel=8,mtime=0))
  temp.replace(target)

class Edge:
 # u along face; b positive out into the street. z is above street.
 def __init__(self,house,a,b):
  self.h=house;self.o=a
  dx,dy=b[0]-a[0],b[1]-a[1]
  self.length=hypot(dx,dy);self.dx=dx/self.length;self.dy=dy/self.length
  self.use(0,'Masonry')
 def use(self,L,name):
  self.part=self.h.part(L,name)
  return self
 def p(self,u,b,z):return (self.o[0]+u*self.dx+b*self.dy,self.o[1]+u*self.dy-b*self.dx,z)
 def sub(self,u,b,angle=0):
  x,y,_=self.p(u,b,0);r=math.atan2(self.dy,self.dx)+angle
  return Edge(self.h,(x,y),(x+cos(r),y+sin(r)))
 def box(self,c,u,z,b,w,h,d,bev=0):
  if min(w,h,d)<=.001:return
  a=w*.5;f=d*.5;e=min(a*.49,f*.49,bev)
  if e>.001:
   profile=[(-a+e,f),(a-e,f),(a,f-e),(a,-f+e),(a-e,-f),(-a+e,-f),(-a,-f+e),(-a,f-e)]
  else:profile=[(-a,f),(a,f),(a,-f),(-a,-f)]
  verts=[self.p(u+i,b+j,z+y*h) for y in (-.5,.5) for i,j in profile]
  n=len(profile)
  self.part.piece(verts,[list(reversed(range(n))),list(range(n,n*2))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],c)
 def taper(self,c,u,z,b,w,h,d,w2,d2,offset=0):
  path=[(-1,1),(1,1),(1,-1),(-1,-1)]
  verts=[self.p(u+i*a/2,off+b+j*l/2,z+y) for a,l,y,off in [(w,d,0,0),(w2,d2,h,offset)] for i,j in path]
  self.part.piece(verts,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],c)
 def lathe(self,c,u,b,profile,n=16,flute=0):
  verts=[]
  for z,r in profile:
   for j in range(n):
    a=tau*j/n
    rr=r*(1-flute*(j%2))
    verts.append(self.p(u+rr*cos(a),b-rr*sin(a),z))
  faces=[]
  for i in range(len(profile)-1):
   for j in range(n):
    r=i*n+j;s=i*n+(j+1)%n
    faces.append((r,s,s+n,r+n))
  start=(len(profile)-1)*n
  faces.extend([list(reversed(range(n))),list(range(start,start+n))])
  self.part.piece(verts,faces,c)
 def rod(self,c,begin,end,r,n=6,r2=None):
  p=Vector(self.p(*begin));q=Vector(self.p(*end))
  k=(q-p).normalized();i=k.orthogonal().normalized();j=k.cross(i)
  v=[tuple(x+R*(i*cos(tau*a/n)+j*sin(tau*a/n))) for x,R in [(p,r),(q,r2 if r2!=None else r)] for a in range(n)]
  f=[(m,(m+1)%n,(m+1)%n+n,m+n) for m in range(n)]+[list(reversed(range(n))),list(range(n,n+n))]
  self.part.piece(v,f,c)
 def face(self,c,arr):
  self.part.piece([self.p(*p) for p in arr],[tuple(range(len(arr)))],c)
 def arch(self,c,u,z,b,r,h,d,n=14,wide=.18,fill=False):
  # Profile is in the u,z plane; the front ring runs CCW.
  rings=[(r,h)] if fill else [(r,h),(r-wide,h-wide)]
  points=[(u+cos(j*pi/n)*R,z+sin(j*pi/n)*H) for R,H in rings for j in range(n+1)]
  if not fill:points[n+1:]=reversed(points[n+1:])
  m=len(points)
  v=[self.p(x,offset,y) for offset in (b+d/2,b-d/2) for x,y in points]
  f=[tuple(range(m)),tuple(reversed(range(m,2*m)))]
  f.extend([(j,j+m,(j+1)%m+m,(j+1)%m) for j in range(m)])
  self.part.piece(v,f,c)
 def label(self,c,text,u,z,b,w,h,depth=.033,tracking=1.16,font=None):
  curve=bpy.data.curves.new('Stone inscription',type='FONT')
  if font:curve.font=font
  curve.body=text;curve.align_x='CENTER';curve.align_y='CENTER';curve.resolution_u=3
  curve.extrude=depth*.5;curve.space_character=tracking
  ob=bpy.data.objects.new(text,curve);self.h.group.objects.link(ob)
  bpy.context.view_layer.update()
  me=bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
  width=ob.dimensions.x;high=ob.dimensions.y
  self.part.piece([self.p(u+v.co.x*w/width,b+v.co.z,z+v.co.y*h/high) for v in me.vertices],[list(p.vertices) for p in me.polygons],c)
  bpy.data.objects.remove(ob,do_unlink=True);bpy.data.meshes.remove(me);bpy.data.curves.remove(curve)

def studio(subject,views,preview='preview'):
 sc=bpy.context.scene
 option=lambda name,default:next((v.split('=',1)[1] for v in sys.argv if v.startswith('--'+name+'=')),default)
 select=option('views','')
 if select:views=[view for view in views if view[0] in select.split(',')]
 suffix=option('suffix',preview)
 quick='--draft' in sys.argv
 world=bpy.data.worlds.new('Tropical daylight');sc.world=world
 world.use_nodes=True
 nt=world.node_tree;bg=nt.nodes.get('Background')
 bg.inputs[0].default_value=(.46,.64,.81,1);bg.inputs[1].default_value=.92
 if '--clouds' in sys.argv:
  src=Path('test/output/material/'+('sky.hdr' if preview=='final' else 'kloofendal_48d_partly_cloudy_puresky.hdr'))
  if src.exists():
   sky=nt.nodes.new('ShaderNodeTexEnvironment')
   sky.image=bpy.data.images.load(str(src.resolve()),check_existing=True)
   sky.location=(-537,0)
   nt.links.new(sky.outputs['Color'],bg.inputs['Color'])
   bg.inputs['Strength'].default_value=float(option('dome',.835))
 lamp=bpy.data.lights.new('Afternoon sun','SUN');lamp.energy=float(option('sun',3.75));lamp.angle=math.radians(float(option('size',1.45)))
 lamp.color=(1.,.939,.831) if '--clouds' in sys.argv else (1.,1.,1.)
 light=bpy.data.objects.new('Afternoon sun',lamp);sc.collection.objects.link(light)
 light.rotation_euler=Vector((float(option('sunx',-.78)),float(option('suny',.62)),-1.3)).to_track_quat('-Z','Y').to_euler()
 floor=bpy.data.meshes.new('Study plane')
 floor.from_pydata([(-500,-500,-.13),(500,-500,-.13),(500,500,-.13),(-500,500,-.13)],[],[(0,1,2,3)])
 floor.materials.append(material('918e84',subject.cache))
 env=bpy.data.objects.new('Study plane',floor);sc.collection.objects.link(env)
 env.location.z=getattr(subject,'backdrop',0)
 cam=bpy.data.cameras.new('Perspective');cam.lens=38;cam.clip_end=1800
 c=bpy.data.objects.new('Perspective',cam);sc.collection.objects.link(c)
 sc.camera=c
 sc.render.engine='CYCLES'
 sc.cycles.samples=int(option('samples',4 if quick else 9 if preview=='preview' else 56))
 sc.cycles.max_bounces=4;sc.cycles.transparent_max_bounces=36;sc.cycles.use_denoising=True
 sc.render.resolution_x=int(option('width',864 if quick else 1152 if preview=='preview' else 2304))
 sc.render.resolution_y=int(sc.render.resolution_x/float(option('ratio',1.5)))
 sc.view_settings.exposure=float(option('ev',0))
 sc.render.resolution_percentage=100;sc.render.image_settings.file_format='PNG'
 sc.view_settings.view_transform='AgX'
 if 'AgX - Medium High Contrast' in [i.name for i in sc.view_settings.bl_rna.properties['look'].enum_items]:sc.view_settings.look='AgX - Medium High Contrast'
 for j,(name,a,b,lens,*shift) in enumerate(views):
  cam.shift_y=shift[0] if shift else 0.
  c.location=a;c.rotation_euler=(Vector(b)-Vector(a)).to_track_quat('-Z','Y').to_euler()
  cam.lens=lens
  if j==0 and '--nosave' not in sys.argv:bpy.ops.wm.save_as_mainfile(filepath=str(OUT/(subject.name+'.blend')),compress=True)
  sc.render.filepath=str(OUT/(subject.name+'-'+name+'-'+suffix+'.png'))
  bpy.ops.render.render(write_still=True)

