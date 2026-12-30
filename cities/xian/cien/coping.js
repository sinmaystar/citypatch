import {Vector2} from 'three'
import {paint} from '../heritage/finishes.js'
import {centre,rim} from './basins.js'

const trim=paint(0x9a9489,.32,3,.313)
const stone=paint(0x72716d,.241,3,.277)
const drip=paint(0x4f4d45,.14,3,.239)
const joint=paint(0x393731,.11,3,.124)

export function coping(batch,yards,f){
  const box=centre(f,yards.data.cien.top)
  const {x,z,w,d,water}=box
  for(let i=0;i<4;i++){
    const g=batch.facade(box,i)
    const length=(i%2?d:w-rim)*2
    const side=(i%2?w:d)-rim/2
    g.box(0,-.123,side,length,.23,rim-.021,stone)
    g.box(0,.107,side,length,.042,rim,trim)
    if(batch.level<1)continue
    g.wall(-length/2,.069,length/2,.091,side-rim/2+.008,drip)
    const count=Math.ceil(length/1.279)
    for(let j=1;j<count;j++){
      const s=length*(j/count-.5)
      g.floor(s-.006,side-rim/2,s+.006,side+rim/2,.151,joint)
    }
  }
  const l=x-w+rim-.021,r=x+w-rim+.021
  const t=z-d+rim-.021,b=z+d-rim+.021
  const verts=[new Vector2(l,t),new Vector2(l,b),new Vector2(r,b),new Vector2(r,t)]
  yards.pond.push({verts,indices:[0,1,2,0,2,3],top:()=>water,depth:.134})
}
