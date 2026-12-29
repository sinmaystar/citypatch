"""Connect supplementary OSM linework to the original, unmodified survey."""
from collections import Counter
import gzip
import json
from math import hypot
import re
import struct
import sys

import numpy as np
from scipy.spatial import cKDTree
from shapely import LineString, Point, box, get_parts
from shapely.ops import substring

from axes import HERE, NORTH, SIZE, SURVEY, WEST, features, project, vertices

sys.path.insert(0, str(HERE.parents[2]/'tools/survey'))
from vectors import record, sections

WORLD = box(WEST, NORTH, WEST+SIZE, NORTH+SIZE)
CORE = box(-20480, -16384, 20480, 16384)
OUTER = WORLD.difference(CORE)
CODES = [16, 16, 17, 17, 17, 18, 19, 18, 18, 18, 18, 18, 20, 20]


def label(name):
    return re.sub(r'[\x00-\x1f<>]', '', name or '')[:110].strip()


def core():
    raw = gzip.decompress((HERE.parent/'survey.bin.gz').read_bytes())
    k = 2*SURVEY['grid']['width']*SURVEY['grid']['height']
    return vectors(raw, k)


def vectors(raw, k=0):
    n = struct.unpack_from('<I', raw, k)[0]
    k += 8
    for _ in range(n):
        typ, flags, w, _, _, count, x, z = struct.unpack_from('<BBHHHHii', raw, k)
        k += 18
        path = np.empty((count, 2), dtype=np.int32)
        path[0] = x, z
        path[1:] = np.frombuffer(raw, dtype='<i2', count=count*2-2, offset=k).reshape(-1,2)
        k += 4*(count-1)
        yield typ, flags, w/10, path.cumsum(axis=0)*.125


def margin(x, z):
    return min(20480-abs(x), 16384-abs(z))


def extend(part, full, tree, nodes, typ, stats):
    x, z = part[0]
    if abs(margin(x, z)) > .01:
        return part
    # The core omits whole sections which straddle its boundary. Find the
    # last coincident node on the source line, up to one section inland.
    stats['crossings'] += 1
    start = full.project(Point(x, z))
    direction = 1 if full.project(Point(part[1])) > start else -1
    lo = max(0, min(full.length, start-direction*510))
    interior = substring(full, start, lo)
    match = None
    best = float('inf')
    for i in tree.query_ball_point([x, z], 510):
        code, a, b, vx, vz = nodes[i]
        if code != typ and (code >= 20 or typ >= 20 or abs(typ-code)>1):
            continue
        # Limit any hand-off to an observed, collinear vertex. Never add
        # a straight chord through a bend or to a parallel carriageway.
        pt = Point(a, b)
        gap = interior.distance(pt)
        if gap > 2.65:
            continue
        distance = interior.project(pt) if lo != start else 0
        point = interior.interpolate(max(0, distance-9)) if distance>5 else Point(part[1])
        length = hypot(point.x-a, point.y-b)
        cosine = abs((point.x-a)*vx+(point.y-b)*vz)/max(length, .01)
        if cosine < .56 and gap > .22:
            continue
        score = distance+gap*19+(code!=typ)*24+17*(1-cosine)
        if score < best:
            best = score
            match = (a, b), distance
    if match is None:
        stats['open'] += 1
        return part
    pt, distance = match
    stats['joined'] += 1
    path = list(substring(interior, distance, 0).coords) if distance else []
    if distance < 1.5:
        part = part[1:]
    return [pt, *path[1:-1], *part]


def seam_index(ways):
    nodes = []
    for typ, _, _, p in ways:
        if typ < 16 or (abs(p[0,0]) < 19200 and abs(p[0,1]) < 15100):
            continue
        for i, (x,z) in enumerate(p):
            if margin(x,z) > 515:
                continue
            a, b = p[i-1 if i else 1]
            length = max(.01, hypot(a-x, b-z))
            nodes.append((typ, x, z, (a-x)/length, (b-z)/length))
    return cKDTree([v[1:3] for v in nodes]), nodes


def paths(folder):
    for key in ['roads', 'rail']:
        for f in features(folder, key, 'features'):
            typ = 22 if key == 'rail' else CODES[f['c']]
            flags = int(bool(f['b'])) + 2*int(bool(f['t']) or f['y']<0) + 4*int(bool(f['o']))
            lanes = max(1, f['l'])
            width = (max(4.1, min(26, 3.2*lanes+1.1)) if typ <= 18 else
                     3.5 if typ == 22 else min(10, max(1.3, f['w'])))
            yield typ, flags, width, min(25,max(0,f['y'])), f['n'], f['p']
    for f in features(folder, 'parks', 'paths'):
        flags = int(bool(f['b'])) + 8*(f['k']=='cycleway') + 16*(f['k']=='steps')
        yield 20, flags, f['w'], flags&1, '', f['p']
    # Only the civil airport northwest of Xi’an.
    for key in ['runways', 'taxiways']:
        for f in features(folder, 'aeroway', key):
            x, z = project(*f['p'][:2])
            if -23500 < x < -12700 and -26200 < z < -17200:
                yield 21, 0, f['w'], 0, f['ref'], f['p']


def routes(folder, ways, book):
    tree, nodes = seam_index(ways)
    seen = set()
    labels = {}
    for typ, flags, width, layer, name, path in paths(folder):
        points = vertices(path)
        if all(margin(x,z)>=0 for x,z in points):
            continue
        full = LineString(points)
        for shape in get_parts(full.intersection(OUTER)):
            if shape.geom_type != 'LineString' or shape.length < .25:
                continue
            part = list(shape.coords)
            part = extend(part, full, tree, nodes, typ, book.stats)
            part = extend(part[::-1], full, tree, nodes, typ, book.stats)[::-1]
            line = [(round(x*8), round(z*8)) for x,z in part]
            if len(line) < 2:
                continue
            for span in sections(line):
                key = typ, tuple(map(tuple, span))
                if key in seen or (typ, key[1][::-1]) in seen:
                    continue
                seen.add(key)
                labels[len(ways)] = (layer, name)
                ways.append((typ, flags, width, np.asarray(span)*.125))
    return labels


class Book:
    def __init__(self):
        self.names = {'':0}
        self.dest = {}
        self.rows = []
        self.points = []
        self.stats = Counter()

    def add(self, typ, flags, height, base, name, pts):
        name = label(name)
        index = self.names.setdefault(name, len(self.names))
        self.rows.append(record(typ, flags, height, base, index, pts))
        self.stats['buildings' if typ<16 else 'ways'] += 1
        self.stats['type'+str(typ)] += 1
        if name and typ<16:
            self.dest.setdefault(name, [round(sum(p)/len(pts)/8) for p in zip(*pts)])

    def encode(self):
        self.stats.update(names=len(self.names)-1, destinations=len(self.dest))
        data = b''.join(entry for _,entry in sorted(self.rows, key=lambda item:item[0]))
        table = json.dumps([list(self.names),self.dest], ensure_ascii=False, separators=(',', ':'))
        points = b''.join(struct.pack('<Bii', *row) for row in self.points)
        return struct.pack('<II',len(self.rows),len(self.points))+data+points+table.encode()
