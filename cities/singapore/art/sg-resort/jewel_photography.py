"""Material, lettering and hydraulic details for the editable Cycles scene.

Keep the metre-space body and motion law used by the real-time water.
Cycles freezes an instant as filaments and streaks. Collections labelled
'Rain' and 'Lighting' contain only presentation details added after pack.
"""
from mathutils import Matrix
from jewel_common import *
from jewel_vortex import flight,streamRadius

def folder_named(label):
    col=bpy.data.collections.new(label)
    scene.collection.children.link(col)
    return col

def signage():
    text=folder_named('Wayfinding / installed lettering')
    white=surface('Backlit white glyph',0xfff1c9,7)
    amber=surface('Amber routing glyph',0xffd174,7)
    bronze=surface('Bronze sign face',0x674936,7)
    for c in (white,amber):
        shader=materials[c].node_tree.nodes['Principled BSDF']
        shader.inputs['Emission Color'].default_value=materials[c].diffuse_color
        shader.inputs['Emission Strength'].default_value=1.273
    # Bfont has a compact Latin subset. Keep all directions legible in
    # shared .blend files without a dependency on workstation fonts.
    clean=str.maketrans({'↑':'^','→':'>','←':'<','↓':'v','•':' - ','·':' - ','↗':'/','↖':'\\','–':'-'})
    for label,(x,y,z),a,w,h,*style in lettering:
        s=label.translate(clean)
        data=bpy.data.curves.new(s,'FONT')
        data.align_x='CENTER'
        data.align_y='CENTER'
        data.body=s
        data.size=1.134*h
        data.space_character=1.013
        data.resolution_u=3
        data.extrude=.004
        k=amber if style and style[0]=='transit' else white
        if style and style[0]=='dark':k=bronze
        data.materials.append(materials[k])
        obj=bpy.data.objects.new(label,data)
        text.objects.link(obj)
        f=min(1,w/max(.01,len(s)*data.size*.595))
        obj.matrix_world=Matrix(((-cos(a)*f,0,sin(a),x),(sin(a)*f,0,cos(a),-z),(0,1,0,y),(0,0,0,1)))

def surface_detail(c,scale,bump=.046,strength=.27):
    g=materials[c].node_tree
    water=g.nodes['Principled BSDF']
    coord=g.nodes.new('ShaderNodeTexCoord')
    vector=g.nodes.new('ShaderNodeVectorMath');vector.operation='MULTIPLY'
    vector.inputs[1].default_value=scale
    g.links.new(coord.outputs['Object'],vector.inputs[0])
    texture=g.nodes.new('ShaderNodeTexNoise')
    texture.inputs['Scale'].default_value=1.
    texture.inputs['Detail'].default_value=3.
    texture.inputs['Roughness'].default_value=.643
    texture.inputs['Distortion'].default_value=.174
    g.links.new(vector.outputs[0],texture.inputs[0])
    normal=g.nodes.new('ShaderNodeBump')
    normal.inputs['Distance'].default_value=bump
    normal.inputs['Strength'].default_value=strength
    g.links.new(texture.outputs['Fac'],normal.inputs['Height'])
    g.links.new(normal.outputs[0],water.inputs['Normal'])
    return g,water,texture.outputs['Fac']

def curtain_offset(t,a):
    froth=clamp((t-.01)/2.44)
    froth=froth*froth*(3.-2.*froth)
    bend=.196*sin(11*a-t*2.13)+.158*sin(27*a+t*4.067)+.139*sin(51*a-t*2.91+sin(13*a-t))
    return -.28*sin(t*1.42)+froth*(.255*cos(t*.718)+bend)

def curtain_mist():
    c=surface('Rain Vortex / airborne spray',0xF2E4CB)
    mat=materials[c]
    tree=mat.node_tree
    tree.nodes.remove(tree.nodes['Principled BSDF'])
    coordinates=tree.nodes.new('ShaderNodeTexCoord')
    coordinates.location=(-750,80)
    stretch=tree.nodes.new('ShaderNodeVectorMath')
    stretch.operation='MULTIPLY'
    stretch.label='Turbulence stretched along the direction of flow'
    stretch.location=(-550,80)
    stretch.inputs[1].default_value=(2.7,2.7,1.45)
    tree.links.new(coordinates.outputs['Object'],stretch.inputs[0])
    turbulence=tree.nodes.new('ShaderNodeTexNoise')
    turbulence.location=(-350,80)
    turbulence.inputs['Scale'].default_value=1.
    turbulence.inputs['Detail'].default_value=2.3
    tree.links.new(stretch.outputs[0],turbulence.inputs['Vector'])
    density=tree.nodes.new('ShaderNodeMapRange')
    density.label='Optical density of entrained droplets'
    density.location=(-140,80)
    density.interpolation_type='SMOOTHSTEP'
    for key,value in [('From Min',.29),('From Max',.72),('To Min',.016),('To Max',.3)]:
        density.inputs[key].default_value=value
    tree.links.new(turbulence.outputs['Fac'],density.inputs['Value'])
    fill=tree.nodes.new('ShaderNodeMath')
    fill.operation='MULTIPLY'
    fill.label='Multiple-scattering fill'
    fill.location=(65,-160)
    fill.inputs[1].default_value=.22
    tree.links.new(density.outputs['Result'],fill.inputs[0])
    fog=tree.nodes.new('ShaderNodeVolumePrincipled')
    fog.location=(265,80)
    fog.inputs['Color'].default_value=(.97,.939,.876,1.)
    fog.inputs['Anisotropy'].default_value=.32
    fog.inputs['Emission Color'].default_value=(1.,.901,.765,1.)
    tree.links.new(density.outputs['Result'],fog.inputs['Density'])
    tree.links.new(fill.outputs[0],fog.inputs['Emission Strength'])
    output=tree.nodes['Material Output']
    output.location=(525,80)
    tree.links.new(fog.outputs['Volume'],output.inputs['Volume'])

    # Closed, hollow volume in metre space. The gap inside the sheet and
    # the widening mist near the pool both affect the optical depth.
    sides,rows=96,35
    vertices,faces=[],[]
    for row in range(rows):
        h=mix(weir-.046,lobby+.159,(row/(rows-1))**.83)
        t=flight(h)
        thickness=.16+.122*t+.46*exp((lobby-h)*1.65)
        for side in (-1,1):
            for j in range(sides):
                a=tau*j/sides
                radius=streamRadius(h)+curtain_offset(t,a)+side*thickness
                vertices.append(to_blender((radius*cos(a),h,radius*sin(a))))
    for row in range(rows):
        inner=2*sides*row
        outer=inner+sides
        for j in range(sides):
            k=(j+1)%sides
            if row==0:faces.append((outer+k,outer+j,inner+j,inner+k))
            if row==rows-1:faces.append((outer+j,outer+k,inner+k,inner+j))
            if row==0:continue
            upper=2*sides
            faces.append((outer+j,outer+j-upper,outer+k-upper,outer+k))
            faces.append((inner+k,inner+k-upper,inner+j-upper,inner+j))
    name='Rain / airborne spray around the falling sheet'
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(vertices,[],faces)
    mesh.materials.append(mat)
    mesh.update()
    obj=bpy.data.objects.new(name,mesh)
    bpy.data.collections['Rain'].objects.link(obj)
    obj.visible_shadow=False
    obj.visible_diffuse=False

def falling_water():
    g,water,pattern=surface_detail(spray,(13.8,13.8,2.22),.016,.31)
    g.nodes['Noise Texture'].label='Broken capillary ridges'
    ramp=g.nodes.new('ShaderNodeValToRGB')
    ramp.label='Clear gaps between bright filaments'
    ramp.color_ramp.interpolation='EASE'
    ramp.color_ramp.elements[0].position=.397
    ramp.color_ramp.elements[0].color=(.042,.042,.042,1)
    ramp.color_ramp.elements[1].position=.713
    ramp.color_ramp.elements[1].color=(.539,.539,.539,1)
    g.links.new(pattern,ramp.inputs[0])
    g.links.new(ramp.outputs[0],water.inputs['Alpha'])
    water.inputs['IOR'].default_value=1.333
    water.inputs['Transmission Weight'].default_value=.16
    water.inputs['Roughness'].default_value=.264
    water.inputs['Emission Color'].default_value=(.916,.798,.628,1)
    water.inputs['Emission Strength'].default_value=.209
    water.inputs['Base Color'].default_value=(.751,.682,.539,1)
    g.nodes['Texture Coordinate'].location=(-850,160)
    g.nodes['Vector Math'].location=(-655,160)
    g.nodes['Noise Texture'].location=(-465,160)
    g.nodes['Bump'].location=(-245,160)
    ramp.location=(-245,-95)
    water.location=(75,160)
    g.nodes['Material Output'].location=(405,160)
    # Cycles sees the sky through the oculus. The real-time skylight
    # proxy would sit between the sky and the water.
    bpy.data.objects['Aperture / skylight scattering'].hide_render=True
    # Match the WebGL skin at zero effective time. Local positions use
    # Y up before conversion to Blender's Z-up system.
    for vertex in stream.ob.data.vertices:
        x,y,z=from_blender(vertex.co)
        a=atan2(z,x)
        d=curtain_offset(flight(y),a)
        vertex.co=to_blender((x+cos(a)*d,y,z+sin(a)*d))
    stream.ob.data.update()
    surface_detail(pool,(6.8,6.8,2.32),.012,.218)
    # Condensate on the interior of the acrylic catches the warm light
    # from the foyer, in narrow runnels down the cooler outer wall.
    film,skin,drops=surface_detail(acrylic,(12.912,12.912,2.64),.004,.31)
    glaze=film.nodes.new('ShaderNodeMapRange')
    for i,x in enumerate((.395,.743,.069,.412),1):glaze.inputs[i].default_value=x
    film.links.new(drops,glaze.inputs[0])
    film.links.new(glaze.outputs[0],skin.inputs['Alpha'])
    skin.inputs['Base Color'].default_value=(.739,.803,.833,1)
    skin.inputs['Roughness'].default_value=.179
    high=surface('Backlit spray droplets',0xFEEDD4,0,.331,.044)
    lowdrop=surface('Fine falling rivulets',0xDCE4E6,0,.453,.021)
    for k,a,emit in ((high,.52,1.187),(lowdrop,.189,.502)):
        s=materials[k].node_tree.nodes['Principled BSDF']
        s.inputs['Alpha'].default_value=a
        s.inputs['Emission Color'].default_value=(*color(0xFFF4DA),1)
        s.inputs['Emission Strength'].default_value=emit
    fall=Kit('Rain / swept ballistic streaks',export=False)
    maximum=flight(low+.161)
    for k in range(57320):
        v=noise(k+383)
        theta=tau*noise(k*8.367+5)
        t0=maximum*v
        t1=min(maximum,t0+.0031+noise(k+61)**2*.0156)
        shift=(.037+1.561*v*v)*(.5-noise(k+23))
        width=.0035+(.25+v)*noise(473.32*k+5)**3*.022
        def curve(u,w):
            t=mix(t0,t1,w)
            y=weir-.754*t-4.905*t*t
            a=theta+.0083*sin(t*2.812+theta*7)
            r=streamRadius(y)+(t/maximum)*(.207*sin(17*a+t*3.163)+.14*sin(53*a-t*1.413))+shift
            dx=width*(.18+.82*sin(.471+w*2.356))*(u-.5)
            return r*cos(a)-dx*sin(a),y,r*sin(a)+dx*cos(a)
        fall.patch(high if k%3==0 else lowdrop,1,3,curve)
    # Mist at the return trough is composed of outward-moving droplets
    # and fine central vapour; no opaque cylinder or backdrop panel.
    for k in range(1960):
        x=noise(k*2.237)*2-1
        a=k*2.39996323
        r=.41+3.91*noise(k+330)
        y=low+.315+(1.-r*.177)*noise(452+k**.963)**2*1.482
        l=.014+.17*noise(71+k)
        d=.0025+.012*noise(22+k)
        fall.rod(high,(r*cos(a),y,r*sin(a)),((r+l)*cos(a),y+x*l,(r+l)*sin(a)),d,d*.423,3)
    fall.finish()
    fall.ob.visible_shadow=False
    stream.ob.visible_shadow=False
    curtain_mist()

def illumination():
    col=folder_named('Lighting / indirect skylights and installed coves')
    def panel(x,y,z,w,d,power,tint=(1.,.799,.596),aim=(0,-1,0)):
        data=bpy.data.lights.new('Indirect cove','AREA')
        data.shape='RECTANGLE';data.size=w;data.size_y=d
        data.energy=power;data.color=tint
        ob=bpy.data.objects.new('Indirect cove',data)
        col.objects.link(ob)
        ob.location=to_blender((x,y,z))
        ob.rotation_euler=Vector(to_blender(aim)).to_track_quat('-Z','Y').to_euler()
    # Neutral fill under the diagrid and a luminous oculus assist indirect
    # light transport through several overlapping layers of laminated glass.
    panel(0,33.265,0,10,10,2597,(1.,.941,.816))
    for i in range(10):
        a=tau*i/10
        panel(29.611*cos(a),35.66,27.91*sin(a),21.461,17.014,1962,(.903,.961,1.))
        panel(10.118*cos(a),-1.712,10.118*sin(a),4.,2.751,137.4,(1.,.734,.509))
        panel(15.763*cos(a),-1.772,15.763*sin(a),4.37,2.78,216.4,(1.,.881,.674))
        panel(6.467*cos(a),-1.966,6.467*sin(a),2.379,1.67,96.21,(.768,.88,1.))
    panel(0,.619,0,6,6,2137,(.768,.867,1.))
    if 'jewel_crowne' in sys.modules:
        from jewel_crowne import P,offset,poolTile,silverSkin,wallnut,velour,denim,louver,reed,darkTea,galleryStone
        surface_detail(poolTile,(9.31,3.63,3.448),.041,.471)
        surface_detail(silverSkin,(3.716,3.717,2.911),.016,.357)
        for veneer in [wallnut,reed,darkTea]:
            surface_detail(veneer,(19.13,18.381,.39),.004,.329)
        for slab in galleryStone:surface_detail(slab,(4.12,2.619,2.236),.012,.184)
        for woven in [velour,denim]:surface_detail(woven,(26.4,26.4,26.4),.0011,.395)
        surface_detail(louver,(2.63,2.63,.114),.009,.186)
        q=offset(P,-4.485,53.363,pi)
        for x,z,k in [(0,6.511,561),(0,13.171,626),(-7.241,6.173,218),
                      (7.241,6.173,218),(-7.29,12.411,147),(7.29,12.411,147)]:
            panel(*q(x,7.936,z),4.73,3.183,k,(1.,.829,.614))
        for x in (-7.,0.,7.):
            panel(*q(x,7.112,-2.323),5.112,3.874,466,(1.,.876,.681))
        for z in (3.,8.1,13.1):
            panel(*q(6.589,12.507,z),4.31,4.72,231.,(1.,.862,.717))
            panel(*q(12.636,12.416,z),2.143,4.083,143.,(1.,.824,.674))
        for z in (-9.,-14.4):
            panel(*q(6.17,9.431,z),3.78,4.497,293.,(1.,.934,.751))
    if 'jewel_arcade' in sys.modules:
        from jewel_arcade import toast,crust,fishball,worktop
        surface_detail(worktop,(3.411,3.976,3.653),.0014,.171)
        for dish in (toast,crust,fishball):
            g,shader,spots=surface_detail(dish,(107.71,118.298,146.781),.0018,.647)
            grain=g.nodes.new('ShaderNodeValToRGB')
            lowTone,highTone=grain.color_ramp.elements
            lowTone.position=.286
            highTone.position=.731
            brown=(.32,.154,.041) if dish!=fishball else (.721,.611,.394)
            lowTone.color=(*brown,1.)
            highTone.color=(*color(0xEEC582 if dish!=fishball else 0xEFE6D1),1.)
            g.links.new(spots,grain.inputs[0])
            g.links.new(grain.outputs[0],shader.inputs['Base Color'])
    for y,X in [(-6.22,5.228),(-1.02,2.573)]:
        for z in (-22.146,-27.331):
            if z< -24. or y> -1.5:
                panel(X+1.91,y+3.758,z,1.011,3.615,101.4,(1.,.827,.647),(-.479,-1,0))
                panel(X-.193,y+1.689,z,.417,3.632,9.46,(1.,.865,.738))
                panel(X-1.268,y+2.977,z,1.621,3.143,54.6,(1.,.876,.735))
            panel(13.41,y+3.758,z,1.011,3.615,112.5,(1.,.827,.647),(.479,-1,0))
            panel(15.271,y+1.689,z,.417,3.632,9.46,(1.,.865,.738))
            panel(16.246,y+2.975,z,1.621,3.143,54.6,(1.,.876,.735))
        panel(9.365,y+4.039,-32.857,9.13,1.364,449.43)
        panel(X-1.381,y+3.828,-31.184,2.177,1.169,133.41,(1.,.843,.642),(0,-1,.543))
        panel(16.481,y+3.828,-31.276,2.177,1.169,133.41,(1.,.843,.642),(0,-1,.543))
        for x in (7.114,11.672):panel(x,y+4.089,-16.411,3.66,2.187,182)
    for s in [-1,1]:
        for z in (-39.166,-31.48,-23.792,-16.107):
            panel(18.312*s,9.134,z,3.814,5.283,293.67)
    for i in range(16):
        a=tau*i/16
        panel(39.187*cos(a),9.115,39.187*sin(a),13.3,6.46,1193)
    for x in (-44.,-24.,-5.,14.,34.,52.):
        for z in (-142.,-155.,-172.):
            panel(x,8.794,z,14.88,8.8,946)
    for x in (112.,133.,-128.,-143.):
        for z in (250.,274.,296.,317.,339.):
            panel(x,16.823,z,7.73,12.469,1197)
    for x in (-136.,-107.,-92.,87.,105.,122.):
        panel(x,8.376,343.721,11.331,4.2,1181)
    # Reflected skylight inside the taxi and public-shuttle canopies.
    for x in (55.4,63.1,-66.7):
        for z in (365.,384.,404.,420.,437.,452.,481.,511.,562.,612.,660.):
            panel(x,9.018,z,4.262,13.617,812,(1.,.891,.802))
    for z in (2397.,2418.,2434.,2444.,2475.,2494.,2514.,2534.,2592.,2636.):
        panel(241.677,9.316,z,3.592,11.047,548,(1.,.881,.773))
    for x in (126.,142.,161.,181.):
        panel(x,7.232,2484.314,10.071,2.014,489,(1.,.883,.786))

def terrazzo_paving(c):
    g,stone,grain=surface_detail(c,(19.,23.,17.),.001,.12)
    stone.inputs['Roughness'].default_value=.205
    stone.inputs['Specular IOR Level'].default_value=.606
    # Same 1.15 m limestone panels and thin grout as in the game. Use
    # object coordinates to ensure seams continue into the next bay.
    coord=g.nodes.new('ShaderNodeTexCoord')
    axes=g.nodes.new('ShaderNodeSeparateXYZ')
    g.links.new(coord.outputs['Object'],axes.inputs[0])
    def math(name,x,y=None):
        n=g.nodes.new('ShaderNodeMath');n.operation=name
        for j,u in enumerate((x,y)):
            if isinstance(u,(int,float)):n.inputs[j].default_value=u
            elif u is not None:g.links.new(u,n.inputs[j])
        return n.outputs[0]
    def joint(axis):
        f=math('FRACT',math('DIVIDE',axes.outputs[axis],1.15))
        return math('LESS_THAN',math('MINIMUM',f,math('SUBTRACT',1.,f)),.0028)
    border=math('MAXIMUM',joint(0),joint(1))
    variation=math('ADD',math('MULTIPLY',grain,.227),.686)
    factor=math('SUBTRACT',variation,math('MULTIPLY',border,.364))
    mul=g.nodes.new('ShaderNodeMixRGB');mul.blend_type='MULTIPLY'
    mul.inputs[0].default_value=1.
    mul.inputs[1].default_value=materials[c].diffuse_color
    g.links.new(factor,mul.inputs[2])
    g.links.new(mul.outputs[0],stone.inputs['Base Color'])
def road_context(context):
    from jewel_forecourt import tarmac,paint,yellow
    surface_detail(tarmac,(36.3,37.6,12.17),.004,.214)
    materials[tarmac].node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.851
    for q in layout.get('surroundings',[]):
        path=q['path']
        w=q['width']*.5
        for (x,z,y),(u,v,h) in zip(path[:-1],path[1:]):
            if hypot(x-u,z-v)<.036:continue
            length,P=join((x,z),(u,v))
            def pos(s,l,r=0):
                return P(s,mix(y,h,s/length)+r,l)
            def band(c,x,u,b,t,r):
                context.polygon(c,pos(x,b,r),pos(x,t,r),pos(u,t,r),pos(u,b,r))
            band(tarmac,-.106,length+.106,-w,w,0)
            for k in (-1,1):
                context.polygon(steel,pos(0,k*w),pos(length,k*w),pos(length,k*w,-2.82),pos(0,k*w,-2.82))
            for d in (-1,1):
                u=(w-.121)*d
                band(yellow,0,length,u-.054,u+.054,.009)
            lanes=max(1,round(w*2/3.47))
            for i in range(1,lanes):
                d=mix(-w,w,i/lanes)
                for j in range(max(1,round(length/6.731))):
                    start=j*6.731
                    band(paint,start,min(length,start+2.864),d-.064,d+.064,.011)
def forecourt_pavers(context):
    # The playable surface is part of the height field. Give the
    # corresponding area of the standalone scene its surveyed level too,
    # without closing the 42 m floor opening to the basement.
    c=surface('Forecourt / split granite at 4 m',0x9B968D,5,.713,.06)
    g,stone,grain=surface_detail(c,(22.5,31.6,12.76),.004,.192)
    brick=g.nodes.new('ShaderNodeTexBrick')
    coords=g.nodes.new('ShaderNodeTexCoord')
    g.links.new(coords.outputs['Object'],brick.inputs[0])
    brick.inputs['Scale'].default_value=1.
    brick.inputs['Brick Width'].default_value=.487
    brick.inputs['Row Height'].default_value=.239
    brick.inputs['Mortar Size'].default_value=.0041
    brick.inputs['Mortar Smooth'].default_value=.012
    brick.inputs['Color1'].default_value=(.333,.317,.302,1.)
    brick.inputs['Color2'].default_value=(.28,.238,.216,1.)
    brick.inputs['Mortar'].default_value=(.156,.134,.124,1.)
    g.links.new(brick.outputs['Color'],stone.inputs['Base Color'])
    context.box(c,0,2.882,111.07,199.85,2.236,137.101)
    # The secondary datum holds the covered walks at both flanks. Avoid
    # any coplanar overlap with the front granite or the hall floor.
    for sign in (-1,1):
        context.box(slate,sign*100.086,2.818,3.129,115.15,2.311,231.622)
    context.box(slate,0,2.823,-117.023,85.027,2.327,148.776)
def complete_scene():
    signage()
    falling_water()
    illumination()
    if 'jewel_apm' in sys.modules:
        from jewel_cab_lights import installCabin
        from jewel_apm import car
        matrices=[obj.matrix_world.copy() for obj in scene.objects if obj.type=='MESH' and obj.data==car.ob.data]
        sheet=next((Path(arg.split('=',1)[1]) for arg in sys.argv if arg.startswith('--display=')),
                   Path('test/output/sg-skytrain/crystalC/T2.png'))
        installCabin(folder_named('Lighting / Skytrain passenger cabins'),matrices,sheet)
    if 'jewel_park' in sys.modules:
        from jewel_optics import optics
        optics()
    context=Kit('Context / runway level outside the dome',export=False)
    road_context(context)
    forecourt_pavers(context)
    context.box(slate,0,3.106,518.,119.,1.743,677.83)
    context.patch(slate,160,1,lambda t,w:((42+.1+w*5600)*cos(t*tau),1.814,(42+.1+w*5600)*sin(t*tau)))
    context.box(slate,0,-9.4,0,224,.244,214)
    context.finish()
    scene.cycles.transparent_max_bounces=14
    for c in (terrazzo,quartz,basalt,plinth):
        terrazzo_paving(c)
    materials[basalt].node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.487
    for c in (clay,clayB,precast,cream):
        surface_detail(c,(15.1,15.7,14.5),.017,.211)
    for c in (oak,honey,rail):
        surface_detail(c,(2.13,13.14,63.5),.004,.214)

