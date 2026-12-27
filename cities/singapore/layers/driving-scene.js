import {bayPoint,bayYaw,coveredDrive} from '../driving/carpark.js'
import {lighting,roadWeather} from '../driving/auto-finish.js'
import {forecourt} from '../places/heritage/raffles-plan.js'
import {roadContacts} from '../../../src/models/vehicles/fleet/contacts.js'

const coveredBays=Array.from({length:6},(_,i)=>({
  ...bayPoint(11.292-i*2.862,50.917),y:2.135,yaw:bayYaw,width:2.862,length:5.862,
  key:'cecil:'+(i+1),label:'C'+String(i+1).padStart(2,'0'),fixed:true,reverseSome:true,
  model:['serena',null,'bmw3',null,null,'mini'][i]
}))
const frontBays=forecourt.slots.map(({lot,id,...bay})=>({...bay,
  key:lot.osm+':'+id,label:lot.ref+' · '+String(id).padStart(2,'0'),fixed:true
}))

export function layer(scene){
  const regional=new WeakMap()
  return {
    lighting:()=>lighting(scene),
    registrations:Array.from({length:11},(_,i)=>
      'S'+String.fromCharCode(72+(i*3)%15,68+i)+' '+(1375+i*628)+String.fromCharCode(71+i)),
    covered:point=>scene.inT4Tunnel?.(point.x,point.z,point.y)?1:coveredDrive(point),
    parking:(x,z)=>scene.parking?.inside(x,z)??false,
    gates:()=>scene.parking?.lots.map(({gate,osm,subject,ref,slots})=>({
      x:gate.x,z:gate.z,yaw:gate.yaw,id:osm,code:ref,name:subject,spaces:slots.length
    })),
    slots(x,z,radius){
      const nearby=(scene.parking?.near(x,z,radius,false)??[]).map(bay=>{
        if(!regional.has(bay)){
          const {lot,id,...data}=bay
          regional.set(bay,{...data,key:lot.osm+':'+id,label:(lot.ref?lot.ref+' · ':'P')+String(id).padStart(2,'0'),
            lotX:lot.x,lotZ:lot.z})
        }
        return regional.get(bay)
      })
      for(const b of [...coveredBays,...frontBays])if((b.x-x)**2+(b.z-z)**2<=radius**2)nearby.push(b)
      return nearby
    },
    shadows(stage){
      return roadContacts(stage,112,{
        roadY:(f,x,z)=>scene.roadY(f,x,z),land:(x,z)=>scene.land(x,z),
        weather:()=>scene.weather,uniforms:roadWeather(scene)
      })
    }
  }
}
