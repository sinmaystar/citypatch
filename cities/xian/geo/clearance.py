"""Reconcile road space with the v1 building layer. See sources/README.md."""
import argparse
from collections import Counter, defaultdict
import json
from pathlib import Path

import osmium
import shapely as sh
from shapely.geometry.polygon import orient

from axes import HERE
from footprints import coordinates, key, relative, save, source
from read_region import read as regional
from routes import core, vectors
from medians import approaches
from lane_fit import fit, limits, widths_at_walls


# Grade-separated stations and tolls have purpose-built decks. Their eaves
# cannot determine the extent of their supporting walls at pavement height.
SPECIAL = {row[0] for row in json.loads((HERE.parent/'overhead/sites.json').read_text())}


def observed(path):
    decks, passages, shelters, marked = set(), set(), set(), set()
    for obj in osmium.FileProcessor(path).with_locations():
        if not obj.is_way():
            continue
        t = obj.tags
        if 'highway' in t:
            covered = t.get('covered') == 'yes'
            passage = t.get('tunnel') == 'building_passage'
            if ('width' in t or 'lanes' in t) and all(n.location.valid() for n in obj.nodes):
                marked.add(key(coordinates(obj.nodes)))
            if (passage or covered) and all(n.location.valid() for n in obj.nodes):
                (passages if passage else shelters).add(key(coordinates(obj.nodes)))
        elif 'building' in t and t.get('layer', '') in ('1','2','3'):
            if all(n.location.valid() for n in obj.nodes):
                decks.add(key(coordinates(obj.nodes)))
    return decks, passages, shelters, marked


def plan(outline, courts):
    origin = outline[0]
    wells = [[(origin[0]+x/8, origin[1]+z/8) for x,z in zip(p[::2],p[1::2])] for p in courts]
    poly = sh.Polygon(outline, wells)
    return poly if poly.is_valid else poly.buffer(0)


def split(p, streets, anchor):
    # A bevel at a sharp bend avoids a long sliver at the corner of a shop.
    # Keep the crown of the building on the old footprint where there is
    # evidence of a passage. Only the ground floor takes the form below.
    paths = [line.buffer(radius, quad_segs=3, join_style='bevel')
             for line, radius in streets]
    result = p.difference(sh.union_all(paths)).simplify(.048)
    result = sh.set_precision(result, 1/32)
    wings = []
    for piece in sh.get_parts(result):
        # A one-metre ribbon produces no usable room. For a long rectangle
        # twice the area divided by the perimeter approaches its width.
        if piece.area < 2.6 or piece.area < min(32, piece.length*.48):
            continue
        part = orient(piece, sign=-1.)
        rings = [relative(part.exterior.coords, anchor, 32)]
        rings.extend(relative(h.coords, anchor, 32) for h in part.interiors)
        wings.append((piece.area, rings))
    return [r for _,r in sorted(wings, reverse=True)]


def conflict(line, outline, typ, flags, width, known):
    gap = line.distance(outline)
    # Use the measured carriageway or an estimate on the imported axis.
    # Reserve the outer lanes on roads that carry through traffic.
    # Dead-end walks can stop at a door. Never extend them through a building.
    if flags & 1 and typ == 20:
        return
    near = 1.11 if typ == 19 else width*.5
    if gap > (.23 if typ == 20 else near):
        return
    cut = line.intersection(outline)
    length = cut.length
    through = length > .15 and (cut.geom_type == 'MultiLineString' or
        not any(outline.contains(sh.Point(pt)) for pt in (line.coords[0], line.coords[-1])))
    if typ == 20 and not known and (not through or length < 1.7 or flags & 16):
        return
    margin = .38 if typ < 18 else .23
    if known:
        margin = 1.22 if typ <= 18 else .63
    radius = min(14, max(1.19 if typ == 20 else 1.94, width*.5+margin))
    return radius, length, through


def compile_cuts(buildings, roads, observations):
    decks, tunnels, covered, marked = observations
    wells = {i:h for i,_,*h in json.loads((HERE/'courts.json').read_text())}
    footprints = [plan(p,wells.get(i,[])) for i,(_,_,_,p) in enumerate(buildings)]
    tree = sh.STRtree(footprints)
    observed_ids = {j for j,(t,flags,_,coords) in enumerate(roads)
                    if t<=20 and key(coords) in (tunnels if flags&2 else covered)}
    lines = [sh.LineString(row[3]) for row in roads]
    locked = {j for j, (t, _, w, coords) in enumerate(roads)
              if t == 18 and w == 6.4 and key(coords) in marked}
    fixed = {tuple(pt) for i in wells for pt in buildings[i][3]}
    # The corner shop setbacks and tree pits at the western end of OSM
    # way 40541070 follow its surveyed junction with 490769095. Keep the
    # junction on both streets when fitting the adjoining service lane.
    fixed.add((-721.625, -563.375))
    adjustments = fit(roads, lines, footprints, tree, observed_ids, fixed)
    # The north Guangji shopfronts and the corner of Dapiyuan have their
    # own setbacks. Their old outlines cannot constrain both the street
    # width and the new facades, which already follow its fitted kerb.
    locked.update([28714, 28720])
    widths_at_walls(roads, lines, tree, adjustments, observed_ids | locked)
    # Small parts in the second extract were cleared against the earlier
    # linework. Recheck both extracts at the newly fitted locations.
    core_count = len(footprints)
    _, blocks = regional()
    additions = []
    for row in vectors(blocks['routes']):
        if row[0] < 16:
            buildings.append(row)
            footprints.append(plan(row[3], []))
        else:
            additions.append(row)
    limits(roads, additions, adjustments)
    approaches(roads, additions, lines, adjustments)
    save('lane_fit', adjustments)
    moved = {j for j,*_ in adjustments}
    extra = sh.STRtree(footprints[core_count:])
    opened, cuts = [], defaultdict(list)
    for j,(t, flags, width, coords) in enumerate(roads):
        if t > 20:
            continue
        tunnel = flags & 2 and key(coords) in tunnels
        if flags & 2 and not tunnel:
            continue
        shape = lines[j]
        if tunnel:
            opened.append(j)
        known = tunnel or key(coords) in covered
        distance = min(14,width*.5+.46)
        sites = list(tree.query(shape, predicate='dwithin', distance=distance))
        if j in moved or tunnel or t <= 18:
            sites.extend(extra.query(shape,predicate='dwithin',distance=distance)+core_count)
        for i in sites:
            i = int(i)
            if i in SPECIAL or i == 67768 or buildings[i][0] == 5:
                continue
            # Beiguangji shares four nodes with the outer and inner faces.
            observed = known or i == 72639
            cut = conflict(shape, footprints[i], t, flags, width, observed)
            if cut:
                cuts[i].append((shape,*cut,observed,t,flags))
    results = []
    for i, rows in sorted(cuts.items()):
        outline = footprints[i]
        typ, flags, height, coords = buildings[i]
        wings = split(outline, [(r[0],r[1]) for r in rows], coords[0])
        # Prefer open sky where a long alley divides a mapped block.
        # A crossing supported by masonry on both sides remains covered.
        explicit = any(r[4] for r in rows) or key(coords) in decks
        cross = any(r[3] for r in rows)
        through = max(r[2] for r in rows)
        minimum = min(r[5] for r in rows)
        soffit = 5.6 if minimum < 18 else 4.77 if minimum < 20 else 3.35
        keep = explicit or (cross and len(wings)>1 and through<38 and not any(r[6]&1 for r in rows))
        if flags & 4 and height < soffit+.72:
            keep = False
        kind = 'under' if keep else 'wings'
        if not wings:
            kind = 'shelter' if explicit or cross and outline.area>175 else 'clear'
        results.append([i, kind, soffit, *wings])
    print(len(opened), 'surface passages,', Counter(row[1] for row in results))
    save('clearance', [opened,*results])


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    b, w = [], []
    for row in core():
        (b if row[0] < 16 else w).append(row)
    compile_cuts(b, w, observed(source(parser.parse_args().folder)))
