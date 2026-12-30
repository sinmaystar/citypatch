// The moat floor and the drawbridge deck differ by almost five metres.
// Resolve feet against the same inclined slabs used by the player.
export function approaches(data){
  const subject={x:-63,z:969}
  const height=(x,z)=>data.ramparts.surface(x,z,data.grade(x,z)+1.5)
  const paths=[]
  function path(from,to,spacing,extra){
    paths.push({from,to,spacing,kind:'wall',open:8,close:22,height,subject,...extra})
  }
  const span={
    social:true,
    canStand(x,z,r){
      const u=Math.abs(x+63)
      const limit=z<985?2.659:5.378
      return u>1.1+r&&u<limit-r&&z>978&&z<1030
    }
  }
  path([-65.17,1029.29],[-64.88,979.32],4.94,span)
  path([-61.18,981],[-60.93,1029.52],5.41,span)
  path([-67.19,997.43],[-67.38,1026.6],7.91,span)
  path([-58.69,1026.1],[-58.49,996.5],8.35,span)
  // Visitors waiting at the two screening lines, leaving the central
  // opening clear for people entering on foot or wheeling a bicycle.
  for(const x of [-75,-71,-55]){
    path([x,1011.79],[x+.25,1019.84],2.09,{waiting:0})
  }
  path([-79.5,1035],[-65.72,1016],4.54,{social:true})
  path([-59.54,1016.2],[-46.67,1035],4.68,{social:true})
  return paths
}
