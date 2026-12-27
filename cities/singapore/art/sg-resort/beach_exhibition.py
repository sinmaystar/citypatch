"""A temporary CityPatch exhibition for the library's event room.

The room programme is based on NLB's venue sheet. Exhibits and display
furniture are new. The shared index records the front of each label in
the same local frame as its case, in both Cycles and the game.
"""
from beach_city import *
from math import asin

H=79.92
floorS=.149
def library():return orient(136511,.646)
def podium():return corner(library(),33.742,-15.638)
catalog=[]
def expo():
    return json.loads((folder/'beach-exhibition.json').read_text())

clarity=surface('Pod / laminated clear glass',0xBED9DD,36,.041,.17)
carpet=surface('Pod / silver and indigo carpet',0x6B6D70,37,.916,.015)
felt=surface('Pod / scarlet upholstery',0xAA2535,38,.783,.021)
paper=surface('Pod / museum silk board',0xE5DFCD,39,.793,.019)
china=surface('Library / pearl white soffit',0xE5E5DC,35,.417,.061)
def oval(p,a,d,n=48):
    return shape(p,[(a*cos(tau*i/n),d*sin(tau*i/n)) for i in range(n)])
def circle(p,r,n=24):return oval(p,r,r,n)
def sillLift(b,p,y,level):
    # Upper door and ground door use the same two leaves, in two
    # different lobbies. Opening is 2.10 x 2.40 m per venue brief.
    k,m,f=b.k,b.m,b.f
    body=rect(p,4.931,2.97,0.,1.513,.198)
    m.shaft(cocoa,body,y,y+3.71,slate)
    volume(body,y+3.77,y)
    for i in range(2):
        side=i*2.-1.
        m.box(smoke,side*.531,y+1.204,.001,1.043,2.404,.069,p)
        m.box(pewter,side*1.113,y+1.205,-.092,.124,2.437,.308,p)
        f.box(champagne,side*1.186,y+1.231,-.196,.034,2.426,.143,p)
        f.box(alba,side*1.855,y+1.835,-.018,1.161,3.691,.127,p)
        for x in (1.309,1.664,2.074,2.38):
            f.box(bronze,side*x,y+1.861,-.098,.032,3.633,.054,p)
    m.box(rim,0,y+2.467,-.091,2.338,.134,.309,p)
    m.box(onyx,0,y+2.89,-.094,2.52,.709,.178,p)
    f.box(daylight,0,y+2.398,-.221,2.287,.031,.042,p)
    signs('LIFT   7',p,y+3.026,-.193,1.711,.279,0,'way')
    signs('16   The Pod' if level==1 else '01   The Plaza',p,y+2.692,-.194,1.941,.172,0,'transit')
    f.box(onyx,-1.44,y+1.194,-.192,.221,.677,.127,p)
    f.rod(brass,p(-1.44,y+1.151,-.257),p(-1.44,y+1.151,-.29),.081,sides=16,caps=True)
    f.rod(daylight,p(-1.44,y+1.151,-.291),p(-1.44,y+1.151,-.299),.049,sides=16,caps=True)
    signs(str(level),p,y+1.421,-.271,.188,.134,-1.44,'way')
    m.box(steel,0,y+.012,-.166,2.313,.024,.38,p)
    for j in range(3):f.box(slate,0,y+.028,-.059-j*.085,2.154,.012,.021,p)
    if level>1:
        m.box(china,0,y+3.679,-.008,5.095,.248,.614,p)
        f.box(whiteLed,0,y+3.549,-.22,4.75,.041,.061,p)
    else:
        m.box(china,0,y+5.017,1.478,5.003,2.679,2.946,p)
        m.box(onyx,0,y+4.38,-.167,4.885,1.162,.434,p)
        signs('The Pod    16',p,y+4.519,-.398,3.81,.448,0,'transit')
        signs('National Library',p,y+4.077,-.396,3.39,.28,0,'way')

def armchair(k,p,y):
    # Cross feet under a short swivel stem and a curved wraparound
    # upholstered back with pressed cushions.
    for i in range(2):
        k.box(rim,0,y+.045,0,.692,.059,.059,corner(p,0,0,(.25+.5*i)*pi))
    k.rod(steel,p(0,y+.064,0),p(0,y+.312,0),.049,sides=6)
    k.shaft(felt,rect(p,.722,.692,0,0,.119),y+.267,y+.423,felt)
    k.shaft(felt,rect(p,.64,.579,0,-.052,.097),y+.415,y+.478)
    for j in range(10):
        def pt(i,r):
            t=(i/10.-.5)*pi
            return p(.367*sin(t)*r,y+.335,.336*cos(t)*r)
        def cap(i,r):
            t=(i/10.-.5)*pi
            return p(.401*sin(t)*r,y+.664+.148*cos(t),.403*cos(t)*r)
        for r,s in ((1.,.721),):
            k.polygon(felt,pt(j,r),pt(j+1,r),cap(j+1,r),cap(j,r))
            k.polygon(felt,pt(j+1,s),pt(j,s),cap(j,s),cap(j+1,s))
            k.polygon(felt,cap(j,s),cap(j,r),cap(j+1,r),cap(j+1,s))
            for e in [j] if j==0 else [j+1] if j==9 else []:
                k.polygon(felt,pt(e,s),pt(e,r),cap(e,r),cap(e,s))

def seating(b,p,x,z,a=0):
    k=b.f
    q=corner(p,x,z,a)
    k.rod(alba,q(0,H+.568,0),q(0,H+.615,0),.46,sides=18,caps=True)
    k.rod(steel,q(0,H+.011,0),q(0,H+.579,0),.06,sides=8)
    k.rod(steel,q(0,H+.008,0),q(0,H+.034,0),.307,.226,12,caps=True)
    volume(oval(q,.436,.436,9),H+.631,H)
    for i in (0.,.934,2.757,3.884):
        u=corner(q,1.144*sin(i),1.144*cos(i),-i)
        armchair(k,u,H)
        volume(rect(u,.728,.681),H+.773,H)
    # A pamphlet folded into thirds on each lounge table.
    for j in range(2):k.box(paper,-.112+j*.093,H+.627+j*.011,.06,.207,.011,.29,corner(q,0,0,j*.361))
    k.box(cocoa,-.039,H+.646,.021,.207,.013,.081,corner(q,0,0,.361))
def label(k,q,id):
    # Bronze stanchion, painted edge and ceramic exhibition panel.
    u=corner(q,-1.51,-.043,-.077)
    k.box(cocoa,0,H+.081,0,1.136,.156,.614,u)
    for x in (-.431,.431):k.box(champagne,x,H+1.296,0,.049,2.501,.098,u)
    k.box(cocoa,0,H+1.531,-.097,1.18,1.905,.125,u)
    k.box(paper,0,H+1.531,-.154,1.138,1.855,.039,u)
    k.box(daylight,0,H+2.471,-.237,1.149,.034,.181,u)
    x,y,z=u(0,H+1.531,-.193)
    l,_,v=u(1,H+1.531,-.193)
    a=atan2(v-z,l-x)
    catalog.append([id,[round(t,5) for t in (x,y,z)],round(a,6),1.112,1.823])
    volume(rect(u,1.11,.589),H+2.523,H)
    view(('oldBricks','lighterCard','tidalGates','storyIntro')[id],world(u,.071,H+1.601,-1.857),
         world(u,.041,H+1.481,-.036),64)
def letterCards():
    # The game supplies a bilingual atlas. Cycles receives the English
    # title and text as editable vector type in the lettering collection.
    for (id,(x,y,z),theta,w,h) in catalog:
        data=expo()[id]
        p=pivot(x,0,z,theta)
        signs('S G     /     %02d'%(id+1),p,y+.774,0.,w*.864,.065,0,'logoRed')
        signs(data['era'],p,y+.481,0.,w*.92,.191,0,'dark')
        signs(data['title'],p,y+.223,0.,w*.92,.097,0,'dark')
        for i,line in enumerate(data['lines']):signs(line,p,y+.019-i*.099,0.,w*.942,.064,0,'dark')
        signs(data['credit'],p,y-.811,0.,w*.935,.054,0,'logoRed')
def vitrine(b,q,id):
    k=b.f
    label(k,q,id)
    p=corner(q,.594,0)
    g=rect(p,2.687,1.154,0,0,.061)
    k.shaft(basalt,shrink(g,.952),H,H+.115,onyx)
    k.shaft(china,g,H+.119,H+.783)
    k.shaft(champagne,shrink(g,1.006),H+.784,H+.829)
    k.shaft(paper,g,H+.835,H+.884)
    k.box(slate,0,H+.615,-.599,1.754,.196,.059,p)
    signs(('STAMFORD ROAD','SINGAPORE RIVER','MARINA CHANNEL')[id],p,H+.612,-.649,1.576,.112,0,'way')
    volume(g,H+1.599,H)
    # Edge tint is kept in geometry to register the case even at night.
    glassCase=b.extra[0]
    for a,w,t in faces(g):
        wall(glassCase,clarity,a,w,H+.881,H+1.874)
        k.box(green,0,H+1.876,0.,w,.021,.012,a)
        if w>1.3:
            for s in (-.496,.496):
                k.box(brightMetal,s*w,H+1.379,0.,.019,.994,.023,a)
                k.box(brass,s*w,H+1.837,0,.043,.103,.041,a)
            k.box(whiteLed,0,H+.894,.012,2.463,.027,.034,a)
    glassCase.cap(clarity,g,H+1.879)
    return p

def old_library(b,q):
    p=vitrine(b,q,0)
    k=b.f
    t=H+.911
    k.box(mosaic,0,t-.01,0,2.49,.04,1.041,p)
    # T-shaped wings and the tall, exposed-brick flank of the library.
    k.box(brick,-.211,t+.234,.022,.537,.451,.904,p)
    k.box(brick,.031,t+.179,.211,2.258,.344,.412,p)
    k.box(alba,.034,t+.369,.211,2.302,.047,.438,p)
    k.box(brick,-.211,t+.435,.002,.548,.083,.955,p)
    k.box(china,-.211,t+.484,.002,.571,.025,.977,p)
    for x0,x1 in ((-1.051,-.499),(.094,1.128)):
        n=round((x1-x0)/.097)
        for j in range(2):
            y=t+.098+j*.158
            w=x1-x0
            k.box(cut,(x0+x1)*.5,y,-.015,w,.113,.026,p)
            for i in range(n+1):k.box(china,mix(x0,x1,i/n),y,-.043,.019,.129,.071,p)
            k.box(china,(x0+x1)*.5,y+.071,-.038,w+.018,.024,.103,p)
    # Stacked steps, sun-deflecting fins and the projecting porch.
    for i in range(3):k.box(granite,.368,t+.016+i*.022,-.214,.764-.033*i,.018,.534-.069*i,p)
    for x in (.076,.646):k.box(china,x,t+.121,-.311,.031,.201,.038,p)
    k.box(alba,.37,t+.219,-.253,.827,.037,.494,p)
    k.box(onyx,.37,t+.139,-.062,.474,.122,.029,p)
    for i in range(4):k.box(panel,.205+i*.124,t+.139,-.086,.023,.114,.025,p)
    for i in range(3):
        k.box(china,-.217,t+.225+.071*i,-.494,.45-.047*i,.019,.024,p)
    k.box(feldspar,-.717,t+.179,-.382,.207,.324,.091,p)
    for z in (-.438,-.331):
        k.box(brick,-.744,t+.166,z,.051,.313,.026,p)
    view('oldLibrary',world(p,1.342,H+1.784,-1.932),world(p,.009,H+1.117,.095),42)
def lighter(b,q):
    p=vitrine(b,q,1)
    k=b.f
    h=H+.934
    for x in (-.662,.662):
        k.box(bronze,x,h-.021,0,.209,.059,.581,p)
        k.box(champagne,x,h+.007,0,.135,.028,.437,p)
    # Raked bow, broad transom stern and a roof over the after-deck.
    # Sections narrow as they meet the keel. Keep each strake a solid
    # colour so that the offset between consecutive planks catches light.
    def pt(u,v,s=1):
        x=mix(-1.143,1.199,u)-.193*(1.-v)*u**4+.075*(1.-v)*(1.-u)**6
        breadth=.347+.03*sin(u*pi)-.297*u**5-.118*(1.-u)**5
        rise=.119*u**4+.088*(1.-u)**6
        return p(x,h+.364*v+rise*(.682+.318*v),s*(.549+.451*sin(v*pi*.5))*breadth)
    for j,col in enumerate((onyx,cocoa,cedar,teak,ruby,china,shutters)):
        for s in (-1,1):
            k.patch(col,13,1,lambda u,v:pt(u,(j+v)/7.,s))
    for u in (0,1):k.patch(cedar,1,6,lambda s,v:pt(u,v,2*s-1))
    for s in (-1,1):
        k.rail(feldspar,16,.027,lambda u:pt(u,1,s),5)
    k.patch(basalt,15,1,lambda u,v:pt(u,.701,2*v-1))
    # Timber deck at the bow, crates amidships, rope-darkened shelter.
    for i in range(8):
        u=.781+.025*i
        k.rod(teak,pt(u,.993,-1),pt(u,.993,1),.029,sides=4,caps=True)
    for x in (-.999,-.556):
        for s in (-1.,1.):
            k.box(bronze,x,h+.509,s*.247,.034,.376,.037,p)
    for s in (-1,1):k.box(cedar,-.767,h+.434,s*.249,.55,.123,.022,p)
    k.patch(cocoa,4,8,lambda u,v:p(-1.142+.738*u,h+.663+.116*sin(pi*v),.773*(v-.5)))
    for x in (-1.115,-.925,-.74,-.551,-.434):
        k.rail(pale,9,.014,lambda v:p(x,h+.672+.116*sin(pi*v),.773*(v-.5)),4)
    for i in range(10):
        x=-.395+i%5*.221
        z=.148 if i<5 else -.116
        y=h+.379
        if i%4!=1:
            k.box(teak,x,y,z,.19,.217,.21,p)
            for s in (-1,1):k.box(bronze,x+.064*s,y,z,.031,.227,.219,p)
        else:
            k.rod(brass,p(x,y-.113,z),p(x,y+.126,z),.11,sides=9,caps=True)
            for v in (-.072,.096):k.rod(cocoa,p(x,y+v,z),p(x,y+v+.014,z),.119,sides=9)
    k.rod(onyx,p(-.858,h+.347,.263),p(-1.268,h+.218,.364),.029,sides=6)
    k.rod(alba,p(.809,h+.484,0),p(.809,h+.617,0),.026,sides=6,caps=True)
    view('tongkang',world(p,1.041,H+1.769,-1.939),world(p,-.11,H+1.38,0),45)
def barrage(b,q):
    p=vitrine(b,q,2)
    k=b.f
    t=H+.973
    # Nine individual bays. Lower three crest gates in this section to
    # demonstrate outflow at low tide. The water areas are separated.
    k.box(green,0,t-.05,.284,2.581,.124,.464,p)
    k.box(blue,0,t-.067,-.284,2.581,.089,.464,p)
    for s in (-1,1):
        k.box(granite,s*1.22,t+.024,0,.139,.263,1.017,p)
        k.box(grass,s*1.215,t+.148,0,.119,.042,.987,p)
    for j in range(10):
        x=(j-4.5)*.244
        k.box(concrete,x,t+.098,.016,.041,.298,.431,p)
        k.box(china,x,t+.246,.016,.058,.029,.453,p)
        k.box(panel,x,t+.322,.091,.057,.151,.098,p)
        if j<9:
            if 3<=j<6:
                k.box(cyan,x+.122,t+.023,-.027,.192,.024,.248,p)
                for r in range(3):
                    k.box(frost,x+.062+r*.063,t+.049,-.101,.026,.02,.161,p)
            else:
                k.box(darkBar,x+.122,t+.082,-.049,.198,.189,.044,p)
                k.box(rim,x+.122,t+.175,-.051,.194,.027,.054,p)
    k.box(alba,0,t+.283,.063,2.443,.048,.127,p)
    for z in (.001,.131):
        k.box(china,0,t+.343,z,2.417,.023,.022,p)
    view('barrage',world(p,.951,H+1.743,-1.789),world(p,0,H+1.146,.009),43)

def drawingroom(b):
    k,m,f=b.k,b.m,b.f
    pane=b.extra[0]
    p=podium()
    # Rounded corner aligned with the Middle / North Bridge junction.
    # Scale a cubic superellipse to the specified 436 m² footprint.
    def curve(a):
        def edge(x):return (1. if x>=0 else -1.)*abs(x)**(2./3.)
        return (12.411*edge(cos(a)),10.043*edge(sin(a)))
    def shell(s=1.):return shape(p,[(u*s,v*s) for u,v in (curve(tau*j/48.) for j in range(48))])
    area=shell()
    skirt=shell(1.064)
    # A 3.8 m soffit and a central 6.8 m lantern over the glass drum.
    k.shaft(panel,skirt,H-.999,H-.212,basalt)
    k.shaft(onyx,area,H-.211,H,carpet)
    volume(area,H,H-1.212)
    for j,(r,w,a) in enumerate(faces(area)):
        wall(pane,clarity,r,w,H+.141,H+3.604)
        m.box(china,0,H+.082,0,w+.037,.179,.291,r)
        m.box(alba,0,H+3.662,0,w+.027,.296,.456,r)
        for k1 in range(max(1,round(w/1.637))):
            m.box(panel,-w*.499+k1*w/max(1,round(w/1.637)),H+1.919,0,.093,3.673,.225,r)
        f.box(green,-w*.499,H+1.921,-.122,.056,3.617,.059,r)
        f.box(steel,0,H+.94,.092,w+.009,.063,.042,r)
        f.box(smoke,0,H+3.414,.109,w+.023,.119,.135,r)
        if j in (6,7,8,9,24,25,26):
            t=H+3.117-.345*noise(j*6)
            wall(f,concrete,r,w-.132,t,H+3.404,.138)
            f.box(rim,0,t,.143,w-.117,.042,.046,r)
        # Frame and panes share their true sill, no impassable box
        # underneath the hall. The sloping lantern gets a stepped cap.
        volume(rect(r,w+.072,.222),H+3.803,H+.001)
    def ringAt(s,t,z):return p(cos(t*tau)*s*13.,z,sin(t*tau)*s*10.68)
    lip=shell(1.091)
    iris=oval(p,5.782,4.896)
    join(m,china,lip,H+3.786,iris,H+3.811)
    k.patch(china,48,3,lambda u,v:blend(p(curve(u*tau)[0]*1.085,H+4.168,curve(u*tau)[1]*1.085),ringAt(.403,u,H+5.259),sqrt(v)))
    join(k,panel,lip,H+3.784,shell(1.117),H+3.959)
    join(k,rim,shell(1.117),H+3.959,shell(1.085),H+4.168)
    join(m,smoke,iris,H+3.811,oval(p,5.261,4.315),H+5.251)
    # A shallow double-curved crown above the central reveal.
    def dome(u,v):
        t=v*pi*.5
        return ringAt(.403*cos(t),u,H+5.212+1.588*sin(t))
    pane.patch(clarity,48,7,lambda u,v:dome(u,v*.982))
    k.cap(panel,oval(p,.179,.164,18),H+6.8)
    for j in range(16):
        m.rail(panel,11,.067,lambda v:dome(j/16,v),5)
        m.rod(panel,ringAt(.415,j/16.,H+5.267),ringAt(.451,j/16.,H+3.824),.093,sides=6)
        f.rod(china,ringAt(.392,j/16.,H+5.249),ringAt(.412,j/16.,H+3.868),.058,sides=5)
    for j in (0.,.236,.497,.777):
        m.rail(rim,48,.058,lambda u:dome(u,j),5)
    f.rail(daylight,64,.035,lambda u:ringAt(.408,u,H+3.878),6)
    f.rail(china,64,.084,lambda u:ringAt(.424,u,H+3.861),5)
    for (a,c),(d,e) in zip(pairs(lip),pairs(iris)):
        volume([a,c,e,d],H+4.785,H+3.764)
    volume(iris,H+5.681,H+5.118)
    volume(oval(p,4.871,4.132),H+6.289,H+5.637)
    volume(oval(p,3.31,2.961),H+6.81,H+6.188)
    # Recessed luminous seams and ambient lighting track.
    for r in (.508,.536,.771,.91):
        f.rail(daylight if r in (.508,.91) else rim,64,.039,lambda a:ringAt(r,a,H+3.763),6)
    for j in range(40):
        low=ringAt(.771,j/40.,H+3.632)
        f.rod(darkBar,low,ringAt(.771,j/40.,H+3.77),.081,sides=8)
        f.rod(whiteLed,ringAt(.771,j/40.,H+3.597),low,.071,sides=9,caps=True)
    sillLift(b,corner(p,-6.,-5.27,pi),H,16)
    # Registration table and the introduction, beside the lift.
    q=corner(p,-1.15,-6.22,pi)
    label(f,q,3)
    r=corner(p,-2.194,-5.807,pi)
    f.box(china,0,H+.493,0,1.602,.971,.658,r)
    f.box(teak,0,H+1.003,0,1.716,.073,.794,r)
    f.box(cocoa,0,H+.658,-.332,1.644,.507,.071,r)
    signs('The Pod',r,H+.661,-.384,1.413,.243,0,'serif')
    volume(rect(r,1.702,.781),H+1.038,H)
    for j in range(4):f.box(paper,.277-.046*j,H+1.061+.029*j,-.064,.514,.022,.325,corner(r,0,0,j*.082))
    old_library(b,corner(p,-8.418,1.625,1.419))
    lighter(b,corner(p,-3.21,6.676,.413))
    barrage(b,corner(p,3.768,6.865,-.381))
    # A demountable 4 m by 3 m stage, its screen, and the audience.
    stage=corner(p,8.815,-.242,-1.587)
    f.box(basalt,0,H+.115,0,4.,.23,3.,stage)
    f.box(mosaic,0,H+.239,0,3.987,.022,2.976,stage)
    volume(rect(stage,4.,3.),H+.25,H)
    f.box(onyx,0,H+1.611,.912,3.144,2.29,.186,stage)
    f.box(shutters,0,H+1.684,.792,2.732,1.718,.089,stage)
    f.box(brass,0,H+1.503,.725,1.934,.016,.021,stage)
    signs('SINGAPORE',stage,H+1.868,.724,2.362,.462,0,'serif')
    signs('RIVER   AND   CITY',stage,H+1.302,.724,1.931,.166,0,'transit')
    for x in (-1.191,1.191):
        f.box(bronze,x,H+.416,.95,.087,.426,.089,stage)
        f.box(steel,x,H+.286,.913,.433,.076,.671,stage)
    # Wheat-coloured rostrum and a pair of gooseneck microphones.
    lectern=corner(stage,-1.262,-.627,.194)
    f.box(steel,0,H+.287,0,.721,.061,.537,lectern)
    f.box(teak,0,H+.824,0,.557,1.021,.33,lectern)
    f.box(brass,0,H+.846,-.181,.463,.738,.023,lectern)
    f.box(onyx,0,H+.978,-.198,.434,.374,.022,lectern)
    signs('NLB',lectern,H+.976,-.223,.361,.181,0,'way')
    f.box(cocoa,0,H+1.34,0,.664,.097,.436,lectern)
    for x in (-.229,.229):
        f.rod(onyx,lectern(x,H+1.381,-.114),lectern(x,H+1.613,-.074),.012,sides=5)
        f.rod(onyx,lectern(x,H+1.613,-.074),lectern(.415*x,H+1.757,.128),.014,sides=5)
        f.rod(cut,lectern(.415*x,H+1.757,.128),lectern(.3*x,H+1.784,.196),.032,sides=6,caps=True)
    volume(rect(lectern,.741,.543),H+1.731,H+.247)
    volume(rect(stage,3.121,.32,0,.895),H+2.768,H+.252)
    seating(b,p,3.596,-3.588,.6)
    seating(b,p,3.709,.887,.93)
    # Unbroken public route behind all cabinets and seating groups.
    view('podLobby',world(p,-6.,H+1.638,-3.26),world(p,2.72,H+1.347,1.417),68)
    view('podRoom',world(p,-5.881,H+1.668,3.532),world(p,2.944,H+2.79,-.667),66)
    view('podCrown',world(p,1.711,H+1.006,3.505),world(p,1.124,H+5.914,-.635),77)
    view('podBay',world(p,9.205,H+1.657,4.486),(-2471.,75.,-996.),62)
    view('podLibrary',world(p,-10.927,H+1.648,-2.138),world(p,2.615,H+1.645,.058),73)
    view('podAerial',world(p,-19.36,104.913,-29.358),world(p,1.55,H+3.188,.713),52)

