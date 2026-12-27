// The OSM outlines of the display buildings and the outer pier rings
// remain distinct. A solid floor, curved walk and two moving glass doors
// make the north and south pavilions reachable directly from the promenade.
import * as T from 'three'
import {unzlibSync} from 'three/addons/libs/fflate.module.js'
import * as north from '../../art/sg-resort/island-north.js'
import * as south from '../../art/sg-resort/island-south.js'
import {blockUniforms,blockVertex,blockWorld,blockFragment} from '../buildings/glass.js'
import {sections} from './model.js'
import {greenery} from './index.js'
import {placeSurvey} from './garden.js'
import {weatherUniforms} from '../../render/weather.js'
const installed=new WeakMap()
const {sin,cos,abs,hypot,min,max}=Math
const clamp=t=>min(1,max(0,t))
function fitted(site,sg,data){
 let set=installed.get(sg)
 if(!set){set=new Set();installed.set(sg,set)}
 if(set.has(data))return
 set.add(data)
 const ad=data.site
 placeSurvey(site,sg,f=>f.name===ad.name,86,data.volumes)
 for(const f of sg.ways)if(f.flags&32&&abs(f.left-ad.bounds[0])<.21&&abs(f.top-ad.bounds[2])<.21){
   f.civic=ad.name
   f.civicY=()=>2.073
 }
}
const fields=new WeakMap()
const joined=new WeakSet()
function forumColours(mesh){
 // The Blender palette is per face. Average coincident vertices on the
 // front of this one display to restore the soft colour transitions.
 const g=mesh.geometry
 if(joined.has(g))return
 joined.add(g)
 const {position:p,color:c}=g.attributes
 const map=new Map()
 for(let i=0;i<p.count;i++){
   if(p.getY(i)<3.334||Math.hypot(p.getX(i),p.getZ(i))<9.33)continue
   const key=p.getX(i)+' '+p.getY(i)+' '+p.getZ(i)
   let q=map.get(key)
   if(!q){q=[];map.set(key,q)}
   q.push(i)
 }
 for(const q of map.values())if(q.length>1){
   let r=0,g=0,b=0
   for(const i of q){r+=c.getX(i);g+=c.getY(i);b+=c.getZ(i)}
   for(const i of q)c.setXYZ(i,r/q.length,g/q.length,b/q.length)
 }
 c.needsUpdate=true
}
function underFurniture(data,kind){
 let lookup=fields.get(data)
 if(!lookup){lookup={};fields.set(data,lookup)}
 if(lookup[kind])return lookup[kind]
 const record=data.shading.find(([key])=>key===kind)
 if(!record)return null
 const [key,w,h,x,z,u,v,body]=record
 const pixels=unzlibSync(Uint8Array.from(atob(body),x=>x.charCodeAt(0)))
 const field=new T.DataTexture(pixels,w,h,T.RedFormat)
 field.generateMipmaps=true
 field.minFilter=T.LinearMipmapLinearFilter
 field.magFilter=T.LinearFilter
 field.needsUpdate=true
 const {site:{X,Z,name}}=data
 return lookup[kind]={field,rect:new T.Vector4(x+X,z+Z,1/u,1/v),
        caption:name+' / '+key,top:key==='shop'?2.094:8.339}
}
const radiant=new WeakMap()
function household(base,level,cloth=false,field=null){
 let works=radiant.get(base)
 if(!works){works=new Map();radiant.set(base,works)}
 const key=level+' / '+cloth+' / '+(field?.caption||'ambient')
 if(works.has(key))return works.get(key)
 const m=base.clone()
 m.customProgramCacheKey=()=> 'Marina / cabinet diffuse / '+key
 m.onBeforeCompile=s=>{
   base.onBeforeCompile(s)
   if(field){
      s.fragmentShader='uniform sampler2D sgShopAO; uniform vec4 sgShopRect; uniform float sgShopY;\n'+s.fragmentShader
      s.uniforms.sgShopAO={value:field.field}
      s.uniforms.sgShopRect={value:field.rect}
      s.uniforms.sgShopY={value:field.top}
   }
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 softbox=vec3(.965,.791,.583);
     float az=clamp(.5+.5*inverseTransformDirection(normal,viewMatrix).y,.0,1.);
     float pool=.744+.256*az;
     vec3 bounce=diffuseColor.rgb*softbox*pool*${level.toFixed(4)};
     float cone=.755+.245*(.5+.5*cos(worldBlock.x*.75+worldBlock.z*.64));
     outgoingLight+=bounce*mix(${level>.9?'(.397+.067*az)':'.147'},cone*${cloth?'1.669':'1.'},sgNight);
     ${field?`
        vec2 uvShop=(worldBlock.xz-sgShopRect.xy)*sgShopRect.zw;
        float contact=texture2D(sgShopAO,uvShop).r;
        float onSurface=1.-smoothstep(.05,.21,abs(worldBlock.y-sgShopY));
        outgoingLight*=mix(1.,contact,onSurface);
     `:''}
     #include <opaque_fragment>
   `)
   // Shared resort surfaces store reflectivity in the framebuffer's
   // alpha channel. The gauze is a translucent draw, with its own alpha.
   if(cloth)s.fragmentShader=s.fragmentShader.replace(/}\s*$/,'gl_FragColor.a=opacity;\n}')
 }
 works.set(key,m)
 return m
}
function glazing(sg,clear=false,field=false){
 const glass=new T.MeshPhongMaterial({side:T.DoubleSide,color:0x77aeb2,specular:0x9db2b9,
     shininess:128,transparent:true,depthWrite:false,opacity:.279})
 glass.forceSinglePass=true
 glass.customProgramCacheKey=()=> 'Marina / anti-solar '+clear+field
 glass.onBeforeCompile=s=>{
    blockUniforms(s,sg)
    s.vertexShader=blockVertex+s.vertexShader.replace('#include <project_vertex>',`
       #include <project_vertex>
       ${blockWorld}
    `)
    s.fragmentShader=blockFragment+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 view=normalize(vViewPosition);
      vec3 ws=inverseTransformDirection(normal,viewMatrix);
      vec3 reflected=reflect(-normalize(cameraPosition-worldBlock),ws);
      vec3 sky=reflectedGlazing(reflected,worldBlock,length(vViewPosition),.53);
      float angle=1.-abs(dot(normal,view));
      float fresnel=.64*pow(angle,2.81);
      float glimmer=pow(max(0.,dot(reflected,sgLightDir)),246.);
      vec3 backing=mix(vec3(.078,.153,.167),vec3(.132,.087,.053),sgNight);
      outgoingLight=mix(outgoingLight*.261+backing*.298,sky*vec3(.784,.949,1.063),.531+.39*fresnel);
      outgoingLight+=glimmer*sgSunTint*sgDirect*.842;
      diffuseColor.a=${clear?'.095+.16*fresnel':field?'.367+.524*fresnel+.151*smoothstep(6.,17.87,worldBlock.y)':'.477+.471*fresnel'};
      diffuseColor.a*=1.-.276*sgNight;
      #include <opaque_fragment>
    `)
 }
 return glass
}
function uplights(base,sg){
 const m=base.clone()
 m.customProgramCacheKey=()=> 'Apple / planter uplight'
 m.onBeforeCompile=s=>{
   base.onBeforeCompile(s)
   s.uniforms.sgPavilionNight=weatherUniforms(sg).sgNight
   s.fragmentShader='uniform float sgPavilionNight;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 q=rindPoint.xz;
    float lamp=1.-smoothstep(.79,3.116,abs(length(q)-11.98));
    float up=.23+.37*lamp;
    outgoingLight+=sgPavilionNight*diffuseColor.rgb*vec3(.95,.807,.581)*up;
    #include <opaque_fragment>
   `)
 }
 return m
}
function pavilion(root,sg,data){
 fitted(root,sg,data)
 const {geometry,palette,door}=data
 const dome=data===south
 const parts=sections(root,sg,geometry,palette)
 const glass=glazing(sg,false,dome),light=glazing(sg,true)
 const glow=new T.MeshBasicMaterial({vertexColors:true,color:0xfef4dd,side:T.DoubleSide})
 const sign=new T.MeshBasicMaterial({vertexColors:true,color:0xfffdf2,side:T.DoubleSide})
 const leaves=[]
 for(const m of root.children){
    const group=m.name.split(' / ')[0]
    if(m.name.endsWith('clear glass')){
       m.material=light;m.renderOrder=2;m.receiveShadow=false
    }else if(m.name.endsWith('solar glass')){
       m.material=glass;m.renderOrder=3;m.receiveShadow=false
    }else if(group==='Cloth'){
       m.material=household(m.material,dome?.92:.856,!dome)
       if(!dome){
          m.material.transparent=true;m.material.opacity=.71
          m.material.depthWrite=false;m.material.forceSinglePass=true
          m.renderOrder=1
       }
    }else if(group==='Warm LED')m.material=glow
    else if(group==='Opal'||group==='Colour LED'){
       m.material=sign
       if(dome&&group==='Colour LED')forumColours(m)
    }
    else if(group==='Cabinet'){
      const field=m.name.endsWith('floor structure')?underFurniture(data,'loft'):null
      m.material=household(m.material,.587,false,field)
    }else if(group==='Island'){
      const field=m.name.endsWith('footbridge')?underFurniture(data,'shop'):null
      m.material=household(m.material,.297,false,field)
    }
    if(group.endsWith('leaf'))leaves.push([m,group==='West leaf'?-1:1])
 }
 const garden=data.trees.length?greenery(root,data.trees,true):null
 const x=door.x+root.position.x,z=door.z+root.position.z
 const c=cos(door.yaw),s=sin(door.yaw)
 let opening=0,last=-1,litTrees=false
 function update(d,t,p){
   for(const {mesh,span} of parts)mesh.visible=d<span+(mesh.visible?13:0)
   if(garden)garden.visible=d<363
   if(garden&&!litTrees&&garden.children.length){
      for(const plant of garden.children)plant.material=uplights(plant.material,sg)
      litTrees=true
   }
   const delta=last<0?0:clamp(t-last)
   last=t
   const dist=hypot(p.x-x,p.z-z,(p.y-2.074)*.93)
   const target=dist<(opening>.821?5.423:4.614)?1:0
   const amount=min(1,max(0,delta)*(target?2.175:1.419))
   opening+=min(amount,max(-amount,target-opening))
   const shift=opening*opening*(3.-2.*opening)*door.width*.481
   for(const [m,k] of leaves)m.position.set(k*c*shift,0,k*s*shift)
 }
 return update
}
export function buildIslands(add){
 for(const data of [north,south]){
    const {name,X,Z}=data.site
    add(name,X,Z,0,0,(root,sg)=>pavilion(root,sg,data),1950)
 }
}
