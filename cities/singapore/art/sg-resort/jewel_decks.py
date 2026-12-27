from jewel_common import *

def slab(f,j):
    y=f['y'];h=f['d'];b=y-h;nodes=f['bounds']+sum(f['holes'],[])
    t=f['triangles']
    m=quartz if j in (0,1,3,5) else terrazzo
    if j==7:return
    for i in range(0,len(t),3):
        s=[nodes[k] for k in t[i:i+3]]
        stone.polygon(m,*[(x,y,z) for x,z in s])
        stone.polygon(cream,*[(x,b,z) for x,z in s[::-1]])
    for k,loop in enumerate([f['bounds']]+f['holes']):
        for a,q in zip(loop,loop[1:]+loop[:1]):
            x,z=a;u,v=q
            d=(x+u)*.5;r=(z+v)*.5
            stone.polygon(terrazzo,(x,y,z),(u,y,v),(u,b,v),(x,b,z))
            if k==0:continue
            if k>1:
                # Moving flights are framed independently, including the
                # return across the high edge above the lower landing.
                if k>2:continue
                if abs(x-u)>.25:arail(a,q,y)
                continue
            if j==2:continue
            if j==0:continue
            if j>=3 and abs(r)<2.35:continue
            if j==6 and abs(d)<34.7 and r<-35.9:continue
            if j==4 and -21.435<r<-10.617:continue
            arail(a,q,y,True,1.147)
            liningKit.rod(honey,(x,b+.151,z),(u,b+.151,v),.189,.189,5)
            light.rod(glow,(x,b-.017,z),(u,b-.017,v),.035)
    if j<7:
        ax,az,d=layout['edges'][j]
        for k in range(36):
            angle=(k+.5)*tau/36
            if abs(cos(angle))<.23:continue
            x,z=polar(angle,ax-2.24,az-2.13,d)
            h=levels[j+1]-y if j<6 else 4.1
            if j==6 or j==1 or j==4 and -24<z<-9:continue
            cyl(liningKit,precast,x,z,.413,y,y+h-.333,9)
            cyl(fine,stainless,x,z,.448,y+.044,y+.278,9)
            solid(identity,x,z,.69,.69,y,y+h-.329)

def walk():
    for x0,x1,z,y0,y1,n,width,j in layout['staircases']:
        dx=(x1-x0)/n;dy=(y1-y0)/n
        def at(t,v=0,h=0):
            return mix(x0,x1,t),mix(y0,y1,t)+h,z+width*v/2
        for i in range(n):
            t=(i+1)/n;y=y0+(i+1)*dy
            x=x0+(i+.5)*dx
            treads.box(quartz if j<2 else honey,x,y-.124,z,abs(dx)+.014,.248,width)
            fine.box(brass if j>1 else charcoal,x-.413*dx,y+.007,z,.053,.014,width)
            if i%3==0:
                light.box(glow,x-.526*dx,y-.043,z,.016,.026,width*.92)
        for q in [-1,1]:
            treads.polygon(rings,at(0,q,-.423),at(1,q,-.423),at(1,q,.112),at(0,q,.112))
            lips.rod(rail,at(0,q,1.174),at(1,q,1.174),.069,.069,7)
            lips.rod(polished,at(0,q,.083),at(1,q,.083),.052)
            for i in range(10):
                u=i/10;v=(i+1)/10
                guard.polygon(clear,at(u,q,.136),at(v,q,.136),at(v,q,1.126),at(u,q,1.126))
                lips.rod(stainless,at(u,q,-.056),at(u,q,1.18),.036,.041,5)
                barrier((mix(x0,x1,u),z+q*width/2),(mix(x0,x1,v),z+q*width/2),
                        mix(y0,y1,u)-.44,mix(y0,y1,v)+1.171,.064)
        treads.polygon(cream,at(0,-1,-.403),at(0,1,-.403),at(1,1,-.403),at(1,-1,-.403))
        if j>1:
            # A shaded undercroft and stone cheeks close the unwalkable
            # pocket under the lower half of the first flight.
            for q in [-1,1]:
                treads.polygon(clay,at(0,q),at(1,q),at(1,q,-(y1-y0)))
            solid(identity,(x0+x1)*.5,z,abs(x1-x0),width,y0-.14,y0+.14)

def bridge():
    # A glazed viewing strip is framed by longitudinal tension ribs.
    # In the approaches the planks run across the axis of the bridge.
    y=levels[6]
    center=-40.414
    steelWeb=surface('Bridge / woven wire',0x9AA09D,35,.377,.416)
    teak=surface('Bridge / honey-coloured end grain',0xB27D4A,14,.431,.163)
    wood=[teak,rail,honey,teak,honey]
    for q in [-1,1]:
        premium.box(stainless,17.816*q,y-.227,center,15.633,.45,3.644)
        premium.box(charcoal,17.816*q,y,center,15.611,.018,3.227)
        N=117
        for i in range(N):
            x=(10.021+15.599*(i+.5)/N)*q
            col=wood[int(noise(147.16*i+23.23*q)*len(wood))]
            premium.box(col,x,y+.022,center,15.599/N-.005,.031,3.158)
            for s in (-1,1):
                if i%4:continue
                cyl(fine,steel,x,center+1.489*s,.011,y+.035,y+.04,6)
        for x,w in [(10.3,.043),(10.51,.042),(24.894,.079),(25.082,.062),(25.319,.043)]:
            fine.box(brass,x*q,y+.04,center,w,.012,3.165)
        premium.box(steel,0,y-.183,center+1.688*q,51.617,.369,.281)
        premium.box(teak,0,y+.028,center+1.67*q,51.637,.063,.174)
        premium.box(stainless,0,y-.21,center+1.842*q,51.66,.437,.068)
        light.box(glow,0,y-.096,center+1.882*q,50.721,.031,.029)
        z=center+1.742*q
        guard.sheet(steelWeb,-25.722,25.722,y+.083,y+.847,z)
        barrier((-25.73,z),(25.73,z),y-.07,y+1.164)
        # Cable mesh below the handrail and three tensioned wires above.
        for height,col,radius in [(.083,stainless,.022),(.847,stainless,.023),(.937,stainless,.006),
                                  (1.018,stainless,.006),(1.098,stainless,.009),(1.136,steel,.024),(1.167,rail,.042)]:
            lips.rod(col,(-25.73,y+height,z),(25.73,y+height,z),radius,radius,6)
        for j in range(-19,20):
            x=1.337*j
            fine.rod(stainless,(x,y,z),(x,y+1.169,z),.022,sides=5)
            fine.rod(charcoal,(x,y-.059,z),(x,y+.112,z),.046,sides=5)
            if j%2==0:
                fine.box(steel,x,y+.151,z-q*.036,.131,.069,.074)
                light.box(glow,x,y+.148,z-q*.075,.107,.033,.016)
        # Hangers meet measured triangular roof facets. A shallow natural
        # suspension curve is only visible on the secondary tie below.
        for i in [-22.17,-16.46,-10.29,-5.27,5.27,10.29,16.46,22.17]:
            x=i
            premium.rod(stainless,(x,y-.335,z+.125*q),(x,40.873,z+.125*q),.045,.045,7)
            premium.rod(steel,(x,y-.328,z+.125*q),(x,y+1.674,z+.125*q),.084,.066,7)
            for a in (.044,1.096,1.309,1.49):
                cyl(fine,polished,x,z+.125*q,.088,y+a,y+a+.08,7)
        premium.rail(stainless,56,.044,lambda t:(50.487*(t-.5),y-.459-.497*sin(pi*t),z+.067*q),5)
    for i in range(12):
        x=i*1.81818-10
        premium.box(stainless,x,y-.146,center,.091,.289,3.451)
        if i<11:guard.polygon(clear,(x,y,-42.023),(x+1.819,y,-42.023),(x+1.819,y,-38.805),(x,y,-38.805))
    for j in (-1,0,1):
        premium.box(stainless,0,y-.096,center+j*.805,19.996,.161,.027)
    # Bronze entrance posts with an etched six-spoke compass on the head.
    for q in [-1,1]:
        x=q*24.614
        for j in [-1,1]:
            z=center+j*1.678
            premium.box(anodised,x,y+.593,z,.242,1.186,.146)
            cyl(fine,brass,x,z,.147,y+1.177,y+1.222,14)
            light.box(led,x+q*.122,y+1.12,z,.031,.031,.141)
        premium.box(anodised,x-q*.96,y+.826,center+1.713,1.573,.371,.054)
        lettering.append(['CANOPY  BRIDGE',[x-q*.96,y+.862,center+1.667],0,1.337,.127])
        lettering.append(['23 m    •    FOREST VALLEY',[x-q*.96,y+.735,center+1.667],0,.987,.066])

def floorBorders():
    for i in range(2):
        y=levels[i]
        for k in range(72):
            a=tau*k/72;b=tau*(k+1)/72
            p=polar(a,37.923,37.923);q=polar(b,37.923,37.923)
            L,f=join(p,q)
            stone.sheet(precast,0,L,y,levels[i+1],0,f)
            barrier(p,q,y-.046,levels[i+1])
    # Basement 2 ring around the clear waterfall cylinder.
    for k in range(48):
        a=tau*k/48;b=tau*(k+1)/48
        p=polar(a,5.4,5.4);q=polar(b,5.4,5.4)
        barrier(p,q,low-.113,lobby+1.12)
    for k in range(72):
        a=tau*k/72;b=tau*(k+1)/72
        p=polar(a,10.797,10.797);q=polar(b,10.797,10.797)
        arail(p,q,lobby,True,.973,False)
    for z in [-20.33,-11.87]:
        for s in [-1,1]:
            x=s*(voidEdge(z,4)+.198)
            arail((x,z),(s*97.16,z),levels[4],True,1.168)
def voidEdge(z,j):
    a,b=layout['voids'][j]
    return a*sqrt(max(0,1-(z/b)**2))
def decksAndTrails():
    for j,s in enumerate(decks):slab(s,j)
    floorBorders();walk();bridge()


