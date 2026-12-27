import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {test} from 'node:test'
import {V,dir,dist} from '../src/engine/math.js'
import {canvasDocument} from './support/venue-sdk.mjs'
import {vehicleWorld} from './support/vehicle-world.mjs'

const installed=id=>existsSync(new URL('../plugins/'+id+'/plugin.json',import.meta.url))
const requirements={
  car:{id:'driving',halfWidth:1.04,halfLength:2.12,roof:1.91},
  boat:{id:'boating',landing:true,halfWidth:1.14,halfLength:2.66,roof:1.24}
}

const carAssets=installed('driving')?(await import('../plugins/driving/build.mjs')).assets:null

async function setup(kind,rows){
  const {id}=requirements[kind]
  const {default:manifest}=await import('../plugins/'+id+'/plugin.json',{with:{type:'json'}})
  const api=await import('../plugins/'+id+'/index.js')
  const plugin={...manifest,config:{},sites:[]}
  if(kind==='car'){
    const asset=(_name,bytes,type)=>'data:'+type+';base64,'+Buffer.from(bytes).toString('base64')
    plugin.assets=carAssets({map:{vehicles:rows},config:plugin.config,asset})
  }
  const also=[]
  if(installed('glider')){
    const {propulsion}=await import('../plugins/glider/propulsion.js')
    also.push({plugin:{id:'glider',requires:['avatar','camera','events','sound'],config:{}},api:{create:propulsion}})
  }
  return vehicleWorld({rows,plugin,api,also})
}

function coordinates(kind){
  return kind==='boat'?V(24,0,28):V(0,1,90)
}

function rows(kind,...positions){
  return positions.map(({x,y,z,yaw=0})=>({kind,x,y,z,yaw,...(kind==='car'?{fleet:'strait'}:{})}))
}

function interact(range,hz){
  assert(range.near)
  range.step(1/hz,{taps:['KeyE']})
}

function approaches(range,position){
  for(let i=0;i<72;i++){
    const d=dir(i*Math.PI/36)
    for(const altitude of [0,2.6]){
      const p=position.clone().addScaledVector(d,-4)
      p.y+=altitude
      let hit=false
      for(let j=0;j<40;j++){
        if(range.space.move(p,d.x*.2,d.z*.2,.34,1.77,.45))hit=true
        assert(range.space.ground(p.x,p.z)<=p.y+.45,'penetration at bearing '+i)
      }
      assert.equal(hit,altitude===0)
    }
  }
}

function passenger(range,position,hz,{roof,landing}){
  const {world,place,step}=range
  const axis=dir(Math.PI/2)
  // Approach the hull on a landing stage. The pedestrian collision contract
  // must remain runnable in an edition with no water locomotion provider.
  if(landing)range.space.block(position.x+2.42,position.z,1.25,2.71,-6,.045,'timber')
  place(position.clone().addScaledVector(axis,2.4),-Math.PI/2)
  for(let i=0;i<hz;i++)step(1/hz,{keys:['KeyW','ShiftLeft']})
  const clearance=world.p.clone().sub(position).dot(axis)
  assert(clearance>1.3&&clearance<1.6,'walk-through or unreachable hull at '+clearance)
  interact(range,hz);assert(world.mount)
  interact(range,hz);assert(!world.mount,'leaving a vehicle on a supported surface releases the seat')
  assert(dist(world.p,position)>2)
  interact(range,hz);assert(world.mount)
  interact(range,hz);assert(!world.mount,'leaving a vehicle on a supported surface releases the seat')

  place(position.clone().add(V(0,9,0)))
  for(let i=0;i<2*hz;i++)step(1/hz)
  assert(!world.air&&!world.swim&&Math.abs(world.vel.y)<1e-4)
  assert(Math.abs(world.p.y-position.y-roof)<.06)
  assert(dist(world.p,position)<.01)
  world.yaw=Math.PI/2
  if(installed('glider')){
    for(let i=0;i<Math.ceil(hz*.6);i++)step(1/hz,{keys:['KeyW','Space','ShiftLeft']})
    assert(world.plugins.states.glider.flying&&world.p.y>position.y+3&&dist(world.p,position)>3)
  }
}

function collision(range,centre,hz,angle,shape){
  const {world,place,step}=range
  place(centre.clone().add(V(2.4,0,22)))
  interact(range,hz)
  assert(world.mount)
  let collided=false
  for(let i=0;i<hz*6;i++){
    step(1/hz,{keys:['KeyW','ShiftLeft']})
    if(range.current.state.speed<0){collided=true;break}
  }
  const gap=dist(world.p,centre)
  const a=dir(0),b=dir(angle),rightA=dir(Math.PI/2),rightB=dir(angle+Math.PI/2)
  const relative=world.p.clone().sub(centre)
  const projection=(axis,along,right)=>shape.halfLength*Math.abs(axis.dot(along))+
    shape.halfWidth*Math.abs(axis.dot(right))
  const clearance=Math.max(...[a,b,rightA,rightB].map(axis=>Math.abs(relative.dot(axis))-
    projection(axis,a,rightA)-projection(axis,b,rightB)))
  assert(collided&&clearance>=-.001&&clearance<.4,'overlap or false stop with '+clearance+' m hull clearance')
  const target=world.vehicles.find(v=>dist(centre,v.p)<.01)
  assert(target&&dist(target.p,centre)<.01,'the parked vehicle moved')
  for(let i=0;i<Math.ceil(hz*.65);i++)step(1/hz,{keys:['KeyS']})
  assert(dist(world.p,centre)>gap+1,'unable to reverse away')
  assert(range.space.ground(centre.x,centre.z+22)<centre.y+.5,'stale collider at the moving vehicle origin')
  if(shape.landing){
    interact(range,hz)
    assert(world.mount,'reject offshore exit without water locomotion')
    range.space.block(world.p.x+2.42,world.p.z,1.25,2.71,-6,.045,'timber')
  }
  interact(range,hz)
  assert(!world.mount,'leaving a vehicle on a supported surface releases the seat')
}

for(const [kind,shape] of Object.entries(requirements)){
  test(kind+' parked and moving hulls at 20, 60 and 90 Hz',{skip:!installed(shape.id)},async t=>{
    canvasDocument(t)
    const position=coordinates(kind)
    const oblique=await setup(kind,rows(kind,{...position,yaw:.815}))
    try{approaches(oblique,position)}
    finally{oblique.dispose()}
    console.log(kind+' 72 oblique approaches and overhead passes OK')
    for(const hz of [20,60,90]){
      const pair=await setup(kind,rows(kind,position,position.clone().add(V(21,0,0))))
      try{
        passenger(pair,position,hz,shape)
        passenger(pair,position.clone().add(V(21,0,0)),hz,shape)
      }finally{pair.dispose()}
      for(const angle of [0,.63,Math.PI/2]){
        const range=await setup(kind,rows(kind,{...position,yaw:angle},position.clone().add(V(0,0,22))))
        try{collision(range,position,hz,angle,shape)}
        finally{range.dispose()}
      }
      console.log(kind+' at '+hz+' Hz: both vehicles approached, boarded and left, three impacts and reversals OK')
    }
  })
}
