import {Vector3} from 'three'
import {closest,contains,key,ringContains,wallsAt} from '../survey/data.js'
import {closestBoxPoint,riseAt} from './solids.js'
import {pierSolids} from './structure-piers.js'
import {surveyContact,wallPosition} from './structure-layout.js'

const {abs,floor,max,min}=Math

function nearbyBuildings(data,x,z,radius){
  const features=new Set()
  for(let j=floor((z-radius)/64);j<=floor((z+radius)/64);j++){
    for(let i=floor((x-radius)/64);i<=floor((x+radius)/64);i++){
      for(const f of wallsAt(data,key(i,j))??[]){
        if(!Number.isInteger(f.type)||f.type<1||f.type>=16||f.platform||f.noLens||f.posts||f.h<=f.bot)continue
        if(x<f.left-radius||x>f.right+radius||z<f.top-radius||z>f.bottom+radius)continue
        if(f.roofY&&!data.roofProfile?.(f))continue
        features.add(f)
      }
    }
  }
  return features
}

export function solidContact(r,event){
  const {solid,normal,direction}=event
  const position=r.lean>0&&!solid.foundation?event.position.clone().applyMatrix4(r.pose.clone().invert()):event.position
  return {position,world:event.position,edgeId:solid.edge?.i,roof:solid.roof,level:solid.level,foundation:solid.foundation,
    pier:solid.kind==='pier'?solid.index:undefined,incidence:normal?min(1,abs(normal.dot(direction))):.92}
}

export function sceneContact(data,position,direction,lookup,styleFor){
  let best,score=Infinity
  for(const f of nearbyBuildings(data,position.x,position.z,.18)){
    const record=lookup(f)
    if(record&&record.phase!=='marked')continue
    const contact=surveyContact(data,f,position,direction)
    if(!contact)continue
    const rank=contact.gap+(1-contact.incidence)*.048
    if(rank>=score)continue
    const style=record?.plan.style??styleFor(f)
    score=rank;best=style?{...contact,f,style}:undefined
  }
  return best
}

function exposedBlastPoint(space,event,position){
  const {position:origin,radius}=event
  const direction=position.clone().sub(origin),distance=direction.length()
  if(distance>=radius)return
  direction.normalize()
  if(distance>.082&&space.trace(origin,direction,distance)<distance-.082)return
  return {direction,distance,incidence:.93,scale:1-(distance/radius)**1.39}
}

function blastContact(data,space,f,event){
  const {position:origin,radius}=event
  const {x,y,z}=origin
  const base=data.base(f),roof=base+f.h
  if(f.voidDeck&&y<f.voidDeck.ceiling){
    const near=contains(f,x,z)?origin:closest(f,x,z,radius**2,true)
    if(!near)return
    const candidates=[{position:new Vector3(near.x,f.voidDeck.ceiling,near.z),underside:true}]
    for(const pier of pierSolids(data,f.voidDeck)){
      candidates.push({position:closestBoxPoint(origin,pier,new Vector3()),pier:pier.index})
    }
    candidates.sort((a,b)=>a.position.distanceToSquared(origin)-b.position.distanceToSquared(origin))
    for(const candidate of candidates){
      const exposed=exposedBlastPoint(space,event,candidate.position)
      if(exposed)return {...exposed,f,...candidate}
    }
    return
  }
  const profile=data.roofProfile?.(f,roof-y-.075)
  const cap=profile?.height(x,z)??roof
  const onRoof=y>=cap-.075&&contains(f,x,z)
  const side=onRoof?null:closest(f,x,z,radius*radius,true)
  if(!onRoof&&!side)return
  const point=onRoof?new Vector3(x,cap,z):new Vector3(side.x,
    max(f.bot?base+f.bot:data.land(side.x,side.z)+.08,min(roof-.04,y)),side.z)
  const exposed=exposedBlastPoint(space,event,point)
  if(exposed)return {...exposed,f,roof:onRoof,level:onRoof?profile?.peak??roof:undefined,position:point,edgeId:side?.i}
}

function damagedBlastContact(space,record,event){
  const {plan,pose}=record
  const local=event.position.clone().applyMatrix4(pose.clone().invert())
  let contact,best=event.radius
  for(const piece of record.solidPieces){
    const {edge,y,top,roof,level,foundation}=piece
    const origin=foundation?event.position:local
    let position,u
    if(piece.kind==='pier'){
      if(piece.broken)continue
      position=closestBoxPoint(origin,piece,new Vector3())
    }else if(edge){
      const dx=origin.x-edge.x,dz=origin.z-edge.z
      u=min(piece.right,max(piece.left,dx*edge.dx+dz*edge.dz))
      const normal=dx*edge.nx+dz*edge.nz< -plan.thickness*.5?-plan.thickness:0
      position=new Vector3(...wallPosition(edge,u,min(top,max(y,origin.y)),normal))
    }else{
      if(piece.riseX===undefined&&(origin.y<y-best||origin.y>top+best))continue
      const side=ringContains(piece.pts,origin.x,origin.z)?origin:closest(piece,origin.x,origin.z,best**2,true)
      if(!side)continue
      const rise=riseAt(piece,side.x,side.z)
      const cap=origin.y>(top+y)*.5+rise?top:y
      position=new Vector3(side.x,cap+rise,side.z)
    }
    const world=foundation?position:position.clone().applyMatrix4(pose)
    if(world.distanceToSquared(event.position)>=best**2)continue
    const exposed=exposedBlastPoint(space,event,world)
    if(!exposed)continue
    best=exposed.distance
    contact={...exposed,f:plan.f,position,world,u,edgeId:edge?.i,roof,level,foundation,pier:piece.index}
  }
  return contact
}

// Resolve exposure against one snapshot. The first breach cannot expose
// the next building to the explosion that made it.
export function blastContacts(data,space,lookup,styleFor,event){
  const contacts=[]
  for(const f of nearbyBuildings(data,event.position.x,event.position.z,event.radius)){
    const r=lookup(f)
    if(r?.phase==='falling'||r?.phase==='ruin'||r?.phase==='failing'&&event.kind==='collapse')continue
    const style=r?.plan.style??styleFor(f)
    if(!style)continue
    const point=r?.solidPieces?damagedBlastContact(space,r,event):blastContact(data,space,f,event)
    if(!point)continue
    contacts.push({point,style})
  }
  return contacts
}
