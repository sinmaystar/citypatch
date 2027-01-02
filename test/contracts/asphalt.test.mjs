import test from 'node:test'
import assert from 'node:assert/strict'
import {MeshLambertMaterial,Raycaster,Scene,Vector3} from 'three'
import {Space} from '../../src/engine/space.js'
import {Survey} from '../../src/engine/survey/data.js'
import {surveySurface} from '../../src/engine/survey/surface.js'
import {destructionSolids} from '../../src/engine/destruction/solids.js'
import {asphaltField,depthAt,floorAt} from '../../src/engine/destruction/asphalt.js'
import {asphalt} from '../../src/models/destruction/asphalt.js'
import {asphaltMaterial} from '../../src/models/destruction/asphalt-mask.js'
import {craterMesh} from '../../src/models/destruction/asphalt-mesh.js'

const grid={x:-1024,z:-256,width:256,height:64,step:8,encoding:'coastal'}
const v=(x,y,z)=>new Vector3(x,y,z)
const down=v(0,-1,0)

test('traffic can skip shallow cuts but finds the deep side of a crater across a cell boundary',()=>{
  const field=asphaltField()
  const height=()=>[8,8]
  const hit=depth=>field.stamp({x:-16.25,z:0,radius:4,angle:0,depth},height)
  hit(.14)
  assert(!field.deepCutsIn(-30,-4,-8,4))
  hit(1.6)
  assert(field.deepCutsIn(-40,-9,-17,-.3))
  assert(field.deepCutsIn(-15,.3,8,4))
  assert(!field.deepCutsIn(0,4,35,7))
})

test('a small strike stores a local patch and keeps its sloping grade as the cut field expands',()=>{
  const field=asphaltField()
  const height=(x,z)=>[1.3*x+z,1.3*x+z+.124]
  const strike=(x,z)=>field.stamp({x,z,radius:.42,angle:.43,depth:.078},height)
  const x=6.375,z=6.625
  strike(x,z)
  const cell=field.at(x,z)
  assert.ok(Object.values(cell.base).reduce((n,a)=>n+a.byteLength,0)<1300)
  const depth=depthAt(cell,x,z),floor=floorAt(cell,x,z,depth)
  assert.ok(depth>0&&Math.abs(floor+depth-height(x,z)[1])<1e-5)
  assert.equal(depthAt(cell,10,10),0)
  for(const [u,v] of [[1,13],[14,2],[15.875,15.875],[-.085,.13]]){
    strike(u,v)
    assert.equal(depthAt(cell,x,z),depth)
    assert.equal(floorAt(cell,x,z,depth),floor)
    assert.ok(depthAt(field.at(u,v),u,v)>0)
  }
  assert.equal(depthAt(cell,0,.12),depthAt(field.at(-.01,.12),0,.12))
  assert.equal(depthAt(cell,10,10),0)
})

test('a crater spanning four cells has a finite exposed edge and admits shots under the subgrade',()=>{
  const field=asphaltField(),scene=new Scene()
  const ground=(x,z)=>{
    const y=16-.017*x+.012*z
    return [y,y+(Math.abs(z)<5.87?.065:.194)]
  }
  field.stamp({x:0,z:0,radius:8.82,angle:.24,depth:3.15},ground)
  for(const cell of field.cells.values())craterMesh(scene,cell)
  scene.updateMatrixWorld(true)
  const check=(origin,direction)=>{
    const visual=new Raycaster(origin,direction,0,20).intersectObjects(scene.children)[0]
    const actual=field.trace(origin,direction,20)
    assert(Math.abs(actual-(visual?.distance??20))<.002)
    return actual
  }
  assert(check(v(-12,15,-1),v(1,0,0))<20)
  assert.equal(check(v(-12,11,-1),v(1,0,0)),20)
  assert.equal(check(v(6.73,18.68,4.54),v(-.068,-.996,-.056).normalize()),20)
  for(const dx of [-1,0,1])for(const dz of [-1,0,1]){
    const direction=v(dx,-1.7,dz).normalize()
    const start=v(-dx,18,-dz)
    assert(check(start,direction)<8)
  }
})

function segment(flags,w,x,z,endX,endZ){
  const row=Buffer.alloc(22)
  row[0]=16
  row[1]=flags
  row.writeUInt16LE(w*10,2)
  row.writeUInt16LE(20,4)
  row.writeUInt16LE(2,8)
  row.writeInt32LE(x*8,10)
  row.writeInt32LE(z*8,14)
  row.writeInt16LE((endX-x)*8,18)
  row.writeInt16LE((endZ-z)*8,20)
  return row
}

function site(){
  const count=grid.width*grid.height,gridBytes=Buffer.alloc(2*count+8)
  gridBytes.fill(24,0,count)
  gridBytes.fill(6,count,count*2)
  gridBytes.writeUInt32LE(2,count*2)
  const bytes=Buffer.concat([gridBytes,segment(0,12,-120,0,120,0),
    segment(1,9,20,-64,20,64),Buffer.from('[["Road"],{}]')])
  const data=new Survey(bytes,{grid,projection:{lon:0,lat:0,east:77000,north:110670}})
  data.readVectors(bytes)
  const space=new Space(surveySurface({},data)),scene=new Scene(),pieces=new Map(),effects=[]
  const solids=destructionSolids(data)
  const damage=asphalt({data,space,scene,solids:{set(owner,parts){
    pieces.set(owner,parts)
    solids.set(owner,parts)
  }},emit:(...event)=>effects.push(event)})
  data.destruction={asphalt:damage,solids}
  return {data,scene,space,pieces,damage,effects}
}

function hit(damage,space,x,z,kind='rifle',amount=143){
  const y=space.map.surface(x,z,17)
  return damage.impact({kind,position:v(x,y,z),direction:down,damage:amount})
}

function blast(damage,kind,x,y,z,radius,amount){
  damage.explode({kind,position:v(x,y,z),radius,damage:amount})
}

test('road hits deepen one ground surface across asphalt, feet, and camera rays',()=>{
  const {data,space,damage,scene}=site()
  const x=.05,z=.05,before=space.height(x,z)
  assert(hit(damage,space,x,z,'bullet',22))
  const pockmark=space.height(x,z)
  assert(pockmark<before-.03)
  assert(hit(damage,space,x,z))
  const after=space.height(x,z),above=v(x,before+.2,z)
  assert(after<pockmark-.2)
  assert.equal(space.ground(x,z,before+.4),after)
  assert.equal(data.land(x,z),16)
  assert(Math.abs(above.y-space.trace(above,down,2)-after)<.002)
  damage.step(.016,above)
  scene.updateMatrixWorld(true)
  const contact=new Raycaster(above,down).intersectObjects(scene.children).find(hit=>hit.object.name==='Crater · broken roadbed')
  assert(contact)
  assert(Math.abs(contact.point.y-after)<.001)
  assert.equal(space.height(0,2),before)
})

test('separated shots share a road mesh without uploading the untouched street between them',()=>{
  const {space,damage,scene}=site()
  const cuts=[[1,1],[14,4]]
  for(const [x,z] of cuts)assert(hit(damage,space,x,z,'bullet',22))
  damage.step(1/60,v(8,19,2))
  scene.updateMatrixWorld(true)
  const mesh=scene.getObjectByName('Crater · broken roadbed')
  const {index,attributes,boundingBox}=mesh.geometry
  assert(boundingBox.min.y>15,'unsampled terrain must not pull the mesh bounds to sea level')
  assert.equal(new Set(index.array).size,attributes.position.count)
  const ray=(x,z)=>new Raycaster(v(x,19,z),down).intersectObject(mesh)[0]
  for(const [x,z] of cuts)assert(Math.abs(ray(x,z).point.y-space.height(x,z))<.001)
  assert.equal(ray(7.5,2.5),undefined)
})

test('sustained strafing recycles loose material without refilling the road or losing the newest hit',()=>{
  const {space,damage,scene,pieces}=site()
  const eye=v(8,19,3)
  const y=space.height(2,3)
  blast(damage,'shell',2,y+.1,3,10.75,230)
  const depth=damage.depression(2,3)
  const first=v(7,y,.5)
  for(let i=0;i<96;i++){
    const x=first.x+(i%12)*.74,z=first.z+Math.floor(i/12)*.68
    assert(hit(damage,space,x,z,'cannon',14))
  }
  const check=()=>{
    assert(damage.depression(first.x,first.z)>.2)
    assert(damage.depression(15.14,5.26)>.2)
    assert.equal(damage.depression(2,3),depth)
    const resting=[...pieces.values()].flat()
    assert(resting.some(p=>p.x<5),'light strikes leave the big crater rim in place')
    assert(resting.length<=128,'bounded settled collision prisms in one 16 m cell')
    const chips=scene.getObjectsByProperty('name','Loose asphalt chips')
    assert(chips.length>0&&chips.reduce((n,m)=>n+m.count,0)<=512)
  }
  damage.step(1/60,eye)
  check()
  damage.step(1/60,v(725,19,3))
  assert(!scene.getObjectByName('Loose asphalt chips'))
  damage.step(1/60,eye)
  check()
})

test('a blast sinks and breaks the road across tile edges and survives leaving and returning',()=>{
  const {space,damage,pieces,scene,effects}=site()
  const x=-16,z=0,before=space.height(x,z)
  blast(damage,'shell',x,before+.2,z,10.75,230)
  const depth=damage.depression(x,z)
  assert(depth>1.5)
  assert(Math.abs(space.height(x-.001,z)-space.height(x+.001,z))<.005)
  assert.equal(space.height(x,z+9),before-.065)
  assert([...pieces.values()].flat().some(piece=>piece.w>.25&&piece.top>piece.y+.1))
  damage.step(.016,v(x,before,z))
  assert(scene.getObjectByName('Asphalt · surface cracks'))
  assert(scene.getObjectByName('Fractured asphalt · rubble and grit'))
  assert.equal(effects.at(-1)[0],'gravel')
  blast(damage,'bomb',x+.65,space.height(x+.65,z)+.24,z,21,336)
  const deeper=space.height(x,z)
  assert(deeper<before-depth-.6)
  damage.step(.016,v(x+600,before,z))
  assert.equal(scene.getObjectByName('Crater · broken roadbed'),undefined)
  assert.equal(space.height(x,z),deeper)
  damage.step(.016,v(x,before,z))
  assert(scene.getObjectByName('Crater · broken roadbed'))
  assert.equal(space.height(x,z),deeper)
})

test('a bomb near the verge tears the road without painting cracks across bare ground',()=>{
  const {space,damage,scene}=site()
  const x=-6,z=3.8,y=space.height(x,z)
  blast(damage,'bomb',x,y+.06,z,21,336)
  damage.step(1/60,v(x,y,z))
  const cracks=scene.getObjectByName('Asphalt · surface cracks')
  assert(cracks)
  const points=cracks.geometry.attributes.position
  let east=false,west=false
  for(let i=0;i<points.count;i++){
    assert(Math.abs(points.getZ(i))<6.24,'asphalt ends six metres from the centreline')
    if(points.getX(i)>x+6)east=true
    if(points.getX(i)<x-6)west=true
  }
  assert(east&&west,'a large blast fractures both approaches')
})

test('a street at a distance keeps its crater and wheel obstacles without rendering grit',()=>{
  const {space,damage,scene}=site()
  const point=v(6,space.height(6,2),2)
  blast(damage,'shell',point.x,point.y+.08,point.z,10.75,230)
  const chips=()=>scene.getObjectByName('Loose asphalt chips')
  damage.step(1/60,point)
  const count=chips().count
  const next=space.ground(6,2)
  damage.step(1/60,v(113,4,0))
  assert(!chips())
  assert(scene.getObjectByName('Crater · broken roadbed'))
  assert(scene.getObjectByName('Fractured asphalt · rubble and grit'))
  assert.equal(space.ground(6,2),next)
  damage.step(1/60,point)
  assert.equal(chips().count,count)
  assert.equal(space.ground(6,2),next)
})

test('settling debris across the cell boundary keeps the uncut road mesh until that surface changes',()=>{
  const {space,damage,scene}=site()
  const eye=v(-18,space.height(-18,3),3)
  const drop=x=>{
    const before=space.height(x,3)
    blast(damage,'frag',x,before+.1,3,8.7,152)
    damage.step(1/60,eye)
    assert(space.height(x,3)<before-.06)
  }
  drop(-18)
  const left=()=>scene.getObjectsByProperty('name','Crater · broken roadbed')
    .find(mesh=>mesh.geometry.boundingBox.max.x<=-15.999)
  const bed=left(),grade=space.height(-18,3)
  assert(bed)
  let disposed=0
  bed.geometry.addEventListener('dispose',()=>disposed++)
  drop(-13.2)
  assert.equal(space.height(-18,3),grade)
  assert.equal(disposed,0,'a nearby pile can move without replacing this surface')
  assert.equal(left(),bed)
  drop(-17.8)
  assert.equal(disposed,1)
  assert.notEqual(left(),bed)
  assert(space.height(-18,3)<grade)
  damage.step(1/60,v(630,9,0))
  assert(!left())
  damage.step(1/60,eye)
  assert(left())
})

test('a tyre, a bullet and a visual ray meet the upturned fragments of pavement at the same height',()=>{
  const {space,damage,scene,pieces}=site()
  const grade=space.height(0,0)
  blast(damage,'shell',0,grade+.1,0,10.75,230)
  damage.step(.016,v(0,grade,0))
  const slabs=[...pieces.values()].flat()
  const ruins=scene.getObjectsByProperty('name','Fractured asphalt · rubble and grit')
  scene.updateMatrixWorld(true)
  let contacts=0
  for(const slab of slabs){
    const ray=v(slab.x,grade+2,slab.z)
    const y=space.ground(ray.x,ray.z)
    if(y<=space.height(ray.x,ray.z)+.035)continue
    const visible=new Raycaster(ray,down).intersectObjects(ruins)[0]
    assert(visible)
    assert.ok(Math.abs(visible.point.y-y)<.002)
    assert.ok(Math.abs(ray.y-space.trace(ray,down,6)-y)<.002)
    contacts++
  }
  assert(contacts>=6)
})

test('the ragged edges of a bomb crater stop lateral shots where the visible asphalt ends',()=>{
  const {data,space,damage,scene}=site()
  const grade=space.height(0,0)
  blast(damage,'bomb',0,grade+.14,0,21,336)
  damage.step(1/60,v(0,grade,0))
  const debris=scene.getObjectsByProperty('name','Fractured asphalt · rubble and grit')
  scene.updateMatrixWorld(true)
  let contacts=0
  for(const lift of [.057,.15,.33])for(let i=0;i<96;i++){
    const angle=i*Math.PI/48
    const origin=v(0,grade+lift,0),direction=v(Math.cos(angle),0,Math.sin(angle))
    const visual=new Raycaster(origin,direction,0,15).intersectObjects(debris)[0]
    const hit=data.destruction.solids.trace(origin,direction,15)
    assert(Math.abs(hit-(visual?.distance??15))<.002)
    if(visual)contacts++
  }
  assert(contacts>30)
})

test('low shots across the crater catch narrow kerbs between terrain samples even when unloaded',()=>{
  const {space,damage,scene}=site()
  const grade=space.height(0,0),origin=v(0,grade+.057,0)
  blast(damage,'bomb',0,grade+.14,0,21,336)
  damage.step(1/60,origin)
  scene.updateMatrixWorld(true)
  const road=scene.getObjectsByProperty('name','Crater · broken roadbed')
  const shots=[13,36,64,84].map(i=>{
    const angle=i*Math.PI/48,direction=v(Math.cos(angle),0,Math.sin(angle))
    const contact=new Raycaster(origin,direction,0,15).intersectObjects(road)[0]
    assert(contact?.distance>6&&contact.distance<9)
    return {direction,range:contact.distance}
  })
  for(const eye of [origin,v(1700,19,1000),origin]){
    damage.step(1/60,eye)
    for(const {direction,range} of shots){
      assert.equal(space.trace(origin,direction,15,false),15)
      assert(Math.abs(space.trace(origin,direction,15)-range)<.002)
    }
  }
})

function surfaceUniforms(data){
  const shader={vertexShader:'',fragmentShader:'',uniforms:{}}
  asphaltMaterial(new MeshLambertMaterial(),data,'terrain').onBeforeCompile(shader)
  return shader.uniforms
}

test('a new hit in a scarred district uploads only the affected texture layer',()=>{
  const {space,damage,data:map}=site()
  const eye=v(0,4,0)
  for(let x=-104;x<108;x+=16)assert(hit(damage,space,x,2,'bullet',22))
  damage.step(.016,eye)
  const {asphaltAtlas}=surfaceUniforms(map)
  const texture=asphaltAtlas.value
  assert.ok(texture.image.depth>=3)
  const {data,depth}=texture.image,span=data.length/depth
  const before=data.slice()
  texture.clearLayerUpdates()
  assert(hit(damage,space,88,2))
  damage.step(.016,eye)
  assert.equal(asphaltAtlas.value,texture)
  assert.equal(texture.layerUpdates.size,1)
  for(let i=0;i<depth;i++){
    const start=i*span,end=start+span
    const changed=!data.subarray(start,end).every((v,j)=>v===before[start+j])
    assert.equal(changed,texture.layerUpdates.has(i))
  }
})

test('a remote second hit refreshes the road cut when the last visible crater streams back',()=>{
  const {space,damage,data}=site()
  const x=8,z=3,y=space.height(x,z),near=v(x,y,z),far=v(600,y,z)
  assert(hit(damage,space,x,z,'bullet',22))
  damage.step(.016,near)
  const {asphaltWindow,asphaltAtlas}=surfaceUniforms(data)
  const visibleDepth=()=>Math.max(...asphaltAtlas.value.image.data.filter((_,i)=>i%2===0))
  assert(Math.abs(visibleDepth()-damage.depression(x,z))<.002)
  damage.step(.016,far)
  assert.equal(asphaltWindow.value.z,0)
  assert(hit(damage,space,x,z))
  damage.step(.016,far)
  assert(y-space.height(x,z)>.25)
  damage.step(.016,near)
  assert(Math.abs(visibleDepth()-damage.depression(x,z))<.002)
})

test('terrain and tagged road surfaces can share a finish without sharing clipping modes',()=>{
  const finish=new MeshLambertMaterial(),data={}
  const top=asphaltMaterial(finish,data,'terrain'),street=asphaltMaterial(finish,data,'tagged')
  assert.notEqual(top.customProgramCacheKey(),street.customProgramCacheKey())
  assert.equal(asphaltMaterial(finish,data,'terrain'),top)
})

test('several distant explosions change support immediately and do not mount a distant road',()=>{
  const {space,damage,scene}=site()
  const y=space.height(0,0),near=v(0,y,0),far=v(780,y,25)
  for(const x of [0,1,2])blast(damage,'shell',x,y+.14,0,10.75,230)
  assert(space.height(1,0)<y-1.5)
  assert.equal(scene.children.length,0)
  damage.step(.016,far)
  assert.equal(scene.children.length,0)
  damage.step(.016,near)
  const floor=scene.getObjectByName('Crater · broken roadbed')
  assert(floor)
  const material=floor.material
  damage.step(.016,near)
  assert.equal(scene.getObjectByName('Crater · broken roadbed'),floor)
  blast(damage,'bomb',1,space.height(1,0)+.1,0,21,336)
  damage.step(.016,near)
  const next=scene.getObjectByName('Crater · broken roadbed')
  assert.notEqual(next,floor)
  assert.equal(next.material,material)
})

test('blasts high above a road, and direct hits on an overpass, leave the ground intact',()=>{
  const {space,damage,scene,pieces}=site()
  const road=space.height(0,0),overpass=space.height(20,0)
  assert(overpass>road+3)
  blast(damage,'bomb',0,road+45,0,21,336)
  assert.equal(space.height(0,0),road)
  assert.equal(damage.impact({kind:'rifle',position:v(20,overpass,0),direction:down,damage:143}),false)
  damage.step(.016,v(20,overpass,0))
  assert.equal(scene.children.length,0)
  assert.equal(pieces.size,0)
  blast(damage,'shell',20,road+.2,0,10.75,230)
  assert(damage.depression(20,0)>1)
  assert.equal(space.height(20,0),overpass)
  assert(space.height(20,0,road+.2)<road-1)
})


test('coastal dry-land bomb craters stay above the water surface so sea planes do not clip through',()=>{
  const field=asphaltField()
  const ground=()=>[2.1,2.2]
  const water=()=>0
  field.stamp({x:0,z:0,radius:8.8,angle:0,depth:3.15},ground,(x,z)=>water(x,z)+.22)
  const cell=field.at(0,0)
  const depth=depthAt(cell,0,0),floor=floorAt(cell,0,0,depth)
  assert.ok(depth>1.8&&depth<=2.0,'crater remains deep on coastal ground: '+depth)
  assert.ok(floor>=.219,'crater floor stays above sea wave height: '+floor)
})
