"""Local fish models, each one metre long with the upper lip at the origin.

Blender space is +X forward, +Z up. The exporter retains each fin's local
chart so a ray can flex independently of the caudal peduncle in the game.
Run Blender --background --factory-startup --python art/sg-fish/specimens.py
with -- --preview or -- --final for a contact sheet and an editable .blend.
"""
import bpy,bmesh,sys,struct,base64,pathlib,json
from math import sin,cos,pi,floor,sqrt,exp,atan2
from mathutils import Vector
from mathutils.bvhtree import BVHTree
bpy.ops.wm.read_factory_settings(use_empty=True)
folder=pathlib.Path(__file__).resolve().parent
sys.path.insert(0,str(folder))
from pigment import specimen_material
out=folder.parent.parent/'test/sg-fish-output'
out.mkdir(exist_ok=True)
scene=bpy.context.scene
tau=2*pi
def clamp(a,b=0,c=1):return min(c,max(b,a))
def mix(a,b,t):return a+(b-a)*t
def ease(a,b,t):
    u=clamp((t-a)/(b-a));return u*u*(3-2*u)
def noise(i):return sin(i*1.2345+sin(i*5.817)*1.29)
def col(hexcode):
    k=int(hexcode,16)
    return Vector((k>>16,k>>8&255,k&255))
def shade(c):return tuple((clamp(v/255)+.055)**2.4/1.055**2.4 for v in c)
def curve(nodes,x):
    for i in range(len(nodes)-1):
        if x<=nodes[i+1][0]:break
    a,b,c,d=[nodes[clamp(k,0,len(nodes)-1)] for k in [i-1,i,i+1,i+2]]
    dx=c[0]-b[0]
    t=clamp((x-b[0])/dx);u=1-t
    def f(j):
        m=dx*(c[j]-a[j])/(c[0]-a[0]);n=dx*(d[j]-b[j])/(d[0]-b[0])
        return b[j]*u*u*(1+2*t)+c[j]*t*t*(1+2*u)+u*t*(m*u-n*t)
    return [f(j) for j in range(1,len(b))]

# Stations measured along the longitudinal axis, dorsal and ventral heights,
# and the transverse radius. Long flat dorsal fins, caudal forks, head slope
# and the eye-to-snout distance all vary independently by species.
species=[
 dict(name='Oreochromis mossambicus',palette='48594c 9da38d f2efda 687664 b86f4c 908256',
   rest=[(0,.013,-.018,.013),(.024,.029,-.055,.029),(.076,.074,-.091,.049),(.135,.11,-.134,.063),(.21,.158,-.158,.073),(.359,.19,-.176,.08),(.507,.175,-.153,.073),(.626,.119,-.107,.049),(.724,.084,-.077,.031),(.798,.067,-.068,.016),(.825,.041,-.037,.006)],
   eye=(.107,.044,.032),gill=(.228,.019),jaw=(.079,-.029),pect=(.236,.016,.438,-.059,.148),
   dorsal=[(.218,.011),(.246,.054),(.311,.072),(.527,.067),(.573,.079),(.65,.091),(.699,.09),(.744,.001)],
   anal=[(.49,.002),(.532,.078),(.583,.083),(.66,.072),(.724,.002)],spines=16,tail=(.17,.149,.132,.019,-.013)),
 dict(name='Selaroides leptolepis',palette='365964 9bbab9 f5f5ea 889797 c6ac56 b4ae7f',
   rest=[(0,.008,-.012,.009),(.024,.028,-.038,.023),(.077,.062,-.072,.034),(.131,.091,-.097,.046),(.221,.121,-.116,.056),(.371,.128,-.134,.062),(.515,.106,-.119,.054),(.656,.064,-.078,.035),(.768,.031,-.041,.018),(.824,.024,-.023,.009),(.847,.016,-.013,.003)],
   eye=(.111,.021,.038),gill=(.229,.017),jaw=(.071,-.019),pect=(.238,.0,.499,.017,.113),
   dorsal=[(.254,.001),(.30,.073),(.344,.051),(.402,.003),(.418,.004),(.448,.049),(.503,.034),(.698,.012),(.767,.003)],
   anal=[(.442,.001),(.487,.038),(.574,.025),(.742,.005)],spines=8,tail=(.161,.171,.168,.132,.008)),
 dict(name='Cichla orinocensis',palette='465443 9eaa44 e9d882 73854c c35432 b94c21',
   rest=[(0,.012,-.024,.018),(.034,.029,-.058,.032),(.099,.073,-.094,.055),(.16,.087,-.117,.065),(.249,.125,-.137,.077),(.36,.15,-.149,.081),(.516,.138,-.131,.073),(.671,.099,-.089,.046),(.757,.076,-.071,.032),(.811,.069,-.06,.017),(.841,.057,-.04,.006)],
   eye=(.14,.048,.026),gill=(.274,.005),jaw=(.148,-.045),pect=(.283,.016,.448,-.055,.152),
   dorsal=[(.236,.001),(.286,.081),(.34,.077),(.483,.057),(.535,.021),(.594,.095),(.661,.1),(.716,.064),(.76,.004)],
   anal=[(.51,.001),(.55,.064),(.603,.083),(.675,.071),(.723,.005)],spines=14,tail=(.169,.142,.138,.009,-.02)),
 dict(name='Epinephelus coioides',palette='423f2e 928364 e8d9b3 5a5141 706047 90612b',
   rest=[(0,.014,-.026,.019),(.038,.033,-.051,.031),(.109,.072,-.081,.053),(.167,.088,-.105,.072),(.223,.116,-.119,.084),(.29,.134,-.134,.089),(.41,.14,-.129,.093),(.56,.121,-.103,.078),(.672,.094,-.074,.052),(.748,.067,-.046,.035),(.788,.061,-.043,.026),(.824,.062,-.043,.017),(.858,.041,-.011,.003)],
   eye=(.131,.047,.0186),gill=(.276,.012),jaw=(.161,-.043),pect=(.297,-.012,.459,-.055,.123),
   dorsal=[(.288,.004),(.328,.052),(.368,.058),(.47,.047),(.536,.038),(.601,.061),(.686,.072),(.74,.045),(.773,.002)],
   anal=[(.544,.002),(.587,.047),(.637,.059),(.706,.066),(.75,.002)],spines=11,tail=(.174,.114,.118,.002,-.027)),
 dict(name='Lates calcarifer',palette='354b4c 899d98 e8e7da 646f68 85837a afb291',
   rest=[(0,.008,-.023,.018),(.037,.037,-.069,.042),(.092,.063,-.109,.055),(.164,.067,-.136,.072),(.216,.084,-.155,.08),(.286,.13,-.161,.086),(.385,.158,-.154,.09),(.488,.157,-.136,.084),(.61,.132,-.099,.051),(.716,.089,-.066,.034),(.794,.075,-.06,.021),(.832,.045,-.04,.006)],
   eye=(.132,.033,.023),gill=(.266,.002),jaw=(.153,-.055),pect=(.269,-.012,.422,-.094,.157),
   dorsal=[(.298,.005),(.352,.119),(.412,.085),(.467,.026),(.493,.003),(.515,.011),(.55,.099),(.63,.086),(.705,.024),(.724,.001)],
   anal=[(.51,.002),(.549,.088),(.607,.094),(.64,.071),(.706,.003)],spines=7,tail=(.18,.14,.139,-.002,-.028)),
 dict(name='Gnathanodon speciosus',palette='776640 d6b754 f2e8ad bba340 f2bd2a a4863d',
   rest=[(0,.009,-.013,.014),(.026,.049,-.045,.023),(.079,.121,-.079,.035),(.134,.175,-.119,.048),(.211,.222,-.148,.059),(.326,.24,-.163,.069),(.454,.218,-.153,.061),(.559,.172,-.124,.047),(.68,.103,-.064,.028),(.771,.063,-.013,.014),(.813,.051,.001,.008),(.836,.047,.008,.003)],
   eye=(.145,.093,.026),gill=(.253,.021),jaw=(.063,-.023),pect=(.257,.031,.568,.098,.129),
   dorsal=[(.236,.002),(.302,.048),(.362,.025),(.398,.004),(.414,.001),(.433,.084),(.46,.098),(.518,.049),(.636,.027),(.758,.004)],
   anal=[(.413,.001),(.465,.06),(.509,.047),(.633,.031),(.746,.003)],spines=7,tail=(.16,.211,.183,.123,.03)),
]
BODY,GILL,JAW,PECT,DORSAL,ANAL,CAUDAL,EYE,IRIS,PUPIL,TONGUE,PELVIC,PALATE,MANDIBLE=range(14)
skin_kinds=[BODY,GILL,JAW]
fin_kinds=[PECT,DORSAL,ANAL,CAUDAL,PELVIC]
def S(u):
    return curve(spec['rest'],u)
def skin(u,y):
    h,b,w=S(u)
    return w*sqrt(clamp(1-((2*y-h-b)/(h-b))**2))
def pt(u,y,z):return Vector((-u,-z,y))
def RGB(c):
    return Vector(tuple(clamp(a,0,255) for a in c))
def paint(u,y,breadth):
    h,b,w=S(u)
    t=clamp((h-y)/(h-b))
    c=back.lerp(side,ease(-.046,.48,t)).lerp(belly,ease(.465,.975,t))
    # A cool lower operculum with a narrow copper wash by the lateral line.
    c=c.lerp(col('bcc7b2') if k!=5 else col('e6bd60'),.42*ease(.317,.11,u)*ease(.34,.77,t))
    m=1
    if k==0:
        for i in range(6):
            a=(u-.316-.081*i-.025*t)/.026
            m-=.156*exp(-a*a)*ease(.84,.12,t)
        c=c.lerp(col('c5a56a'),.21*exp(-((t-.45)/.134)**2))
    if k==1:
        c=c.lerp(col('f8d252'),.97*ease(.073,.027,abs(t-.415))*ease(.109,.191,u))
        c=c.lerp(col('dbe0d9'),.452*ease(.49,.681,t))
        c=c.lerp(col('273c43'),.98*ease(.028,.011,sqrt((u-.216)**2+(y-.055)**2)))
        c=c.lerp(col('a9c7d6'),.26*ease(.432,.614,t))
    if k==2:
        c=c.lerp(col('dc7a39'),.89*ease(.732,.95,t)*ease(.465,.15,u))
        for a,slot in [(.34,.037),(.475,.023),(.61,.011),(.77,.003)]:
            d=sqrt((u-a)**2+(y-slot)**2)
            c=c.lerp(col('e8d591'),.45*ease(.061,.047,d))
            c=c.lerp(col('1c2520'),.59*ease(.047,.035,d))
    if k==3:
        for i in range(5):
            a=(u-.233-i*.13+.082*(.3-t)+.028*cos(27*y+2*i))/.039
            m-=(.274+.121*sin(77*y+7*i))*exp(-a*a)*ease(.895,.096,t)
        m+=.084*noise(u*12+5*y)+.05*sin(138*u-29*t+noise(y*11)*1.2)
        c=c.lerp(col('635140'),.369*ease(.316,.08,u)*ease(.53,.11,t))
    if k==4:
        c=c.lerp(col('9baebc'),.46*exp(-((t-.415)/.225)**2))
        c=c.lerp(col('e0c6a5'),.32*ease(.37,.05,u)*ease(.23,.65,t))
    if k==5:
        for i,a in enumerate([.135,.244,.309,.391,.478,.565,.664,.723,.777]):
            d=abs(u-a-.047*(t-.33)-.018*sin(4*t+3.2*i))
            c=c.lerp(col('303129'),ease(.018 if i%2 else .032,.009,d)*(.66 if i%2 else .83)*ease(.91,.22,t))
    # Broad golden lateral flash and the shade beneath the pectoral fin.
    c*=m*(1-.11*exp(-((u-spec['pect'][0]-.039)/.076)**2-((y+.04)/.035)**2))
    return RGB(c)

class Sculpture:
    def __init__(self):
        self.p=[];self.c=[];self.zone=[];self.f=[];self.parts=[]
    def patch(self,kind,n,m,fn,reverse=False):
        start=len(self.p)
        for i in range(n+1):
            for j in range(m+1):
                u=i/n;v=j/m
                p,c=fn(u,v)
                self.p.append(p);self.c.append(RGB(c));self.zone.append((kind,u,v))
                if i and j:
                    h=start+i*(m+1)+j
                    face=(h-m-2,h-1,h,h-m-1)
                    self.f.append(face[::-1] if reverse else face)
    def oval(self,kind,center,radius,colour,n=15,m=8):
        q=Vector(center)
        def fn(t,v):
            a=t*tau;b=(v-.5)*(pi-.012)
            p=q+Vector((radius[0]*cos(a)*cos(b),radius[1]*sin(a)*cos(b),radius[2]*sin(b)))
            c=colour(t,v) if callable(colour) else colour
            return p,c
        self.patch(kind,n,m,fn)
    def tube(self,kind,n,m,r,fn,c,chart=None):
        def sweep(u,v):
            p=fn(u)
            tangent=(fn(min(1,u+.002))-fn(max(0,u-.002))).normalized()
            a=Vector((0,1,0)).cross(tangent)
            if a.length<.003:a=Vector((0,0,1)).cross(tangent)
            a.normalize();b=tangent.cross(a)
            return p+(cos(v*tau)*a+sin(v*tau)*b)*(r(u) if callable(r) else r),c(u) if callable(c) else c
        start=len(self.zone)
        self.patch(kind,n,m,sweep,True)
        if chart:
            for j in range(start,len(self.zone)):
                _,u,v=self.zone[j];self.zone[j]=(kind,*chart(u,v))
    def build(self):
        mesh=bpy.data.meshes.new(spec['name'])
        mesh.from_pydata(self.p,[],self.f)
        mesh.update()
        ob=bpy.data.objects.new(spec['name'],mesh);scene.collection.objects.link(ob)
        mesh.materials.append(skin_mat)
        mesh.materials.append(optic_mat)
        mesh.materials.append(fin_mat)
        surf=mesh.color_attributes.new(name='Pigment',type='FLOAT_COLOR',domain='POINT')
        chart=mesh.attributes.new(name='Web',type='FLOAT_VECTOR',domain='POINT')
        for j,(c,zone) in enumerate(zip(self.c,self.zone)):
            surf.data[j].color=(*shade(c),1)
            chart.data[j].vector=zone
        for p in mesh.polygons:
            p.use_smooth=True
            part=self.zone[p.vertices[0]][0]
            p.material_index=1 if part in [EYE,IRIS,PUPIL] else 2 if part in fin_kinds else 0
        bm=bmesh.new();bm.from_mesh(mesh)
        # Weld the duplicated seam of each lobe. Leave separate membranes
        # and fin spines free to flex with distinct dynamic weights.
        bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.000008)
        bmesh.ops.dissolve_degenerate(bm,dist=.000002,edges=list(bm.edges))
        bm.to_mesh(mesh);bm.free()
        mesh.update()
        return ob

def material(name,rough,metal):
    m=bpy.data.materials.new(name);m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    attr=m.node_tree.nodes.new('ShaderNodeVertexColor');attr.layer_name='Pigment'
    m.node_tree.links.new(attr.outputs['Color'],p.inputs['Base Color'])
    p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
    return m
optic_mat=material('Reflective cornea',.15,.27)

def face(m):
    from math import acos
    end=spec['rest'][-1][0];jaw,length=spec['jaw']
    # A real opening through the mouth. Each cross-section connects to a
    # separate piece of dark oral tissue, allowing the lower jaw to hinge.
    def split(u):
        h,b,w=S(u)
        a=clamp(u/jaw)
        edge=length*(a+.088*sin(pi*a))-.0013*sin(pi*1.72*a)
        seam=acos(clamp((2*edge-h-b)/(h-b),-.84,.84))
        return mix(seam,pi*.5,ease(jaw,jaw+.129,u))
    def local(u,lower,sign,v):
        h,b,w=S(u)
        d=split(u);a=mix(d+(.12 if lower else -.12)*ease(jaw,0,u),pi if lower else 0,v)
        y=(h+b)*.5+(h-b)*.5*cos(a)
        z=sign*w*sin(a)
        # Mandible is longer on barramundi and peacock bass.
        x=u-(.015 if k==3 else .008 if k in [2,4] else .0014)*lower*ease(jaw,0,u)
        x+=(.004+.002*lower)*ease(.033,0,u)*v*v
        return pt(x,y,z),paint(u,y,z)
    for sign in [-1,1]:
        for lower in [0,1]:
            m.patch(JAW if lower else BODY,65,13,lambda t,v:local(t*end,lower,sign,v),reverse=bool((sign<0)^bool(not lower)))
            def lip(t):return local(t*jaw,lower,sign,0)[0]
            m.tube(JAW if lower else BODY,13,6,lambda t:(.0019 if not lower else .0034)*(.37+.84*ease(1,.13,t)),lip,
                   lambda t:(belly*.66+fin*.2 if lower else side*.77).lerp(col('715648'),.32*ease(.4,0,t)))
            def sidewall(t,v):
                u=t*jaw
                a=local(u,lower,sign,0)[0];b=a.copy();b.y=0
                return a.lerp(b,v),col('572724')*(1-v*.36)
            m.patch(MANDIBLE if lower else PALATE,16,4,sidewall,bool((sign<0)^bool(lower)))
            if not lower:
                def seam(t,v):
                    a=local(t*jaw,False,sign,0)[0];b=local(t*jaw,True,sign,0)[0]
                    p=a.lerp(b,v);p.y*=.999-.24*sin(pi*v)
                    return p,col('321c18')*(.54+.35*v)
                m.patch(TONGUE,16,3,seam,sign<0)
            def nose(t,v):
                p,c=local(0,lower,sign,t)
                a=(1.-v)*pi*.5
                return Vector((p.x+.009*sin(a),cos(a)*p.y,p.z*(1-.429*sin(a)*t))),c
            m.patch(JAW if lower else BODY,13,9,nose,bool((sign<0)^bool(lower)))
            # The curved upper and lower lips meet along the midline.
            m.tube(JAW if lower else BODY,9,6,.00248 if lower else .00164,lambda t:nose(0,t)[0],
                   belly*.43+side*.343)
        def throat(t,v):
            # Recess the inside of the oral cavity behind the moving rim.
            a,c=nose(0,t)
            b,_=local(0,0,sign,0)
            b=Vector((b.x+.012*sin((1-t)*pi*.5),b.y*cos((1-t)*pi*.5),b.z))
            p=b.lerp(a,v);p.x-=.0054+.027*sin(pi*v)*(1-t*t)
            return p,col('361713')*(.32+.41*v)
        m.patch(TONGUE,9,6,throat,sign<0)
        # Thin cheek plate with a long C-shaped free edge and a rim.
        g,gy=spec['gill']
        def plate(t,v):
            u=g-.069+.08*sin((t*.89+.055)*pi)-.062*(1-v)**1.17
            h,b,w=S(u)
            y=mix(b,h,.509+.387*cos(t*pi)+.036*v)+.34*gy-.004
            z=skin(u,y)+(.0012+.008*sin(t*pi)**.64)*(.079+.90*v)
            # Let the anterior edge disappear gently back into the cheek.
            z-=.00193*ease(.19,0,v)
            c=paint(u,y,z).lerp(col('ecedcf') if k!=5 else col('f1ce6d'),.216*sin(t*pi)*v)
            return pt(u,y,sign*z),c
        m.patch(GILL,20,8,plate,sign<0)
        m.tube(GILL,27,5,.00154,lambda t:plate(t,.99)[0],lambda t:side*.62+belly*.1,lambda t,v:(t,.99))
        m.tube(GILL,21,5,.00089,lambda t:plate(t,.936)[0],belly*.79,lambda t,v:(t,.936))
        # A soft preopercular ridge and three curved branchiostegal grooves.
        for j in range(3):
            def ridge(t):
                u=g*.46+g*t*(.352+.034*j)
                h,b,_=S(u)
                y=mix(b,-.013,.247-.06*j+.047*sin(t*3.42))
                return pt(u,y,sign*(skin(u,y)+.00041))
            m.tube(BODY,14,5,lambda t:.00114*(.081+sin(pi*t)),ridge,side*.403+belly*.38)
        # Arching lateral sensory canal. In carangids it straightens more
        # abruptly before the narrow keeled scutes of the caudal peduncle.
        def canal(t):
            u=.258+.538*t
            h,b,_=S(u)
            y=mix(b,h,.526+(.177 if k in [1,5] else .091)*ease(.641,.129,t))
            return pt(u,y,sign*(skin(u,y)+.00093))
        m.tube(BODY,54,4,lambda t:.00094*(.224+.71*sin(pi*t)),canal,lambda t:side*(.82+.092*sin(t*31)))
        # Orbital rim, coloured iris and a convex lens. The pupil receives
        # a moving corneal glint under the sun in the runtime material.
        x,y,r=spec['eye'];z=skin(x,y)
        def ring(t):
            a=t*tau;u=x+cos(a)*r*1.063;v=y+r*1.04*sin(a)
            return pt(u,v,sign*(skin(u,v)+.0047))
        m.tube(EYE,32,7,lambda t:.00356+.00149*sin(t*tau),ring,lambda t:back*.6+belly*(.28-.16*sin(t*tau)))
        m.oval(EYE,pt(x,y,sign*(z-.0012)),[r*1.04,r*.562,r*1.015],col('18211f'),24,12)
        m.oval(IRIS,pt(x-.0017,y,sign*(z+.004)),[r*.922,r*.526,r*.911],
               lambda t,v:(iris+.093*belly*noise(t*32+v*2.21))*(.835+.21*sin(pi*v)-.24*v),37,16)
        size=.708 if k in [1,4] else .638
        m.oval(PUPIL,pt(x-.002,y-.00048,sign*(z+.011)),[r*size,r*.44,r*(size-.039)],col('0b1210'),36,15)
        # Nares and a narrow anterior maxilla.
        for j in range(2):
            a=x*.45-.009*j;b=y*.38+.004*j
            m.oval(EYE,pt(a,b,sign*(skin(a,b)+.0012)),[.00267,.0017,.0016],back*.581,10,6)
        if k in [2,3,4]:
            def maxilla(t):
                x=jaw*(.2+t*.849);y=-.009-.019*t+length*.516*t
                return pt(x,y,sign*(skin(x,y)+.0026))
            m.tube(BODY,12,5,lambda t:.00156+.0017*sin(pi*t),maxilla,belly*.84)

def fins(m):
    dorsal=spec['dorsal'];anal=spec['anal'];spines=spec['spines']
    start,end=spec['rest'][-2][0],spec['rest'][-1][0]
    delta,H,B,fork,lead=spec['tail']
    center=sum(S(start)[:2])*.5
    power=k in [1,5]
    # Caudal tails of the two carangids fork sharply. The other four
    # species have a rounded tail, with a real tapered peduncle beneath.
    def tail(u,v):
        t=u*2-1;a=abs(t)
        y1=center+t*(.055 if k==3 else .071 if not power else .021)
        y2=center+t*(H if t>0 else B)
        tip=1-fork*(1-a)**1.43-(0 if power else abs(lead)*2.2*a**3)
        if k==3:tip+=.0023*cos(34*pi*u)+.0014*sin(19*pi*u)
        x=mix(start-.023+.017*a,tip,v)
        y=mix(y1,y2,v)+.007*sin(pi*v)*t
        z=.00271*sin(v*3.7+1.4)+.00121*sin(u*17*tau)
        c=fin.lerp(fin_tip,.27+.46*ease(.62,1,v))
        if k==0:c*=.91+.095*cos(34*v-3*t)
        if k==5:c=c.lerp(col('eec22e'),.74)
        return pt(x,y,z),c*(.88+.11*cos(u*tau*17))
    m.patch(CAUDAL,68,8,tail)
    for i in [0,17]:
        m.tube(CAUDAL,12,5,.0016,lambda t:tail(i/17,t)[0],fin_tip*.947)
    # Fan of fin rays. Build each ray as a rib extending past the soft fin
    # tissue. V encodes relative distance from the ray's rigid attachment.
    for kind,n,is_top,profile in [(DORSAL,spines+14,True,dorsal),(ANAL,15,False,anal)]:
        sgn=1 if is_top else -1
        def vane(u,v):
            a=mix(profile[0][0],profile[-1][0],u)
            H=curve(profile,a)[0]
            root=S(a)[0 if is_top else 1]
            post=ease(.47,.64,a);hard=(is_top and a<.535 and k not in [1,5]) or (a<.407 and power)
            width=(.362+.47*post)*H
            dx=width*v+.008*sin(pi*v)
            notch=(.111 if hard and k==3 else .215 if hard else .055)*(.5-.5*cos(u*n*tau))
            y=root+sgn*(H*v*(1-notch)-.006)
            p=pt(a+dx,y,.004*sin(a*26)*v+.0014*cos(u*n*tau))
            c=fin.lerp(fin_tip,clamp(v*.6+post*.033))*(.846+.148*cos(u*n*tau)+.071*v)
            if k==3:c=fin*(.814+.19*cos(u*n*tau))
            if k==2 and not is_top:c=c.lerp(col('c66832'),.58)
            return p,c
        m.patch(kind,n*4,6,vane)
        if is_top:
            for i in range(spines+1):
                m.tube(DORSAL,5,5,lambda t:.00174-.00112*t,lambda t:vane(i/n,min(t,1))[0],lambda t:(fin+.106*belly)*(1-.12*t),lambda t,v:(i/n,t))
        else:
            for i in [1,3]:
                m.tube(ANAL,4,4,.0013,lambda t:vane(i/n,t)[0],fin+.077*belly,lambda t,v:(i/n,t))
    for s in [-1,1]:
        a,b,x,y,w=spec['pect']
        def fan(u,v):
            i=sin(pi*u)**.74
            f=v**1.078
            X=mix(a+.012*u,x-(.077 if power else .049)*u*u+.017*i,f)
            Y=mix(b-.043*u,y-(.021 if power else .05)*u-.023*u*u+.01*i-.037*sin(pi*f),v)
            Z=mix(skin(a,b-.043*u)+.003,w-.042*u,v)+.008*i+.00137*cos(tau*u*12)
            if power:Z-=.017*ease(.4,1,v)
            c=fin.lerp(fin_tip,v*.47)
            if k==3:c=fin*.88
            return pt(X,Y,s*Z),c*(.835+.151*cos(12*tau*u)+.075*v)
        m.patch(PECT,48,7,fan,s<0)
        m.tube(PECT,9,4,.00134,lambda t:fan(0,t)[0],fin*.8,lambda t,v:(0,t))
        a=.277 if k not in [2,3,4] else .318
        def pelvic(u,v):
            root=S(a+u*.034)[1]
            length=.104 if power else .133
            X=a+.034*u+length*v-.018*u*v
            Y=root+.028-(.072+.011*sin(pi*u)-.043*u)*v
            Z=skin(a+u*.034,root+.028)+.033*v
            return pt(X,Y,Z*s),(fin if k!=2 else col('a95635'))*(.82+.156*cos(10*tau*u)+.1*v)
        m.patch(PELVIC,30,4,pelvic,s<0)

def exported(ob):
    mesh=ob.data;mesh.calc_loop_triangles()
    points=[v.co.copy() for v in mesh.vertices]
    normals=[v.normal.copy() for v in mesh.vertices]
    faces=[tuple(t.vertices) for t in mesh.loop_triangles]
    tree=BVHTree.FromPolygons(points,faces,all_triangles=True)
    data=bytearray()
    assert len(points)<65536
    def sn(v):return round(127*clamp(v,-1,1))
    for i,(p,n) in enumerate(zip(points,normals)):
        kind,u,v=mesh.attributes['Web'].data[i].vector;kind=round(kind)
        if n.length_squared<.01:n=Vector((0,-1,0))
        if kind in [BODY,JAW,GILL] and abs(p.y)>.01 and p.y*n.y<0:n.negate()
        n.normalize()
        # Short-range hemispherical ambient occlusion, especially between
        # the pectoral fin, gill cover and flank. Avoid grazing self hits.
        ao=0.
        if kind in skin_kinds:
            d=n.orthogonal().normalized();e=n.cross(d)
            for j in range(7):
                t=2.39996*j;q=(j+.5)/7
                direction=(d*cos(t)+e*sin(t))*sqrt(q)+sqrt(1-q)*n
                gap=tree.ray_cast(p+n*.00136,direction,.045)[3]
                if gap is not None:ao+=clamp(1-gap/.045)
        c=mesh.color_attributes['Pigment'].data[i].color
        rgb=[round(255*clamp(c[j]**(1/2.4)*1.055-.055)) for j in range(3)]
        data.extend(struct.pack('<hhhbbbBBBBBBB',round(p.x*31000),round(p.z*31000),round(-p.y*31000),
            sn(n.x),sn(n.z),sn(-n.y),*rgb,kind,round(255*u),round(255*v),round(255*(1-.663*ao/7))))
    for tri in faces:data.extend(struct.pack('<HHH',*tri))
    print('Export',k,spec['name'],len(points),len(faces),len(data),flush=True)
    return [len(points),base64.b64encode(data).decode()]

result=[];objects=[]
for k,spec in enumerate(species):
    back,side,belly,fin,fin_tip,iris=map(col,spec['palette'].split())
    skin_mat=specimen_material(k,spec['name']+' • Guanine platelets')
    fin_mat=specimen_material(k,spec['name']+' • Ray membranes',membrane=True)
    m=Sculpture();face(m);fins(m);ob=m.build();objects.append(ob)
    result.append(exported(ob))
with (folder/'specimens.js').open('w') as f:
    f.write('// Generated in Blender from art/sg-fish/specimens.py.\\n'.replace('\\n','\n'))
    f.write('export default [\n')
    for rec in result:f.write(' '+json.dumps(rec)+',\n')
    f.write(']\n')

if '--preview' not in sys.argv and '--final' not in sys.argv:sys.exit(0)
def point_camera(pos,aim,ortho):
    cam=bpy.data.cameras.new('Fish profile')
    ob=bpy.data.objects.new('Portrait',cam);scene.collection.objects.link(ob)
    ob.location=pos;ob.rotation_euler=(Vector(aim)-ob.location).to_track_quat('-Z','Y').to_euler()
    cam.type='ORTHO';cam.ortho_scale=ortho;scene.camera=ob
    return ob
scene.world=bpy.data.worlds.new('Diffuse light')
scene.world.use_nodes=True
bg=scene.world.node_tree.nodes.get('Background')
bg.inputs[0].default_value=(.074,.154,.177,1)
bg.inputs[1].default_value=.64
for position,intensity,size,tint in [((1.7,-2.6,2.2),216,1.8,(1,.946,.861)),((-1.6,1.4,2.3),186,1.5,(.724,.902,1)),((-.87,-1.6,-.1),41,1.15,(.57,.795,.92))]:
    bpy.ops.object.light_add(type='AREA',location=position)
    key=bpy.context.object
    key.rotation_euler=(Vector((0,0,0))-key.location).to_track_quat('-Z','Y').to_euler()
    key.data.energy=intensity;key.data.size=size;key.data.color=tint
for j,ob in enumerate(objects):ob.location=((j%2-.5)*1.16+.5,0,(1-j//2)*.653)
scene.render.engine='CYCLES';scene.render.threads_mode='FIXED';scene.render.threads=5
scene.cycles.max_bounces=3;scene.cycles.use_denoising=True
scene.render.image_settings.file_format='PNG'
scene.view_settings.view_transform='AgX'
scene.render.resolution_percentage=100
final='--final' in sys.argv
scene.render.resolution_x=2250 if final else 1125
scene.render.resolution_y=1830 if final else 915
scene.cycles.samples=26 if final else 6
camera=point_camera((.09,-4.9,.16),(0,0,.04),2.42)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Singapore-fishes.blend'),compress=True)
scene.render.filepath=str(out/'sculpture.png')
bpy.ops.render.render(write_still=True)
if final:
    for j in [1,2,3,4,5]:
        center=objects[j].location+Vector((-.126,0,.021))
        point_camera(center+Vector((.712,-1.2,.21)),center,.43)
        scene.render.resolution_x=1120;scene.render.resolution_y=900
        scene.render.filepath=str(out/f'portrait-{j}.png')
        bpy.ops.render.render(write_still=True)

