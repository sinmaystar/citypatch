import {random} from '../../../src/engine/sampling.js'
import {clearOfRoads,freeOfWalls} from '../streets/verge.js'

// Matched groups, not a tree inventory. Preserve both the river rail
// and a clear sightline between the drawbridge and the central portal.
const gate=[
 [-110.6,965.19,'pine',7.61],[-104.25,966.11,'tabuliformis',8.27],
 [-98.17,967.64,'cypress',9.18],[-93.52,967.02,'pine',9.46],
 [-88.93,969.41,'tabuliformis',6.81],[-83.38,969.97,'pine',6.25],
 [-37.52,968.01,'pine',8.73],[-32.73,966.19,'tabuliformis',9.95],
 [-26.67,967.31,'pine',8.66],[-20.57,965.81,'cypress',8.37],
 [-15.79,965.31,'tabuliformis',7.67],[-10.74,965.07,'pine',6.17]
]
const court=[
 [-99.46,934.24,'scholar',11.47],[-97.31,940.41,'cypress',11.61],[-91.79,936.46,'pine',10.46],
 [-34.11,938.14,'scholar',12.61],[-27.75,933.31,'cypress',11.52],[-24.84,940.09,'pine',10.47]
]

export function gatePark(data,grade){
 const trees=[]
 const draw=random(1411195)
 function plant(x,z,kind,h,y,width=1){
  const tint=[.89+.124*draw(),1.29+.287*draw(),.423+.147*draw()]
  trees.push({x,y,z,kind,h,width,tint})
 }
 for(const [x,z,kind,h] of gate){
  const y=grade(x,z)+.14
  plant(x,z,kind,h,y,1.19)
  for(const s of [-1,1]){
   const u=x+1.13*s
   plant(u,z+.433,'shrub',.76+.37*draw(),grade(u,z)+.14,1.53)
  }
 }
 for(const [x,z,kind,h] of court)plant(x,z,kind,h,grade(x,z)+.084,1.19)
 // The outer parks have irregular cutbacks at paths and the water.
 // Use the actual dry area and road margins to trim both belts.
 if(!data.shore)return trees
 const westVerge=[[-124.28,928.71,'scholar',10.84],[-122.77,936.22,'plane',11.29],
  [-124.81,943.54,'tabuliformis',9.83],[-123.26,950.11,'scholar',11.93]]
 for(const [x,z,kind,h] of westVerge)plant(x,z,kind,h,data.land(x,z),1.15)
 const species=['scholar','plane','tabuliformis','scholar','cypress','plane','oak','willow']
 for(const [start,end] of [[-255,-150.6],[25.54,127]]){
  for(let z=854;z<980;z+=8.54)for(let x=start;x<end;x+=8.89){
   const u=x+draw()*4.7,v=z+draw()*4.22
   const d=data.shore.signed(u,v)
   if(d<2.61||!freeOfWalls(data,u,v,2.63)||!clearOfRoads(data,u,v,1.75))continue
   const kind=d<12&&draw()<.57?'willow':species[Math.floor(draw()*species.length)]
   const h=8.73+draw()*(v<867?3.14:5.14)
   plant(u,v,kind,h,data.land(u,v),1.017+.318*draw())
   if(draw()<.46)plant(u-1.42,v+.64,'shrub',1.91+1.21*draw(),data.land(u-1.42,v+.64),1.36)
  }
 }
 return trees
}
