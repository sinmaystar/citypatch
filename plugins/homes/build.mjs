export function check({placements}){
  if(!placements.some(p=>p.kind==='home'))throw Error('The homes activity needs at least one home')
}
