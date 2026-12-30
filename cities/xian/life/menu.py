"""Make the three product pictures for the Xiaozhai light box.

blender -b -t 2 --factory-startup -P cities/xian/life/menu.py -- menu.webp
Use a third of the samples and resolution for a proof with -- menu.webp proof.
One model unit represents ten centimetres. All surfaces are built here.
"""
import math
import random
import sys
from math import cos, sin, tau, pi
from pathlib import Path

import bpy
from mathutils import Vector

args = sys.argv[sys.argv.index('--')+1:]
proof = 'proof' in args
rng = random.Random(176)
uniform = rng.uniform
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 10 if proof else 30
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 9
scene.cycles.transmission_bounces = 8
scene.render.resolution_x = 1440
scene.render.resolution_y = 288
scene.render.resolution_percentage = 34 if proof else 100
scene.render.image_settings.file_format = 'WEBP'
scene.render.image_settings.quality = 91
scene.render.filepath = str(Path(args[0]).resolve())
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.world = bpy.data.worlds.new('Courtyard')
scene.world.color = (.32, .34, .44)


def finish(name, rgb, rough=.42, bump=0, clear=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    tree = m.node_tree
    bsdf = tree.nodes.get('Principled BSDF')
    sockets = bsdf.inputs
    sockets['Base Color'].default_value = (*rgb, 1.)
    sockets['Roughness'].default_value = rough
    sockets['Transmission Weight'].default_value = clear
    if bump:
        n = tree.nodes.new('ShaderNodeTexNoise')
        n.inputs['Scale'].default_value = bump
        n.inputs['Detail'].default_value = 5.
        p = tree.nodes.new('ShaderNodeBump')
        p.inputs['Strength'].default_value = .33
        p.inputs['Distance'].default_value = .034
        tree.links.new(n.outputs['Fac'], p.inputs['Height'])
        tree.links.new(p.outputs['Normal'], sockets['Normal'])
    return m


rice = finish('Ground rice', (.95, .84, .663), .62, 132)
porcelain = finish('Glaze', (.81, .873, .935), .143, 71)
cobalt = finish('Blue rim', (.025, .123, .347), .212)
tray = finish('Oiled pearwood', (.242, .046, .013), .391, 29)
jam = finish('Rose preserve', (.417, .009, .032), .178, 83)
rose = finish('Rose petal', (.628, .038, .078), .288)
plum = finish('Ume', (.039, .006, .002), .378, 88)
osmanthus = finish('Osmanthus', (.932, .378, .018), .373)
nut = finish('Peanut', (.781, .437, .154), .62, 63)
sesame = finish('Sesame', (.147, .04, .006))
reed = finish('Reed', (.654, .364, .14), .301, 91)
wood = finish('Steamed bamboo', (.39, .166, .046), .403, 54)
dark = finish('Walnut', (.068, .021, .013), .32, 56)
glass = finish('Cup', (.961, .98, 1.), .046, 0, .97)
ice = finish('Ice', (.887, .964, .981), .137, 32, .71)
tea = finish('Plum drink', (.64, .064, .012), .217, 0, .15)
green = finish('Mint', (.058, .241, .019), .61, 38)

# Batch the grains, flowers and turned dishes by finish for the light bake.
batches = {}


def surface(m, n, rings):
    pts, faces = batches.setdefault(m, ([], []))
    for j, ring in enumerate(rings):
        base = len(pts)
        pts.extend(ring)
        if j:
            for i in range(n):
                p, q = base+i, base+(i+1) % n
                faces.append((p-n, q-n, q, p))


def turn(m, x, y, z, shape, wobble=0., n=60):
    def point(a, r, h):
        r *= 1.+wobble*(.34*sin(13*a)+uniform(-.66, .66))
        return x+r*cos(a), y+r*sin(a), z+h+wobble*uniform(-.19, .19)
    surface(m, n, [[point(tau*i/n, r, h) for i in range(n)] for r, h in shape])


def grain(m, x, y, z, a, b, c, tilt=0., n=8):
    co, si = cos(tilt), sin(tilt)
    def ring(t):
        for i in range(n):
            u = a*cos(t)*cos(tau*i/n)
            v = b*cos(t)*sin(tau*i/n)
            yield x+co*u-si*v, y+co*v+si*u, z+c*sin(t)
    surface(m, n, [ring((j/n-.5)*pi) for j in range(n+1)])


def flowers(x, y, z, radius, count, colours):
    for _ in range(count):
        a = uniform(0, tau)
        d = radius*math.sqrt(rng.random())
        grain(rng.choice(colours), x+cos(a)*d, y+sin(a)*d, z+uniform(0, .012),
              uniform(.012, .037), uniform(.009, .015), .012, uniform(0, tau), 6)


def cake(x, y, base, syrup):
    turn(rice, x, y, base, [(.001, 0), (.251, 0), (.277, .012), (.29, .042),
         (.29, .244), (.284, .26), (.253, .272), (.001, .275)], .029)
    turn(syrup, x, y, base+.261, [(.001, 0), (.26, 0), (.277, .016), (.242, .036),
         (.001, .041)], .046)
    flowers(x, y, base+.3, .251, 65, [rose, rose, nut, sesame, osmanthus])
    for _ in range(220):
        a = uniform(0, tau)
        grain(rice, x+.289*cos(a), y+.289*sin(a), base+uniform(.038, .247),
              .009, .006, .006, a, 4)


turn(dark, 0, 0, -.26, [(.001, 0), (15, 0), (15, .259), (.001, .26)])
turn(porcelain, -2.86, -.18, 0, [(.001, 0), (.82, 0), (1.107, .08),
     (1.266, .17), (1.264, .211), (1.193, .219), (.861, .088), (.001, .063)])
turn(cobalt, -2.86, -.18, 0, [(1.18, .216), (1.223, .222)])
for i, (dx, y) in enumerate([(-.63, -.34), (.028, -.42), (.67, -.24),
                             (-.354, .236), (.32, .19)]):
    cake(-2.86+dx, y, .082, jam if i != 4 else osmanthus)
for y in [-.76, -.67]:
    grain(reed, -2.093, y, .204, .481, .016, .014, -.25, 24)

turn(tray, 0, .01, 0, [(.001, 0), (1.194, 0), (1.341, .148), (1.34, .211),
     (1.293, .218), (1.184, .121), (.001, .116)])
for j in range(7):
    x, y = (0., 0.) if j == 6 else (.808*cos(j*tau/6), .808*sin(j*tau/6))
    count = 2 if abs(y) > .35 else 3
    for i in range(count):
        base = .117+.368*i
        turn(wood, x, y, base, [(.01, 0), (.38, 0), (.395, .017), (.391, .346),
             (.381, .367), (.321, .371), (.291, .354), (.291, .119), (.001, .11)], .006)
        turn(reed, x, y, base, [(.394, .29), (.395, .308)])
    top = base+.351
    turn(rice, x, y, top, [(.3, -.04), (.305, 0), (.272, .013), (.001, .01)], .009)
    flowers(x, y, top+.01, .201, 35, [sesame, osmanthus, rose, nut])

for x, y in [(2.41, -.08), (3.372, -.24)]:
    turn(glass, x, y, 0, [(.001, 0), (.338, 0), (.371, .05),
         (.459, 1.32), (.452, 1.345), (.432, 1.337), (.346, .102), (.001, .083)])
    turn(tea, x, y, .088, [(.001, 0), (.343, 0), (.422, 1.11), (.41, 1.14), (.001, 1.132)])
    for i in range(4):
        a = pi*.5*i
        bpy.ops.mesh.primitive_cube_add(size=.27, location=(x+.221*cos(a), y+.216*sin(a), 1.185))
        cube = bpy.context.object
        cube.rotation_euler = (uniform(0, .54), uniform(0, .42), uniform(0, 2.))
        cube.data.materials.append(ice)
        bevel = cube.modifiers.new('Soft corners', 'BEVEL')
        bevel.width = .051
        bevel.segments = 4
    flowers(x, y, 1.284, .36, 52, [osmanthus, nut, osmanthus])
    for i in range(74):
        a, h = uniform(-pi, 0), uniform(.15, 1.19)
        r = .373+.069*h
        grain(glass, x+r*cos(a), y+r*sin(a), h, .009, .009, uniform(.009, .02))

for i in range(5):
    grain(plum, 2.63+.19*i, -.583-.144*(i % 2), .094, .15, .126, .135, i, 18)
    grain(green, 2.084, -.612, .102+.016*i, .258, .074, .021, .43*i, 16)
flowers(2.988, -.703, .023, .55, 124, [osmanthus, nut])
for m, (points, polys) in batches.items():
    mesh = bpy.data.meshes.new(m.name)
    mesh.from_pydata(points, [], polys)
    mesh.materials.append(m)
    mesh.polygons.foreach_set('use_smooth', [True]*len(polys))
    scene.collection.objects.link(bpy.data.objects.new(m.name, mesh))


def face(o, aim):
    o.rotation_euler = (Vector(aim)-o.location).to_track_quat('-Z', 'Y').to_euler()


for location, colour, size, power in [
        ((-4, -3, 5), (1., .927, .817), 4., 330.),
        ((2, 3, 4), (1., .813, .663), 3.5, 470.),
        ((5, -2, 3), (.916, .934, 1.), 2., 255.),
        ((3.8, -3, 1.6), (1., .6, .39), 1.1, 66.)]:
    bpy.ops.object.light_add(type='AREA', location=location)
    light = bpy.context.object
    light.data.color, light.data.size, light.data.energy = colour, size, power
    face(light, (0, 0, .4))

bpy.ops.object.camera_add(location=(0, -13, 10))
camera = scene.camera = bpy.context.object
camera.data.type = 'ORTHO'
camera.data.ortho_scale = 10.715
face(camera, (0, 0, .455))
bpy.ops.render.render(write_still=True)
