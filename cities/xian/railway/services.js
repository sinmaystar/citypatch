import {timetable} from './operation.js'

const systems=new WeakMap()

// Keep the sampled timetables with the survey. Each renderer makes its
// own dispatch state, so a hold never leaks into a second scene.
export function services(data){
  let service=systems.get(data)
  if(!service){
    service={lines:timetable(data),shuttle:{phase:0,ride:null}}
    systems.set(data,service)
  }
  return service
}

export function startingTime(plan,slot){
  return plan.interval*(slot+.164)+plan.line*20.71
}

export function followShuttle(shuttle,plan,t){
  if(shuttle.ride){
    // Boarding and fast travel advance the whole line by the same
    // interval. Keep this phase after the observer returns to the street.
    shuttle.phase=shuttle.ride.second-startingTime(plan,0)-t
    plan.pace=plan.request=1
    plan.speed=plan.delay=0
    plan.last=t
  }
  return shuttle.phase
}
