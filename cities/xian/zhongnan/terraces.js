import {lingyingTower} from './lingying.js'
import {middle} from './wenshu.js'

export const guanyin={x:2914.5,z:30062.4,angle:.144}
export {wenshu} from './wenshu.js'
export {lingying} from './lingying.js'

function summit(area,crest){
  const at=(u,v,h)=>[...area.point(guanyin,u,v),h]
  area.terrace(guanyin,0,0,18,28,1688,15)
  area.terrace(guanyin,-43.5,0,9,7,1668.8,11)
  area.path([at(-39,0,1668.8),at(-29.1,0,1675.2),at(-28,0,1675.2),
    at(-19.2,0,1681.1),at(-18.1,0,1681.1),at(-9,0,1688)],2.35,'ridge',2)
  area.path([crest[37],at(-46,0,1668.8)],2.72,'ridge')
  area.terrace(guanyin,-48.9,30,22,36,1664.2,12)
  area.path([crest[36],at(-56,16,1664.2)],2.64,'ridge')
  area.terrace(guanyin,-8,26.5,22,23,1671.2,16)
}

export function sanctuaries(area,crest){
  summit(area,crest)
  middle(area,crest)
  lingyingTower(area,crest[67])
}
