import {clamp} from '../math.js'

const {abs,max,min}=Math

export function pierSolids(data,deck){
  if(!deck)return []
  return deck.obstacles.map(({x,z,ux,uz,w,l},index)=>({
    kind:'pier',material:'stone',index,x,z,w:w*2,d:l*2,yaw:Math.atan2(uz,ux),
    y:data.land(x,z)-.33,top:deck.ceiling,energy:0
  }))
}

export function deckContact(f,p,direction){
  const {ceiling,obstacles}=f.voidDeck
  let best,limit=.075
  for(let i=0;i<obstacles.length;i++){
    const {x,z,ux,uz,w,l}=obstacles[i]
    const u=abs((p.x-x)*ux+(p.z-z)*uz)-w
    const v=abs((p.z-z)*ux-(p.x-x)*uz)-l
    const gap=abs(max(u,v))
    if(gap>=limit)continue
    const incidence=u>v?abs(direction.x*ux+direction.z*uz):abs(direction.z*ux-direction.x*uz)
    best={position:p,pier:i,gap,incidence}
    limit=gap
  }
  if(best&&p.y<=ceiling+.01)return best
}

export function pierFace(pier,position){
  const {x,z,y,yaw,w,d}=pier,c=Math.cos(yaw),s=Math.sin(yaw)
  const u=(position.x-x)*c+(position.z-z)*s,v=(position.z-z)*c-(position.x-x)*s
  const side=abs(u)-w*.5>abs(v)-d*.5
  const sign=(side?u:v)<0?-1:1
  const nx=sign*(side?c:-s),nz=sign*(side?s:c)
  const offset=(side?w:d)*.5,width=side?d:w
  const edge={x:x+nx*offset+nz*width*.5,z:z+nz*offset-nx*width*.5,dx:-nz,dz:nx,nx,nz,
    foot:y,width,pier}
  return {edge,u:clamp((position.x-edge.x)*edge.dx+(position.z-edge.z)*edge.dz,0,width)}
}

// A lift core has much more section to lose than the freestanding piers.
export const pierStrength=pier=>166+min(330,pier.w*pier.d*34)

export function severPier(pier,energy){
  if(pier.broken)return false
  pier.energy+=energy
  if(pier.energy<pierStrength(pier))return false
  pier.broken=true
  pier.top=pier.y+.54
  return true
}
