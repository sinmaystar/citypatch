import {face,position} from '../../heritage/layout.js'
import {closest} from '../../../../src/engine/survey/data.js'
import {freeOfWalls} from '../../streets/verge.js'
import {browsing} from '../customers.js'
import signs from './signs.json' with {type:'json'}

// Deliveries along the two rows, specified by northing and side.
// Lay the three wheels back on the actual road surface independently.
const stops=[
  [-399,1,6.81],[-386,1,6.45],[-371,1,6.19],
  [-317,1,4.27],[-304.8,1,4.27,true],[-248,-1,5.97],
  [-221,-1,6.53,true],[-194.5,1,6.03],[-182,-1,5.944]
]
function kerb(road,z,side,d){
  const {pts:p}=road
  const i=closest(road,-1390,z).i
  const c=(p[i]-p[i-2])/(p[i+1]-p[i-1])
  const x=p[i]+(z-p[i+1])*c
  return {x:x+d*side,z,angle:Math.atan2(side,side*c)}
}

export function errands(data,q,road,shops){
  const ground=(x,z)=>data.surface(x,z,data.land(x,z)+.276)
  for(const [z,side,d,cab=false] of stops){
    const site=kerb(road,z,side,d)
    const frame=face(site,0)
    const clear=u=>freeOfWalls(data,...position(frame,u,0),.574)
    if(!clear(-1.02)||!clear(0)||!clear(1.04))continue
    const y=ground(site.x,z)
    const contact=(u,v)=>ground(...position(frame,u,v))-y
    const grade=[contact(-.537,-.452),contact(-.537,.452),contact(1.027,0)]
    const cart={...site,grade,y,seed:-Math.floor(z),cab}
    q.block(cart,0,0,1.316,.517,1.018)
    q.block(cart,.628,0,.495,cab?.535:.37,cab?1.794:1.389,1.018)
    q.add('carts',cart)
  }
  for(let i=0;i<16;i++){
    const site=kerb(road,-401+i*16.36,i%2?1:-1,3.911)
    if(freeOfWalls(data,site.x,site.z,.396)){
      q.add('drains',{...site,y:ground(site.x,site.z)+.009})
    }
  }
  // Pair only counters on the same side, with enough room for a
  // customer to stand off the two vehicle tracks.
  const stalls=shops.filter(s=>{
    if(!s.counter)return false
    const {u,d}=s.counter
    return !closest(road,...position(face(s,0),u,d+.606),3.99**2)
  })
  browsing(data,q,stalls,ground,signs.street)
}
