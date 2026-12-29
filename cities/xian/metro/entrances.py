"""Read additional street exits from the same pinned extract as regional roads."""
import hashlib
import json
from pathlib import Path
import sys

import osmium

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent/'geo'))
from axes import PROJECTION


def doors(folder):
    source = json.loads((HERE.parent/'geo'/'inputs.json').read_text())['districts']
    filename, digest = next(iter(source['sha256'].items()))
    path = folder/filename
    if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
        raise ValueError('Unexpected regional OSM extract')
    data = osmium.FileProcessor(path, osmium.osm.NODE)
    data.with_filter(osmium.filter.KeyFilter('railway'))
    for node in data:
        tags = node.tags
        if tags.get('railway') != 'subway_entrance' or tags.get('open') == 'no':
            continue
        if tags.get('access') in ('private','no') or tags.get('indoor') == 'yes':
            continue
        name = tags.get('name:zh') or tags.get('name')
        if not name:
            continue
        x = (node.lon-PROJECTION['lon'])*PROJECTION['east']
        z = (PROJECTION['lat']-node.lat)*PROJECTION['north']
        yield round(x, 3), round(z, 3), name


if __name__ == '__main__':
    print(json.dumps(list(doors(Path(sys.argv[1]))), ensure_ascii=False))
