"""Build the pedestrian underpass at the Bell Tower from the core OSM survey."""
import gzip
import json
from math import hypot
from pathlib import Path
import struct
import sys

from shapely import LineString, Polygon, union_all
from shapely.ops import substring

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[2] / 'tools/survey'))
from read import HEAD, PAIR, POINT


def read_paths():
    data = gzip.decompress((HERE.parent / 'survey.bin.gz').read_bytes())
    grid = json.loads((HERE.parent / 'survey.json').read_text())['grid']
    k = 2*grid['width']*grid['height']
    n, np = struct.unpack_from('<II', data, k)
    k += 8
    paths = {}
    for _ in range(n):
        typ, flags, _, _, label, count, x, z = HEAD.unpack_from(data, k)
        k += HEAD.size
        end = k + PAIR.size*(count-1)
        if typ == 20 and flags & 18 and -190*8 <= x <= 110*8 and -180*8 <= z <= 114*8:
            pts = [(x/8, z/8)]
            while k < end:
                dx, dz = PAIR.unpack_from(data, k)
                k += PAIR.size
                x += dx
                z += dz
                pts.append((x/8, z/8))
            paths[pts[0], pts[-1]] = (flags, label, pts)
        k = end
    names, _ = json.loads(data[k+np*POINT.size:])

    def path(a, b, stairs=False):
        reverse = (a, b) not in paths
        flags, label, pts = paths[(b, a) if reverse else (a, b)]
        assert flags & (16 if stairs else 2)
        return list(reversed(pts)) if reverse else pts

    named = [pts for flags, label, pts in paths.values() if flags & 2 and names[label] == '钟楼地下通道']
    main, west = sorted(named, key=len, reverse=True)
    assert main[-1] == west[0] == (-59.875, -89.25)
    return main, west, path


def endpoints(a, b):
    x, z = a
    u, v = b
    d = hypot(u-x, v-z)
    return (u-x)/d, (v-z)/d, d


def bake():
    main, west, path = read_paths()
    # The public passage turns along three sides of the island. Nothing
    # crosses under the northwest square without a mapped way.
    north = main[-1]
    spur = path(north, (-60.5, -40.125))
    sw = path(main[2], (-136.75, 50.5))
    ne = path(main[-3], (-13.625, -76.75))
    assert main[7] == (18.5, -6.5)
    platforms = [
        ('213', 'C', path(north, (-59, -172.25))),
        ('620', 'J', path(main[7], (30.625, -6.5)) +
         path((30.625, -6.5), (95, -7.75))[1:])
    ]
    runs = []
    def add_run(line, width):
        shape = LineString(line)
        runs.append((shape, width))
    add_run(main[1:], 7.6)
    add_run(west[:-2], 5.8)
    add_run(spur, 7.1)
    add_run(sw, 5.5)
    add_run(ne, 5.5)
    gates = []
    for code, ref, points in platforms:
        run = substring(LineString(points), 0, 19)
        add_run(run.coords, 5.9)
        gates.append(dict(code=code, ref=ref, position=list(run.interpolate(11).coords[0]),
                          end=list(run.coords[-1])))

    stairs = []
    cuts = []
    landings = []
    def stair(key, a, b, width, landing=4.3, mapped=True):
        if mapped:
            path(a, b, True)
        u, v, d = endpoints(a, b)
        x, z = a
        half = width/2
        def at(t, s=0):
            return x + t*u - s*v, z + t*v + s*u
        # End the hall cleanly at the bottom tread, even on an oblique join.
        add_run([a, at(landing+.5)], width+.46)
        landings.append(Polygon([at(t,s) for t,s in (
            (-1.32,-half-.23), (1,-half-.23), (1,half+.23), (-1.32,half+.23))]))
        cuts.append(Polygon([at(t, s) for t, s in (
            (landing, -half-.26), (d, -half-.26), (d, half+.26), (landing, half+.26))]))
        stairs.append(dict(id=key, start=at(landing), end=b, half=half))

    stair('tower', spur[-1], (-60.625, -21.25), 4.94)
    stair('north', west[1], (-86.75, -105.875), 3.6)
    # The mapped tunnel changes to a level surface way here, without a
    # surveyed flight. Follow that alignment, allowing room for two runs.
    assert west[-1] == (-113, -92.625)
    stair('northwest', west[-3], (-122.375, -92.625), 3.52, landing=9.5, mapped=False)
    stair('northeast', ne[-1], (-28.25, -92.625), 3.98)
    stair('east', main[-4], (37.75, -28.5), 3.89)
    # Curved roofs on South Street span about 18 percent of the
    # distance between their axes. The hotel side stops before the rail.
    # Keep all three mapped centrelines when fitting the broader openings.
    stair('southeast', main[6], (40.375, 22.5), 8.12)
    stair('south', main[4], (-38.25, 99.75), 8.34)
    stair('hotel', main[3], (-84.625, 100.25), 7.53)
    stair('southwest', sw[-1], (-153.375, 35.125), 3.8)
    # The west arm has an open end in the survey and no separate stair.
    stair('west', main[1], main[0], 3.84, landing=12.7, mapped=False)
    hall = union_all([line.buffer(width/2, cap_style='flat', join_style='bevel')
                      for line, width in runs] + landings).difference(union_all(cuts)).simplify(.003)
    assert hall.geom_type == 'Polygon' and hall.is_valid and not hall.interiors
    track = [[list(p) for p in line.coords] for line, _ in runs]
    def fixed(obj):
        if isinstance(obj, (list, tuple)):
            return [fixed(p) for p in obj]
        if isinstance(obj, dict):
            return {k: fixed(v) for k, v in obj.items()}
        return round(obj, 4) if isinstance(obj, float) else obj
    output = dict(boundary=list(hall.exterior.coords[:-1]), tracks=track, stairs=stairs, gates=gates)
    (HERE / 'passage.json').write_text(json.dumps(fixed(output), separators=(',', ':'))+'\n')
    print('Hall area %.1f m², %d wall sections, %d flights' % (hall.area, len(output['boundary']), len(stairs)))


if __name__ == '__main__':
    bake()
