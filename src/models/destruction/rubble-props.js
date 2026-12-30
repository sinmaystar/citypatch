import {BufferGeometry,Color,Float32BufferAttribute,Group,InstancedMesh,Matrix4,MeshLambertMaterial,MeshStandardMaterial,Quaternion,Uint16BufferAttribute,Uint32BufferAttribute,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {closest,ringContains} from '../../engine/survey/data.js'
import {random,spotSeed} from '../../engine/sampling.js'
import {rimScale} from '../../engine/destruction/asphalt.js'
import {riseAt} from '../../engine/destruction/solids.js'
import {breachSteps,wallPosition} from '../../engine/destruction/structure-layout.js'
import {ruinPassage} from '../../engine/destruction/structure-ruin.js'
import {grain} from '../materials/stone.js'
import {rubbleAssetUrls} from './rubble-urls.js'

const {abs,atan2,cos,floor,hypot,max,min,sin}=Math
const tau=2*Math.PI
const UP=new Vector3(0,1,0)
const WHITE=new Color(0xffffff)
const RING=Array.from({length:6},(_,i)=>[cos(i*tau/6),sin(i*tau/6)])
const CRATER_TINT=0x565350
const FIXTURE_KERB_TINT=0x8d8b84

export const RUBBLE_KINDS=Object.freeze(['pillar','slab','window','pole','chunk'])

export const RUBBLE_SPEC=Object.freeze({
  pillar:{radius:.56,scale:[.92,1.22],embed:.02},
  slab:{radius:.60,scale:[.90,1.24],embed:.02},
  window:{radius:.56,scale:[.92,1.16],embed:.015},
  pole:{radius:.56,scale:[.90,1.16],embed:.02},
  chunk:{radius:.42,scale:[.92,1.30],embed:.02}
})

export function rubbleBudget(compact=false){
  return compact
    ?{maxTotal:64,maxPerKind:16,maxPerRuin:10,maxPerDamaged:4,maxPerCrater:2,maxPerFixture:1,cullDistance:34}
    :{maxTotal:160,maxPerKind:40,maxPerRuin:22,maxPerDamaged:8,maxPerCrater:4,maxPerFixture:2,cullDistance:48}
}

function decodeDataUrl(url){
  const comma=url.indexOf(',')
  if(comma<0)return null
  const bin=atob(url.slice(comma+1))
  const out=new Uint8Array(bin.length)
  for(let i=0;i<bin.length;i++)out[i]=bin.charCodeAt(i)
  return out.buffer
}

async function defaultLoadBytes(url){
  if(!url)return null
  if(url.startsWith('data:'))return decodeDataUrl(url)
  if(url.startsWith('file:')||typeof fetch!=='function')return null
  const response=await fetch(url)
  if(!response.ok)throw Error('Failed to fetch rubble asset '+url+' ('+response.status+')')
  return response.arrayBuffer()
}

function mergeBucket(items){
  let totalVerts=0,totalIdx=0
  for(const {geometry} of items){
    const count=geometry.attributes.position.count
    totalVerts+=count
    totalIdx+=geometry.index?geometry.index.count:count
  }
  const pos=new Float32Array(totalVerts*3)
  const norm=new Float32Array(totalVerts*3)
  const col=new Float32Array(totalVerts*3)
  const idx=totalVerts>65535?new Uint32Array(totalIdx):new Uint16Array(totalIdx)
  let vOff=0,iOff=0
  for(const {geometry,color} of items){
    const p=geometry.attributes.position
    const n=geometry.attributes.normal
    const count=p.count
    for(let i=0;i<count;i++){
      const k=(vOff+i)*3
      pos[k]=p.getX(i);pos[k+1]=p.getY(i);pos[k+2]=p.getZ(i)
      if(n){norm[k]=n.getX(i);norm[k+1]=n.getY(i);norm[k+2]=n.getZ(i)}
      else{norm[k]=0;norm[k+1]=1;norm[k+2]=0}
      col[k]=color.r;col[k+1]=color.g;col[k+2]=color.b
    }
    if(geometry.index){
      const src=geometry.index
      for(let i=0;i<src.count;i++)idx[iOff++]=src.getX(i)+vOff
    }else{
      for(let i=0;i<count;i++)idx[iOff++]=vOff+i
    }
    vOff+=count
    geometry.dispose()
  }
  const merged=new BufferGeometry()
  merged.setAttribute('position',new Float32BufferAttribute(pos,3))
  merged.setAttribute('normal',new Float32BufferAttribute(norm,3))
  merged.setAttribute('color',new Float32BufferAttribute(col,3))
  merged.setIndex(totalVerts>65535?new Uint32BufferAttribute(idx,1):new Uint16BufferAttribute(idx,1))
  merged.computeBoundingBox()
  merged.computeBoundingSphere()
  return merged
}

function extractParts(scene){
  scene.updateMatrixWorld(true)
  const buckets={masonry:[],metal:[],glass:[]}
  scene.traverse(node=>{
    if(!node.isMesh||!node.geometry)return
    const geometry=node.geometry.clone()
    geometry.applyMatrix4(node.matrixWorld)
    if(!geometry.attributes.normal)geometry.computeVertexNormals()
    const baseMat=Array.isArray(node.material)?node.material[0]:node.material
    const metalness=baseMat.metalness??0,roughness=baseMat.roughness??1
    const isMasonry=metalness<.25&&roughness>.45
    const key=isMasonry?'masonry':metalness>=.4?'metal':'glass'
    buckets[key].push({
      geometry,
      color:baseMat.color?baseMat.color.clone():new Color(0xffffff),
      metalness,roughness,
      name:baseMat.name||'Rubble'
    })
  })
  const parts=[]
  // Coalesce sub-meshes by shading class into vertex-colored batches. Matte
  // concrete/brick/plaster uses lightweight MeshLambertMaterial + triplanar
  // rock relief (matching structure-art.js), cutting close-rubble draw calls
  // nearly in half and avoiding redundant PBR shader compilations.
  if(buckets.masonry.length){
    const material=grain(new MeshLambertMaterial({vertexColors:true}),'rock',.24)
    material.name='Rubble masonry · instanced'
    parts.push({geometry:mergeBucket(buckets.masonry),material,tintWeight:.24})
  }
  if(buckets.metal.length){
    const avgMetal=buckets.metal.reduce((s,b)=>s+b.metalness,0)/buckets.metal.length
    const avgRough=buckets.metal.reduce((s,b)=>s+b.roughness,0)/buckets.metal.length
    const material=new MeshStandardMaterial({vertexColors:true,metalness:avgMetal,roughness:avgRough})
    material.name='Rubble metal · instanced'
    parts.push({geometry:mergeBucket(buckets.metal),material,tintWeight:0})
  }
  if(buckets.glass.length){
    const first=buckets.glass[0]
    const material=new MeshStandardMaterial({vertexColors:true,metalness:first.metalness,roughness:first.roughness})
    material.name='Rubble glass · instanced'
    parts.push({geometry:mergeBucket(buckets.glass),material,tintWeight:0})
  }
  return parts
}

function disposeParsed(scene){
  scene.traverse(node=>{
    if(!node.isMesh)return
    node.geometry?.dispose()
    const mats=Array.isArray(node.material)?node.material:[node.material]
    for(const m of mats)m?.dispose()
  })
}

function supportedByPolygon(pts,x,z,radius){
  if(!ringContains(pts,x,z))return false
  const check=radius*.84
  for(const [cx,cz] of RING){
    if(!ringContains(pts,x+cx*check,z+cz*check))return false
  }
  return true
}

function coveredAbove(rubbleParts,ignore,x,z,y){
  for(const other of rubbleParts){
    if(other===ignore||other.spall)continue
    const pad=max(other.w,other.d)*.6+.35
    if(abs(other.x-x)>pad||abs(other.z-z)>pad)continue
    if(!ringContains(other.pts,x,z))continue
    if(other.top+riseAt(other,x,z)>y+.03)return true
  }
  return false
}

function groundSurface(ground,x,z,radius,maxSlope=.34){
  const r=max(.16,radius*.78)
  const y0=ground(x,z)
  const xp=ground(x+r,z),xm=ground(x-r,z)
  const zp=ground(x,z+r),zm=ground(x,z-r)
  const gx=(xp-xm)/(2*r),gz=(zp-zm)/(2*r)
  if(hypot(gx,gz)>maxSlope)return null
  const low=min(y0,xp,xm,zp,zm)
  if(y0-low>.14)return null
  const len=hypot(gx,1,gz)
  return {y:low,nx:-gx/len,ny:1/len,nz:-gz/len}
}

function pickKind(pool,counts,rng){
  // Lightly bias toward less-used kinds in the same building so close-up ruins
  // read as varied architectural wreckage rather than a monoculture.
  let best=pool[0],bestScore=Infinity
  for(const kind of pool){
    const score=(counts[kind]??0)+rng()*1.45
    if(score<bestScore){bestScore=score;best=kind}
  }
  counts[best]=(counts[best]??0)+1
  return best
}

function overlap(placed,x,z,radius){
  for(const item of placed){
    const gap=(item.radius+radius)*.92
    const dx=item.x-x,dz=item.z-z
    if(dx*dx+dz*dz<gap*gap)return true
  }
  return false
}

function placeOnRuin(record,ground,limit){
  const {plan,walls,loose,entry}=record
  if(!walls?.length)return []
  const line=ruinPassage(plan,entry)
  const tint=plan.style?.color??null
  const rng=random(spotSeed(plan.f.x*31,plan.f.z*31)^0x5b31)
  const rubbleParts=walls.filter(p=>p.kind==='rubble'&&!p.spall&&!loose?.has(p))
  const sorted=[...rubbleParts].sort((a,b)=>{
    const sa=(a.beam?3:a.plate?2:a.pile?1:0)*100+a.w*a.d
    const sb=(b.beam?3:b.plate?2:b.pile?1:0)*100+b.w*b.d
    return sb-sa
  })
  const placed=[],counts={}
  const trySlope=(part,px,pz,pool)=>{
    if(placed.length>=limit)return false
    const kind=pickKind(pool,counts,rng)
    const spec=RUBBLE_SPEC[kind]
    const span=min(part.w,part.d)
    const maxFit=(span*.44)/spec.radius
    if(maxFit<spec.scale[0]*.85)return false
    const scale=min(maxFit,spec.scale[0]+rng()*(spec.scale[1]-spec.scale[0]))
    const radius=spec.radius*scale
    if(line.distance(px,pz)<1.45+radius)return false
    if(overlap(placed,px,pz,radius))return false
    if(!supportedByPolygon(part.pts,px,pz,radius))return false
    const y=part.top+riseAt(part,px,pz)
    if(coveredAbove(rubbleParts,part,px,pz,y))return false
    const rx=part.riseX??0,rz=part.riseZ??0
    if(hypot(rx,rz)>.52)return false
    const len=hypot(rx,1,rz)
    const nx=-rx/len,ny=1/len,nz=-rz/len
    const embed=spec.embed*scale
    placed.push({
      kind,x:px-nx*embed,y:y-ny*embed,z:pz-nz*embed,
      nx,ny,nz,yaw:tau*rng(),scale,radius,source:'rubble',tint
    })
    return true
  }

  for(const part of sorted){
    if(placed.length>=limit)break
    if(min(part.w,part.d)<.78)continue
    const edgeDist=closest(plan.f,part.x,part.z,Infinity,true).d2
    const nearRim=edgeDist<2.4*2.4
    const pool=nearRim
      ?(plan.style.windows?['window','pole','pillar','slab','chunk']:['pole','pillar','slab','chunk'])
      :part.beam||part.plate
        ?(plan.style.windows?['slab','pillar','window','chunk']:['slab','pillar','chunk'])
        :['chunk','pillar','slab']
    const slots=min(part.w,part.d)>=2.4?3:min(part.w,part.d)>=1.65?2:1
    const c=cos(part.yaw),s=sin(part.yaw)
    for(let k=0;k<slots&&placed.length<limit;k++){
      const along=slots===1?(rng()-.5)*.22:((k/(slots-1))-.5)*.46+(rng()-.5)*.08
      const across=(rng()-.5)*.28
      const px=part.x+along*part.w*c-across*part.d*s
      const pz=part.z+along*part.w*s+across*part.d*c
      trySlope(part,px,pz,pool)
    }
  }

  // Accent broken perimeter wall stubs with grounded rubble beside their base.
  const stubs=walls.filter(p=>p.kind==='wall'&&p.jagged&&!loose?.has(p))
  for(const stub of stubs){
    if(placed.length>=limit)break
    if(rng()>.52)continue
    const u=stub.left+(stub.right-stub.left)*(.25+rng()*.5)
    const kind=pickKind(plan.style.windows?['chunk','pillar','window','pole']:['chunk','pillar','pole'],counts,rng)
    const spec=RUBBLE_SPEC[kind]
    const scale=spec.scale[0]+rng()*(spec.scale[1]-spec.scale[0])
    const radius=spec.radius*scale
    const out=.58+radius*.55+rng()*.28
    const [px,,pz]=wallPosition(stub.edge,u,0,out)
    if(line.distance(px,pz)<1.45+radius)continue
    if(overlap(placed,px,pz,radius))continue
    const surf=groundSurface(ground,px,pz,radius)
    if(!surf)continue
    if(coveredAbove(rubbleParts,null,px,pz,surf.y))continue
    const embed=spec.embed*scale
    placed.push({
      kind,x:px-surf.nx*embed,y:surf.y-surf.ny*embed,z:pz-surf.nz*embed,
      nx:surf.nx,ny:surf.ny,nz:surf.nz,yaw:stub.edge.yaw+(rng()-.5)*1.4,scale,radius,source:'stub',tint
    })
  }
  return placed
}

function placeOnDamaged(record,ground,limit){
  const {plan,openings}=record
  const tint=plan.style?.color??null
  const rng=random(spotSeed(plan.f.x*37,plan.f.z*37)^0x3a91)
  const placed=[],counts={}
  const pushGround=(kind,px,pz,yaw,source)=>{
    if(placed.length>=limit)return
    const spec=RUBBLE_SPEC[kind]
    const scale=spec.scale[0]+rng()*(spec.scale[1]-spec.scale[0])
    const radius=spec.radius*scale
    if(overlap(placed,px,pz,radius))return
    const surf=groundSurface(ground,px,pz,radius)
    if(!surf)return
    const embed=spec.embed*scale
    placed.push({
      kind,x:px-surf.nx*embed,y:surf.y-surf.ny*embed,z:pz-surf.nz*embed,
      nx:surf.nx,ny:surf.ny,nz:surf.nz,yaw,scale,radius,source,tint
    })
  }

  for(const hole of openings){
    if(placed.length>=limit)break
    if(hole.kind!=='breach'||!hole.ground)continue
    const cuts=breachSteps(plan,hole.edge,hole)
    if(!cuts.length)continue
    let left=Infinity,right=-Infinity
    for(const cut of cuts){left=min(left,cut.left);right=max(right,cut.right)}
    // Place strictly outside the doorway jambs so the opening stays 100% walkable.
    for(const side of [-1,1]){
      if(placed.length>=limit)break
      const u=side<0?left-.78:right+.78
      if(u<.4||u>hole.edge.width-.4)continue
      const [px,,pz]=wallPosition(hole.edge,u,0,.68+rng()*.34)
      const pool=plan.style.windows?['chunk','slab','window','pillar']:['chunk','slab','pillar']
      pushGround(pickKind(pool,counts,rng),px,pz,hole.edge.yaw+(rng()-.5)*1.2,'breach')
    }
  }

  for(const pier of plan.piers){
    if(placed.length>=limit)break
    if(!pier.broken)continue
    const angle=pier.yaw+rng()*tau
    const dist=.72+max(pier.w,pier.d)*.42
    pushGround(pickKind(['pillar','chunk','slab'],counts,rng),
      pier.x+cos(angle)*dist,pier.z+sin(angle)*dist,angle,'pier')
  }
  return placed
}

function inPassage(passages,x,z,radius){
  for(const line of passages)if(line.distance(x,z)<1.45+radius)return true
  return false
}

function placeOnCraterRim(scar,ground,depression,limit,passages,existing){
  if(!(scar.depth>.35)||limit<=0||!ground)return []
  const rng=random(spotSeed(scar.x*29,scar.z*29)^0x4c17)
  const target=min(limit,scar.depth>1?limit:max(1,floor(limit*.65)))
  const c=cos(scar.angle),s=sin(scar.angle)
  const placed=[]
  const attempts=target*4
  for(let i=0;i<attempts&&placed.length<target;i++){
    const theta=(i+rng()*.68)*tau/target
    const reach=scar.radius*rimScale(scar.angle,theta)*(1.04+rng()*.16)
    const dx=cos(theta)*reach,dz=sin(theta)*reach/1.23
    const px=scar.x+dx*c-dz*s,pz=scar.z+dx*s+dz*c
    if(depression&&depression(px,pz)>.32)continue
    const scale=.42+rng()*.26
    const radius=RUBBLE_SPEC.chunk.radius*scale
    if(inPassage(passages,px,pz,radius))continue
    if(overlap(existing,px,pz,radius)||overlap(placed,px,pz,radius))continue
    const surf=groundSurface(ground,px,pz,radius,.42)
    if(!surf)continue
    const embed=RUBBLE_SPEC.chunk.embed*scale
    placed.push({
      kind:'chunk',x:px-surf.nx*embed,y:surf.y-surf.ny*embed,z:pz-surf.nz*embed,
      nx:surf.nx,ny:surf.ny,nz:surf.nz,yaw:tau*rng(),scale,radius,
      source:'crater',tint:CRATER_TINT,tintWeight:.52
    })
  }
  return placed
}

function placeOnFixtureBase(base,surface,limit,passages,existing){
  if((base.kind!=='lamp'&&base.kind!=='signal')||limit<=0||!surface)return []
  const rng=random(spotSeed(base.x*41,base.z*41)^0x6e23)
  const localGround=(x,z)=>surface(x,z,base.y+.45)
  const placed=[]
  const fx=base.fallX??1,fz=base.fallZ??0
  const baseYaw=atan2(-fz,fx)
  const add=(kind,px,pz,scale,yaw,tint,tintWeight)=>{
    if(placed.length>=limit)return
    const spec=RUBBLE_SPEC[kind]
    const radius=spec.radius*scale
    if(inPassage(passages,px,pz,radius))return
    if(overlap(existing,px,pz,radius)||overlap(placed,px,pz,radius))return
    const surf=groundSurface(localGround,px,pz,radius,.38)
    if(!surf||abs(surf.y-base.y)>.45)return
    const embed=spec.embed*scale
    placed.push({
      kind,x:px-surf.nx*embed,y:surf.y-surf.ny*embed,z:pz-surf.nz*embed,
      nx:surf.nx,ny:surf.ny,nz:surf.nz,yaw,scale,radius,
      source:'fixture',tint,tintWeight
    })
  }
  // Sheared metal pole collar & bent stub right at the broken lamp/signal base.
  const shift=.08+rng()*.10
  add('pole',base.x+fx*shift,base.z+fz*shift,.46+rng()*.16,baseYaw+(rng()-.5)*.55,FIXTURE_KERB_TINT,.24)
  if(limit>=2){
    const side=rng()<.5?1:-1
    const off=.44+rng()*.18
    add('chunk',base.x-fz*side*off+fx*.12,base.z+fx*side*off+fz*.12,.36+rng()*.14,tau*rng(),FIXTURE_KERB_TINT,.34)
  }
  return placed
}

export function rubbleProps({root,compact=false,urls=rubbleAssetUrls,loadBytes=defaultLoadBytes,onReady}={}){
  const budget=rubbleBudget(compact)
  const loader=new GLTFLoader()
  const byteCache=new Map()
  let templates=null,loading=null,failed=false
  let container=null,pools=null,disposed=false
  let activeCount=0,activeByKind={},lastPlacements=[]
  const pos=new Vector3(),normal=new Vector3(),scaleVec=new Vector3()
  const qSlope=new Quaternion(),qYaw=new Quaternion(),mat4=new Matrix4()
  const tintColor=new Color(),targetTint=new Color()

  function ensureLoaded(){
    if(templates||loading||failed||disposed)return loading
    loading=(async()=>{
      const loaded={}
      let any=false
      for(const kind of RUBBLE_KINDS){
        let bytes=byteCache.get(kind)
        if(!bytes){
          bytes=await loadBytes(urls[kind],kind)
          if(!bytes)continue
          byteCache.set(kind,bytes)
        }
        const gltf=await loader.parseAsync(bytes.slice(0),'')
        loaded[kind]=extractParts(gltf.scene)
        disposeParsed(gltf.scene)
        any=true
      }
      if(!any){loading=null;return null}
      if(disposed){
        for(const parts of Object.values(loaded))for(const p of parts){p.geometry.dispose();p.material.dispose()}
        return null
      }
      templates=loaded
      loading=null
      onReady?.()
      return templates
    })().catch(error=>{
      loading=null
      failed=true
      if(typeof console!=='undefined')console.warn('[CityPatch rubble] Failed to load close rubble props:',error)
      return null
    })
    return loading
  }

  function releaseGpu(){
    if(pools){
      for(const meshes of Object.values(pools)){
        for(const mesh of meshes)mesh.dispose()
      }
      pools=null
    }
    if(templates){
      for(const parts of Object.values(templates)){
        for(const part of parts){
          part.geometry.dispose()
          part.material.dispose()
        }
      }
      templates=null
    }
    if(container){
      container.clear()
      container.removeFromParent()
      container=null
    }
    activeCount=0
    activeByKind={}
  }

  function ensurePools(){
    if(pools||!templates)return pools
    container=new Group()
    container.name='Close rubble props'
    container.matrixAutoUpdate=false
    pools={}
    for(const kind of RUBBLE_KINDS){
      const parts=templates[kind]
      if(!parts?.length)continue
      pools[kind]=parts.map((part,idx)=>{
        const mesh=new InstancedMesh(part.geometry,part.material,budget.maxPerKind)
        mesh.name=`Close rubble · ${kind} #${idx}`
        mesh.userData.tintWeight=part.tintWeight
        mesh.count=0
        mesh.visible=false
        mesh.castShadow=!compact
        mesh.receiveShadow=true
        mesh.frustumCulled=false
        container.add(mesh)
        return mesh
      })
    }
    root.add(container)
    return pools
  }

  function collect(visible,eye,groundFor,extras){
    const candidates=[],passages=[]
    const maxDist2=budget.cullDistance*budget.cullDistance
    for(const r of visible){
      if(!r.art?.fine)continue
      if(r.phase!=='ruin'&&r.phase!=='open'&&r.phase!=='straining')continue
      if(r.phase==='ruin')passages.push(ruinPassage(r.plan,r.entry))
      const ground=(x,z)=>groundFor(r,x,z)
      const list=r.phase==='ruin'
        ?placeOnRuin(r,ground,budget.maxPerRuin)
        :placeOnDamaged(r,ground,budget.maxPerDamaged)
      for(const item of list){
        const d2=(item.x-eye.x)**2+(item.z-eye.z)**2
        if(d2>maxDist2)continue
        candidates.push({...item,d2})
      }
    }
    if(extras?.craters){
      const scars=extras.craters(eye,budget.cullDistance)
      for(const scar of scars){
        const list=placeOnCraterRim(scar,extras.ground,extras.depression,budget.maxPerCrater,passages,candidates)
        for(const item of list){
          const d2=(item.x-eye.x)**2+(item.z-eye.z)**2
          if(d2>maxDist2)continue
          candidates.push({...item,d2})
        }
      }
    }
    if(extras?.fixtures){
      const bases=extras.fixtures(eye,budget.cullDistance)
      const surface=extras.surface??extras.ground
      for(const base of bases){
        const list=placeOnFixtureBase(base,surface,budget.maxPerFixture,passages,candidates)
        for(const item of list){
          const d2=(item.x-eye.x)**2+(item.z-eye.z)**2
          if(d2>maxDist2)continue
          candidates.push({...item,d2})
        }
      }
    }
    candidates.sort((a,b)=>a.d2-b.d2)
    const chosen=[],perKind={}
    for(const item of candidates){
      if(chosen.length>=budget.maxTotal)break
      const n=perKind[item.kind]??0
      if(n>=budget.maxPerKind)continue
      perKind[item.kind]=n+1
      chosen.push(item)
    }
    return chosen
  }

  function applyTint(mesh,index,item){
    const baseWeight=mesh.userData.tintWeight??0
    if(!(baseWeight>0))return
    if(item.tint==null){
      mesh.setColorAt(index,WHITE)
      return
    }
    const w=item.tintWeight!=null?(baseWeight<.2?item.tintWeight*.78:item.tintWeight):baseWeight
    targetTint.setHex(item.tint)
    tintColor.copy(WHITE).lerp(targetTint,min(.65,max(0,w)))
    mesh.setColorAt(index,tintColor)
  }

  function upload(placements){
    lastPlacements=placements
    if(!placements.length){
      releaseGpu()
      return
    }
    if(!templates){
      ensureLoaded()
      return
    }
    const activePools=ensurePools()
    const grouped=Object.fromEntries(RUBBLE_KINDS.map(k=>[k,[]]))
    for(const item of placements)grouped[item.kind].push(item)
    activeCount=0
    activeByKind={}
    for(const kind of RUBBLE_KINDS){
      const meshes=activePools[kind]
      const list=grouped[kind]
      activeByKind[kind]=list.length
      activeCount+=list.length
      if(!meshes)continue
      for(const mesh of meshes){
        mesh.count=list.length
        mesh.visible=list.length>0
      }
      for(let i=0;i<list.length;i++){
        const item=list[i]
        pos.set(item.x,item.y,item.z)
        normal.set(item.nx,item.ny,item.nz).normalize()
        qSlope.setFromUnitVectors(UP,normal)
        qYaw.setFromAxisAngle(UP,item.yaw)
        qSlope.multiply(qYaw)
        scaleVec.setScalar(item.scale)
        mat4.compose(pos,qSlope,scaleVec)
        for(const mesh of meshes){
          mesh.setMatrixAt(i,mat4)
          applyTint(mesh,i,item)
        }
      }
      if(list.length)for(const mesh of meshes){
        mesh.instanceMatrix.needsUpdate=true
        if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
      }
    }
  }

  function sync(visible,eye,groundFor,extras){
    if(disposed)return
    const hasExtras=!!(extras?.craters||extras?.fixtures)
    if(!eye||(!visible?.size&&!hasExtras)){
      lastPlacements=[]
      releaseGpu()
      return
    }
    upload(collect(visible??[],eye,groundFor,extras))
  }

  function stats(){
    const meshCount=pools?Object.values(pools).reduce((sum,list)=>sum+list.length,0):0
    return {
      budget,
      loaded:!!templates,
      cachedAssets:byteCache.size,
      activeCount,
      activeByKind:{...activeByKind},
      meshCount,
      groupAttached:!!container?.parent,
      placements:lastPlacements
    }
  }

  function dispose(){
    disposed=true
    lastPlacements=[]
    releaseGpu()
    byteCache.clear()
  }

  return {sync,ensureLoaded,stats,dispose}
}
