import {saveKey} from '../../src/engine/progress.js'

export function saved(page,city,plugin){
  return page.evaluate(key=>JSON.parse(localStorage.getItem(key)??'{}'),saveKey(city,plugin))
}
