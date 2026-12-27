// The atlas drops a swimmer a short distance from the mooring.
export function waterEntry(q,level){
  const yaw=q.yaw??0,d=q.entryDistance??0
  return {medium:'water',x:q.x-Math.sin(yaw)*d,z:q.z+Math.cos(yaw)*d,y:q.entryLevel??level(q.x,q.z),yaw,pitch:q.pitch??-.33}
}

export function clearColumn(bottom,support,level){
  return bottom<=-1.21&&support<=level-.12
}
