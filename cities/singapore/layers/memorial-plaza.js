import {kranjiPoint,localMemorial,kranjiAngle,memorial} from '../places/heritage/kranji-plan.js'

export function layer(){
  const {wing,pad}=memorial
  return {
    angle:kranjiAngle+wing,level:28+pad,
    point:(u,b)=>kranjiPoint(u*Math.cos(wing)+b*Math.sin(wing),b*Math.cos(wing)-u*Math.sin(wing)),
    local:localMemorial
  }
}
