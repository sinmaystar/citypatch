import {streetBox,streetRod} from '../../../src/engine/destruction/street-parts.js'
import {location,removeSign,signBoxes} from '../kerbside/layout.js'

export const postKind=d=>d.kind==='signal'?'signal':'lamp'
export const lampArm=h=>h>10?3.41:2.07
export const signalArm=a=>Math.min(9.4,a.half*(a.divided?1:.53)+1)

function postParts(d){
  const {x,y,z,height:h,radius:r}=d,yaw=d.bracket??d.yaw
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const p=(u,v,w=0)=>[x+c*u+s*w,y+v,z+s*u-c*w]
  const parts=[streetRod(p(0,.018),p(0,h),r)]
  if(d.kind==='signal'){
    const l=signalArm(d.a)
    parts.push(streetRod(p(0,h-.418),p(-l-1,h-.418),.105),
      streetRod(p(0,h-1.739),p(-Math.min(3.6,l),h-.418),.053),
      streetBox(...p(-l,h-.83),1.69,.56,.42,yaw))
  }else if(d.mast){
    parts.push(streetBox(...p(0,h),.78,.5,2.45,yaw))
  }else if(d.bracket!=null){
    parts.push(streetBox(...p(0,h-.61),2.97,.66,.36,yaw),
      streetBox(...p(0,h-.61),.36,.66,2.97,yaw))
    for(const side of [-1,1])parts.push(streetBox(...p(0,h-2.82,side*1.116),.13,1.13,1.13,yaw))
  }else if(d.kind==='lantern'){
    parts.push(streetBox(...p(0,h-.06),.72,1.13,.72,yaw))
  }else{
    const l=lampArm(h)
    parts.push(streetRod(p(0,h-.67),p(-.37*l,h+.09),.071),
      streetRod(p(-.37*l,h+.09),p(-l,h+.36),.06),
      streetBox(...p(-l,h+.3),.89,.22,.34,yaw))
  }
  return parts
}

export function streetFixtures(data,tile,layer,{post,sign,show=true}={}){
  // A 256 m square reaches 181 m from its centre. Include the 42 m
  // junction offset used by streetPlan plus room for a mast arm.
  if(layer.near&&!layer.near(tile.x+128,tile.z+128,244))return
  for(const d of data.furniture.get(tile).props){
    const {x,y,z}=d,kind=postKind(d)
    const height=kind==='signal'?Math.hypot(d.height,signalArm(d.a)+1):d.height+1
    if(layer.near&&!layer.near(x,z,height))continue
    layer.add({x,y,z,kind,height,heel:d.radius*1.45,parts:postParts(d),show,
      draw:post&&((kit,details)=>post(d,kit,details))})
  }
  for(const p of data.kerbside?.tiles.get(tile.id)??[]){
    const {x,y,z,yaw}=p
    if(p.kind===2||layer.near&&!layer.near(x,z,2.6))continue
    const parts=signBoxes(p,(u,v,w,d,top,bottom=0)=>{
      const [a,b]=location(p,u,v)
      return streetBox(a,y+(bottom+top)*.5,b,w,top-bottom,d,yaw)
    })
    layer.add({x,y,z,kind:'sign',height:2.6,heel:.11,normal:[p.s,-p.c],parts,
      onBreak:()=>removeSign(data,p),draw:sign&&((kit,details)=>sign(p,kit,details))})
  }
}

export function installFixtures(data){
  data.trunks=data.furniture.posts
  data.destructionTrunks=(x,z,r)=>data.plants.standing(data.plants.trunks(x,z,r))
  data.destructionStreetFixtures=(tile,layer)=>streetFixtures(data,tile,layer)
  data.destructionStreetTile=(x,z)=>data.tile(x,z)
}
