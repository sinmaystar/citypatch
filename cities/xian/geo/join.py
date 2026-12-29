"""Keep observed T-junctions when two extracts sample a road differently."""
from collections import defaultdict
import numpy as np


def boundary_nodes(candidates, covered):
    # Only transfer connections where both source ways share an actual node.
    # Intersections in the projection alone do not establish a junction.
    ends = set()
    for (attrs, p), mask in zip(candidates, covered):
        if attrs[1] & 3:
            continue
        for pt in p[~(np.r_[True,mask] & np.r_[mask,True])]:
            ends.add(tuple(pt))
    for ((typ, flags, *_), p), mask in zip(candidates, covered):
        if flags & 3:
            continue
        for i in np.flatnonzero(mask):
            for a,b in ((i,i+1),(i+1,i)):
                if tuple(p[a]) in ends:
                    yield p[a], p[b]-p[a], typ


def rebuild(ways, cuts):
    edits = defaultdict(dict)
    for (index, edge), additions in cuts.items():
        edits[index][edge] = sorted(additions)
    for i, by_edge in edits.items():
        typ, flags, width, p = ways[i]
        out = []
        for j, pt in enumerate(p):
            out.append(pt)
            for _, x, z in by_edge.get(j, ()):
                if (x,z) != tuple(out[-1]):
                    out.append([x,z])
        ways[i] = (typ, flags, width, np.asarray(out))


def connect(ways, labels, prior, candidates, covered, tree, parent, edge):
    pts, directions, types = map(np.asarray, zip(*boundary_nodes(candidates, covered)))
    length = np.maximum(.01, np.linalg.norm(directions,axis=1))
    unit = directions/length[:,None]
    offsets = np.cumsum([0]+[len(ways[k][3])-1 for k in prior])
    _, near = tree.query(pts, k=8, distance_upper_bound=6.2)
    choices = {}
    for i, points in enumerate(near):
        for k in points:
            if k >= tree.n:
                break
            slot = parent[k]
            idx = prior[slot]
            typ, flags, _, path = ways[idx]
            if idx not in labels or flags & 3 or (types[i]==20)!=(typ==20):
                continue
            j = edge[k]-offsets[slot]
            a, b = path[j], path[j+1]
            vector = b-a
            size = np.hypot(*vector)
            if size < .25 or abs(vector @ unit[i]) < .92*size:
                continue
            t = min(1., max(0., (pts[i]-a) @ vector / size**2))
            position = a+t*vector
            gap = np.hypot(*(pts[i]-position))
            if gap > (1.56 if typ==20 else 3.05):
                continue
            key = tuple(pts[i])
            weight = gap + .6*(types[i]!=typ)+2.5*(1.-abs(vector @ unit[i])/size)
            if key not in choices or weight < choices[key][0]:
                choices[key] = (weight, idx, j, t, size, position)
    cuts = defaultdict(set)
    joined = {}
    for point, (_, idx, j, t, size, position) in choices.items():
        _, _, _, path = ways[idx]
        # Use an existing endpoint if a cut would create a tiny edge.
        if min(t, 1-t)*size < 1.3:
            joined[point] = path[j+int(t>=.5)]
        else:
            v = np.rint(position*8)*.125
            cuts[idx, j].add((t,*v))
            joined[point] = v
    rebuild(ways, cuts)
    return joined, sum(map(len, cuts.values()))
