"""Mineral bars and seasonal mixing in the five principal channels."""
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt, gaussian_filter1d, label, map_coordinates

from axes import WEST, NORTH, SIZE, features, vertices
from biomes import mosaic_cells

STEP = 16
SIDE = SIZE//STEP
COLUMNS = 36
TILE = 16
STREAMS = ('渭河', '泾河', '灞河', '沣河', '浐河')


def channels(folder):
    mask = Image.new('L', (SIDE, SIDE))
    draw = ImageDraw.Draw(mask)

    def path(points):
        return [((x-WEST)/STEP, (z-NORTH)/STEP) for x, z in vertices(points)]

    for part in features(folder, 'water', 'polys'):
        if part['k'] != 'river' or part['n'] not in STREAMS:
            continue
        draw.polygon(path(part['outer']), fill=1+STREAMS.index(part['n']))
        for hole in part['holes']:
            draw.polygon(path(hole), fill=0)
    names = np.asarray(mask)
    distance, nearest = distance_transform_edt(names == 0, return_indices=True)
    row, col = np.where(distance <= 10)
    river = names[nearest[0, row, col], nearest[1, row, col]]
    return row, col, river, distance[row, col]*STEP


def coverage(shore):
    cells = np.frombuffer(shore, dtype=[('key', '<u4'), ('dist', 'i1', (4, 4, 4, 4)),
                                       ('body', '<u2', (4, 4))])
    counts = (cells['dist'] < 0).sum(axis=(2, 4))
    counts[cells['body'] != 1] = 0
    water = np.zeros((SIDE, SIDE), dtype='u1')
    row, col = divmod(cells['key'], SIDE//4)
    for v in range(4):
        for u in range(4):
            water[row*4+v, col*4+u] = counts[:, v, u]
    return water


def tributary(row, col, river, wet):
    # The Jing joins the north bank from the west. Follow the bending
    # cross sections downstream until the colour difference has dispersed.
    x = WEST+(col+.5)*STEP
    z = NORTH+(row+.5)*STEP
    wei = river == 1
    joined = wei & (x >= 11366) & (x < 15360) & (z > -24200) & (z < -21500)
    sample = joined & (wet >= 8)
    north = np.full(SIDE, np.inf)
    south = np.full(SIDE, -np.inf)
    np.minimum.at(north, col[sample], z[sample])
    np.maximum.at(south, col[sample], z[sample])
    columns = np.flatnonzero(np.isfinite(north))

    def bank(edge):
        return np.interp(col[joined], columns, gaussian_filter1d(edge[columns], 1.6))

    upstream = np.where(river == 2, 1., 0.)
    d = x[joined]-11366
    left = bank(north)
    width = np.maximum(80, bank(south)-left+STEP)
    # At the fork an east-west sweep cuts through the upstream Wei too.
    # Follow the Jing's south lip (11382, -23130) to the first complete
    # downstream section at 11612 m before using both sides for width.
    first = 11612
    positions, indices = np.unique(x[joined], return_index=True)
    across = np.interp(first, positions, (left+.39*width)[indices])
    divide = np.where(x[joined] < first,
                      np.interp(x[joined], [11382, first], [-23130, across]), left+.39*width)
    reach = np.minimum(1, d/3550)
    fraction = np.clip((divide-z[joined])/(21+reach*215)+.5, 0, 1)
    f = fraction*fraction*(3-2*fraction)
    upstream[joined] = f+(.39-f)*reach**1.7
    downstream = wei & (x >= 15360)
    upstream[downstream] = .39
    return np.where(river <= 2, 64+191*upstream, 12)


def minerals(folder, row, col, river, distance, wet, zones, overview):
    with Image.open(folder/'src/xian/horizon-ortho.jpg') as source:
        x, z = mosaic_cells(*source.size, WEST, NORTH, SIZE, STEP)
        rgb = np.asarray(source)
    r, g, b = (map_coordinates(plane, (z[row], x[col]), order=1, output=np.float32)
               for plane in rgb.transpose(2, 0, 1))
    # Keep only coherent sandy returns touching a channel. Reject bright
    # roofs, leaf cover, worked fields and the weaker dry returns inland.
    surface = (r > b*1.084) & (g > r*.78) & (r > 164) & (g > 148) & (b > 95)
    strength = np.clip((.53*r+.47*g-155)/66, 0, 1)
    warm = np.clip((r-g+11)/18, 0, 1)
    light = np.frombuffer(overview, dtype='u1').reshape(SIDE//2, SIDE//2, 4)
    open_land = np.isin(zones[row, col], (0, 5, 6, 7, 14)) & (light[row//2, col//2, 3] < 21)
    surface &= (wet > 0) | ((strength > .52) & open_land & (river <= 2))
    mask = np.zeros((SIDE, SIDE), dtype=bool)
    mask[row, col] = surface
    components, count = label(mask)
    group = components[row, col]
    seeds = (wet > 0) | (distance <= STEP)
    shore = np.bincount(group[seeds], minlength=count+1) >= 2
    shore[0] = False
    size = np.bincount(group, minlength=count+1)
    sand = strength*shore[group]*(size[group] >= 5)*(.61+.39*warm)
    # These are classes of visible sediment, not physical concentrations.
    silt = np.clip((r-g+18)*.026+(g-114)*.0055, 0, 1)
    return sand, silt


def atlas(row, col, values):
    # One shared texture. A sparse address table precedes the padded tiles.
    stride = TILE+2
    width = COLUMNS*stride
    n = SIDE//TILE
    grid = np.zeros((SIDE+2, SIDE+2, 4), dtype='u1')
    grid[row+1, col+1] = values
    # Register the opposite slot even where only its gutter is nonzero.
    # Otherwise a sandbar ending on the last sample would step at the seam.
    ids = np.unique(np.concatenate([
        (np.clip(row+i, 0, SIDE-1)//TILE)*n + np.clip(col+j, 0, SIDE-1)//TILE
        for i in (-1, 1) for j in (-1, 1)
    ]))
    slots = np.arange(len(ids))
    assert len(ids) < 65535 and width >= n
    height = n+((len(ids)+COLUMNS-1)//COLUMNS)*stride
    data = np.zeros((height, width, 4), dtype='u1')
    data[ids//n, ids%n, 0] = (slots+1) % 256
    data[ids//n, ids%n, 1] = (slots+1) // 256
    for slot, k in enumerate(ids):
        z, x = divmod(k, n)
        v, u = divmod(slot, COLUMNS)
        a, b = n+v*stride, u*stride
        data[a:a+stride, b:b+stride] = grid[z*TILE:z*TILE+stride, x*TILE:x*TILE+stride]
    return dict(step=STEP, tile=TILE, count=len(ids), width=width, height=height), data.tobytes()


def alluvium(folder, zones, shore, overview):
    row, col, river, distance = channels(folder)
    wet = coverage(shore)[row, col]
    wet[distance > 32] = 0
    ratio = tributary(row, col, river, wet)
    sand, silt = minerals(folder, row, col, river, distance, wet, zones, overview)
    water = (wet > 0) | (distance < 24)
    active = water | (sand > 0)
    # Keep distance to the present channel on exposed sand. The gameplay
    # shoreline field saturates after 32 m, before most wide bars peak.
    profile = np.where((wet == 0) & (sand > 0), distance/160, water*silt)
    values = np.column_stack((wet*(255/16), sand*255, profile*255, water*ratio))
    return atlas(row[active], col[active], np.rint(values[active]).astype('u1'))
