"""Use the precise roads, heights and solid footprints rendered by SG."""
from survey import *
import sys,struct
sys.path.append('cities/singapore/geo')
from read_sg import vectors,project
CACHE2=D/'parking-connections-v2.pickle'
def prepare():
 if CACHE2.exists() and CACHE2.stat().st_mtime>max((D/'vector.bin').stat().st_mtime,PBF.stat().st_mtime):
  return pickle.load(CACHE2.open('rb'))
 lots,gates,aisles,spaces=read()
 def endpoints(a):
  return tuple(round(v*8) for p in [a.coords[0],a.coords[-1]] for v in p)
 service={endpoints(g):(t,one) for _,t,one,g in aisles}
 boundary=next(project([b])[0] for k,t,b in vectors() if k=='A' and t.get('admin_level')=='2' and t.get('name')=='Singapore')
 mask=sh.union_all([g.buffer(18) for _,_,g in lots if g.area>45 and boundary.covers(g.centroid)]).buffer(.01)
 sh.prepare(mask)
 data=(D/'vector.bin').read_bytes()
 n=struct.unpack_from('<I',data,0)[0]
 buildings=[];roads=[];at=8
 network={};anchor=object()
 def find(k):
  if k not in network:network[k]=k
  while network[k]!=k:
   network[k]=network[network[k]]
   k=network[k]
  return k
 def union(a,b):
  u,v=find(a),find(b)
  if u==v:return
  if v is anchor:network[u]=v
  else:network[v]=u
 candidates=[]
 for idx in range(n):
  t,flags,w,bot,name,num,x,z=struct.unpack_from('<BBHHHHii',data,at)
  at+=18;start=at;at+=4*(num-1)
  if t>=16 and (flags&2 or t>21):continue
  pts=[(x,z)]
  for dx,dz in struct.iter_unpack('<hh',data[start:at]):
   x+=dx;z+=dz;pts.append((x,z))
  if t<=19 and t>=16:
   first=pts[0]
   if t<=18:union(anchor,first)
   for v in pts[1:]:union(first,v)
  candidates.append((t,flags,w*.1,bot*.1,name,pts))
 print('Road graph',len(network),flush=True)
 for s in range(0,len(candidates),4096):
  batch=candidates[s:s+4096]
  boxes=[]
  for *row,pts in batch:
   X,Z=zip(*pts)
   boxes.append([min(X),min(Z),max(X)+.1,max(Z)+.1])
  keep=np.flatnonzero(sh.intersects(mask,sh.box(*(np.array(boxes).T/8))))
  for i in keep:
   t,flags,w,bot,name,pts=batch[i]
   coords=np.array(pts)*.125
   if t<16:
     shape=sh.Polygon(coords).buffer(0)
     if not shape.is_empty:buildings.append(shape)
   else:
     a=sh.LineString(coords)
     if a.length<.06:continue
     key=pts[0]+pts[-1]
     tag,one=service.get(key,service.get(pts[-1]+pts[0],('',False)))
     roads.append((t,w,flags,tag,find(pts[0]) is anchor if t<=19 else False,a,name))
 out=boundary,buildings,roads
 print('Buildings',len(buildings),'roads',Counter((q[0],q[3],q[4]) for q in roads),flush=True)
 pickle.dump(out,CACHE2.open('wb'))
 return out
if __name__=='__main__': prepare()

