"""Shared cabin light and display setup for the Crystal Mover study and
the posed three-car train in the complete Jewel scene. All three cars
instance one mesh. Assign UV indices once, before adding their lights.
"""
from jewel_apm import *
from jewel_apm_car import lightTube,glassPanel,rubberFloor
from mathutils import Matrix,Vector

def installCabin(collection,matrices,sheet=None):
    def glowMat(c,exposure):
        sh=materials[c].node_tree.nodes['Principled BSDF']
        sh.inputs['Emission Color'].default_value=materials[c].diffuse_color
        sh.inputs['Emission Strength'].default_value=exposure
    glowMat(lightTube,3.4)
    glowMat(glassPanel,1.16)
    if sheet and sheet.is_file():
        image=bpy.data.images.load(str(sheet.resolve()))
        image.pack()
        tree=materials[glassPanel].node_tree
        bsdf=tree.nodes['Principled BSDF']
        tex=tree.nodes.new('ShaderNodeTexImage');tex.image=image
        tree.links.new(tex.outputs['Color'],bsdf.inputs['Base Color'])
        tree.links.new(tex.outputs['Color'],bsdf.inputs['Emission Color'])
        mesh=car.ob.data
        uv=mesh.uv_layers.new(name='Passenger display')
        for poly in mesh.polygons:
            if car.lookup[poly.material_index]!=glassPanel:continue
            mid=from_blender(poly.center)
            for i in poly.loop_indices:
                p=from_blender(mesh.vertices[mesh.loops[i].vertex_index].co)
                x,y,z=p
                if abs(mid[0])>4.57:
                    u=.5+(1 if x>0 else -1)*z*.868
                    v=1-(850-(y-2.913)*1132)/944
                else:
                    u=(x/.872+.5)%1
                    if z>0:u=1-u
                    h=clamp((y-2.849)/.147)
                    k=floor((mid[0]+5.4)/.872+.32)%3
                    v=1-((181 if k==2 else 256)*(1-h)+k*280+8)/944
                uv.data[i].uv=(max(.004,min(.996,u)),max(.004,min(.996,v)))
    # Etched aggregate under the seats, with the same carpet tint as WebGL.
    tree=materials[rubberFloor].node_tree
    noise=tree.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=415
    noise.inputs['Detail'].default_value=2
    stain=tree.nodes.new('ShaderNodeValToRGB')
    stain.color_ramp.elements[0].color=(.039,.041,.045,1)
    stain.color_ramp.elements[0].position=.303
    stain.color_ramp.elements[1].color=(.069,.073,.078,1)
    stain.color_ramp.elements[1].position=.72
    tree.links.new(noise.outputs['Fac'],stain.inputs['Fac'])
    tree.links.new(stain.outputs['Color'],tree.nodes['Principled BSDF'].inputs['Base Color'])
    glass=materials[tint].node_tree.nodes['Principled BSDF']
    glass.inputs['Alpha'].default_value=.22
    glass.inputs['Transmission Weight'].default_value=.24
    for matrix in matrices:
        for x in [-3.2,0,3.2]:
            for z in [-.815,.815]:
                lamp=bpy.data.lights.new('Cabin cove','AREA')
                lamp.shape='RECTANGLE';lamp.size=2.85;lamp.size_y=.169
                lamp.energy=22.4;lamp.color=(1,.936,.809)
                obj=bpy.data.objects.new('Skylight',lamp)
                collection.objects.link(obj)
                obj.location=matrix @ Vector(to_blender((x,2.934,z)))
                obj.rotation_euler=matrix.to_euler()

