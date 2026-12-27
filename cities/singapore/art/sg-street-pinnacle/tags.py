"""Inspect mapped building labels, facilities and access by tagged name.
Source PBF and licence in cities/singapore/geo/README.md. Keep full tags only in QA cache."""
from pathlib import Path
import osmium as osm,json
C=Path('test/output/sg-street/pinnacle')
P=Path('test/output/geo/city.osm.pbf')
d=[]
def pos(l):
 return round((l.lon-103.882)*111290,3),round((1.275-l.lat)*110575,3)
def near(x,z):return abs(x+4532)<114 and abs(z+195)<175
for w in osm.FileProcessor(str(P)).with_locations():
 if not w.tags:continue
 if w.is_node():
  ll=[pos(w.location)]
 elif w.is_way():
  if not w.nodes or not w.nodes[0].location.valid():continue
  if not near(*pos(w.nodes[0].location)):continue
  ll=[pos(n.location) for n in w.nodes if n.location.valid()]
 else:continue
 if near(*ll[0]):d.append([int(w.id),dict(w.tags),ll])
C.mkdir(parents=True,exist_ok=True)
(C/'tags.json').write_text(json.dumps(d,ensure_ascii=False))
for i,t,ll in d:
 if 'addr:housenumber' in t or 'Pinnacle' in t.get('name','') or 'sport' in t or t.get('highway')=='elevator':
  print(i,ll[0],t.get('addr:housenumber'),t.get('name'),t.get('sport'),t.get('level'),t.get('height'))

