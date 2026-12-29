import {old,north,footbridge,installParking} from './survey.js'
import {Station,finishPlan} from './plan.js'
import {railwayYard} from './yard.js'
import {railway} from './railway.js'
import {halls} from './halls.js'
import {frontage} from './frontage.js'
import {forecourts} from './forecourts.js'
export {claimsStations,stationGrade} from './survey.js'

export function installStations(data){
  const table={tiles:new Map(),trees:[],paths:[],tracks:[]}
  footbridge(data)
  const sites=[old,north].map(plan=>{
    const s=new Station(data,table,plan)
    railway(s)
    halls(s)
    frontage(s)
    forecourts(s)
    if(plan===north)installParking(s)
    table.tracks.push({id:s.id,pts:s.pts})
    return s
  })
  table.yards=sites.map(railwayYard)
  return data.stations=finishPlan(table,sites)
}
