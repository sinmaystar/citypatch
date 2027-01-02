import {Group} from 'three'
import {drawCanopy} from '../canopy/render.js'
import {drawHardware} from '../streets/hardware.js'
import {drawPlatforms} from '../kerbside/view.js'

function canopy(root,data,tile,level,uniforms){
  const plants=data.plants.standing(data.plants.stand(tile))
  if(!plants.length)return
  const group=root.canopy=new Group()
  group.tile=tile
  drawCanopy(group,plants,level,uniforms)
  root.add(group)
}

export function drawFixtures(root,data,tile,level,uniforms){
  if(level>=0){
    drawPlatforms(root,data,tile,level,uniforms)
    drawHardware(root,data,tile,level,uniforms)
  }
  canopy(root,data,tile,level,uniforms)
}

export function refreshCanopy(stream,force){
  const data=stream.survey,dirty=data.destruction?.dirtyCanopy
  if(!dirty?.size)return
  const start=performance.now()
  for(const id of dirty){
    dirty.delete(id)
    const resident=stream.tiles.get(id)
    if(!resident?.root.canopy)continue
    const {root,level}=resident
    const tile=root.canopy.tile
    root.canopy.removeFromParent()
    stream.discard(root.canopy)
    root.canopy=null
    canopy(root,data,tile,level,stream.uniforms)
    if(!force&&performance.now()-start>1.5)break
  }
}
