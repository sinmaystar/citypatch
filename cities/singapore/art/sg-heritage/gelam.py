"""Sultan Mosque. The 36-vertex outline and 17 measured building parts at
3 Muscat Street define the two drums, four minarets and setbacks."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from gelam_front import *
clear()
h=House('Gelam')
h.x=-2565;h.z=-3012
h.data={'ground':8/3}
a=-.412
f=Edge(h,(.09,.271),(.09+cos(a),.271+sin(a)))
front=f.sub(0,0,pi/2)
rear=f.sub(0,0,-pi/2)
def sides():
    for s in [-1,1]:
        edge=f if s==1 else f.sub(0,0,pi)
        for i in [-1,1]:
            seg=edge.sub((6.73+i*12.87)*s,16.576)
            w=14.14
            seg.use(0,'Outer wall')
            seg.box(cream,0,6.012,-.284,w,12.046,.59)
            seg.box(pearl,0,11.619,.713,w+.073,.339,1.932)
            for z,d,c in [(1.098,.176,dove),(6.47,.162,saffron),(6.386,.087,gilt),(7.193,.149,mauve)]:
                seg.box(c,0,z,.031,w+.116,d,.221)
            crest(seg,0,1.399,11.878,w)
            for j in range(3):
                X=(j-1)*4.621
                casement(seg,X,.015,1.556,3.817,4.156,1.797,pine,low=True)
                for n in [-1,1]:casement(seg,X+n*1.127,.013,7.259,1.439,9.72,.961,pine,1.414 if j else .177)
                seg.use(1,'Outer wall')
                pinnacle(seg,X+2.19,1.38,11.94,.883)
                seg.use(2,'Panels')
                for j1 in [-1,1]:
                    seg.box(mauve,X+2.146*j1,3.781,.061,.112,4.812,.145)
                seg.box(mauve,X,6.197,.054,4.371,.121,.119)
        porch=edge.sub(7.108*s,21.229)
        porch.use(0,'Side porches')
        x=13.199
        porch.box(cream,0,6.101,-2.771,x,12.271,5.71)
        porch.box(cream,0,11.881,.53,x+.638,.357,1.823)
        for j in range(5):
            X=(j-2)*2.565
            casement(porch,X,.09,7.203,1.724,9.811,1.185,cinnamon,.121)
        porch.box(mauve,0,6.47,.211,x,.207,.251)
        porch.box(gilt,0,6.654,.222,x,.076,.276)
        crest(porch,0,1.367,12.013,x+.731)
        for k in [-1,1]:
            pinnacle(porch,6.461*k,1.361,12.124,1.047)
        porch.use(0,'Covered apron')
        porch.box(base,0,.497,2.673,x,.987,5.113)
        porch.box(pearl,0,4.604,2.673,x,.267,5.459)
        porch.box(mauve,0,4.774,2.673,x+.187,.122,5.591)
        for j in range(6):
            facet(porch,cream,((j-2.5)*2.481,4.863),.808,3.83,.369)
            if j<5:opening(porch,(j-2)*2.481,4.863,1.071,3.141,1.208,4.65,.536,'foil')
    f.use(0,'Prayer room')
    f.box('b4a68a8',3.244,.42,0,51.298,1.143,33.211)
    for s in [-1,1]:
        f.box(pearl,3.211,11.863,11.943*s,39.841,.466,8.62)
    # Hipped central hall. Leave skylight braces visible from the entry.
    f.taper('a68d773',3.241,11.919,0,39.912,1.887,16.393,37.448,.319)
    for x in [-16.94,26.485]:
        for y in [-18.07,18.074]:minaret(f,x,y)
    for e,x in [(rear,15.58),(front,27.956)]:
        for s in [-1,1]:
            for t in [5.21,10.667]:
                q=e.sub(s*t,x+2.64,s*pi/2)
                q.use(0,'Side battens')
                q.box(cream,0,8.135 if t<6 else 6.134,-.057,5.436,16.812 if t<6 else 12.623,.262)
                for z in ([6.492,7.063,12.739,16.57] if t<6 else [6.492,7.063,12.739]):
                    q.box(mauve,0,z,.105,5.444,.172,.194)
                for j in [-1,1]:casement(q,1.145*j,.086,7.216,1.717,10.798,1.387,pine,1.378 if j>0 else .151)
                crest(q,0,.108,16.784 if t<6 else 12.811,5.412)
sides()
west_front(front,True)
west_front(rear,False)
porte(front);enclosure(front)
from gelam_hall import enter,softboxes
enter(f);softboxes(f)
e=front
e.use(0,'Forecourt')
e.box('c6bda88',0,-.269,34.77,41.942,.649,10.589)
h.backdrop=.103
h.group['Parcel']='Masjid Sultan, 3 Muscat Street. OSM footprint and parts. Reconstructed elevation.'
h.group['Reference']='Bussorah Street, Muscat Street. Public street elevations and photographs. See design/SG-GELAM.md'
def view(label,u,b,y,x,z,t,mm,shift=0):
    return label,front.p(u,b,y),front.p(x,z,t),mm,shift
save(h,'gelam',[
 view('niche',-1.934,-5.419,2.598,.189,-12.991,4.868,20.53),
 view('hall',.012,16.712,2.684,.022,-13.378,5.757,21.438),
 view('vault',-.414,19.518,2.467,6.556,-3.486,5.427,19.828),
 view('lantern',4.753,5.172,7.623,-.452,-6.256,8.417,32.471),
 view('entry',-1.024,35.131,2.746,.157,14.927,3.672,22.382),
 view('front',-7.573,46.432,1.732,-2.961,28.312,11.461,15.468,.0),
 view('east',-.072,71.621,1.681,-.084,23.137,14.839,29.372),
 view('street',-37.825,96.35,1.721,1.287,25.316,13.916,36.882),
 view('muscat',22.411,41.033,1.617,5.965,31.786,9.142,19.368),
 view('pediment',4.991,45.421,6.489,1.533,33.283,11.441,30.524),
 view('court',-8.366,41.416,1.561,-3.922,33.44,2.691,22.837),
 view('south',-50.54,6.231,1.526,0,6.146,10.091,23.133),
 view('spire',-14.114,45.739,20.383,0,27.83,21.435,43.898),
 view('high',52.839,76.29,56.923,0,5.471,5,34.146)])

