// Stand just beyond the player, to one side of the sightline.
export function stand({x,z,y,yaw=0}){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  return [x+s*1.48+c*.74,z-c*1.48+s*.74,.265,.265,y-.04,y+1.73,'metal']
}
