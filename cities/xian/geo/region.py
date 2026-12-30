"""Compile the Xi'an survey extension. See ../sources/README.md."""
import argparse
import gzip
import hashlib
import json
from pathlib import Path
import struct
from urllib.request import urlopen

import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, grey_opening, map_coordinates

from axes import (FAR_X, FAR_Z, FAR_SIZE, HERE, NORTH, PROJECTION, SIZE, WEST,
                  ZONES, features, vertices)
from routes import Book, core, routes
from links import supplement
from fabric import add_buildings, places
from hydrology import hydrology
from aerial import aerial
from biomes import landcover
from orchards import supplement as orchards
from canopy import city_cover
from fieldwork import fieldwork
from alluvium import alluvium


def sources(folder, fetch, layers=("elevations", "vectors", "districts", "habitats")):
    inputs = json.loads((HERE / "inputs.json").read_text(encoding="utf8"))
    for layer in layers:
        source = inputs[layer]
        for name, digest in source['sha256'].items():
            path = folder / name
            if fetch and not path.exists():
                path.parent.mkdir(parents=True, exist_ok=True)
                with urlopen(source["url"]+name, timeout=120) as response:
                    image = response.read()
                if hashlib.sha256(image).hexdigest() != digest:
                    raise ValueError("Unexpected source at "+name)
                path.write_bytes(image)
            if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
                raise ValueError("Source checksum changed: "+name)


def raster(folder):
    heights = np.empty((7201, 7201), dtype=np.int16)
    for i, lat in enumerate([34, 33]):
        for j, lon in enumerate([108, 109]):
            with Image.open(folder / f"N{lat}E{lon}.tif") as image:
                tile = np.asarray(image, dtype=np.int16)
            assert tile.shape == (3601, 3601) and tile.min() > 0
            row, col = i*3600, j*3600
            if i:
                assert np.array_equal(tile[0], heights[row, col:col+3601])
            if j:
                assert np.array_equal(tile[:, 0], heights[row:row+3601, col])
            heights[row:row+3601, col:col+3601] = tile
    return heights


def measure(heights, west, north, size, step):
    stops = np.arange(0, size+1, step)
    x = (PROJECTION["lon"]-108+(west+stops)/PROJECTION["east"])*3600
    z = (35-PROJECTION["lat"]+(north+stops)/PROJECTION["north"])*3600
    assert min(x[0], z[0]) > 0 and max(x[-1], z[-1]) < len(heights)-1
    rows, cols = np.broadcast_arrays(z[:, None], x)
    return map_coordinates(heights, [rows, cols], order=1, output=np.float32)


def relief(folder):
    heights = raster(folder)
    close = measure(heights, WEST, NORTH, SIZE, 32)
    distant = measure(heights, FAR_X, FAR_Z, FAR_SIZE, 256)
    # Leave the massif at its measured scale. Suppress roof returns and
    # isolated radar spikes on the alluvial plain, fading at the foothills.
    urban = grey_opening(close, size=5)
    low = gaussian_filter(urban, 2.32)
    high = gaussian_filter(close, .51)
    t = np.clip((low-535)/173, 0, 1)
    ground = low+(high-low)*(t*t*(3-2*t))
    return ground, gaussian_filter(distant, .52)


def polygon(draw, shape, kind, step, off=0):
    def pixels(path):
        return [(round((x-WEST)/step)-off, round((z-NORTH)/step)-off)
                for x, z in vertices(path)]
    if len(shape['outer']) >= 6:
        draw.polygon(pixels(shape['outer']), fill=kind)
        for hole in shape.get('holes', []):
            if len(hole) >= 6:
                draw.polygon(pixels(hole), fill=0)


def zones(folder):
    grid = Image.new('L', (SIZE//16,)*2)
    draw = ImageDraw.Draw(grid)
    areas = features(folder, 'landuse', 'polys')
    for shape in sorted(areas, key=lambda p: -p["a"]):
        if shape['k'] in ZONES:
            polygon(draw, shape, ZONES.index(shape['k']), 16)
    for shape in features(folder, 'aeroway', 'aerodromes'):
        if shape['iata'] == 'XIY':
            polygon(draw, shape, ZONES.index('airport'), 16)
    for shape in features(folder, 'water', 'polys'):
        polygon(draw, shape, ZONES.index('water'), 16)
    return np.asarray(grid)


def delta(field):
    z = np.rint(field*2).astype('<i2')
    z[:, 1:] = np.diff(z, axis=1)
    return z.tobytes()


def pack(meta, layers):
    meta["blocks"] = {name: len(data) for name, data in layers.items()}
    header = json.dumps(meta, ensure_ascii=False, separators=(',', ':')).encode()
    header += b' ' * (-len(header) % 4)
    raw = struct.pack('<4sI', b'XAN1', len(header)) + header + b''.join(layers.values())
    result = gzip.compress(raw, compresslevel=9, mtime=0)
    (HERE/'region.gz').write_bytes(result)
    facts = {**meta, 'bytes': len(result), 'sha256': hashlib.sha256(result).hexdigest()}
    (HERE/'region.json').write_text(json.dumps(facts, indent=2, ensure_ascii=False)+'\n', encoding='utf8')
    print(facts)


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('folder', type=Path)
    ap.add_argument('--fetch', action='store_true')
    args = ap.parse_args()
    sources(args.folder, args.fetch)
    ground, horizon = relief(args.folder)
    land = zones(args.folder)
    meta = dict(step=32, west=WEST, north=NORTH, size=SIZE, zoneStep=16, zones=ZONES,
                backdrop=dict(step=256, west=FAR_X, north=FAR_Z, size=FAR_SIZE),
                minM=round(float(ground.min()), 1), maxM=round(float(ground.max()), 1))
    layers = dict(grade=delta(ground), horizon=delta(horizon))
    book = Book()
    original = list(core())
    ways = [row for row in original if row[0]>=16]
    labels = routes(args.folder, ways, book)
    meta['districts'], layers['platforms'] = supplement(args.folder, ways, book, labels)
    layers['places'] = places(args.folder, book)
    add_buildings(args.folder, original, ways, land, book)
    layers['routes'] = book.encode()
    meta['survey'] = dict(book.stats)
    del original, ways, book
    meta['water'],layers['shore'] = hydrology(args.folder)
    ground = np.rint(ground*2)*.5
    horizon = np.rint(horizon*2)*.5
    meta['biomes'],layers['biomes'],cover = landcover(args.folder, ground, horizon, land)
    # Classify the terrain independently before adding small orchards.
    # Keep the same 16 m land-use layer for the player and the flight map.
    meta['orchards'], land = orchards(args.folder, land, cover[0])
    layers['zones'] = land.tobytes()
    meta['overview'],layers['overview'] = aerial(ground, land, layers['routes'], layers['shore'], cover)
    meta['cityCover'], layers['cityCover'] = city_cover(args.folder, layers['shore'])
    meta['fields'], layers['fields'] = fieldwork(args.folder, ground, land, cover[0], layers['overview'])
    meta['alluvium'], layers['alluvium'] = alluvium(args.folder, land, layers['shore'], layers['overview'])
    pack(meta, layers)


if __name__ == '__main__':
    main()
