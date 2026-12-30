import {climb} from './flights.js'
import {bench,hall,rail,visitors} from './structures.js'

const at=(area,site,u,v)=>[...area.point(site,u,v),site.y]

function mituo(area){
  const courtyard={x:1891.88,z:26636.13,y:686.47,angle:1.998}
  bench(area,courtyard,-12.14,13.24,-5.1,15.06,10)
  hall(area,courtyard,0,0,20.05,6.42,4.28,2.63,{
    angle:courtyard.angle,bays:7,glaze:'plain',aged:true,overhang:.58,sign:'mituo'
  })
  rail(area,courtyard,[[13.05,10.81],[13.05,-4.91],[-11.95,-4.91],
    [-11.95,14.87],[13.05,14.87],[13.05,13.96]])
  const junction=[1859.75,26648.625]
  climb(area,[[...junction,area.road(...junction)-.024,3.69],at(area,courtyard,13.24,12.43)],1.92,0)
  visitors(area,courtyard,-9.36,7.51,9.91,7.51)
}

function baiyi(area,junction){
  const site={x:1667.46,z:27659.08,angle:.415,y:846.83}
  bench(area,site,-8,8,-4.34,5.66,7)
  hall(area,site,0,0,11.61,4.62,3.76,1.89,{
    angle:site.angle,glaze:'plain',plaster:true,overhang:.69,sign:'baiyi'
  })
  area.path([junction.slice(0,3),at(area,site,-7.25,5.37)],1.64,'track')
}

// The three central roofs stand on a single cut. The northern and
// southern wings follow the rise of their own shelves.
function fashan(area,junction){
  const courtyard={x:1544.42,z:27176.73,y:772.86,angle:0}
  bench(area,courtyard,-17.44,7.73,-28.67,14.57,10)
  hall(area,courtyard,0,0,17.04,4.93,4.62,2.41,
    {angle:-1.404,bays:5,glaze:'plain',plaster:true,overhang:.57,sign:'fashan'})
  const wing={glaze:'plain',overhang:.56,aged:true}
  hall(area,courtyard,-12.05,3.13,8.06,4.96,3.74,2.11,{...wing,angle:-1.471})
  hall(area,courtyard,-2.43,-20.58,12.42,6.44,4.14,2.57,{...wing,angle:.328,bays:5})
  const here=(x,z)=>at(area,courtyard,x,z)
  area.path([junction.slice(0,3),here(7.73,-9.48)],1.86,'track')
  visitors(area,courtyard,-13.14,-11.74,5.46,-11.74)
  visitors(area,courtyard,6.02,-7.43,6.02,9.46)
  const lower={x:1548.46,z:27133.05,angle:0,y:771.812}
  bench(area,lower,-12.65,9.62,-12.5,13.22,9)
  hall(area,lower,.03,-.06,21.84,5.16,3.91,2.12,{...wing,angle:1.181,bays:7})
  area.path([at(area,lower,-9.45,13.22),here(-5.41,-28.67)],1.67,'track')
  const upper={x:1539.84,z:27211.45,angle:0,y:778.12}
  bench(area,upper,-6.41,8.66,-6.75,19.05,10)
  hall(area,upper,0,0,8.63,5.35,3.94,2.03,{...wing,angle:3.023})
  hall(area,upper,-.18,12.82,9.5,3.57,3.46,1.81,{...wing,angle:-1.486})
  climb(area,[here(1.25,14.57),at(area,upper,4,-6.75)],1.72,0)
}

export function lowerTemples(area,path){
  mituo(area)
  fashan(area,path[22])
  baiyi(area,path[61])
}
