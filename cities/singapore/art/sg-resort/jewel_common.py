"""Local Y-up metres. The mapped Rain Vortex pool is the plan origin.
The same contour data creates the Blender meshes and the in-game floors.
"""
from workshop import *
from math import asin,acos
layout=json.loads((folder/'jewel-survey.json').read_text())
decks=layout['slabs']
levels=[s['y'] for s in decks[:7]]
low=levels[0]
lobby=levels[2]
weir=low+40
basalt=surface('Honed dark granite',0x48494B,26,.485,.154)
quartz=surface('Silver-grey terrazzo',0xC2BDB3,26,.446,.079)
terrazzo=surface('Limestone paving',0xD9D7CD,26,.38,.098)
charcoal=surface('Visor frame',0x2C343B,2,.261,.216)
stainless=surface('Stainless steel',0xB6BFC3,2,.221,.611)
polished=surface('Hairline steel',0xC6D0D4,2,.256,.531)
honey=surface('Horizontal satin teak',0xA57046,14,.521,.093)
rings=surface('Champagne aluminium',0xB0A792,2,.257,.393)
anodised=surface('Darkened bronze',0x4E4840,2,.291,.394)
precast=surface('Warm architectural concrete',0xD3D1C9,0,.63,.101)
rail=surface('Weathering timber',0x9A7148,14,.425,.125)
clad=surface('Powder coated graphite',0x444C54,2,.34,.21)
roofBeam=surface('Glazed rain tree columns',0xB5BCBB,2,.34,.38)
silver=surface('Enamel smoke white',0xDCDFDB,2,.411,.17)
seal=surface('Cap retainer',0x495157,2,.394,.136)
silicone=surface('Structural silicone',0x343839,0,.562,.11)
plinth=surface('Basalt bowl',0x272E2D,26,.347,.093)
lining=surface('Composite liner',0x111F20,2,.209,.19)
clay=surface('Weathered granite',0x776F5F,26,.633,.041)
clayB=surface('Weathered granite recesses',0x4D4639,26,.742,.033)
ground=surface('Mossy loam',0x37441D,5,.883,.014)
glass=surface('Solar control grey glass',0x7A979D,2,.197,.446)
clear=surface('Low-iron laminated glass',0xAED0CE,2,.133,.414)
acrylic=surface('Cast acrylic sleeve',0x7ABCCB,2,.135,.278)
pool=surface('Reflection pool',0x123638,2,.172,.29)
spray=surface('Water film',0xB2D3D9,2,.221,.051)
led=surface('Recessed neutral light',0xFCF3DA,7,.27,.047)
glow=surface('Warm base light',0xFFCE83,7,.235,.086)
matte=surface('Transit blue',0x2F5C79,0,.46,.14)
jungle=surface('Planting cap',0x4A6934,5,.646,.02)
oak=surface('White oak soffit',0xCBAE80,14,.513,.046)
dark=surface('Dark mullion',0x29323A,6,.483,.103)
cream=surface('Arrival hall soffit',0xE5E0D3,0,.455,.104)
mask=surface('Letterwork on bronze',0x57432A,2,.34,.331)

# Distance bands retain the rendered outline, shadows and all essential
# geometry as a visitor roams indoor levels or flies past the terminals.
stone=Kit('Jewel / stacked mall floors and arrivals')
liningKit=Kit('Jewel / gallery edges',490)
lips=Kit('Jewel / polished handrails',243)
fine=Kit('Jewel / anti-slip treads',149,False)
guard=Kit('Jewel / guard glass',418,False)
light=Kit('Lamps / warm coves',468,False)
steelKit=Kit('Jewel / primary grid shell beams',1004)
whiteKit=Kit('Jewel / V-shaped tree columns')
envelope=Kit('Roof / fritted triangular glass',0,False)
seals=Kit('Jewel / pressure plates',318,False)
glazed=Kit('Cladding / clear entrance walls',0,False)
planters=Kit('Jewel / planted terraces',780)
edging=Kit('Jewel / garden edges',286)
retail=Kit('Stores / shopfronts',618)
nearby=Kit('Stores / counters and display lights',246)
accents=Kit('Stores / placards and pull handles',121,False)
viaduct=Kit('Viaduct / covered walks and guideway')
viaductFine=Kit('Viaduct / canopy posts and upstands',780)
hall=Kit('Terminal / T1 public concourse')
treads=Kit('Jewel / terraced trails',264)
premium=Kit('Jewel / stainless steel and stone bridge',452)
stream=Kit('Water / free fall',461,False)
basinGlass=Kit('Water / acrylic column',193,False)
mirror=Kit('Water / reflecting pool',247,False)
safe=[]
def rounded(v):return round(v,3)
def obstacle(points,base,top):
    barriers.append([round(base,3),round(top,3),[[round(a,3),round(b,3)] for a,b in points]])
def solid(p,x,z,w,d,low,high):
    points=[p(x+hx*w/2,0,z+hz*d/2) for hx,hz in ((-1,-1),(1,-1),(1,1),(-1,1))]
    obstacle([(x,z) for x,y,z in points],low,high)
def barrier(a,b,bottom,top,r=.064):
    x,z=a;u,v=b
    d=hypot(u-x,v-z)
    if d<.00001:return
    dx=r*(v-z)/d;dz=-r*(u-x)/d
    obstacle([(x-dx,z-dz),(x+dx,z+dz),(u+dx,v+dz),(u-dx,v-dz)],bottom,top)
def cyl(kit,c,x,z,r,b,t,n=18):
    kit.rod(c,(x,b,z),(x,t,z),r,r,n,True)
def rim(kit,c,r,y,w,h,n=88):
    for j in (-1,1):
        kit.patch(c,n,1,lambda u,v:((r+w*(v-.5))*cos(tau*u),y+j*h*.5,(r+w*(v-.5))*sin(tau*u)))
        kit.patch(c,n,1,lambda u,v:((r+.5*j*w)*cos(tau*u),y+h*(v-.5),(r+.5*j*w)*sin(tau*u)))
def polar(a,x,z,v=0):
    return x*cos(a),v+z*sin(a)
def join(p,q,d=0):
    a,b=p;x,z=q
    L=hypot(x-a,z-b)
    f=pivot(a,0,b,atan2(z-b,x-a))
    return L,lambda u,y,w:f(u,y,w+d)
def arail(a,b,y,bar=True,clearance=1.115,detail=True):
    L,f=join(a,b)
    if L<.025:return
    top=y+clearance
    lips.rod(rail,f(0,top,0),f(L,top,0),.064,.064,6)
    lips.rod(stainless,f(0,y+.136,0),f(L,y+.136,0),.05)
    n=max(1,round(L/1.636))
    for k in range(n):
        t=k*L/n
        lips.rod(polished,f(t,y,0),f(t,top+.019,0),.042,.037,5)
    guard.sheet(clear,0,L,y+.139,top-.022,0,f)
    if detail:
        fine.rod(charcoal,f(0,top-.064,0),f(L,top-.064,0),.027)
        fine.rod(stainless,f(0,y+.171,0),f(L,y+.171,0),.021)
    if bar:barrier(a,b,y-.07,top+.029)
def doorAt(a,b,y,w):
    return True

