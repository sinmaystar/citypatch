import {t as msg} from './messages.js'
import {makeVehicle} from '../../src/models/vehicles/actors-vehicles.js'
import {steerAngle,wheelDisplacement,wheelStations} from './contact.js'

import {utility} from './fleet.js'

export const runabout={...utility,title:msg('runabout')}

export function makeRunabout(){
  const model=makeVehicle()
  const meta=model.userData
  const pose=meta.pose,wheels=wheelStations(runabout)
  meta.pose=({support,steering=0,...args}={})=>{
    model.updateMatrix()
    const ground=support&&wheels.map(([x,z],i)=>wheelDisplacement(model.matrix.elements,support[i],runabout,
      x,z,i%2?0:steerAngle(runabout,x,steering)))
    pose({...args,ground})
  }
  const windshield=model.getObjectByName('strait-pane')
  const tyres=[]
  model.traverse(node=>{
    if(node.name!=='wheel-harbor')return
    const rim=node.parent.parent,{x,z}=rim.parent.position
    if(x)tyres.push({rim,bit:1<<((x>0?1:0)+(z>0?2:0))})
  })
  const body=model.getObjectByName('strait-hardware').material
  const pigment=body.color.clone()
  let cabin=false,damage
  const pane=()=>{windshield.visible=!cabin&&!(damage?.glass&1)}
  meta.interior=inside=>{cabin=inside;pane()}
  meta.damage=next=>{
    damage=next
    pane()
    const colour=damage?.phase==='wreck'?.13:damage?.phase==='burning'?.36:damage?.phase==='smoking'?.61:damage?.phase==='damaged'?.82:1
    body.color.copy(pigment).multiplyScalar(colour)
    for(const {rim,bit} of tyres)rim.scale.y=(damage?.tyres&bit)?.76:1
  }
  meta.carSpec=runabout
  meta.steering=()=>meta.seat.userData.rider.contacts.turn
  meta.dispose=()=>{
    const materials=new Set()
    model.traverse(node=>{
      if(!node.isMesh)return
      node.geometry.dispose()
      materials.add(node.material)
    })
    for(const mat of materials)mat.dispose()
  }
  return model
}
