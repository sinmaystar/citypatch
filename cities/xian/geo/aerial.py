"""A small ground-colour and night light atlas for the flight horizon."""
from itertools import chain
import gzip

from PIL import Image, ImageDraw
import numpy as np

from axes import HERE, WEST, NORTH, SIZE, SURVEY
from routes import core, vectors


def aerial(ground, land, routes, shore, cover):
    # Codes 0–14 follow the database zones. 15–20 are the overprint of
    # roofs, service routes, avenues, motorways, taxiways and railways.
    palette = [
        (125, 124, 94, 0), (137, 135, 127, 13), (154, 152, 142, 31),
        (147, 142, 127, 10), (109, 121, 92, 12), (83, 109, 67, 2),
        (114, 138, 71, 1), (59, 85, 60, 0), (92, 116, 62, 0),
        (156, 150, 94, 0), (165, 152, 125, 2), (167, 157, 144, 32),
        (79, 103, 63, 0), (142, 143, 122, 9), (61, 87, 85, 0),
        (167, 162, 153, 48), (96, 95, 90, 36), (87, 85, 82, 162),
        (102, 101, 99, 226), (128, 128, 124, 201), (97, 89, 83, 9),
    ]
    # Colour by observed land-cover class. Shelter belts, grain stubble,
    # orchards and loess terraces have quite different aerial signatures.
    role = len(palette)
    palette += [
        (124, 125, 103, 0), (46, 69, 56, 0), (57, 80, 58, 0), (71, 94, 67, 0),
        (84, 101, 68, 0), (95, 109, 65, 0), (112, 123, 79, 0), (128, 127, 85, 0),
        (147, 137, 106, 0), (158, 136, 106, 0), (164, 139, 106, 0), (170, 153, 133, 0),
        (112, 111, 105, 1), (139, 137, 132, 8), (167, 166, 162, 5), (113, 106, 97, 0),
    ]
    step, fine = 32, 8
    small = SIZE//step
    view = np.repeat(np.repeat(land, 2, axis=0), 2, axis=1)
    mountains = np.repeat(np.repeat(ground[:-1, :-1]>740, 4, axis=0), 4, axis=1)
    view[mountains & (view==0)] = 7
    grid = SURVEY['grid']
    w,h = grid['width'],grid['height']
    block = gzip.decompress((HERE.parent/'survey.bin.gz').read_bytes())
    mask = np.frombuffer(block, dtype='u1', count=w*h, offset=w*h).reshape(h,w)
    i,j = (grid['x']-WEST)//fine,(grid['z']-NORTH)//fine
    rect = view[j:j+h,i:i+w]
    fallback = np.array([0, 5, 1, 7, 10, 14, 13], dtype='u1')
    np.copyto(rect, fallback[mask], where=rect==0)
    for i in range(4):
        for j in range(4):
            lot = view[i::4,j::4]
            plant = ((lot==5)|(lot==6)|(lot==7)|(lot==8)|(lot==9)|(lot==12))
            apply = ((lot==0)|(plant & ((cover<11)|(cover==15))))
            apply |= (lot<=4) & (cover<=3)
            np.copyto(lot, cover+role, where=apply & (cover!=0))
    # The sparse shoreline has priority over the original broad classes.
    cells = np.frombuffer(shore, dtype=[('address','<u4'),('distance','i1',(16,16)),('ids','<u2',16)])
    cols = SIZE//64
    a,b = cells['address']%cols,cells['address']//cols
    for z in range(8):
        for x in range(8):
            wet = cells['distance'][:,z*2+1,x*2+1]<0
            view[8*b[wet]+z,8*a[wet]+x] = 14
    image = Image.fromarray(view)
    draw = ImageDraw.Draw(image)
    for typ, flags, width, points in chain(core(), vectors(routes)):
        if typ>=16 and (flags&2 or typ==20):
            continue
        xy = [((x-WEST)/fine,(z-NORTH)/fine) for x,z in points]
        if typ<16:
            # The v1 rampart is a closed outer ring. Filling it would
            # replace all the alleys and roofs inside the old city.
            if typ==2 and len(xy)==521 and np.ptp(points[:,0])>4200:
                draw.line(xy+[xy[0]], fill=15, width=2)
            else:
                draw.polygon(xy, fill=15)
            continue
        colour = 18 if typ==16 else 17 if typ==17 else 19 if typ==21 else 20 if typ==22 else 16
        draw.line(xy, fill=colour, width=max(1,round(width/fine)))
    result = np.empty((small,small,4),dtype='u1')
    for n, tones in enumerate(zip(*palette)):
        result[:,:,n] = np.asarray(image.point(list(tones)+[0]*(256-len(tones)))
                                   .resize((small,small),Image.Resampling.BOX))
    return dict(step=step, encoding="sRGB+emission"), result.tobytes()
