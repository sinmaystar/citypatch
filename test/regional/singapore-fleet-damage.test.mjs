import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,Mesh,MeshBasicMaterial,Raycaster} from 'three'
import {V} from '../../src/engine/math.js'
import {damageWorld} from '../../src/engine/damage.js'
import {fleetDamage,wear} from '../../src/gameplay/driving/damage.js'
import {models,roadCommercial} from '../../cities/singapore/driving/street-props.js'
import {rideRig} from '../../plugins/traffic/test-rig.mjs'
import {passingCrew,seatedDriver} from '../../plugins/traffic/cabins.js'
import {ferryGuest} from '../../cities/singapore/people/people.js'

function street(t,id){
  const model=models.find(m=>m.id===id)
  const v={model,kind:model.kind,p:V(),yaw:0,speed:0}
  const damage=damageWorld((_o,_d,r)=>r)
  const {context}=rideRig({}, {}, {}, {damage})
  const fleet=fleetDamage(context,visit=>visit(v))
  const mesh=new Mesh(roadCommercial(model),new MeshBasicMaterial({side:DoubleSide}))
  t.after(()=>{fleet.dispose();mesh.geometry.dispose();mesh.material.dispose()})
  function target(origin,direction){
    const [surface]=new Raycaster(origin,direction).intersectObject(mesh)
    const {treatment,pivot}=mesh.geometry.attributes
    return {material:treatment.getX(surface.face.a),axle:pivot.getZ(surface.face.a),
      hit:damage.trace(origin,direction,15)}
  }
  return {v,target,damage,fleet}
}

test('the Fresh truck takes panel hits on cargo and glass hits on the cab',t=>{
  const {v,target}=street(t,'fresh')
  const cargo=target(V(-3,2.2,0),V(1,0,0))
  assert.notEqual(cargo.material,2)
  assert.equal(cargo.hit.part,'body')
  assert.equal(cargo.hit.hit({kind:'bullet',damage:22}).effect,'panel')
  assert.equal(v.damage.glass,0)
  const side=target(V(-3,1.5,-2.07),V(1,0,0))
  assert.equal(side.material,2)
  assert.equal(side.hit.part,'leftPane')
  assert.equal(side.hit.hit({kind:'bullet',damage:22}).effect,'shatter')
  const front=target(V(0,1.54,-5),V(0,0,1))
  assert.equal(front.material,2)
  assert.equal(front.hit.part,'windshield')
})

for(const id of ['straits','city95'])test(id+' can puncture all three axles independently',t=>{
  const {v,target,damage}=street(t,id)
  const finishes=new Set()
  for(const z of v.model.axles)for(const sign of [-1,1]){
    const {hit,axle}=target(V(sign*3,.478,z),V(-sign,0,0))
    assert.ok(Math.abs(axle-z)<.001)
    const grip=v.damage?.grip??1
    assert.equal(hit.hit({kind:'bullet',damage:22}).effect,'puncture',z+' at side '+sign+' hit '+hit.part)
    assert.ok(v.damage.grip<=grip)
    finishes.add(wear(v))
  }
  assert.equal(finishes.size,6)
  assert.equal(v.damage.glass,0)
  assert.equal(damage.trace(V(-3,1.9,0),V(1,0,0),6).part,'leftPane')
})

test('a bus wreck has no seated crew in either the street or passenger view',t=>{
  const {v,damage,fleet}=street(t,'sun12')
  Object.assign(v,{seed:48,steer:0,fx:0,fz:-1,rx:1,rz:0,pitch:0,roll:0})
  function visible(crew){
    const roles=[]
    crew(v,ferryGuest,guest=>{if(guest.visible)roles.push(guest.role)})
    return roles
  }
  assert.deepEqual(visible(seatedDriver),['driver'])
  assert.ok(visible(passingCrew).includes('seated'))
  damage.blast({kind:'shell',position:V(0,.7,0),radius:2,damage:230})
  for(let i=0;i<70;i++){damage.step(1/60);fleet.step(1/60)}
  assert.equal(v.damage.phase,'wreck')
  assert.deepEqual({street:visible(passingCrew),passenger:visible(seatedDriver)},{street:[],passenger:[]})
})
