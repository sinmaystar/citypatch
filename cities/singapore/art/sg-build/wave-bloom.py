"""Build an original folded-ceramic fountain for Singapore's waterfront.

Blender local Z is up, and local X points out over the bay. The nozzle meets
the water mesh at (1.22, 0, 5.859), with its axis rising at 3.11 / 16.96.
Use -- --preview to save the editable scene to test/sg-build-output.
"""
from base64 import b64encode
from math import cos, pi, sin, sqrt, tau
from pathlib import Path
from struct import pack
import sys

import bpy
import bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree


CERAMIC = (0.965, 0.951, 0.898)
GLAZE = (0.140, 0.528, 0.518)
GLAZE_EDGE = (0.375, 0.687, 0.630)
BRONZE = (0.634, 0.445, 0.258)
PATINA = (0.242, 0.347, 0.315)
DARK = (0.145, 0.233, 0.209)
BASALT = (0.237, 0.282, 0.279)
ORIGIN = Vector((1.22, 0, 5.859))
JET = Vector((16.96, 0, 3.11)).normalized()


def mix(a, b, t):
    return a + (b - a) * t


def tint(a, b, t):
    return tuple(mix(x, y, t) for x, y in zip(a, b))


def smooth(a, b, x):
    t = min(1, max(0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def spline(knots, t):
    u = max(0, min(1, t)) * (len(knots) - 1)
    i = min(int(u), len(knots) - 2)
    f = u - i
    a, b, c, d = (Vector(knots[k]) for k in (max(0, i-1), i, i+1, min(i+2, len(knots)-1)))
    return b + .5 * f * (c - a + f * (2*a - 5*b + 4*c - d + f * (3*(b-c) + d-a)))


def linear(v):
    return v / 12.92 if v < .04045 else ((v + .055) / 1.055) ** 2.4


class Sculpture:
    def __init__(self):
        self.positions = []
        self.faces = []
        self.paints = []

    def surface(self, length, sides, shape, paint, closed=False):
        first = len(self.positions)
        rows = length if closed else length + 1
        for i in range(rows):
            for j in range(sides):
                self.positions.append(shape(i / length, j * tau / sides))
                self.paints.append(paint(i / length, j * tau / sides))
        for i in range(length):
            next_row = (i + 1) % rows
            for j in range(sides):
                a = first + i * sides
                b = first + next_row * sides
                k = (j + 1) % sides
                self.faces.append((a+j, a+k, b+k, b+j))
        if not closed:
            last = first + length * sides
            self.faces.append(tuple(reversed(range(first, first + sides))))
            self.faces.append(tuple(range(last, last + sides)))

    def object(self, name):
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(self.positions, [], self.faces)
        editable = bmesh.new()
        editable.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(editable, faces=list(editable.faces))
        editable.to_mesh(mesh)
        editable.free()
        mesh.update()
        for poly in mesh.polygons:
            poly.use_smooth = len(poly.vertices) == 4
        obj = bpy.data.objects.new(name, mesh)
        bpy.context.collection.objects.link(obj)
        return obj


# Hand-laid splines. Each petal has a different lean, twist and height.
# The fourth coordinate at each station is the half width of the ribbon.
PETALS = (
    ('High crest', ((.07,.33,1.16,.36),(-.24,.54,2.53,.54),(-1.08,1.00,4.38,.84),
                    (-1.23,1.11,6.32,.86),(-.79,.83,7.78,.53),(.03,.36,8.40,.06)), 1.66, .36),
    ('West sail', ((-.58,.10,1.14,.33),(-.87,.33,2.49,.56),(-1.66,.84,4.31,.74),
                   (-2.03,.35,5.67,.69),(-1.83,-.31,6.78,.39),(-1.24,-.81,7.26,.056)), 2.76, -.30),
    ('Low sail', ((-.24,-.65,1.15,.34),(-.52,-.84,2.33,.54),(-.98,-1.38,3.60,.78),
                  (-.57,-1.91,4.85,.70),(.16,-2.04,5.61,.44),(.82,-1.68,6.08,.053)), 4.54, .53),
    ('Harbour sail', ((.68,.37,1.12,.34),(.85,.70,2.28,.52),(1.11,1.38,3.69,.74),
                     (1.44,1.70,5.28,.63),(1.69,1.28,6.24,.32),(1.42,.76,6.72,.06)), .70, .56),
    ('Spout', ((.47,-.31,1.17,.35),(.49,-.35,2.42,.51),(.33,-.38,3.88,.69),
               (.21,-.28,5.03,.60),(.56,-.075,5.72,.31),(.96,0,5.811,.211)), 5.71, .15),
)


def make_sculpture(detail):
    piece = Sculpture()
    steps, sectors, circle_segments = (48, 24, 64) if detail else (17, 10, 24)

    # A dark stone drum and a flush bronze footing ground the white shells.
    # The height and diameter fit the existing circular steps and collider.
    footing = (
        (.10,.827,BASALT), (1.53,.827,BASALT), (1.60,.86,BASALT),
        (1.60,.982,BASALT), (1.57,1.02,BASALT), (1.355,1.02,DARK),
        (1.309,1.04,PATINA), (1.29,1.12,BRONZE), (1.25,1.165,BRONZE),
        (1.07,1.18,PATINA), (.91,1.25,PATINA), (.62,1.31,DARK), (.10,1.32,DARK),
    )

    def foot(t, a):
        r, z = footing[round(t * (len(footing) - 1))][:2]
        return (r * cos(a), r * sin(a), z)

    def foot_paint(t, a):
        c = footing[round(t * (len(footing) - 1))][2]
        return c, .68 if c in (BRONZE, PATINA) else .05

    piece.surface(len(footing)-1, circle_segments, foot, foot_paint)

    for label, knots, azimuth, roll in PETALS:
        def blade(t, angle):
            x, y, z, w = spline(knots, t)
            centre = Vector((x, y, z))
            tangent = (spline(knots, t+.0002) - spline(knots, t-.0002)).to_3d().normalized()
            theta = azimuth + roll * sin(t*pi*.73)
            across = Vector((-sin(theta), cos(theta), 0))
            across = (across - tangent * across.dot(tangent)).normalized()
            face = tangent.cross(across)
            # A flattened, cupped extrusion, closed at each rounded tip.
            s, c = sin(angle), cos(angle)
            lip = (.15 + .21 * t) * w * s*s
            rib = .025 * w * cos(s*8 - t*3) * smooth(.1,.48,t) * (1-t)
            thickness = (.123 + .070 * sin(pi*t)) if label != 'Spout' else mix(.16,.215,t**4)
            depth = c*min(w, thickness) + lip + rib
            sweep = w * s * (.12 + .30*t) * sin(pi*t)
            return centre + across*(w*s) + face*depth + tangent*sweep

        def paint(t, a):
            s, c = sin(a), cos(a)
            green = tint(GLAZE, GLAZE_EDGE, smooth(.51, .94, abs(s)) * .76)
            colour = tint(CERAMIC, green, smooth(-.03,.33,c))
            # Thinner glaze at the raised lip, near-whites on the dry outer face.
            colour = tint(colour, CERAMIC, smooth(.82,.996,abs(s)) * .62)
            polish = mix(.07, .34, smooth(0,.7,c))
            # Glaze build-up under the rim, with a faint longitudinal comb.
            tooth = .979 + .017 * sin(27*t + 3*s) * sin(14*s + t)
            shade = mix(.68, 1, smooth(0,.23,t))
            return tuple(v*tooth*shade for v in colour), polish

        piece.surface(steps, sectors, blade, paint)

    # Turned open nozzle. The bore is larger than the moving water radius.
    # The last two stations form a real recessed wall under the bronze rim.
    flare = ((-.43,.115,PATINA),(-.31,.164,PATINA),(-.22,.229,DARK),
             (-.166,.240,BRONZE),(-.07,.241,BRONZE),(-.024,.211,BRONZE),
             (.016,.210,BRONZE),(.027,.184,BRONZE),(.011,.170,PATINA),
             (-.13,.170,DARK),(-.27,.124,DARK))
    over = JET.cross(Vector((0,1,0)))

    def nozzle(t, a):
        distance, radius, _ = flare[round(t * (len(flare)-1))]
        return ORIGIN + distance * JET + radius * (cos(a)*over + sin(a)*Vector((0,1,0)))

    def nozzle_paint(t, a):
        return flare[round(t * (len(flare)-1))][2], .73

    piece.surface(len(flare)-1, circle_segments, nozzle, nozzle_paint, closed=False)
    return piece


def packet(piece, obj, rays):
    mesh = obj.data
    mesh.calc_loop_triangles()
    faces = [tuple(tri.vertices) for tri in mesh.loop_triangles]
    tree = BVHTree.FromPolygons(piece.positions, faces, all_triangles=True)
    data = bytearray()
    for vertex, (colour, metallic) in zip(mesh.vertices, piece.paints):
        p, n = vertex.co, vertex.normal.normalized()
        # Small-scale self-shadowing remains visible outside the shadow cascade.
        shade = 1
        if rays:
            tangent = n.orthogonal().normalized()
            bitangent = n.cross(tangent)
            for i in range(rays):
                altitude = (i + .5) / rays
                spin = 2.399963 * i
                direction = n * sqrt(altitude) + (tangent*cos(spin) + bitangent*sin(spin)) * sqrt(1-altitude)
                hit = tree.ray_cast(p + .012*n, direction, .48)[3]
                if hit is not None:
                    shade -= .32 * (1 - hit/.48) / rays
        rgb = [round(linear(c) * shade * 255) for c in colour]
        # Position, unit normal, linear colour, finish.
        data.extend(pack('<hhhbbbBBBB', round(p.x*2500), round(p.z*2500), round(-p.y*2500),
                         round(n.x*127), round(n.z*127), round(-n.y*127), *rgb, round(metallic*255)))
    assert len(mesh.vertices) < 65536
    for triangle in faces:
        data.extend(pack('<HHH', *triangle))
    print(obj.name, len(mesh.vertices), 'vertices', len(faces), 'triangles', len(data), 'bytes', flush=True)
    return len(mesh.vertices), b64encode(data).decode('ascii')


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    source = Path(__file__).resolve()
    packets = []
    for label, detail in (('near', True), ('far', False)):
        piece = make_sculpture(detail)
        obj = piece.object('Wave Bloom • ' + label)
        packets.append((label, packet(piece, obj, 9)))
        if not detail:
            obj.hide_set(True)
            obj.hide_render = True
    with source.with_suffix('.js').open('w') as file:
        file.write('// Generated by Blender from wave-bloom.py.\n')
        for label, (count, data) in packets:
            file.write(f"export const {label}={{count:{count},data:'{data}'}}\n")
    if '--preview' in sys.argv:
        out = source.parents[4] / 'test' / 'sg-build-output'
        out.mkdir(parents=True, exist_ok=True)
        bpy.context.scene.render.threads_mode = 'FIXED'
        bpy.context.scene.render.threads = 2
        bpy.ops.wm.save_as_mainfile(filepath=str(out / 'Wave Bloom.blend'), compress=True)


if __name__ == '__main__':
    main()
