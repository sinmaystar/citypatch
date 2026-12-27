"""Landscaped threshold between Jewel's south doors and the tower.
The two circular structures are centred on the small mapped building
polygons, their cladding and the planting layout are reconstructed.
"""
from jewel_common import *
from jewel_market import ash,chrome
from jewel_forest import plant
from random import Random

edge=Kit('Jewel / south entrance forecourt',664)
fins=Kit('Jewel / screening and canopy supports',282)
balsam=surface('Jewel / moist groundcover',0x47582C,5,.724,.037)
grain=surface('Jewel / dark planting bed',0x353B23,5,.865,.023)
patina=surface('Jewel / zinc screen',0x6F776F,2,.372,.296)
limestone=surface('Jewel / raked plinth',0xC7C4B5,26,.545,.173)

def enclosure(x,z,r):
    def p(a,d,y):return x+d*cos(a),y,z+d*sin(a)
    cyl(edge,clayB,x,z,r,3.944,4.299,33)
    cyl(edge,limestone,x,z,r-.111,4.288,5.359,33)
    cyl(edge,dark,x,z,r-.347,5.35,7.39,33)
    cyl(edge,seal,x,z,r+.084,7.383,7.527,33)
    cyl(edge,limestone,x,z,r+.061,7.508,7.6,33)
    cyl(fins,plinth,x,z,r-.154,7.587,7.613,33)
    for j in range(9):
        y=5.373+.219*j
        fins.rod(patina,(x,y,z),(x,y+.087,z),r-.093,r-.224,30)
    for j in range(21):
        a=j*tau/21
        q=pivot(x,0,z,a)
        fins.box(stainless,r-.093,6.367,.0,.108,2.064,.05,q)
        if j%3==0:fins.box(rings,r-.103,4.878,0,.103,1.073,.082,q)
    obstacle([p(i*tau/24,r,0)[::2] for i in range(24)],3.904,7.61)
    for j in range(28):
        a=j*tau/28
        X,Y,Z=p(a,r+.681,4.03)
        plant(X,Y,Z,5 if j%3 else 7,.729,.528)

def bed(side,j):
    rng=Random(j+131+42*side)
    # Both edges follow the curvature of the entrance, with a clear
    # walking surface between the planting and the portal threshold.
    def profile(u,v,h):
        x=(10.3 if j==0 else 12.9)+u*(57.14 if j==0 else 45.83)
        base=(74.51-.004332*x*x) if j==0 else (87.731-.00252*x*x)
        radius=(2.632+.483*cos(u*6.212)+.171*sin(u*13.62))*(.461+.539*min(1.,u*8.,(1.-u)*8.))
        return side*x,h,base+v*radius
    N=32
    edge.patch(balsam,N,5,lambda u,v:profile(u,2*v-1,4.227+.176*sin(pi*v)))
    for direction in (-1,1):
        edge.patch(limestone,N,1,lambda t,q:profile(t,direction*(1+.092*q),4.273))
        edge.patch(clay,N,1,lambda t,q:profile(t,direction*1.093,3.982+.294*q))
        edge.patch(ground,N,1,lambda t,q:profile(t,direction,4.208+.068*q))
    for u in [0.,1.]:
        edge.patch(clay,1,1,lambda t,q:profile(u,2.186*t-1.093,3.984+.289*q))
    k=8
    for n in range(k):
        a=n/k;b=(n+1)/k
        obstacle([profile(x,v,0)[::2] for x,v in ((a,-1.073),(a,1.073),(b,1.073),(b,-1.073))],3.98,4.375)
    for n in range(5 if j else 7):
        u=(n+.47)/(5 if j else 7)
        a,y,b=profile(u,rng.uniform(-.28,.28),4.31)
        kind=3 if j or n%3 else 16
        scale=rng.uniform(.674,.813)
        plant(a,y,b,kind,scale,scale*rng.uniform(.937,1.178))
        cx=.279 if kind==3 else .412
        solid(identity,a,b,2*cx,2*cx,4.187,10.42)
    for n in range(57):
        u=(n+.5)/57.
        for v in (-.72,0,.72):
            a,y,b=profile(u,v+.127*rng.random(),4.27)
            kind=7 if v>0 and n%4==1 else (17 if v==0 and n%6==2 else 5)
            scale=rng.uniform(.492,.681) if kind==17 else rng.uniform(.687,.925)
            plant(a,y,b,kind,scale,(.814+.241*sin(u*6+n))*.827*scale)

def gateway():
    # Laminated canopy returns and deep posts around the existing south
    # portal, keeping the centre clear for pedestrians and wheelchairs.
    for s in [-1,1]:
        for j in range(2):
            x=8.618*s
            z=62.561+j*4.034
            fins.rod(steel,(x,4.143,z),(x,8.37,z),.122,.184,8,True)
            fins.rod(stainless,(x,4.126,z),(x,4.49,z),.157,sides=9)
            for a in [-1,1]:
                fins.rod(chrome,(x,7.318,z),(x+a*.984,8.478,z),.071,.127,5)
            if not j:solid(identity,x,z,.371,.371,4.14,8.472)
        for k in range(7):
            x=(.66+k*1.37)*s
            fins.box(ash,x,8.546,64.135,.126,.14,6.517)
            for j in [-1,1]:
                cyl(fins,anodised,x,64.075+j*2.126,.163,8.418,8.559,10)
                cyl(light,led,x,64.075+j*2.126,.106,8.405,8.437,9)
        fins.box(stainless,9.684*s,8.678,64.123,.124,.593,6.584)
        for j in range(5):
            x=(4.461+.751*j)*s
            z=68.279
            cyl(fins,steel,x,z,.101,3.962,4.819,8)
            cyl(light,glow,x,z,.103,4.79,4.835,8)
            cyl(fins,stainless,x,z,.104,4.835,4.881,8)
            solid(identity,x,z,.189,.189,3.963,4.881)
    edge.box(seal,0,8.672,67.349,19.673,.614,.188)
    edge.box(stainless,0,8.974,67.314,19.681,.061,.223)
    lettering.append(['J E W E L',[0,8.674,67.468],pi,3.958,.557])
def build():
    for s in [-1,1]:
        for j in range(2):bed(s,j)
    enclosure(38.81,94.23,3.793)
    enclosure(-37.29,93.81,3.287)
    gateway()

