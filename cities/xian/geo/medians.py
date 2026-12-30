"""Estimated road sections beside metro approaches and the Ba River."""
import numpy as np
import shapely as sh


def approaches(roads, additions, lines, adjustments):
    # Keep junctions connected. Interpolate the missing flare where a
    # single straight survey segment spans an entire railway ramp.
    def ramp(i, width, offsets):
        kind, flags, _, pts = roads[i] if i < len(roads) else additions[i-len(roads)]
        if kind != 17 or any(row[0] == i for row in adjustments):
            raise ValueError('Unexpected portal road '+str(i))
        path = []
        for a, b in zip(pts, pts[1:]):
            x, z = a
            path.append([x, z+offsets.get(x, 0)])
            for u in sorted(offsets, reverse=bool(b[0] < x)):
                if min(x, b[0]) < u < max(x, b[0]):
                    v = z+(b[1]-z)*(u-x)/(b[0]-x)
                    path.append([u, v+offsets[u]])
        x, z = pts[-1]
        path.append([x, z+offsets.get(x, 0)])
        p = np.round(np.array(path)*32)/32
        if i < len(roads):
            roads[i] = kind, flags, width, p
            lines[i] = sh.LineString(p)
        adjustments.append([i, width, [-1, *p.flatten().tolist()]])

    # OSM 962020731/2 are three lanes each way on Haojing 1st Road.
    # Retain all three at 3.22 m and widen the median around the portal.
    for i, j, direction in [(34419,34421,1), (34420,34422,-1)]:
        x = max(roads[i][3][:,0])
        q = {u: direction*v for u,v in
             [(-18962,.35), (-18919,1.86), (-18888,2.51), (-18823,2.51),
              (-18778,2.51), (x,2.24), (-18708,.43), (-18681,0)]}
        ramp(i, 9.66, q)
        ramp(j, 10.7, q)

    # Two unmarked one-way carriageways at Yunfei Lane, with Line 5 on
    # the south side. The rise at the west end clears both carriageways.
    ramp(39887, 6.64, {9866:0, 9892:-.29, 9933:-2.38, 9961:-3.42,
                       10028:-3.61, 10041:-3.51, 10059:-.61})
    ramp(39896, 6.64, {9890:0, 9940:-1.12, 10037:-1.21, 10061:-.33})
    ramp(17758, 7.47, {})
    ramp(80568, 7.28, {4455:0, 4480:-.64, 4501:-1.76, 4531:-2.43,
                       4564:-2.74, 4583.375:-2.62, 4604:-1.56})
    # 136069118 has no lane count. Three lanes in the riverside
    # direction are visible from the approach to the Line 3 crossing.
    # The median, opposing lanes and total width are estimates.
    if tuple(roads[15979][3][0]) != (9148.25, -6561.25):
        raise ValueError('Moved Baliu West Road')
    ramp(15979, 22.44, {})
    adjustments.sort(key=lambda row: row[0])
