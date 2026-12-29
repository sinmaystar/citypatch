"""Join categorical observations to their footprints on the Xi'an metre grid."""
import gzip
import json

import numpy as np
import pyarrow.parquet as pq
import shapely as sh
from scipy.spatial import cKDTree

from axes import PROJECTION
from routes import WORLD

USES = [None, 'Residential', 'Industrial', 'Commercial', 'Education',
        'Medical', 'Government', 'Public']
WALLS = ['brick', 'concrete', 'glass', 'metal', 'stone', 'stucco', 'tile', 'wood', 'other']


def centres(rings):
    return sh.get_coordinates(sh.centroid(rings))


def outlines(folder, layer):
    # Crop only whole valid shells. Make joins on the full-precision
    # coordinates, before the 12.5 cm movement and drawing grid.
    origin = np.array([PROJECTION['lon'], PROJECTION['lat']])
    scale = np.array([PROJECTION['east'], -PROJECTION['north']])
    result = []
    source = pq.ParquetFile(folder/f'xian-{layer}-2026.parquet')
    for batch in source.iter_batches(batch_size=32768, columns=['geometry', 'height', 'use']):
        raw = sh.from_wkb(batch['geometry'].to_numpy(zero_copy_only=False))
        shapes = sh.transform(raw, lambda pts: (pts-origin)*scale)
        mask = sh.contains(WORLD, shapes) & sh.is_valid(shapes)
        height = batch['height'].to_numpy(zero_copy_only=False)
        use = np.array([USES.index(name) for name in batch['use'].to_pylist()], np.uint32)
        result.append([shapes[mask], height[mask], use[mask]])
    return [np.concatenate(c) for c in zip(*result)]


def samples(folder, kind, candidates):
    data = json.loads(gzip.decompress((folder/f'xian-{kind}.json.gz').read_bytes()))
    a = np.array(data['rows'])
    if kind == 'facade-materials':
        if data['classes'] != WALLS:
            raise ValueError('Unknown materials')
        valid = (a[:, 1] < WALLS.index('other')) & (a[:, 4] >= 95)
    else:
        valid = (a[:, 4] >= 2) & (a[:, 5] >= 4)
    a = a[valid]
    origin = [108.94255-PROJECTION['lon'], PROJECTION['lat']-34.26105]
    pts = (a[:, 2:4]/[92007, 110940]+origin)*[PROJECTION['east'], PROJECTION['north']]
    d, which = candidates.query(pts, k=2)
    # Units of both source coordinates are decimetres. Reject ambiguous
    # centroids and any footprint that receives two observations.
    mask = (d[:, 0] < .24) & (d[:, 1] > .48)
    index, first, counts = np.unique(which[mask, 0], return_index=True, return_counts=True)
    codes = np.zeros(candidates.n, dtype=np.uint32)
    codes[index[counts == 1]] = a[mask, 1][first[counts == 1]] + 1
    return codes, data.get('palette')


def colours(folder, shells, meta):
    points = np.vstack([centres(rings) for rings in shells])
    tree = cKDTree(points)
    facade, _ = samples(folder, 'facade-materials', tree)
    roof, palette = samples(folder, 'roof-tones', tree)
    meta.update(palette=palette, walls=WALLS[:-1], uses=USES)
    codes = (facade << 16) | (roof << 20)
    return np.split(codes, np.cumsum([len(v) for v in shells])[:-1])


def profile(height, use, source):
    # Zero means absent in each field. Keep model heights distinct from
    # OSM heights, storeys, and the final simulation's obstacle height.
    h = np.where(np.isfinite(height) & (height > 0), np.round(height*10), 0)
    if np.max(h) > 2047:
        raise ValueError('Height outside profile range')
    return h.astype(np.uint32) | (use.astype(np.uint32) << 11) | (np.asarray(source, np.uint32) << 14)


def attributes(previous, raw, codes):
    area = sh.area(previous)
    valid = np.flatnonzero((area > 12) & (area < 180000) & sh.is_valid(previous))
    i, j = sh.STRtree(raw).query(previous[valid], predicate='intersects')
    i = valid[i]
    joint = sh.area(sh.intersection(previous[i], raw[j]))
    score = joint / (area[i]+sh.area(raw[j])-joint)
    # Above 60% intersection over union, two disjoint neighbouring
    # footprints cannot both be the match. Also reject stacked parts.
    match = score > .6
    i, j = i[match], j[match]
    single = (np.bincount(i)[i] == 1) & (np.bincount(j)[j] == 1)
    i, j = i[single], j[single]
    out = np.zeros(len(previous), dtype=np.uint32)
    out[i] = codes[j]
    return out
