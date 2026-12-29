const shallows=Object.freeze({habitat:'fresh',zone:'shallows'})
const pools=Object.freeze({habitat:'fresh',zone:'pools'})

export function layer(){
  return Object.freeze({at:(_x,_z,depth)=>depth>2.5?pools:shallows})
}
