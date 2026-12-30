"""Build the indexed neighbourhood supplement. See ../sources/README.md."""
import argparse
import gzip
import hashlib
import json
from pathlib import Path
import struct

import numpy as np
import shapely as sh

from axes import HERE, NORTH, SIZE, WEST
from built import attach_tags, read_grid
from mosaic import paint
from profiles import attributes, colours, outlines, profile
from read_region import read
from region import sources
from registration import CELL, register
from vacancies import existing, vacancies


def describe(codes):
    return {
        'records': len(codes),
        'osmUse': int(np.count_nonzero(codes >> 25)),
        'inferredHeight': int(np.count_nonzero(codes & 2047)),
        'use': int(np.count_nonzero((codes >> 11) & 7)),
        'facade': int(np.count_nonzero((codes >> 16) & 15)),
        'roof': int(np.count_nonzero((codes >> 20) & 31))
    }


def occupancy(rings, cells, origin):
    # Each 64 m collision bin can intersect up to nine source tiles.
    # Store their relative positions in nine bits. An empty bin never
    # materialises a building and a crossing loads both banks of a seam.
    width = SIZE//64
    grid = np.zeros(width*width, dtype='<u2')
    extent = sh.bounds(rings).reshape(-1, 2, 2)
    low = np.floor((extent[:, 0]-origin-2.65)/64).astype(int)
    high = np.floor((extent[:, 1]-origin+2.65)/64).astype(int)
    for j in range(1+int((high[:, 1]-low[:, 1]).max())):
        for i in range(1+int((high[:, 0]-low[:, 0]).max())):
            use = (low[:, 0]+i <= high[:, 0]) & (low[:, 1]+j <= high[:, 1])
            x, z = low[use, 0]+i, low[use, 1]+j
            dx, dz = cells[use, 0]-x//4, cells[use, 1]-z//4
            if np.any(abs(dx) > 1) or np.any(abs(dz) > 1):
                raise ValueError('Unreachable building')
            shift = (dz+1)*3+dx+1
            np.bitwise_or.at(grid, z*width+x, (1 << shift).astype(np.uint16))
    return grid


def encode(meta, rings, addition, base, overview, placements, grid):
    # Sort on the movement tile containing the mean vertex, exactly
    # as Survey.readVectors does. Do not repeat the closing coordinate.
    _, points, (start, index) = sh.to_ragged_array(rings)
    count = np.diff(start)-1
    assert len(index)-1 == len(count) and 3 <= count.min() <= count.max() <= 255
    origin = np.array([WEST, NORTH])
    total = np.add.reduceat(points, start[:-1])-points[start[:-1]]
    centre = total/count[:, None]
    cells = np.floor((centre-origin)/CELL).astype(int)
    occupied = occupancy(rings, cells, origin)
    width = SIZE//CELL
    tile = cells[:, 0]+width*cells[:, 1]
    order = np.lexsort((centre[:, 0], centre[:, 1], tile))
    first = np.searchsorted(tile[order], np.arange(width**2+1))
    vertex = np.concatenate(([0], np.cumsum(count[order])))
    directory = np.stack((first, vertex[first]), axis=1).astype('<u4')
    offset = vertex[:-1]
    positions = np.repeat(start[order]-offset, count[order])+np.arange(vertex[-1])
    xy = (points[positions]*8).astype(np.int32)
    delta = np.diff(xy, axis=0, prepend=[[0, 0]])
    delta[offset] = xy[offset]-(cells[order]*CELL+origin)*8
    if abs(delta).max() >= 32768:
        raise ValueError('Footprint extends beyond local encoding')
    meta.update(tile=CELL, west=WEST, north=NORTH, width=width, vertices=int(vertex[-1]),
                original=describe(base), additional=describe(addition))
    mosaic = paint(meta, rings, addition, overview)
    shelters = json.dumps(placements, separators=(',', ':')).encode()
    kinds = np.bincount([entry[4] for entry in placements], minlength=3)
    meta['stations'] = dict(bytes=len(shelters), poles=int(kinds[0]),
                            boards=int(kinds[1]), covered=int(kinds[2]))
    header = json.dumps(meta, separators=(',', ':')).encode()
    header += b' ' * (-len(header) % 4)
    raw = b''.join([struct.pack('<4sI', b'XAI4', len(header)), header, directory.tobytes(),
                    occupied.tobytes(), mosaic,
                    base.astype('<u4').tobytes(), addition[order].astype('<u4').tobytes(),
                    delta.astype('<i2').tobytes(), count[order].astype('u1').tobytes(), shelters, grid])
    return gzip.compress(raw, compresslevel=9, mtime=0)


def save(folder, meta, rings, addition, base, overview, placements, grid):
    output = encode(meta, rings, addition, base, overview, placements, grid)
    facts = {**meta, 'bytes': len(output), 'sha256': hashlib.sha256(output).hexdigest()}
    (folder/'infill.gz').write_bytes(output)
    (folder/'infill.json').write_text(json.dumps(facts, indent=2)+'\n', encoding='utf8')
    print({**facts, 'osmHeights': len(facts['osmHeights'])})


def compile_city(folder):
    _, layers = read()
    base = existing(layers)
    previous = base[0]
    meta = {}
    survey, height, use = outlines(folder, 'survey')
    atlas, other_height, other_use = outlines(folder, 'atlas')
    current, a, b = colours(folder, [previous, survey, atlas], meta)
    register(previous, survey, use, meta)
    raw = np.concatenate([survey, atlas])
    codes = np.concatenate([profile(height, use, np.where(use > 0, 1, 2)) | a,
                            profile(other_height, other_use, 3) | b])
    matched = attributes(previous, raw, codes)
    # Direct observation of this polygon takes priority over any
    # observation transferred from an overlapping survey footprint.
    for mask in [np.uint32(15 << 16), np.uint32(31 << 20)]:
        matched = np.where(current & mask, (matched & ~mask) | (current & mask), matched)
    selected, rings, placements = vacancies(raw, layers, base, meta)
    attach_tags(folder, previous, layers['routes'], matched, meta)
    grid = read_grid(folder, meta)
    save(HERE, meta, rings, codes[selected], matched, layers['overview'], placements, grid)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    parser.add_argument('--fetch', action='store_true')
    args = parser.parse_args()
    sources(args.folder, args.fetch, ('buildings', 'districts', 'heights'))
    compile_city(args.folder)
