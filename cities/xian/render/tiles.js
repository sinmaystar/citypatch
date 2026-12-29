import {drawRamparts} from '../ramparts/view.js'
import {drawRoundabout} from '../streets/plaza.js'
import {plan} from './plan.js'
import {drawHeritage} from '../heritage/view.js'
import {Group} from 'three'
import {SurveyStream} from '../../../src/engine/survey/stream.js'
import {surface} from '../../../src/models/survey/surface.js'
import {blocks} from '../../../src/models/survey/blocks.js'
import {streets} from '../../../src/models/survey/streets.js'

export class XiAnTiles extends SurveyStream{
  constructor(data,scene,uniforms,software,touch){
    super(data)
    Object.assign(this,{scene,uniforms,software,touch})
    data.software=software||touch
    data.anchors=new Set(data.ramparts.tiles.keys())
    for(const site of data.heritage)data.anchors.add(data.tile(site.x,site.z).id)
  }
  plan(p){return plan(this.survey,this.tiles,p,this.survey.software)}
  advance(p,force=false){
    return super.advance(p,force||Math.hypot(this.anchor.x-p.x,this.anchor.z-p.z)>165)
  }
  *layers(job,p){
    const {tile,x,z,level}=job
    const root=job.root=new Group(),data=this.survey
    if(!tile){
      surface(root,data,x,z,level)
      return
    }
    if(data.anchors.has(tile.id)){
      drawHeritage(root,data,tile,level,this.uniforms)
      drawRamparts(root,data,tile,level,this.uniforms)
      drawRoundabout(root,data,tile,level,this.uniforms)
      yield
    }
    if(tile.buildings.length)blocks(root,data,tile.buildings,level,p.y-data.land(p.x,p.z)>380)
    if(level>=0&&tile.ways.length){
      yield
      streets(root,data,{ways:tile.ways.filter(f=>!f.arc)},level)
    }
  }
  attach(root){if(root.children.length)this.scene.add(root)}
  drop(root){root.removeFromParent();this.discard(root)}
  discard(root){
    root.traverse(child=>{
      if(child.isInstancedMesh)child.dispose()
      if(child.geometry&&!child.geometry.userData.shared)child.geometry.dispose()
    })
  }
}
