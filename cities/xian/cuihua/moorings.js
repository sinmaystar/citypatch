import {M} from './finishes.js'
import {paint} from '../heritage/finishes.js'
import {inscription,backing} from './lettering.js'

const {sin,cos}=Math
const zinc=paint(0x8f8d80,0,0,.46)
const rope=paint(0xbeb397,0,5)
const steel=paint(0x3c4141,0,0,.3)
const lacquer=paint(0x4a362a,0,5)
const marked=paint(0xe7bc48,0,0,.27)

function cleat(f,x,y,z,size){
  const r=.052*size,l=.134*size
  f.rod([x,y-.022,z],[x,y+l,z],r,steel,6,r,false)
  f.rod([x,y+l,z-l],[x,y+l,z+l],r*.66,zinc,6)
  f.rod([x,y-.013,z],[x,y+.033,z],r*1.54,steel,8)
}

// The quay end is expressed in the moving boat's frame, including its
// small yaw. Only the first end of the line moves with the stern.
export function moor(f,site,bob){
  if(f.level<1)return
  const {kind,angle,w,d,z}=site
  const motor=kind==='launch',small=kind==='pedal'
  const y=motor?.598:small?.39:.64
  const c=cos(angle),s=sin(angle)
  const dz=(motor?30903.051:30762.012)-z
  const size=small?.71:1.02
  for(const k of [-1,1]){
    const dx=-Math.sign(s)*k*d*.44
    const x=dx*c+dz*s,v=dz*c-dx*s
    const a=-w*.5+.19,b=k*d*.346
    cleat(f,x,.64,v,size)
    const start=f.batch.used
    cleat(f,a,y,b,size)
    bob(start)
    const at=t=>[a+(x-a)*t,y+t*(.64-y)+.092*size-.212*t*(1-t),b+(v-b)*t]
    const knot=f.batch.used
    f.rod(at(0),at(.53),.022*size,rope,5,.022*size,false)
    const end=f.batch.used
    for(let i=knot;i<end;i+=4){
      bob(i,i+2)
    }
    f.rod(at(.53),at(1),.022*size,rope,5,.022*size,false)
    if(f.level<2)continue
    for(const t of [.059,.094]){
      f.rod([x,.64+t*size,v],[x,.64+(t+.034)*size,v],.077*size,rope,8)
    }
  }
}

export function boatSign(f){
  const width=.958
  for(const k of [-1,1]){
    const x=k*.351
    f.box(x,-.114,0,.097,1.991,.096,lacquer)
    f.box(x,-.035,0,.138,.287,.141,steel)
    f.box(x,.252,0,.138,.077,.141,marked)
    f.box(x,.371,0,.103,.067,.109,marked)
  }
  f.box(0,1.23,0,width,.542,.127,backing('boats'))
  f.wall(-.465,1.263,.465,1.741,.066,inscription('boats'))
  f.wall(.465,1.263,-.465,1.741,-.066,inscription('boats'))
  f.box(0,1.762,0,1.156,.062,.351,steel)
  f.box(0,1.74,.107,.937,.02,.063,M.lamp)
  f.box(0,1.191,0,1.018,.05,.153,zinc)
}
