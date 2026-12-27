export function check({map}){
  if(!map.stops?.length)throw Error('A trail needs a destination')
}
