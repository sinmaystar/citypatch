import {block} from '../mall/shape.js'
import {roof,canopy} from './decks.js'

// Only the outer roof lines and the two historic courts have mapped
// outlines. Plant and rooflights here are fit to the leftover flat spans.
const plant=[
  [0,-21,-12,12,23,2.56],[0,3,-20,18,8.3,1.72],[0,25,9,7.1,17.4,2.07],
  [0,-16,20,19,7.8,1.45],[1,0,24,6.45,9.63,1.48],
  [2,-.64,2.51,6.74,6.1,1.13],[3,-37,1,11.56,5.82,1.68],[3,34,-1.1,14.44,5.91,1.4],
  [4,-22.4,-7.3,8.92,26.3,2.04],[4,-19.7,20.6,11.87,9.24,1.32],
  [4,14.3,19.6,17.44,7.6,1.59],[4,17.94,-22.34,10.3,12.75,2.17],
  [5,-.12,-10.41,8.236,9.432,1.55],[6,13.78,.968,10.58,7.1,1.31]
]

const lanterns=[
  [0,2.69,4.1,17.5,21.86,1.1],[1,0,-8.2,4.52,21.26,.914],
  [3,0,0,19.76,5.89,.942],[4,-.08,-5.72,14.7,24.64,1.183],
  [5,-1.75,7.741,6.684,10.662,.86],[6,-7.7,-.36,11.57,5.44,.79],
  [7,-1,0,11.83,4.68,.76]
]

export function services(data,site){
  const works=[]
  function piece(type,x,y,z,w,d,h){
    const s={x,y,z,w,d,h,type}
    const f=block(data,x,z,w,d,y-.13,y+h)
    if(type==='lantern'){
      const cross=w>=d
      const span=cross?d:w
      f.roofY=(u,v)=>y+h-(h-.28)*Math.min(1,2*Math.abs(cross?v-z:u-x)/span)
    }
    works.push(s)
  }
  for(const plan of [plant,lanterns])for(const [i,u,v,w,d,h] of plan){
    const {x,z,eave,rise}=site.roofs[i]
    piece(plan===plant?'plant':'lantern',x+u,eave+rise,z+v,w,d,h)
  }
  const [l,t,r,b]=canopy
  piece('lantern',(l+r)/2,roof,(t+b)/2,r-l+2,b-t+1.6,1.83)
  return works
}
