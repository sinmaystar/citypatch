"""Collect mapped public courtyards and play areas in metre coordinates."""
from pathlib import Path
from collections import Counter
import pickle,osmium as osm,shapely as sh
D=Path('test/output/geo')
PBF=D/'city.osm.pbf'
CACHE=D/'courtyard-v3.pickle'

def fields():
    if CACHE.exists() and CACHE.stat().st_mtime>PBF.stat().st_mtime:
        return pickle.load(CACHE.open('rb'))
    shapes=[]
    wkb=osm.geom.WKBFactory()
    for item in osm.FileProcessor(str(PBF)).with_locations().with_areas():
        if not item.is_area():continue
        t=item.tags
        if t.get('building','no')!='no' or t.get('layer','0') not in ('0','0.0','ground') or t.get('level','0') not in ('0','0.0','ground') or t.get('location') in ('underground','roof','rooftop') or t.get('indoor','no')!='no' or t.get('tunnel','no')!='no':continue
        a,l,s,u=t.get('amenity',''),t.get('leisure',''),t.get('sport',''),t.get('landuse','')
        if a in ('school','childcare','fuel','kindergarten','college','bus_station','university','hospital'):kind='compound'
        elif a in ('parking','parking_space') and t.get('parking','surface') in ('surface','street_side','lane'):kind='parking'
        elif l=='playground':kind='play'
        elif l=='fitness_station':kind='fitness'
        elif l=='pitch' and s in ('basketball','badminton','tennis','multi','futsal','netball','soccer','volleyball'):kind=s
        elif l in ('pitch','track','swimming_pool','sports_centre') or t.get('place')=='square' or t.get('highway')=='pedestrian' or u in ('industrial','commercial','retail','construction','railway'):kind='compound'
        elif u=='residential':kind='residential'
        elif u in ('grass','meadow') or l in ('park','garden'):kind='lawn'
        else:continue
        try:
            raw=sh.from_wkb(wkb.create_multipolygon(item))
            geom=sh.transform(raw,lambda p:(p-[103.882,1.275])*[111290,-110575]).buffer(0).simplify(.167)
        except Exception:continue
        oid=item.orig_id()*(1 if item.from_way() else -1)
        for g in sh.get_parts(geom):
            if g.is_empty or g.area<7:continue
            if g.bounds[0]>15800 or g.bounds[2]<-28100 or g.bounds[1]>4500 or g.bounds[3]<-20800:continue
            shapes.append((oid,kind,g))
    pickle.dump(shapes,CACHE.open('wb'))
    return shapes
if __name__=='__main__':
    out=fields()
    print(len(out),Counter(k for _,k,g in out))
    p=sh.Point(-3741,-6971)
    for oid,k,g in out:
        if p.distance(g)<185: print(oid,k,list(map(round,g.bounds)),round(g.area))
