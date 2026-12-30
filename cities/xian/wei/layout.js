import {District} from '../tang/layout.js'
import {line} from './line.js'
import {planting,rests} from './bank.js'
import {fixtures} from './fixtures.js'
import {plaza} from './plaza.js'
import {PathLights} from '../chanba/illumination.js'
import {routes} from './routes.js'

export function installWei(data){
  if(data.wei)return data.wei
  const park=new District(data)
  park.paved=new Set()
  park.lighting=new PathLights()
  const path=routes(park)
  plaza(park)
  line(park)
  fixtures(park,path)
  rests(park)
  planting(park,path)
  return data.wei=park
}
