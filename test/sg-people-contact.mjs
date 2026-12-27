import assert from 'node:assert/strict'
import {pluginsOnDisk} from '../tools/test-fixtures.mjs'
import * as T from 'three'
import {avatar} from '../src/client/avatar.js'
import {makeActor} from '../src/models/actors/actors.js'
import {poseWalker} from '../src/models/actors/walker.js'
import {makeCycle} from '../src/models/vehicles/garage-cycles.js'
import {cycleRider} from '../plugins/cycling/rig.js'
import {fieldWear} from '../src/models/mounts/field-clothes.js'

const v=(x,y,z)=>new T.Vector3(x,y,z)
const scene=new T.Scene(),hero=makeActor()
scene.add(hero)
const world={scene,hero,p:v(),face:0,vel:v(),casual:true}
const control=avatar(world,{owns:true}),outfit=control.outfit(fieldWear)
const cases=[
  {name:'bicycle',model:makeCycle(false),surfaces:['pedal'],sample:v(0,-.091,-.072)},
  {name:'motorcycle',model:makeCycle(true),surfaces:['coast scrambler'],sample:v(0,-.103,-.075)}
]
const boatSource=new URL('../plugins/boating/models/speedboat.js',import.meta.url)
const tankSource=new URL('../plugins/tank/model.js',import.meta.url)
const installed=pluginsOnDisk()
let boats
if(installed.includes('boating')){
  boats=(await import(boatSource)).boatModels()
  cases.push({name:'boat',model:boats.make(),surfaces:['reef-hardware','Reef'],sample:v(0,-.091,-.074)})
}
if(installed.includes('tank')){
  const model=(await import(tankSource)).makeTank()
  cases.push({name:'tank',model,surfaces:['marine tank command'],sample:v(0,-.087,-.082)})
}

const ray=new T.Raycaster(),toSeat=new T.Matrix4(),point=v()

function soleHeight(mesh,skinJoint,sample){
  const {position,skinIndex}=mesh.geometry.attributes
  let lowest=Infinity
  for(let i=0;i<position.count;i++){
    if(skinIndex&&skinIndex.getX(i)!==skinJoint)continue
    mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld).applyMatrix4(toSeat)
    if(Math.hypot(point.x-sample.x,point.z-sample.z)<.025)lowest=Math.min(lowest,point.y)
  }
  return lowest
}

for(const {name,model,surfaces,sample} of cases){
  const {seat}=model.userData,{rider}=seat.userData
  const mesh=[]
  model.traverse(node=>{if(node.isMesh&&surfaces.includes(node.name))mesh.push(node)})
  scene.add(model)
  const motor=name==='motorcycle',suited=motor||name==='tank'
  const apparel=name==='bicycle'?cycleRider(seat,false).apparel:rider.apparel
  const mount=control.seat(seat,{...rider,apparel,outfit:suited?outfit.token:undefined})
  let minimum=Infinity,maximum=-Infinity
  for(let i=0;i<12;i++){
    // The supports move with the model. Turn, bank, and move the model
    // away from the origin so comparing local and world coordinates would fail.
    const dt=1/24,t=i*dt
    model.position.set(18,-3,-51-t)
    model.rotation.set(.09*Math.sin(i),t,-.16*Math.cos(i))
    const speed=i<2?0:8
    model.userData.pose({t,dt,speed,driver:true,turn:Math.sin(i*.62),brake:i>8,
      water:{y:.031*Math.cos(i),pitch:.06,bank:.03}})
    world.t=t
    poseWalker(world,dt)
    scene.updateMatrixWorld(true)
    assert.equal(mount.crossing,false)
    toSeat.copy(seat.matrixWorld).invert()
    assert.ok(point.setFromMatrixPosition(hero.matrixWorld).applyMatrix4(toSeat).length()<1e-9)
    const clothes=hero.getObjectByName('City • shaded walkwear')
    if(clothes?.visible)clothes.skeleton.update()
    const feet=[]
    if(suited)hero.traverseVisible(node=>{if(node.name==='hero-foot')feet.push(node)})
    for(let index=0;index<2;index++){
      const at=rider.contacts.feet[index].clone().add(sample)
      ray.set(at.clone().applyMatrix4(seat.matrixWorld),v(0,-1,0).transformDirection(seat.matrixWorld))
      ray.far=.2
      const support=ray.intersectObjects(mesh,false)[0]
      assert.ok(support,name+' has a visible support below the sole')
      const sole=soleHeight(clothes?.visible?clothes:feet[index],4+5*index,at)
      const gap=sole-seat.worldToLocal(support.point).y
      minimum=Math.min(gap,minimum);maximum=Math.max(gap,maximum)
      assert.ok(Math.abs(gap)<.008,name+' rendered sole to support gap '+gap+' m')
    }
  }
  if(name==='tank'){
    // The central ray can pass through the open roof down to the cushion.
    ray.set(seat.localToWorld(v(0,1.18,0)),v(0,-1,0).transformDirection(seat.matrixWorld))
    ray.far=.5
    const cushion=ray.intersectObjects(mesh,false)[0]
    assert.ok(cushion,'Open cupola must have a seat cushion')
    const y=seat.worldToLocal(cushion.point).y
    assert.ok(y>.79&&y<.815,'Roof must leave the opening clear above the cushion')
  }
  console.log(name,'shoe-to-support gap in mm',+(minimum*1000).toFixed(2),+(maximum*1000).toFixed(2))
  control.unseat()
  scene.remove(model)
}
boats?.dispose()
