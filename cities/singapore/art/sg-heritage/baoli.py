"""Campbell Lane, Singapore. Indian Heritage Centre.

Metric interpretation of the four floor plans and south elevation published
by URBNarc. u is parallel to the pedestrian street, b points out of the
curtain wall. u=0, b=0 is halfway along the surveyed front boundary. The
well motif alternates between two sets of horizontal landings. Each tread
and node is formed at the same level as its corresponding external member.
"""
from civic import *
from random import Random
steel='565c622'
steelBar='a4a8ab2'
silver='c6ccce2'
iron='393c412'
rubber='191d232'
black='252a2d2'
zinc='989ea22'
concrete='bdbdb78'
limestone='d5ccbd8'
ice='e0e1d75'
overhead='ede2d45'
dark='675a498'
grey='7776708'
wood='8e52293'
battens='c582433'
brass='c48f452'
bronze='8e64432'
light='f7edce4'
candle='ffcb7c4'
chalk='cfc9bb'
cream='e8d3ae'
W=8.695
x0=-15.715
X=[x0+W*i for i in range(4)]
L=-19.33;R=16.947
ys=[.84,5.55,9.55,13.55,17.55]
Y=ys[1]
end=18.79
P=19.312
wall=-1.931
N=12
riser=2/N
tread=.27
run=tread*N
land=1.25
rest=W-2*run-land
finishes=['9189818','918f888','9999908','888a868']
def plan(e,path,c,a,b,label='Shell',level=0):
    pts=[e.p(u,v,0)[:2] for u,v in path]
    area=sum(p[0]*q[1]-p[1]*q[0] for p,q in zip(pts,pts[1:]+pts[:1]))
    e.h.slab(c,a,b,pts=pts if area>0 else pts[::-1],name=label,level=level)
def wallStrip(e,c,u,j,y,t,b,d=.16,level=0,name='Interior lining'):
    e.use(level,name).box(c,(u+j)*.5,(y+t)*.5,b,j-u,t-y,d)
def diagram(e):
    # The large reflections in this skin are calculated by a live planar
    # camera in WebGL. Store the same low-iron glass in the Cycles file.
    e.h.live=True
    e.use(0,'Low iron coating')
    e.face('c4dbe222',[(L,.031,4.53),(R,.031,4.53),(R,.031,end),(L,.031,end)])
    e.h.live=False
    for j in [-1,1]:
        u=L if j<0 else R
        g=e.sub(u,-1.114,j*pi*.5)
        g.use(1,'Tempered returns')
        for i in range(7):
            y=4.56+i*2.033
            g.box(steelBar,0,y,.047,2.274,.078,.073)
            g.box('3546569',0,y+1.,-.014,2.173,1.934,.04)
        e.use(0,'Bronze corner')
        e.box(steel,u,11.658,-.017,.104,end-4.429,.243)
        e.use(2,'Corner trims').box(silver,u,11.651,.076,.041,end-4.433,.049)
    # The intersections are expressed by five nested profiles. Recessed web,
    # outer weather seal, brushed aluminium, shadow reveal and polished lip.
    def bar(u,y,v,t,big=False):
        if v<=L+.02 or u>=R-.02:return
        if u<L:y,u=y+(t-y)*(L-u)/(v-u),L
        if v>R:t,v=t-(t-y)*(v-R)/(v-u),R
        if hypot(v-u,t-y)<.017:return
        e.use(0 if big else 1,'Diagonal mullions')
        rake(e,steel,u,y,-.057,v,t,.233 if big else .146,.265 if big else .213)
        e.use(1,'Pressure plates')
        rake(e,iron,u,y,.063,v,t,.258 if big else .175,.041)
        rake(e,steelBar,u,y,.093,v,t,.187 if big else .094,.061)
        e.use(4,'Aluminium gaskets')
        rake(e,silver,u,y+.031,.131,v,t+.031,.021,.025)
        rake(e,'69757c2',u,y-.023,.131,v,t-.023,.013,.019)
        l=hypot(v-u,t-y)
        n=max(1,round(l/.602))
        for i in range(n):
            d=(i+.333)/n
            e.box(iron,u+(v-u)*d,y+(t-y)*d,.131,.015,.015,.018)
    # Each rise across the elevation is a pair of intersecting steel lines.
    # On every other pair the short flat coincides with a landing.
    for i in range(-1,9):
        u=x0+i*W*.5;v=u+W*.5
        for j in range(-1,7):
            y=Y+2*j
            if j>=0:bar(u-.618,y,u+.618,y,(i+j)%2==0)
            if j<6:
                for k in [-1,1]:
                    yy=y if k==1 else y+2
                    a,b=u+.604,v-.604;t=yy+2*k
                    if j<0:
                        if k<0:b=(a+b)/2;t=Y-1
                        else:a=(a+b)/2;yy=Y-1
                    bar(a,yy,b,t,(i+j)%2==1 and i%2==1)
            elif j==6:
                bar(u+.61,y,u+2.238,y+1.073)
                bar(v-2.238,y+1.073,v-.61,y)
            if j<0 or u<L or u>R:continue
            e.use(2,'Panel joint')
            h=2 if j<6 else 1.134
            e.box('30353c2',u,y+h/2,.055,.017,h-.019,.015)
    for y in [4.532,18.604,end]:
        bar(L,y,R,y,True)
    e.use(0,'Fascia and soffit')
    e.box(black,(L+R)/2,4.478,-1.049,R-L,.313,2.273)
    e.box(steelBar,(L+R)/2,4.326,-.018,R-L,.069,.239)
    e.box(black,(L+R)/2,17.879,-1.094,R-L,.782,2.227)
    # V-shaped structural piers standing on granite street benches.
    for i,x in enumerate(X):
        for k in [-1,1]:
            e.use(0,'Tapered apron')
            rake(e,zinc,x+k*.933,1.223,-.23,x+k*2.995,4.413,.394,.429)
            e.use(2,'Tapered apron bevel')
            rake(e,steelBar,x+k*.77,1.216,-.011,x+k*2.83,4.414,.042,.035)
            rake(e,iron,x+k*1.094,1.216,-.021,x+k*3.155,4.414,.028,.025)
        e.use(1,'Apron tie')
        e.box(zinc,x,1.309,-.228,2.228,.331,.434,.043)
        e.box(iron,x,1.184,-.208,2.037,.11,.336)
        e.use(0,'Street benches')
        wid=7.392 if not i else W
        u=x if not i else x-(.281 if i==3 else 0)
        e.box('72736c8',u,.965,-.456,wid,.342,1.416,.048)
        e.use(2,'Seat cap')
        for j in range(5):
            e.box(finishes[(i*7+j)%4],u+(j-2)*wid/5,1.194,-.443,wid/5-.013,.117,1.488,.019)
        for j in [-1,1]:e.box(light,u+j*2.832,1.074,.264,.458,.029,.019)
    # Signboard is on axis with the first pier. Cut individual letterforms,
    # then rotate them about the axis normal to the plane of the blade.
    t=e.sub(-17.143,1.128,pi/2)
    t.use(1,'Cantilever sign')
    t.box('20262c2',0,8.526,0,1.829,7.514,.19,.033)
    for j in [-1,1]:
        t.box(iron,j*.814,8.526,0,.051,7.524,.222)
        t.box(iron,.982,8.526+3.36*j,0,.536,.129,.178)
        edge=t if j>0 else t.sub(0,0,pi)
        edge.use(2,'Indian Heritage Centre')
        edge.box('1a212d2',0,8.526,.109,.981,7.487,.055)
        a='INDIAN HERITAGE CENTRE'
        base=len(a)-1
        for i,v in enumerate(a):
            if v==' ':continue
            part='Illuminated sign '+v+str(i)+' '+str(j)
            edge.use(3,part)
            edge.label('e6e6dc4',v,0,0,.14,.242 if v!='I' else .046,.324,.021)
            points=edge.part.verts
            for h,p in enumerate(points):
                dx=p[0]-edge.o[0];dy=p[1]-edge.o[1]
                u=dx*edge.dx+dy*edge.dy;b=dx*edge.dy-dy*edge.dx
                points[h]=edge.p(-p[2],b,8.51+(i-base*.5)*.314+u)

def stairs(e):
    # Every inclined flight has a constant storey of headroom. A landing
    # at the intermediate level continues forward to the next bay.
    for h in range(2):
        y=ys[h+1]
        for j in range(3):
            u=X[j];start=u+land*.5
            s=1
            for n in range(2):
                a=start+n*(run+rest)*s
                base=y+n*2.
                e.use(1,'Metal undercarriage')
                for d in [-1.691,-.334]:
                    rake(e,steel,a,base-.13,d,a+run*s,base+1.876,.193,.112)
                e.use(2,'Granite treads')
                for k in range(N):
                    b=a+(k+.5)*s*tread
                    z=base+(k+1)*riser
                    e.box(finishes[(k+j)%4],b,z-.039,-1.015,tread+.018,.078,1.463,.009)
                    e.box(steel,b+.101*s,z-.096,-1.015,.067,.129,1.427)
                    e.use(4,'Tread highlights')
                    e.box('b7b7ab2',b-.117*s,z-.007,-1.015,.027,.014,1.442)
                    e.use(2,'Granite treads')
                if n==0:e.box(steel,u+W*.5,y+1.914,-1.015,rest,.172,1.454)
                for d in [-1.795,-.215]:
                    e.use(2,'Dowel rails')
                    e.rod(battens if d< -1 else steelBar,(a-.04*s,d,base+1.056),(a+run*s,d,base+3.07),.038,9)
                    m=(land if n else rest)*.5
                    e.rod(battens if d< -1 else steelBar,(a+run*s,d,base+3.07),(a+(run+m)*s,d,base+3.07),.039,9)
                    if n==0:
                        e.rod(steelBar,(a+run*s,d,base+3.068),(a+(run+rest)*s,d,base+3.068),.039,9)
                    if d> -1:
                        for k in [0,4,8,12]:
                            p=a+tread*k*s
                            z=base+2*k/N
                            e.rod(steelBar,(p,d,z-.09),(p,d,z+1.047),.026,8)
                    else:
                        for k in [2,8]:
                            p=a+tread*k*s
                            e.rod(steelBar,(p,-1.92,base+k*riser+1.074),(p,d,base+k*riser+1.074),.024,8)
    for h in range(3):
        for j,x in enumerate(X):
            if h==2 and not j or h==0 and j==3:continue
            y=ys[h+1]
            e.use(1,'External landings')
            e.box(steel,x,y-.116,-1.027,land,.232,1.873)
            if (j==0 or h==2 or j==3 or h==0):
                side=-1 if j==0 or h==0 else 1
                e.box(steel,x+side*.63,y+.52,-1.028,.059,1.011,1.567)
                e.box(battens,x+side*.63,y+1.039,-1.016,.081,.051,1.591)
            for s in [-1,1]:
                e.box(black,x+s*.63,y+1.113,-1.891,.082,2.331,.231)
                e.box(zinc,x+s*.577,y+1.103,-1.813,.037,2.206,.078)
            e.box(steel,x,y+2.239,-1.918,1.341,.097,.227)
            e.use(2,'Storey marks')
            e.label(light,str(h+2),x,y+2.541,-1.863,.154,.222,.028)
            e.box(light,x,y+2.158,-1.902,.607,.033,.19)
    for h in range(3):
        y=ys[h+1]
        u=L+.214
        for a,x in enumerate(X):
            if h==2 and not a or h==0 and a==3:continue
            wallStrip(e,ice,u,x-.606,y,y+4,wall-.115,.231)
            wallStrip(e,ice,x-.606,x+.606,y+2.262,y+4,wall-.115,.231)
            u=x+.606
        wallStrip(e,ice,u,R,y,y+4,wall-.115,.231)


def entrance(e):
    # Six metre portal. Carved stone in successive reveals, door leaves
    # held open against the interior returns and a pair of glass sliders.
    f=e.sub(P,-1.352)
    for j in [-1,1]:
        for k,c in enumerate(['8c82738','ac9b848','8978628','a692728','c3b8a48','b59c718']):
            f.use(1,'Portal • cassettes')
            w=1.637-.076*k
            d=.814-.022*k
            f.box(c,j*(w-.038),3.97,d-.788,.096,6.258,.44+(5-k)*.062,.022)
            if j<0:f.box(c,0,6.917-.053*k,d-.776,2*w,.124,.432+(5-k)*.063,.022)
        b=.419
        f.use(1,'Dressed stone inclines')
        f.box('9288818',1.545*j,3.915,b-.054,.213,6.151,.117)
        f.box(concrete,j*1.414,3.901,b,.031,6.148,.036)
        f.box('b99b695',j*1.638,3.918,b,.03,6.159,.039)
        f.box('5d5f572',j*1.426,3.891,b-.042,.053,6.11,.061)
        f.use(2,'Up-lights')
        f.lathe(steel,j*1.511,b+.303,[(.831,.091),(.857,.142),(.869,.122)],16)
        f.lathe(light,j*1.511,b+.303,[(.869,.096),(.871,.094)],16)
        f.box(light,j*1.118,.858,-.269,.059,.012,1.324)
        # A scrolling vine with alternating buds up both sides of the portal.
        f.use(4,'Carved vine')
        p=None
        for i in range(141):
            t=i*tau/10
            u=1.54+.058*sin(t)
            q=(u*j,b+.016,.857+i*.0434)
            if p:f.rod('d3bc865',p,q,.015,5)
            p=q
            if i%5==0 and i<140:
                s=-1 if i%10 else 1
                x=(1.54-s*.027)*j
                f.rod('c6ad895',q,(x,b+.012,q[2]+.075),.014,6,.032)
                f.rod('d1b9895',(x,b+.012,q[2]+.075),(x,b+.021,q[2]+.16),.029,6,.005)
        # The timber doors and their soffit are discrete cassettes.
        f.use(2,'Carved door leaves')
        f.box(wood,1.207*j,3.811,-.325,.151,5.958,1.307,.018)
        w=f.sub(1.138*j,-.327,-j*pi/2)
        for i in range(9):
            y=1.183+.659*i
            w.use(2,'Portal joinery')
            w.box(battens,0,y,.025,1.163,.599,.073,.016)
            for k in [-1,1]:
                t=k*.296
                w.box(wood,t,y,.066,.513,.511,.038,.014)
                w.box('b777323',t,y,.089,.416,.416,.024,.014)
                ring(w,bronze,t,y,.101,.162,.018,.019,14)
                w.use(4,'Timber quatrefoils')
                for d in range(6):
                    a=d*tau/6
                    w.rod('75411f3',(t,.112,y),(t+.143*sin(a),.11,y+.143*cos(a)),.035,5,.011)
                w.rod(brass,(t,.102,y),(t,.143,y),.044,7,.03)
                w.use(2,'Portal joinery')
        f.use(2,'Guards')
        f.box(iron,1.051*j,2.356,-.999,.058,3.023,.089)
        f.box(steelBar,.955*j,2.048,-.896,.043,.764,.048)
        for y in [1.726,2.399]:f.box(steelBar,.955*j,y,-.936,.047,.044,.111)
    f.use(1,'Carved overhead')
    f.box(wood,0,6.644,-.235,2.457,.178,1.498)
    f.use(2,'Ceiling rosettes')
    for i in range(4):
        for j in [-1,1]:
            x=(i-1.5)*.573;z=-.21+j*.299
            f.box(battens,x,6.501,z,.481,.119,.496,.014)
            f.box(wood,x,6.456,z,.412,.067,.401)
            f.lathe(brass,x,z,[(6.398,.066),(6.409,.102),(6.458,.115)],8)
    f.box(black,0,4.312,-.958,2.307,.268,.111)
    f.label('a099874','INDIAN HERITAGE CENTRE',0,4.326,-.889,2.151,.136,.022,1.028)
    f.box(iron,0,3.817,-.965,2.31,.158,.136)
    f.use(0,'Solid header').box(cream,0,6.556,-1.305,3.45,.556,.996)
    for i in range(7):
        f.use(4,'Guiding tiles')
        for j in range(5):f.box('ceccba2',.055*(i-3),.854,.961+.055*j,.031,.017,.03,.013)
    for i in range(19):
        f.use(2,'Threshold pavers')
        f.box('8e887f8',.116*(i-9),.848,.059,.106,.02,1.505)

def lobby(e):
    l=ys[0];r=ys[1]
    e.use(0,'The plinth')
    e.box('706f698',.785,.254,-4.037,42.674,1.17,9.283)
    e.box(grey,-20.988,.252,-3.404,1.628,1.164,7.962)
    e.box(zinc,.016,.771,.692,44.249,.131,.463)
    # Five broad treads, the last one flush to the forecourt.
    for j in range(5):
        e.box(finishes[j%4],19.28,.084*(5-j),.775+.311*j,4.281,.168*(5-j),.331,.017)
        e.use(2,'External step nosings')
        e.box(zinc,19.28,.168*(5-j)-.026,.949+.311*j,4.268,.043,.04)
        e.use(0,'Steps')
    # Ramp back from the left end of the centre.
    e.use(0,'Accessible ramp')
    poly(e,'87847c8',0,1.481,1.157,[(-19.21,-.14),(-6.91,-.14),(-6.91,.84),(-19.21,.043)])
    e.box(grey,5.229,.347,1.484,24.29,.988,1.165)
    for b in [.96,2.067]:
        e.use(2,'Handrails')
        # Keep the right end clear at the first opening to the bench.
        for i in range(9):
            x=-18.979+i*1.476
            y=.04+.0648*(x+19.21)
            e.rod(zinc,(x,b,y),(x,b,y+.941),.028,8)
            e.box(black,x,y+.078,b,.108,.151,.094,.024)
        for t in [.556,.931]:e.rod(steelBar,(-19.105,b,t+.042),(-6.976,b,t+.834),.033,10)
    # Two changes in the plane of the lobby glazing.
    for u,q,b in [(-19.43,-12.061,-2.133),(-10.586,16.98,-2.133),(16.977,17.882,-2.34),(20.681,22.026,-2.338)]:
        n=round((q-u)/1.446)
        for k in range(n):
            x=u+(q-u)*(k+.5)/n
            e.h.live=True
            e.use(1,'Show windows').box('c4dbe222',x,2.615,b,(q-u)/n-.042,3.43,.024)
            e.h.live=False
            e.use(1,'Slim mullions')
            e.box(black,x-.5*(q-u)/n,2.591,b,.054,3.459,.14)
            e.box(steelBar,x-.5*(q-u)/n,2.615,b+.078,.013,3.482,.015)
        e.use(0,'Slim mullions')
        for y in [.891,4.272]:
            e.box(iron,(u+q)/2,y,b,q-u,.124,.185)
    e.use(1,'Outer lintel')
    for x in [16.98,21.984]:
        e.box(black,x,4.557,-2.34,.183,7.564,.174)
    for j in [-1,1]:e.box('2942509',19.45+2.082*j,5.816,-2.411,.978,2.986,.049)
    e.box('343e452',19.3,7.103,-2.411,3.423,.448,.048)
    e.box(iron,19.641,7.312,-2.399,5.263,.107,.142)
    # The opening above the portal lets the ceiling lights shine through.
    e.use(0,'Foyer')
    e.box('b5a88f8',-3.049,.625,-5.01,37.378,.447,6.048)
    e.box('c5b5998',17.057,.746,-5.155,9.871,.21,6.202)
    e.box('d2c8b78',18.803,.751,-10.14,6.164,.197,5.698)
    e.box('ded3c45',-3.214,4.637,-5.395,38.423,.687,6.669)
    e.box(chalk,18.626,8.813,-4.611,7.664,.377,5.19)
    e.box(ice,-18.617,2.621,-5.345,.247,3.74,6.85)
    e.box(cream,21.94,4.51,-5.059,.206,7.501,5.621)
    e.box(cream,21.759,6.528,-5.793,.212,3.572,6.74)
    for i in range(3):
        e.use(2,'Foyer downlights')
        for j in [-1,1]:
            e.lathe(light,19.172+1.411*j,-3.318-1.58*i,[(8.037,.091),(8.088,.113)],10)
    e.use(0,'Foyer')
    e.box(wood,-1.89,2.615,-8.063,34.628,3.94,.133)
    e.box('7946253',-2.684,4.055,-7.643,35.822,.298,1.728)
    for j in range(221):
        x=-18.418+j*.1436
        if 12.118<x<14.064:continue
        e.use(2,'Lobby ash slats')
        e.box(col(battens,.873+.142*abs(cos(j*2.36))),x,2.455,-7.966,.076,3.577,.104,.01)
    for a in range(7):
        x=1.624-.087*a;b=-7.192-.088*a
        e.use(2,'Lift reveal')
        for j in [-1,1]:e.box(battens,12.066+x*j,2.371-.037*a,b,.062,3.043-a*.067,.119)
        e.box(battens,12.066,3.877-.068*a,b,x*2,.077,.118)
    e.box(black,12.067,2.149,-7.684,2.064,2.619,.106)
    e.box(steel,11.576,2.13,-7.613,.961,2.532,.071)
    e.box(steel,12.557,2.13,-7.613,.961,2.532,.071)
    e.label(ice,'1',12.06,3.312,-7.561,.064,.134,.012)
    # Travertine reception desk and pendant.
    e.use(1,'Travertine reception')
    e.box(wood,4.267,1.348,-6.641,10.12,1.018,.947)
    e.box('c1b59e8',4.267,1.488,-6.03,10.775,.851,.447,.027)
    e.box('dfd2bb8',4.267,1.929,-6.201,10.771,.082,.809,.013)
    e.box(light,4.267,1.078,-6.02,10.469,.044,.317)
    for i in range(6):
        x=-.727+i*1.967
        e.use(2,'Pendents')
        e.rod(iron,(x,-6.199,3.367),(x,-6.199,4.432),.011,6)
    e.box(steel,4.227,3.353,-6.199,10.071,.078,.126)
    e.box(candle,4.227,3.316,-6.199,10.059,.063,.106)
    for i in range(12):
        e.use(2,'Travertine strata')
        e.box(['b5aa928','a1998c8','c2b8aa8'][i%3],4.267,1.262+.037*i,-5.803,10.683,.013,.021)
    for i in range(6):
        u=-16.87+5.561*i
        for j in [-1,1]:
            e.use(2,'Foyer soffit luminaires')
            e.rod(light,(u-2.056,-3.588,4.279),(u-.424,-4.688+j*2.466,4.279),.041,5)
            e.rod(light,(u-.424,-4.688+j*2.466,4.279),(u+.619,-4.688+j*2.466,4.279),.041,5)
            e.rod(light,(u+.619,-4.688+j*2.466,4.279),(u+3.51,-3.588,4.279),.041,5)
    # The tribune steps are wider than the main stair and form seating.
    e.use(1,'Tribune')
    e.box('ae9a818',15.679,2.278,-9.067,.233,2.898,7.459)
    for i in range(28):
        y=l+(i+1)*(r-l)/28
        b=-5.011-i*.272-(.566 if i>13 else 0)
        w=1.036
        e.use(1,'Tribune')
        e.box('ac97818',19.413,(y+.52)/2,b,3.319,y-.52,.28)
        e.box('c1af978',19.413,y-.035,b+.019,3.421,.071,.309)
        e.use(2,'Step lights')
        e.box('baa17c4',19.413,y-.069,b+.156,3.327,.024,.028)
        if i%2:
            e.use(1,'Tribune benches')
            e.box('b59f838',16.706,(y+.54)/2,b+.129,2.139,y-.54,.55)
            e.box('e3ceb04',16.71,y-.039,b+.143,2.151,.084,.561)
            e.box('bfab814',16.715,y-.084,b+.43,2.147,.016,.028)
        if i%4==1:
            e.use(2,'Steel side rails')
            for x in [17.854,20.968]:e.box(iron,x,y+.338,b,.041,1.009,.04)
    for u in [17.857,20.963]:
        e.use(2,'Steel side rails')
        for j in range(2):
            e.rod(iron,(u,-4.87-j*4.374,l+.953+j*2.355),(u,-8.677-j*4.374,l+3.308+j*2.355),.032,4)
        e.rod(iron,(u,-8.677,l+3.308),(u,-9.244,l+3.308),.032,4)
    e.box('ae95828',18.463,l+2.284,-8.964,5.366,.138,.596)
    for u,y,b in [(18.446,3.198,-8.964),(18.463,5.455,-14.037)]:
        e.box('ccbca08',u,y-.094,b,5.383,.18,1.882 if y>4 else .575)
    e.use(1,'Upper landing')
    e.box('cfc0a78',18.565,r-.134,-14.224,5.631,.268,2.261)
    e.box('cfc2ae8',14.463,r-.129,-11.32,2.461,.262,8.104)
    e.box(ice,15.607,5.611,-9.033,.213,5.661,7.92)
    e.box('d9d0c68',18.716,6.779,-15.302,8.587,4.464,.283)
    e.box('3e38302',19.446,7.211,-15.11,2.441,.657,.087)
    e.use(2,'Stairs to gallery').label('d9b7744','<   GALLERY    02',19.446,7.212,-15.043,1.926,.193,.019)
    e.use(0,'Landing wall')
    e.box(ice,21.526,5.185,-10.653,.861,7.839,10.401)
    e.box(ice,17.568,6.954,-15.33,9.716,3.681,.178)
    e.box(black,21.915,7.874,-8.13,.152,1.926,9.592)
    e.box(ice,13.256,6.961,-11.341,.103,3.91,8.176)
    e.box(ice,15.022,6.717,-13.061,1.147,2.588,.138)


def fieldwork(e):
    # Original, removable textile-inspired mural. The carved portal is
    # separate and deliberately monochrome. Each coloured tile has a
    # solid edge, a seam and an independent brass inlay.
    schemes=[
        ['164844','217e71','71a647','efb039','d9822f','e4c66d'],
        ['53204f','a23b61','d36347','dfab45','ac893a','f3ce7b'],
        ['283e77','1b6468','338d99','dd9841','e1cd83','f2c67b'],
        ['8a4025','ae4c25','be6d2c','d3a23c','347461','dbb57c'],
        ['443052','873852','b65532','e6a845','e1bf74','efcb77'],
        ['25594c','0c8783','705695','a54e36','df882e','f2d38a']]
    D=-1.886
    def medallion(x,y,R,colors,index):
        e.use(2,'Weave • graduated petals')
        for j,r in enumerate([.988,.854,.771,.339,.295]):
            ring(e,colors[(j+1)%6]+'23',x,y,D+.024,r*R,.021*R,.043,24)
        for j in range(12):
            a=j*tau/12
            def at(a,d,w):
                u,v=cos(a)*R,sin(a)*R
                return x+d*u-w*v,y+d*v+w*u
            P=[at(a,d,w) for d,w in [(.145,0),(.432,-.077),(.58,-.104),(.711,0),(.581,.104),(.432,.079)]]
            poly(e,colors[2+(j+index)%3]+'23',0,D+.014,.023,P)
            P=[at(a+.26,d,w) for d,w in [(.673,0),(.807,-.104),(.941,0),(.794,.084)]]
            poly(e,colors[1+(j+index)%4]+'23',0,D+.016,.023,P)
            e.use(4,'Silk embroidery')
            for b in range(4):
                u,z=P[b];v,t=P[(b+1)%4]
                e.rod(colors[5]+'23',(u,D+.037,z),(v,D+.037,t),.013,4)
            u,z=at(a,.522,0)
            e.rod(colors[5]+'23',(u,D+.027,z),(u,D+.045,z),R*.055,7)
            e.use(2,'Weave • graduated petals')
        e.rod(colors[3]+'23',(x,D+.014,y),(x,D+.059,y),R*.163,14)
    for k in range(3):
        y=ys[k+1]
        l=L+.258
        for j,x in enumerate(X+[R+.514]):
            if k==2 and not j or k==0 and j==3:continue
            if j!=4:
                e.use(1,'Inlay above doors')
                e.box('54453a23',x,y+3.484,D-.026,1.241,1.008,.061)
                e.box('a9713223',x,y+2.382,D-.023,1.218,.164,.053)
                medallion(x,y+3.498,.407,schemes[j],j)
            a=x-.666;w=a-l
            n=max(1,round(w/3.71))
            for i in range(n):
                x0=l+(i+.5)*w/n
                r=.5*w/n
                idx=(2*j+i+3*k)%len(schemes)
                pal=schemes[idx]
                e.use(1,'Facade silk')
                e.box(pal[0]+'23',x0,y+1.994,D-.022,2*r-.026,3.98,.056)
                for m in [-1,1]:
                    for j1 in range(3):
                        e.box(pal[1+j1]+'23',x0+m*(r-.079-j1*.103),y+1.995,D+.016,.09,3.951,.029)
                        e.box(pal[2+j1]+'23',x0,y+1.994+m*(1.693+.112*j1),D+.014,r*2-.771,.086,.029)
                medallion(x0,y+1.997,min(1.591,r-.35),pal,idx)
                for d in [-1,1]:
                    for s in [-1,1]:
                        u=x0+s*(r-.601);z=y+1.993+d*1.364
                        ring(e,pal[4]+'23',u,z,D+.031,.139,.043,.029,10)
            l=x+.662

def lights(e):
    # Only the study uses Cycles area lamps. WebGL samples the corresponding
    # location in the shared dynamic light grid.
    def lamp(u,b,z,flux,size=2.32,tint=(1,.817,.633),toward=None):
        x=bpy.data.lights.new('Ceiling strip','AREA')
        x.energy=flux;x.color=tint;x.shape='RECTANGLE'
        x.size=size;x.size_y=.762
        q=bpy.data.objects.new('Ceiling strip',x)
        bpy.context.scene.collection.objects.link(q)
        q.location=e.p(u,b,z)
        if toward:
            q.rotation_euler=(Vector(e.p(*toward))-q.location).to_track_quat('-Z','Y').to_euler()
        else:q.rotation_euler.z=math.atan2(e.dy,e.dx)
    for i in range(5):
        u=-14.961+i*6.767
        lamp(u,-4.706,4.116,121,3.74)
        for z in ys[1:4]:
            lamp(u,-4.716,z+3.37,85,3.55)
            lamp(u,-5.614,z+3.138,92,3.46,toward=(u,-7.33,z+1.812))
    for u in [-13.983,-6.343,1.811,10.474]:
        lamp(u,-.923,17.246,125,4.414,(1,.886,.677))
        lamp(u,-.681,9.996,53,3.824,(1,.876,.657),(u,-1.97,8.023))
    lamp(19.064,-4.182,7.964,197)
    lamp(19.078,-9.487,8.134,172)
    lamp(18.776,-13.574,8.398,124)
    lamp(19.314,-.422,.966,26,2.54,(1,.682,.404),(19.314,-1.214,6.274))
    lamp(16.813,-3.646,4.132,93)
    for j in range(4):lamp(14.309,-8.147-1.769*j,8.494,36,1.48)

