"""Controlled edits to a disposable copy of the trusted Tide House starter."""
import bpy
from pathlib import Path
import sys

revised, invalid = [Path(p).resolve() for p in sys.argv[sys.argv.index('--')+1:]]
if any(path.exists() or path.parent != Path(bpy.data.filepath).parent for path in (revised, invalid)):
    raise ValueError('Only create new files beside the temporary model')

# The ochre finish and copper sun hood must reach the live street. The
# authored controls, scale and approach are retained in the edited scene.
mat = bpy.data.materials['Seafoam render']
colour = (0.73, 0.206, 0.056, 1)
mat.diffuse_color = colour
mat.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = colour
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -2.66, 4.02))
hood = bpy.context.object
hood.name = 'Copper sun hood'
hood.dimensions = (2.26, 0.78, 0.082)
bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
hood.rotation_euler.x = 0.183
hood.data.materials.append(bpy.data.materials['Viridian paint'])
bpy.ops.wm.save_as_mainfile(filepath=str(revised), compress=True)
# This broken delivery must never replace the good GLB.
bpy.data.objects['CITYPATCH_PATH_01'].name = 'Unmarked path'
bpy.ops.wm.save_as_mainfile(filepath=str(invalid), compress=True)
