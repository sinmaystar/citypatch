"""Southernmost Point, Palawan Beach. See design/SG-PALAWAN.md."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from palawan_span import *
clear()
h=House('Palawan')
h.x=-6718;h.z=2956;h.data={'ground':0}
bridge=walkway(h)
tower=bind(h,(-6749.25,2985.625,-.68))
if '--span' not in sys.argv:
    from palawan_towers import lookouts
    lookouts(tower)
from palawan_coast import beach,strait
h.backdrop=-7.689
strait(h);beach(h)
h.group['Reference']='Palawan Beach, Singapore. Surveyed axes and inferred span profile. See SG-PALAWAN.'
def pose(e,label,u,b,y,x,z,t,mm,shift=0):return label,e.p(u,b,y),e.p(x,z,t),mm,shift
def view(*a):return pose(bridge,*a)
def stage(*a):return pose(tower,*a)
save(h,'palawan',[
    view('walk',.01,25.374,level(25.374)+1.721,0,97,11.341,21.397),
    view('chains',-.026,44.124,level(44.124)+1.79,0,91.379,5.285,26.73),
    view('knot',.067,36.136,level(36.136)+1.612,.753,36.347,level(36.347)+1.062,34.2),
    view('entrance',.083,1.814,level(1.814)+1.71,0,17.327,6.849,23.317),
    view('beam',-16.714,38.771,2.056,-.427,47.451,4.137,20.388),
    view('span',-64.715,18.238,18.163,1.829,54.465,4.618,28.957),
    stage('towers',-4.121,-41.114,11.098,0,.34,8.464,34),
    stage('upper',.024,.209,8.704,9.31,-1.381,11.437,20.63),
    stage('tread',-8.71,-1.877,3.981,-10.249,3.532,5.27,17.94),
    stage('skywalk',2.264,.181,8.68,-9.287,1.352,8.157,20.367),
    stage('apron',12.562,-4.788,13.117,9.108,-1.353,12.35,18.336),
    stage('porch',-.189,-7.77,3.764,.314,-.734,4.316,20),
    stage('sea',.79,32.913,4.819,-.073,.554,8.373,31.737),
    stage('high',31.76,28.516,33.51,0,.07,7.31,34)])

