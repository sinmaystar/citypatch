import {contains} from '../../../src/engine/survey/data.js'
import {seat,lamp,plant} from '../chanba/parks.js'

const {PI,atan2,hypot,ceil}=Math
// Opposite edges of square 1263388827, from the levee down to the pond.
// The first pair closes the narrow strip between the plaza and the cycle lane.
const bands=[
  [[-4159.25,-16158.15],[-4119.5,-16164.08]],
  [[-4158.875,-16155.875],[-4119.125,-16162.875]],
  [[-4151.5,-16126.125],[-4115.5,-16136]],
  [[-4134.5,-16117.375],[-4125.25,-16116.875]],
  [[-4126.22,-16055.8],[-4114,-16060.25]],
  [[-4125.375,-16049.5],[-4110,-16055.125]]
]
const width=([x,z],[u,v])=>hypot(u-x,v-z)
const mix=([x,z],[u,v],t)=>[x+t*(u-x),z+t*(v-z)]

function paving(park){
  const left=bands.map(row=>row[0]),right=bands.map(row=>row[1])
  const ring={pts:[...left,...right.toReversed()].flat(),left:-4160,right:-4110,top:-16165,bottom:-16049}
  const height=(x,z)=>park.data.grade(x,z)+.146
  const rows=[bands[0]]
  for(let j=1;j<bands.length;j++){
    const n=ceil(Math.max(width(left[j-1],left[j]),width(right[j-1],right[j]))/2.7)
    for(let k=1;k<=n;k++){
      rows.push([mix(left[j-1],left[j],k/n),mix(right[j-1],right[j],k/n)])
    }
  }
  const site=park.add('square',-4135,-16107,{bands:rows,height})
  park.plot(site,53,118,(x,z)=>contains(ring,x,z)?height(x,z):0)
  const [a,b]=bands.at(-1),[c,d]=bands.at(-2)
  for(const [p,q] of [[a,b],[c,a],[b,d]]){
    const [x,z]=mix(p,q,.5),angle=atan2(q[1]-p[1],q[0]-p[0]),w=width(p,q)
    const rail=park.add('parapet',x,z,{y:height(x,z),angle,w})
    park.block(rail,0,0,w,.24,1.12,-2.29)
  }
  return height
}

export function plaza(park){
  const floor=paving(park)
  const place=(kind,x,z,angle,w,d,h)=>{
    const s=park.add(kind,x,z,{angle,y:floor(x,z)})
    park.block(s,0,0,w,d,h)
    return s
  }
  const sign=place('name',-4128,-16145.75,PI-.345,12.8,1.84,2.44)
  park.block(sign,0,1.53,12.46,1.19,.272)
  for(let j=-8;j<=8;j++){
    const [x,z]=park.point(sign,j*.68,1.53)
    park.add('meadow',x,z,{y:sign.y+.248,depth:.356,angle:sign.angle,h:.36+.073*Math.cos(j*2),swatch:j%4?1:0,seed:j*1.963})
  }
  for(const [x,z,h] of [
    [-4123.08,-16154.75,9.46],[-4143.91,-16145.8,8.37],[-4150.57,-16133.8,9.51],
    [-4123.62,-16128.46,9.02],[-4135.3,-16124.17,7.36],[-4131.69,-16110.02,8.52],
    [-4122.14,-16102.26,8.73],[-4129.1,-16091.62,8.02],[-4118.04,-16081.53,7.86]
  ]){
    const tree=place('planter',x,z,-.18,2.6,2.6,.48)
    plant(park,x,z,h>9?'scholar':'ginkgo',h,tree.y+.316)
  }
  place('guide',-4147.6,-16138,PI+.34,3.16,.46,2.37)
  place('racks',-4151.4,-16148.7,PI-.18,5.1,1.36,.88)
  const axis=[[-4138,-16158],[-4135,-16139],[-4129.86,-16117.25],[-4121,-16065]]
  for(let j=1;j<axis.length;j++)park.walk(axis[j-1],axis[j],floor,13,'park')
  for(const [x,z,angle,length] of [
    [-4150.6,-16143,-1.81,3.8],[-4120.3,-16151.8,1.4,4.66],
    [-4131.16,-16103.3,-1.707,3.8],[-4120,-16094.36,1.381,3.8],
    [-4127.71,-16079.62,-1.707,4.46],[-4123.74,-16058.86,-1.707,4.22]
  ])seat(park,x,z,angle,length,floor(x,z))
  for(const [x,z,angle,h] of [
    [-4154,-16153.6,-1.69,5.9],[-4128,-16155.71,.2,5.9],[-4119.42,-16146,1.387,5.9],
    [-4143.94,-16129.4,-2.56,5.9],[-4126.95,-16117.15,1.387,5.9],
    [-4131.24,-16099.12,-1.71,4.8],[-4120.01,-16089.05,1.39,4.8],[-4127.4,-16074.4,-1.71,4.8],
    [-4123.98,-16053.85,2.78,1.15],[-4113.24,-16057.55,2.78,1.15]
  ])lamp(park,x,z,angle,h,floor(x,z))
}
