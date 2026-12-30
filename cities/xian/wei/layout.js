import {District} from '../tang/layout.js'
import {PathLights} from '../chanba/illumination.js'
import {routes} from './routes.js'

export function installWei(data){
  if(data.wei)return data.wei
  const park=new District(data)
  park.paved=new Set()
  park.lighting=new PathLights()
  routes(park)
  return data.wei=park
}
