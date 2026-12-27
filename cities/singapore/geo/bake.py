"""Build the offline, tiled SG atlas. Coordinates in 125 mm steps, z pointing south."""
from read_sg import *
from PIL import Image
import gzip,re,json,struct,math,zlib,sys
names={'':0}
def name(s):
 return names.setdefault(s,len(names))
def val(s,default=0):
 m=re.match(r'^(\d+\.?\d*)',str(s))
 return float(m[1]) if m else default
def icon(x,z,n):
 if n in ('SkyPark','Flower Dome','Cloud Forest','OCBC Skyway') or n.startswith('Marina Bay Sands Tower'):return True
 if -2070<x<-1945 and -835<z<-690 or -2085<x<-2040 and -1043<z<-1010 or -1823<x<-1784 and -836<z<-793:return True
 if -2420<x<-2326 and -1019<z<-880:return True
 return any((x+a)**2+(z+b)**2<r*r for a,b,r in [(2532,1223,49),(2608,1122,30),(2719,921,23),(3060,1303,5),(2100,1593,76)])
features=[];dest={};stats=Counter();points=[]
def push(t,h,bot,n,arr,flags=0):
 a=np.rint(arr*8).astype('int32')
 if len(a)<(3 if t<16 else 2):return
 x,z=a[0];delta=np.diff(a,axis=0)
 if np.max(abs(delta))>32767:
  if t>=16:
   for i in range(1,len(a)):
    push(t,h,bot,n,np.linspace(arr[i-1],arr[i],2+int(np.max(abs(delta[i-1]))//32000)),flags)
  return
 cx=int(a[:,0].mean()/8);cz=int(a[:,1].mean()/8)
 key=(cz//256)*4096+cx//256
 bits=struct.pack('<BBHHHHii',t,flags,max(0,min(65535,round(h*10))),max(0,min(65535,round(bot*10))),name(n),len(a),int(x),int(z))
 features.append((key,bits+delta.astype('<i2').tobytes()))
 stats['buildings' if t<16 else 'ways']+=1
 if t>=16 and n and n not in dest:dest[n]=[cx,cz]
def process(batch):
 if not batch:return
 geoms=project([b for k,t,b in batch])
 gs=shapely.simplify(geoms,.21,preserve_topology=False)
 for (k,t,b),g in zip(batch,gs):
  n=t.get('name:en',t.get('name',''))
  if k=='A':
   kind=t.get('building:part',t.get('building'))
   floors=val(t.get('building:levels'));h=val(t.get('height'))
   bot=val(t.get('min_height'),val(t.get('building:min_level'))*3.12)
   part='building:part' in t
   if kind in ('no','demolished','underground') or (t.get('layer','0').startswith('-') and not h):continue
   if g.is_empty:continue
   for j in (g.geoms if hasattr(g,'geoms') else [g]):
    if not hasattr(j,'exterior'):continue
    a=np.asarray(j.exterior.coords)[:-1]
    if len(a)<3:continue
    x,z=a.mean(axis=0);s=j.area
    if s<1:continue
    special=-3200<x<-1650 and -1800<z<-520 and icon(x,z,n)
    typ=2 if kind in ('residential','apartments','dormitory') else 3 if kind in ('commercial','hotel','office','civic','retail','public','hospital') else 4 if kind in ('industrial','warehouse','hangar','factory','parking') else 5 if kind in ('roof','shelter','carport','kiosk','garage') else 6 if kind in ('school','college','church','university','mosque','temple') else 1
    if kind=='yes' and s>620:typ=3 if -6000<x<-1700 and -4100<z<0 else 4 if s>2300 else 2
    if t.get('hdb'):
     stats[t['hdb']]+=1
     if typ in (1,2,4):typ=2 if kind=='apartments' else 4 if kind=='parking' else 3
    if h>0:H=h;stats['height']+=1
    elif floors>0:H=floors*(3.55 if typ==3 else 3.12)+.4;stats['levels']+=1
    else:
     rnd=(int(abs(x*1253+z*1177))%12347)/12347
     H=(3+3.1*int(1+rnd*2) if s>70 else 3.6) if typ==1 else (8+int(9*rnd))*3.1 if typ==2 and s>310 else 8.2 if typ==2 else 11+int(4*rnd)*3.2 if typ==3 else 7+8*rnd if typ==4 else 3.2 if typ==5 else 12
     stats['estimated']+=1
    if typ==1 and H>28:typ=2
    if special:stats['replaced']+=1
    if not part and H>60 and typ==2 and -4900<x<-2750 and -2800<z<0:typ=3
    if n and not part and n not in dest and typ!=5:dest[n]=[round(x),round(z)]
    push(typ,min(max(2.4,bot+1,H),330),bot,n,a,int(special)+2*int(part)+4*int(bool(h or floors)))
  elif k=='W':
   h=t.get('highway','')
   if t.get('man_made')=='pier' and g.length<600:w=4
   if h in ('motorway','trunk'):typ,w=16,12.8
   elif h in ('primary','secondary','tertiary'):typ,w=17,9.8
   elif h in ('residential','unclassified','living_street','road','busway','bus_guideway') or h.endswith('_link'):typ,w=18,6.4
   elif h in ('footway','pedestrian','path','cycleway','steps','bridleway','track','corridor'):typ,w=20,2.05
   elif t.get('man_made')=='pier':typ,w=20,4.0
   elif t.get('aeroway') in ('runway','taxiway'):typ,w=21,54 if t['aeroway']=='runway' else 21
   elif t.get('railway') in ('rail','light_rail','subway','monorail'):typ,w=22,3.6
   elif h in ('service','construction','escape','raceway','bus_stop'):typ,w=19,4.6
   else:continue
   if typ<=18 and t.get('lanes'):w=min(26,max(4.1,3.2*val(t['lanes'])+1.1))
   w=min(66,max(1,val(t.get('width'),w)))
   bridge=t.get('bridge','no')!='no' or t.get('man_made')=='pier'
   tunnel=t.get('tunnel','no')!='no' or t.get('layer','').startswith('-') or h=='corridor'
   one=t.get('oneway', 'yes' if h=='motorway' or t.get('junction')=='roundabout' else 'no')
   path=np.asarray(g.coords)
   if one=='-1':path=path[::-1]
   flags=int(bridge)+int(tunnel)*2+4*int(one in ('1','yes','true','-1'))+8*int(h=='cycleway')+16*int(h=='steps')+32*int(t.get('man_made')=='pier')
   push(typ,w,val(t.get('layer'),1 if bridge else 0),n,path,flags)
  else:
   x,z=g.x,g.y
   if n and ('amenity' in t or 'station' in t or t.get('place') in ('island','village','town','suburb','neighbourhood','city') or t.get('tourism') in ('museum','attraction','viewpoint','zoo','theme_park','aquarium')):
    if n not in dest:dest[n]=[round(x),round(z)]
    if t.get('name:zh'):dest[t['name:zh']]=[round(x),round(z)]
   code={'bus_stop':24,'traffic_signals':25,'crossing':26}.get(t.get('highway'),27 if 'station' in t else 28 if t.get('natural')=='tree' else 0)
   if code:points.append((code,round(x*8),round(z*8)))
batch=[]
with (D/'housing').open('rb') as fh: blocks,extra=pickle.load(fh)
for i,(k,t,b) in enumerate(vectors()):
 if i in blocks and not any(key in t for key in ('height','building:levels','building:part')):
  t={**t,**blocks[i],'hdb':'hdbFilled'}
 if k=='A' and not ('building' in t or 'building:part' in t):continue
 if k=='N' and not any(a in t for a in ('place','tourism','station','natural','highway','amenity')):continue
 batch.append((k,t,b))
 if len(batch)>=8000:process(batch);batch=[]
for t,b in extra:
 g=shapely.transform(shapely.from_wkb(b),lambda p:p/[111290,-110575]+[103.882,1.275])
 batch.append(('A',{**t,'hdb':'hdbAdded'},g.wkb))
process(batch)
features.sort(key=lambda e:e[0])
print(stats,'points',len(points),'names',len(names),'dest',len(dest),flush=True)
assert len(names)<65536
with (D/'vector.bin').open('wb') as f:
 f.write(struct.pack('<II',len(features),len(points)))
 for key,b in features:f.write(b)
 for code,x,z in points:f.write(struct.pack('<Bii',code,x,z))
 f.write(json.dumps([list(names),dest],ensure_ascii=False,separators=(',',':')).encode())
(D/'dest.json').write_text(json.dumps(dest,ensure_ascii=False))
pathlib.Path('cities/singapore/geo/stats.json').write_text(json.dumps({**stats,'points':len(points),'names':len(names)-1,'destinations':len(dest)},indent=2))

if '--temporal' in sys.argv:
 from heights import augment
 file=D/'vector.bin'
 summary=json.loads(pathlib.Path('cities/singapore/geo/stats.json').read_text())
 file.write_bytes(augment(file.read_bytes(),summary))
 pathlib.Path('cities/singapore/geo/stats.json').write_text(json.dumps(summary,indent=2)+'\n')
