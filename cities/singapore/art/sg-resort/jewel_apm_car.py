"""Cabin of the airside T2–T3 shuttle, in upright metres.

The raised end seats and standing area follow the observed cabin layout.
Seat and handrail coordinates are also used by the Skytrain plugin.
"""
from jewel_common import *

grip=surface('Stanchions / brushed stainless',0xB5B7B1,41,.203,.79)
liningPanel=surface('Liner / satin ivory GRP',0xD7D4C9,42,.31,.154)
rubberFloor=surface('Saloon floor / fine charcoal aggregate',0x474952,43,.84,.034)
seatShell=surface('Paired seats / moulded blue',0x2564AB,44,.325,.049)
edgeSeal=surface('Air gap / EPDM rubber',0x23232A,45,.64,.016)
lightTube=surface('Frosted ceiling strips',0xFFF4D9,46,.18,.071)
glassPanel=surface('Transit map / blue display',0x1D4865,47,.21,.031)
warning=surface('Safety notes / red',0xC4382E,48,.284,.099)
console=surface('Front console / glazed ultramarine',0x215383,44,.30,.047)

def bent(k,a,b,r=.016,c=grip):
    k.rod(c,a,b,r,sides=9,caps=True)

def roundedWindow(body, glass, tint, left, right, bottom, top, z, radius):
    # A slim outer flange covers the latch cutout. The inner glass and
    # EPDM share the same 24-point profile, including the four corners.
    def ring(inset, plane):
        r = radius - inset
        corners = (
            (right-radius,top-radius,0),
            (left+radius,top-radius,pi*.5),
            (left+radius,bottom+radius,pi),
            (right-radius,bottom+radius,1.5*pi),
        )
        return [(x+r*cos(a+i*pi/10), y+r*sin(a+i*pi/10), plane)
                for x,y,a in corners for i in range(6)]
    side = 1 if z > 0 else -1
    flare = ring(0, z)
    seal = ring(.019, z + side*.012)
    glazing = ring(.044, z + side*.006)
    for i in range(len(flare)):
        prev = i-1
        body.polygon(smoke, flare[prev], flare[i], seal[i], seal[prev])
        body.polygon(edgeSeal, seal[prev], seal[i], glazing[i], glazing[prev])
    glass.polygon(tint, *glazing)


def cabinet(k,side):
    # Lower panel and bulb seals around the panoramic luggage space.
    for h,t in [(.994,.093),(1.718,.093),(2.988,.149)]:
        k.box(liningPanel,0,h,1.122*side,4.059,t,.142)
    k.box(liningPanel,0,1.353,1.169*side,4.086,.713,.092)
    k.box(steel,0,1.011,1.096*side,4.095,.153,.027)
    for h in (1.788,2.867):
        k.box(edgeSeal,0,h,1.202*side,3.854,.036,.115)
        k.box(liningPanel,0,h+(.036 if h>2.3 else -.036),1.161*side,3.898,.047,.177)
    bent(k,(-1.924,1.622,.915*side),(1.924,1.622,.915*side),.0176)
    for sign in (-1,1):
        # White jambs followed by black neoprene, mirror-polished reveal.
        for u in (2.007,3.867):
            k.box(liningPanel,u*sign,2.164,1.112*side,.142,1.922,.132)
            k.box(grip,u*sign,2.013,1.039*side,.018,2.054,.019)
        k.box(edgeSeal,1.912*sign,2.334,1.208*side,.047,1.081,.122)
        k.box(silver,1.942*sign,2.339,1.162*side,.046,1.173,.189)
        for u in (.74,1.907):
            bent(k,(u*sign,1.622,.917*side),(u*sign,1.622,1.131*side),.0131)
        # Grab handles return through quarter bends into their wall sockets.
        bent(k,(1.88*sign,1.875,.973*side),(1.88*sign,2.691,.973*side),.0149)
        for h,t in [(1.875,-1),(2.691,1)]:
            k.rail(grip,6,.0149,lambda v:(sign*(1.935-.055*cos(v*pi*.5)),h+.055*t*sin(v*pi*.5),.973*side),8)
            bent(k,(sign*1.935,h+.055*t,.973*side),(sign*2.006,h+.055*t,1.054*side),.0148)
            k.rod(grip,(sign*2.006,h+.055*t,1.043*side),(sign*2.006,h+.055*t,1.061*side),.024,sides=9)
        # Evacuation plates and small blade handles on the interior faces.
        k.box(warning,2.004*sign,2.869,1.039*side,.092,.111,.014)
        for u in (-1,1):
            k.box(pearl,2.004*sign+u*.021,2.866,1.03*side,.007,.067,.006)
        k.box(pearl,2.004*sign,2.903,1.03*side,.048,.012,.006)
        for d in (-1,1):
            x=sign*(2.97+d*.438)
            k.box(liningPanel,x,1.388,1.143*side,.846,.809,.062)
            k.box(grip,x,1.023,1.106*side,.842,.153,.027)
            for b in [-1,1]:
                k.box(grip,x+.419*b,2.023,1.129*side,.018,2.072,.071)
                k.box(liningPanel,x+.381*b,2.328,1.14*side,.062,1.062,.147)
            k.box(grip,x,1.808,1.124*side,.743,.013,.022)
            k.box(liningPanel,x,1.774,1.145*side,.776,.054,.067)
            k.box(liningPanel,x,2.919,1.165*side,.816,.219,.134)
            # The angled cream and yellow strip is double sided on the door.
            k.box(brass,x,2.118,1.193*side,.701,.012,.008)
            k.box(liningPanel,x,2.142,1.194*side,.701,.009,.008)
            k.box(warning,x-d*.277*sign,2.819,1.093*side,.048,.061,.008)
        k.box(edgeSeal,2.97*sign,1.993,1.102*side,.027,2.064,.066)
        k.box(brass,2.97*sign,.947,1.017*side,1.794,.015,.162)
        for j in range(3):k.box(steel,2.97*sign,.958,side*(1.013+.041*j),1.751,.007,.012)

def benches(k,side,sign):
    # A drawn shell, curled lip, hollow plinth, seam and back wear strip.
    # There is no seat underneath the large centre window.
    xs=4.443*sign
    k.box(steel,xs,1.114,1.045*side,.997,.331,.29)
    # Draw the plinth around the front radius instead of exposing a
    # square equipment box immediately under the moulded seat lip.
    for y,rise,v,w in [(1.232,.088,.972,.93),(1.291,.066,.931,1.014),(1.334,.045,.908,1.034)]:
        k.box(liningPanel,xs,y,v*side,w,rise,2*(1.193-v))
    k.box(liningPanel,xs,2.328,1.106*side,1.085,1.611,.113)
    k.box(grip,xs,1.676,1.045*side,.819,.014,.017)
    k.box(edgeSeal,xs,2.121,1.047*side,.487,.009,.011)
    for j in (-1,1):
        x=xs+.2575*j
        path=[(.652,1.344),(.618,1.366),(.626,1.399),(.67,1.421),(.78,1.413),
              (.908,1.394),(.966,1.412),(.993,1.488),(1.024,1.746),(1.045,1.781),
              (1.070,1.779),(1.092,1.757)]
        def shell(t,q):
            u,v=spline(path,q)
            edge=(2*t-1)**2
            width=.245-.017*max(0.,1.-q*7)-.008*max(0.,(q-.8)*5)
            return (x+width*(t*2-1), v+.031*edge*(1.-q), side*(u-.025*edge*q))
        k.patch(seatShell,10,22,shell)
        for t in (0.,1.):
            for i in range(22):
                a,b=shell(t,i/22),shell(t,(i+1)/22)
                k.polygon(seatShell,a,b,(b[0],b[1]-.029,b[2]+side*.018),(a[0],a[1]-.029,a[2]+side*.018))
    # Sweep toward the door head, clear of a passenger sitting down.
    p=sign*3.946
    bent(k,(p,1.389,.644*side),(p-sign*.128,3.044,.608*side),.016)
    k.rod(grip,(p-sign*.128,3.007,.608*side),(p-sign*.128,3.048,.608*side),.027,sides=10,caps=True)
    k.rod(grip,(p,1.354,.644*side),(p,1.398,.644*side),.028,sides=9,caps=True)

def baffles(k):
    # Stainless service panels between intermittent vents and displays.
    k.box(liningPanel,0,3.084,0,10.128,.093,1.184)
    for side in (-1,1):
        k.box(silver,0,3.074,side*.872,10.023,.13,.644)
        z=side*.337
        for x in (-3.58,-1.77,0,1.77,3.58):
            k.box(edgeSeal,x,3.028,z,1.61,.035,.186)
            for b in range(7):
                k.box(smoke,x,3.014,z+(b-3)*.023,1.589,.032,.011)
            k.box(grip,x,3.010,z,.018,.021,.194)
        for x in (-4.697,-2.676,-.89,.89,2.676,4.697):
            k.box(edge,x,3.017,side*.343,.022,.021,.417)
        for i in range(9):
            x=1.057*(i-4)
            k.box(smoke,x,3.004,side*.913,1.056,.034,.221)
            k.box(lightTube,x,2.994,side*.913,1.026,.038,.164)
        k.box(grip,0,3.002,side*1.073,9.86,.052,.043)
        # Screens are inset between blank service panels. Flight information
        # is supplied at run time on both sides.
        for i in range(11):
            mid=(i-5)*.872
            a=mid-.434;b=mid+.434
            def pt(x,h,d=0.):return (x,2.849+.147*h+d,side*(.746-.241*h+d))
            if i in (1,4,6,8):
                k.polygon(edgeSeal,pt(a,0),pt(a,1),pt(b,1),pt(b,0))
                k.polygon(glassPanel,pt(a+.012,.044,-.002),pt(a+.012,.956,-.002),
                          pt(b-.012,.956,-.002),pt(b-.012,.044,-.002))
            else:
                k.polygon(liningPanel,pt(a,0),pt(a,1),pt(b,1),pt(b,0))
            k.box(grip,mid,2.843,side*.746,.869,.019,.014)
            k.box(deep,mid,2.943,side*.753,.866,.193,.024)
    # Roof-mounted horizontal bar, with radiused feet and couplings.
    bent(k,(-4.631,2.781,0),(4.631,2.781,0),.0181)
    for x in (-4.611,-2.098,0,2.098,4.611):
        bent(k,(x,2.782,0),(x,3.052,0),.0154)
        k.rod(grip,(x,3.001,0),(x,3.033,0),.041,sides=10,caps=True)
        k.rod(grip,(x-.029,2.781,0),(x+.029,2.781,0),.026,sides=10,caps=True)
        if x in (-2.098,2.098):
            bent(k,(x,.936,0),(x,2.786,0),.0187)
            k.rod(grip,(x,.939,0),(x,.977,0),.044,.025,12,True)
    for side in (-1,1):
        sign=side
        k.box(liningPanel,sign*4.746,2.945,0,.183,.356,2.222)
        k.box(edgeSeal,sign*4.635,2.913,0,.057,.209,1.197)
        k.box(glassPanel,sign*4.611,2.913,0,.019,.159,1.151)
        # Console lip, access hatch, lock cylinder and ventilation strips.
        k.box(silver,sign*5.014,1.316,0,.213,.751,2.235)
        k.box(console,sign*4.961,1.739,0,.193,.178,1.796)
        k.rod(console,(sign*4.892,1.761,-.846),(sign*4.892,1.761,.846),.051,sides=12,caps=True)
        # Passengers can brace at the observation end without a bar
        # spanning the clear eye-height section of the windscreen.
        k.rail(grip,16,.015,lambda t:(sign*(5.016-.263*sin(pi*t)),1.871,(t-.5)*.81),9)
        for j in (-1,1):
            k.box(smoke,sign*4.905,1.31,j*.539,.018,.609,.922)
            k.box(liningPanel,sign*4.891,1.311,j*.539,.025,.586,.894)
            k.box(grip,sign*4.874,1.436,j*.877,.013,.027,.082)
            for b in range(6):
                k.box(silicone,sign*4.877,1.092+b*.022,j*.535,.008,.009,.409)

def finishCar(k):
    k.box(rubberFloor,0,.937,0,10.229,.012,2.384)
    for side in (-1,1):
        cabinet(k,side)
        for sign in (-1,1):benches(k,side,sign)
    baffles(k)
