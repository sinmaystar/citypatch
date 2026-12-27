"""Changi airport. Run after airside-survey.py; use --preview or --final
for Cycles review. The other meshes in this directory are independent.
"""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from airside_common import *
import airside_tower
import airside_aircraft as aircraft
import airside_apron as apron
airside_tower.build()
aircraft.build()
apron.build()
import airside_support as support
shots=[('towerHead',(47.982,60.274,169.559),(3.21,58.6,113.1),45),
       ('towerBase',(49.1,6.235,165.88),(3,31.7,113.3),69)]
shots+=aircraft.shots+apron.shots
export('airside',extra={'photos':shots,'fleet':site['aircraft'],'beacons':apron.beacons,'fittings':support.places,'coats':aircraft.paints})
if '--final' in sys.argv or '--preview' in sys.argv:
    from render import photography,camera
    photography()
    aircraft.pose()
    support.pose()
    apron.surroundings()
    for k in (strip,ice,emerald,turquoise,lampRed,lampGreen,warn):
        shader=materials[k].node_tree.nodes['Principled BSDF']
        v=shader.inputs['Base Color'].default_value
        shader.inputs['Emission Color'].default_value=v
        shader.inputs['Emission Strength'].default_value=.52
    cams=[(name,camera(name,a,b,f)) for name,a,b,f in shots]
    scene.camera=cams[0][1]
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'Changi Airside.blend'),compress=True)
    names=next((s.split('=')[1].split(',') for s in sys.argv if s.startswith('--views=')),[p[0] for p in shots])
    for label,cam in cams:
        if label not in names:continue
        scene.camera=cam;scene.render.filepath=str(out/('cycles-'+label+'.png'))
        bpy.ops.render.render(write_still=True)
