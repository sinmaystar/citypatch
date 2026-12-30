import {index} from '../../../src/engine/survey/data.js'
import {yuanguang} from './yuanguang.js'
import {hall,piece,plinth,rail,solid,visitors} from './structures.js'

export const guanyin={x:2914.5,z:30062.4,angle:.144}

function upper(area,join,at){
  const crown={...guanyin,y:1688}
  plinth(area,crown,-9,9,-14,14,21)
  hall(area,crown,-.27,.06,17.54,8.24,4.13,3.19,
    {angle:crown.angle+Math.PI*.5,bays:5,overhang:1.15,glaze:'russet',plaster:true})
  const pole=piece(area,crown,'mast',-5.54,-9.13)
  solid(area,pole,0,0,1.86,1.86,19.68)
  rail(area,crown,[[-8.79,-1.24],[-8.79,-13.79],[8.79,-13.79],[8.79,13.79],
    [-8.79,13.79],[-8.79,1.24]],'chain')
  visitors(area,crown,7.29,-9.2,7.29,9.2)
  visitors(area,crown,-6.67,12.46,6.67,12.46)
  area.terrace(guanyin,-43.5,0,9,7,1668.8,13)
  area.path([at(-39,0,1668.8),at(-29.1,0,1675.2),at(-28,0,1675.2),
    at(-19.2,0,1681.1),at(-18.1,0,1681.1),at(-9,0,1688)],2.35,'ridge',2)
  area.path([join,at(-46,0,1668.8)],2.72,'ridge')
}

// Projected L-shaped footprint on the south shelf. Bench the upper
// edge, where the restored peak would otherwise occupy the court.
function shelf(area,at){
  const tier={...guanyin,y:1671.2}
  const {x,z,w,d,y,angle}=plinth(area,tier,-19,3,15,38,16)
  index(area.cuts,{x,z,w,d,c:Math.cos(angle),s:Math.sin(angle),y:y-.45,rise:0,
    left:x-14,right:x+14,top:z-14,bottom:z+14},10)
  area.path([at(-35.28,14.49,1664.2),at(-19,16.86,tier.y)],2.03,'ridge',2)
  rail(area,tier,[[-18.81,15.59],[-18.81,15.19],[2.81,15.19],[2.81,37.81],
    [-18.81,37.81],[-18.81,18.13]],'votive')
  const options={angle:angle+.061,glaze:'plain',overhang:.43,plaster:true,aged:true}
  hall(area,tier,-8.59,23.54,18.25,9.72,3.51,3.05,{...options,bays:5})
  hall(area,tier,-6.13,32.27,13.78,5.97,2.94,1.91,{...options,bays:5})
}

export function summit(area,crest){
  const at=(u,v,h)=>[...area.point(guanyin,u,v),h]
  upper(area,crest[37],at)
  yuanguang(area,guanyin,at,crest[36])
  shelf(area,at)
}
