import {crowdBatch} from './batch.js'
import {kiosks} from './stalls.js'

export function streetLife(scene,data,u,compact){
  const batch=crowdBatch(scene,compact?80:160,u)
  const stalls=kiosks(scene,data)
  function update(t,camera,p){
    stalls(p,u.sgHour.value,u.sgNight.value)
    batch.draw(data.life.traders,t,camera.position)
  }
  return {update}
}
