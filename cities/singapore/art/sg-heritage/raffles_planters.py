"""Raffles pool corner planters. Dimensions in metres.
A clump of Aglaonema-type tropical evergreens, inspired by the lanceolate
blades and lateral venation at https://www.nparks.gov.sg/florafaunaweb/flora/1/6/1611
The exact hotel planting and the age of each sprout are inferred.
"""
from math import cos,sin,pi,tau,sqrt
from random import Random
from stonework import col
# Restrict colour variation to a small artist's palette so Blender can
# still expose individual plant parts and a handful of editable finishes.
pal=['31553319','365c3519','385f3819','486b3819','4e703819','51743819','5b7d4019','64844219','678c4319']
vein=['60784219','738a4819','81974919','8da24e19','9aa95919','a3b56519']
def grow(e,x,b,z,r):
    e.h.microOrigin=(-28,0,-18)
    rng=Random(round(x*1087+b*7381))
    R=r/.531
    # The pot and its collision dimensions are shared with the architectural model.
    y=z+r*1.669
    e.use(2,'Pool • rolled clay rim')
    for h,w in [(.81,.533),(.833,.535),(.861,.528)]:
        e.lathe('8c79658',x,b,[(z+R*h,R*(w-.011)),(z+R*(h+.009),R*w),(z+R*(h+.017),R*(w-.007))],36)
    e.lathe('47382c3',x,b,[(y-.012,.498*R),(y+.012,.494*R)],34)
    # Each leaf shares a welded grid. Six rails model the two edges,
    # lateral folds and raised, tapering midrib, without overlay planes.
    e.use(4,'Pool • living canopy')
    def blade(p,a,L,H,k):
        dx,db=cos(a),sin(a)
        curl=rng.uniform(.116,.19)*L
        lean=rng.uniform(-.924,.924)
        turn=rng.uniform(-.76,.76)
        side=rng.uniform(-.081,.081)*R
        W=L*rng.uniform(.169,.226)
        phase=rng.uniform(0,tau)
        length=sqrt(max(L*L-H*H,.013))
        leaf=[]
        rings=12
        for i in range(rings+1):
            t=i/rings
            s=sin(pi*t)
            def point(u):
                # The side veins curve forwards. Alternating shelves rise
                # a millimetre near the shoulder then level out at the edge.
                d=abs(u)
                q=t+.116*d*s
                w=W*(sin(pi*q)**.698)*(1.211-.451*q)
                radius=length*q+.031*L*sin(q*pi*2+phase)*sin(pi*q)
                angle=lean*(.263+.869*q)+turn*q*q
                bow=w*((.043 if d<.1 else .098)-.37*d*d)
                veinFold=(.00145 if i%2 else -.00114)*d*s
                rib=.0031*s*(1.-.32*t) if d<.1 else 0
                edgeRipple=.0062*d*d*sin(q*14+phase)*s
                warp=bow+veinFold+rib+edgeRipple
                w0=u*w if d>.1 else (-1 if u<0 else 1)*(.0024-.0012*q)
                cross=w0*cos(angle)-warp*sin(angle)+side*q*q
                high=H*q+curl*4*q*(1-q)+w0*sin(angle)+warp*cos(angle)
                return (p[0]+dx*radius-db*cross,p[1]+db*radius+dx*cross,p[2]+high)
            if i==0 or i==rings:
                q=i/rings
                leaf.append([len(vertices)])
                vertices.append(e.p(p[0]+dx*length*q-db*side*q,p[1]+db*length*q+dx*side*q,p[2]+H*q))
            else:
                group=[]
                for u in [-1,-.539,-.01,.01,.532,1]:
                    group.append(len(vertices));vertices.append(e.p(*point(u)))
                leaf.append(group)
        for j in range(rings):
            base=max(0,min(8,k-(1 if j<3 else 0)+(1 if j>=9 else 0)))
            for u in range(5):
                left=leaf[j];right=leaf[j+1]
                if j==0:f=[left[0],right[u+1],right[u]]
                elif j==rings-1:f=[left[u],left[u+1],right[0]]
                else:f=[left[u],left[u+1],right[u+1],right[u]]
                tint=base+(1 if u==1 and j%3 else 0)-(1 if u==4 or (u==3 and j%3==1) else 0)
                faces.append(f)
                shades.append(vein[min(5,base//2)] if u==2 else pal[max(0,min(8,tint))])
    vertices=[];faces=[];shades=[]
    for layer,(count,spread,height,per) in enumerate([(10,.314,.331,6),(7,.202,.535,7),(3,.09,.677,7),(1,.007,.777,6)]):
        spin=rng.uniform(0,tau)
        for j in range(count):
            a=spin+tau*(j+rng.uniform(-.139,.139))/count
            dx,db=cos(a),sin(a)
            height1=R*height*rng.uniform(.853,1.12)
            rad=R*spread*rng.uniform(.91,1.074)
            def stalk(t):
                d=rad*(.617+.387*t+.123*t*t)
                return (x+d*dx,b+d*db,y-.011+height1*t)
            e.use(4,'Pool • petioles')
            for n in range(3):
                e.rod('52643719',stalk(n/3),stalk((n+1)/3),.011-n*.0027,5,.0083-n*.0027)
            for m in range(per):
                t=(m+.64)/per
                direction=a+(m*2.399963+rng.uniform(-.376,.376))%(tau)
                if layer==0 and cos(direction-a)<-.6:direction+=.997
                root=stalk(t)
                reach=.053+.048*rng.random()
                tip=(root[0]+reach*cos(direction),root[1]+reach*sin(direction),root[2]+.05+rng.random()*.036)
                e.rod('6a7e3919',root,tip,.0059,5,.0037)
                fresh=m==per-1
                K=min(7,round(1.25+t*3.28+rng.uniform(-1.72,1.32)+(.86 if fresh else 0)))
                L=rng.uniform(.23,.334)*R
                pitch=(t-.574)*.831+.07*layer+rng.uniform(-.285,.286)
                blade(tip,direction,L,L*pitch,K)
    e.use(4,'Pool • living canopy')
    e.part.piece(vertices,faces,pal[3])
    e.part.keys[-len(faces):]=shades
