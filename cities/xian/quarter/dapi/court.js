import {ranges,passage,sanctuary} from '../xiaopi/courts.js'

const {PI}=Math
const key=(x,z)=>x+65536*z

// Dapiyuan Mosque, way 607049838. Keep the mapped north, east
// and south ranges. The three short roofs of the prayer hall step
// down towards its small rear bay at the west end of the precinct.
const plans=new Set([
  [-783.125,-541.5],[-780.375,-551.625],[-776.125,-553.875],
  [-760.125,-547.125],[-745.125,-550],[-744.625,-521.375],
  [-730,-555],[-730,-536.25],[-729.75,-525.75],[-721.75,-551.25],
  [-716.5,-545.125],[-716.5,-552]
].map(([x,z])=>key(x,z)))

export function dapiLot(f){
  if(f.left===-731.5&&f.top===-605.875)return true
  return f.left>=-784&&f.right<=-708&&f.top>=-555&&f.bottom<=-508&&plans.has(key(f.left,f.top))
}

export function dapiCourt(data,q){
  const {place,wall,lodge}=ranges(q)
  // The small north court is on the opposite side of Dapiyuan.
  // Its sign faces into alley 490769095 (OSM node 5753949350).
  const north=lodge(-728.838,-590.406,15.362,2.478,9,-PI/2+.019)
  north.northEntry=-north.w*8/9
  q.block(north,north.northEntry,north.d,1.34,.148,3.614)
  const entry=place('northDoor',-719.143,-547.117,2.572,3.997,PI)
  entry.outer=entry.dapi=true
  passage(q,entry)
  passage(q,place('northDoor',-726.384,-531.181,5.071,3.574,-PI/2))
  lodge(-725.877,-545.478,9.226,4.123,5,PI/2)
  lodge(-724.968,-519.648,6.414,4.787,3,PI/2)
  lodge(-714.777,-548.521,3.504,1.732,3,PI/2)
  lodge(-712.72,-532.689,12.284,3.484,7,PI/2)
  lodge(-737.649,-546.203,7.438,3.89,5)
  lodge(-737.228,-517.686,7.436,3.643,5,PI)
  for(const [x,w,n] of [[-768.942,7.189,5],[-753.479,8.236,5],[-737.696,7.574,5]]){
    const wing=lodge(x,-551.902,w,1.959,n)
    wing.streetWall=wing.dapi=true
  }
  const hall=place('sanctuary',-753.22,-532.93,14.073,6.845,-PI/2)
  hall.dapi=true
  sanctuary(q,hall)
  wall(-781.081,-553.891,-776.118,-553.891)
  wall(-781.081,-553.891,-781.081,-535.259)
  wall(-781.081,-526.789,-781.081,-517.74)
  wall(-781.081,-517.74,-744.697,-517.714)
  wall(-720.197,-516.915,-716.208,-516.895)
  wall(-716.208,-516.895,-716.208,-520.269)
  for(const [x,z,w,d] of [[-736.418,-540.254,4.277,1.306],[-736.171,-523.772,4.031,1.478]]){
    const s=place('garden',x,z,w,d)
    q.block(s,0,0,w,d,.319)
    for(const side of [-1,1]){
      q.trees.push({x:x+side*2.738,z:z+.235*side,y:s.y+.15,
        h:(z< -532?12.28:10.094)+side*1.259,kind:side>0?'scholar':'plane'})
    }
    for(let j=-2;j<=2;j++)q.trees.push({x:x+j*1.067,z:z+.184,y:s.y+.171,h:.778+.073*j,kind:'shrub'})
  }
  for(const z of [-536.646,-527.993]){
    const s=place('lamp',-741.114,z,.217,.217)
    q.block(s,0,0,.217,.217,2.716)
  }
  const stele=place('stele',-730.975,-535.615,.853,.517,PI/2)
  q.block(stele,0,0,stele.w,stele.d,4.224)
  const height=(x,z)=>data.surface(x,z,data.land(x,z)+.691)
  for(const [from,to] of [
    [[entry.x,-553.613],[entry.x,-531.52]],
    [[-718.853,-531.23],[-734.62,-531.23]],
    [[-735.41,-532.461],[-745.911,-532.461]]
  ])q.paths.push({from,to,height,open:7.45,close:19.86,spacing:11.417,kind:'court'})
}
