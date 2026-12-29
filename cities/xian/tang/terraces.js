const {hypot}=Math

// Reserve the paved surface before planting. The ground mesh and the
// crowd paths use the same grade and lift as the player.
export function court(t,x,z,w,d,lamps=[],stride){
  const height=(x,z)=>t.data.land(x,z)+.097
  const site=t.add('paving',x,z,{y:0,w,d,height,stride,lights:lamps.map(([x,z,cool])=>({
    x,z,cool,r:8.72,gain:1.31
  }))})
  t.plot(site,w,d,height)
  for(const [x,z,cool,installed] of lamps){
    if(installed)continue
    const lamp=t.add('gardenLamp',x,z,{y:height(x,z),cool})
    t.block(lamp,0,0,.48,.48,1.68)
  }
  return ([x,z],[u,v],spacing=7.3)=>{
    if(hypot(u-x,v-z)>=6)t.walk([x,z],[u,v],height,spacing,'park')
  }
}
