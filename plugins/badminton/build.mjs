export function check({courtKinds}){
  if(!courtKinds.has('badminton'))throw Error('Missing a badminton court')
}
