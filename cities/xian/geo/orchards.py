"""Restore small orchards to the Xi'an land-use grid and export planted ground.

© OpenStreetMap contributors, ODbL 1.0. The districts entry in inputs.json
pins the 19 December 2026 regional extract via Kyrie's AI Lab. The cover
classes come from the regional survey. See sources/README.md.

In a source checkout region.py calls supplement after classification.
The data ZIP also supports CSV export with the Python standard library.
"""
from math import ceil


def spans(points, width):
    """Intersect the closed way with cell centres in row and column units."""
    left = min(x for x, _ in points)
    right = max(x for x, _ in points)
    if right < 0 or left >= width:
        return
    top = max(0, ceil(min(z for _, z in points)))
    bottom = min(width, ceil(max(z for _, z in points)))
    for row in range(top, bottom):
        # Count a crossing once at a shared vertex. Horizontal edges do
        # not cross a scan line. The right and bottom limits are open.
        cuts = sorted(a+(x-a)*(row-b)/(z-b)
                      for (a, b), (x, z) in zip(points, points[1:])
                      if (b <= row) != (z <= row))
        for x, end in zip(cuts[::2], cuts[1::2]):
            start, stop = max(0, ceil(x)), min(width, ceil(end))
            if start < stop:
                yield row, slice(start, stop)


def supplement(folder, land, cover):
    """Add explicit orchard observations only on unclassified plots."""
    import gzip
    import numpy as np
    import osmium
    from axes import HERE, NORTH, SIZE, WEST, SURVEY, ZONES
    from links import FILE, location

    width = len(land)
    step = SIZE//width
    # Buildings, hard surfaces, cuts and stony slopes fail this test.
    # The 32 m survey is a veto. A green pixel alone cannot add an orchard.
    eligible = (cover >= 1) & (cover <= 10)
    eligible = eligible.repeat(2, axis=0).repeat(2, axis=1) & (land == 0)
    grid = SURVEY['grid']
    w, h = grid['width'], grid['height']
    if step != 2*grid['step']:
        raise ValueError('Expected two core samples per regional cell axis')
    with gzip.open(HERE.parent/'survey.bin.gz') as survey:
        survey.seek(w*h)
        cells = np.frombuffer(survey.read(w*h), 'u1').reshape(h, w)
    hard = (cells == 2) | (cells >= 4)
    i, j = (grid['x']-WEST)//step, (grid['z']-NORTH)//step
    eligible[j:j+h//2, i:i+w//2] &= ~hard.reshape(h//2, 2, w//2, 2).any(axis=(1, 3))

    ways = sampled = 0
    seen = np.zeros(land.shape, dtype=bool)
    data = osmium.FileProcessor(folder/FILE).with_locations()
    data.with_filter(osmium.filter.TagFilter(('landuse', 'orchard')))
    for way in data:
        if not way.is_way() or not way.is_closed() or len(way.nodes) < 4:
            continue
        if way.tags.get('area') == 'no' or any(not node.location.valid() for node in way.nodes):
            continue
        ways += 1
        points = [((x-WEST)/step-.5, (z-NORTH)/step-.5)
                  for x, z in map(location, way.nodes)]
        rows = list(spans(points, width))
        if rows:
            sampled += 1
            for row, columns in rows:
                seen[row, columns] = True

    code = ZONES.index('orchard')
    added = seen & eligible
    result = land.copy()
    result[added] = code
    counts = dict(ways=ways, sampled=sampled, cells=int(seen.sum()),
                  matched=int(np.count_nonzero(seen & (land == code))),
                  added=int(added.sum()), total=int(np.count_nonzero(result == code)))
    return counts, result


def export(path):
    """Write contiguous 16 m cells as rectangles with a north-west origin."""
    import csv
    from read_region import read

    meta, blocks = read()
    step = meta['zoneStep']
    code = bytes([meta['zones'].index('orchard')])
    width = meta['size']//step
    count = 0
    with open(path, 'w', encoding='utf8', newline='') as stream:
        write = csv.writer(stream).writerow
        write(['west_m', 'north_m', 'width_m', 'depth_m'])
        for row in range(width):
            strip = bytes(blocks['zones'][row*width:(row+1)*width])
            col = strip.find(code)
            while col >= 0:
                end = col+1
                while end < width and strip[end] == code[0]:
                    end += 1
                count += end-col
                write([meta['west']+col*step, meta['north']+row*step, (end-col)*step, step])
                col = strip.find(code, end)
    if 'orchards' in meta and count != meta['orchards']['total']:
        raise ValueError('Orchard cell count differs from regional summary')
    print(count, 'orchard cells')


if __name__ == '__main__':
    from argparse import ArgumentParser
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--out', required=True)
    export(parser.parse_args().out)
