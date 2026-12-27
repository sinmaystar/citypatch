"""Read a small area of the public Mapzen Terrarium dataset.

Supply --fetch explicitly to cache tiles. A normal game build never needs
the network, PBF, Python geospatial modules or these intermediate PNGs.
"""
from concurrent.futures import ThreadPoolExecutor
import hashlib
from io import BytesIO
from pathlib import Path
from math import floor
import time

import numpy as np
from PIL import Image


def terrain(config, cache, fetch=False):
    proj, grid = config["projection"], config["grid"]
    zoom = config["terrainZoom"]
    side = 2 ** zoom
    step = grid["step"]
    lon = proj["lon"] + (grid["x"] + step * np.arange(grid["width"])) / proj["east"]
    lat = proj["lat"] - (grid["z"] + step * np.arange(grid["height"])) / proj["north"]
    u = (lon + 180) * side / 360
    v = (1 - np.arcsinh(np.tan(np.deg2rad(lat))) / np.pi) * side / 2
    x0, x1 = floor(u.min() - .01), floor(u.max() + .01)
    y0, y1 = floor(v.min() - .01), floor(v.max() + .01)
    assert (x1 - x0 + 1) * (y1 - y0 + 1) <= 256
    names = [(x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)]
    source = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium"
    def read(pair):
        x, y = pair
        path = Path(cache, "terrain", str(zoom), str(x), str(y) + ".png")
        if not path.exists() and fetch:
            import requests
            path.parent.mkdir(exist_ok=True, parents=True)
            for attempt in range(4):
                try:
                    r = requests.get(f"{source}/{zoom}/{x}/{y}.png", timeout=35)
                    r.raise_for_status()
                    img = Image.open(BytesIO(r.content))
                    assert img.size == (256, 256)
                    img.verify()
                    path.write_bytes(r.content)
                    path.with_suffix(".txt").write_text(r.headers.get("X-Imagery-Sources", ""))
                    break
                except Exception:
                    if attempt == 3:
                        raise
                    time.sleep(3 + 2 * attempt)
        data = path.read_bytes()
        px = np.asarray(Image.open(BytesIO(data)).convert("RGB"), dtype=np.float32)
        return px[:, :, 0] * 256 + px[:, :, 1] + px[:, :, 2] / 256 - 32768, hashlib.sha256(data).hexdigest()
    with ThreadPoolExecutor(max_workers=5) as pool:
        tiles = dict(zip(names, pool.map(read, names)))
    stitched = np.block([[tiles[x, y][0] for x in range(x0, x1 + 1)] for y in range(y0, y1 + 1)])
    from scipy.ndimage import median_filter, minimum_filter, gaussian_filter
    # Some tiles have isolated extreme pixels, including in dense cities.
    # Reject impulse noise before resampling. Reduce the influence of trees
    # and roof returns on street grades without flattening entire ridges.
    clean = median_filter(stitched, size=3)
    stitched = np.where(abs(stitched - clean) > 36, clean, stitched)
    lower = gaussian_filter(minimum_filter(stitched, size=5), sigma=1.3)
    blend = np.clip((180 - lower) / 135, 0, 1)
    stitched = lower * blend + gaussian_filter(stitched, sigma=.82) * (1 - blend)
    u = (u - x0) * 256 - .5
    v = (v - y0) * 256 - .5
    a = np.arange(stitched.shape[1])
    rows = np.array([np.interp(u, a, row) for row in stitched], dtype=np.float32)
    j = v.astype(int)
    t = (v - j).astype(np.float32)[:, None]
    heights = rows[j] + (rows[j + 1] - rows[j]) * t
    return heights, {f"{zoom}/{x}/{y}": tiles[x,y][1] for x,y in names}
