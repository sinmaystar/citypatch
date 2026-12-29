import {t as msg} from './messages.js'
import {Box3, Matrix4, Ray, Vector3} from 'three'

/**
 * Y-up collision for a rotated wall. Its enclosing box is only the broad
 * phase. Feet, tyres, camera and impacts all use the authored local axes.
 */
export class Footprint {
  constructor(x,z,hx,hz,y,top,yaw){
    Object.assign(this,{x,z,hx,hz,c:Math.cos(yaw),s:Math.sin(yaw),yaw})
    this.local=new Box3(new Vector3(-hx,y,-hz),new Vector3(hx,top,hz))
    this.toWorld=new Matrix4().makeRotationY(-yaw).setPosition(x,0,z)
    this.toLocal=this.toWorld.clone().invert()
  }

  covers(x,z,pad=0){
    x-=this.x
    z-=this.z
    return Math.abs(x*this.c+z*this.s)<=this.hx+pad &&
      Math.abs(z*this.c-x*this.s)<=this.hz+pad
  }

  closest(x,z){
    const {c,s,hx,hz}=this,dx=x-this.x,dz=z-this.z
    const u=Math.max(-hx,Math.min(hx,dx*c+dz*s))
    const v=Math.max(-hz,Math.min(hz,dz*c-dx*s))
    return [this.x+c*u-s*v,this.z+s*u+c*v]
  }

  hit(ray,out){
    if(!new Ray().copy(ray).applyMatrix4(this.toLocal).intersectBox(this.local,out))return null
    return out.applyMatrix4(this.toWorld)
  }

  intersects(x,z,w,l,c,s){
    return intersectsHull(this,x,z,w,l,c,s)
  }
}

export function intersectsHull(box,x,z,w,l,c,s){
  const dx=x-box.x,dz=z-box.z
  const ca=Math.abs(c*box.c+s*box.s),sa=Math.abs(c*box.s-s*box.c)
  return Math.abs(dx*box.c+dz*box.s)<box.hx+w*ca+l*sa &&
    Math.abs(dz*box.c-dx*box.s)<box.hz+l*ca+w*sa &&
    Math.abs(dx*c+dz*s)<w+box.hx*ca+box.hz*sa &&
    Math.abs(dz*c-dx*s)<l+box.hz*ca+box.hx*sa
}

export function transformPoint(placement,point){
  const {x,y,z,yaw}=placement,c=Math.cos(yaw),s=Math.sin(yaw)
  return {x:x+point.x*c-point.z*s,y:y+point.y,z:z+point.x*s+point.z*c}
}

export function installSolids(space,placement,solids) {
  for (const solid of solids) {
    const {x,y,z}=transformPoint(placement,solid)
    const {width,depth,height,yaw}=solid
    space.block(x,z,width*.5,depth*.5,y,y+height,solid.material||'stone',placement.yaw+yaw)
  }
}

export function entrance(site,asset){
  const {route,bounds}=asset
  const marker=route[0]??{x:0,y:0,z:bounds[1].z+3}
  const next=route[1]??{x:0,z:marker.z-1}
  const yaw=site.yaw+Math.atan2(next.x-marker.x,marker.z-next.z)
  const {x,y,z}=transformPoint(site,marker)
  return {x,y,z,yaw,pitch:.147,name:site.name,en:site.en||asset.name,tag:site.tag||msg('atlas.place'),raw:true}
}
