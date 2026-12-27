"""Two small interactive lift portals, aligned with the game's transfer points.

A playable landing is included at both ends. The internal lift shaft and
unreachable hotel room interiors are omitted. Door leaves export separately.
"""
from workshop import *
def build_lifts():
    metal=surface('Brushed bronze lift doors',0xB6976F,14,.31,.69)
    glassBlack=surface('Anodized lift reveal',0x242E32,6,.35,.37)
    guide=surface('Illuminated wayfinding',0xFBCC83,7,.18,.39)
    for upper in [False,True]:
        key='Observation lift' if upper else 'Ground lift'
        structure=Kit(key+' / outer portal and sandstone casing',418)
        details=Kit(key+' / controls, guide and screen',133,False)
        if upper:
            # Local -Z faces the bay-side terrace.
            y=207;angle=1.33
            centre=pivot(99.65,207,-12.95,angle)(0,0,-1.718)
            title='HOTEL   •   L1'
        else:
            y=0;angle=-.151
            centre=pivot(95.25,0,-17.82,angle)(7.48,0,-4.157)
            title='SKYPARK'
        p=pivot(*centre,angle)
        h=4.52 if upper else 5.58
        end=3.37 if upper else 4.39
        floor=207 if upper else 0
        # A recessed mirrored entrance with two side niches behind the metal
        # surround. The collision of the back wall is set behind the doors.
        structure.box(balcony,0,h*.5,(end+1.23)*.5,5.417,h,end-1.23,p)
        structure.box(under,0,h-.23,end*.5,5.812,.421,end+.487,p)
        structure.box(pearl,0,h+.021,end*.5,5.901,.119,end+.496,p)
        structure.box(bronze,0,h-.394,end*.5,5.951,.061,end+.511,p)
        structure.box(tile,0,.034,.411,5.611,.152,2.074,p)
        structure.box(deep,0,3.45,.463,5.119,.184,1.582,p)
        structure.box(glassBlack,0,3.181,.167,2.648,.734,.712,p)
        structure.box(guide,0,2.829,-.102,2.272,.041,.16,p)
        structure.box(glassBlack,0,h*.68,.651,5.274,h*.57-.084,1.281,p)
        structure.box(sand,0,.161,-.089,2.611,.113,.231,p)
        structure.box(edge,0,.179,-.061,2.118,.102,.128,p)
        details.box(guide,0,2.777,.606,1.841,.078,.911,p)
        details.box(mist,0,1.643,1.198,2.137,2.153,.043,p)
        details.box(bronze,0,1.099,1.119,2.263,.114,.113,p)
        for side in (-1,1):
            structure.box(bronze,1.333*side,1.463,-.09,.287,2.912,.219,p)
            structure.box(glassBlack,1.103*side,1.42,.522,.079,2.847,1.104,p)
            structure.box(under,2.114*side,h*.47,.621,1.269,h*.937,1.467,p)
            structure.box(bone,2.096*side,h*.458,-.157,1.128,h*.902,.151,p)
            structure.box(brass,1.177*side,1.461,-.139,.067,2.866,.113,p)
            for j in range(8):
                details.box(metal,side*(1.626+j*.135),h*.46,-.249,.038,h*.878,.059,p,False)
            for j in range(5):
                details.box(bright,side*2.734,1.961,.143+j*(end-.22)/4,.153,3.868,.12,p,False)
            details.box(guide,1.49*side,1.426,-.237,.023,2.691,.068,p)
            # The separate leaves are animated along the sill in Three.js.
            doors=Kit(key+' / '+('left' if side<0 else 'right')+' sliding leaf',125,False)
            doors.box(metal,.554*side,1.471,-.043,1.093,2.615,.136,p)
            doors.box(brass,.058*side,1.478,-.106,.048,2.54,.035,p)
            doors.box(under,.936*side,1.478,-.104,.042,2.54,.03,p)
            for j in range(5):
                doors.box(sand,(.257+.036*j)*side,1.478,-.121,.014,1.997,.023,p,False)
        details.box(glassBlack,-1.821,1.377,-.307,.352,1.091,.151,p)
        for h2 in [1.174,1.509]:
            details.rod(brass,p(-1.821,h2,-.383),p(-1.821,h2,-.437),.109,.105,12,True)
            details.rod(guide,p(-1.821,h2,-.445),p(-1.821,h2,-.452),.073,.074,12,True)
        details.box(glassBlack,0,3.772,-.078,.873,.413,.096,p)
        details.box(brass,0,4.011,-.071,.91,.039,.093,p)
        details.box(brass,0,3.543,-.071,.91,.039,.093,p)
        lettering.append(['57   ↓' if upper else '1   ↑',list(p(0,3.786,-.131)),angle,.617,.238])
        lettering.append([title,list(p(0,3.188,-.219)),angle,2.147,.316])
        for h2,arrow in [(1.174,'↓'),(1.509,'↑')]:
            lettering.append([arrow,list(p(-1.821,h2,-.461)),angle,.083,.1])
        # A vertical wayfinding slab is set outside the door reveal.
        s=3.57 if upper else -3.458
        d=-.736 if not upper else -.493
        if upper:s=2.479
        details.box(under,s,.114,d,1.276,.227,.561,p)
        details.box(cedar,s,1.338,d,1.012,2.49,.216,p)
        details.box(deep,s,1.371,d-.147,.948,2.389,.104,p)
        details.box(brass,s,1.538,d-.207,.804,.019,.047,p)
        details.box(brass,s,.541,d-.207,.804,.018,.051,p)
        lettering.append(['SKYPARK',list(p(s,1.918,d-.222)),angle,.871,.168])
        lettering.append(['LIFT',list(p(s,1.214,d-.222)),angle,.801,.177])
        lettering.append(['↓   L1' if upper else '↑   57',list(p(s,.847,d-.222)),angle,.689,.229])
        for a,b,r,t in [(-2.677,2.677,1.163,end),(-2.667,-1.161,-.15,1.18),(1.161,2.667,-.15,1.18)]:
            ring=[p(u,0,v) for u,v in [(a,r),(b,r),(b,t),(a,t)]]
            barriers.append([floor,round(floor+h+.07,3),[[round(x,3),round(z,3)] for x,y,z in ring]])
