"""Blender 5. Editable model and streamed mesh for the public memorial."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from kranji_field import *
clear()
h=House('Kranji',D[22464])
h.group['Basis']='Singapore Memorial • OSM 851996693–5 • Colin St Clair Oakes • dimensions from NLB and photographic estimates'
X,Z=site['origin'][:2]
f=Edge(h,(X-h.x,h.z-Z),(X-h.x+cos(site['angle']),h.z-Z+sin(site['angle'])))
wingedMemorial(f);arrival(f);lawn(f);surrounds(f)
if '--empty' not in sys.argv:gardenRows(f)
if '--bare' not in sys.argv:backdrop(f)
def views():
 return [(n,f.p(*a),f.p(*b),l) for n,a,b,l in [
 ('petals',(-.438,8.11,2.068),(.038,6.718,1.645),41.391),
 ('tablet',(.387,9.761,2.73),(.283,6.256,2.891),21.836),
 ('north',(-2.57,42.65,0),(0,10,5.43),19.8),
 ('dedication',(-2.19,15.076,2.92),(1,4.981,3.547),16.46),
 ('cross',(2.74,15.514,2.543),(-.684,32.6,1.599),22.64),
 ('fin',(-7.707,19.84,2.585),(-1.047,1.371,11.112),19.766),
 ('wing',(-32.81,17.3,2.2),(-14.44,.718,4.567),21.86),
 ('colonnade',(-3.21,4.091,2.996),(-2.622,-6.05,3.21),20.54),
 ('portal',(.23,101.868,-2.877),(.4,115,-2.287),17.996),
 ('stone',(5.613,133.11,-5.02),(.17,122.3,-4.7),21.557),
 ('lawn',(-2.261,100.6,-2.687),(.92,21.191,3.81),24.23),
 ('plan',(.265,21.043,63.882),(0,16.1,-1.522),26.77),
 ('orchard',(-16.527,58.947,-.959),(-8.522,9.864,5.622),32.31)
 ]]
h.backdrop=-11
save(h,'kranji',views())

