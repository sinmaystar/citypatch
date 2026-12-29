import {frame} from './layout.js'

// First surveyed corner of the T5 interchange, its three adjacent
// structures and the block opposite T3. The storeys are estimates.
const parcels=[
  [-14848.875,-21790.125,5],[-15111.75,-21757.625,4],[-15217.875,-21712.125,3],
  [-14994.25,-21454.875,4],[-17104,-19580.625,4]
]
function lot(f){
  return parcels.findIndex(p=>f.pts[0]===p[0]&&f.pts[1]===p[1])
}
export function claimsTransfer(f){
  return f.x< -13500&&f.z< -18600&&lot(f)>=0
}

const walks=[
  {id:3,l:1152,r:1290,v:1543},
  {id:5,l:3975,r:4055,v:1493}
]

export function transport(data,airport,add,block,floor){
  const {along,across,point}=frame
  for(const f of data.buildings){
    if(!claimsTransfer(f))continue
    const id=lot(f)
    const levels=parcels[id][2],h=id===0?17.76:levels*3.36+.84
    const ring=[]
    for(let i=0;i<f.pts.length;i+=2){
      const x=f.pts[i],z=f.pts[i+1]
      ring.push([along(x,z),across(x,z)])
    }
    const top=data.obstacle(Array.from(f.pts),floor,h)
    const u=along(f.x,f.z),v=across(f.x,f.z)
    if(id===0)top.roofY=(x,z)=>{
      const t=(along(x,z)-ring[3][0])/(ring[0][0]-ring[3][0])
      const front=ring[3][1]+(ring[0][1]-ring[3][1])*t
      const back=ring[2][1]+(ring[1][1]-ring[2][1])*t
      return floor+linkRoof((across(x,z)-front)/(back-front))
    }
    add(u,v,'hubs',{id,ring,levels,h})
  }
  function planter(u,v){
    add(u,v,'beds',{u,v})
    block(data,u,v,4.67,10.1,0,.49)
    const [x,z]=point(u,v)
    const h=6.86+1.25*Math.sin(v)
    airport.trees.push({x,z,y:floor+.36,kind:h>7.3?'ginkgo':'scholar',h})
    for(const q of [-1,1])for(let j=0;j<7;j++){
      const [x,z]=point(u+q*1.18,v-3.94+j*1.29)
      airport.trees.push({x,z,y:floor+.34,kind:'shrub',h:.47+.19*Math.cos(j*8.43)})
    }
  }
  for(const u of [3976,3991])for(const v of [1526,1545,1589,1607])planter(u,v)
  for(const u of [1168,1192,1216,1240,1264])for(const v of [1524,1561,1738,1793])planter(u,v)
  for(const u of [3976,3993])for(const v of [1472,1665])planter(u,v)
  for(const u of [3971.3,3980.9,3995.7]){
    airport.paths.push({from:point(u,1519),to:point(u,1610),y:floor-.08,open:0,close:24,spacing:12,kind:'centre'})
  }
  for(const {id,l,r,v} of walks){
    const n=Math.ceil((r-l)/11.3)
    const props=[]
    for(let j=0;j<=n;j++){
      const u=l+(r-l)*j/n
      for(const side of [-1,1]){
        const z=v+side*4.33
        block(data,u,z,.42,.42,0,4.81)
        props.push([u,z])
      }
    }
    block(data,(l+r)/2,v,r-l,10.11,4.67,5.35)
    add((l+r)/2,v,'walks',{id,l,r,v,props})
    for(const k of [-1,1])airport.paths.push({from:point(l-1,v+k*.93),to:point(r+2,v+k*.93),
      y:floor-.08,open:0,close:24,spacing:10.32,kind:'centre',indoor:true})
  }
}

export const linkRoof=t=>17.76+Math.sin(Math.PI*t)*5.38
