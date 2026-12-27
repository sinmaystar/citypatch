import {Space} from '../../src/engine/space.js'

// A controlled strip of coast for collision, animation and line-of-sight tests.
// Sea south of the training deck, tarmac beyond the inlet.
export const height=(_x,z)=>z<65?-7:1
export const range={
  land:height, ground:height, surface:height, water:()=>0,
  push:()=>false, trace:(_p,_d,length)=>length, soffit:()=>null,
  road:()=>null, cover:()=>0, walls:new Map()
}
export const start={x:23,z:88,yaw:0,pitch:-.08,name:'Test apron'}

export function trainingSpace(){
  const space=new Space({...range,bounds:{west:-40000,east:40000,north:-40000,south:40000},
    seaFloor:height,occluded:(x,y,z)=>y<Math.max(-.07,height(x,z))})
  space.block(23,-21,22.5,7.8,-2,3.5,'metal')
  return space
}
