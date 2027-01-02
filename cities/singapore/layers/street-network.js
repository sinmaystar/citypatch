// The road survey and static prop kit used by buses, taxis and street actors.
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {roadConditions} from '../../../src/engine/destruction/traffic.js'
import {directions} from '../art/sg-street-fleet/routes.js'
import {ferryGuest} from '../people/people.js'
import {lighting,roadWeather} from '../driving/auto-finish.js'
import {models,roadCommercial} from '../driving/street-props.js'
import {installLaneSurvey,directionCount,postedSpeed,busLane,laneCount,turnLanes} from '../streets/survey.js'
import {expressway,signalSites} from '../streets/signals.js'
import {streetLayout} from '../streets/layout.js'
import {scottsBridge} from '../streets/scotts.js'
import {callPosition} from '../streets/crossing.js'
import {busStopName,busTerminus} from '../transit/bus-names.js'
import {observation,roadObservations,roadTopology} from '../streets/road-observations.js'

const freeze=Object.freeze
const empty=freeze([])
const arrows=observation(list=>[...list])

function renderKit(survey){
  return freeze({
    models,geometry:roadCommercial,guest:ferryGuest,cast:pose=>survey.submitGuest(pose),
    weatherUniforms:roadWeather(survey),lighting:lighting(survey)
  })
}

let timetable
function catalog(survey){
  timetable??=JSON.parse(new TextDecoder().decode(gunzipSync(Uint8Array.from(atob(directions),c=>c.charCodeAt(0)))))
  const [ways,count,stops,services]=timetable
  if(survey.ways.length!==ways||survey.points.length!==count)throw Error('Bus timetable does not match the road survey')
  for(const [index,[code,name]] of Object.entries(stops)){
    const point=survey.points[index]
    if(point?.type===24)point.bus={code,name,label:busStopName(name),refs:[]}
  }
  // Station signs use the same route labels as the timetable.
  for(const [ref,,,,visits] of services)for(const index of visits){
    const stop=survey.points[index]?.bus
    if(stop&&!stop.refs.includes(ref))stop.refs.push(ref)
  }
  return freeze(services.map(([ref,from,to,path,visits,id])=>freeze([
    ref,from,to,freeze([...path]),freeze([...visits]),id,busTerminus(to)
  ])))
}

export function layer(survey){
  installLaneSurvey(survey)
  scottsBridge(survey)
  const services=catalog(survey)
  const read=roadObservations()
  const {sourceWay}=read
  const roads=roadConditions(survey,sourceWay)
  let topology
  return freeze({
    services,
    way:index=>read.way(survey.ways[index]),
    stop:index=>{
      const point=survey.points[index]
      return point?.bus?read.point(point):undefined
    },
    waysInCell:(i,j)=>read.ways(survey.lines.get(i+j*4096))??empty,
    street(x,z,radius){
      const hit=survey.road(x,z,radius)
      if(!hit)return null
      const {f,x:X,y,z:Z,d,d2,i,t,yaw}=hit
      return freeze({f:read.way(f),x:X,y,z:Z,d,d2,i,t,yaw})
    },
    roadY:roads.roadY,
    get laneBlocked(){return roads.laneBlocked},
    laneHazards:roads.laneHazards,
    signals:(x,z)=>read.signals(signalSites(survey,survey.tile(x,z)).list),
    stopPoints:(x,z)=>read.stopPoints(survey.tile(x,z).points),
    platforms:(x,z)=>read.platforms(streetLayout(survey,survey.tile(x,z)).stops),
    treesNear:(x,z,radius)=>survey.treesNear(x,z,radius),
    kerb(position,way){
      const hit=survey.t1Crescent?.kerb(position,sourceWay(way))
      if(hit)return freeze(hit)
    },
    directionCount:(way,forward)=>directionCount(sourceWay(way),forward),
    laneCount:way=>laneCount(sourceWay(way)),
    postedSpeed:way=>postedSpeed(sourceWay(way)),
    busLane:way=>busLane(sourceWay(way)),
    turnLanes:(way,forward)=>arrows(turnLanes(sourceWay(way),forward)),
    expressway:way=>expressway(sourceWay(way)),
    topology:()=>topology??=roadTopology(survey,read),
    crossingIndicator(view){
      if(view==null){callPosition.value.set(1e6,1e6);return}
      const button=read.buttonSource(view)
      if(button)callPosition.value.set(button.x,button.z)
    },
    assets:renderKit(survey)
  })
}
