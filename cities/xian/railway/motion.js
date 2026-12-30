import {point} from './routes.js'

const {atan2,hypot}=Math
const a={},b={}

// Aim each coach along the chord between the two truck centres. At a
// curve the body lies inside the track centre line between the trucks.
export function coachPose(run,d,out){
  const wheel=run.line?6.3:2.2
  point(run,d-wheel,a)
  point(run,d+wheel,b)
  const x=b.x-a.x,z=b.z-a.z
  out.x=(a.x+b.x)*.5
  out.y=(a.y+b.y)*.5
  out.z=(a.z+b.z)*.5
  out.yaw=-atan2(z,x)
  out.slope=atan2(b.y-a.y,hypot(x,z))
  out.roll=run.line?0:Math.atan((a.cant+b.cant)*.5)
  return out
}

export function position(cars,state,bodies){
  const {d,run}=state
  const pose={}
  for(let i=0;i<cars.length;i++){
    const root=cars[i],s=d+run.cars[i]
    root.visible=(!run.startPortal||s>9.5)&&(!run.endPortal||s<run.distance-9.5)
    if(!root.visible){bodies?.[i].clear();continue}
    coachPose(run,s,pose)
    bodies?.[i].update(pose)
    root.position.set(pose.x,pose.y,pose.z)
    root.rotation.set(pose.roll,pose.yaw,pose.slope,'YZX')
  }
}
