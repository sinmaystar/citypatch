"""Union runway, taxiway and apron surfaces before tessellation.
Paving is cut along heightfield triangles only on non-flat ground.
"""
from pathlib import Path
from math import sin,cos,floor,ceil,hypot
from collections import Counter
import json
import numpy as np
import shapely as s
from shapely import unary_union,prepare,get_parts,box,intersection,transform,to_geojson
from shapely.geometry import Polygon,LineString
folder=Path(__file__).resolve().parent
site=json.loads((folder/'airside-map.json').read_text())
X,Z,angle=map(site.get,['X','Z','yaw'])
c,d=cos(angle),sin(angle)
dem=np.load(folder/'airside-dem.npz')
y=dem['values'];cx,cz=dem['base']
base=np.array((X,Z))
def local(p):
    z=np.asarray(p)-base
    return np.stack((z[...,0]*c+z[...,1]*d,z[...,1]*c-z[...,0]*d),axis=-1)
def r(g):return s.make_valid(g.simplify(.08)) if not g.is_valid else g.simplify(.08)
def zones(a,b):return unary_union([LineString(p[-1]).buffer(b,quad_segs=5) for p in site[a]])
runways=unary_union([LineString(p[-1]).buffer(30,cap_style=2) for p in site['runways']])
taxi=r(zones('taxiways',11.613))
taxistrip=r(zones('taxiways',15.314))
edge=r(zones('runways',37.19))
apron=r(s.from_geojson((folder/'airside-stands.json').read_text()))
# Carry the B-gate gallery service road to the projecting wall. The
# OSM named gate aprons otherwise stop short of the connecting gallery.
apron=r(apron.union(box(-284.,-201.,-205.8,131.61)))
areas=[('runway',runways),('platform',apron-runways),('taxi',taxi-apron-runways),
       ('margin',edge.union(taxistrip)-taxi-apron-runways)]
# Only include the neighbourhood where surveyed heights differ. The
# terminal entrances and airport tunnel retain the existing ground.
y0=y[:-1,:-1]
j,i=np.where((y0!=y[1:,:-1])|(y0!=y[:-1,1:])|(y0!=y[1:,1:]))
shapes=[]
for label,area in areas:
    x,z=local(np.stack((cx+i*8+4,cz+j*8+4),axis=1)).T
    check=area.buffer(6);prepare(check)
    pick=s.contains_xy(check,x,z)
    a=i[pick]*8+cx;b=j[pick]*8+cz
    cells=s.box(a,b,a+8,b+8)
    ring=transform(unary_union(cells),local)
    tris=[]
    for q in ([(0,0),(0,8),(8,0)],[(8,0),(0,8),(8,8)]):
        samples=np.stack((a,b),axis=1)
        if len(samples):
            pts=local((samples[:,None,:]+np.asarray(q)[None,:,:]).reshape((-1,2))).reshape((-1,3,2))
            tris.extend(list(s.polygons(pts)))
    setA=area-ring
    parts=list(get_parts(setA))
    print(label,int(area.area),'m²;',len(parts),'flat parts and',len(tris),'surface cuts')
    def groups(g):
        if g.is_empty:return
        if g.geom_type=='Polygon':
            if g.area>.009:yield g
        elif g.geom_type in ['MultiPolygon','GeometryCollection']:
            for h in g.geoms:yield from groups(h)
    def emit(g):
        for p in groups(g):
            if p.area<.042:continue
            p=s.geometry.polygon.orient(p,sign=1.)
            rings=[np.round(v.coords[:-1],4).tolist() for v in (p.exterior,*p.interiors)]
            shapes.append([label,rings])
    for p in parts:
        L,T,R,B=p.bounds
        for u in range(floor(L/584),ceil(R/584)):
            for v in range(floor(T/584),ceil(B/584)):
                emit(p.intersection(box(u*584,v*584,(u+1)*584,(v+1)*584)))
    for q in intersection(tris,area):emit(q)
print('records',len(shapes))
(folder/'airside-area.json').write_text(json.dumps({k:q.area for k,q in areas}))
(folder/'airside-slabs.json').write_text(json.dumps(shapes,separators=(',',':'))+'\n')
