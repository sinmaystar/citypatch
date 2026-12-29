"""Export Xi’an Metro centre lines and street entrances in WGS84."""
import argparse
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent


def records(network, projection, gates, name):
    def geographic(x, z):
        return [round(projection['lon']+x/projection['east'], 8),
                round(projection['lat']-z/projection['north'], 8)]

    def feature(shape, coordinates, **props):
        return dict(type='Feature', properties=props, geometry=dict(type=shape, coordinates=coordinates))

    for line in network['lines']:
        n, points = line['number'], line['points']
        start, step = network['start'], network['step']

        def position(d):
            t = (d-start)/step
            i = int(t)
            return geographic(*(a+(b-a)*(t-i) for a, b in zip(points[i], points[i+1])))

        whole = name in f'西安地铁{n}号线' or name in f'line {n}'
        if whole:
            end = line.get('loopEnd', line['stations'][-1]['d'])
            path = [geographic(*p) for i, p in enumerate(points) if 0 < start+step*i < end]
            final = position(0) if 'loopEnd' in line else position(end)
            yield feature('LineString', [position(0), *path, final], line=n, name=f'西安地铁{n}号线')
        for station in line['stations']:
            if whole or any(name in station[key].casefold() for key in ('code','name','traditional','english')):
                yield feature('Point', position(station['d']), kind='platform', line=n, **station)
                for gate in gates.get(station['code'], []):
                    yield feature('Point', geographic(gate['x'], gate['z']), kind='entrance', line=n, **gate)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--name',default='',help='match line, stop or station code')
    parser.add_argument('--out',type=Path,help='new GeoJSON file')
    args = parser.parse_args()
    network = json.loads((HERE/'alignments.json').read_text(encoding='utf8'))
    projection = json.loads((HERE.parent/'survey.json').read_text(encoding='utf8'))['projection']
    gates = {}
    for gate in json.loads((HERE/'gates.json').read_text(encoding='utf8')):
        gates.setdefault(gate['code'], []).append(gate)
    features = list(records(network, projection, gates, args.name.casefold()))
    print(len(features), 'features')
    if args.out:
        with args.out.open('x',encoding='utf8') as stream:
            json.dump(dict(type='FeatureCollection', attribution=network['source'], features=features),
                      stream, ensure_ascii=False)


if __name__ == '__main__':
    main()
