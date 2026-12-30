// Isolated renderer check. The production player and city placement have
// separate journeys. Run with CITYPATCH_BROWSER=chromium node test/xian-canopy.mjs.
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {launch} from './launch.mjs'
import {groves} from '../cities/xian/canopy/placement.js'
import {key} from '../src/engine/survey/data.js'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'

// Two neighbouring parcels share a rotated grid. Walk queries can load
// the adjacent tile first without duplicating trunks or moving a row.
function plot(x,z,height,zone,biome,shore=31.75,soil){
  const tile=(a,b)=>{
    const i=Math.floor(a/256),j=Math.floor(b/256)
    return {x:i*256,z:j*256,id:key(i,j),points:[]}
  }
  const data={tile,land:()=>height,grade:()=>height,zone:()=>zone,cover:()=>3,
    region:{biome:()=>biome},shore:{signed:()=>shore},
    walls:new Map(),lines:new Map(),bridges:new Map(),points:[],places:[]}
  if(soil)data.cuihua={tiles:new Set([tile(x,z).id]),soil}
  const spawn={x:x+63,z:z+85}
  const grove=groves(data,{spawn,stops:[]},[])
  const stand=u=>grove.stand(tile(u,z)).filter(p=>p.radius)
  const stems=stand(x)
  assert.ok(stems.every(p=>p.radius<=.59&&Math.hypot(p.x-spawn.x,p.z-spawn.z)>6))
  const brush=grove.stand(tile(x,z)).filter(p=>p.origin==='brush')
  return {stems,brush,stand,trunks:grove.trunks}
}

const orchard=plot(20992,8704,680,8,4)
const next=orchard.stand(21248)
assert.ok(orchard.stems.length>1000&&orchard.stems.every(p=>p.kind==='fruit'&&p.h<6.2))
let across=0
for(const a of orchard.stems)if(a.x>21242){
  for(const b of next){
    const dx=b.x-a.x,dz=b.z-a.z
    if(dx*dx+dz*dz>=36)continue
    const axis=Math.atan2(dz,dx)*180/Math.PI
    assert.ok(Math.abs(axis-26)<6,'Bailuyuan fruit rows changed direction at the tile boundary')
    assert.ok(orchard.trunks(a.x,a.z,1,b.x,b.z).includes(b),'Missing trunk ahead of the visible tile')
    across++
  }
}
assert.ok(across>12)
const mountain=shore=>plot(6144,30720,1180,7,1,shore)
assert.equal(mountain(31.75).brush.length,0,'Bank shrubs covered the whole mountain')
assert.ok(mountain(15).brush.length>100,'No bank shrubs above the lake')
// A cut beside a steep trail can leave the rendered soil two metres
// below a root. Correct the base without moving the collision surface.
const cut=plot(6144,30720,1180,7,1,15,()=>1178)
assert.ok(cut.stems.length>570&&cut.stems.every(p=>p.foot===1178&&p.y===1180))
assert.ok(cut.brush.every(p=>p.foot===1178&&p.y===1180))
const hill=(h,b)=>plot(6144,30720,h,7,b).stems
const lower=hill(1180,1),upper=hill(2480,1),outcrop=hill(1180,15)
assert.ok(lower.length>570&&outcrop.length<lower.length*.26)
assert.ok(lower.filter(p=>p.kind==='oak').length>lower.length*.5)
assert.ok(upper.filter(p=>p.kind==='pine').length>upper.length*.5)

const folder='test/output/xian-canopy/'
mkdirSync(folder,{recursive:true})
const rock='data:image/jpeg;base64,'+readFileSync('art/surfaces/rock.jpg').toString('base64')
const bundle=await build({
  stdin:{contents:`
    export * as T from 'three'
    export {drawCanopy,canopyReady} from './cities/xian/canopy/render.js'
    export {weather} from './src/models/atmosphere/weather.js'
    export {forestEdge} from './cities/xian/canopy/edge.js'
    export {growthPhase} from './cities/xian/canopy/year.js'
    export {season} from './cities/xian/render/climate.js'
  `,resolveDir:process.cwd()},
  bundle:true,write:false,format:'iife',globalName:'canopy',target:'es2022',
  loader:{'.webp':'dataurl','.jpg':'dataurl'},define:{__SURFACES__:JSON.stringify({rock})}
})

async function inspect(){
  const {T,drawCanopy,canopyReady,weather,season}=globalThis.canopy
  const renderer=new T.WebGLRenderer({alpha:true,antialias:false,preserveDrawingBuffer:true})
  const size=264
  renderer.setSize(size,size)
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.038
  const gl=renderer.getContext(),live=new Set()
  const make=gl.createBuffer.bind(gl),dispose=gl.deleteBuffer.bind(gl)
  gl.createBuffer=()=>{const b=make();live.add(b);return b}
  gl.deleteBuffer=b=>{live.delete(b);dispose(b)}

  const scene=new T.Scene(),root=new T.Group()
  const sun=new T.DirectionalLight(),fill=new T.HemisphereLight()
  scene.add(sun,sun.target,fill,root)
  scene.fog=new T.FogExp2()
  const state=weather(scene,fill,sun,season)
  const uniforms=state.uniforms
  uniforms.skyTime=uniforms.sgTime
  uniforms.xaMonth={value:7}
  uniforms.xaSeason={value:new T.Vector3()}
  const compact={...uniforms,compact:{value:true}}
  await canopyReady()

  let camera=new T.OrthographicCamera(-6,6,6,-6,.1,2000)
  // Negative world coordinates and a nonzero ground match the actual survey.
  const base=new T.Vector3(-3782,410,-1598)
  const tip=base.clone();tip.y+=5
  const species=['scholar','plane','ginkgo','willow','pine','poplar']
  const plant=(kind,seed=12)=>({kind,seed,x:base.x,y:base.y,z:base.z,h:10})
  function load(list,level=2,u=uniforms){
    root.traverse(child=>{
      if(child.isInstancedMesh)child.dispose()
      if(child.geometry&&!child.geometry.userData.shared)child.geometry.dispose()
    })
    root.clear()
    drawCanopy(root,list,level,u)
  }
  function render(distance,time=0,hour=15.3){
    camera.position.copy(tip);camera.position.z+=distance;camera.lookAt(tip)
    state.set({mode:'clear',hour,rate:0})
    state.update(time,{y:5})
    sun.position.copy(tip).addScaledVector(uniforms.sgLightDir.value,240)
    sun.target.position.copy(tip)
    renderer.render(scene,camera)
    const {calls,triangles}=renderer.info.render
    return {calls,triangles,buffers:live.size,...renderer.info.memory}
  }

  const images={},probes={}
  function frame(name,d,time,hour){
    const info=render(d,time,hour)
    const rgba=new Uint8Array(size*size*4)
    gl.readPixels(0,0,size,size,gl.RGBA,gl.UNSIGNED_BYTE,rgba)
    let count=0,sum=0,low=size,high=0,fringe=0
    for(let i=0;i<rgba.length;i+=4){
      if(!rgba[i+3])continue
      if(rgba[i+3]<255)fringe++
      const y=Math.floor(i/(size*4))
      high=Math.max(high,y);low=Math.min(low,y)
      sum+=rgba[i+1];count++
    }
    probes[name]={...info,count,green:Math.round(sum/count),fringe,low,high}
    images[name]=renderer.domElement.toDataURL()
    return rgba
  }
  // In the top five metres of a ten-metre tree, count sky gaps up
  // to 25 cm across. A solid clump can pass a silhouette check.
  function openings(rgba){
    let sky=0,filled=0
    for(let y=size/2;y<size*11/12;y++){
      let last=-1
      for(let x=0;x<size;x++){
        if(!rgba[(x+size*y)*4+3])continue
        const gap=x-last-1
        if(last>=0&&gap<=size/48)sky+=gap
        last=x;filled++
      }
    }
    return sky/filled
  }
  // Measure the exposed trunk half a metre above the root. A black
  // distant stem makes alternating pixels conspicuous through the fade.
  function bark(rgba){
    const metre=size/12
    let samples=0,green=0
    for(let y=1.5*metre;y<3*metre;y++)for(let x=size/2-metre;x<size/2+metre;x++){
      const i=(x+size*y)*4
      if(!rgba[i+3])continue
      samples++;green+=rgba[i+1]
    }
    return green/samples
  }
  // Keep the same angular size to isolate a silhouette change from movement.
  const silhouettes={}
  for(const kind of [...species,'oak','tabuliformis','fruit','cypress']){
    load([plant(kind)])
    const near=frame(kind,17)
    probes[kind].openings=openings(near)
    for(const d of [60,150]){
      const name=kind+d
      const view=frame(name,d)
      probes[name].bark=bark(view)
      let both=0,either=0
      for(let i=3;i<near.length;i+=4){
        if(near[i]&&view[i])both++
        if(near[i]||view[i])either++
      }
      silhouettes[name]=both/either
    }
  }
  const seasons={}
  for(const kind of ['oak','fruit','tabuliformis','willow','scholar','ginkgo']){
    load([plant(kind)])
    globalThis.canopy.growthPhase(uniforms.xaSeason.value,1)
    for(const d of [17,60,150]){
      const name=kind+'-jan-'+d
      frame(name,d)
      seasons[name]=probes[name].count/probes[kind+(d===17?'':d)].count
    }
  }
  const turn={}
  for(const kind of ['ginkgo','pine']){
    load([plant(kind)])
    for(const d of [17,60,150]){
      const name=kind+'-nov-'+d
      const sample=month=>{
        globalThis.canopy.growthPhase(uniforms.xaSeason.value,month)
        const pixels=frame(name+'-'+month,d)
        let sum=0,count=0
        for(let i=0;i<pixels.length;i+=4)if(pixels[i+3]){sum+=pixels[i];count++}
        return sum/count
      }
      turn[name]=sample(11)/sample(7)
    }
  }
  uniforms.xaSeason.value.set(0,0,0)
  load([plant('scholar')])
  const day=frame('day',17),wind=frame('wind',17,.88)
  frame('dusk',17,0,18.38);frame('night',17,0,22)
  let flutter=0,stem=0
  for(let i=0;i<day.length;i+=4){
    if(Math.abs(day[i+1]-wind[i+1])>12){
      flutter++
      if(i<size*4*54)stem++
    }
  }
  for(const d of [35,39,44,95,116,137])frame('range'+d,d)
  load([plant('scholar')],1)
  frame('distant',137)
  // Hold the species, seed, light and month fixed. Street lime wash
  // should brighten the base without changing the leaves or upper bark.
  // The 12 m view starts 1 m below the root. Check up to 1.5 m of trunk.
  const wash=[],limit=size*4*Math.ceil(size*2.5/12)
  for(const month of [7,1]){
    const season=month===1?'jan':'jul'
    globalThis.canopy.growthPhase(uniforms.xaSeason.value,month)
    uniforms.xaMonth.value=month
    const p=plant('ginkgo')
    for(const d of [17,60]){
      load([p])
      const plain=frame('grove-'+season+'-'+d,d)
      load([{...p,origin:'avenue'}])
      const avenue=frame('avenue-'+season+'-'+d,d)
      let lower=0,upper=0
      for(let i=0;i<plain.length;i+=4){
        if(i<limit)lower+=avenue[i+1]-plain[i+1]
        else for(let j=i;j<i+4;j++)upper+=Math.abs(avenue[j]-plain[j])
      }
      wash.push({d,month,lower,upper})
    }
  }
  uniforms.xaMonth.value=7
  uniforms.xaSeason.value.set(0,0,0)

  // An oblique bank over the river and a near-vertical view of the same
  // grove must still show foliage when the terrain stream changes modes.
  const altitude={value:0},overhead=[]
  load([plant('scholar')],0,{...uniforms,xaHeightAGL:altitude})
  const atlas=root.getObjectByName('Xi’an • distant canopy').material.uniforms.atlas.value.image
  const sheet=globalThis.document.createElement('canvas')
  sheet.width=atlas.width
  sheet.height=atlas.height
  const ctx=sheet.getContext('2d')
  ctx.drawImage(atlas,0,0)
  const bytes=ctx.getImageData(0,0,sheet.width,sheet.height).data
  let edge=0,opaqueGreen=0,edgeN=0,opaqueN=0
  for(let i=3;i<bytes.length;i+=4){
    if(bytes[i]>=48&&bytes[i]<=96){
      edge+=bytes[i-2];edgeN++
    }else if(bytes[i]===255){
      opaqueGreen+=bytes[i-2];opaqueN++
    }
  }
  const fringeRatio=(edge/edgeN)/(opaqueGreen/opaqueN)
  for(const h of [416,444,700,1150]){
    altitude.value=h
    camera.position.copy(tip).add(new T.Vector3(0,h,h===700?4:328))
    camera.lookAt(tip)
    renderer.render(scene,camera)
    const pixels=new Uint8Array(size*size*4)
    gl.readPixels(0,0,size,size,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
    let visible=0
    for(let i=3;i<pixels.length;i+=4)if(pixels[i])visible++
    overhead.push(visible)
  }
  // Hold angular size constant. A shared screen-door mask used to
  // perforate even dense overlapping crowns near the streaming radius.
  const distant={...uniforms,xaTreeLimit:{value:1060},xaHeightAGL:{value:0}}
  const skyline=[]
  function silhouette(name){
    renderer.render(scene,camera)
    const pixels=new Uint8Array(size*size*4)
    gl.readPixels(0,0,size,size,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
    let area=0,holes=0
    for(let i=3;i<pixels.length;i+=4){
      if(pixels[i])area++
      else if(pixels[i-4]&&pixels[i+4]&&pixels[i-4*size]&&pixels[i+4*size])holes++
    }
    images[name]=renderer.domElement.toDataURL()
    return {area,holes}
  }
  // A low flight over the street should still show a complete crown.
  // At this angle the overhead projection should have taken over.
  load([plant('scholar')],2,compact)
  camera.position.copy(tip).add(new T.Vector3(0,50,42))
  camera.lookAt(tip)
  const flight={...silhouette('lowFlight'),triangles:renderer.info.render.triangles}
  load([plant('scholar')],1,distant)
  for(const d of [570,760,875,970,1065]){
    camera.position.copy(tip);camera.position.z+=d;camera.lookAt(tip)
    skyline.push(silhouette('skyline'+d))
  }
  // A stream anchored at 441 m can still have high-altitude tiles
  // after descending 119 m and crossing a steep slope. A crown outside
  // those tiles should grow into view only after they are replaced.
  const descent=[]
  distant.xaTreeLimit.value=1990
  camera.position.copy(tip);camera.position.z+=1450;camera.lookAt(tip)
  for(const h of [322,245,199,171,142]){
    distant.xaHeightAGL.value=h
    descent.push(silhouette('descent'+h).area)
  }
  distant.xaTreeLimit.value=1060;distant.xaHeightAGL.value=0
  load([])
  const ridge=[]
  const site={software:true,region:{biome:()=>1},zone:()=>7}
  const heights=[]
  for(let j=0;j<9;j++)for(let i=0;i<9;i++)
    heights.push(base.x+64*i,1080+12*i,29700+j*64)
  globalThis.canopy.forestEdge(root,site,distant,9,64,heights)
  camera.far=5000;camera.zoom=.113;camera.updateProjectionMatrix()
  for(const d of [254,1510,3110]){
    camera.position.set(base.x+256,1138,29956+d)
    camera.lookAt(base.x+256,1138,29956)
    ridge.push(silhouette('ridge'+d))
  }
  camera.far=2000;camera.zoom=1;camera.updateProjectionMatrix()
  // Change only the district cue. Keep base foliage, eye and wind fixed
  // to catch changes leaking into unrelated orchards or later frames.
  const origin=base.clone(),crops={}
  function orchard(name,x,y,z,seed,month,distances){
    base.set(x,y,z);tip.copy(base);tip.y+=2.5
    load([{...plant('fruit',seed),h:5}])
    globalThis.canopy.growthPhase(uniforms.xaSeason.value,month)
    for(const d of distances){
      const key=name+d
      uniforms.xaMonth.value=7
      const before=frame(key+'Control',d)
      uniforms.xaMonth.value=month
      const pixels=frame(key,d)
      uniforms.xaMonth.value=7
      const after=frame(key+'Reset',d)
      let red=0,cream=0
      for(let i=0;i<pixels.length;i+=4){
        const r=pixels[i],g=pixels[i+1],b=pixels[i+2]
        if(r>95&&r>1.63*g&&r>1.66*b&&r-before[i]>12)red++
        if(r>84&&g>83&&b>82&&b-before[i+2]>13&&r-before[i]>8)cream++
      }
      crops[key]={red,cream,extra:probes[key].triangles-probes[key+'Control'].triangles,
        changed:pixels.some((v,i)=>v!==before[i]),restored:after.every((v,i)=>v===before[i])}
    }
  }
  camera.zoom=2;camera.updateProjectionMatrix()
  orchard('bailuyuan',18381,561,4542,3916740468,3,[17,60,150])
  orchard('lishan',26408,585,-10909,116679630,10,[17,60])
  orchard('outside',21753,700,9945,3710946355,3,[17])
  orchard('outside',21753,700,9945,3710946355,10,[18])
  uniforms.xaSeason.value.set(0,0,0)
  base.copy(origin);tip.copy(base);tip.y+=5
  camera.zoom=1;camera.updateProjectionMatrix()
  load([plant('scholar',202)])
  frame('other',17)

  // The orthographic frame spans 1.5 plant heights. Check the lowest
  // quarter of each shrub, where the coarser sprays used to float.
  function shrubBase(){
    const rgba=new Uint8Array(size*size*4/6)
    gl.readPixels(0,size/6,size,size/6,gl.RGBA,gl.UNSIGNED_BYTE,rgba)
    let covered=0
    for(let i=3;i<rgba.length;i+=4)if(rgba[i])covered++
    return covered
  }
  const beds=[]
  for(const kind of ['grass','shrub']){
    const h=kind==='grass'?.48:1.27
    const bed=[{...plant(kind),h}]
    load(bed)
    tip.y=base.y+.5*h
    camera.zoom=8/h;camera.updateProjectionMatrix()
    frame(kind,8)
    if(kind==='shrub'){
      const near=shrubBase()
      render(60)
      probes.shrub.lower=shrubBase()/near
    }
    load(bed,1)
    beds.push({pixels:probes[kind].count,distant:render(220).calls})
  }
  tip.y=base.y+5
  camera=new T.PerspectiveCamera(59,1.67,.09,2000)
  const plants=Array.from({length:100},(_,i)=>{
    const p=plant(species[i%6],i)
    p.x+=((i%10)-4.5)*21.5;p.z+=(Math.floor(i/10)-4.5)*21.5
    return p
  })
  // Two rows with the street trees and both ground covers, one close
  // and one across the street, exercise all pools at once.
  const rows=[0,-48].flatMap(z=>[...species,'scholar','shrub','grass'].map((kind,i)=>{
    const p=plant(kind,i===6?202:12)
    p.x+=(i-4)*3.2;p.z+=z
    if(kind==='grass'||kind==='shrub')p.h=kind==='grass'?.48:1.27
    return p
  }))
  const trials=[]
  for(let i=0;i<6;i++){
    const trial={}
    for(const [name,level,u] of [['full',2,uniforms],['compact',2,compact],['far',0,uniforms]]){
      load(plants,level,u)
      trial[name]=render(level?17:460)
    }
    load(rows)
    trial.rows=render(17)
    load([])
    trial.empty=render(17)
    trials.push(trial)
  }

  // A low sun behind the player casts the shadow of an unseen tree
  // into view. The colour pass should draw only the trees in front.
  const occluder=plant('scholar')
  occluder.z+=31
  const ground=new T.Mesh(new T.PlaneGeometry(88,146),new T.MeshLambertMaterial({color:0xc3c3c3}))
  ground.rotation.x=-Math.PI/2
  ground.position.copy(base)
  ground.receiveShadow=true
  scene.add(ground)
  camera.position.copy(base);camera.position.y+=3
  camera.lookAt(base.x,base.y-1,base.z-22)
  sun.shadow.camera.left=sun.shadow.camera.bottom=-36
  sun.shadow.camera.right=sun.shadow.camera.top=36
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(512,512)
  sun.shadow.bias=-.00016
  sun.target.position.copy(base)
  sun.position.copy(base).add(new T.Vector3(0,33,190))
  sun.intensity=9
  fill.intensity=.22
  sun.castShadow=true
  function exposure(list,shadow){
    renderer.shadowMap.enabled=shadow
    load(list)
    renderer.render(scene,camera)
    const pixels=new Uint8Array(size*size*4)
    gl.readPixels(0,0,size,size,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
    return {pixels,triangles:renderer.info.render.triangles}
  }
  const unshaded=exposure([],true)
  const projected=exposure([occluder],true)
  images.caster=renderer.domElement.toDataURL()
  let shaded=0
  for(let i=0;i<projected.pixels.length;i+=4)
    if(unshaded.pixels[i+1]-projected.pixels[i+1]>25)shaded++
  const street=[{...occluder,z:base.z-52},{...occluder,z:base.z+52,kind:'willow'}]
  const visible=exposure([street[0]],false)
  const culled=exposure(street,false)
  camera.lookAt(base.x,base.y-1,base.z+22)
  renderer.render(scene,camera)
  const turnAround=renderer.info.render.triangles
  const rebuilt=exposure(street,false)
  const cull={shaded,one:visible.triangles,both:culled.triangles,turnAround,rebuilt:rebuilt.triangles}
  sun.castShadow=false
  scene.remove(ground)
  ground.geometry.dispose()
  ground.material.dispose()
  load([])
  render(17)
  const error=gl.getError()
  renderer.dispose()

  // The player captures pictures against an opaque sky. A coverage mask
  // must never make that sky transparent in the exported image.
  const photo=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
  photo.setSize(size,size)
  scene.background=new T.Color(0x192632)
  load([plant('scholar')],2,{...uniforms})
  photo.render(scene,camera)
  const context=photo.getContext(),pixels=new Uint8Array(size*size*4)
  context.readPixels(0,0,size,size,context.RGBA,context.UNSIGNED_BYTE,pixels)
  const opaque=pixels.every((v,i)=>i%4!==3||v===255)
  const msaa=context.getContextAttributes().antialias
  images.photo=photo.domElement.toDataURL()
  // Compact mode and native resolution share the canvas. Render both
  // targets in turn to detect stale coverage after changing detail.
  const coverage=[]
  photo.setClearColor(0,0)
  scene.background=null
  camera=new T.OrthographicCamera(-6,6,6,-6,.1,2000)
  for(const distance of [17,150]){
    camera.position.copy(tip);camera.position.z+=distance
    camera.lookAt(tip)
    for(const samples of [0,4,0]){
      const target=new T.WebGLRenderTarget(size,size,{samples})
      photo.setRenderTarget(target)
      photo.render(scene,camera)
      photo.setRenderTarget(null)
      photo.readRenderTargetPixels(target,0,0,size,size,pixels)
      target.dispose()
      let visible=0,fringe=0
      for(let i=3;i<pixels.length;i+=4){
        if(pixels[i])visible++
        if(pixels[i]&&pixels[i]<255)fringe++
      }
      coverage.push({distance,samples,visible,fringe})
    }
  }
  // Match small projected crowns on either side of the compact handover.
  // With a black background, integrated brightness also detects thinning
  // and sudden darkening that a binary silhouette test would miss.
  const small={}
  scene.background=new T.Color(0)
  camera.zoom=.22;camera.updateProjectionMatrix()
  base.set(18381,561,4542);tip.copy(base);tip.y+=5
  state.set({mode:'clear',hour:11.5,rate:0})
  state.update(0,{y:5})
  sun.position.copy(tip).addScaledVector(uniforms.sgLightDir.value,240)
  sun.target.position.copy(tip)
  const sample={...compact}
  const trees=[['ginkgo',1],['poplar',7],['tabuliformis',7],['scholar',7],
    ['plane',7],['ginkgo',7,'ginkgo-summer'],['willow',7],['oak',7]]
  for(const [kind,month,name=kind] of trees){
    const row=[-12.8,0,12.8].map((x,i)=>({...plant(kind,3916740468+i),x:base.x+x}))
    load(row,2,sample)
    globalThis.canopy.growthPhase(uniforms.xaSeason.value,month)
    const brightness=d=>{
      camera.position.copy(tip);camera.position.z+=d
      camera.lookAt(tip);photo.render(scene,camera)
      context.readPixels(0,0,size,size,context.RGBA,context.UNSIGNED_BYTE,pixels)
      let sum=0
      for(let i=0;i<pixels.length;i+=4)sum+=pixels[i]+pixels[i+1]+pixels[i+2]
      return sum
    }
    const middle=brightness(40)
    small[name]=brightness(85)/middle
  }
  photo.dispose()
  return {images,wash,coverage,flight,small,cull,crops,seasons,skyline,descent,ridge,probes,trials,turn,beds,silhouettes,flutter,stem,opaque,msaa,fringeRatio,overhead,error:error||context.getError()}
}

const browser=await launch()
try{
  const page=await browser.newPage(),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.addScriptTag({content:bundle.outputFiles[0].text})
  const {images,...result}=await page.evaluate(inspect)
  const {probes:p,trials,flutter,stem}=result
  for(const [name,url] of Object.entries(images))
    writeFileSync(folder+name+'.png',Buffer.from(url.split(',')[1],'base64'))
  writeFileSync(folder+'result.json',JSON.stringify({...result,errors,browser:browser.version()},null,2))
  assert.deepEqual(errors,[])
  for(const d of [17,60]){
    const [summer,winter]=result.wash.filter(p=>p.d===d)
    assert.ok(summer.lower>1000&&winter.lower>summer.lower,'Street trunks lost their seasonal lime wash')
    assert.ok(!summer.upper&&!winter.upper,'Lime wash changed a branch or leaf')
  }
  assert.equal(result.error,0)
  const {shaded,one,both,turnAround,rebuilt}=result.cull
  assert.ok(shaded>500,'A tree behind the camera failed to cast a shadow ahead')
  // One distant crown and a ground contact quad may share the visible tile.
  assert.ok(one>0&&both<=one+12,'A hidden tree submitted its middle mesh for colour')
  assert.ok(turnAround>0&&turnAround===rebuilt,'Turning in place left a stale tree selection')
  for(const [name,gain] of Object.entries(result.turn)){
    if(name.startsWith('pine'))assert.ok(Math.abs(gain-1)<.025,name+' should stay green')
    else assert.ok(gain>1.26,name+' did not turn gold: '+gain)
  }
  for(const [name,fraction] of Object.entries(result.seasons)){
    if(name.startsWith('tabuliformis'))assert.ok(Math.abs(1-fraction)<.02,name+' lost needles')
    else assert.ok(fraction>.09&&fraction<.49,name+' should keep bare branches')
  }
  for(const [name,crop] of Object.entries(result.crops)){
    assert.ok(crop.restored,name+' kept stale flowers or fruit after a date change')
    if(name.startsWith('bailuyuan'))assert.ok(crop.cream>900,name+' lost its pale blossom')
    else if(name==='lishan17')assert.ok(crop.red>35&&crop.extra>0,'No pomegranates on the near branches')
    else assert.ok(!crop.changed&&crop.extra===0,name+' received a harvest outside its season or area')
  }
  for(const kind of ['scholar','plane'])
    assert.ok(p[kind].openings>.045&&p[kind].openings<.2,kind+' should have gaps between leaf clusters')
  for(const [kind,ratio] of Object.entries(result.small))
    assert.ok(ratio>.62&&ratio<1.58,kind+' changed brightness at the compact handover')
  for(const kind of ['scholar','plane','ginkgo','willow']){
    const ratio=p[kind+150].bark/p[kind+60].bark
    assert.ok(ratio>.76&&ratio<1.24,kind+' changed bark tone at the distant handover')
  }
  assert.ok(result.flight.area>3000&&result.flight.triangles<=16,'Low flight should draw the crown without the middle mesh')
  const [solid,edge,taper,tip,absent]=result.skyline
  assert.ok(solid.area>4000&&edge.area>.90*solid.area,'Canopy thinned before the stream boundary')
  for(const {holes,area} of [solid,edge,taper])
    assert.ok(holes<.025*area,'Screen-space holes punched through the crown')
  assert.ok(edge.area>taper.area&&taper.area>tip.area&&absent.area===0,'Crown failed to taper')
  const [high,slope,reveal,lower,low]=result.descent
  assert.ok(high===0&&slope===0,'Trees extended beyond the high-flight stream during descent')
  assert.ok(reveal>0&&lower>reveal&&low>=lower&&low>.76*solid.area,'Skipped the tree transition during descent')
  const [near,mid,far]=result.ridge
  assert.ok(mid.area>1000&&near.area===0&&far.area===0,'Wooded ridge failed to enter or leave the view')
  for(const {distance,samples,visible,fringe} of result.coverage){
    assert.ok(visible>4800,'Tree disappeared when changing detail')
    assert.ok(samples?fringe>0:fringe===0,`Wrong cutout alpha at ${distance} m with ${samples} samples`)
  }
  assert.ok(result.opaque,'Tree cutouts exposed the page behind the sky')
  assert.ok(result.overhead.every(n=>n>3000),'Trees vanished during a low flight')
  assert.ok(result.fringeRatio>.76&&result.fringeRatio<1.18,'Pale or dark halo baked around the crowns')
  for(const [name,{count,high,low}] of Object.entries(p)){
    if(name==='grass'||name==='shrub'||name.includes('-jan-'))continue
    assert.ok(count>4800&&count<42000,name+' must have a visible, bounded crown')
    assert.ok(low<=30&&high>208&&high<262,name+' must reach the soil and the requested height')
  }
  for(const [name,overlap] of Object.entries(result.silhouettes))
    assert.ok(overlap>.63,name+' lost too much of the close silhouette')
  assert.ok(p.shrub.lower>.6&&p.shrub.lower<1.25,'Shrub base changed coverage at street distance')
  for(const bed of result.beds)assert.ok(bed.pixels>3200&&bed.distant===0)
  for(const d of [35,39,44,95,116,137]){
    const ratio=p['range'+d].count/p.day.count
    assert.ok(ratio>.77&&ratio<1.23,'A detail transition changed the visible area at '+d+' m')
  }
  assert.equal(p.day.fringe,0,'Opaque cutouts must not write partial alpha without MSAA')
  assert.equal(images.scholar,images.day,'Rebuilding a tile changed the same tree')
  assert.notEqual(images.day,images.other,'Different planting seeds produced identical trees')
  assert.ok(flutter>180&&flutter<p.day.count*.67&&stem===0,'The wind must move leaves and keep the root anchored')
  assert.ok(p.day.green>p.dusk.green&&p.dusk.green>p.night.green)
  assert.equal(images.range137,images.distant,'The streamed tile changed a distant silhouette')
  assert.ok(trials[0].empty.buffers>0,'The WebGL buffer counter did not observe allocations')
  for(const trial of trials.slice(1)){
    assert.ok(trial.full.calls>0&&trial.full.calls<=20)
    assert.ok(trial.full.triangles<=115000&&trial.compact.triangles<=44000,
      'The mixed stand exceeded its close or compact triangle budget')
    assert.ok(trial.compact.triangles>0&&trial.compact.triangles<trial.full.triangles)
    assert.ok(trial.far.calls===1&&trial.far.triangles<=1200)
    assert.ok(trial.rows.calls>0&&trial.rows.calls<=20)
    assert.equal(trial.empty.calls,0)
    assert.deepEqual(trial,trials[1],'A tile rebuild changed the draw or resource budget')
  }
  console.log('Xi’an tree render, wind, night light and tile disposal OK',trials[1])
}finally{await browser.close()}
