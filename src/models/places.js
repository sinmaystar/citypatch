import {t as msg} from '../engine/messages.js'
import * as T from 'three'
import {placeAssets} from '../engine/place-assets.js'
import {finish} from './materials/finishes.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export {entrance} from '../engine/footprint.js'
import {entrance,installSolids,transformPoint,Footprint} from '../engine/footprint.js'

// All meshes have been validated as static triangles. Flatten the scene once
// per asset, keep the lamp groups addressable and share geometry across lots.
function batch(root){
  root.updateMatrixWorld(true)
  const groups=new Map()
  function visit(obj,lamp){
    if(/^CITYPATCH_(SOLID|ZONE|PATH|LIGHT)_/.test(obj.name))return
    if(obj.name.startsWith('CITYPATCH_GLOW_'))lamp=obj.name.slice('CITYPATCH_GLOW_'.length)
    if(obj.isMesh){
      const geo=obj.geometry.clone().applyMatrix4(obj.matrixWorld)
      if(obj.matrixWorld.determinant()<0){
        if(!geo.index)geo.setIndex(Array.from({length:geo.attributes.position.count},(_,n)=>n))
        const a=geo.index.array
        for(let i=0;i<a.length;i+=3){const t=a[i];a[i]=a[i+2];a[i+2]=t}
      }
      const attributes=Object.entries(geo.attributes)
        .map(([name,attr])=>name+attr.itemSize+attr.normalized+attr.array.constructor.name).sort()
      const key=[obj.material.uuid,lamp,!!geo.index,...attributes].join(':')
      if(!groups.has(key))groups.set(key,{material:obj.material,lamp,parts:[]})
      groups.get(key).parts.push(geo)
    }
    for(const child of obj.children)visit(child,lamp)
  }
  visit(root,null)
  return [...groups.values()].map(({material,lamp,parts})=>{
    const geometry=parts.length===1?parts[0]:mergeGeometries(parts)
    if(!geometry)throw Error('Incompatible geometry in '+material.name)
    geometry.computeBoundingSphere()
    return {geometry,material,lamp}
  })
}

function areaBox(site,{x,y,z,width,depth,height,yaw}){
  const centre=transformPoint(site,{x,y,z})
  return new Footprint(centre.x,centre.z,width/2,depth/2,centre.y,centre.y+height,site.yaw+yaw)
}

function placeInstance(site,asset){
  const root=new T.Group()
  root.position.set(site.x,site.y,site.z)
  root.rotation.y=-site.yaw
  root.name=site.name
  root.visible=false
  const zones=asset.zones.map(zone=>areaBox(site,zone))
  const [a,b]=asset.bounds
  const area=areaBox(site,{x:(a.x+b.x)*.5,z:(a.z+b.z)*.5,y:a.y,width:b.x-a.x,depth:b.z-a.z,height:b.y-a.y,yaw:0})
  const bulbs=new Map()
  const coats=new Set()
  function attach(parts){
    for(const {geometry,material,lamp} of parts){
      const tint=site.palette?.[material.name]
      const coat=tint||lamp?material.clone():material
      if(coat!==material)coats.add(coat)
      if(tint)coat.color.set(tint)
      finish(coat,asset.finishes?.[material.name])
      if(lamp){
        if(!bulbs.has(lamp))bulbs.set(lamp,[])
        bulbs.get(lamp).push(coat)
      }
      const mesh=new T.Mesh(geometry,coat)
      mesh.name=material.name
      mesh.castShadow=!coat.transparent&&!lamp
      mesh.receiveShadow=true
      root.add(mesh)
    }
    for(const lamp of lamps)lamp.set(lamp.on)
    root.updateMatrixWorld(true)
  }
  function detach(){
    root.visible=false
    root.clear()
    for(const coat of coats)coat.dispose()
    coats.clear()
    bulbs.clear()
  }
  const lamps=asset.lights.map(point=>({
    ...transformPoint(site,point),id:point.id,on:false,
    set(on){
      this.on=on
      for(const material of bulbs.get(point.id)??[]){
        if(material.emissive){
          material.emissive.setHex(0xffbf70)
          material.emissiveIntensity=on?2.52:0
        }else material.color.setHex(on?0xffdb92:0x96866c)
      }
    }
  }))
  return {...site,root,zones,lamps,area,entry:entrance(site,asset),attach,detach}
}

// Collisions, doors, room volumes, the atlas and lamp states are always
// available. Only the render geometry is paged in. Many placements can
// share one geometry, including after a reload or an eviction.
export async function loadPlaces(game,pack){
  const loader=new GLTFLoader()
  const list=pack.placements.map(site=>{
    const asset=pack.library[site.model]
    installSolids(game.space,site,asset.solids)
    const item=placeInstance(site,asset)
    game.scene.add(item.root)
    return item
  })
  const assets=placeAssets(async id=>{
    const asset=pack.library[id]
    const response=await fetch(asset.url,{signal:AbortSignal.timeout(120000)})
    if(!response.ok)throw Error('Model request failed for '+asset.name+' · '+response.status)
    const data=await response.arrayBuffer()
    const {scene}=await loader.parseAsync(data,'')
    const parts=batch(scene)
    const entries=list.filter(place=>place.model===id)
    const materials=new Set(parts.map(part=>part.material))
    const textures=new Set()
    let bytes=data.byteLength
    for(const material of materials)for(const value of Object.values(material)){
      if(!value?.isTexture||textures.has(value))continue
      textures.add(value)
      bytes+=(value.image?.width||0)*(value.image?.height||0)*4
    }
    function dispose(){
      for(const entry of entries)entry.detach()
      for(const part of parts)part.geometry.dispose()
      for(const material of materials)material.dispose()
      for(const texture of textures){
        texture.dispose()
        texture.image?.close?.()
      }
    }
    try{for(const entry of entries)entry.attach(parts)}
    catch(error){dispose();throw error}
    return {bytes,dispose}
  })
  function around(p,radius){
    return list.filter(place=>place.area.covers(p.x,p.z,radius))
      .sort((a,b)=>distance2(a,p)-distance2(b,p)).map(place=>place.model)
  }
  const distance2=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2
  let latest
  function prepare(p){
    const token=Symbol()
    latest=token
    const task=assets.prepare(around(p,100))
    const release=()=>{if(token===latest)assets.cancel()}
    if(task)return task.finally(release)
    release()
    return null
  }
  const origin=pack.map?.spawn??game.p
  await prepare(origin)
  let scanned=-Infinity,x=0,z=0,warning=-Infinity
  const shells=new Map()
  function visibility(place,p){
    const close=place.area.covers(p.x,p.z,460)
    const loaded=assets.has(place.model)
    place.root.visible=close&&loaded
    // A slow or unavailable network must never leave invisible walls.
    // The stand-in uses the exact door and wall volumes, not a solid box.
    const near=!loaded&&close&&place.area.covers(p.x,p.z,120)
    const shell=shells.get(place)
    if(!near&&shell){
      game.scene.remove(shell)
      shell.geometry.dispose();shell.material.dispose();shell.dispose()
      shells.delete(place)
    }else if(near&&!shell){
      const proxy=outline(place,pack.library[place.model].solids)
      shells.set(place,proxy)
      game.scene.add(proxy)
    }
    if(near&&game.t-warning>8&&place.area.covers(p.x,p.z,25)){
      warning=game.t
      game.notify(msg(assets.failed(place.model)?'loading.retryModel':'loading.model',{model:place.name}))
    }
  }
  // Keep one local fill light for the nearest active lamp. Nothing is
  // allocated per frame, even if the same GLB appears in a row of homes.
  const light=new T.PointLight(0xffc78e,0,4.1,1.68)
  light.visible=false
  light.castShadow=true
  light.shadow.mapSize.set(256,256)
  light.shadow.camera.near=.12
  light.shadow.normalBias=.007
  light.shadow.bias=-.0003
  // Give the nearby player a moving shadow without allocating a shadow map
  // for every place. The pool is inactive outside a lamp's short range.
  game.scene.add(light)
  function update(p){
    const now=performance.now()
    if(now-scanned>1000||Math.abs(p.x-x)+Math.abs(p.z-z)>15){
      x=p.x;z=p.z;scanned=now
      assets.watch(around(p,620))
    }
    let best=48,active
    for(const place of list){
      visibility(place,p)
      if(place.root.visible)for(const lamp of place.lamps){
        if(!lamp.on)continue
        const d=(lamp.x-p.x)**2+(lamp.z-p.z)**2+(lamp.y-p.y)**2
        if(d<best){best=d;active=lamp}
      }
    }
    light.visible=!!active
    if(active){
      light.position.set(active.x,active.y,active.z)
      light.intensity=3.9*T.MathUtils.smoothstep(48-best,0,19)
    }
  }
  return {list,update,prepare,
    inside(p){
      return list.find(site=>site.zones.some(box=>p.y+.24>box.local.min.y&&p.y+.6<box.local.max.y&&box.covers(p.x,p.z)))
    },
    covers(x,z,pad=0){return list.some(site=>site.area.covers(x,z,pad))}
  }
}

function outline(place,solids){
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({
    color:0xbab5a7,roughness:1
  }),solids.length)
  const transform=new T.Object3D()
  for(const [i,part] of solids.entries()){
    const p=transformPoint(place,part)
    transform.position.set(p.x,p.y+part.height*.5,p.z)
    transform.scale.set(part.width,part.height,part.depth)
    transform.rotation.y=-(place.yaw+part.yaw)
    transform.updateMatrix()
    mesh.setMatrixAt(i,transform.matrix)
  }
  mesh.receiveShadow=true
  return mesh
}
