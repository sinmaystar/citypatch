from read_sg import *
import json
out=[]
for k,t,b in vectors():
 if k!='A' or t.get('name') not in ('Marina Reservoir','Singapore River','Kallang Basin','Marina Bay','Kallang River') or t.get('natural')!='water':continue
 g=project([b])[0]
 for f in g.geoms:
  if f.area<4000:continue
  for ring in [f.exterior,*list(f.interiors)]:
   if len(ring.coords)<3:continue
   a=np.array(ring.coords)
   if ring.is_ccw==(ring==f.exterior):a=a[::-1]
   print(t.get('name'),len(a),a.min(axis=0),a.max(axis=0))
   out.append(a.round(2).flatten().tolist())
# Wind consistently. Water is right of the oriented path in x/z Cartesian.
pathlib.Path('cities/singapore/geo/quays.json').write_text(json.dumps(out,separators=(',',':')))
