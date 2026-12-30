"""Rebuild the Xi'an elevated station annex from the regional OSM extract."""
import argparse
import hashlib
import json
from pathlib import Path

import osmium

from axes import HERE
from footprints import coordinates

# Column order: station code, original building index where retained, missing
# footprint way, platform ways. Two-node platform records give a centreline.
STOPS = [
    (319, 12235, 0, 974869364, 974869363),
    (320, 10043, 0, 974869368, 974869369),
    (321, 6938, 0, 1586018587),
    (322, 3157, 0, 1212005445, 1212005446),
    (323, 1394, 0, 1212005443, 1212005444),
    (324, 795, 0, 1212005441, 1212005442),
    (325, 326, 0, 1212005439, 1212005440),
    (501, 0, 870325669, 1037296867),
    (502, 0, 976026515),
    (503, 0, 976026507),
    (504, 0, 976026499),
    (505, 0, 976026493),
    (506, 0, 976026492),
    (507, 0, 976026487),
    (533, 117032, 0, 1580946622, 1580946621),
    (1008, 0, 1229458402, 1318140002),
    (1009, 145556, 0, 1318140001),
    (1010, 0, 1229458403, 1581731618, 1581731619),
    (1011, 142630, 0, 1318139999),
    (1012, 142037, 0, 1318139998, 1318139997),
    (1013, 0, 1229458404, 1318139995, 1318139996),
    (1014, 0, 1229458405, 1444292048),
    (1015, 0, 1229458406, 1444292041),
    (1016, 0, 1229458407, 1443727486),
    (1017, 0, 1229458408, 1443727460),
    (1403, 145336, 0, 1035284859, 1035284860),
    (1404, 145850, 0, 1035284862, 1035284861),
    (1405, 233, 0, 1035284866, 1035284865),
    (1406, 237, 0, 1035284868, 1035284867),
    (1407, 70, 0, 1035284870, 1035284871),
    (1408, 2, 0, 1035284876, 1035284875),
    (1409, 180, 0, 1035284878, 1035284877),
]
# The Gaoxin SkyShuttle stops here have surveyed points only.
POINTS = [12103749635, 12103749636, 12103749637]


def extract(path):
    needed = {w for code, i, *ways in STOPS for w in ways if w}
    nodes, footprints = {}, {}
    for obj in osmium.FileProcessor(path).with_locations():
        if obj.is_node() and obj.id in POINTS:
            nodes[obj.id] = [obj.tags['name']+'站', *coordinates([obj.location])[0]]
        elif obj.is_way() and obj.id in needed:
            p = coordinates(obj.nodes)
            if p[0] == p[-1]:
                p.pop()
            footprints[obj.id] = [a for pair in p for a in pair]
    metro = json.loads((HERE.parent/'metro/alignments.json').read_text())
    names = {int(s['code']): s['name']+'站' for l in metro['lines'] for s in l['stations']}
    rows = []
    for code, i, area, *piers in STOPS:
        rows.append([i or -code, code//100, names[code], footprints.get(area),
                     [footprints[p] for p in piers]])
    for j, ref in enumerate(POINTS):
        name, x, z = nodes[ref]
        rows.append([-2001-j, 0, name, [x, z], []])
    return rows


if __name__ == '__main__':
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument('folder', type=Path)
    src = args.parse_args().folder
    manifest = json.loads((HERE/'inputs.json').read_text())['districts']
    ((file, digest),) = manifest['sha256'].items()
    if hashlib.sha256((src/file).read_bytes()).hexdigest() != digest:
        raise ValueError('Unexpected regional extract')
    rows = extract(str(src/file))
    body = ',\n'.join('  '+json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in rows)
    (HERE.parent/'overhead/platforms.json').write_text('[\n'+body+'\n]\n', encoding='utf8')
