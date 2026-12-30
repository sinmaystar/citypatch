"""Reject ambiguous building polygons before they can block player routes."""
import json
from itertools import chain
from subprocess import check_output

import numpy as np
import shapely as sh

from axes import HERE, NORTH, SIZE, WEST
from dividers import carriageways, on_divider
from profiles import centres
from routes import WORLD, core, vectors


def shapes(lines, polygon):
    index = np.repeat(np.arange(len(lines)), list(map(len, lines)))
    points = np.concatenate(lines)
    if polygon:
        return sh.polygons(sh.linearrings(points, indices=index))
    return sh.linestrings(points, indices=index)


def existing(layers):
    houses, streets, widths, divided = [], [], [], []
    fitted = json.loads((HERE/'lane_fit.json').read_text())
    flared = {i: (width, np.reshape(points[0][1:], (-1,2)))
              for i, width, *points in fitted if points and points[0][0] == -1}
    j = -1
    for kind, flags, width, path in chain(core(), vectors(layers['routes'])):
        if kind >= 16:
            j += 1
            if j in flared:
                width, path = flared[j]
        if kind < 16:
            houses.append(path)
        elif kind <= 22 and not flags & 2:
            if carriageways(kind, flags):
                divided.append((len(streets), width))
            streets.append(path)
            # Multi-track approaches and platform alignments move laterally
            # between survey points. Keep roof estimates off the running line.
            widths.append(max(3.85 if kind == 22 else 1.5, width*.5 + (.68 if kind <= 19 else .42)))
    lines = shapes(streets, False)
    keys, lanes = zip(*divided)
    return shapes(houses, True), lines, np.asarray(widths), (lines[list(keys)], np.asarray(lanes))


def reserved(rings):
    coords, ids = sh.get_coordinates(rings, return_index=True)
    anchors = np.column_stack((np.arange(len(rings)), centres(rings)))
    samples = np.vstack([anchors, np.column_stack((ids, coords))]).astype('<f4')
    city = json.loads(check_output(['node', HERE/'clearance.mjs'], input=samples.tobytes()))
    parts = shapes([np.asarray(v).reshape(-1, 2) for v in city['obstacles']], True)
    points = np.asarray(city['points'])
    return parts, sh.points(points[:, :2]), points[:, 2], city['exclude'], city['placements']


def shoreline(layers):
    patches = np.frombuffer(layers['shore'], dtype=[('address', '<u4'), ('distance', 'i1', 256),
                                                   ('bodies', '<u2', 16)])
    lookup = np.full((SIZE//64)**2, -1, dtype=np.int32)
    lookup[patches['address']] = np.arange(len(patches))

    def dry(samples):
        x, z = np.rint((samples-[WEST, NORTH])/4).astype(np.int32).T
        slot = lookup[(z//16)*(SIZE//64) + x//16]
        return (slot < 0) | (patches['distance'][slot, z%16*16 + x%16] > 8)
    return dry


def terrain(rings, layers):
    # Shore distance is in quarter-metres. Test vertices as well as
    # centres. This catches small piers crossing the bank of a canal.
    dry = shoreline(layers)
    origin = np.array([WEST, NORTH])
    coords = centres(rings)
    i, j = ((coords-origin)//16).astype(int).T
    zone = np.frombuffer(layers['zones'], np.uint8).reshape(SIZE//16, -1)
    allowed = ~np.isin(zone[j, i], [5, 6, 7, 11, 12, 13, 14]) & dry(coords)
    points, building = sh.get_coordinates(rings, return_index=True)
    allowed[building[~dry(points)]] = False
    # Avoid basements standing free on steep ground. Main and regional
    # surveys share the SRTM datum but local smoothing varies.
    i, j = np.rint((points-origin)/32).astype(np.int32).T
    alt = np.frombuffer(layers['grade'], '<i2').reshape(SIZE//32+1, -1).cumsum(axis=1)
    heights = alt[j, i]
    starts = np.flatnonzero(np.diff(building, prepend=-1))
    relief = np.maximum.reduceat(heights, starts)-np.minimum.reduceat(heights, starts)
    return allowed & (relief <= 12)


def quantise(raw):
    area = sh.area(raw)
    extent = np.ptp(sh.bounds(raw).reshape(-1, 2, 2), axis=1)
    # Do not fill in courtyards. A ring must fit the collision window
    # extending one tile in each direction, even with the player's radius.
    simple = ((area >= 18) & (area < 45000) & (extent.max(axis=1) < 244) &
              (sh.get_num_interior_rings(raw) == 0) & (sh.get_num_coordinates(raw) < 257) &
              sh.contains(WORLD.buffer(-48), raw))
    src = np.flatnonzero(simple)
    grid = sh.transform(raw[src], lambda a: np.rint(a*8)/8)
    grid = sh.remove_repeated_points(grid)
    valid = (sh.is_valid(grid) & (sh.area(grid) >= 18) &
             (sh.area(grid) > 1.8*extent[src].max(axis=1)))
    return src[valid], grid[valid]


def vacancies(raw, layers, base, meta):
    previous, roads, widths, divided = base
    src, rings = quantise(raw)
    take = terrain(rings, layers)
    stats = {'dry': int(take.sum())}
    fixtures, stops, radii, exclusion, placements = reserved(rings)
    take[exclusion] = False
    stats['open'] = int(take.sum())
    # Reject intersections on the *final* grid. Leave the original
    # outlines untouched, including any that will get dedicated meshes.
    existing = previous[sh.area(previous) < 1e6]
    wall = previous[sh.area(previous) >= 1e6]
    airport = json.loads((HERE/'airside.json').read_text())['boundary']
    for label, barriers, gaps in [
        ('footprints', existing, .85),
        ('roads', roads, widths),
        ('fortification', sh.boundary(wall), 18),
        ('airfield', [sh.Polygon(airport)], 25),
        ('structures', fixtures, 1.05),
        ('approaches', stops, radii)
    ]:
        candidates = np.flatnonzero(take)
        tree = sh.STRtree(rings[candidates])
        _, hit = tree.query(barriers, predicate='dwithin', distance=gaps)
        take[candidates[hit]] = False
        stats[label] = int(take.sum())
    candidates = np.flatnonzero(take)
    median = on_divider(rings[candidates], *divided)
    take[candidates[median]] = False
    stats['dividers'] = int(take.sum())
    src, rings = src[take], rings[take]

    # Preserve shared party walls but never double a surface. Prefer
    # the larger footprint when two inferred buildings overlap.
    i, j = sh.STRtree(rings).query(rings, predicate='intersects')
    mask = i < j
    a, b = i[mask], j[mask]
    hit = ~sh.touches(rings[a], rings[b])
    a, b = a[hit], b[hit]
    area = sh.area(rings)
    take = np.ones(len(rings), dtype=bool)
    take[np.where(area[a] >= area[b], b, a)] = False
    stats['surviving'] = int(take.sum())
    meta['screen'] = stats
    return src[take], rings[take], placements
