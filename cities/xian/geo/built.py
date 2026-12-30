"""Match current OSM building tags and attach a separate 2018 block-height grid."""
import struct
from itertools import chain

import numpy as np
import osmium
import shapely as sh
from scipy.spatial import cKDTree

from axes import PROJECTION
from links import FILE, location, numeric
from routes import core, vectors

# Index in the upper bits of the primary profile. Keep source uses
# distinct from classifications supplied by the satellite models.
USES = ('', 'residential', 'apartments', 'dormitory', 'university', 'school',
        'industrial', 'warehouse', 'commercial', 'retail', 'hotel',
        'house', 'detached', 'terrace', 'hospital', 'office')


class Tags(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.shapes = []
        self.tags = []

    def way(self, way):
        tags = way.tags
        if 'building' not in tags or 'building:part' in tags or not way.is_closed():
            return
        kind = tags['building']
        use = USES.index(kind) if kind in USES else 0
        height = numeric(tags.get('height'))
        floors = numeric(tags.get('building:levels'))
        if (not use and not height and not floors) or len(way.nodes) < 4:
            return
        if any(not v.location.valid() for v in way.nodes):
            return
        shape = sh.Polygon([location(v) for v in way.nodes])
        if not shape.is_valid or shape.area < 3:
            return
        self.shapes.append(shape)
        self.tags.append((way.id, use, height, floors))


def attach_tags(folder, previous, routes, base, meta):
    handler = Tags()
    handler.apply_file(str(folder / FILE), locations=True)
    shapes = np.asarray(handler.shapes)
    # Do not transfer a tag between parts of a larger building, even
    # when their centres coincide. Require one near-identical whole ring.
    valid = np.flatnonzero(sh.is_valid(previous) & (sh.area(previous) >= 3))
    a = sh.get_coordinates(sh.centroid(previous[valid]))
    b = sh.get_coordinates(sh.centroid(shapes))
    hits = cKDTree(a).sparse_distance_matrix(cKDTree(b), 1., output_type='coo_matrix')
    i, j = valid[hits.row], hits.col
    common = sh.area(sh.intersection(previous[i], shapes[j]))
    exact = common >= .92 * (sh.area(previous[i]) + sh.area(shapes[j]) - common)
    i, j = i[exact], j[exact]
    single = (np.bincount(i)[i] == 1) & (np.bincount(j)[j] == 1)
    unsplit = [(typ, flags) for typ, flags, _, _ in chain(core(), vectors(routes)) if typ < 16]
    heights = []
    for index, source in sorted(zip(i[single], j[single])):
        typ, flags = unsplit[index]
        if typ == 5 or flags & 2:
            continue
        way, use, height, levels = handler.tags[source]
        base[index] |= np.uint32(use << 25)
        if flags & 4:
            continue
        if height and 2.4 <= height < 300:
            heights.append([int(index), way, round(height, 1), 0])
        elif not height and levels and levels.is_integer() and 1 <= levels <= 70:
            heights.append([int(index), way, 0, int(levels)])
    meta.update(osmUses=USES, osmHeights=heights)


def read_grid(folder, meta):
    # The distributor calls this file cnbh-grid. Its data notice
    # identifies the 100 m GHS-BUILT-H 2018 net mean height product.
    source = (folder/'src/xian/cnbh-grid.bin').read_bytes()
    width, height = struct.unpack_from('<HH', source)
    cells = source[4:]
    if (width, height) != (225, 215) or len(cells) != width * height:
        raise ValueError('Incompatible height field')
    p = PROJECTION
    def east(x):
        return (108.94255 + x/92007 - p['lon']) * p['east']
    def south(z):
        return (p['lat'] - 34.26105 + z/110940) * p['north']
    meta['blockHeight'] = dict(width=width, height=height, west=east(-11000),
                               north=south(-11500), dx=100*p['east']/92007,
                               dz=100*p['north']/110940, year=2018)
    return cells
