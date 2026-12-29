import {court} from './terraces.js'
import {fringe,grove,willows} from './shallows.js'

// The survey records a point only. Keep the inlet small, with a viewing
// area on the flat bank and a stepped section following the actual slope.
export function inletsite(t){
  const x=3367.625,z=6994.875
  const floors=[]
  for(let i=0;i<14;i++){
    const u=x+(i-6.5)*1.16
    floors.push(t.data.land(u,z))
  }
  const p=t.add('inlet',x,z,{y:floors[0],floors})
  t.plot(p,17.391,5.943)
  for(let i=0;i<floors.length;i++){
    const height=floors[i]-p.y
    t.block(p,(i-6.5)*1.16,0,1.16,4.312,height+.848,height-.691)
  }
  const plaque=t.add('inletTablet',3361.418,6998.268,{y:t.data.land(3361.418,6998.268)})
  t.plot(plaque,5.24,1.353)
  t.block(plaque,0,0,5.06,1.071,1.499)
  const frame=court(t,3358.692,7003.153,16.674,8.671,[[3355.71,6999.659],[3365.401,6999.69]])
  frame([3352.183,7002.137],[3364.51,7002.137],8.41)
  willows(t,[[3387.379,6989.231,10.307],[3381.412,6976.193,9.946]])
  fringe(t,[[3380,6971],[3386,6983],[3392,6995],[3398,7004]])
  grove(t,3361.45,6975.21,21.81,15.84,49)
  grove(t,3384.74,7022.136,18.92,19.19,46)
}
