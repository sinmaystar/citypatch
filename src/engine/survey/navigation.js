import {RoadGuidance} from '../navigation.js'
import {SurveyStreets} from './streets.js'

export function surveyGuidance(data){
  let footways
  function walk(a,b){
    if(Math.hypot(a.x-b.x,a.z-b.z)<4)return
    footways??=new SurveyStreets(data,{walking:true})
    return footways.route(a,b)
  }
  return new RoadGuidance({
    valid:({x,z})=>data.cover(x,z)||data.surface(x,z)>data.water(x,z)+.13,
    walk,
    roads:()=>new SurveyStreets(data,{walk})
  })
}
