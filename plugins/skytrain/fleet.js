import {DynamicDrawUsage,InstancedMesh,Matrix4,Vector2,Vector3} from 'three'
import {coachDirectory,saloon,sideWindow,reflectingTrain} from './crystal.js'
import {panelVertex,slideAmount,slidingDoors} from './doors.js'
import {trainCrowd} from './passengers.js'
import {rollerSlot} from './cabin.js'

const {abs,min,max,PI,hypot}=Math
const ease=t=>(t=min(1,max(0,t)),t*t*(3-2*t))

export function fleet(ctx,railway,art){
 const {line,carriage,progress,local}=railway
 const {duration,dwell,spacing,rail,center,start,end,middle}=line
 const coach=coachDirectory(ctx.config.banner,ctx.config.scenery.subject)
 const doors={value:new Vector2()}
 const {root,body,materials,fixtures,reflection,wayfinding}=art.makeArt({...line,carriage},{
   saloon,sideWindow,doorMotion:panelVertex,portals:doors,directory:coach.map,reflection:reflectingTrain
 })
 const components=body.map(single=>{
   const kind=single.name.split(' / ')[0]
   const geometry=kind==='CarLights'?single.geometry:slidingDoors(single.geometry)
   const mesh=new InstancedMesh(geometry,materials[kind],6)
   mesh.name=single.name;mesh.frustumCulled=false
   mesh.receiveShadow=kind==='Carbody';mesh.castShadow=mesh.receiveShadow
   if(kind==='Cabins')mesh.renderOrder=4
   mesh.instanceMatrix.setUsage(DynamicDrawUsage)
   root.remove(single);root.add(mesh)
   return mesh
 })
 const windows=components.find(mesh=>mesh.material===materials.Cabins)
 const baggage=components.find(mesh=>mesh.name.startsWith('CarProps / '))
 const matrix=new Matrix4(),where=new Vector3(),run=[{},{}]
 const crowd=trainCrowd(ctx.stage,railway,art)
 let motion=null,offset=middle,returned=null
 ctx.stage.add(root)

 function phase(){return motion?.clock??(ctx.time+offset)}
 function animate(next){motion=next}
 function park(next,arrival){
   motion=null
   offset=next
   if(arrival)returned=arrival
 }
 function people(){
   const at=phase()
   crowd.draw(ctx.player,[progress(at),progress(at+duration*.764+dwell)],motion?.sign,ctx.time)
 }
 function draw(){
   local(ctx.player,where)
   const near=hypot(where.x,where.z,where.y*.77)<882
   for(const mesh of components)mesh.visible=mesh===baggage?near&&where.y>6&&where.y<32:near
   if(wayfinding)wayfinding.visible=near
   if(!near){
     reflection.value.set(500,500)
     screens(false)
     return
   }
   const at=phase(),q=progress(at)
   if(windows)windows.renderOrder=motion||where.z<-13.3?12:4
   const sign=(motion?.sign??q.sign)>0
   const ids=railway.platforms.map(p=>p.id)
   coach.update(ids[sign?0:1],abs(q.distance-center)<66?1:(sign?end-q.distance:q.distance-start)<43?2:0,ids[sign?1:0])
   for(let route=0;route<2;route++){
     const trip=route?progress(at+duration*.764+dwell):q
     const distance=trip.distance
     const sign=route===0&&motion?motion.sign:trip.sign
     const gap=slideAmount(trip,duration,dwell)
     doors.value.setComponent(route,gap*sign*(route===0?1:-1))
     run[route].atStart=distance<center;run[route].door=gap
     const [caseX,caseZ]=rollerSlot(sign)
     for(let k=0;k<3;k++){
       const body=carriage(distance+spacing*(k-1),route===0?rail:-rail)
       if(k===1)reflection.value.setComponent(route,abs(body.z+16)<6?body.x:500)
       matrix.makeRotationY(-body.a+(sign<0?PI:0)).setPosition(body.x,body.y,body.z)
       const index=k+route*3
       for(const mesh of components)if(mesh!==baggage)mesh.setMatrixAt(index,matrix)
       if(baggage?.visible){
         const c=Math.cos(body.a),s=Math.sin(body.a)
         matrix.makeRotationY(-body.a+.13*sign)
           .setPosition(body.x+caseX*c-caseZ*s,body.y+.943,body.z+caseX*s+caseZ*c)
         baggage.setMatrixAt(index,matrix)
       }
     }
   }
   screens(abs(where.x)>48&&abs(where.x)<287&&where.z>137&&where.z<475&&where.y<114)
   for(const mesh of components)mesh.instanceMatrix.needsUpdate=true
 }
 function screens(close){
   const {lettering,parts,slides}=fixtures
   if(lettering)lettering.visible=close
   for(const p of parts)p.mesh.visible=close&&p.box.distanceToPoint(where)<p.range
   for(const {mesh,q,s,portal,route} of slides){
     mesh.visible=close&&abs(q.X-where.x)<118&&abs(q.z-where.z)<129
     if(!mesh.visible)continue
     if(portal){
        const entry=motion?.from===railway.platforms.findIndex(p=>p.id===q.id)?motion.entry:0
        const exit=returned?.q===q.id?1-ease((ctx.time-returned.t-.775)/.867):0
        mesh.position.z=s*1.491*max(entry,exit)
     }else{
        const approach=run[route]
        const opened=(q.side<0?approach.atStart:!approach.atStart)?approach.door:0
        mesh.position.z=s*.958*ease((opened-.158)/.815)
     }
   }
 }
 function dispose(){
   ctx.stage.remove(root)
   crowd.dispose()
   reflection.value.set(500,500)
   coach.map?.dispose()
   for(const material of new Set(Object.values(materials)))material.dispose()
   for(const mesh of components)mesh.dispose()
   for(const sign of [wayfinding,fixtures.lettering])if(sign){
     sign.geometry.dispose()
     sign.material.map.dispose()
     sign.material.dispose()
   }
   for(const {mesh} of [...fixtures.parts,...fixtures.slides])mesh.geometry.dispose()
 }
 return {animate,park,people,draw,dispose}
}
