import avenues from './avenues.json' with {type:'json'}
import {blend} from '../geo/grade.js'

// Civil hours. These are game headways, estimated from street views.
// A change of time affects arrivals beyond the player, never a car
// already in view or a passenger's bus.
export function demand(hour){
  const peak=(a,b)=>blend(0,1,(hour-a+1.5)/1.5)*blend(1,0,(hour-b)/1.5)
  const rush=Math.max(peak(7.5,8.75),peak(17.5,19))
  const night=blend(0,1,(hour-21.5)/2.5)+blend(1,0,(hour-5)/2)
  const avenue=blend(.83,.6,rush)+night
  const roundabout=blend(.87,.68,rush)+night
  const priority=blend(.93,.81,rush)
  const local={spacing:1+1.6*night,priority:1}
  const approach={spacing:avenue,priority}
  const ring={spacing:roundabout,priority}
  const shopping={
    spacing:blend(.365,.31,rush)+1.45*night,priority:blend(.865,.81,rush),
    incoming:blend(.79,.72,rush),gap:4+5*night,recycle:420,
    kerb:{bus:.14*(1-night),scooter:.2*(1-.6*night)}
  }
  return {
    volume:1-.61*night,
    incoming:blend(.99,.96,rush),
    road(f){
      if(f.ring)return ring
      if(f.oneWay&&f.type===17&&avenues.xiaozhai.includes(f.name))return shopping
      if(!avenues.walled.includes(f.name))return local
      return Math.abs(f.points[0])<2600&&Math.abs(f.points[1])<2600?approach:local
    }
  }
}
