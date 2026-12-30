"""Orientation and extent of estimated cultivated land on the Wei plain."""
import numpy as np
from PIL import Image
from scipy.ndimage import convolve1d, distance_transform_edt, label, median_filter, uniform_filter

from axes import WEST, NORTH, SIZE
from biomes import mosaic_cells

STEP = 64
BINS = 32


def axes(folder):
    # Take derivatives on the original grid. Resampling before this step
    # gives spurious east/west and north/south peaks in the angle histogram.
    with Image.open(folder/'src/xian/horizon-ortho.jpg') as source:
        x, z = mosaic_cells(*source.size, WEST, NORTH, SIZE, STEP)
        u, v = np.rint(x).astype(int), np.rint(z).astype(int)
        left, top = u.min()-32, v.min()-32
        p = source.crop((left, top, u.max()+33, v.max()+33))
        light = np.asarray(p.convert('L'), dtype=np.float32)
    spot = (v[:, None]-top, u[None, :]-left)
    blur = np.array([3, 10, 3], dtype='f')/16
    dx = convolve1d(convolve1d(light, [-.5, 0, .5], axis=1), blur, axis=0)
    dz = convolve1d(convolve1d(light, [-.5, 0, .5], axis=0), blur, axis=1)
    power = dx*dx+dz*dz+.0001
    g = np.sqrt(power)
    weight = np.minimum(g, 23)*(g/(g+3))
    u = (dx*dx-dz*dz)/power
    v = (2*dx*dz)/power

    def signal(f):
        field = weight*f
        return .72*uniform_filter(field, 47)[spot]+.28*uniform_filter(field, 21)[spot]

    # A boundary and its right-angle return vote for the same axes.
    # The second harmonic then picks which one crosses the narrow strips.
    a = .25*np.arctan2(signal(2*u*v), signal(u*u-v*v))
    along = np.cos(2*a)*signal(u)+np.sin(2*a)*signal(v)
    a += (along < 0)*np.float32(np.pi*.5)
    return a


def cultivation(ground, land, habitat, overview):
    size = SIZE//32
    zones = land[1::2, 1::2]
    cultivated = zones == 9
    meadow = (habitat >= 4) & (habitat <= 10)
    h = ground[:-1, :-1]
    slope = np.hypot(*np.gradient(h, 32))
    plan = np.frombuffer(overview, dtype='u1').reshape(size, size, 4)
    # Exclude mapped orchards. Diminish weak responses on ravine walls
    # and at the edges of settlements.
    active = (zones == 0) & (slope < .2) & (h < 940) & meadow
    density = uniform_filter((active | cultivated).astype('f'), size=7)
    urban = uniform_filter(((plan[:, :, 3] > 4) | (habitat >= 12)).astype('f'), size=7)
    confidence = np.clip(2.1*density-.46, 0., 1.)*np.clip(1.25-3*urban, 0., 1.)
    confidence[~active] = 0
    confidence[cultivated] = 1
    confidence[(habitat == 0) | (slope > .43)] = 0
    return confidence.reshape(size//2, 2, size//2, 2).mean(axis=(1, 3))


def align(rows, confidence, overview):
    size = len(rows)
    plan = np.frombuffer(overview, dtype='u1').reshape(size, 2, size, 2, 4)
    barriers = plan[:, :, :, :, 3].max(axis=(1, 3))
    group, _ = label((confidence >= .64) & (barriers < 12))
    counts = np.bincount(group.ravel())
    stable = (group > 0) & (counts[group] >= 5)
    if not stable.any():
        return rows

    def vote(a):
        return np.bincount(group.ravel(), weights=(a*confidence**2).ravel())

    b = rows.astype(float)
    axis = .25*np.arctan2(vote(np.sin(4*b)), vote(np.cos(4*b)))
    across = np.cos(2*axis)*vote(np.cos(2*b))+np.sin(2*axis)*vote(np.sin(2*b))
    angle = axis+(across < 0)*np.pi*.5
    # Carry a continuous bearing to the ragged margins of each tract.
    dist, ids = distance_transform_edt(~stable, return_indices=True)
    return np.where(dist <= 3.2, angle[group[tuple(ids)]], rows)


def fieldwork(folder, ground, land, habitat, overview):
    confidence = cultivation(ground, land, habitat, overview)
    weight = np.rint(confidence*15.).astype('u1')*17
    rows = align(axes(folder), weight/255., overview)
    # Median-filter both components on the unit circle. The two sides
    # of due east are neighbours even where the stored bin wraps around.
    a = np.arctan2(median_filter(np.sin(2*rows), size=3),
                   median_filter(np.cos(2*rows), size=3))
    code = np.rint(a*(BINS/(2*np.pi))).astype('i2') % BINS
    code[uniform_filter(confidence, size=5) < .002] = 0
    atlas = np.stack((code, weight), axis=2).astype('u1')
    info = dict(step=STEP, bins=BINS, cells=int((weight>0).sum()))
    return info, atlas.tobytes()
