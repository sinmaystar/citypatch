import {alignments} from '../metro/network.js'
import {underground} from '../metro/underground.js'

export function layer({data},lifecycle){
  const lines=alignments(data)
  return {lines,...underground(data.metro,lines,lifecycle)}
}
