import {garage,carSpec} from '../../src/models/vehicles/fleet/cars.js'

// The open utility vehicle is built in local coordinates. It has no entry
// in the compressed road fleet, and no body variants to deliver or repaint.
export const utility=Object.freeze({
  id:'strait',category:'suv',paint:0x4e654e,
  width:2.08,length:4.24,height:1.91,track:1.738,wheelbase:2.494,
  cab:{open:true,belt:1.229,roof:1.764,paneZ:-.381,paneWidth:1.524,paneDepth:.174},
  frontZ:-1.281,rearZ:1.213,radius:.444,headY:1.14,headZ:-1.89,
  tailY:1.02,tailX:.88,tailZ:1.84,eye:[.432,1.61,.121]
})

export function placement(row){
  if(!row.fleet)throw Error('A car placement needs a fleet model ID')
  return row.fleet===utility.id?utility:carSpec(row.fleet)
}

export function showroom(vehicles,config){
  const models=new Set()
  if(config.fleet==='all')return garage
  for(const key of config.fleet??[])models.add(carSpec(key))
  for(const row of vehicles){
    if(row.kind!=='car')continue
    const model=placement(row)
    if(model!==utility)models.add(model)
  }
  // The delivery desk always has at least one road car.
  return models.size?[...models]:[carSpec('altis')]
}
