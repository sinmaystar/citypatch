import {spotSeed} from '../../../src/engine/sampling.js'
import {face,position} from '../heritage/layout.js'
import {approaches} from '../ramparts/visitors.js'
import {pedestrianDamage} from './damage.js'
const east=Math.PI/2,south=Math.PI

// Reversible street furniture, not surveyed businesses. Local -Z is the
// customer's side of the counter. Coordinates describe the kiosk centre.
const markets=[
  ['beiyuan',-382,-203,east,7,23,0x195347],
  ['dates',-360,-346,-east,8,23,0x8b301e],
  ['south',-90,194,east,6,22,0x6b261b],
  ['shuyuan',41,714,south,8,21,0x283e54],
  ['qujiang',1477,4957,east,10,24,0x9a302c],
  ['campus',-5214,11197,south,7,22,0x366047],
  ['shajing',-3480.06058,4075.80067,3.0744085367043086,6,23,0x8f3223],
  ['xisu',-7244,13464.5,-east,17,23.5,0x8a3829],
  ['xiaozhai',-42.15,4026.51,-east,10,22.5,0xa21e2b]
]

export function installLife(data){
  if(data.life)return data.life
  const paths=data.ramparts?approaches(data):[]
  for(const site of data.heritage??[]){
    const bell=site.id==='bell'
    if(!bell&&site.id!=='drum')continue
    for(let side=0;side<4;side++){
      const frame=face(site,side)
      // Keep a walking lane behind the people photographing the streets.
      // The inner route passes the lanterns and the screened verandah.
      const rows=bell?[[1.22,1.13],[2.49,1.74],[4.13,2.26],[5.55,2.53]]:[[1.36,2.66],[4.37,3.41]]
      for(const [margin,spacing] of rows){
        const u=frame.w-margin,v=frame.d-margin
        const waiting=bell&&margin<2?Math.atan2(-frame.s,-frame.c):undefined
        paths.push({from:position(frame,-u,v),to:position(frame,u,v),y:site.y+site.deck,
          open:8.5,close:bell?21.5:19.5,spacing,kind:'tower',overlook:true,social:bell,waiting})
      }
    }
  }
  const stalls=markets.map(([id,x,z,yaw,start,end,tint],i)=>{
    const y=data.surface(x,z,data.land(x,z)+.36)
    const c=Math.cos(yaw),s=Math.sin(yaw)
    const footprint=[[-1,-1],[1,-1],[1,1],[-1,1]].flatMap(([a,b])=>
      [x+1.25*a*c-.91*b*s,z+1.25*a*s+.91*b*c])
    data.obstacle(footprint,y-.08,2.64)
    const vendor={x:x-.11*s,y,z:z+.11*c,yaw,role:'vendor',style:7+i%2,seed:spotSeed(x,z),counter:id}
    return {id,x,y,z,yaw,start,end,tint,vendor}
  })
  function reserve(x,z){
    return stalls.some(s=>(s.x-x)**2+(s.z-z)**2<2.2**2||
      (s.x+2.8*Math.sin(s.yaw)-x)**2+(s.z-2.8*Math.cos(s.yaw)-z)**2<1.55**2)
  }
  const traders=[]
  function trading(p,hour,display){
    traders.length=0
    for(const stall of stalls){
      const {x,z,start,end,vendor}=stall
      const near=(x-p.x)**2+(z-p.z)**2<190**2
      const open=hour>=start&&hour<end
      if(near&&open)traders.push(vendor)
      display?.(stall,near,open)
    }
  }
  const walkers=[],distant=[]
  data.bystanderDamage=pedestrianDamage(walkers,distant)
  return data.life={stalls,paths,reserve,walkers,distant,riders:[],traders,trading}
}
