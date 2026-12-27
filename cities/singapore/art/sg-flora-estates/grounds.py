"""Infer the public gardens around Singapore HDB flats.

From citypatch, run node cities/singapore/art/sg-flora-estates/zones.mjs, followed by
test/output/geo/env/bin/python cities/singapore/art/sg-flora-estates/grounds.py.
No raw paths, photos, maps or package changes required in the browser.
"""
from pathlib import Path
import gzip,json
import numpy as np
HERE=Path(__file__).parent
D=Path('test/output/geo')
X,Z,W,H=-37888,-24576,7680,5120
pitch=256
def estate_mask():
    """Fraction of managed lawn in each 8 m game sample, as bytes."""
    out=np.zeros((H,W),dtype='u1')
    with gzip.open(HERE/'grounds.gz','rb') as src:
        while header:=src.read(4):
            i,j=np.frombuffer(header,dtype='<i2').astype('i')
            chunk=np.frombuffer(src.read(16384),'u1').reshape(256,-1)
            a=(chunk[:,:,None]>>np.array([0,2,4,6],'u1'))&3
            lawn=a.reshape(32,8,32,8)==2
            u,v=(i*256-X)//8,(j*256-Z)//8
            out[v:v+32,u:u+32]=np.rint(lawn.mean(axis=(1,3))*255).astype('u1')
    return out
def bake():
    from collections import Counter,defaultdict
    from scan import fields
    from PIL import Image,ImageDraw
    from scipy.ndimage import binary_opening
    import math,shapely as sh
    from shapely.strtree import STRtree
    with gzip.open('cities/singapore/survey.bin.gz','rb') as src:
        classes=np.frombuffer(src.read(W*H*2),'u1').reshape(2,H,W)[1]
    footprints=[]
    tiles={}
    def mark(t,points,margin,wid,duplicate=False):
        x=points[::2];z=points[1::2]
        for i in range(math.floor((min(x)-margin)/pitch),math.floor((max(x)+margin)/pitch)+1):
            for j in range(math.floor((min(z)-margin)/pitch),math.floor((max(z)+margin)/pitch)+1):
                key=i,j
                if duplicate and key not in tiles:continue
                if key not in tiles:tiles[key]=[[] for _ in range(7)]
                tiles[key][t].append((points,wid))
    with (D/'courtyard-edges.jsonl').open() as lines:
        for line in lines:
            dist,t,*p=json.loads(line)
            if t==1:
                mark(0,p,dist+8,dist)
                footprints.append(sh.Polygon(np.reshape(p,(-1,2))))
            elif t==2:mark(4,p,dist+6,dist,True)
            else:mark(5,p,dist+6,-dist,True)
    near=STRtree(footprints)
    candidates=[];reserved=[]
    for oid,k,g in fields():
        if g.is_empty or g.area<10:continue
        coords=sh.get_coordinates(g.exterior).flatten().tolist()
        if k in ('residential','lawn'):
            mark(1,coords,6,.1,True)
            for hole in g.interiors:mark(2,sh.get_coordinates(hole).flatten().tolist(),6,.01,True)
            continue
        if k not in ('compound','parking'):
            if g.area<1050 and near.query(g.centroid,predicate='dwithin',distance=69).size:
                candidates.append((oid,k,g))
        else:reserved.append(g)
        mark(3,coords,8,.574,True)
    enc=[]
    barriers=STRtree(reserved)
    for oid,k,g in candidates:
        if barriers.query(g.centroid,predicate='within').size:continue
        rect=sh.oriented_envelope(g)
        if g.area<.48*rect.area:continue
        v=sh.get_coordinates(rect)
        d=v[1:]-v[:-1]
        dims=np.linalg.norm(d,axis=1)
        j=int(dims[1]>dims[0]);a=d[j]
        w,l=dims[1-j],dims[j]
        theta=math.atan2(a[0],-a[1])
        c=rect.centroid
        if min(w,l)<2.171 or not g.contains(c):continue
        if w>24 or l>39:continue
        enc.append([oid,k,round(c.x*16),round(c.y*16),round(w*32),round(l*32),round(theta*4096)])
    out=[]
    r=2;border=6
    size=(256+2*border)*r
    totals=Counter()
    for (i,j),layers in sorted(tiles.items()):
        offx=i*256-border;offz=j*256-border
        def layer(im,idx,ink):
            pen=ImageDraw.Draw(im)
            for pts,w in layers[idx]:
                p=[(round((x-offx)*r),round((z-offz)*r)) for x,z in zip(pts[::2],pts[1::2])]
                width=max(1,round(abs(w)*2*r))
                if w>=0:
                    pen.polygon(p,fill=ink)
                    p.append(p[0])
                if width>1:pen.line(p,ink,width,joint='curve')
        im=Image.new('L',(size,size),0)
        layer(im,0,1)
        selected=np.array(im)
        if not selected.any():continue
        im.paste(0,(0,0,size,size))
        layer(im,1,1)
        layer(im,2,0)
        support=np.array(im)
        mask=selected>0
        if support.any():mask&=support>0
        if not mask.any():continue
        u,v=(i*256-X)//8,(j*256-Z)//8
        q=classes[v-1:v+34,u-1:u+34]
        if q.shape!=(35,35):continue
        rows=((np.arange(size)//r-border+4)//8+1)
        cover=q[rows[:,None],rows]
        mask&=np.isin(cover,[1,3,6])
        if not mask.any():continue
        im.paste(0,(0,0,size,size))
        layer(im,3,1)
        mask&=np.array(im)==0
        if not mask.any():continue
        layer(im,4,1)
        layer(im,5,1)
        free=mask&(np.array(im)==0)
        turf=binary_opening(free,np.ones((3,3),bool))
        cut=slice(r*border,(256+border)*r)
        square=turf[cut,cut].reshape(256,r,256,r)
        grass=square.sum((1,3))>=3
        district=mask[cut,cut].reshape(256,r,256,r).sum((1,3))>=2
        block=district.astype('u1')+grass
        if grass.sum()<32:continue
        raw=block.reshape(256,64,4)
        packed=raw[:,:,0]|(raw[:,:,1]<<2)|(raw[:,:,2]<<4)|(raw[:,:,3]<<6)
        out.extend((np.array([i,j],dtype='<i2').tobytes(),packed.tobytes()))
        totals.update(dict(tiles=1,managed=int(district.sum()),lawn=int(grass.sum())))
    with open(HERE/'grounds.gz','wb') as sink:
        sink.write(gzip.compress(b''.join(out),compresslevel=7,mtime=0))
    with open(HERE/'courts.json','w') as sink:json.dump(enc,sink,separators=(',',':'))
    print(totals,Counter(q[1] for q in enc))
    print('compressed turf bytes', (HERE/'grounds.gz').stat().st_size)
if __name__=='__main__':bake()
