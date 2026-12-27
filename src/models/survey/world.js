import {Group} from 'three'
import {SurveyStream} from '../../engine/survey/stream.js'
import {loadSurvey} from '../../engine/survey/load.js'
import {replaceFootprints} from '../../engine/survey/surface.js'
import {blocks} from './blocks.js'
import {streets} from './streets.js'
import {surface} from './surface.js'

// Materials are shared across all live tiles. Only their geometry and scene
// nodes are owned by a stream request. Never dispose the shared textures.
class WorldTiles extends SurveyStream{
  constructor(data,scene,software){
    super(data)
    this.scene=scene
    data.software=software
  }
  *layers(job,p){
    const {tile,x,z,level}=job
    const root=job.root=new Group()
    if(!tile){surface(root,this.survey,x,z,level);return}
    if(tile.buildings.length)blocks(root,this.survey,tile.buildings,level,p.y>380)
    if(level>=0&&tile.ways.length){
      if(level>0)yield
      streets(root,this.survey,tile,level)
    }
  }
  attach(root){if(root.children.length)this.scene.add(root)}
  drop(root){root.removeFromParent();this.discard(root)}
  discard(root){root.traverse(o=>o.geometry?.dispose())}
}

export async function surveyWorld(pack){
  const data=await loadSurvey(pack.survey)
  replaceFootprints(data,pack.placements)
  return {
    data,
    create(scene,light,software,touch){return new WorldTiles(data,scene,software||touch)}
  }
}
