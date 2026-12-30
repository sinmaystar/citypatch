import {buildingLayer} from '../../../src/models/survey/building-layer.js'
import {SurveyStream} from '../../../src/engine/survey/stream.js'
import {weatherUniforms} from '../render/weather.js'
import {surveyGlass} from '../render/glass-field.js'
import * as T from 'three'
import {textureSource} from '../../../src/models/materials/source.js'
import {surveyNormals,surveyBounds} from '../../../src/models/structures/buffer.js'
import {cutAtrium} from './basement.js'
import {Districts} from '../render/batch.js'
import {X,Z,W,H} from '../map/data.js'
import {buildBlock,buildIcons} from '../places/buildings/index.js'
import {streetLayers,initStreets} from '../streets/street.js'
import {plantTile} from '../places/plants/flora.js'
import {eventPlaza} from '../places/bay/spectra.js'
import {poolWater} from '../activities/swim/pool.js'
import {download} from '../map/model-load.js'
import {landmarkStream} from '../map/landmark-stream.js'
import {heritage} from '../places/heritage/heritage.js'
import {botanicGround} from '../places/botanic/botanic-ground.js'
import {plate} from '../../../src/models/materials/stone.js'
import {stoneTextures} from '../render/finishes.js'
import {asphaltMaterial} from '../../../src/models/destruction/asphalt-mask.js'
const {floor,abs,hypot,max,min}=Math
const hues=[0xb6aca0,0x889668,0x999890,0x829857,0x375338,0xbca47d,0xa3a29b]
const palette=hues.map(t=>new T.Color(t))
const ready=[]
function image(src){
 let done,fail;ready.push(new Promise((a,b)=>{done=a;fail=b}))
 const t=new T.TextureLoader().load(textureSource(src),done,undefined,fail)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=6;t.colorSpace=T.SRGBColorSpace
 return t
}
import paving from '../art/sg-ground/concrete_pavers.jpg?texture'
import grass from '../art/sg-ground/grass_ground.jpg?texture'
import leaves from '../art/sg-ground/forest_leaves_03.jpg?texture'
import {installGrounds} from '../places/plants/flora-estates.js'
import courtyardSurvey from '../art/sg-flora-estates/grounds.gz'
import {inflate} from '../../../src/engine/archive.js'
function groundCoat(sg){
 const grounds=installGrounds(sg),gardens=grounds.texture
 ready.push(download(()=>inflate(courtyardSurvey),sg.waitForRetry).then(grounds.unpack))
 const lawn=image(grass),park=stoneTextures().sgLawn.value,pavers=image(paving),peat=image(leaves),sand=plate('sand')
 sg.rooftop={lawn,pavers}
 const stride=sg.surfaceStride||1
 const mask=new T.DataTexture(sg.aerial,W/stride,H/stride,T.RedFormat)
 mask.minFilter=T.LinearMipmapLinearFilter;mask.magFilter=T.LinearFilter;mask.generateMipmaps=true;mask.needsUpdate=true
 const classified=new T.DataTexture(sg.foliage,W/stride,H/stride,T.RedFormat)
 classified.needsUpdate=true
 const roof=new T.DataTexture(sg.occlusion,W/stride,H/stride,T.RedFormat)
 roof.minFilter=T.LinearMipmapLinearFilter;roof.magFilter=T.LinearFilter;roof.generateMipmaps=true;roof.needsUpdate=true;sg.roadOcclusion=roof
 const m=new T.MeshLambertMaterial({vertexColors:true})
 m.onBeforeCompile=s=>{
   for(const [name,value] of Object.entries({lawn,pavers,park,peat,sand,mask,roof,classified,gardens}))s.uniforms[name]={value}
   Object.assign(s.uniforms,weatherUniforms(sg))
   s.vertexShader='varying vec3 groundPt; varying vec4 habitat; varying vec2 riparian; attribute vec4 coverClass; attribute float waterDatum;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    groundPt=position;habitat=coverClass;
    riparian=vec2(position.y-.5*mod(waterDatum,128.),step(128.,waterDatum));`)
   s.fragmentShader=cutAtrium+'uniform vec3 sgLightDir; uniform float sgDirect,sgNight; varying vec3 groundPt; varying vec4 habitat;varying vec2 riparian;uniform sampler2D lawn,pavers,park,peat,sand,mask,roof,classified,gardens;\n'+`
    vec2 landUse(vec2 st){
     float bits=floor(255.*texture2D(classified,st/vec2(7680.,5120.)).r+.5);
     return vec2(floor(bits/16.),mod(bits,16.))*(1./15.);
    }
    vec2 survey(vec2 st){
     vec2 p=st*vec2(7680.,5120.)-.5;
     vec2 cell=floor(p)+.5,uv=fract(p);
     return mix(mix(landUse(cell),landUse(cell+vec2(1,0)),uv.x),
                mix(landUse(cell+vec2(0,1)),landUse(cell+vec2(1)),uv.x),uv.y);
    }
   `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 p=groundPt.xz;
    ${sg.inJewel?'if(underJewel(p)||underT4(p))discard;':''}
    vec2 mapUV=(p+vec2(37892.,24580.))/vec2(61440.,40960.);
    float dist=length(cameraPosition-groundPt);
    vec3 soil=diffuseColor.rgb;
    vec3 turf=texture2D(lawn,p*.362).rgb;
    vec3 mowed=texture2D(park,p*.481).rgb;
    vec3 paving=texture2D(pavers,p*.37).rgb;
    vec3 mulch=texture2D(peat,p*.21).rgb;
    float big=texture2D(sand,p*.015).b;
    float stains=texture2D(sand,p*.065).b;
    float grit=texture2D(sand,p*.341).b;
    float near=1.-smoothstep(55.,255.,dist);
    float canopy=habitat.z;
    vec2 fields=survey(mapUV);
    float measured=step(.12,fields.x+fields.y);
    float green=clamp(fields.x+(stains-.5)*.12+(grit-.5)*.094,.0,1.);
    float forest=smoothstep(.21,.769,green);
    float soilBase=mix(habitat.y,forest,.77*measured*(1.-.82*habitat.w));
    float paved=smoothstep(.08,.87,max(habitat.x*.74,1.-soilBase))*(1.-habitat.w);
    float cover=smoothstep(.15,.862,soilBase);
    float brightness=fields.y;
    vec3 macadam=mix(vec3(.112,.117,.125),vec3(.42,.409,.372),smoothstep(.04,.78,brightness));
    vec3 scrub=mix(vec3(.118,.152,.059),vec3(.042,.095,.045),smoothstep(.37,.96,fields.x));
    vec3 colour=mix(macadam,scrub,cover);
    float weight=.53+.37*smoothstep(24.,587.,dist);
    soil=mix(soil,colour,measured*weight*(1.-.85*habitat.w));
    vec3 pavingBase=paving*vec3(1.11,1.09,1.065);
    vec3 undergrowth=mix(turf*vec3(.88,1.,.88),mulch*vec3(.65,.78,.68),canopy);
    soil=mix(soil,undergrowth,near*cover*.895);
    soil=mix(soil,pavingBase,near*paved*.77);
    // Managed turf has a different scale and moisture from woodland margins.
    // Smoothly fade a second, rotated family of marks into the measured cover.
    vec2 cut=mat2(.819,-.574,.574,.819)*p;
    float mow=.975+.025*smoothstep(-.71,.71,sin(cut.x*1.149));
    float lightness=dot(mowed,vec3(.24,.67,.09));
    vec3 trimmed=mix(vec3(.026,.059,.009),vec3(.157,.254,.06),smoothstep(.038,.489,lightness));
    float sward=max(0.,1.-canopy*1.6)*cover*(1.-habitat.x);
    vec3 hydration=mix(vec3(.96,.92,.78),vec3(.55,.814,.638),clamp(green*1.32-.04,0.,1.));
    soil=mix(soil,trimmed*hydration*(mow+stains*.308+.061),sward*near*.851);
    // HDB grounds. Preserve the mapped public paths and paved aprons.
    // Pixels are centred in metre squares in the same grid as each tree.
    if(dist<821.){
      float estate=texture2D(gardens,p/2048.).r;

      float district=(1.-smoothstep(583.,821.,dist))*smoothstep(.113,.477,estate);
      float turfMask=smoothstep(.594,.856,estate+.081*(grit-.5));
      vec3 estateMow=trimmed*vec3(.925,1.021,.928)*(.912+(stains-.5)*.431);
      vec3 lawns=mix(estateMow,mix(turf*vec3(.844,.942,.695),estateMow,mow*.612),near);
      vec3 paths=mix(macadam,pavingBase*vec3(.926,.989,.99),.813);
      soil=mix(soil,mix(paths,lawns,turfMask),district*.977);
    }
    soil*=1.+(big-.5)*.52+(stains-.5)*.36+(grit-.5)*(.21+habitat.w);
    // Wide penumbrae across entire blocks even beyond the travelling
    // shadow map. Sample the occluder towards the current sun.
    float wall=0.;
    for(int i=1;i<=8;i++){
      float span=float(i*i)*1.9;
      vec2 q=mapUV+sgLightDir.xz*span/max(.285,sgLightDir.y)/vec2(61440.,40960.);
      float height=textureLod(roof,q,clamp(log2(span/16.),.0,2.5)).r*102.;
      wall=max(wall,smoothstep(span*.42,span+3.,height));
    }
    float path=texture2D(mask,mapUV).x;
    float far=smoothstep(400.,675.,dist);
    float rooftops=textureLod(roof,mapUV,0.).r;
    soil=mix(soil,vec3(.085,.087,.092),smoothstep(.053,.917,path)*far);
    vec3 block=mix(vec3(.199,.204,.199),vec3(.426,.401,.363),brightness);
    soil=mix(soil,block,smoothstep(.008,.148,rooftops)*smoothstep(1400.,2250.,dist));
    soil*=1.-wall*(.419+.581*sgDirect)*(.071+.124*smoothstep(250.,1120.,dist));
    float wetEdge=riparian.x+(grit-.5)*.092+(stains-.5)*.168;
    float bankSoil=riparian.y*(1.-smoothstep(.14,.884,wetEdge));
    // The low-resolution water mask straddles many metres of a forest
    // margin. Carry the forest floor into exposed high-reservoir cells
    // instead of classifying an unvegetated water pixel as stone paving.
    float lakeside=riparian.y*step(4.,groundPt.y)*(1.-habitat.x)
                   *(1.-smoothstep(.93,2.97,wetEdge));
    soil=mix(soil,mix(undergrowth*.78,mulch*.661,.39+stains*.384),lakeside*.931);
    paved*=1.-lakeside;
    vec3 loam=mix(mulch*vec3(.77,.691,.602),vec3(.223,.164,.109),.29+.36*grit);
    soil=mix(soil,loam*vec3(.81,.837,.729),bankSoil);
    soil=mix(soil,soil*vec3(.41,.58,.55),1.-smoothstep(.08,.94,wetEdge));
    float beach=1.-smoothstep(91.,149.,length((p-vec2(-6712.,2948.))*vec2(.877,1.14)));
    if(beach>.001){
       float wrack=groundPt.y+.102*(grit-.5)+.268*(stains-.5)+.295*(big-.5);
       float sand=beach*(1.-smoothstep(1.06,2.067,wrack));
       float damp=1.-smoothstep(.037,.628,wrack);
       vec3 shore=mix(vec3(.636,.521,.366),vec3(.276,.198,.113),damp);
       shore*=.94+(stains-.5)*.38+(grit-.5)*.37+(big-.5)*.134;
       soil=mix(soil,shore,sand);
       paved*=1.-sand;
    }
    ${botanicGround}
    diffuseColor.rgb=soil;`)
   s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\n gl_FragColor.a=1.-(.042+.764*paved*max(.0,1.-cover));')
 }
 return m
}
// One draw per 512 m tile. Coastal cells alone get a 1 m inset grid.
// Separate normals for the skirts keep the surface continuous in angled sun.
function surface(sg,root,x0,z0,step,material){
 const n=512/step,stride=n+1,hq=step===8&&x0>=-4608&&x0<=-1536&&z0>=-2560&&z0<=-512
 const shore=[]
 if(hq)for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const x=x0+i*step,z=z0+j*step
  if(!sg.shore.has((x>>5)+(z>>5)*4096))continue
  let sign=sg.land(x,z)>0,mixed=false
  for(let a=0;a<=8&&!mixed;a+=4)for(let b=0;b<=8;b+=4){
    if((sg.land(x+a,z+b)>0)!==sign){mixed=true;break}
  }
  if(mixed)shore.push(j*n+i)
 }
 const wetland=[]
 if(step===8&&(z0<640||z0>=2560&&z0<3136&&x0>=-7168&&x0< -6528)&&z0> -21800&&x0<12080&&x0> -28400){
   let old=0
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){
     if(j*n+i===shore[old]){old++;continue}
     if(sg.bankPatch(x0+i*step,z0+j*step))wetland.push(j*n+i)
   }
 }
 const count=stride*stride+4*stride*2+shore.length*81+wetland.length*25
 const xyz=new Float32Array(count*3),col=new Uint8Array(count*3),hab=new Uint8Array(count*4),water=new Uint8Array(count)
 const indices=new (count<65536?Uint16Array:Uint32Array)((n*n+shore.length*63+wetland.length*15+4*n)*6)
 let k=0,land=false,idx=0
 function vert(x,z){
  const t=sg.cover(x,z),y=sg.land(x,z),s=palette[t]
  if(y>0)land=true
  water[k]=sg.water(x,z)*2+(sg.bankPatch(x,z)?.edges?128:0)
  xyz[k*3]=x;xyz[k*3+1]=z< -15804&&z> -16018&&x> -13888&&x< -13682&&sg.memorial?y-sg.memorial.dip(x,z):y;xyz[k*3+2]=z
  col[k*3]=s.r*255;col[k*3+1]=s.g*255;col[k*3+2]=s.b*255
  hab[k*4]=t===2||t===6?255:0
  hab[k*4+1]=t===3||t===4||t===1?255:0
  hab[k*4+2]=t===4?255:0;hab[k*4+3]=t===5?255:0
  k++
 }
 function quad(i,s){
   indices[idx++]=i;indices[idx++]=i+s;indices[idx++]=i+1
   indices[idx++]=i+1;indices[idx++]=i+s;indices[idx++]=i+s+1
 }
 let hi=0,wet=0
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
   if(j<n&&i<n){
    if(hq&&j*n+i===shore[hi])hi++
    else if(j*n+i===wetland[wet])wet++
    else quad(k,stride)
   }
   vert(x0+i*step,z0+j*step)
 }
 for(const id of shore){
   const x=x0+id%n*8,z=z0+floor(id/n)*8
   for(let a=0;a<=8;a++)for(let b=0;b<=8;b++){
    if(a<8&&b<8)quad(k,9)
    vert(x+b,z+a)
   }
 }
 for(const id of wetland){
   const x=x0+id%n*8,z=z0+floor(id/n)*8
   for(let a=0;a<=4;a++)for(let b=0;b<=4;b++){
     if(a<4&&b<4)quad(k,5)
     vert(x+b*2,z+a*2)
   }
 }
 if(!land)return
 for(const [start,inc] of [[0,1],[n,stride],[stride*stride-1,-1],[n*stride,-stride]]){
   for(let i=0;i<=n;i++){
     const s=start+inc*i
     for(const down of [0,1]){
      for(let j=0;j<3;j++){xyz[k*3+j]=xyz[s*3+j];col[k*3+j]=col[s*3+j]}
      xyz[k*3+1]-=down*22;water[k]=water[s]
      for(let j=0;j<4;j++)hab[k*4+j]=hab[s*4+j]
      k++
     }
     if(i)quad(k-4,2)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(xyz,3))
 g.setAttribute('color',new T.BufferAttribute(col,3,true))
 g.setAttribute('coverClass',new T.BufferAttribute(hab,4,true))
 g.setAttribute('waterDatum',new T.BufferAttribute(water,1))
 g.setIndex(new T.BufferAttribute(indices,1));surveyNormals(g);surveyBounds(g)
 const m=new T.Mesh(g,asphaltMaterial(material,sg,'terrain'));m.name='Singapore • surface '+step;m.receiveShadow=step<=8
 root.add(m)
}
function release(root){
 root.removeFromParent()
 root.traverse(o=>{
  if(o.geometry&&!o.geometry.userData.keep)o.geometry.dispose()
  if(o.isInstancedMesh)o.dispose()
  if(o.material?.userData?.disposable){o.material.map?.dispose();o.material.dispose()}
 })
}
function drawBuildings(root,sg,features,level,skyline){
 const buildings=level===-2?features.filter(f=>f.h>(skyline?24:48)):features
 if(buildings.length)buildBlock(root,sg,buildings,max(0,level))
}

export class CityRenderer extends SurveyStream{
 constructor(g,{streamIcons=true}={}){
  super(g.sg)
  this.g=g
  const {scene,sg}=g
  this.root=new T.Group();this.root.name='Singapore';this.root.matrixAutoUpdate=false;scene.add(this.root)
  this.districts=new Districts(this.root)
  this.coat=groundCoat(sg)
  this.landmarks=landmarkStream(text=>g.notify(text),sg.compact)
  this.heritage=heritage(this.root,sg,this.landmarks)
  this.pool=poolWater(this.root,g)
  this.icons=buildIcons(this.root,sg,g.p,streamIcons?this.landmarks:null)
  this.plaza=eventPlaza(this.root,g)
  this.furniture=initStreets(sg,scene,this.coat)
  this.ready=Promise.all([...ready,this.furniture?.ready,this.heritage.ready]).then(()=>this.landmarks.prepare(g.p))
  this.air=false
 }
 rebuild(root,tile,level,skyline){
   this.districts.detach(root)
   buildingLayer(root,this.survey,tile,level,skyline,drawBuildings)
   this.districts.attach(root,tile.x,tile.z)
 }
 *layers(job){
   const {g:{sg}}=this,{tile,level,x,z}=job
   const root=job.root=new T.Group()
   root.matrixAutoUpdate=false
   if(tile){
     buildingLayer(root,sg,tile,level,job.skyline,drawBuildings)
     if(level>0&&tile.buildings.length)yield
     if(level>=0)yield* streetLayers(root,sg,tile,level)
   }else surface(sg,root,x,z,level,this.coat)
 }
 discard(root){release(root)}
 drop(root){this.districts.detach(root);release(root)}
 attach(root,x,z){
   this.districts.attach(root,x,z)
   if(root.children.length)this.root.add(root)
 }
 update(force=false){
  const {g}=this,{sg,p}=g
  force=this.advance(p,force)
  const canopy=sg.destruction?.dirtyCanopy
  if(canopy?.size){
    const canopyStart=performance.now()
    for(const id of canopy){
      const resident=this.tiles.get(id)
      const tile=resident?.root.userData.canopyTile
      if(tile&&resident.level>=0)plantTile(resident.root,sg,tile,resident.level)
      canopy.delete(id)
      if(!force&&performance.now()-canopyStart>1.5)break
    }
  }
  this.districts.flush(force)
  surveyGlass(sg,p,g.t,force)
  this.landmarks.update(p)
  this.plaza.update();this.pool(p);this.heritage(p);this.icons?.(p,g.t);this.furniture?.(p,g.t)

 }
}
