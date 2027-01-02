"""Generate five low-poly architectural rubble GLB props for close-up CityPatch ruins.

Run from the repository root:
  blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P art/destruction/generate.py

All coordinates are Blender metres (Z-up). glTF export converts to Y-up.
Each asset rests on Z = 0 with a subtle -0.02 m contact skirt so it seats
cleanly onto sloped procedural rubble surfaces without floating.
"""
import hashlib
import json
import math
from math import cos, pi, sin, tau
from pathlib import Path
from random import Random
import bpy
import bmesh
from mathutils import Euler, Matrix, Vector

ROOT = Path(__file__).resolve().parent
OUT_DIR = ROOT


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.unit_settings.system = 'METRIC'
    bpy.context.scene.unit_settings.scale_length = 1.0


def srgb_to_linear(c):
    return ((c + 0.055) / 1.055) ** 2.4 if c > 0.04045 else c / 12.92


def make_material(name, hex_colour, roughness=0.88, metallic=0.0):
    mat = bpy.data.materials.new(name=name)
    rgb = tuple(srgb_to_linear(int(hex_colour[i:i + 2], 16) / 255.0) for i in (0, 2, 4))
    rgba = rgb + (1.0,)
    mat.diffuse_color = rgba
    if mat.node_tree is None:
        mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value = rgba
    bsdf.inputs['Roughness'].default_value = roughness
    bsdf.inputs['Metallic'].default_value = metallic
    return mat


class PropBuilder:
    def __init__(self, name, seed):
        self.name = name
        self.rng = Random(seed)
        self.materials = []
        self.mat_idx = {}
        self.bm = bmesh.new()

    def mat(self, name, hex_colour, roughness=0.88, metallic=0.0):
        if name not in self.mat_idx:
            self.mat_idx[name] = len(self.materials)
            self.materials.append(make_material(name, hex_colour, roughness, metallic))
        return self.mat_idx[name]

    def add_faces(self, verts, faces, mat_index, smooth=False):
        bm_verts = [self.bm.verts.new(Vector(v)) for v in verts]
        created = []
        for f in faces:
            try:
                face = self.bm.faces.new([bm_verts[i] for i in f])
                face.material_index = mat_index
                face.smooth = smooth
                created.append(face)
            except ValueError:
                pass
        return bm_verts, created

    def add_box(self, center, size, rot=(0, 0, 0), mat_index=0, jitter=0.0, taper=(1.0, 1.0)):
        hx, hy, hz = size[0] * 0.5, size[1] * 0.5, size[2] * 0.5
        tx, ty = taper
        local = [
            (-hx, -hy, -hz), (hx, -hy, -hz), (hx, hy, -hz), (-hx, hy, -hz),
            (-hx * tx, -hy * ty, hz), (hx * tx, -hy * ty, hz),
            (hx * tx, hy * ty, hz), (-hx * tx, hy * ty, hz),
        ]
        m = Euler(rot).to_matrix()
        c = Vector(center)
        verts = []
        for p in local:
            v = Vector(p)
            if jitter > 0:
                v.x += self.rng.uniform(-jitter, jitter)
                v.y += self.rng.uniform(-jitter, jitter)
                v.z += self.rng.uniform(-jitter * 0.6, jitter * 0.6)
            verts.append(c + m @ v)
        faces = [
            (3, 2, 1, 0), (4, 5, 6, 7),
            (0, 1, 5, 4), (1, 2, 6, 5),
            (2, 3, 7, 6), (3, 0, 4, 7),
        ]
        return self.add_faces(verts, faces, mat_index, smooth=False)

    def add_tube(self, points, radii, mat_index=0, sides=6, cap_start=True, cap_end=True, smooth=True):
        """Swept polyline cylinder/pipe with consistent parallel transport frames."""
        pts = [Vector(p) for p in points]
        if isinstance(radii, (int, float)):
            rads = [float(radii)] * len(pts)
        else:
            rads = [float(r) for r in radii]
        rings = []
        prev_u = None
        for idx, p in enumerate(pts):
            if idx == 0:
                t = (pts[1] - pts[0]).normalized()
            elif idx == len(pts) - 1:
                t = (pts[-1] - pts[-2]).normalized()
            else:
                t = ((pts[idx] - pts[idx - 1]).normalized() + (pts[idx + 1] - pts[idx]).normalized())
                t = t.normalized() if t.length > 1e-6 else (pts[idx] - pts[idx - 1]).normalized()
            if prev_u is None:
                u = t.orthogonal().normalized()
            else:
                u = prev_u - t * prev_u.dot(t)
                u = u.normalized() if u.length > 1e-5 else t.orthogonal().normalized()
            prev_u = u
            v = t.cross(u).normalized()
            r = rads[idx]
            ring = [p + (u * cos(tau * k / sides) + v * sin(tau * k / sides)) * r for k in range(sides)]
            rings.append(ring)
        verts = [pt for ring in rings for pt in ring]
        faces = []
        for s in range(len(rings) - 1):
            a0 = s * sides
            b0 = (s + 1) * sides
            for k in range(sides):
                kn = (k + 1) % sides
                faces.append((a0 + k, a0 + kn, b0 + kn, b0 + k))
        if cap_start:
            faces.append(tuple(reversed(range(sides))))
        if cap_end:
            base = (len(rings) - 1) * sides
            faces.append(tuple(range(base, base + sides)))
        return self.add_faces(verts, faces, mat_index, smooth=smooth)

    def add_prism(self, poly_xy, z0, z1, mat_top, mat_side, tilt=(0.0, 0.0), z_noise=0.0):
        """Extruded irregular polygonal slab with per-vertex fracture relief."""
        n = len(poly_xy)
        bot = []
        top = []
        for x, y in poly_xy:
            slope = tilt[0] * x + tilt[1] * y
            nz = self.rng.uniform(-z_noise, z_noise) if z_noise else 0.0
            bot.append(Vector((x, y, z0 + slope)))
            top.append(Vector((x, y, z1 + slope + nz)))
        center_bot = sum(bot, Vector()) / n
        center_top = sum(top, Vector()) / n
        bm_bot = [self.bm.verts.new(v) for v in bot]
        bm_top = [self.bm.verts.new(v) for v in top]
        cb = self.bm.verts.new(center_bot)
        ct = self.bm.verts.new(center_top + Vector((0, 0, z_noise * 0.4)))
        for i in range(n):
            j = (i + 1) % n
            f_top = self.bm.faces.new([ct, bm_top[i], bm_top[j]])
            f_top.material_index = mat_top
            f_bot = self.bm.faces.new([cb, bm_bot[j], bm_bot[i]])
            f_bot.material_index = mat_side
            f_side = self.bm.faces.new([bm_bot[i], bm_bot[j], bm_top[j], bm_top[i]])
            f_side.material_index = mat_side

    def add_angular_rock(self, center, rx, ry, rz, mat_index, rot=(0, 0, 0), rings=3, segs=6):
        """Sharp faceted rock/concrete chunk (never blobby)."""
        c = Vector(center)
        m = Euler(rot).to_matrix()
        verts = []
        # Bottom flat-ish cap vertex
        verts.append(c + m @ Vector((0, 0, -rz * 0.85)))
        for r in range(1, rings):
            phi = pi * (r / rings - 0.5)
            cr = cos(phi)
            sz = sin(phi)
            for s in range(segs):
                ang = tau * (s + self.rng.uniform(-0.18, 0.18)) / segs
                scale = self.rng.uniform(0.76, 1.18)
                v = Vector((rx * cr * cos(ang) * scale, ry * cr * sin(ang) * scale, rz * sz * self.rng.uniform(0.84, 1.12)))
                if v.z < -rz * 0.72:
                    v.z = -rz * 0.78
                verts.append(c + m @ v)
        verts.append(c + m @ Vector((self.rng.uniform(-rx * 0.2, rx * 0.2),
                                     self.rng.uniform(-ry * 0.2, ry * 0.2),
                                     rz * self.rng.uniform(0.86, 1.08))))
        faces = []
        for s in range(segs):
            sn = (s + 1) % segs
            faces.append((0, 1 + sn, 1 + s))
            for r in range(rings - 2):
                a = 1 + r * segs + s
                b = 1 + r * segs + sn
                faces.append((a, b, b + segs, a + segs))
            top_ring = 1 + (rings - 2) * segs
            faces.append((top_ring + s, top_ring + sn, len(verts) - 1))
        return self.add_faces(verts, faces, mat_index, smooth=False)

    def seat_and_finalize(self, target_min_z=-0.02):
        bmesh.ops.recalc_face_normals(self.bm, faces=list(self.bm.faces))
        bmesh.ops.triangulate(self.bm, faces=list(self.bm.faces))
        # Seat lowest vertex to target_min_z while centering XY around footprint mean.
        xs = [v.co.x for v in self.bm.verts]
        ys = [v.co.y for v in self.bm.verts]
        zs = [v.co.z for v in self.bm.verts]
        cx = (min(xs) + max(xs)) * 0.5
        cy = (min(ys) + max(ys)) * 0.5
        dz = target_min_z - min(zs)
        for v in self.bm.verts:
            v.co.x -= cx
            v.co.y -= cy
            v.co.z += dz
        mesh = bpy.data.meshes.new(self.name)
        self.bm.to_mesh(mesh)
        self.bm.free()
        for mat in self.materials:
            mesh.materials.append(mat)
        mesh.update()
        obj = bpy.data.objects.new(self.name, mesh)
        bpy.context.collection.objects.link(obj)
        return obj


def export_asset(filename, obj):
    path = (OUT_DIR / filename).resolve()
    result = bpy.ops.export_scene.gltf(
        filepath=str(path),
        export_format='GLB',
        use_active_scene=True,
        export_yup=True,
        export_apply=True,
        export_animations=False,
        export_skins=False,
        export_morph=False,
        export_cameras=False,
        export_lights=False,
        export_extras=False,
        export_materials='EXPORT',
        export_image_format='NONE',
        export_draco_mesh_compression_enable=False,
        export_texcoords=False,
        export_normals=True,
    )
    if 'FINISHED' not in result or not path.is_file():
        raise RuntimeError(f'Failed to export {path}')
    tris = len(obj.data.polygons)
    data = path.read_bytes()
    sha = hashlib.sha256(data).hexdigest()
    xs = [v.co.x for v in obj.data.vertices]
    ys = [v.co.y for v in obj.data.vertices]
    zs = [v.co.z for v in obj.data.vertices]
    print(f'{filename}: {tris} tris, {len(data):,} bytes, '
          f'bounds X[{min(xs):.2f},{max(xs):.2f}] Y[{min(ys):.2f},{max(ys):.2f}] Z[{min(zs):.2f},{max(zs):.2f}]')
    return {
        'file': filename,
        'sha256': sha,
        'triangles': tris,
        'bytes': len(data),
    }


def build_pillar():
    """1. Broken reinforced concrete pillar with jagged fracture mouth, exposed stirrup and bent rebar."""
    reset_scene()
    b = PropBuilder('RubblePillar', 101)
    shell = b.mat('Concrete_Shell', 'A49C8E', roughness=0.88)
    core = b.mat('Concrete_Core', '6A635B', roughness=0.95)
    rebar = b.mat('Rebar_Rust', '613B26', roughness=0.66, metallic=0.68)

    # Chamfered square structural column (0.40 m x 0.40 m) lying flat with slight natural settle.
    profile = [
        (-0.20, -0.15), (-0.15, -0.20), (0.15, -0.20), (0.20, -0.15),
        (0.20, 0.15), (0.15, 0.20), (-0.15, 0.20), (-0.20, 0.15),
    ]
    n = len(profile)
    # 5 slices: diagonal sheared rear -> crisp cast column shaft -> stepped spall -> jagged core mouth
    slices = [-0.48, -0.16, 0.12, 0.28, 0.36]
    rot = Euler((0.05, -0.04, 0.06)).to_matrix()
    offset = Vector((0.0, 0.0, 0.20))
    ring_verts = []
    for si, x in enumerate(slices):
        ring = []
        for py, pz in profile:
            rx, ry, rz = x, py, pz
            if si == 0:
                rx += b.rng.uniform(-0.08, 0.07) + 0.18 * pz + 0.09 * py
            elif si == 2:
                rx += b.rng.uniform(-0.03, 0.05) - (0.09 if pz > 0.05 else 0.0)
            elif si == 3:
                rx += b.rng.uniform(-0.05, 0.09) - 0.22 * max(0.0, pz)
                ry *= 0.88
                rz *= 0.88
            elif si == 4:
                rx += b.rng.uniform(-0.04, 0.09) - 0.28 * max(0.0, pz)
                ry *= 0.72
                rz *= 0.72
            ring.append(b.bm.verts.new(offset + rot @ Vector((rx, ry, rz))))
        ring_verts.append(ring)

    for si in range(len(slices) - 1):
        mat_i = core if si >= len(slices) - 3 else shell
        for k in range(n):
            kn = (k + 1) % n
            f = b.bm.faces.new([ring_verts[si][k], ring_verts[si + 1][k],
                                ring_verts[si + 1][kn], ring_verts[si][kn]])
            f.material_index = mat_i
    rear_c = b.bm.verts.new(offset + rot @ Vector((-0.51, 0.0, -0.01)))
    front_c = b.bm.verts.new(offset + rot @ Vector((0.40, 0.0, -0.05)))
    for k in range(n):
        kn = (k + 1) % n
        f0 = b.bm.faces.new([rear_c, ring_verts[0][kn], ring_verts[0][k]])
        f0.material_index = core
        f1 = b.bm.faces.new([front_c, ring_verts[-1][k], ring_verts[-1][kn]])
        f1.material_index = core

    # 5 bent rusted steel longitudinal rebar rods protruding from the broken core
    rebar_specs = [
        ((0.20, -0.12, -0.11), (0.48, -0.14, -0.13), (0.68, -0.23, -0.06)),
        ((0.22, 0.12, -0.11), (0.50, 0.16, -0.10), (0.70, 0.26, -0.15)),
        ((0.14, -0.11, 0.11), (0.40, -0.16, 0.16), (0.58, -0.10, 0.07)),
        ((0.14, 0.11, 0.10), (0.42, 0.14, 0.20), (0.60, 0.21, 0.29)),
        ((0.24, 0.0, 0.01), (0.47, -0.04, 0.05), (0.61, -0.11, -0.04)),
    ]
    for pts in rebar_specs:
        b.add_tube([offset + rot @ Vector(p) for p in pts], 0.014, mat_index=rebar, sides=5)

    # Exposed rectangular steel stirrup hoop wrapped visibly around the protruding bars
    hoop = [
        (0.36, -0.14, -0.13), (0.39, 0.14, -0.13),
        (0.37, 0.15, 0.13), (0.33, -0.13, 0.14), (0.36, -0.14, -0.13),
    ]
    b.add_tube([offset + rot @ Vector(p) for p in hoop], 0.009, mat_index=rebar, sides=4, cap_start=False, cap_end=False)

    # Grounded concrete spall wedges along both sides of the column base
    b.add_angular_rock((-0.24, 0.24, 0.07), 0.16, 0.12, 0.08, shell, rot=(0.15, 0.2, 0.5), rings=2, segs=5)
    b.add_angular_rock((0.22, -0.24, 0.065), 0.17, 0.12, 0.075, core, rot=(-0.12, 0.08, 1.2), rings=2, segs=5)

    obj = b.seat_and_finalize(-0.02)
    return export_asset('rubble-pillar.glb', obj)


def build_slab():
    """2. Fractured upturned architectural concrete floor slab corner with delaminated screed and rebar."""
    reset_scene()
    b = PropBuilder('RubbleSlab', 202)
    screed = b.mat('Slab_Screed', 'BAB2A3', roughness=0.84)
    core = b.mat('Concrete_Core', '6E675E', roughness=0.95)
    rebar = b.mat('Rebar_Rust', '613B26', roughness=0.68, metallic=0.66)

    # True broken rectangular building floor slab corner: two crisp straight cast edges
    # (-X and -Y) meeting a jagged sawtooth diagonal fracture on the +X/+Y side.
    slab_poly = [
        (-0.56, -0.44), (0.36, -0.44), (0.48, -0.26), (0.34, -0.06),
        (0.46, 0.14), (0.20, 0.28), (0.04, 0.42), (-0.28, 0.34), (-0.56, 0.40),
    ]
    b.add_prism(slab_poly, 0.0, 0.14, core, core, tilt=(0.18, 0.09), z_noise=0.012)

    # Partially delaminated pale floor screed / finish layer covering the intact corner
    screed_poly = [
        (-0.55, -0.43), (0.24, -0.43), (0.30, -0.22), (0.14, 0.02),
        (0.18, 0.18), (-0.12, 0.28), (-0.55, 0.34),
    ]
    b.add_prism(screed_poly, 0.135, 0.172, screed, core, tilt=(0.18, 0.09), z_noise=0.005)

    # Secondary smaller sheared slab triangle propped against the low rear edge
    sub_poly = [(-0.62, -0.22), (-0.34, -0.34), (-0.26, 0.08), (-0.54, 0.18)]
    b.add_prism(sub_poly, -0.01, 0.095, screed, core, tilt=(-0.16, 0.07), z_noise=0.006)

    # 5 bent reinforcement mesh bars protruding from the jagged diagonal fracture edge
    bars = [
        ((0.36, -0.30, 0.14), (0.62, -0.34, 0.19), (0.74, -0.28, 0.13)),
        ((0.32, -0.10, 0.16), (0.58, -0.06, 0.22), (0.70, 0.02, 0.26)),
        ((0.34, 0.10, 0.17), (0.56, 0.16, 0.22), (0.68, 0.12, 0.14)),
        ((0.08, 0.30, 0.16), (0.15, 0.54, 0.21), (0.24, 0.64, 0.15)),
        ((-0.14, 0.32, 0.12), (-0.10, 0.54, 0.15), (-0.18, 0.64, 0.09)),
    ]
    for pts in bars:
        b.add_tube(pts, 0.011, mat_index=rebar, sides=5)

    # Chipped concrete spalls resting on the tilted slab face
    b.add_angular_rock((-0.16, -0.06, 0.17), 0.12, 0.09, 0.05, core, rot=(0.1, -0.15, 0.5), rings=2, segs=5)
    b.add_angular_rock((0.12, -0.24, 0.20), 0.10, 0.08, 0.045, screed, rot=(-0.1, 0.2, 1.3), rings=2, segs=5)

    obj = b.seat_and_finalize(-0.02)
    return export_asset('rubble-slab.glb', obj)


def build_window_frame():
    """3. Twisted/crushed aluminum window frame with jagged glass shards."""
    reset_scene()
    b = PropBuilder('RubbleWindowFrame', 303)
    frame_dark = b.mat('Frame_Metal', '3B4448', roughness=0.44, metallic=0.78)
    frame_edge = b.mat('Frame_Scraped', '7D8688', roughness=0.38, metallic=0.82)
    glass = b.mat('Broken_Glass', '6395A3', roughness=0.14, metallic=0.14)
    mortar = b.mat('Concrete_Core', '7B746B', roughness=0.94)

    def warp(x, y, z):
        # Smooth organic buckling and corner twist so the frame looks crushed on impact.
        lift = 0.02 + 0.15 * max(0.0, (x + 0.25) * (y + 0.15)) + 0.05 * sin(x * 3.1)
        bow_y = 0.06 * sin((x + 0.5) * 2.8) * (1.0 if y > 0 else -0.5)
        bow_x = 0.04 * cos(y * 3.2)
        return Vector((x + bow_x, y + bow_y, z + lift))

    def add_warped_bar(p0, p1, w=0.055, h=0.042, segs=4, mat_index=frame_dark):
        a = Vector(p0)
        c = Vector(p1)
        d = (c - a)
        length = d.length
        perp = Vector((-d.y / length, d.x / length, 0.0)) * (w * 0.5)
        up = Vector((0.0, 0.0, h * 0.5))
        rings = []
        for i in range(segs + 1):
            t = i / segs
            m = a.lerp(c, t)
            corners = [
                warp(m.x - perp.x, m.y - perp.y, m.z - up.z),
                warp(m.x + perp.x, m.y + perp.y, m.z - up.z),
                warp(m.x + perp.x, m.y + perp.y, m.z + up.z),
                warp(m.x - perp.x, m.y - perp.y, m.z + up.z),
            ]
            rings.append(corners)
        verts = [pt for ring in rings for pt in ring]
        faces = []
        for s in range(segs):
            i0 = s * 4
            i1 = (s + 1) * 4
            for k in range(4):
                kn = (k + 1) % 4
                faces.append((i0 + k, i0 + kn, i1 + kn, i1 + k))
        faces.append((3, 2, 1, 0))
        end = segs * 4
        faces.append((end, end + 1, end + 2, end + 3))
        b.add_faces(verts, faces, mat_index, smooth=False)

    # Outer frame perimeter (1.08 m x 0.78 m) with one sheared/dangling right stile
    add_warped_bar((-0.54, -0.39, 0.02), (0.54, -0.37, 0.02), 0.056, 0.044, 5, frame_dark)
    add_warped_bar((-0.54, 0.39, 0.02), (0.48, 0.34, 0.06), 0.056, 0.044, 5, frame_dark)
    add_warped_bar((-0.54, -0.39, 0.02), (-0.54, 0.39, 0.02), 0.056, 0.044, 4, frame_dark)
    add_warped_bar((0.54, -0.37, 0.02), (0.46, 0.14, 0.05), 0.052, 0.042, 3, frame_edge)
    # Bent interior vertical mullion and snapped horizontal transom
    add_warped_bar((-0.04, -0.38, 0.02), (0.03, 0.37, 0.04), 0.038, 0.036, 4, frame_edge)
    add_warped_bar((-0.53, 0.02, 0.02), (-0.01, -0.04, 0.02), 0.034, 0.032, 3, frame_dark)

    # 4 sharp broken architectural glass shards wedged inside the frame corners
    shards = [
        [(-0.51, -0.36, 0.024), (-0.14, -0.36, 0.024), (-0.34, -0.10, 0.026), (-0.51, -0.05, 0.024)],
        [(-0.51, 0.36, 0.024), (-0.22, 0.36, 0.026), (-0.42, 0.14, 0.025)],
        [(0.01, -0.35, 0.024), (0.44, -0.35, 0.026), (0.28, -0.12, 0.030), (0.03, -0.18, 0.025)],
        [(0.02, 0.34, 0.038), (0.36, 0.32, 0.052), (0.18, 0.10, 0.036)],
    ]
    for poly in shards:
        thick = 0.008
        bot = [warp(x, y, z) for x, y, z in poly]
        top = [warp(x, y, z + thick) for x, y, z in poly]
        n = len(poly)
        verts = bot + top
        faces = [tuple(reversed(range(n))), tuple(range(n, 2 * n))]
        for k in range(n):
            kn = (k + 1) % n
            faces.append((k, kn, n + kn, n + k))
        b.add_faces(verts, faces, glass, smooth=False)

    # Small concrete sill chunk still attached to one broken corner
    b.add_angular_rock((-0.52, -0.38, 0.04), 0.13, 0.10, 0.06, mortar, rot=(0.1, 0.1, 0.4), rings=2, segs=5)

    obj = b.seat_and_finalize(-0.02)
    return export_asset('rubble-window-frame.glb', obj)


def build_pole():
    """4. Sheared galvanized steel street pole stub folded across a broken concrete kerb & rebar bundle."""
    reset_scene()
    b = PropBuilder('RubblePole', 404)
    steel = b.mat('Galvanized_Steel', '7B8B8E', roughness=0.46, metallic=0.76)
    iron = b.mat('Bracket_Iron', '353F42', roughness=0.52, metallic=0.72)
    concrete = b.mat('Concrete_Core', '80786F', roughness=0.92)
    rebar = b.mat('Rebar_Rust', '613B26', roughness=0.68, metallic=0.66)

    # Fractured rectangular sidewalk kerb / pole foundation block (not a round pad)
    kerb_poly = [
        (-0.34, -0.22), (0.14, -0.24), (0.28, -0.06),
        (0.18, 0.22), (-0.18, 0.24), (-0.36, 0.04),
    ]
    b.add_prism(kerb_poly, 0.0, 0.14, concrete, concrete, tilt=(0.05, -0.03), z_noise=0.012)

    # Bolted steel anchor flange plate on the kerb top
    b.add_box((-0.08, 0.0, 0.15), (0.25, 0.25, 0.03), rot=(0.03, -0.05, 0.18), mat_index=iron)

    # Sharply kinked / folded galvanized pole shaft collapsing diagonally down onto the rubble
    pole_pts = [
        (-0.08, 0.0, 0.14),
        (-0.06, 0.0, 0.30),
        (0.02, 0.01, 0.36),
        (0.24, 0.03, 0.29),
        (0.54, 0.06, 0.16),
        (0.78, 0.08, 0.07),
    ]
    pole_rads = [0.062, 0.058, 0.043, 0.055, 0.050, 0.044]
    b.add_tube(pole_pts, pole_rads, mat_index=steel, sides=8, smooth=True)

    # Torn luminaire / street sign clamp collar & bent mounting strut resting on the folded shaft
    b.add_box((0.46, 0.05, 0.19), (0.13, 0.15, 0.13), rot=(0.14, 0.36, 0.12), mat_index=iron)
    b.add_tube([(0.48, 0.05, 0.22), (0.60, -0.15, 0.30), (0.66, -0.26, 0.22)],
               [0.019, 0.017, 0.014], mat_index=iron, sides=5)

    # Tight directional rebar/conduit cluster tearing out from ONE fractured kerb face (-X)
    strands = [
        ((-0.26, -0.07, 0.09), (-0.46, -0.11, 0.19), (-0.60, -0.16, 0.12)),
        ((-0.28, 0.02, 0.11), (-0.50, 0.06, 0.24), (-0.64, 0.04, 0.19)),
        ((-0.24, 0.10, 0.08), (-0.42, 0.16, 0.16), (-0.55, 0.21, 0.08)),
    ]
    for pts in strands:
        b.add_tube(pts, 0.012, mat_index=rebar, sides=5)

    obj = b.seat_and_finalize(-0.02)
    return export_asset('rubble-pole.glb', obj)


def build_chunk():
    """5. Angular sheared concrete lintel & exposed broken clay-brick masonry cluster."""
    reset_scene()
    b = PropBuilder('RubbleChunk', 505)
    concrete = b.mat('Concrete_Shell', '928A7E', roughness=0.90)
    mortar = b.mat('Mortar_Dark', '5F5850', roughness=0.96)
    brick = b.mat('Brick_Clay', 'A84F38', roughness=0.84)
    plaster = b.mat('Plaster_Pale', 'C7BDA9', roughness=0.88)

    # Sharp fractured concrete lintel / beam block (planar slab prism, never blobby)
    lintel_poly = [(-0.34, -0.20), (0.24, -0.24), (0.36, -0.04), (0.16, 0.22), (-0.28, 0.18)]
    b.add_prism(lintel_poly, 0.0, 0.19, concrete, mortar, tilt=(0.12, -0.08), z_noise=0.014)

    # Leaning pale broken plaster wall slab propped against the concrete block
    plaster_poly = [(0.08, -0.26), (0.44, -0.18), (0.38, 0.12), (0.06, 0.04)]
    b.add_prism(plaster_poly, 0.0, 0.085, plaster, mortar, tilt=(-0.18, 0.14), z_noise=0.008)

    # Exposed mortared clay-brick wall fragment (two staggered courses clearly sitting on top)
    b.add_box((-0.10, -0.02, 0.22), (0.22, 0.105, 0.072), rot=(0.10, -0.14, 0.26), mat_index=brick, jitter=0.006)
    b.add_box((0.09, 0.05, 0.23), (0.19, 0.105, 0.072), rot=(0.11, -0.12, 0.28), mat_index=brick, jitter=0.006)
    b.add_box((-0.02, 0.01, 0.295), (0.21, 0.10, 0.070), rot=(0.12, -0.15, 0.24), mat_index=brick, jitter=0.007)

    # Loose tumbled clay bricks & dark mortar chunks grounded around the base
    b.add_box((-0.24, 0.23, 0.055), (0.21, 0.10, 0.068), rot=(0.18, 0.24, -0.52), mat_index=brick, jitter=0.006)
    b.add_box((0.18, -0.25, 0.048), (0.18, 0.095, 0.065), rot=(-0.14, 0.16, 0.72), mat_index=brick, jitter=0.006)
    b.add_angular_rock((-0.34, -0.16, 0.07), 0.16, 0.13, 0.08, mortar, rot=(0.12, 0.2, 0.8), rings=2, segs=5)
    b.add_angular_rock((0.30, 0.16, 0.06), 0.15, 0.11, 0.07, concrete, rot=(-0.1, -0.18, 1.5), rings=2, segs=5)

    obj = b.seat_and_finalize(-0.02)
    return export_asset('rubble-chunk.glb', obj)


def write_media_manifest(records):
    descriptions = {
        'rubble-pillar.glb': 'Broken reinforced concrete pillar section with exposed aggregate core and bent rebar.',
        'rubble-slab.glb': 'Fractured upturned concrete floor slab chunk with exposed reinforcement bars.',
        'rubble-window-frame.glb': 'Twisted anodized aluminum window frame wreckage with broken architectural glass shards.',
        'rubble-pole.glb': 'Bent galvanized street pole stub with torn bracket and fractured concrete collar.',
        'rubble-chunk.glb': 'Angular composite masonry and broken clay brick rubble cluster.',
    }
    manifest = [
        {
            'file': r['file'],
            'sha256': r['sha256'],
            'credit': 'CityPatch contributors',
            'source': 'art/destruction/generate.py (Blender procedural mesh)',
            'rights': 'Project material. No general reuse licence.',
            'changes': descriptions[r['file']],
        }
        for r in records
    ]
    (OUT_DIR / 'MEDIA.json').write_text(json.dumps(manifest, indent=2) + '\n', encoding='utf-8')


def main():
    records = [
        build_pillar(),
        build_slab(),
        build_window_frame(),
        build_pole(),
        build_chunk(),
    ]
    write_media_manifest(records)
    total_tris = sum(r['triangles'] for r in records)
    total_bytes = sum(r['bytes'] for r in records)
    print(f'TOTAL: {len(records)} GLBs · {total_tris} tris · {total_bytes:,} bytes')


if __name__ == '__main__':
    main()
