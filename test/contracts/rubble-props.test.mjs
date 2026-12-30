import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import test from 'node:test'
import {Matrix4,Quaternion,Scene,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {validateBytes} from 'gltf-validator'
import {V} from '../../src/engine/math.js'
import {Space} from '../../src/engine/space.js'
import {Survey} from '../../src/engine/survey/data.js'
import {surveySurface} from '../../src/engine/survey/surface.js'
import {damageWorld,scaledDamage} from '../../src/engine/damage.js'
import {destructionSolids,riseAt} from '../../src/engine/destruction/solids.js'
import {ruinPassage} from '../../src/engine/destruction/structure-ruin.js'
import {structures} from '../../src/models/destruction/structures.js'
import {RUBBLE_KINDS,RUBBLE_SPEC,rubbleBudget,rubbleProps} from '../../src/models/destruction/rubble-props.js'
import {rubbleAssetUrls} from '../../src/models/destruction/rubble-urls.js'
import {parseDocument} from '../../tools/models.mjs'
import {checkBytes} from '../../tools/workspace.mjs'

const artDir=resolve('art/destruction')

function fileBytes(url){
  const buf=readFileSync(new URL(url))
  return buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength)
}

function makeDistrict({compact=false,rubbleLoader}={}){
  const data=new Survey(new Uint8Array(8200),{grid:{x:-256,z:-256,width:64,height:64,step:8},projection:{}})
  data.land=()=>2
  data.compact=compact
  const solids=destructionSolids(data),scene=new Scene(),space=new Space(surveySurface({},data))
  const world=damageWorld((...args)=>space.trace(...args))
  let structure
  const explode=event=>{world.blast(event);structure.explode(event)}
  structure=structures({data,space,scene,solids,emit(){},blast:explode,refresh(){},rubbleLoader})
  data.destruction={structures:structure,solids}
  const building=(name,pts,height,props={})=>{
    const f=data.obstacle(pts,2,height,props.bot??0)
    f.x=(f.left+f.right)*.5;f.z=(f.top+f.bottom)*.5
    Object.assign(f,{name,type:1,flags:0,...props})
    data.buildings.push(f)
    return f
  }
  const fire=(origin,direction,kind='rifle',length=80)=>{
    const distance=space.trace(origin,direction,length),position=origin.clone().addScaledVector(direction,distance)
    if(distance>=length)return {position,handled:false}
    const hit=solids.contact(position)
    const damage=scaledDamage(kind,{bullet:22,rifle:143,cannon:14}[kind],distance)
    return {position,handled:structure.impact({kind,position,direction,damage,distance,force:0,...hit})}
  }
  const frames=(count,eye=V(-1.4,3.7,-5))=>{
    for(let n=0;n<count;n++){structure.step(1/60,eye);world.step(1/60)}
    scene.updateMatrixWorld()
  }
  const collapse=(name,cx,cz,eye=V(cx-1.4,3.7,cz-6))=>{
    const f=building(name,[cx-7,cz,cx+7,cz,cx+7,cz+10,cx-7,cz+10],8.7)
    const forward=V(0,0,1)
    assert(fire(V(cx-1.4,3.24,cz-5),forward,'bullet').handled)
    for(const dx of [-1.4,4.2,-5.52])assert(fire(V(cx+dx,3.24,cz-5),forward).handled)
    for(const dx of [5.65,1.44,2.82,-4.2])assert(fire(V(cx+dx,4.62,cz-5),forward).handled)
    frames(520,eye)
    return f
  }
  return {data,space,scene,structure,building,fire,frames,collapse}
}

test('all five Blender rubble GLBs are valid, low-poly, grounded and registered in MEDIA.json',async()=>{
  const manifest=JSON.parse(readFileSync(resolve(artDir,'MEDIA.json'),'utf8'))
  assert.equal(manifest.length,5)
  const byFile=new Map(manifest.map(entry=>[entry.file,entry]))
  const loader=new GLTFLoader()
  let totalBytes=0,totalTris=0
  for(const kind of RUBBLE_KINDS){
    const url=rubbleAssetUrls[kind]
    const path=new URL(url)
    const raw=readFileSync(path)
    const file=path.pathname.split('/').pop()
    const record=byFile.get(file)
    assert(record,'Missing MEDIA.json entry for '+file)
    assert.equal(record.sha256,createHash('sha256').update(raw).digest('hex'))
    assert(record.credit&&record.source&&record.rights&&record.changes)
    checkBytes('art/destruction/'+file,raw)
    parseDocument(raw)
    const report=await validateBytes(new Uint8Array(raw))
    assert.equal(report.issues.numErrors,0,file+': '+JSON.stringify(report.issues.messages))
    assert.equal(report.issues.numWarnings,0,file+': '+JSON.stringify(report.issues.messages))
    assert(raw.length<=32*1024,file+' exceeds 32 KiB: '+raw.length)
    totalBytes+=raw.length

    const gltf=await loader.parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'')
    let minY=Infinity,maxY=-Infinity,tris=0
    gltf.scene.updateMatrixWorld(true)
    gltf.scene.traverse(node=>{
      if(!node.isMesh)return
      const geo=node.geometry.clone().applyMatrix4(node.matrixWorld)
      geo.computeBoundingBox()
      minY=Math.min(minY,geo.boundingBox.min.y)
      maxY=Math.max(maxY,geo.boundingBox.max.y)
      tris+=geo.index?geo.index.count/3:geo.attributes.position.count/3
      geo.dispose()
    })
    assert(tris>0&&tris<=400,file+' triangle budget exceeded: '+tris)
    assert(minY<=.005&&minY>=-.05,file+' must sit grounded near Y=0, got minY='+minY)
    assert(maxY>.15&&maxY<1.2,file+' height out of rubble scale range, got maxY='+maxY)
    totalTris+=tris
  }
  assert(totalBytes<=90*1024,'Combined rubble GLB size exceeded 90 KiB: '+totalBytes)
  assert(totalTris<=1500,'Combined rubble triangles exceeded 1500: '+totalTris)
})

test('close-up ruin props use InstancedMesh, align with slope normals, keep uniform scale and clear the passage',async()=>{
  let loads=0
  const loader=async url=>{loads++;return fileBytes(url)}
  const eye=V(-1.4,3.7,-5)
  const {data,space,scene,structure,frames,collapse}=makeDistrict({rubbleLoader:loader})
  const baseline=makeDistrict()
  collapse('Collapsed block',0,0,eye)
  baseline.collapse('Collapsed block',0,0,eye)
  await structure.rubble.ensureLoaded()
  frames(2,eye)

  const stats=structure.rubble.stats()
  assert.equal(loads,RUBBLE_KINDS.length,'each rubble GLB loads once')
  assert.equal(stats.loaded,true)
  assert.equal(stats.groupAttached,true)
  assert(stats.activeCount>=6&&stats.activeCount<=stats.budget.maxPerRuin,
    'expected close rubble props on collapsed ruin, got '+stats.activeCount)
  assert(Object.values(stats.activeByKind).filter(n=>n>0).length>=3,
    'expected multiple distinct prop kinds on a ruin')

  const group=scene.getObjectByName('Close rubble props')
  assert(group,'Close rubble props group should be attached to the scene')
  const instanced=group.children.filter(c=>c.isInstancedMesh)
  assert(instanced.length>=RUBBLE_KINDS.length)

  // Every instance matrix must have strictly uniform positive scale and unit up vector.
  const m=new Matrix4(),p=new Vector3(),q=new Quaternion(),s=new Vector3()
  for(const mesh of instanced){
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,m)
      m.decompose(p,q,s)
      assert(s.x>.7&&s.x<1.4,'scale out of range: '+s.x)
      assert(Math.abs(s.x-s.y)<1e-5&&Math.abs(s.y-s.z)<1e-5,'non-uniform scale detected: '+s.toArray())
      const up=new Vector3(0,1,0).applyQuaternion(q)
      assert(up.y>.82,'prop tilted unnaturally upside down: '+up.toArray())
    }
  }

  // Every placed prop must stay outside the reserved ruin exploration corridor and never float.
  const plan={f:data.buildings[0],area:140,edges:[{x:-7,z:0,dx:1,dz:0,nx:0,nz:-1,width:14}]}
  const line=ruinPassage(plan,{edge:plan.edges[0],u:5.6})
  for(const item of stats.placements){
    assert(line.distance(item.x,item.z)>=1.45+item.radius-.04,
      `prop (${item.kind}) encroached on ruin exploration passage: dist=${line.distance(item.x,item.z)}`)
    const groundY=space.ground(item.x,item.z,item.y+1.2)
    assert(item.y<=groundY+.05&&item.y>=groundY-.25,
      `prop (${item.kind}) floating or buried: propY=${item.y.toFixed(3)} groundY=${groundY.toFixed(3)}`)
  }

  // Survey.destruction.solids remains the sole collision source of truth.
  for(let z=0;z<=10;z+=2)for(let x=-6;x<=6;x+=2){
    assert.equal(space.ground(x,z),baseline.space.ground(x,z))
  }
  const explorer=V(-1.4,2,-1.5)
  for(let n=0;n<108;n++){
    space.move(explorer,0,.12,.32,1.75,.40)
    explorer.y=space.ground(explorer.x,explorer.z,explorer.y+.4)
  }
  assert(explorer.z>10.2,'exploration passage through the ruin remains unobstructed')
})

test('sloped procedural rubble surface transmits exact riseX/riseZ height and normal to placed props',async()=>{
  const root=new Scene()
  const manager=rubbleProps({root,loadBytes:async url=>fileBytes(url)})
  const rx=.24,rz=-.18
  const part={
    kind:'rubble',x:0,z:0,y:2,top:3.2,w:5.6,d:5.2,yaw:0,pile:true,plate:true,
    pts:[-2.8,-2.6,2.8,-2.6,2.8,2.6,-2.8,2.6],riseX:rx,riseZ:rz,grade:2,variant:.5
  }
  const record={
    phase:'ruin',
    art:{fine:true,detail:true},
    plan:{
      f:{x:0,z:0,left:-8,right:8,top:-8,bottom:8,pts:[-8,-8,8,-8,8,8,-8,8]},
      area:256,
      edges:[{x:-8,z:-8,dx:1,dz:0,nx:0,nz:-1,width:16}],
      style:{windows:1}
    },
    entry:{edge:{x:-8,z:-8,dx:1,dz:0,nx:0,nz:-1,width:16},u:1.5},
    walls:[part],
    openings:[]
  }
  const visible=new Set([record])
  const eye=V(0,4,-8)
  manager.sync(visible,eye,()=>2)
  await manager.ensureLoaded()
  manager.sync(visible,eye,()=>2)

  const {placements}=manager.stats()
  assert(placements.length>=1,'expected props on wide sloped rubble plate')
  const expectedNormal=new Vector3(-rx,1,-rz).normalize()
  const group=root.getObjectByName('Close rubble props')
  const m=new Matrix4(),p=new Vector3(),q=new Quaternion(),s=new Vector3()
  let checked=0
  for(const item of placements){
    if(item.source!=='rubble')continue
    const embed=RUBBLE_SPEC[item.kind].embed*item.scale
    const surfX=item.x+expectedNormal.x*embed
    const surfZ=item.z+expectedNormal.z*embed
    const expectedY=part.top+riseAt(part,surfX,surfZ)-expectedNormal.y*embed
    assert(Math.abs(item.y-expectedY)<1e-4,`height mismatch: ${item.y} vs ${expectedY}`)
    assert(Math.hypot(item.nx-expectedNormal.x,item.ny-expectedNormal.y,item.nz-expectedNormal.z)<1e-5)
    checked++
  }
  assert(checked>=1)
  for(const mesh of group.children){
    if(!mesh.isInstancedMesh||mesh.count===0)continue
    mesh.getMatrixAt(0,m)
    m.decompose(p,q,s)
    const up=new Vector3(0,1,0).applyQuaternion(q)
    assert(up.distanceTo(expectedNormal)<1e-4,'InstancedMesh up vector must match slope normal')
  }
  manager.dispose()
})

test('instance budgets cap dense ruin clusters and leaving the area fully disposes GPU pools without refetching',async()=>{
  let loads=0
  const loader=async url=>{loads++;return fileBytes(url)}
  for(const compact of [false,true]){
    loads=0
    const budget=rubbleBudget(compact)
    const {scene,structure,frames,collapse}=makeDistrict({compact,rubbleLoader:loader})
    const eye=V(0,4,-8)
    // Collapse 10 adjacent buildings inside fine-LOD distance to pressure the global cap.
    for(let i=0;i<10;i++){
      const row=Math.floor(i/5),col=i%5
      collapse(`Block ${i}`,(col-2)*16,row*14,eye)
    }
    await structure.rubble.ensureLoaded()
    frames(2,eye)
    const peak=structure.rubble.stats()
    assert(peak.activeCount>0&&peak.activeCount<=budget.maxTotal,
      `compact=${compact}: activeCount ${peak.activeCount} exceeded ${budget.maxTotal}`)
    for(const [kind,n] of Object.entries(peak.activeByKind)){
      assert(n<=budget.maxPerKind,`compact=${compact}: ${kind} count ${n} exceeded ${budget.maxPerKind}`)
    }
    const group=scene.getObjectByName('Close rubble props')
    assert(group)
    for(const mesh of group.children){
      assert.equal(mesh.castShadow,!compact)
    }

    // Track actual Three.js dispose() calls on geometries and materials when leaving.
    let geoDisposed=0,matDisposed=0
    for(const mesh of group.children){
      const origGeo=mesh.geometry.dispose.bind(mesh.geometry)
      const origMat=mesh.material.dispose.bind(mesh.material)
      mesh.geometry.dispose=()=>{geoDisposed++;origGeo()}
      mesh.material.dispose=()=>{matDisposed++;origMat()}
    }

    // Move far out of cull range: all GPU meshes, geometries and materials must be disposed and detached.
    frames(4,V(2200,4,2200))
    const away=structure.rubble.stats()
    assert.equal(away.activeCount,0)
    assert.equal(away.meshCount,0)
    assert.equal(away.groupAttached,false)
    assert.equal(away.loaded,false)
    assert(!scene.getObjectByName('Close rubble props'))
    assert(geoDisposed>0&&matDisposed>0,'GPU geometries and materials must be disposed on leave')

    // Return to the ruins: pools recreate from cached bytes without refetching GLBs.
    const loadsBeforeReturn=loads
    frames(2,eye)
    await structure.rubble.ensureLoaded()
    frames(2,eye)
    const returned=structure.rubble.stats()
    assert.equal(loads,loadsBeforeReturn,'returning must reuse cached bytes without re-fetching')
    assert.equal(returned.activeCount,peak.activeCount)
    assert.equal(returned.groupAttached,true)
    assert(scene.getObjectByName('Close rubble props'))

    structure.rubble.dispose()
    assert.equal(structure.rubble.stats().cachedAssets,0)
  }
})
