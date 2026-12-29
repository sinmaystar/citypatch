"""Shared survey v1 vector encoding, in signed eighths of a metre."""
from math import ceil, floor, hypot
import struct


def sections(nodes, maximum=440):
    # Centre-based tile culling can drop the near end of a kilometre-long way.
    # Subdivide for rendering, preserving quantised endpoints.
    group = [nodes[0]]
    length = 0
    for a,b in zip(nodes,nodes[1:]):
        d = hypot(b[0]-a[0],b[1]-a[1])/8
        if d <= 0:
            continue
        if length+d > maximum and length > 0:
            yield group
            group = [a]
            length = 0
        n = ceil(d / maximum)
        for i in range(1,n+1):
            group.append(b if i==n else [round(a[j]+(b[j]-a[j])*i/n) for j in (0,1)])
            if i<n:
                yield group
                group = group[-1:]
        length += d/n
    if length:
        yield group


def record(typ, flags, top, base, idx, ring):
    x,z = ring[0]
    pack = struct.pack("<BBHHHHii",typ,flags,round(top*10),round(base*10),idx,len(ring),x,z)
    delta = [v for a,b in zip(ring,ring[1:]) for v in (b[0]-a[0],b[1]-a[1])]
    if max(map(abs,delta)) > 32767:
        raise ValueError("Edge too long to quantise")
    cx = sum(a for a,b in ring)/len(ring)/8
    cz = sum(b for a,b in ring)/len(ring)/8
    tile = floor(cx/256)+4096*floor(cz/256)
    return tile,pack+struct.pack("<"+"h"*len(delta),*delta)
