"""Tide House · original public example, no private address or scanned plan.

Front elevation studies the proportions of Singapore's Koon Seng Road
terraces. The studio and family kitchen are fictional. Blender +Y is inward.
"""
import math
from math import sin,cos,pi,tau
from pathlib import Path
from random import Random
import sys
import bpy
ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT / 'tools' / 'blender'))
from author import init,group,paint,mesh,box,post,oval,solid,marker,build
from export import export_glb

init()
rng=Random(817)
plaster=paint('Limewash','F0E5CF')
ivory=paint('Limestone trim','FFF4DA')
tide=paint('Seafoam render','88B7B0')
deep=paint('Viridian paint','276864',.54)
turq=paint('Verdigris','59968E')
louvre=paint('Sage shutters','84AA9B',.48)
accent=paint('Faience','194A53',.29)
terracotta=paint('Rust glaze','B65C38',.36)
saffron=paint('Ochre glaze','DFA348',.36)
clay=paint('Fired clay','AD5031')
rose=paint('Biscuit','C87F56')
roof=paint('Oxide','884631')
ebony=paint('Shadow gap','322928')
coffee=paint('Oiled teak','70402B',.49)
chestnut=paint('Rosewood','995F39',.48)
ash=paint('Cane','BF9060')
boards=[paint('Teak '+str(i),colour,.57) for i,colour in enumerate(('966644','A2734F','A87E57','986D4B','957153'))]
pebble=paint('Stoneware','D2B88F',.31)
velvet=paint('Textile','8C705E',.88)
linen=paint('Calico','E5D6B8')
cobalt=paint('Ink','334864')
red=paint('Ginger flower','BB513F')
gold=paint('Aged brass','BB8C46',.37,.57)
iron=paint('Wrought iron','3F4744',.52,.44)
ink=paint('Smoked glass','3C555B',.22,.29)
paving=paint('Granite','ACAC9A')
grout=paint('Pointing','97978A')
glow=paint('Silk shade','FFE7B0',.65,0,.25)
leaves=[paint('Pandan','536F33'),paint('Laurel','30553A'),paint('New growth','8C9E40')]
green=paint('Celadon','83B4A4',.25)
white=paint('Porcelain','F2E8D7',.2)
sides=(-1,1)
quarter=pi/4

def cap(mat,x,y,z,w,d,h,margin):
    box(mat,x,y,z,w,d,h)
    box(ivory,x,y,z+h*.56,w+2*margin,d+2*margin,.036)

def stem(mat,x,y,z,h,r,upper=None,steps=10):
    post(mat,(x,y,z),(x,y,z+h),r,upper,steps)

def trim(x,y,z,w,h,mat=ivory):
    for side in sides:
        box(mat,x+side*w*.5,y,z,.049,.044,h)
        box(mat,x,y,z+side*h*.5,w+.048,.044,.044)

def flower(x,y,z,r):
    for i in range(6):
        a=tau*i/6
        oval(ivory,x+r*.682*sin(a),y,z+r*.682*cos(a),r*.226,.021,r*.403,(0,a,0),6,3)
    post(saffron,(x,y+.01,z),(x,y-.031,z),r*.24,steps=10)

def pot(x,y,z,r,height):
    stem(clay,x,y,z,.65*r,.51*r,.76*r,14)
    stem(terracotta,x,y,z+.65*r,.48*r,.76*r,.65*r,14)
    stem(rose,x,y,z+1.12*r,.13*r,.81*r,None,16)
    stem(ebony,x,y,z+1.25*r,.014,.69*r,None,12)
    for i in range(16):
        a=tau*i/16+rng.random()*.24
        d=r*(.83+rng.random()*.54)
        h=height*(.42+.49*rng.random())+.15
        origin=(x,y,z+r*1.24)
        base=(x+.51*d*cos(a),y+.51*d*sin(a),z+h*.73+r*.47)
        post(leaves[0],origin,base,.012,.008,5)
        # A folded, cupped lanceolate leaf with a distinct midrib.
        vs=[]
        for j in range(6):
            u=j/5
            px=base[0]+cos(a)*d*u
            py=base[1]+sin(a)*d*u
            pz=base[2]+height*(u*.53-.49*u*u)
            w=(.016+sin(u*pi)**.65)*r*.39
            vs.extend([(px-w*sin(a),py+w*cos(a),pz+w*.32),(px,py,pz),(px+w*sin(a),py-w*cos(a),pz+w*.47)])
        fs=[(k,k+1,k+4,k+3) for k in range(15) if k%3!=2]
        # The exported material is two-sided. Coplanar reversed polygons
        # would cancel smooth normals and cause specular shimmer.
        mesh(rng.choice(leaves),vs,fs,True)

def tileBand(x,y,z,w,h,cell=.18):
    cols,rows=round(w/cell),round(h/cell)
    sw,sh=w/cols,h/rows
    box(ivory,x,y+.018,z,w+.016,.038,h+.014)
    for i in range(cols):
        for j in range(rows):
            a=x+(i-(cols-1)*.5)*sw
            b=z+(j-(rows-1)*.5)*sh
            # Raised diamonds mounted on the lime tile.
            r=min(sw,sh)
            box(accent,a,y-.008,b,r*.619,.012,r*.619,(0,quarter,0))
            box(terracotta if (i+j)%2 else turq,a,y-.017,b,r*.42,.011,r*.42,(0,quarter,0))
            box(saffron,a,y-.026,b,r*.126,.009,r*.126)

# Shell and an unbroken player route through the porch and two rooms.
group('01 Foundations')
box(paving,0,3.23,-.16,6.08,14.66,.32)
box(grout,0,-2.04,.016,5.94,4.1,.031)
box(grout,0,5.2,.016,5.96,10.41,.031)
box(plaster,0,4.11,3.742,6.02,12.69,.19)
box(plaster,0,4.11,7.81,6.02,12.69,.21)
for s in sides:
    box(tide,s*2.965,5.20,3.87,.17,10.44,7.84)
    box(plaster,s*2.866,5.19,1.79,.035,10.33,3.6)
    box(coffee,s*2.838,5.19,.119,.041,10.31,.18)
    box(tide,s*2.97,-1.05,5.77,.15,2.12,4.01)
    solid('Side'+str(s),s*2.943,5.20,3.87,.22,10.44,7.84)
    box(tide,s*1.92,4.91,1.755,2.04,.16,3.51)
    box(deep,s*.96,4.91,1.25,.115,.23,2.5)
    solid('Partition'+str(s),s*1.92,4.91,1.76,2.05,.18,3.52)
    box(tide,s*1.94,0,1.79,2.09,.165,3.61)
    solid('Facade'+str(s),s*1.94,0,1.79,2.14,.24,3.61)
    # Wood shutters to the porch. Sill, frames, bars and coloured upper lights.
    x=1.938*s
    for k in sides:
        box(coffee,x,k*.089,1.76,1.2,.052,1.94)
        box(ink,x,k*.121,1.76,1.07,.022,1.83)
        for off in range(-3,4):
            box(louvre,x+off*.164,k*.154,1.76,.031,.038,1.86)
        for level in (.86,1.65,2.57):
            box(ivory,x,k*.159,level,1.12,.062,.044)
        cap(ivory,x,k*.12,.751,1.32,.22,.083,.041)
    tileBand(x,-.086,.411,1.184,.547)
    box(coffee,s*.91,0,1.37,.117,.26,2.74)
    # Door leaves parked against the inside walls leaving 1.68 m clear.
    box(coffee,s*.963,.513,1.319,.094,.895,2.51)
    for z in (.55,1.808):
        box(chestnut,s*.907,.516,z,.026,.685,1 if z>1 else .657)
    for z in (.39,1.24,2.18):
        box(gold,s*.901,.142,z,.042,.108,.05)
    oval(gold,s*.859,.822,1.186,.042,.038,.042)
    # Rear doors flank a central pair of shutters.
    box(tide,s*1.996,10.37,1.78,2.025,.177,3.66)
    box(ink,s*1.9,10.265,1.893,1.33,.055,1.775)
    trim(s*1.9,10.192,1.893,1.38,1.81,coffee)
    for j in range(4):
        box(coffee,s*1.9+(j-1.5)*.264,10.202,1.893,.036,.047,1.786)
    box(coffee,s*1.9,10.198,1.892,1.31,.064,.055)
    solid('Rear'+str(s),s*1.996,10.37,1.78,2.025,.197,3.66)
box(tide,0,10.37,5.167,6.08,.18,5.453)
box(tide,0,4.91,3.008,1.837,.172,1.217)
box(deep,0,4.91,2.484,2.01,.231,.126)
box(plaster,0,0,3.08,1.865,.178,1.135)
box(coffee,0,-.041,2.609,2.064,.235,.161)
for k in range(7):
    x=(k-3)*.25
    box((accent,red,saffron,deep)[k%4],x,-.115,2.918,.231,.043,.408)
    box(gold,x,-.148,2.918,.165,.014,.165,(0,quarter,0))
    box(coffee,x,-.166,2.918,.099,.014,.099,(0,quarter,0))
trim(0,-.156,2.918,1.817,.483,gold)
solid('Lintel',0,0,3.032,1.84,.228,1.045)
solid('RearLintel',0,10.37,5.167,1.98,.18,5.453)
solid('Arch',0,4.91,3.028,1.85,.208,1.226)
solid('Ceiling',0,4.11,3.755,6,12.7,.19)
solid('Attic',0,4.11,5.86,6,12.7,4.02)
solid('Home',0,5.18,1.674,5.78,10.23,3.401,True)
marker('PATH_00',0,-6.67,.05)
marker('PATH_01',0,-1.11,.05)
marker('PATH_02',0,2.44,.05)
marker('PATH_03',0,6.65,.05)

# Two fluted piers support a protruding three-bay upper floor.
group('02 Five foot way')
for s in sides:
    x=s*2.793
    box(plaster,x,-1.983,1.84,.418,.424,3.68)
    for z,w,h in [(.22,.576,.405),(.488,.529,.128),(.588,.548,.065),(3.137,.466,.12),(3.26,.56,.136),(3.41,.682,.181)]:
        cap(ivory,x,-1.983,z,w,w,h,.025)
    for u in (-1,0,1):
        box(tide,x+.106*u,-2.201,1.853,.05,.035,2.329)
    solid('Column'+str(s),x,-1.983,1.83,.575,.574,3.68)
    box(tide,2.956*s,-2.093,.406,.148,3.794,.785)
    cap(plaster,2.956*s,-2.093,.838,.188,3.805,.066,.026)
    solid('Garden'+str(s),s*2.956,-2.093,.479,.19,3.794,.958)
    # Gate pillars and an inset breeze-block garden wall.
    for index,px in enumerate((s*1.492,s*2.803)):
        box(tide,px,-3.965,1.097,.379,.33,2.188)
        for z,w,h in [(.173,.452,.312),(1.97,.431,.077),(2.059,.47,.121),(2.186,.519,.091)]:
            cap(plaster,px,-3.965,z,w,w,h,.017)
        tileBand(px,-4.14,1.095,.171,1.516,.17)
        if not index:
            stem(iron,px,-3.965,2.249,.124,.097)
            oval(white,px,-3.965,2.432,.133,.133,.135,steps=12,rings=7)
    cx=s*2.157
    solid('Wall'+str(s),cx,-3.965,1.089,1.711,.41,2.19)
    box(tide,cx,-3.974,.361,1.29,.238,.689)
    box(tide,cx,-3.974,1.531,1.29,.232,.203)
    cap(ivory,cx,-3.974,1.731,1.335,.297,.122,.039)
    for i in range(4):
        for j in range(3):
            xx=cx+(i-1.5)*.231
            zz=.836+j*.238
            for n in sides:
                box(plaster,xx,-3.975,zz,.034,.207,.313,(0,n*quarter,0))
    # Gate leaves folded away. The spikes stay outside the clear opening.
    xx=s*1.327
    for j in range(10):
        yy=-3.888+j*.139
        post(iron,(xx,yy,.135),(xx,yy,1.83),.013,steps=6)
        stem(gold,xx,yy,1.83,.09,.024,.004,6)
    for z in (.18,.43,1.595,1.802):
        box(iron,xx,-3.263,z,.047,1.36,.041)
    solid('Gate'+str(s),xx,-3.263,.935,.086,1.36,1.833)
    pot(s*2.119,-2.99,.055,.368,1.55)
    solid('Palm'+str(s),s*2.119,-2.99,.46,.54,.54,.917)
box(tide,0,-2.019,3.556,6.05,.349,.441)
for j in range(15):
    box(ash,(j-7)*.379,-1.024,3.575,.079,1.912,.112)
for z,d,h,mat in [(3.368,.36,.078,plaster),(3.823,.484,.239,tide),(3.98,.573,.081,ivory),(4.082,.516,.095,plaster),(4.17,.404,.058,ivory)]:
    box(mat,0,-2.014,z,6.035,d,h)
for j in range(2):
    x=(-1 if j==0 else 1)*1.27
    stem(iron,x,-.995,3.021,.645,.017)
    stem(gold,x,-.995,2.952,.12,.075)
    oval(glow,x,-.995,2.789,.157,.157,.175,steps=12,rings=7)
    stem(iron,x,-.995,2.586,.055,.072)
    for k in range(5):
        a=k*tau/5
        post(iron,(x+.08*sin(a),-.995+.08*cos(a),2.62),
             (x+.156*sin(a),-.995+.156*cos(a),2.797),.007,steps=5)

group('03 Mosaic')
for i in range(18):
    for j in range(12):
        x=(i-8.5)*.332
        y=-(j+.5)*.336
        border=i in (0,17) or j in (0,11)
        box(accent if border else linen,x,y,.039,.326,.33,.021)
        box(ash if border else turq,x,y,.051,.214,.214,.007,(0,0,quarter))
        box(deep if not border else ivory,x,y,.056,.111,.111,.006)
# Offset each narrow board and keep the exposed end grain in the doorways.
wood=Random(190)
for j in range(57):
    step=10.36/57
    y=(j+.5)*step
    cursor=-2.9
    while cursor < 2.898:
        end=min(2.9,cursor+wood.uniform(1.104,2.661))
        if 2.9-end < .388:
            end=2.9
        box(wood.choice(boards),(cursor+end)*.5,y,.04,end-cursor-.0032,step-.0029,.022)
        cursor=end

group('04 Piano nobile')
box(tide,0,-2.037,5.899,6.02,.188,3.977)
for s in sides:
    px=2.781*s
    box(plaster,px,-2.179,5.62,.32,.229,3.168)
    for k in range(4):
        box(ivory,px+(k-1.5)*.066,-2.307,5.572,.029,.062,2.52)
    for z,w,h in [(4.247,.404,.212),(4.39,.382,.072),(6.955,.368,.099),(7.069,.438,.15),(7.218,.553,.095)]:
        cap(ivory,px,-2.188,z,w,.295,h,.017)
    flower(px,-2.36,7.119,.151)
for bay in (-1,0,1):
    x=bay*1.691
    bottom=4.954 if bay else 4.176
    # Recessed shutters, divided glass fanlights and a shallow segmental arch.
    box(ebony,x,-2.154,(bottom+6.94)*.5,1.489,.067,6.94-bottom)
    for s in sides:
        u=x+s*.339
        box(deep,u,-2.19,(6.307+bottom)*.5,.654,.068,6.307-bottom)
        box(ink,u,-2.228,6.009,.561,.037,.494)
        for j in (-1,1):
            box(turq,u+j*.091,-2.265,6.014,.023,.043,.459)
        for j in range(7):
            box(louvre,u,-2.255,5.063+j*.095,.544,.065,.091,(-.317,0,0))
        if not bay:
            box(turq,u,-2.239,4.584,.574,.048,.579)
            trim(u,-2.282,4.578,.499,.508,louvre)
        for yy in (-1,1):
            box(turq,u+.305*yy,-2.267,(6.314+bottom)*.5,.067,.073,6.314-bottom)
        for z in (bottom+.046,5.715,6.263):
            box(turq,u,-2.26,z,.645,.073,.091)
        for j in (-1,0,1):
            box(iron,u+.195*j,-2.211,6.551,.173,.037,.367)
            box(ivory,u+.195*j,-2.254,6.548,.027,.046,.431)
    for z in (6.3,6.562,6.819):
        box(plaster,x,-2.237,z,1.466,.091,.059)
    for i in range(19):
        t=(i-9)/9
        xx=x+t*.754
        zz=6.864+.173*(1-t*t)
        angle=math.atan(.462*t)
        box(plaster,xx,-2.222,zz,.093,.147,.153,(0,angle,0))
        box(ivory,xx,-2.318,zz+.064,.089,.071,.049,(0,angle,0))
        box(deep,xx,-2.309,zz-.025,.034,.039,.032,(0,angle,0))
    cap(plaster,x,-2.243,bottom-.033,1.465,.225,.081,.035)
    if bay:
        tileBand(x,-2.153,4.559,1.31,.589,.195)
        trim(x,-2.238,4.559,1.364,.617)
for x in (-2.502,-.846,.846,2.502):
    box(ivory,x,-2.201,5.539,.24,.184,2.769)
    tileBand(x,-2.301,5.233,.149,1.755,.15)
    for z in (4.264,6.207,6.32,6.793):
        cap(plaster,x,-2.218,z,.29,.252,.069,.018)
    flower(x,-2.361,6.411,.113)
    post(ivory,(x,-2.129,7.179),(x,-2.251,7.179),.183,steps=16)
    post(accent,(x,-2.251,7.179),(x,-2.267,7.179),.136,steps=16)
    flower(x,-2.274,7.179,.106)
for z,d,h,m in [(7.403,.353,.081,plaster),(7.514,.366,.129,turq),(7.675,.455,.151,ivory),(7.784,.538,.095,deep)]:
    box(m,0,-2.097,z,6.057,d,h)
for j in range(38):
    x=(j-18.5)*.159
    box(ivory,x,-2.281,7.531,.074,.09,.155)
    box(ash,x,-2.234,7.807,.093,.855,.112)

# Overlapping clay pan tiles and a vent over the back room.
group('05 Pantiles')
ridge=4.172
for s in sides:
    a=-s*.252
    box(roof,0,ridge+s*3.275,8.735,6.126,6.817,.151,(a,0,0))
    for j in range(19):
        yy=ridge+s*(j+.5)*.345
        zz=9.682-(j+.5)*.0889
        box(clay,0,yy,zz,6.117,.357,.065,(a,0,0))
    for i in range(41):
        x=(i-20)*.151
        post(rng.choice((rose,roof,clay,clay)),(x,ridge,9.724),(x,ridge+s*6.563,8.014),.058,steps=7)
post(rose,(-3.071,ridge,9.759),(3.071,ridge,9.759),.094,steps=12)
for s in sides:
    vs=[(s*2.986+off,yy,h) for off in (-.057,.057) for yy,h in ((ridge-6.54,7.816),(ridge+6.54,7.816),(ridge,9.688))]
    mesh(plaster,vs,[(0,2,1),(3,4,5),(0,1,4,3),(1,2,5,4),(2,0,3,5)])
    for t in sides:
        box(plaster,s*2.996,ridge+t*3.253,8.885,.133,6.768,.243,(-.252*t,0,0))
for k in range(42):
    x=(k-20.5)*.144
    box(ivory,x,-2.382,7.831,.126,.061,.279)
    post(ivory,(x,-2.373,7.705),(x,-2.431,7.705),.063,steps=9)
    post(turq,(x,-2.431,7.724),(x,-2.447,7.724),.023,steps=7)

# Ground floor. The through route at x=0 is clear even at shoulder width.
group('06 Living room')
for z in (.11,3.485):
    for s in sides:
        box(ash,s*2.83,2.47,z,.072,4.83,.087)
for y in (1.18,2.475,3.821,5.825,7.166,8.602,9.944):
    box(coffee,0,y,3.573,5.861,.137,.167)
for x,y in ((-1.851,1.563),(1.876,2.74),(1.785,7.292)):
    box(linen,x,y,.062,1.821,2.368,.02)
    for n in sides:
        for i in range(3):
            mat=(deep,terracotta,deep)[i]
            box(mat,x+n*(.808-.051*i),y,.074,.037,2.202-.097*i,.007)
            box(mat,x,y+n*(1.091-.051*i),.074,1.615-.096*i,.037,.007)
    for side in sides:
        for i in range(13):
            box(ash if i%2 else deep,x+side*.609,y+(i-6)*.142,.075,.065,.065,.005,(0,0,quarter))
            box(velvet,x+(i-6)*.136,y+side*1.197,.066,.057,.05,.008)
    for i in range(7):
        box(red if i%2 else accent,x,y+(i-3)*.217,.075,.143,.143,.009,(0,0,quarter))

def table(x,y,w,d,h):
    for a in sides:
        for b in sides:
            px=x+a*(w*.5-.093)
            py=y+b*(d*.5-.094)
            box(coffee,px,py,.052+h*.46,.078,.077,h-.063)
            stem(gold,px,py,.061,.068,.056,None,8)
        box(coffee,x+a*(w*.5-.074),y,h-.087,.092,d-.158,.113)
        box(coffee,x,y+a*(d*.5-.07),h-.082,w-.171,.091,.119)
    box(chestnut,x,y,h,w,d,.071)
    box(ash,x,y,h+.046,w+.027,d+.028,.026)
    solid('Table'+str(round(10*x))+'_'+str(round(y)),x,y,h*.5+.05,w,d,h+.022)

def book(x,y,z,w,d,h,c):
    box(c,x,y,z+h*.5,w,d,h)
    box(linen,x,y-.012,z+h*.5,w-.014,d-.006,h*.78)

def cup(x,y,z,s=1):
    stem(white,x,y,z,.014*s,.091*s,None,16)
    stem(green,x,y,z+.014*s,.068*s,.052*s,.067*s,16)
    stem(coffee,x,y,z+.082*s,.004,.056*s,None,16)
    oval(green,x+.066*s,y,z+.047*s,.029*s,.011*s,.02*s)
    stem(white,x,y,z+.086*s,.01,.018*s,None,10)

def drawer(x,y,z,width,depth,h,count):
    box(coffee,x,y,z+.5*h,width,depth,h)
    for j in range(count):
        zz=z+h*(j+.5)/count
        box(chestnut,x,y-depth/2-.013,zz,width-.067,.039,h/count-.029)
        for s in sides:
            oval(gold,x+s*width*.258,y-depth/2-.051,zz,.031,.019,.021)

def seat(x,y,n):
    for i in sides:
        for j in sides:
            stem(coffee,x+.252*i,y+.219*j,.057,.411,.026,.033)
        stem(chestnut,x+.26*i,y+.254*n,.079,.943,.031)
        post(coffee,(x+.246*i,y-.218,.199),(x+.246*i,y+.218,.199),.019)
    box(chestnut,x,y,.499,.594,.541,.091)
    box(saffron,x,y,.558,.539,.498,.047)
    for i in range(9):
        stem(ash,x+(i-4)*.058,y+n*.254,.485,.448,.011,steps=6)
    for z in (.721,.94):
        box(chestnut,x,y+.254*n,z,.56,.051,.087)
    solid('Chair'+str(round(x*10))+'_'+str(round(y)),x,y,.536,.55,.513,.956)

# Cane sofa, individual slats, a pair of cushions, tea service and books.
box(coffee,-2.362,2.307,.382,.841,2.762,.267)
box(deep,-2.668,2.307,.816,.167,2.61,.798,(0,-.132,0))
for i in range(3):
    y=1.514+i*.792
    box(linen,-2.287,y,.571,.731,.772,.211)
    box(linen,-2.557,y,.857,.212,.776,.571,(0,-.142,0))
    oval((red,louvre,saffron)[i],-2.372,y+.117,.829,.149,.251,.246,(.137*(i-1),-.37,0),12,7)
for s in sides:
    yy=2.307+s*1.299
    for i in range(10):
        xx=-2.721+i*.081
        stem(ash,xx,yy,.196,.527,.017)
    for i in sides:
        stem(coffee,-2.362+i*.339,yy,.056,.729,.042)
    box(coffee,-2.362,yy,.775,.913,.112,.086)
solid('Sofa',-2.362,2.307,.621,.945,2.766,1.174)
table(-1.224,2.281,.673,1.325,.497)
cup(-1.183,2.448,.558)
cup(-1.35,2.582,.558,.81)
book(-1.22,2.061,.558,.306,.227,.045,terracotta)
book(-1.19,2.043,.608,.261,.212,.043,accent)
pot(-2.121,4.284,.057,.312,1.65)
solid('Fig',-2.121,4.284,.512,.513,.513,.935)
# Sideboard with drawers, picture rails and a small clock.
drawer(1.949,4.441,.097,1.583,.592,.774,3)
solid('Chest',1.949,4.441,.494,1.584,.592,.878)
stem(white,2.364,4.442,.872,.295,.128,.151,13)
stem(green,2.364,4.442,1.167,.089,.151,.072,13)
stem(white,2.364,4.442,1.256,.084,.072,None,13)
post(coffee,(1.807,4.823,2.02),(1.807,4.699,2.02),.374,steps=32)
post(linen,(1.807,4.698,2.02),(1.807,4.689,2.02),.327,steps=32)
post(gold,(1.807,4.668,2.02),(1.807,4.638,2.02),.027,steps=18)
for j in range(60):
    if j%5:
        a=tau*j/60
        box(ash,1.807+.298*sin(a),4.675,2.02+.298*cos(a),.008,.008,.018,(0,a,0))
for j in range(12):
    a=tau*j/12
    box(ebony,1.807+.279*sin(a),4.678,2.02+.279*cos(a),.018,.012,.047,(0,a,0))
for a,r in ((2.016,.21),(-.47,.284)):
    post(ebony,(1.807,4.667,2.02),(1.807+r*sin(a),4.666,2.02+r*cos(a)),.016,.012,7)
# Set a worktable and lamp on the right of the route. The shade and the
# light socket have matching stable names for the optional lighting activity.
table(1.869,2.691,1.293,1.549,.857)
seat(1.894,1.541,-1)
book(1.976,2.461,.918,.387,.257,.067,cobalt)
book(1.988,2.498,.985,.346,.241,.06,red)
box(linen,1.618,2.287,.925,.354,.298,.007,(0,0,.104))
for i in range(5):
    box(coffee,1.638,2.371-.034*i,.933,.172+.046*sin(i*3.14/3),.005,.002)
post(gold,(1.417,2.219,.942),(1.592,2.116,.942),.013,.008,7)
lx,ly=1.605,2.918
stem(iron,lx,ly,.918,.047,.167,.129,18)
stem(gold,lx,ly,.957,.565,.036,.024,14)
oval(green,lx,ly,1.065,.108,.106,.124,steps=14,rings=7)
for z in (.985,1.178,1.512,1.809):
    stem(gold,lx,ly,z,.033,.052)
marker('LIGHT_reading',lx,ly,1.505)
group('CITYPATCH_GLOW_reading')
stem(glow,lx,ly,1.438,.356,.278,.158,24)
group('07 Workshop')
for z,r in ((1.43,.28),(1.795,.161)):
    stem(gold,lx,ly,z,.014,r,steps=24)
oval(gold,lx,ly,1.827,.037,.037,.053)
# Accented bookcase and framed landscape panels.
box(coffee,2.777,3.344,1.233,.114,1.698,2.361)
for i in sides:
    box(chestnut,2.672,3.344+i*.826,1.233,.304,.052,2.36)
for i in range(6):
    box(chestnut,2.638,3.344,.172+i*.429,.339,1.713,.055)
    if i==5:
        break
    for j in range(16):
        mat=rng.choice([terracotta,linen,chestnut,accent,ash,deep,cobalt])
        h=rng.uniform(.224,.374)
        x=2.645+rng.uniform(-.024,.024)
        y=2.602+j*.0964
        z=.204+i*.429
        box(mat,x,y,z+h*.5,.239,.081,h)
        box(gold,x-.121,y,z+h*.847,.007,.068,.009)
solid('Bookcase',2.661,3.344,1.243,.322,1.728,2.362)

def painting(x,y,z,w,h):
    box(coffee,x,y,z,w+.11,.078,h+.11)
    box(plaster,x,y-.048,z,w+.04,.024,h+.04)
    w-=.12
    h-=.12
    box(tide,x,y-.065,z,w,.017,h)
    oval(saffron,x-.224*w,y-.092,z+.177*h,.134*h,.019,.134*h,steps=16)
    box(accent,x,y-.084,z-.254*h,w,.019,h*.486)
    for i in range(7):
        nx=x+(i-3)*w*.12
        box(turq,nx,y-.106,z-h*(.12+.289*rng.random()),.072*w,.017,.015)
    for i in (-1,1):
        px=x+w*.191*i
        box(coffee,px,y-.115,z-h*.064,.242*w,.02,.055*h)
        box(linen,px,y-.115,z+h*.045,.047*h,.018,.221*h)
        sail=[(px,z+.245*h),(px,z-.024*h),(px-.153*w,z+.013*h)]
        mesh(ivory,[(u,y-d,v) for d in (.136,.119) for u,v in sail],
             [(0,2,1),(3,4,5),(0,1,4,3),(1,2,5,4),(2,0,3,5)])
painting(-1.897,4.767,1.916,1.321,.952)
# A distinct pressed-leaf study by the back window.
box(coffee,-1.887,10.106,1.776,1.06,.067,1.24)
box(linen,-1.887,10.061,1.776,.967,.038,1.14)
box(pebble,-1.887,10.034,1.776,.778,.028,.951)
for i in (-1,0,1):
    a=.327*i
    post(deep,(-1.887,10.009,1.334),(-1.877+.257*i,10.009,2.085-.33*a),.009,steps=6)
    for j in range(4):
        cy=1.533+j*.136
        for side in sides:
            oval(leaves[(i+j)%3],-1.887+.322*i*(cy-1.334)+side*.054,10.002,cy,.031,.007,.085,(0,a+.761*side,0),8,3)


group('08 Kitchen')
table(1.727,7.233,1.381,1.916,.809)
for s in sides:
    seat(1.767,7.233+s*1.269,s)
    for x in (1.387,2.066):
        stem(white,x,7.233+s*.553,.871,.023,.224,steps=24)
        stem(green,x,7.233+s*.553,.894,.015,.16,steps=20)
        cup(x,7.233+s*.199,.873,.74)
stem(terracotta,1.765,7.242,.871,.116,.13,.226,18)
for i in range(6):
    a=tau*i/6
    oval(saffron if i%3 else red,1.765+.118*sin(a),7.242+.118*cos(a),1.026,.067,.065,.067)
for j in range(4):
    y=6.277+j*.923
    box(deep,-2.452,y,.524,.786,.91,.934)
    box(plaster,-2.427,y,.998,.821,.925,.082)
    for s in sides:
        box(turq,-2.036,y+s*.211,.524,.041,.388,.794)
        stem(gold,-2.012,y+s*.092,.558,.166,.013,steps=7)
    if j!=1:
        box(louvre,-2.623,y,2.189,.456,.892,.918)
        for s in sides:
            box(ivory,-2.382,y+s*.216,2.18,.059,.381,.851)
            box(louvre,-2.335,y+s*.216,2.18,.042,.317,.779)
            stem(gold,-2.302,y+s*.09,1.924,.128,.012,steps=7)
solid('Kitchen',-2.452,7.674,1.381,.88,3.723,2.63)
box(iron,-2.423,7.246,1.055,.49,.719,.032)
box(ink,-2.423,7.246,1.074,.397,.618,.012)
stem(gold,-2.701,7.242,1.029,.379,.021)
post(gold,(-2.701,7.242,1.407),(-2.446,7.242,1.407),.022)
stem(gold,-2.446,7.242,1.314,.098,.021)
for j in range(7):
    x=-2.481+.136*sin(j*1.11)
    y=8.172+j*.174
    h=rng.uniform(.125,.279)
    stem((green,white,terracotta)[j%3],x,y,1.047,h,.081,.066,14)
    stem(chestnut,x,y,1.047+h,.032,.068,steps=14)
for x in (-1.878,1.771):
    pot(x,9.556,.052,.315,1.413)
    solid('Plant'+str(round(x)),x,9.556,.521,.58,.58,1.036)
stem(iron,1.727,7.233,2.474,1.126,.013)
stem(gold,1.727,7.233,2.142,.361,.402,.081,28)
oval(glow,1.727,7.233,2.152,.193,.191,.123,steps=12,rings=6)
# One wide picture over the passage and worn moulding at the skirting.
for x0 in (-1,1):
    box(deep,x0*1.931,4.783,.139,2.056,.062,.151)
    box(coffee,x0*1.931,4.747,.216,2.057,.044,.045)
    box(deep,x0*.947,4.801,1.29,.093,.151,2.339)
box(coffee,0,4.802,2.57,2.126,.15,.121)
for i in range(9):
    px=(i-4)*.195
    box(ivory,px,4.763,2.957,.168,.044,.31)
    box((deep,turq,terracotta)[i%3],px,4.733,2.957,.096,.034,.096,(0,quarter,0))
# Valanced reading shade, steam-green ribs and a braided pull cord.
group('07 Workshop')
for i in range(26):
    a=tau*i/26
    post(linen,(lx+.278*cos(a),ly+.278*sin(a),1.441),
         (lx+.159*cos(a),ly+.159*sin(a),1.788),.0032,steps=5)
post(gold,(lx-.092,ly,1.644),(lx-.119,ly,1.288),.0035,steps=5)
oval(gold,lx-.119,ly,1.283,.014,.013,.023,steps=8,rings=5)

# The porch apron, open grating and two glazed pots travel with the house.
# Keep this inside the width of a terrace and clear of CITYPATCH_PATH_00.
group('09 Garden')
for s in sides:
    px=s*2.176
    box(grout,px,-4.59,-.022,1.672,.868,.105)
    for j in range(5):
        box(paving,px+(j-2)*.332,-4.59,.031,.325,.849,.033)
    pot(px,-4.62,.049,.324,1.094)
    solid('Ginger'+str(s),px,-4.62,.384,.49,.49,.754)
    for k in range(4):
        a=(k+rng.random()*.48)*tau/4
        x,y=px+cos(a)*.26,-4.62+sin(a)*.23
        h=1.016+.36*rng.random()
        post(leaves[0],(px,-4.62,.415),(x,y,h),.009,.007,5)
        for j in range(6):
            b=a+pi*j
            oval(red if j<4 else saffron,x+cos(b)*.022,y+sin(b)*.022,h+j*.037,
                 .031,.038,.068,(0,.624,b),6,3)
for i in range(8):
    x=(i-3.5)*.33
    for j in range(3):
        box((paving,pebble,grout,paving)[(i+j*3)%4],x,-4.284-.301*j,-.005,.325,.294,.083)
box(ebony,0,-5.099,.009,2.644,.193,.026)
for y in (-5.19,-5.008):
    box(iron,0,y,.025,2.64,.019,.016)
for i in range(48):
    box(iron,(i-23.5)*.055,-5.099,.024,.025,.174,.018)

build()
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
folder=Path(args[0]).resolve() if args else ROOT/'test'/'output'/'blender'/'tide-house'
folder.mkdir(parents=True,exist_ok=True)
quality=args[1] if len(args)>1 else 'final'
if quality!='draft':
    from occlusion import bake
    bake(1024,8) if quality=='preview' else bake(2048,32)
bpy.context.scene.name='Tide House'
from privacy import clear_file_history
clear_file_history()
bpy.ops.wm.save_as_mainfile(filepath=str(folder/'house.blend'),compress=True)
export_glb(folder/'model.glb')
