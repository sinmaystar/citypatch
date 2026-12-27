"""Original bole, buttress and epiphyte studies for the Singapore forest.
Run Blender in background with --factory-startup --python art/sg-flora/sculpt.py.
The editable curves are sampled as lofts of continuous, paintable quad rings.
The game consumes the same meshes with their smooth normals and UV channels.
"""
from math import sin,cos,pi,exp,sqrt,hypot
from pathlib import Path
from random import Random
import base64,bpy,gzip,json,struct
root=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
data=bytearray();parts={}
scene=bpy.context.scene
def material(name,bark):
 mat=bpy.data.materials.new(name)
 mat.use_nodes=True
 g=mat.node_tree;n=g.nodes;l=g.links.new
 base=n.get('Principled BSDF')
 color=n.new('ShaderNodeVertexColor');color.layer_name='Patina'
 color.location=(-750,100)
 if bark:
  tex=n.new('ShaderNodeTexImage')
  tex.image=bpy.data.images.load(str(root/'bark.jpg'));tex.image.pack()
  tex.location=(-750,430)
  mix=n.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=1.
  mix.location=(-280,240)
  l(color.outputs[0],mix.inputs[1]);l(tex.outputs[0],mix.inputs[2])
  l(mix.outputs[0],base.inputs['Base Color'])
  bump=n.new('ShaderNodeBump');bump.location=(-260,-130)
  bump.inputs['Distance'].default_value=.038;bump.inputs['Strength'].default_value=.64
  l(tex.outputs[0],bump.inputs['Height']);l(bump.outputs[0],base.inputs['Normal'])
 else:l(color.outputs[0],base.inputs['Base Color'])
 base.inputs['Roughness'].default_value=.799 if bark else .461
 return mat
wood=material('Riven cortex · brown bark 01',True)
green=material('Asplenium · young to spent',False)
def pack(name,title,offset,vertices,faces,uv,tint,mat):
 me=bpy.data.meshes.new(name)
 me.from_pydata([(x,-z,y) for x,y,z in vertices],[],faces)
 me.materials.append(mat)
 for f in me.polygons:f.use_smooth=True
 me.update();me.calc_loop_triangles()
 ob=bpy.data.objects.new(title,me)
 scene.collection.objects.link(ob);ob.location=offset
 col=me.color_attributes.new('Patina','FLOAT_COLOR','POINT')
 for i,k in enumerate(tint):col.data[i].color=(*k,1.)
 atlas=me.uv_layers.new(name='Growth')
 for loop in me.loops:atlas.data[loop.index].uv=uv[loop.vertex_index]
 if mat==wood:
  # Visible bark must travel around each fold instead of stretching the
  # cylindrical UVs as far as a buttress toe. The loft already has one open
  # seam. Unwrap its connected quad strip, turn it upright and restore metres.
  bpy.context.view_layer.objects.active=ob
  ob.select_set(True)
  bpy.ops.object.mode_set(mode='EDIT')
  bpy.ops.mesh.select_all(action='SELECT')
  bpy.ops.uv.unwrap(method='ANGLE_BASED',margin=.002,correct_aspect=False)
  bpy.ops.object.mode_set(mode='OBJECT')
  ob.select_set(False)
  atlas=me.uv_layers.active
  for loop in me.loops:uv[loop.vertex_index]=tuple(atlas.data[loop.index].uv)
  stride=faces[0][2]-1
  cap=[tuple(sum(k)/len(k) for k in zip(*pts)) for pts in (uv[:stride],uv[-stride:])]
  u0,v0=cap[0];du=cap[1][0]-u0;dv=cap[1][1]-v0
  scale=(vertices[-1][1]-vertices[0][1])*.414/(du*du+dv*dv)
  uv=[(((u-u0)*dv-(v-v0)*du)*scale,((v-v0)*dv+(u-u0)*du)*scale) for u,v in uv]
  for loop in me.loops:atlas.data[loop.index].uv=uv[loop.vertex_index]
 begin=len(data)
 for i,v in enumerate(me.vertices):
  x,z,y=v.co;X,Z,Y=v.normal
  pos=[round(k*1000) for k in (x,y,-z)]
  normal=[round(k*127) for k in (X,Y,-Z)]
  rgb=[max(0,min(255,round(k*184))) for k in tint[i]]
  coords=[round(k*2048) for k in uv[i]]
  data.extend(struct.pack('<hhhbbbBBBhh',*pos,*normal,*rgb,*coords))
 count=len(me.loop_triangles)*3
 for tri in me.loop_triangles:data.extend(struct.pack('<HHH',*tri.vertices))
 parts[name]=[begin,len(vertices),count]
 print(title,len(vertices),'vertices',count//3,'triangles')
 return ob

# Each buttress owns angular samples. The broad web between adjacent ribs
# produces a concavity rather than the lobes of a regular circular column.
def trunk(name,title,x,path,roots,seed):
 rng=Random(seed);vertices=[];faces=[];tint=[];uv=[]
 ridge=[];H=name in ['seraya','meranti']
 for i,(length,height) in enumerate(roots):
  a=2*pi*(i+rng.uniform(-.175,.175))/len(roots)
  ridge.append((a,length,height,rng.uniform(-.204,.209),rng.uniform(.81,1.153)))
 ridge+=[(ridge[0][0]+2*pi,*ridge[0][1:])]
 seg=10 if H else 9;stride=len(roots)*seg+1
 for j,(x0,h,z0,base) in enumerate(path):
  for i,(a,L,B,bend,taper) in enumerate(ridge[:-1]):
   for k in range(seg+(1 if i==len(roots)-1 else 0)):
    q=k/seg
    b=ridge[i+1][0]
    # Concentrate loops along the sharp dorsal ridges, keeping the edge
    # thickness at ground level independent of the reach of the spur.
    wave=(1-.815*min(1.,max(0.,h/B)))**2
    rel=q-.102*sin(q*2*pi)*wave
    turn=(1-rel)*bend+rel*ridge[i+1][3]
    ang=a+(b-a)*rel+turn*wave+.034*sin(1.49*h+a+rel*(b-a))
    height=max(0.,h)
    dia=base*(1+.037*sin(3*ang+.936*h)+.029*cos(5*ang-h*.48)+.021*sin(11*ang+h*.71)+.012*cos(15*ang+2.671*h))
    lift=0
    for dist,(_,length,level,c,w) in ((rel,ridge[i]),(1-rel,ridge[i+1])):
     t=max(0.,1.-height/level)
     f=max(0.,1.-height/.56)
     slope=2.386 if H else 2.941
     fluting=dist*1.92/(w*(.156+.249*(1-t)+.062*f))
     toe=length*(t**slope*(.882+.118*cos(3*h+i*.643))+f**3*.072)
     lift+=toe*exp(-fluting**1.326)
    radius=dia+lift
    if h<0:radius*=1.031
    X=x0+cos(ang)*radius;Z=z0-sin(ang)*radius
    y=h+.026*sin(ang*3.71+h+.461*Z)+.012*cos(ang*8.2+h)
    gain=(.298+.611*min(1.,height*.846+.11)+.138*min(.729,lift))*(.958+.127*cos(6.*ang)+.079*sin(h*3.67+ang*11))
    sun=max(0.,.54+.416*sin(ang*3.83+height*.942)+.197*sin(ang*5.-height*2.41))
    moss=max(0.,.68-.117*h)*sun*(1-min(.85,lift))
    tint.append((gain*(.999-moss*.361),gain*(.943+.27*moss),gain*(.916-.401*moss)))
    vertices.append((X,y,Z))
    u=(i+rel)*(3. if name=='saman' else 2.)/len(roots)
    # Longitudinal direction follows grain swept down the flange.
    uv.append((u+.193*lift*sin(q*2*pi),.439*h-.438*lift))
    if j and (i or k):
     t=len(vertices)-1;faces.append((t-stride-1,t-stride,t,t-1))
 return pack(name,title,(x,0,0),vertices,faces,uv,tint,wood)

saman=[(-.01,-.794,.03,.758),(0,-.02,0,.739),(0,.084,0,.73),(.021,.198,-.045,.72),(.036,.352,-.077,.708),(.021,.713,-.098,.668),(.014,1.137,-.027,.634),(-.048,1.86,.06,.582),(-.197,2.513,-.082,.554),(-.35,3.22,-.16,.541),(-.432,3.877,-.151,.596),(-.48,4.65,-.04,.621),(-.37,5.55,.28,.378)]
roots=[(1.38,1.48),(.67,.92),(1.13,1.49),(.55,2.27),(1.721,1.71),(.542,1.04),(1.1,1.874)]
trunk('saman','01  Rain tree · low flare',-8,saman,roots,19)
trunk('meranti','02  Red meranti · fluted base',-2,
 [(u*.733,v,w,r*.709) for u,v,w,r in saman[:9]]
 +[(-.35,4.451,-.16,.386),(-.411,5.919,-.161,.375),(-.403,7.973,-.106,.381),(-.48,10.25,-.04,.433),(-.37,11.15,.28,.301)],
 [(2.233,2.98),(.731,1.955),(1.874,3.458),(1.044,2.349),(1.485,3.381),(1.013,2.219)],513)
trunk('seraya','03  Emergent seraya · high fins',5,
 [(.063,-.929,.046,.671),(.015,-.021,0,.646),(.011,.108,.009,.61),(.046,.245,.014,.592),(.039,.446,.06,.582),(.03,.786,.102,.54),(.015,1.373,.094,.518),(.012,2.043,.03,.49),(-.047,2.748,.059,.477),(-.093,3.566,.048,.454),(-.182,5.144,.082,.42),(.037,6.744,-.013,.402),(.27,8.863,-.206,.405),(.398,10.51,-.371,.392),(.52,12.35,-.663,.359),(.307,15.281,-.411,.278),(-.52,17.32,-.02,.189),(-.741,19.026,.419,.077)],
 [(2.215,5.701),(.932,2.87),(2.661,5.223),(1.837,4.751),(2.521,4.272)],730)
trunk('veteran','04  Mature rain tree · leaning leader',11,
 [(.021,-.829,-.016,.99),(0,0,0,.943),(.015,.126,.021,.929),(.043,.296,.047,.915),(.061,.481,.097,.887),(.07,.74,.108,.837),(.153,1.067,.108,.803),(.213,1.427,.119,.75),(.379,2.018,.244,.737),(.588,2.814,.378,.77),(.75,3.513,.456,.818),(1.346,4.471,.436,.512)],
 [(1.711,1.57),(.664,2.274),(1.078,.932),(1.49,2.323),(.927,1.439),(1.671,1.438),(.804,1.782)],61)

def rosette(name,title,x,count,seed):
 rng=Random(seed);verts=[];uv=[];tint=[];faces=[]
 for i in range(count):
  a=i*2.399+rng.uniform(-.23,.23);dx,dz=cos(a),sin(a)
  t=i/(count-1);reach=(1.-t**2*.771)*rng.uniform(.829,1.17)
  height=t*.986-.412+.102*rng.random()
  arch=.431+.208*rng.random()-.222*t
  breadth=rng.uniform(.061,.129)
  roll=rng.uniform(-.78,.78);twist=rng.uniform(-.304,.304)
  gain=rng.uniform(.696,1.19)
  old=i==0 or (i<4 and rng.random()<.311)
  tint0=(.302,.179,.079) if old else (.123+t*.122,.309+t*.106,.048+.018*t)
  steps=11
  for j in range(steps+1):
   v=j/steps;d=reach*(v*.673+v*v*.327)
   y=height*v+arch*sin(v*pi*.854)
   width=breadth*(.273*(1-v)+max(.016,sin(pi*v))**.521)
   for u in range(-1,2):
    q=roll*(.83*sin(pi*v)+.46*v)+twist*1.13*v
    side=u*width*cos(q)+twist*v*v
    flutter=abs(u)*(.024*sin(v*24+i+u)+.011*cos(v*43+i))*(.273+v*.627)
    H=y+u*width*sin(q)+abs(u)*width*.44+flutter
    verts.append((dx*d-dz*side,H,dz*d+dx*side));uv.append(((u+1)*.5,v))
    g=(.241+.728*min(1.,v*2)+.096*sin(v*4+i))*(1+u*.121)*gain
    tip=(v**8)*(.336 if i%3==0 else .092)
    tint.append(tuple(g*(c*(1-tip)+b*tip) for c,b in zip(tint0,(.417,.24,.079))))
    if j and u>-1:
     k=len(verts)-1;faces.append((k-4,k-3,k,k-1))
 return pack(name,title,(x,-4,1),verts,faces,uv,tint,green)
rosette('nest','05  Bird’s nest fern · clasping rosette',-1,15,470)
rosette('young','06  Bird’s nest fern · lateral sprout',2,8,717)
scene.unit_settings.system='METRIC'
bpy.ops.wm.save_as_mainfile(filepath=str(root/'Natives.blend'),compress=True)
payload=base64.b64encode(gzip.compress(bytes(data),8,mtime=0)).decode('ascii')
(root/'sculpt.js').write_text('// Generated in Blender by art/sg-flora/sculpt.py\nexport const parts='+json.dumps(parts,separators=(',',':'))+'\nexport const bytes="'+payload+'"\n')

