from pathlib import Path
import sys,json
sys.dont_write_bytecode=True
sys.path.insert(0,'cities/singapore/geo')
from read_sg import vectors,project,shapely,np
rows=[]
ready=[]
def in_bounds(batch):
    tags=[x[:2] for x in batch]
    shapes=project([x[2] for x in batch])
    left,top,right,bottom=shapely.bounds(shapes).T
    hits=np.flatnonzero((left<12600)&(right>11020)&(top<-6560)&(bottom>-10200))
    for i in hits:
        k,t=tags[i]
        g=shapes[i]
        keep='name railway highway aeroway layer level min_level max_level building building:part building:levels height min_height natural barrier indoor steps step_count conveying footway water waterway ramp bridge access covered leisure tourism landuse man_made shop shelter_type tunnel'.split()
        tag={key:t[key] for key in keep if key in t}
        if not tag:continue
        if right[i]-left[i]>2200 or bottom[i]-top[i]>3300:continue
        if not (-9521<bottom[i] and top[i]<-9296 and left[i]<12141 and right[i]>11812):
            if not any(k in tag for k in ['railway','building','building:part','aeroway']):continue
        rows.append([k,tag,shapely.get_coordinates(g).round(3).tolist()])
for row in vectors():
    k,t,b=row
    if k not in ('A','W'):continue
    ready.append(row)
    if len(ready)>=48000:in_bounds(ready);ready.clear()
if ready:in_bounds(ready)
print('Local mapped features',len(rows))
Path('test/sg-build-output/resort/airport.json').write_text(json.dumps(rows,separators=(',',':')))

