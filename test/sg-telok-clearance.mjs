import assert from 'node:assert/strict'
import {survey} from './support/singapore.mjs'
import {closest,contains} from '../cities/singapore/map/data.js'
import {shopLots} from '../cities/singapore/world/lots.js'

const sg=survey()
const {list}=shopLots(sg)
const corner={x:-3849,z:-593}
const lot=list.find(q=>q.x===-3850.125&&q.z===-591)
assert(lot&&lot.street==='Telok Ayer Street')
// Dimensions of the right pier's low stonework in the Blender template.
function box(lot,u,d,w,l){
  const point=(u,d)=>[lot.x+lot.nz*lot.w*u/6+(lot.x-lot.backX)*d/20,
    lot.z-lot.nx*lot.w*u/6+(lot.z-lot.backZ)*d/20]
  return {pts:[...point(u-w,d-l),...point(u+w,d-l),
    ...point(u+w,d+l),...point(u-w,d+l)]}
}
function clearance(point,geometry){
  const edge={}
  assert(closest(geometry,point.x,point.z,Infinity,true,edge))
  return Math.sqrt(edge.d2)*(contains(geometry,point.x,point.z)?-1:1)
}
const stone=box(lot,2.801,-.147,.245,.3345)
const player={...corner}
const radius=.34,height=1.77,step=.45
assert.equal(sg.push(player,2,radius,height,step),true,'The solid arcade pier must block the player')
const distance=clearance(player,stone)
const neighbourhood=list.filter(q=>q.street===lot.street&&Math.hypot(q.x-corner.x,q.z-corner.z)<14)
const nearby=list.filter(q=>q.street===lot.street&&Math.hypot(q.x-lot.x,q.z-lot.z)<14&&q.x< -3845)
const passage=[]
for(const q of nearby){
  // Probe from each passage midpoint along its covered length, between the
  // front piers and the recessed joinery.
  for(let side=-4;side<=4;side++){
    const point={x:q.x-q.nx*q.depth*.058+q.nz*q.w*side/10,
      z:q.z-q.nz*q.depth*.058-q.nx*q.w*side/10}
    passage.push({position:[point.x,point.z],blocked:sg.push(point,q.y,radius,height,step)})
  }
}
const office={x:-3697,z:-662}
const approach=[]
for(let n=0;n<=16;n++){
  const x=office.x+.34*n,z=office.z+.19*n,point={x,z}
  approach.push({position:[x,z],blocked:sg.push(point,sg.surface(x,z),radius,height,step)})
}
const x=lot.x-(lot.x-lot.backX)*.05,z=lot.z-(lot.z-lot.backZ)*.05
const floor={x,z,contact:sg.ground(x,z,2.5),model:lot.y+lot.sy*.068}
const pieces=neighbourhood.flatMap(q=>[
  box(q,-2.801,-.147,.245,.3345),box(q,2.801,-.147,.245,.3345),box(q,2.923,.279,.077,.077)
])
let contacts=0,deepest=0
for(const q of neighbourhood)for(const end of [-2.8,2.8])for(let sample=-32;sample<=32;sample++){
  const u=(end+sample/64)*q.w/6
  const point={x:q.x+q.nz*u+q.nx*1.2,z:q.z-q.nx*u+q.nz*1.2}
  for(let tick=0;tick<35;tick++){
    point.x-=q.nx*.04;point.z-=q.nz*.04
    const support=sg.ground(point.x,point.z,q.y+step)
    if(!sg.push(point,support,radius,height,step))continue
    contacts++
    deepest=Math.max(deepest,radius-Math.min(...pieces.map(piece=>clearance(point,piece))))
  }
}
console.log(JSON.stringify({corner,player,radius,distance,clearance:distance-radius,floor,passage,approach,contacts,deepest},null,2))
assert(distance>=radius-.002,'Player capsule overlaps the rendered stone pier by '+(radius-distance).toFixed(3)+' m')
assert(passage.every(sample=>!sample.blocked),'A covered walking line hits an obstruction')
assert(approach.every(sample=>!sample.blocked),'A Cecil Court approach hits an obstruction')
assert(Math.abs(floor.contact-floor.model)<.005,'Walking surface must match the tiles')
assert(contacts>0&&deepest<.006,'An approach leaves the capsule in the stonework')
