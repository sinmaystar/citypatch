import {random} from '../../../src/engine/sampling.js'
import {clearOfRoads,freeOfWalls} from '../streets/verge.js'

// Matched groups, not a tree inventory. Preserve both the river rail
// and a clear sightline between the drawbridge and the central portal.
// In the southern aerial photograph the conifers reach the top of
// the sloped cheeks. The older broadleaf trees in the moon court are
// considerably taller and rise above the parapet in the street view.
const gate=[
 [-110.6,965.19,'pine',12.41],[-104.25,966.11,'tabuliformis',10.92],
 [-98.17,967.64,'cypress',12.28],[-93.52,967.02,'pine',12.18],
 [-88.93,969.41,'tabuliformis',9.26],[-83.38,969.97,'pine',7.46],
 [-37.52,968.01,'pine',12.63],[-32.73,966.19,'tabuliformis',13.34],
 [-26.67,967.31,'pine',10.97],[-20.57,965.81,'cypress',11.39],
 [-15.79,965.31,'tabuliformis',10.13],[-10.74,965.07,'pine',8.39]
]
const court=[
 [-103.66,938.33,'plane',18.52],[-98.84,935.71,'poplar',20.36],
 [-97.31,943.41,'cypress',17.76],[-91.79,936.46,'pine',14.46],
 [-34.11,938.14,'ginkgo',17.69],[-27.75,933.31,'cypress',14.96],
 [-24.84,940.09,'plane',17.84],[-19.38,936.64,'pine',15.54]
]

export function gatePark(data,grade,place){
 const trees=[]
 const draw=random(1411195)
 function plant(x,z,kind,h,y,width=1,park=false){
  const tint=park?[.692+.126*draw(),1.046+.244*draw(),.345+.139*draw()]:
   [.89+.124*draw(),1.29+.287*draw(),.423+.147*draw()]
  trees.push({x,y,z,kind,h,width,tint})
 }
 for(const [x,z,kind,h] of gate){
  const y=grade(x,z)+.14
  plant(x,z,kind,h,y,1.06)
  for(const s of [-1,1]){
   const u=x+1.13*s
   plant(u,z+.433,'shrub',.76+.37*draw(),grade(u,z)+.14,1.53)
  }
 }
 function courtyardTree(x,z,kind,h,width=1.07){
  const y=grade(x,z)+.095
  plant(x,z,kind,h,y,width,true)
  place([x,y,z],{kind:'grate',x,y,z})
 }
 for(const tree of court)courtyardTree(...tree)
 // The outer parks have irregular cutbacks at paths and the water.
 // Use the actual dry area and road margins to trim both belts.
 if(!data.shore)return trees
 const verge=[
  [-124.28,928.71,'scholar',15.94],[-122.77,936.22,'plane',17.63],
  [-124.81,943.54,'tabuliformis',13.85],[-123.26,950.11,'scholar',15.07]
 ]
 for(const [x,z,kind,h] of verge)plant(x,z,kind,h,data.land(x,z),1.115,true)
 function crown(x,z,kind,h){
  if(!freeOfWalls(data,x,z,2.21)||!clearOfRoads(data,x,z,1.51))return
  plant(x,z,kind,h,data.land(x,z),1.091,true)
 }
 // A tall, discontinuous line of crowns meets each of the road
 // bridges. Check the surveyed lane and path edges before placement.
 for(const [x,z,kind,h] of [
  [-125.16,891.56,'plane',15.66],[-124.79,900.66,'cypress',16.75],
  [-123.54,913.79,'scholar',17.94],[-123.61,921.65,'plane',15.84],
  [-.69,876.81,'scholar',14.93],[-.19,889.7,'plane',13.88],
  [.16,911.73,'cypress',15.82],[.52,923.66,'scholar',17.74],
  [-.54,936.71,'plane',17.37],[-.11,948.43,'pine',14.04],
  [-163.71,922.14,'plane',15.91],[-158.17,941.41,'scholar',16.89],
  [32.65,921.31,'plane',15.82],[34.83,938.74,'scholar',16.79]
 ])crown(x,z,kind,h)
 const species=['scholar','plane','tabuliformis','scholar','cypress','plane','oak','willow']
 for(const [start,end] of [[-255,-150.6],[25.54,127]]){
  for(let z=854;z<980;z+=8.54)for(let x=start;x<end;x+=8.89){
   const u=x+draw()*4.7,v=z+draw()*4.22
   const d=data.shore.signed(u,v)
   if(d<2.61||!freeOfWalls(data,u,v,2.63)||!clearOfRoads(data,u,v,1.75))continue
   const kind=d<12&&draw()<.57?'willow':species[Math.floor(draw()*species.length)]
   const h=9.72+draw()*(v<867?4.93:6.87)
   plant(u,v,kind,h,data.land(u,v),1.073+.326*draw(),true)
   if(draw()<.46)plant(u-1.42,v+.64,'shrub',1.91+1.21*draw(),data.land(u-1.42,v+.64),1.36,true)
  }
 }
 // A pair of smaller evergreens flank the entrance. Keep them
 // separate so they do not change the seed of the riverside groups.
 courtyardTree(-71.93,951.26,'cypress',5.57,.893)
 courtyardTree(-54.07,951.26,'cypress',5.21,.893)
 return trees
}
