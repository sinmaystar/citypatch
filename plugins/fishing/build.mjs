import {castPoint} from './sites.js'

export function check({config,sites}){
  if(!config.openShore&&!sites.length)throw Error('Add at least one fishing site or enable /config/openShore')
  for(const [id,{outline}] of Object.entries(config.areas??{})){
    if(outline&&outline.length%2)throw Error('/config/areas/'+id+'/outline needs x, z pairs')
  }
  for(const {id,yaw} of sites){
    if(yaw==null)throw Error('Fishing site '+id+' needs a yaw facing open water')
  }
}

// The city planner checks approaches with the same swept cast used in play.
export function checkLayout({space,sites}){
  const capabilities={
    terrain:{
      land:(x,z)=>space.land(x,z),
      ground:(x,z)=>space.ground(x,z),
      blocked(from,to){
        const ray=to.clone().sub(from),length=ray.length()
        return space.trace(from,ray.normalize(),length)<length
      }
    },
    water:{
      level:(x,z)=>space.map.water(x,z),
      vessels:(x,z,r)=>space.vehicles.filter(v=>v.spec.waterborne&&Math.hypot(v.p.x-x,v.p.z-z)<r).map(v=>v.p)
    }
  }
  for(const {id,name,x,z,yaw,y:floor} of sites){
    const y=floor??space.ground(x,z,space.height(x,z)+.28)
    const who=name+' ('+id+')'
    if(space.move({x,y,z},0,0,.36,1.79,.18))throw Error('Obstructed fishing arrival at '+who)
    if(!castPoint(capabilities,{x,y,z,yaw},null))throw Error('No open water for a cast at '+who)
  }
}
