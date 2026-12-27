"""Optical and landscape details for the matching offline Jewel scene.
All coordinates and materials are local to the editable archive.
"""
import struct,zlib
import numpy as np
from jewel_common import *
import jewel_park as maze

def shell_ink():
    # Encode a separate barycentric basis on every triangle. The shortest
    # component measures distance from the closest gasket in panel units.
    # Scale each panel by its place under the crown and its frit density.
    mesh=envelope.ob.data
    shade=mesh.attributes.new('Screen print','FLOAT_VECTOR','CORNER')
    buffer=np.empty((len(mesh.loops),3),dtype=np.float32)
    for i,f in enumerate(mesh.polygons):
        x,y,z=from_blender(f.center)
        reach=clamp((hypot(x,z)-5.99)/10.11)
        crown=clamp((y-29.7)/7.7)
        w=(.043+.052*crown+.028*noise(i+817))*(.587+.413*reach)
        for j,k in enumerate(f.loop_indices):
            buffer[k]=(0.,0.,0.)
            buffer[k,j%3]=1/w
    shade.data.foreach_set('vector',buffer.ravel())
    g=materials[glass].node_tree
    new=g.nodes.new
    bsdf=g.nodes['Principled BSDF']
    corner=new('ShaderNodeAttribute')
    corner.attribute_name='Screen print'
    xyz=new('ShaderNodeSeparateXYZ')
    g.links.new(corner.outputs['Vector'],xyz.inputs[0])
    value=xyz.outputs[0]
    for j in (1,2):
        edge=new('ShaderNodeMath');edge.operation='MINIMUM'
        g.links.new(value,edge.inputs[0]);g.links.new(xyz.outputs[j],edge.inputs[1])
        value=edge.outputs[0]
    select=new('ShaderNodeMapRange')
    select.inputs[1].default_value=.99
    select.inputs[2].default_value=1.01
    g.links.new(value,select.inputs[0])
    mix0=new('ShaderNodeMixRGB')
    mix0.inputs[1].default_value=(.786,.809,.762,1)
    mix0.inputs[2].default_value=(.29,.478,.613,1)
    g.links.new(select.outputs[0],mix0.inputs[0])
    g.links.new(mix0.outputs['Color'],bsdf.inputs['Base Color'])
    alpha=new('ShaderNodeMapRange')
    alpha.inputs[3].default_value=.671;alpha.inputs[4].default_value=.294
    g.links.new(select.outputs[0],alpha.inputs[0])
    g.links.new(alpha.outputs[0],bsdf.inputs['Alpha'])
    # Powder-fused ceramic faces scatter a little of the external light.
    g.links.new(mix0.outputs['Color'],bsdf.inputs['Emission Color'])
    bsdf.inputs['Emission Strength'].default_value=.561
    for c,title in enumerate(names):
        if title=='Bridge / woven wire':
            materials[c].node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.089

def leaf_veins():
    from jewel_photography import surface_detail
    path=out/'myrtle.rgba.z'
    if not path.exists():raise RuntimeError('Run node cities/singapore/art/sg-resort/jewel-print.mjs before Jewel photography')
    data=path.read_bytes()
    w,h=struct.unpack('<II',data[:8])
    pixels=np.frombuffer(zlib.decompress(data[8:]),dtype=np.uint8).reshape(-1,4).astype(np.float32)/255.
    pixels[:,:3]=np.power(pixels[:,:3],1.945)*np.array([1.12,.912,.949],dtype=np.float32)
    img=bpy.data.images.new('Myrtle / branch, rib and relief',w,h,alpha=True,float_buffer=True)
    img.alpha_mode='CHANNEL_PACKED'
    img.colorspace_settings.name='Non-Color'
    img.pixels.foreach_set(pixels.ravel())
    img.update();img.pack()
    for j,c in enumerate([maze.cut,maze.upper]):
        g=materials[c].node_tree
        new=g.nodes.new
        bsdf=g.nodes['Principled BSDF']
        uv=new('ShaderNodeTexCoord')
        shrink=new('ShaderNodeVectorMath');shrink.operation='SCALE'
        shrink.inputs['Scale'].default_value=.701
        g.links.new(uv.outputs['Object'],shrink.inputs[0])
        tex=new('ShaderNodeTexImage')
        tex.image=img;tex.projection='BOX';tex.projection_blend=.117
        g.links.new(shrink.outputs[0],tex.inputs['Vector'])
        mix0=new('ShaderNodeMixRGB')
        mix0.inputs[0].default_value=.106+.187*j
        mix0.inputs[2].default_value=materials[c].diffuse_color
        g.links.new(tex.outputs['Color'],mix0.inputs[1])
        g.links.new(mix0.outputs[0],bsdf.inputs['Base Color'])
        g.links.new(mix0.outputs[0],bsdf.inputs['Emission Color'])
        bsdf.inputs['Emission Strength'].default_value=.162
        relief=new('ShaderNodeBump')
        relief.inputs['Strength'].default_value=.489
        relief.inputs['Distance'].default_value=.031
        g.links.new(tex.outputs['Alpha'],relief.inputs['Height'])
        g.links.new(relief.outputs[0],bsdf.inputs['Normal'])
    surface_detail(maze.concrete,(29.2,30.1,28.3),.007,.246)
    g,bsdf,grains=surface_detail(maze.grass,(91.3,88.461,19),.014,.263)
    ramp=g.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position=.176
    ramp.color_ramp.elements[0].color=(.054,.114,.033,1.)
    ramp.color_ramp.elements[1].position=.872
    ramp.color_ramp.elements[1].color=(.208,.333,.109,1.)
    g.links.new(grains,ramp.inputs[0])
    g.links.new(ramp.outputs[0],bsdf.inputs['Base Color'])

def mist(label,concentration,fillLight,diameter,trough=False):
    # Coordinate distances are anisotropic so vapour falls back into
    # a bowl. A second octave breaks it up into smaller billows.
    c=surface(label,0xCBDDE6)
    g=materials[c].node_tree
    new=g.nodes.new
    g.nodes.remove(g.nodes['Principled BSDF'])
    volume=new('ShaderNodeVolumePrincipled')
    volume.inputs['Color'].default_value=(.779,.878,.917,1)
    volume.inputs['Anisotropy'].default_value=.13
    g.links.new(volume.outputs['Volume'],g.nodes['Material Output'].inputs['Volume'])
    uv=new('ShaderNodeTexCoord')
    pos=new('ShaderNodeVectorMath');pos.operation='SUBTRACT'
    pos.inputs[1].default_value=(.5,.5,.39 if trough else .328)
    g.links.new(uv.outputs['Generated'],pos.inputs[0])
    scaled=new('ShaderNodeVectorMath');scaled.operation='MULTIPLY'
    scaled.inputs[1].default_value=(1.991,1.991,.561 if trough else 2.317)
    g.links.new(pos.outputs[0],scaled.inputs[0])
    r=new('ShaderNodeVectorMath');r.operation='LENGTH'
    g.links.new(scaled.outputs[0],r.inputs[0])
    reach=new('ShaderNodeMapRange')
    reach.inputs[1].default_value=.097
    reach.inputs[2].default_value=.94
    reach.inputs[3].default_value=concentration
    reach.inputs[4].default_value=.0
    g.links.new(r.outputs['Value'],reach.inputs[0])
    noise0=new('ShaderNodeTexNoise')
    noise0.inputs['Scale'].default_value=1./diameter
    noise0.inputs['Detail'].default_value=3.62
    noise0.inputs['Roughness'].default_value=.496
    noise0.inputs['Distortion'].default_value=.253
    g.links.new(uv.outputs['Object'],noise0.inputs[0])
    tufts=new('ShaderNodeMapRange');tufts.interpolation_type='SMOOTHSTEP'
    tufts.inputs[1].default_value=.382
    tufts.inputs[2].default_value=.681 if trough else .773
    if trough:tufts.inputs[3].default_value=.137
    g.links.new(noise0.outputs['Fac'],tufts.inputs[0])
    density=new('ShaderNodeMath');density.operation='MULTIPLY'
    g.links.new(reach.outputs[0],density.inputs[0])
    g.links.new(tufts.outputs[0],density.inputs[1])
    g.links.new(density.outputs[0],volume.inputs['Density'])
    # Each cloud receives sky above the glass canopy. Approximate the
    # short multiple-scattering path with a weak, density-weighted glow.
    fill=new('ShaderNodeMath');fill.operation='MULTIPLY'
    fill.inputs[1].default_value=fillLight
    g.links.new(density.outputs[0],fill.inputs[0])
    volume.inputs['Emission Color'].default_value=(.762,.867,.948,1.)
    g.links.new(fill.outputs[0],volume.inputs['Emission Strength'])
    return c

def fog_pockets():
    # Four finite scattering volumes over the actual drainage inverts.
    c=mist('Water aerosol',1.87,.766,1./2.476)
    for i,(x,z,r,h) in enumerate(maze.fog['bowls']):
        q=Kit('Rain / fog bowl '+str(i+1),export=False)
        q.box(c,x,.943-h,z,r*2,1.987,r*2,maze.lawn)
        q.finish()
        q.ob.visible_shadow=False
        q.ob.visible_diffuse=False
    # The return trough sits 10.4 m lower than the first floor. Fine
    # entrained droplets fan out below the distinct ballistic streaks.
    # Concentration fades to zero before the 5.109 m acrylic wall.
    c=mist('Air entrained at the B2 trough',1.724,.603,1.12,True)
    q=Kit('Rain / return mist',export=False)
    q.box(c,0,low+5.131,0,10.19,9.807,10.19)
    q.finish()
    q.ob.visible_shadow=False
    q.ob.visible_diffuse=False

def optics():
    shell_ink()
    leaf_veins()
    fog_pockets()

