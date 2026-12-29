import {Footprint} from './footprint.js'
import * as T from 'three'
import {V,clamp} from './math.js'
import {deckHeight,parkContact} from './hulls.js'

/** City-independent movement, parked hulls, static colliders and camera rays. */
export class Space {
 boxes=[]; cells=new Map(); vehicles=[]
 constructor(map){
   this.map=map
   this.land=map.land
   this.height=map.surface
 }
 // Protruding trim can constrain the boom without obstructing movement.
 decor=[]
 scenery=(x,z,hx,hz,y,top)=>{
   this.decor.push(new T.Box3(V(x-hx,y,z-hz),V(x+hx,top,z+hz)))
 }
 // Decorative eaves, lights and vines protrude beyond the wall. They
 // should pull in the boom without creating invisible walls for players.
 cameraClearance(base,offset,len,physical=false){
   const ray=new T.Ray(base,offset),pt=V()
   let limit=this.trace(base,offset,len+.18,true,physical)-.18
   if(physical)return Math.max(.07,limit)
   for(const box of this.decor){
     if(!ray.intersectBox(box,pt))continue
     if(box.containsPoint(base)){
       if(offset.dot(box.getCenter(pt).sub(base))>0)return .07
       continue
     }
     limit=Math.min(limit,pt.distanceTo(base)-.21)
   }
   return Math.max(.07,limit)
 }
 block=(x,z,hx,hz,y,top,surface='stone',yaw=0)=>{
  if(!Number.isFinite(x+z+hx+hz+y+top+yaw)||hx<=0||hz<=0||top<y)
    throw Error('Invalid collider '+[x,z,hx,hz,y,top,yaw])
  const rotated=yaw?new Footprint(x,z,hx,hz,y,top,yaw):null
  if(rotated){
    const {c,s}=rotated
    ;[hx,hz]=[hx*Math.abs(c)+hz*Math.abs(s),hx*Math.abs(s)+hz*Math.abs(c)]
  }
  const b=new T.Box3(V(x-hx,y,z-hz),V(x+hx,top,z+hz))
  b.surface=surface
  b.rotated=rotated
  this.boxes.push(b)
  for(let i=Math.floor((x-hx)/10);i<=Math.floor((x+hx)/10);i++)
   for(let j=Math.floor((z-hz)/10);j<=Math.floor((z+hz)/10);j++){
    const k=i*65536+j;if(!this.cells.has(k))this.cells.set(k,[])
    this.cells.get(k).push(b)
   }
  return b
 }
 removeBlocks(boxes){
  if(!boxes.size)return
  this.boxes=this.boxes.filter(box=>!boxes.has(box))
  for(const [key,rows] of this.cells){
    if(!rows.some(box=>boxes.has(box)))continue
    const remaining=rows.filter(box=>!boxes.has(box))
    if(remaining.length)this.cells.set(key,remaining)
    else this.cells.delete(key)
  }
  boxes.clear()
 }
 // Identify the struck face after barrel and reticle rays have resolved.
 impact(p){
   if(p.y<=this.map.water(p.x,p.z)+.13)return {kind:'water'}
   const contact=this.map.data?.destruction?.solids.contact(p)
   if(contact)return {kind:contact.solid.material??'stone',normal:contact.normal}
   const boxes=this.cells.get(Math.floor(p.x/10)*65536+Math.floor(p.z/10))||[]
   let cut=.004,hit
   for(const box of boxes){
    if(box.disabled||box.distanceToPoint(p)>.004)continue
    const face=box.rotated?.local??box
    const q=box.rotated?p.clone().applyMatrix4(box.rotated.toLocal):p
    if(face.distanceToPoint(q)>.004)continue
    for(const k of ['x','y','z'])for(const side of [-1,1]){
      const gap=Math.abs(q[k]-(side<0?face.min:face.max)[k])
      if(gap>=cut)continue
      cut=gap
      const normal=V();normal[k]=side
      if(box.rotated)normal.transformDirection(box.rotated.toWorld)
      hit={kind:box.surface,normal}
    }
   }
  return hit||{kind:'stone'}
 }
 ground(x,z,upTo=Infinity){
  return deckHeight(this.vehicles,x,z,upTo,this.support(x,z,upTo,this.map.ground(x,z,upTo)))
 }
 support(x,z,upTo,y){
  const cell=this.cells.get(Math.floor(x/10)*65536+Math.floor(z/10))
  if(cell)for(const b of cell)if(!b.disabled&&x>=b.min.x&&x<=b.max.x&&z>=b.min.z&&z<=b.max.z&&b.max.y<=upTo){
    if(b.rotated&&!b.rotated.covers(x,z))continue
    const top=b.roof?b.roof(x,z):b.max.y
    if(top<=upTo)y=Math.max(y,top)
  }
  return y
 }
 move(p,dx,dz,r,h,step,kind='foot'){
  const lastX=p.x,lastZ=p.z
  const bound=this.map.bounds,map=this.map
  let x=clamp(lastX+dx,bound.west,bound.east),z=clamp(lastZ+dz,bound.north,bound.south),bump=false
  const check=(x,z)=>{
   if(kind==='water')return map.land(x,z)<map.water(x,z)-.13
   const surface=map.surface(x,z,p.y+step)
   const top=(map.navigable||kind==='ground')?this.support(x,z,p.y+step,surface):surface
   if(map.navigable&&!map.navigable(x,z,top,kind))return false
   return top<p.y+step+.001 && (kind!=='ground'||top>map.water(x,z)-.27||map.underpass?.(x,z,p.y))
  }
  if(!check(x,z)){
    bump=true
    if(check(x,p.z))z=p.z
    else if(check(p.x,z))x=p.x
    else return true
  }
  const pos={x,z}
  if(parkContact(this.vehicles,p,pos,r,h,step,kind)){
    bump=true;x=clamp(pos.x,bound.west,bound.east);z=clamp(pos.z,bound.north,bound.south)
  }
  if(map.push?.(pos,p.y,r,h,step)){
   if(!check(pos.x,pos.z)||Math.hypot(pos.x-x,pos.z-z)>r+1||parkContact(this.vehicles,p,pos,r,h,step,kind))return true
   x=pos.x;z=pos.z;bump=true
  }
  let pushed=false
  for(let i=Math.floor((x-r)/10);i<=Math.floor((x+r)/10);i++)for(let j=Math.floor((z-r)/10);j<=Math.floor((z+r)/10);j++){
   const cell=this.cells.get(i*65536+j);if(!cell)continue
   for(const b of cell){
    if(b.disabled)continue
    if((b.roof?b.roof(x,z):b.max.y)<=p.y+step||b.min.y>=p.y+h)continue
    const [rx,rz]=b.rotated?b.rotated.closest(x,z):[clamp(x,b.min.x,b.max.x),clamp(z,b.min.z,b.max.z)]
    const d=Math.hypot(rx-x,rz-z)
    if(d<r){
      bump=true;pushed=true
      if(d<.00001)return true
      x+= (x-rx)*(r/d-1); z+=(z-rz)*(r/d-1)
    }
   }
  }
  // A wall can push the candidate back inside a parked car in a narrow
  // gap. Keep the previous position in that case, leaving reverse free.
  if(pushed&&parkContact(this.vehicles,p,{x,z},r,h,step,kind))return true
  if(check(x,z)){p.x=x;p.z=z}
  return bump
 }
 trace(o,d,length,ground=true,skipArchitecture=false){
   if(this.map.trace)length=this.map.trace(o,d,length)
   const ray=new T.Ray(o,d),pt=V()
   for(const b of this.boxes){
    if(b.disabled||skipArchitecture&&b.architecture)continue
    if(ray.intersectBox(b,pt)&&(!b.rotated||b.rotated.hit(ray,pt))){
      const n=o.distanceTo(pt)
      if(n<length)length=n
    }
   }
   if(ground){
    length=this.map.data?.destruction?.asphalt?.trace?.(o,d,length)??length
    const step=length<12?.23:.92
    const blocked=a=>this.map.occluded(o.x+d.x*a,o.y+d.y*a,o.z+d.z*a)
    let clear=0
    while(clear<length){
     let next=Math.min(length,clear===0?.12:clear+step)
     if(blocked(next)){
      // Keep impacts on the exposed side, including the final partial step.
      while(next-clear>.001){
       const mid=(clear+next)*.5
       if(blocked(mid))next=mid
       else clear=mid
      }
      return clear
     }
     clear=next
    }
   }
   return length
 }
}
