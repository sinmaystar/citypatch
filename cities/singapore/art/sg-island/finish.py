"""Physical translation of CityPatch's realtime lighting to Cycles BSDFs."""
from pathlib import Path
import bpy, numpy as np, zlib, struct
from wire import folder
art=Path(__file__).resolve().parent.parent
cache,images,bays,atlas,materials={},{},{},[],{}
names={0:'Concrete',1:'Bronzed low-E glazing',2:'Brushed metal',3:'Timber',
       4:'Lit sign',5:'Painted trim',6:'Basin',7:'Clay pantiles',8:'Granite',9:'Solar-control glazing',10:'Ribbed aluminium',11:'Trowelled epoxy',12:'Leaded coloured light',13:'Clay pavers',14:'Decorative encaustic tile'}
def table(rec,arr):
    if rec['tag']=='layers':
        atlas.clear()
        atlas.extend(arr['data'].reshape(rec['depth'],rec['height'],rec['width'],4))
    if rec['tag']=='image':
        path=folder/('display_%04d.'%rec['id']+rec['encoding'])
        path.write_bytes(arr['img'])
        im=image(path)
        im.name=rec['name']
        images[rec['id']]=im
    if rec['tag']=='mat':materials[rec['id']]=rec
def image(path,data=False):
    if path in cache:return cache[path]
    i=bpy.data.images.load(str(path),check_existing=True)
    if data:i.colorspace_settings.name='Non-Color'
    if not i.packed_file:i.pack()
    cache[path]=i
    return i
def atlas_page(k):
    # Alpha stores the window coating, independently of the albedo.
    if k in bays:return bays[k]
    def chunk(h,b):
        return struct.pack('>I',len(b))+h+b+struct.pack('>I',zlib.crc32(h+b)&0xffffffff)
    pix=atlas[k];h,w,d=pix.shape
    rows=b''.join(b'\0'+line.tobytes() for line in pix[::-1])
    path=folder/('bays_%02d.rgba.png'%k)
    path.write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',w,h,8,6,0,0,0))+
        chunk(b'IDAT',zlib.compress(rows,2))+chunk(b'IEND',b''))
    im=image(path)
    im.alpha_mode='CHANNEL_PACKED'
    bays[k]=im
    return im

def rgba(c):
    return (*c,1.) if isinstance(c,(tuple,list)) else (c,c,c,1.)
class Studio:
    def __init__(self,title):
        m=self.material=bpy.data.materials.new(title)
        m.use_nodes=True
        self.tree=m.node_tree
        lang=self.tree.nodes
        self.out=lang.get('Material Output');self.out.location=(1230,160)
        self.p=lang.get('Principled BSDF');self.p.location=(750,160)
    def make(self,t,x,y):
        n=self.tree.nodes.new('ShaderNode'+t)
        n.location=x,y
        return n
    def set(self,slot,v):
        if isinstance(v,bpy.types.NodeSocket):self.tree.links.new(v,slot)
        else:slot.default_value=rgba(v) if slot.type=='RGBA' else v
    def bsdf(self,k,v):self.set(self.p.inputs[k],v)
    def mix(self,a,b,f=1.,op='MULTIPLY',x=-70,y=40):
        mix=self.make('MixRGB',x,y);mix.blend_type=op
        for i,v in enumerate([f,a,b]):self.set(mix.inputs[i],v)
        return mix.outputs[0]
    def num(self,a,op,b=0.,c=0.,x=-420,y=510):
        n=self.make('Math',x,y);n.operation=op
        for i,t in enumerate([a,b,c]):self.set(n.inputs[i],t)
        return n.outputs[0]
    def pigment(self): 
        attr=self.make('VertexColor',-1510,430);attr.layer_name='Pigment'
        return attr.outputs['Color']
    def coordinates(self):
        if not hasattr(self,'uv'):self.uv=self.make('TexCoord',-2040,115)
        return self.uv.outputs
    def world(self):
        if not hasattr(self,'global_position'):self.global_position=self.make('NewGeometry',-2040,-560).outputs['Position']
        return self.global_position
    def texture(self,im,location=(-1200,0)):
        n=self.make('TexImage',*location);n.image=im
        return n.outputs
    def noise(self,freq,h=-330,d=3):
        n=self.make('TexNoise',-1510,h)
        n.inputs['Scale'].default_value=freq;n.inputs['Detail'].default_value=d;n.inputs['Roughness'].default_value=.642
        self.set(n.inputs['Vector'],self.world())
        return n.outputs['Fac']
    def grit(self,h,d=.003,power=.47):
        n=self.make('Bump',431,-410)
        n.inputs['Distance'].default_value=d;n.inputs['Strength'].default_value=power
        self.set(n.inputs['Height'],h)
        self.bsdf('Normal',n.outputs[0])
    def cloud(self,colour,amount=1.,frequency=1.046,depth=.0024):
        coarse=self.noise(frequency,82,5)
        fine=self.noise(37.422,-431,3)
        shade=self.num(coarse,'MULTIPLY_ADD',amount,1.-.53*amount)
        p=self.mix(colour,shade,x=213)
        if depth:self.grit(fine,depth,.62)
        return p
    def mask(self,alpha):
        t=self.make('BsdfTransparent',826,458)
        mix=self.make('MixShader',1075,523)
        self.set(mix.inputs[0],alpha)
        self.set(mix.inputs[1],t.outputs[0])
        self.set(mix.inputs[2],self.p.outputs[0])
        self.set(self.out.inputs['Surface'],mix.outputs[0])
    def road(self,k):
        if k>=10: return self.cloud((.213,.135,.081),1.18,1.83,.024)
        if k>=4:
            tex=self.texture(image(art/'sg-ground/concrete_pavers.jpg'))[0]
            self.grit(tex,.021)
            return self.mix(tex,[(1.4,1.35,1.23),(.85,.89,.95),(.74,.66,.53),
                             (1.52,.512,.29),(1.31,1.26,1.16),(1.53,.628,.418)][k-4])
        # Stored right-of-way distances in metres and interpolated signed
        # cross-section. Paint terminates outside the carriageway.
        tex=self.make('SeparateXYZ',-1481,661)
        self.set(tex.inputs[0],self.coordinates()['UV'])
        u=tex.outputs[0];v=tex.outputs[1]
        width=self.make('Attribute',-1780,812);width.attribute_name='Clearance'
        w=width.outputs['Fac']
        e=self.num(w,'SUBTRACT',self.num(u,'ABSOLUTE',x=-1190,y=723),x=-985,y=831)
        line=.28 if k==0 else .17
        stripe=self.num(self.num(e,'SUBTRACT',line,x=-794,y=791),'COMPARE',0.,.068,x=-594,y=830)
        if k==1:
            edge=self.num(e,'COMPARE',.38,.062,x=-611,y=638)
            stripe=self.num(stripe,'MAXIMUM',edge,x=-405,y=730)
        if k==3:stripe=0.
        gray=self.cloud((.071,.078,.084) if k!=3 else (.117,.117,.121),.671,3.36,.006)
        white=(.67,.652,.584)
        base=self.mix(gray,white if k==0 else (.82,.52,.064),stripe,'MIX',420,450)
        if k!=3:
            half=self.num(w,'GREATER_THAN',2.82,x=-792,y=1123)
            dash=self.num(self.num(v,'FLOORED_MODULO',6.,x=-1060,y=1044),'COMPARE',3.,1.041,x=-834,y=1004)
            mid=self.num(u,'COMPARE',0.,.067,x=-993,y=1285)
            mark=self.num(self.num(dash,'MULTIPLY',mid,x=-492,y=1183),'MULTIPLY',half,x=-252,y=1094)
            base=self.mix(base,white,mark,'MIX',551,780)
        return base
    def finish(self,typ,k,data):
        r,m=data['r'],data['m']
        p=self.pigment()
        flat=data['colour']
        if not all(x==1 for x in flat):p=self.mix(p,flat,x=-786,y=137)
        if typ=='Built fabric':
            scan=self.texture(atlas_page(k))
            ta=scan[1]
            tint=p if k in [9,10,11,19] else self.mix(p,(.88,.931,.962),self.num(ta,'MULTIPLY',.61),'MIX',-423,82)
            p=self.mix(tint,scan[0])
            r=self.num(ta,'MULTIPLY_ADD',-.544,.702,x=82,y=613)
            self.bsdf('Coat Weight',self.num(ta,'MULTIPLY',.971,x=206,y=-325))
            self.bsdf('Coat Roughness',.068)
            self.bsdf('Coat IOR',2.12)
            m=self.num(ta,'MULTIPLY',.192,x=369,y=340)
        elif typ in ('Architecture','Terraced shophouses','Resort'):
            if typ=='Terraced shophouses':
                p=self.mix(p,self.make('ObjectInfo',-1290,728).outputs['Color'],x=-690,y=869)
            if typ=='Resort':k={8:1,10:1,4:6,9:6,11:1,12:8,13:8,14:2,15:1,16:1,17:5}.get(k,k)
            if k in (7,8):
                f='clay_roof_tiles_03' if k==7 else 'granite_tile_04'
                d=self.texture(image(art/('sg-ground/'+f+'.jpg')))[0]
                n=self.texture(image(art/('sg-ground/'+f+'_normal.jpg'),True),(-1027,-421))[0]
                normal=self.make('NormalMap',24,-312);normal.inputs['Strength'].default_value=.926
                self.set(normal.inputs['Color'],n);self.bsdf('Normal',normal.outputs['Normal'])
                tint=self.mix(p,2.81 if k==7 else 2.01,x=-668,y=494)
                p=self.mix(d,tint,.79)
                r=.78;m=.012
            elif k==12:
                r=.178;m=.217
                self.bsdf('Emission Color',p);self.bsdf('Emission Strength',2.181)
            elif k==11:
                r=.336;m=.057;p=self.cloud(p,.383,1.327,.0011)
                self.bsdf('Coat Weight',.268);self.bsdf('Coat Roughness',.212)
            elif k==10:
                r=.454;m=.411
                pos=self.make('NewGeometry',-1752,-231)
                sep=self.make('SeparateXYZ',-1510,-230);self.set(sep.inputs[0],pos.outputs['Position'])
                slope=self.num(sep.outputs['Z'],'MULTIPLY',69.81317,x=-1260,y=-201)
                groove=self.num(slope,'COSINE',x=-1030,y=-231)
                p=self.mix(p,self.num(groove,'MULTIPLY_ADD',.098,.95,x=-801,y=-239),x=-552,y=218)
                self.grit(groove,.003,.16)
            elif k==9:
                r=.116;m=.52
                self.bsdf('Coat Weight',.976);self.bsdf('Coat Roughness',.058);self.bsdf('Coat IOR',2.71)
                self.grit(self.noise(.49,53,2),.008,.469)
            elif k in (1,6):
                r=.122 if k==1 else .071;m=.173
                self.bsdf('Coat Weight',.964);self.bsdf('Coat Roughness',.037);self.bsdf('Coat IOR',2.246)
                self.grit(self.noise(.618,63,2),.004 if k==1 else .138,.606)
            elif k==4:
                r=.46;self.bsdf('Emission Color',p);self.bsdf('Emission Strength',.934)
            elif k==2:
                r=.353;m=.696;p=self.cloud(p,.31,1.517,.00031)
            else:
                r=.8 if k==0 else .674;p=self.cloud(p,.761 if k==0 else .426,1.736,.0024 if k==0 else .0012)
        elif typ=='Trees and gardens':
            p=self.mix(p,self.make('ObjectInfo',-1611,895).outputs['Color'],x=-865,y=424)
            if k==0:
                leaf=self.texture(image(art.parents[2]/'art/sg-flora/bark.jpg'))
                p=self.mix(p,leaf[0]);self.grit(leaf[0],.052,.76);r=.866
            elif k==1:
                leaf=self.texture(image(art.parents[2]/'art/sg-flora/leaves.webp'))
                p=self.mix(p,leaf[0]);p=self.mix(p,(.831,1.01,.881),x=203)
                self.mask(self.num(leaf[1],'GREATER_THAN',.315))
                self.bsdf('Emission Color',p);self.bsdf('Emission Strength',.076)
                self.bsdf('Specular IOR Level',.213);r=.725
            else:
                r=.88;p=self.cloud(p,1.28,3.67,.035)
        elif typ=='Herringbone':
            r=.843
            p=self.cloud(p,1.02,1.426,.0032)
            p=self.mix(p,(.821,.715,.642),x=482,y=367)
        elif typ=='Mortar':
            r=.91;p=self.cloud((.062,.051,.045),1.42,6.3,.0036)
        elif typ=='Duxton':
            if k in [12,22]:
                r=.118;m=.276
                self.bsdf('Coat Weight',.922);self.bsdf('Coat Roughness',.074);self.bsdf('Coat IOR',2.66)
            elif k in [0,1,4,6,16,20,28]:m=.582;r=.288
            else:r=.719;p=self.cloud(p,.612,1.256,.0021)
        elif typ=='Henderson':
            if k in [0,1,8]:
                r=.573;p=self.cloud(p,.567,1.761,.0021)
                uv=self.make('TexCoord',-1621,396).outputs['UV']
                sep=self.make('SeparateXYZ',-1470,234);self.set(sep.inputs[0],uv)
                rungs=self.num(sep.outputs['Y'],'MULTIPLY',102.7,x=-1281,y=76)
                v=self.num(rungs,'COSINE',x=-1080,y=196)
                slot=self.num(v,'GREATER_THAN',.984,x=-878,y=-63)
                p=self.mix(p,.214,slot,x=-483,y=161)
                self.grit(v,.0014,.413)
            elif k==6:
                self.bsdf('Alpha',.174);m=.39;r=.31
            elif k in (2,3,4,11):r=.384;m=.549
            else:r=.744;p=self.cloud(p,.533,1.234,.00225)
        elif typ=='Street life':
            if k==1:
                r=.626
                self.bsdf('Subsurface Weight',.126)
                self.bsdf('Subsurface Scale',.0032)
            elif k==2:r=.364
            elif k>=3:
                self.bsdf('Sheen Weight',.185)
                self.bsdf('Sheen Roughness',.772)
                self.grit(self.noise(216.35),.00072,.387)
                r=.847
            else:r=.552
        elif typ=='Roads':r=.798;p=self.road(k)
        elif typ=='Terrain':
            r=.837
            if k!=3:
                tex=self.texture(image(art/('sg-ground/'+['concrete_pavers','leafy_grass','forest_leaves_03'][k]+'.jpg')))[0]
                a=self.mix(tex,[(1.076,1.117,1.043),(.502,.886,.371),(.811,1.07,.762)][k],x=-784,y=176)
                p=self.mix(a,p,.17 if k==1 else .364,'MIX');self.grit(tex,[.014,.046,.061][k],.63)
                if k==1:p=self.cloud(p,1.473,1.045,depth=0)
            else:p=self.cloud(p,1.32,7.8,.009)
        else:
            if data['image']>=0:
                t=self.texture(images[data['image']])
                p=self.mix(p,t[0])
                self.mask(t[1])
            elif data['opacity']<.998:self.mask(data['opacity'])
            if typ in ['Transport','River traffic']:
                r=.274;m=.261;self.bsdf('Coat Weight',.768);self.bsdf('Coat Roughness',.203)
            if max(data['light'])>.001:
                self.bsdf('Emission Color',data['light']);self.bsdf('Emission Strength',1.)
        self.bsdf('Base Color',p);self.bsdf('Roughness',r);self.bsdf('Metallic',m)
        return self.material

shaders={}
def shader(typ,k,i):
    code=typ,k,i
    if code not in shaders:
        label=names.get(k,str(k)) if typ in ('Architecture','Terraced shophouses') else str(k)
        d=materials[i]
        shaders[code]=Studio(typ+' / '+label+' / '+str(i)).finish(typ,k,d)
    return shaders[code]
