"""Extract the numeric 2025 VIIRS layer for the Xi’an sky. No map artwork.

Input: output/中国夜间灯光变化地图.html at
https://github.com/MZqk/nightlights-china/tree/5fbdd497e2b6b6afb1445ede92bbe118ab831ecb
The annual VJ146A4 composite is distributed via lightpollutionmap.info.
See ../sources/README.md for granularity, units and limitations.
"""
import argparse
import base64
import hashlib
import io
import json
from math import ceil, floor
from pathlib import Path

from PIL import Image

from axes import FAR_SIZE, FAR_X, FAR_Z, HERE, PROJECTION

SHA = "bc27004f576deb3c824fd163360d902d6d8aff6fe97ba83d9627ee9019ed3e24"


def decode(raw):
    if not raw.startswith(b'\x89PNG'):
        # Parse as data only. No execution of the distributor's page.
        body = raw.split(b'const P = ', 1)[1]
        payload = json.JSONDecoder().raw_decode(body.decode('utf-8'))[0]
        if payload['bbox'] != [73, 3, 136, 54]:
            raise ValueError("Wrong geographic extent")
        raw = base64.b64decode(payload['img']['2025'], validate=True)
    if hashlib.sha256(raw).hexdigest() != SHA:
        raise ValueError("Unexpected 2025 radiance layer")
    return Image.open(io.BytesIO(raw))


def extract(image):
    if image.mode != 'RGB' or image.size != (1890, 1530):
        raise ValueError("Expected a 120 arc-second grid")
    p = PROJECTION
    dx, dz = p['east']/30, p['north']/30
    x0 = (73 - p['lon'])*p['east']
    z0 = (p['lat'] - 54)*p['north']
    # Retain two more cells around the entire mountain backdrop, so the
    # air path remains on the map at the edges of the traversable region.
    x = floor((FAR_X-x0)/dx)-2
    z = floor((FAR_Z-z0)/dz)-2
    right = ceil((FAR_X+FAR_SIZE-x0)/dx)+2
    bottom = ceil((FAR_Z+FAR_SIZE-z0)/dz)+2
    rows = []
    for j in range(z, bottom):
        row = []
        for i in range(x, right):
            high, low, _ = image.getpixel((i, j))
            if high != 0:
                raise ValueError("Regional radiance exceeds the 8-bit texture range")
            row.append(low)
        rows.append(row)
    fields = dict(west=round(x0+x*dx, 6), north=round(z0+z*dz, 6),
                  stepX=round(dx, 9), stepZ=round(dz, 9))
    lines = [json.dumps(r, separators=(',', ':')) for r in rows]
    return (json.dumps(fields, indent=2)[:-2]+',\n  "rows": [\n    '+
            ',\n    '.join(lines)+'\n  ]\n}\n').encode()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('input', type=Path, help='Pinned HTML or decoded 2025 PNG')
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    path = HERE/'radiance.json'
    with decode(args.input.read_bytes()) as source:
        layer = extract(source)
    if args.check:
        if path.read_bytes() != layer:
            raise ValueError("Regenerate radiance.json")
    else:
        path.write_bytes(layer)
    print('Regional radiance', hashlib.sha256(layer).hexdigest())
