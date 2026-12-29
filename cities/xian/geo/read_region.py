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


if __name__ == '__main__':
    ap = ArgumentParser(description=__doc__)
    ap.add_argument('--at', type=float, nargs=2, metavar=('LONGITUDE', 'LATITUDE'))
    args = ap.parse_args()
    meta, data = read()
    print(json.dumps(meta, ensure_ascii=False))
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
