// Leave a clear forward walking path past the cabinet on the right.
export function plinth({x,y,z,yaw=0}){
  const s=Math.sin(yaw),c=Math.cos(yaw)
  return [x+1.45*s+1.05*c,z-1.45*c+1.05*s,.45,.3,y-.03,y+1.643,'metal',yaw]
}
