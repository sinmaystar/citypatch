import {lingyingTower} from './lingying.js'
import {summit} from './guanyin.js'
import {middle} from './wenshu.js'

export {guanyin} from './guanyin.js'
export {wenshu} from './wenshu.js'
export {lingying} from './lingying.js'

export function sanctuaries(area,crest){
  summit(area,crest)
  middle(area,crest)
  lingyingTower(area,crest[67])
}
