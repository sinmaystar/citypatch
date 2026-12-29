import field from '../geo/airside.json' with {type:'json'}
import {blend} from '../geo/grade.js'

const {min,hypot}=Math

function axis({start:[x,z],end:[u,v],width,heights},name){
  const length=hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length
  const along=(a,b)=>(a-x)*dx+(b-z)*dz
  const across=(a,b)=>(b-z)*dx-(a-x)*dz
  const point=(s,t)=>[x+dx*s-dz*t,z+dz*s+dx*t]
  return {name,x,z,dx,dz,length,width,heights,along,across,point}
}

export const strips=Object.entries(field.runways).map(([name,s])=>axis(s,name))
const [north,,south,outer]=strips
export const frame=north
export const aprons=field.aprons
export const gates=field.gates

function profile(strip,u,start=0){
  const [a,b]=strip.heights
  const offset=north.along(strip.x,strip.z)
  return blend(a,b,(u-offset-start)/(strip.length-start))
}

export function nearby(x,z){
  return x< -12800&&x> -21200&&z< -16000&&z> -24500
}

export function airfield(grade){
  // The pre-expansion satellite surface includes roof returns on the
  // apron and a ravine across the new runway. Interpolate the three
  // documented threshold pairs, leaving a level pad by the A9 turn.
  return (x,z)=>{
    const raw=grade(x,z)
    if(!nearby(x,z))return raw
    const u=north.along(x,z),v=north.across(x,z)
    const edge=min(u+1720,5260-u,v+590,3680-v)
    if(edge<=0)return raw
    let h
    if(v<880){
      const a=profile(north,u,720)
      h=blend(a,478,(v-220)/660)
    }else if(v<2300)h=478
    else{
      const a=profile(south,u)
      h=v<2707?blend(478,a,(v-2300)/407):blend(a,profile(outer,u),(v-2709)/381)
    }
    return edge>=384?h:blend(raw,h,edge/384)
  }
}

export function runwayArea(x,z){
  if(!nearby(x,z))return false
  const u=north.along(x,z),v=north.across(x,z)
  return u> -750&&u<4140&&((v>=-130&&v<814)||(v>2400&&v<3220))
}
