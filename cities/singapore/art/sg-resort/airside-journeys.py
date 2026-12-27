"""Select two continuous loops for a fictional background animation.
Only exterior centreline geometry is used. No schedules or real flights.
"""
import json,sys,math,heapq
from collections import defaultdict
from pathlib import Path
import numpy as np
from shapely.geometry import Point,LineString
from scipy.interpolate import CubicSpline
from scipy.ndimage import gaussian_filter1d
folder=Path(__file__).resolve().parent
site=json.loads((folder/'airside-map.json').read_text())
edges=defaultdict(list)
def key(a):return tuple(np.round(np.array(a)/.12).astype(int))
def segments(path):return list(zip(path,path[1:]))
for j,(ref,path) in enumerate(site['taxiways']):
    for a,b in segments(path):
        if math.dist(a,b)<.08:continue
        for p,q in [(a,b),(b,a)]:
            edges[key(p)].append((p,q,j))
def unit(a,b):return (np.array(b)-a)/max(1e-4,math.dist(a,b))
def route(start,end,sign):
    src=site['taxiways'][start][1]
    dst=site['taxiways'][end][1]
    reach=key(dst[0])
    origin=key(src[-1])
    seed=(origin,start)
    paths={seed:([start],src)}
    best={seed:0}
    queue=[(0,seed)]
    while queue:
        cost,u=heapq.heappop(queue)
        if cost>best[u]:continue
        steps,rows=paths[u]
        d=unit(rows[-2],rows[-1])
        if u[0]==reach and np.dot(d,unit(*dst[0:2]))>.8:
            print('links',steps+[end])
            return rows+dst[1:]
        for a,b,j in edges[u[0]]:
            if not 290<sign*b[0]<839 or j==end:continue
            v=key(b),j
            q=np.dot(d,unit(a,b))
            if q<.763:continue
            weight=math.dist(a,b)+(1.-q)*138
            if cost+weight>=best.get(v,1e7):continue
            paths[v]=(steps+[j] if j!=steps[-1] else steps,rows+[b])
            best[v]=cost+weight
            heapq.heappush(queue,(cost+weight,v))
    print('failed',len(paths),'tried',sorted(set(k[1] for k in paths)))
    return []
def export(start,end,ref):
    sign=-1 if 'L' in ref else 1
    p=route(start,end,sign)
    if not p:return
    line=LineString(p)
    print('taxi metres',round(line.length),'bounds',list(map(round,line.bounds)))
    nearest=[]
    for n,k,(x,z),a,col,L in site['aircraft']:
        def point(u,v):return x+math.cos(a)*u-math.sin(a)*v,z+math.sin(a)*u+math.cos(a)*v
        wing=64.75 if L>40 else 35.81
        wings=[point(wing*.5*e,L*.605) for e in (-1,1)]
        occupied=LineString([wings[0],point(0,L*.41),wings[1],point(0,L)])
        nearest.append((line.distance(occupied),n))
    print('closest stand',min(nearest))
    return p
data=[export(4,193,'02L'),export(38,173,'02C')]
if all(data):(folder/'airside-taxi.json').write_text(json.dumps(data,separators=(',',':'))+'\n')

# The loops enter and leave beyond the draw distance. Timetables and
# speed curves are fictional, independent of any airline or live feed.
def ease(x):
    t=np.clip(x,0.,1.)
    return t*t*(3.-2.*t)
def renderTrace(P,western):
    runway=next(p for ref,w,p in site['runways'] if ('L' in ref)==western)
    south,north=sorted([runway[0],runway[-1]],key=lambda p:-p[1])
    a,b=np.array(south),np.array(north)
    direction=unit(a,b)
    start=np.array(P[0]);end=np.array(P[-1])
    distIn=float(np.dot(start-a,direction))
    fix=start-distIn*direction
    # Smooth the handover between the depicted centreline and the short
    # curved exit. Limit smoothing to 3.1 metres along a paved taxiway.
    xy=np.array([start-direction*270]+P+[end+direction*247])
    d=np.cumsum([0]+[math.dist(u,v) for u,v in segments(xy)])-270.
    apron=d[-2]
    travel=np.arange(-12632,apron+13995,.8)
    centre=np.array([np.interp(travel,d,xy[:,j]) for j in range(2)]).T
    entry=travel<0
    depart=travel>apron
    centre[entry]=start+direction*travel[entry,None]
    centre[depart]=end+direction*(travel[depart,None]-apron)
    centre=gaussian_filter1d(centre,4.,axis=0)
    centre[0]=centre[2]-(centre[3]-centre[2])*2
    delta=np.gradient(centre,axis=0)
    heading=np.unwrap(np.arctan2(delta[:,0],-delta[:,1]))
    curvature=np.abs(np.gradient(heading,travel))
    touch=-distIn+316.
    stop=apron+43.
    startRoll=travel-stop
    touchdown=travel-touch
    vr=1683.
    # Fixed-wing landing flare progressively reduces the rate of descent.
    # Front wheels contact later than the bogie. The reverse happens on
    # the departure roll. Curves and inflections are well inside the
    # terminal field, away from the off-stage join.
    elevation=4.-ease((centre[:,1]-1706.)/38.)*(2./3)+.066
    distance=np.maximum(-touchdown,0.)
    up=.058*distance*distance/np.maximum(1.,distance+99.)
    up+=np.maximum(0.,startRoll-vr)*(.037+.098*ease((startRoll-vr)/976.))
    elevation+=up
    touchdownPitch=.036+.053*ease((touchdown+297.)/277.)-.089*ease((touchdown-32.)/281.)
    outPitch=.195*ease((startRoll-vr+264.)/367.)-.061*ease((startRoll-vr-1167.)/1145.)
    pitch=touchdownPitch+outPitch
    belt=1.-ease((-touchdown-2690.)/2204.)-ease((startRoll-vr-316.)/549.)
    # Light crosswind corrections aloft, with a bank into each turn.
    drift=ease((-touchdown-1392.)/2000.)*np.sin((touchdown+612.)*.00171)*.0116
    q=curvature
    speed=np.minimum(np.sqrt(1.417/np.maximum(q,.00001)),15.81)
    speed[entry]=np.sqrt(np.maximum(24.5**2,72.5**2-2.*1.384*np.maximum(0.,touchdown[entry])))
    post=travel>apron+13.
    speed[post]=np.sqrt(2*1.956*np.maximum(0.,startRoll[post])+1.45**2)
    speed[post]=np.minimum(142.,speed[post])
    for j in range(1,len(speed)):
        speed[j]=min(speed[j],math.sqrt(speed[j-1]**2+2*.8*(1.964 if startRoll[j]>0 else .912)))
    for j in range(len(speed)-2,-1,-1):
        speed[j]=min(speed[j],math.sqrt(speed[j+1]**2+2*.8*1.638))
    speed=gaussian_filter1d(speed,4.71)
    step=.8/(.5*(speed[1:]+speed[:-1]))
    seconds=np.cumsum(np.r_[0,step])
    heading=gaussian_filter1d(heading,5.)
    at=lambda v:float(np.interp(v,travel,seconds))
    times=dict(arrival=at(touch),turn=at(0.),taxi=at(apron*.5),lineup=at(stop),depart=at(stop+vr),duration=float(seconds[-1]))
    # Time samples carry a tangent to the flight curve, enabling cubic
    # Hermite interpolation at runtime without a variable-size solver.
    stepT=.32
    st=np.linspace(0.,seconds[-1],round(seconds[-1]/stepT)+1)
    res=np.array([np.interp(st,seconds,x) for x in (centre[:,0],elevation,centre[:,1],heading,pitch,drift,belt)]).T
    res[:,:3]=np.round(res[:,:3],4)
    res[:,3:]=np.round(res[:,3:],6)
    print('events',{k:round(v,1) for k,v in times.items()})
    print('sample count',len(st),'minimum taxi speed',round(np.min(speed),2),'m/s')
    return dict(events=times,frames=res.tolist())
if all(data):
    tracks=[renderTrace(p,j==0) for j,p in enumerate(data)]
    (folder/'airside-motion.json').write_text(json.dumps(tracks,separators=(',',':'))+'\n')
