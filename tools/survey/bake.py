"""Compile a CityPatch survey. The input directory holds sources/region.json.

    python tools/survey/bake.py cities/<id> /path/to/extract.osm.pbf [--fetch]
"""
import argparse
from collections import Counter
import gzip
import hashlib
import json
from math import cos, sin, ceil, hypot, floor
from pathlib import Path
import re
import struct
from time import monotonic

import numpy as np
from PIL import Image, ImageDraw
from shapely import line_merge
from shapely.geometry import MultiLineString, Polygon
from scipy.ndimage import gaussian_filter, distance_transform_cdt

from extract import cache_features, features
from terrain import terrain

# Way and feature codes match src/engine/survey/data.js and read.py.
LABEL = re.compile(r"[\x00-\x1f<>]")
NUMBER = re.compile(r"-?\d+(?:\.\d+)?")


def label(tags):
    name = tags.get("name:zh") or tags.get("name") or tags.get("name:en", "")
    return LABEL.sub("", name)[:110].strip()


def number(value, default=0):
    match = NUMBER.search(value or "")
    return float(match[0]) if match else default


def building(tags, points, stats):
    kind = tags.get("building:part") or tags.get("building")
    if kind in ("no", "demolished", "construction", "underground") or number(tags.get("layer")) < 0:
        return
    ring = points[:-1]
    if len(ring) < 3:
        return
    x, z = ring[0]
    area = abs(sum((a[0] - x)*(b[1] - z) - (b[0] - x)*(a[1] - z)
                   for a,b in zip(points, points[1:]))) / 128
    if area < 3:
        return
    code = (5 if kind in ("roof", "canopy") else
            4 if kind in ("industrial", "warehouse", "parking", "garage") else
            3 if kind in ("commercial", "office", "hotel", "retail", "public", "hospital") else
            2 if kind in ("residential", "apartments", "dormitory") or area > 360 else 1)
    top = number(tags.get("height"))
    floors = number(tags.get("building:levels"))
    base = max(0, number(tags.get("min_height"), number(tags.get("building:min_level")) * 3.12))
    flags = 2 * int("building:part" in tags)
    if top > 0:
        stats["height"] += 1
        flags |= 4
    elif floors > 0:
        top = floors * (3.6 if code == 3 else 3.08) + .55
        stats["levels"] += 1
        flags |= 4
    else:
        stats["estimated"] += 1
        key = abs(x*229+z*181) % 1267 / 1267
        top = [0, 4.1+key*5.4, 10+key*26, 12+key*25, 7+key*9, 3.8][code]
        if area < 42:
            top = min(top, 4.8)
    if top > 26 and code == 1:
        code = 2
    return code, flags, min(1000,max(2.4,base+1,top)), min(base,999), ring


def way(tags):
    h = tags.get("highway","")
    pier = tags.get("man_made") == "pier"
    if tags.get("area") == "yes":
        return
    if h in ("motorway","trunk"):
        code, width = 16, 12.4
    elif h in ("primary","secondary","tertiary"):
        code, width = 17, 9.8
    elif h in ("residential","unclassified","living_street","road","busway") or h.endswith("_link"):
        code, width = 18, 6.4
    elif h in ("footway","pedestrian","path","cycleway","steps","bridleway","track","corridor") or pier:
        code, width = 20, 4.3 if pier else 2.1
    elif tags.get("aeroway") in ("runway","taxiway"):
        code, width = 21, 58 if tags["aeroway"] == "runway" else 22
    elif tags.get("railway") in ("rail","light_rail","subway","monorail","tram"):
        code, width = 22, 3.5
    elif h in ("service","escape","bus_stop"):
        code, width = 19, 4.5
    else:
        return
    if code <= 18 and "lanes" in tags:
        width = max(4.1,min(26,3.2*number(tags["lanes"])+1.1))
    width = min(66,max(1,number(tags.get("width"),width)))
    bridge = tags.get("bridge","no") != "no" or pier
    tunnel = tags.get("tunnel","no") != "no" or number(tags.get("layer")) < 0 or h == "corridor"
    one = tags.get("oneway","yes" if h == "motorway" or tags.get("junction") == "roundabout" else "")
    flags = (int(bridge) + 2*int(tunnel) + 4*int(one in ("1","yes","true","-1")) +
             8*int(h=="cycleway") + 16*int(h=="steps") + 32*int(pier))
    return code, flags, width, min(25,max(0,number(tags.get("layer"),1 if bridge else 0)))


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


class Survey:
    def __init__(self, config):
        self.stats = Counter()
        self.names = {"":0}
        self.destinations = {}
        self.segments = []
        self.points = []
        self.piers = []
        self.coast = []
        self.grid = config["grid"]
        self.origin = self.grid["x"], self.grid["z"]
        self.size = self.grid["width"], self.grid["height"]
        self.step = self.grid["step"]
        self.landuse = Image.new("L",self.size)
        self.paint = ImageDraw.Draw(self.landuse)
        self.patterns = []
        self.config = config
        self.routes = {}

    def inside(self,x,z):
        return (0 <= x/8-self.origin[0] < self.size[0]*self.step and
                0 <= z/8-self.origin[1] < self.size[1]*self.step)

    def pixels(self,ring):
        x,z = self.origin
        s = self.step
        return [(round((i/8-x)/s), round((j/8-z)/s)) for i,j in ring]

    def push(self, typ, flags, top, base, ring, name):
        x,z = ring[0]
        if not all(self.inside(i,j) for i,j in ring):
            self.stats["outside"] += 1
            return
        if name not in self.names and len(self.names) >= 65535:
            raise ValueError("Name table full. Narrow the survey or reduce label categories.")
        idx = self.names.setdefault(name,len(self.names))
        pack = struct.pack("<BBHHHHii",typ,flags,round(top*10),round(base*10),idx,len(ring),x,z)
        delta = [v for a,b in zip(ring,ring[1:]) for v in (b[0]-a[0],b[1]-a[1])]
        if max(map(abs,delta)) > 32767:
            raise ValueError("Edge too long to quantise")
        cx = sum(a for a,b in ring)/len(ring)/8
        cz = sum(b for a,b in ring)/len(ring)/8
        tile = floor(cx/256)+4096*floor(cz/256)
        self.segments.append((tile,pack+struct.pack("<"+"h"*len(delta),*delta)))
        if typ<16 and name:
            self.destinations.setdefault(name,[round(cx),round(cz)])
        self.stats["buildings" if typ<16 else "ways"] += 1
        self.stats[f"type{typ}"] += 1

    def add(self, kind, oid, t, points, holes):
        if kind == "point":
            x,z = points
            if not self.inside(x,z):
                return
            code = {"bus_stop":24,"traffic_signals":25,"crossing":26}.get(
                t.get("highway"),27 if "station" in t else 28 if t.get("natural")=="tree" else 0)
            if code:
                self.points.append(struct.pack("<Bii",code,x,z))
            if ("place" in t or "station" in t or "tourism" in t or t.get("amenity")=="ferry_terminal") and label(t):
                self.destinations[label(t)] = [round(x/8),round(z/8)]
            return
        if len(points)<2:
            return
        if kind == "shore":
            self.coast.append(points)
            return
        if self.config.get("inland"):
            # A province extract can be hundreds of times larger than the
            # playable window. Retain long lines crossing its edges.
            x,z = points[0]
            X,Z = self.origin
            margin = 1200
            if (x/8 < X-margin or z/8 < Z-margin or x/8 > X+self.size[0]*self.step+margin or
                    z/8 > Z+self.size[1]*self.step+margin) and not any(self.inside(*p) for p in points):
                return
        if kind == "way":
            if t.get("route")=="ferry" or t.get("aeroway")=="runway":
                self.routes[oid] = [label(t),points]
            profile = way(t)
            if profile:
                if t.get("oneway") == "-1":
                    points.reverse()
                before = self.stats["ways"]
                for segment in sections(points):
                    self.push(*profile,segment,label(t))
                if profile[0] <= 19 and self.stats["ways"] > before:
                    self.stats["sourceRoadWays"] += 1
            return
        if kind != "area" or len(points)<4:
            return
        if "building" in t or "building:part" in t:
            if not self.inside(*points[0]):
                return
            result = building(t,points,self.stats)
            if result:
                self.push(*result,label(t))
            return
        if t.get("man_made")=="pier":
            self.piers.append(points)
            return
        tag = t.get("natural")
        use = t.get("landuse")
        code = (6 if t.get("aeroway")=="aerodrome" else
                3 if tag in ("wood","scrub","heath") or use=="forest" else
                4 if tag in ("beach","sand") else
                1 if tag in ("grassland","meadow") or use in ("grass","meadow") or
                  t.get("leisure") in ("park","garden","playground","pitch","golf_course") else
                2 if use in ("commercial","residential","industrial","retail","construction") else
                5 if tag=="water" and t.get("water") not in ("sea","ocean") else 0)
        if code:
            self.patterns.append((code,points,holes))

    def footprint(self):
        mask = Image.new("L", self.size)
        draw = ImageDraw.Draw(mask)
        rings = line_merge(MultiLineString(self.coast))
        closures = self.config.get("shoreClosures", [])
        for line in (() if self.config.get('inland') else getattr(rings, 'geoms', [rings])):
            pts = list(line.coords)
            if not line.is_closed:
                for patch in closures:
                    start, end = [(x/8,z/8) for x,z in (pts[-1],pts[0])]
                    if hypot(start[0]-patch["from"][0],start[1]-patch["from"][1])<2 and hypot(
                            end[0]-patch["to"][0],end[1]-patch["to"][1])<2:
                        pts += [(x*8,z*8) for x,z in patch["via"]]
                        break
                else:
                    if hypot(pts[0][0]-pts[-1][0],pts[0][1]-pts[-1][1]) > 800:
                        raise ValueError(f"Supply shoreClosures for {pts[-1]} → {pts[0]}")
            if len(pts)>=3 and Polygon(pts).area>=256:
                draw.polygon(self.pixels(pts),fill=1)
        for pier in self.piers:
            draw.polygon(self.pixels(pier),fill=1)
        for code,ring,holes in sorted(self.patterns,key=lambda r: -len(r[1])):
            self.paint.polygon(self.pixels(ring),fill=code)
            for hole in holes:
                if len(hole)>=3:
                    self.paint.polygon(self.pixels(hole),fill=0)
        return np.array(mask,dtype=bool)

    def raster(self,heights):
        mask = self.footprint()
        if self.config.get("inland"):
            mask[:] = True
        if not mask.any():
            raise ValueError("No land. Use a coastal extract or declare an inland region.")
        kind = np.array(self.landuse)
        # Altitude is not a land-use class. A high plateau can be densely
        # urban. Infer untagged hillside vegetation only on steep relief.
        from scipy.ndimage import minimum_filter, maximum_filter
        coarse = heights[::8, ::8]
        relief = maximum_filter(coarse, size=5) - minimum_filter(coarse, size=5)
        slope = np.repeat(np.repeat(relief > 28,8,axis=0),8,axis=1)[:kind.shape[0],:kind.shape[1]]
        kind[kind==0] = np.where(slope[kind==0],3,2)
        kind[~mask] = 0
        d = None if mask.all() else distance_transform_cdt(mask,metric="taxicab")
        # Refine the bank, remove rooftop spikes and keep viewpoints on
        # continuous grade. Shore and runway shelves are game surfaces.
        heights = np.clip(heights,2,971)
        if d is not None:
            heights = np.where(d<3,2.5,heights)
            heights = np.minimum(heights,2.5+np.maximum(d-3,0)*3.3)
        heights = gaussian_filter(heights.astype(np.float32),1.2)
        for shelf in self.config.get("terraces",[]):
            yaw = shelf["yaw"]
            radius = max(shelf["width"],shelf["depth"])+shelf["margin"]
            x0,z0 = shelf["x"]-self.origin[0], shelf["z"]-self.origin[1]
            xs = slice(max(0,int((x0-radius)/self.step)),int((x0+radius)/self.step))
            zs = slice(max(0,int((z0-radius)/self.step)),int((z0+radius)/self.step))
            x = np.arange(self.size[0])[xs]*self.step-x0
            z = np.arange(self.size[1])[zs,None]*self.step-z0
            dx = np.abs(cos(yaw)*x+sin(yaw)*z)-shelf["width"]*.5
            dz = np.abs(cos(yaw)*z-sin(yaw)*x)-shelf["depth"]*.5
            blend = np.clip(np.maximum(dx,dz) / shelf["margin"],0,1)
            heights[zs,xs] = shelf["level"]+(heights[zs,xs]-shelf["level"])*blend*blend*(3-2*blend)
        dem = np.rint(np.where(heights<=15,heights*2,30+(heights-15)/4.25)).astype('u1')
        if d is not None:
            depth = distance_transform_cdt(~mask,metric="taxicab")
            dem[~mask] = np.minimum(depth[~mask]*5+17,205).astype('u1')
        self.stats["landCells"] = int(mask.sum())
        self.stats["cover"] = np.bincount(kind.ravel()).tolist()
        self.stats["maxHeightM"] = float(heights.max())
        return dem,kind

    def write(self, folder, dem, kind):
        target = folder / "survey.bin.gz"
        with target.open("wb") as raw, gzip.GzipFile(fileobj=raw,mode="wb",filename="",mtime=0,compresslevel=7) as f:
            f.write(dem.tobytes())
            f.write(kind.tobytes())
            f.write(struct.pack("<II",len(self.segments),len(self.points)))
            for _,data in sorted(self.segments,key=lambda item:item[0]):
                f.write(data)
            f.write(b"".join(self.points))
            f.write(json.dumps([list(self.names),self.destinations],ensure_ascii=False,separators=(",",":")).encode())
        self.stats["names"] = len(self.names)-1
        self.stats["destinations"] = len(self.destinations)
        self.stats["points"] = len(self.points)
        self.stats["tiles"] = len(set(k for k,_ in self.segments))
        write_json(folder/"stats.json",dict(self.stats))
        write_json(folder/"survey.json",{
            "version":1,"projection":self.config["projection"],"grid":self.grid,
            "sha256":hashlib.sha256(target.read_bytes()).hexdigest()
        })
        print(target, target.stat().st_size, dict(self.stats))


def write_json(path,data):
    path.write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n",encoding="utf8")


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("folder",type=Path)
    cli.add_argument("pbf",type=Path)
    cli.add_argument("--fetch",action="store_true")
    cli.add_argument("--cache",type=Path,default=Path(".cache/survey"))
    args = cli.parse_args()
    config = json.loads((args.folder / "sources/region.json").read_text())
    start = monotonic()
    extract = cache_features(config,args.pbf,args.cache)
    heights,tiles = terrain(config,args.cache,args.fetch)
    terrain_path = args.folder/"sources/terrain.json"
    if terrain_path.exists() and json.loads(terrain_path.read_text()) != tiles:
        raise ValueError("Terrain tile hashes changed. Review attribution and set aside the old terrain.json to rebake.")
    write_json(terrain_path,tiles)
    region = Survey(config)
    for row in features(extract):
        region.add(*row)
    print("Mapped", round(monotonic()-start,2), flush=True)
    dem,kind = region.raster(heights)
    region.write(args.folder,dem,kind)
    write_json(args.cache/(args.folder.name+"-routes.json"),region.routes)
    print("Elapsed",round(monotonic()-start,2))


if __name__ == "__main__":
    main()
