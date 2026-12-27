"""Reconstruct surface bays along the road graph used by the player.

Bay axes follow the real service roads. Keep only bays with a free, six-
metre manoeuvring aisle, continuous level ground and no intervening walls,
water, existing footways or competing developments. The axis of an
individual mapped bay overrides a generated row where both are present.
"""
from network import prepare
from hdb import register
from survey import *
from PIL import Image
import math as m,re,json,gzip,base64,sys
from time import time
def tidy(poly,low=9):
 return sh.union_all([p for p in sh.get_parts(poly) if p.area>low])
def unit(a):
 d=np.linalg.norm(a)
 return a/d if d>1e-6 else np.array([0.,0.])
def xy(a):return np.rint(np.asarray(a)*64).astype(int).tolist()
def heading(f):return round(m.atan2(f[0],-f[1])*1e5)
def boxes(o,u,f,w,l):
 a=u*w[:,None]*.5;b=f*l[:,None]*.5
 return sh.polygons(np.stack([o-a-b,o+a-b,o+a+b,o-a+b],axis=1))
def line_parts(g):
 for p in sh.get_parts(g):
  if isinstance(p,sh.LineString) and p.length>.2:yield p
def pack_polygon(p):
 p=p.simplify(.106,preserve_topology=True)
 return [xy(np.array(r.coords)[:-1]).copy() for r in [p.exterior,*p.interiors]]
def lot_name(t):
 return t.get('name:en',t.get('name','')) or t.get('addr:street','') or t.get('ref','')
def focused(g):
 x,z=g.centroid.coords[0]
 # Dedicated large landmarks, forests and the Changi terminal forecourt.
 # Clementi and other residential estates are handled by shell clipping.
 if -3936<x<-3771 and -451<z< -176:return True
 if 10850<x<15840 and -13260<z< -6640:return True
 if -3471<x< -1332 and -2070<z< -408:return True
 if -3436<x< -2892 and -2236<z< -1992:return True
 if -1251<x< -401 and -3956<z< -2840:return True
 if -12300<x< -11251 and -9560<z< -7740:return True
 return False
classes=np.asarray(Image.open(D/'class.png'))
heights=np.asarray(Image.open(D/'depth.png'))
height=np.where(classes==0,-60,heights.astype(float)/1.5)
def land(p):
 X=(p[...,0]+37888)/8;Z=(p[...,1]+24576)/8
 x=np.clip(X.astype(int),0,height.shape[1]-2);z=np.clip(Z.astype(int),0,height.shape[0]-2)
 a=X-x;b=Z-z
 return np.where(a+b<=1,height[z,x]*(1-a-b)+height[z,x+1]*a+height[z+1,x]*b,
    height[z+1,x+1]*(a+b-1)+height[z,x+1]*(1-b)+height[z+1,x]*(1-a))
def main(max_lots=100000):
 start=time()
 boundary,buildings,roads=prepare()
 lots,gates,_,spaces=read()
 sh.prepare(boundary)
 bi=sh.STRtree(buildings);ri=sh.STRtree([t[5] for t in roads])
 pi=sh.STRtree([g for _,_,g in spaces]);gi=sh.STRtree([sh.Point(p) for _,_,p in gates])
 hdb=register()
 hi=sh.STRtree([p for p,*_ in hdb])
 compiled=[];active=[];counts=Counter();distribution=Counter()
 for index,(oid,t,original) in enumerate(sorted(lots,key=lambda q:-q[2].area)):
  if index>=max_lots:break
  if index%100==0:print(index,len(compiled),counts['bays'],round(time()-start,1),flush=True)
  if original.area<57 or not boundary.covers(original.centroid):counts['off_map']+=1;continue
  if focused(original) or t.get('hgv')=='only' or re.search('heavy veh|lorry|trailer|motorcycle|truck|container|bus park|coach park',lot_name(t),re.I):counts['special']+=1;continue
  margin=original.buffer(12,quad_segs=1)
  b=bi.query(margin,predicate='intersects')
  near=sorted(ri.query(margin,predicate='intersects'))
  roads_here=[(i,roads[i]) for i in near if not roads[i][2]&1]
  access=[];lanes=[];exclude=[];cut=[]
  for i,(typ,w,flags,kind,connected,road,label) in roads_here:
    r=w*.5
    if typ==19:
      r=max(3.02,r+.153)
      if w>3.13 and connected and kind not in ('drive-through','emergency_access'):
        line=road.intersection(original)
        for part in line_parts(line):lanes.append((part,max(3.092,r+.089),kind=='parking_aisle',i,road))
    elif typ<=18:
      r+=1.18;cut.append(road.buffer(r-.287,quad_segs=2))
    else:
      r+=.227
    exclude.append(road.buffer(r,quad_segs=3))
  if not lanes:counts['no_aisle']+=1;continue
  # Flyover abutments and ramps can touch the ground even on ways
  # marked bridge. Reserve the whole overhead strip for through travel.
  bridges=[roads[i][5].buffer(roads[i][1]*.5+.57,quad_segs=3) for i in near if roads[i][2]&1]
  obstacles=[buildings[i].buffer(.302,quad_segs=1) for i in b]+cut+bridges
  # Some parking complexes have both an outline on a relation and a
  # separate named inner area. Assign each patch to its largest parent.
  obstacles+=[g for g in active if original.intersects(g)]
  solid=sh.union_all(obstacles)
  sh.prepare(solid)
  paved=tidy(original.difference(solid),38)
  if paved.is_empty or paved.area<46:counts['covered']+=1;continue
  available=paved.buffer(.071,quad_segs=1).difference(sh.union_all(exclude))
  if available.area<12:counts['covered']+=1;continue
  sh.prepare(available)
  rank=[];slots=[];markers=[]
  for part,d,parking,i,road in sorted(lanes,key=lambda v:-v[0].length):
    raw=np.array(part.simplify(.274).coords)
    for j,delta in enumerate(np.diff(raw,axis=0)):
      dist=np.linalg.norm(delta)
      if dist<2.4:continue
      right=delta/dist
      # Offer two fits. Wider bays get first choice, compact bays are
      # considered only in short or narrow pockets.
      for width,length in [(2.62,5.18),(2.49,4.91)]:
        n=int((dist+.087)/width)
        if n<1:continue
        pad=max(0,(dist-width*n)*.5)
        for s in [-1,1]:
          f=np.array([right[1],-right[0]])*s
          u=right*s
          base=raw[j]+delta*.5-f*(d+length*.5)-u*width*(n-1)*.5
          order=(4 if parking else 0)+(1 if width>2.5 else 0)+min(.9,dist*.006)
          for k in range(n):
            rank.append(order)
            slots.append((base+u*width*k,f,width,length,i))
      if dist>13:markers.append((int(parking),dist,raw[j]+delta*.5,right,i))
  # Where an individual automobile bay was surveyed, use its observed
  # orientation and dimensions rather than assuming the nominal array.
  for j in sorted(pi.query(original,predicate='intersects')):
    sid,tag,p=spaces[j]
    if not 11<p.area<19 or tag.get('parking_space') in ('disabled','service','delivery'):continue
    hull=p.minimum_rotated_rectangle
    X=np.array(hull.exterior.coords);a,b=np.diff(X,axis=0)[:2]
    if np.linalg.norm(a)>np.linalg.norm(b):a,b=b,a
    w=np.linalg.norm(a);length=np.linalg.norm(b)
    if not (2.399<w<3.4 and 4.79<length<5.85):continue
    o=np.array(hull.centroid.coords[0]);axis=unit(b)
    point=sh.Point(o)
    _,i,road=min((road.distance(point),i,road) for _,_,_,i,road in lanes)
    q=np.array(road.interpolate(road.project(point)).coords[0])
    if not 4.55<np.linalg.norm(q-o)<6.4 or abs(unit(q-o).dot(axis))<.965:continue
    if (q-o).dot(axis)<0:axis=-axis
    rank.append(10);slots.append((o,axis,w,length,i))
  if not slots:counts['short']+=1;continue
  O,F,W,L,I=map(np.array,zip(*slots));U=np.stack([-F[:,1],F[:,0]],axis=1)
  O=np.rint(O*64)/64
  bays=boxes(O,U,F,W-.036,L-.022)
  test=sh.contains(available,bays)
  if not solid.is_empty:
    apron=boxes(O+F*4.521,U,F,np.full(len(O),2.154),np.full(len(O),5.32))
    test&=~sh.intersects(solid,apron)
  # Keep each whole car plus the egress across the aisle on level ground.
  corners=np.stack([O+U*(a*W)[:,None]+F*(b*L)[:,None] for a in (-.464,.464) for b in (-.48,.48)],axis=1)
  h=land(corners)
  grade=np.ptp(h,axis=1)
  warp=np.abs(h[:,0]+h[:,3]-h[:,1]-h[:,2])
  test&=(np.min(h,axis=1)>.4)&(grade<.504)&(warp<.095)
  test&=np.abs(land(O)-np.mean(h,axis=1))<.066
  test&=np.abs(land(O+F*5.57)-land(O))<.688
  shoulder=np.stack([land(O+U*a+F*b) for a in (-.92,.92) for b in (-1.56,1.56)])
  test&=np.abs(shoulder[0]+shoulder[3]-shoulder[1]-shoulder[2])<.127
  for sign in [-1,1]:
     route=np.stack([land(O+U*sign+F*t) for t in np.arange(2.,7.5,.94)])
     test&=np.max(np.abs(np.diff(route,axis=0)),axis=0)<.268
  rows=np.flatnonzero(test)
  counts['slope']+=int(sum(sh.contains(available,bays)))-len(rows)
  if not len(rows):counts['no_fit']+=1;continue
  tree=sh.STRtree(bays[rows]);marked=np.zeros(len(rows),dtype=bool);ordered=[]
  for k in sorted(range(len(rows)),key=lambda k:-rank[rows[k]]):
     if marked[k]:continue
     j=rows[k];ordered.append(j)
     marked[tree.query(bays[j],predicate='intersects')]=True
  if len(ordered)<2:counts['single']+=1;continue
  # The closest ground-level entrance is a preference, not an excuse to
  # route through a wall. Require a service road crossing the site boundary.
  nearby=[np.array(gates[j][2]) for j in gi.query(margin,predicate='intersects')]
  options=[]
  for part,d,parking,i,road in lanes:
    a=np.array(part.coords)
    for p,v in [(a[0],a[1]),(a[-1],a[-2])]:
      f=unit(v-p)
      if np.linalg.norm(f)<.9 or original.boundary.distance(sh.Point(p))>1.5:continue
      if road.distance(sh.Point(p-f*2.34))>1.12:continue
      if not paved.buffer(.5).covers(sh.Point(p+f*2.64)):continue
      if land(p)<.41 or abs(land(p-f*2)-land(p+f*2))>.629:continue
      score=min([np.linalg.norm(v-p) for v in nearby]+[13])+int(parking)*4-min(7,d)
      options.append((score,p,f,d,i))
  if not options:
    # At an area-edge split, the drive terminates exactly at the gate.
    # Joining roads share a vertex in the playable surface graph.
    for part,d,parking,i,road in lanes:
      a=np.array(part.coords)
      for p,v in [(a[0],a[1]),(a[-1],a[-2])]:
        if original.boundary.distance(sh.Point(p))>3.5:continue
        if not any(r!=i and link[0]<=19 and link[4] and link[5].distance(sh.Point(p))<1.43 for r,link in roads_here):continue
        if land(p)<.41:continue
        options.append((14,p,unit(v-p),d,i))
  if not options:counts['no_gate']+=1;continue
  group=[]
  accepted=[]
  for k in ordered:
    s=slots[k]
    if rank[k]>=10:counts['measured']+=1
    group.append((*xy(O[k]),heading(F[k]),round(W[k]*1000),round(L[k]*1000)))
    accepted.append(bays[k])
  mask=sh.union_all(accepted)
  gate=None
  for score,p,f,d,i in sorted(options,key=lambda t:t[0]):
     if gate is None:gate=[*xy(p),heading(f),0]
     right=np.array([-f[1],f[0]])
     for delta in (1.2,3.27,-.761,4.86,6.18,-2.2):
       for side in (-1,1):
         sign=sh.Point(p+delta*f+right*(d+.973)*side)
         if abs(land(np.array(sign.coords[0]))-land(p))>.637:continue
         if mask.distance(sign)<1.5:continue
         if any(g.distance(sign)<1.43 for g in obstacles):continue
         if any(r!=i and link[5].distance(sign)<link[1]*.5+1.11 for r,link in roads_here):continue
         gate=[*xy(p),heading(f),round((d+.973)*side*1000),round(delta*1000)]
         break
       if gate[3]:break
     if gate[3]:break
  if gate[3]:counts['post']+=1
  arrows=[]
  for _,dist,p,f,i in sorted(markers,key=lambda a:-a[1]):
     if len(arrows)>=min(18,len(group)//22+1):break
     if any(np.linalg.norm(p-v)<28 for v,d in arrows):continue
     if np.linalg.norm(p-np.array(gate[:2])/64)<13 or not paved.covers(sh.Point(p)):continue
     if any(r!=i and link[0]<=19 and link[5].distance(sh.Point(p))<link[1]*.5+3.5 for r,link in roads_here):continue
     arrows.append((p,f))
  style=1 if (re.search('HDB|Housing',t.get('operator',''),re.I) or re.match(r'^[A-Z]{1,3}\d{1,3}[A-Z]?$',t.get('ref','') or lot_name(t))) else 0
  name,ref=lot_name(t),t.get('ref','')
  nearest=hi.nearest(paved)
  if nearest is not None:
    loc,code,address,eps=hdb[nearest]
    if loc.distance(paved)<11.3 and (not name or style or 'HDB' in name or str(name).strip()==code):
      ref=code;name=address;style=1 if eps else 2
      counts['matched']+=1
  # Tree or light islands break up long rows. Prioritise the existing
  # space between opposing bays. In dense estates, a few inferred spaces
  # become planted islands; never consume an explicitly mapped car bay.
  garden=[]
  if len(group)>15:
    chosen=[]
    bins=sh.STRtree(accepted)
    gatePt=np.array(gate[:2])/64
    def place(j,p,yaw,small):
       if np.linalg.norm(p-gatePt)<7.831:return False
       if any(np.linalg.norm(q-p)<(11.4 if style else 16.24) for q in chosen):return False
       center=sh.Point(p)
       if not available.contains(center):return False
       if not solid.is_empty and solid.distance(center)<2.237:return False
       if small and not available.contains(center.buffer(.706,quad_segs=2)):return False
       if small and len(bins.query(center.buffer(.826,quad_segs=3),predicate='intersects')):return False
       if abs(land(p+F[j])-land(p-F[j]))>.202:return False
       if abs(land(p+U[j])-land(p-U[j]))>.202:return False
       chosen.append(p)
       kind=int(1+(abs(oid)+j*13)%5)
       garden.append([*xy(p),yaw,kind if small else kind+10])
       return True
    for j in ordered[::3]:
       if len(garden)>len(group)/(12 if style else 20):break
       p=O[j]-F[j]*(L[j]*.5+.88)
       place(j,p,heading(F[j]),True)
    target=int(len(group)/(11 if style else 19))
    discard=set()
    for threshold in [10,5]:
      for i,j in enumerate(ordered):
        if len(garden)>=target:break
        if rank[j]>=10 or i%5!=threshold%4:continue
        # Inside a row of at least three same-direction spaces.
        if not 0<i<len(ordered)-1:continue
        if any(F[j].dot(F[k])<.998 or np.linalg.norm(O[k]-O[j])>2.72 for k in [ordered[i-1],ordered[i+1]]):continue
        if place(j,O[j],heading(F[j]),False):discard.add(i)
    group=[a for i,a in enumerate(group) if i not in discard]
  counts['landscape']+=len(garden)
  polygons=[pack_polygon(p) for p in sh.get_parts(paved)]
  compiled.append([oid,name,ref,style,polygons,gate,group,[[*xy(p),heading(f)]for p,f in arrows],garden])
  active.append(paved)
  distribution[t.get('parking')]+=1;counts['bays']+=len(group)
  counts['hdb']+=int(style>0)
 print('lots',len(compiled),'distribution',distribution,'tally',counts,'time',round(time()-start,1))
 print('largest',[(q[0],q[1],len(q[6]))for q in sorted(compiled,key=lambda q:-len(q[6]))[:10]])
 data=json.dumps(compiled,ensure_ascii=False,separators=(',',':')).encode()
 enc=base64.b64encode(gzip.compress(data,9,mtime=0)).decode()
 print('size',len(data),len(enc))
 path=Path('cities/singapore/art/sg-street-parking/areas.js' if max_lots>2000 else 'test/output/sg-street/parking-preview.js')
 path.write_text('// Generated by build.py from OpenStreetMap contributors, ODbL and HDB (data.gov.sg).\nexport const areas="'+enc+'"\n')
if __name__=='__main__':main(int(sys.argv[1]) if len(sys.argv)>1 else 100000)

