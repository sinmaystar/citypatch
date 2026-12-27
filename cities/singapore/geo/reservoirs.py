"""Bake separate, clipped lake stages and gently graded shorelines.

From the project root: test/output/geo/env/bin/python cities/singapore/geo/reservoirs.py
The base class, shoreline, elevation and vector data remain unchanged. Python
and the client decode exactly the same row strips from reservoirs.json.
"""
from pathlib import Path
import base64, json, hashlib, struct, gzip
import numpy as np

X,Z,W,H=-37888,-24576,7680,5120
HERE=Path(__file__).resolve().parent
OUTPUT=HERE/'reservoirs.json'
D=HERE.parents[2]/'test/output/geo'
TILE='Copernicus_DSM_COG_10_N01_00_E103_00_DEM'
COP_URL=f'https://copernicus-dem-30m.s3.eu-central-1.amazonaws.com/{TILE}/{TILE}.tif'
SHA='fe2cf9dbc8a06ac328fb6d3d11a3764adac203e91adfae6cb066e07390480417'
UPPER=('MacRitchie Reservoir','Upper Peirce Reservoir','Lower Peirce Reservoir',
       'Upper Seletar Reservoir','Bedok Reservoir','Murai Reservoir',
       'Sarimbun Reservoir','Poyan Reservoir','Tengeh Reservoir')
# A second group remains at local tide datum. These have shore trails in
# public gardens and we retain their detailed polygon boundaries too.
WALKS=('Dragonfly Lake','Kingfisher Lake','Water Lily Pond','Jurong Lake',
       'Swan Lake','Symphony Lake','Lotus Pond','Pandan Reservoir')

def data():
    return json.loads(OUTPUT.read_text())
def rows(name):
    p=base64.b64decode(data()[name])
    yield from struct.iter_unpack('<IHB',p)
def apply_banks(height,klass=None):
    """Apply absolute dry elevations to a writable copy of height.
    With klass supplied, also restore the narrow dry strip at the dam."""
    flat=height.reshape(-1)
    b=base64.b64decode(data()['banks'])
    i=0
    while i<len(b):
        off,size=struct.unpack_from('<IH',b,i)
        flat[off:off+size]=np.frombuffer(b,'u1',size,i+6)
        i+=size+6
    if klass is not None:
        ground=klass.reshape(-1)
        for i,n,v in rows('sills'): ground[i:i+n]=v
    return height
def water_levels():
    """8 m grid. UInt8 half-metres ASL. Zero keeps the tide plane."""
    out=np.zeros(W*H,dtype='u1')
    for i,n,v in rows('stages'):out[i:i+n]=v
    return out.reshape(H,W)
def lake_surfaces():
    """Yield (name, vertices, triangle indices) in Blender x,-z,+height.
    The all-weather surface covers only cells touching that reservoir.
    Indices are zero based. Winding points upward. A stage is static."""
    for lake in data()['lakes']:
        if not lake['stage']:continue
        corners={}
        triangles=[]
        verts=[]
        def v(x,z):
            k=x,z
            if k not in corners:
                corners[k]=len(verts)
                verts.append((x,-z,lake['stage']))
            return corners[k]
        for first,n in struct.iter_unpack('<IH',base64.b64decode(lake['strips'])):
            x=X+first%W*8
            z=Z+first//W*8
            for k in range(n):
                a=v(x,z);b=v(x+8,z);c=v(x,z+8);d=v(x+8,z+8)
                triangles.extend(((a,c,b),(b,c,d)))
                x+=8
        yield lake['name'],np.asarray(verts,'f4'),np.asarray(triangles,'i4')

def encode(a): return base64.b64encode(a).decode('ascii')
def runs(mask):
    # An explicit break after the last column prevents quads crossing rows.
    cuts=np.diff(np.pad(mask,((0,0),(1,1))),axis=1)
    j,k=np.nonzero(cuts)
    yield from zip(j[::2],k[::2],k[1::2])
def packed_values(a):
    out=bytearray()
    for v in np.unique(a):
        if v==0:continue
        for j,l,r in runs(a==v):
            out.extend(struct.pack('<IHB',j*W+l,r-l,v))
    return encode(out)
def packed_patch(a,mask):
    out=bytearray()
    for j,l,r in runs(mask):
        out.extend(struct.pack('<IH',j*W+l,r-l))
        out.extend(a[j,l:r].tobytes())
    return encode(out)
def source_data():
    # Use a named, hash-pinned cache. No data is fetched during client
    # startup, ordinary builds or Blender export.
    import urllib.request, shapely
    from PIL import Image
    from read_sg import vectors,project
    path=D/(TILE+'.tif')
    if not path.exists():urllib.request.urlretrieve(COP_URL,path)
    assert hashlib.sha256(path.read_bytes()).hexdigest()==SHA
    im=Image.open(path)
    assert im.tag_v2[33922][3:5]==(103.,2.) and im.size==(3600,3600)
    names=UPPER+WALKS
    gs={};pools=[]
    for k,t,w in vectors():
        name=t.get('name')
        if k=='A' and (t.get('water')=='pond' or t.get('natural')=='water' and not t.get('water')):
            pools.append(w)
        if k!='A' or name not in names or not ('water' in t or t.get('natural')=='water' or t.get('landuse')=='reservoir'):continue
        p=project([w])[0]
        if not p.is_valid:p=p.buffer(0)
        if name not in gs or gs[name].area<p.area:gs[name]=p
    assert all(name in gs for name in names)
    ponds=project(pools)
    ponds=ponds[(shapely.area(ponds)>30)&(shapely.area(ponds)<3200)&shapely.is_valid(ponds)]
    return gs,np.asarray(im),np.load(D/'dem.npz'),ponds
def geometry(g,tol):
    import shapely
    out=[]
    from shapely.geometry.polygon import orient
    for poly in shapely.get_parts(g.simplify(tol)):
        p=orient(poly,sign=1.)
        for ring in [p.exterior,*p.interiors]:
            xy=(np.asarray(ring.coords)[:-1]*4).round().astype('i')
            if len(xy)>2:out.append(xy.ravel().tolist())
    return out
def medians(g,cop,s):
    import shapely
    a,b,c,d=g.bounds
    core=g.buffer(-48)
    x=(np.arange(3600)/3600+103-103.882)*111290
    z=(1.275-(2-np.arange(3600)/3600))*110575
    def sample(dem,x,z):
        i=np.flatnonzero((x>=a)&(x<=c));j=np.flatnonzero((z>=b)&(z<=d))
        pts=shapely.contains_xy(core,*np.meshgrid(x[i],z[j]))
        return dem[j[:,None],i][pts]
    values=sample(cop,x,z)
    lon=((np.arange(s['data'].shape[1])+.5)/256+s['x0'])/4096*360-180
    lat=np.rad2deg(np.arctan(np.sinh((.5-((np.arange(s['data'].shape[0])+.5)/256+s['y0'])/4096)*2*np.pi)))
    old=sample(s['data'],(lon-103.882)*111290,(1.275-lat)*110575)
    return round(float(np.median(old)),1),round(float(np.median(values))*2)/2,len(values)
def extent(g,pad=150):
    a,b,c,d=g.bounds
    return (slice(int((b-Z-pad)//8),int((d-Z+pad)//8)+1),
            slice(int((a-X-pad)//8),int((c-X+pad)//8)+1))
def bake():
    import shapely
    from scipy.ndimage import distance_transform_edt,label,gaussian_filter,find_objects
    gs,cop,s,ponds=source_data()
    with gzip.open(HERE.parent/'survey.bin.gz') as f:
        old,klass=np.frombuffer(f.read(W*H*2),'u1').reshape(2,H,W)
    h=old.copy();ks=klass.copy()
    stages=np.zeros_like(old);sills=np.zeros_like(old)
    labels,n=label(klass==0,np.ones((3,3)))
    regions=find_objects(labels)
    lakes=[];beds={}
    # Include small rasterised tributaries contiguous with the outlines, but
    # never flood through the Kallang outfall into Marina Reservoir.
    for name in UPPER+WALKS:
        g=gs[name]
        lake={'name':name,'stage':0,'rings':geometry(g, .88 if name in UPPER else .32)}
        lakes.append(lake)
        if name not in UPPER:continue
        oldlevel,level,count=medians(g,cop,s)
        # Deltares SI 4.1, p.94, uses +36.00 m as the reference stage here.
        if name=='Upper Peirce Reservoir':level=36.
        print('%26s'%name,oldlevel,'->',level,'(%d Copernicus samples)'%count,flush=True)
        lake['stage']=level
        region=extent(g)
        j,i=region
        x,z=np.meshgrid(np.arange(i.start,i.stop)*8+X,np.arange(j.start,j.stop)*8+Z)
        shape=g.buffer(8)
        shapely.prepare(shape)
        inside=shapely.contains_xy(shape,x,z)
        wet=(klass[region]==0)&inside
        parts=np.unique(labels[region][wet])
        if name=='Lower Peirce Reservoir':
            # A short diagonal of source water texels bridges the dam crest.
            # Keep the main outfall downstream, with an explicit dry sill.
            d=distance_transform_edt(~wet)*8
            mask=(klass[region]==0)&~wet&(d<=59)
            sills[region][mask]=ks[region][mask]=3
            h[region][mask]=np.rint((1.-np.clip((d[mask]-18)/48,0,1))*(level+1.5)*1.5).clip(4,255)
        else:
            assert 1 not in parts
            # Include connected tributaries to their upstream endpoints so
            # no exposed vertical edge is generated across a channel. The
            # mapped Poyan and Tengeh arms meet at a single common stage.
            if name=='Tengeh Reservoir':continue
            boxes=[regions[int(i)-1] for i in parts]
            region=tuple(slice(min(b[q].start for b in boxes)-18,
                               max(b[q].stop for b in boxes)+18) for q in (0,1))
            wet=np.isin(labels[region],parts)
        target=round(level*2)
        assert not np.any(stages[region][wet])
        stages[region][wet]=target
        beds[name]=region
    # The 8m land source pushes every inland wet cell down to tide level.
    # Animal moats at the zoo and small ponds at the upper reservoir banks
    # are closed, independent polygons. Their nearest large basin provides
    # a local inferred datum. Never relabel a stream, a coastal component,
    # a wet body outside this short crest, or a cell of another basin.
    # Work on the ORIGINAL connected components, before spillway changes.
    # Even a one-pixel diagonal connection to the sea disqualifies a pool.
    sizes=np.bincount(labels.ravel())
    ocean=labels[(-Z)//8,(-X)//8]
    assert ocean==labels[-1,-1] and sizes[ocean]>16_000_000
    protected=(labels==ocean)&(stages==0)
    bound=set()
    for lake in lakes:
        if lake['name'] not in ('Upper Peirce Reservoir','Upper Seletar Reservoir','MacRitchie Reservoir'):continue
        g=gs[lake['name']]
        candidates=ponds[shapely.distance(ponds,g)<336.]
        stage=round(lake['stage']*2)
        # Count short feeder branches too. A contour can stop before
        # the end of a tributary that has already been raised with it.
        shelf=tuple(slice(p.start-32,p.stop+32) for p in beds[lake['name']])
        nearest=distance_transform_edt(stages[shelf]!=stage)*8
        matched=0
        for pool in candidates:
            bounds=extent(pool,10)
            iz,ix=np.nonzero(labels[bounds])
            iz+=bounds[0].start;ix+=bounds[1].start
            hits=shapely.contains_xy(pool.buffer(5.79),ix*8+X,iz*8+Z)
            pieces=np.unique(labels[iz[hits],ix[hits]])
            accepted=False
            for num in pieces:
                if num==ocean or sizes[num]>98:continue
                sl=regions[int(num)-1]
                if num not in bound:
                    mask=labels[sl]==num
                    if np.any(stages[sl][mask]):continue
                    j,i=np.nonzero(mask)
                    i+=sl[1].start-shelf[1].start
                    j+=sl[0].start-shelf[0].start
                    if min(i)<0 or max(i)>=nearest.shape[1] or min(j)<0 or max(j)>=nearest.shape[0]:continue
                    d=nearest[j,i]
                    if np.min(d)>194 or np.max(d)>264:continue
                    stages[sl][mask]=stage
                    bound.add(num)
                    b=beds[lake['name']]
                    beds[lake['name']]=tuple(slice(min(t.start,s.start-18),max(t.stop,s.stop+18)) for t,s in zip(b,sl))
                if np.any(stages[sl]==stage):accepted=True
            if accepted:
                matched+=1
                lake['rings'].extend(geometry(pool,.29))
        print(lake['name'],'independent pond polygons',matched,flush=True)
    print('inferred pond cells',sum(int(sizes[i]) for i in bound),flush=True)
    assert not np.any(stages[protected])
    # Initial dry bank follows a modest beach shelf. Farther upslope merge
    # into the measured, de-spiked terrain rather than flattening the hills.
    stage_grid=stages.copy()
    crest=np.zeros_like(old)
    for name,region in beds.items():
        level=next(l['stage'] for l in lakes if l['name']==name)
        stage=round(level*2)
        wet=(stages[region]==stage)
        distance=distance_transform_edt(~wet)*8
        high=ks[region]>0
        dry=high&(distance<=118)
        prev=h[region].astype('f')/1.5
        # Conservative, continuous grade. A restored spillway is dry, but
        # the tide remains at zero below its seaward end.
        native=gaussian_filter(np.where(high,prev,level),2.35)
        baseline=prev*.68+native*.32
        factor=np.clip((distance-10)/106,0,1)
        factor=factor*factor*(3-2*factor)
        rise=np.minimum(distance*.136+.21,3.28+.22*distance)
        grade=(1.-factor)*(level+rise)+factor*baseline
        grade=np.maximum(grade,level+np.minimum(2.,rise))
        # Keep the slope soft around the contour without grading across
        # two neighbouring reservoirs or inheriting a false mountain over
        # Bedok's water return in the raw radar data.
        own=high&(distance<=16)
        # Opposing sides of the dam have different elevations. Preserve the
        # higher crest through the first 16 m and join at a bounded slope.
        sill=np.clip(np.rint(1.5*(level+np.minimum(1.7,rise)-np.maximum(distance-16,0)*.408)),0,255).astype('u1')
        crest[region][dry]=np.maximum(crest[region][dry],sill[dry])
        stage_grid[region][own]=np.maximum(stage_grid[region][own],stage)
        cap=np.where(distance<=24,level+rise+.67,level+.28*distance)
        grade=np.where(dry,np.minimum(grade,cap),prev)
        if name=='Lower Peirce Reservoir':
            # Grade the two banks of the downstream drainage channel as well.
            outfall=distance_transform_edt(~((ks[region]==0)&~wet))*8
            grade=np.where(distance>16,np.minimum(grade,1.+outfall*.42),grade)
            grade=np.where(sills[region]!=0,prev,grade)
        grade=np.where(dry,grade,prev)
        for _ in range(6):
            # Respect existing grades at both borders. Limit new
            # discontinuities without spilling the higher bank into a lake.
            from scipy.ndimage import minimum_filter,maximum_filter
            lo=minimum_filter(np.where(high,grade,999.),size=3)+4.1
            hi=maximum_filter(np.where(high,grade,-999.),size=3)-4.1
            d2=dry&(distance>16)
            grade=np.where(d2,np.minimum(lo,np.maximum(hi,grade)),grade)
        mod=dry&((stages[region]==0))
        h[region][mod]=np.clip(np.rint(grade[mod]*1.5),1,255).astype('u1')
    # OSM 263020422, the parking apron on Mandai Road Track 7, straddles
    # the back edge of the diffuse Seletar relief. Hold it at the inferred
    # spillway approach height (27.33 m) and taper outside the apron only.
    clip=np.s_[(-13960-Z)//8:(-13752-Z)//8,(-8416-X)//8:(-8160-X)//8]
    zz,xx=np.indices(h[clip].shape)*8
    dx=xx-8416+8296.516; dz=zz-13960+13864.016
    du=np.abs(dx*.98523+dz*.17123)-39.68
    dv=np.abs(dz*.98523-dx*.17123)-12.25
    t=np.clip((np.maximum(du,dv)-10.25)/37.,0.,1.)
    level=np.rint(41.+(h[clip].astype(float)-41.)*t*t*(3.-2.*t))
    h[clip]=np.where(ks[clip]!=0,level,h[clip])
    h=np.maximum(h,crest)
    # Partition the actual wetted cells, including all four dry/wet
    # transitions, into non-overlapping 8m row strips.
    seen=set()
    for lake in lakes:
        if not lake['stage']:continue
        v=round(lake['stage']*2)
        out=bytearray()
        if v not in seen or v==6:
            seen.add(v)
            w=stages==v
            cells=w[1:,1:]|w[1:,:-1]|w[:-1,1:]|w[:-1,:-1]
            if v==6:
                gate=(-8992-Z)//8
                if lake['name']=='Poyan Reservoir':cells[gate:]=False
                else:cells[:gate]=False
            for j,l,r in runs(cells):out.extend(struct.pack('<IH',j*W+l,r-l))
        lake['strips']=encode(out)
    # A single dry transition cell between two mapped water stages must not
    # be mistaken for sea by players stepping across the exact boundary.
    shore=stage_grid.copy()
    shore[(ks==0)&(stages==0)]=0
    payload=dict(lakes=lakes,banks=packed_patch(h,(h!=old)|(sills!=0)),
                 stages=packed_values(shore),sills=packed_values(sills))
    OUTPUT.write_text(json.dumps(payload,separators=(',',':'))+'\n')
    assert np.array_equal(apply_banks(old.copy(),klass.copy()),h)
    assert np.array_equal(water_levels(),shore)
    assert np.all(h[(ks>0)&(shore>0)]/1.5>shore[(ks>0)&(shore>0)]*.5)
    for name,pts,_ in lake_surfaces():
        x,z,y=pts.T
        i=((x-X)/8).astype(int);j=((-z-Z)/8).astype(int)
        assert np.all(shore[j,i]*.5==y),name
    print('dry samples',np.count_nonzero(h!=old),'wet',np.count_nonzero(stages),
          'restored dam cells',np.count_nonzero(sills),'payload',OUTPUT.stat().st_size)
if __name__=='__main__':bake()

