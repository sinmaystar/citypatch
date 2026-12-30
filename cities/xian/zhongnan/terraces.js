import {lingyingTower} from './lingying.js'
import {summit} from './guanyin.js'
import {climb} from './flights.js'
import {hall,plinth,rail,visitors} from './structures.js'
import {middle} from './wenshu.js'

export {guanyin} from './guanyin.js'
export {wenshu} from './wenshu.js'
export {lingying} from './lingying.js'

// One warm tiled roof on the western shoulder can be located from both
// main peaks. The footprint and approach are inferred. OSM 1471687752
// identifies a clearing here but gives no building or terrace name.
export const western={x:2721,z:30116,y:1649.2,angle:-.17}

function west(area,join){
  const tier=western
  plinth(area,tier,-9.2,9.2,-8.8,8.8,12.6)
  hall(area,tier,-.57,-1.87,11.73,8.05,4.64,3.97,{angle:tier.angle,plaster:true,overhang:1.67})
  rail(area,tier,[[9.04,4.07],[9.04,-8.64],[-9.04,-8.64],[-9.04,8.64],[9.04,8.64],[9.04,6.68]])
  const at=(u,v)=>area.point(tier,u,v)
  climb(area,[join,at(44.72,-1.5),at(34,2.97),at(24.6,3.65),at(17.33,5.37),
    [...at(9.19,5.37),tier.y]],1.64,0)
  visitors(area,tier,-7.5,6.12,6.84,6.12)
}

export function sanctuaries(area,crest){
  summit(area,crest)
  west(area,crest[24])
  middle(area,crest)
  lingyingTower(area,crest[67])
}
