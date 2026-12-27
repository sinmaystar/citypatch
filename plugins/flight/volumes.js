import {dir} from '../../src/engine/math.js'

export const deckSlabs=base=>(base.slabs??[]).map(({x,z,width,depth,bottom})=>
  [x,z,width/2,depth/2,bottom,base.y])

export function parkedBoxes({x,y,z},yaw){
  const aft=dir(yaw).negate()
  return [[0,4.39,.82,2.38],[1.13,1.48,2.98,1.62]].map(([dx,w,d,h])=>
    [x+aft.x*dx,z+aft.z*dx,w,d,y+.36,y+h,'metal',-yaw-Math.PI/2])
}
