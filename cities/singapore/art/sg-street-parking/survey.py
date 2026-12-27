"""Read geometries omitted from the general-use SG atlas and project them.
Run with test/output/geo/env/bin/python from citypatch/. Input OSM PBF is
unchanged. Returned geometry uses the same metre grid as cities/singapore/geo/read_sg.py.
"""
from pathlib import Path
import osmium as osm,shapely as sh,pickle,numpy as np
from collections import Counter
D=Path('test/output/geo')
PBF=D/'city.osm.pbf'
CACHE=D/'parking-survey-v2.pickle'
def ground(t):
 return (t.get('layer','0') in ('0','0.0','ground') and t.get('level','0') in ('0','0.0','ground')
     and t.get('location','surface') not in ('underground','roof','rooftop') and t.get('covered','no')!='yes'
     and t.get('building','no')=='no' and t.get('indoor','no')=='no' and t.get('tunnel','no')=='no'
     and t.get('bridge','no')=='no')
def ll(x,y):
 return ((x-103.882)*111290,(1.275-y)*110575)
def read():
 if CACHE.exists() and CACHE.stat().st_mtime>PBF.stat().st_mtime:
  return pickle.load(CACHE.open('rb'))
 lots=[];gates=[];aisles=[];spaces=[]
 factory=osm.geom.WKBFactory()
 for item in osm.FileProcessor(str(PBF)).with_locations().with_areas():
  t=item.tags
  if item.is_node():
   if t.get('amenity')=='parking_entrance' and ground(t) and t.get('parking','surface')=='surface':
    gates.append((item.id,dict(t),ll(item.location.lon,item.location.lat)))
   continue
  if item.is_way():
   if t.get('highway')!='service' or not ground(t):continue
   pt=[ll(p.location.lon,p.location.lat) for p in item.nodes if p.location.valid()]
   if len(pt)<2:continue
   if t.get('oneway')=='-1':pt.reverse()
   aisles.append((item.id,t.get('service',''),t.get('oneway','no') in ('yes','1','-1','true'),sh.LineString(pt).simplify(.21)))
   continue
  if not item.is_area():continue
  if t.get('amenity','') not in ('parking','parking_space'):continue
  if not ground(t) or t.get('parking','surface') not in ('surface','street_side','lane'):continue
  if t.get('access','yes') in ('no','private','permit','licence','military','delivery'):continue
  if t.get('motorcar','yes')=='no' or t.get('car','yes')=='no' or t.get('motorcycle')=='only':continue
  try:
   src=sh.from_wkb(factory.create_multipolygon(item))
   geom=sh.transform(src,lambda p:(p-[103.882,1.275])*[111290,-110575]).buffer(0).simplify(.125)
  except Exception:continue
  oid=item.orig_id()*(1 if item.from_way() else -1)
  for shape in sh.get_parts(geom):
   if shape.is_empty or shape.area<5:continue
   row=(oid,dict(t),shape)
   (lots if t.get('amenity')=='parking' else spaces).append(row)
 out=lots,gates,aisles,spaces
 pickle.dump(out,CACHE.open('wb'))
 return out

if __name__=='__main__':
 lots,gates,aisles,spaces=read()
 print('lots',len(lots),'gates',len(gates),'lanes',len(aisles),'spaces',len(spaces),'m²',round(sum(g.area for _,_,g in lots)))
 print(Counter((t.get('parking'),t.get('access')) for _,t,g in lots))
 print(Counter(t.get('parking_space') for _,t,g in spaces))
 print('Grouped markers >23m²',sum(g.area>23 for _,_,g in spaces))
 for i,t,g in sorted(lots,key=lambda q:-q[2].area)[:8]:print(i,round(g.area),t)
 for i,t,g in spaces[:3]:print(i,round(g.area),t)

