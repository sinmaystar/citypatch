"""Overprint the flight atlas and identify paved cells around unclassified housing."""
import numpy as np
import shapely as sh
from scipy.ndimage import uniform_filter

from axes import NORTH, SIZE, WEST

STEP = 32
WIDTH = SIZE//STEP


def intersections(rings):
    # Keep fractional areas, including the many roofs smaller than one
    # 8 m sample. A footprint spanning cells contributes to each only once.
    a, b, c, d = np.floor((sh.bounds(rings)-[WEST, NORTH]*2)/STEP).astype(int).T
    columns, rows = c-a+1, d-b+1
    counts = columns*rows
    which = np.repeat(np.arange(len(rings)), counts)
    index = np.arange(len(which))-np.repeat(np.cumsum(counts)-counts, counts)
    x = a[which]+index%columns[which]
    z = b[which]+index//columns[which]
    areas = sh.area(rings)[which]
    split = np.flatnonzero(counts[which]>1)
    for start in range(0, len(split), 32768):
        part = split[start:start+32768]
        left, top = WEST+x[part]*STEP, NORTH+z[part]*STEP
        cells = sh.box(left, top, left+STEP, top+STEP)
        areas[part] = sh.area(sh.intersection(rings[which[part]], cells))
    valid = areas>0
    return which[valid], (z[valid]*WIDTH+x[valid]).astype(np.uint32), areas[valid]/(STEP**2)


def paint(meta, rings, codes, background):
    which, cells, share = intersections(rings)
    address, ids = np.unique(cells, return_inverse=True)
    area = np.bincount(ids, weights=share)
    # Do not change waterways or roads. The source atlas already blends
    # lamps, pavement and riverbanks at a finer scale than this layer.
    base = np.frombuffer(background, dtype='u1').reshape(-1, 4)[address].astype(float)
    roof = codes >> 20 & 31
    use = codes >> 11 & 7
    yard = np.array([147, 144, 137])
    tin = np.array([131, 148, 159])
    tones = np.where((use==2)[:, None], tin, yard).astype(float)
    sample = roof>0
    tones[sample] = .23*tones[sample]+.77*np.minimum(243, 14+1.12*np.array(meta['palette'])[roof[sample]-1])
    brightness = np.array([30, 41, 16, 86, 35, 66, 50, 51])
    style = np.column_stack([tones, brightness[use]])
    values = np.column_stack([np.bincount(ids, weights=share*channel[which])/area
                              for channel in style.T])
    # A small amount of pavement at residential entrances, not an all-grey
    # block. A solitary shed should not convert an orchard into a plaza.
    coverage = np.zeros((WIDTH, WIDTH), np.float32)
    coverage.flat[address] = np.minimum(area, 1.)
    around = uniform_filter(coverage, size=3).ravel()[address]
    paved = (area>=.23) | ((area>=.082) & (around>=.102))
    strength = np.minimum(.95, area+np.where(paved, .13, .027))
    strength *= np.clip(1.-np.maximum(base[:, 3]-36, 0)/144., 0., 1.)
    rgb = base[:, :3]+strength[:, None]*(values[:, :3]-base[:, :3])
    light = base[:, 3]+strength*np.maximum(values[:, 3]-base[:, 3], 0.)
    result = np.rint(np.column_stack([rgb, light])).astype('u1')
    keep = (area>=.014) & ((base!=result).any(axis=1) | paved)
    meta['mosaic'] = dict(step=STEP, cells=int(keep.sum()), paved=int(paved[keep].sum()),
                          areaSquareMetres=round(share.sum()*STEP**2))
    assert WIDTH**2 < 1 << 23
    index = address | (paved.astype('<u4') << 23)
    return index[keep].astype('<u4').tobytes()+result[keep].tobytes()
