"""Crystal Pavilions, Marina Bay. Run with --north or --south.
Each island has its own local coordinates in metres, with the reservoir
at y=0. The same geometry drives Cycles, the player and the aerial LOD.
"""
from pathlib import Path
import sys
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from workshop import *
from math import asin,acos
north='--north' in sys.argv
name='north' if north else 'south'
info=json.loads((folder/'island-survey.json').read_text())[name]
height=2.073
ash=surface('Flamed pale granite',0xD1CCC1,26,.64,.018)
limestone=surface('Ivory limestone',0xE0D8C9,26,.516,.063)
grout=surface('Filler strip',0x8D8D83,2,.611,.048)
black=surface('Structural silicone',0x2A2C2E,2,.414,.231)
rubber=surface('Anthracite rubber',0x24282B,0,.681,.059)
nickel=surface('Anodised aluminium',0xABB4B5,2,.32,.415)
silver=surface('Polished stainless steel',0xDCE2E3,2,.236,.652)
keel=surface('Stainless apron',0x545F5F,2,.344,.431)
glass=surface('Solar control coating',0x6195A3,2,.177,.458)
lite=surface('Clear glazing',0xABCECE,2,.174,.212)
seam=surface('Shadow gap',0x424B4C,2,.364,.417)
panel=surface('Backpainted glass',0x152B34,2,.154,.536)
felt=surface('Acoustic fabric',0xDBDCD5,0,.693,.05)
lining=surface('Warm ceiling baffle',0xEDEADC,0,.498,.114)
slat=surface('Translucent sailcloth',0xCED1CE,0,.621,.064)
led=surface('Recessed linear light',0xFFECCE,7,.497,.017)
sign=surface('Sign / opal glass',0xFDFCF7,7,.413,.103)
mark=surface('Bronze letters',0x58432C,2,.275,.411)
oak=surface('Oiled white oak',0xCBA56B,14,.435,.055)
veneer=surface('European ash',0xDBC08C,14,.464,.031)
wood=surface('Teak bridge',0x926E48,14,.543,.082)
teak=surface('Varnished teak',0x855C3F,14,.468,.053)
cocoa=surface('Smoked wood',0x493629,14,.511,.087)
brass=surface('Polished brass',0xCBA870,2,.231,.623)
calf=surface('Calfskin',0xAC7349,0,.597,.046)
umber=surface('Umber',0x683F27,0,.6,.071)
red=surface('Vermilion',0x972F29,0,.538,.043)
clay=surface('Saddle tan',0xC78C49,0,.561,.07)
beige=surface('Linen',0xE0D0B0,0,.737,.022)
cream=surface('Alabaster handrail',0xF3ECE1,0,.358,.048)
champagne=surface('Champagne steel',0xD5BE9C,2,.225,.416)
fleck=surface('Saddle stitching',0xF2CCA7,0,.482,.114)
copper=surface('Brushed copper',0xB66E4A,2,.261,.617)
ivory=surface('Oak veneer / eggshell',0xECDDBD,14,.393,.067)
stripe=surface('Nautical inlay',0x866A50,14,.491,.043)
book=surface('Bound linen',0x627883,0,.718,.018)
catalog=surface('Uncoated leaves',0xDFD8C2,0,.593,.017)
pot=surface('Stone planter',0xD8D6CE,0,.66,.028)
screen=surface('Display glass',0x1E2F3F,2,.171,.224)
blue=surface('Teal display',0x4FBCC7,0,.516,.038)
indigo=surface('Indigo display',0x465888,0,.481,.057)
lemon=surface('Sun display',0xF9C064,0,.467,.063)
coral=surface('Coral display',0xE36150,0,.499,.037)
earth=surface('Volcanic soil',0x463A2F,0,.777,.016)
step=surface('Speckled floor',0xAAA296,26,.635,.012)
base=Kit('Island / stone base and footbridge')
trim=Kit('Island / soffit, supports and rails',719)
close=Kit('Island / joints and non-slip treads',233,False)
shell=Kit('Envelope / primary steel and roof')
seal=Kit('Envelope / beads and gaskets',654,False)
details=Kit('Envelope / point fixings and stainless fasteners',198,False)
skin=Kit('Façade / solar glass',0,False)
clear=Kit('Façade / clear glass',361,False)
sails=Kit('Cloth / diffusers and solar baffles')
structure=Kit('Cabinet / inner floor structure')
fixtures=Kit('Cabinet / display tables',405)
goods=Kit('Cabinet / displays and hardware',164)
luminous=Kit('Warm LED / edge lights',549,False)
media=Kit('Colour LED / backlit displays',336,False)
brand=Kit('Opal / exterior letters',0,False)
moving={}
for side in ('West leaf','East leaf'):
    moving[side]=[Kit(side+' / extrusions',271,False),Kit(side+' / clear glass',271,False)]
door={}
def volume(low,high,ring):
    barriers.append([round(low,3),round(high,3),[[round(x,3),round(z,3)] for x,y,z in ring]])
def solid(p,x,z,w,d,low,high):
    volume(low,high,[p(x+hx*w/2,0,z+hz*d/2) for hx,hz in ((-1,-1),(1,-1),(1,1),(-1,1))])
def fence(a,b,bottom,top,r=.071):
    x,y,z=a;u,H,v=b
    n=hypot(u-x,v-z)
    if n<.001:return
    dx=r*(v-z)/n;dz=-r*(u-x)/n
    volume(bottom,top,[(x-dx,y,z-dz),(x+dx,y,z+dz),(u+dx,H,v+dz),(u-dx,H,v-dz)])
def disk(kit,c,x,y,z,r,n,p=identity):
    kit.polygon(c,*[p(x+r*cos(k*tau/n),y,z-r*sin(k*tau/n)) for k in range(n)])
def ring(kit,c,x,y,z,r,w,h,n=64):
    for d in (-1,1):
        kit.patch(c,n,1,lambda u,v:(x+(r+d*w*.5)*cos(tau*u),y+h*(v-.5),z+(r+d*w*.5)*sin(tau*u)))
        kit.patch(c,n,1,lambda u,v:(x+(r+w*(v-.5))*cos(tau*u),y+d*h*.5,z+(r+w*(v-.5))*sin(tau*u)))
def bridge(path,kind):
    # The published pier polygons taper at the shore. Interpolate both
    # curbs along a shared chainage to retain a clear level walking route.
    def bezier(q):
        return spline(path,q)
    def stepper(t,x,y):
        a=bezier(max(0,t-.0002));b=bezier(min(1,t+.0002))
        X,Z,W=bezier(t)
        dx=b[0]-a[0];dz=b[1]-a[1];d=hypot(dx,dz)
        return (X+dz*x*W/d,height+y-.035*clamp(4*t-2.6),Z-dx*x*W/d)
    n=38 if north else 47
    deck=beige if north else ash
    base.patch(deck,n,1,lambda u,v:stepper(u,v*2-1,0),False)
    base.patch(keel,n,1,lambda u,v:stepper(u,1-v*2,-.631),False)
    prev=stepper(0,0,0);run=0
    for j in range(n):
        a=j/n;b=(j+1)/n
        point=stepper(b,0,0)
        volume(height-.626,height,[stepper(a,-1,0),stepper(a,1,0),stepper(b,1,0),stepper(b,-1,0)])
        run+=hypot(prev[0]-point[0],prev[2]-point[2]);prev=point
        if j%2==1:
            trim.rod(grout,stepper(a,-.972,.006),stepper(a,.972,.006),.014)
        if j in (n//3,2*n//3):
            base.rod(keel,stepper(a,0,-6.89),stepper(a,0,-.581),.485,.498,10)
            base.rod(nickel,stepper(a,0,-.982),stepper(a,0,-.534),.541,.872,10)
    for side in (-1,1):
        base.patch(black,n,1,lambda u,v:stepper(u,side,-.631*v))
        trim.patch(nickel,n,1,lambda u,v:stepper(u,side*1.004,.053-.184*v))
        trim.patch(keel,n,1,lambda u,v:stepper(u,side*(1-.075*v),.017))
        last=1 if not north else .933 if side<0 else .89
        if not north:last=.827 if side>0 else .832
        railCap=wood if north else silver
        for y,c,r in [(1.146,railCap,.059),(.197,nickel,.048)]:
            trim.rail(c,n,r,lambda t:stepper(t*last,.963*side,y),6)
        if north:
            for row in range(5):close.rail(silver,n,.017,lambda t:stepper(t*last,.963*side,.336+row*.153))
        else:
            clear.patch(lite,n,1,lambda u,v:stepper(u*last,.963*side,.138+v*.939))
        count=max(9,round(run*last/1.38))
        for j in range(count+1):
            t=j*last/count
            trim.rod(silver,stepper(t,.963*side,.015),stepper(t,.963*side,1.155),.044,.047,5)
            close.rod(keel,stepper(t,.963*side,.039),stepper(t,.963*side,.184),.078,.079,6)
            if j:
                fence(stepper((j-1)*last/count,.963*side,0),stepper(t,.963*side,0),height-.071,height+1.179)
            if j%3==0:
                luminous.rod(led,stepper(t,.938*side,.687),stepper(t,.938*side,.832),.061,.058,6)
        luminous.rail(led,n,.031,lambda u:stepper(u,side*1.015,-.387),4)
    return stepper
def portal(x,z,yaw,w,h=3.094):
    # u along the door and v towards the exterior landing
    p=pivot(x,height,z,yaw)
    door.update({'x':x,'z':z,'yaw':yaw,'width':w})
    for s,side in zip((-1,1),('West leaf','East leaf')):
        shell.box(nickel,w*.5*s,h*.5,0,.111,h+.113,.201,p)
        seal.box(black,w*.5*s,h*.5,.113,.062,h,.033,p)
        alu,g=moving[side]
        for offset in [.035,w*.5-.039]:
            alu.box(silver,s*offset,h*.5,0,.057,h,.084,p)
        for Y in [.067,h-.151]:alu.box(nickel,s*w*.25,Y,0,w*.5,.136,.073,p)
        alu.box(silver,s*.108,1.226,.073,.041,.813,.049,p)
        alu.box(silver,s*.108,1.226,-.073,.041,.813,.049,p)
        g.sheet(lite,min(.046*s,(w*.5-.046)*s),max(.046*s,(w*.5-.046)*s),.113,h-.187,0,p)
    trim.box(seam,0,h+.148,0,w+.227,.29,.287,p)
    trim.box(nickel,0,h+.241,.039,w+.256,.247,.347,p)
    close.box(keel,0,.029,0,w,.057,.383,p)
    luminous.box(led,0,h+.101,.217,w*.93,.033,.041,p)
    volume(height+h,height+h+.431,[p(-w*.5,0,-.09),p(w*.5,0,-.09),p(w*.5,0,.09),p(-w*.5,0,.09)])
    return p
def tape(kit,c,p,a,b,d):
    kit.rod(c,p(*a),p(*b),d*.5,d*.5,5,True)
def emboss(kit,c,word,width,h,p,spacing=1.141):
    # Geometry, not a label texture. The sign can be seen from the side.
    font=bpy.data.curves.new('_lettering','FONT')
    font.body=word;font.align_x='CENTER';font.align_y='CENTER';font.space_character=spacing
    font.extrude=.021;font.resolution_u=4
    obj=bpy.data.objects.new('_title',font)
    scene.collection.objects.link(obj)
    deps=bpy.context.evaluated_depsgraph_get()
    shape=obj.evaluated_get(deps).to_mesh();shape.calc_loop_triangles()
    vertices=[v.co[:] for v in shape.vertices]
    X,Y,D=zip(*vertices)
    for tri in shape.loop_triangles:
        pts=[]
        for i in tri.vertices:
            x,y,d=vertices[i]
            pts.append(p(width*((x-min(X))/(max(X)-min(X))-.5),h*((y-min(Y))/(max(Y)-min(Y))-.5),d))
        kit.polygon(c,*pts)
    obj.evaluated_get(deps).to_mesh_clear();bpy.data.objects.remove(obj,do_unlink=True)
    bpy.data.curves.remove(font)

def appleSign(p,w):
    # Sculpt an opal silhouette and a second raised leaf in local metres.
    fruit=[(-.04,.296),(-.247,.357),(-.413,.276),(-.492,.122),(-.485,-.117),(-.379,-.367),(-.228,-.505),
           (-.011,-.464),(.209,-.497),(.344,-.38),(.457,-.203),(.353,-.108),(.323,.018),(.368,.119),
           (.452,.186),(.304,.32),(.119,.361)]
    leaf=[(-.018,.396),(.031,.524),(.142,.605),(.249,.641),(.211,.534),(.122,.44),(.039,.394)]
    for ring in (fruit,leaf):
        path=ring[-1:]+ring+[ring[0],ring[1]]
        n=len(ring)*4
        points=[spline(path,(1+len(ring)*j/n)/(len(path)-1)) for j in range(n)]
        outline=[Vector((x*w,y*w,0)) for x,y in points]
        for tri in tessellate_polygon([outline]):
            v=[outline[i] if isinstance(i,int) else i for i in tri]
            for d in [-.034,.035]:brand.polygon(sign,*[p(a.x,a.y,d) for a in v])
        for i,v in enumerate(outline):
            q=outline[i-1]
            brand.polygon(sign,p(q.x,q.y,-.034),p(v.x,v.y,-.034),p(v.x,v.y,.035),p(q.x,q.y,.035))
A=2.261
def presentation(p):
    # Parametric folded ribbons on the forum display, shared with the
    # Cycles model. Switch from the lit front to a brushed rear panel
    # as one walks around the display.
    colours=[[0x173463,0x486AAB,0x7393CA],[0xA32452,0xED5960,0xFFC864],
             [0x99336B,0xE7767D,0xFFCE85],[0x24498C,0x31A1BE,0x8EDADB],
             [0x132654,0x3496B2,0x6DC8CE]]
    def tint(ramp,t):
        a,b=ramp[0:2] if t<.5 else ramp[1:3]
        f=2*t if t<.5 else 2*t-1
        return sum(round(mix((a>>i)&255,(b>>i)&255,f))<<i for i in (0,8,16))
    def curve(i,t):
        if i==0:return .289
        if i==1:return .735+2.088*t+.514*sin(6.63*t-1.171)+.206*cos(4.71*t)
        if i==2:return .866+1.863*t+1.617*sin(3.83*t-.055)
        if i==3:return 1.734+2.081*t+1.626*sin(4.135*t+.112)
        if i==4:return 2.502+1.872*t+1.611*sin(4.24*t+.271)
        return 5.196
    for i,ramp in enumerate(colours):
        palette=[]
        for j in range(14):
            c=tint(ramp,j/13)
            mat=surface('Forum ribbon '+str(i)+' • '+str(j),c,0,.6,.025)
            palette.append(mat)
            shader=materials[mat].node_tree.nodes['Principled BSDF']
            shader.inputs['Emission Color'].default_value=(*color(c),1)
            shader.inputs['Emission Strength'].default_value=.748
        def film(u,v):
            a=curve(i,u)
            b=curve(i+1,u)
            return p((u-.5)*9.74,mix(a,b,v),-9.415+i*.018)
        media.patch(lambda u,v:palette[round(13*clamp(v*.794+.216*u))],41,13,film)
def device(p,x,z,side,notebook,tint):
    # Fold each display around the bottom hinge. The keyboard and camera
    # lens are offset from its face, avoiding coincident surfaces at 7.8 mm.
    s=side
    if notebook:
        goods.box(nickel,x,.974,z,.35,.021,.243,p)
        goods.box(black,x,.989,z-.026*s,.305,.014,.151,p)
        goods.box(silver,x,.991,z+.081*s,.131,.012,.06,p)
        for k in range(5):
            goods.box(steel,x,.999,z+(k-3)*.026*s,.295,.009,.014,p)
        def tilted(u,h,w):return p(x+u,.99+h*.973+s*w*.23,z-s*.104+w*.973-s*h*.23)
        goods.box(nickel,0,.113,0,.351,.247,.021,tilted)
        goods.box(black,0,.112,s*.012,.342,.236,.012,tilted)
        media.box(tint,0,.114,s*.021,.328,.214,.011,tilted)
        media.patch(indigo,9,1,lambda u,v:tilted(.327*(u-.5),.007+v*(.111+.071*sin(5.67*u+.8)),s*.029))
        media.patch(blue,9,1,lambda u,v:tilted(.327*(u-.5),.007+v*(.069+.041*sin(5.08*u+.371)),s*.034))
        return
    goods.box(ash,x,.977,z,.101,.028,.134,p)
    goods.rod(silver,p(x,.973,z-s*.049),p(x,1.121,z-s*.033),.011,.009,5)
    def face(u,h,v):return p(x+u,1.076+h*.91+s*v*.417,z+v*.91-s*h*.417)
    goods.box(nickel,0,0,0,.087,.165,.017,face)
    goods.box(black,0,0,.012*s,.087,.165,.013,face)
    media.box(tint,0,0,.021*s,.076,.154,.01,face)
    media.patch(indigo,5,1,lambda u,v:face((u-.5)*.076,-.077+v*(.079+.024*sin(4.4*u)),.031*s))
    goods.box(black,0,.065,.031*s,.034,.009,.01,face)
    goods.rail(nickel,6,.005,lambda t:p(x+.037*sin(t*pi),.977+.019*sin(t*pi),z-s*(.067+.084*t)))
def apple():
    R=15.074;cy=4.014
    p=pivot(0,height,0,A-pi*.5)
    walkway=bridge([(12.66,37.134,2.98),(8.57,34.327,2.895),(1.63,29.372,2.818),
        (-5.735,24.159,2.819),(-9.936,20.563,2.893),(-11.618,17.725,2.891),
        (-11.537,14.939,2.929),(-10.419,12.918,3.046),(-9.344,11.581,3.172)],0)
    # The over-water substructure is a deep dark rim. The sphere rises
    # just below its equator to the zenith oculus seventeen metres above.
    base.rod(keel,(0,-14.76,0),(0,.318,0),15.731,15.814,64,True)
    base.rod(panel,(0,.311,0),(0,height-.129,0),15.816,16.378,72,True)
    base.rod(nickel,(0,height-.135,0),(0,height-.016,0),16.431,16.428,72,True)
    disk(base,ash,0,height,0,16.424,80)
    volume(-14.668,height,[(16.42*cos(tau*i/52),0,16.42*sin(tau*i/52)) for i in range(52)])
    for y,r in [(.566,15.932),(1.882,16.398)]:
        ring(luminous,led,0,y,0,r,.062,.046,76)
    for k in range(60):
        a=tau*k/60
        trim.rod(keel,(15.811*cos(a),.317,15.811*sin(a)),(16.396*cos(a),1.976,16.396*sin(a)),.038)
    a0=asin((height-cy)/R)
    zenith=acos(1.674/R)
    latitude=[mix(a0,zenith,k/11) for k in range(12)]
    def polar(a,t,r=R):return r*cos(t)*cos(a),cy+r*sin(t),r*cos(t)*sin(a)
    def ruled(a,j,v,d=0):return blend(polar(a,latitude[j],R+d),polar(a,latitude[j+1],R+d),v)
    # Each shell panel is conical, as manufactured. Two side panels at
    # the doorway, a third overhead pane and an oculus complete the shell.
    portalWidth=.1295
    head=3.327
    glassCount=0
    for j in range(11):
        for i in range(10):
            lo=A+tau*(i-.5)/10;hi=lo+tau*.1
            parts=[(lo,hi,0)]
            if i==0 and j<2:parts=[(lo,A-portalWidth,0),(A+portalWidth,hi,0)]
            if i==0 and j==1:
                low=polar(A,latitude[j])[1]
                top=polar(A,latitude[j+1])[1]
                parts.append((A-portalWidth,A+portalWidth,(height+head-low)/(top-low)))
            for a,b,v0 in parts:
                glassCount+=1
                skin.patch(glass,8,1,lambda u,v:ruled(mix(a,b,u),j,mix(v0,1,v)))
            seal.rail(black,1,.044,lambda v:ruled(lo,j,v,.031),4)
            shell.rail(nickel,1,.069,lambda v:ruled(lo,j,v,-.013),6)
            seal.rail(silver,1,.019,lambda v:ruled(lo-.0033,j,v,-.048),4)
            if j>1 or i!=0:
                details.rod(keel,ruled(lo,j,.029,-.044),ruled(lo,j,.029,-.19),.069,.063,6,True)
        # Curved acoustic baffles are hung inside the steel hoops. Their
        # angle varies with azimuth to tune the solar aperture.
        t=latitude[j+1];y=cy+R*sin(t);r=R*cos(t)
        sweep=tau if j!=0 else tau-2*portalWidth
        first=A if j!=0 else A+portalWidth
        def polarRow(u,dr,dy):
            a=first+sweep*u
            return (r+dr)*cos(a),y+dy,(r+dr)*sin(a)
        shell.rail(nickel,80,.063,lambda u:polarRow(u,0,0),5)
        seal.rail(black,80,.036,lambda u:polarRow(u,.044,-.044),4)
        if j==0:continue
        def baffle(u,v,d=0):
            a=first+u*tau
            # Project the edge from the eye line in the Forum. The angle
            # subtended by a panel, not its width, controls solar coverage.
            exposure=.678+.221*sin(a+.223*j)+.103*j/10
            reach=.664+.362*sin(a*2+.089*j)+.211*j/10
            if j==10:exposure=.166;reach=.467
            angle=t+.1445*exposure*v
            radius=R-.077-.141*v*(1-v)-reach*v
            return polarRow(u,radius*cos(angle)-r,radius*sin(angle)-R*sin(t)-d)
        sails.patch(lining,70,2,lambda u,v:baffle(u,v))
        sails.patch(felt,70,2,lambda u,v:baffle(u,v,.069))
        sails.patch(lining,70,1,lambda u,v:baffle(u,1,.069*v))
        luminous.rail(led,70,.035,lambda u:baffle(u,.988,.064),4)
        for k in range(10):
            a=(k+.5)/10
            seal.rod(steel,baffle(a,.059,-.046),baffle(a,.866,-.074),.024)
    skin.patch(lite,40,2,lambda u,v:(1.684*v*cos(u*tau),cy+R-.096*v*v,1.684*v*sin(u*tau)))
    assert glassCount+1==114
    print('Conical glass and oculus',glassCount+1)
    ring(shell,silver,0,cy+R-.121,0,1.666,.19,.191)
    # Continuous wall collision except at the glazed entrance. The
    # exterior bridge and the store floor meet at the same elevation.
    for j in range(54):
        a=A+portalWidth+(tau-portalWidth*2)*j/54
        b=A+portalWidth+(tau-portalWidth*2)*(j+1)/54
        fence(polar(a,a0),polar(b,a0),height,cy+R-2.091,.079)
    p0=p(0,0,14.886)
    gate=portal(p0[0],p0[2],A-pi/2,3.796,3.115)
    for q in (-1,1):
        shell.box(silver,q*1.914,1.63,0,.111,3.301,.526,gate)
        shell.box(keel,q*1.844,1.638,.121,.037,3.367,.232,gate)
    # Identification above the approach and on the far side of the dome.
    for a,j in [(A,1),(A+pi,0)]:
        p0=pivot(0,0,0,a-pi*.5)
        mid=6.939 if j else 6.14
        r=sqrt(R*R-(mid-cy)**2)
        appleSign(lambda u,v,d:p0(u,mid+v,r+.19+d-.175*v),1.185 if j else 1.407)
    # Stone floor joints, perimeter ventilation grille and uplights.
    ring(close,grout,0,height+.01,0,14.391,.241,.021,72)
    for j in range(-9,10):
        x=j*1.524;d=sqrt(14.672**2-x*x)
        close.rod(grout,p(x,.009,-d),p(x,.009,d),.009)
        close.rod(grout,p(-d,.009,x),p(d,.009,x),.009)
    for j in range(24):
        a=tau*j/24
        disk(luminous,led,13.963*cos(a),height+.029,13.963*sin(a),.123,9)
    # The east-facing forum wall and end grain stools frame an open
    # aisle. The first sightline from the door goes through to the Forum.
    structure.box(nickel,0,2.687,-9.87,10.113,5.377,.614,p)
    structure.box(black,0,2.72,-9.535,9.905,5.037,.093,p)
    structure.box(screen,0,2.748,-9.475,9.743,4.951,.067,p)
    presentation(p)
    solid(p,0,-9.87,10.155,.713,height,height+5.381)
    for j in [-7.672,-6.665,-5.658]:
        for i in [-3,-2,-1,1,2,3]:
            x=i*.92+(.18 if j<-7 else 0)
            fixtures.box(veneer,x,.241,j,.517,.466,.527,p)
            goods.box(oak,x,.251,j,.521,.097,.533,p)
            solid(p,x,j,.531,.526,height,height+.474)
    for x,z in [(-6.477,-2.727),(6.477,-2.727),(-3.99,.847),(3.99,.847),
                (-4.653,4.67),(4.653,4.67),(-3.813,8.493),(3.813,8.493)]:
        table=oak
        fixtures.box(table,x,.879,z,4.172,.112,1.23,p)
        fixtures.box(veneer,x,.939,z,4.151,.042,1.216,p)
        for q in [-1,1]:
            fixtures.box(table,x+q*1.915,.409,z,.173,.823,1.193,p)
            goods.box(seam,x+q*1.915,.029,z,.151,.053,1.137,p)
        solid(p,x,z,4.151,1.229,height,height+.959)
        for k in range(5):
            u=x+(k-2)*.777
            colour=[blue,lemon,coral,indigo][int(abs(x*3)+k)%4]
            for side in [-1,1]:
                v=z+side*.34
                device(p,u,v,side,z<1,colour)
    for k in [-4,-3,-2,-1,1,2,3,4]:
        a=A+.587*k
        x,z=11.978*cos(a),11.978*sin(a)
        fixtures.rod(pot,(x,height,z),(x,height+.482,z),.552,.961,20,True)
        fixtures.rod(veneer,(x,height+.386,z),(x,height+.519,z),1.155,1.122,24,True)
        disk(fixtures,earth,x,height+.535,z,.701,19)
        volume(height,height+.531,[(x+1.147*cos(i*tau/12),0,z+1.147*sin(i*tau/12)) for i in range(12)])
        for i in range(3):
            theta=tau*i/3
            disk(luminous,led,x+.442*cos(theta),height+.542,z+.448*sin(theta),.076,6)
        palms.append([x,height+.477,z,1,.189+noise(k)*.023,.302+.043*noise(k+2)])
    shots.extend([('dome',(-32,5.3,41),(-1,8.4,.7),36),('appleWalk',(5.59,3.761,32.388),(-7.16,7.541,12.814),57),
         ('forum',p(.43,1.63,12.437),p(0,3.016,-4.879),69),('oculusGlass',p(0,1.64,4.261),p(-1.61,16.77,-.5),87),
         ('studio',p(1.943,1.56,10.138),p(3.771,1.126,7.674),62),
         ('appleGate',p(1.17,1.631,19.551),p(.23,3.114,10),65),('appleBay',(-65,11.3,-42),(.1,8,.3),27)])


def maison():
    # Two inclined roof planes run in opposite directions either side
    # of a diagonal clerestory. Derive each corner by intersecting the
    # adjacent 20-degree wall planes and its own sloping roof plane.
    wall=list(info['wall']);wall.pop(3)
    count=len(wall)
    offsets=[1,1,0,-.292,1,1,-1,0,.461,1]
    def plane(i):
        x,z=wall[i%count];u,v=wall[(i+1)%count]
        d=hypot(x-u,z-v)
        return (z-v)/d,(u-x)/d,tan(radians(20))*offsets[i%count]
    up=[]
    for i,(x,z) in enumerate(wall):
        a,b,c=plane(i-1);d,e,g=plane(i)
        m=a*e-d*b
        up.append(((c*e-g*b)/m,(a*g-d*c)/m))
    def corner(i,high=0,west=None):
        k=i%count
        x,z=wall[k]
        if not high:return (x,height,z)
        if west is None:west=k in (0,1,2,7,8,9)
        m,t=(18.63,-.208) if west else (18.92,.175)
        dx,dz=up[k]
        h=(m+t*z-height)/(1-t*dz)
        return x+dx*h,height+h,z+dz*h
    base.shaft(keel,wall,-13.58,height-.229)
    base.shaft(ash,wall,height-.239,height+.019,wood)
    volume(-13.58,height+.017,[corner(k) for k in range(count)])
    path=[(31.562,36.229,2.196),(26.231,32.57,1.984),(21.477,28.73,1.926),
          (17.562,26.133,1.903),(12.389,25.812,1.863),(7.16,25.795,1.803),(3.573,25.398,1.739)]
    bridge(path,1)
    for i in range(count):
        west=i in (0,1,7,8,9)
        lo,hi=corner(i),corner(i+1)
        A,B=corner(i,1,west),corner(i+1,1,west)
        nx,nz,_=plane(i)
        length=hypot(lo[0]-hi[0],lo[2]-hi[2])
        def face(u,v,l=0):
            x,y,z=blend(blend(lo,A,v),blend(hi,B,v),u)
            return (x+l*nx,y,z+l*nz)
        # Dark waterline cladding and recessed stainless steel skirt.
        for a,b,c in [(-3.21,.561,panel),(.561,.749,nickel),(.749,1.902,keel),(1.902,2.09,black)]:
            def F(u,y):
                x,Y,z=face(u,0,.13+.142*y)
                return x,y,z
            base.polygon(c,F(0,a),F(1,a),F(1,b),F(0,b))
        luminous.rod(led,F(0,1.856),F(1,1.856),.044)
        # Main glass panels stop either side of the entrance at the
        # southeast tip. The clerestory itself is treated separately.
        n=max(2,round((length+(Vector(A)-Vector(B)).length)*.5/1.724))
        gate=i==4
        start=.151 if gate else 0
        if gate:
            skin.patch(glass,3,1,lambda u,v:face(u*start,.219+v*.781))
            shell.rod(nickel,face(0,.219),face(start,.219),.187,.181,6)
        skin.patch(glass,n,1,lambda u,v:face(mix(start,1,u),v))
        shell.rod(nickel,A,B,.19,.19,6)
        shell.rod(nickel,lo,A,.206,.206,6)
        shell.rod(seam,face(0,1,-.221),face(1,1,-.221),.164,.166,6)
        seal.rod(silver,face(0,.988,.134),face(1,.988,.134),.052)
        if gate:
            fence(face(start,0),hi,height,height+4.68,.172)
        else:
            fence(lo,hi,height,height+5,.171)
        fence(face(0,.37),face(1,.37),height+4.961,min(A[1],B[1]),.165)
        for j in range(n):
            u=j/n
            v=.219 if gate and u<start else 0
            seal.rod(black,face(u,v,.041),face(u,1,.041),.041,.041,4)
            if j%3==0 and j:
                shell.rod(nickel,face(u,v,-.165),face(u,1,-.165),.135,.132,5)
            else:
                seal.rod(silver,face(u,v,-.061),face(u,1,-.061),.069,.066,4)
            if j%2==0:
                for m in [1,3,5]:
                    t=m/6
                    if t<v:continue
                    details.rod(silver,face(u,t,.048),face(u,t,-.481),.036)
                    details.rod(steel,face(u,t,.041),face(u,t,.118),.073,.062,6,True)
            trim.rod(black,F(u,.627),F(u,1.881),.026)
        for j in range(1,10):
            v=j/10
            seal.rod(seam,face(start if gate and v<.219 else 0,v,.031),face(1,v,.031),.027)
        # Sailcloth panels are inset, leaving the glass skin and its
        # tie-down rods visible obliquely. They change pitch toward the roof.
        bands=max(12,round((A[1]+B[1]-height*2)*.5/.867))
        for j in range(bands):
            v=j/bands
            t=(j+.624)/bands
            first=start if gate and v<.219 else 0
            inset=.484
            sails.polygon(slat,face(first,v,-inset),face(1,v,-inset),
                          face(1,t,-inset-.196),face(first,t,-inset-.196))
            if j%4==1:
                seal.rod(silver,face(first,t,-.679),face(1,t,-.679),.034)
            if j in (5,8,12,16,20):
                luminous.rod(led,face(first,t,-.699),face(1,t,-.699),.033)
        if i in (4,9):
            w=14.269 if i==9 else 16.977
            L=(Vector(face(1,.82))-Vector(face(0,.82))).length
            H=(Vector(face(.5,1))-Vector(face(.5,0))).length
            def title(x,y,d):return face(.512+x/L,.826+y/H,.328+d)
            emboss(brand,sign,'LOUIS VUITTON',w,1.131,title,1.096)
        elif i in (0,6):
            L=(Vector(face(1,.62))-Vector(face(0,.62))).length
            H=(Vector(face(.5,1))-Vector(face(.5,0))).length
            def logo(x,y,d):return face(.516+x/L,.596+y/H,.324+d)
            emboss(brand,sign,'LV',4.414,3.729,logo,.789)
    # Vertical seam and independently inclined faceted glazing.
    wTop=[corner(i,1,True) for i in (9,0,1,2,7,8)]
    eTop=[corner(i,1,False) for i in (7,2,3,4,5,6)]
    for k in (2,7):
        a,b=corner(k,1,False),corner(k,1,True)
        shell.rod(silver,a,b,.168,.168,6)
    cut=(18.63-18.92)/(.175+.208)
    a,b,c,d=wTop[3],eTop[1],wTop[4],eTop[0]
    m=blend(a,c,(cut-a[2])/(c[2]-a[2]))
    skin.polygon(glass,a,b,m);skin.polygon(glass,c,d,m)
    for corners in (wTop,eTop):
        # Triangular roof patches share a common interior hub. The
        # exterior frit projects over a lighter inner fabric ceiling.
        O=tuple(sum(x[k] for x in corners)/len(corners) for k in range(3))
        for a,b in zip(corners,corners[1:]+corners[:1]):
            skin.polygon(glass,a,b,O)
            def below(p):return p[0],p[1]-.442,p[2]
            sails.polygon(slat,below(a),below(b),below(O))
            shell.rod(nickel,a,O,.107,.106,5)
            n=max(3,round((Vector(a)-Vector(b)).length/2.32))
            for j in range(1,n):
                t=j/n
                P=blend(a,b,t)
                seal.rod(seam,O,P,.044)
                seal.rod(keel,blend(a,O,t),blend(b,O,t),.039)
        for a,b in zip(corners,corners[1:]+corners[:1]):
            luminous.rod(led,(a[0],a[1]-.611,a[2]),(b[0],b[1]-.611,b[2]),.08)
    x,z=wall[4]
    dx=wall[5][0]-x;dz=wall[5][1]-z
    angle=atan2(dz,dx)
    entrance=portal(x+.056*dx,z+.056*dz,angle,3.823,3.494)
    for q in [-1,1]:
        seal.box(brass,q*2.119,1.881,.11,.237,3.761,.931,entrance)
    structure.box(cocoa,0,3.835,-.013,5.817,.471,1.154,entrance)
    luminous.box(led,0,3.681,.631,4.796,.091,.047,entrance)
    solid(entrance,2.447,0,.637,.505,height,height+3.709)
    # The marine entrance forecourt is cut in teak from the southern tip.
    for j in range(9):
        z=14.55+1.445*j
        close.rod(teak,(-3.287,height+.026,z),(2.94,height+.026,z),.014)
    def ceiling(x,z):
        a,b=wTop[3:5]
        west=x<mix(a[0],b[0],(z-a[2])/(b[2]-a[2]))
        return (18.63-.208*z if west else 18.92+.175*z)-.421
    upstairs(ceiling)
    shots.extend([('maison',(-72,7.7,-41),(-1,11.42,-5.39),34),('northShore',(54,6,44),(6,11.28,1),42),
        ('timberWalk',(24.44,3.793,31.24),(2.22,5.17,21.09),62),('crystalEntry',(1.812,3.755,21.842),(1.16,6.718,-1.326),72),
        ('stateroom',(1.68,10.037,-1.648),(5.914,10.56,-3.431),69),
        ('leather',(5.728,9.771,-1.231),(6.36,9.56,-2.718),59),
        ('mezzanine',(-8.271,9.894,-5.946),(3.42,10.28,2.199),69),('fromPark',(-92.8,5.24,12.76),(-2,10.358,1.68),31)])

def mast(p,ceiling,w,low,twist=1):
    # Suspended teak spars, cream fabric ceiling elements and stainless
    # rigging over the accessories deck. Keep the walking route clear.
    f=p
    end=w*.5
    for i in [-1,1]:
        for k in [-1,1]:
            X,Y,Z=f(i*(end-.139),0,k*.211)
            top=ceiling(X,Z)
            fixtures.rod(silver,f(i*(end-.127),low,k*.103),(X,top,Z),.017)
            fixtures.rod(nickel,(X,top-.11,Z),(X,top,Z),.058,.065,5)
        fixtures.rod(cocoa,f(i*(end-.42),low-.037,0),f(i*end,low-.037,0),.123,.109,9)
        fixtures.rod(brass,f(i*(end-.213),low-.037,0),f(i*(end-.098),low-.037,0),.139,.126,9)
    fixtures.rod(wood,f(-end+.319,low-.037,0),f(end-.319,low-.037,0),.103,.119,10,True)
    for j in (0,1):
        s=1 if j==0 else -1
        a=low+.192+j*.986
        def membrane(t,v):
            h=t-.5
            return f(w*h*(1-.184*v),a+.87*v+.216*twist*h*s*v,-.176*sin(pi*t)*sin(.28+2.3*v))
        fixtures.patch(cream,14,4,membrane)
        fixtures.rail(silver,10,.021,lambda t:membrane(t,1),5)
    if w>5:
        for i in [-1,1]:
            for k in [-1,1]:fixtures.rod(silver,f(i*(end-.137),low,k*.111),f(i*(end-.127),2.691,k*.141),.015)
        fixtures.box(oak,0,2.679,0,w,.111,.361,f)
        fixtures.box(brass,0,2.736,0,w,.019,.344,f)
        luminous.box(led,0,2.608,0,w*.933,.036,.23,f)

def promenadeDeck(outline,level):
    # Parallel ivory and smoked oak planks follow the port and starboard
    # returns of the upper deck. All clipped against the actual edge.
    for k in range(-19,15):
        z=k*.523+.171
        hits=[]
        for j,(x0,z0) in enumerate(outline):
            x1,z1=outline[j-1]
            if min(z0,z1)<z<=max(z0,z1):hits.append(mix(x0,x1,(z-z0)/(z1-z0)))
        hits.sort()
        for a,b in zip(hits[::2],hits[1::2]):
            if b-a<.2:continue
            close.rod(stripe,(a,level+.008,z),(b,level+.008,z),.012)
            for side in [-1,1]:
                close.rod(veneer,(a,level+.01,z+side*.031),(b,level+.01,z+side*.031),.013)
    # Sun-warmed oak and radial inlays under the suspended central island.
    x,z=-2.969,-3.238
    disk(fixtures,ivory,x,level+.031,z,3.029,56)
    ring(close,bronze,x,level+.037,z,2.849,.086,.021)
    ring(close,teak,x,level+.035,z,2.956,.103,.021)
    for k in range(24):
        a=k*tau/24
        def spot(r,t=0):return (x+r*cos(a+t),level+.049,z+r*sin(a+t))
        close.polygon(veneer if k%2 else teak,spot(1.143),spot(2.161,-.027),spot(2.776),spot(2.161,.027))

def upstairs(ceiling):
    y0=height+.016
    y1=8.339
    outline=[(-13.17,-.44),(-9.484,7.821),(-3.241,7.821),(-3.241,2.227),
        (-.521,2.227),(-.521,.541),(3.572,.541),(3.572,3.69),(12.38,3.69),
        (16.921,-6.037),(12.094,-10.431),(-9.447,-10.431)]
    structure.shaft(cream,outline,y1-.582,y1,veneer)
    promenadeDeck(outline,y1)
    volume(y1-.598,y1,[(x,0,z) for x,z in outline])
    for k,(x,z) in enumerate(outline):
        u,v=outline[(k+1)%len(outline)]
        if k==5:continue
        a=(x,y1,z);b=(u,y1,v)
        n=max(1,round(hypot(x-u,z-v)/1.426))
        fence(a,b,y1,y1+1.13,.069)
        for t in range(n):
            p=blend(a,b,t/n);q=blend(a,b,(t+1)/n)
            P=(p[0],y1+1.169,p[2]);Q=(q[0],y1+1.169,q[2])
            seal.rod(silver,p,P,.048,.043,6)
            for r in [.237,.412,.587,.762]:
                close.rod(silver,blend(p,P,r),blend(q,Q,r),.016)
            seal.rod(teak,P,Q,.077,.077,7)
            seal.rod(brass,blend(p,P,.89),blend(q,Q,.89),.031)
        luminous.rod(led,(x,y1-.58,z),(u,y1-.58,v),.043)
    # The strong diagonal reaches the upper retail gallery in 35 risers.
    N=35;C=1.524;W=2.034
    def centre(t,k=0,y=0):
        return C+k*W,mix(y0,y1,t)+y,mix(14.582,.541,t)
    for j in range(N):
        a=j/N;b=(j+1)/N
        p,q=centre(a),centre(b)
        structure.box(wood,C,q[1]-.136,(p[2]+q[2])*.5,W*2,.272,p[2]-q[2]+.012)
        close.box(brass,C,q[1]+.007,p[2]-.037,W*2,.015,.051)
        luminous.box(led,C,q[1]-.056,p[2]+.017,W*1.951,.032,.026)
        volume(p[1]-.319,q[1],[centre(a,-1),centre(a,1),centre(b,1),centre(b,-1)])
    for q in [-1,1]:
        structure.polygon(cream,centre(0,q,-.728),centre(1,q,-.728),centre(1,q,.113),centre(0,q,.113))
        seal.rod(brass,centre(0,q,-.176),centre(1,q,-.176),.083,.086,6)
        seal.rod(teak,centre(0,q,1.159),centre(1,q,1.159),.085,.085,8)
        for wire in [.23,.39,.55,.71,.87,1.03]:
            seal.rod(silver,centre(0,q,wire),centre(1,q,wire),.017)
        for end in [0,1]:
            sign=1 if end==0 else -1
            pos=centre(end,q,1.159)
            seal.rod(teak,pos,(pos[0],pos[1],pos[2]+sign*.519),.085,.085,8,True)
        for j in range(11):
            a,b=j/11,(j+1)/11
            seal.rod(silver,centre(a,q,-.066),centre(a,q,1.173),.043,.044,5)
            fence(centre(a,q),centre(b,q),centre(a)[1]-.663,centre(b)[1]+1.176)
    structure.polygon(cream,centre(0,-1,-.681),centre(0,1,-.681),centre(1,1,-.681),centre(1,-1,-.681))
    for x,z,angle,span in [(-4.3,-2.42,.61,6.83),(-1.327,.441,1.86,4.32),(6.44,-2.792,.039,5.726),(8.232,-6.178,2.186,4.633)]:
        mast(pivot(x,y1,z,angle),ceiling,span,4.773 if x<0 else 3.722)
    for x,z in [(-8.95,5.648),(-10.793,-1.216),(-8.227,-7.832),(11.663,-7.377),(6.784,1.79),(-1.487,-6.981)]:
        structure.rod(ash,(x,y0,z),(x,y1-.572,z),.313,.293,10)
        seal.rod(brass,(x,y0+.02,z),(x,y0+.441,z),.345,.328,10)
        solid(identity,x,z,.611,.615,y0,y1-.568)
    for y in [y0,y1]:
        # Display credenzas on the inner edge of the daylit perimeter.
        q=[(-6.128,1.588,-1.568),(-2.879,-8.53,0),(6.174,-8.58,0),(12.979,-4.423,1.748)]
        if y==y0:q.extend([(-8.041,9.146,-.296),(10.179,8.211,1.149),(-4.881,-17.469,-1.691)])
        for i,(x,z,a) in enumerate(q):
            P=pivot(x,y,z,a)
            fixtures.box(cocoa if y==y0 else oak,0,1.43,0,5.083,2.866,.705,P)
            fixtures.box(cream,0,1.533,.368,4.853,2.467,.071,P)
            fixtures.box(ivory,0,1.418,-.357,4.768,2.474,.023,P)
            for j in range(-8,9):
                close.box(teak,j*.263,1.405,-.403,.032,2.516,.101,P)
            fixtures.box(wood,0,2.775,.601,5.14,.187,.534,P)
            fixtures.box(oak,0,.257,.228,5.153,.473,1.01,P)
            for k in range(4):
                X=-2.429+k*1.619
                fixtures.box(champagne,X,1.617,.527,.056,2.456,.257,P)
                fixtures.box(teak,X,1.627,.721,.064,2.455,.15,P)
            for row in range(3):
                yy=.56+.768*row
                fixtures.box(wood,0,yy,.619,4.976,.069,.49,P)
                luminous.box(led,0,yy+.653,.65,4.744,.066,.062,P)
                for k in range(3):
                    X=-1.621+k*1.621
                    handbag(P,X,yy+.052,.603,i+row*3+k*7)
            solid(P,0,.205,5.101,1.13,y,y+2.87)
        for i,(x,z) in enumerate([(-2.969,-3.238),(6.538,-2.663)]):
            P=pivot(x,y,z,.029)
            fixtures.box(cocoa,0,.073,0,3.918,.146,1.527,P)
            fixtures.box(veneer if y==y1 else teak,0,.453,0,3.951,.757,1.536,P)
            for j in range(-2,3):
                fixtures.box(brass,j*.717,.465,.766,.019,.73,.022,P)
                for q in [1,-1]:
                    fixtures.box(cocoa,j*.717,.482,q*.769,.704,.02,.026,P)
            fixtures.box(brass,0,.872,0,4.043,.069,1.572,P)
            fixtures.box(cream,0,.915,0,4.068,.092,1.593,P)
            solid(P,0,0,4.046,1.579,y,y+.964)
            for k in range(3):
                handbag(P,k*1.267-1.267,.97,.107,[4,2,5][k] if i else [0,9,7][k])
                fixtures.box(brass,k*1.267-1.267,.57,.781,.321,.041,.053,P)
    # Thin supports and downlights under the mezzanine.
    structure.cap(beige,outline,y1-.583)
    for j in range(-4,5):
        for k in range(3):
            x,z=2.52*j,-1.31-k*3.614
            luminous.rod(led,(x,y1-.633,z),(x,y1-.587,z),.103,.098,8,True)
    for k in [-1,1]:
        x=C+2.516*k;z=16.26
        if k==1:continue
        fixtures.rod(brass,(x,y0,z),(x,y0+.224,z),.598,.557,15)
        fixtures.rod(ash,(x,y0+.224,z),(x,y0+1.142,z),.562,.681,15,True)
        handbag(pivot(x,y0,z),0,1.155,0,7)
        solid(identity,x,z,1.266,1.27,y0,y0+1.142)
def handbag(p,x,y,z,k):
    c=[clay,umber,ash,cocoa,red,teak,beige,black,calf][k%9]
    w=.347+.234*noise(k+13);h=.222+.143*noise(k+21)
    deep=.079+.029*noise(k+11)
    edge=umber if c in (beige,ash,clay) else cocoa
    if k%11 in (4,6):
        # Classic hard case with a bound edge and two buckle straps.
        w*=1.184
        goods.box(c,x,y+h*.463,z,w,h*.926,.321,p)
        goods.box(c,x,y+h*.929,z,w+.017,h*.153,.337,p)
        goods.box(edge,x,y+h*.813,z,w+.021,.033,.349,p)
        for q in [-1,1]:
            goods.box(calf,x+w*.319*q,y+h*.5,z,.039,h+.025,.355,p)
            goods.box(brass,x+w*.319*q,y+h*.75,z+.184,.058,.069,.022,p)
            for t in [.064,.576]:
                goods.box(champagne,x+w*.486*q,y+h*t+.017,z+.161,.033,.069,.019,p)
        goods.rail(edge,6,.013,lambda t:p(x+.103*cos(t*pi),y+h+.083*sin(t*pi),z))
        return
    if k%11 in (5,9):
        # Books at the end of the travel aisle and a light woven hat.
        yy=y
        for j,m in enumerate((book,c,red)):
            a=w*.88-j*.027
            goods.box(m,x,yy+.031,z,a,.06,.312,p)
            goods.box(catalog,x,yy+.031,z+.014,a-.021,.037,.311,p)
            yy+=.063
        if k%11==5:
            goods.rod(beige,p(x,yy,z),p(x,yy+.024,z),.207,.213,16,True)
            goods.rod(veneer,p(x,yy+.02,z),p(x,yy+.145,z),.121,.093,12,True)
            goods.rod(cocoa,p(x,yy+.024,z),p(x,yy+.062,z),.125,.117,12)
        return
    def bend(x):return (-1 if x<0 else 1)*abs(x)**.438
    def case(u,v):
        a=u*tau
        t,s=[(0,.866),(.131,1),(.737,.931),(.965,.839),(1,.754)][round(4*v)]
        return p(x+.5*w*bend(cos(a))*s,y+h*t,z+deep*bend(sin(a))*s)
    goods.patch(c,12,4,case)
    goods.polygon(edge,*[case(i/12,1) for i in range(12)])
    def flap(t):return p(x+(t-.5)*w*.869,y+h*(.702-.139*sin(t*pi)),z+deep*.971)
    goods.patch(c,5,1,lambda u,v:blend(flap(u),p(x+(u-.5)*w*.831,y+h*.986,z+deep*.849),v))
    goods.rail(edge,5,.008,flap)
    goods.box(brass,x,y+h*.658,z+deep+.014,.073,.052,.029,p)
    goods.box(copper,x,y+h*.656,z+deep+.031,.023,.034,.015,p)
    for q in [-1,1]:
        goods.rod(brass,p(x+q*w*.243,y+h-.058,z+deep*.873),p(x+q*w*.243,y+h+.017,z+deep*.561),.017)
    goods.rail(edge,10,.013,lambda t:p(x+.254*w*cos(t*pi),y+h-.013+(.132+.044*noise(k))*sin(t*pi),z+deep*.52))
    if w>.421 and k%3!=1:
        goods.rail(fleck,7,.006,lambda t:p(x+.386*w*cos(t*pi),y+h*.793-.062*sin(t*pi),z+deep+.011))


def render():
    from render import photography,camera,planting
    planting()
    for c,opacity in [(glass,.39 if north else .36),(lite,.124),(slat,.76)]:
        shader=materials[c].node_tree.nodes['Principled BSDF']
        shader.inputs['Alpha'].default_value=opacity
    for c,glow in [(led,2.883),(sign,1.355),(blue,.78)]:
        shader=materials[c].node_tree.nodes['Principled BSDF']
        shader.inputs['Emission Color'].default_value=(*color(0xFFF2D5 if c!=blue else 0x48BADE),1)
        shader.inputs['Emission Strength'].default_value=glow
    water=surface('Context / Marina reservoir',0x4A6B74,0,.209,.312)
    surround=Kit('Context / reservoir and promenade',export=False)
    surround.box(water,0,-.477,0,3200,.954,3200)
    shore=pivot(28.76 if north else 10.371,0,34.54 if north else 35.718,-.876)
    surround.box(ash,0,-.66,15.338,156.44,5.444,29.75,shore)
    surround.finish();photography()
    cams=[(name,camera(name,a,b,f)) for name,a,b,f in shots]
    scene.camera=cams[0][1]
    bpy.ops.wm.save_as_mainfile(filepath=str(out/(info['name']+'.blend')),compress=True)
    names=next((s.split('=')[1].split(',') for s in sys.argv if s.startswith('--views=')),[p[0] for p in shots])
    for label,cam in cams:
        if label not in names:continue
        scene.camera=cam;scene.render.filepath=str(out/('cycles-'+label+'.png'))
        bpy.ops.render.render(write_still=True)
def contact():
    from ambient import bake
    if north:
        return bake([('shop',-19,-26,2.161,52,64,.086,4.8),('loft',-16,-13,8.414,36,23,.071,3.3)])
    return bake([('shop',-17,-17,2.144,34,34,.061,4.2)])
shots=[]
if north:maison()
else:apple()
export('island-'+name,shading=contact,extra={'door':door,'photos':shots,'site':info})
if '--preview' in sys.argv or '--final' in sys.argv:render()
