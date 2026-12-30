import {point} from './routes.js'
import {lengths} from '../rolling/formation.js'
import {movingBody} from '../trains/collider.js'

const {sin,cos,min,max,abs,sqrt}=Math

function carBody(data,length,width,height,cab){
  const a=length*.5-.055,w=width
  const n=cab?cab:1,t=cab?.661:.12,u=a-t,d=w*(cab?.617:.94)
  const shape=[-n*a,-w,n*u,-w,n*a,-d,n*a,d,n*u,w,-n*a,w]
  const car={}
  const body=movingBody(data,car,shape,height,.108,0)
  return {clear:body.clear,update(p){
    car.c=cos(p.yaw);car.s=-sin(p.yaw)
    const lean=sin(p.roll)*height*.5
    car.x=p.x+lean*car.s;car.y=p.y;car.z=p.z-lean*car.c
    body.update()
  }}
}

export function bodies(data,line){
  return lengths(line).map((length,i,cars)=>{
    const cab=i===0?1:i===cars.length-1?-1:0
    return carBody(data,length,line?1.41:1.084,line?4.01:3.35,cab)
  })
}

// Check the track ahead in world space. A player on the street under
// the viaduct, or waiting beside it, must not cause a brake application.
const probe={},prior={}
export function obstruction(player,pose){
  const {run,d,speed}=pose
  const braking=1.4+speed*speed*.377
  const reach=braking+4.6
  const radius=run.line?1.855:1.503
  const nose=d+run.length*.5
  for(let s=0;s<=reach;s+=1.4){
    point(run,nose+s,probe)
    if(abs(player.x-probe.x)>radius||abs(player.z-probe.z)>radius)continue
    const height=player.y-probe.y
    if(height< -1.5||height>(run.line?4.01:3.35))continue
    if((player.x-probe.x)**2+(player.z-probe.z)**2<radius*radius){
      // Recover continuous chainage between probes. A linear ratio
      // would crawl exponentially towards the obstacle.
      point(run,nose+s-1,prior)
      const ahead=s+(player.x-probe.x)*(probe.x-prior.x)
        +(player.z-probe.z)*(probe.z-prior.z)
      return sqrt(max(0,min(1,(ahead-2.78)/braking)))
    }
  }
  return 1
}

// A hold delays a whole duty cycle. The next service retains its headway
// even when a player stands across the track for a long time.
export function dispatch(plan,t){
  if(plan.last!=null){
    const dt=max(0,min(.5,t-plan.last))
    plan.pace=min(plan.request,plan.pace+dt*1.06/max(1,plan.speed))
    plan.delay+=dt*(1-plan.pace)
  }else{
    plan.delay=0
    plan.pace=1
  }
  plan.request=1
  plan.last=t
  plan.speed=0
}
