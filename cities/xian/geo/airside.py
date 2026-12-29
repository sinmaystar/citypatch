"""Project the civil airfield threshold pairs, aprons and passenger gates."""
from argparse import ArgumentParser
from hashlib import sha256
import json
from pathlib import Path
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
    return dict(runways=runways, aprons=aprons, gates=gates,
                boundary=list(map(rounded, vertices(boundary))))


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('inputs', type=Path)
    model = measure(parser.parse_args().inputs)
    (HERE/'airside.json').write_text(json.dumps(model, sort_keys=True, separators=(',', ':'))+'\n')
