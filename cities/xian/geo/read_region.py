"""Read a CityPatch regional archive with the Python standard library."""
from argparse import ArgumentParser
from pathlib import Path
import gzip
import hashlib
import json
import struct

HERE = Path(__file__).resolve().parent


def read():
    zipped = (HERE/"region.gz").read_bytes()
    expected = json.loads((HERE/"region.json").read_text(encoding="utf8"))
    if hashlib.sha256(zipped).hexdigest() != expected["sha256"]:
        raise ValueError("Regional survey checksum mismatch")
    data = memoryview(gzip.decompress(zipped))
    tag, n = struct.unpack_from("<4sI", data)
    if tag != b"XAN1":
        raise ValueError("Unknown regional survey")
    k = 8+n
    header = json.loads(data[8:k].tobytes())
    blocks = {}
    for name, length in header["blocks"].items():
        blocks[name] = data[k:k+length]
        k += length
    if k != len(data):
        raise ValueError("Regional survey length mismatch")
    return header, blocks


def altitude(meta, raw, x, z):
    # Signed little-endian half-metre increments, reset every scanline.
    col = round((x-meta['west'])/meta['step'])
    row = round((z-meta['north'])/meta['step'])
    size = meta['size']//meta['step']+1
    if not 0 <= min(row, col) <= max(row, col) < size:
        raise ValueError("Outside elevation grid")
    return sum(struct.unpack_from(f"<{col+1}h", raw, row*size*2))/2


def shore(meta, raw, x, z):
    w = meta['water']
    scale, n = w['step'], w['patch']
    u = round((x-meta['west'])/scale)
    v = round((z-meta['north'])/scale)
    columns = meta['size']//(n*scale)
    address = (v//n)*columns+u//n
    width = n//4
    stride = 4+n*n+2*width*width
    for k in range(0,len(raw),stride):
        if struct.unpack_from('<I',raw,k)[0]!=address:
            continue
        signed = struct.unpack_from('<b',raw,k+4+v%n*n+u%n)[0]/4
        cell = v%n//4*width+u%n//4
        code = struct.unpack_from('<H',raw,k+4+n*n+2*cell)[0]
        return signed, ('river or channel' if code==1 else 'moat' if code==2
                        else w['lakes'][code-3] if code>=3 else None)
    return None, None


def vectors(raw, name):
    # Same record and point stream as the original survey, without its rasters.
    import sys
    sys.path.insert(0, str(HERE.parent if (HERE.parent/'read.py').is_file()
                           else HERE.parents[2]/'tools/survey'))
    import read as base
    base.projection = json.loads((HERE.parent/'survey.json').read_text())['projection']
    n, points = struct.unpack_from('<II', raw)
    k = 8
    for _ in range(n):
        count = base.HEAD.unpack_from(raw,k)[5]
        k += base.HEAD.size+(count-1)*base.PAIR.size
    names, _ = json.loads(raw[k+points*base.POINT.size:].tobytes())
    yield from base.records(raw,n,8,names,name.casefold())


if __name__ == '__main__':
    ap = ArgumentParser(description=__doc__)
    ap.add_argument('--at', type=float, nargs=2, metavar=('LONGITUDE', 'LATITUDE'))
    ap.add_argument('--out', type=Path, help='Export supplemental footprints and routes to new GeoJSON file')
    ap.add_argument('--name', default='', help='Match part of the name for GeoJSON export')
    ap.add_argument('--places', type=Path, help='Export [x metres,z metres,category,name] records to new JSON file')
    ap.add_argument('--platforms', type=Path, help='Export the observed bus platforms in WGS84')
    args = ap.parse_args()
    meta, data = read()
    print(json.dumps(meta, ensure_ascii=False))
    if args.out:
        with args.out.open('x', encoding='utf8') as out:
            out.write('{"type":"FeatureCollection","attribution":"© OpenStreetMap contributors, ODbL 1.0. See README.md","features":[')
            for i, row in enumerate(vectors(data['routes'], args.name)):
                if i:
                    out.write(',')
                json.dump(row, out, ensure_ascii=False)
            out.write(']}')
    if args.places:
        with args.places.open('xb') as out:
            out.write(data['places'])
    if args.platforms:
        projection = json.loads((HERE.parent/'survey.json').read_text())['projection']
        observed = json.loads(data['platforms'].tobytes())
        with args.platforms.open('x', encoding='utf8') as out:
            items = []
            for i, (a,b,name,code,routes) in enumerate(observed):
                lon = projection['lon'] + a/8/projection['east']
                lat = projection['lat'] - b/8/projection['north']
                properties = dict(index=i, name=name, shelter={0:None,1:True,-1:False}[code],
                                  lines=routes.split())
                if args.name.casefold() in name.casefold():
                    items.append(dict(type='Feature', properties=properties,
                                      geometry=dict(type='Point', coordinates=[lon,lat])))
            json.dump(dict(type='FeatureCollection', features=items,
                           attribution='© OpenStreetMap contributors, ODbL 1.0. See README.md'),
                      out, ensure_ascii=False)
    if args.at:
        projection = json.loads((HERE.parent/'survey.json').read_text())['projection']
        lon, lat = args.at
        x = (lon-projection['lon'])*projection['east']
        z = (projection['lat']-lat)*projection['north']
        h = altitude(meta, data['grade'], x, z)
        step = meta['zoneStep']
        i = int((x-meta['west'])//step)
        j = int((z-meta['north'])//step)
        if not 0 <= min(i, j) <= max(i, j) < meta['size']//step:
            raise ValueError("Outside land use grid")
        pos = i+j*(meta['size']//step)
        print('Nearest regional elevation (m)', h, 'land use', meta['zones'][data['zones'][pos]])
        if 'biomes' in meta:
            grid = meta['biomes']
            cell = grid['step']
            index = int((x-meta['west'])//cell) + int((z-meta['north'])//cell)*(meta['size']//cell)
            code = (data['biomes'][index//2] >> (4*(index % 2))) & 15
            print('Inferred surface cover', grid['classes'][code])
        if 'cityCover' in meta:
            grid = meta['cityCover']
            i = int((x-grid['west'])//grid['step'])
            j = int((z-grid['north'])//grid['step'])
            if 0 <= i < grid['width'] and 0 <= j < grid['height']:
                index = i+j*grid['width']
                code = (data['cityCover'][index//2] >> (4*(index % 2))) & 15
                print('Estimated urban cover', grid['classes'][code])
        if 'fields' in meta:
            grid = meta['fields']
            step = grid['step']
            i = int((x-meta['west'])//step)
            j = int((z-meta['north'])//step)
            index = 2*(i+j*(meta['size']//step))
            code, weight = data['fields'][index:index+2]
            if weight:
                print('Estimated crop response', round(weight/255, 3),
                      'row axis (degrees clockwise from north)', 180*code/grid['bins'])
        d, body = shore(meta, data['shore'], x, z)
        if d is not None:
            print('Shore distance, negative inside (m, clipped at 31.75)',d,'near',body)
