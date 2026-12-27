"""Raffles Singapore. Editable metric study oriented towards Beach Road.
See design/SG-LANDMARKS.md. Positive b is the street, u towards Seah St.
"""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from raffles_arcade import *
from raffles_pool import poolTerrace,gardenSeats,skylight,grounds
clear()
h,f=monument(137869,'Raffles',.976,.197,52.387)
h.group['Reference']='Beach Road • footprint from OpenStreetMap contributors. Reconstructed vertical dimensions and furnishings.'
def envelope():
 upperwall(f,6)
 foot_arcade(f)
 for s in [-1,1]:
   wing(f,s)
   f.use(0,'Salon floors').box('dedbd05',s*11.051,11.393,-27.692,10.521,11.381,54.144)
   f.box('d7d5cb',s*16.738,10.332,-29.475,.542,12.237,55.116)
 f.use(0,'Main roof').box('747475',0,16.506,-29.127,33.582,.464,57.94)
 # Beach Road has a second tiled skirt below the ventilated ridge.
 hipped(f,0,-7.331,17.566,24.835,15.113,1.603,21.822,10.797,terra)
 f.use(0,'Roof vents').box('6450443',0,19.462,-7.331,21.779,.812,10.661)
 hipped(f,0,-7.331,19.917,23.154,12.173,BEACH_RIDGE-19.917,18.342,7.367,terra)
 f.use(1,'Eave').box('a06c543',0,19.826,-7.331,23.06,.173,12.184)
 for j in range(72):
    f.use(2,'Modillions').box('b68e743',(-35.5+j)*.316,19.673,-1.378,.134,.232,.364)
def plans():
 return [(n,f.p(*p),f.p(*t),l) for n,p,t,l in [
  ('beach',(.387,39.7,2.831),(0,0,10.13),29.336),
  ('porch',(.09,12.97,1.717),(0,1.786,6.643),12.237),
  ('pavilion',(26.81,33.74,2.751),(3.749,1.18,8.762),30.99),
  ('iron',(-8.435,10.927,1.688),(-1.461,4.279,4.263),22.19),
  ('threshold',(2.08,4.289,1.69),(2.08,-4.29,2.26),26.854),
  ('arrival',(1.76,-4.708,2.227),(.02,-20.03,6.196),17.731),
  ('tea',(2.973,-12.678,1.786),(3.798,-14.305,1.566),34.209),
  ('hall',(.129,-10.772,2.155),(0,-21.149,6.104),15.326),
  ('tearoom',(-4.979,-23.27,2.026),(.2,-12.117,7.315),19.787),
  ('palms',(55.668,-37.802,1.748),(17.231,-35.076,6.536),24.921),
  ('court',(28.579,-28.949,2.029),(56.922,-44.917,5.861),24.326),
  ('arcade',(54.611,-166.942,2.762),(44.698,-150.229,8.257),15.112),
  ('lawn',(28.823,-64.717,2.008),(62.724,-88.112,7.841),29.531),
  ('fret',(58.874,-168.695,2.907),(48.159,-148.852,9.652),25.967),
  ('wide',(58.874,-168.695,2.907),(51.629,-148.622,7.974),13.6),
  ('driveway',(30.188,-156.52,1.857),(56.698,-149.465,3.543),22.893),
  ('jubilee',(48.361,-177.522,2.531),(47.113,-151.227,9.981),25.678),
  ('pool',(-.482,-99.981,14.486),(-.417,-72.697,14.67),21.902),
  ('north',(-6.227,-78.296,12.12),(1.72,-96.336,12.967),21.444),
  ('lift',(-5.636,-72.661,13.784),(-.346,-95.34,11.934),18.11),
  ('veranda',(-8.593,-74.578,12.855),(.238,-94.67,12.929),24.674),
  ('steps',(.521,-30.584,2.089),(-.015,-35.143,2.162),22.37),
  ('high',(114.1,143.19,132.838),(20,-51,5.09),33.289)]]
envelope()
canopy(f)
rooftop(f)
lobby(f)
reception(f)
tea(f)
driveway(f)
frontplanting(f)
palms(f)
garden(f)
complex(f)
skylight(f)
poolTerrace(f)
gardenSeats(f)
illumination(f)
if '--bare' not in sys.argv:grounds(f)
save(h,'raffles',plans())
