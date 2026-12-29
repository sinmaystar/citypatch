"""Sparse 4 m shore distances, with 16 m water-body samples."""
import gzip
from math import floor
import struct

import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt, gaussian_filter

from axes import HERE, WEST, NORTH, SIZE, SURVEY, features, vertices

# One patch stores 16² signed distances and 4² water-body codes. The
# distance field extends past the waterline so the ground can form a bank.
STEP, PATCH, CHUNK, PAD = 4, 16, 512, 16
PIXELS = SIZE//STEP
COLUMNS = PIXELS//PATCH
RADIUS = 32
RIVER, MOAT, LAKE = 1, 2, 3


def shapes(folder):
    groups = {}
    lakes = []
    def insert(shape, width):
        path = shape[1]
        xs,zs = zip(*path)
        pad = PAD+width
        for j in range(max(0,floor((min(zs)-pad)/CHUNK)),min(PIXELS//CHUNK,(max(zs)+pad)//CHUNK+1)):
            for i in range(max(0,floor((min(xs)-pad)/CHUNK)),min(PIXELS//CHUNK,(max(xs)+pad)//CHUNK+1)):
                groups.setdefault((i,j),[]).append(shape)
    def coordinates(path):
        return [(round((x-WEST)/STEP),round((z-NORTH)/STEP)) for x,z in vertices(path)]
    for f in features(folder,'water','lines'):
        path = coordinates(f['p'])
        width = max(1,round(f['w']/STEP))
        if len(path)>1:
            insert((RIVER,path,[],width),width)
    for f in sorted(features(folder,'water','polys'), key=lambda f:-f['a']):
        code = RIVER if f['k']=='river' else MOAT
        if f['k'] not in ('river','moat'):
            code = LAKE+len(lakes)
            lakes.append([f['n'],f['k']])
        if len(f['outer'])>=6:
            insert((code,coordinates(f['outer']),[coordinates(p) for p in f['holes']],0),0)
    return groups,lakes


def base_grid():
    raw = gzip.decompress((HERE.parent/'survey.bin.gz').read_bytes())
    grid = SURVEY['grid']
    cols,rows = grid['width'],grid['height']
    base = np.frombuffer(raw,np.uint8,count=rows*cols,offset=rows*cols).reshape(rows,cols)
    core = base==5
    def collect(x,z,size):
        u = np.rint((WEST-grid['x']+(x+np.arange(size))*STEP)/8).astype(int)
        v = np.rint((NORTH-grid['z']+(z+np.arange(size))*STEP)/8).astype(int)
        if u[-1]<0 or v[-1]<0 or u[0]>=cols or v[0]>=rows:
            return None
        mask = core[v.clip(0,rows-1)[:,None],u.clip(0,cols-1)]
        mask &= ((v>=0)&(v<rows))[:,None] & (u>=0) & (u<cols)
        return mask if mask.any() else None
    return collect


def field(shapes,base,x,z):
    size = CHUNK+2*PAD
    image = Image.new('I',(size,size))
    draw = ImageDraw.Draw(image)
    def path(points):
        return [(a-x,b-z) for a,b in points]
    for kind,points,holes,width in shapes:
        if width:
            draw.line(path(points),fill=kind,width=width,joint='curve')
        else:
            draw.polygon(path(points),fill=kind)
            for hole in holes:
                if len(hole)>=3:
                    draw.polygon(path(hole),fill=0)
    mask = np.array(image)
    # The original class raster is a fallback. Prefer the vector shore
    # within two original cells of any detailed polygon.
    if base is not None:
        fallback = base if not mask.any() else base & (distance_transform_edt(mask==0)>4)
        mask[fallback] = RIVER
    if not mask.any():
        return None
    dry = mask==0
    d, idx = distance_transform_edt(dry, return_indices=True)
    deep = distance_transform_edt(~dry)
    distance = (d-deep)*STEP+np.where(dry,-STEP/2,STEP/2)
    # Restrain stair-stepping at oblique edges, retaining narrow canals.
    result = np.clip(np.rint(gaussian_filter(distance,.51)*4),-127,127).astype('i1')
    near = mask[idx[0,::4,::4],idx[1,::4,::4]].astype('<u2')
    return result[PAD:-PAD,PAD:-PAD], near[PAD//4:-PAD//4,PAD//4:-PAD//4]


def hydrology(folder):
    base = base_grid()
    lookup, lakes = shapes(folder)
    blocks = []
    flooded = 0
    for j in range(PIXELS//CHUNK):
        for i in range(PIXELS//CHUNK):
            x,z = i*CHUNK-PAD,j*CHUNK-PAD
            fallback = base(x,z,CHUNK+2*PAD)
            paths = lookup.get((i,j))
            if not paths and fallback is None:
                continue
            result = field(paths or [],fallback,x,z)
            if result is None:
                continue
            distance,ids = result
            flooded += int((distance<0).sum())
            width = CHUNK//PATCH
            chunks = distance.reshape(width,PATCH,width,PATCH)
            for row,col in zip(*np.nonzero(chunks.min(axis=(1,3))<127)):
                index = (j*width+row)*COLUMNS+i*width+col
                p,q = row*4,col*4
                blocks.append(struct.pack('<I',index)+chunks[row,:,col,:].tobytes()
                              +ids[p:p+4,q:q+4].tobytes())
    return dict(step=STEP,patch=PATCH,radius=RADIUS,patches=len(blocks),
                cells=flooded, lakes=lakes),b''.join(blocks)
