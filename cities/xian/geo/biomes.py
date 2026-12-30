"""Infer land cover, independent of OSM land use, for the Xi'an plain."""
import gzip
import json

import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import map_coordinates, uniform_filter

from axes import PROJECTION, WEST, NORTH, SIZE, FAR_X, FAR_Z, FAR_SIZE

# Sentinel-2, 16 June 2025, rectified mosaic of 48SYC/D and 49SBT/U/CT/U.
# The data product covers 228 x 154 km in its local east/south projection.
# We ingest categorical evidence only. No image or photo colour in the output.
ORIGIN = np.array([108.94255-PROJECTION['lon'], PROJECTION['lat']-34.26105])
METRES = np.array([PROJECTION['east'], PROJECTION['north']])
SCALE = np.array([92007., 110940.])
KINDS = ['uncertain', 'mature canopy', 'woodlot', 'scrub', 'allotment', 'leaf crop',
         'pasture', 'standing grain', 'stubble', 'dry earth', 'loess', 'new cut',
         'grey yard', 'built mosaic', 'light roof', 'stony slope']
STEP = 32
DISTANT = 128


def fields(folder):
    with gzip.open(folder/'src/xian/cover.json.gz') as stream:
        observations = json.load(stream)
    outlines = []
    for field in observations['fields']:
        if field['kind'] != 'farmland':
            continue
        ring = np.reshape(field['rings'][0], (-1,2))
        local = (ring/SCALE+ORIGIN)*METRES
        if (local[:,0].max()<WEST or local[:,1].max()<NORTH or
                local[:,0].min()>=WEST+SIZE or local[:,1].min()>=NORTH+SIZE):
            continue
        outlines.append(local)
    return outlines


def parcels(rings, step):
    size = SIZE//step
    patches = Image.new('L',(size,size),0)
    draw = ImageDraw.Draw(patches)
    for path in rings:
        xy = (path-[WEST,NORTH])/step
        draw.polygon(xy.ravel().tolist(), fill=1)
    return np.asarray(patches, dtype=bool)


def local_axis(low, size, step, i):
    pos = low+np.arange(step*.5,size,step)
    return (pos/METRES[i]-ORIGIN[i])*SCALE[i]


def mosaic_cells(width, height, west, north, size, step):
    # Edge correlation with the independently imported OSM water, wood
    # and industrial boundaries places the response about 1/4 pixel north.
    x = local_axis(west,size,step,0)-4.
    z = local_axis(north,size,step,1)-8.
    u = (x+132000.)*(width/228000.)-.5
    v = (z+77000.)*(height/154000.)-.5
    return u, v


def observe(raw, west, north, size, step):
    u, v = mosaic_cells(raw.shape[1], raw.shape[0], west, north, size, step)
    samples = np.empty((len(v),len(u),3),dtype='f4')
    for j in range(0,len(v),256):
        coords = np.broadcast_arrays(v[j:j+256,None], u[None,:])
        for k in range(3):
            samples[j:j+256,:,k] = map_coordinates(raw[:,:,k],coords,order=1,output=np.float32)
    return samples


def classify(samples, grade, cultivated, zone, step=STEP):
    r,g,b = samples.transpose(2,0,1)
    # Visible-band vegetation response. This is not a near-infrared index.
    leaf = 2*g/(r+b+2)
    red = (r-b)/(r+g+b+1)
    luma = .28*r+.57*g+.15*b
    mean = uniform_filter(luma,5)
    rough = np.sqrt(np.maximum(0, uniform_filter(luma**2,5)-mean**2))
    slope = np.hypot(*np.gradient(grade,step))
    category = np.zeros_like(grade,dtype='u1')
    low = grade<740
    field = (zone==9) | cultivated
    settlement = (zone>=1)&(zone<=4) | (zone==10) | (zone==11) | (zone==13)
    # Neutral, highly reflective patches can be roofs, roads, greenhouses or pits.
    sealed = (leaf<=1.073)&(red<.083)&~field
    category[sealed] = 12
    category[sealed & ((rough>27)|settlement)] = 13
    category[sealed & (luma>187)] = 14
    category[~sealed & (luma>169)] = 11
    category[~sealed & (red>.126)] = 10
    category[~sealed & (luma>=135)&(luma<=169)] = 9
    category[~sealed & (luma<135)&(leaf<1.097)] = 8
    category[field & (luma>155)] = 8
    category[field & (red>.163)] = 9
    # The June observation falls within the wheat-to-maize changeover.
    # These are appearance groups rather than crop identifications.
    category[~sealed & (leaf>=1.041)&(leaf<1.115)&(luma<156)] = 7
    category[(leaf>=1.115)&(luma<171)] = 6
    category[(leaf>=1.178)&(luma<139)] = 5
    category[(leaf>=1.231)&(luma<110)] = 4
    category[(leaf>=1.264)&(luma<96)&~field] = 3
    category[(leaf>=1.333)&(luma<85)&~field] = 2
    category[(leaf>=1.448)&(luma<75)&~field] = 1
    category[(zone==8)&(leaf>1.11)] = 4
    woods = (zone==7)|(~low & (slope>.17))
    category[woods & (leaf>1.29)&(luma<96)] = 2
    category[woods & (leaf>1.43)&(luma<70)] = 1
    category[woods & (leaf<=1.29)&(luma<119)] = 3
    category[~low & (slope>.51)&(leaf<1.18)&(luma>=100)] = 15
    category[(luma<22)|(zone==14)] = 0
    return category


def packed(values):
    a = values.ravel()
    return (a[::2]+(a[1::2]<<4)).tobytes()


def landcover(folder, ground, horizon, land):
    raw = np.asarray(Image.open(folder/'src/xian/horizon-ortho.jpg'))
    if raw.shape != (5187,7680,3):
        raise ValueError('Unexpected geographic coverage')
    plots = fields(folder)
    samples = observe(raw, WEST,NORTH,SIZE,STEP)
    tiles = classify(samples,ground[:-1,:-1],parcels(plots,STEP),land[1::2,1::2])
    # Beyond the movement area only the backdrop uses this coarse layer.
    distant = observe(raw,FAR_X,FAR_Z,FAR_SIZE,DISTANT)
    relief = np.repeat(np.repeat(horizon[:-1,:-1],2,axis=0),2,axis=1)
    zero = np.zeros_like(relief,dtype='u1')
    far = classify(distant,relief,zero!=0,zero,DISTANT)
    stats = dict(step=STEP, backdrop=DISTANT, classes=KINDS, plots=len(plots),
                 cells=np.bincount(tiles.ravel(),minlength=16).tolist())
    # Distinguish open loess, weathered stubble and shade within the
    # same class, without baking the actual June sun colours into winter.
    brightness = .28*samples[:,:,0]+.57*samples[:,:,1]+.15*samples[:,:,2]
    typical = np.array([93, 50, 62, 80, 72, 82, 93, 112, 123, 150, 182, 182, 147, 150, 213, 120])
    levels = np.clip(np.rint((brightness-typical[tiles])/15.), -2, 2)
    levels[tiles==0] = 0
    return stats, packed(tiles)+packed(far), (tiles, levels.astype('i1'))
