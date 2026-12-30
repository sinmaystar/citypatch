"""Read short railway underpasses and public level crossings on the eighth-metre grid."""
import argparse
import hashlib
import json
from pathlib import Path

import osmium
import shapely as sh

from axes import HERE
from footprints import coordinates


class Crossings(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.tracks = []
        self.tunnels = []
        self.gates = []

    def node(self, n):
        if n.tags.get('railway') != 'level_crossing' or n.tags.get('access') == 'private':
            return
        self.gates.append([n.id, *coordinates([n.location])[0], int('crossing:barrier' in n.tags)])

    def way(self, w):
        rail = w.tags.get('railway') in ('rail', 'light_rail', 'monorail', 'subway')
        tunnel = w.tags.get('tunnel') == 'yes'
        if not ((rail and not tunnel) or (tunnel and 'highway' in w.tags)):
            return
        try:
            way = coordinates(w.nodes)
        except (RuntimeError, osmium.InvalidLocationError):
            return
        if len(way) < 2:
            return
        line = sh.LineString(way)
        if rail:
            self.tracks.append(line)
        elif 3 < line.length < 190:
            self.tunnels.append((line, [w.id, *way[0], *way[-1]]))

    def write(self):
        tracks = sh.STRtree(self.tracks)
        records = [row for line, row in self.tunnels
                   if len(tracks.query(line, predicate='dwithin', distance=1.8))]
        for name, rows in [('underpasses', records), ('crossings', self.gates)]:
            out = HERE.parent / 'railway' / (name + '.json')
            out.parent.mkdir(exist_ok=True)
            body = ',\n'.join('  ' + json.dumps(row, separators=(',', ':')) for row in rows)
            out.write_text('[\n' + body + '\n]\n', encoding='utf8')
            print(name, len(rows))


if __name__ == '__main__':
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument('folder', type=Path)
    src = args.parse_args().folder
    manifest = json.loads((HERE / 'inputs.json').read_text())['districts']
    ((name, digest),) = manifest['sha256'].items()
    if hashlib.sha256((src / name).read_bytes()).hexdigest() != digest:
        raise ValueError('Unexpected regional extract')
    survey = Crossings()
    survey.apply_file(str(src / name), locations=True)
    survey.write()
