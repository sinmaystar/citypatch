import {climb} from './flights.js'
import {hall,piece,plinth,rail,shelter,solid,templeStairs,visitors} from './structures.js'

const {cos,sin,PI}=Math
export const wenshu={x:2970.7,z:29978.9,angle:-.699}

function court(area,join){
  const at=(u,v,h)=>[...area.point(wenshu,u,v),h]
  const foot={...wenshu,y:1650.2},axis=wenshu.angle-PI*.5
  const upper={...wenshu,y:1655.7}
  climb(area,[join,at(16,-7,1647.8),at(16.2,0,foot.y),at(12.5,0,foot.y)],2.08)
  area.plot(wenshu,53,13)
  const gate=shelter(area,{...wenshu,y:1648.41},16.09,-5,3.11,1.36,3.17,1.016)
  area.plot(gate,15.4,13.1)
  plinth(area,foot,3.1,12.5,-6,6,14)
  for(const k of [-1,1]){
    hall(area,foot,7.467,3.64*k,3.574,5.46,2.78,1.073,
      {angle:axis,bays:1,overhang:.414,glaze:'barrel'})
    rail(area,foot,[[12.33,1.12*k],[12.33,5.84*k],[3.16,5.84*k]])
    rail(area,upper,[[2.94,1.49*k],[2.94,5.83*k],[-12.31,5.83*k]],'votive')
  }
  plinth(area,upper,-12.5,3.1,-6,6,18)
  rail(area,upper,[[-12.31,-5.83],[-12.31,5.83]])
  templeStairs(area,at(11.27,0,foot.y),at(3.1,0,upper.y),2.612,32)
  visitors(area,upper,1.14,-4.62,1.14,4.62)
  hall(area,upper,-5.317,0,8.72,7.086,5.38,3.82,{angle:axis,sign:'wenshu',overhang:1.85,plaster:true})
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
