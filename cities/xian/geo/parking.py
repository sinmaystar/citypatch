"""Fit surface bays to Xi’an OSM lot boundaries, spaces and access aisles."""
import argparse
import hashlib
import json
from math import atan2, cos, floor, hypot, pi, sin
from pathlib import Path

import numpy as np
import osmium
import shapely as sh
from shapely.affinity import rotate

from axes import HERE, NORTH, SIZE, WEST
from footprints import coordinates

PITCH, DEPTH, DRIVE = 2.64, 5.32, 6.04
CAMPUS = 1391557219  # Already painted in guodu/access.js


def source(folder):
    catalog = json.loads((HERE/'inputs.json').read_text())
    observed = {}
    for group in ('courtSurvey', 'districts'):
        ((file, digest),) = catalog[group]['sha256'].items()
        path = folder/file
        if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
            raise ValueError('Unexpected parking input: '+file)
        items = osmium.FileProcessor(path).with_locations().with_filter(
            osmium.filter.KeyFilter('amenity', 'service'))
        for obj in items:
            if not obj.is_way() or obj.id == CAMPUS:
                continue
            t = obj.tags
            if (t.get('amenity') not in ('parking', 'parking_space') and
                    t.get('service') != 'parking_aisle'):
                continue
            if (t.get('access') in ('private', 'no', 'permit') or
                    t.get('parking') not in (None, 'surface', 'street_side', 'lane') or
                    t.get('building') or t.get('covered') == 'yes' or
                    t.get('motorcar') == 'no' or t.get('bus') == 'designated' or
                    t.get('layer', '0') != '0' or t.get('location') == 'underground'):
                continue
            if all(n.location.valid() for n in obj.nodes):
                observed[obj.id] = (dict(t), coordinates(obj.nodes))
    return observed


def extract(observed):
    lots, marked, aisles = [], [], []
    bounds = sh.box(WEST, NORTH, WEST+SIZE, NORTH+SIZE)
    for osm, (tags, coords) in sorted(observed.items()):
        if len(coords) < 2:
            continue
        if tags.get('service') == 'parking_aisle':
            line = sh.LineString(coords)
            if bounds.intersects(line):
                aisles.append(line)
            continue
        if len(coords) < 4 or coords[0] != coords[-1]:
            continue
        lot = sh.Polygon(coords)
        if not bounds.covers(lot) or not lot.is_valid:
            continue
        raw = tags.get('capacity', '')
        cap = int(raw) if raw.isdigit() else 0
        if tags.get('amenity') == 'parking_space':
            marked.append((osm, lot, cap))
        else:
            lots.append((osm, lot, cap))
    return lots, marked, aisles


def orientation(lot):
    points = list(lot.minimum_rotated_rectangle.exterior.coords)
    edges = [(b[0]-a[0], b[1]-a[1]) for a, b in zip(points, points[1:])]
    x, z = max(edges, key=lambda e: hypot(*e))
    return atan2(z, x) % pi


def grid_angle(lot):
    # A single diagonal or an L-shaped hotel yard can rotate a minimum
    # bounding box away from all of its long frontages. Fold parallel
    # and perpendicular edges onto one axis, weighted by frontage length.
    dx, dz = np.diff(sh.get_coordinates(lot.exterior), axis=0).T
    magnitude = np.hypot(dx, dz)**3
    axis = np.dot(magnitude, np.exp(4j*np.arctan2(dz, dx)))
    return np.angle(axis)/4 if abs(axis) > .52*magnitude.sum() else orientation(lot)


def local(lot, angle):
    # Work in east / south axes. Cars at yaw 0 point north.
    return rotate(lot, -angle, (0, 0), use_radians=True)


def world(angle, u, v):
    return (cos(angle)*u-sin(angle)*v, sin(angle)*u+cos(angle)*v)


def stripe(angle, sign, start, v, n, *, w=PITCH, d=DEPTH):
    x, z = world(angle, start if sign == 1 else start+w*(n-1), v)
    a = angle if sign == 1 else angle-pi
    return [round(x, 3), round(z, 3), round(a, 6), int(n), round(w, 3), round(d, 3)]


def fit_rows(lot, angle, rows):
    # Reject slots that overhang a concave corner, even if their centres
    # are inside. Reserve a short clear approach at the head of each bay.
    if not rows:
        return []
    u, v, side = np.asarray(rows).T
    shapes = sh.box(u-PITCH*.5, v-DEPTH*.5-(side > 0)*2.36,
                    u+PITCH*.5, v+DEPTH*.5+(side < 0)*2.36)
    sh.prepare(lot)
    inside = sh.covers(lot, shapes)
    result = []
    i = 0
    while i < len(u):
        if not inside[i]:
            i += 1
            continue
        j = i+1
        while (j < len(u) and inside[j] and side[j] == side[i] and
               v[i] == v[j] and abs(u[j]-u[j-1]-PITCH) < .001):
            j += 1
        result.append(stripe(angle, side[i], u[i], v[i], j-i))
        i = j
    return result


def marked_bays(lot, count):
    a = orientation(lot)+pi/2
    left, top, right, bottom = local(lot, a).bounds
    w, d = right-left, bottom-top
    n = count or 1
    if 2.17 <= w/n <= 3.52 and 4.33 <= d <= 6.52 and lot.area/(w*d) > .986:
        return [stripe(a, 1, left+w/n*.5, (top+bottom)/2, n, w=w/n, d=d)]
    # Some parking_space ways trace an entire bank of vehicles. Honour
    # the delineated strip, but do not treat subdivisions as observed.
    a -= pi/2
    left, top, right, bottom = local(lot, a).bounds
    w, d = right-left, bottom-top
    if 4.75 <= d <= 6.4 and w >= 5.2 and lot.area/(w*d) > .986:
        n = floor(w/PITCH)
        return [stripe(a, 1, (left+right-PITCH*(n-1))/2, (top+bottom)/2, n,
                       d=min(DEPTH, d-.05))]
    return []


def along_aisle(lot, line):
    result = []
    points = list(line.simplify(.45).coords)
    for (x, z), (a, b) in zip(points, points[1:]):
        n = floor((hypot(a-x, b-z)-4.8)/PITCH)
        if n <= 0:
            continue
        angle = atan2(b-z, a-x)
        c, s = cos(angle), sin(angle)
        u = ((x+a)*c+(z+b)*s)*.5
        v = ((z+b)*c-(x+a)*s)*.5
        slots = [(u+PITCH*(i-(n-1)/2), v+sign*(DRIVE+DEPTH)*.5, sign)
                 for sign in (-1, 1) for i in range(n)]
        result += fit_rows(local(lot, angle), angle, slots)
    return result


def parking_grid(outline, angle):
    lot = local(outline, angle)
    left, top, right, bottom = lot.bounds
    n = floor((right-left-.54)/PITCH)
    if n < 1:
        return []
    # Every long row is interrupted by a cross aisle. Paired rows face
    # each other with 6.04 m for turning. A narrow site gets one bank.
    groups = 1+(n-1)//20
    count = (n-3*(groups-1))//groups
    pitch = PITCH*(count+3)
    u = [(left+right)*.5+pitch*(k-(groups-1)/2)+PITCH*(i-(count-1)/2)
         for k in range(groups) for i in range(count)]
    span = bottom-top-.34
    full = 2*DEPTH+DRIVE
    m = floor(span/full)
    last = span-m*full >= DEPTH+DRIVE
    if not m and not last:
        return []
    origin = (top+bottom-m*full-last*(DEPTH+DRIVE))*.5
    rows = []
    for j in range(m):
        v = origin+j*full
        rows.extend((x, v+DEPTH/2, -1) for x in u)
        rows.extend((x, v+full-DEPTH/2, 1) for x in u)
    if last:
        rows.extend((x, origin+m*full+DEPTH/2, -1) for x in u)
    return fit_rows(lot, angle, rows)


def plans(folder):
    observed = source(folder)
    lots, marked, aisles = extract(observed)
    streets = sh.STRtree(aisles)
    surveys = []
    for osm, lot, limit in marked:
        if rows := marked_bays(lot, limit):
            method = 0 if rows[0][3] == 1 else 3
            surveys.append([osm, method, limit, rows])
    for osm, lot, limit in lots:
        if lot.area < 29:
            continue
        ways = sorted(streets.query(lot, predicate='intersects'))
        rows = [r for i in ways for r in along_aisle(lot, aisles[i])]
        method = 1
        if not rows:
            method = 2
            angle = grid_angle(lot)
            candidates = (parking_grid(lot, angle+k*pi/2) for k in range(2))
            rows = max(candidates, key=lambda g: sum(q[3] for q in g))
        if rows:
            tags, coords = observed[osm]
            surface = {'asphalt': 1, 'concrete': 2, 'paving_stones': 3, '石砖': 3}
            border = [surface.get(tags.get('surface'), 0)]
            border += [round(p*8) for pair in coords[:-1] for p in pair]
            surveys.append([osm, method, limit, rows, border])
    return sorted(surveys, key=lambda g: ((0, 2, 3, 1)[g[1]], g[0]))


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('folder', type=Path)
    options = parser.parse_args()
    records = plans(options.folder)
    for i, key in enumerate(('marked', 'aisle', 'outline', 'strip')):
        rows = [s for s in records if s[1] == i]
        print(key, len(rows), sum(r[3] for s in rows for r in s[3]))
    (options.folder/'parking-candidates.json').write_text(json.dumps(records, separators=(',', ':')))
