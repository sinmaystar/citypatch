import {openScreen} from '../overhead/screens.js'
import {local} from '../overhead/survey.js'
import {coachPose} from '../railway/motion.js'
import {sample} from '../railway/operation.js'
import {services} from '../railway/services.js'
import {doors} from '../rolling/formation.js'

const {abs,cos,sin,sign,min,max,atan2,PI}=Math
const door=doors(0)[0][0]

function viewpoint(leg,stop){
  if(stop.station.shuttle!=='shidai'||!leg.run.outbound)return
  // The near end of the island, looking through the gap between mullions
  // towards the curve, the cable frame and Chongli Wanhui Centre.
  let start=0,finish=leg.duration
  for(let i=0;i<24;i++){
    const t=(start+finish)*.5
    if(sample(leg,t).d<stop.d-leg.run.length/2-52.6)start=t
    else finish=t
  }
  return Object.freeze({
    x:-7421.434,y:stop.station.y+stop.station.platform+.938,z:10298.842,
    yaw:1.3497,pitch:-.00245,fov:12.3,second:finish+.521
  })
}

function boarding(leg,{stop,time,depart,d}){
  const {station:q}=stop,{run}=leg
  const a=coachPose(run,d+run.cars[0],{})
  const c=cos(a.yaw),s=-sin(a.yaw)
  const x=a.x+c*door,z=a.z+s*door
  const [,v]=local(q,x,z)
  const deck=q.platforms.reduce((a,b)=>abs(a.v-v)<abs(b.v-v)?a:b)
  const side=sign((deck.v-v)*(c*q.c+s*q.s))
  const reach=side*2.654
  const wait=Object.freeze({x:x-s*reach,z:z+c*reach,y:q.y+q.platform,
    yaw:PI/2-a.yaw+atan2(-side*.61,-1),pitch:-.066})
  return Object.freeze({code:q.shuttle,at:time,depart,distance:d,side,wait,
    view:viewpoint(leg,stop)})
}

function cycle(t){
  const u=min(1,max(0,t))
  return u*u*(3-2*u)
}

function route(leg){
  return Object.freeze(leg.calls.filter(c=>c.stop).map(c=>boarding(leg,c)))
}

// A single observer can follow the first duty through either leg. Times
// are relative to that leg, in seconds. No survey object crosses the layer.
export function layer({data},lifecycle){
  const {lines,shuttle}=services(data)
  const {a,b}=lines.find(p=>p.line===0)
  const outward=route(a),inward=route(b)
  const ride={second:0,cabin:false}
  let station
  function close(){
    if(!station)return
    openScreen(station,0,0,0)
    station=null
  }
  function release(){
    close()
    if(shuttle.ride===ride)shuttle.ride=null
  }
  function follow(forward,t,cabin){
    if(typeof forward!=='boolean'||!Number.isFinite(t))throw new RangeError('Guideway clock')
    const leg=forward?a:b
    const calls=forward?outward:inward
    const time=max(0,min(t,calls.at(-1).depart))
    const state=sample(leg,time)
    ride.second=time+(forward?0:a.duration)
    ride.cabin=!!cabin
    shuttle.ride=ride
    const pose=coachPose(leg.run,state.d+leg.run.cars[0],{})
    const q=state.stop?.station
    let aperture=0
    if(station!==q||!ride.cabin)close()
    if(q&&ride.cabin){
      station=q
      const call=calls.find(c=>c.code===q.shuttle)
      aperture=cycle((time-call.at-.42)/1.26)*cycle((call.depart-.81-time)/1.46)
      const [u,v]=local(q,pose.x+door*cos(pose.yaw),pose.z-door*sin(pose.yaw))
      openScreen(q,u,v,aperture)
    }
    return {...pose,distance:state.d,speed:state.speed,aperture,stop:q?.shuttle}
  }
  lifecycle.onDispose(release)
  return Object.freeze({outward,inward,door,follow,release})
}
