import {plinth} from './plinth.js'

export function check({sites}){
  if(!sites.length)throw Error('/sites — add a crane cabinet')
  for(const [i,site] of sites.entries()){
    if(!Number.isFinite(site.y))throw Error('/sites/'+i+'/y — supply the ground height')
  }
}

export function layoutVolumes({sites}){
  return sites.map(plinth)
}

export function checkLayout({space,sites}){
  for(const [i,site] of sites.entries()){
    const [x,z,hx,hz,,,,yaw]=plinth(site)
    const c=Math.cos(yaw),s=Math.sin(yaw)
    for(const dx of [-hx,hx])for(const dz of [-hz,hz]){
      const ground=space.ground(x+dx*c-dz*s,z+dx*s+dz*c,site.y+.2)
      if(Math.abs(ground-site.y)>.06)throw Error('/sites/'+i+'/y — crane cabinet needs level ground, found '+ground)
    }
  }
}
