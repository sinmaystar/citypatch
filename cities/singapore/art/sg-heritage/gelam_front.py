"""Masjid Sultan • stepped entrance, gates and galleries."""
from muscat import *

def west_front(e,street):
    x=33.23 if street else 26.77
    lip=16.7
    e.use(0,'Stepped west front')
    # Porte-cochère and tall tripartite arch. The outside flank on the
    # qibla side is stepped by one full bay relative to the street side.
    side=x if street else x-5.66
    w=10.883 if street else 5.462
    z=16.872
    for s in [-1,1]:
        e.use(0,'Side portals')
        e.box(cream,s*8.119,6.267,side-2.679,5.423,12.841,5.361)
        e.box(pearl,s*13.775,5.916,side-w*.5-5.241,6.011,11.858,w)
        e.box(cream,s*7.832,5.53,side-6.138,5.972,11.18,1.958)
    e.use(0,'Porch drum')
    e.box(cream,0,11.926,x-5.48,10.947,9.92,10.939)
    if not street:
        e.box(cream,0,3.512,x-5.46,10.945,6.812,10.922)
    else:
        for i in [-1,1]:
            e.box(cream,i*5.187,3.481,27.88,.499,7.012,10.743)
            e.box(cream,i*4.459,3.561,x-.617,1.76,7.069,1.261)
            e.box(cream,i*1.488,3.561,x-.469,.381,7.045,1.063)
            e.use(1,'Entry returns')
            e.box(umber,i*1.497,2.966,x+.088,.442,4.873,.15)
        for i in [-1,0,1]:
            e.use(0,'Entry vaults')
            opening(e,i*2.773,x-.517,1.211,4.488,1.643,7.08,1.09,'foil')
            e.use(1,'Moulded reveals')
            pointed(e,umber,i*2.773,x+.052,1.344,4.49,1.799,.23,.156,'foil')
        e.use(0,'Entry vaults')
        e.box(cream,0,6.533,x-.551,10.788,1.077,1.088)
    # Upper windows of the main panel. The timber is set back from the
    # central balcony, with a different hinge angle for the centre and ends.
    for j in [-1,0,1]:
        casement(e,j*2.153,x,7.223,1.952,11.684,1.234,pine,1.863 if j else .022,style='foil')
    for s in [-1,1]:
        e.use(1,'Entry battens')
        e.box(mauve,s*3.938,6.976,x+.091,.124,13.279,.116)
        e.box(mauve,s*3.488,6.976,x+.091,.124,13.279,.116)
        crossband(e,s*3.715,x+.16,.184,13.288,False,6,.294)
        e.use(1,'Side pier panels')
        e.box(cream,s*5.323,8.564,x+.037,.712,16.99,.668,.217)
        for y,h in [(.274,.5),(6.788,.199),(14.208,.225),(15.013,.206),(16.823,.199)]:
           e.box(umber,s*5.323,y,x+.061,.787,h,.713,.16)
        pinnacle(e,s*5.323,x+.042,16.953,1.311)
        for j in [-1,1]:
           X=s*8.177+1.046*j
           casement(e,X,side,7.262,1.432,11.282,1.267,pine,.042 if street else .937)
           e.use(1,'Tower panels')
           for l in [-1,1]:e.box(umber,X+l*.995,9.919,side+.069,.129,5.81,.126)
        e.use(1,'Tower panels')
        for n in [-1,1]:e.box(mauve,s*8.052+2.138*n,3.779,side+.049,.143,5.064,.126)
        for a in [1.246,6.29]:e.box(mauve,s*8.052,a,side+.049,4.413,.152,.136)
        e.box(cream,s*10.716,6.772,side-.01,.513,13.491,.572,.169)
        for y in [.16,6.544,7.112,12.88]:
            e.box(umber,s*10.723,y,side+.014,.586,.209,.643,.162)
        crest(e,s*8.117,side+.052,12.831,5.394)
        pinnacle(e,s*10.722,side,13.102,1.113)
        e.use(0,'Window towers')
        e.box(pearl,s*8.161,12.807,side-2.711,5.596,.147,5.392)
        kiosk(e,s*8.118,side-2.642,12.818,1.608)

        # Corner return, scalloped windows and eaves.
        for j in range(2):
            xx=s*(12.46+j*2.672)
            casement(e,xx,side-5.237,1.289,2.392,4.193,1.297,cinnamon,.33,True)
        for j in range(4):
            xx=s*(11.816+j*1.354)
            casement(e,xx,side-5.226,7.182,1.131,9.918,.809,cinnamon,(.669,1.374,.573,1.127)[j])
        for X,Y,W in [(s*8.117,side,5.312),(s*13.581,side-5.244,5.39)]:
            e.use(1,'Gilded belt courses')
            for y,h,c in [(6.51,.201,saffron),(6.381,.064,gilt),(6.641,.066,gilt),(7.092,.125,mauve)]:
                e.box(c,X,y,Y+.086,W,h,.202)
        e.use(2,'Shaped spandrels')
        for x0 in [10.99,13.696,16.373]:
            e.box(umber,s*x0,3.459,side-5.154,.118,5.404,.192)
        e.box(umber,s*13.702,6.147,side-5.154,5.47,.128,.198)
        e.use(0,'Outer eaves')
        e.box(pearl,s*13.808,11.498,side-4.688,6.531,.233,1.724)
        crest(e,s*13.776,side-4.287,11.65,5.911)
        pinnacle(e,s*11.41,side-4.213,11.704,.937)
        if street:
            e.use(2,'Identification')
            e.label(saffron,'MASJID',s*8.059,4.251,x+.105,1.504,.276,.047,1.227,serif())
            e.label(saffron,'SULTAN',s*8.059,3.867,x+.105,1.636,.264,.047,1.216,serif())
            ring(e,dove,s*8.059,5.465,x+.137,.623,.047,.056,38)
            crescent(e,s*8.059,x+.168,5.459,.398)
    e.use(1,'Moulded parapets')
    for y,H,W in [(13.218,.131,7.939),(13.647,.11,7.93),(14.18,.216,10.714),(15.042,.214,10.717)]:
        e.box(mauve,0,y,x+.075,W,H,.178)
    crossband(e,-3.966,x+.188,13.43,7.899,True,4,.243)
    crest(e,0,x+.011,16.759,10.679)
    # One cantilevered balcony over the portico, with a narrow pierced rail.
    e.use(1,'Balcony brackets')
    e.box(cream,0,7.076,x+.668,3.548,.307,1.761,.065)
    for i in [-1,0,1]:
        e.rod(dove,(i*1.161,x,6.448),(i*1.161,x+1.191,6.994),.153,8,.197)
    balcony(e,0,x+1.531,7.21,3.519,True)
    for s in [-1,1]:
        sub=e.sub(s*1.754,x,s*pi/2)
        balcony(sub,-s*.77,0,7.219,1.552)
    drum(e,.236 if street else -.071,27.927 if street else 21.389)

def balcony(e,x,b,y,w,moon=False):
    e.use(2,'Hardwood rails')
    for h in [.055,.982]:e.box(ink,x,y+h,b,w,.093,.099,.022)
    n=round(w/.178)
    for k in range(n+1):
        e.box(ink,x+w*(k/n-.5),y+.5,b,.081 if k%6==0 else .044,.987,.054)
    if moon:crescent(e,x,b+.116,y+.541,.416)

def porte(e):
    # Three columns and four cusped arches. The gate is off-centre along
    # Muscat Street, so both side flights turn back to this level landing.
    e.use(0,'Tiled portico')
    e.box(base,0,.521,35.643,11.293,.978,5.854,.142)
    e.box('e8e0c78',0,1.002,35.666,11.318,.121,5.795)
    for s in [-1,1]:
        for j in range(7):
            z=.036+(j+1)*.146
            e.box(base,s*(7.765-j*.331),z/2,36.052,.395,z,3.981)
            e.box('e6dfd38',s*(7.773-j*.331),z-.002,36.052,.417,.074,4.048,.013)
        for k in [-1,1]:
            b=36.052+1.926*k
            e.use(1,'Porch handrails')
            e.rod(lead,(s*7.911,b,1.072),(s*5.617,b,2.012),.044,7)
            for j in range(4):
                x=7.78-j*.672
                e.rod(lead,(s*x,b,0),(s*x,b,1.08+j*.276),.042,6)
    for i in range(5):
        x=(i-2)*2.533
        e.use(0,'Portico pillars')
        facet(e,cream,(x,38.178),1.02,3.174,.358)
        facet(e,pearl,(x,38.178),1.021,.778,.464)
        facet(e,dove,(x,38.178),3.724,.354,.421,8,.569)
        if i<4:
            e.use(1,'Cusped portico arches')
            opening(e,x+1.266,38.181,1.083,3.547,1.17,4.957,.476,'foil')
            pointed(e,pearl,x+1.266,38.359,1.181,3.586,1.27,.228,.143,'foil')
    e.use(0,'Porte-cochère roof')
    e.box(cream,0,4.911,35.691,11.955,.272,6.672,.069)
    e.box(umber,0,5.095,35.691,12.272,.17,6.918,.041)
    e.taper('6348483',0,5.162,35.697,12.272,1.844,6.956,7.664,2.557)
    for s in [-1,1]:
        e.rod(dark,(s*6.147,39.176,5.127),(s*3.825,36.973,7.022),.058,7)
    e.use(2,'Under-eave lanterns')
    for i in [-1,0,1]:
        e.lathe(lead,i*3.434,35.96,[(4.242,.072),(4.33,.12),(4.877,.019)],9)
        e.lathe('f1d9a54',i*3.434,35.96,[(4.159,.089),(4.258,.141),(4.462,.082)],11)

def finial(e,x,b):
    e.use(2,'Enclosure pillars')
    facet(e,cream,(x,b),.031,2.129,.222)
    facet(e,base,(x,b),.041,.354,.287)
    e.lathe(umber,x,b,[(2.065,.238),(2.087,.311),(2.149,.297),(2.195,.23),(2.235,.297),
             (2.35,.281),(2.458,.19),(2.499,.25),(2.553,.203),(2.61,.151),(2.722,.204),(2.886,.127),(3.041,.014)],16)
def runFence(e,a,z,b):
    e.use(1,'Enclosure wall')
    e.box(base,(a+z)*.5,.306,b,z-a,.607,.28)
    e.box('a7998f8',(a+z)*.5,.652,b,z-a+.037,.101,.408,.021)
    e.use(2,'Wrought ironwork')
    for h in [.73,.92,1.37,1.528]:e.box(jet,(a+z)*.5,h,b,z-a,.051,.052)
    n=round((z-a)/.227)
    for i in range(n+1):
        u=a+i*(z-a)/n
        e.rod(jet,(u,b,.679),(u,b,1.621),.025,5)
        e.use(3,'Gilded ironwork')
        e.lathe(gilt,u,b,[(1.514,.041),(1.573,.067),(1.636,.043),(1.706,.061),(1.846,.005)],6)
        if i<n:
            for k in [-1,1]:
                line(e,jet,(u,.894+.207*k),(u+(z-a)/n,.894-.207*k),b,.019,.029)
    for u in [a,z]:finial(e,u,b)
def enclosure(e):
    for l,r in [(-20.81,-9.272),(-7.381,7.381),(9.272,20.81)]:
        runFence(e,l,r,39.811)
    for sign in [-1,1]:
        side=e.sub(sign*20.81,39.811,sign*pi*.5)
        if sign==1:runFence(side,.01,11.03,0)
        else:runFence(side,-11.03,-.01,0)

