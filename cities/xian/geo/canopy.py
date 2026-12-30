"""Classify the summer canopy and sealed surfaces between city blocks."""
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates

from axes import WEST, NORTH, SIZE
from biomes import METRES, ORIGIN, SCALE, packed

X, Z = -11000, -11440
WIDTH, HEIGHT, STEP = 2240, 2140, 10
CLASSES = ['shadowed surface', 'dark paving', 'grey paving', 'concrete',
           'grey roof', 'silver roof', 'bright roof', 'very light roof',
           'closed canopy', 'tree cover', 'open canopy', 'low planting',
           'dry cover', 'bare soil', 'blue roof', 'inland water']


def samples(folder):
    # The four-scene observation spans 22.5 km by 21.5 km. A coarse match
    # to the six-scene mosaic fixes the scale. Roof and water edges within
    # the survey put the response one source sample to the east.
    observation = np.asarray(Image.open(folder/'src/xian/ground-ortho.jpg'))
    if observation.shape != (2675, 2800, 3):
        raise ValueError('Unexpected city mosaic size')
    x = X + (np.arange(WIDTH)+.5)*STEP
    z = Z + (np.arange(HEIGHT)+.5)*STEP
    u = ((x/METRES[0]-ORIGIN[0])*SCALE[0]+11000+8)*2800/22500-.5
    v = ((z/METRES[1]-ORIGIN[1])*SCALE[1]+11500)*2675/21500-.5
    if min(u[0], v[0]) < 0 or u[-1] > 2799 or v[-1] > 2674:
        raise ValueError('City grid crosses the observation boundary')
    grid = np.broadcast_arrays(v[:, None], u[None, :])
    return (map_coordinates(layer, grid, order=1, output=np.float32)
            for layer in observation.transpose(2, 0, 1))


def inland(shore):
    # Mixed bank cells look like foliage. Preserve the player's actual
    # shoreline at the nearest four-metre sample instead.
    tiles = np.frombuffer(shore, dtype=[('address', '<u4'), ('distance', 'i1', (16, 16)),
                                        ('ids', '<u2', 16)])
    size = SIZE//64
    index = np.full(size*size, -1, dtype=np.int32)
    index[tiles['address']] = np.arange(len(tiles))
    u = (X-WEST+np.arange(WIDTH)*STEP+STEP//2+2)//4
    v = (Z-NORTH+np.arange(HEIGHT)*STEP+STEP//2+2)//4
    tile = index[(v[:, None]//16)*size+u//16]
    j, i = np.where(tile >= 0)
    wet = np.zeros((HEIGHT, WIDTH), dtype=bool)
    wet[j, i] = tiles['distance'][tile[j, i], v[j] % 16, u[i] % 16] < 0
    return wet


def city_cover(folder, shore):
    r, g, b = samples(folder)
    light = .28*r+.57*g+.15*b
    leaf = 2*g/(r+b+2)
    red = (r-b)/(r+b+g+1)
    # A dark roof or a cast shadow alone is insufficient evidence of a
    # stand of trees. These visible-band thresholds do not identify species.
    code = np.digitize(light, [73, 94, 114, 136, 159, 184, 215]).astype('u1')
    bare = (red > .126) & (light >= 79)
    code[bare] = 12
    code[bare & (light > 128)] = 13
    code[(red < -.049) & (light > 86)] = 14
    code[(leaf > 1.121) & (light < 139)] = 11
    code[(leaf > 1.168) & (light < 98)] = 10
    code[(leaf > 1.222) & (light < 79)] = 9
    code[(leaf > 1.316) & (light < 61)] = 8
    code[inland(shore)] = 15
    info = dict(west=X, north=Z, width=WIDTH, height=HEIGHT, step=STEP,
                classes=CLASSES, cells=np.bincount(code.ravel(), minlength=16).tolist())
    return info, packed(code)
