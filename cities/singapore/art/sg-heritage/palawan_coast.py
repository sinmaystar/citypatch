"""The in-game shoreline, plants, outcrops and a Cycles water study."""
from stonework import *
sys.path.insert(0,str(HOME.parent/'sg-flora'))
from trees import Grove
def walk(h,paths):
    P=h.part(0,'Live • island walk')
    # Join at the angle bisector. Separate overlapping ribbons caused a
    # dark triangle at the two short curves under the footbridge.
    points=[]
    for path in paths:
        for x,z in zip(*[iter(path)]*2):
            spot=Vector((x-h.x,h.z-z,0))
            if not points or (spot-points[-1]).length>.021:points.append(spot)
    normal=[(b-a).normalized().cross(Vector((0,0,1))) for a,b in zip(points,points[1:])]
    strip=[]
    for j,spot in enumerate(points):
        left=normal[max(0,j-1)];right=normal[min(j,len(normal)-1)]
        side=(left+right).normalized()
        side/=side.dot(left)
        for sign in [-1,1]:
            c=spot+side*sign
            strip.extend([(c.x,c.y,2.067),(c.x,c.y,1.892)])
    faces=[]
    for k in range(0,len(strip)-4,4):
        faces.extend([(k,k+2,k+6,k+4),(k,k+4,k+5,k+1),(k+3,k+7,k+6,k+2)])
    P.piece(strip,faces,'b6ab998')
def rope_detail(h):
    for shade in ['96704e3','73563d3','9374583','9674553','85654b3']:
        m=material(shade,h.cache)
        nt=m.node_tree;node=nt.nodes.new;link=nt.links.new
        p=nt.nodes.get('Principled BSDF')
        p.inputs['Roughness'].default_value=.882
        p.inputs['Sheen Weight'].default_value=.214
        grain=node('ShaderNodeTexNoise');grain.inputs['Scale'].default_value=318
        grain.inputs['Detail'].default_value=2.22
        link(node('ShaderNodeTexCoord').outputs['Object'],grain.inputs[0])
        ramp=node('ShaderNodeValToRGB')
        a,b=ramp.color_ramp.elements
        a.position=.237;b.position=.776
        a.color=(*[v*.427 for v in lin(shade)],1)
        b.color=(*[v*1.48 for v in lin(shade)],1)
        link(grain.outputs[0],ramp.inputs[0]);link(ramp.outputs[0],p.inputs['Base Color'])
        bump=node('ShaderNodeBump');bump.inputs['Distance'].default_value=.00112
        bump.inputs['Strength'].default_value=.533
        link(grain.outputs[0],bump.inputs['Height']);link(bump.outputs[0],p.inputs['Normal'])
def beach(h):
    # Keep this a separate collection so the runtime does not get the
    # beach twice. All world-space heights refer to the water datum.
    data=json.loads((OUT/'palawan-coast.json').read_text())
    stride=data['stride']
    walk(h,data['paths']);rope_detail(h)
    q=h.part(0,'Live • sand')
    V=[(x-h.x,h.z-z,y) for x,z,y in data['points']]
    F=[(i,i+stride,i+1) for j in range(stride-1) for i in range(j*stride,(j+1)*stride-1)]
    q.piece(V,F+[(c,b,b+1) for a,b,c in F],'d6c09c')
    terrain=material('d6c09c',h.cache)
    nt=terrain.node_tree;node=nt.nodes.new;link=nt.links.new
    p=nt.nodes.get('Principled BSDF')
    coords=node('ShaderNodeTexCoord').outputs['Object']
    noise=node('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=1.06
    noise.inputs['Detail'].default_value=6.1
    link(coords,noise.inputs[0])
    depth=node('ShaderNodeSeparateXYZ');link(coords,depth.inputs[0])
    level=node('ShaderNodeMath');level.operation='MULTIPLY_ADD'
    link(depth.outputs[2],level.inputs[0]);level.inputs[1].default_value=.399
    dunes=node('ShaderNodeMapRange')
    dunes.inputs['To Min'].default_value=.057;dunes.inputs['To Max'].default_value=.312
    link(noise.outputs[0],dunes.inputs[0]);link(dunes.outputs[0],level.inputs[2])
    level.inputs[1].default_value=.426
    ramp=node('ShaderNodeValToRGB').color_ramp
    ramp.elements[0].position=.221;ramp.elements[0].color=(*lin('8c7254'),1)
    ramp.elements[1].position=.453;ramp.elements[1].color=(*lin('e6d3b3'),1)
    ramp.elements.new(.792).color=(*lin('cfb68c'),1)
    ramp.elements.new(.999).color=(*lin('797449'),1)
    rr=next(n for n in nt.nodes if n.type=='VALTORGB')
    link(level.outputs[0],rr.inputs[0]);link(rr.outputs[0],p.inputs[0])
    bump=node('ShaderNodeBump');bump.inputs['Strength'].default_value=.265
    bump.inputs['Distance'].default_value=.081
    link(noise.outputs[0],bump.inputs['Height']);link(bump.outputs[0],p.inputs['Normal'])
    group=bpy.data.collections.new('Littoral planting • Palawan')
    bpy.context.scene.collection.children.link(group)
    kinds=sorted({a[3] for a in data['plants'] if a[3]!=18})
    lush=Grove(kinds=kinds,link=False)
    rock=data['rock'];v=rock['p'];f=rock['f']
    granite=bpy.data.meshes.new('Boulders')
    granite.from_pydata([(x,-z,y) for x,y,z in zip(*[iter(v)]*3)],[],list(zip(*[iter(f)]*3)))
    granite.update();granite.materials.append(material('6860578',h.cache))
    finish_uv(granite)
    for x,y,z,k,a,w,H,*_ in data['plants']:
        if k==18:
            ob=bpy.data.objects.new('Outcrop',granite)
            ob.location=(x-h.x,h.z-z,y);ob.rotation_euler.z=a
            ob.scale=(w,w,H);group.objects.link(ob)
        else:lush.plant(k,x-h.x,y,z-h.z,a,s=w,h=H,collection=group)
def strait(h):
    water=h.part(0,'Live • strait')
    water.piece([(-1391,-1547,0),(1391,-1547,0),(1391,1547,0),(-1391,1547,0)],[(0,1,2,3)],'386c646')
    m=material('386c646',h.cache)
    nt=m.node_tree;node=nt.nodes.new;link=nt.links.new
    p=nt.nodes.get('Principled BSDF')
    p.inputs['Roughness'].default_value=.058
    p.inputs['Metallic'].default_value=.162
    p.inputs['IOR'].default_value=1.333
    p.inputs['Transmission Weight'].default_value=.124
    coords=node('ShaderNodeTexCoord').outputs['Object']
    slope=None
    for x,y,f,detail,r in ((.61,1.931,1.35,2.03,.061),(1.322,.828,4.2,1.08,.007)):
        stretch=node('ShaderNodeVectorMath');stretch.operation='MULTIPLY'
        stretch.inputs[1].default_value=(x,y,1)
        link(coords,stretch.inputs[0])
        noise=node('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=f
        noise.inputs['Detail'].default_value=detail;link(stretch.outputs[0],noise.inputs[0])
        bump=node('ShaderNodeBump');bump.inputs['Strength'].default_value=.829
        bump.inputs['Distance'].default_value=r
        link(noise.outputs[0],bump.inputs['Height'])
        if slope:link(slope,bump.inputs['Normal'])
        slope=bump.outputs[0]
    link(slope,p.inputs['Normal'])

