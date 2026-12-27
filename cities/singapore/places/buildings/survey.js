import {lookup,specs} from '../../art/sg-build/survey.js'
import {blocks} from '../../art/sg-build/estates.js'

// Map a baked ring back to its original optional material attributes. The
// shape key keeps this overlay independent of the order of the tile stream.
const rows=new Map()
const bytes=atob(lookup)
for(let i=0;i<bytes.length;i+=6){
  const key=bytes.charCodeAt(i)|(bytes.charCodeAt(i+1)<<8)|(bytes.charCodeAt(i+2)<<16)|(bytes.charCodeAt(i+3)<<24)
  rows.set(key,specs[bytes.charCodeAt(i+4)|(bytes.charCodeAt(i+5)<<8)])
}
const blank=[0,0,0,0,0]
function ring(f){
  const a=f.pts
  return Math.imul(a[0]*8,73856093)^Math.imul(a[1]*8,19349663)^Math.imul(a[2]*8,83492791)^Math.imul(a[3]*8,37935191)^Math.imul(a.length/2,937619)^((f.flags&2)>>1)
}
export function survey(f){return rows.get(ring(f))||blank}

const estates=new Map()
const hdb=atob(blocks)
for(let i=0;i<hdb.length;i+=8){
  const key=hdb.charCodeAt(i)|(hdb.charCodeAt(i+1)<<8)|(hdb.charCodeAt(i+2)<<16)|(hdb.charCodeAt(i+3)<<24)
  const id=hdb.charCodeAt(i+4)|(hdb.charCodeAt(i+5)<<8)
  const year=hdb.charCodeAt(i+6)+1940,k=hdb.charCodeAt(i+7)
  const number=String(id%1024)+(id>1023?String.fromCharCode(64+(id>>10)):'')
  estates.set(key,{number,year,floors:k&127,shops:!!(k&128)})
}
export function estate(f){
  return f.flags&2?undefined:estates.get(ring(f))
}
export const USE={COVER:1,GARAGE:2,KIOSK:3,PARKING:4,ROW:5,HOUSE:6,TANK:7,FACTORY:8,MOSQUE:9,TEMPLE:10,CHURCH:11,CAMPUS:12,STATION:13,SHOP:14,HOSPITAL:15,HOTEL:16,CIVIC:17,CONSTRUCTION:18,COLUMN:19,SPORT:20}
export const FINISH={CONCRETE:1,GLASS:2,METAL:3,BRICK:4,STONE:5,GRASS:6,PLASTER:7,WOOD:8}
export const FORM={GABLE:1,HIP:2,PYRAMID:3,SLOPE:4,ROUND:5,MANSARD:6,DOME:7,FLAT:8}
