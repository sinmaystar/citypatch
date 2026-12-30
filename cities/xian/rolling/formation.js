// Lengths include the two half couplings. Door offsets are relative to
// the centre of each car, positive towards the leading cab throughout.
export function lengths(line){
  return line===0?[7.5,7.5]:[19.5,19,19,19,19,19.5]
}

export function doors(line){
  if(line===0)return [[-.58],[.58]]
  const cab=[-7.625,-3.035,1.555,6.145]
  const coach=[-6.99,-2.33,2.33,6.99]
  return [cab,coach,coach,coach,coach,cab.map(x=>-x).reverse()]
}
