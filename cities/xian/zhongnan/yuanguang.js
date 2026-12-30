import {hall,piece,plinth,rail,solid,visitors} from './structures.js'

const center=-53.62
const threshold=20.12

// Northern approach from the ridge and the landing halfway up the west
// ascent. The gateway opens onto the long, narrow court west of the wing.
export function yuanguang(area,axis,at,join){
  const front={...axis,y:1664.2}
  const inner={...axis,y:1664.75}
  plinth(area,front,-59.9,-35.28,12,threshold,15)
  plinth(area,inner,-59.9,-35.28,threshold,48,17)
  area.path([join,at(-56,17.5,front.y)],2.64,'ridge')
  rail(area,front,[[-59.7,15.07],[-59.7,12.19],[-44.67,12.19]])
  rail(area,front,[[-41.47,12.19],[-35.47,12.19],[-35.47,13.15]])
  area.path([at(-43.05,12,front.y),at(-43.05,3.5,1668.8)],2.53,'ridge',2)
  area.path([at(center,18.7,front.y),[...at(center,threshold,inner.y),3]],2.72,'steps')
  const gate=piece(area,inner,'portal',center,21.78,{angle:axis.angle+Math.PI})
  for(const k of [-1,1])solid(area,gate,1.811*k,0,1.637,3.21,4.21)
  area.roof(gate,0,0,2.01,3.26,5.22,2.9)
  const sill=solid(area,gate,0,1.08,2.1,.21,.164)
  sill.platform=true
  for(const [u,w] of [[-58.06,3.66],[-49.09,3.92]]){
    const wall=piece(area,inner,'enclosure',u,21.78,{w})
    solid(area,wall,0,0,w,.51,1.94)
  }
  hall(area,inner,-52.29,45.25,13.19,4.43,3.68,1.91,
    {glaze:'plain',overhang:.55,bays:5,plaster:true})
  hall(area,inner,-42.67,28.96,13.35,9.16,3.65,2.31,
    {glaze:'plain',overhang:.671,angle:axis.angle+Math.PI*.5,bays:5,plaster:true})
  plinth(area,inner,-39.76,-35.97,16.08,threshold,2.12)
  hall(area,inner,-37.86,19.16,5.58,3.33,3.1,1.43,
    {glaze:'plain',overhang:.46,angle:axis.angle+Math.PI*.5,plaster:true})
  rail(area,inner,[[-59.7,22.14],[-59.7,47.75],[-35.47,47.75],[-35.47,24.15]])
  visitors(area,inner,-51.32,25.52,-51.32,41.25)
}
