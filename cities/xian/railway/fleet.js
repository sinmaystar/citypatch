import {Group} from 'three'
import {platformReflection} from '../rolling/platform.js'
import {rolling} from '../rolling/model.js'
import {point} from './routes.js'
import {bodies,dispatch,obstruction} from './protection.js'
import {position} from './motion.js'
import {moment} from './operation.js'
import {services,startingTime,followShuttle} from './services.js'

const {hypot}=Math

function level(d,last,light){
  if(d<(last===2?157:128))return 2
  if(d<(last>0?382:342))return 1
  if(d<(light?525:1060)+(last==null?0:61))return 0
  return -1
}

// Keep one model for each visible line, orientation and detail level.
// A passing train can share every mesh buffer with the next service.
function stock(root,uniforms){
  const models=new Map()
  function release(train){
    if(train.bodies){
      for(const body of train.bodies)body.clear()
      train.bodies=null
    }
    if(!train.model)return
    train.group.removeFromParent()
    train.model.users--
    train.model=train.group=train.cars=train.level=null
  }
  function assign(train,run,lod){
    const {line,outbound}=run
    const key=line*6+lod+(outbound?3:0)
    let model=models.get(key)
    if(model&&model===train.model)return
    if(!model){
      model=rolling(line,lod,uniforms,outbound)
      models.set(key,model)
      model.users=0
    }
    release(train)
    model.users++
    train.model=model
    train.level=lod
    const group=train.group=new Group()
    train.cars=model.cars.map(({root})=>root.clone())
    group.add(...train.cars)
    root.add(group)
  }
  function collect(){
    for(const [key,model] of models)if(!model.users){
      model.dispose()
      models.delete(key)
    }
  }
  return {assign,release,collect}
}

export function metroTraffic(scene,data,uniforms){
  const {lines,shuttle}=services(data)
  const plans=lines.map(p=>({...p}))
  const root=new Group(),sample={}
  root.name='Xi’an elevated metro and SkyShuttle'
  const reflection=platformReflection(data.overhead?.sites)
  const pool=stock(root,{...uniforms,...reflection.fields})
  const fleet=[]
  for(const plan of plans){
    for(let i=0;i<plan.count;i++){
      fleet.push({plan,slot:i,offset:startingTime(plan,i),state:{}})
    }
  }
  return (t,p)=>{
    reflection.focus(p)
    for(const plan of plans){
      plan.phase=plan.line?0:followShuttle(shuttle,plan,t)
      dispatch(plan,t)
    }
    for(const train of fleet){
      const {plan}=train
      const watching=!plan.line&&shuttle.ride
      const pose=moment(plan,t+plan.phase+train.offset-plan.delay,train.state)
      if(!pose){pool.release(train);continue}
      const {run,d}=pose
      point(run,d,sample)
      const distance=hypot(sample.x-p.x,sample.y-p.y,sample.z-p.z)
      const lod=level(distance,train.level,data.software)
      if(lod<0){pool.release(train);continue}
      pool.assign(train,run,lod)
      if(!watching&&distance<304){
        const demand=obstruction(p,pose)
        if(demand<plan.request)plan.request=demand
        plan.speed=Math.max(plan.speed,pose.speed)
      }
      const cabin=watching&&train.slot===0&&shuttle.ride.cabin
      if(cabin&&train.bodies){
        for(const body of train.bodies)body.clear()
        train.bodies=null
      }else if(!cabin&&lod===2)train.bodies??=bodies(data,plan.line)
      position(train.cars,pose,train.bodies)
      if(cabin)train.cars[0].visible=false
    }
    pool.collect()
    if(!root.children.length)root.removeFromParent()
    else if(!root.parent)scene.add(root)
  }
}
