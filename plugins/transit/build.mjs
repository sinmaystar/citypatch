import {shippingPlan,checkFairway} from './routes.js'

export function check({config,layers}){
  const {routes,moorings}=config
  shippingPlan(routes,moorings)
  if(!layers?.has('harbour')&&routes.some(route=>route.stops.some(stop=>stop.builtIn))){
    throw Error('An authored pier needs a harbour layer. Omit builtIn for a generated deck.')
  }
  if(!layers?.has('harbour')&&(moorings?.length||routes.some(line=>!['ferry','bumboat'].includes(line.craft)||line.fleet))){
    throw Error('The standard ferry renderer supports ferry and bumboat services. A custom fleet needs harbour artwork.')
  }
}

// Only landing geometry crosses into the world compiler. Both cities feed
// the same service planner. Some waterfronts already model their own decks.
export function piers({config}){
  return config.routes.flatMap(route=>route.stops.flatMap(stop=>{
    if(stop.builtIn)return []
    const {id,x,z}=stop
    const [bx,bz]=route.path[stop.at]
    const large=route.craft==='ferry'
    return [{id,x,z,bx,bz,offset:large?3.76:2.25,deck:large?1.73:.78}]
  }))
}

export function checkLayout({space,config}){
  checkFairway(shippingPlan(config.routes,config.moorings),space)
}
