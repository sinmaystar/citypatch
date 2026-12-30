import survey from './survey.json' with {type:'json'}
import {frame,hall,footpaths} from '../passage/hall.js'

function guards(data,f){
  const {len,half,rect,street,level,base}=f
  f.covered=f.id.endsWith('2')
  f.divider=half-1.72
  const n=Math.ceil(len/1.24)
  for(let i=0;i<n;i++){
    const a=len*i/n,b=len*(i+1)/n
    const strip=data.obstacle(rect(a,b,f.divider-.079,f.divider+.079),base,f.height(b)-base+1.02,.012)
    strip.roofY=(x,z)=>f.height(f.along(x,z))+1.02
  }
  // A low crossbeam carries the illuminated sign above the lower flight.
  f.sign=len-6.06
  data.obstacle(rect(f.sign-.11,f.sign+.11,-half,half),base,street-base+.462,street-base-.168)
  if(!f.covered){
    f.marker=-half-1.46
    data.obstacle(rect(len-.35,len-.21,f.marker-.799,f.marker+.799),street,1.564,.023)
    return
  }
  for(const side of [-1,1]){
    data.obstacle(rect(-.22,len+.42,half*side,(half+.23)*side),level(0),3.48,.96)
  }
  data.obstacle(rect(-.33,len+.81,-half-.34,half+.34),street,3.73,3.29)
  data.obstacle(rect(len+.49,len+.83,-half-.34,half+.34),street,3.54,2.55)
  data.obstacle(rect(-.22,0,-half,half),level(0),3.48,.96)
}

export function installYongning(data){
  const base=data.grade(...survey.station[0])-5.16
  const passage=hall(data,survey,base,id=>id.endsWith('1')?.103:.076,.26)
  for(const f of passage.stairs)guards(data,f)
  const station=frame(...survey.station)
  const barrier=station.len-3.12
  const [x,z]=station.point(barrier-5.27,0)
  const entrance={x,y:base,z,yaw:station.yaw,code:'214',ref:'hall',indoor:true}
  data.obstacle(station.rect(barrier,station.len,-7.05,7.05),base,2.29,.01).platform=true
  const pillars=[]
  for(const c of [-5.414,5.414])for(const t of [9,15.9]){
    data.obstacle(station.rect(t-.404,t+.404,c-.404,c+.404),base,passage.roof-base,.01).platform=true
    pillars.push({t,c})
  }
  const tracks=survey.spine.slice(1).map((p,i)=>frame(survey.spine[i],p))
  for(const f of passage.stairs){
    if(!f.covered)tracks.push(frame([f.x,f.z],survey.spine[f.id==='A1'?3:4]))
  }
  tracks.push(frame(survey.station[0],station.point(barrier,0)))
  const paths=footpaths(tracks,base)
  return data.yongning={...passage,station,barrier,entrance,pillars,tracks,paths}
}
