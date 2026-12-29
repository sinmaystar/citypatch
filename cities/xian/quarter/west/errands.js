import {face,position} from '../../heritage/layout.js'
import {closest} from '../../../../src/engine/survey/data.js'
import {freeOfWalls} from '../../streets/verge.js'
import {browsing} from '../customers.js'
import trades from '../trades.json' with {type:'json'}
import signs from './signs.json' with {type:'json'}

// Deliveries along the two rows, specified by northing and side.
// Lay the three wheels back on the actual road surface independently.
const stops=[
  [-399,1,6.81],[-386,1,6.45],[-371,1,6.19],
  [-313.94,1,4.45,'hood'],[-304.1,1,4.45,'cab'],[-248,-1,5.97],
  [-221,-1,6.53,'cab'],[-194.5,1,6.03],[-182,-1,5.944]
]
function kerb(road,z,side,d){
  const {pts:p}=road
  const i=closest(road,-1390,z).i
  const c=(p[i]-p[i-2])/(p[i+1]-p[i-1])
  const x=p[i]+(z-p[i+1])*c
  return {x:x+d*side,z,angle:Math.atan2(side,side*c)}
}

// Place walkers in the wider forecourts. Break a run at each parked
// tricycle, doorway or step, keeping the side streets free at both ends.
function shoppers(data,q,road,height){
  const clear=(x,z,y)=>!data.push({x,z},y,.445,1.83,.176)
  function run(name,x,z,u,v,spacing,social=false,waiting){
    const n=Math.ceil(Math.hypot(u-x,v-z)/.29)
    let from,to,last
    const finish=()=>{
      if(!from||!to||Math.hypot(to[0]-from[0],to[1]-from[1])<6)return
      const open=waiting==null?6.65:trades.opening,close=waiting==null?23.26:trades.closing
      q.paths.push({from,to,height,spacing,social,waiting,kind:'market',street:name,open,close})
    }
    for(let j=0;j<=n;j++){
      const a=x+(u-x)*j/n,b=z+(v-z)*j/n
      const y=height(a,b)
      if(!clear(a,b,y)||from&&Math.abs(y-last)>.165){
        finish()
        from=to=null
        continue
      }
      from??=[a,b]
      to=[a,b]
      last=y
    }
    finish()
  }
  // All offsets exceed the sweep of the two traffic lanes, including
  // the rider's body width. The southern avenue has separate pavements.
  for(const [z,v,side,d] of [
    [-346,-328,-1,5.37],[-403,-364,1,7.67],[-400,-364,-1,4.27],[-357,-301,-1,4.27],
    [-352,-316,1,4.27],[-302,-268,1,4.27],[-296,-265,-1,4.27],
    [-264,-238,1,4.27],[-259,-237,-1,4.27],[-227,-204,-1,7.55],
    [-227,-208,1,5.48],[-203,-178,1,4.27],[-199,-177,-1,5.95]
  ]){
    const broad=d>5
    run(signs.street,kerb(road,z,side,d).x,z,kerb(road,v,side,d).x,v,broad?3.27:4.72,broad)
  }
  // The juice and cake counters share a narrow waiting line between
  // parked cabs. Wider aprons have room for companions to stand abreast.
  for(const [z,v,side,d] of [
    [-404,-388,1,9.46],[-384,-367,1,7.55],
    [-312.14,-306.02,1,4.298],[-300,-285,1,4.304],[-283,-272,1,4.55],
    [-285,-271,-1,4.303],[-243,-235,-1,5.21]
  ]){
    const x=kerb(road,z,side,d).x,u=kerb(road,v,side,d).x
    run(signs.street,x,z,u,v,d>5?1.87:1.28,true,side*Math.PI*.5)
  }
  run(signs.avenue,-1647,21.5,-1747,21.5,9.6)
  run(signs.avenue,-1780,28,-1924,28,11.7)
}

export function errands(data,q,road,shops){
  const ground=(x,z)=>data.surface(x,z,data.land(x,z)+.276)
  for(const [z,side,d,cover] of stops){
    const cab=cover==='cab',hood=cover==='hood'
    const site=kerb(road,z,side,d)
    const frame=face(site,0)
    const clear=u=>freeOfWalls(data,...position(frame,u,0),.574)
    if(!clear(-1.02)||!clear(0)||!clear(1.04))continue
    const y=ground(site.x,z)
    const contact=(u,v)=>ground(...position(frame,u,v))-y
    const grade=[contact(-.537,-.452),contact(-.537,.452),contact(1.027,0)]
    const cart={...site,grade,y,seed:hood?315:-Math.floor(z),cab,hood,delivery:true}
    q.block(cart,0,0,1.316,.517,1.018)
    if(hood){
      q.block(cart,.607,0,.616,.481,1.888,1.018)
      q.block(cart,-.836,0,.282,.357,1.079,1.018)
      q.block(cart,-.246,0,.282,.357,1.213,1.018)
    }else q.block(cart,.628,0,.495,cab?.535:.37,cab?1.794:1.389,1.018)
    q.add('carts',cart)
  }
  for(let i=0;i<16;i++){
    const site=kerb(road,-401+i*16.36,i%2?1:-1,3.911)
    if(freeOfWalls(data,site.x,site.z,.396)){
      q.add('drains',{...site,y:ground(site.x,site.z)+.009})
    }
  }
  // The market rider can swing out to 2.992 m. Allow the full .837 m
  // stopping radius, plus 3 cm on the bend, before the customer's body.
  const edge=3.86,gap=.53
  const canStand=(x,z,r)=>!closest(road,x,z,(edge+r)**2)
  const first=q.paths.length
  const stalls=shops.filter(s=>{
    if(!s.counter)return false
    const {u,d}=s.counter
    return canStand(...position(face(s,0),u,d+gap),.375)
  })
  browsing(data,q,stalls,ground,signs.street,gap)
  shoppers(data,q,road,ground)
  for(let i=first;i<q.paths.length;i++){
    if(q.paths[i].street===signs.street)q.paths[i].canStand=canStand
  }
}
