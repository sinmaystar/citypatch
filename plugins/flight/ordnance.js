import * as T from 'three'
import {V,clamp,dir,rnd} from '../../src/engine/math.js'

function airBomb(){
 const root=new T.Group()
 const metal=new T.MeshStandardMaterial({roughness:.36,metalness:.46,color:0x535a44})
 const band=new T.MeshStandardMaterial({color:0xb77d31,roughness:.48})
 const add=(geometry,material=metal)=>{
   const mesh=new T.Mesh(geometry,material)
   root.add(mesh)
   return mesh
 }
 const r=.268,h=1.932
 add(new T.CylinderGeometry(r*.8,r,h,12)).rotation.x=Math.PI/2
 add(new T.SphereGeometry(r,12,7)).position.z=-h*.495
 add(new T.CylinderGeometry(r*1.012,r*1.012,h*.059,12),band).rotation.x=Math.PI/2
 for(let j=0;j<4;j++){
   const a=j*Math.PI*.5,fin=add(new T.BoxGeometry(.289,.039,.666))
   fin.position.set(.341*Math.cos(a),.341*Math.sin(a),h*.43)
   fin.rotation.z=a
 }
 root.name='Flight ordnance'
 return root
}

export function ordnance(ctx,debris,sound){
 const rounds=[],pool=[]
 let cooldown=0,count=0,watch
 const radius=21,power=336,forward=V(0,0,-1)
 function targets(p,range){
   return ctx.events.query('combat.targets',{origin:{...p},range})??[]
 }
 function impact(p){
   const water=p.y<=ctx.water.level(p.x,p.z)+.091
   if(water){
     for(let i=0;i<36;i++){
       const velocity=dir(rnd(-Math.PI,Math.PI)).multiplyScalar(rnd(.94,11.2))
       velocity.y=rnd(5.62,28.08)
       ctx.stage.plume(p,velocity,i%3?0xc5ddd8:0xffffff,rnd(.816,3.1),rnd(.511,1.3),0,.568)
     }
     ctx.stage.burst(p,0xc0e1e7,18,5,'water')
     sound('surface',p)
   }else{
     debris.burst(p)
     for(let i=0;i<9;i++){
       const a=Math.PI*2*i/9,o=p.clone().addScaledVector(dir(a),.84)
       ctx.stage.plume(o,dir(a,rnd(.025,.246)).multiplyScalar(rnd(10.67,22.46)),0xa69881,
         rnd(1.91,4.79),rnd(.493,1.17),0,.386)
     }
     ctx.stage.burst(p,0xf6b564,16,10,'metal')
   }
   sound('boom',p)
   const playerDistance=p.distanceTo(ctx.player)
   if(ctx.focus.owns&&playerDistance<48)ctx.avatar.pose({shake:.25*clamp(1-playerDistance/48,0,1)})
   ctx.physics.damage?.blast({kind:'bomb',position:p,radius,damage:power})
   ctx.events.emit('aircraft.blast',{position:{...p},radius,power})
 }
 return {
   get view(){return watch?.age>.18?watch:null},
   release(v){
     if(cooldown>0)return false
     let model=pool.find(model=>!model.visible)
     if(!model){model=ctx.stage.add(airBomb());pool.push(model)}
     model.visible=true
     model.position.copy(v.model.localToWorld(V(count++%2?1.62:-1.62,.13,.08)))
     const velocity=dir(v.yaw,v.tilt).multiplyScalar(v.speed*.91).add(V(0,-4.52,0))
     model.quaternion.setFromUnitVectors(forward,velocity.clone().normalize())
     const shot={model,velocity,age:0}
     rounds.push(shot)
     watch={shot,point:model.position,yaw:v.yaw,age:0,sinceImpact:0}
     cooldown=1.86
     sound('rack')
     return true
   },
   update(dt,held=false){
     cooldown=Math.max(0,cooldown-dt)
     // The initial smoke can last 1.89 s. Allow a clear look at the site
     // while the pilot holds the key, then return to the flying controls.
     if(!held||watch?.landed&&(watch.sinceImpact+=dt)>=3)watch=null
     if(watch)watch.age+=dt
     for(let i=rounds.length-1;i>=0;i--){
       const shot=rounds[i],{model,velocity}=shot,p=model.position
       shot.age+=dt
       const step=velocity.clone().multiplyScalar(dt)
       step.y-=.5*39*dt*dt;velocity.y-=39*dt
       const length=step.length(),ray=step.normalize()
       let range=ctx.physics.trace(p,ray,length)
       const water=ctx.water.level(p.x,p.z)
       if(ray.y<0&&p.y>water)range=Math.min(range,(water-p.y)/ray.y)
       for(const actor of targets(p,length+6)){
         if(actor.health<=0)continue
         const d=V().copy(actor.aim??actor.position).sub(p),reach=d.dot(ray)
         if(reach<=0||reach>range)continue
         if(d.addScaledVector(ray,-reach).length()<(actor.radius??.9)+.168)range=reach
       }
       range=ctx.physics.damage?.trace(p,ray,range,.168)?.distance??range
       p.addScaledVector(ray,range)
       model.quaternion.setFromUnitVectors(forward,ray)
       if(range<length-.00001||shot.age>=14){
         if(range<length-.00001){
           const hit=p.clone().addScaledVector(ray,-.055)
           if(watch?.shot===shot){
             watch.point=hit.clone()
             watch.landed=true
           }
           impact(hit)
         }else if(watch?.shot===shot)watch=null
         model.visible=false
         rounds.splice(i,1)
       }
     }
   },
   reset(){
     for(const {model} of rounds)model.visible=false
     rounds.length=0;cooldown=0;watch=null
   }
 }
}
