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
  }
  plan({x,y,z}){
    return super.plan({x,y:y-this.survey.land(x,z),z})
  }
  *layers(job,p){
    const {tile,x,z,level}=job
    const root=job.root=new Group(),data=this.survey
    if(!tile){
      surface(root,data,x,z,level)
      return
    }
    if(tile.buildings.length)blocks(root,data,tile.buildings,level,p.y-data.land(p.x,p.z)>380)
    if(level>=0&&tile.ways.length){
      yield
      streets(root,data,tile,level)
    }
  }
  attach(root){if(root.children.length)this.scene.add(root)}
  drop(root){root.removeFromParent();this.discard(root)}
  discard(root){
    root.traverse(child=>{
      if(child.geometry&&!child.geometry.userData.shared)child.geometry.dispose()
    })
  }
}
