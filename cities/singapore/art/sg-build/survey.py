"""Extract optional OSM appearance tags from the same cache as cities/singapore/geo/bake.py.

The lookup uses two quantized vertices, footprint length
and the building part bit. Missing/changed objects fall back to the façade generator.
No domestic address, shop or personal data is included.
"""
from pathlib import Path
import sys, math, struct, re, collections, json, base64
sys.path.insert(0, str(Path(__file__).resolve().parents[2]/'geo'))
from read_sg import *
from PIL import ImageColor

uses={
  'roof':1,'shelter':1,'carport':1,'garage':2,'garages':2,'kiosk':3,'parking':4,'multi_storey':4,
  'terrace':5,'shophouse':5,'semidetached_house':6,'detached':6,'bungalow':6,
  'storage_tank':7,'silo':7,'tank':7,'works':8,'warehouse':8,'hangar':8,'factory':8,
  'mosque':9,'temple':10,'church':11,'cathedral':11,'chapel':11,'school':12,'college':12,'university':12,
  'train_station':13,'transportation':13,'station':13,'retail':14,'mall':14,'supermarket':14,'hospital':15,
  'hotel':16,'civic':17,'public':17,'fire_station':17,'construction':18,'column':19,'sports_hall':20,'stadium':20,
}
materials={'concrete':1,'glass':2,'metal':3,'brick':4,'stone':5,'grass':6,'plaster':7,'wood':8}
shapes={'gabled':1,'gambrel':1,'hipped':2,'half-hipped':2,'pyramidal':3,'equal_hipped':3,'skillion':4,'saltbox':4,'round':5,'round_hipped':5,'mansard':6,'dome':7,'onion':7,'flat':8}
def color(c):
 if not c:return 0
 try:
  r,g,b=ImageColor.getrgb(c.lower().replace(' ','').replace('_',''))[:3]
  return max(1,(r<<16)+(g<<8)+b)
 except ValueError:return 0
def appearance(t):
 use=uses.get(t.get('building:part',t.get('building')),0)
 return (use,materials.get(t.get('building:material'),0),shapes.get(t.get('roof:shape'),0),color(t.get('building:colour')),color(t.get('roof:colour')))
source={}
def key(a,part):
 # All operations are unsigned and intentionally match Math.imul in JS.
 return (((int(a[0,0])*73856093)^(int(a[0,1])*19349663)^(int(a[1,0])*83492791)^(int(a[1,1])*37935191)^(len(a)*937619)^int(part))&0xffffffff)
def process(batch):
 if not batch:return
 gs=shapely.simplify(project([b for t,b,s in batch]),.21,preserve_topology=False)
 for (t,b,s),g in zip(batch,gs):
  part='building:part' in t
  if g.is_empty:continue
  for face in (g.geoms if hasattr(g,'geoms') else [g]):
   if not hasattr(face,'exterior') or face.area<1:continue
   a=np.rint(np.asarray(face.exterior.coords)[:-1]*8).astype('int32')
   if len(a)<3:continue
   k=key(a,part)
   if k in source and source[k]!=s:
    # A stack of different roof and wall materials may use the same ring.
    # Do not blindly apply one layer's surveyed colour to a second storey.
    source[k]=None
   else:source[k]=s
batch=[]
for k,t,b in vectors():
 if k!='A' or not ('building' in t or 'building:part' in t):continue
 s=appearance(t)
 if not any(s):continue
 batch.append((t,b,s))
 if len(batch)==8000:process(batch);batch=[]
process(batch)
lut={}
out=bytearray()
for k,s in sorted(source.items()):
 if s is not None:out.extend(struct.pack('<IH',k,lut.setdefault(s,len(lut))))
encoded=base64.b64encode(out).decode('ascii')
print('Independent building finishes',len(out)//6,'unique descriptions',len(lut),'ambiguous',len(source)-len(out)//6,'base64 KB',round(len(encoded)/1024))
text="// OSM contributors • ODbL 1.0. Rebuild with cities/singapore/art/sg-build/survey.py.\n"
text+=f"export const specs={json.dumps(list(lut),separators=(',',':'))}\n"
text+=f"export const lookup='{encoded}'\n"
Path('cities/singapore/art/sg-build/survey.js').write_text(text)
