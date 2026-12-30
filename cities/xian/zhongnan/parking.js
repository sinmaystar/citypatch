import {contains,index} from '../../../src/engine/survey/data.js'

// OSM 582092610. Continue the survey road through the unmarked western
// mouth, with no kerb between the shuttle stop and the start of the walk.
export function court(area,y){
  const points=[[2730.65,29656.26],[2724,29674.625],[2722,29680.06],
    [2741.44,29690.27],[2750.22,29680.46],[2749.52,29661.73]]
  const x=2736,z=29673.5
  const site=area.add('court',x,z,{y:y+.047,points:points.map(([a,b])=>[a-x,b-z])})
  const slab=area.data.obstacle(points.flat(),y,.047)
  slab.platform=true
  const top=(a,b)=>contains(slab,a,b)?site.y:-Infinity
  slab.roofY=top
  area.plot(site,31,36,top)
  area.plot(site,35,39)
  index(area.cuts,{...slab,x,z,w:29,d:34,c:.981,s:.194,y:y+.16,rise:0},10)
}
