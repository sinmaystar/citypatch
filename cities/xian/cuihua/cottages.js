import {index} from '../../../src/engine/survey/data.js'

// OSM 835713684–688. Keep the surveyed footprints, replacing the
// automatic flat tops of the four cottages and the long upper building.
export function claimsCuihua(f){
  return f.x>5866&&f.x<5918&&f.z>31055&&f.z<31078
}

export function cottages(area){
  const {data}=area
  const low=1216.69,high=1221.98
  const x=5877.94,z=31032.1,y=data.grade(x,z)+.157,h=(y+low)*.5
  area.path([[x,z,y],[x,31042.26,h],[x,31043.44,h],[x,31053.13,low],[x,31053.62,low,0,0]],2.24,'steps',2)
  area.path([[5865.8,31055.59,low],[5918.4,31054.08,low]],3.94,'patio',0,14)
  area.path([[x,31057.34,low],[x,31066.66,high],[x,31067,high,0,0]],2.17,'steps',2)
  area.path([[5876.08,31067.87,high],[5879.86,31067.76,high]],2.23,'patio')
  for(const f of data.buildings){
    if(!claimsCuihua(f))continue
    const {pts,x,z}=f
    const angle=Math.atan2(pts[5]-pts[3],pts[4]-pts[2])
    const w=Math.hypot(pts[4]-pts[2],pts[5]-pts[3])
    const d=Math.hypot(pts[0]-pts[2],pts[1]-pts[3])
    const long=w>20,storeys=f.h>6?2:1
    const y=long?high:low,eaves=storeys===2?6.3:4.08
    const rise=long?1.87:2.06
    const site=area.add('cottage',x,z,{w,d,y,eaves,rise,angle,long,storeys})
    area.plot(site,w+4.6,d+4.2)
    const wall=data.obstacle(pts,y,eaves+rise)
    const c=Math.cos(angle),s=Math.sin(angle)
    index(area.cuts,{...wall,x,z,w,d,c,s,y:y+eaves-.47,rise:0},10)
    wall.roofY=(a,b)=>{
      const distance=long?(b-z)*c-(a-x)*s:(a-x)*c+(b-z)*s
      return y+eaves+rise*(1-Math.abs(distance)/((long?d:w)*.5+.39))
    }
    const canopy=area.block(site,0,0,w+.78,d+.78,eaves+rise,eaves-.14)
    canopy.roofY=wall.roofY
    area.shelter(canopy)
  }
}
