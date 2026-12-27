import {point} from '../places/parks/henderson-grid.js'
import {airportPoint,JEWEL} from '../places/resort/jewel.js'

const ridgeViews=[
  {yaw:-1.336,pitch:-.087},
  {yaw:0,pitch:-.043},
  {yaw:1.336,pitch:-.087}
]
const forestViews=[
  {yaw:0,pitch:.12},
  {yaw:0,pitch:.565},
  {yaw:-.53,pitch:.04}
]

function airportPosition([u,y,v]){
  const [x,z]=airportPoint(u,v)
  return {x,y,z}
}

export function layer(scene){
  const ridge=(scene.henderson?.viewpoints??[]).map(({s,x,y,z,yaw,height})=>({
    position:{x,y,z},stand:point(s,-.722),yaw,height,
    reach:3.288,views:ridgeViews,initialView:s<167?0:2
  }))
  const forest=JEWEL.b2Seats.public.map(({at,stand,yaw,height})=>({
    position:airportPosition(at),stand:airportPosition(stand),yaw:JEWEL.yaw+yaw,height,views:forestViews
  }))
  return {seats:[...ridge,...forest]}
}
