import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Color,Matrix4,Scene,Vector3} from 'three'
import {Plumes} from '../../src/models/plumes.js'
import {drawWake,leaveWake,retireWake,shedWater,wakeSource} from './wake.js'

function pool(){
  const scene=new Scene()
  const plumes=new Plumes(scene)
  const [mesh]=scene.children
  return {scene,plumes,mesh}
}

function sample(owner,speed,travel=0){
  return {center:new Vector3(0,0,-travel),forward:new Vector3(0,0,-1),
    right:new Vector3(1,0,0),heading:0,speed,owner}
}

test('Moving water rises beside the hull, follows the local water level and clears after stopping',()=>{
  const {scene,plumes,mesh:spray}=pool()
  const forward=new Vector3(0,0,-1)
  let level=2,swell=0,dry=false
  const ctx={
    time:0,weather:()=>({day:1}),water:{level:()=>level,wave:()=>swell,depth:()=>5},
    terrain:{land:()=>dry?3:0},
    stage:{add:m=>scene.add(m),remove:m=>scene.remove(m),wake:packet=>plumes.wake(packet)}
  }
  const boat={p:new Vector3(0,level,0),yaw:0,speed:0,wash:wakeSource(ctx)}
  drawWake(ctx,boat,false)
  assert.equal(scene.children.length,1,'A stopped hull adds no effect to the scene')
  plumes.emit(new Vector3(20,3,20),new Vector3(),0xff6322,.5,3,4,.3)
  boat.speed=20
  const dt=1/60
  for(let i=0;i<24;i++){
    const {x,z}=boat.p
    ctx.time+=dt
    boat.p.addScaledVector(forward,boat.speed*dt)
    assert(leaveWake(ctx,boat,x,z,forward,dt))
    drawWake(ctx,boat,true)
    plumes.update(dt)
  }
  const surface=scene.children.find(child=>child!==spray)
  assert(surface.visible)
  const pos=surface.geometry.attributes.position
  const indices=surface.geometry.index.array.subarray(0,surface.geometry.drawRange.count)
  const heights=()=>Array.from(indices,i=>pos.getY(i))
  const height=heights()
  assert(Math.max(...height)>level+.19,'A moving hull raises a crest above the water')
  const stern=Math.max(...Array.from(indices,i=>pos.getZ(i)))
  assert(stern>boat.p.z+7,'The wash trails the hull over the ground it crossed')
  const fringe=Array.from(indices).filter(i=>Math.abs(pos.getZ(i)-stern)<.0001)
  assert(fringe.every(i=>surface.geometry.attributes.track.getW(i)===0),'A new trail fades to clear on its oldest edge')
  assert(spray.count>1)
  const matrix=new Matrix4(),point=new Vector3(),color=new Color()
  for(let i=0;i<spray.count-1;i++){
    spray.getMatrixAt(i,matrix)
    assert(point.setFromMatrixPosition(matrix).y>level)
    spray.getColorAt(i,color)
    assert(Math.max(color.r,color.g,color.b)-Math.min(color.r,color.g,color.b)<.14,
      'The surface droplets have near-neutral pigments')
  }
  level+=.25
  drawWake(ctx,boat,true)
  assert(heights().every((y,i)=>Math.abs(y-height[i]-.25)<.001),'The crest floats with the local water')
  swell=-.058
  drawWake(ctx,boat,true)
  assert(heights().every(y=>y>level+.012),'A flat survey water plane cannot slice across a trough in the wash')
  dry=true
  drawWake(ctx,boat,true)
  assert(!surface.visible,'There is no wash on a dry shore')
  dry=false
  boat.speed=0
  drawWake(ctx,boat,false)
  assert(surface.visible,'Detached wash remains briefly behind a stopped boat')
  ctx.time+=1.7
  drawWake(ctx,boat,false)
  assert(!surface.visible,'Settled water leaves no active wash')
  retireWake(boat.wash)
  plumes.update(dt)
  assert.deepEqual(scene.children,[spray],'Only the boat surface leaves the scene')
  assert.equal(spray.count,1,'Removing boating also discards only its airborne spray')
  spray.getColorAt(0,color)
  assert.equal(color.getHex(),0xff6322,'Shared fire pigment survives boating cleanup')
})

test('Propeller spray stays within the shared pool and disperses after throttle stops',()=>{
  const {plumes,mesh}=pool()
  const owner={active:true,wetDepth:()=>0,levelAt:()=>0}
  shedWater(packet=>plumes.wake(packet),sample(owner,30))
  plumes.update(1/60)
  assert.equal(mesh.count,0,'Spray requires water at the emission point')
  owner.wetDepth=()=>4
  shedWater(packet=>plumes.wake(packet),sample(owner,0))
  plumes.update(1/60)
  assert.equal(mesh.count,0,'A stationary boat cannot emit fresh spray')
  let peak=0
  const dt=1/60,speed=31
  let covered=0
  for(let i=0;i<360;i++){
    covered+=speed*dt
    if(covered>=1.092){
      covered%=1.092
      shedWater(packet=>plumes.wake(packet),sample(owner,speed,i*speed*dt))
    }
    plumes.update(dt)
    peak=Math.max(peak,mesh.count)
  }
  assert(peak>16&&peak<130,'Sustained spray leaves room in the 566-slot effects pool')
  plumes.update(.42)
  assert.equal(mesh.count,0,'A stopped boat leaves no long-lived spray')
})
