"""Blender authoring and same-geometry export of the financial district."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from finance_common import *
import finance_river
import finance_place
import finance_spring
import finance_john
import finance_harbour
import finance_sail
import finance_gardens
import finance_guoco
import finance_quay
import finance_marina
import finance_oasia
import finance_south
if beachDistrict:
    import beach_hotel
    beach_hotel.build()
    import beach_city
    beach_city.build()
    import beach_library
    beach_library.build()
    import beach_bras
    beach_bras.build()
    import beach_books
    beach_books.build()
else:
    finance_river.build()
    finance_place.build()
    finance_spring.build()
    finance_john.build()
    finance_harbour.build()
    finance_sail.build()
    finance_gardens.build()
    finance_guoco.build()
    finance_quay.build()
    finance_marina.build()
    finance_oasia.build()
    finance_south.build()
def package():
    sources=[[k,data[k]['x'],data[k]['z']] for k in sorted(removed)]
    extra={'photos':shots,'footprints':sources,'origin':[X,Y,Z],'courses':floors()}
    if beachDistrict:extra.update(catalog=beach_library.catalog,artwork=beach_books.artwork)
    export(siteKey,extra=extra)
    manifest={'file':siteName+'.blend','origin':[X,Y,Z],'rotationY':0,
        'remove':sorted(removed),'units':'metres',
        'projection':'game(x,y,z) = origin + Blender(X,Z,-Y)',
        'volumes':'absolute [bottomY,topY,[[x,z],...]]','groups':groups}
    target=folder/(siteKey+'-register.json')
    tmp=target.with_suffix('.new')
    tmp.write_text(json.dumps(manifest,separators=(',',':'),ensure_ascii=False)+'\n')
    os.replace(tmp,target)
def signage():
    labels=bpy.data.collections.new(letterSite+' / architectural lettering')
    scene.collection.children.link(labels)
    # The built-in Blender typeface lacks CJK. Simple geometric glyphs
    # keep both landmark signs portable without an external font.
    ink=Kit(letterSite+' / cut bronze Chinese letters',0,False,False)
    names={
      '百': [[(.28,9.43),(9.79,9.43)],[(5.42,9.44),(4.68,7.256)],[(1.846,.264),(1.846,7.242),(8.227,7.242),(8.227,.264)],[(1.846,4.15),(8.227,4.15)],[(1.846,.996),(8.227,.996)]],
      '胜': [[(.216,.364),(1.05,2.779),(1.05,9.252),(3.396,9.252),(3.396,.724),(2.447,.511)],[(1.05,6.613),(3.396,6.613)],[(1.05,3.712),(3.396,3.712)],[(5.619,9.334),(5.229,7.139),(4.381,5.737)],[(5.229,7.141),(9.631,7.141)],[(4.721,4.186),(9.372,4.186)],[(4.01,.896),(9.892,.896)],[(7.149,9.793),(7.149,.896)]],
      '楼': [[(.17,7.324),(3.925,7.324)],[(2.246,.121),(2.246,9.87)],[(2.242,7.317),(1.169,4.423),(.194,3.069)],[(2.244,6.258),(3.539,4.826)],[(4.274,7.116),(9.742,7.116)],[(6.987,9.821),(6.987,4.917)],[(4.793,9.396),(5.868,7.926)],[(9.257,9.484),(8.241,7.882)],[(6.917,7.065),(5.76,5.828),(4.085,4.811)],[(7.047,7.072),(8.099,5.907),(9.911,4.938)],[(3.734,3.852),(9.943,3.852)],[(6.397,4.792),(5.248,2.342),(7.884,1.504),(9.59,.237)],[(8.772,3.858),(7.799,2.116),(6.259,1.083),(3.629,.181)]],
      '中':[[(1,7.5),(1,2.9)],[(1,7.3),(9,7.3),(9,2.9)],[(1,3.3),(9,3.3)],[(5,9.9),(5,.1)]],
      '国': [[(1,9.4),(1,.6),(9,.6),(9,9.4),(1,9.4)],[(2.2,7.6),(7.8,7.6)],[(2.5,5.),(7.7,5.)],[(2.2,2.3),(7.9,2.3)],[(5,7.6),(5,2.3)],[(6.3,4.3),(7.2,3.1)]],
      '银': [[(2.2,9.8),(.3,6.4)],[(1.5,8.15),(4.,8.15)],[(.9,6.),(3.9,6.)],[(.5,4.3),(3.8,4.3)],[(2.1,6.),(2.1,.7),(3.87,2.2)],[(4.67,.64),(4.67,9.04),(8.92,9.04),(8.92,4.73),(4.67,4.73)],[(4.67,6.8),(8.92,6.8)],[(4.67,.64),(6.81,1.7)],[(6.36,4.58),(7.6,2.08),(9.83,.69)],[(7.37,2.73),(9.3,4.14)]],
      '行': [[(3.1,9.57),(.35,7.12)],[(3.3,6.81),(.21,3.72)],[(2.1,5.53),(2.1,.1)],[(4.7,8.97),(9.01,8.97)],[(3.74,5.94),(9.87,5.94)],[(7.63,5.94),(7.63,.61),(5.93,.61)]]}
    for label,(x,y,z),a,w,h,style in lettering:
        if label in names:
            p=pivot(x,y,z,a)
            for line in names[label]:
                def pointOf(t):return p((5.-t[0])*.083*w,(t[1]-5.)*.083*h,-.039)
                colour=signRed if style=='logoRed' else onyx
                for j in range(len(line)-1):ink.rod(colour,pointOf(line[j]),pointOf(line[j+1]),h*.037,sides=6,caps=True)
            continue
        mat={'bank':signBlue,'logoRed':signRed,'dark':onyx,'transit':goldLeaf}.get(style,whiteLed)
        data=bpy.data.curves.new(label,'FONT')
        data.align_x='CENTER';data.align_y='CENTER';data.body=label
        data.size=h*1.146;data.resolution_u=4;data.extrude=.021
        data.materials.append(materials[mat])
        ob=bpy.data.objects.new(label,data);labels.objects.link(ob)
        f=min(1.,w/max(.1,len(label)*data.size*.674))
        ob.matrix_world=Matrix(((-cos(a)*f,0,sin(a),x),(sin(a)*f,0,cos(a),-z),(0,1,0,y),(0,0,0,1)))
    ink.finish()
def detail():
    scene.world.node_tree.nodes.get('Background').inputs[1].default_value=.247
    scene.view_settings.exposure=.37
    seen=set()
    for i,mat in enumerate(materials):
        key=palette[i][-1]
        if mat in seen:continue
        seen.add(mat)
        if key==36:
            shader=mat.node_tree.nodes['Principled BSDF']
            shader.inputs['Alpha'].default_value=.113
            shader.inputs['Transmission Weight'].default_value=.77
            shader.inputs['IOR'].default_value=1.109
        if key not in (35,37,38,39,44,45,46,51,52,53,54,55,56,57,58,59,61,62,63,67,70):continue
        nodes=mat.node_tree.nodes;wire=mat.node_tree.links.new
        surf=nodes['Principled BSDF']
        coords=nodes.new('ShaderNodeTexCoord')
        grain=nodes.new('ShaderNodeTexNoise')
        scale=nodes.new('ShaderNodeVectorMath');scale.operation='MULTIPLY'
        scale.inputs[1].default_value=(1.017,1.016,.183) if key!=46 else (6.,6.,.118)
        wire(coords.outputs['Object'],scale.inputs[0]);wire(scale.outputs[0],grain.inputs['Vector'])
        glass=51<=key<=59
        grain.inputs['Scale'].default_value=.353 if glass else .724 if key==46 else 5.17
        grain.inputs['Detail'].default_value=2.6
        bump=nodes.new('ShaderNodeBump')
        bump.inputs['Distance'].default_value=.009 if glass else .154 if key in (45,46) else .038
        bump.inputs['Strength'].default_value=.481 if key!=62 else .197
        wire(grain.outputs['Fac'],bump.inputs['Height']);wire(bump.outputs[0],surf.inputs['Normal'])
        if key in (44,45,46) or glass:
            tint=nodes.new('ShaderNodeHueSaturation')
            tint.inputs['Color'].default_value=mat.diffuse_color
            if key==45:
                # Perforated plant masses. Individual silhouettes break
                # up a hanging vine when seen high against a bright sky.
                scale.inputs[1].default_value=(1.286,1.276,.885)
                grain.inputs['Scale'].default_value=2.25
                grain.inputs['Detail'].default_value=3.6
                leaf=nodes.new('ShaderNodeMath');leaf.operation='GREATER_THAN'
                leaf.inputs[1].default_value=.427
                wire(grain.outputs['Fac'],leaf.inputs[0])
                wire(leaf.outputs[0],surf.inputs['Alpha'])
                bump.inputs['Strength'].default_value=.865
            value=nodes.new('ShaderNodeMath');value.operation='MULTIPLY_ADD'
            value.inputs[1].default_value=.64 if glass else 2.914 if key==45 else 1.854
            value.inputs[2].default_value=.712 if glass else -.735 if key==45 else .224
            wire(grain.outputs['Fac'],value.inputs[0]);wire(value.outputs[0],tint.inputs['Value'])
            wire(tint.outputs[0],surf.inputs['Base Color'])
            if key in (45,46):
                wire(tint.outputs[0],surf.inputs['Emission Color'])
                surf.inputs['Emission Strength'].default_value=.352 if key==46 else .081
def skyline():
    # Low poly adjoining roofs and the actual land-water boundary help
    # check high views without re-exporting them to the streaming layer.
    env=json.loads((folder/'finance-horizon.json').read_text())
    kit=Kit('Central district / distant urban horizon',0,False,False)
    for key,ground,bottom,top,footprint in env['towers']:
        if key in data or top-bottom<1. or len(footprint)<3:continue
        pts=clean([point(*i) for i in footprint])
        if len(pts)<3:continue
        dye=(smalt,quartz,rim,silver,sandstone,panel,alba)[key%7]
        kit.shaft(dye,pts,bottom-.13,ground-Y+top,basalt)
    for spans,col,y in [(env['water'],finance_marina.damp,-.041),(env['green'],grass,-.034)]:
        for l,r,z in spans:
            if beachDistrict and z< -1430 and -4120<l< -1960 and z> -3260:continue
            kit.polygon(col,(l-X,y,z-12-Z),(l-X,y,z+12-Z),(r-X,y,z+12-Z),(r-X,y,z-12-Z))
    kit.finish()
def streetLighting():
    """Represent daylight through the protected streets' translucent
    panels and ceiling lamp spill beyond a two-bounce test exposure.
    These emitters are for the Blender view only.
    """
    lighting=bpy.data.collections.new('Lighting / covered public streets')
    scene.collection.children.link(lighting)
    def cove(name,P,x,y,z,w,d,pow,col=(1.,.923,.797)):
        light=bpy.data.lights.new(name,'AREA')
        light.shape='RECTANGLE';light.size=w;light.size_y=d
        light.color=col;light.energy=pow
        ob=bpy.data.objects.new(name,light)
        lighting.objects.link(ob)
        a,b,c=P(x,y,z)
        A,_,C=P(x+1,y,z)
        ob.location=to_blender((a,b,c));ob.rotation_euler[2]=-atan2(C-c,A-a)
    diffuser=materials[beach_hotel.diffuser].node_tree.nodes['Principled BSDF']
    diffuser.inputs['Alpha'].default_value=.318
    diffuser.inputs['Emission Color'].default_value=(.71,.849,.92,1.)
    diffuser.inputs['Emission Strength'].default_value=.964
    q=beach_hotel.site()
    for z in range(15,150,16):
        y=min(8.781,beach_hotel.shell(z,-6.98)-.869)
        cove('South Beach / refracted clerestory',q,-5.712,y,z,11.877,15.731,2016.)
    q=beach_library.library()
    for x in range(-43,47,23):
        cove('Library / daylight from atrium',q,x,6.811,16.633,21.716,12.609,2547.,(.809,.876,1.))
        cove('Library / cove over public reads',q,x,3.826,6.363,19.816,2.149,361.)
    p=beach_books.bbc()
    cove('Bras Basah / light well',p,33.754,15.94,1.61,10.116,13.619,2596.,(.872,.964,1.))
    cove('Bras Basah / stage',p,31.723,7.114,-4.291,6.14,5.53,447.)
    cove('Bras Basah / first floor bookstall',p,38.54,3.413,-29.116,14.918,2.121,167.)
    for j in range(1,5):
        y=beach_books.level(j)+3.311
        cove('Bras Basah / banner lights',p,26.94,y,-3.113,1.36,8.774,82.)
        cove('Bras Basah / gallery walkway',p,44.976,y,-4.171,3.016,17.731,248.)
    materials[beach_books.tile].node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.298
    for i,angle,width,depth,grout in (
              (cover,.529,.892,.594,.0049),
              (beach_books.tile,.667,.499,.499,.0043),
              (beach_library.concrete,.646,.786,.786,.0037),
              (beach_bras.travertine,.19,1.063,1.063,.0021)):
        stoneCourses(i,angle,width,depth,grout)

def stoneCourses(index,angle,width,depth,grout):
    """Tile only upward-facing stone. The city kits share their stone
    with vertical piers, fascia and soffits which remain unjointed."""
    mat=materials[index]
    tree=mat.node_tree
    new=tree.nodes.new
    wire=tree.links.new
    surf=tree.nodes['Principled BSDF']
    geom=new('ShaderNodeNewGeometry')
    axes=new('ShaderNodeSeparateXYZ')
    wire(geom.outputs['True Normal'],axes.inputs[0])
    face=new('ShaderNodeMath')
    face.operation='ABSOLUTE'
    wire(axes.outputs['Z'],face.inputs[0])
    rot=new('ShaderNodeMapping')
    rot.inputs['Rotation'].default_value=(0.,0.,angle)
    wire(geom.outputs['Position'],rot.inputs['Vector'])
    stone=new('ShaderNodeTexBrick')
    stone.offset=0
    stone.inputs['Scale'].default_value=1
    stone.inputs['Brick Width'].default_value=width
    stone.inputs['Row Height'].default_value=depth
    stone.inputs['Mortar Size'].default_value=grout
    stone.inputs['Mortar Smooth'].default_value=1.
    rgb=tuple(mat.diffuse_color)[:3]
    for name,f in [('Color1',.862),('Color2',1.052),('Mortar',.337)]:
        stone.inputs[name].default_value=tuple(f*q for q in rgb)+(1.,)
    wire(rot.outputs['Vector'],stone.inputs['Vector'])
    blend=new('ShaderNodeMixRGB')
    blend.inputs[1].default_value=mat.diffuse_color
    wire(face.outputs[0],blend.inputs[0])
    wire(stone.outputs['Color'],blend.inputs[2])
    wire(blend.outputs[0],surf.inputs['Base Color'])
    joint=new('ShaderNodeMath')
    joint.operation='MULTIPLY'
    wire(face.outputs[0],joint.inputs[0])
    wire(stone.outputs['Fac'],joint.inputs[1])
    edge=new('ShaderNodeBump')
    edge.invert=True
    edge.inputs['Strength'].default_value=.626
    edge.inputs['Distance'].default_value=.0038
    normal=surf.inputs['Normal']
    if normal.is_linked:wire(normal.links[0].from_socket,edge.inputs['Normal'])
    wire(joint.outputs[0],edge.inputs['Height'])
    wire(edge.outputs[0],normal)
def context():
    ctx=Kit('Central district / adjoining parcels',0,False,False)
    ground=json.loads((folder/(siteKey+'-ground.json')).read_text())
    skyline()
    ctx.box(granite,0,-.614,0,14528.,1.12,14528.)
    for l,r,z in ground['grass']:ctx.box(grass,(l+r)*.5-X,-.049,z-Z,r-l,.041,8.)
    river=json.loads((folder.parent.parent/'geo'/'quays.json').read_text())
    for seg in river:
        poly=clean([point(x,z) for x,z in zip(seg[::2],seg[1::2])])
        ctx.cap(finance_marina.damp,poly,-.021)
    for width,typ,pts in ground['roads']:
        for (x,z,y),(xx,zz,yy) in zip(pts,pts[1:]):
            dx,dz=xx-x,zz-z
            d=hypot(dx,dz)
            if d<.049:continue
            h=.021+(20-typ)*.004
            def road(u,v,yBias=0.):
                return (mix(x,xx,u)-v*dz/d-X,max(0.,mix(y,yy,u)-Y)+h+yBias,mix(z,zz,u)+v*dx/d-Z)
            def strip(c,a,b,r,s,h):
                ctx.polygon(c,road(a,r,h),road(a,s,h),road(b,s,h),road(b,r,h))
            strip(slate if typ<20 else cover,0.,1.,-.5*width,.5*width,0.)
            if typ>=19:continue
            for side in [-1,1]:
                strip(cover,0.,1.,side*width*.51,side*(width*.5+.838),.006)
            n=max(1,round(d/6.313))
            for i in range(n):strip(alba,i/n,(i+.457)/n,-.091,.091,.011)
    # Simplified envelopes are deliberately kept outside the export.
    # Dedicated towers are never obscured by their OSM parent mesh.
    for key,f in data.items():
        if key in removed or f['top']<5 or len(f['pts'])<3:continue
        q=ring(key)
        if len(q)<3:continue
        H=f['top']
        mat=(quartz,silver,smalt,bottle)[key%4] if H>42 else (warm,granite,sandstone)[key%3]
        ctx.shaft(mat,q,f['low']-.033,H,cover)
        if H>42:
            for q1,w,a in faces(q):
                if w<4.:continue
                c=(slate,rim,alba)[key%3]
                for j in range(int((H-f['low'])/4.46)):
                    h=H-(j+1)*4.46
                    wall(ctx,c,q1,w,h,h+.802,-.112)
                for j in range(round(w/4.2)):
                    wall(ctx,rim,q1,.118,f['low'],H,-.141,w*(j/round(w/4.2)-.5))
    ctx.finish()
package()
if '--preview' in sys.argv or '--final' in sys.argv:
    from render import photography,camera
    photography()
    # Keep the long camera runs below the thread count of the short
    # jewel and conservatory renders. They share a workstation.
    scene.render.threads=3
    detail()
    if beachDistrict:
        streetLighting()
        beach_library.letterCards()
        beach_books.offlinePress()
    signage()
    if palms:
        from render import planting
        planting(jewel=True)
    if '--context' in sys.argv:context()
    else:
        base=Kit('Central district / drafting table',0,False,False)
        base.box(cover,0,-.614,0,17064.,1.121,18691.);base.finish()
    for k in [whiteLed,daylight,beacon,signRed]:
        shader=materials[k].node_tree.nodes['Principled BSDF']
        v=shader.inputs['Base Color'].default_value
        shader.inputs['Emission Color'].default_value=v
        shader.inputs['Emission Strength'].default_value=.374
    soft=materials[finance_harbour.lantern].node_tree.nodes['Principled BSDF']
    soft.inputs['Emission Color'].default_value=(.726,.841,.884,1.)
    soft.inputs['Emission Strength'].default_value=1.22
    if not beachDistrict:
        x,z=location(145740)
        bpy.ops.object.light_add(type='AREA',location=(x,-z,13.874))
        light=bpy.context.object
        light.name='The Cube / diffused daylight through lantern'
        light.rotation_euler[2]=-.571
        light.data.shape='RECTANGLE';light.data.size=84.;light.data.size_y=29.
        light.data.energy=74306.
    cams=[(name,camera(name,a,b,f)) for name,a,b,f in shots]
    scene.camera=cams[0][1]
    bpy.ops.wm.save_as_mainfile(filepath=str(out/(siteName+'.blend')),compress=True)
    names=next((s.split('=')[1].split(',') for s in sys.argv if s.startswith('--views=')),[p[0] for p in shots])
    for label,cam in cams:
        if label not in names:continue
        scene.camera=cam;scene.render.filepath=str(out/('cycles-'+label+'.png'))
        bpy.ops.render.render(write_still=True)
