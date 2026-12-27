"""Extract Singapore survey geometry, with ways, assembled multipolygons and named transit stops."""
import osmium as osm, numpy as np, shapely, pickle,sys, pathlib
from collections import Counter
D=pathlib.Path('test/output/geo')
path=sys.argv[1] if len(sys.argv)>1 else 'sg.osm.pbf'
geo=osm.geom.WKBFactory()
def convert(obj):
 if obj.is_area():return shapely.from_wkb(geo.create_multipolygon(obj))
 if obj.is_way():return shapely.from_wkb(geo.create_linestring(obj))
 return shapely.Point(obj.location.lon,obj.location.lat)
keys=set('oneway junction name name:zh name:en addr:street addr:housenumber addr:postcode building building:levels height min_height building:part building:material roof:shape roof:colour building:colour highway lanes width bridge tunnel layer aeroway railway waterway natural water landuse leisure amenity public_transport tourism man_made place barrier historic shop station building:use building:min_level admin_level ref'.split())
ways={'highway','railway','waterway','aeroway','barrier'}
areas={'building','building:part','landuse','leisure','natural','water','amenity','tourism','aeroway','man_made','admin_level'}
counts=Counter();bad=Counter()
with (D/'vectors').open('wb') as out:
 for obj in osm.FileProcessor(str(D/path)).with_locations().with_areas():
  if obj.is_relation() or not obj.tags:continue
  if obj.is_node():
   if not ('place' in obj.tags or 'station' in obj.tags or 'tourism' in obj.tags or 'amenity' in obj.tags or 'shop' in obj.tags or obj.tags.get('highway') in ('bus_stop','traffic_signals','crossing') or obj.tags.get('natural')=='tree'):continue
   kind='N'
  elif obj.is_area():
   if not any(k in obj.tags for k in areas):continue
   kind='A'
  else:
   if not (any(k in obj.tags for k in ways) or obj.tags.get('natural')=='coastline' or obj.tags.get('man_made')=='pier'):continue
   kind='W'
  t={k:v for k,v in obj.tags if k in keys}
  if not t:continue
  try: b=convert(obj)
  except Exception:bad[kind]+=1;continue
  if b.is_empty:continue
  counts[kind]+=1
  if kind=='A' and ('building' in t or 'building:part' in t):
   counts['buildings']+=1
   if 'height' in t:counts['height']+=1
   if 'building:levels' in t:counts['levels']+=1
  if kind=='W' and 'highway' in t:counts['hw']+=1
  pickle.dump((kind,t,b.wkb),out,protocol=5)
print(counts,bad,flush=True)
