import {spotSeed} from '../../../src/engine/sampling.js'
const east=Math.PI/2,south=Math.PI

// Reversible street furniture, not surveyed businesses. Local -Z is the
// customer's side of the counter. Coordinates describe the kiosk centre.
const markets=[
  ['beiyuan',-382,-203,east,7,23,0x195347],
  ['dates',-360,-346,-east,8,23,0x8b301e],
  ['south',-90,194,east,6,22,0x6b261b],
  ['shuyuan',41,714,south,8,21,0x283e54],
  ['qujiang',1477,4957,east,10,24,0x9a302c],
  ['campus',-5214,11197,south,7,22,0x366047]
]

export function installLife(data){
  if(data.life)return data.life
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
  return data.life={stalls,reserve,walkers:[],traders,trading}
}
