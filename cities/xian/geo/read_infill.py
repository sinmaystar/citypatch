"""Read Xi'an neighbourhood estimates and export a local window as GeoJSON."""
from argparse import ArgumentParser
from pathlib import Path
import gzip
import hashlib
import json
import math
import struct

HERE = Path(__file__).resolve().parent
MODELS = [None, "CBMF v2", "East Asian Buildings + CNBH-10m", "Functional atlas"]


def read():
    zipped = (HERE/'infill.gz').read_bytes()
    expected = json.loads((HERE/'infill.json').read_text(encoding='utf8'))
    if hashlib.sha256(zipped).hexdigest() != expected['sha256']:
        raise ValueError('Neighbourhood checksum mismatch')
    buf = memoryview(gzip.decompress(zipped))
    tag, length = struct.unpack_from('<4sI', buf)
    if tag != b'XAI4':
        raise ValueError('Unknown neighbourhood survey')
    k = 8+length
    meta = json.loads(buf[8:k].tobytes())
    width = meta['width']
    count = meta['additional']['records']
    base = meta['original']['records']
    cells = meta['mosaic']['cells']
    sizes = dict(tiles=8*(width*width+1), bins=2*(4*width)**2,
                 addresses=cells*4, rgba=cells*4, original=base*4,
                 additional=count*4, vertices=4*meta['vertices'], counts=count,
                 stations=meta['stations']['bytes'],
                 grid=meta['blockHeight']['width']*meta['blockHeight']['height'])
    blocks = {}
    for name, size in sizes.items():
        blocks[name] = buf[k:k+size]
        k += size
    if k != len(buf):
        raise ValueError('Unexpected neighbourhood length')
    return meta, blocks


def profile(meta, records, index):
    flags, = struct.unpack_from('<I', records, index*4)
    wall = (flags >> 16) & 15
    tone = (flags >> 20) & 31
    return dict(osmUse=meta['osmUses'][flags >> 25] or None,
                model=MODELS[(flags >> 14) & 3], estimate=(flags & 2047)/10 or None,
                use=meta['uses'][(flags >> 11) & 7],
                facade=meta['walls'][wall-1] if wall else None,
                roof=meta['palette'][tone-1] if tone else None)


def houses(meta, blocks, x, z, radius):
    proj = json.loads((HERE.parent/'survey.json').read_text(encoding='utf8'))['projection']
    size, n = meta['tile'], meta['width']
    def cells(a, start):
        return range(max(0, math.floor((a-start-radius)/size)-1),
                     min(n, math.floor((a-start+radius)/size)+2))
    for row in cells(z, meta['north']):
        for col in cells(x, meta['west']):
            address = row*n+col
            first, offset, last, end = struct.unpack_from('<4I', blocks['tiles'], 8*address)
            for i in range(first, last):
                a = meta['west']+col*size
                b = meta['north']+row*size
                pts = []
                for _ in range(blocks['counts'][i]):
                    dx, dz = struct.unpack_from('<hh', blocks['vertices'], 4*offset)
                    offset += 1
                    a += dx/8
                    b += dz/8
                    pts.append((a, b))
                xs, zs = zip(*pts)
                if min(xs)>x+radius or max(xs)<x-radius or min(zs)>z+radius or max(zs)<z-radius:
                    continue
                ring = [[proj['lon']+a/proj['east'], proj['lat']-b/proj['north']] for a, b in pts]
                ring.append(ring[0])
                yield dict(type='Feature', id=i, properties=profile(meta, blocks['additional'], i),
                           geometry=dict(type='Polygon', coordinates=[ring]))
            if offset != end:
                raise ValueError('Unexpected vertex count')


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--at', type=float, nargs=2, metavar=('EAST', 'SOUTH'))
    parser.add_argument('--radius', type=float, default=250)
    parser.add_argument('--out', type=Path)
    parser.add_argument('--original', type=int)
    args = parser.parse_args()
    meta, blocks = read()
    if args.original is not None:
        if not 0 <= args.original < meta['original']['records']:
            parser.error('Bad zero-based building index')
        props = profile(meta, blocks['original'], args.original)
        for index, way, height, levels in meta['osmHeights']:
            if index == args.original:
                props.update(osmWay=way, height_m=height or None, levels=levels or None)
        print(props)
    elif args.at:
        if args.radius < 0 or not args.out:
            parser.error('Supply --out and a non-negative radius')
        rows = list(houses(meta, blocks, *args.at, args.radius))
        args.out.write_text(json.dumps(dict(type='FeatureCollection', features=rows)), encoding='utf8')
        print('Exported', len(rows), 'additional outlines')
    else:
        print({label: meta[label] for label in ['original', 'additional', 'registration', 'screen',
                                                 'blockHeight']})
        print('Additional height tags', len(meta['osmHeights']))
