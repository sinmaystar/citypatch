import {standardTemplate} from '../../tools/build/packs.mjs'
export {layoutSurface} from './layout.js'

export function template(options){
  return standardTemplate(options,{owner:'cities/xian',entry:'cities/xian/main.js'})
}
