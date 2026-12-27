import {Space} from '../../src/engine/space.js'
import {Survey,index} from '../../src/engine/survey/data.js'
import {surveySurface} from '../../src/engine/survey/surface.js'

export function surveyStreet(varied=false){
  const grid={x:-128,z:-128,width:32,height:32,step:8}
  const cells=grid.width*grid.height,bytes=new Uint8Array(cells*2+8)
  bytes.fill(6,0,cells)
  bytes.fill(2,cells,cells*2)
  if(varied)bytes[17*grid.width+17]=9
  const data=new Survey(bytes,{grid,projection:{lon:0,lat:0,east:1,north:1}})
  const way={type:17,flags:0,h:8,pts:[0,-12,0,12],left:0,right:0,top:-12,bottom:12}
  index(data.lines,way,4.4)
  const space=new Space(surveySurface({},data))
  return {data,way,space}
}
