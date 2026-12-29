import {nature,creative} from './grade.js'
import {plant,seat,trail,cluster,disc} from './parks.js'

const {atan2,hypot,min,max}=Math
export const between=(a,b,t)=>a.map((u,i)=>u*(1-t)+b[i]*t)

// Matched pairs of points describe the inside and outside of each fold,
// including the sweep around the open court. The last three values are
// the outer sill, inner sill and height of the ridge in metres.
const ribs=[
  [-29,-50,-19,-44,4,7,12],[-29,-22,-10,-21,8,11,16],
  [-25,3,-9,4,10,14,18],[-38,35,-9,28,12,9.5,19],
  [-16,65,-2,34,6,17,22],[23,45,11,18,9,13,19],
  [42,26,18,10,11,8,17],[44,1,24,-1,14,8,21],
  [28,-29,21,-25,15,6,17],[27,-45,18,-41,11,6,13],
  [8,-63,4,-54,5,4,8]
]
export const span=ribs.map(([u,v,x,z,h,k,y],i)=>{
  const a=[u,h,v],b=[x,k,z],p=between(a,b,i%2?.59:.39)
  return [a,[p[0],y,p[2]],b]
})

export const wings=[
  [[-47,-34,-21,11],[-12,-43,-15,15],[13,-41,-21,17],[39,-38,-26,13]],
  [[-51,-13,5,14],[-12,-15,8,16],[7,-17,12,14],[45,-15,-5,11]],
  [[-42,12,27,13],[-19,11,31,18],[6,15,36,19],[41,20,32,14]]
]

function edge(park,site,a,b,width,h){
  const angle=atan2(b[2]-a[2],b[0]-a[0])
  const [x,z]=park.point(site,(b[0]+a[0])/2,(b[2]+a[2])/2)
  park.block({x,z,y:site.y,angle:site.angle+angle},0,0,hypot(a[0]-b[0],a[2]-b[2]),width,h)
}

function greenhouse(park){
  const site=park.add('greenhouse',nature.x,nature.z,nature)
  const pos=p=>park.point(site,p[0],p[2])
  const middle=p=>pos(between(p[0],p[2],.5))
  const floor=()=>site.y+.175
  park.plot(site,89,131,floor)
  for(let i=1;i<span.length;i++){
    const a=span[i-1],b=span[i]
    const corners=[a[0],b[0],b[2],a[2]],pts=corners.flatMap(pos)
    const h=min(...corners.map(q=>q[1]))
    const roof=park.data.obstacle(pts,site.y,max(a[1][1],b[1][1]),h)
    park.shelter(roof)
    park.walk(middle(a),middle(b),floor,18)
    for(const side of [0,2]){
      edge(park,site,a[side],b[side],.31,min(a[side][1],b[side][1]))
      const d=hypot(b[side][0]-a[side][0],b[side][2]-a[side][2])
      const n=Math.ceil(d/2)
      for(let j=0;j<n;j++){
        const t=(j+.5)/n,q=between(a[side],b[side],t)
        const far=between(a[2-side],b[2-side],t)
        const [x,z]=pos(between(q,far,.135))
        const mature=(j+side)%3===1&&h>6
        const kind=mature?(j%2?'scholar':'willow'):j%4?'shrub':'grass'
        const height=mature?min(7.3,h-.6)*(j%2?.94:.81):kind==='grass'?.82:1.61
        plant(park,x,z,kind,height,site.y+.16)
        const p=between(a[side],b[side],(j+.1)/n)
        const [u,v]=pos(between(p,far,.194))
        plant(park,u,v,j%3?'shrub':'grass',.89+.23*Math.sin(j+v),site.y+.167)
      }
    }
  }
  for(const [u,v] of [[-19,-44],[2,-49],[-8,-3],[12,8]]){
    const [x,z]=park.point(site,u,v)
    seat(park,x,z,0)
  }
  const bed=['ginkgo','pine','shrub','shrub','grass']
  for(const [x,z,r] of [[10479,-6891,5],[10484,-6872,4],[10513,-6870,6],
    [10499,-6890,4],[10530,-6892,6],[10512,-6914,5],[10476,-6825,9]]){
    cluster(park,x,z,r,17,bed)
  }
  disc(park,10492,-6877,7.4,'edge',.152)
  disc(park,10524,-6883,7,'edge',.152)
  trail(park,[[10493.25,-6903.5],[10490.5,-6880.25],[10494.25,-6868.75]],4.2)
  trail(park,[[10517.5,-6902.5],[10524,-6883]],4.2)
  trail(park,[middle(span[0]),[10477,-6886],[10444,-6916]],5.1,'stone',{curve:1})
  trail(park,[middle(span.at(-1)),[10510,-6894],[10492,-6918]],4.6,'stone',{curve:1})
}

export const piers=[[-36,-26],[-35,-7],[-37,19],[-7,-28],[-6,4],[1,25],
  [15,-32],[24,-9],[29,24]]
export const loft=4.7
export const deck=.175

function pavilion(park){
  const site=park.add('pavilion',creative.x,creative.z,creative)
  for(const wing of wings){
    const border=[]
    for(const [u,l] of wing)border.push(...park.point(site,u,l))
    for(const [u,,r] of wing.toReversed())border.push(...park.point(site,u,r))
    park.shelter(park.data.obstacle(border,site.y,17,loft))
  }
  for(const [x,z] of piers)park.block(site,x,z,1.83,1.83,loft)
  const [x,z]=park.point(site,-4,0)
  park.plot({...site,x,z},98,11,()=>site.y+deck)
  const slab=park.block({...site,y:site.y-5},-4,0,98,11,deck+5)
  slab.platform=true
  park.block(site,-52.94,0,.12,11,1.36)
  for(const sign of [-1,1])park.block(site,-40,sign*5.44,26,.12,1.36)
  park.walk(park.point(site,-52,0),park.point(site,44,0),()=>site.y+deck,15)
  trail(park,[park.point(site,44,0),[10586,-7235],[10616,-7254]],7.9,'path',{curve:1})
}

export function expo(park){
  greenhouse(park)
  pavilion(park)
}
