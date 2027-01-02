import {Group} from 'three'
import {SurveyStream} from '../../engine/survey/stream.js'
import {loadSurvey} from '../../engine/survey/load.js'
import {replaceFootprints} from '../../engine/survey/surface.js'
import {blocks} from './blocks.js'
import {buildingLayer} from './building-layer.js'
import {streets} from './streets.js'
import {surface} from './surface.js'
import {surveyStreetFixtures} from '../destruction/survey-fixtures.js'

// Materials are shared across all live tiles. Only their geometry and scene
// nodes are owned by a stream request. Never dispose the shared textures.
class WorldTiles extends SurveyStream{
  constructor(data,scene,software){
    super(data)
    this.scene=scene
    data.software=software
  }
  rebuild(root,tile,level,skyline){
    buildingLayer(root,this.survey,tile,level,skyline,blocks)
  }
  *layers(job){
    const {tile,x,z,level}=job
    const root=job.root=new Group()
    if(!tile){surface(root,this.survey,x,z,level);return}
    this.rebuild(root,tile,level,job.skyline)
    if(level>=0&&(tile.ways.length||level>0&&tile.points.length&&this.survey.destruction)){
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
  data.destructionStreetFixtures=(tile,layer)=>surveyStreetFixtures(data,tile,layer)
  return {
    data,
    create(scene,light,software,touch){return new WorldTiles(data,scene,software||touch)}
  }
}
