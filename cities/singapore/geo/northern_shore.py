"""Recover the open land polygons at the northern atlas edge from OSM.

Singapore's extract stops near the international border, so polygonizing
the Singapore ways alone can leave mapped streets suspended in water.
Read the neighbouring coastline in its original direction and close it
at the projection viewport. Only the clipped neighbouring land is stored.
"""
import osmium as osm
import gzip,shapely
import numpy as np
from pathlib import Path
from read_sg import D
W,H,X,Z=7680,5120,-37888,-24576
clip=shapely.box(X-192,Z-283,X+W*8+104,17402)
def collect():
    geo=osm.geom.WKBFactory()
    segments=[]
    def stream():
        processor=osm.FileProcessor(str(D/'malaysia.osm.pbf')).with_locations('sparse_mem_array')
        return processor.with_filter(osm.filter.EntityFilter(osm.osm.WAY)).with_filter(osm.filter.TagFilter(('natural','coastline')))
    for o in stream():
        if not o.is_way():continue
        try:
            g=shapely.from_wkb(geo.create_linestring(o))
        except (RuntimeError,osm.InvalidLocationError):continue
        west,south,east,north=g.bounds
        if east<103.525 or west>104.104 or north<1.111 or south>1.503:continue
        line=shapely.transform(g,lambda p:(p-[103.882,1.275])*[111290,-110575])
        for s in shapely.get_parts(line.intersection(clip)):
            if not s.is_empty and s.length>.03:segments.append(s)
    data=shapely.MultiLineString(segments)
    (D/'shore-context.wkb').write_bytes(data.wkb)
    return data
def process(shore):
    segments=list(shore.geoms)
    edges=shapely.union_all([clip.exterior,*segments])
    polys=list(shapely.polygonize(shapely.get_parts(edges)).geoms)
    print('source segments',len(segments),'clipped polygons',len(polys),flush=True)
    lookup=shapely.STRtree(polys)
    votes=np.zeros(len(polys))
    for q in segments:
        a=np.array(q.coords)
        delta=np.diff(a,axis=0)
        norm=np.linalg.norm(delta,axis=1)
        keep=norm>.05
        if not keep.any():continue
        # OSM land is on the left when travelling along a coastline.
        org=(a[1:]+a[:-1])[keep]*.5
        off=delta[keep,::-1]*[1.,-1.]*(.83/norm[keep,None])
        for side in [1,-1]:
            rows,p=lookup.query(shapely.points(org+off*side),predicate='within')
            np.add.at(votes,p,side*norm[keep][rows])
    keep=[]
    for i,q in enumerate(polys):
        if q.area>4e6:
            print('area',round(q.area/1e6,2),'vote',round(votes[i]),'bounds',list(map(int,q.bounds)))
        if votes[i]>0 and q.area>20 and (q.intersects(clip.exterior) or q.bounds[0]>16600 and q.bounds[3]<-17520):keep.append(q)
    out=shapely.union_all(keep)
    # Only open areas adjacent to the bounds should be needed. Singapore,
    # Pulau Ubin and Tekong keep their own, newer source polygons.
    print('added',len(keep),'polygons',round(out.area/1e6,4),'sq km')
    assert 55e6<out.area<651e6
    assert not out.contains(shapely.Point(-3100,-1520))
    Path('cities/singapore/geo/johor.wkb.gz').write_bytes(gzip.compress(out.wkb,compresslevel=9,mtime=0))
if __name__=='__main__':
    file=D/'shore-context.wkb'
    process(shapely.from_wkb(file.read_bytes()) if file.exists() else collect())
