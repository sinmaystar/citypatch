// A destination on a pier belongs to its deck. A mooring belongs to
// the water surface even when a much deeper seabed was surveyed there.
export function waterArrival(space,{x,z,y}){
  const level=space.map.water(x,z)
  if(!Number.isFinite(level)||y!==undefined&&(!Number.isFinite(y)||Math.abs(y-level)>.24))return
  if(!(space.land(x,z)<level-.32&&space.ground(x,z,level+.3)<level-.32))return
  const p={x,y:level,z}
  if(!space.move(p,0,0,.36,1.8,.19,'water'))return p
}

export function standingHeight(space,{x,y,z}){
  return space.ground(x,z,(y??space.height(x,z))+.3)
}
