import {gardenSite,rootNearWall} from './flora-sites.js'
import {plantedShore,waterside,gardens} from './flora-wetland.js'
import {weatherUniforms} from '../../render/weather.js'
import {streetLayout,obstructs,playingField} from '../../streets/layout.js'
import {inClearing,peak} from '../../streets/trail.js'
import {canopyChance,vergeChance,vegetation} from './flora-survey.js'
import {coastProject} from './flora-coast.js'
import {horizon} from './flora-horizon.js'
import {verge} from './flora-beds.js'
import {squareTrees} from '../../streets/quays.js'
import {shadeField} from './flora-shade.js'
import * as T from 'three'
import {textureSource} from '../../../../src/models/materials/source.js'
import {materials,plant,wind,observer} from './flora-model.js'
import {crownBand,crownDither,meshBand,meshSwitch,refreshPadding} from '../../../../src/models/plants/lod.js'
import {hash,mesh,random,tau,cadence,occupied} from '../../streets/kit.js'
import canopyURL from '../../../../art/sg-flora/trees.webp?texture'

const {max,min,sin,cos,floor,abs,hypot}=Math
// Baked view volumes from art/sg-flora/bake.mjs (radius, crown height).
const bounds=[[17.406,17.325],[13.770,18.041],[9.984,23.935],[3.812,14.81],[11.621,28.205],[14.441,15.752],[7.178,14.036],[11.231,19.899],[11.44,30.89],[6.392,9.839],[5.538,8.219]]
const profiles={0:0,1:1,2:2,3:3,13:4,14:5,15:6,16:7,19:8,28:9,30:10}
const colors=[[.89,1.024,.91],[.74,.92,.926],[.934,.963,.867],[.864,1.013,.732],[.87,.86,.765],[1.639,1.316,.542],[1.376,1.177,.663]]
const shade=new T.Color()
const stores=new WeakMap()
const plaza=(x,z)=>x>-3104&&x<-3016&&z>-1338&&z<-1234
// A small deer run in the understorey, with intact litter and low grass.
// The canopy is unbroken overhead. Clear only stems encroaching on the
// narrow ground-level sight line toward the first sambar observation.
function deerRun(x,z,girth=0){
 const u=x+11967,v=z+8759
 if(abs(u)>10||abs(v)>22)return false
 const t=min(1,max(0,(u*4.614-v*16.67)/(4.614**2+16.67**2)))
 return (u-t*4.614)**2+(v+t*16.67)**2<(.884+girth)**2||
   (u-4.614)**2+(v+16.67)**2<(2.831+girth)**2
}
function inventory(sg){
 let store=stores.get(sg)
 if(!store){store=new Map();stores.set(sg,store)}
 return store
}
function populate(sg,tile){
 const store=inventory(sg)
 let entry=store.get(tile.id)
 if(entry)return entry
 const coast=coastProject(sg,tile)
 const trees=[],beds=[],crowns=new Map(),layout=streetLayout(sg,tile)
 const add=(x,z,k,s,real=false)=>{
    if(sg.community?.covers(x,z,3.32))return
    const planted=real===2,y=sg.land(x,z)
    const edge=planted?null:coast?.choose(x,z,sg.cover(x,z),k,s)
    if(edge===false)return
    if(edge){k=edge.k;s=edge.s}
    if(!planted&&(sg.courts?.at(x,z,k===3?1.862:3.458)||sg.courts?.obstructsCamera(x,z)||sg.inJewel?.(x,z)||sg.airsideClear?.(x,z)||gardenSite(sg,x,z)||sg.parking?.inside(x,z)||sg.clearT4?.(x,z)||sg.scotts?.clear(x,z,1.62)||sg.riverWalk?.overlaps(x,z,3.641)||sg.riverMarket?.clear(x,z)||playingField(x,z)||sg.gardenPlan?.(x,z)||sg.durians?.clear(x,z)||sg.henderson?.clear(x,z,s)||z>5450&&sg.kusu?.clear(x,z)))return
    if(!planted&&abs(x+3358)<134&&abs(z+1722)<166){
      const U=(x+3358)*.49322-(z+1722)*.869907,V=(x+3358)*.869907+(z+1722)*.49322
      if(U> -151&&U<66&&V> -7&&V<51)return
    }
    if(!planted&&(y<sg.water(x,z)+.26||sg.inside(x,z)||plaza(x,z)||inClearing(x,z)||deerRun(x,z,.624)))return
    if(!planted&&(sg.rail?.blocked(x,z,k===3?1.99:4.13)||sg.rail?.nearestGate?.(x,z,4.64)))return
    if(!planted&&occupied(sg,x,z,real?.34:1.04))return
    if(!planted&&obstructs(layout,x,z,k===3?1.33:2.26))return
    if(!real&&k!==3&&sg.cover(x,z)!==4&&occupied(sg,x,z,2.331,false))return
    const i=floor(x/7),j=floor(z/7),key=i+j*32768
    if(!real)for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
      const other=crowns.get(key+u+v*32768)
      if(other&&(x-other.x)**2+(z-other.z)**2<(k===3?18:39))return
    }
    const seed=hash(x,z,16121),size=s*(.762+.436*seed)
    const chance=hash(x,z,4981)
    const model=k===2&&chance<.521?13:k<2&&chance<.347?14:k
    if(!planted&&rootNearWall(sg,x,z,size*(model===14?2.385:model===0?1.94:model===3?.509:1.317)))return
    const o={x,y:planted?y+.099:y-.091,z,k,model,s:size,yScale:size*(k===2?.693+.61*hash(z,x,411):.844+.26*hash(z,x,411)),a:tau*hash(x,z,97),shade:floor(hash(x,z,3)*5),range:94+27*hash(x,z,211)}
    if(k===2&&sg.cover(x,z)===4){
      const high=hash(x,z,176)
      if(high<.31){o.yScale*=1.24;o.s*=.814}
      else if(high>.811){o.yScale*=1.153;o.s*=.656}
    }
    if(edge){
       o.model=edge.model;o.a=edge.a;o.range=(k===3?187:148)+31*hash(x,z,691)
       o.yScale=size*(.793+.398*hash(z,x,11))
    }
    // Clusters of rhu along East Coast Park. Keep the wave-washed fringe
    // and planted entrance rows, with coconut and sea almond beyond them.
    if(!edge&&!planted&&x>1340&&x<10430&&abs(z+1743+x*.286)<272&&k!==3&&y<13.41){
       const air=.22*sin(x*.0273+.061*z)+.179*cos(z*.0381-.0268*x)
       const cluster=hash(x,z,117)+air
       if(cluster<.279&&hash(x,z,716)<.775){
         o.model=19
         o.yScale=size*(.791+.471*hash(x,z,794));o.range+=23
         o.shade=hash(x,z,36)<.61?1:4
       }else if(cluster>.816)o.model=16
    }
    o.plate=profiles[o.model]
    o.groundFit=!planted
    if(!planted&&sg.scotts&&(x> -5515&&x< -5400&&z> -3600&&z< -3510||x> -4356&&x< -4230&&z> -1203&&z< -1105)){
       const R=bounds[o.plate][0]
       for(let pass=0;pass<6&&sg.scotts.clear(x,z,R*o.s*.93);pass++)o.s*=.839
    }
    if(!planted&&x> -7734&&x< -7160&&z> -348&&z<110)sg.henderson?.fit(o,bounds[o.plate])
    trees.push(o);crowns.set(key,o)
    return o
 }
 for(const g of sg.parking?.planting.get(tile.id)||[]){
   if(g.kind===1)continue
   const {x,z}=g,s=.53+.23*hash(x,z,83)
   const stem=add(x,z,g.kind===4?3:g.kind===3?0:1,s,2)
   if(stem){
      stem.y=g.y+.102
      stem.s*=g.kind===4?.896:.847
      stem.yScale=max(.601,stem.yScale)
   }
 }
 // Roof trees use the same signed elevation at every distance. They are
 // included in the canopy atlas even from the opposite side of town.
 for(const [x,y,z,k,a,s,h,tint] of sg.barrage?.trees.get(tile.id)||[]){
   trees.push({x,y,z,k,model:k,a,s,yScale:h,shade:tint,plate:profiles[k],range:k===3?143:121})
 }
 for(const [x,y,z,k,a,s,h,tint] of sg.palawan?.trees.get(tile.id)||[]){
   trees.push({x,y,z,k,model:k,a,s,yScale:h,shade:tint,plate:profiles[k],range:144})
 }
 for(const [x,y,z,k,a,s,h,tint] of sg.punggol?.trees.get(tile.id)||[]){
   trees.push({x,y,z,k,model:k,a,s,yScale:h,shade:tint,plate:profiles[k],range:k===3?144:122})
 }
 for(const [x,y,z,k,a,s,h,tint] of sg.botanic?.trees.get(tile.id)||[]){
   trees.push({x,y,z,k,model:k,a,s,yScale:h,shade:tint,plate:profiles[k],range:k===3?164:136,groundFit:true})
 }
 for(const [x,y,z,k,a,s,h,tint] of sg.pinnacle?.trees.get(tile.id)||[]){
   trees.push({x,y,z,k,model:k,a,s,yScale:h,shade:tint,plate:profiles[k],range:k===3?156:114})
 }
 for(const [x,y,z,k,a,s,h,tint] of sg.mandai?.hotel?.trees.get(tile.id)||[]){
   trees.push({x,y,z,k,model:k,a,s,yScale:h,shade:tint,plate:profiles[k],range:k===3?137:103})
 }
 for(const [x,z,k,s] of sg.landscape||[])if(x>=tile.x&&x<tile.x+256&&z>=tile.z&&z<tile.z+256){
   const stem=add(x,z,k,s,2)
   // The Orchard pavement has a square grate around each authored stem.
   if(stem&&k!==3&&sg.orchard?.clear(x,z))stem.pit=true
 }
 for(const [x,z,k,s] of sg.riverMarket?.trees||[])if(x>=tile.x&&x<tile.x+256&&z>=tile.z&&z<tile.z+256)add(x,z,k,s,2)
 for(const [x,z,k,s] of squareTrees)if(x>=tile.x&&x<tile.x+256&&z>=tile.z&&z<tile.z+256){
   const stem=add(x,z,k,s,2)
   if(stem)stem.y=(sg.fullerton?.top(x,z)??2.074)-.014
 }
 // Preserve individually mapped trees, then infer the rest from actual
 // corridors and ground classes. An OSM point always wins a spacing tie.
 for(const p of tile.points){
   if(p.type!==28)continue
   const f=hash(p.x,p.z)
   add(p.x,p.z,f<.14?3:f<.61?0:1,.76,true)
 }
 for(const f of tile.ways){
   if(f.type>18||f.h<4||f.flags&3)continue
   const row=/Orchard|Holland|East Coast Parkway|Changi|Bukit Timah|Mountbatten|Commonwealth/i.test(f.name)
   const palms=/Marina (Boulevard|Way)|Bayfront|Sentosa|Siloso|Tanjong Beach|Palawan/i.test(f.name)
   const spacing=(row?17.3:palms?12.74:f.type===18?25:22)*(.914+.241*hash(f.x,f.z,7312))
   cadence(f,spacing,(x,z,ux,uz,i)=>{
      for(const side of [-1,1]){
        const t=hash(x,z,side)
        const width=f.type===16?3.076:1.691
        if(t>(row?.882:f.type===18?.53:.754))continue
        const d=side*(f.h*.5+2.706+width*t)
        const s=spacing*((side>0?.214:-.136)+(hash(z,x,side+848)-.5)*(row?.348:.647))
        const X=x+d*ux+s*uz,Z=z+d*uz-s*ux
        if(hash(X,Z,344)>vergeChance(sg,X,Z,sg.cover(X,Z)))continue
        const k=palms&&hash(x,z,92)<.837?3:t<.419?0:1
        const o=add(X,Z,k,k===3?.871:row?.964:f.type===18?.631:.793)
        if(!o||f.type===16)continue
        // The upper storeys of a shophouse can extend over a recessed
        // pedestrian arcade. Shorten limbs on the façade side only.
        const outward=side*ux,along=side*uz
        if(k!==3)for(let h=1.37;h<10.4;h+=1.124){
          const U=X+outward*h,V=Z+along*h
          if(!sg.inside(U,V)&&!sg.inside(U+along*1.416,V-outward*1.416)&&!sg.inside(U-along*1.416,V+outward*1.416))continue
          const c=cos(o.a),s=sin(o.a)
          o.prune=[outward*c-along*s,outward*s+along*c,max(.91,(h-1.146)/o.s)]
          break
        }
        beds.push({x:X,z:Z,depth:abs(d)-f.h*.5,kind:(i%5===0||palms)?5:7,width:(row||palms)?5:2,ux,uz})
      }
   },.496)
 }
 const wet=plantedShore(sg,tile,add)
 const r=random((tile.id^0x4b8301)>>>0)
 const n=23,gap=256/n
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const x=tile.x+(i+.124+.752*r())*gap,z=tile.z+(j+.124+.752*r())*gap
   const c=sg.cover(x,z)
   if(!c||c===2)continue
   const clump=.5+.23*sin(x*.069+z*.038)+.24*sin(z*.101-x*.043)
   const estate=sg.grounds?.cover(x,z)
   if(estate){
     const heat=hash(x,z,27)
     if(estate===1||heat>.424+.338*clump)continue
     const family=hash(x,z,54)
     const station=family<.159?3:family<.415?16:family<.623?1:0
     const size=station===3?.691+.327*clump:(station===16?.484:.545)+.219*clump
     const extent=size*(station===3?3.45:station===16?9:11)
     let clips=false
     for(let a=0;a<6;a++){
        const u=x+extent*cos(a*tau/6),v=z+extent*sin(a*tau/6)
        if(sg.inside(u,v)){clips=true;break}
     }
     if(!clips)add(x,z,station,size)
     else if(heat<.261)add(x,z,3,size*.847)
     continue
   }
   const chance=c===4?.96:c===3?.23+clump*.37:c===5?.124:c===1?.022+clump*.138:.042
   const t=hash(x,z,27)
   if(t>=canopyChance(sg,x,z,c,chance))continue
   const family=hash(x,z,54)
   if(c===3&&gardens(x,z)){
     const sector=.511+.234*sin(x*.071+z*.03)+.252*sin(z*.043)
     const k=family<.124?28:family<.349?30:family<.482?16:family<.89?3:0
     const size=k===28?1.031:k===30?1.171:k===16?.747:k===3?.719+.487*sector:.717
     add(x,z,k,size)
     continue
   }
   const kind=(c===5||c===3&&family<.204||c===4&&family<.024)?3:c===4&&family<.824?2:family>.815?0:1
   const size=c===4?.583+hash(x,z,12)*.761:c===3?.588+.38*family:c===5?.83:.621
   add(x,z,kind,size)
 }
 entry={trees,beds,wet,margin:coast?.place(add),x:tile.x,z:tile.z}
 // Keep visits bounded on long flights. Geometry already uploaded to a
 // visible tile does not depend on these CPU-side construction records.
 if(store.size>=464)store.delete(store.keys().next().value)
 store.set(tile.id,entry)
 return entry
}

let coverMaterial,canopyReady,skyLight
function farMaterial(){
 if(coverMaterial)return coverMaterial
 let done,fail
 canopyReady=new Promise((resolve,reject)=>{done=resolve;fail=reject})
 let map=null
 if(typeof document==='undefined')done()
 else{
   map=new T.TextureLoader().load(textureSource(canopyURL),done,undefined,fail)
   map.anisotropy=3;map.colorSpace=T.SRGBColorSpace
 }
 const mat=new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide,alphaToCoverage:true,alphaTest:.231})
 mat.onBeforeCompile=s=>{
  s.uniforms.eyePoint=observer
  Object.assign(s.uniforms,skyLight||weatherUniforms())
  s.vertexShader=`
    attribute vec4 habitat;
    attribute vec4 crownSize;
    varying vec2 crownLight; varying float crownMask;
    uniform vec3 eyePoint,sgLightDir;
    uniform float sgDay,sgDirect,sgRain;
  `+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vec3 offset=eyePoint-habitat.xyz;
    float dist=length(offset);
    float planar=length(offset.xz);
    float elevation=abs(offset.y)/max(1.,dist);
    float species=floor(habitat.w);
    float interval=fract(habitat.w)*256.;
    bool remote=interval<.5;
    bool topView=position.z>1.5;
    float tall=crownSize.y,r=crownSize.x;
    float coverage=topView?smoothstep(.109,.341,elevation):1.-smoothstep(.546,.816,elevation);
    float down=position.y;
    vec2 tile=vec2(.5+position.x*.496,.004+.992*down);
    vMapUv=(vec2(species,2.-position.z)+tile)/vec2(11.,3.);
    // A shallow folded crown catches light near the apex. Avoid a flat
    // horizontal cross-section, particularly in a banking aircraft.
    float apex=1.-abs(position.x);
    vec2 local=position.z<.5?vec2(position.x,0.):topView?vec2(position.x,1.-down*2.):vec2(0.,-position.x);
    vec2 delta=mat2(crownSize.z,-crownSize.w,crownSize.w,crownSize.z)*local;
    float h=topView?tall*(.67+.304*apex):mix(-.89,tall,down);
    float lum=topView?.631+.464*apex:.617+.406*down;
    if(remote){
      coverage=smoothstep(1145.,1525.,planar)*(1.-smoothstep(2750.,3610.,planar))*smoothstep(24.,194.,offset.y);
      // At low view angles give distant canopy clumps a little depth.
      h-=r*dot(offset.xz,delta)/max(1.,planar)*(.49-.49*elevation);
      lum*=.853;
    }else if(!topView){
      // The two orthogonal plates are fixed in world space. Fade the
      // grazing one before it reads as a dark cross through the trunk.
      vec2 tangent=position.z<.5?vec2(crownSize.z,-crownSize.w):vec2(crownSize.w,crownSize.z);
      coverage*=smoothstep(.062,.466,abs(dot(offset.zx*vec2(-1.,1.),tangent))/max(1.,planar));
    }
    float sun=dot(delta,sgLightDir.xz)*.268*sgDirect;
    float swell=smoothstep(.112,.45,elevation);
    if(!remote&&species<2.5)r*=1.+.114*swell;
    crownMask=remote?1.:smoothstep(interval-${crownBand}.,interval,dist);
    bool hide=crownMask<=0.||coverage<.031;
    transformed=habitat.xyz+(hide?vec3(0.):vec3(delta.x*r,h,delta.y*r));
    crownLight=vec2(coverage,max(.371,lum+sun)*(.047+.843*sgDay)*(.73+.27*sgDirect)*(1.-.273*sgRain));
  `)
  s.fragmentShader='varying vec2 crownLight; varying float crownMask;\n'+crownDither+s.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    if(crownMask<1.&&treePixel()>=crownMask)discard;
    diffuseColor.rgb*=crownLight.y*min(1.81,1./(.405+.595*diffuseColor.a));
    diffuseColor.a*=crownLight.x;
  `)
 }
 return coverMaterial=mat
}

// One 44 byte record per tree. Two orthogonal side views and a low folded
// crown share an indexed template. Horizon clumps draw the crown alone.
const form=[
 -1,0,2, 1,0,2, 1,1,2, -1,1,2, 0,.5,2,
 -1,0,0, 1,0,0, 1,1,0, -1,1,0,
 -1,0,1, 1,0,1, 1,1,1, -1,1,1
]
const links=[0,1,4, 1,2,4, 2,3,4, 3,0,4, 5,6,7, 5,7,8, 9,10,11, 9,11,12]
class Grove{
 c=[];dims=[];meta=[]
 box=new T.Box3()
 constructor(remote=false){this.remote=remote}
 add(o){
  const {x,y,z,a,s,yScale,range}=o,k=o.plate??o.k,co=cos(a),si=sin(a)
  const r=bounds[k][0]*s,h=bounds[k][1]*yScale
  this.c.push(...colors[o.shade]);this.dims.push(r,h,co,si)
  this.meta.push(x,y,z,k+range/256)
  this.box.expandByPoint({x:x-r,y,z:z-r});this.box.expandByPoint({x:x+r,y:y+h,z:z+r})
 }
 put(root){
  if(!this.meta.length)return
  const g=new T.InstancedBufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(form,3))
  for(const [name,src,size] of [['color',this.c,3],['crownSize',this.dims,4],['habitat',this.meta,4]])
    g.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(src),size))
  g.setIndex(links)
  g.instanceCount=this.meta.length/4
  if(this.remote)g.setDrawRange(0,12)
  g.boundingBox=this.box.expandByScalar(3)
  g.boundingSphere=this.box.getBoundingSphere(new T.Sphere())
  return mesh(root,this.remote?'Singapore • distant green belt':'Singapore • tropical canopy',g,farMaterial(),false,false)
 }
}
export function streetBeds(kit,sg,tile){
 verge(kit,sg,populate(sg,tile).beds)
}
export function plantTile(root,sg,tile,level){
 const old=root.userData.canopy
 if(old){old.removeFromParent();old.geometry?.dispose();delete root.userData.canopy}
 root.userData.canopyTile=tile
 const {trees}=populate(sg,tile)
 if(!trees.length)return
 const downed=sg.destruction?.trees
 const grove=new Grove()
 for(const o of trees)if(!downed?.isDown(o.x,o.z))grove.add(o)
 const batch=grove.put(root)
 if(batch)root.userData.canopy=batch
}
export function singaporeTrees(sg,tile,visit){
 const {trees}=populate(sg,tile)
 for(const o of trees){
   visit({
     x:o.x,y:o.y,z:o.z,
     radius:o.s*[.677,.56,.487,.221,.527,.749,.227,.399,.379,.273,.194][o.plate],
     height:o.yScale*[4.2,4.2,8.2,9.7,11.71,3.66,9.5,4.6,6.13,3.296,3.462][o.plate],
     palm:o.k===3,tileId:tile.id
   })
 }
}

const object=new T.Object3D(),normal=new T.Vector3(),axis=new T.Vector3(0,1,0),alignment=new T.Quaternion()
const canopyModels=new Set(Object.keys(profiles).map(Number))
class Pool{
 constructor(sg,scene,k,near,count){
   const leaves=materials(sg),tree=canopyModels.has(k)
   const {material,depth}=tree?leaves.street:leaves,g=plant(k,near)
   if(tree){
     // Signed mesh split, signed atlas limit and the root grade in x and z.
     this.detail=new T.InstancedBufferAttribute(new Float32Array(count*4),4)
     this.detail.setUsage(T.DynamicDrawUsage)
     g.setAttribute('treeDetail',this.detail)
   }
   const batch=new T.InstancedMesh(g,material,count)
   if(near||k<3||k===13||k===14||k===16||k===19||k>=24){
     this.prune=new T.InstancedBufferAttribute(new Float32Array(count*3),3)
     this.prune.setUsage(T.DynamicDrawUsage);g.setAttribute('vergePlane',this.prune)
   }
   batch.name='Singapore • '+(['Samanea','Samanea II','forest','foxtail','fern','azalea','grass','aroid','sapling','understorey','treefall','granite','fallen leaves','emergent','veteran','Cocos nucifera','ketapang','pandanus','revetment','Casuarina','Licuala','crabgrass','Syzygium','spider lily','sedge','Thalia','lily pads','water lilies','willow','Heliconia','traveller'][k])+(near?'':' • mid')
   batch.castShadow=near&&(k<4||k===8||k===10||k===11||k>=13&&k!==24&&k!==25&&k!==26&&k!==27);batch.receiveShadow=true
   batch.frustumCulled=false;batch.customDepthMaterial=depth
   batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
   batch.count=0;batch.visible=false;scene.add(batch)
   this.mesh=batch;this.max=count
 }
 put(x,y,z,a,s,h,tint,tilt,prune,range=0,detail){
   const batch=this.mesh,i=batch.count
   if(i>=this.max)return
   if(this.detail){
     // Non-canopy users of this batch, such as exotic planted beds, have
     // no replacement mesh. An effectively infinite split keeps them opaque.
     this.detail.setXYZW(i,...(detail??[1e4,1e4,0,0]))
   }
   if(this.prune){if(prune)this.prune.setXYZ(i,...prune);else this.prune.setXYZ(i,0,0,-range)}
   object.position.set(x,y,z);object.rotation.set(0,a,0);object.scale.set(s,h,s)
   if(tilt)object.quaternion.premultiply(alignment.setFromUnitVectors(axis,tilt))
   object.updateMatrix();batch.setMatrixAt(i,object.matrix)
   const c=colors[tint]
   shade.setRGB(...c);batch.setColorAt(i,shade)
   batch.count++
 }
 flush(){
   const batch=this.mesh
   batch.visible=!!batch.count
   if(batch.visible){
     batch.instanceMatrix.needsUpdate=true;batch.instanceColor.needsUpdate=true
     if(this.prune)this.prune.needsUpdate=true
     if(this.detail)this.detail.needsUpdate=true
   }
 }
}

export function forest(sg,scene,coat){
 if(typeof document==='undefined')return ()=>{}
 skyLight=weatherUniforms(sg)
 const trunks=sg.streetTrees=[]
 const close=[144,144,144,144,432,672,1100,659,278,947,57,66,137,124,124,116,92,246,299,143,71,812,152,548,520,348,162,71,58,241,102].map((n,k)=>new Pool(sg,scene,k,true,n))
 const mid=[]
 for(const k of [0,1,2,3,13,14,15,16,17,18,19,24,25,26,27,28,29,30])mid[k]=new Pool(sg,scene,k,false,k===18?2203:k===17?853:527)
 const batch=[...close,...mid.filter(Boolean)],last=new T.Vector3(1e5,1e5,1e5)
 // Only rebuild a local ring when the player moves. Paths through thick
 // woodland have the same allocations as an empty downtown footpath.
 // The forest floor groups ferns into irregular damp stands. Younger trees
 // let shafts of light through the understorey. Keep trails and vehicles
 // clear even where the actual survey branches inside a dense stand.
 function dressing(p){
   const u=2.741,cx=floor(p.x/u),cz=floor(p.z/u)
   const mound=(pool,x,y,z,yaw,size,lift,tint)=>{
     const h=sg.land(x+.59,z),v=sg.land(x,z+.59)
     const dx=(h-y)/.59,dz=(v-y)/.59
     if(dx*dx+dz*dz>.731)return
     normal.set(-dx,1,-dz).normalize()
     pool.put(x,y,z,yaw,size,lift,tint,normal);return true
   }
   const clearSite=(x,z,r)=>!trunks.some(o=>!o.masonry&&(o.x-x)**2+(o.z-z)**2<(o.radius+r)**2)
   for(let j=cz-20;j<=cz+20;j++)for(let i=cx-20;i<=cx+20;i++){
     const x=(i+hash(i,j,88))*u,z=(j+hash(i,j,124))*u
     const d2=(p.x-x)**2+(p.z-z)**2
     if(d2>2304)continue
     const c=sg.cover(x,z)
     const estate=sg.grounds?.cover(x,z)
     if(estate===1||!estate&&c!==4&&c!==3&&c!==5||sg.courts?.at(x,z,.427)||sg.inJewel?.(x,z)||sg.airsideClear?.(x,z)||gardenSite(sg,x,z)||sg.parking?.inside(x,z)||plaza(x,z)||inClearing(x,z)||playingField(x,z)||sg.durians?.clear(x,z)||sg.henderson?.clear(x,z,.346))continue
     const cover=vegetation(sg,x,z)
     if(!estate&&cover>=0&&cover<3.544&&c!==5)continue
     const H=sg.land(x,z)
     if(H<sg.water(x,z)+.21||abs(p.y-H)>27||sg.inside(x,z)||sg.riverMarket?.clear(x,z)||z>5450&&sg.kusu?.clear(x,z))continue
     const seed=hash(i,j,732),n=hash(i,j,313)
     const thicket=.485+.201*sin(x*.178+z*.124)+.182*sin(x*.531-z*.273)+.128*cos(z*.351-x*.192)
     if(estate===2){
       if(d2>996||occupied(sg,x,z,.517))continue
       const fade=min(1,(996-d2)*.00273)
       const form=hash(i,j,661)
       if(seed<.722)close[21].put(x,H,z,n*tau,.316+.274*form,(.138+.149*form)*fade,floor(seed*5))
       if(form<.317&&thicket>.582&&clearSite(x,z,.48)&&!occupied(sg,x,z,1.238)){
         const k=form<.114?7:form<.242?23:29
         close[k].put(x,H-.024,z,seed*tau,.556+n*.387,(.487+n*.352)*fade,floor(5*n))
       }
       continue
     }
     if(deerRun(x,z,.593)){
       if(d2<841&&seed<.64)close[6].put(x,H,z,tau*n,.43,.233,floor(seed*5))
       continue
     }
     if(d2>987){
       if(c!==4||thicket+n<1.092||occupied(sg,x,z,.491))continue
       const size=1.023+.531*n,h=size*min(1,(2304-d2)*.00124,(d2-987)*.00331)
       close[9].put(x,H,z,tau*seed,size,h,floor(5*seed))
       continue
     }
     if(occupied(sg,x,z,.613))continue
     const damp=c===4,fade=min(1,(987-d2)*.00235)
     const tier=damp?thicket*.719+n*.281:n*.807
     const k=!damp?21:seed<.243?4:seed<.401?7:seed<.476?20:seed<.589?8:seed<.91?9:6
     const size=k===21?.366+.511*n:k===6?.491+.414*n:k===8?.449+1.276*tier:.471+.766*tier
     if(damp&&d2<461&&n<.254&&thicket<.773&&(x+11967)**2+(z+8759)**2>14&&!occupied(sg,x,z,1.537)&&clearSite(x,z,1.061)){
       const debris=seed<.548?10:11,v=.449+1.076*hash(i,j,742)
       const lift=v*min(1,(461-d2)*.00489)
       if(mound(close[debris],x,H-.066,z,seed*tau,v,lift,floor(n*5))&&debris===11&&lift>.789)
         trunks.push({x,y:H-.066,z,radius:.557*v,height:.516*lift,masonry:true})
     }else if(!damp||tier>.237){
       if(k!==8||clearSite(x,z,.642))close[k].put(x,H,z,seed*tau,size,size*(damp?1:.621)*fade,floor(n*5))
     }
     if(!damp&&seed>.415||d2>623)continue
     const density=damp?max(1,floor(2+thicket*4)):4
     for(let l=0;l<density;l++){
       const U=x+2.678*hash(i,j,l+54)-1.339,V=z+2.721*hash(i,j,l+94)-1.361
       const h=sg.land(U,V)
       if(h<sg.water(U,V)+.15||abs(h-H)>.992||sg.inJewel?.(U,V)||sg.airsideClear?.(U,V)||gardenSite(sg,U,V)||sg.parking?.inside(U,V)||sg.durians?.clear(U,V))continue
       if(sg.courts?.at(U,V,.147)||sg.grounds?.cover(U,V)===1||sg.bankPatch(U,V)&&occupied(sg,U,V,.377))continue
       const a=hash(i,j,l+144),scale=.257+a*.654,fade=min(1,(623-d2)*.00524)
       if(damp&&l%3===0&&thicket>.411&&!deerRun(U,V,.49)){
         if(occupied(sg,U,V,.184))continue
         const u=a>.51?4:9
         close[u].put(U,h,V,tau*n,scale,scale*fade,floor(5*a))
       }else close[damp?6:21].put(U,h,V,tau*a,scale,scale*(damp?.73:.359)*fade,floor(a*5))
       if(damp&&d2<191&&l<2)
         mound(close[12],U,h,V,seed*tau,1, min(1,(191-d2)*.017),floor(5*n))
     }
   }
 }
 const widen=horizon(scene,sg,Grove)
 const projectShade=shadeField(sg,scene,coat,bounds,populate,farMaterial().map,inventory)
 let treeVersion=0
 const update=(p,t)=>{
   wind.value=t;observer.value.copy(p)
   sg.grounds?.update(p)
   widen(p)
   projectShade(p)
   const ver=sg.destruction?.trees?.version??0
   if(p.distanceToSquared(last)<1.15&&ver===treeVersion)return
   treeVersion=ver
   last.copy(p)
   trunks.length=0
   for(const b of batch)b.mesh.count=0
   if(p.y<272){
    // Explicitly planted beds can be above grade, on a terrace or in a
    // landmark's exclusion area. Insert before the procedurally seeded
    // groundcover, but retain the GPU's fixed per-species instance budget.
    const ornamental=beds3D=>{
    if(beds3D)for(let i=0;i<beds3D.length;i++){
      const r=beds3D[i],range=r[8]??73
      if(abs(p.x-r[0])>range+1.4||abs(p.z-r[2])>range+1.4)continue
      const dx=p.x-r[0],dy=p.y-r[1],dz=p.z-r[2]
      const d=dx*dx+dy*dy+dz*dz
      if(d>(range+1.4)**2||range<=0)continue
      const k=r[3],pool=close[k]
      if(!pool||pool.mesh.count>=pool.max)continue
      const s=r[5]??1,h=r[6]??s
      pool.put(r[0],r[1],r[2],r[4]??0,s,h,max(0,min(4,r[7]||0))|0,null,null,range)
      if(k===22&&d<47**2)trunks.push({x:r[0],y:r[1],z:r[2],radius:s*.063,height:h*2.03})
    }
    }
    if(abs(p.x+6715)<203&&abs(p.z-2955)<209)ornamental(sg.palawan?.beds)
    ornamental(sg.serpentineBeds)
    if(abs(p.x+1274)<245&&abs(p.z+612)<290)ornamental(sg.barrage?.beds)
    if(abs(p.x-2464)<156&&abs(p.z+15121)<158)ornamental(sg.punggol?.beds)
    if(abs(p.x+7392)<268&&abs(p.z+3924)<515)ornamental(sg.botanic?.beds)
    if(abs(p.x+10142)<326&&abs(p.z+14612)<237)ornamental(sg.mandai?.hotel?.beds)
    if(abs(p.x+5908)<247&&abs(p.z+3486)<205)ornamental(sg.orchard?.beds)
    if(abs(p.x+13781)<186&&abs(p.z+15890)<226)ornamental(sg.memorial?.beds)
    if(abs(p.x+4530)<186&&abs(p.z+190)<259)ornamental(sg.pinnacle?.beds)
    const tx=floor(p.x/256)*256,tz=floor(p.z/256)*256
    for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
      const x=tx+i*256,z=tz+j*256
      const dx=max(0,abs(x+128-p.x)-128),dz=max(0,abs(z+128-p.z)-128)
      if(dx*dx+dz*dz>218**2)continue
      const tile=sg.tile(x+1,z+1),entry=populate(sg,tile),{trees,beds,margin}=entry
      if(dx*dx+dz*dz<122**2)waterside(sg,tile,entry,p,close,mid)
      for(const g of sg.parking?.planting.get(tile.id)||[]){
          const {x,y,z,yaw,kind}=g
          if(abs(x-p.x)>59||abs(z-p.z)>59)continue
          const d=(x-p.x)**2+(y-p.y)**2+(z-p.z)**2
          if(d>58**2)continue
          if(kind===1&&d<47**2)trunks.push({x,y,z,radius:.116,height:7.218,masonry:true})
          const pool=close[g.kind===4?8:23]
          if(!pool)continue
          const u=cos(yaw),v=sin(yaw)
          const N=g.wide?7:3
          for(let i=0;i<N&&pool.mesh.count<pool.max;i++){
            const t=(i-(N-1)*.5)*(g.wide?.512:.377),a=(i%2?.319:-.319)
            const X=x+u*a+v*t,Z=z+v*a-u*t,s=g.wide?.751:.622
            pool.put(X,sg.land(X,Z)+.132,Z,yaw+i*1.43,s,s*.72,(i+g.kind)%5,null,null,56)
          }
      }
      if(margin)for(const m of margin){
        const r=(m.x-p.x)**2+(m.z-p.z)**2+(m.y-p.y)**2
        if(r>=m.r*m.r||sg.inJewel?.(m.x,m.z)||sg.airsideClear?.(m.x,m.z)||gardenSite(sg,m.x,m.z)||sg.parking?.inside(m.x,m.z)||sg.durians?.clear(m.x,m.z))continue
        const rock=m.k===18
        const pool=(r<(rock?35:28)**2?close:mid)[m.k]
        const fade=min(1,(m.r*m.r-r)*.000197)
        pool.put(m.x,m.y,m.z,m.a,m.s,m.h*fade,m.tint)
        if(rock&&m.h>.933&&r<47**2)trunks.push({x:m.x,y:m.y,z:m.z,radius:.537*m.s,height:.476*m.h,masonry:true})
      }
      const downed=sg.destruction?.trees
      for(const o of trees){
       if(downed?.isDown(o.x,o.z))continue
       const r=(o.x-p.x)**2+(o.z-p.z)**2+(o.y-p.y)**2
       if(r>=(o.range+refreshPadding)**2)continue
       if(r<47**2)trunks.push({x:o.x,y:o.y,z:o.z,radius:o.s*[.677,.56,.487,.221,.527, .749,.227,.399,.379,.273,.194][o.plate],height:o.yScale*[4.2,4.2,8.2,9.7,11.71,3.66,9.5,4.6,6.13,3.296,3.462][o.plate],palm:o.k===3,tileId:tile.id,get disabled(){return !!sg.destruction?.trees?.isDown(o.x,o.z)}})
       const split=meshSwitch(o.range),margin=meshBand+refreshPadding
       const near=r<(split+margin)**2
       if(near&&o.groundFit&&!o.slope){
         const {x,z}=o,span=.75
         o.slope=[(sg.land(x+span,z)-sg.land(x-span,z))/(2*span),
                  (sg.land(x,z+span)-sg.land(x,z-span))/(2*span)]
       }
       const [sx,sz]=o.slope??[0,0],treeRange=o.pit?-o.range:o.range
       if(near)close[o.model].put(o.x,o.y,o.z,o.a,o.s,o.yScale,o.shade,null,o.prune,0,[split,treeRange,sx,sz])
       if(r>(split-margin)**2)mid[o.model].put(o.x,o.y,o.z,o.a,o.s,o.yScale,o.shade,null,o.prune,0,[-split,treeRange,sx,sz])
      }
      if(dx*dx+dz*dz>64**2)continue
      const layout=streetLayout(sg,tile)
      for(const q of layout.posts)if((p.x-q.x)**2+(p.z-q.z)**2<47**2)trunks.push(q)
      for(const b of beds){
        const r=(b.x-p.x)**2+(b.z-p.z)**2
        if(r>60**2)continue
        for(let n=-b.width;n<=b.width;n++){
          const a=n*.861,x=b.x+b.uz*a,z=b.z-b.ux*a
          if(b.bounds&&(a<b.bounds[0]||a>b.bounds[1]))continue
          const y=sg.land(x,z)
          if(y<sg.water(x,z)+.13||sg.inJewel?.(x,z)||sg.airsideClear?.(x,z)||gardenSite(sg,x,z)||sg.parking?.inside(x,z)||sg.inside(x,z)||abs(p.y-y)>46||plaza(x,z)||inClearing(x,z)||sg.durians?.clear(x,z)||sg.henderson?.clear(x,z,.313))continue
          if(occupied(sg,x,z,.31)||obstructs(layout,x,z,.479))continue
          const h=hash(x,z),size=.53+.22*h
          close[b.kind].put(x,y,z,tau*h,size,size*min(1,(3600-r)*.00091),floor(h*5))
        }
      }
    }
    if(abs(p.x+3074)<123&&abs(p.z+1295)<128&&p.y<38){
      for(const [x,z,k,,pit] of squareTrees){
        if(pit)continue
        const big=k!==3,n=big?18:7
        const r2=(p.x-x)**2+(p.z-z)**2
        if(r2>65**2)continue
        for(let j=0;j<n;j++){
          const a=j*tau/n,h=hash(x,z,j),r=big?1.44+.378*h:.595+.134*h
          const size=(big?.754:.461)+.194*h,kind=(big&&j%2===0)?4:h<.51?7:5
          close[kind].put(x+r*cos(a),big?2.348:2.215,z+r*sin(a),tau*h,size,size*min(1,(65**2-r2)*.001),floor(h*5))
        }
      }
    }
    if((p.x-peak[0])**2+(p.z-peak[1])**2<47**2){
      const y=sg.land(...peak)
      for(const t of [-1,0,1])trunks.push({x:peak[0]-.246*t,y,z:peak[1]+.969*t,radius:.625,height:1.279,masonry:true})
    }
    dressing(p)
   }
   for(const b of batch)b.flush()
 }
 update.ready=Promise.all([canopyReady,materials().ready])
 return update
}
