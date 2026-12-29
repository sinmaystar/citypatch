"""Export Xi’an Metro centre lines and stopping positions in WGS84."""
import argparse
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent


def records(network, projection, name):
    def geographic(x, z):
        return [round(projection['lon']+x/projection['east'], 8),
                round(projection['lat']-z/projection['north'], 8)]

    def feature(kind, coordinates, **props):
        return dict(type='Feature', properties=props, geometry=dict(type=kind, coordinates=coordinates))

    for line in network['lines']:
        n, points = line['number'], line['points']
        if name in f'西安地铁{n}号线' or name in f'line {n}':
            yield feature('LineString', [geographic(*p) for p in points], line=n, name=f'西安地铁{n}号线')
        for station in line['stations']:
            if any(name in station[key].casefold() for key in ('code','name','traditional','english')):
                t = (station['d']-network['start'])/network['step']
                i = int(t)
                x, z = (a+(b-a)*(t-i) for a, b in zip(points[i],points[i+1]))
                yield feature('Point', geographic(x,z), line=n, **station)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--name',default='',help='match line, stop or station code')
    parser.add_argument('--out',type=Path,help='new GeoJSON file')
    args = parser.parse_args()
    network = json.loads((HERE/'alignments.json').read_text(encoding='utf8'))
    projection = json.loads((HERE.parent/'survey.json').read_text(encoding='utf8'))['projection']
    features = list(records(network, projection, args.name.casefold()))
    print(len(features), 'features')
    if args.out:
        with args.out.open('x',encoding='utf8') as stream:
            json.dump(dict(type='FeatureCollection', attribution=network['source'], features=features),
                      stream, ensure_ascii=False)


if __name__ == '__main__':
    main()
