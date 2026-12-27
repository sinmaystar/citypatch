import assert from 'node:assert/strict'
import {survey} from './support/singapore.mjs'
import {Space} from '../src/engine/space.js'
import {dir,V,dist} from '../src/engine/math.js'
import {singaporeSurface} from '../cities/singapore/surface.js'
import {attachQuays} from '../cities/singapore/streets/quays.js'
import {hull} from '../plugins/boating/motion.js'
import {landingPoint} from '../plugins/boating/waterfront.js'
import {settings,vehiclePlan} from '../tools/plugins/registry.mjs'

const map=vehiclePlan(settings('cities/singapore'),'singapore')

const sg=survey()
attachQuays(sg)
const space=new Space(singaporeSurface(sg))
const level=(x,z)=>sg.water(x,z)
const ground=(x,z,upTo)=>space.ground(x,z,upTo)
const ctx={
  water:{level,canFloat:()=>false},vehicles:{nearby:()=>[]},
  terrain:{bounds:space.map.bounds,ground},
  physics:{move:(...args)=>space.move(...args)}
}
const boats=map.vehicles.flatMap(({x,z,yaw,kind,id})=>kind==='boat'?[{p:V(x,level(x,z),z),yaw,id}]:[])
const accessible=[]
for(const boat of boats){
  const {p,yaw,id}=boat
  const f=dir(yaw),r=dir(yaw+Math.PI/2)
  for(const [width,start,end] of hull.sections){
    for(const side of [-1,0,1])for(let k=0;k<=20;k++){
      const point=p.clone().addScaledVector(f,start+(end-start)*k/20).addScaledVector(r,side*width)
      const y=ground(point.x,point.z,p.y+1.24)
      assert(y<p.y-.2,'Boat '+id+' overlaps the shore at '+point.x+', '+point.z+' (floor '+y+')')
    }
  }
  const foot=landingPoint(ctx,boat)
  if(!foot)continue
  assert(dist(foot,p)<=4.35&&foot.y>=level(foot.x,foot.z)-.32)
  assert.equal(ground(foot.x,foot.z,foot.y+.46),foot.y)
  for(let i=0;i<12;i++){
    const edge=foot.clone().addScaledVector(dir(i*Math.PI/6),.3)
    const y=ground(edge.x,edge.z,foot.y+.46)
    assert(Math.abs(y-foot.y)<.24&&y>p.y-.32,'Unsupported foot at berth '+id)
  }
  accessible.push(id)
  console.log('Shore berth',id,foot.toArray(),dist(foot,p))
}
assert(boats.length>0&&accessible.length>0,'At least one boat berth needs a walkable bank')
