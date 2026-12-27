"""Reconstruct the forested cutting lost in the Terrarium resampling.

Input and output use the game's uint8 DEM grid, 8 m pitch, 1.5 levels/metre.
Run before the final depth bake. Control elevations are estimates, not a
survey. The hard constraints are the OSM street alignments and BCA's 36 m
separation from the 274 m deck. See design/SG-HENDERSON.md.
"""
from pathlib import Path
import numpy as np

# Median of the two carriageways, including the double junction to the south.
# North–south station, easting, roadway design level.
ROAD = np.array([
    (-584,-7160,30),(-540,-7188,37),(-468,-7220,44.0),(-416,-7245,46.0),
    (-348,-7276,44.0),(-252,-7321,37.0),(-220,-7338.5,35.0),(-188,-7359,32.9),
    (-135,-7395,30.0),(-100,-7420,30.0),(-60,-7447.5,31.4),(-28,-7469,32.7),
    (4,-7492,33.4),(36,-7516.5,33.4),(68,-7547.5,33.0),
    (100,-7585,32.5),(132,-7625.5,32.7),(164,-7668.5,33.0),(192,-7707,33.2)
])

def ease(a,b,x):
    t=np.clip((x-a)/(b-a),0,1)
    return t*t*(3-2*t)

def refine(grid):
    """Mutate only the local land samples south of Depot Road."""
    x0,x1,z0,z1=-7824,-7016,-592,208
    region=np.s_[(z0+24576)//8:(z1+24576)//8,(x0+37888)//8:(x1+37888)//8]
    x,z=np.meshgrid(np.arange(x0,x1,8),np.arange(z0,z1,8))
    y=grid[region].astype(float)/1.5
    raw=y.copy()
    def mix(height,alpha):
        nonlocal y
        y=y+(height-y)*alpha
    # Reconstruct the ridge landings and link each to the pre-existing hill,
    # keeping the western service lane below the wooden approach.
    u=.68*(x+7529.625)+.7332*(z+223.625)
    v=.7332*(x+7529.625)-.68*(z+223.625)
    a=ease(132,7,np.hypot((u-12)*.95,v*.94))
    crest=np.interp(u,[-136,-55,-28,0,10,36,48,66,112,150],
                     [72,71,71.4,72,72,70.67,67.3,63,51,43])
    mix(crest,a)
    ue=.947*(x+7307.375)+.322*(z+81.125)
    ve=.947*(z+81.125)-.322*(x+7307.375)
    # The approach paths flank a small planted mound on Mount Faber.
    a=ease(108,16,np.hypot(ue,ve*.83))
    crest=np.interp(ue,[-115,-70,-40,-18,-8,-1,12,48,96],[32,38,46,55,59,61.3,61.3,58,55])
    mix(crest+ease(18,72,ve)*4-ease(-13,-86,ve)*11,a)
    # Median is up to 31 m across. Keep footways and traffic on a common
    # plane. Widen the shoulder at the two at-grade signalised junctions.
    xmid=np.interp(z,ROAD[:,0],ROAD[:,1])
    d=(x-xmid)/np.sqrt(1+np.gradient(xmid,8,axis=0)**2)
    profile=np.interp(z,ROAD[:,0],ROAD[:,2])
    extent=ease(-586,-550,z)*ease(195,100,z)
    radius=27+5*ease(92,12,np.abs(z+17))+3*ease(68,8,np.abs(z+250))
    cut=ease(np.where(d<0,89,82),radius,np.abs(d))*extent
    mix(profile,cut)
    # Control the grades of the three slip roads and the Faber switchback.
    # Blending solely across the main road leaves a steep wall at each turn.
    def apron(nodes,inner,outer):
        dist=np.full_like(y,np.inf)
        level=np.zeros_like(y)
        for (ax,az,ay),(bx,bz,by) in zip(nodes,nodes[1:]):
            dx,dz=bx-ax,bz-az
            t=np.clip(((x-ax)*dx+(z-az)*dz)/(dx**2+dz**2),0,1)
            d=np.hypot(x-ax-dx*t,z-az-dz*t)
            level=np.where(d<dist,ay+t*(by-ay),level)
            dist=np.minimum(dist,d)
        mix(level,ease(outer,inner,dist))
    apron([(-7250,-380,45.3),(-7210,-352,44),(-7178,-329,42.0),(-7149,-300,37.5),
           (-7117,-240,30),(-7085,-205,26.7)],15,47)
    apron([(-7208,-422,47),(-7170,-411,48.5),(-7134,-409,46.5),(-7107,-424,43.5)],14,42)
    apron([(-7182,-379,48.8),(-7170,-348,44.5),(-7144,-342,41.3)],7,32)
    apron([(-7125,-413,46),(-7108,-361,40),(-7099,-358,39)],11,35)
    apron([(-7245,-385,45),(-7210,-352,44.3),(-7165,-320,40),(-7147,-291,36)],11,28)
    apron([(-7344,-246,36.7),(-7351,-285,42),(-7358,-296,43.5),
           (-7382,-304,46.8),(-7460,-334,57),(-7514,-352,62)],16,65)
    apron([(-7505,-21,33.1),(-7532,-36,35.6),(-7576,-65,40.3),(-7626,-88,43)],18,54)
    apron([(-7516,187,44),(-7477,154,46),(-7455,93,48),(-7424,46,50),
           (-7393,-14,52),(-7375,-26,53.5),(-7331,-24,58),(-7295,-20,63),
           (-7254,-7,63),(-7226,23,63)],12,39)
    apron([(-7517,-240,71),(-7480,-240,68.3),(-7465,-222,65.3),
           (-7472,-200,63),(-7506,-182,66.7),(-7540,-184,68.6),(-7564,-205,67.3),(-7580,-226,66)],6,18)
    # Preserve the densely built Blangah Crescent neighbourhood away from the junction.
    mix(raw,ease(-7250,-7186,x)*ease(-514,-437,z)*ease(-255,-305,z))
    grid[region]=np.round(y*1.5).astype('uint8')

if __name__=='__main__':
    # The historical height grid is unpatched, so repeated runs are stable.
    from PIL import Image
    import argparse
    parser=argparse.ArgumentParser()
    parser.add_argument('--apply',action='store_true')
    args=parser.parse_args()
    root=Path('test/output/geo')
    depth=np.array(Image.open(root/'depth.png'))
    raw=np.asarray(Image.open(root/'height.png'))
    height=raw.copy()
    refine(height)
    diff=height!=raw
    assert not (np.asarray(Image.open(root/'class.png'))[diff]==0).any()
    print('Henderson Road DEM, affected land samples',diff.sum(),
          'remaining',np.count_nonzero(depth[diff]!=height[diff]))
    if args.apply:
        depth[diff]=height[diff]
        Image.fromarray(depth).save(root/'depth.png')
    else:
        for f in [(-7529,-223),(-7506,-198),(-7423,-123),(-7394,-110),(-7307,-81),(-7293,-66)]:
            i,j=(round((f[0]+37888)/8),round((f[1]+24576)/8))
            print(f,'%.2f -> %.2f'%(raw[j,i]/1.5,height[j,i]/1.5))
