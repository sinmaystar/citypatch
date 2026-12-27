import {stand} from './stand.js'

export function check({sites}){
  if(!sites.length)throw Error('/sites — add a standing position for the signal lantern')
  sites.forEach((site,i)=>{
    if(!Number.isFinite(site.y))throw Error('/sites/'+i+'/y — supply the lantern base elevation')
  })
}
export function layoutVolumes({sites}){
  return sites.map(stand)
}
export function checkLayout({sites,space}){
  for(const [i,site] of sites.entries()){
    const [x,z]=stand(site)
    const ground=space.ground(x,z,site.y+.2)
    if(Math.abs(ground-site.y)>.06)throw Error('/sites/'+i+'/y — move the lantern to level ground at '+ground)
  }
}
