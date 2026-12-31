import {upsweep} from '../heritage/pitch.js'
import {block} from '../mall/shape.js'
import {roof} from './decks.js'

const {max,min,abs}=Math
const spans=[
  [1277.8,4696.3,40,36.9,6.6,2.87],
  [1329.1,4696.3,11.1,37.2,6.13,2.53],
  [1251.1,4748.3,12.5,13.8,5.63,2.13],
  [1351.7,4748.4,56,13.84,6.9,3.13],
  [1274.65,4828.9,36.4,41.5,7.62,3.18],
  [1327.65,4814.14,16.13,26.17,7.7,3.67],
  [1376.48,4807.6,31.9,19.68,7.7,3.54],
  [1374,4687,19.48,13.81,6.23,2.99]
]

export function eaves(data){
  return spans.map(([x,z,w,d,run,rise],i)=>{
    const kick=.694
    const eave=roof+.189
    const roofY=(u,v)=>{
      const a=abs(u-x),b=abs(v-z)
      const depth=max(0,min(w-a,d-b))
      if(depth>=run)return eave+rise
      const edge=w-a<d-b?b/(d-depth):a/(w-depth)
      return eave+upsweep(depth/run,edge,rise,kick)
    }
    const shell=block(data,x,z,2*w,2*d,eave-.61,eave+rise)
    shell.roofY=roofY
    return {x,z,w,d,eave,run,rise,kick,roofY,i}
  })
}
