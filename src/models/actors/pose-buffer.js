import {Object3D} from 'three'

// Keep Euler and quaternion linked without ever handing out an actor node.
// Each callback reads the current pose. Retained channels cannot move a joint
// between calls, including after the controlling activity has gone away.
export function poseBuffer(){
  const joints=new Map()
  function bind(node){
    const {position,rotation,quaternion,scale}=new Object3D()
    const view=Object.freeze({position,rotation,quaternion,scale})
    joints.set(view,node)
    return view
  }
  function edit(parts,action,current){
    for(const view of parts)copy(view,joints.get(view))
    const value=action()
    if(current&&!current())return
    for(const {position:p,scale:s,quaternion:q} of parts){
      if(!Number.isFinite(p.x+p.y+p.z+s.x+s.y+s.z+q.lengthSq())||q.lengthSq()<1e-12)
        throw TypeError('Invalid avatar pose transform')
    }
    for(const view of parts)copy(joints.get(view),view)
    return value
  }
  return {bind,edit}
}

function copy(to,from){
  to.position.copy(from.position)
  to.rotation.copy(from.rotation)
  to.scale.copy(from.scale)
}
