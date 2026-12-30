import plan from './precinct.json' with {type:'json'}
import {contains} from '../../../src/engine/survey/data.js'
import {ringAt} from './courts.js'

const {origin,pitch}=plan
const ring=pts=>ringAt(origin,pts,pitch,{})
function patch([rim,...holes]){
  const plot=ring(rim)
  if(holes.length)plot.innerRings=holes.map(ring)
  return plot
}
const bounds=plan.bounds.map(patch)
const ground=Object.entries(plan.ground).flatMap(([kind,list])=>
  list.map(points=>({...patch(points),kind})))
export const surfaces=ground
export const walls=plan.walls.map(pts=>ring(pts).pts)
export const reliefWall=walls[plan.relief]
export const southPond=ground.filter(f=>f.kind==='pond')
export const bridgeDecks=ground.filter(f=>f.kind==='bridge')
export const inCourt=(x,z)=>x>=1430&&x<=1600&&z>=4447&&z<=4887&&bounds.some(f=>contains(f,x,z))
export const besidePool=(x,z)=>x>=1531&&x<1590&&z>4783&&z<4879
export const inPool=(x,z)=>besidePool(x,z)&&southPond.some(f=>contains(f,x,z))
export const onBridge=(x,z)=>besidePool(x,z)&&bridgeDecks.some(f=>contains(f,x,z))
