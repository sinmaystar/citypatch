"""Recover OSM courtyards that the v1 survey's single-ring records cannot store."""
import argparse
import hashlib
import json
from pathlib import Path

import osmium
import shapely as sh

from axes import HERE, PROJECTION
from routes import core


def source(folder):
    record = json.loads((HERE/'inputs.json').read_text())['courtSurvey']
    ((name, digest),) = record['sha256'].items()
    path = folder / name
    if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
        raise ValueError('Unexpected core extract')
    return str(path)


def coordinates(nodes):
    """Snap to the original eighth-metre lattice before matching any outline."""
    p = PROJECTION
    return [(round((pt.lon-p['lon'])*p['east']*8)/8,
             round((p['lat']-pt.lat)*p['north']*8)/8) for pt in nodes]


def key(points):
    # A relation may rotate or reverse its starting way. Preserve the edges,
    # including concavities, so a nearby part never acquires the same atrium.
    pts = [tuple(p) for p in points]
    if pts[0] == pts[-1]:
        pts.pop()
    return tuple(sorted((min(a,b), max(a,b)) for a,b in zip(pts, pts[1:]+pts[:1]) if a != b))


def relative(coords, anchor, scale):
    return [round((v-base)*scale) for pt in coords[:-1] for v,base in zip(pt, anchor)]


def courtyard_map(path):
    result = {}
    for item in osmium.FileProcessor(path).with_locations().with_areas():
        if not item.is_area() or not ('building' in item.tags or 'building:part' in item.tags):
            continue
        for exterior in item.outer_rings():
            holes = [coordinates(h) for h in item.inner_rings(exterior)]
            if holes:
                result[key(coordinates(exterior))] = item.orig_id(), holes
    return result


def compile_courts(folder):
    mapped = courtyard_map(source(folder))
    recovered = []
    buildings = (p for typ, _, _, p in core() if typ < 16)
    for index, points in enumerate(buildings):
        match = mapped.get(key(points))
        if not match:
            continue
        relation, rings = match
        origin = points[0]
        # Positive winding faces inwards under the east/south projection.
        # Reject slivers lost to rounding and wells outside the parent.
        outer = sh.Polygon(points)
        holes = []
        for ring in rings:
            poly = sh.Polygon(ring)
            if poly.is_valid and poly.area > .25 and outer.covers(poly):
                path = ring if poly.exterior.is_ccw else ring[::-1]
                holes.append(relative(path, origin, 8))
        if holes:
            recovered.append([index, relation, *holes])
    print(len(recovered), 'shells,', sum(len(item)-2 for item in recovered), 'open wells')
    save('courts', recovered)


def save(name, records):
    lines = [json.dumps(r, separators=(',', ':')) for r in records]
    (HERE/(name+'.json')).write_text('[\n'+',\n'.join(lines)+'\n]\n', encoding='utf8')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    compile_courts(parser.parse_args().folder)
