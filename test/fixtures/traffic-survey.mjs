// Real Singapore survey geometry with the normal plugin boundary.
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Singapore} from '../../cities/singapore/map/data.js'
import {airportAccess} from '../../cities/singapore/places/resort/forecourt.js'
import {installUnderpass} from '../../cities/singapore/streets/underpass.js'
import {layer} from '../../cities/singapore/layers/street-network.js'
import settings from '../../cities/singapore/plugins/traffic.json' with {type:'json'}
import {create} from '../../plugins/traffic/index.js'
import {rideRig} from '../../plugins/traffic/test-rig.mjs'

export function surveyRoads({airport=false,setup}={}){
  const sg=new Singapore(gunzipSync(readFileSync(new URL('../../cities/singapore/survey.bin.gz',import.meta.url))))
  setup?.(sg)
  if(airport){airportAccess(sg);installUnderpass(sg)}
  const road=layer(sg),terrain={
    surface:(x,z,y)=>sg.surface(x,z,y),
    land:(x,z)=>sg.land(x,z),
    inside:(x,z)=>sg.inside(x,z)
  }
  const config={...settings.config}
  if(!airport)delete config.shuttle
  function ride(start){
    const rig=rideRig(road,terrain,config,start)
    const traffic=rig.mount(create(rig.context))
    return {...rig,traffic}
  }
  return {sg,road,config,ride}
}

export function hailTaxi(rig,sg,vehicle,metres=14){
  const {traffic,player,step,context}=rig
  const fx=Math.sin(vehicle.yaw),fz=-Math.cos(vehicle.yaw),rx=-fz,rz=fx
  const x=vehicle.position.x+fx*metres-rx*2.23,z=vehicle.position.z+fz*metres-rz*2.23
  Object.assign(player,{x,y:sg.surface(x,z,vehicle.position.y+1.02),z})
  const hail=traffic.near()
  if(!hail?.text.includes('招手'))throw Error('No taxi at curb: '+hail?.text)
  hail.fn()
  for(let i=0;i<720&&!context.focus.owns;i++){
    step()
    const offer=traffic.near()
    if(offer?.text.includes('搭乘'))offer.fn()
  }
  if(traffic.state.passenger?.kind!=='taxi')throw Error('Taxi boarding failed: '+traffic.near()?.text)
}

export function measureTaxi(rig,sg,maxTicks=58200,blocked=()=>false){
  const {step,traffic,context}=rig
  const start=traffic.state.passenger
  const route=[],wayKeys=[]
  let distance=0,maximumStep=0,maximumTurn=0,minimumY=start.position.y,inside=0,wrongWay=0,wait=0,crashed=0
  let last=start
  for(let i=0;i<maxTicks&&context.focus.owns;i++){
    step()
    const v=traffic.state.vehicles.find(body=>body.id===start.id)
    if(!v)break
    const p=v.position,prev=last.position
    const delta=Math.hypot(p.x-prev.x,p.y-prev.y,p.z-prev.z),yaw=v.yaw-last.yaw
    distance+=delta;maximumStep=Math.max(maximumStep,delta)
    maximumTurn=Math.max(maximumTurn,Math.abs(Math.atan2(Math.sin(yaw),Math.cos(yaw))))
    minimumY=Math.min(minimumY,p.y);wait=Math.max(wait,v.waiting)
    if(v.flags&4&&v.step<0)wrongWay++
    if(sg.inside(p.x,p.z))inside++
    if(route.at(-1)!==v.road)route.push(v.road)
    if(wayKeys.at(-1)!==v.wayKey)wayKeys.push(v.wayKey)
    if(blocked(v))crashed++
    last=v
  }
  const remaining=start.goal&&Math.hypot(last.position.x-start.goal.x,last.position.z-start.goal.z)
  return {remaining,distance,maximumStep,maximumTurn,minimumY,inside,wrongWay,wait,route,wayKeys,crashed}
}
