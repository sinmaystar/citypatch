"""Cycles materials for the surveyed bridge. All dimensions in metres."""
from math import tau

def prepare(mats):
 for i,m in enumerate(mats):
  m.use_nodes=True
  T=m.node_tree;L=T.links.new
  T.nodes.clear()
  def node(kind,x,y):
   n=T.nodes.new('ShaderNode'+kind)
   n.location=(x,y)
   return n
  def feed(destination,v):
   if isinstance(v,(int,float,tuple)):destination.default_value=v
   else:L(v,destination)
  def math(k,a,b,x,y):
   n=node('Math',x,y);n.operation=k
   feed(n.inputs[0],a);feed(n.inputs[1],b)
   return n.outputs[0]
  out=node('OutputMaterial',490,0)
  p=node('BsdfPrincipled',153,0)
  base=tuple(m.diffuse_color)
  p.inputs['Base Color'].default_value=base
  p.inputs['Metallic'].default_value=m.metallic
  p.inputs['Roughness'].default_value=m.roughness
  L(p.outputs[0],out.inputs[0])
  if i in (0,1,8,12):
   uv=node('TexCoord',-1740,191)
   mapping=node('VectorMath',-1549,217)
   mapping.operation='MULTIPLY'
   mapping.inputs[1].default_value=(.476,8.117,1) if i!=12 else (1,1,1)
   L(uv.outputs['UV' if i!=12 else 'Object'],mapping.inputs[0])
   noise=node('TexNoise',-1328,212)
   L(mapping.outputs[0],noise.inputs[0])
   noise.inputs['Scale'].default_value=5.1 if i!=12 else 21
   noise.inputs['Detail'].default_value=4.387
   noise.inputs['Roughness'].default_value=.632
   noise.inputs['Distortion'].default_value=.219
   tone=noise.outputs['Fac']
   if i in (0,1,8):
    split=node('SeparateXYZ',-1577,-248)
    L(uv.outputs['UV'],split.inputs[0])
    cells=math('MULTIPLY',split.outputs[1],7.23,-1377,-209)
    along=math('MULTIPLY',split.outputs[0],1/3.873,-1377,-472)
    ids=math('FLOOR',cells,0,-1140,-396)
    roll=math('MULTIPLY',ids,.374,-951,-455)
    course=math('ADD',along,roll,-731,-494)
    edge=math('FRACT',course,0,-552,-498)
    join=math('LESS_THAN',edge,.0016,-355,-503)
    groove=math('FRACT',cells,0,-1140,-192)
    line=math('LESS_THAN',groove,.029,-950,-179)
    crack=math('MAXIMUM',join,line,-154,-376)
    seed=node('TexWhiteNoise',-698,-218);seed.noise_dimensions='1D'
    L(ids,seed.inputs['W'])
    variance=math('MULTIPLY_ADD',seed.outputs['Value'],.233,-504,-157)
    variance.node.inputs[2].default_value=-.149
    tint=math('ADD',tone,variance,-336,81)
    tone=math('SUBTRACT',tint,crack,-148,172)
   ramp=node('ValToRGB',-104,432)
   lo,hi=ramp.color_ramp.elements
   lo.color=tuple(c*.116 for c in base[:3])+(1.,)
   mid=ramp.color_ramp.elements.new(.312)
   mid.color=tuple(c*.64 for c in base[:3])+(1.,)
   hi.color=tuple(min(1.,c*1.827) for c in base[:3])+(1.,)
   L(tone,ramp.inputs[0]);L(ramp.outputs[0],p.inputs['Base Color'])
   bump=node('Bump',-26,-156)
   bump.inputs['Distance'].default_value=.008 if i!=12 else .0045
   bump.inputs['Strength'].default_value=.326
   L(tone,bump.inputs['Height']);L(bump.outputs[0],p.inputs['Normal'])
  elif i==6:
   tex=node('TexCoord',-1240,110);a=node('SeparateXYZ',-1022,79)
   L(tex.outputs['UV'],a.inputs[0])
   s=math('MULTIPLY',a.outputs[0],27,-841,179)
   q=math('MULTIPLY',a.outputs[1],17.6,-841,-142)
   masks=[]
   for j,op in enumerate(('ADD','SUBTRACT')):
    y=178-j*272
    w=math(op,s,q,-630,y)
    frac=math('FRACT',w,0,-443,y)
    masks.append(math('LESS_THAN',frac,.087,-250,y))
   mask=math('MAXIMUM',*masks,-81,46)
   L(mask,p.inputs['Alpha'])
   p.inputs['Metallic'].default_value=.571
   p.inputs['Roughness'].default_value=.462
  elif i==7:
   p.inputs['Emission Color'].default_value=base
   p.inputs['Emission Strength'].default_value=.643
  elif i==4:
   p.inputs['Roughness'].default_value=.198
   p.inputs['Coat Weight'].default_value=.211

