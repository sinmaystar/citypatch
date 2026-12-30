import {roadContacts} from '../../../src/models/vehicles/fleet/contacts.js'
import {weatherUniforms} from '../../../src/models/atmosphere/weather.js'
import {lighting} from '../parking/glazing.js'
import {registrations} from '../parking/plates.js'

export function layer(map){
  const {data}=map
  const area=data.parking
  function floor(x,z){
    const row=area.at(x,z)
    if(row?.method===4)return data.guodu.grade(x,z)
    return data.land(x,z)+area.surface(x,z)
  }
  return {
    registrations,
    lighting:()=>lighting(map),
    covered:p=>map.underpass?.(p.x,p.z,p.y)?1:0,
    parking:(x,z)=>!!area.at(x,z),
    slots:area.slots,
    shadows(stage){
      return roadContacts(stage,112,{
        land:floor,roadY:(f,x,z)=>f.civicY(x,z),
        weather:()=>map.weather??{},uniforms:weatherUniforms(map)
      })
    }
  }
}
