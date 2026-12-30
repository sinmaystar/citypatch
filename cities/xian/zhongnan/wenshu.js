import {climb} from './flights.js'
import {hall,piece,plinth,rail,shelter,solid,templeStairs,visitors} from './structures.js'

const {cos,sin,PI}=Math
export const wenshu={x:2970.7,z:29978.9,angle:-.699}

function court(area,join){
  const at=(u,v,h)=>[...area.point(wenshu,u,v),h]
  const foot={...wenshu,y:1651.34},axis=wenshu.angle-PI*.5
  const upper={...wenshu,y:1654.65}
  // In 1_3 the two-tier eaves below the wings face the same direction
  // as the main building. The approach turns onto the axis at the gate.
  const landing={...wenshu,y:1649.58}
  climb(area,[join,at(19.34,-7,1647.43),[...at(19.35,-2.02,landing.y),.86]],2.08)
  plinth(area,landing,15.16,20.6,-2.41,2.38,14)
  rail(area,landing,[[18.12,-2.26],[15.32,-2.26],[15.32,-1.27]])
  rail(area,landing,[[15.32,1.27],[15.32,2.24],[20.47,2.24],[20.47,-2.31]])
  templeStairs(area,at(15.16,0,landing.y),at(12.5,0,foot.y),2.41,10)
  area.plot(wenshu,53,13)
  const gate=shelter(area,landing,17.17,.02,3.86,1.26,2.89,1.02,{angle:axis})
  area.plot(gate,15.4,13.1)
  plinth(area,foot,3.1,12.5,-6,6,14)
  for(const k of [-1,1]){
    hall(area,foot,7.467,3.64*k,3.574,5.46,3.28,1.21,
      {angle:axis,bays:1,overhang:.414,glaze:'barrel'})
    rail(area,foot,[[12.33,1.12*k],[12.33,5.84*k],[3.16,5.84*k]])
    rail(area,upper,[[2.94,1.49*k],[2.94,5.83*k],[-12.31,5.83*k]],'votive')
  }
  plinth(area,upper,-12.5,3.1,-6,6,18)
  rail(area,upper,[[-12.31,-5.83],[-12.31,5.83]])
  templeStairs(area,at(11.27,0,foot.y),at(3.1,0,upper.y),2.612,19)
  visitors(area,upper,1.14,-4.62,1.14,4.62)
  hall(area,upper,-5.317,0,8.72,7.086,5.28,3.81,{angle:axis,sign:'wenshu',overhang:2.14,plaster:true})
}

// Three approaches pass between the columns. Keep the north fork and
// both ridge landings free all the way to the centre of the pavilion.
function saddle(area,[x,z,y]){
  const platform={x,y,z,angle:-.58}
  plinth(area,platform,-2.93,2.93,-2.93,2.93,8.6)
  const site=piece(area,platform,'gazebo',0,0,{angle:-.806,r:2.46,h:4.01,rise:1.63})
  for(let i=0;i<6;i++){
    const a=i*PI/3
    solid(area,site,site.r*cos(a),site.r*sin(a),.283,.283,site.h)
  }
  area.roof(site,0,0,6.23,6.23,site.h+site.rise+.53,site.h-.325)
}

export function middle(area,crest){
  court(area,crest[47])
  saddle(area,crest[55])
}
