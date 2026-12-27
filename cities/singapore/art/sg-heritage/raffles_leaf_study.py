"""Re-light the Raffles corner urns from the saved full hotel project.
Run after exporting raffles.py with --fine --clouds. No geometry edits;
the UVs and cuticle below are the higher-resolution Cycles finish.
"""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from stonework import *
import numpy as np
from mathutils import Vector

def cameraPose():
    a=.976
    u=.197 + -.427
    b=52.387 - 85.795
    dx,dy=u*cos(a)+b*sin(a),u*sin(a)-b*cos(a)
    c,s=cos(a-.014),sin(a-.014)
    def local(x,b,y):return (dx+x*c+b*s,dy+x*s-b*c,y)
    def relative(x,b,y):return (x*cos(a)+b*sin(a)+.197*cos(a)+52.387*sin(a),x*sin(a)-b*cos(a)+.197*sin(a)-52.387*cos(a),y)
    return [(name,local(*p),local(*q),lens) for name,p,q,lens in [
        ('canopy',(2.049,-11.816,12.741),(4.477,-10.354,12.351),42.157),
        ('veins',(3.202,-11.52,13.211),(3.751,-10.849,12.595),73.113),
        ('leaves',(-2.831,11.904,12.576),(-4.826,9.321,12.201),37.48),
        ('waterline',(1.783,-11.929,12.663),(4.761,-8.773,12.268),33.26)
    ]]+[(name,relative(*p),relative(*q),lens) for name,p,q,lens in [
        ('north',(-6.227,-78.296,12.12),(1.72,-96.336,12.967),21.444),
        ('lift',(-5.636,-72.661,13.784),(-.346,-95.34,11.934),18.11),
        ('pool',(-.482,-99.981,14.486),(-.417,-72.697,14.67),21.902)
    ]]

def finish():
    ob=bpy.data.objects['Pool • living canopy']
    me=ob.data
    if me.uv_layers.get('Leaves'):return
    # One lamina comprises eleven six-vertex rings plus the stem joint
    # and a single curled point. The same UV map also follows twists.
    assert len(me.vertices)%68==0
    n=len(me.vertices);v=np.arange(n)%68
    curve=np.array([-1,-.539,-.018,.018,.532,1])
    U=np.where((v==0)|(v==67),0.,curve[(v-1)%6])
    V=np.where(v==0,0.,np.where(v==67,1.,((v-1)//6+1)/12))
    ids=np.empty(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',ids)
    coords=np.c_[U*.48+.5,V][ids].astype('f')
    me.uv_layers.new(name='Leaves').data.foreach_set('uv',coords.reshape(-1))
    colors=np.array([tuple(m.diffuse_color[:3]) for m in me.materials])
    mats=np.empty(len(me.polygons),np.int32);me.polygons.foreach_get('material_index',mats)
    counts=np.empty(len(me.polygons),np.int32);me.polygons.foreach_get('loop_total',counts)
    sample=colors[np.repeat(mats,counts)]
    # Dissolve the coarse vertex colours gently over the blade. Keep
    # the centre rib as a separate surface by raising it in relief.
    q=sample[:,0]<sample[:,1]*.609
    c=np.zeros((n,3))
    count=np.bincount(ids[q],minlength=n)
    for k in range(3):
        c[:,k]=np.bincount(ids[q],sample[q,k],minlength=n)/np.maximum(count,1)
    d=np.where(count[:,None]>0,c,[.085,.15,.044])
    tint=np.c_[d,np.ones(n)].astype('f')
    matname='Evergreen tissue'
    me.color_attributes.new(name=matname,type='FLOAT_COLOR',domain='POINT').data.foreach_set('color',tint.reshape(-1))
    # Long arched secondary veins with opposing, finer veinlets. No
    # photograph is used: this is a leaf-relative colour/height field.
    v,u=np.mgrid[0:768,0:320]
    t=(v+.5)/768.;s=(u+.5-160)/153.6;r=np.abs(s)
    rng=np.random.default_rng(34712)
    wave=np.sin(t*36.+s*7.)+.3*np.sin(t*79.-s*3.)
    line=12.4*t-.271*r-.25*r**1.65+.022*wave+.037*np.sign(s)
    def vein(q,width):
        return np.exp(-((q-np.round(q))/width)**2)
    ridge=vein(line,.068)*(1.-.86*r)
    threads=vein(line*4.03+.055*wave+.085*np.cos(18*s),.098)*(1.-.74*r)
    pore=rng.normal(0,1,s.shape)
    mid=np.clip((.038-.017*t-r)*116.,0.,1.)
    margin=np.clip((r-.969)*34.,0,1)
    lights=1.+.28*ridge+.078*threads+.036*pore+.067*wave+.092*margin-.113*(1.-r)
    relief=.25*ridge+.069*threads+.051*pore+.157*mid+.036*np.cos(35*s+wave)
    rgb=np.stack((lights+.664*mid,lights+.394*mid,lights+.128*mid,np.clip(.398+relief,0,1)),axis=-1)
    tex=bpy.data.images.new('Aglaonema • vein relief',width=320,height=768,float_buffer=True,alpha=True)
    tex.alpha_mode='CHANNEL_PACKED'
    tex.colorspace_settings.name='Non-Color'
    tex.pixels.foreach_set(rgb.astype('f').reshape(-1));tex.update();tex.pack()
    m=bpy.data.materials.new('Aglaonema • veins and translucent lamina')
    m.use_nodes=True;nt=m.node_tree;n=nt.nodes.new;link=nt.links.new
    bs=nt.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.493
    co=n('ShaderNodeVertexColor');co.layer_name=matname;co.location=(-878,220)
    it=n('ShaderNodeTexImage');it.image=tex;it.location=(-975,-90);it.extension='EXTEND'
    shade=n('ShaderNodeMixRGB');shade.blend_type='MULTIPLY';shade.inputs[0].default_value=1.;shade.location=(-501,219)
    link(co.outputs[0],shade.inputs[1]);link(it.outputs[0],shade.inputs[2])
    link(shade.outputs[0],bs.inputs['Base Color'])
    bump=n('ShaderNodeBump');bump.location=(-426,-118)
    bump.inputs['Distance'].default_value=.00103;bump.inputs['Strength'].default_value=.52
    link(it.outputs['Alpha'],bump.inputs['Height']);link(bump.outputs['Normal'],bs.inputs['Normal'])
    tr=n('ShaderNodeBsdfTranslucent');tr.location=(-118,-369)
    link(shade.outputs[0],tr.inputs['Color'])
    mix=n('ShaderNodeMixShader');mix.location=(305,108);mix.inputs[0].default_value=.273
    link(bs.outputs[0],mix.inputs[1]);link(tr.outputs[0],mix.inputs[2])
    link(mix.outputs[0],nt.nodes.get('Material Output').inputs[0])
    me.materials.clear();me.materials.append(m)
    me.polygons.foreach_set('material_index',np.zeros(len(me.polygons),np.int32))

def render():
    sc=bpy.context.scene
    if not bpy.data.objects.get('Pool • living canopy'):
        bpy.ops.wm.open_mainfile(filepath=str(OUT/'Raffles.blend'))
        sc=bpy.context.scene
    finish()
    get=lambda name,default:next((v.split('=',1)[1] for v in sys.argv if v.startswith('--'+name+'=')),default)
    sc.render.engine='CYCLES'
    sc.cycles.samples=int(get('samples',20));sc.cycles.use_denoising=True
    sc.render.resolution_x=int(get('width',1800));sc.render.resolution_y=int(sc.render.resolution_x/1.5)
    sc.render.resolution_percentage=100
    sc.render.use_persistent_data=True
    sc.render.threads_mode='FIXED';sc.render.threads=4
    camera=sc.camera
    views=get('views','canopy,veins').split(',')
    for j,(name,a,b,lens) in enumerate(v for v in cameraPose() if v[0] in views):
        camera.location=a;camera.rotation_euler=(Vector(b)-Vector(a)).to_track_quat('-Z','Y').to_euler()
        camera.data.lens=lens;camera.data.shift_y=0
        sc.render.filepath=str(OUT/('Raffles-'+name+'-'+get('suffix','leaves')+'.png'))
        if j==0 and '--save' in sys.argv:
            bpy.context.preferences.filepaths.save_version=0
            bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'Raffles-leaves.blend'),compress=True)
        bpy.ops.render.render(write_still=True)
if __name__=='__main__':render()
