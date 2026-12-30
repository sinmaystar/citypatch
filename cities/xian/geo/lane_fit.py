"""Estimate residential street axes between two surveyed rows, in east/south metres."""
from collections import defaultdict
from math import ceil, hypot
from statistics import median

import numpy as np
import shapely as sh


def between(tree, buildings, a, b):
    """Sample perpendicular sections. A single wall cannot move a street."""
    length = hypot(b[0]-a[0], b[1]-a[1])
    if length < 10:
        return
    dx, dz = (b[0]-a[0])/length, (b[1]-a[1])/length
    n = max(4, ceil(length/6))
    offsets = []
    for i in range(n):
        d = (i+.5)*length/n
        x, z = a[0]+d*dx, a[1]+d*dz
        bar = sh.LineString([(x+20*dz,z-20*dx),(x-20*dz,z+20*dx)])
        spans = []
        for j in tree.query(bar, predicate='intersects'):
            for part in sh.get_parts(buildings[j].intersection(bar)):
                p = [dx*(v-z)-dz*(u-x) for u,v in part.coords]
                if part.length > .65:
                    spans.append((min(p), max(p)))
        right = None
        candidates = []
        for lo,hi in sorted(spans):
            if right is not None:
                center = (lo+right)/2
                w = lo-right
                if 3.1 <= w <= 16 and abs(center) <= 12:
                    candidates.append((abs(center)+.23*abs(w-6), center, w))
            right = hi if right is None else max(right,hi)
        if candidates:
            offsets.append(min(candidates)[1:])
    # A single doorway, side street or indented balcony is not a block edge.
    if len(offsets) < n*.51:
        return
    shift = median(v for v,_ in offsets)
    agree = [(v,w) for v,w in offsets if abs(v-shift) <= 1.75]
    if len(agree) < max(3,n*.49):
        return
    center = median(v for v,_ in agree)
    width = np.percentile([w for _,w in agree], 20)
    return (-dz,dx,center), min(6.4,max(3.45,width-.84))


def intrusion(tree, footprints, line):
    cost = 0
    for i in tree.query(line, predicate='dwithin', distance=1.5):
        p = footprints[i]
        cost += 2*p.intersection(line).length + p.buffer(1.5,quad_segs=2).intersection(line).length
    return cost


def widths_at_walls(roads, lines, tree, adjustments, locked):
    """Fit unmarked streets where a row of houses follows one kerb.

    Moving the centre requires observations on both sides. A persistent
    near wall on just one side can still bound the usable width. Ignore
    lone doorways and the mouths of connecting streets.
    """
    by_id = {row[0]: row for row in adjustments}
    for j, (typ, flags, width, pts) in enumerate(roads):
        if typ != 18 or flags & 7 or width != 6.4 or j in locked:
            continue
        line = lines[j]
        if line.length < 10 or not len(tree.query(line, predicate='dwithin', distance=3.2)):
            continue
        n = max(6, ceil(line.length/3))
        points = sh.line_interpolate_point(line, (np.arange(n)+.5)/n, normalized=True)
        _, gaps = tree.query_nearest(points, return_distance=True, all_matches=False)
        near = gaps[(gaps > 1.42) & (gaps < 3.2)]
        if len(near) < max(4, n*.14):
            continue
        # Leave a shoulder beside the masonry. Keep space for a vehicle
        # and suppress paired traffic lanes on single-track alleys.
        w = round(max(3.48, 2*np.percentile(near, 20)-.68), 2)
        roads[j] = typ, flags, w, pts
        if j in by_id:
            by_id[j][1] = w
        else:
            adjustments.append([j, w])
    adjustments.sort(key=lambda row: row[0])


# Usable asphalt at an individual opening can be much narrower than the
# cross-section of the approach. The other arches keep their own paths.
# Each tuple checks the first point in the frozen survey before applying
# a local width. The two radial road records are in the regional supplement.
LIMITS = {
    # South wall, then west wall and north wall.
    32642: (-1469.375, 837.375, 6.71), 32643: (-1357.125, 851.875, 5.88),
    32692: (-1477.5, 837.375, 5.06), 32901: (1450.375, 830, 4.87),
    32682: (-1350.125, 852, 4.41), 32707: (-1068.875, 849.5, 7.52),
    32859: (579.5, 832.25, 7.69), 32866: (589.375, 847.75, 7.69),
    32895: (1430.25, 815.125, 9.72), 32893: (1442.625, 830.25, 7.12),
    27413: (-2040, -1140.375, 6.81), 27412: (-2059.25, -1131.375, 6.88),
    27419: (-2059.375, -1151.625, 5.03), 27426: (-2040.125, -1152.125, 5.03),
    25548: (-1351.25, -1813.125, 4.96), 25549: (-1343.375, -1795.625, 6.79),
    25812: (1617.375, -1838, 7.46), 25832: (2136, -1834, 7.46),
    25808: (1617.5, -1857.25, 8.57),
    # East wall, the two openings at Zhongshan Gate.
    28837: (2170.125, -556.125, 8.78), 29300: (2155.75, -511.5, 8.17),
    # Two marked lanes on Dianzi 5th and 6th Roads, OSM 245404537 and
    # 1333752200. The 15 m overall width includes the margins in this model.
    45765: (-2579.125, 6301.375, 7.17), 46308: (-2879.375, 6412, 7.17),
    46314: (-2867.5, 6531.25, 7.17),
    # Beside the Renyi Road gallery, Damai Street market stalls and three
    # footbridge approaches. Preserve their footprints and stair landings.
    33650: (-56.5, 1234.125, 6.78), 29783: (-1391.625, -409, 7.37),
    20910: (9187.25, -4296.125, 5.35), 37085: (3089.375, 2498.625, 5.36),
    53016: (-4632.75, 11252.125, 4.51),
    # Airport frontage and Balizhuang Road at the western survey seam.
    70615: (-15090.25, -21934.5, 4.69), 88455: (-20118.75, -3779, 4.39)
}


def limits(roads, additions, adjustments):
    by_id = {row[0]: row for row in adjustments}
    for j, (x, z, width) in LIMITS.items():
        t, flags, _, pts = roads[j] if j < len(roads) else additions[j-len(roads)]
        if tuple(pts[0]) != (x, z) or t not in (17, 18):
            raise ValueError('Road survey changed at way ' + str(j))
        if j < len(roads):
            roads[j] = t, flags, width, pts
        if j in by_id:
            by_id[j][1] = width
        else:
            adjustments.append([j, width])
    adjustments.sort(key=lambda row: row[0])


# Two estates contain staggered rows separated by short cross streets.
# The opposing façades change at those intersections. Use the observed
# half-gaps for each leg instead of fitting one long line across the step.
GAPS = {
    # Chenjiazhuang, between blocks 8A/09, 10/12 and 17/13.
    (-6465.875,2611.5): (-6465.875,2619.75), (-6356.75,2612): (-6355.75,2617.625),
    (-6337.625,2612): (-6337.625,2617.5), (-6308.75,2612): (-6308.75,2618),
    (-6289.625,2611.875): (-6287,2617.625),
    (-6358.5,2647.125): (-6355.75,2652.125), (-6380.875,2646.875): (-6379.375,2652.125),
    (-6484,2646.375): (-6484,2652), (-6491.375,2646.375): (-6491.375,2652),
    (-6484.125,2722.125): (-6484.125,2731.75), (-6383.25,2722.5): (-6379.75,2732.625),
    (-6289,2722.375): (-6287.25,2732.75), (-6193.25,2721.75): (-6193.25,2732.5),
    # East Nanyaotou: a jog at the north/south lane between 28 and 46.
    (-5799.5,4355.5): (-5793.375,4355.5), (-5799.375,4564.875): (-5793.25,4572.625),
    (-5808,4565): (-5803.75,4571.875), (-5808.125,4754.25): (-5803.75,4754.25),
    (-5698.625,4565.75): (-5698.625,4573.875),
}


def fit(roads, lines, footprints, tree, observed, fixed):
    ties = defaultdict(list)
    widths = {}
    for j,(typ,flags,width,pts) in enumerate(roads):
        if typ not in (18,19) or flags & 7 or j in observed or width > 7:
            continue
        if not len(tree.query(lines[j],predicate='dwithin',distance=1.45)):
            continue
        for a,b in zip(pts,pts[1:]):
            segment = sh.LineString([a,b])
            if not len(tree.query(segment,predicate='dwithin',distance=1.45)):
                continue
            result = between(tree, footprints, a,b)
            if not result:
                continue
            rule,span = result
            if abs(rule[2]) < .42:
                continue
            for p in (a,b):
                ties[tuple(p)].append(rule)
            widths[j] = min(span, widths.get(j, width))
    incident = defaultdict(set)
    for a in GAPS:
        ties.setdefault(a,[])
    for j,(_,_,_,pts) in enumerate(roads):
        for a in pts:
            if tuple(a) in ties:
                incident[tuple(a)].add(j)
    moved = {}
    for a, normals in sorted(ties.items()):
        if a in fixed:
            continue
        # A junction may slide along the main road but must not bend it.
        for j in sorted(incident[a]):
            typ,flags,_,pts = roads[j]
            if 18 <= typ <= 20 and j not in observed and not flags & 3:
                continue
            if typ > 20 or j in observed or flags & 3:
                normals = []
                break
            idx = list(map(tuple,pts)).index(a)
            x,y = pts[max(0,idx-1)]
            u,v = pts[min(len(pts)-1,idx+1)]
            d = hypot(v-y,u-x)
            if d > .1:
                normals.append(((y-v)*80/d,(u-x)*80/d,0))
        if not normals:
            continue
        m = np.array(normals + [(.085,0,0),(0,.085,0)])
        shift = np.linalg.lstsq(m[:,:2],m[:,2],rcond=None)[0]
        if .39 < hypot(*shift) < 13:
            moved[a] = tuple(np.rint((np.array(a)+shift)*8)*.125)

    moved.update(GAPS)
    # Keep shared vertices together, including the ends of a footway.
    # Reject a group if the new path obstructs a neighbouring building.
    affected = sorted({j for pt in moved for j in incident[pt]})
    costs = {j:intrusion(tree,footprints,lines[j]) for j in affected}
    while True:
        changes = {}
        reject = set()
        for j in affected:
            pts = roads[j][3]
            nodes = {tuple(p) for p in pts if tuple(p) in moved}
            if not nodes:
                continue
            q = [moved.get(tuple(p),tuple(p)) for p in pts]
            line = sh.LineString(q)
            turns = zip(pts,pts[1:],q,q[1:])
            reversed_link = any((b[0]-a[0])*(v[0]-u[0])+(b[1]-a[1])*(v[1]-u[1]) <= .05
                                for a,b,u,v in turns)
            if (not line.is_simple or reversed_link or
                    any(hypot(u[0]-v[0],u[1]-v[1]) < .72 for u,v in zip(q,q[1:])) or
                    intrusion(tree,footprints,line) > costs[j]+.6):
                reject.update(nodes)
            else:
                changes[j] = line
        if not reject:
            break
        for node in reject:
            del moved[node]
    before = sum(costs[j] for j in changes)
    after = sum(intrusion(tree,footprints,line) for line in changes.values())
    assert after <= before
    print('Shared vertices',len(moved),'ways',len(changes),'conflict score',round(before),round(after))
    result = []
    for j,line in sorted(changes.items()):
        typ,flags,width,pts = roads[j]
        coords = np.asarray(line.coords)
        offsets = [[k,*p] for k,p in enumerate(line.coords) if p != tuple(pts[k])]
        width = round(widths.get(j,width),2)
        roads[j] = typ,flags,width,coords
        lines[j] = line
        result.append([j,width,*offsets])
    return result
