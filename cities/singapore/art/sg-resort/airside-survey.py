"""Extract Changi's civil aprons from the project's original OSM vectors.

Run from the game folder with test/output/geo/env/bin/python.
Map units are metres in the same local frame as jewel-survey.mjs.
There are no live traffic, passenger or flight-plan records here.
"""
from pathlib import Path
import sys,json,math
from collections import Counter,defaultdict
import numpy as np
from shapely import make_valid,contains_xy,prepare,unary_union
from shapely.geometry import LineString,Point,Polygon
from PIL import Image
from scipy.ndimage import distance_transform_edt
folder=Path(__file__).resolve().parent
sys.path.insert(0,str(folder.parent.parent/'geo'))
from read_sg import vectors,project,shapely

layout=json.loads((folder/'jewel-survey.json').read_text())
X,Z,yaw=map(layout.get,['X','Z','yaw'])
c,s=math.cos(yaw),math.sin(yaw)
def local(g):return shapely.transform(project(g),lambda v:(v-[X,Z])@[[c,-s],[s,c]])
def pair(p):return [round(float(q),3) for q in p]
def trace(g):return [pair(p) for p in g.coords]
def box(g):return [round(q,2) for q in g.bounds]
def save(name,data):(folder/name).write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
# Public terminals and adjacent commercial stands. The eastern expansion
# and the separately charted airfield beyond the two terminal runways
# are intentionally outside this assembly.
runways=[];aprons=[];taxiways=[];bridges=[];parking=[];protected=[];tower={}
keys={'apron','taxiway','jet_bridge','parking_position','tower','runway'}
for kind,tags,b in vectors():
    if kind!='W':continue
    k=tags.get('aeroway')
    road=tags.get('highway')
    if k not in keys and road not in ('trunk','primary','motorway','secondary','residential','motorway_link','trunk_link','primary_link'):continue
    g=local(b)
    if g.is_empty or not -1139.<g.centroid.x<1113. or not -3170.<g.centroid.y<3650.:continue
    ref=tags.get('ref','')
    if k=='apron' and g.is_closed and g.length>6:
        poly=make_valid(Polygon(g))
        if poly.geom_type!='Polygon':
            q=[v for v in poly.geoms if v.geom_type=='Polygon']
            if not q:continue
            poly=max(q,key=lambda p:p.area)
        aprons.append((ref,poly))
    elif k=='taxiway' and g.length>.14:
        taxiways.append((ref,g))
    elif k=='jet_bridge' and g.length>.14:
        bridges.append(g)
    elif k=='tower' and tags.get('name')=='Changi Control Tower':
        tower={'boundary':trace(g),'center':pair(Polygon(g).centroid.coords[0]),'height':float(tags['height'])}
    elif k=='runway' and ref in ('02C/20C','02L/20R'):
        runways.append((ref,g,int(tags['width'])))
    elif k=='parking_position':
        parking.append((ref,g))
    elif road and tags.get('tunnel')!='yes' and tags.get('bridge')!='yes':protected.append(g)
assert len(runways)==2 and len(aprons)>125 and len(bridges)>60 and tower
print('OSM runway / taxiway / apron / parking line / bridge',len(runways),len(taxiways),len(aprons),len(parking),len(bridges))
print('Control tower',tower['center'],'top',tower['height'])
term=unary_union([make_valid(Polygon(p['pts'])) for p in layout['terminals']])
# Eliminate aliased samples near the original location of parked aircraft.
# Preserve existing waterways, commuter carriageways, hall floors and
# the roads under the people mover with explicit geometric masks.
height=np.array(Image.open('test/output/geo/depth.png'))
material=np.array(Image.open('test/output/geo/class.png'))
h,w=height.shape
assert (h,w)==(5120,7680)
i0,i1,j0,j1=5860,6501,1500,2350
xx,zz=np.meshgrid((np.arange(i0,i1)*8-37888-X),(np.arange(j0,j1)*8-24576-Z))
U=xx*c+zz*s
V=zz*c-xx*s
def region(shapes,width):
    shape=unary_union([v.buffer(width,quad_segs=3) for v in shapes])
    prepare(shape)
    return contains_xy(shape,U,V)
# OSM maps the individual stop envelopes. The service area between
# adjacent gates is continuous pavement, broken only by the principal
# landside roads and the public terminal hall. Close just those gaps,
# leaving the outer taxiway median as grass.
aircraftPads=unary_union([p for k,p in aprons]+[
    g.buffer(11.52,quad_segs=3) for k,g in parking if k and k[0] in 'ABCDEFG'])
continuous=aircraftPads.buffer(36.,quad_segs=6).buffer(-29.7,quad_segs=6)
forWall=aircraftPads.union(term).buffer(20.,quad_segs=3).buffer(-17.6,quad_segs=3)
continuous=continuous.union(forWall-term.buffer(-.38))
protectedWays=unary_union([g.buffer(7.3) for g in protected])
continuous=continuous.difference(protectedWays).simplify(.137)
(folder/'airside-stands.json').write_text(shapely.to_geojson(continuous))
strip=region([p for k,p,b in runways],91)
paths=region([p for k,p in taxiways],29)
platform=region([p for k,p in aprons],17)
stand=region([p for k,p in parking if k[:1] in list('ABCDEFG')],18)
roads=region(protected,21.)
clear=strip|paths|platform|stand|region([continuous],8.)
# Keep turf medians clear of tree rows, retaining genuine canal water.
runwayField=region([p for k,p,b in runways],222.)
taxiField=region([p for k,p in taxiways],56.6)
cleared=(clear|runwayField|taxiField)&~roads
tile=height[j0:j1,i0:i1]
land=material[j0:j1,i0:i1]!=0
inside=(clear&land)&~roads
smooth=np.clip(1.-distance_transform_edt(~inside)/5.,0.,1.)
smooth*=land&~roads
# The main terminal aprons are four metres above mean sea level on the
# project grid. A short, gradual fall follows the southern apron.
target=6.-np.clip((V-1510.)/430.,0.,1.)
adjusted=np.rint(tile*(1.-smooth)+target*smooth).astype('uint8')
different=np.where(adjusted!=tile,adjusted,0)
def runs(fields,globalIndex):
    output=[]
    for j,row in enumerate(fields):
        start=np.where(row!=np.r_[0,row[:-1]])[0]
        for l,r in zip(start,np.r_[start[1:],len(row)]):
            if not row[l]:continue
            k=int(l)+(j+j0)*w+i0 if globalIndex else int(l)+j*(i1-i0)
            output.extend([k,int(r-l),int(row[l])])
    return output
save('airside-height.json',{'name':'Changi civil aprons','origin':[-37888,-24576],
    'grid':[w,h,8,1.5],'patch':runs(different,True),'crop':[i0,j0,i1-i0,j1-j0],
    'clearing':runs((cleared&land).astype('uint8'),False)})
print('Clear',int(clear.sum()),'height corrections',int((adjusted!=tile).sum()),'road overlaps',int(((adjusted!=tile)&roads).sum()))
tile[:]=adjusted
# Reproducible 8 m field for Cycles and the geometry builder. It is
# not imported into the game. The patch above updates the runtime DEM.
np.savez_compressed(folder/'airside-dem.npz',values=tile,base=[i0*8-37888,j0*8-24576])

# Pair mapped stand lead-in lines and their apron, rather than treating
# the centroid as a nose-wheel stop. A few gates have alternate left /
# right parking spurs. Only one parking configuration is populated.
byRef=defaultdict(list)
for ref,g in parking:byRef[ref].append(g)
def coord(p):return np.array(p,dtype=float)
def candidate(ref,poly):
    options=[]
    for g in byRef[ref]:
        if g.distance(poly)>2:continue
        for pts in [g.coords[:],g.coords[::-1]]:
            pt=Point(pts[0]);along=LineString(pts)
            if pt.distance(poly)>10:continue
            nose=coord(pts[0])
            d=coord(along.interpolate(min(21.,along.length)).coords[0])-nose
            if np.linalg.norm(d)<.1:continue
            a=d/np.linalg.norm(d);b=np.array([a[1],-a[0]])
            probe=LineString([nose,nose+a*48])
            score=probe.intersection(poly).length-pt.distance(poly)*2.3-min(pt.distance(term),52)*.228
            for variant,L,S,R,H in [('regional',37.57,35.81,1.979,5.26),('longhaul',66.8,64.75,2.982,5.921)]:
                ratio=L/66.8
                for shift in [0.,2.71,5.313]:
                    root=nose+a*shift
                    def loc(u,z):return root+u*b+z*a
                    def vertex(s,r):return loc(S*.5*r,L*s)
                    # Include the swept wing tip, nacelle width and tail.
                    hull=[(.0,0),(.056,.081),(.302,.106),(.352,.435),(.444,.444),(.601,1.),
                          (.638,1.),(.543,.488),(.614,.166),(.861,.091),(.946,.296),(.995,.294),(1.,0)]
                    hull=Polygon([vertex(z,r) for z,r in hull]+[vertex(z,-r) for z,r in hull[-2:0:-1]])
                    if hull.distance(term)<3.14:continue
                    proportion=poly.intersection(hull).area/hull.area
                    if proportion<(.718 if variant=='longhaul' else .57):continue
                    index=sum(ord(c)*(j+3) for j,c in enumerate(ref))
                    regional=(ref[:1]=='G' and index%5!=0) or index%7 in [1,5]
                    weight=score-.843*shift+proportion*12+12*((variant=='regional')==regional)+min(along.length,85.)*.126
                    angle=math.atan2(-a[0],a[1])
                    options.append((weight,hull,variant,root,angle,a,b,L,S))
    return max(options,key=lambda item:item[0]) if options else None
positions={};floor=[]
for ref,poly in aprons:
    if ref and ref[0] in 'ABCDEFG':
        pick=candidate(ref,poly)
        if pick:positions[ref]=pick
    floor.append([ref,trace(poly.exterior)[:-1]])
selected=[];parked=[];attached=set();bridgeOut=[]
for key in sorted(positions,key=lambda q:-positions[q][0]):
    weight,hull,variant,root,angle,along,side,L,S=positions[key]
    if any(g.distance(hull)<4.42 for g in selected):continue
    # Keep alternating empty stands in view. The hash is stable even if
    # another terminal is added to the layout later.
    n=sum((j+1)*ord(c)*43 for j,c in enumerate(key))
    if n%13 in (0,4,9):continue
    dock=6.21 if variant=='longhaul' else 5.281
    radius=2.976 if variant=='longhaul' else 1.972
    left=root+dock*along-side*radius
    # Choose an existing jetway only when its cabin can reach this
    # door without swinging through the parked fuselage.
    options=[]
    for j,g in enumerate(bridges):
        if j in attached:continue
        for coords in [g.coords[:],g.coords[::-1]]:
            base,end=map(coord,(coords[0],coords[-1]))
            distance=np.linalg.norm(base-left)
            if not 6.13<distance<48.6 or np.dot(base-left,side)>-1.29:continue
            if np.linalg.norm(end-left)>21.47:continue
            options.append((np.linalg.norm(end-left)+.11*distance,j,base))
    if options:
        _,index,base=min(options,key=lambda item:item[0])
        attached.add(index)
        edge=left-side*.921
        bridgeOut.append([pair(base),pair(edge),key,variant])
    selected.append(hull)
    parked.append([key,variant,pair(root),round(angle,6),n%7,round(L,2)])
for j,g in enumerate(bridges):
    if j in attached:continue
    # A retracted arm is still visible at an empty stand.
    a,b=g.coords[0],g.coords[-1]
    if Point(a).distance(term)>Point(b).distance(term):a,b=b,a
    end=coord(b)
    while np.linalg.norm(coord(a)-end)>5.1 and any(q.distance(LineString([a,end]))<1.812 for q in selected):
        end=.14*coord(a)+.86*end
    if np.linalg.norm(coord(a)-end)>4.39:bridgeOut.append([pair(a),pair(end),'',''])
print('Stand lead-ins',len(positions),'airframes',Counter(p[1] for p in parked),'bridges',len(bridgeOut),'docked',len(attached))
print('Terminals',Counter(p[0][0] for p in parked))
save('airside-map.json',dict(X=X,Z=Z,yaw=yaw,tower=tower,runways=[[k,w,trace(g)] for k,g,w in runways],
    taxiways=[[k,trace(g)] for k,g in taxiways],aprons=floor,parking=[[k,trace(g)] for k,g in parking],
    jetways=bridgeOut,aircraft=parked))

