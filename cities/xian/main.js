import {daylight} from './render/daylight.js'
import {start} from '../../src/client/start.js'
import {loadSurvey} from '../../src/engine/survey/load.js'
import {replaceFootprints} from '../../src/engine/survey/surface.js'
import {layoutSurface} from './layout.js'
import {XiAnTiles} from './render/tiles.js'

start(async pack=>{
  const layout=await loadSurvey(pack.survey,layoutSurface)
  const {data,reserved}=layout
  replaceFootprints(data,pack.placements,reserved)
  return {
    data,lighting:daylight,sampling:true,space:layout.createSpace(pack.map),
    create:(scene,light,software,touch)=>new XiAnTiles(data,scene,light.uniforms,software,touch)
  }
})
