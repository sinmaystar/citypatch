"""Local registration against the existing OSM/Overture footprint layer."""
import numpy as np
import shapely as sh
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree

from profiles import centres

CELL = 256


def translate(rings, offsets):
    kind, coords, bounds = sh.to_ragged_array(rings)
    start, index = bounds
    counts = np.diff(start[index])
    return sh.from_ragged_array(kind, coords+np.repeat(offsets, counts, axis=0), bounds)


def ties(previous, raw, use):
    # Candidate ties of similar size. Compare the actual outlines after
    # centring so small and large displacements are scored on equal terms.
    area, other = sh.area(previous), sh.area(raw)
    anchor = np.flatnonzero((area > 70) & (area < 6500) & sh.is_valid(previous))
    source = np.flatnonzero((use > 0) & (other > 54) & (other < 8900))
    a, b = centres(previous[anchor]), centres(raw[source])
    pairs = cKDTree(a).sparse_distance_matrix(cKDTree(b), 17., output_type='coo_matrix')
    i, j = anchor[pairs.row], source[pairs.col]
    delta = a[pairs.row]-b[pairs.col]
    base, new = sh.bounds(previous), sh.bounds(raw)
    extent = (base[i, 2:]-base[i, :2])/(new[j, 2:]-new[j, :2])
    similar = abs(np.log(area[i]/other[j])) + .6*abs(np.log(extent)).sum(axis=1) < .52
    i, j, delta = i[similar], j[similar], delta[similar]
    same = sh.area(sh.intersection(previous[i], translate(raw[j], delta)))
    score = same/(area[i]+other[j]-same)
    # Only accept reciprocal nearest matches. A row of identical houses
    # must not contribute multiple votes for the position of one house.
    match = score > .72
    i, j, score, delta = i[match], j[match], score[match], delta[match]
    order = np.argsort(np.linalg.norm(delta, axis=1)*.0075-score, kind='stable')
    _, a = np.unique(i[order], return_index=True)
    _, b = np.unique(j[order], return_index=True)
    take = order[np.intersect1d(a, b)]
    return i[take], j[take], delta[take]


def votes(points, offsets):
    # One robust translation per 256 m cell. Use adjacent observations
    # but reject split clusters, thin evidence and sub-metre corrections.
    tree = cKDTree(points)
    groups = {}
    for cell in np.unique(np.floor(points/CELL).astype(int), axis=0):
        hits = offsets[tree.query_ball_point((cell+.5)*CELL, CELL*.92)]
        if len(hits) < 10:
            continue
        hist = np.histogram2d(*hits.T, bins=39, range=[[-19.5, 19.5]]*2)[0]
        smooth = gaussian_filter(hist, 1.3)
        centre = np.array(np.unravel_index(smooth.argmax(), smooth.shape))-19
        close = hits[np.linalg.norm(hits-centre, axis=1) < 3.2]
        if len(close) < max(10, len(hits)*.66):
            continue
        change = np.median(close, axis=0)
        if np.linalg.norm(change) > 1.25:
            groups[tuple(cell)] = change
    return groups


def register(previous, raw, use, meta):
    anchor, source, delta = ties(previous, raw, use)
    # Near-exact matches indicate a shared source. They neither move
    # nor determine the local alignment of the other satellite outlines.
    shared = np.linalg.norm(delta, axis=1) <= .32
    groups = votes(centres(previous[anchor[~shared]]), delta[~shared])
    eligible = use > 0
    eligible[source[shared]] = False
    targets = np.flatnonzero(eligible)
    cell, index = np.unique(np.floor(centres(raw[targets])/CELL).astype(int),
                            axis=0, return_inverse=True)
    shifts = np.array([groups.get(tuple(p), (0, 0)) for p in cell])[index]
    move = (shifts != 0).any(axis=1)
    raw[targets[move]] = translate(raw[targets[move]], shifts[move])
    meta['registration'] = dict(cells=len(groups), matches=len(anchor), shifted=int(move.sum()))
