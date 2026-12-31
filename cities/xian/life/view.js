import {Frustum,MathUtils,Matrix4,Sphere} from 'three'
import {crowdBatch} from './batch.js'
import {kiosks} from './stalls.js'
import {pedestrians} from './flow.js'
import {gear} from './props.js'

const {smoothstep,clamp}=MathUtils

// Do not let a shopper between the follow camera and the player take over
// the frame. Keep the person in the street and fade just that line of sight.
function visibility(a,p,eye){
  const dx=eye.x-p.x,dz=eye.z-p.z
  const t=clamp(((a.x-p.x)*dx+(a.z-p.z)*dz)/(dx*dx+dz*dz+.001),0,1)
  const y=p.y+1.34+(eye.y-p.y-1.34)*t
  if(y>a.y+2.12||y<a.y-.15)return 1
  const d=(a.x-p.x-t*dx)**2+(a.z-p.z-t*dz)**2
  return smoothstep(d,.101,.422)
}

export function streetLife(scene,data,u,compact){
  const {life}=data
  const people=pedestrians(data,compact)
  const capacity=people.limit+people.farLimit+people.riderLimit
  const bell=data.heritage.find(site=>site.id==='bell')
  const dress={...u,xaLanding:{value:bell.y+bell.deck}}
  const batch=crowdBatch(scene,capacity+life.stalls.length+(data.districts?.vendorLimit??0),dress)
  const stalls=kiosks(scene,data)
  const accessories=gear(scene,capacity)
  const visible=[],view=new Frustum(),clip=new Matrix4(),body=new Sphere()
  function update(t,camera,p){
    const hour=u.sgHour.value
    stalls(p,hour,u.sgNight.value,t)
    people.update(t,p,hour,u.sgRain.value,camera.position)
    visible.length=0
    camera.updateMatrixWorld()
    view.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    const hall=data.pedestrianHall?.(camera.position.x,camera.position.z)
    const underground=hall?.sealed(camera.position)
    for(const group of [life.walkers,people.distant,people.riders])for(const actor of group){
      const person=people.blend(actor,t)
      if(underground&&person.y>hall.roof)continue
      body.center.set(person.x,person.y+.93,person.z)
      body.radius=1.48
      if(!view.intersectsSphere(body))continue
      const distance=(person.x-p.x)**2+(person.z-p.z)**2
      const range=1-smoothstep(distance,(people.extent-54)**2,people.extent**2)
      const arrived=actor.joined===undefined?1:smoothstep(t-actor.joined,0,.89)
      person.opacity=visibility(person,p,camera.position)*range*arrived
      if(person.opacity>.025)visible.push(person)
    }
    if(!underground){
      for(const vendor of life.traders)visible.push(vendor)
      data.districts?.vendors(visible,p,hour)
    }
    batch.draw(visible,t,camera.position)
    accessories(visible,camera.position,batch.sizeOf)
  }
  return {update}
}
