"""Keep unverified buildings off narrow reservations between one-way streets."""
import numpy as np
import shapely as sh


def carriageways(kind, flags):
    return 16 <= kind <= 18 and flags & 7 == 4


def on_divider(rings, axes, widths):
    # Project the footprint centre onto nearby carriageways. A true
    # divider has opposite headings, two almost perpendicular offsets
    # and a narrow gap. Do not exclude buildings on one side of a curve.
    centre = sh.centroid(rings)
    owner, lane = sh.STRtree(axes).query(centre, predicate='dwithin', distance=18)
    order = owner.argsort()
    owner, lane = owner[order], lane[order]
    lines = axes[lane]
    along = sh.line_locate_point(lines, centre[owner])

    def point(d):
        return sh.get_coordinates(sh.line_interpolate_point(lines, np.maximum(0, along+d)))

    def unit(v):
        return v/np.maximum(.001, np.linalg.norm(v, axis=1, keepdims=True))

    def dot(u, v):
        return np.sum(u*v, axis=1)

    offset = point(0)-sh.get_coordinates(centre[owner])
    dist = np.linalg.norm(offset, axis=1)
    side = unit(offset)
    heading = unit(point(2)-point(-2))
    adjacent = abs(dot(heading, side)) < .33
    reject = np.zeros(len(rings), dtype=bool)
    step = 1
    while step < len(owner):
        a = np.flatnonzero(owner[step:] == owner[:-step])
        if not len(a):
            break
        b = a+step
        step += 1
        opposed = (dot(heading[a], heading[b]) < -.935) & (dot(side[a], side[b]) < -.92)
        across = dist[a]+dist[b]
        gap = across-.5*(widths[lane[a]]+widths[lane[b]])
        pair = adjacent[a] & adjacent[b] & opposed
        # At the observed opening west of Qiaozikou the two directional
        # axes are 19 m apart and the tagged lanes take up only 7.5 m.
        island = (across <= 28) & (gap <= 12.) & (abs(dist[a]-dist[b]) < 6)
        reject[owner[a[pair & island]]] = True
    return reject
