import {index} from '../../../src/engine/survey/data.js'
import {blend} from '../geo/grade.js'
import {OFFICE} from './finishes.js'

const {abs,min,max,cos,sin}=Math
function alignment(x,z,a){
  const c=cos(a),s=sin(a)
  return {x,z,c,s,
    world:(u,v)=>[x+c*u-s*v,z+s*u+c*v],
    across:(x1,z1)=>c*(x1-x)+s*(z1-z),
    along:(x1,z1)=>c*(z1-z)-s*(x1-x)}
}

// The canopy and the tracks have slightly different bearings. Measure
// island centrelines between surveyed track pairs, starting at platform 1.
export const old={
  ...alignment(1386,-2099,-.0085),id:'old',grade:404.51,
  // The service crosses u=0 at v=54.00, beside the north
  // edge of the second island. Keep the other indicators on standby.
  activePlatform:3,half:74,span:102,south:154,north:158,edge:71,
  slope:-.007,start:-265,end:288,
  islands:[[90.35,16.52],[61.28,9.22],[40.32,10.1],[18.62,9.8],[-2.37,9.3],
    [-30.13,9.65],[-50.2,11.25],[-70.95,10.4],[-94,12.1]],
  pts:[1119.5,-2041.436,1320.75,-2044.125,
    1563.875,-2047.375,1674,-2051.148]
}
export const north={
  ...alignment(-835.2,-12943,-.301),id:'north',grade:371.56,
  // v=84.43, beside the south edge of the sixth island.
  activePlatform:10,half:62,span:198,south:250,north:255,edge:84,
  slope:.0026,start:-226,end:226,
  islands:[[187,14.6],[163.36,10.3],[141.15,8.4],[120.38,10.4],[97.98,11.9],[77.15,9.8],
    [55.9,10.1],[34.45,10.8],[12.42,11.1],[-9.13,10.6],[-31,11.6],[-54.72,11.2],
    [-76.45,11.9],[-97.85,10.8],[-119.85,11.2],[-140.75,11.2],[-162.85,11],[-187,14.7]],
  pts:[-1027.8,-12795.535,-814.625,-12861,-594.7,-12928.507]
}

// Fade the track bed back to the smoothed street grade before the wall
// and the Daming Palace precinct. Neither approach is a building plinth.
export function stationGrade(x,z,y){
  if(z< -12360&&z> -13580&&x> -1400&&x< -220){
    const u=abs(north.across(x,z)),v=north.along(x,z)
    return blend(north.grade,y,max(u-290,-v-409,v-395,0)/94)
  }
  if(z< -1815&&z> -2460&&x>930&&x<1850){
    const u=abs(old.across(x,z)),v=old.along(x,z)
    return blend(old.grade,y,max(u-304,-v-260,(v-180)*1.88,0)/66)
  }
  return y
}

// A single OSM roof covers the entire yard. The unnamed rectangles
// around it include its portico, projecting bays and metro headhouses.
const vertices=new Set([
  [1118.375,-2199.375],[1273.75,-2256],[1405.875,-1996.5],[1315.5,-1995.125],
  [1273.75,-1980.75],[1266,-1994.25],[1453,-1997.125],[1459,-1970],
  [1244.75,-1960],[1316,-1968.375],[1370.625,-1944.375],[1327.25,-1941.625],
  [1462.875,-1941.25],[1350.375,-2351.625],[1681.375,-2354.125],
  [-1112.125,-13071.25],[-899,-13331.5],[-772.375,-13370.375],[-870,-13237.75],
  [-743.625,-13277.625],[-763,-13204.25]
].map(([x,z])=>x+z*1048576))

const parking=new Map([
  [-1323.25-13036.25*1048576,'westParking'],
  [-681.875-13251.125*1048576,'eastParking']
])
const first=f=>f.pts[0]+f.pts[1]*1048576

// The road centrelines pass under the first parking deck in three
// places. Place the piers on either side of those surveyed lanes.
function parkingBays(west){
  const piers=[]
  if(west){
    for(const x of [-401,-381,-361,-341,-321,-301,-281,-261,-241]){
      for(const z of [-242,-219])piers.push([x,z])
    }
    for(const x of [-222,-202,-182,-168,-148])piers.push([x,-247])
    piers.push([-427,-232],[-427,-217])
  }else{
    for(const x of [244,263,283,303,323,343,363,383,403,423,443,463]){
      for(const z of [x>450?-220:-234,x<250?-217:-204])piers.push([x,z])
    }
  }
  return piers
}

export function installParking(s){
  s.garages=[]
  s.solid(176.6,-218.5,60.4,19,0,4.72,0xb4ad9e,OFFICE)
  s.solid(176.6,-217.7,60.4,20.6,4.72,31.3,0xb4ad9e,OFFICE)
  s.part('offices',176.6,-217.7)
  for(const f of s.data.buildings){
    const name=parking.get(first(f))
    if(!name)continue
    const ring=[]
    let area=0,lo=-.3,ceiling=4.42
    for(let i=0,j=f.pts.length-2;i<f.pts.length;j=i,i+=2){
      const x=f.pts[i],z=f.pts[i+1]
      ring.push([s.across(x,z),s.along(x,z)])
      const base=s.data.land(x,z)-s.y
      lo=min(lo,base-.25)
      ceiling=max(ceiling,base+4.42)
      area+=f.pts[j]*z-f.pts[j+1]*x
    }
    if(area>0)ring.reverse()
    const piers=parkingBays(name==='westParking')
    for(const [x,z] of piers)ceiling=max(ceiling,s.data.land(...s.world(x,z))-s.y+4.42)
    for(const [x,z] of piers)s.block(x,z,1.22,1.22,0,ceiling)
    // The municipal station guide lists B1 and F1–F3 on both sides.
    // Neither footprint has a tagged height. Follow the smaller 12.3 m
    // estimate and allow two 3.94 m decks above the open taxi level.
    const h=ceiling+7.88
    // Estimate a 1.4% fall towards the plaza from the deck axis.
    const roof=z=>h+(z+225)*.014
    const top=max(...ring.map(([,z])=>roof(z)))
    const wall=s.data.obstacle(f.pts,s.y+lo,top-lo,ceiling-lo)
    wall.roofY=(x,z)=>s.y+roof(s.along(x,z))
    s.garages.push(wall)
    s.part('garage',s.across(f.x,f.z),s.along(f.x,f.z),{ring,ceiling,piers,lo,h,roof,name})
  }
}

export function claimsStations(f){
  return vertices.has(first(f))||parking.has(first(f))
}

// OSM separates the bridge from its end stairs. Keep it level above
// all 18 tracks, with the rise contained in the pedestrian approaches.
export function footbridge(data){
  const height=7.28
  for(const f of data.ways){
    if(f.type!==20)continue
    // A separately surveyed side spur would otherwise erect a railing
    // across the north landing of the through route.
    if(f.pts[0]===1525.375&&f.pts[1]===-2227&&f.profile){
      f.profile.y.fill(0)
      f.profile.ramp=true
    }
    if(f.pts[0]!==1530.125||f.pts[1]!==-2001.625)continue
    if(f.flags&16){
      // The first three vertices form the upper landing. The final
      // flight descends to the south plaza outside platform 1.
      f.profile={y:[height,height,height,0],starts:[0,1,2,3],ramp:true}
      index(data.bridges,f,f.h*.5+.4)
    }else if(f.profile){
      const h=f.profile.y
      for(let i=0;i<h.length;i++)h[i]=min(height,(h.length-1-i)*.36*225.4/(h.length-1))
    }
  }
}
