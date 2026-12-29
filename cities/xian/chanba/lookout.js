import {disc,lamp,cluster,trail} from './parks.js'

const {min,max}=Math
export const hide={x:5350,z:-17370}
export const rise=2.96
export const crown=4*rise
export const run=3.1
export const ledges=[
  [4.55,0,2.9,5.6,rise],
  [-4.55,0,2.9,5.6,2*rise],
  [4.55,0,2.9,5.6,3*rise],
  [-5.25,0,4.3,10.8,crown],
  [5.85,0,5.5,10.8,crown],
  [0,-2.7,6.2,5.4,crown],
  [0,4.1,6.2,2.6,crown]
]
export const fences=[
  [8.55,0,.1,10.8],[-7.35,0,.1,10.8],[.6,-5.35,16,.1],[.6,5.35,16,.1],
  [0,0,6.2,.1],[0,2.8,6.2,.1],[3.1,1.4,.1,2.8]
]
export const uprights=[[-6.4,-3.66],[-6.4,3.66],[0,-3.66],[0,3.66],[6.4,-3.66],[6.4,3.66]]
export const ceiling=(x,z)=>crown+2.94+.059*x+.166*Math.abs(z)

function deck(park,site,[u,v,w,d,h]){
  const [x,z]=park.point(site,u,v)
  park.plot({...site,x,z},w,d,()=>site.y+h)
  park.block(site,u,v,w,d,h,h-.26).platform=true
}

function stair(park,site,i){
  const side=i%2?-1:1,bottom=i*rise
  const [x,z]=park.point(site,0,-1.4*side)
  const height=a=>site.y+bottom+rise*max(0,min(1,.5+side*(a-x)/(run*2)))
  park.plot({kind:'step',x,z,angle:0},2*run,2.8,height)
  const slab=park.block(site,0,-1.4*side,run*2,2.8,bottom+rise,bottom-.21)
  slab.roofY=height
  slab.platform=true
}

export function hideaway(park){
  const {x,z}=hide
  const site=park.add('hide',x,z,{y:park.data.land(x,z)+.19})
  disc(park,x,z,13.41,'edge',.158)
  disc(park,x,z,11.6,'stone',.178)
  trail(park,[[5320,-17371.4],[5346,-17371.4]],4.61,'path')
  park.plot({x:5333,z:-17371.4,angle:0},28,11,null)
  park.plot(site,20,15,null)
  for(const q of ledges)deck(park,site,q)
  for(let i=0;i<4;i++)stair(park,site,i)
  for(const [u,v,w,d] of fences)park.block(site,u,v,w,d,crown+1.18,crown)
  for(const [u,v] of uprights)park.block(site,u,v,.32,.32,ceiling(u,v))
  park.block(site,0,0,6.2,.13,crown)
  for(const side of [-1,1]){
    park.block(site,0,2.81*side,12,.13,10.17)
    park.block(site,7.7,3.71*side,.52,.52,crown+1.51,crown)
    lamp(park,x-8.1,z+side*4.55,0,4.8)
  }
  park.block(site,6.01,0,.13,5.6,10.17)
  park.block(site,-6.01,0,.13,5.6,7.31,5.62)
  const roof=park.block(site,0,0,15.1,9.7,crown+4.55,crown+2.5)
  roof.roofY=(a,b)=>site.y+ceiling(a-x,b-z)+.21
  park.shelter(roof)
  for(const [u,v] of [[5326,-17359],[5359,-17392],[5371,-17351],[5320,-17386]]){
    cluster(park,u,v,9,18,['shrub','pine','poplar','grass','shrub'])
  }
}
