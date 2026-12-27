"""Cycles-only pigment and microscopic relief for the editable specimens.

The game uses its own analytical GLSL implementation in angling-fish.js.
This file stays entirely in Blender's native material graph so an artist can
change the scale rows, spotting, thickness and colour in the .blend.
"""
import bpy
def specimen_material(k,name,membrane=False):
    mat=bpy.data.materials.new(name)
    mat.use_nodes=True
    graph=mat.node_tree
    output=graph.nodes.get('Material Output')
    bsdf=graph.nodes.get('Principled BSDF')
    def node(kind,label=None,**args):
        n=graph.nodes.new('ShaderNode'+kind)
        if label:n.label=label
        for prop,v in args.items():setattr(n,prop,v)
        return n
    def plug(value,input):
        if isinstance(value,bpy.types.NodeSocket):graph.links.new(value,input)
        else:input.default_value=value
    def math(op,x,y=0):
        n=node('Math',operation=op)
        plug(x,n.inputs[0]);plug(y,n.inputs[1])
        return n.outputs[0]
    def add(x,y):return math('ADD',x,y)
    def sub(x,y):return math('SUBTRACT',x,y)
    def mul(x,y):return math('MULTIPLY',x,y)
    def sq(x):return mul(x,x)
    def colour(a,b,mix,op='MIX',label=None):
        n=node('MixRGB',label,blend_type=op)
        for v,q in zip((mix,a,b),n.inputs):plug(v,q)
        return n.outputs[0]
    def slope(x,a,b):
        n=node('MapRange',interpolation_type='SMOOTHSTEP',clamp=True)
        for v,q in zip((x,a,b,0,1),n.inputs):plug(v,q)
        return n.outputs[0]
    base=node('VertexColor','Dermal cells',layer_name='Pigment').outputs['Color']
    coord=node('TexCoord').outputs['Object']
    split=node('SeparateXYZ')
    plug(coord,split.inputs[0])
    x,y,z=split.outputs[:]
    u=mul(x,-1)
    def noise(freq,detail=2.):
        n=node('TexNoise','Pigment variation')
        for p,v in [('Vector',coord),('Scale',freq),('Detail',detail),('Roughness',.62)]:plug(v,n.inputs[p])
        return n.outputs['Fac']
    flecks=noise(298.)
    dust=noise(39.,4.)
    c=colour(base,add(.649,mul(.649,dust)),.62,'MULTIPLY','Mucus and skin')
    if not membrane:
        # Staggered imbricate scales. Only their free edge stands proud.
        count=[50,127,72,158,56,85][k]
        row=mul(add(z,sub(mul(.105,math('ABSOLUTE',y)),mul(.021,math('SINE',mul(6.26,u))))),count*1.185)
        col=add(mul(sub(u,mul(.173,z)),count),mul(.5,math('FLOOR',row)))
        du,dv=math('FRACT',col),sub(math('FRACT',row),.5)
        line=sub(du,add(.23,mul(1.72,sq(dv))))
        overlap=slope(math('ABSOLUTE',line),.14,.017)
        mask=slope(u,.178,.267)
        embossed=mul(mask,sub(du,mul(.53,overlap)))
        c=colour(c,(.192,.201,.198,1),mul(overlap,mul(mask,.293)),'MULTIPLY','Scale pocket occlusion')
        bump=add(mul(.34,flecks),embossed)
    else:
        bump=add(mul(.4,dust),mul(.6,flecks))
    if k==2 and not membrane:
        for i,(p,q,r) in enumerate([(.34,.037,.044),(.475,.023,.044),(.61,.011,.042),(.77,.003,.03)]):
            d=add(math('SQRT',add(sq(sub(p,u)),sq(sub(q,z)))),mul(.009,sub(flecks,.5)))
            c=colour(c,(.81,.596,.191,1),slope(d,r+.013,r+.005),label='Ocellus rim')
            c=colour(c,(.006,.018,.014,1),slope(d,r+.004,r-.003),label='Ocellus center')
    if k==3:
        plane=node('CombineXYZ','Planar flank coordinates')
        plug(x,plane.inputs[0]);plug(add(z,mul(y,.163)),plane.inputs[1])
        for scale,r,G in [(48.,.171,.86),(78.,.122,.644)]:
            n=node('TexVoronoi','Orange-spotted melanophores',feature='F1',distance='EUCLIDEAN')
            n.voronoi_dimensions='2D'
            for p,v in [('Vector',plane.outputs[0]),('Scale',scale),('Randomness',.916)]:plug(v,n.inputs[p])
            dist=add(n.outputs['Distance'],mul(.102,sub(flecks,.563)))
            c=colour(c,(.197,.036,.009,1),mul(G,slope(dist,r+.047,r-.016)),label='Orange spotting')
    c=colour(c,add(.629,mul(.671,flecks)),.72,'MULTIPLY','Dermal flecks')
    normals=node('Bump','Fin folds' if membrane else 'Scale relief')
    for n,v in [('Height',bump),('Strength',.191 if k==3 else .274 if membrane else .319),('Distance',.00131)]:
        plug(v,normals.inputs[n])
    for p,v in [('Normal',normals.outputs[0]),('Base Color',c),('Coat Weight',.22),('Coat Roughness',.197),
        ('Metallic',.093 if membrane else .323),('Roughness',add(.215,mul(.33,dust)))]:
        plug(v,bsdf.inputs[p])
    if membrane:
        leaf=node('BsdfTranslucent')
        plug(c,leaf.inputs[0])
        mix=node('MixShader')
        for value,q in zip((.24,bsdf.outputs[0],leaf.outputs[0]),mix.inputs):plug(value,q)
        plug(mix.outputs[0],output.inputs[0])
    # Layout is deterministic and editable. Walk towards the texture roots.
    rank={output:0}
    def visit(n):
        for sock in n.inputs:
            for link in sock.links:
                a=link.from_node
                if rank.get(a,-1)<rank[n]+1:
                    rank[a]=rank[n]+1;visit(a)
    visit(output)
    lines={}
    for n,d in rank.items():
        row=lines.get(d,0)
        n.location=(-304*d,-row)
        lines[d]=row+(588 if n.bl_idname=='ShaderNodeBsdfPrincipled' else 331)
    return mat

