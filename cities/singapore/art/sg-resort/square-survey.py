"""Extract the National Service Square exterior and lower promenade.
Run from the game root in the same Python environment as cities/singapore/geo/bake.py.
This is the survey capture step. Blender only needs square-survey.json.
"""
from pathlib import Path
from math import sin, cos, pi
import json,sys
sys.dont_write_bytecode=True
sys.path.insert(0,'cities/singapore/geo')
from read_sg import vectors,project,shapely
from shapely.geometry import Polygon
X,Z=-2594,-1461
s,c=sin(pi/8),cos(pi/8)
def local(p):
    x,z=p[0]-X,p[1]-Z
    return [round(c*x+s*z,3),round(-s*x+c*z,3)]
data={'x':X,'z':Z,'azimuth':pi/8}
for k,t,b in vectors():
    if k!='A' or t.get('name')!='NS Square' and t.get('landuse')!='construction':continue
    g=project([b])[0]
    if g.bounds[2]<-2750 or g.bounds[0]>-2420 or g.bounds[3]<-1610 or g.bounds[1]>-1300:continue
    key='grandstand' if t.get('building') else 'extent' if t.get('name') else 'promenade' if t.get('layer')=='1' else 'ramp'
    assert key not in data
    # The mapped basement driveway extends underneath Raffles Avenue.
    # Exclude this sub-surface portion from the working surface and its
    # collision mesh, preserving the road and sidewalk above it.
    if key in ('grandstand','promenade'):
        street=lambda x:-1621.47+(x+2558)*.053+9.36
        g=g.intersection(Polygon([(-2800,street(-2800)),(-2300,street(-2300)),(-2300,-1250),(-2800,-1250)]))
    data[key]=list(map(local,shapely.get_coordinates(g.simplify(.21))[:-1]))
assert len(data)==7
Path(__file__).with_name('square-survey.json').write_text(json.dumps(data,separators=(',',':'))+'\n')
