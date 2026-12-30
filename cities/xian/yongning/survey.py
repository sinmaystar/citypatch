"""Fit a level pedestrian floor to the seven mapped walks at South Gate."""
import hashlib
import json
import math
from pathlib import Path
import sys

import osmium
from shapely import LineString, Polygon, box, union_all

HERE = Path(__file__).resolve().parent
CITY = HERE.parent
SPINE = 1411195178
WELLS = {'A1': 1411195155, 'D1': 1411195174, 'D2': 1411195176, 'A2': 1411195177}
BRANCHES = [1411195172, 1411195173]


def lines(folder):
    inputs = json.loads((CITY / 'geo/inputs.json').read_text())
    (filename, digest), = inputs['courtSurvey']['sha256'].items()
    source = folder / filename
    if hashlib.sha256(source.read_bytes()).hexdigest() != digest:
        raise ValueError('Expected the core extract in geo/inputs.json')
    grid = json.loads((CITY / 'sources/region.json').read_text())['projection']
    lon, lat = grid['lon'], grid['lat']
    ways = {}
    ids = {SPINE, *BRANCHES, *WELLS.values()}

    class Crossings(osmium.SimpleHandler):
        def way(self, way):
            if way.id not in ids:
                return
            pts = [(round((n.location.lon-lon)*grid['east'], 3),
                    round((lat-n.location.lat)*grid['north'], 3)) for n in way.nodes]
            ways[way.id] = pts[::-1] if way.tags.get('incline') == 'down' else pts

    Crossings().apply_file(str(source), locations=True)
    return ways


def elbow(stair, corner, next_pt):
    # Square off the opening at the foot of the stair. Extend its centre
    # until it meets the line of the diagonal gallery.
    x, z = stair['start']
    u, v = stair['end']
    a, b = corner
    c, d = next_pt
    return LineString([(x, z), (2*x-u, 2*z-v)]).intersection(
        LineString([(c, d), (2*a-c, 2*b-d)])).coords[0]


def fit(ways):
    spine = ways[SPINE]
    stairs = {}
    for ref, way in WELLS.items():
        (x, z), (u, v) = ways[way]
        # Keep the two long sides of each central opening parallel to the
        # granite paving. Both lower points move less than six centimetres.
        end = [round(u, 2), round(v, 2)]
        start = [end[0] if ref.endswith('1') else x, z]
        stairs[ref] = dict(id=ref, start=start, end=end, half=3.24 if ref.endswith('1') else 3.07)
    left = elbow(stairs['A2'], spine[1], spine[2])
    right = elbow(stairs['D2'], spine[-2], spine[-3])
    line = LineString([spine[0], left, *spine[2:-2], right, spine[-1]])
    hall = Polygon([(-101.8,1164.4), (-99.2,1161.345), (-34.3,1160.65), (-31.25,1164.3),
                    (-31.4,1169.3), (-35.05,1172.3), (-97.7,1172.96), (-102.4,1169.6)])
    station = Polygon([(-77,1170), (-75.3,1174), (-75.3,1191.1),
                       (-61.2,1191.1), (-61.2,1174), (-59.6,1170)])
    sections = [line.buffer(3.07, cap_style='flat', join_style='mitre'), hall, station]
    for ref, branch in zip(('A1','D1'), BRANCHES):
        x, z = stairs[ref]['start']
        w = stairs[ref]['half']
        joint, landing = ways[branch]
        assert joint in spine and math.dist((x,z), landing) < .06
        sections.append(box(x-w,z,x+w,joint[1]))
    outline = union_all(sections).simplify(.01).normalize()
    assert outline.is_valid and not outline.interiors
    boundary = [[round(x, 5), round(z, 5)] for x,z in list(outline.exterior.coords)[:-1]]
    return dict(boundary=boundary, stairs=list(stairs.values()), spine=spine,
                station=[[-68.25,1167.014],[-68.25,1191.1]])


if __name__ == '__main__':
    plan = fit(lines(Path(sys.argv[1])))
    result = json.dumps(plan, separators=(',', ':'))+'\n'
    (HERE / 'survey.json').write_text(result)
