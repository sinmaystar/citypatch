"""Stepped planted slopes between retail galleries, two nature trails
and the densely vegetated canopy park. All plants are positioned on their
terrace and share the city's species meshes; no landscape image planes.
"""
from jewel_common import *
profiles=json.loads((folder/'jewel-crowns.json').read_text())
def crown(x,z,y,k,w,h):
    # A tree's centre can clear the shell while one branch still crosses
    # a pitched glass panel. Test the outer envelope of both meshes,
    # including the widest horizontal scaling permitted by the renderer.
    bounds=profiles.get(str(k),())
    if not bounds or y+h*bounds[-1][1]<26.72:return h
    if y<4.5 or abs(z)>88.29:return h
    rows=layout['rows']
    def clearance(u,v):
        def inside(i):
            a,b,d,Y,n=rows[i]
            return hypot(u/a,(v-d)/b)-1
        lo=0;hi=len(rows)-1
        if inside(hi)>0:return rows[hi][3]
        while hi-lo>1:
            m=(hi+lo)//2
            if inside(m)<0:hi=m
            else:lo=m
        C=inside(lo);D=inside(hi)
        return mix(rows[lo][3],rows[hi][3],clamp(C/max(.0001,C-D)))
    roof=clearance(x,z)
    for r,t in bounds:
        offset=(r*w*1.09+.078)/cos(pi/12)
        lowest=roof
        for i in range(12):
            a=tau*i/12
            lowest=min(lowest,clearance(x+offset*cos(a),z+offset*sin(a)))
        h=min(h,max(.052,(lowest-.392-y)/t))
    return h
def plant(x,y,z,k,w,h):
    h=crown(x,z,y,k,w,h)
    palms.append([round(x,3),round(y,3),round(z,3),k,round(w,3),round(h,3)])
def radial(a,u,v):return u*cos(a),v*sin(a)
def skip(x,z,lower):
    if abs(x)<(11.417 if z<0 else 8.93):return True
    if abs(z)<3.384:return True
    # The L2 public connector and gallery arcades on L3/L4 approach
    # the east and west landings from the south. Do not grow a bank
    # of ferns across the lateral paths behind the directory pylons.
    if lower>=9.9 and 0<z<8.371:return True
    if -23.74<z<-8.68 and lower<20.83:return True
    if lower<6 and 5.431<x<24.263 and z>14.126:return True
    if lower>20 and abs(x)<35 and -43.37<z<-37.672:return True
    return False
# Denser groups occupy selected shoulders on each step. Their staggered
# edges leave broad view slots through the two banks of the Forest Valley.
groves={
    3:((13,23),(44,60),(76,82),(93,100),(118,128),(132,137)),
    4:((10,26),(44,63),(74,79),(88,99),(117,130),(135,139)),
    5:((9,28),(42,64),(85,101),(116,132)),
    6:((11,28),(42,65),(82,101),(115,130)),
}
canopyHeights={1:18.0072,2:23.3969,3:14.4767,13:28.8148,15:13.7201,16:20.1778}

def groveTree(x,y,z,i,seed):
    slot=int(noise(seed+73)*9)
    kind=(16,2,13,16,2,1,16,3,15)[slot]
    # Meranti and ketapang emerge from irregular lower fans. Keep the
    # distance between the larger crowns shorter than their diameter.
    height=min(39.2-y,10.6+7.2*noise(seed+82)+.87*(i<5))
    width=(.53+.16*noise(seed+13))*(1.42 if kind in (3,15) else .891)
    top=y+height
    if y<20.3 and top>14.75:
        # The double guideway runs at local z=-16, with 3.9 m either
        # side of its axis. Protect the entire moving train aperture.
        clearance=abs(z+16.0)-4.73
        limit=max(r for r,_ in profiles[str(kind)])
        width=min(width,max(0.,clearance)/(1.09*limit))
        if width<.22:return
    plant(x,y,z,kind,width,height/canopyHeights[kind])

# Recesses in the stepped section receive tall companion specimens. The
# original metred tree centres remain stable for all other species.
pockets=[]
def infill():
    stems=[(x,z) for x,y,z,k,_,_ in palms if k in canopyHeights and abs(x)<92 and abs(z)<66]
    for x,y,z,kind,w,h in pockets:
        if any((x-X)**2+(z-Z)**2<2.78**2 for X,Z in stems):continue
        if abs(z+16)<10.2 and y<21:
            span=max(r for r,_ in profiles[str(kind)])
            w=min(w,(abs(z+16)-4.73)/(1.09*span))
        if w<.238:continue
        plant(x,y,z,kind,w,h/canopyHeights[kind])
        stems.append((x,z))

vines=Kit('Jewel / trailing ferns on terrace lips',182,False)

def trailing_fern(cell,along,front,top,limit,seed):
    reach=min(limit,.33+.97*noise(seed)**1.59)
    count=4+floor(5*reach)
    left=cell(along-.075,front,top)
    right=cell(along+.075,front,top)
    dx,dz=right[0]-left[0],right[2]-left[2]
    length=hypot(dx,dz)
    if length<.005:return
    dx,dz=dx/length,dz/length
    bend=(noise(seed+21)-.5)*.24
    def stem(t):
        x,y,z=cell(along,front-.036*sin(t*pi*.73),top)
        return x+dx*bend*t*t,y-reach*t,z+dz*bend*t*t

    vines.rail(clayB,count,.008,stem,3)
    for i in range(1,count):
        t=i/count
        x,y,z=stem(t)
        for side in (-1,1):
            width=(.105+.192*sin(pi*t))*(.7+.3*noise(seed+side*i))
            span=width*side
            fall=.066+.07*noise(seed+i)
            base=(x,y,z)
            mid=(x+.44*span*dx,y-.24*fall,z+.44*span*dz)
            tip=(x+span*dx,y-fall,z+span*dz)
            a=(mid[0]-.043*dz,mid[1]+.029,mid[2]+.043*dx)
            b=(mid[0]+.036*dz,mid[1]-.023,mid[2]-.036*dx)
            tint=jungle if noise(seed+i*13.21+side)>.19 else ground
            vines.polygon(tint,base,a,tip,b)

# The station-side cut through the valley exposes the end of each bank.
# Species here are smaller underneath the canopy and clear both guideways.
returns={
    (4,137,0):(16,.354,14.55),
    (4,139,0):(2,.456,12.029),
    (4,136,2):(15,.463,10.79),
    (4,7,1):(1,.501,16.239),
    (4,76,0):(2,.542,16.94),
    (4,79,2):(16,.428,17.74),
    (5,87,1):(16,.539,15.51),
    (5,89,0):(13,.4,16.1),
}

def layered(i):
    L,H=levels[i-1],levels[i]
    upper=decks[i]['holes'][0]
    inner=decks[i-1]['holes'][0]
    if i==3:inner=[(x*15.756/hypot(x,z),z*15.756/hypot(x,z)) for x,z in upper]
    n=len(upper)
    def verge(t,q):
        j=int(t)%n;f=t-int(t)
        A=blend(inner[j],inner[(j+1)%n],f)
        B=blend(upper[j],upper[(j+1)%n],f)
        k=.114+.089*sin(t*.48+i)+.06*sin(t*.11)
        if i>=4:
            # A person arriving from the public terminal bridges must
            # turn through the 1.68 m landing between the two flights.
            # Pull the lower edge away from the atrium parapet here.
            # Ease it back into the planted terraces around the bend.
            clearance=4.815*max(0,min(1,(17-abs(A[1]))/8))
            k=max(k,clearance/max(1,hypot(B[0]-A[0],B[1]-A[1])))
        p=mix(k,1.061,q)
        x,z=blend(A,B,p)
        return x,z
    def plantCell(a,k,d,seed,dense):
        x,z=verge(a,d)
        if skip(x,z,L):return
        y=L+(H-L)*k+.426
        key=noise(seed)
        if not dense and k>.83 and key<.41:
            species=[16,1,2,15,3,13][int(noise(seed+3)*6)]
            crown=min(10.74,38.646-y)
            w=.169+.087*noise(seed-4)
            h=crown/(29 if species==13 else 22 if species in (2,16) else 18)
            if species in (3,15):h*=1.15;w*=2.468
            plant(x,y-.076,z,species,w,h*(.583+.381*noise(seed+61)))
        elif key<.241:
            plant(x,y-.086,z,17,.493+.367*noise(seed+5),.694+.454*noise(seed+6))
        elif key<.364:
            plant(x,y-.148,z,20,.735,.991)
        elif key<.419:
            plant(x,y-.059,z,7,.648,.926)
        elif key<.554:
            plant(x,y-.131,z,4,.914,1.117)
        # Low-growing filler, some spilling over the stone coping.
        for k in range(3):
            X=x+.84*(noise(seed+k*23.1)-.5)
            Z=z+.761*(noise(seed+k*33.7)-.5)
            plant(X,y-.145,Z,5,.681+.713*noise(seed+k),.882+.927*noise(seed-k))
        if key<.26:plant(x,y-.147,z,18,1.13,.994)
    def active(j):
        return not skip(*verge(j+.5,.63),L)
    def returnWall(a,r,s,y):
        A,B=verge(a,r),verge(a,s)
        d,p=join(A,B)
        if d<.014:return
        high=y-L
        u=.165
        planters.sheet(clayB,0,d,L-.043,y,0,p)
        # Exposed ends are porous gabions with pockets of bird's nest
        # ferns and edging lights. Leave the broad arcade clear.
        n=max(1,round(d/1.063))
        for h in range(ceil(high/1.161)):
            lo=L+h*1.161
            top=min(y,lo+1.136)
            for j in range(n):
                X=(j+.5)*d/n
                k=894*h+26*j+d
                c=clay if noise(k)<.54 else clayB
                edging.box(c,X,(lo+top)*.5,0,d/n-.035,top-lo,.156+.197*noise(k-1),p)
                x,Y,z=p(X,top-.399,0)
                if abs(x)>8 and hypot(x,z)>15.2:
                    plant(x,Y,z,5,.861+.376*noise(k+1),1.013+.507*noise(k+2))
                    if noise(k)>.761:plant(x,Y,z,4,.663,.773)
        barrier(A,B,L-.055,y,.103)
        if high>1.11:
            light.rod(glow,p(.11,L+.242,.196),p(d-.11,L+.242,.196),.026)
            light.rod(glow,p(.11,L+.242,-.196),p(d-.11,L+.242,-.196),.026)
    for j in range(n):
        T=.5+j;tx,tz=verge(T,.63)
        if skip(tx,tz,L):continue
        group=next((a for a,b in groves[i] if a<=j<=b),None)
        dense=group is not None
        section=[(0,.36,.341),(.36,.73,.672),(.73,1,1)]
        for m,(q,r,v) in enumerate(section):
            b=L-.12 if m==0 else mix(L,H,section[m-1][2])+.274
            y=mix(L,H,v)+.423
            def cell(a,d,h):
                x,z=verge(j+a,d)
                return x,h,z
            P,Q,R,S=cell(0,q,y),cell(1,q,y),cell(1,r,y),cell(0,r,y)
            planters.polygon(ground,P,Q,R,S)
            planters.polygon(clayB if j%4 else clay,P,Q,cell(1,q,b),cell(0,q,b))
            if not active((j-1)%n):returnWall(j,q,r,y)
            if not active((j+1)%n):returnWall(j+1,q,r,y)
            # Convex stone faces and angled recesses break the terrace
            # silhouette, including the sides of the open walking routes.
            length=hypot(P[0]-Q[0],P[2]-Q[2])
            if length>8:continue
            seed=j+200*m+i*12345
            ctr=cell(.5,q-.023,mix(b,y,.468))
            for face in [(P,Q,ctr),(Q,cell(1,q,b),ctr),(cell(1,q,b),cell(0,q,b),ctr),(cell(0,q,b),P,ctr)]:
                edging.polygon(clay if noise(seed)>.26 else slate,*face)
            if m==0:
                barrier(P[::2],Q[::2],L-.083,y,.098)
                if j%7==1:
                    a=cell(.39,q-.041,b+.66);B=cell(.58,q-.041,b+.66)
                    light.rod(glow,a,B,.071)
            N=max(1,round(length/1.514))
            for k in range(N):
                seed=seed+.29+k*173.3
                d=mix(q,r,.132+.612*noise(seed+52))
                plantCell(j+(k+.3+noise(seed)*.22)/N,v,d,seed,dense)
            if j%2:
                x,_,z=cell(.27,q+.044,y)
                plant(x,y-.129,z,5,.939,1.076)
            # A few clustered epiphytes follow the wall and stay above
            # its toe. Keep the exposed stairs and gallery gaps clear.
            if noise(seed-30)>(.26 if dense else .53) and abs(tx)>14.81 and abs(tz)>9.18:
                for k in range(1+floor(4*noise(seed+66))):
                    at=.14+.7*noise(seed+9.71*k)
                    trailing_fern(cell,at,q+.009,y-.034,y-b-.16,seed+21.97*k)
            if dense and (j-group)%(4 if i<5 else 3)==1 and m==(1 if (j+i)%3 else 2):
                x,Y,z=cell(.29+.42*noise(seed+717),mix(q,r,.578),y)
                if not skip(x,z,L):groveTree(x,Y-.154,z,i,seed)
                # Low, wide fans close the gap where the large trunk
                # emerges from the planted shelf.
                if j%2:
                    x,Y,z=cell(.561,mix(q,r,.18),y)
                    plant(x,Y-.164,z,20,.811,1.208)
            # L3 and L5 skirt both stair landings. Carry the taller
            # perimeter canopy through the return and across the track
            # only where the lowest roots already clear the trains.
            key=(i,j,m)
            if key in returns:
                x,y0,z=cell(.612,mix(q,r,.654),y)
                if not skip(x,z,L):
                    pockets.insert(0,(x,y0-.164,z,*returns[key]))
            if m==1 and i>=4 and (i==6 or j%2==0):
                x,y0,z=cell(.29+.38*noise(j*41+i),.594,y)
                if not skip(x,z,L):
                    slot=floor(noise(3.117*j+7*i)*6)
                    kind=(1,2,13,16,2,16)[slot]
                    limit=39.6-y0
                    target=14.8+noise(seed+73)*6.7
                    if i==4 and abs(z)<14:target+=1.78
                    w=.51+.23*noise(seed+55)
                    pockets.append((x,y0-.173,z,kind,w,min(limit,target)))
            if m==2 and not (i==6 and abs(tx)<37.4 and tz<-33.7):
                barrier(S[::2],R[::2],H-.372,H+1.087,.073)
                if not dense and (j+3*i)%6==2:
                    x,Y,z=cell(.512,.847,y)
                    if abs(x)>14.81 and (z>8.324 or z< -27.761):
                        choice=[1,16,2,13,3,15][int(noise(j+i*42+77)*5.999)]
                        height={1:18,16:20.18,2:23.14,13:28.81,3:14.47,15:13.72}[choice]
                        wanted=min(38.316-y,12.53+5.44*noise(311+j+73*i))
                        width=(.367+.186*noise(i*13+j))*(1.832 if choice in (3,15) else 1.)
                        plant(x,y-.217,z,choice,width,wanted/height)
                        for n0 in (0,1):
                            plant(x+.54*(n0-.5),y-.18,z+.27,17,.766,.965)
    # Hide the exposed lower ends of the forest stairs behind ornamental
    # planting in two narrow raised beds. Keep the landing centre clear.
    for side in (-1,1):
        end=layout['voids'][i][0]*side
        for edge in (-1,1):
            for j in range(11):
                x=end-side*12.24*(j+.55)/11
                y=mix(H,L,(j+.55)/11)
                z=3.081*edge
                planters.box(clay,x,(L+y)*.5+.13,z,1.134,y-L+.26,1.288)
                plant(x,y+.166,z,5,.87,.987)
                if j%3==0:plant(x,y+.112,z,7,.551,.636)
            a=(end-side*12.24,2.451*edge);b=(end,2.451*edge)
            barrier(a,b,L-.1,H+.33,.057)
def build():
    for i in range(3,7):layered(i)
    # Taller specimens occupy a few deep pockets below the stepped
    # gardens. Their crowns soften the hard terrace fronts, and the
    # planting lip doubles as a radial seat facing the reflecting pool.
    for side in (-1,1):
        for j,(u,v,k) in enumerate([(16.261,9.826,3),(19.146,7.139,15)]):
            x=u*side;ang=atan2(v,x)
            p=pivot(x,lobby,v,ang-pi/2)
            def rim0(t,s,h):return p(1.825*s*cos(tau*t),h,1.481*s*sin(tau*t))
            planters.patch(clayB,24,1,lambda a,t:rim0(a,.996,.694*t))
            planters.patch(ground,24,1,lambda a,t:rim0(a,t,.694))
            planters.patch(rail,24,1,lambda a,t:rim0(a,.925+.199*t,.571))
            planters.patch(honey,24,1,lambda a,t:rim0(a,1.125,.493+t*.081))
            light.rail(glow,24,.024,lambda t:rim0(t,1.013,.376))
            obstacle([rim0(t/24,1.08,0)[::2] for t in range(24)],lobby,lobby+.851)
            plant(x,lobby+.61,v,k,.907,.842+j*.119)
            for n in range(19):
                X,Y,Z=rim0(.381*n,.716,.515)
                plant(X,Y,Z,5,.611,.927)
                if n%4==1:plant(X,Y,Z,7,.461,.722)
    # Canopy gardens on L5. A continuous inner promenade remains clear
    # between the two forest stair heads and both ends of the skybridge.
    L=levels[6]
    for j in range(40):
        a=tau*(j+.5)/40
        x,z=polar(a,83.58,61.923,-9.76)
        if abs(x)<24 and z<0 or abs(x)<9 and z>0 or abs(z)<8:continue
        # The north-east maze and four fog bowls have their own edges.
        if 36<x<79 and z < -24 or 27<x<64 and z>22:continue
        p=pivot(x,L,z,atan2(61.923*cos(a),-83.58*sin(a)))
        l=7.152+2.81*noise(j)
        w=4.116+1.516*noise(j+1)
        solid(p,0,0,l,w,L,L+.815)
        planters.box(clay,0,.337,0,l,.674,w,p)
        edging.box(rail,0,.687,0,l+.118,.131,w+.071,p)
        planters.box(ground,0,.747,0,l-.163,.174,w-.183,p)
        for k in range(12):
            X,Y,Z=p((noise(j*18+k)-.5)*l,.737,(noise(j*40-k)-.5)*w)
            plant(X,Y,Z,5,.81+noise(k)*.523,.994+noise(k+2)*.813)
            if k%5==2:plant(X,Y,Z,17,.69,.793)
        plant(x,L+.773,z,3 if j%2 else 15,.633,.437)
        if j%2:
            edging.box(honey,0,.43,w*.5+.278,l*.69,.111,.535,p)
            edging.box(anodised,0,.184,w*.5+.278,l*.65,.368,.271,p)
            light.box(glow,0,.323,w*.5+.437,l*.636,.058,.023,p)
    print('Jewel planted rows',len(palms))

