"""Bake contact light into the example's glTF occlusion channel with Cycles.

The authoring script creates mostly planar panels and trim. Give each large
face a non-overlapping rectangular chart. Tiny fasteners and leaflets use a
neutral texel, so a large roof cannot bleed on to a nearby brass doorknob.
"""
from math import ceil
import bpy
import numpy as np


def unwrap(objects, size):
    charts = []
    border = 4 if size >= 2048 else 2
    neutral = (8/size, 8/size)
    for obj in objects:
        geo = obj.data
        uv = geo.uv_layers.new(name='Contact')
        for face in geo.polygons:
            vertices = [geo.vertices[geo.loops[i].vertex_index].co.copy() for i in face.loop_indices]
            # A sloped roof strip can be metres long but only a few cm wide.
            # Align the chart to its longest edge, not to a world axis.
            along = max([p-vertices[i-1] for i, p in enumerate(vertices)], key=lambda d: d.length_squared)
            along.normalize()
            across = face.normal.cross(along).normalized()
            coords = [(p.dot(along), p.dot(across)) for p in vertices]
            xs, ys = zip(*coords)
            left, bottom = min(xs), min(ys)
            width, height = max(xs)-left, max(ys)-bottom
            if face.area < .026 or min(width, height) < .038:
                for i in face.loop_indices:
                    uv.data[i].uv = neutral
                continue
            points = [((x-left)/width, (y-bottom)/height) for x, y in coords]
            if width < height:
                width, height = height, width
                points = [(1-b, a) for a, b in points]
            charts.append((width, height, uv, list(face.loop_indices), points))

    charts.sort(key=lambda row: -row[1])
    def pack(density, write=False):
        x, y, row = 0, 18, 0
        for width, height, uv, ids, points in charts:
            w, h = max(2, ceil(width*density)), max(2, ceil(height*density))
            span = w+2*border
            if x+span > size:
                x, y, row = 0, y+row, 0
            row = max(row, h+2*border)
            if span > size or row+y > size:
                return False
            if write:
                for i, (a, b) in zip(ids, points):
                    uv.data[i].uv = ((x+border+.5+a*(w-1))/size,
                                     (y+border+.5+b*(h-1))/size)
            x += span
        return True
    lo, hi = 0., 128.
    for _ in range(18):
        mid = (lo+hi)*.5
        if pack(mid):
            lo = mid
        else:
            hi = mid
    print(f'Packing {len(charts)} faces at {lo:.2f}', flush=True)
    if lo < 3 or not pack(lo, True):
        raise RuntimeError('Not enough contact map resolution')
    print(f'Contact map · {len(charts)} charts at {lo:.2f} pixels per metre', flush=True)
    return border


def bake(size=2048, samples=24):
    scene = bpy.context.scene
    objects = [o for o in scene.objects if o.type == 'MESH' and not o.hide_render]
    materials = {mat for o in objects for mat in o.data.materials}
    border = unwrap(objects, size)
    # Do not assign the occlusion texture to the non-rendering collider meshes.
    helper = bpy.data.materials.new(name='Builder volumes')
    for o in scene.objects:
        if o.type == 'MESH' and o.hide_render:
            o.data.materials.clear()
            o.data.materials.append(helper)
    image = bpy.data.images.new('Indirect contact', width=size, height=size, alpha=False, float_buffer=False)
    image.colorspace_settings.name = 'Non-Color'
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = max(1, samples//8)
    scene.cycles.use_denoising = False
    scene.cycles.max_bounces = 0
    scene.world = bpy.data.worlds.new('Light study')
    sockets = []
    for mat in materials:
        tree = mat.node_tree
        output = tree.nodes.get('Material Output')
        node = tree.nodes.new('ShaderNodeTexImage')
        node.location = (-440, -530)
        node.image = image
        occlusion = tree.nodes.new('ShaderNodeAmbientOcclusion')
        occlusion.inputs['Distance'].default_value = 1.95
        occlusion.samples = min(8, samples)
        light = tree.nodes.new('ShaderNodeEmission')
        tree.links.new(occlusion.outputs['Color'], light.inputs['Color'])
        tree.links.new(light.outputs['Emission'], output.inputs['Surface'])
        sockets.append((tree, node, output, occlusion, light))
        tree.nodes.active = node
    bpy.ops.object.select_all(action='DESELECT')
    for o in objects:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    result = bpy.ops.object.bake(type='EMIT', margin=border, margin_type='EXTEND', use_clear=True)
    if 'FINISHED' not in result:
        raise RuntimeError('Cycles did not complete the occlusion bake')
    # A tiny separable filter suppresses sampling noise. Only the indirect
    # diffuse term is attenuated at runtime. Lamp and sunlight stay dynamic.
    pixels = np.empty(size*size*4, np.float32)
    image.pixels.foreach_get(pixels)
    rgb = pixels.reshape((size,size,4))
    src = rgb[:,:,0].copy()
    for axis in (0,1):
        src = (.56*src + .22*(np.roll(src,-1,axis)+np.roll(src,1,axis)))
    value = np.clip(.16+.91*src, .16, 1.)
    value[:17,:17] = .91
    rgb[:,:,:3] = value[:,:,None]
    rgb[:,:,3] = 1.
    image.pixels.foreach_set(pixels)
    image.update()
    image.file_format = 'PNG'
    image.pack()
    group = bpy.data.node_groups.new('glTF Material Output', 'ShaderNodeTree')
    group.interface.new_socket(name='Occlusion', in_out='INPUT', socket_type='NodeSocketFloat')
    for tree, node, output, occlusion, light in sockets:
        tree.nodes.remove(occlusion)
        tree.nodes.remove(light)
        tree.links.new(tree.nodes.get('Principled BSDF').outputs['BSDF'], output.inputs['Surface'])
        target = tree.nodes.new('ShaderNodeGroup')
        target.node_tree = group
        target.location = (-90, -530)
        tree.links.new(node.outputs['Color'], target.inputs['Occlusion'])
    bpy.ops.object.select_all(action='DESELECT')
    scene.world = None
    print(f'Contact occlusion · {size}px · range {value.min():.3f}–{value.max():.3f} · mean {value.mean():.3f}', flush=True)
