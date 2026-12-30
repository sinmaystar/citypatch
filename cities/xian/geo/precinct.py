"""OpenStreetMap paths, beds and enclosure of Da Ci'en and the South Square."""
import argparse
import json
from collections import defaultdict
from pathlib import Path

import osmium
import shapely as sh

from axes import HERE, PROJECTION
from footprints import coordinates, source

TEMPLE, SOUTH = 1416050971, 1416050964
PITCH = .125
X0, Z0 = 1408, 4416


def trace(line):
    return [round((value-offset)/PITCH) for pair in line.coords
            for value, offset in zip(pair, (X0, Z0))]


def pieces(area):
    if area.is_empty or not area.area:
        return
    if isinstance(area, sh.Polygon):
        if area.area > .12:
            yield area
        return
    for part in area.geoms:
        yield from pieces(part)


def plots(area):
    return [[trace(p.exterior)[:-2]] + [trace(h)[:-2] for h in p.interiors]
            for p in pieces(sh.normalize(area))]


class Grounds(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.zones = defaultdict(list)
        self.walls = []
        self.relief = None
        self.bounds = {}
        self.outlines = {}
        self.cover = sh.box(1422, 4445, 1609, 4886.5)

    def way(self, way):
        if not way.nodes or not way.nodes[0].location.valid():
            return
        p = PROJECTION
        x = (way.nodes[0].lon-p['lon'])*p['east']
        z = (p['lat']-way.nodes[0].lat)*p['north']
        if x < 1390 or z < 4420 or x > 1635 or z > 4915:
            return
        if len(way.nodes) < 2 or not all(node.location.valid() for node in way.nodes):
            return
        pts = coordinates(way.nodes)
        shape = sh.LineString(pts)
        if not self.cover.intersects(shape):
            return
        tags = way.tags
        if tags.get('barrier') == 'wall' and 1430 < shape.bounds[0] and shape.bounds[2] < 1597:
            if tags.get('artwork_type') == 'relief':
                assert self.relief is None
                self.relief = len(self.walls)
            self.walls.append(trace(shape))
            return
        if not way.is_closed() or (tags.get('area') != 'yes' and tags.get('highway')):
            road = tags.get('highway')
            if road not in ('footway', 'pedestrian', 'unclassified', 'service'):
                return
            if tags.get('layer') == '-1':
                return
            radius = {'service': 2.25, 'unclassified': 3.08}.get(road, 1.06)
            self.zones['walk'].append(shape.buffer(radius, quad_segs=3))
            return
        polygon = sh.set_precision(sh.Polygon(pts).buffer(0), PITCH)
        self.outlines[way.id] = polygon
        if way.id in (TEMPLE, SOUTH):
            self.bounds[way.id] = polygon
            return
        if tags.get('building'):
            return
        self.classify(tags, polygon)

    def relation(self, rec):
        if rec.tags.get('type') != 'multipolygon':
            return
        outer = [m.ref for m in rec.members if m.role == 'outer']
        if len(outer) != 1 or outer[0] not in self.outlines:
            return
        # An exterior can clip the limits while its islands lie outside.
        voids = [self.outlines[m.ref] for m in rec.members
                 if m.role == 'inner' and m.ref in self.outlines]
        shape = self.outlines[outer[0]].difference(sh.union_all(voids), grid_size=PITCH)
        self.classify(rec.tags, shape)

    def classify(self, tags, polygon):
        land = tags.get('landuse')
        natural = tags.get('natural')
        if natural == 'water':
            kind = 'pond'
        elif tags.get('bridge') == 'yes':
            kind = 'bridge'
        elif tags.get('barrier') == 'hedge':
            kind = 'hedge'
        elif land in ('forest', 'grass', 'flowerbed', 'basin'):
            kind = land
        elif natural in ('scrub', 'shingle'):
            kind = natural
        elif tags.get('leisure') == 'garden':
            kind = 'garden'
        elif tags.get('highway') == 'pedestrian':
            kind = 'sand' if tags.get('surface') == 'unpaved' else 'parvis'
        else:
            return
        self.zones[kind].append(polygon)

    def collect(self):
        # The mapped link between the gate and the public square, with
        # one metre of overlap inside each outline at the narrow ends.
        link = sh.box(1431.25, 4759.625, 1599.25, 4784)
        perimeter = sh.union_all([*self.bounds.values(), link], grid_size=PITCH)
        ground = {}
        remaining = perimeter
        # Planters puncture public areas. A path line cuts a woodland
        # polygon but never erases a walled garden's entire interior.
        for name in ('bridge', 'pond', 'hedge', 'basin', 'flowerbed', 'shingle', 'scrub', 'sand',
                     'walk', 'grass', 'forest', 'garden', 'parvis'):
            survey = sh.union_all(self.zones[name], grid_size=PITCH)
            cover = remaining.intersection(survey, grid_size=PITCH)
            ground[name] = plots(cover)
            remaining = remaining.difference(survey, grid_size=PITCH)
        ground['court'] = plots(remaining)
        assert len(ground['bridge']) == 3
        assert len(self.zones['pond']) == 1
        assert len(self.walls) == 8 and self.relief is not None
        assert len(self.bounds) == 2
        return dict(origin=[X0, Z0], pitch=PITCH, walls=self.walls, relief=self.relief,
                    bounds=plots(perimeter), ground=ground)


def main():
    cli = argparse.ArgumentParser()
    cli.add_argument('folder', type=Path)
    cli.add_argument('--check', action='store_true')
    args = cli.parse_args()
    plan = Grounds()
    plan.apply_file(source(args.folder), locations=True)
    survey = plan.collect()
    content = json.dumps(survey, separators=(',', ':'))+'\n'
    dest = HERE/'precinct.json'
    if args.check:
        if dest.read_text() != content:
            raise ValueError('Rebuild the Ci’en enclosure and paths')
    else:
        dest.write_text(content)
    print(len(content), {k: len(v) for k, v in survey['ground'].items()})


if __name__ == '__main__':
    main()
