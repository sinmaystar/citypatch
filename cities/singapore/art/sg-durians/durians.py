"""Esplanade – Theatres on the Bay. Original Blender model in metres.
Run in Blender 4.5+ with --factory-startup -b -P cities/singapore/art/sg-durians/durians.py.
The eaves, mall, small theatres and court use local projected OSM points.
All vectors are Y-up in this file. Workshop handles Blender's Z-up boundary.
"""
from pathlib import Path
import sys
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here.parent/'sg-resort'))
from workshop import *
site=json.loads((here/'survey.json').read_text())
plan=[q['pts'] for q in site['buildings']]
out=here.parents[3]/'test'/'output'/'sg-durians'
out.mkdir(exist_ok=True,parents=True)
G=.125
T=G+81*.16
champs=[surface('Champagne PVDF %02d'%i,c,40,.34,.47) for i,c in enumerate((0xDAD4C2,0xDDD6C2,0xD0CBB9,0xE2DECB,0xD8D1BE))]
fold=surface('Champagne PVDF / rolled return',0x958972,40,.44,.39)
reflect=[surface('Green insulated pane %02d'%i,c,41,.13,.44) for i,c in enumerate((0x1E424B,0x20444A,0x1F3A46,0x194051,0x28434C,0x2E4B4B))]
bronzeGlass=surface('Foyer / grey bronze glass',0x223A42,42,.19,.39)
oxide=surface('Bush hammered red granite',0x9C7966,26)
marble=surface('Rose granite fascia',0xB49988,26)
wine=surface('Dark terracotta wall',0x75564A,26)
flag=surface('PTFE tensile membrane',0xDFDFDA,43,.44)
black=surface('Blackened mild steel',0x232627,6)
warm=surface('Warm light, 2800 K',0xFFE0A9,44)
electric=surface('Performance luminaire',0xEEF1F2,45)
plaza=surface('Court terrazzo',0xB3A798,13)
grass=surface('Mown grass',0x708943,46)
canopy=surface('Fluted zinc',0x87959F,47,.31,.52)
blond=surface('Ochre maple',0xAA7545,3)
way=surface('Deep aubergine',0x372937)
dark=surface('Reveal',0x191E25,6)
dust=surface('Pale limestone',0xD7CDBD,26)
mass=Kit('Mall / promenade and stage houses')
arc=Kit('Mall / edge courses',715)
det=Kit('Mall / ironmongery and fittings',184,False)
fine=Kit('Mall / rail joints',85,False)
inside=Kit('Mall / foyer and public stairs',247)
shop=Kit('Mall / retail bays',312,False)
guards=Kit('Mall / guard glass',298,False)
garden=Kit('Terrace / landscaped surface',590)
shade_count=0
def segment(a,b):
    x,z=a;u,v=b;theta=atan2(v-z,u-x)
    return pivot((u+x)*.5,0,(v+z)*.5,theta),hypot(u-x,v-z),theta
def XZ(q):return [q[0],q[2]]
def ring(p,x,z,w,d):
    return [XZ(p(x+i*w*.5,0,z+j*d*.5)) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
def hard(pts,bot,top):
    assert len(pts)>=3 and top>bot
    barriers.append([round(bot,4),round(top,4),[[round(x,4),round(z,4)] for x,z in pts]])
def slab(k,c,pts,b,t,s=None,solid=True):
    k.shaft(c,pts,b,t,roof=s)
    if b>.08:k.cap(under,list(reversed(pts)),b)
    if solid:hard(pts,b,t)
def pad(k,c,x,z,w,d,b,t,p=identity,solid=True):
    k.box(c,x,(b+t)*.5,z,w,t-b,d,p)
    if solid:hard(ring(p,x,z,w,d),b,t)
def pane(k,c,a,b,y,h):
    k.polygon(c,(a[0],y,a[1]),(a[0],h,a[1]),(b[0],h,b[1]),(b[0],y,b[1]))
def inner(p,a,b=0):
    return p(a,0,b)
def sign(title,p,y,z,w,h,theta=0,x=0,style='main'):
    q=p(x,y,z)
    lettering.append([title,tuple(round(v,4) for v in q),round(theta,6),w,h,style])
def sstep(a,b,x):
    t=clamp((x-a)/(b-a))
    return t*t*(3-2*t)
def oval(x,z,r,d,n=24):
    return [[x+r*cos(tau*i/n),z+d*sin(tau*i/n)] for i in range(n)]
def curtain(k,fn,h,a,b,c=bright,r=.06):
    k.rod(c,fn(a,h),fn(b,h),r)
def railing(a,b,y,h=1.1,step=1.9,solid=True,k=det):
    p,L,th=segment(a,b)
    if L<.04:return
    guards.sheet(frost,-L/2,L/2,y+.095,y+h-.068,0,p)
    k.rod(edge,p(-L/2,y+h,0),p(L/2,y+h,0),.045)
    k.box(steel,0,y+.101,0,L,.108,.16,p)
    n=ceil(L/step)
    for i in range(n):k.box(steel,L*(i/n-.5),y+h*.5,0,.056,h,.052,p)
    if solid:hard(ring(p,0,0,L+.012,.15),y,y+h)
def chair(x,y,z,theta=0,L=2.55):
    p=pivot(x,y,z,theta)
    for i in (-.39,.39):
        det.box(jamb,i*L,.216,0,.092,.391,.446,p)
    for n in range(6):det.box(teak if n%3 else cedar,0,.445,.089*n-.215,L,.065,.075,p)
    for n in range(4):det.box(teak,0,.613+n*.097,.245+.019*n,L,.081,.044,p)
    for i in (-.39,.39):det.rod(steel,p(i*L,.25,.2),p(i*L,.928,.329),.031)
    hard(ring(p,0,0,L,.51),y,y+.884)
def tree(x,z,w,h,y=T,kind=1):
    palms.append([round(x,3),round(y-.074,3),round(z,3),kind,w,h])
    if kind!=5:hard(oval(x,z,.154,.154,6),y,y+max(1.,h*8.16))
def dome(big):
    """Station along a semi-tube with two unequal quarter-ellipsoidal ends.
    Increasing the eaves on approach to the terrace lifts the front lobby.
    The skirt narrows towards its doors and the rigid hall sits inside it."""
    global shade_count
    name='Theatre' if big else 'Concert Hall'
    k=Kit(name+' / structural envelope')
    shades=Kit(name+' / pressed sunshades',1560)
    ribs=Kit(name+' / Y columns',644)
    sub=Kit(name+' / structural glazing',242,False)
    mesh=Kit(name+' / glazing rails',86,False)
    if big:
        p=pivot(-24,0,-72,1.223)
        u,v,r,w,a,b,h,n,m=-22.7,38.2,31.68,28.05,31.4,16.03,36.72,63,62
    else:
        p=pivot(-64,0,21,-.355)
        u,v,r,w,a,b,h,n,m=-17.65,32.9,31.41,27.8,30.85,15.62,34.34,61,53
    def sample(i,j,normal=False):
        # The two seam curves meet the axial portion tangentially. Redistribute
        # longitudinal stations as the two quarter arches shrink to their feet.
        q=(j-.5)*pi
        sy=cos(q);s=sin(q)
        d=sy
        c1=a*d*pi*.5;c2=b*d*pi*.5
        length=v-u+c1+c2
        f=i*length
        t=0.
        if f<c1 and d>1e-5:
            t=(f/c1-1)*pi*.5;x=u+a*sy*sin(t);tangent=u
        elif f>length-c2 and d>1e-5:
            t=(1+(f-length)/c2)*pi*.5;x=v+b*sy*sin(t);tangent=v
        else:x=u+f-c1;tangent=x
        blendK=clamp((tangent-u)/(v-u));width=mix(r,w,blendK)
        z=s*width+(-.87 if not big else -.4)*(1-blendK)
        eave=8.68+8.14*sstep(u-12,v+9,x)
        top=h-.00112*(x+1.1)**2
        y=eave+(top-eave)*sy*cos(t)
        if normal:
            d=sy*sin(t)/(a if t<0 else b)
            return Vector((d,sy*cos(t)/(top-eave),s/width)).normalized()
        return (x,y,z)
    def pt(i,j,d=0):
        q=Vector(sample(i,j))
        if d:q+=sample(i,j,True)*d
        return p(*q)
    # Every folded blade is its own pair of physical triangles, anchored
    # above the blue-green glass. The open corner faces the promenades.
    for j in range(m):
        for i in range(n):
            u0=i/n;u1=(i+1)/n;v0=j/m;v1=(j+1)/m
            U=(u0+u1)*.5;V=(v0+v1)*.5
            ci=i+j*n
            A=pt(u0,v0);B=pt(u0,v1);C=pt(u1,v1);D=pt(u1,v0)
            k.polygon(reflect[(i%2)+2*(j%2)],A,B,C,D)
            norm=sample(U,V,True)
            # Fold the apron down the two outer elevations, leaving a
            # narrower aperture on the nearly horizontal crown.
            lo,hi=(v0,v1) if V<.5 else (v1,v0)
            left,right=(u0,u1) if U<.5 else (u1,u0)
            rise=clamp(1.-norm.y)
            push=.22+1.07*rise**.54
            shut=.96-.284*rise
            uA=mix(left,right,.016);uB=mix(left,right,.984)
            vA=mix(lo,hi,.015);vB=mix(lo,hi,.985)
            L=pt(uA,vB,.137);J=pt(uB,vB,.137);R=pt(uB,vA,.137)
            K=pt(mix(uB,uA,shut),mix(vB,vA,shut),push)
            champ=champs[int(noise(ci*7+3)*len(champs))]
            # Splay the two planes into a chamfered nose. A short folded
            # return gives the thin edge a shadow over the glazing.
            leftTip=blend(K,L,.047);ridge=blend(K,J,.028);rightTip=blend(K,R,.047)
            shades.polygon(champ,L,J,ridge,leftTip)
            shades.polygon(champ,J,R,rightTip,ridge)
            shades.polygon(champ,leftTip,ridge,rightTip)
            thickness=tuple(b-a for a,b in zip(pt(U,V),pt(U,V,.031)))
            def inset(q):return tuple(v-d for v,d in zip(q,thickness))
            shades.polygon(fold,leftTip,inset(leftTip),inset(rightTip),rightTip)
            # One high-contrast black gasket and the internal diagonal of
            # the triangulated lites. Fine connectors only at eye level.
            if (j<3 or j>=m-3 or i<2 or i>=n-2):
                mesh.rod(steel,J,pt(uB,vB,-.018),.044,sides=4)
                mesh.rod(bright,L,J,.022,sides=3)
                if i%5==1 and j%2==0:mesh.rod(bright,J,pt(uB,vB,.221),.071,.047,sides=6,caps=True)
            shade_count+=1
    # Closed continuous perimeter, sampled once by arc length for the Y's.
    ringUV=[(i/40,0) for i in range(40)]+[(1,i/54) for i in range(54)]+[(1-i/40,1) for i in range(40)]+[(0,1-i/62) for i in range(62)]
    stations=[sample(*op) for op in ringUV]
    lengths=[0]
    for A,B in zip(stations,stations[1:]+stations[:1]):lengths.append(lengths[-1]+hypot(B[2]-A[2],B[0]-A[0]))
    import bisect
    def section(a,s=1):
        pos=(a%1)*lengths[-1]
        idx=min(len(stations)-1,max(0,bisect.bisect_right(lengths,pos)-1))
        x,y,z=blend(stations[idx],stations[(idx+1)%len(stations)],(pos-lengths[idx])/max(.00001,lengths[idx+1]-lengths[idx]))
        return x*s,y,z*s
    def l(a,Y,s=1,d=0):
        x,y,z=section(a,s)
        return p(x,Y*y+d,z)
    def belt(kit,c,s0,s1,v0,v1,y0=0,y1=0):
        kit.patch(c,144,1,lambda t,d:l(t,mix(v0,v1,d),mix(s0,s1,d),mix(y0,y1,d)),False)
    belt(k,bronzeGlass,.935,.996,0,1,-.42,-.58)
    belt(k,deep,.985,1.026,1,1,-.53,-.51)
    belt(k,dust,1.026,1.026,1,1,-.52,.042)
    belt(k,bright,1.026,.995,1,1,.042,.061)
    belt(ribs,deep,1.027,1.027,1,1,-.33,-.286)
    belt(ribs,oxide,.937,.946,0,.171,-.17,0)
    belt(ribs,bright,.953,.953,.263,.263,-.07,.06)
    belt(sub,cool,.971,.971,.539,.539,-.04,.04)
    belt(sub,champs[2],.988,.988,.726,.726,-.105,.105)
    for vj,width in ((.591,.073),(.816,.247),(.895,.081),(.962,.071)):
        R=.946+vj*.062
        belt(ribs,steel,R,R,vj,vj,-width,width)
    frames=40 if big else 37
    for i in range(frames):
        t=i/frames
        joint=l(t,.327,1.005)
        k.rod(oxide,l(t,0,1.005,-.12),joint,.561,.49,sides=6,caps=True)
        k.rod(dust,l(t,.294,1.005),l(t,.35,1.005),.403,.36,sides=6)
        for signum in [-1,1]:
            cap=l(t+.5*signum/frames,1,1.017,-.44)
            k.rod(dust,joint,cap,.225,.242,sides=5)
        for j in range(3):
            a0=(i+j/3)/frames
            ribs.rod(smoke,l(a0,.134,.956),l(a0,1,1.014,-.41),.073)
        sub.rod(jamb,l(t,.334,.959),l(t-.5/frames,.96,.995),.029)
        sub.rod(jamb,l(t,.334,.959),l(t+.5/frames,.96,.995),.029)
    # Height slices let a visitor walk around the skirt at the first and
    # fourth levels while the crown still reads in exterior ray tests.
    def outline(s):
        return [XZ(l(i/45,0,s)) for i in range(45)]
    hard(outline(.973),-.1,7.98)
    hard(outline(1.004),7.98,16.26)
    for low,high,sc in [(16.26,22.42,.958),(22.42,27.56,.841),(27.56,31.09,.699),(31.09,h-.321,.512)]:
        hard(outline(sc),low,high)
    print(name, n*m,'sunshade units')
dome(False)
dome(True)
assert shade_count==7139

for section in ('mall','waterfront','terrace','retail','front'):
    part=here/(section+'.py')
    if part.exists():exec(compile(part.read_text(),str(part),'exec'))

def finish():
    from ambient import bake
    fields=[
      ('aisle',-128,-90,.159,330,188,.245,9.1),
      ('court',5,1,.149,49,25,.052,5.7),
      ('terrace',-59,-83,T+.069,137,147,.244,6.4),
      ('apron',13,77,.966,31,16,.072,7.3),
      ('ticket',-64,-35,.151,24,19,.076,5.2)]
    export(str(here/'halls'),lambda:bake(fields),{'patrons':patrons,'nozzles':nozzles})
    bpy.context.preferences.filepaths.save_version=0
    scene.unit_settings.system='METRIC';scene.unit_settings.scale_length=1
    bpy.ops.wm.save_as_mainfile(filepath=str(here/'Esplanade.blend'),compress=True)
finish()
