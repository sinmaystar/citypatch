"""Supplement footprints and named places with licensed geographic facts."""
import json
import struct

import numpy as np
import shapely as sh

from axes import NORTH, WEST, features, project, projected
from dividers import carriageways, on_divider
from routes import WORLD, label


def footprints(folder):
    # Read only the positions, ring offsets and names. No inferred heights,
    # styling, ground elevations or materials from the input are used.
    raw = (folder/'buildings.bin').read_bytes()
    tag, version, n, points = struct.unpack_from('<4sIII', raw)
    if tag != b'XBLD' or version != 2:
        raise ValueError('Expected XBLD v2')
    origins = np.frombuffer(raw, '<f4', 2*n, 16).reshape(2,n).T
    starts = np.frombuffer(raw, '<u4', n, 16+n*8)
    counts = np.frombuffer(raw, '<u2', n, 16+n*12)
    assert counts.min() >= 3 and counts.sum() == points
    assert starts[0] == 0 and np.array_equal(starts[1:], starts[:-1]+counts[:-1])
    local = np.frombuffer(raw, '<i2', offset=(16+n*21+3)//4*4).reshape(points,2)
    index = np.repeat(np.arange(n), counts)
    coords = projected(origins[index]+local*.1)
    return sh.polygons(sh.linearrings(np.rint(coords*8)/8, indices=index))


def keep_clear(rings, tree, previous, streets):
    # Reject overlaps even near a survey edge. When buildings touch, keep
    # shared party walls. Don't force a route through a new building.
    clear = np.ones(len(rings), dtype=bool)
    i,j = tree.query(rings, predicate='intersects')
    clear[i[~sh.touches(rings[i], previous[j])]] = False
    candidate = clear.nonzero()[0]
    index = sh.STRtree(rings[candidate])
    paths, widths = streets
    _, blocked = index.query(paths, predicate='dwithin', distance=widths)
    clear[candidate[blocked]] = False
    return clear


def add_buildings(folder, original, ways, land, book):
    raw = footprints(folder)
    areas = sh.area(raw)
    inner = sh.within(raw, WORLD)
    take = (areas>=10) & (areas<=180000) & inner & sh.is_valid(raw)
    idx = np.flatnonzero(take)
    rings = raw[idx]
    original = [p for t,_,_,p in original if t<16]
    # City walls encircle playable districts and occupy only their edges.
    previous = sh.polygons(sh.linearrings(np.concatenate(original),
                            indices=np.repeat(np.arange(len(original)),list(map(len,original)))))
    previous = previous[(sh.area(previous)<1000000) & sh.is_valid(previous)]
    paths, widths, divided = zip(*[(p, w, carriageways(t, f)) for t,f,w,p in ways
                                   if 16<=t<=21 and not (f&2)])
    widths = np.asarray(widths)
    divided = np.asarray(divided)
    lines = sh.linestrings(np.concatenate(paths),
                           indices=np.repeat(np.arange(len(paths)),list(map(len,paths))))
    allowed = keep_clear(rings, sh.STRtree(previous), previous, (lines,np.maximum(.62,widths*.42)))
    candidates = np.flatnonzero(allowed)
    mask = on_divider(rings[candidates], lines[divided], widths[divided])
    allowed[candidates[mask]] = False
    book.stats['dividers'] = int(mask.sum())
    idx = idx[allowed]
    rings = raw[idx]
    # Resolve remaining overlapping parts deterministically, in favour of
    # the larger shell. No double surfaces or inaccessible inner prisms.
    i,j = sh.STRtree(rings).query(rings, predicate='intersects')
    select = i<j
    a,b = i[select],j[select]
    hit = ~sh.touches(rings[a],rings[b])
    a,b = a[hit],b[hit]
    keep = np.ones(len(rings),dtype=bool)
    keep[np.where(areas[idx[a]]>=areas[idx[b]],b,a)] = False
    idx = idx[keep]
    centres = sh.get_coordinates(sh.centroid(raw[idx]))
    names = json.loads((folder/'buildings_names.json').read_text(encoding='utf8'))
    vertices, source = sh.get_coordinates(raw[idx], return_index=True)
    pos = np.searchsorted(source,np.arange(len(idx)+1))
    points = np.rint(vertices*8).astype('<i4').tolist()
    for i, (x,z) in enumerate(centres):
        k = idx[i]
        ring = points[pos[i]:pos[i+1]-1]
        zone = land[int((z-NORTH)//16),int((x-WEST)//16)]
        if zone == 14:
            continue
        typ = 4 if zone==3 else 3 if zone==2 else 2 if areas[k]>360 else 1
        key = abs(ring[0][0]*229+ring[0][1]*181)%1267/1267
        height = (0,4.1+5.4*key,10+26*key,12+25*key,7+9*key)[typ]
        book.add(typ, 0, min(height,4.8) if areas[k]<42 else height, 0, names.get(str(k)), ring)
    book.stats['estimated'] = book.stats['buildings']


def places(folder, book):
    rows = []
    for f in features(folder,'pois','pois'):
        x,z = project(f['x'],f['z'])
        if not (WORLD.bounds[0]+48<x<WORLD.bounds[2]-48 and WORLD.bounds[1]+48<z<WORLD.bounds[3]-48):
            continue
        name = label(f['n'])
        if not name:
            continue
        pt = [round(x*8)/8,round(z*8)/8]
        book.dest.setdefault(name,pt)
        rows.append([*pt,f['k'],name])
    book.stats['pois'] = len(rows)
    return json.dumps(rows, ensure_ascii=False, separators=(',', ':')).encode()
