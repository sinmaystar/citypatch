"""Project the civil airfield runways, passenger buildings and aprons."""
from argparse import ArgumentParser
from hashlib import sha256
import json
from pathlib import Path
from math import hypot
import shapely as sh
from axes import HERE, project, vertices

# Threshold elevations in feet. OurAirports, runways.csv, ZLXY, rows
# 235201, 333739 and 603831, revision a842d5b3fb0ae15b061d5e20289322974134a499.
# No threshold elevations or coordinates are present for 05R at this revision.
LEVELS = {'05L/23R': (1574, 1578), '06L/24R': (1557, 1578), '06R/24L': (1556, 1541)}


def local(point):
    x, z = point
    return -20200 < x < -13500 and -23600 < z < -16800


def rounded(point):
    return [round(v*8)/8 for v in point]


def terminals(source, reference, gates):
    x, z = reference['start']
    dx, dz = reference['end'][0]-x, reference['end'][1]-z
    length = hypot(dx, dz)

    def along(pt):
        a, b = pt[0]-x, pt[1]-z
        return (a*dx+b*dz)/length, (b*dx-a*dz)/length

    def ring(poly):
        return [rounded(p) for p in sh.orient_polygons(poly).exterior.coords[:-1]]

    def rings(shape):
        return [ring(p) for p in sh.get_parts(shape) if p.area > 11]

    # Model the narrow skybridges separately. A straight extrusion would
    # block the approach roads under T3 and the service lane under T2.
    terminals = {}
    piers = []
    apron = []
    for row in source['taxiways']:
        if local(project(*row['p'][:2])):
            line = sh.LineString([along(p) for p in vertices(row['p'])])
            apron.append(line)
    halls = {3: [978, 1468, 1123, 1816], 5: [3648, 1315, 3945, 1832]}
    for row in source['terminals']:
        if row['n'] not in ('1号航站楼', '2号航站楼', '3号航站楼', '5号航站楼'):
            continue
        n = int(row['n'][0])
        outer = sh.Polygon([along(p) for p in vertices(row['outer'])])
        r = 8 if n == 5 else 5
        shape = sh.orient_polygons(outer.buffer(-r, join_style=2).buffer(r, join_style=2).simplify(1.75))
        piers.append(shape)
        main = halls.get(n)
        part = shape.difference(sh.box(*main)) if main else shape
        lower = part
        if n == 3:
            lower = lower.difference(sh.box(972, 1398, 1090, 1872))
            lower = lower.difference(sh.box(1078, 1221, 1210, 1420))
        if n == 2:
            lower = lower.difference(sh.box(1120, 1293, 1740, 1340))
        terminals[n] = dict(footprint=ring(outer), wings=rings(part),
                            lower=rings(lower), hall=main)
    # A gate label can sit on either side of its facade. Follow the
    # outward normal to estimate bridge axes and leave room for wings.
    land = sh.union_all(piers)
    taxi = sh.union_all(apron)
    edges = []
    for pier in piers:
        path = list(pier.exterior.coords)
        for a, b in zip(path, path[1:]):
            du, dv = b[0]-a[0], b[1]-a[1]
            d = hypot(du, dv)
            if d > 13:
                edges.append((sh.LineString([a, b]), dv/d, -du/d))
    stands = []
    parked = []
    for name, point in gates.items():
        gate = sh.Point(along(point))
        line, nu, nv = min(edges, key=lambda e: e[0].distance(gate))
        centre = line.interpolate(line.project(gate))
        if centre.distance(gate) > 81:
            continue
        stop = sh.Point(centre.x+nu*53, centre.y+nv*53)
        if land.distance(stop) < 21:
            continue
        clear = taxi.distance(stop) > 25 and all(stop.distance(p) > 47 for p in parked)
        if clear:
            parked.append(stop)
        stands.append([name, *rounded(centre.coords[0]), round(nu, 5), round(nv, 5), clear])
    return terminals, stands


def measure(folder):
    path = folder/'aeroway.json'
    inputs = json.loads((HERE/'inputs.json').read_text(encoding='utf8'))
    if sha256(path.read_bytes()).hexdigest() != inputs['vectors']['sha256'][path.name]:
        raise ValueError('Aeroway input changed')
    source = json.loads(path.read_text(encoding='utf8'))
    runways = {}
    for row in source['runways']:
        pts = vertices(row['p'])
        if not all(map(local, pts)):
            continue
        a, b = sorted((pts[0], pts[-1]))
        key = row['ref']
        level = LEVELS.get(key)
        runways[key] = dict(start=rounded(a), end=rounded(b), width=row['w'],
                            heights=[round(y*.3048, 2) for y in level] if level else None)
    if set(runways) != set(LEVELS) | {'05R/23L'}:
        raise ValueError('Unexpected runway labels')
    aprons = []
    for row in source['aprons']:
        points = vertices(row['outer'])
        if all(map(local, points)):
            aprons.append(list(map(rounded, points)))
    gates = {}
    for gate in source['gates']:
        pt = project(gate['x'], gate['z'])
        if local(pt) and gate['ref']:
            gates[gate['ref']] = rounded(pt)
    boundary, = (row['outer'] for row in source['aerodromes'] if row['iata'] == 'XIY')
    buildings, stands = terminals(source, runways['05L/23R'], gates)
    return dict(runways=runways, aprons=aprons, gates=gates, terminals=buildings, stands=stands,
                boundary=list(map(rounded, vertices(boundary))))


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('inputs', type=Path)
    model = measure(parser.parse_args().inputs)
    (HERE/'airside.json').write_text(json.dumps(model, sort_keys=True, separators=(',', ':'))+'\n')
