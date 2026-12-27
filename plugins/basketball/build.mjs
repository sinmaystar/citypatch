export function check({courtKinds}){
  if(!courtKinds.has('basketball'))throw Error('Missing a basketball court')
}
