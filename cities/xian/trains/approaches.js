import {profile} from '../geo/ribbon.js'
import {spans} from '../streets/junctions.js'
import {Ballast} from './bed.js'

const {min,floor}=Math
export const sleeperPitch=.6,railHead=.073,halfGauge=.7175
export const center=halfGauge+railHead/2,railTop=.153

function ribbon(batch,at,a,b,offset,w){
  const start=(offset+a)%sleeperPitch
  batch.bed(at(a,-w),at(b,-w),at(b,w),at(a,w),start,start+b-a,-w,w)
}

export function inApproach(data,x,z){
  const a=floor(x/512)*512,b=floor(z/512)*512
  return data.stations?.yards.some(y=>y.intersects(a,b))
}

// Track beds share the lifetime of their ground patch. A moving train can
// still be in view after the last street or catenary tile has gone away.
export function approaches(root,data,x,z,u){
  const batch=new Ballast()
  for(const f of data.junctions.tracks(x,z)){
    if(f.planks)continue
    spans({x,z},f,part=>{
      const at=profile(data,f,part)
      const {first,last,step,offset}=part
      const stride=f.flags&1||f.profile?1:4
      for(let i=first;i<last;i+=stride){
        ribbon(batch,at,i*step,min(i+stride,last)*step,offset,f.h/2)
      }
    },512)
  }
  batch.draw(root,u)
}

export function railway(batch,at,a,b,offset,w,level,continuous){
  if(!continuous)ribbon(batch,at,a,b,offset,w)
  if(level<1)return
  for(const side of [-1,1]){
    const x=side*center,l=x-railHead/2,r=x+railHead/2
    batch.strip(1,0x887e70,at(a,l,railTop),at(b,l,railTop),at(b,r,railTop),at(a,r,railTop))
    batch.strip(2,0x503c32,at(a,x,railTop),at(b,x,railTop),at(b,x),at(a,x))
  }
}
