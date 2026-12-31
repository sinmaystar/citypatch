import {zhuque} from './zhuque.js'
import {timberStart,timberHalfWidth} from './bridge.js'
import {landing} from './moat.js'

// The moat floor and the drawbridge deck differ by almost five metres.
// Resolve feet against the same inclined slabs used by the player.
export function approaches(data){
  const subject={x:-63,z:969}
  const height=(x,z)=>data.ramparts.surface(x,z,data.grade(x,z)+1.5)
  const paths=[]
  for(const [x,,,section] of zhuque)if(section.path){
    paths.push({from:[x,831.3],to:section.path,kind:'street',pavement:true,spacing:8.6,open:0,close:24})
  }
  function path(from,to,spacing,extra){
    paths.push({from,to,spacing,kind:'wall',open:8,close:22,height,subject,...extra})
  }
  const span={
    social:true,
    canStand(x,z,r){
      const u=Math.abs(x+63)
      const limit=z<timberStart?2.659:5.378
      if(z>=timberStart&&z<landing&&Math.abs(u-timberHalfWidth+.14)<.18+r)return false
      return u>1.1+r&&u<limit-r&&z>978&&z<1030
    }
  }
  path([-64.783,1029.29],[-64.729,979.32],4.94,span)
  path([-61.264,981],[-61.196,1029.52],5.41,span)
  path([-67.64,997.43],[-67.56,1026.6],7.91,span)
  path([-58.39,1026.1],[-58.32,996.5],8.35,span)
  // Visitors waiting at the two screening lines, leaving the central
  // opening clear for people entering on foot or wheeling a bicycle.
  for(const x of [-75,-71,-55]){
    path([x,1011.79],[x+.25,1019.84],2.09,{waiting:0})
  }
  path([-79.5,1035],[-65.72,1016],4.54,{social:true})
  path([-59.54,1016.2],[-46.67,1035],4.68,{social:true})
  // People arriving from the side walks skirt the platform. The two
  // courts beyond the bridge have a quieter route by the side passages.
  const square={
    social:true,
    canStand:(x,z,r)=>Math.abs(x+63)>6.26+r||z>1031
  }
  path([-117,1031.3],[-80,1031.3],7.31,square)
  path([-47,1030.2],[-9,1030.2],7.72,square)
  path([-78.63,1048],[-74.11,1018.06],4.19,square)
  path([-50.27,1017.34],[-45.73,1040.6],5.63,square)
  path([-73.71,1036.91],[-66.15,1041.14],3.32,square)
  path([-58.28,1041.25],[-51.28,1034.13],3.68,square)
  for(const s of [-1,1]){
    const x=-63+s*13.17
    path([x,950],[x-s*6.18,928],7.66,{social:true,subject:{x:-63,z:910}})
  }
  for(const [from,to] of data.ramparts.walks){
    path(from,to,12.96,{subject:{x:-2055.31,z:854.44},social:true,open:7})
  }
  return paths
}
