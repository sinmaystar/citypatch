"""Read CityPatch's shipped survey without WebGL, NumPy or the game engine."""
import argparse
import gzip
import json
from pathlib import Path
import struct

HERE = Path(__file__).resolve().parent
projection = None
HEAD = struct.Struct('<BBHHHHii')
POINT = struct.Struct('<Bii')
PAIR = struct.Struct('<hh')

def geographic(e, s):
    return [round(projection["lon"] + e / (8 * projection["east"]), 8),
            round(projection["lat"] - s / (8 * projection["north"]), 8)]


def records(data, count, k, names, name):
    for idx in range(count):
        typ, flags, h, bot, label, n, x, z = HEAD.unpack_from(data,k)
        k += HEAD.size
        end = k+(n-1)*PAIR.size
        assert n and 0 <= label < len(names)
        if name in names[label].casefold():
            points = [geographic(x,z)]
            while k < end:
                dx, dz = PAIR.unpack_from(data,k)
                k += PAIR.size
                x += dx
                z += dz
                points.append(geographic(x,z))
            prop = dict(typeCode=typ, flags=flags, name=names[label])
            if typ < 16:
                prop.update(height_m=h/10,base_m=bot/10)
                if points[-1] != points[0]:
                    points.append(points[0])
                # One ring per stored building part. Preserve the outer ring
                # winding rule on the north-positive GeoJSON axis.
                if sum(a[0]*b[1]-a[1]*b[0] for a,b in zip(points,points[1:]))<0:
                    points.reverse()
                geo = dict(type='Polygon', coordinates=[points])
            else:
                prop.update(width_m=h/10,layer=bot/10)
                geo = dict(type='LineString', coordinates=points)
            yield dict(type='Feature', id=idx, properties=prop, geometry=geo)
        k = end

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--folder',type=Path,default=HERE,help='city directory, defaults to this reader’s directory')
    ap.add_argument('--name',default='',help='case-insensitive substring')
    ap.add_argument('--out',type=Path,help='new GeoJSON filename')
    args = ap.parse_args()
    global projection
    meta = json.loads((args.folder/'survey.json').read_text(encoding='utf8'))
    projection = meta["projection"]
    data = gzip.decompress((args.folder/'survey.bin.gz').read_bytes())
    k = 2*meta["grid"]["width"]*meta["grid"]["height"]
    n,np = struct.unpack_from('<II',data,k)
    k += 8
    start = k
    buildings = vertices = 0
    for _ in range(n):
        buildings += data[k]<16
        count = struct.unpack_from('<H',data,k+8)[0]
        assert count>0
        vertices += count
        k += HEAD.size+(count-1)*PAIR.size
    names, places = json.loads(data[k+np*POINT.size:])
    summary = dict(buildings=buildings,ways=n-buildings,vertices=vertices,
                   points=np,names=len(names)-1,destinations=len(places))
    ref = json.loads((args.folder/'stats.json').read_text())
    for key in ['buildings','ways','points','names','destinations']:
        if summary[key]!=ref[key]:
            raise ValueError((key,summary[key],ref[key]))
    print(json.dumps(summary))
    if not args.out:
        return
    with args.out.open('x',encoding='utf-8') as stream:
        stream.write('{"type":"FeatureCollection","attribution":"© OpenStreetMap contributors, ODbL 1.0. See README.md","features":[')
        total = 0
        def emit(feature):
            nonlocal total
            if total:
                stream.write(',')
            stream.write(chr(10)+json.dumps(feature,ensure_ascii=False,separators=(',',':')))
            total += 1
        for item in records(data,n,start,names,args.name.casefold()):
            emit(item)
        if not args.name:
            for i in range(np):
                typ,x,z = POINT.unpack_from(data,k+i*POINT.size)
                emit(dict(type='Feature',id=n+i,properties=dict(pointCode=typ),
                          geometry=dict(type='Point',coordinates=geographic(x,z))))
        stream.write(']}'+chr(10))
    print('Exported',total,'features to',args.out)

if __name__=='__main__':
    main()
