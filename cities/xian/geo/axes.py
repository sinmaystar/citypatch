"""Shared east/south metre axes for Xi’an regional inputs."""
import json
from math import asinh, atan, cos, degrees, radians, sinh, tan
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
SURVEY = json.loads((HERE.parent / "survey.json").read_text(encoding="utf8"))
PROJECTION = SURVEY["projection"]
WEST, NORTH, SIZE = -36864, -32768, 81920
FAR_X, FAR_Z, FAR_SIZE = WEST-40960, NORTH-40960, SIZE*2
ZONES = ["unclassified", "residential", "commercial", "industrial", "university",
         "park", "grass", "forest", "orchard", "farmland", "construction",
         "square", "cemetery", "airport", "water"]


# Invert the source's locally scaled Web Mercator coordinates before
# applying the same metre axes as the core OSM survey.
LONGITUDE, LATITUDE = 108.9423419, 34.2610119
RADIUS = 6378137*cos(radians(LATITUDE))
ORIGIN_Y = asinh(tan(radians(LATITUDE)))


def project(x, z):
    lon = LONGITUDE + degrees(x/RADIUS)
    lat = degrees(atan(sinh(ORIGIN_Y-z/RADIUS)))
    return ((lon-PROJECTION['lon'])*PROJECTION['east'],
            (PROJECTION['lat']-lat)*PROJECTION['north'])


def vertices(path):
    return [project(x, z) for x, z in zip(path[::2], path[1::2])]


def features(folder, filename, field):
    return json.loads((folder/(filename+'.json')).read_text(encoding='utf8'))[field]


def projected(points):
    x, z = points.astype(float).T
    lon = LONGITUDE + np.degrees(x/RADIUS)
    lat = np.degrees(np.arctan(np.sinh(ORIGIN_Y-z/RADIUS)))
    return np.column_stack(((lon-PROJECTION['lon'])*PROJECTION['east'],
                            (PROJECTION['lat']-lat)*PROJECTION['north']))
