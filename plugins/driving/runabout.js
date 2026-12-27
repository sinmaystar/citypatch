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
  meta.interior=inside=>{windshield.visible=!inside}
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
