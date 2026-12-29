"""Restore district roads, paths and street furniture from a second OSM extract."""
from collections import Counter
import json
import re

import numpy as np
import osmium
import shapely as sh
from scipy.spatial import cKDTree

from axes import HERE, NORTH, PROJECTION, SIZE, WEST
from join import connect
from routes import OUTER, label, sections

FILE = 'xian-regional-20261219.osm.pbf'
# Road class, default paved width in metres. Lane and width tags override it.
PAVING = {
    'motorway':(16, 11.), 'trunk':(16, 10.4), 'motorway_link':(16, 5.6), 'trunk_link':(16, 5.1),
    'primary':(17, 12.4), 'secondary':(17, 10.5), 'tertiary':(17, 7.4),
    'primary_link':(17, 5.), 'secondary_link':(17, 5.), 'tertiary_link':(17, 4.6),
    'residential':(18, 5.7), 'unclassified':(18, 5.1), 'busway':(18, 4.1),
    'service':(19, 4.), 'living_street':(19, 4.3), 'track':(19, 3.),
    'path':(20, 1.55), 'footway':(20, 2.1), 'pedestrian':(20, 4.2),
    'cycleway':(20, 2.65), 'steps':(20, 2.)
}
POINT = {'bus_stop':24, 'traffic_signals':25, 'crossing':26}


def location(p):
    return ((p.lon-PROJECTION['lon'])*PROJECTION['east'],
            (PROJECTION['lat']-p.lat)*PROJECTION['north'])


def numeric(tag):
    match = re.fullmatch(r'\s*(\d+(?:\.\d+)?)\s*m?\s*', tag or '')
    return float(match[1]) if match else None


def profile(tag):
    kind = tag['highway']
    typ, guess = PAVING[kind]
    lanes = numeric(tag.get('lanes'))
    if lanes and typ<=18:
        guess = min(26., lanes*3.21+1.05)
    width = max(1.1, min(28., numeric(tag.get('width')) or guess))
    layer = int(tag['layer']) if re.fullmatch(r'-?\d+', tag.get('layer','')) else 0
    bridge = tag.get('bridge','no')!='no'
    tunnel = layer<0 or tag.get('tunnel','no')!='no'
    reverse = tag.get('oneway')=='-1'
    direct = reverse or tag.get('oneway') in ('true','yes','1') or tag.get('junction')=='roundabout'
    flags = int(bridge)+2*int(tunnel)+4*int(direct)+8*(kind=='cycleway')+16*(kind=='steps')
    return typ, flags, round(width, 1), min(25,max(0,layer)), label(tag.get('name:zh') or tag.get('name')), reverse


def read_network(folder):
    # The airport supplies its own concourse floors, service drives and
    # elevated walks. New centre lines there would cut away their buildings.
    field = sh.Polygon(json.loads((HERE/'airside.json').read_text())['boundary'])
    sh.prepare(field)
    surface = sh.difference(OUTER, field)
    sh.prepare(surface)
    data = osmium.FileProcessor(folder/FILE).with_locations()
    data.with_filter(osmium.filter.KeyFilter('highway','natural','route'))
    platforms, routes, points, ways = {}, {}, [], []
    for f in data:
        if f.is_relation():
            if f.tags.get('route')=='bus' and f.tags.get('ref'):
                for m in f.members:
                    if m.type=='n' and m.role.startswith('platform'):
                        routes.setdefault(m.ref, set()).add(f.tags['ref'])
            continue
        kind = f.tags.get('highway')
        if f.is_node():
            x,z = location(f)
            if not WEST<=x<WEST+SIZE or not NORTH<=z<NORTH+SIZE:
                continue
            if kind=='bus_stop':
                platforms[f.id]=(x,z,dict(f.tags))
            if (abs(x)<20480 and abs(z)<16384) or sh.contains_xy(field,x,z):
                continue
            code = POINT.get(kind)
            if not code and f.tags.get('natural')=='tree':
                code = 28
            if code and f.tags.get('crossing')!='unmarked':
                points.append((code,round(8*x),round(8*z)))
            continue
        if not f.is_way() or kind not in PAVING:
            continue
        tag = dict(f.tags)
        if tag.get('access') in ('private','no','customers') or tag.get('area')=='yes':
            continue
        if tag.get('service') in ('driveway','parking_aisle') or tag.get('indoor')=='yes':
            continue
        p = [location(n) for n in f.nodes if n.location.valid()]
        if len(p)<2 or len(p)!=len(f.nodes) or all(abs(x)<20480 and abs(z)<16384 for x,z in p):
            continue
        typ, flags, width, layer, name, reverse = profile(tag)
        line = sh.LineString(p[::-1] if reverse else p)
        clip = OUTER if typ<=17 else surface
        if not clip.intersects(line):
            continue
        parts = [line] if clip.contains(line) else sh.get_parts(line.intersection(clip))
        for way in parts:
            if way.geom_type=='LineString' and way.length>=.65:
                ways.append(((typ, flags, width, layer, name),sh.get_coordinates(way)))
    stops=[]
    for ident,(x,z,tags) in platforms.items():
        network = tags.get('network','')
        names = [t for t in re.split(r'[，、,;；\s]+',network)
                 if re.fullmatch(r'[A-Za-z]?\d{1,4}[A-Za-z]?路?',t)]
        refs = list(dict.fromkeys([s.rstrip('路') for s in names]+sorted(routes.get(ident,()))))
        canopy = {'yes':1,'no':-1}.get(tags.get('shelter'),0)
        stops.append([round(8*x),round(8*z),label(tags.get('name:zh') or tags.get('name')),
                      canopy,label(' '.join(refs))])
    return ways, points, stops


def segments(paths):
    # Each midpoint represents up to six metres of source way. Splitting
    # for comparison must not add thousands of false navigation vertices.
    a = np.concatenate([p[:-1] for p in paths])
    b = np.concatenate([p[1:] for p in paths])
    path = np.repeat(np.arange(len(paths)),[len(p)-1 for p in paths])
    delta = b-a
    count = np.maximum(1,np.ceil(np.hypot(*delta.T)/6)).astype(int)
    edge = np.repeat(np.arange(len(a)), count)
    t = (np.arange(len(edge))-np.repeat(np.cumsum(count)-count,count)+.5)/count[edge]
    step = delta[edge]/count[edge,None]
    return a[edge]+delta[edge]*t[:,None], step, path[edge], edge, count


def duplicate(candidates, prior):
    # Require agreement along the carriageway. A footbridge across a
    # dual carriageway is neither of the roads underneath it.
    dims = np.array([row[:3] for row,_ in candidates])
    old = np.array([row[:3] for row in prior])
    q, axis, parent, source_edge, _ = segments([p for *_,p in prior])
    tree = cKDTree(q)
    unit = axis/np.maximum(.01,np.linalg.norm(axis,axis=1))[:,None]
    p, step, key, edge, count = segments([p for _,p in candidates])
    length = np.linalg.norm(step,axis=1)
    direction = step/np.maximum(.01,length[:,None])
    distance, match = tree.query(p, k=3, distance_upper_bound=6.3)
    covered = np.zeros(len(p),bool)
    for j in range(3):
        sample = np.flatnonzero((distance[:,j]<6.3)&~covered)
        close = match[sample,j]
        delta = p[sample]-q[close]
        u = unit[close]
        off = np.abs(delta[:,0]*u[:,1]-delta[:,1]*u[:,0])
        along = np.abs(np.sum(u*delta,axis=1))-.5*np.linalg.norm(axis[close],axis=1)
        angle = np.abs(np.sum(direction[sample]*u,axis=1))
        a,b = old[parent[close]],dims[key[sample]]
        road = (a[:,0]!=20)&(b[:,0]!=20)
        radius = np.where(road,np.clip(.42*np.minimum(a[:,2],b[:,2]),2.6,4.8),1.55)
        same = (a[:,1].astype(int)&2)==(b[:,1].astype(int)&2)
        hit = (angle>.902)&(off<radius)&(along<1.88)&same
        covered[sample[hit]]=True
    # Retain full OSM edges at any join. This preserves route identifiers
    # shared with other ways in the new extract.
    shares = np.bincount(edge,weights=covered)/count
    covered = np.split(shares>=.55,np.cumsum([len(p)-1 for _,p in candidates])[:-1])
    return covered, tree, parent, source_edge


def additions(ways, labels, candidates, stats):
    indices = [k for k,row in enumerate(ways) if 16<=row[0]<=20 and
               ((np.abs(row[3][:,0])>20448).any() or (np.abs(row[3][:,1])>16352).any())]
    prior = [ways[k] for k in indices]
    nodes = cKDTree(np.unique(np.concatenate([p for _,flags,_,p in prior if not flags&3]),axis=0))
    match = duplicate(candidates,prior)
    joined, stats['addedJunctions'] = connect(ways, labels, indices, candidates, *match)
    covered = match[0]
    keys = set()
    for (attrs, points),matched in zip(candidates,covered):
        if matched.all():
            continue
        degree = np.diff(np.r_[True,matched,True].astype(np.int8))
        for i,j in zip(np.flatnonzero(degree==-1),np.flatnonzero(degree==1)):
            p = points[i:j+1].copy()
            if (i or j<len(matched)) and np.linalg.norm(np.diff(p,axis=0),axis=1).sum()<8.:
                continue
            typ,flags,width,layer,name = attrs
            if not flags&3:
                # Shared vertices drive the game graph. Small reprojection
                # discrepancies should not create dead ends at junctions.
                dist,near = nodes.query(p,distance_upper_bound=1.25)
                join = dist<1.25
                p[join] = nodes.data[near[join]]
                for k, vertex in enumerate(points[i:j+1]):
                    tie = joined.get(tuple(vertex))
                    if tie is not None:
                        p[k] = tie
                        join[k] = True
                stats['rejoinedVertices'] += int(join.sum())
            line = np.rint(p*8).astype(int).tolist()
            for span in sections(line):
                key = typ, tuple(map(tuple, span))
                if key in keys or (typ, key[1][::-1]) in keys:
                    continue
                keys.add(key)
                yield (typ, flags, width, layer, name), span


def supplement(folder, ways, book, labels):
    lines, points, stops = read_network(folder)
    stats = Counter()
    metres = 0.
    supplement = list(additions(ways, labels, lines, stats))
    for k, (layer,name) in labels.items():
        typ, flags, width, path = ways[k]
        book.add(typ, flags, width, layer, name, np.rint(path*8).astype(int).tolist())
    for attrs, span in supplement:
        book.add(*attrs,span)
        path = np.asarray(span)*.125
        metres += np.linalg.norm(np.diff(path,axis=0),axis=1).sum()
        ways.append((*attrs[:3],path))
        stats['sections']+=1
    stats['lengthMetres']=round(metres)
    book.points=sorted(set(points))
    for code,x,z in book.points:
        stats['type'+str(code)]+=1
    stats['platforms']=len(stops)
    print('additional roads and stops',stats,flush=True)
    return dict(stats),json.dumps(stops,ensure_ascii=False,separators=(',',':')).encode()
