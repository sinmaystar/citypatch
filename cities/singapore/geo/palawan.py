"""2 m littoral cells, clipped against the same OSM extract as the city.
This is an inferred beach profile. It is not a bathymetric chart."""
from read_sg import *
import json
window=shapely.box(-6912,2784,-6528,3104)
shore=project([b for k,t,b in vectors() if k=='W' and t.get('natural')=='coastline'])
islands=[g.intersection(window.buffer(8)) for g in shapely.polygonize(shore).geoms if g.intersects(window)]
p=shapely.union_all(islands)
lines=shapely.intersection(shapely.union_all(shore),window.buffer(8))
print('Coast in window',lines.length,'area',p.area)
a,z,b,d=map(int,window.bounds)
x,y=np.meshgrid(np.arange(a,b+1,2),np.arange(z,d+1,2))
mask=shapely.contains_xy(p,x,y)
D=shapely.distance(shapely.points(x,y),lines)*np.where(mask,1,-1)
for start in range(0,121,5):
    u=-6673.625-.72028*start;v=2913.125+.69369*start
    print(start,' ',np.round([D[int((v-.72*i-z)/2),int((u-.694*i-a)/2)] for i in [-12,-6,0,6,12]],1))
main=shapely.get_coordinates(lines)
print('Shore points',len(main))
s={'x':a,'z':z,'w':D.shape[1],'h':D.shape[0],'distance':(np.clip(D,-22,22)*10).round().astype(int).ravel().tolist()}
pathlib.Path('cities/singapore/art/sg-heritage/palawan-grid.json').write_text(json.dumps(s,separators=(',',':'))+'\n')
