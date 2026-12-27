import site from '../art/sg-street-pinnacle/site.json' with {type:'json'}
import {site as terminal} from '../art/sg-resort/jewel.js'
import {airportZone,beltAt,axis,speed,measured} from '../places/resort/link.js'

const {X,Z,yaw,escalators:E}=terminal
const {cos,sin,abs}=Math
const forward=cos(yaw),side=sin(yaw)
const entrances=[
  {prefix:'Observation lift',x:-2346.61,y:209,z:-1051.88,a:1.33},
  {prefix:'Ground lift',x:-2355.16,y:2,z:-1056.50,a:-.151}
]

export function layer(scene,{onDispose}){
 scene.jewelSteps?.power(true)
 onDispose(()=>scene.jewelSteps?.power(false))
 const doors=entrances.map(({x,y,z,a,prefix})=>({
   x,y,z,slide(t){
      for(const leaf of scene.liftLeaves??[])if(leaf.name.startsWith(prefix)){
         const step=leaf.name.includes('left')?-1.04:1.04
         leaf.offset(step*cos(a)*t,step*sin(a)*t)
      }
   }
 }))
 function lane(p,time){
   const stairs=scene.jewelSteps
   if(!stairs?.powered)return
   const {banks,at,centre,D,horizontal}=stairs.profile
   const x=(p.x-X)*forward+(p.z-Z)*side,z=(p.z-Z)*forward-(p.x-X)*side
   if(z<E.lowerEnd-.002||z>E.upperEnd+.002)return
   for(const bank of banks){
      const dx=x-bank.x
      if(abs(abs(dx)-E.lane)>.584)continue
      const sign=dx*bank.dir>0?1:-1
      const u=(z-bank.base)*bank.dir
      stairs.advance(time)
      return {u,length:D,speed:sign*horizontal,dx:-side*bank.dir,dz:forward*bank.dir,
        height:h=>at(bank,h,time,sign),centre:h=>centre(h,time,sign)}
   }
 }
 function sample(p,time){
   if(airportZone(p)){
      const belt=beltAt(...measured(p.x,p.z))
      if(!belt)return
      const {u,v}=belt.p
      const travellers=(scene.airportBeltUsers??[]).map(({x,z,passReach,avoid})=>({x,z,passReach,avoid}))
      return {dx:forward*u-side*v,dz:side*u+forward*v,offset:belt.across*belt.sign+axis,
         sign:belt.sign,left:belt.left,speed,travellers}
   }
   if(p.y< -6.75||p.y>4.7||p.x<X+9.4||p.x>X+24||p.z<Z-28||p.z>Z-11.5)return
   return lane(p,time)
 }
 return {sample,doors,banks:site.towers.map(({name,landings})=>({
    name,landings:landings.map(({x,y,z,yaw,level})=>({x,y,z,yaw,level}))
 }))}
}
